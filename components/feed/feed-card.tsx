"use client";

import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { formatRelativeTime } from "@/lib/utils";
import type { Post } from "@/lib/types";

interface FeedCardProps {
  post: Post;
}

export function FeedCard({ post }: FeedCardProps) {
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
            <span className="text-xs text-muted-foreground">
              @{post.author?.username}
            </span>
          </div>
          <span className="text-xs text-muted-foreground">
            {formatRelativeTime(post.created_at)}
          </span>
        </div>
      </div>
      <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
        {post.content}
      </p>
    </Card>
  );
}
