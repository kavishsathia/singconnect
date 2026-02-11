import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const page = parseInt(request.nextUrl.searchParams.get("page") || "0");
  const limit = 20;
  const offset = page * limit;

  const { data: posts, error } = await supabase
    .from("posts")
    .select(`
      *,
      author:users!author_id(*),
      census_options(*)
    `)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Get user votes for census posts
  const censusPostIds = posts
    ?.filter((p) => p.type === "census")
    .map((p) => p.id) || [];

  let userVotes: Record<string, string> = {};
  if (censusPostIds.length > 0) {
    const { data: votes } = await supabase
      .from("census_votes")
      .select("post_id, option_id")
      .eq("user_id", user.id)
      .in("post_id", censusPostIds);

    if (votes) {
      userVotes = Object.fromEntries(
        votes.map((v) => [v.post_id, v.option_id])
      );
    }
  }

  const enrichedPosts = posts?.map((post) => ({
    ...post,
    user_vote: userVotes[post.id] || null,
  }));

  return NextResponse.json({ posts: enrichedPosts });
}
