import { describe, expect, it } from 'vitest'
import {
  CAROLINE_COOKIE_OUTPUTS,
  FARMER_JONES_WHEAT_OUTPUTS,
  buildConradCostSchedule,
  buildProductionSchedule,
  classifyScaleRegion,
  evaluateGpaAnalogy,
  evaluateProfitComparison,
  evaluateScaleBetween,
  findEfficientScale,
  findTypicalEfficientScale,
  fordLongRunAtc,
  fordShortRunAtc,
  typicalFirmCosts
} from '../utils/ch13Economy'

describe('Chapter 13: The Costs of Production', () => {
  describe('Economic Profit vs. Accounting Profit & Cost of Capital', () => {
    it('keeps total capital opportunity cost constant regardless of savings vs. bank loan split', () => {
      const allSavings = evaluateProfitComparison({
        totalRevenue: 300000,
        explicitOperatingCost: 150000,
        forgoneWagePerHour: 100,
        ownerHours: 1000,
        totalCapitalInvested: 300000,
        borrowedCapital: 0,
        interestRatePct: 5
      })

      const mixedFinancing = evaluateProfitComparison({
        totalRevenue: 300000,
        explicitOperatingCost: 150000,
        forgoneWagePerHour: 100,
        ownerHours: 1000,
        totalCapitalInvested: 300000,
        borrowedCapital: 200000,
        interestRatePct: 5
      })

      expect(allSavings.totalCapitalOpportunityCost).toBe(15000)
      expect(allSavings.loanInterestExplicit).toBe(0)
      expect(allSavings.forgoneSavingsInterestImplicit).toBe(15000)
      expect(allSavings.accountingProfit).toBe(150000)
      expect(allSavings.economicProfit).toBe(35000)

      expect(mixedFinancing.totalCapitalOpportunityCost).toBe(15000)
      expect(mixedFinancing.loanInterestExplicit).toBe(10000)
      expect(mixedFinancing.forgoneSavingsInterestImplicit).toBe(5000)
      expect(mixedFinancing.accountingProfit).toBe(140000)
      expect(mixedFinancing.economicProfit).toBe(35000)
    })

    it('matches Farmer McDonald banjo vs. planting example', () => {
      const res = evaluateProfitComparison({
        totalRevenue: 200,
        explicitOperatingCost: 100,
        forgoneWagePerHour: 20,
        ownerHours: 10,
        totalCapitalInvested: 0,
        borrowedCapital: 0,
        interestRatePct: 0
      })

      expect(res.totalExplicitCost).toBe(100)
      expect(res.totalImplicitCost).toBe(200)
      expect(res.totalOpportunityCost).toBe(300)
      expect(res.accountingProfit).toBe(100)
      expect(res.economicProfit).toBe(-100)
      expect(res.decision).toBe('exit')
    })
  })

  describe('Production Function and Total Cost Curve', () => {
    it('reproduces Caroline Cookie Factory schedule and diminishing marginal product', () => {
      const rows = buildProductionSchedule(CAROLINE_COOKIE_OUTPUTS, 30, 10)
      expect(rows).toHaveLength(7)
      expect(rows.map((r) => r.output)).toEqual([0, 50, 90, 120, 140, 150, 155])
      expect(rows.map((r) => r.marginalProduct)).toEqual([null, 50, 40, 30, 20, 10, 5])
      expect(rows.map((r) => r.totalCost)).toEqual([30, 40, 50, 60, 70, 80, 90])

      // Marginal cost per cookie rises as marginal product falls
      expect(rows[1].marginalCostOfStep).toBeCloseTo(0.2, 4)
      expect(rows[6].marginalCostOfStep).toBeCloseTo(2.0, 4)
    })

    it('reproduces Farmer Jones wheat schedule', () => {
      const rows = buildProductionSchedule(FARMER_JONES_WHEAT_OUTPUTS, 0, 100)
      expect(rows.map((r) => r.marginalProduct)).toEqual([null, 3, 2, 1])
      expect(rows.map((r) => r.totalCost)).toEqual([0, 100, 200, 300])
    })
  })

  describe('Conrad Coffee Shop Cost Measures & GPA Analogy', () => {
    it('reproduces all columns of Conrad cost table and efficient scale', () => {
      const rows = buildConradCostSchedule(3.0, 10)
      expect(rows[0].tc).toBe(3.0)
      expect(rows[0].atc).toBeNull()
      expect(rows[1].tc).toBe(3.3)
      expect(rows[1].mc).toBe(0.3)
      expect(rows[1].atc).toBe(3.3)
      expect(rows[3].mc).toBe(0.7)
      expect(rows[3].atc).toBe(1.5)
      expect(rows[5].atc).toBe(1.3)
      expect(rows[6].atc).toBe(1.3)
      expect(rows[6].mc).toBe(1.3)
      expect(rows[10].tc).toBe(15.0)
      expect(rows[10].mc).toBe(2.1)
      expect(rows[10].atc).toBe(1.5)

      const eff = findEfficientScale(rows)
      expect(eff.minAtc).toBe(1.3)
      expect(eff.quantities).toEqual([5, 6])
    })

    it('demonstrates GPA average-marginal pulling rule', () => {
      const pullDown = evaluateGpaAnalogy(3.0, 4, 2.0)
      expect(pullDown.direction).toBe('down')
      expect(pullDown.newGpa).toBe(2.8)

      const pullUp = evaluateGpaAnalogy(3.0, 4, 4.0)
      expect(pullUp.direction).toBe('up')
      expect(pullUp.newGpa).toBe(3.2)

      const unchanged = evaluateGpaAnalogy(3.0, 4, 3.0)
      expect(unchanged.direction).toBe('same')
      expect(unchanged.newGpa).toBe(3.0)
    })
  })

  describe('Typical Firm Cost Curves & Tax Shifts', () => {
    it('exhibits U-shaped MC, AVC, and ATC with MC crossing AVC and ATC at their minimums', () => {
      // MC reaches minimum at Q = 4
      expect(typicalFirmCosts(4).mc).toBeLessThan(typicalFirmCosts(2).mc)
      expect(typicalFirmCosts(4).mc).toBeLessThan(typicalFirmCosts(6).mc)

      // MC crosses AVC at Q = 6 (minimum of AVC)
      const atAvcMin = typicalFirmCosts(6)
      expect(atAvcMin.mc).toBeCloseTo(atAvcMin.avc, 6)
      expect(atAvcMin.avc).toBeLessThan(typicalFirmCosts(5).avc)
      expect(atAvcMin.avc).toBeLessThan(typicalFirmCosts(7).avc)

      // MC crosses ATC at its minimum
      const eff = findTypicalEfficientScale()
      const atAtcMin = typicalFirmCosts(eff.q)
      expect(atAtcMin.mc).toBeCloseTo(atAtcMin.atc, 2)
      expect(atAtcMin.atc).toBeLessThan(typicalFirmCosts(eff.q - 1).atc)
      expect(atAtcMin.atc).toBeLessThan(typicalFirmCosts(eff.q + 1).atc)
    })

    it('shifts only AFC and ATC under lump-sum tax, and shifts AVC, ATC, and MC under per-unit tax', () => {
      const base = typicalFirmCosts(6, 0, 0)
      const withLumpSum = typicalFirmCosts(6, 3.0, 0)
      const withPerUnit = typicalFirmCosts(6, 0, 0.5)

      expect(withLumpSum.afc).toBeCloseTo(base.afc + 0.5, 6)
      expect(withLumpSum.atc).toBeCloseTo(base.atc + 0.5, 6)
      expect(withLumpSum.avc).toBeCloseTo(base.avc, 6)
      expect(withLumpSum.mc).toBeCloseTo(base.mc, 6)

      expect(withPerUnit.afc).toBeCloseTo(base.afc, 6)
      expect(withPerUnit.avc).toBeCloseTo(base.avc + 0.5, 6)
      expect(withPerUnit.atc).toBeCloseTo(base.atc + 0.5, 6)
      expect(withPerUnit.mc).toBeCloseTo(base.mc + 0.5, 6)
    })
  })

  describe('Short-Run vs. Long-Run ATC & Economies of Scale', () => {
    it('matches Ford factory expansion from 1,000 to 1,200 cars and envelope property', () => {
      expect(fordShortRunAtc('medium', 1000)).toBe(10000)
      expect(fordShortRunAtc('medium', 1200)).toBe(12000)
      expect(fordLongRunAtc(1000)).toBe(10000)
      expect(fordLongRunAtc(1200)).toBe(10000)

      // Envelope property: every short-run ATC lies on or above long-run ATC
      for (let q = 300; q <= 2100; q += 50) {
        const lr = fordLongRunAtc(q)
        expect(fordShortRunAtc('small', q)).toBeGreaterThanOrEqual(lr - 1e-6)
        expect(fordShortRunAtc('medium', q)).toBeGreaterThanOrEqual(lr - 1e-6)
        expect(fordShortRunAtc('large', q)).toBeGreaterThanOrEqual(lr - 1e-6)
      }

      expect(classifyScaleRegion(600)).toBe('economies')
      expect(classifyScaleRegion(1200)).toBe('constant')
      expect(classifyScaleRegion(1900)).toBe('diseconomies')
    })

    it('identifies economies of scale for Boeing jet production', () => {
      const boeing = evaluateScaleBetween(9, 9.0, 10, 9.5)
      expect(boeing.atc1).toBe(1.0)
      expect(boeing.atc2).toBe(0.95)
      expect(boeing.region).toBe('economies')
    })
  })
})
