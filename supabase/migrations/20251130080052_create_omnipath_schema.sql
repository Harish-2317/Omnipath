/*
  # OmniPath - Complete Database Schema
  
  1. New Tables
    - `user_profiles` - User information and preferences
    - `career_paths` - Career recommendations for users
    - `learning_milestones` - Roadmap milestones for each career
    - `badges` - User achievements and badges
    - `assessments` - User assessment records
  
  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
*/

-- User Profiles Table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  age integer,
  gender text,
  education_level text NOT NULL,
  field_of_study text,
  work_domain text NOT NULL,
  career_goals text,
  learning_style jsonb,
  quiz_completed boolean DEFAULT false,
  onboarding_completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by text DEFAULT auth.jwt()->>'email'
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR created_by = auth.jwt()->>'email');

CREATE POLICY "Users can create own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR created_by = auth.jwt()->>'email');

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id OR created_by = auth.jwt()->>'email')
  WITH CHECK (auth.uid() = user_id OR created_by = auth.jwt()->>'email');

-- Career Paths Table
CREATE TABLE IF NOT EXISTS career_paths (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  match_percentage integer NOT NULL,
  description text,
  required_skills text[],
  salary_range jsonb,
  market_demand text,
  growth_potential text,
  education_level text,
  work_environment text,
  selected boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by text DEFAULT auth.jwt()->>'email'
);

ALTER TABLE career_paths ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own careers"
  ON career_paths FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR created_by = auth.jwt()->>'email');

CREATE POLICY "Users can create own careers"
  ON career_paths FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR created_by = auth.jwt()->>'email');

CREATE POLICY "Users can update own careers"
  ON career_paths FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id OR created_by = auth.jwt()->>'email')
  WITH CHECK (auth.uid() = user_id OR created_by = auth.jwt()->>'email');

CREATE POLICY "Users can delete own careers"
  ON career_paths FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id OR created_by = auth.jwt()->>'email');

-- Learning Milestones Table
CREATE TABLE IF NOT EXISTS learning_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  career_path_id uuid REFERENCES career_paths(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  order_number integer NOT NULL,
  category text,
  estimated_hours integer,
  resources jsonb,
  completed boolean DEFAULT false,
  completion_date timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by text DEFAULT auth.jwt()->>'email'
);

ALTER TABLE learning_milestones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own milestones"
  ON learning_milestones FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR created_by = auth.jwt()->>'email');

CREATE POLICY "Users can create own milestones"
  ON learning_milestones FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR created_by = auth.jwt()->>'email');

CREATE POLICY "Users can update own milestones"
  ON learning_milestones FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id OR created_by = auth.jwt()->>'email')
  WITH CHECK (auth.uid() = user_id OR created_by = auth.jwt()->>'email');

CREATE POLICY "Users can delete own milestones"
  ON learning_milestones FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id OR created_by = auth.jwt()->>'email');

-- Badges Table
CREATE TABLE IF NOT EXISTS badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  icon text,
  criteria text,
  earned_date timestamptz DEFAULT now(),
  badge_type text NOT NULL,
  rarity text DEFAULT 'common',
  created_at timestamptz DEFAULT now(),
  created_by text DEFAULT auth.jwt()->>'email'
);

ALTER TABLE badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own badges"
  ON badges FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR created_by = auth.jwt()->>'email');

CREATE POLICY "Users can create own badges"
  ON badges FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR created_by = auth.jwt()->>'email');

-- Assessments Table
CREATE TABLE IF NOT EXISTS assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  assessment_type text NOT NULL,
  status text DEFAULT 'not_started',
  responses jsonb,
  scores jsonb,
  completion_time integer,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by text DEFAULT auth.jwt()->>'email'
);

ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own assessments"
  ON assessments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR created_by = auth.jwt()->>'email');

CREATE POLICY "Users can create own assessments"
  ON assessments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR created_by = auth.jwt()->>'email');

CREATE POLICY "Users can update own assessments"
  ON assessments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id OR created_by = auth.jwt()->>'email')
  WITH CHECK (auth.uid() = user_id OR created_by = auth.jwt()->>'email');

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_career_paths_user_id ON career_paths(user_id);
CREATE INDEX IF NOT EXISTS idx_career_paths_selected ON career_paths(user_id, selected) WHERE selected = true;
CREATE INDEX IF NOT EXISTS idx_learning_milestones_career ON learning_milestones(career_path_id, order_number);
CREATE INDEX IF NOT EXISTS idx_badges_user_id ON badges(user_id, earned_date DESC);
CREATE INDEX IF NOT EXISTS idx_assessments_user_type ON assessments(user_id, assessment_type);

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_career_paths_updated_at BEFORE UPDATE ON career_paths
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_milestones_updated_at BEFORE UPDATE ON learning_milestones
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assessments_updated_at BEFORE UPDATE ON assessments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();