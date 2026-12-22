import type { SubjectId } from '../types'
import type { PracticeQuestion, QuestionSummary } from './types'
import dsCatalog from './ds?catalog'
import coCatalog from './co?catalog'
import osCatalog from './os?catalog'
import cnCatalog from './cn?catalog'

export const workbookSubjects: SubjectId[] = ['ds', 'co', 'os', 'cn']
export const questionCatalog: QuestionSummary[] = [...dsCatalog, ...coCatalog, ...osCatalog, ...cnCatalog]

const loaders: Record<SubjectId, () => Promise<{ default: PracticeQuestion[] }>> = {
  ds: () => import('./ds'),
  co: () => import('./co'),
  os: () => import('./os'),
  cn: () => import('./cn'),
}
const cache = new Map<SubjectId, Promise<PracticeQuestion[]>>()

export function loadQuestions(subject: SubjectId) {
  let pending = cache.get(subject)
  if (!pending) {
    pending = loaders[subject]().then(module => module.default).catch(error => {
      cache.delete(subject)
      throw error
    })
    cache.set(subject, pending)
  }
  return pending
}
