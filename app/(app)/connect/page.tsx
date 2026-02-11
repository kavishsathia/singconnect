"use client";

import { useState, useEffect, useCallback } from "react";
import { ConversationList } from "@/components/connect/conversation-list";
import { ChatPanel } from "@/components/connect/chat-panel";
import { ProfilePanel } from "@/components/connect/profile-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { MessageCircle } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import type { Conversation, User } from "@/lib/types";

export default function ConnectPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvoId, setSelectedConvoId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/conversations");
      const data = await res.json();
      setConversations(data.conversations || []);
    } catch {
      // Silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  const selectedConvo = conversations.find((c) => c.id === selectedConvoId);

  const handleStartChat = async (otherUser: User) => {
    // Check existing
    const existing = conversations.find(
      (c) => c.other_user?.id === otherUser.id
    );
    if (existing) {
      setSelectedConvoId(existing.id);
      return;
    }

    // Create new
    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ other_user_id: otherUser.id }),
    });
    const data = await res.json();
    if (data.conversation_id) {
      setSelectedConvoId(data.conversation_id);
      fetchConversations();
    }
  };

  return (
    <div className="flex h-screen">
      {/* Left: Conversation list */}
      <div className="w-80 border-r border-border/40 flex flex-col shrink-0 bg-sidebar/50">
        <ConversationList
          conversations={conversations}
          selectedId={selectedConvoId}
          onSelect={setSelectedConvoId}
          onStartChat={handleStartChat}
          loading={loading}
        />
      </div>

      {/* Center: Chat */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedConvo ? (
          <ChatPanel
            conversationId={selectedConvo.id}
            otherUser={selectedConvo.other_user!}
            currentUserId={user?.id || ""}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <EmptyState
              icon={MessageCircle}
              title="Your conversations live here"
              description="Search for someone or check the agent-suggested connections to get started."
            />
          </div>
        )}
      </div>

      {/* Right: Profile panel */}
      {selectedConvo?.other_user && (
        <div className="w-80 border-l border-border/40 shrink-0 hidden lg:block overflow-y-auto">
          <ProfilePanel
            user={selectedConvo.other_user}
            currentUser={user}
          />
        </div>
      )}
    </div>
  );
}
