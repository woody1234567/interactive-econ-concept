import { describe, expect, it } from 'vitest'
import {
  WATER_DEMAND_SCHEDULE,
  analyzeGame2x2,
  computeDuopolyOutcome,
  computeMarginalEffects,
  computeNFirmOligopoly,
  computePredatoryPricing,
  computeRepeatedRoundPayoff,
  computeTyingComparison,
  getAiStrategyMove,
  simulateGrimTriggerComparison
} from '../utils/ch17Economy'

describe('ch17Economy - Water Duopoly & Demand Schedule', () => {
  it('matches the 13-row water demand schedule', () => {
    expect(WATER_DEMAND_SCHEDULE).toHaveLength(13)
    expect(WATER_DEMAND_SCHEDULE[0]).toEqual({ quantity: 0, price: 120, totalRevenue: 0 })
    expect(WATER_DEMAND_SCHEDULE[6]).toEqual({ quantity: 60, price: 60, totalRevenue: 3600 })
    expect(WATER_DEMAND_SCHEDULE[12]).toEqual({ quantity: 120, price: 0, totalRevenue: 0 })
  })

  it('computes cartel, cheating, Nash equilibrium, and competitive outcomes accurately', () => {
    const cartel = computeDuopolyOutcome(30, 30)
    expect(cartel.totalQ).toBe(60)
    expect(cartel.price).toBe(60)
    expect(cartel.profit1).toBe(1800)
    expect(cartel.profit2).toBe(1800)
    expect(cartel.isCartelOutcome).toBe(true)
    expect(cartel.isNashEquilibrium).toBe(false)

    const jackCheats = computeDuopolyOutcome(40, 30)
    expect(jackCheats.totalQ).toBe(70)
    expect(jackCheats.price).toBe(50)
    expect(jackCheats.profit1).toBe(2000)
    expect(jackCheats.profit2).toBe(1500)

    const nash = computeDuopolyOutcome(40, 40)
    expect(nash.totalQ).toBe(80)
    expect(nash.price).toBe(40)
    expect(nash.profit1).toBe(1600)
    expect(nash.profit2).toBe(1600)
    expect(nash.totalProfit).toBe(3200)
    expect(nash.isNashEquilibrium).toBe(true)

    const overProduce = computeDuopolyOutcome(50, 40)
    expect(overProduce.totalQ).toBe(90)
    expect(overProduce.price).toBe(30)
    expect(overProduce.profit1).toBe(1500)

    const competitive = computeDuopolyOutcome(60, 60)
    expect(competitive.totalQ).toBe(120)
    expect(competitive.price).toBe(0)
    expect(competitive.deadweightLoss).toBe(0)
    expect(competitive.isCompetitiveOutcome).toBe(true)
  })
})

describe('ch17Economy - N-Firm Oligopoly & Marginal Effects', () => {
  it('converges from monopoly (N=1) through duopoly (N=2) and 4-firm to competition', () => {
    const n1 = computeNFirmOligopoly(1)
    expect(n1.totalQ).toBeCloseTo(60)
    expect(n1.price).toBeCloseTo(60)
    expect(n1.totalProfit).toBeCloseTo(3600)

    const n2 = computeNFirmOligopoly(2)
    expect(n2.firmQ).toBeCloseTo(40)
    expect(n2.totalQ).toBeCloseTo(80)
    expect(n2.price).toBeCloseTo(40)
    expect(n2.outputEffect).toBeCloseTo(n2.priceEffect)

    const n4 = computeNFirmOligopoly(4)
    expect(n4.firmQ).toBeCloseTo(24)
    expect(n4.totalQ).toBeCloseTo(96)
    expect(n4.price).toBeCloseTo(24)

    const n100 = computeNFirmOligopoly(100)
    expect(n100.totalQ).toBeGreaterThan(118)
    expect(n100.price).toBeLessThan(1.5)
  })

  it('evaluates output effect vs price effect correctly off equilibrium', () => {
    // At cartel (30, 30): P = 60, q = 30 -> output effect 60 > price effect 30 -> expand
    const atCartel = computeMarginalEffects(30, 60)
    expect(atCartel.outputEffect).toBe(60)
    expect(atCartel.priceEffect).toBe(30)
    expect(atCartel.recommendation).toBe('expand')

    // At Nash (40, 40): P = 40, q = 40 -> output effect 40 == price effect 40 -> hold
    const atNash = computeMarginalEffects(40, 80)
    expect(atNash.recommendation).toBe('hold')

    // At (50, 40): P = 30, q = 50 -> output effect 30 < price effect 50 -> contract
    const tooMuch = computeMarginalEffects(50, 90)
    expect(tooMuch.recommendation).toBe('contract')
  })
})

