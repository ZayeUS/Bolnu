UPDATE modules SET sort_order = 5 WHERE slug = 'travel';

INSERT INTO modules (slug, title, description, is_locked, sort_order)
VALUES ('body', 'Body Parts', 'Head, hands, and the parts you use every day.', false, 4)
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
    ('Head', 'standard', 1),
    ('Eyes', 'standard', 2),
    ('Ears', 'standard', 3),
    ('Nose', 'standard', 4),
    ('Sticker Chest', 'chest', 5),
    ('Mouth', 'standard', 6),
    ('Hands', 'standard', 7),
    ('Feet', 'standard', 8),
    ('Body Chest', 'chest', 9)
) AS v(title, node_type, position_index) ON true
WHERE m.slug = 'body'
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
    (1, '{"english":"Head","nepali":"टाउको","phonetic":"Tau-ko","art":"tauko"}'),
    (2, '{"english":"Eyes","nepali":"आँखा","phonetic":"Aak-haa","art":"aakha"}'),
    (3, '{"english":"Ears","nepali":"कान","phonetic":"Kaan","art":"kaan"}'),
    (4, '{"english":"Nose","nepali":"नाक","phonetic":"Naak","art":"naak"}'),
    (5, '{"english":"Body","nepali":"शरीर","phonetic":"Sha-rir","art":"body-sticker"}'),
    (6, '{"english":"Mouth","nepali":"मुख","phonetic":"Mukh","art":"mukh"}'),
    (7, '{"english":"Hands","nepali":"हात","phonetic":"Haat","art":"haat"}'),
    (8, '{"english":"Feet","nepali":"खुट्टा","phonetic":"Khut-taa","art":"khutta"}'),
    (9, '{"english":"Body Medal","nepali":"शरीर पदक","phonetic":"Sha-rir pa-dak","art":"chest","prize":"medal","medal":"body-medal"}')
) AS v(position_index, content) ON v.position_index = n.position_index
WHERE m.slug = 'body'
  AND NOT EXISTS (
    SELECT 1 FROM node_steps s WHERE s.node_id = n.id AND s.step_order = 1
  );

INSERT INTO node_steps (node_id, step_order, exercise_type, content)
SELECT n.id, 2, 'match', v.content::jsonb
FROM nodes n
JOIN modules m ON m.id = n.module_id
JOIN (
  VALUES
    (1, '{"english":"Head","nepali":"टाउको","phonetic":"Tau-ko","art":"tauko","choices":["tauko","aakha","kaan"]}'),
    (2, '{"english":"Eyes","nepali":"आँखा","phonetic":"Aak-haa","art":"aakha","choices":["aakha","tauko","naak"]}'),
    (3, '{"english":"Ears","nepali":"कान","phonetic":"Kaan","art":"kaan","choices":["kaan","aakha","mukh"]}'),
    (4, '{"english":"Nose","nepali":"नाक","phonetic":"Naak","art":"naak","choices":["naak","mukh","kaan"]}'),
    (6, '{"english":"Mouth","nepali":"मुख","phonetic":"Mukh","art":"mukh","choices":["mukh","naak","haat"]}'),
    (7, '{"english":"Hands","nepali":"हात","phonetic":"Haat","art":"haat","choices":["haat","khutta","mukh"]}'),
    (8, '{"english":"Feet","nepali":"खुट्टा","phonetic":"Khut-taa","art":"khutta","choices":["khutta","haat","kaan"]}')
) AS v(position_index, content) ON v.position_index = n.position_index
WHERE m.slug = 'body'
  AND NOT EXISTS (
    SELECT 1 FROM node_steps s WHERE s.node_id = n.id AND s.step_order = 2
  );

INSERT INTO items (module_id, english_word, nepali_script, phonetic, image_url)
SELECT m.id, v.english_word, v.nepali_script, v.phonetic, v.image_url
FROM modules m
JOIN (
  VALUES
    ('Head', 'टाउको', 'Tau-ko', 'tauko'),
    ('Eyes', 'आँखा', 'Aak-haa', 'aakha'),
    ('Ears', 'कान', 'Kaan', 'kaan'),
    ('Nose', 'नाक', 'Naak', 'naak'),
    ('Mouth', 'मुख', 'Mukh', 'mukh'),
    ('Hands', 'हात', 'Haat', 'haat'),
    ('Feet', 'खुट्टा', 'Khut-taa', 'khutta')
) AS v(english_word, nepali_script, phonetic, image_url) ON true
WHERE m.slug = 'body'
  AND NOT EXISTS (
    SELECT 1 FROM items i
    WHERE i.module_id = m.id AND i.english_word = v.english_word
  );

INSERT INTO medals (slug, module_id, title, nepali, phonetic, description, art)
SELECT 'body-medal', m.id, 'Body Medal', 'शरीर पदक', 'Sha-rir pa-dak', 'For learning the parts of the body.', 'body-medal'
FROM modules m
WHERE m.slug = 'body'
ON CONFLICT (slug) DO NOTHING;
