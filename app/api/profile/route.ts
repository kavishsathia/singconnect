import { createClient } from "@/lib/supabase/server";
import { generateEmbedding, buildUserEmbeddingText } from "@/lib/embeddings";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ profile });
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { display_name, bio, interests, location, avatar_url, discoverable } = body;

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (display_name !== undefined) updates.display_name = display_name;
  if (bio !== undefined) updates.bio = bio;
  if (interests !== undefined) updates.interests = interests;
  if (location !== undefined) updates.location = location;
  if (avatar_url !== undefined) updates.avatar_url = avatar_url;
  if (discoverable !== undefined) updates.discoverable = discoverable;

  // Re-generate embedding if profile content changed
  if (bio !== undefined || interests !== undefined || location !== undefined) {
    try {
      const { data: currentProfile } = await supabase
        .from("users")
        .select("bio, interests, location")
        .eq("id", user.id)
        .single();

      const embeddingText = buildUserEmbeddingText({
        bio: bio ?? currentProfile?.bio ?? "",
        interests: interests ?? currentProfile?.interests ?? [],
        location: location ?? currentProfile?.location ?? "",
      });

      if (embeddingText.trim()) {
        updates.embedding = await generateEmbedding(embeddingText);
      }
    } catch {
      // Non-fatal: continue without updating embedding
    }
  }

  const { data: profile, error } = await supabase
    .from("users")
    .update(updates)
    .eq("id", user.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ profile });
}
