export interface ChapterProgressState {
  completedSections: string[]
  quizAnswers: Record<string, string>
  quizScore: number
  lastVisitedAt: string | null
}

const STORAGE_KEY = 'interactive_econ_progress_v1'

function createEmptyChapterProgress(): ChapterProgressState {
  return {
    completedSections: [],
    quizAnswers: {},
    quizScore: 0,
    lastVisitedAt: null
  }
}

/**
 * Learning progress composable backed by browser localStorage.
 * Designed with a clean storage boundary so a future Nuxt Nitro
 * endpoint (e.g. /api/progress) can be swapped in without changing UI components.
 */
export function useLearningProgress(chapterId: string) {
  const store = useState<Record<string, ChapterProgressState>>('learning-progress', () => ({}))
  const hydrated = useState<boolean>('learning-progress-hydrated', () => false)

  if (!store.value[chapterId]) {
    store.value[chapterId] = createEmptyChapterProgress()
  }

  const persistToLocal = () => {
    if (import.meta.client) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store.value))
      } catch {
        // Ignore storage quota or private mode errors
      }
    }
  }

  if (import.meta.client && !hydrated.value) {
    hydrated.value = true
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, ChapterProgressState>
        store.value = { ...store.value, ...parsed }
        if (!store.value[chapterId]) {
          store.value[chapterId] = createEmptyChapterProgress()
        }
      }
    } catch {
      // Ignore malformed localStorage
    }
  }

  const progress = computed(() => {
    if (!store.value[chapterId]) {
      store.value[chapterId] = createEmptyChapterProgress()
    }
    return store.value[chapterId]
  })

  const markSectionComplete = (sectionId: string) => {
    const current = progress.value
    if (!current.completedSections.includes(sectionId)) {
      current.completedSections = [...current.completedSections, sectionId]
    }
    current.lastVisitedAt = new Date().toISOString()
    persistToLocal()
  }

  const toggleSectionComplete = (sectionId: string) => {
    const current = progress.value
    if (current.completedSections.includes(sectionId)) {
      current.completedSections = current.completedSections.filter((s) => s !== sectionId)
    } else {
      current.completedSections = [...current.completedSections, sectionId]
    }
    current.lastVisitedAt = new Date().toISOString()
    persistToLocal()
  }

  const saveQuizAnswer = (questionId: string, optionId: string, totalCorrect: number) => {
    const current = progress.value
    current.quizAnswers = { ...current.quizAnswers, [questionId]: optionId }
    current.quizScore = totalCorrect
    current.lastVisitedAt = new Date().toISOString()
    persistToLocal()
  }

  const resetProgress = () => {
    store.value[chapterId] = createEmptyChapterProgress()
    persistToLocal()
  }

  const isSectionComplete = (sectionId: string) =>
    progress.value.completedSections.includes(sectionId)

  return {
    progress,
    markSectionComplete,
    toggleSectionComplete,
    saveQuizAnswer,
    resetProgress,
    isSectionComplete
  }
}
