export interface AssessmentFlashcardInput {
  id?: string
  termEn: string
  termZh: string
  definition: string
  example?: string
  formula?: string
}

export interface NormalizedFlashcard {
  key: string
  termEn: string
  termZh: string
  definition: string
  example?: string
  formula?: string
}

export interface AssessmentQuizOption {
  id: string
  text?: string
  label?: string
}

export interface AssessmentQuizQuestionInput {
  id: string
  question?: string
  prompt?: string
  options: AssessmentQuizOption[]
  correctId: string
  explanation: string
}

export interface NormalizedQuizQuestion {
  id: string
  displayTitle: string
  options: Array<{
    id: string
    displayText: string
    hasPrefix: boolean
  }>
  correctId: string
  explanation: string
}

export interface AssessmentProblemInput {
  id?: string
  number?: number
  label?: string
  title?: string
  icon?: string
  prompt?: string
  content?: string
  steps?: string[]
  solution?: string[]
  slot?: string
}

export interface NormalizedProblemItem {
  label: string
  icon?: string
  prompt?: string
  content?: string
  steps: string[]
  slot?: string
}

export interface AssessmentExtraTab {
  value: string
  label: string
  icon?: string
}

/**
 * Formats a quiz question heading without duplicating leading numbering like "1. ".
 */
export function formatQuizQuestionTitle(rawText: string, index: number): string {
  const trimmed = rawText.trim()
  if (/^\d+\.\s*/.test(trimmed)) {
    return trimmed
  }
  return `${index + 1}. ${trimmed}`
}

/**
 * Checks whether an option label already starts with a letter prefix like "a. " or "A. ".
 */
export function hasOptionLetterPrefix(text: string): boolean {
  return /^[a-zA-Z]\.\s*/.test(text.trim())
}

export function normalizeFlashcards(cards: AssessmentFlashcardInput[]): NormalizedFlashcard[] {
  return cards.map((card, idx) => ({
    key: card.id || card.termEn || `card-${idx}`,
    termEn: card.termEn,
    termZh: card.termZh,
    definition: card.definition,
    example: card.example,
    formula: card.formula
  }))
}

export function normalizeQuizQuestions(
  questions: AssessmentQuizQuestionInput[]
): NormalizedQuizQuestion[] {
  return questions.map((q, idx) => {
    const rawTitle = q.question ?? q.prompt ?? ''
    return {
      id: q.id,
      displayTitle: formatQuizQuestionTitle(rawTitle, idx),
      options: q.options.map((opt) => {
        const rawOptText = (opt.text ?? opt.label ?? '').trim()
        return {
          id: opt.id,
          displayText: rawOptText,
          hasPrefix: hasOptionLetterPrefix(rawOptText)
        }
      }),
      correctId: q.correctId,
      explanation: q.explanation
    }
  })
}

export function normalizeProblems(problems: AssessmentProblemInput[]): NormalizedProblemItem[] {
  return problems.map((p, idx) => {
    const label = p.label
      ? p.label
      : p.title
        ? `應用題 ${idx + 1}：${p.title}`
        : `應用題 ${idx + 1}`

    const steps = p.steps ?? p.solution ?? []

    return {
      label,
      icon: p.icon,
      prompt: p.prompt,
      content: p.content,
      steps,
      slot: p.slot
    }
  })
}

export function countCorrectQuizAnswers(
  questions: Pick<AssessmentQuizQuestionInput, 'id' | 'correctId'>[],
  answers: Record<string, string | undefined>
): number {
  return questions.reduce((acc, q) => acc + (answers[q.id] === q.correctId ? 1 : 0), 0)
}

export function countAnsweredQuizQuestions(
  questions: Pick<AssessmentQuizQuestionInput, 'id'>[],
  answers: Record<string, string | undefined>
): number {
  return questions.reduce((acc, q) => acc + (answers[q.id] ? 1 : 0), 0)
}
