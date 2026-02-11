"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatRelativeTime, cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import type { Post, CensusOption } from "@/lib/types";
import { BarChart3 } from "lucide-react";

interface CensusCardProps {
  post: Post;
}

export function CensusCard({ post }: CensusCardProps) {
  const [options, setOptions] = useState<CensusOption[]>(post.census_options || []);
  const [userVote, setUserVote] = useState<string | null>(post.user_vote || null);
  const [voting, setVoting] = useState(false);
  const { toast } = useToast();

  const totalVotes = options.reduce((sum, o) => sum + o.vote_count, 0);

  const handleVote = async (optionId: string) => {
    if (userVote || voting) return;
    setVoting(true);

    // Optimistic update
    setUserVote(optionId);
    setOptions((prev) =>
      prev.map((o) =>
        o.id === optionId ? { ...o, vote_count: o.vote_count + 1 } : o
      )
    );

    try {
      const res = await fetch("/api/census/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ option_id: optionId, post_id: post.id }),
      });

      if (!res.ok) {
        // Rollback
        setUserVote(null);
        setOptions(post.census_options || []);
        const data = await res.json();
        toast(data.error || "Failed to vote", "error");
      }
    } catch {
      setUserVote(null);
      setOptions(post.census_options || []);
      toast("Failed to vote", "error");
    } finally {
      setVoting(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-start gap-3 mb-4">
        <Avatar
          src={post.author?.avatar_url}
          name={post.author?.display_name || "User"}
          id={post.author_id}
          size="md"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="font-medium text-sm">
              {post.author?.display_name}
            </span>
            <Badge variant="accent" className="text-[10px]">
              <BarChart3 size={10} className="mr-1" />
              Census
            </Badge>
          </div>
          <span className="text-xs text-muted-foreground">
            {formatRelativeTime(post.created_at)}
          </span>
        </div>
      </div>

      <p className="text-[15px] leading-relaxed mb-4">{post.content}</p>

      <div className="space-y-2">
        {options.map((option) => {
          const pct = totalVotes > 0 ? (option.vote_count / totalVotes) * 100 : 0;
          const isSelected = userVote === option.id;
          const hasVoted = !!userVote;

          return (
            <button
              key={option.id}
              onClick={() => handleVote(option.id)}
              disabled={hasVoted || voting}
              className={cn(
                "w-full relative text-left px-4 py-2.5 rounded-[var(--radius-md)] text-sm transition-all duration-200 cursor-pointer",
                "border border-border/60",
                !hasVoted && "hover:border-accent/40 hover:bg-accent-soft/30",
                isSelected && "border-accent bg-accent-soft/40",
                hasVoted && !isSelected && "opacity-70",
                (hasVoted || voting) && "cursor-default"
              )}
            >
              {hasVoted && (
                <div
                  className="absolute inset-0 rounded-[var(--radius-md)] bg-accent/8 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              )}
              <div className="relative flex items-center justify-between">
                <span className={cn(isSelected && "font-medium")}>
                  {option.option_text}
                </span>
                {hasVoted && (
                  <span className="text-xs text-muted-foreground ml-2">
                    {Math.round(pct)}%
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {totalVotes > 0 && (
        <p className="text-xs text-muted-foreground mt-3">
          {totalVotes} vote{totalVotes !== 1 ? "s" : ""}
        </p>
      )}
    </Card>
  );
}
