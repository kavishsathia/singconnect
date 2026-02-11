"use client";

import { useState, useEffect, useCallback } from "react";
import { FeedCard } from "@/components/feed/feed-card";
import { CensusCard } from "@/components/feed/census-card";
import { CreatePostModal } from "@/components/feed/create-post-modal";
import { Button } from "@/components/ui/button";
import { CardSkeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Plus, Newspaper, RefreshCw } from "lucide-react";
import type { Post } from "@/lib/types";

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch("/api/feed");
      const data = await res.json();
      setPosts(data.posts || []);
    } catch {
      // Silent fail
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchPosts();
  };

  const handlePostCreated = (post: Post) => {
    setPosts((prev) => [post, ...prev]);
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl">Feed</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            What&apos;s happening in your community
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw
              size={18}
              strokeWidth={1.5}
              className={refreshing ? "animate-spin" : ""}
            />
          </Button>
          <Button onClick={() => setShowCreate(true)}>
            <Plus size={16} strokeWidth={1.5} className="mr-1.5" />
            Post
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4 stagger-children">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={Newspaper}
          title="Your feed starts here"
          description="Be the first to share something with the community."
          action={
            <Button onClick={() => setShowCreate(true)}>
              <Plus size={16} strokeWidth={1.5} className="mr-1.5" />
              Create a post
            </Button>
          }
        />
      ) : (
        <div className="space-y-4 stagger-children">
          {posts.map((post) =>
            post.type === "census" ? (
              <CensusCard key={post.id} post={post} />
            ) : (
              <FeedCard key={post.id} post={post} />
            )
          )}
        </div>
      )}

      <CreatePostModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={handlePostCreated}
      />
    </div>
  );
}