describe('ch17Economy - 2x2 Game Solver', () => {
  it('identifies dominant strategies and Nash equilibrium in Prisoners Dilemma', () => {
    const result = analyzeGame2x2([
      [
        { row: -8, col: -8 },
        { row: 0, col: -20 }
      ],
      [
        { row: -20, col: 0 },
        { row: -1, col: -1 }
      ]
    ])
    expect(result.rowDominantStrategy).toBe(0)
    expect(result.colDominantStrategy).toBe(0)
    expect(result.nashEquilibria).toEqual([[0, 0]])
  })

  it('identifies dominant strategies and Nash equilibrium in common-resource oil wells', () => {
    const result = analyzeGame2x2([
      [
        { row: 4, col: 4 },
        { row: 6, col: 3 }
      ],
      [
        { row: 3, col: 6 },
        { row: 5, col: 5 }
      ]
    ])
    expect(result.rowDominantStrategy).toBe(0)
    expect(result.colDominantStrategy).toBe(0)
    expect(result.nashEquilibria).toEqual([[0, 0]])
  })

  it('finds Nash equilibrium even when one player lacks a dominant strategy (Big Brew vs Little Kona)', () => {
    // Rows: Little Kona (0: Enter, 1: Don't Enter); Cols: Big Brew (0: High Price, 1: Low Price)
    const result = analyzeGame2x2([
      [
        { row: 2, col: 3 },
        { row: -1, col: 1 }
      ],
      [
        { row: 0, col: 7 },
        { row: 0, col: 2 }
      ]
    ])
    expect(result.rowDominantStrategy).toBeNull()
    expect(result.colDominantStrategy).toBe(0)
    expect(result.nashEquilibria).toEqual([[0, 0]])
  })
})

describe('ch17Economy - Repeated Games & Strategies', () => {
  it('shows grim trigger cooperation overtakes one-time defection from week 3 onward', () => {
    const sim = simulateGrimTriggerComparison(6)
    expect(sim.points[0].coopCumulative).toBe(1800)
    expect(sim.points[0].defectCumulative).toBe(2000)
    expect(sim.points[1].coopCumulative).toBe(3600)
    expect(sim.points[1].defectCumulative).toBe(3600)
    expect(sim.breakEvenWeek).toBe(2)
    expect(sim.cooperationWins).toBe(true)
    expect(sim.finalCoopCumulative).toBe(10800)
    expect(sim.finalDefectCumulative).toBe(10000)
  })

  it('implements tit-for-tat and grim-trigger AI moves accurately', () => {
    expect(getAiStrategyMove('tit-for-tat', [])).toBe('cooperate')
    expect(getAiStrategyMove('tit-for-tat', ['cooperate', 'defect'])).toBe('defect')
    expect(getAiStrategyMove('tit-for-tat', ['cooperate', 'defect', 'cooperate'])).toBe('cooperate')
    expect(getAiStrategyMove('grim-trigger', ['cooperate', 'defect', 'cooperate'])).toBe('defect')

    const round = computeRepeatedRoundPayoff('defect', 'cooperate')
    expect(round.playerProfit).toBe(2000)
    expect(round.aiProfit).toBe(1500)
  })
})

describe('ch17Economy - Antitrust Controversies', () => {
  it('shows incumbent bears more than 80% of predatory pricing losses when entrant cuts flights', () => {
    const res = computePredatoryPricing(80, 50, 25, 50, 1000)
    expect(res.entrantPassengers).toBe(100)
    expect(res.incumbentPassengers).toBe(1150)
    expect(res.incumbentLoss).toBe(57500)
    expect(res.entrantLoss).toBe(5000)
    expect(res.incumbentLossSharePct).toBeGreaterThan(90)
  })

  it('verifies tying increases profit via price discrimination but not with a worthless second film', () => {
    const priceDisc = computeTyingComparison({
      cityAvengers: 15000,
      cityHamlet: 5000,
      countryAvengers: 5000,
      countryHamlet: 15000
    })
    expect(priceDisc.separateTotalRevenue).toBe(30000)
    expect(priceDisc.bundlePrice).toBe(20000)
    expect(priceDisc.bundleRevenue).toBe(40000)
    expect(priceDisc.revenueGain).toBe(10000)
    expect(priceDisc.isBundlingBetter).toBe(true)

    const worthlessFilm = computeTyingComparison({
      cityAvengers: 20000,
      cityHamlet: 0,
      countryAvengers: 20000,
      countryHamlet: 0
    })
    expect(worthlessFilm.separateTotalRevenue).toBe(40000)
    expect(worthlessFilm.bundleRevenue).toBe(40000)
    expect(worthlessFilm.revenueGain).toBe(0)
    expect(worthlessFilm.isBundlingBetter).toBe(false)
  })
})
