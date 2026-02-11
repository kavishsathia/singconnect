import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase.rpc("get_user_conversations", {
    p_user_id: user.id,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Transform into clean format
  const conversations = (data || []).map((row: Record<string, unknown>) => ({
    id: row.conversation_id,
    created_at: row.conversation_created_at,
    other_user: {
      id: row.other_user_id,
      username: row.other_username,
      display_name: row.other_display_name,
      avatar_url: row.other_avatar_url,
      bio: row.other_bio,
      interests: row.other_interests,
      location: row.other_location,
    },
    last_message: row.last_message_content
      ? {
          content: row.last_message_content,
          created_at: row.last_message_created_at,
          sender_id: row.last_message_sender_id,
        }
      : null,
  }));

  return NextResponse.json({ conversations });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { other_user_id } = await request.json();

  // Check if conversation already exists
  const { data: existing } = await supabase.rpc("get_user_conversations", {
    p_user_id: user.id,
  });

  const existingConvo = (existing || []).find(
    (row: Record<string, unknown>) => row.other_user_id === other_user_id
  );

  if (existingConvo) {
    return NextResponse.json({ conversation_id: existingConvo.conversation_id });
  }

  // Create new conversation
  const { data: conversation, error: convoError } = await supabase
    .from("conversations")
    .insert({})
    .select()
    .single();

  if (convoError) return NextResponse.json({ error: convoError.message }, { status: 500 });

  // Add participants
  const { error: participantsError } = await supabase
    .from("conversation_participants")
    .insert([
      { conversation_id: conversation.id, user_id: user.id },
      { conversation_id: conversation.id, user_id: other_user_id },
    ]);

  if (participantsError) {
    return NextResponse.json({ error: participantsError.message }, { status: 500 });
  }

  // Log the connection
  await supabase.from("connections_log").insert({
    user_a_id: user.id,
    user_b_id: other_user_id,
    source: "search",
  });

  return NextResponse.json({ conversation_id: conversation.id });
}
