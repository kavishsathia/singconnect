import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Get basic stats via RPC
  const { data: basicStats } = await supabase.rpc("get_community_stats");

  // Top connectors
  const { data: topConnectors } = await supabase
    .from("connections_log")
    .select("user_a_id")
    .limit(100);

  const connectorCounts: Record<string, number> = {};
  (topConnectors || []).forEach((c) => {
    connectorCounts[c.user_a_id] = (connectorCounts[c.user_a_id] || 0) + 1;
  });

  const topConnectorIds = Object.entries(connectorCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  let topConnectorProfiles: { user: Record<string, unknown>; count: number }[] = [];
  if (topConnectorIds.length > 0) {
    const { data: profiles } = await supabase
      .from("users")
      .select("id, username, display_name, avatar_url")
      .in("id", topConnectorIds.map(([id]) => id));

    topConnectorProfiles = topConnectorIds.map(([id, count]) => ({
      user: profiles?.find((p) => p.id === id) || { id, display_name: "Unknown" },
      count,
    }));
  }

  // Top rally organizers
  const { data: rallyCreators } = await supabase
    .from("rallies")
    .select("creator_id")
    .in("status", ["confirmed", "completed"]);

  const organizerCounts: Record<string, number> = {};
  (rallyCreators || []).forEach((r) => {
    organizerCounts[r.creator_id] = (organizerCounts[r.creator_id] || 0) + 1;
  });

  const topOrganizerIds = Object.entries(organizerCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  let topOrganizerProfiles: { user: Record<string, unknown>; count: number }[] = [];
  if (topOrganizerIds.length > 0) {
    const { data: profiles } = await supabase
      .from("users")
      .select("id, username, display_name, avatar_url")
      .in("id", topOrganizerIds.map(([id]) => id));

    topOrganizerProfiles = topOrganizerIds.map(([id, count]) => ({
      user: profiles?.find((p) => p.id === id) || { id, display_name: "Unknown" },
      count,
    }));
  }

  // Popular interests
  const { data: allUsers } = await supabase
    .from("users")
    .select("interests");

  const interestCounts: Record<string, number> = {};
  (allUsers || []).forEach((u) => {
    (u.interests || []).forEach((i: string) => {
      interestCounts[i] = (interestCounts[i] || 0) + 1;
    });
  });

  const popularInterests = Object.entries(interestCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([interest, count]) => ({ interest, count }));

  // Connection sources breakdown
  const { data: connectionSources } = await supabase
    .from("connections_log")
    .select("source");

  const sourceCounts: Record<string, number> = {};
  (connectionSources || []).forEach((c) => {
    sourceCounts[c.source] = (sourceCounts[c.source] || 0) + 1;
  });

  const sources = Object.entries(sourceCounts).map(([source, count]) => ({
    source,
    count,
  }));

  // Personal stats
  const { count: myConnections } = await supabase
    .from("connections_log")
    .select("*", { count: "exact", head: true })
    .or(`user_a_id.eq.${user.id},user_b_id.eq.${user.id}`);

  const { count: myRallies } = await supabase
    .from("rallies")
    .select("*", { count: "exact", head: true })
    .eq("creator_id", user.id);

  return NextResponse.json({
    ...basicStats,
    top_connectors: topConnectorProfiles,
    top_organizers: topOrganizerProfiles,
    popular_interests: popularInterests,
    connection_sources: sources,
    my_connections: myConnections || 0,
    my_rallies: myRallies || 0,
  });
}
