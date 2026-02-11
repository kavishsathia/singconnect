export interface User {
  id: string;
  email: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string;
  interests: string[];
  location: string;
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  author_id: string;
  content: string;
  type: "post" | "census";
  media_urls: string[] | null;
  created_at: string;
  author?: User;
  census_options?: CensusOption[];
  user_vote?: string | null;
}

export interface CensusOption {
  id: string;
  post_id: string;
  option_text: string;
  vote_count: number;
}

export interface Conversation {
  id: string;
  created_at: string;
  other_user?: User;
  last_message?: Message;
  unread_count?: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  sender?: User;
}

export interface Rally {
  id: string;
  creator_id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  proposed_date: string | null;
  min_participants: number;
  max_participants: number | null;
  status: "gathering_interest" | "confirmed" | "completed" | "cancelled";
  created_at: string;
  creator?: User;
  participant_count?: number;
  committed_count?: number;
  user_status?: "interested" | "committed" | null;
}

export interface RallyParticipant {
  rally_id: string;
  user_id: string;
  status: "interested" | "committed";
  created_at: string;
  user?: User;
}

export interface ConnectionSuggestion {
  user: User;
  reasoning: string;
  icebreaker: string;
}

export interface RallySuggestion {
  title: string;
  description: string;
  category: string;
  reasoning: string;
}

export interface Stats {
  total_connections: number;
  connections_this_week: number;
  connections_this_month: number;
  total_rallies: number;
  confirmed_rallies: number;
  completed_rallies: number;
  active_users: number;
  top_connectors: { user: User; count: number }[];
  top_organizers: { user: User; count: number }[];
  popular_interests: { interest: string; count: number }[];
  connection_sources: { source: string; count: number }[];
}
