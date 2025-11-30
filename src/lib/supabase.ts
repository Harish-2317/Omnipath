import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface UserProfile {
  id: string;
  user_id: string;
  age?: number;
  gender?: string;
  education_level: string;
  field_of_study?: string;
  work_domain: string;
  career_goals?: string;
  learning_style?: {
    primary: 'visual' | 'auditory' | 'kinesthetic' | 'reading_writing';
    score: Record<string, number>;
  };
  quiz_completed: boolean;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface CareerPath {
  id: string;
  user_id: string;
  title: string;
  match_percentage: number;
  description?: string;
  required_skills?: string[];
  salary_range?: {
    min: number;
    max: number;
    currency: string;
  };
  market_demand?: string;
  growth_potential?: string;
  education_level?: string;
  work_environment?: string;
  selected: boolean;
  created_at: string;
  updated_at: string;
}

export interface LearningMilestone {
  id: string;
  user_id: string;
  career_path_id: string;
  title: string;
  description?: string;
  order_number: number;
  category?: string;
  estimated_hours?: number;
  resources?: Array<{
    title: string;
    url: string;
    type: string;
  }>;
  completed: boolean;
  completion_date?: string;
  created_at: string;
  updated_at: string;
}

export interface Badge {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  icon?: string;
  criteria?: string;
  earned_date: string;
  badge_type: string;
  rarity: string;
  created_at: string;
}

export interface Assessment {
  id: string;
  user_id: string;
  assessment_type: string;
  status: string;
  responses?: any;
  scores?: any;
  completion_time?: number;
  started_at?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}
