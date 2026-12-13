import { describe, expect, it } from 'vitest'
import {
  WORLD_GROWTH_DATA,
  LIVING_STANDARDS_SNAPSHOT,
  KREMER_REGIONS,
  calculateRuleOf70,
  calculateExactDoublingYears,
  calculateCompoundTrajectory,
  findCrossoverYear,
  calculateProductionFunction,
  verifyConstantReturnsToScale,
  calculatePerWorkerOutput,
  calculateMarginalCapitalReturn,
  simulateSavingRateTransition,
  calculateForeignInvestmentImpact,
  calculateEducationReturn,
  simulateMalthusVsTech,
  calculateCapitalDilution
} from '../utils/ch25Economy'

describe('Chapter 25: Production and Growth economic models', () => {
  it('contains the 13-country historical dataset with Japan fastest and Bangladesh slowest', () => {
    expect(WORLD_GROWTH_DATA).toHaveLength(13)
    expect(WORLD_GROWTH_DATA[0].id).toBe('japan')
    expect(WORLD_GROWTH_DATA[0].growthRatePct).toBe(2.65)
    expect(WORLD_GROWTH_DATA[WORLD_GROWTH_DATA.length - 1].id).toBe('bangladesh')
    expect(WORLD_GROWTH_DATA[WORLD_GROWTH_DATA.length - 1].growthRatePct).toBe(0.96)

    const us = WORLD_GROWTH_DATA.find((c) => c.id === 'us')!
    const uk = WORLD_GROWTH_DATA.find((c) => c.id === 'uk')!
    expect(uk.startGdp).toBeGreaterThan(us.startGdp) // UK was richer in 1870
    expect(us.endGdp).toBeGreaterThan(uk.endGdp) // US overtook UK by 2010
    expect(LIVING_STANDARDS_SNAPSHOT).toHaveLength(3)
  })

  it('computes Rule of 70 and compounding trajectories accurately', () => {
    // US ~2% doubles in ~35 years; East Asia ~7% doubles in ~10 years
    expect(calculateRuleOf70(2)).toBe(35)
    expect(calculateRuleOf70(7)).toBe(10)
    expect(calculateRuleOf70(3)).toBeCloseTo(23.3, 1)
    expect(calculateExactDoublingYears(2)).toBeCloseTo(35.0, 0)

    const usPath = calculateCompoundTrajectory(4044, 1.77, 140, 20)
    expect(usPath[0]).toEqual({ year: 0, gdp: 4044 })
    expect(usPath[usPath.length - 1].year).toBe(140)
    // 4044 * 1.0177^140 ≈ 47,210
    expect(usPath[usPath.length - 1].gdp).toBeGreaterThan(46000)
    expect(usPath[usPath.length - 1].gdp).toBeLessThan(48500)

    // Poorer country (1500 @ 5%) overtakes richer country (10000 @ 2%)
    const crossover = findCrossoverYear(10000, 2, 1500, 5, 100)
    expect(crossover).not.toBeNull()
    expect(crossover!).toBeGreaterThan(60)
    expect(crossover!).toBeLessThan(70)
  })

  it('satisfies Constant Returns to Scale (CRS) in the production function', () => {
    const baseInputs = {
      technologyA: 2,
      laborL: 100,
      physicalCapitalK: 200,
      humanCapitalH: 150,
      naturalResourcesN: 80
    }
    const check = verifyConstantReturnsToScale(baseInputs, 2)
    expect(check.outputRatio).toBeCloseTo(2, 3)
    expect(check.perWorkerRatio).toBeCloseTo(1, 3)

    // Raising technology A doubles both total output and output per worker
    const base = calculateProductionFunction(baseInputs)
    const doubleTech = calculateProductionFunction({ ...baseInputs, technologyA: 4 })
    expect(doubleTech.totalOutput).toBeCloseTo(base.totalOutput * 2, 1)
    expect(doubleTech.outputPerWorker).toBeCloseTo(base.outputPerWorker * 2, 1)
  })

  it('demonstrates diminishing returns to capital and the catch-up effect', () => {
    expect(calculatePerWorkerOutput(16, 10, 0.5)).toBe(40)

    const poorCountry = calculateMarginalCapitalReturn(10, 10)
    const richCountry = calculateMarginalCapitalReturn(100, 10)

    // Same +10 capital investment yields much larger output gain and growth rate in poor country
    expect(poorCountry.deltaY).toBeGreaterThan(richCountry.deltaY)
    expect(poorCountry.growthPct).toBeGreaterThan(richCountry.growthPct * 3)
  })

  it('shows higher saving rate raises growth temporarily and steady-state income permanently', () => {
    const sim = simulateSavingRateTransition(30, 15, 60, 5)
    expect(sim.newSteadyY).toBeGreaterThan(sim.initialSteadyY)
    expect(sim.peakGrowthRatePct).toBeGreaterThan(1)
    // Growth rate slows back toward 0 in the long run due to diminishing returns
    expect(sim.finalGrowthRatePct).toBeLessThan(sim.peakGrowthRatePct * 0.25)
    // Immediate consumption drops when saving rate jumps
    expect(sim.immediateConsumptionDropPct).toBeLessThan(0)
    // Long-run consumption recovers and exceeds initial consumption (at 30% < alpha=35% Golden Rule)
    expect(sim.longRunConsumptionChangePct).toBeGreaterThan(0)
  })

  it('distinguishes GDP vs. GNP impact of foreign investment', () => {
    const impact = calculateForeignInvestmentImpact(100, 30)
    expect(impact.gdpIncrease).toBe(100)
    expect(impact.gnpIncrease).toBe(70)
    expect(impact.gdpIncrease).toBeGreaterThan(impact.gnpIncrease)
    expect(impact.gdpExceedsGnpBy).toBe(30)
  })

  it('computes education wage premium and payback period', () => {
    const edu = calculateEducationReturn(4, 10, 30000)
    expect(edu.projectedWage).toBeGreaterThan(43000)
    expect(edu.forgoneWages).toBe(120000)
    expect(edu.paybackYears).toBeGreaterThan(5)
    expect(edu.paybackYears).toBeLessThan(12)
  })

  it('models Malthusian trap vs. technological progress, capital dilution, and Kremer regions', () => {
    const series = simulateMalthusVsTech(2, 2, 100, 20)
    const end = series[series.length - 1]
    // Without tech progress, Malthusian food per capita falls below 100
    expect(end.malthusFoodPerCapita).toBeLessThan(50)
    // With 2% tech progress, food per capita rises well above 100 despite 2% population growth
    expect(end.techFoodPerCapita).toBeGreaterThan(200)

    // Higher population growth dilutes steady-state capital per worker & education budget per child
    const lowPop = calculateCapitalDilution(1)
    const highPop = calculateCapitalDilution(3)
    expect(lowPop.steadyCapitalPerWorker).toBeGreaterThan(highPop.steadyCapitalPerWorker)
    expect(lowPop.educationBudgetPerChild).toBeGreaterThan(highPop.educationBudgetPerChild)
    expect(highPop.doublingYears).toBeCloseTo(23.3, 1)

    expect(KREMER_REGIONS).toHaveLength(5)
    expect(KREMER_REGIONS[0].techLevelScore).toBeGreaterThan(KREMER_REGIONS[4].techLevelScore)
  })
})
