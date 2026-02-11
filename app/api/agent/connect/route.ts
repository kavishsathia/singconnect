import { createClient } from "@/lib/supabase/server";
import { generateEmbedding, buildUserEmbeddingText } from "@/lib/embeddings";
import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { z } from "zod";
import { NextResponse } from "next/server";

export async function POST() {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Get current user profile
  const { data: currentUser } = await supabase
    .from("users")
    .select("*")
    .eq("id", authUser.id)
    .single();

  if (!currentUser) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  // Generate or use existing embedding
  let queryEmbedding = currentUser.embedding;
  if (!queryEmbedding) {
    try {
      queryEmbedding = await generateEmbedding(
        buildUserEmbeddingText(currentUser)
      );
      // Store it for future use
      await supabase
        .from("users")
        .update({ embedding: queryEmbedding })
        .eq("id", authUser.id);
    } catch {
      return NextResponse.json({ error: "Failed to generate embedding" }, { status: 500 });
    }
  }

  // Find similar users
  const { data: matches, error } = await supabase.rpc("match_users", {
    query_embedding: queryEmbedding,
    match_count: 8,
    exclude_id: authUser.id,
  });

  if (error || !matches?.length) {
    return NextResponse.json({ suggestions: [] });
  }

  // Filter out already-connected users
  const { data: existingConvos } = await supabase.rpc("get_user_conversations", {
    p_user_id: authUser.id,
  });
  const connectedIds = new Set(
    (existingConvos || []).map((c: Record<string, unknown>) => c.other_user_id)
  );
  const filteredMatches = matches.filter(
    (m: Record<string, unknown>) => !connectedIds.has(m.id)
  ).slice(0, 5);

  if (filteredMatches.length === 0) {
    return NextResponse.json({ suggestions: [] });
  }

  // Generate agent reasoning for each match
  const suggestions = await Promise.all(
    filteredMatches.map(async (match: Record<string, unknown>) => {
      try {
        const { object } = await generateObject({
          model: openai("gpt-4o-mini"),
          schema: z.object({
            reasoning: z.string().describe("1-2 sentence explanation of why these users should connect"),
            icebreaker: z.string().describe("A natural conversation starter based on shared interests"),
          }),
          prompt: `You're helping connect community members. Given two user profiles, suggest why they should connect and provide a conversation starter.

User A: ${currentUser.display_name}
Bio: ${currentUser.bio || "No bio yet"}
Interests: ${currentUser.interests?.join(", ") || "None listed"}
Location: ${currentUser.location || "Not specified"}

User B: ${match.display_name}
Bio: ${(match.bio as string) || "No bio yet"}
Interests: ${(match.interests as string[])?.join(", ") || "None listed"}
Location: ${(match.location as string) || "Not specified"}

Be warm, specific, and conversational. Reference actual shared interests or complementary backgrounds.`,
        });

        return {
          user: {
            id: match.id,
            username: match.username,
            display_name: match.display_name,
            avatar_url: match.avatar_url,
            bio: match.bio,
            interests: match.interests,
            location: match.location,
          },
          reasoning: object.reasoning,
          icebreaker: object.icebreaker,
        };
      } catch {
        return {
          user: {
            id: match.id,
            username: match.username,
            display_name: match.display_name,
            avatar_url: match.avatar_url,
            bio: match.bio,
            interests: match.interests,
            location: match.location,
          },
          reasoning: "You share similar interests and could have great conversations.",
          icebreaker: "Hey! Looks like we have some shared interests. What have you been up to lately?",
        };
      }
    })
  );

  return NextResponse.json({ suggestions });
}
