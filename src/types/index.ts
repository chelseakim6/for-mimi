export interface Pet {
  id: string;
  user_id: string;
  name: string;
  species: 'dog' | 'cat' | 'rabbit' | 'bird' | 'other';
  breed?: string;
  age_years: number;
  age_months: number;
  photo_url?: string;
  diagnosis: string;
  diagnosis_date: string;
  vet_name?: string;
  in_treatment: boolean;
  treatment_types: string[];
  emotional_state: string;
  notification_time: string;
  created_at: string;
}

export interface Checkin {
  id: string;
  pet_id: string;
  date: string;
  appetite_score: number; // 0-4
  water_intake: 'normal' | 'less' | 'barely' | 'none';
  pain_signals: string[];
  mobility_score: 'well' | 'slower' | 'struggling';
  had_joy_moment: boolean;
  joy_moment_text?: string;
  sought_company: boolean;
  rest_quality: 'comfortable' | 'restless' | 'more' | 'unsettled';
  overall_paw_rating: number; // 1-5
  notes?: string;
  computed_score: number; // 0-10
  day_type: 'good' | 'mixed' | 'difficult';
  created_at: string;
}

export interface AIResponse {
  id: string;
  pet_id: string;
  response_type: string;
  input_hash: string;
  response_json: unknown;
  created_at: string;
}

export interface Appointment {
  id: string;
  pet_id: string;
  appointment_date: string;
  vet_name: string;
  prep_generated: boolean;
  post_visit_notes?: string;
  medication_changes?: string;
  next_steps?: string;
  created_at: string;
}

export interface Memory {
  id: string;
  pet_id: string;
  entry_date: string;
  title: string;
  body?: string;
  photo_url?: string;
  entry_type: 'auto_joy' | 'manual' | 'milestone';
  checkin_id?: string;
  created_at: string;
}

export interface DailyInsight {
  insight_title: string;
  insight_body: string;
  suggested_actions: {
    title: string;
    description: string;
    category: string;
  }[];
}

export interface WeeklySummary {
  weekly_summary: string;
}

export interface ConditionOverview {
  condition_overview: string;
}

export interface VetPrepData {
  summary_bullets: string[];
  suggested_questions: string[];
}

export interface QoLData {
  per_category_interpretation: Record<string, string>;
  overall_interpretation: string;
  overall_score: number;
}

// App state
export interface AppState {
  pet: Pet | null;
  checkins: Checkin[];
  todayCheckin: Checkin | null;
  isOnboarded: boolean;
}
