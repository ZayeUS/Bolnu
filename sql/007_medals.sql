CREATE TABLE IF NOT EXISTS medals (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  module_id INT REFERENCES modules(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  nepali TEXT NOT NULL,
  phonetic TEXT NOT NULL,
  description TEXT NOT NULL,
  art TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_medals (
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  medal_id INT REFERENCES medals(id) ON DELETE CASCADE,
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (user_id, medal_id)
);

INSERT INTO medals (slug, module_id, title, nepali, phonetic, description, art)
SELECT 'feast-medal', m.id, 'Feast Medal', 'भोज पदक', 'Bhoj pa-dak', 'For finishing every food on the path.', 'feast-medal'
FROM modules m
WHERE m.slug = 'food'
ON CONFLICT (slug) DO NOTHING;

UPDATE node_steps AS s
SET content = s.content || '{"prize":"medal","medal":"feast-medal"}'::jsonb
FROM nodes AS n
JOIN modules AS m ON m.id = n.module_id
WHERE s.node_id = n.id
  AND m.slug = 'food'
  AND n.title = 'Feast Chest';

INSERT INTO user_medals (user_id, medal_id)
SELECT p.user_id, md.id
FROM user_node_progress p
JOIN nodes n ON n.id = p.node_id
JOIN modules m ON m.id = n.module_id AND m.slug = 'food'
JOIN medals md ON md.slug = 'feast-medal'
WHERE n.title = 'Feast Chest'
  AND p.completed_at IS NOT NULL
ON CONFLICT DO NOTHING;

INSERT INTO modules (slug, title, description, is_locked, sort_order)
VALUES ('travel', 'Travel', 'Buses, paths, and places around Nepal.', true, 2)
ON CONFLICT (slug) DO NOTHING;
