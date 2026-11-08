UPDATE modules SET sort_order = 4 WHERE slug = 'travel';

INSERT INTO modules (slug, title, description, is_locked, sort_order)
VALUES ('family', 'Family', 'Moms, dads, and the people at home.', false, 3)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  is_locked = false,
  sort_order = EXCLUDED.sort_order;

INSERT INTO nodes (module_id, title, node_type, position_index, required_stars)
SELECT m.id, v.title, v.node_type, v.position_index, 0
FROM modules m
JOIN (
  VALUES
    ('Dad', 'standard', 1),
    ('Mom', 'standard', 2),
    ('Grandpa', 'standard', 3),
    ('Grandma', 'standard', 4),
    ('Big Brother', 'standard', 5),
    ('Sticker Chest', 'chest', 6),
    ('Big Sister', 'standard', 7),
    ('Little Brother', 'standard', 8),
    ('Little Sister', 'standard', 9),
    ('Uncle', 'standard', 10),
    ('Aunt', 'standard', 11),
    ('Family Chest', 'chest', 12)
) AS v(title, node_type, position_index) ON true
WHERE m.slug = 'family'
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
    (1, '{"english":"Dad","nepali":"बुबा","phonetic":"Bu-baa","art":"baba"}'),
    (2, '{"english":"Mom","nepali":"आमा","phonetic":"Aa-maa","art":"aama"}'),
    (3, '{"english":"Grandpa","nepali":"बाजे","phonetic":"Ba-je","art":"baje"}'),
    (4, '{"english":"Grandma","nepali":"बज्यै","phonetic":"Baj-yai","art":"bajyai"}'),
    (5, '{"english":"Big Brother","nepali":"दाइ","phonetic":"Daai","art":"dai"}'),
    (6, '{"english":"Family","nepali":"परिवार","phonetic":"Pa-ri-waar","art":"family-sticker"}'),
    (7, '{"english":"Big Sister","nepali":"दिदी","phonetic":"Di-di","art":"didi"}'),
    (8, '{"english":"Little Brother","nepali":"भाइ","phonetic":"Bhaai","art":"bhai"}'),
    (9, '{"english":"Little Sister","nepali":"बहिनी","phonetic":"Ba-hi-ni","art":"bahini"}'),
    (10, '{"english":"Uncle","nepali":"काका","phonetic":"Kaa-kaa","art":"kaka"}'),
    (11, '{"english":"Aunt","nepali":"काकी","phonetic":"Kaa-ki","art":"kaki"}'),
    (12, '{"english":"Family Medal","nepali":"परिवार पदक","phonetic":"Pa-ri-waar pa-dak","art":"chest","prize":"medal","medal":"family-medal"}')
) AS v(position_index, content) ON v.position_index = n.position_index
WHERE m.slug = 'family'
  AND NOT EXISTS (
    SELECT 1 FROM node_steps s WHERE s.node_id = n.id AND s.step_order = 1
  );

INSERT INTO node_steps (node_id, step_order, exercise_type, content)
SELECT n.id, 2, 'match', v.content::jsonb
FROM nodes n
JOIN modules m ON m.id = n.module_id
JOIN (
  VALUES
    (1, '{"english":"Dad","nepali":"बुबा","phonetic":"Bu-baa","art":"baba","choices":["baba","aama","baje"]}'),
    (2, '{"english":"Mom","nepali":"आमा","phonetic":"Aa-maa","art":"aama","choices":["aama","baba","bajyai"]}'),
    (3, '{"english":"Grandpa","nepali":"बाजे","phonetic":"Ba-je","art":"baje","choices":["baje","baba","bajyai"]}'),
    (4, '{"english":"Grandma","nepali":"बज्यै","phonetic":"Baj-yai","art":"bajyai","choices":["bajyai","aama","baje"]}'),
    (5, '{"english":"Big Brother","nepali":"दाइ","phonetic":"Daai","art":"dai","choices":["dai","bhai","didi"]}'),
    (7, '{"english":"Big Sister","nepali":"दिदी","phonetic":"Di-di","art":"didi","choices":["didi","bahini","dai"]}'),
    (8, '{"english":"Little Brother","nepali":"भाइ","phonetic":"Bhaai","art":"bhai","choices":["bhai","dai","bahini"]}'),
    (9, '{"english":"Little Sister","nepali":"बहिनी","phonetic":"Ba-hi-ni","art":"bahini","choices":["bahini","didi","bhai"]}'),
    (10, '{"english":"Uncle","nepali":"काका","phonetic":"Kaa-kaa","art":"kaka","choices":["kaka","baba","kaki"]}'),
    (11, '{"english":"Aunt","nepali":"काकी","phonetic":"Kaa-ki","art":"kaki","choices":["kaki","aama","kaka"]}')
) AS v(position_index, content) ON v.position_index = n.position_index
WHERE m.slug = 'family'
  AND NOT EXISTS (
    SELECT 1 FROM node_steps s WHERE s.node_id = n.id AND s.step_order = 2
  );

INSERT INTO items (module_id, english_word, nepali_script, phonetic, image_url)
SELECT m.id, v.english_word, v.nepali_script, v.phonetic, v.image_url
FROM modules m
JOIN (
  VALUES
    ('Dad', 'बुबा', 'Bu-baa', 'baba'),
    ('Mom', 'आमा', 'Aa-maa', 'aama'),
    ('Grandpa', 'बाजे', 'Ba-je', 'baje'),
    ('Grandma', 'बज्यै', 'Baj-yai', 'bajyai'),
    ('Big Brother', 'दाइ', 'Daai', 'dai'),
    ('Big Sister', 'दिदी', 'Di-di', 'didi'),
    ('Little Brother', 'भाइ', 'Bhaai', 'bhai'),
    ('Little Sister', 'बहिनी', 'Ba-hi-ni', 'bahini'),
    ('Uncle', 'काका', 'Kaa-kaa', 'kaka'),
    ('Aunt', 'काकी', 'Kaa-ki', 'kaki')
) AS v(english_word, nepali_script, phonetic, image_url) ON true
WHERE m.slug = 'family'
  AND NOT EXISTS (
    SELECT 1 FROM items i
    WHERE i.module_id = m.id AND i.english_word = v.english_word
  );

INSERT INTO medals (slug, module_id, title, nepali, phonetic, description, art)
SELECT 'family-medal', m.id, 'Family Medal', 'परिवार पदक', 'Pa-ri-waar pa-dak', 'For learning the people in the family.', 'family-medal'
FROM modules m
WHERE m.slug = 'family'
ON CONFLICT (slug) DO NOTHING;
