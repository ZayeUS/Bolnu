INSERT INTO node_steps (node_id, step_order, exercise_type, content)
SELECT n.id, 2, 'match', v.content::jsonb
FROM nodes n
JOIN modules m ON m.id = n.module_id
JOIN (
  VALUES
    (1, '{"english":"Momo","nepali":"मम","phonetic":"Mo-mo","art":"momo","choices":["momo","sel-roti","chiya"]}'),
    (2, '{"english":"Sel Roti","nepali":"सेल रोटी","phonetic":"Sel ro-ti","art":"sel-roti","choices":["sel-roti","dal-bhat","momo"]}'),
    (4, '{"english":"Chiya","nepali":"चिया","phonetic":"Chi-ya","art":"chiya","choices":["chiya","momo","dal-bhat"]}'),
    (5, '{"english":"Dal Bhat","nepali":"दाल भात","phonetic":"Dal bhat","art":"dal-bhat","choices":["dal-bhat","chiya","sel-roti"]}')
) AS v(position_index, content) ON v.position_index = n.position_index
WHERE m.slug = 'food'
  AND NOT EXISTS (
    SELECT 1 FROM node_steps s WHERE s.node_id = n.id AND s.step_order = 2
  );
