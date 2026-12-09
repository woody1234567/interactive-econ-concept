import { describe, expect, it } from 'vitest'
import {
  classifyGood,
  computeCongestionPricing,
  computeFireworksMarket,
  computeRoommateMovies,
  computeTrafficLightCBA,
  computeWiknamState,
  formatCh11Currency,
  getWiknamSchedule,
  solveWiknamEquilibrium
} from '../utils/ch11Economy'

describe('ch11Economy - Goods Classification', () => {
  it('classifies all four types of goods accurately', () => {
    expect(classifyGood(true, true).category).toBe('private')
    expect(classifyGood(true, false).category).toBe('club')
    expect(classifyGood(false, true).category).toBe('common')
    expect(classifyGood(false, false).category).toBe('public')

    expect(classifyGood(false, false).externalityType).toBe('positive')
    expect(classifyGood(false, true).externalityType).toBe('negative')
  })
})

describe('ch11Economy - Smalltown Fireworks Free-Rider Model', () => {
  it('matches Smalltown baseline: 500 residents, $10 value, $1,000 cost', () => {
    const res = computeFireworksMarket({
      residents: 500,
      valuePerResident: 10,
      cost: 1000,
      ticketPrice: 5,
      freeRiderRate: 0.9
    })

    expect(res.totalSocialBenefit).toBe(5000)
    expect(res.netSocialSurplus).toBe(4000)
    expect(res.sociallyEfficient).toBe(true)
    expect(res.willingBuyers).toBe(50)
    expect(res.privateRevenue).toBe(250)
    expect(res.privateProfit).toBe(-750)
    expect(res.privateProvides).toBe(false)
    expect(res.taxPerResident).toBe(2)
    expect(res.netGainPerResidentWithTax).toBe(8)
    expect(res.governmentImprovesWelfare).toBe(true)
  })

  it('shows private provision becomes profitable when free riding is eliminated', () => {
    const res = computeFireworksMarket({
      residents: 500,
      valuePerResident: 10,
      cost: 1000,
      ticketPrice: 5,
      freeRiderRate: 0
    })

    expect(res.willingBuyers).toBe(500)
    expect(res.privateRevenue).toBe(2500)
    expect(res.privateProfit).toBe(1500)
    expect(res.privateProvides).toBe(true)
  })
})

describe('ch11Economy - Roommate Movie Rental Model', () => {
  it('finds 3 movies as optimal at $8 rental cost with total surplus $15', () => {
    const res = computeRoommateMovies(8)

    expect(res.rows.map((r) => r.marginalSocialBenefit)).toEqual([17, 13, 9, 6, 4])
    expect(res.optimalMovies).toBe(3)
    expect(res.maxTotalSurplus).toBe(15)

    // Equal split: 3 * $8 / 4 = $6 per roommate
    const byName = Object.fromEntries(res.equalSplitOutcomes.map((o) => [o.name, o]))
    expect(byName.Judd.netSurplus).toBe(12)
    expect(byName.Joel.netSurplus).toBe(6)
    expect(byName.Gus.netSurplus).toBe(0)
    expect(byName.Tim.netSurplus).toBe(-3)
  })
})

describe('ch11Economy - Traffic Light Cost-Benefit Analysis', () => {
  it('matches town council traffic light example ($10k cost, 1.6% -> 1.1%, $10M VSL)', () => {
    const res = computeTrafficLightCBA({
      projectCost: 10_000,
      baselineRiskPct: 1.6,
      postRiskPct: 1.1,
      vslMillions: 10
    })

    expect(res.riskReductionPct).toBeCloseTo(0.5, 4)
    expect(res.expectedBenefit).toBeCloseTo(50_000, 2)
    expect(res.netBenefit).toBeCloseTo(40_000, 2)
    expect(res.benefitCostRatio).toBeCloseTo(5, 4)
    expect(res.approved).toBe(true)
    expect(res.breakEvenRiskReductionPct).toBeCloseTo(0.1, 4)
    expect(res.breakEvenVslMillions).toBeCloseTo(2, 4)
  })

  it('rejects project when expected benefit is below cost', () => {
    const res = computeTrafficLightCBA({
      projectCost: 80_000,
      baselineRiskPct: 1.6,
      postRiskPct: 1.1,
      vslMillions: 10
    })

    expect(res.expectedBenefit).toBeCloseTo(50_000, 2)
    expect(res.approved).toBe(false)
  })
})

