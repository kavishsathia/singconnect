"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { Sparkles, MessageCircle, X, ChevronRight } from "lucide-react";
import type { ConnectionSuggestion, User } from "@/lib/types";

interface SuggestedConnectionsProps {
  onStartChat: (user: User) => void;
  onClose: () => void;
}

export function SuggestedConnections({ onStartChat, onClose }: SuggestedConnectionsProps) {
  const [suggestions, setSuggestions] = useState<ConnectionSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const { toast } = useToast();

  const fetchSuggestions = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/agent/connect", { method: "POST" });
      const data = await res.json();
      setSuggestions(data.suggestions || []);
      setLoaded(true);
    } catch {
      toast("Failed to get suggestions", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-2 mb-2 p-3 bg-accent-soft/30 rounded-[var(--radius-lg)] border border-accent/10">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Sparkles size={14} strokeWidth={1.5} className="text-accent" />
          <span className="text-xs font-medium text-accent">Suggested for you</span>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-muted/50 rounded transition-colors cursor-pointer">
          <X size={14} strokeWidth={1.5} className="text-muted-foreground" />
        </button>
      </div>

      {!loaded && !loading && (
        <Button variant="secondary" size="sm" onClick={fetchSuggestions} className="w-full">
          <Sparkles size={14} strokeWidth={1.5} className="mr-1.5" />
          Find connections
        </Button>
      )}

      {loading && (
        <div className="space-y-3 py-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-3 h-3 rounded-full bg-accent/30 skeleton-pulse" />
            Thinking of people you&apos;d click with...
          </div>
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      )}

      {loaded && suggestions.length === 0 && (
        <p className="text-xs text-muted-foreground py-2 text-center">
          No new suggestions right now. Check back later!
        </p>
      )}

      {loaded && suggestions.length > 0 && (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {suggestions.map((s) => (
            <div
              key={s.user.id}
              className="p-2.5 bg-card rounded-[var(--radius-md)] shadow-[var(--shadow-rest)]"
            >
              <div className="flex items-center gap-2.5 mb-1.5">
                <Avatar src={s.user.avatar_url} name={s.user.display_name} id={s.user.id} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{s.user.display_name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {s.user.interests?.slice(0, 3).join(" · ")}
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mb-2 leading-relaxed">
                {s.reasoning}
              </p>
              <button
                onClick={() => onStartChat(s.user)}
                className="flex items-center gap-1.5 text-xs text-accent hover:underline cursor-pointer"
              >
                <MessageCircle size={12} strokeWidth={1.5} />
                Start chat
                <ChevronRight size={10} strokeWidth={1.5} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
