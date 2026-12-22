// 在对应科目文件追加唯一 id 条目，填写题点和元数据；code.recallRanges 为 1-based 闭区间；已有 id 不要改，以保留进度。
import type { KnowledgePoint, Subject } from './types';
import { dsKnowledge } from './ds';
import { osKnowledge } from './os';
import { cnKnowledge } from './cn';
import { coKnowledge } from './co';

export type { SubjectId, Subject, Difficulty, Frequency, CodeExample, KnowledgePoint } from './types';

export const subjects: Subject[] = [
  { id: 'ds', name: '数据结构', shortName: '数据结构', icon: '树', color: '#0F9D8A' },
  { id: 'os', name: '操作系统', shortName: '操作系统', icon: '程', color: '#37A58C' },
  { id: 'cn', name: '计算机网络', shortName: '计算机网络', icon: '网', color: '#429EB4' },
  { id: 'co', name: '计算机组成原理', shortName: '计算机组成', icon: '芯', color: '#65B89D' },
];

export const allKnowledge: KnowledgePoint[] = [...dsKnowledge, ...osKnowledge, ...cnKnowledge, ...coKnowledge];

export const chaptersBySubject = new Map(subjects.map(({ id }) => {
  const chapters = new Map<string, KnowledgePoint[]>();
  for (const point of allKnowledge) {
    if (point.subject !== id) continue;
    const points = chapters.get(point.chapter);
    if (points) points.push(point);
    else chapters.set(point.chapter, [point]);
  }
  return [id, Array.from(chapters, ([name, points]) => ({ name, points }))] as const;
}));
