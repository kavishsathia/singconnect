import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Check if already joined
  const { data: existing } = await supabase
    .from("rally_participants")
    .select()
    .eq("rally_id", id)
    .eq("user_id", user.id)
    .single();

  if (existing) {
    return NextResponse.json({ error: "Already joined" }, { status: 400 });
  }

  const { error } = await supabase.from("rally_participants").insert({
    rally_id: id,
    user_id: user.id,
    status: "interested",
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Log connection
  const { data: rally } = await supabase.from("rallies").select("creator_id").eq("id", id).single();
  if (rally && rally.creator_id !== user.id) {
    await supabase.from("connections_log").insert({
      user_a_id: user.id,
      user_b_id: rally.creator_id,
      source: "rally",
    });
  }

  return NextResponse.json({ status: "interested" });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { error } = await supabase
    .from("rally_participants")
    .update({ status: "committed" })
    .eq("rally_id", id)
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Check if rally should be confirmed
  const { data: rally } = await supabase
    .from("rallies")
    .select("min_participants, status")
    .eq("id", id)
    .single();

  if (rally && rally.status === "gathering_interest") {
    const { count } = await supabase
      .from("rally_participants")
      .select("*", { count: "exact", head: true })
      .eq("rally_id", id)
      .eq("status", "committed");

    if (count && count >= rally.min_participants) {
      await supabase
        .from("rallies")
        .update({ status: "confirmed" })
        .eq("id", id);
    }
  }

  return NextResponse.json({ status: "committed" });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { error } = await supabase
    .from("rally_participants")
    .delete()
    .eq("rally_id", id)
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ status: null });
}
