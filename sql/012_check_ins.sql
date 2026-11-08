-- One check-in per Eastern calendar day. The day is chosen in the app, not here.
CREATE TABLE IF NOT EXISTS user_check_ins (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (user_id, day)
);
