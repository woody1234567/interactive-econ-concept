import { describe, it, expect } from 'vitest'
import {
  calcLaborForceMetrics,
  US_2012_BASELINE,
  US_JAN_2013_EXACT,
  ECTENIA_EXAMPLE,
  calcDurationParadox,
  calcJobSearchUITradeoff,
  calcLaborMarketWithFloor,
  TEEN_LABOR_MARKET,
  GRADUATE_LABOR_MARKET,
  calcUnionSpillover,
  calcEfficiencyWageOutcome
} from '../utils/ch28Economy'

describe('ch28Economy', () => {
  describe('calcLaborForceMetrics', () => {
    it('computes 2012 U.S. baseline metrics accurately', () => {
      const m = calcLaborForceMetrics(US_2012_BASELINE)
      expect(m.adultPopulation).toBeCloseTo(243.3, 1)
      expect(m.laborForce).toBeCloseTo(155.0, 1)
      expect(m.unemploymentRate).toBeCloseTo(8.1, 1)
      expect(m.laborForceParticipationRate).toBeCloseTo(63.7, 1)
    })

    it('computes Jan 2013 exact BLS numbers accurately', () => {
      const m = calcLaborForceMetrics(US_JAN_2013_EXACT)
      expect(m.adultPopulation).toBe(244662000)
      expect(m.laborForce).toBe(155654000)
      expect(m.laborForceParticipationRate).toBeCloseTo(63.6, 1)
      expect(m.unemploymentRate).toBeCloseTo(7.9, 1)
    })

    it('handles the Ectenia example (100 population)', () => {
      const m = calcLaborForceMetrics(ECTENIA_EXAMPLE)
      expect(m.adultPopulation).toBe(100)
      expect(m.laborForce).toBe(70)
      expect(m.unemploymentRate).toBeCloseTo(14.3, 1)
    })

    it('handles zero population safely without NaN', () => {
      const m = calcLaborForceMetrics({ employed: 0, unemployed: 0, notInLaborForce: 0 })
      expect(m.unemploymentRate).toBe(0)
      expect(m.laborForceParticipationRate).toBe(0)
      expect(m.employmentPopulationRatio).toBe(0)
    })
  })

  describe('calcDurationParadox', () => {
    it('reproduces the classic 4-worker weekly office example', () => {
      const r = calcDurationParadox({ longTermCount: 3, shortTermPerWeek: 1, weeks: 52 })
      expect(r.totalDistinctPeople).toBe(55)
      expect(r.totalShortTermPeople).toBe(52)
      expect(r.shortSpellSharePct).toBeCloseTo(94.5, 1)
      expect(r.longTermObservedSharePct).toBeCloseTo(75.0, 1)
    })

    it('returns 100% long-term when there are no short-term rotations', () => {
      const r = calcDurationParadox({ longTermCount: 5, shortTermPerWeek: 0, weeks: 52 })
      expect(r.shortSpellSharePct).toBe(0)
      expect(r.longTermObservedSharePct).toBe(100)
    })
  })

  describe('calcJobSearchUITradeoff', () => {
    it('increases unemployment spell and income protection with more generous UI', () => {
      const low = calcJobSearchUITradeoff({
        uiReplacementRatePct: 0,
        uiDurationWeeks: 0,
        matchingEfficiency: 50
      })
      const high = calcJobSearchUITradeoff({
        uiReplacementRatePct: 60,
        uiDurationWeeks: 39,
        matchingEfficiency: 50
      })
      expect(high.avgSpellWeeks).toBeGreaterThan(low.avgSpellWeeks)
      expect(high.incomeProtectionScore).toBeGreaterThan(low.incomeProtectionScore)
      expect(high.searchEffortIndex).toBeLessThan(low.searchEffortIndex)
    })

    it('reduces frictional unemployment when matching efficiency improves', () => {
      const slow = calcJobSearchUITradeoff({
        uiReplacementRatePct: 50,
        uiDurationWeeks: 26,
        matchingEfficiency: 20
      })
      const fast = calcJobSearchUITradeoff({
        uiReplacementRatePct: 50,
        uiDurationWeeks: 26,
        matchingEfficiency: 90
      })
      expect(fast.frictionalUnemploymentPct).toBeLessThan(slow.frictionalUnemploymentPct)
    })
  })

  describe('calcLaborMarketWithFloor', () => {
    it('creates structural unemployment when floor binds above equilibrium', () => {
      const res = calcLaborMarketWithFloor(TEEN_LABOR_MARKET, 12)
      expect(res.eqWage).toBe(10)
      expect(res.isBinding).toBe(true)
      expect(res.quantityDemanded).toBe(64)
      expect(res.quantitySupplied).toBe(96)
      expect(res.unemployment).toBe(32)
    })

    it('is non-binding for college graduate market at the same floor', () => {
      const res = calcLaborMarketWithFloor(GRADUATE_LABOR_MARKET, 12)
      expect(res.eqWage).toBe(20)
      expect(res.isBinding).toBe(false)
      expect(res.unemployment).toBe(0)
    })
  })

  describe('calcUnionSpillover', () => {
    it('causes zero spillover when union wage premium is 0%', () => {
      const res = calcUnionSpillover({ unionPremiumPct: 0, spilloverRatio: 1 })
      expect(res.displacedInsiders).toBe(0)
      expect(res.nonUnionNewWage).toBe(20)
      expect(res.nonUnionWageChangePct).toBe(0)
    })

    it('raises union wage, lowers union employment, and depresses nonunion wages', () => {
      const res = calcUnionSpillover({ unionPremiumPct: 15, spilloverRatio: 1 })
      expect(res.unionWage).toBe(23)
      expect(res.unionEmployment).toBe(88)
      expect(res.displacedInsiders).toBe(12)
      expect(res.migratedWorkers).toBe(12)
      expect(res.nonUnionNewWage).toBe(18.5)
      expect(res.nonUnionWageChangePct).toBeCloseTo(-7.5, 1)
    })
  })

  describe('calcEfficiencyWageOutcome', () => {
    it('reduces turnover and absenteeism when paying above equilibrium', () => {
      const eq = calcEfficiencyWageOutcome({ wageMultiplier: 1.0, interdependence: 0.9 })
      const high = calcEfficiencyWageOutcome({ wageMultiplier: 1.6, interdependence: 0.9 })
      expect(high.turnoverRatePct).toBeLessThan(eq.turnoverRatePct)
      expect(high.absenteeismRatePct).toBeLessThan(eq.absenteeismRatePct)
      expect(high.productivityIndex).toBeGreaterThan(eq.productivityIndex)
      expect(high.laborSurplusPct).toBeGreaterThan(0)
    })

    it('makes above-equilibrium wage more profitable under high interdependence (assembly line)', () => {
      const lowDep = calcEfficiencyWageOutcome({ wageMultiplier: 1.4, interdependence: 0.1 })
      const highDep = calcEfficiencyWageOutcome({ wageMultiplier: 1.4, interdependence: 1.0 })
      expect(highDep.profitIndex).toBeGreaterThan(lowDep.profitIndex)
      expect(highDep.unitLaborCostIndex).toBeLessThan(lowDep.unitLaborCostIndex)
    })
  })
})
