import { describe, expect, it } from 'vitest'
import {
  computeNaturalMonopolySplit,
  computeWaterMonopolyTable,
  evaluateBridgeProblem,
  evaluateMuseumProblem,
  evaluateReadalotParable,
  evaluateTownPlayProblem,
  solveLinearMonopoly,
  solveNaturalMonopolyRegulation
} from '../utils/ch15Economy'

describe('ch15Economy — Monopoly', () => {
  it('shows natural monopoly economies of scale when splitting output raises ATC', () => {
    const oneFirm = computeNaturalMonopolySplit(1, 12000, 120000, 10)
    const twoFirms = computeNaturalMonopolySplit(2, 12000, 120000, 10)
    const fourFirms = computeNaturalMonopolySplit(4, 12000, 120000, 10)

    expect(oneFirm.atcPerFirm).toBe(20)
    expect(twoFirms.atcPerFirm).toBe(30)
    expect(fourFirms.atcPerFirm).toBe(50)
    expect(twoFirms.extraDuplicateFixedCost).toBe(120000)
  })

  it('reproduces Town Water Monopoly revenue table and output/price effect decomposition', () => {
    const rows = computeWaterMonopolyTable(8, 11)
    expect(rows).toHaveLength(9)
    expect(rows[0]).toMatchObject({ q: 0, price: 11, tr: 0, ar: null, mr: null })
    expect(rows[4]).toMatchObject({ q: 4, price: 7, tr: 28, ar: 7, mr: 4, outputEffect: 7, priceEffect: -3 })
    expect(rows[6]).toMatchObject({ q: 6, price: 5, tr: 30, mr: 0, outputEffect: 5, priceEffect: -5 })
    expect(rows[8]).toMatchObject({ q: 8, price: 3, tr: 24, mr: -4, outputEffect: 3, priceEffect: -7 })

    for (const row of rows.slice(1)) {
      expect((row.outputEffect ?? 0) + (row.priceEffect ?? 0)).toBe(row.mr)
    }
  })

  it('solves linear monopoly pricing, profit, welfare, and fixed-cost invariance', () => {
    const base = solveLinearMonopoly(100, 1, 20, 400)
    expect(base.monopolyQ).toBe(40)
    expect(base.monopolyP).toBe(60)
    expect(base.monopolyProfit).toBe(1200)
    expect(base.monopolyCS).toBe(800)
    expect(base.monopolyPSGross).toBe(1600)
    expect(base.deadweightLoss).toBe(800)
    expect(base.monopolyCS + base.monopolyPSGross + base.deadweightLoss).toBe(base.competitiveCS)

    // Higher fixed cost reduces profit, but leaves P and Q unchanged
    const higherFC = solveLinearMonopoly(100, 1, 20, 900)
    expect(higherFC.monopolyQ).toBe(base.monopolyQ)
    expect(higherFC.monopolyP).toBe(base.monopolyP)
    expect(higherFC.monopolyProfit).toBe(700)

    // Perfect price discrimination eliminates DWL and captures all surplus
    expect(base.perfectPDDWL).toBe(0)
    expect(base.perfectPDCS).toBe(0)
    expect(base.perfectPDProfit).toBe(2800)
  })

  it('verifies Readalot Publishing price discrimination parable and arbitrage collapse', () => {
    const high = evaluateReadalotParable('single-high')
    expect(high.totalSold).toBe(100_000)
    expect(high.profit).toBe(1_000_000)
    expect(high.deadweightLoss).toBe(2_000_000)

    const low = evaluateReadalotParable('single-low')
    expect(low.totalSold).toBe(500_000)
    expect(low.profit).toBe(500_000)
    expect(low.deadweightLoss).toBe(0)

    const discrim = evaluateReadalotParable('discriminate')
    expect(discrim.totalSold).toBe(500_000)
    expect(discrim.totalRevenue).toBe(5_000_000)
    expect(discrim.profit).toBe(3_000_000)
    expect(discrim.deadweightLoss).toBe(0)
    expect(discrim.consumerSurplus).toBe(0)

    const arbitrage = evaluateReadalotParable('arbitrage')
    expect(arbitrage.profit).toBe(500_000)
  })

  it('compares unregulated, MC-pricing, and ATC-pricing for a natural monopoly', () => {
    const unreg = solveNaturalMonopolyRegulation('unregulated', 1200, 10, 100)
    const mcReg = solveNaturalMonopolyRegulation('mc-pricing', 1200, 10, 100)
    const atcReg = solveNaturalMonopolyRegulation('atc-pricing', 1200, 10, 100)

    expect(unreg.quantity).toBe(45)
    expect(unreg.price).toBe(55)
    expect(unreg.profit).toBe(825)
    expect(unreg.deadweightLoss).toBe(1012.5)

    expect(mcReg.quantity).toBe(90)
    expect(mcReg.price).toBe(10)
    expect(mcReg.profit).toBe(-1200)
    expect(mcReg.subsidyNeeded).toBe(1200)
    expect(mcReg.deadweightLoss).toBe(0)

    expect(atcReg.profit).toBe(0)
    expect(atcReg.price).toBeCloseTo(atcReg.atc, 1)
    expect(atcReg.deadweightLoss).toBeGreaterThan(0)
    expect(atcReg.deadweightLoss).toBeLessThan(unreg.deadweightLoss)
  })

  it('verifies end-of-chapter quantitative problems (Bridge, Museum, Town Play)', () => {
    const bridge = evaluateBridgeProblem()
    expect(bridge.monopolyProfit).toBe(-400_000)
    expect(bridge.shouldPrivateBuild).toBe(false)
    expect(bridge.govTotalSurplusNet).toBe(1_200_000)
    expect(bridge.shouldGovBuild).toBe(true)

    const museum = evaluateMuseumProblem()
    expect(museum.freeNetBenefitPerPerson).toBe(26)
    expect(museum.breakEvenAdmissionPrice).toBe(4)
    expect(museum.breakEvenCSPerPerson).toBe(18)

    const play = evaluateTownPlayProblem(2000)
    expect(play.discrimProfit).toBe(900)
    expect(play.singleProfit).toBe(100)
  })
})
