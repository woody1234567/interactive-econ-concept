import type { ChapterMeta } from '~/data/chapters'

export type ChapterScope = 'all' | 'micro' | 'macro'

export interface ChapterPartGroup {
  part: string
  chapters: ChapterMeta[]
}

const MACRO_START_CHAPTER = 23

/**
 * Filter chapters by micro/macro scope and a free-text search query
 * matching chapter number (e.g. "14", "ch14"), Chinese title, English title, or part name.
 */
export function filterChaptersForQuickNav(
  chapters: ChapterMeta[],
  scope: ChapterScope,
  query: string
): ChapterMeta[] {
  const scoped = chapters.filter((ch) => {
    if (scope === 'micro') return ch.number < MACRO_START_CHAPTER
    if (scope === 'macro') return ch.number >= MACRO_START_CHAPTER
    return true
  })

  const normalized = query.trim().toLowerCase()
  if (!normalized) return scoped

  const numericQuery = normalized.replace(/^ch\s*/i, '')

  return scoped.filter((ch) => {
    const chNumStr = String(ch.number)
    const chLabel = `ch${chNumStr}`
    const chLabelSpace = `ch ${chNumStr}`

    if (
      chNumStr === numericQuery ||
      chLabel.includes(normalized) ||
      chLabelSpace.includes(normalized) ||
      (numericQuery.length > 0 && /^\d+$/.test(numericQuery) && chNumStr.includes(numericQuery))
    ) {
      return true
    }

    return (
      ch.titleZh.toLowerCase().includes(normalized) ||
      ch.titleEn.toLowerCase().includes(normalized) ||
      ch.part.toLowerCase().includes(normalized)
    )
  })
}

/**
 * Group chapters by their textbook `part` while preserving chapter order.
 */
export function groupChaptersByPart(chapters: ChapterMeta[]): ChapterPartGroup[] {
  const groups: ChapterPartGroup[] = []
  const byPart = new Map<string, ChapterPartGroup>()

  for (const ch of chapters) {
    let group = byPart.get(ch.part)
    if (!group) {
      group = { part: ch.part, chapters: [] }
      byPart.set(ch.part, group)
      groups.push(group)
    }
    group.chapters.push(ch)
  }

  return groups
}
