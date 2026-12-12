import { describe, expect, it } from 'vitest'
import {
  COLLEGE_ROI_BENCHMARKS,
  COMPENSATING_PRESETS,
  DISCRIMINATION_EARNINGS_DATA,
  EDUCATION_EARNINGS_DATA,
  SUPERSTAR_OCCUPATIONS,
  computeAboveEquilibriumLaborMarket,
  computeCollegeInvestment,
  computeCompensatingDifferential,
  computeDiscriminationMarket,
  computeEducationPolicySimulation,
  computeGapLowerPct,
  computePercentPremium,
  computeSkillMarkets,
  computeSuperstarRevenue,
  computeTournamentComparison
} from '../utils/ch19Economy'

describe('ch19Economy', () => {
  it('computes compensating wage differentials symmetrically from disutility gap', () => {
    const zero = computeCompensatingDifferential(0)
    expect(zero.wageDifferential).toBe(0)
    expect(zero.pleasant.wage).toBe(zero.unpleasant.wage)
    expect(zero.pleasant.employment).toBe(zero.unpleasant.employment)

    const gap = computeCompensatingDifferential(12)
    expect(gap.unpleasant.wage).toBeGreaterThan(gap.pleasant.wage)
    expect(gap.wageDifferential).toBe(6)
    expect(gap.pleasant.employment).toBeGreaterThan(gap.unpleasant.employment)
    expect(COMPENSATING_PRESETS.length).toBeGreaterThanOrEqual(4)
  })

  it('verifies historical college earnings premiums for 1975 and 2011', () => {
    expect(computePercentPremium(69146, 48720)).toBe(42)
    expect(computePercentPremium(80508, 46038)).toBe(75)
    expect(computePercentPremium(37804, 28066)).toBe(35)
    expect(computePercentPremium(58229, 32249)).toBe(81)

    const men2011 = EDUCATION_EARNINGS_DATA.find((d) => d.group === 'men' && d.year === 2011)
    const women2011 = EDUCATION_EARNINGS_DATA.find((d) => d.group === 'women' && d.year === 2011)
    expect(men2011?.premiumPct).toBe(75)
    expect(women2011?.premiumPct).toBe(81)
  })

  it('widens skill premium when trade and technological shocks increase', () => {
    const base = computeSkillMarkets(0, 0)
    const shocked = computeSkillMarkets(6, 8)
    expect(shocked.skilled.wage).toBeGreaterThan(base.skilled.wage)
    expect(shocked.unskilled.wage).toBeLessThan(base.unskilled.wage)
    expect(shocked.skillPremiumPct).toBeGreaterThan(base.skillPremiumPct)
  })

  it('computes college investment return excluding room and board', () => {
    const res = computeCollegeInvestment(42000, 40000, 0, 36000, 450000)
    expect(res.totalEconomicCost).toBe(82000)
    expect(res.roomAndBoardExcluded).toBe(36000)
    expect(res.netLifetimeGain).toBe(368000)
    expect(res.benefitCostRatio).toBeCloseTo(5.49, 2)

    const collegeBenchmark = COLLEGE_ROI_BENCHMARKS.find((b) => b.id === 'college')
    const stockBenchmark = COLLEGE_ROI_BENCHMARKS.find((b) => b.id === 'stocks')
    expect(collegeBenchmark!.annualReturnPct).toBeGreaterThan(stockBenchmark!.annualReturnPct * 2)
  })

  it('contrasts human capital vs. signaling policy predictions', () => {
    const base = computeEducationPolicySimulation(50)
    const expanded = computeEducationPolicySimulation(100)

    // Under Human Capital, economy-wide average wage rises
    expect(expanded.humanCapital.economyAvgWage).toBeGreaterThan(base.humanCapital.economyAvgWage)
    expect(expanded.humanCapital.wageGainVsBaseline).toBe(10)

    // Under Signaling, economy-wide average wage does NOT change
    expect(expanded.signaling.economyAvgWage).toBe(base.signaling.economyAvgWage)
    expect(expanded.signaling.wageGainVsBaseline).toBe(0)
    expect(expanded.signaling.collegeAvgWage).toBeLessThan(base.signaling.collegeAvgWage)
  })

  it('distinguishes superstar markets from local capacity-constrained occupations', () => {
    const actor = SUPERSTAR_OCCUPATIONS.find((o) => o.id === 'actor')!
    const carpenter = SUPERSTAR_OCCUPATIONS.find((o) => o.id === 'carpenter')!
    expect(actor.isSuperstarMarket).toBe(true)
    expect(carpenter.isSuperstarMarket).toBe(false)
    expect(computeSuperstarRevenue(actor)).toBeGreaterThan(computeSuperstarRevenue(carpenter) * 100)
  })

  it('computes labor surplus (unemployment) for binding above-equilibrium wages', () => {
    const nonBinding = computeAboveEquilibriumLaborMarket(14)
    expect(nonBinding.isBinding).toBe(false)
    expect(nonBinding.unemployment).toBe(0)
    expect(nonBinding.actualEmployment).toBe(100)

    const binding = computeAboveEquilibriumLaborMarket(20)
    expect(binding.isBinding).toBe(true)
    expect(binding.quantityDemanded).toBe(80)
    expect(binding.quantitySupplied).toBe(140)
    expect(binding.unemployment).toBe(60)
    expect(binding.wagePremiumPct).toBe(25)
  })

  it('verifies 2011 median earnings gaps by race and sex and tournament break-even', () => {
    expect(computeGapLowerPct(50070, 39483)).toBe(21)
    expect(computeGapLowerPct(37719, 33501)).toBe(11)
    expect(computeGapLowerPct(50070, 37719)).toBe(25)
    expect(computeGapLowerPct(39483, 33501)).toBe(15)
    expect(DISCRIMINATION_EARNINGS_DATA.blackVsWhiteMenGapPct).toBe(21)

    const even = computeTournamentComparison(12, 25)
    expect(even.pieceRatePay).toBe(6)
    expect(even.tournamentExpectedPay).toBe(6)
    expect(even.betterChoice).toBe('indifferent')

    const highConf = computeTournamentComparison(12, 50)
    expect(highConf.betterChoice).toBe('tournament')
    expect(highConf.tournamentExpectedPay).toBe(12)
  })

  it('simulates competitive market elimination of employer discrimination vs persistence under customer/government regimes', () => {
    const empStart = computeDiscriminationMarket('employer', 0, 6)
    const empEnd = computeDiscriminationMarket('employer', 10, 6)
    expect(empStart.wageGap).toBe(10)
    expect(empEnd.wageGap).toBe(0)
    expect(empEnd.nondiscFirmSharePct).toBe(100)

    const custEnd = computeDiscriminationMarket('customer', 10, 6)
    expect(custEnd.wageGap).toBe(6)
    expect(custEnd.discFirmPrice).toBeGreaterThan(custEnd.nondiscFirmPrice)

    const govEnd = computeDiscriminationMarket('government', 10, 6)
    expect(govEnd.wageGap).toBe(10)
    expect(govEnd.nondiscFirmSharePct).toBe(0)
  })
})
