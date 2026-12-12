import { describe, expect, it } from 'vitest'
import {
  ALTERNATIVE_INEQUALITY_MEASURES,
  HISTORICAL_QUINTILES,
  WORLD_INEQUALITY_25,
  classifyFamilyIncome,
  computeAntipovertyProgram,
  computeIntergenerationalMobility,
  computeLifeCycleProfile,
  computeNegativeIncomeTax,
  computeOrangeGrowerScenario,
  estimateAntipovertyFiscalCost,
  evaluatePhilosophyChoice,
  formatUSD,
  getQuintileMetrics,
  simulateLeakyBucket,
  simulateMinimumWage
} from '../utils/ch20Economy'

describe('ch20Economy - inequality & poverty measurement', () => {
  it('classifies family incomes accurately across quintiles and top 5%', () => {
    expect(classifyFamilyIncome(20000).quintile.id).toBe('bottom')
    expect(classifyFamilyIncome(20000).belowPovertyLine4).toBe(true)
    expect(classifyFamilyIncome(60974).quintile.id).toBe('middle')
    expect(classifyFamilyIncome(60974).ratioToMedian).toBe(1)
    expect(classifyFamilyIncome(250000).quintile.id).toBe('top')
    expect(classifyFamilyIncome(250000).isTop5Percent).toBe(true)
  })

  it('tracks historical quintile trends from 1935 to 2011', () => {
    expect(HISTORICAL_QUINTILES).toHaveLength(9)
    const m1970 = getQuintileMetrics(1970)
    const m2011 = getQuintileMetrics(2011)
    // 1970 was more equal than 2011
    expect(m1970.topToBottomRatio).toBeLessThan(m2011.topToBottomRatio)
    // In 2011, top fifth has more than 12x bottom fifth and top 5% (21.3%) > bottom 40% (13.1%)
    expect(m2011.topToBottomRatio).toBeGreaterThan(12)
    expect(m2011.bottom40Share).toBe(13.1)
    expect(m2011.top5ExceedsBottom40).toBe(true)
  })

  it('contains all 25 countries sorted from Japan (3.4) to South Africa (20.2)', () => {
    expect(WORLD_INEQUALITY_25).toHaveLength(25)
    expect(WORLD_INEQUALITY_25[0].nameEn).toBe('Japan')
    expect(WORLD_INEQUALITY_25[0].ratio).toBe(3.4)
    expect(WORLD_INEQUALITY_25[24].nameEn).toBe('South Africa')
    expect(WORLD_INEQUALITY_25[24].ratio).toBe(20.2)
  })

  it('shrinks inequality gap across alternative measures from 15x to 2.1x', () => {
    expect(ALTERNATIVE_INEQUALITY_MEASURES[0].ratio).toBe(15.0)
    expect(ALTERNATIVE_INEQUALITY_MEASURES[3].ratio).toBe(2.1)
  })

  it('models life-cycle income peaking at 50 and dropping at 65, plus orange frost and mobility', () => {
    const young = computeLifeCycleProfile(22)
    const mid = computeLifeCycleProfile(50)
    const retired = computeLifeCycleProfile(70)
    expect(mid.annualIncome).toBeGreaterThan(young.annualIncome)
    expect(mid.annualIncome).toBeGreaterThan(retired.annualIncome)
    expect(young.netSaving).toBeLessThan(0)
    expect(mid.netSaving).toBeGreaterThan(0)

    const frost = computeOrangeGrowerScenario('florida-frost')
    expect(frost.annualRatio).toBe(3.8)
    expect(frost.consumptionRatio).toBe(1.0)

    const mobility = computeIntergenerationalMobility(20)
    expect(mobility.sonAboveAvgPct).toBe(8)
  })
})

describe('ch20Economy - political philosophy & leaky bucket', () => {
  it('equalizes incomes when bucket has 0% leak and stops short when leak > 0', () => {
    const noLeak = simulateLeakyBucket(30000, 0)
    expect(noLeak.optimalTransfer).toBe(30000)
    expect(noLeak.peterFinal).toBe(50000)
    expect(noLeak.paulFinal).toBe(50000)
    expect(noLeak.netUtilityGain).toBeGreaterThan(0)

    const leaky = simulateLeakyBucket(20000, 20)
    expect(leaky.optimalTransfer).toBeGreaterThan(0)
    expect(leaky.optimalTransfer).toBeLessThan(30000)
    expect(leaky.waterLost).toBe(4000)

    const veryLeaky = simulateLeakyBucket(10000, 50)
    expect(veryLeaky.optimalTransfer).toBe(0)
  })

  it('compares communities under Utilitarian and Rawlsian criteria', () => {
    // Society of 10: A = 9*$30k + 1*$10k; B = 10*$25k
    const distA = [30000, 30000, 30000, 30000, 30000, 30000, 30000, 30000, 30000, 10000]
    const distB = Array(10).fill(25000)
    const result = evaluatePhilosophyChoice(distA, distB)
    expect(result.rawlsWinner).toBe('B')
    expect(result.minIncomeA).toBe(10000)
    expect(result.minIncomeB).toBe(25000)
  })
})

describe('ch20Economy - antipoverty policies & work incentives', () => {
  it('reproduces negative income tax formula Taxes = (1/3)*Income - $10,000', () => {
    expect(computeNegativeIncomeTax(60000).taxesOwed).toBe(10000)
    expect(computeNegativeIncomeTax(90000).taxesOwed).toBe(20000)
    expect(computeNegativeIncomeTax(30000).taxesOwed).toBe(0)
    expect(computeNegativeIncomeTax(15000).taxesOwed).toBe(-5000)
    expect(computeNegativeIncomeTax(15000).subsidyReceived).toBe(5000)
    expect(computeNegativeIncomeTax(15000).afterTaxIncome).toBe(20000)
    expect(computeNegativeIncomeTax(15000).breakevenIncome).toBe(30000)
  })

  it('shows larger unemployment impact when labor demand is elastic', () => {
    const inelastic = simulateMinimumWage(12, 'inelastic')
    const elastic = simulateMinimumWage(12, 'elastic')
    expect(inelastic.isBinding).toBe(true)
    expect(elastic.jobsLost).toBeGreaterThan(inelastic.jobsLost)
    expect(elastic.unemployment).toBeGreaterThan(inelastic.unemployment)
  })

  it('models 100% EMTR poverty trap and fiscal cost trade-off of gradual phase-out', () => {
    const trap = computeAntipovertyProgram(12000, 20000, 1.0)
    expect(trap.benefit).toBe(8000)
    expect(trap.totalIncome).toBe(20000)
    expect(trap.effectiveMarginalTaxRate).toBe(100)

    const gradual = computeAntipovertyProgram(12000, 20000, 0.3)
    expect(gradual.effectiveMarginalTaxRate).toBe(30)
    expect(gradual.totalIncome).toBeGreaterThan(trap.totalIncome)

    const cost100 = estimateAntipovertyFiscalCost(20000, 1.0)
    const cost30 = estimateAntipovertyFiscalCost(20000, 0.3)
    expect(cost30.eligiblePct).toBeGreaterThan(cost100.eligiblePct)
    expect(cost30.totalCostPer100Families).toBeGreaterThan(cost100.totalCostPer100Families)
  })

  it('formats USD cleanly with negative signs', () => {
    expect(formatUSD(23021)).toBe('$23,021')
    expect(formatUSD(-5000)).toBe('-$5,000')
  })
})
