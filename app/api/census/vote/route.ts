import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { option_id, post_id } = await request.json();

  // Check if already voted
  const { data: existing } = await supabase
    .from("census_votes")
    .select()
    .eq("user_id", user.id)
    .eq("post_id", post_id)
    .single();

  if (existing) {
    return NextResponse.json({ error: "Already voted" }, { status: 400 });
  }

  // Insert vote
  const { error: voteError } = await supabase
    .from("census_votes")
    .insert({ user_id: user.id, option_id, post_id });

  if (voteError) return NextResponse.json({ error: voteError.message }, { status: 500 });

  // Increment vote count
  const { error: updateError } = await supabase.rpc("increment_vote_count", {
    p_option_id: option_id,
  });

  // Fallback: manual increment if RPC doesn't exist
  if (updateError) {
    const { data: option } = await supabase
      .from("census_options")
      .select("vote_count")
      .eq("id", option_id)
      .single();

    if (option) {
      await supabase
        .from("census_options")
        .update({ vote_count: option.vote_count + 1 })
        .eq("id", option_id);
    }
  }

  // Return updated options
  const { data: options } = await supabase
    .from("census_options")
    .select()
    .eq("post_id", post_id);

  return NextResponse.json({ options, user_vote: option_id });
}
