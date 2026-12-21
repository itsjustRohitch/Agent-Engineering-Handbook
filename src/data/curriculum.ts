import type { ChapterData, PartGroup } from '../types/curriculum';
import { CHAPTERS_PART_1 } from './chaptersPart1';
import { CHAPTERS_PART_2 } from './chaptersPart2';
import { CHAPTERS_PART_3A } from './chaptersPart3a';
import { CHAPTERS_PART_3B } from './chaptersPart3b';
import { CHAPTERS_PART_4 } from './chaptersPart4';

export const PARTS: PartGroup[] = [
  { id: 'part-1', roman: 'Part I', title: 'Foundations of Agentic AI', chapterNumbers: [1, 2] },
  { id: 'part-2', roman: 'Part II', title: 'Understanding Agentic AI', chapterNumbers: [3, 4] },
  { id: 'part-3', roman: 'Part III', title: 'Agentic AI Engineering', chapterNumbers: [5, 6, 7] },
  { id: 'part-4', roman: 'Part IV', title: 'Tools and Function Calling', chapterNumbers: [8] },
  { id: 'part-5', roman: 'Part V', title: 'Memory, RAG & Knowledge', chapterNumbers: [9, 10] },
  { id: 'part-6', roman: 'Part VI', title: 'Multi-Agent Systems', chapterNumbers: [11] },
  { id: 'part-7', roman: 'Part VII', title: 'Frameworks & Ecosystem', chapterNumbers: [12, 13] },
  { id: 'part-8', roman: 'Part VIII', title: 'Advanced Agent Engineering', chapterNumbers: [14, 15, 16] },
  { id: 'part-9', roman: 'Part IX', title: 'Security (Critical)', chapterNumbers: [17] },
  { id: 'part-10', roman: 'Part X', title: 'Reliability & Evaluation', chapterNumbers: [18, 19] },
  { id: 'part-11', roman: 'Part XI', title: 'Production & Deployment', chapterNumbers: [20, 21] },
  { id: 'part-12', roman: 'Part XII', title: 'Practical Projects', chapterNumbers: [22] },
  { id: 'part-13', roman: 'Part XIII', title: 'Essential Engineering Concepts', chapterNumbers: [23] },
  { id: 'part-14', roman: 'Part XIV', title: 'Knowledge & Reference', chapterNumbers: [24, 25, 26, 27] },
];

export const ALL_CHAPTERS: ChapterData[] = [
  ...CHAPTERS_PART_1,
  ...CHAPTERS_PART_2,
  ...CHAPTERS_PART_3A,
  ...CHAPTERS_PART_3B,
  ...CHAPTERS_PART_4,
].sort((a, b) => a.number - b.number);

export const CHAPTER_BY_ID: Record<string, ChapterData> = Object.fromEntries(
  ALL_CHAPTERS.map((ch) => [ch.id, ch])
);

export const CHAPTER_BY_NUMBER: Record<number, ChapterData> = Object.fromEntries(
  ALL_CHAPTERS.map((ch) => [ch.number, ch])
);
