import { describe, expect, it } from 'vitest'
import {
  countAnsweredQuizQuestions,
  countCorrectQuizAnswers,
  formatQuizQuestionTitle,
  hasOptionLetterPrefix,
  normalizeFlashcards,
  normalizeProblems,
  normalizeQuizQuestions
} from '../utils/assessment'

describe('assessment utils', () => {
  it('formats quiz question titles without duplicating numeric prefixes', () => {
    expect(formatQuizQuestionTitle('1. 經濟學的定義是：', 0)).toBe('1. 經濟學的定義是：')
    expect(formatQuizQuestionTitle('若中央銀行調降利率，短期內會如何影響？', 2)).toBe(
      '3. 若中央銀行調降利率，短期內會如何影響？'
    )
  })

  it('detects existing option letter prefixes accurately', () => {
    expect(hasOptionLetterPrefix('a. 社會如何管理稀少資源')).toBe(true)
    expect(hasOptionLetterPrefix('B. 邊際效益大於邊際成本')).toBe(true)
    expect(hasOptionLetterPrefix('社會如何管理稀少資源')).toBe(false)
  })

  it('normalizes flashcards with optional id, example, and formula', () => {
    const normalized = normalizeFlashcards([
      {
        termEn: 'Scarcity',
        termZh: '稀少性',
        definition: '資源有限的特性。'
      },
      {
        id: 'elasticity',
        termEn: 'Price Elasticity',
        termZh: '價格彈性',
        definition: '需求量對價格變動的敏感度。',
        formula: '%ΔQ / %ΔP',
        example: '例：汽油短期缺乏彈性。'
      }
    ])

    expect(normalized[0]).toEqual({
      key: 'Scarcity',
      termEn: 'Scarcity',
      termZh: '稀少性',
      definition: '資源有限的特性。',
      example: undefined,
      formula: undefined
    })
    expect(normalized[1]?.key).toBe('elasticity')
    expect(normalized[1]?.formula).toBe('%ΔQ / %ΔP')
    expect(normalized[1]?.example).toBe('例：汽油短期缺乏彈性。')
  })

  it('normalizes quiz questions from both question and prompt fields', () => {
    const normalized = normalizeQuizQuestions([
      {
        id: 'q1',
        question: '1. 第一題',
        options: [{ id: 'a', text: 'a. 選項甲' }],
        correctId: 'a',
        explanation: '解析一'
      },
      {
        id: 'q2',
        prompt: '第二題無編號',
        options: [{ id: 'b', label: '選項乙' }],
        correctId: 'b',
        explanation: '解析二'
      }
    ])

    expect(normalized[0]?.displayTitle).toBe('1. 第一題')
    expect(normalized[0]?.options[0]?.hasPrefix).toBe(true)
    expect(normalized[1]?.displayTitle).toBe('2. 第二題無編號')
    expect(normalized[1]?.options[0]?.displayText).toBe('選項乙')
    expect(normalized[1]?.options[0]?.hasPrefix).toBe(false)
  })

  it('normalizes all four problem item shapes (solution, content, slot, steps)', () => {
    const normalized = normalizeProblems([
      {
        id: 'p1',
        title: '機會成本',
        prompt: '題目一',
        solution: ['步驟 A', '步驟 B']
      },
      {
        label: '習題 2：彈性計算',
        icon: 'i-lucide-book-text',
        content: '完整文字解析'
      },
      {
        label: '習題 3：表格互動題',
        slot: 'p3'
      },
      {
        title: '政策權衡',
        prompt: '題目四',
        steps: ['第一步', '第二步']
      }
    ])

    expect(normalized[0]).toMatchObject({
      label: '應用題 1：機會成本',
      prompt: '題目一',
      steps: ['步驟 A', '步驟 B']
    })
    expect(normalized[1]).toMatchObject({
      label: '習題 2：彈性計算',
      icon: 'i-lucide-book-text',
      content: '完整文字解析',
      steps: []
    })
    expect(normalized[2]).toMatchObject({
      label: '習題 3：表格互動題',
      slot: 'p3',
      steps: []
    })
    expect(normalized[3]).toMatchObject({
      label: '應用題 4：政策權衡',
      prompt: '題目四',
      steps: ['第一步', '第二步']
    })
  })

  it('counts answered and correct quiz answers accurately', () => {
    const questions = [
      { id: 'q1', correctId: 'a' },
      { id: 'q2', correctId: 'c' },
      { id: 'q3', correctId: 'b' }
    ]
    const answers = { q1: 'a', q2: 'd' }

    expect(countAnsweredQuizQuestions(questions, answers)).toBe(2)
    expect(countCorrectQuizAnswers(questions, answers)).toBe(1)
  })
})