describe('ch11Economy - Wiknam Lake Fishery Tragedy of the Commons', () => {
  it('verifies schedule across N = 0..5 and peak total fish at N = 2', () => {
    const schedule = getWiknamSchedule()
    expect(schedule.map((s) => s.totalFishM)).toEqual([10, 13, 14, 13, 10, 5])
  })

  it('computes Freedom Party equilibrium (T = 0) at N = 4 with 10M fish', () => {
    const freeEq = solveWiknamEquilibrium(0)
    expect(freeEq.lakeFishersM).toBe(4)
    expect(freeEq.farmWorkersM).toBe(1)
    expect(freeEq.lakeAvgCatch).toBe(2)
    expect(freeEq.totalFishM).toBe(10)
    expect(freeEq.netIncomeLakeFisher).toBe(2)
    expect(freeEq.netIncomeFarmWorker).toBe(2)
  })

  it('computes Efficiency Party optimal tax (T = 2) at N = 2 with 14M fish and 2.8 fish/person', () => {
    const optEq = solveWiknamEquilibrium(2)
    expect(optEq.lakeFishersM).toBe(2)
    expect(optEq.farmWorkersM).toBe(3)
    expect(optEq.lakeAvgCatch).toBe(4)
    expect(optEq.lakeMarginalProduct).toBe(2)
    expect(optEq.totalFishM).toBe(14)
    expect(optEq.taxRevenueM).toBe(4)
    expect(optEq.rebatePerResident).toBeCloseTo(0.8, 4)
    expect(optEq.netIncomeLakeFisher).toBeCloseTo(2.8, 4)
    expect(optEq.netIncomeFarmWorker).toBeCloseTo(2.8, 4)
  })

  it('handles extreme N = 5 where lake marginal product is negative', () => {
    const extreme = computeWiknamState(5, 0)
    expect(extreme.lakeAvgCatch).toBe(1)
    expect(extreme.lakeMarginalProduct).toBe(-4)
    expect(extreme.totalFishM).toBe(5)
  })
})

describe('ch11Economy - Congestion Pricing & Formatting', () => {
  it('evaluates SR 167 peak toll ($5.75 for 27 minutes saved)', () => {
    const busyParent = computeCongestionPricing({
      tollDollars: 5.75,
      timeSavedMinutes: 27,
      hourlyValueOfTime: 30,
      rushHourDemandIndex: 85
    })
    expect(busyParent.impliedHourlyCost).toBeCloseTo(12.7778, 3)
    expect(busyParent.timeSavingsValue).toBeCloseTo(13.5, 2)
    expect(busyParent.worthPaying).toBe(true)
    expect(busyParent.tolledLaneSpeedMph).toBeGreaterThan(busyParent.freeLaneSpeedMph)

    const unhurriedDriver = computeCongestionPricing({
      tollDollars: 5.75,
      timeSavedMinutes: 27,
      hourlyValueOfTime: 10,
      rushHourDemandIndex: 85
    })
    expect(unhurriedDriver.timeSavingsValue).toBeCloseTo(4.5, 2)
    expect(unhurriedDriver.worthPaying).toBe(false)
  })

  it('formats positive and negative currencies cleanly', () => {
    expect(formatCh11Currency(50000)).toBe('$50,000')
    expect(formatCh11Currency(-750)).toBe('-$750')
    expect(formatCh11Currency(5.75, 2)).toBe('$5.75')
  })
})
