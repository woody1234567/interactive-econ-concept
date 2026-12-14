import { describe, it, expect } from 'vitest'
import { CHAPTERS } from '../data/chapters'
import {
  filterChaptersForQuickNav,
  groupChaptersByPart
} from '../utils/chapterQuickNav'

describe('chapterQuickNav', () => {
  it('contains all 36 chapters grouped into 13 parts', () => {
    expect(CHAPTERS).toHaveLength(36)

    const all = filterChaptersForQuickNav(CHAPTERS, 'all', '')
    expect(all).toHaveLength(36)

    const groups = groupChaptersByPart(all)
    expect(groups).toHaveLength(13)
    expect(groups.reduce((sum, g) => sum + g.chapters.length, 0)).toBe(36)
  })

  it('splits microeconomics (Ch 1-22) and macroeconomics (Ch 23-36) scopes accurately', () => {
    const micro = filterChaptersForQuickNav(CHAPTERS, 'micro', '')
    const macro = filterChaptersForQuickNav(CHAPTERS, 'macro', '')

    expect(micro).toHaveLength(22)
    expect(micro[0].number).toBe(1)
    expect(micro[micro.length - 1].number).toBe(22)

    expect(macro).toHaveLength(14)
    expect(macro[0].number).toBe(23)
    expect(macro[macro.length - 1].number).toBe(36)
  })

  it('matches chapters by number, ch-prefixed code, Chinese title, and English title', () => {
    const byNum = filterChaptersForQuickNav(CHAPTERS, 'all', '36')
    expect(byNum.map((c) => c.number)).toContain(36)

    const byPrefix = filterChaptersForQuickNav(CHAPTERS, 'all', 'ch14')
    expect(byPrefix.some((c) => c.number === 14)).toBe(true)

    const byZh = filterChaptersForQuickNav(CHAPTERS, 'all', '彈性')
    expect(byZh.some((c) => c.number === 5)).toBe(true)

    const byEn = filterChaptersForQuickNav(CHAPTERS, 'all', 'Unemployment')
    expect(byEn.some((c) => c.number === 35)).toBe(true)
  })

  it('returns empty array when no chapter matches', () => {
    const empty = filterChaptersForQuickNav(CHAPTERS, 'all', 'nonexistent-topic-xyz')
    expect(empty).toHaveLength(0)
    expect(groupChaptersByPart(empty)).toHaveLength(0)
  })
})
