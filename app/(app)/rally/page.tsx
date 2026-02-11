"use client";

import { useState, useEffect, useCallback } from "react";
import { RallyCard } from "@/components/rally/rally-card";
import { CreateRallyModal } from "@/components/rally/create-rally-modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CardSkeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { Plus, Flag } from "lucide-react";
import type { Rally } from "@/lib/types";

const categories = ["all", "social", "outdoor", "sports", "creative", "arts", "food", "tech", "wellness"];
const statuses = [
  { value: "", label: "All" },
  { value: "gathering_interest", label: "Gathering" },
  { value: "confirmed", label: "Confirmed" },
];

export default function RallyPage() {
  const [rallies, setRallies] = useState<Rally[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("");

  const fetchRallies = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== "all") params.set("category", selectedCategory);
      if (selectedStatus) params.set("status", selectedStatus);

      const res = await fetch(`/api/rallies?${params}`);
      const data = await res.json();
      setRallies(data.rallies || []);
    } catch {
      // Silent
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, selectedStatus]);

  useEffect(() => {
    fetchRallies();
  }, [fetchRallies]);

  const handleCreated = (rally: Rally) => {
    setRallies((prev) => [rally, ...prev]);
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl">Rally</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Bring people together around shared interests
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus size={16} strokeWidth={1.5} className="mr-1.5" />
          Create
        </Button>
      </div>

      {/* Filters */}
      <div className="space-y-3 mb-8">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "px-3 py-1.5 text-xs rounded-full transition-all cursor-pointer capitalize",
                selectedCategory === cat
                  ? "bg-accent text-accent-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          {statuses.map((s) => (
            <button
              key={s.value}
              onClick={() => setSelectedStatus(s.value)}
              className={cn(
                "px-3 py-1.5 text-xs rounded-full transition-all cursor-pointer",
                selectedStatus === s.value
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4 stagger-children">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : rallies.length === 0 ? (
        <EmptyState
          icon={Flag}
          title="No rallies yet — be the first to bring people together"
          description="Create a rally to gather people around a shared activity."
          action={
            <Button onClick={() => setShowCreate(true)}>
              <Plus size={16} strokeWidth={1.5} className="mr-1.5" />
              Create a rally
            </Button>
          }
        />
      ) : (
        <div className="space-y-4 stagger-children">
          {rallies.map((rally) => (
            <RallyCard key={rally.id} rally={rally} />
          ))}
        </div>
      )}

      <CreateRallyModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}
