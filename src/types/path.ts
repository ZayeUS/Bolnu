export type PathNodeStatus = 'completed' | 'active' | 'locked';

export type LessonStep = {
  order: number;
  exerciseType: 'flashcard' | 'match';
  english: string;
  nepali: string;
  phonetic: string;
  art: string;
  choices: string[];
};

export type NodePrize = 'sticker' | 'medal';

export type LearningNode = {
  id: number;
  title: string;
  nodeType: 'standard' | 'chest';
  position: number;
  status: PathNodeStatus;
  stars: number;
  english: string;
  nepali: string;
  phonetic: string;
  art: string;
  prize: NodePrize | null;
  medalSlug: string | null;
  steps: LessonStep[];
};

export type LearningMedal = {
  slug: string;
  title: string;
  nepali: string;
  phonetic: string;
  description: string;
  art: string;
  earned: boolean;
};

export type NextUnit = {
  slug: string;
  title: string;
  description: string;
  comingSoon: boolean;
};

export type LearningSticker = {
  id: number;
  english: string;
  nepali: string;
  phonetic: string;
  art: string;
  unlocked: boolean;
};

export type LearningConcept = {
  slug: string;
  title: string;
  description: string;
  lessonCount: number;
  completedCount: number;
  comingSoon: boolean;
};

export type LearningPath = {
  displayName: string | null;
  streak: number;
  checkedIn: boolean;
  stars: number;
  module: { slug: string; title: string; description: string };
  concepts: LearningConcept[];
  nodes: LearningNode[];
  stickers: LearningSticker[];
  medals: LearningMedal[];
  nextUnit: NextUnit | null;
};
