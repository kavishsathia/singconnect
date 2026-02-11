import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { rally_id } = await request.json();

  // Get rally embedding
  const { data: rally } = await supabase
    .from("rallies")
    .select("embedding, title")
    .eq("id", rally_id)
    .single();

  if (!rally?.embedding) {
    return NextResponse.json({ matched_users: [] });
  }

  // Find users who'd be interested
  const { data: matches } = await supabase.rpc("match_users", {
    query_embedding: rally.embedding,
    match_count: 10,
    exclude_id: user.id,
  });

  return NextResponse.json({
    matched_users: (matches || []).map((m: Record<string, unknown>) => ({
      id: m.id,
      username: m.username,
      display_name: m.display_name,
      avatar_url: m.avatar_url,
      similarity: m.similarity,
    })),
  });
}
