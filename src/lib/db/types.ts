export interface ProfileRecord {
  id: string;
  email: string;
  full_name: string;
  role: "participant" | "admin";
  created_at: string;
}

export interface ParticipantRecord {
  id: string;
  profile_id: string | null;
  participant_code: string;
  full_name: string;
  usn: string;
  phone: string;
  email: string;
  total_points: number;
  games_completed: number;
  tie_breaker_score: number;
  created_at: string;
  updated_at: string;
  rank?: number;
}

export interface GameRecord {
  id: number;
  slug: string;
  name: string;
  zone: string;
  description: string;
  how_to_play: string;
  winning_condition: string;
  estimated_duration: string;
  required_equipment: string;
  banner_image: string;
  status: "active" | "upcoming" | "completed" | "paused";
  is_featured: number;
  scoring_type?: "single_winner" | "skill_based";
  max_raw_points?: number;
  normalized_max?: number;
  rank_points_json?: string;
  scoring_notes?: string;
}

export interface GameResultRecord {
  id: string;
  participant_id: string;
  game_id: number;
  game_name?: string;
  game_slug?: string;
  raw_points: number;
  max_possible_points: number;
  normalized_score: number;
  finishing_rank: number | null;
  performance_note: string;
  status: "draft" | "approved" | "published";
  approved_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface PointsTransactionRecord {
  id: string;
  participant_id: string;
  participant_name?: string;
  participant_code?: string;
  game_id: number | null;
  game_name?: string;
  result_id: string | null;
  action_type: "award" | "correction" | "tie_breaker";
  previous_score: number;
  new_score: number;
  delta: number;
  reason: string;
  admin_id: string | null;
  created_at: string;
}

export interface AuditLogRecord {
  id: string;
  actor_id: string | null;
  actor_email: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details: string;
  created_at: string;
}
