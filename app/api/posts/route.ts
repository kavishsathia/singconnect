import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { content, type = "post", census_options } = body;

  if (!content?.trim()) {
    return NextResponse.json({ error: "Content is required" }, { status: 400 });
  }

  const { data: post, error: postError } = await supabase
    .from("posts")
    .insert({ author_id: user.id, content: content.trim(), type })
    .select()
    .single();

  if (postError) return NextResponse.json({ error: postError.message }, { status: 500 });

  // Create census options if applicable
  if (type === "census" && census_options?.length > 0) {
    const options = census_options.map((text: string) => ({
      post_id: post.id,
      option_text: text.trim(),
    }));

    const { error: optionsError } = await supabase
      .from("census_options")
      .insert(options);

    if (optionsError) {
      return NextResponse.json({ error: optionsError.message }, { status: 500 });
    }
  }

  // Fetch the complete post with author and options
  const { data: fullPost } = await supabase
    .from("posts")
    .select(`*, author:users!author_id(*), census_options(*)`)
    .eq("id", post.id)
    .single();

  return NextResponse.json({ post: fullPost });
}
