import { createClient } from "@/lib/supabase/server";
import { generateEmbedding, buildRallyEmbeddingText } from "@/lib/embeddings";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const category = request.nextUrl.searchParams.get("category");
  const status = request.nextUrl.searchParams.get("status");
  const page = parseInt(request.nextUrl.searchParams.get("page") || "0");
  const limit = 20;

  let query = supabase
    .from("rallies")
    .select(`*, creator:users!creator_id(id, username, display_name, avatar_url)`)
    .order("created_at", { ascending: false })
    .range(page * limit, page * limit + limit - 1);

  if (category) query = query.eq("category", category);
  if (status) query = query.eq("status", status);

  const { data: rallies, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Get participant counts
  const rallyIds = rallies?.map((r) => r.id) || [];
  const enrichedRallies = await Promise.all(
    (rallies || []).map(async (rally) => {
      const { count: participantCount } = await supabase
        .from("rally_participants")
        .select("*", { count: "exact", head: true })
        .eq("rally_id", rally.id);

      const { count: committedCount } = await supabase
        .from("rally_participants")
        .select("*", { count: "exact", head: true })
        .eq("rally_id", rally.id)
        .eq("status", "committed");

      const { data: userParticipation } = await supabase
        .from("rally_participants")
        .select("status")
        .eq("rally_id", rally.id)
        .eq("user_id", user.id)
        .single();

      return {
        ...rally,
        participant_count: participantCount || 0,
        committed_count: committedCount || 0,
        user_status: userParticipation?.status || null,
      };
    })
  );

  return NextResponse.json({ rallies: enrichedRallies });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { title, description, category, location, proposed_date, min_participants, max_participants } = body;

  if (!title?.trim() || !description?.trim()) {
    return NextResponse.json({ error: "Title and description are required" }, { status: 400 });
  }

  // Generate embedding
  let embedding = null;
  try {
    embedding = await generateEmbedding(buildRallyEmbeddingText({ title, description, category }));
  } catch {
    // Non-fatal: continue without embedding
  }

  const { data: rally, error } = await supabase
    .from("rallies")
    .insert({
      creator_id: user.id,
      title: title.trim(),
      description: description.trim(),
      category: category || "social",
      location: location || "",
      proposed_date: proposed_date || null,
      min_participants: min_participants || 2,
      max_participants: max_participants || null,
      embedding,
    })
    .select(`*, creator:users!creator_id(id, username, display_name, avatar_url)`)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Creator auto-joins as committed
  await supabase.from("rally_participants").insert({
    rally_id: rally.id,
    user_id: user.id,
    status: "committed",
  });

  return NextResponse.json({ rally: { ...rally, participant_count: 1, committed_count: 1, user_status: "committed" } });
}
