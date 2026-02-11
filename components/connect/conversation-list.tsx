"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SuggestedConnections } from "@/components/connect/suggested-connections";
import { cn, truncate, formatRelativeTime } from "@/lib/utils";
import { Search, Sparkles } from "lucide-react";
import type { Conversation, User } from "@/lib/types";

interface ConversationListProps {
  conversations: Conversation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onStartChat: (user: User) => void;
  loading: boolean;
}

export function ConversationList({
  conversations,
  selectedId,
  onSelect,
  onStartChat,
  loading,
}: ConversationListProps) {
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [searching, setSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleSearch = async (q: string) => {
    setSearch(q);
    if (!q.trim()) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    try {
      const res = await fetch(`/api/users/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setSearchResults(data.users || []);
    } catch {
      // Silent
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg">Messages</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowSuggestions(!showSuggestions)}
            className="text-accent"
          >
            <Sparkles size={14} strokeWidth={1.5} className="mr-1" />
            Discover
          </Button>
        </div>
        <div className="relative">
          <Search
            size={16}
            strokeWidth={1.5}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            placeholder="Search people..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className={cn(
              "w-full h-9 pl-9 pr-3 bg-muted/50 text-sm rounded-[var(--radius-md)]",
              "border-none placeholder:text-muted-foreground/60",
              "focus:outline-none focus:bg-muted/80 transition-colors"
            )}
          />
        </div>
      </div>

      {showSuggestions && (
        <SuggestedConnections onStartChat={onStartChat} onClose={() => setShowSuggestions(false)} />
      )}

      {/* Search results */}
      {search.trim() && (
        <div className="px-2 pb-2">
          {searching ? (
            <div className="px-3 py-4 space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : searchResults.length > 0 ? (
            searchResults.map((user) => (
              <button
                key={user.id}
                onClick={() => {
                  onStartChat(user);
                  setSearch("");
                  setSearchResults([]);
                }}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded-[var(--radius-md)] hover:bg-muted/60 transition-colors cursor-pointer text-left"
              >
                <Avatar src={user.avatar_url} name={user.display_name} id={user.id} size="sm" />
                <div>
                  <p className="text-sm font-medium">{user.display_name}</p>
                  <p className="text-xs text-muted-foreground">@{user.username}</p>
                </div>
              </button>
            ))
          ) : (
            <p className="text-xs text-muted-foreground text-center py-4">
              No people found
            </p>
          )}
        </div>
      )}

      {/* Conversation list */}
      <div className="flex-1 overflow-y-auto px-2">
        {loading ? (
          <div className="space-y-2 px-2 py-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3 py-3">
                <Skeleton className="w-10 h-10 rounded-full shrink-0" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="w-24 h-3" />
                  <Skeleton className="w-40 h-2.5" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          conversations.map((convo) => (
            <button
              key={convo.id}
              onClick={() => onSelect(convo.id)}
              className={cn(
                "flex items-center gap-3 w-full px-3 py-3 rounded-[var(--radius-md)] transition-all cursor-pointer text-left",
                selectedId === convo.id
                  ? "bg-sidebar-active"
                  : "hover:bg-muted/40"
              )}
            >
              <Avatar
                src={convo.other_user?.avatar_url}
                name={convo.other_user?.display_name || "User"}
                id={convo.other_user?.id || ""}
                size="md"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium truncate">
                    {convo.other_user?.display_name}
                  </span>
                  {convo.last_message && (
                    <span className="text-[10px] text-muted-foreground shrink-0 ml-2">
                      {formatRelativeTime(convo.last_message.created_at)}
                    </span>
                  )}
                </div>
                {convo.last_message && (
                  <p className="text-xs text-muted-foreground truncate">
                    {truncate(convo.last_message.content, 40)}
                  </p>
                )}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
