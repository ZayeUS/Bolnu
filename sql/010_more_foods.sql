-- Four more foods, then the feast chest at the end of the path.
-- The shift runs once: only while the feast chest is still the sixth stop.

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM nodes n
    JOIN modules m ON m.id = n.module_id
    WHERE m.slug = 'food' AND n.title = 'Feast Chest' AND n.position_index = 6
  ) AND NOT EXISTS (
    SELECT 1
    FROM nodes n
    JOIN modules m ON m.id = n.module_id
    WHERE m.slug = 'food' AND n.title = 'Dhai'
  ) THEN
    UPDATE nodes AS n
    SET position_index = 10
    FROM modules AS m
    WHERE n.module_id = m.id
      AND m.slug = 'food'
      AND n.title = 'Feast Chest';
  END IF;
END $$;

INSERT INTO nodes (module_id, title, node_type, position_index, required_stars)
SELECT m.id, v.title, 'standard', v.position_index, 0
FROM modules m
JOIN (
  VALUES
    ('Dhai', 6),
    ('Saag', 7),
    ('Chatamari', 8),
    ('Thukpa Time', 9)
) AS v(title, position_index) ON true
WHERE m.slug = 'food'
  AND NOT EXISTS (
    SELECT 1 FROM nodes n
    WHERE n.module_id = m.id AND n.title = v.title
  );

INSERT INTO node_steps (node_id, step_order, exercise_type, content)
SELECT n.id, 1, 'flashcard', v.content::jsonb
FROM nodes n
JOIN modules m ON m.id = n.module_id
JOIN (
  VALUES
    ('Dhai', '{"english":"Dhai","nepali":"दही","phonetic":"Dha-hi","art":"dhai"}'),
    ('Saag', '{"english":"Saag","nepali":"साग","phonetic":"Saag","art":"saag"}'),
    ('Chatamari', '{"english":"Chatamari","nepali":"चाटामरी","phonetic":"Chaa-ta-ma-ri","art":"chatamari"}'),
    ('Thukpa Time', '{"english":"Thukpa","nepali":"थुक्पा","phonetic":"Thuk-pa","art":"thukpa"}')
) AS v(title, content) ON v.title = n.title
WHERE m.slug = 'food'
  AND NOT EXISTS (
    SELECT 1 FROM node_steps s WHERE s.node_id = n.id AND s.step_order = 1
  );

INSERT INTO node_steps (node_id, step_order, exercise_type, content)
SELECT n.id, 2, 'match', v.content::jsonb
FROM nodes n
JOIN modules m ON m.id = n.module_id
JOIN (
  VALUES
    ('Dhai', '{"english":"Dhai","nepali":"दही","phonetic":"Dha-hi","art":"dhai","choices":["dhai","saag","chatamari"]}'),
    ('Saag', '{"english":"Saag","nepali":"साग","phonetic":"Saag","art":"saag","choices":["saag","thukpa","momo"]}'),
    ('Chatamari', '{"english":"Chatamari","nepali":"चाटामरी","phonetic":"Chaa-ta-ma-ri","art":"chatamari","choices":["chatamari","sel-roti","dhai"]}'),
    ('Thukpa Time', '{"english":"Thukpa","nepali":"थुक्पा","phonetic":"Thuk-pa","art":"thukpa","choices":["thukpa","dal-bhat","chiya"]}')
) AS v(title, content) ON v.title = n.title
WHERE m.slug = 'food'
  AND NOT EXISTS (
    SELECT 1 FROM node_steps s WHERE s.node_id = n.id AND s.step_order = 2
  );

INSERT INTO items (module_id, english_word, nepali_script, phonetic, image_url)
SELECT m.id, v.english_word, v.nepali_script, v.phonetic, v.image_url
FROM modules m
JOIN (
  VALUES
    ('Dhai', 'दही', 'Dha-hi', 'dhai'),
    ('Saag', 'साग', 'Saag', 'saag'),
    ('Chatamari', 'चाटामरी', 'Chaa-ta-ma-ri', 'chatamari'),
    ('Thukpa', 'थुक्पा', 'Thuk-pa', 'thukpa')
) AS v(english_word, nepali_script, phonetic, image_url) ON true
WHERE m.slug = 'food'
  AND NOT EXISTS (
    SELECT 1 FROM items i
    WHERE i.module_id = m.id AND i.english_word = v.english_word
  );
