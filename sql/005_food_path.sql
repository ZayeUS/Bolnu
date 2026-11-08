INSERT INTO modules (slug, title, description, is_locked, sort_order)
VALUES ('food', 'Yummy Nepali Foods', 'A tasty first walk through Nepali words.', false, 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO nodes (module_id, title, node_type, position_index, required_stars)
SELECT m.id, v.title, v.node_type, v.position_index, 0
FROM modules m
JOIN (
  VALUES
    ('Momo Magic', 'standard', 1),
    ('Sel Roti Sweet', 'standard', 2),
    ('Sticker Chest', 'chest', 3),
    ('Chiya Time', 'standard', 4),
    ('Dal Bhat Power', 'standard', 5),
    ('Feast Chest', 'chest', 6)
) AS v(title, node_type, position_index) ON true
WHERE m.slug = 'food'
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
    (1, '{"english":"Momo","nepali":"मम","phonetic":"Mo-mo","art":"momo"}'),
    (2, '{"english":"Sel Roti","nepali":"सेल रोटी","phonetic":"Sel ro-ti","art":"sel-roti"}'),
    (3, '{"english":"Sticker","nepali":"स्टिकर","phonetic":"Sti-ker","art":"chest"}'),
    (4, '{"english":"Chiya","nepali":"चिया","phonetic":"Chi-ya","art":"chiya"}'),
    (5, '{"english":"Dal Bhat","nepali":"दाल भात","phonetic":"Dal bhat","art":"dal-bhat"}'),
    (6, '{"english":"Feast","nepali":"भोज","phonetic":"Bhoj","art":"chest"}')
) AS v(position_index, content) ON v.position_index = n.position_index
WHERE m.slug = 'food'
  AND NOT EXISTS (
    SELECT 1 FROM node_steps s WHERE s.node_id = n.id AND s.step_order = 1
  );

INSERT INTO items (module_id, english_word, nepali_script, phonetic, image_url)
SELECT m.id, v.english_word, v.nepali_script, v.phonetic, v.image_url
FROM modules m
JOIN (
  VALUES
    ('Momo', 'मम', 'Mo-mo', 'momo'),
    ('Sel Roti', 'सेल रोटी', 'Sel ro-ti', 'sel-roti'),
    ('Chiya', 'चिया', 'Chi-ya', 'chiya'),
    ('Dal Bhat', 'दाल भात', 'Dal bhat', 'dal-bhat')
) AS v(english_word, nepali_script, phonetic, image_url) ON true
WHERE m.slug = 'food'
  AND NOT EXISTS (
    SELECT 1 FROM items i
    WHERE i.module_id = m.id AND i.english_word = v.english_word
  );
