import { createClient } from "@/lib/supabase/server";
import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { z } from "zod";
import { NextResponse } from "next/server";

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Sample community interests
  const { data: sampleUsers } = await supabase
    .from("users")
    .select("interests, location")
    .limit(30);

  const allInterests = (sampleUsers || [])
    .flatMap((u) => u.interests || [])
    .filter(Boolean);

  const interestCounts: Record<string, number> = {};
  allInterests.forEach((i) => {
    interestCounts[i] = (interestCounts[i] || 0) + 1;
  });

  const topInterests = Object.entries(interestCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 15)
    .map(([interest, count]) => `${interest} (${count} people)`);

  const locations = [...new Set((sampleUsers || []).map((u) => u.location).filter(Boolean))];

  // Get existing rallies to avoid duplication
  const { data: existingRallies } = await supabase
    .from("rallies")
    .select("title, category")
    .order("created_at", { ascending: false })
    .limit(5);

  const { object } = await generateObject({
    model: openai("gpt-4o-mini"),
    schema: z.object({
      suggestions: z.array(
        z.object({
          title: z.string(),
          description: z.string().describe("2-3 sentence description of the rally"),
          category: z.enum(["outdoor", "sports", "creative", "arts", "social", "food", "tech", "wellness"]),
          reasoning: z.string().describe("Why this rally would work for this community"),
        })
      ).length(3),
    }),
    prompt: `You're suggesting community rally/event ideas. Based on the community data below, suggest 3 rally ideas that would attract the most participation.

Community interests (with popularity): ${topInterests.join(", ")}
Community locations: ${locations.join(", ")}
Existing rallies (avoid duplication): ${existingRallies?.map((r) => `${r.title} (${r.category})`).join(", ") || "None yet"}

Make the rallies specific, actionable, and inviting. They should feel like something you'd actually want to attend. Use a warm, inclusive tone.`,
  });

  return NextResponse.json({ suggestions: object.suggestions });
}
