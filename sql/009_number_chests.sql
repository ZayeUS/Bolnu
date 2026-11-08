-- Sticker chest after five, counting medal chest after ten.
-- Shift is guarded so a second run does not move the path again.

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM nodes n
    JOIN modules m ON m.id = n.module_id
    WHERE m.slug = 'numbers' AND n.title = 'Sticker Chest'
  ) AND NOT EXISTS (
    SELECT 1
    FROM nodes n
    JOIN modules m ON m.id = n.module_id
    WHERE m.slug = 'numbers' AND n.position_index > 10
  ) THEN
    UPDATE nodes AS n
    SET position_index = n.position_index + 100
    FROM modules AS m
    WHERE n.module_id = m.id
      AND m.slug = 'numbers'
      AND n.position_index >= 6;

    UPDATE nodes AS n
    SET position_index = n.position_index - 99
    FROM modules AS m
    WHERE n.module_id = m.id
      AND m.slug = 'numbers'
      AND n.position_index >= 106;
  END IF;
END $$;

INSERT INTO nodes (module_id, title, node_type, position_index, required_stars)
SELECT m.id, 'Sticker Chest', 'chest', 6, 0
FROM modules m
WHERE m.slug = 'numbers'
  AND NOT EXISTS (
    SELECT 1 FROM nodes n
    WHERE n.module_id = m.id AND n.position_index = 6
  );

INSERT INTO nodes (module_id, title, node_type, position_index, required_stars)
SELECT m.id, 'Counting Chest', 'chest', 12, 0
FROM modules m
WHERE m.slug = 'numbers'
  AND NOT EXISTS (
    SELECT 1 FROM nodes n
    WHERE n.module_id = m.id AND n.position_index = 12
  );

INSERT INTO node_steps (node_id, step_order, exercise_type, content)
SELECT n.id, 1, 'flashcard', '{"english":"Numbers","nepali":"अंक","phonetic":"An-ka","art":"count-sticker"}'::jsonb
FROM nodes n
JOIN modules m ON m.id = n.module_id
WHERE m.slug = 'numbers'
  AND n.position_index = 6
  AND NOT EXISTS (
    SELECT 1 FROM node_steps s WHERE s.node_id = n.id AND s.step_order = 1
  );

INSERT INTO node_steps (node_id, step_order, exercise_type, content)
SELECT n.id, 1, 'flashcard', '{"english":"Counting Medal","nepali":"गन्ती पदक","phonetic":"Gan-ti pa-dak","art":"chest","prize":"medal","medal":"count-medal"}'::jsonb
FROM nodes n
JOIN modules m ON m.id = n.module_id
WHERE m.slug = 'numbers'
  AND n.position_index = 12
  AND NOT EXISTS (
    SELECT 1 FROM node_steps s WHERE s.node_id = n.id AND s.step_order = 1
  );

INSERT INTO medals (slug, module_id, title, nepali, phonetic, description, art)
SELECT 'count-medal', m.id, 'Counting Medal', 'गन्ती पदक', 'Gan-ti pa-dak', 'For counting all the way to ten.', 'count-medal'
FROM modules m
WHERE m.slug = 'numbers'
ON CONFLICT (slug) DO NOTHING;
