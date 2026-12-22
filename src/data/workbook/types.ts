import type { SubjectId } from '../types'

export type OptionKey = 'A' | 'B' | 'C' | 'D'
export type QuestionType = 'choice' | 'open'
export type QuestionDifficulty = 'easy' | 'medium' | 'hard'

export interface PracticeQuestion {
  id: string
  subject: SubjectId
  chapter: string
  type: QuestionType
  difficulty: QuestionDifficulty
  stem: string
  options?: { key: OptionKey; text: string }[]
  answer: string
  scoringPoints?: string[]
  analysis: string
  codeAnswer?: { language: string; content: string }
  relatedKnowledgeIds: string[]
}

export type QuestionSummary = Pick<PracticeQuestion, 'id' | 'subject' | 'chapter' | 'type' | 'difficulty'>
