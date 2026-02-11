"use client";

import { useState, useEffect } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { UserPlus, UserMinus, MapPin } from "lucide-react";
import type { User } from "@/lib/types";

interface ProfilePanelProps {
  user: User;
  currentUser: User | null;
}

export function ProfilePanel({ user, currentUser }: ProfilePanelProps) {
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const mutualInterests = currentUser?.interests?.filter((i) =>
    user.interests?.includes(i)
  ) || [];

  useEffect(() => {
    const checkFollow = async () => {
      const res = await fetch(`/api/follows?user_id=${currentUser?.id}`);
      const data = await res.json();
      setIsFollowing(data.following?.includes(user.id) || false);
    };
    if (currentUser) checkFollow();
  }, [user.id, currentUser]);

  const toggleFollow = async () => {
    setLoading(true);
    try {
      if (isFollowing) {
        await fetch("/api/follows", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ following_id: user.id }),
        });
        setIsFollowing(false);
        toast("Unfollowed", "info");
      } else {
        await fetch("/api/follows", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ following_id: user.id }),
        });
        setIsFollowing(true);
        toast("Following!", "success");
      }
    } catch {
      toast("Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col items-center text-center">
        <Avatar src={user.avatar_url} name={user.display_name} id={user.id} size="xl" />
        <h3 className="text-lg mt-3">{user.display_name}</h3>
        <p className="text-xs text-muted-foreground">@{user.username}</p>
        {user.location && (
          <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
            <MapPin size={12} strokeWidth={1.5} />
            {user.location}
          </div>
        )}
      </div>

      <Button
        variant={isFollowing ? "secondary" : "primary"}
        size="sm"
        onClick={toggleFollow}
        disabled={loading}
        className="w-full"
      >
        {isFollowing ? (
          <>
            <UserMinus size={14} strokeWidth={1.5} className="mr-1.5" />
            Following
          </>
        ) : (
          <>
            <UserPlus size={14} strokeWidth={1.5} className="mr-1.5" />
            Follow
          </>
        )}
      </Button>

      {user.bio && (
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1.5">About</p>
          <p className="text-sm leading-relaxed">{user.bio}</p>
        </div>
      )}

      {user.interests && user.interests.length > 0 && (
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">Interests</p>
          <div className="flex flex-wrap gap-1.5">
            {user.interests.map((interest) => (
              <Badge
                key={interest}
                variant={mutualInterests.includes(interest) ? "accent" : "default"}
              >
                {interest}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {mutualInterests.length > 0 && (
        <div className="p-3 bg-accent-soft/30 rounded-[var(--radius-md)]">
          <p className="text-xs text-accent font-medium">
            {mutualInterests.length} shared interest{mutualInterests.length !== 1 ? "s" : ""}
          </p>
        </div>
      )}
    </div>
  );
}
