export type SubjectId = 'ds' | 'os' | 'cn' | 'co';

export interface Subject {
  id: SubjectId;
  name: string;
  shortName: string;
  icon: string;
  color: string;
}

export type Difficulty = '基础' | '进阶' | '较难';

export type Frequency = 1 | 2 | 3 | 4 | 5;

export interface CodeExample {
  language: string;
  content: string;
  recallRanges?: [number, number][];
}

export interface KnowledgePoint {
  id: string;
  subject: SubjectId;
  chapter: string;
  title: string;
  summary: string;
  keyPoints: string[];
  pitfalls: string[];
  difficulty: Difficulty;
  frequency: Frequency;
  tags: string[];
  shortTitle?: string;
  principles?: string[];
  code?: CodeExample;
}
