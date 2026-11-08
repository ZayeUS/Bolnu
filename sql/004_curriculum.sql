ALTER TABLE users
  ADD COLUMN IF NOT EXISTS expo_push_token TEXT,
  ADD COLUMN IF NOT EXISTS notifications_enabled BOOLEAN DEFAULT true;

CREATE TABLE IF NOT EXISTS modules (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  is_locked BOOLEAN DEFAULT false,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS nodes (
  id SERIAL PRIMARY KEY,
  module_id INT REFERENCES modules(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  node_type TEXT DEFAULT 'standard',
  position_index INT NOT NULL,
  required_stars INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (module_id, position_index)
);

CREATE TABLE IF NOT EXISTS node_steps (
  id SERIAL PRIMARY KEY,
  node_id INT REFERENCES nodes(id) ON DELETE CASCADE,
  step_order INT NOT NULL,
  exercise_type TEXT NOT NULL,
  content JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (node_id, step_order)
);

CREATE TABLE IF NOT EXISTS items (
  id SERIAL PRIMARY KEY,
  module_id INT REFERENCES modules(id) ON DELETE CASCADE,
  english_word TEXT NOT NULL,
  nepali_script TEXT NOT NULL,
  phonetic TEXT NOT NULL,
  image_url TEXT,
  audio_url TEXT
);

CREATE TABLE IF NOT EXISTS user_node_progress (
  id SERIAL PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  node_id INT REFERENCES nodes(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'locked',
  stars_earned INT DEFAULT 0 CHECK (stars_earned BETWEEN 0 AND 3),
  attempts INT DEFAULT 0,
  completed_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (user_id, node_id)
);

CREATE TABLE IF NOT EXISTS user_module_progress (
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  module_id INT REFERENCES modules(id) ON DELETE CASCADE,
  is_unlocked BOOLEAN DEFAULT false,
  total_stars INT DEFAULT 0,
  current_node_id INT REFERENCES nodes(id),
  PRIMARY KEY (user_id, module_id)
);
