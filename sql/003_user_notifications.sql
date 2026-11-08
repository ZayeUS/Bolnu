CREATE TABLE IF NOT EXISTS user_notifications (
  id SERIAL PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL,
  scheduled_time TIME NOT NULL,
  days_of_week INT[] DEFAULT '{1,2,3,4,5,6,7}',
  is_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS user_notifications_user_type_idx
  ON user_notifications (user_id, notification_type);
