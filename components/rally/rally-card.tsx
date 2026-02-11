"use client";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn, formatRelativeTime, getRallyColor } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { MapPin, Calendar, Users, ChevronUp } from "lucide-react";
import { useState } from "react";
import type { Rally } from "@/lib/types";

interface RallyCardProps {
  rally: Rally;
  onUpdate?: (rally: Rally) => void;
}

export function RallyCard({ rally, onUpdate }: RallyCardProps) {
  const [userStatus, setUserStatus] = useState(rally.user_status);
  const [committedCount, setCommittedCount] = useState(rally.committed_count || 0);
  const [participantCount, setParticipantCount] = useState(rally.participant_count || 0);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const progress = rally.min_participants > 0
    ? Math.min((committedCount / rally.min_participants) * 100, 100)
    : 0;

  const statusBadge = {
    gathering_interest: { label: "Gathering interest", variant: "warning" as const },
    confirmed: { label: "Confirmed", variant: "success" as const },
    completed: { label: "Completed", variant: "muted" as const },
    cancelled: { label: "Cancelled", variant: "muted" as const },
  }[rally.status];

  const handleJoin = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/rallies/${rally.id}/join`, { method: "POST" });
      if (res.ok) {
        setUserStatus("interested");
        setParticipantCount((c) => c + 1);
        toast("You're in!", "success");
      }
    } catch {
      toast("Failed to join", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCommit = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/rallies/${rally.id}/join`, { method: "PATCH" });
      if (res.ok) {
        setUserStatus("committed");
        setCommittedCount((c) => c + 1);
        toast("You're committed!", "success");
      }
    } catch {
      toast("Failed to commit", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleLeave = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/rallies/${rally.id}/join`, { method: "DELETE" });
      if (res.ok) {
        if (userStatus === "committed") setCommittedCount((c) => c - 1);
        setParticipantCount((c) => c - 1);
        setUserStatus(null);
        toast("Left rally", "info");
      }
    } catch {
      toast("Failed to leave", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      className="p-0 overflow-hidden"
      style={{ backgroundColor: getRallyColor(rally.category) }}
    >
      <div className="p-6 bg-card/80 backdrop-blur-sm">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
              <Badge>{rally.category}</Badge>
            </div>
            <h3 className="text-lg leading-snug">{rally.title}</h3>
          </div>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          {rally.description}
        </p>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mb-4">
          {rally.location && (
            <span className="flex items-center gap-1">
              <MapPin size={12} strokeWidth={1.5} />
              {rally.location}
            </span>
          )}
          {rally.proposed_date && (
            <span className="flex items-center gap-1">
              <Calendar size={12} strokeWidth={1.5} />
              {new Date(rally.proposed_date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Users size={12} strokeWidth={1.5} />
            {participantCount} interested
          </span>
        </div>

        {/* Progress bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-muted-foreground">
              {committedCount} of {rally.min_participants} committed
            </span>
            {rally.max_participants && (
              <span className="text-muted-foreground">
                max {rally.max_participants}
              </span>
            )}
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progress}%`,
                background: `linear-gradient(90deg, var(--color-accent), var(--color-success))`,
              }}
            />
          </div>
        </div>

        {/* Creator + actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Avatar
              src={rally.creator?.avatar_url}
              name={rally.creator?.display_name || "User"}
              id={rally.creator_id}
              size="sm"
            />
            <span className="text-xs text-muted-foreground">
              by {rally.creator?.display_name}
            </span>
          </div>

          <div className="flex gap-2">
            {!userStatus && (
              <Button size="sm" onClick={handleJoin} disabled={loading}>
                Join
              </Button>
            )}
            {userStatus === "interested" && (
              <>
                <Button size="sm" variant="secondary" onClick={handleLeave} disabled={loading}>
                  Leave
                </Button>
                <Button size="sm" onClick={handleCommit} disabled={loading}>
                  <ChevronUp size={14} strokeWidth={1.5} className="mr-1" />
                  Commit
                </Button>
              </>
            )}
            {userStatus === "committed" && (
              <Button size="sm" variant="secondary" onClick={handleLeave} disabled={loading}>
                Leave
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
