"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  Link2,
  Flag,
  TrendingUp,
  Award,
  Heart,
} from "lucide-react";

interface StatsData {
  total_connections: number;
  connections_this_week: number;
  connections_this_month: number;
  total_rallies: number;
  confirmed_rallies: number;
  completed_rallies: number;
  active_users: number;
  top_connectors: { user: Record<string, string>; count: number }[];
  top_organizers: { user: Record<string, string>; count: number }[];
  popular_interests: { interest: string; count: number }[];
  connection_sources: { source: string; count: number }[];
  my_connections: number;
  my_rallies: number;
}

export default function StatsPage() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/stats");
        const data = await res.json();
        setStats(data);
      } catch {
        // Silent
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="text-2xl mb-2">Community Pulse</h1>
        <p className="text-sm text-muted-foreground mb-8">
          A reflection of how we&apos;re growing together
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-[var(--radius-lg)]" />
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <Skeleton className="h-64 rounded-[var(--radius-lg)]" />
          <Skeleton className="h-64 rounded-[var(--radius-lg)]" />
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const totalSources = stats.connection_sources.reduce((s, c) => s + c.count, 0);

  const sourceLabels: Record<string, string> = {
    agent_match: "Agent Match",
    search: "Search",
    rally: "Rally",
  };

  const sourceColors: Record<string, string> = {
    agent_match: "var(--color-accent)",
    search: "var(--color-success)",
    rally: "var(--color-warning)",
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl">Community Pulse</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          A reflection of how we&apos;re growing together
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 stagger-children">
        <StatCard
          icon={Link2}
          label="Connections"
          value={stats.total_connections}
          sub={`+${stats.connections_this_week} this week`}
        />
        <StatCard
          icon={Flag}
          label="Rallies"
          value={stats.total_rallies}
          sub={`${stats.confirmed_rallies} confirmed`}
        />
        <StatCard
          icon={Users}
          label="Active Members"
          value={stats.active_users}
        />
        <StatCard
          icon={Heart}
          label="Your Connections"
          value={stats.my_connections}
          sub={`${stats.my_rallies} rallies`}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-8">
        {/* Community Champions */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Award size={16} strokeWidth={1.5} className="text-accent" />
            <h3 className="text-base">Community Champions</h3>
          </div>
          {stats.top_connectors.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Champions will appear as the community grows.
            </p>
          ) : (
            <div className="space-y-3">
              {stats.top_connectors.map((c, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-5 text-center font-medium">
                    {i + 1}
                  </span>
                  <Avatar
                    src={c.user.avatar_url}
                    name={c.user.display_name || "User"}
                    id={c.user.id || String(i)}
                    size="sm"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {c.user.display_name}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {c.count} connections
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Rally Organizers */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Flag size={16} strokeWidth={1.5} className="text-accent" />
            <h3 className="text-base">Rally Organizers</h3>
          </div>
          {stats.top_organizers.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Organizers will appear as rallies are created.
            </p>
          ) : (
            <div className="space-y-3">
              {stats.top_organizers.map((o, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-5 text-center font-medium">
                    {i + 1}
                  </span>
                  <Avatar
                    src={o.user.avatar_url}
                    name={o.user.display_name || "User"}
                    id={o.user.id || String(i)}
                    size="sm"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {o.user.display_name}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {o.count} rallies
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Popular interests */}
        <Card className="p-6">
          <h3 className="text-base mb-4">Trending Interests</h3>
          {stats.popular_interests.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Interests will trend as members fill out their profiles.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {stats.popular_interests.map((item) => (
                <Badge key={item.interest} variant="accent">
                  {item.interest}
                  <span className="ml-1 opacity-60">{item.count}</span>
                </Badge>
              ))}
            </div>
          )}
        </Card>

        {/* Connection sources */}
        <Card className="p-6">
          <h3 className="text-base mb-4">How People Connect</h3>
          {stats.connection_sources.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Connection data will appear as people start connecting.
            </p>
          ) : (
            <div className="space-y-3">
              {stats.connection_sources.map((source) => {
                const pct = totalSources > 0 ? (source.count / totalSources) * 100 : 0;
                return (
                  <div key={source.source}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span>{sourceLabels[source.source] || source.source}</span>
                      <span className="text-muted-foreground">{Math.round(pct)}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: sourceColors[source.source] || "var(--color-accent)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  label: string;
  value: number;
  sub?: string;
}) {
  return (
    <Card className="p-5">
      <Icon size={18} strokeWidth={1.5} className="text-muted-foreground mb-3" />
      <p className="font-[family-name:var(--font-serif)] text-2xl">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
      {sub && (
        <p className="text-[10px] text-accent mt-1 flex items-center gap-1">
          <TrendingUp size={10} strokeWidth={1.5} />
          {sub}
        </p>
      )}
    </Card>
  );
}
