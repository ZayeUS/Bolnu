import { getSql } from '@/server/db';
import type {
  LearningConcept,
  LearningMedal,
  LearningNode,
  LearningPath,
  LearningSticker,
  LessonStep,
  NextUnit,
  NodePrize,
  PathNodeStatus,
} from '@/types/path';

const ART = new Set([
  'momo',
  'sel-roti',
  'chiya',
  'dal-bhat',
  'dhai',
  'saag',
  'chatamari',
  'thukpa',
  'chest',
  'count-sticker',
  'family-sticker',
  'baba',
  'aama',
  'baje',
  'bajyai',
  'dai',
  'didi',
  'bhai',
  'bahini',
  'kaka',
  'kaki',
  'tauko',
  'aakha',
  'kaan',
  'naak',
  'mukh',
  'haat',
  'khutta',
  'body-sticker',
  'n1',
  'n2',
  'n3',
  'n4',
  'n5',
  'n6',
  'n7',
  'n8',
  'n9',
  'n10',
]);

type StepContent = {
  english?: unknown;
  nepali?: unknown;
  phonetic?: unknown;
  art?: unknown;
  choices?: unknown;
  prize?: unknown;
  medal?: unknown;
};

type NodeRow = {
  id: number;
  title: string;
  node_type: string | null;
  position_index: number;
  stars_earned: number | null;
  completed_at: string | null;
  step_order: number | null;
  exercise_type: string | null;
  content: unknown;
};

function text(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function readContent(value: unknown): StepContent {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as StepContent;
    } catch {
      return {};
    }
  }
  if (value && typeof value === 'object') return value as StepContent;
  return {};
}

function artKey(value: unknown, fallback: string): string {
  return typeof value === 'string' && ART.has(value) ? value : fallback;
}

function addDays(day: string, amount: number): string {
  const [year, month, date] = day.split('-').map(Number);
  if (!year || !month || !date) return day;
  const next = new Date(Date.UTC(year, month - 1, date + amount));
  return next.toISOString().slice(0, 10);
}

