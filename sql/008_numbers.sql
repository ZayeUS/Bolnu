UPDATE modules SET sort_order = 3 WHERE slug = 'travel';

INSERT INTO modules (slug, title, description, is_locked, sort_order)
VALUES ('numbers', 'Basic Numbers', 'Count from one to ten in Nepali.', false, 2)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  is_locked = false,
  sort_order = EXCLUDED.sort_order;

INSERT INTO nodes (module_id, title, node_type, position_index, required_stars)
SELECT m.id, v.title, 'standard', v.position_index, 0
FROM modules m
JOIN (
  VALUES
    ('One', 1),
    ('Two', 2),
    ('Three', 3),
    ('Four', 4),
    ('Five', 5),
    ('Six', 6),
    ('Seven', 7),
    ('Eight', 8),
    ('Nine', 9),
    ('Ten', 10)
) AS v(title, position_index) ON true
WHERE m.slug = 'numbers'
  AND NOT EXISTS (
    SELECT 1 FROM nodes n
    WHERE n.module_id = m.id AND n.position_index = v.position_index
  );

INSERT INTO node_steps (node_id, step_order, exercise_type, content)
SELECT n.id, 1, 'flashcard', v.content::jsonb
FROM nodes n
JOIN modules m ON m.id = n.module_id
JOIN (
  VALUES
    (1, '{"english":"1","nepali":"एक","phonetic":"Ek","art":"n1"}'),
    (2, '{"english":"2","nepali":"दुई","phonetic":"Du-i","art":"n2"}'),
    (3, '{"english":"3","nepali":"तीन","phonetic":"Tin","art":"n3"}'),
    (4, '{"english":"4","nepali":"चार","phonetic":"Char","art":"n4"}'),
    (5, '{"english":"5","nepali":"पाँच","phonetic":"Paanch","art":"n5"}'),
    (6, '{"english":"6","nepali":"छ","phonetic":"Chha","art":"n6"}'),
    (7, '{"english":"7","nepali":"सात","phonetic":"Saat","art":"n7"}'),
    (8, '{"english":"8","nepali":"आठ","phonetic":"Aath","art":"n8"}'),
    (9, '{"english":"9","nepali":"नौ","phonetic":"Nau","art":"n9"}'),
    (10, '{"english":"10","nepali":"दस","phonetic":"Das","art":"n10"}')
) AS v(position_index, content) ON v.position_index = n.position_index
WHERE m.slug = 'numbers'
  AND NOT EXISTS (
    SELECT 1 FROM node_steps s WHERE s.node_id = n.id AND s.step_order = 1
  );

INSERT INTO node_steps (node_id, step_order, exercise_type, content)
SELECT n.id, 2, 'match', v.content::jsonb
FROM nodes n
JOIN modules m ON m.id = n.module_id
JOIN (
  VALUES
    (1, '{"english":"1","nepali":"एक","phonetic":"Ek","art":"n1","choices":["n1","n2","n5"]}'),
    (2, '{"english":"2","nepali":"दुई","phonetic":"Du-i","art":"n2","choices":["n2","n1","n3"]}'),
    (3, '{"english":"3","nepali":"तीन","phonetic":"Tin","art":"n3","choices":["n3","n4","n1"]}'),
    (4, '{"english":"4","nepali":"चार","phonetic":"Char","art":"n4","choices":["n4","n5","n2"]}'),
    (5, '{"english":"5","nepali":"पाँच","phonetic":"Paanch","art":"n5","choices":["n5","n6","n3"]}'),
    (6, '{"english":"6","nepali":"छ","phonetic":"Chha","art":"n6","choices":["n6","n7","n4"]}'),
    (7, '{"english":"7","nepali":"सात","phonetic":"Saat","art":"n7","choices":["n7","n8","n5"]}'),
    (8, '{"english":"8","nepali":"आठ","phonetic":"Aath","art":"n8","choices":["n8","n9","n6"]}'),
    (9, '{"english":"9","nepali":"नौ","phonetic":"Nau","art":"n9","choices":["n9","n10","n7"]}'),
    (10, '{"english":"10","nepali":"दस","phonetic":"Das","art":"n10","choices":["n10","n8","n1"]}')
) AS v(position_index, content) ON v.position_index = n.position_index
WHERE m.slug = 'numbers'
  AND NOT EXISTS (
    SELECT 1 FROM node_steps s WHERE s.node_id = n.id AND s.step_order = 2
  );