function streakFromDays(days: string[], today: string): number {
  if (days.length === 0 || !today) return 0;
  const practiced = new Set(days);
  let cursor = today;
  if (!practiced.has(today)) {
    const yesterday = addDays(today, -1);
    if (!practiced.has(yesterday)) return 0;
    cursor = yesterday;
  }
  let count = 0;
  while (practiced.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

function choiceKeys(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && ART.has(item));
}

function starsForAttempt(nodeType: 'standard' | 'chest', mistakes: number): number {
  if (nodeType === 'chest') return 0;
  if (mistakes <= 0) return 3;
  if (mistakes === 1) return 2;
  return 1;
}

function prizeFor(content: StepContent, nodeType: 'standard' | 'chest', english: string): NodePrize | null {
  if (content.prize === 'medal' || content.prize === 'sticker') return content.prize;
  if (nodeType !== 'chest') return null;
  return english === 'Feast' ? 'medal' : 'sticker';
}

function presentNodes(rows: NodeRow[]): LearningNode[] {
  const grouped = new Map<number, LearningNode & { completed: boolean }>();

  for (const row of rows) {
    const id = Number(row.id);
    let node = grouped.get(id);
    if (!node) {
      const nodeType = row.node_type === 'chest' ? 'chest' : 'standard';
      node = {
        id,
        title: row.title,
        nodeType,
        position: Number(row.position_index),
        status: 'locked',
        stars: Math.min(3, Math.max(0, Number(row.stars_earned ?? 0))),
        english: row.title,
        nepali: '',
        phonetic: '',
        art: nodeType === 'chest' ? 'chest' : 'momo',
        prize: null,
        medalSlug: null,
        steps: [],
        completed: row.completed_at != null,
      };
      grouped.set(id, node);
    }

    if (row.step_order == null) continue;
    const content = readContent(row.content);
    const step: LessonStep = {
      order: Number(row.step_order),
      exerciseType: row.exercise_type === 'match' ? 'match' : 'flashcard',
      english: text(content.english, row.title),
      nepali: text(content.nepali),
      phonetic: text(content.phonetic),
      art: artKey(content.art, node.nodeType === 'chest' ? 'chest' : 'momo'),
      choices: choiceKeys(content.choices),
    };
    node.steps.push(step);
    if (node.steps.length === 1) {
      node.english = step.english;
      node.nepali = step.nepali;
      node.phonetic = step.phonetic;
      node.art = step.art;
      node.prize = prizeFor(content, node.nodeType, step.english);
      node.medalSlug = node.prize === 'medal' ? text(content.medal, 'feast-medal') : null;
    }
  }

  const ordered = [...grouped.values()].sort((a, b) => a.position - b.position);
  let opened = false;
  return ordered.map((node) => {
    let status: PathNodeStatus = 'locked';
    if (node.completed) status = 'completed';
    else if (!opened) {
      status = 'active';
      opened = true;
    }
    return {
      id: node.id,
      title: node.title,
      nodeType: node.nodeType,
      position: node.position,
      status,
      stars: node.stars,
      english: node.english,
      nepali: node.nepali,
      phonetic: node.phonetic,
      art: node.art,
      prize: node.prize,
      medalSlug: node.medalSlug,
      steps: node.steps,
    };
  });
}

type ModuleRow = {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  sort_order: number;
  is_locked: boolean;
};

type ConceptRow = {
  slug: string;
  title: string;
  description: string | null;
  is_locked: boolean;
  lesson_count: number | string;
  completed_count: number | string;
};

type StickerRow = {
  id: number;
  title: string;
  module_slug: string;
  node_type: string | null;
  completed_at: string | null;
  content: unknown;
};

async function loadPath(userId: string, slug: string | null): Promise<{ path: LearningPath; moduleId: number }> {
  const sql = getSql();
  const profiles = await sql`
    SELECT display_name
    FROM users
    WHERE id = ${userId}
    LIMIT 1
  `;
  const profile = profiles[0] as { display_name: string | null } | undefined;
  if (!profile) {
    throw new Error('Finish creating your profile first');
  }

  let module: ModuleRow | null = null;
  if (slug) {
    const modules = await sql`
      SELECT id, slug, title, description, sort_order, is_locked
      FROM modules
      WHERE slug = ${slug}
      LIMIT 1
    `;
    module = (modules[0] as ModuleRow | undefined) ?? null;
    if (!module || module.is_locked) {
      throw new Error('That lesson is not open yet');
    }
  }

  const [nodeRows, starRows, dayRows, clockRows, medalRows, nextRows, conceptRows, stickerRows] = await Promise.all([
    module
      ? sql`
          SELECT n.id, n.title, n.node_type, n.position_index, p.stars_earned, p.completed_at,
                 s.step_order, s.exercise_type, s.content
          FROM nodes n
          JOIN modules m ON m.id = n.module_id
          LEFT JOIN user_node_progress p ON p.node_id = n.id AND p.user_id = ${userId}
          LEFT JOIN node_steps s ON s.node_id = n.id
          WHERE m.slug = ${module.slug}
          ORDER BY n.position_index, s.step_order
        `
      : Promise.resolve([]),
    sql`
      SELECT COALESCE(SUM(stars_earned), 0) AS stars
      FROM user_node_progress
      WHERE user_id = ${userId}
    `,
    sql`
      SELECT to_char(day, 'YYYY-MM-DD') AS day
      FROM user_check_ins
      WHERE user_id = ${userId}
      ORDER BY day DESC
    `,
    sql`
      SELECT to_char((NOW() AT TIME ZONE 'America/New_York')::date, 'YYYY-MM-DD') AS today,
             EXISTS (
               SELECT 1 FROM user_check_ins
               WHERE user_id = ${userId}
                 AND day = (NOW() AT TIME ZONE 'America/New_York')::date
             ) AS checked_in
    `,
    sql`
      SELECT md.slug, md.title, md.nepali, md.phonetic, md.description, md.art,
             (um.user_id IS NOT NULL) AS earned
      FROM medals md
      LEFT JOIN user_medals um ON um.medal_id = md.id AND um.user_id = ${userId}
      ORDER BY md.id
    `,
    sql`
      SELECT slug, title, description, is_locked
      FROM modules
      WHERE is_locked = true
      ORDER BY sort_order
      LIMIT 1
    `,
    sql`
      SELECT m.slug, m.title, m.description, m.is_locked,
             COUNT(n.id) AS lesson_count,
             COUNT(p.completed_at) AS completed_count
      FROM modules m
      LEFT JOIN nodes n ON n.module_id = m.id
      LEFT JOIN user_node_progress p
        ON p.node_id = n.id AND p.user_id = ${userId} AND p.completed_at IS NOT NULL
      GROUP BY m.id
      ORDER BY m.sort_order
    `,
    sql`
      SELECT n.id, n.title, m.slug AS module_slug, n.node_type, p.completed_at, s.content
      FROM nodes n
      JOIN modules m ON m.id = n.module_id
      LEFT JOIN user_node_progress p ON p.node_id = n.id AND p.user_id = ${userId}
      LEFT JOIN node_steps s ON s.node_id = n.id AND s.step_order = 1
      WHERE m.is_locked = false
      ORDER BY m.sort_order, n.position_index
    `,
  ]);

  const nodes = presentNodes(nodeRows as NodeRow[]);
  const stickers: LearningSticker[] = (stickerRows as StickerRow[]).flatMap((row) => {
    const nodeType = row.node_type === 'chest' ? 'chest' : 'standard';
    const content = readContent(row.content);
    const english = text(content.english, row.title);
    const prize = prizeFor(content, nodeType, english);
    if (prize === 'medal') return [];
    // Numbers is a counting unit. Only its sticker chest is collectible.
    if (row.module_slug === 'numbers' && prize !== 'sticker') return [];
    return [{
      id: Number(row.id),
      english,
      nepali: text(content.nepali),
      phonetic: text(content.phonetic),
      art: artKey(content.art, nodeType === 'chest' ? 'chest' : 'momo'),
      unlocked: row.completed_at != null,
    }];
  });
  const concepts: LearningConcept[] = (conceptRows as ConceptRow[]).map((row) => {
    const lessonCount = Number(row.lesson_count);
    return {
      slug: row.slug,
      title: row.title,
      description: row.description ?? '',
      lessonCount,
      completedCount: Number(row.completed_count),
      comingSoon: row.is_locked || lessonCount === 0,
    };
  });
  const medals: LearningMedal[] = (medalRows as LearningMedal[]).map((medal) => ({
    slug: text(medal.slug),
    title: text(medal.title),
    nepali: text(medal.nepali),
    phonetic: text(medal.phonetic),
    description: text(medal.description),
    art: text(medal.art, 'feast-medal'),
    earned: Boolean(medal.earned),
  }));
  const next = nextRows[0] as
    | { slug: string; title: string; description: string | null; is_locked: boolean }
    | undefined;
  const nextUnit: NextUnit | null = next
    ? {
        slug: next.slug,
        title: next.title,
        description: next.description ?? 'A new walk is on the way.',
        comingSoon: next.is_locked !== false,
      }
    : null;

  const stars = Number((starRows[0] as { stars: number | string } | undefined)?.stars ?? 0);
  const clock = clockRows[0] as { today?: string; checked_in?: boolean | string } | undefined;
  const today = text(clock?.today);
  const days = (dayRows as { day: string }[]).map((row) => row.day);

  return {
    moduleId: Number(module?.id ?? 0),
    path: {
      displayName: profile.display_name,
      streak: streakFromDays(days, today),
      checkedIn: clock?.checked_in === true || clock?.checked_in === 't' || clock?.checked_in === 'true',
      stars,
      module: {
        slug: module?.slug ?? '',
        title: module?.title ?? 'Learn',
        description: module?.description ?? 'Pick something to practice.',
      },
      concepts,
      nodes,
      stickers,
      medals,
      nextUnit,
    },
  };
}

export async function checkInToday(userId: string): Promise<LearningPath> {
  const sql = getSql();
  await sql`
    INSERT INTO user_check_ins (user_id, day)
    VALUES (${userId}, (NOW() AT TIME ZONE 'America/New_York')::date)
    ON CONFLICT (user_id, day) DO NOTHING
  `;
  return getLearningPath(userId);
}

export async function getLearningPath(userId: string, moduleSlug?: string | null): Promise<LearningPath> {
  const loaded = await loadPath(userId, moduleSlug ?? null);
  return loaded.path;
}

export async function completeLearningNode(
  userId: string,
  nodeId: number,
  mistakes: number,
): Promise<LearningPath> {
  if (!Number.isInteger(nodeId) || nodeId < 1) {
    throw new Error('That lesson is not open yet');
  }

  const safeMistakes = Number.isInteger(mistakes) && mistakes > 0 ? Math.min(mistakes, 12) : 0;
  const sqlForOwner = getSql();
  const owners = await sqlForOwner`
    SELECT m.slug
    FROM nodes n
    JOIN modules m ON m.id = n.module_id
    WHERE n.id = ${nodeId}
    LIMIT 1
  `;
  const ownerSlug = text((owners[0] as { slug?: string } | undefined)?.slug);
  if (!ownerSlug) {
    throw new Error('That lesson is not open yet');
  }
  const loaded = await loadPath(userId, ownerSlug);
  const target = loaded.path.nodes.find((node) => node.id === nodeId);
  if (!target || target.status === 'locked') {
    throw new Error('That lesson is not open yet');
  }
  const replaying = target.status === 'completed';

  const stars = starsForAttempt(target.nodeType, safeMistakes);
  const active = loaded.path.nodes.find((node) => node.status === 'active');
  const next = active ? loaded.path.nodes.find((node) => node.position > active.position) : undefined;
  const currentNodeId = next?.id ?? active?.id ?? target.id;
  const sql = getSql();
  const writes = [
    sql`
      INSERT INTO user_node_progress (
        user_id, node_id, status, stars_earned, attempts, completed_at, updated_at
      )
      VALUES (${userId}, ${nodeId}, 'completed', ${stars}, 1, NOW(), NOW())
      ON CONFLICT (user_id, node_id) DO UPDATE SET
        status = 'completed',
        stars_earned = LEAST(3, GREATEST(user_node_progress.stars_earned, EXCLUDED.stars_earned)),
        attempts = user_node_progress.attempts + 1,
        completed_at = COALESCE(user_node_progress.completed_at, NOW()),
        updated_at = NOW()
    `,
    sql`
      INSERT INTO user_module_progress (user_id, module_id, is_unlocked, total_stars, current_node_id)
      VALUES (
        ${userId},
        ${loaded.moduleId},
        true,
        (SELECT COALESCE(SUM(stars_earned), 0) FROM user_node_progress WHERE user_id = ${userId}),
        ${currentNodeId}
      )
      ON CONFLICT (user_id, module_id) DO UPDATE SET
        is_unlocked = true,
        total_stars = (
          SELECT COALESCE(SUM(stars_earned), 0) FROM user_node_progress WHERE user_id = ${userId}
        ),
        current_node_id = CASE
          WHEN ${replaying} THEN user_module_progress.current_node_id
          ELSE ${currentNodeId}
        END
    `,
  ];
  if (!replaying && target.prize === 'medal' && target.medalSlug) {
    writes.push(sql`
      INSERT INTO user_medals (user_id, medal_id)
      SELECT ${userId}, id
      FROM medals
      WHERE slug = ${target.medalSlug}
      ON CONFLICT DO NOTHING
    `);
  }

  await sql.transaction(writes);

  return getLearningPath(userId, ownerSlug);
}
