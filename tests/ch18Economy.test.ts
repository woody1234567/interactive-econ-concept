import { describe, it, expect } from 'vitest'
import {
  buildOrchardSchedule,
  continuousVMPL,
  simulateDerivedDemand,
  computeWorkLeisureTradeoff,
  simulateLaborMarketShift,
  calculateDoublingYears,
  simulateFactorLinkage,
  solveSmilingCowRobots,
  solveEcteniaOrchards,
  US_PRODUCTIVITY_WAGE_DATA,
  formatCh18Currency
} from '../utils/ch18Economy'

describe('ch18Economy', () => {
  describe('Apple orchard production function & VMPL decision', () => {
    it('reproduces the classic apple orchard schedule (P=$10, W=$500 -> 3 workers)', () => {
      const result = buildOrchardSchedule(10, 500, 1)

      expect(result.optimalWorkers).toBe(3)
      expect(result.totalOutput).toBe(240)
      expect(result.totalRevenue).toBe(2400)
      expect(result.totalWageCost).toBe(1500)
      expect(result.maxVariableProfit).toBe(900)
      expect(result.continuousOptimalWorkers).toBe(3)

      expect(result.rows[1]!.mpl).toBe(100)
      expect(result.rows[1]!.vmpl).toBe(1000)
      expect(result.rows[1]!.marginalProfit).toBe(500)

      expect(result.rows[2]!.mpl).toBe(80)
      expect(result.rows[2]!.vmpl).toBe(800)
      expect(result.rows[2]!.marginalProfit).toBe(300)

      expect(result.rows[3]!.mpl).toBe(60)
      expect(result.rows[3]!.vmpl).toBe(600)
      expect(result.rows[3]!.marginalProfit).toBe(100)

      expect(result.rows[4]!.mpl).toBe(40)
      expect(result.rows[4]!.vmpl).toBe(400)
      expect(result.rows[4]!.marginalProfit).toBe(-100)

      expect(result.rows[5]!.mpl).toBe(20)
      expect(result.rows[5]!.vmpl).toBe(200)
      expect(result.rows[5]!.marginalProfit).toBe(-300)
    })

    it('verifies input demand and output supply equivalence (MC = W / MPL)', () => {
      const result = buildOrchardSchedule(10, 500, 1)
      // At 1st worker: W=500, MPL=100 -> MC = $5 < P ($10)
      expect(result.rows[1]!.marginalCost).toBe(5)
      // At 3rd worker: W=500, MPL=60 -> MC = $8.33 < P ($10)
      expect(result.rows[3]!.marginalCost).toBe(8.33)
      // At 4th worker: W=500, MPL=40 -> MC = $12.50 > P ($10)
      expect(result.rows[4]!.marginalCost).toBe(12.5)
      // Continuous VMPL at L=3 equals $500 = W
      expect(continuousVMPL(3, 10, 1)).toBe(500)
    })

    it('increases optimal hiring when output price rises or tech improves', () => {
      const higherPrice = buildOrchardSchedule(14, 500, 1)
      expect(higherPrice.optimalWorkers).toBe(4)

      const betterTech = buildOrchardSchedule(10, 500, 1.3)
      expect(betterTech.optimalWorkers).toBe(4)

      const higherWage = buildOrchardSchedule(10, 700, 1)
      expect(higherWage.optimalWorkers).toBe(2)
    })
  })

  describe('Derived demand transmission', () => {
    it('raises equilibrium wage and employment when goods demand increases', () => {
      const boom = simulateDerivedDemand(4.5)
      expect(boom.goodsShifted.price).toBeGreaterThan(boom.goodsBase.price)
      expect(boom.laborShifted.price).toBeGreaterThan(boom.laborBase.price)
      expect(boom.laborShifted.quantity).toBeGreaterThan(boom.laborBase.quantity)
    })

    it('lowers equilibrium wage and employment when goods demand falls', () => {
      const bust = simulateDerivedDemand(-3.6)
      expect(bust.goodsShifted.price).toBeLessThan(bust.goodsBase.price)
      expect(bust.laborShifted.price).toBeLessThan(bust.laborBase.price)
      expect(bust.laborShifted.quantity).toBeLessThan(bust.laborBase.quantity)
    })
  })

  describe('Work-leisure opportunity cost', () => {
    it('calculates opportunity cost of leisure directly from hourly wage', () => {
      const res15 = computeWorkLeisureTradeoff(15, 8, 16)
      expect(res15.hourlyOpportunityCost).toBe(15)
      expect(res15.leisureHoursPerDay).toBe(8)
      expect(res15.dailyLeisureCost).toBe(120)
      expect(res15.dailyEarnings).toBe(120)

      const res20 = computeWorkLeisureTradeoff(20, 9, 16)
      expect(res20.hourlyOpportunityCost).toBe(20)
      expect(res20.leisureHoursPerDay).toBe(7)
      expect(res20.dailyEarnings).toBe(180)
      expect(res20.weeklyEarnings).toBe(900)
    })
  })

  describe('Labor market shifts and equilibrium', () => {
    it('immigration (supply shift right) lowers wage and VMPL while raising employment', () => {
      const imm = simulateLaborMarketShift(0, 45)
      expect(imm.base).toEqual({ quantity: 100, price: 500 })
      expect(imm.shifted.quantity).toBeGreaterThan(imm.base.quantity)
      expect(imm.shifted.price).toBeLessThan(imm.base.price)
      expect(imm.wageDirection).toBe('down')
      expect(imm.vmplDirection).toBe('down')
      expect(imm.employmentDirection).toBe('up')
    })

    it('labor demand increase raises wage, VMPL, and employment', () => {
      const boom = simulateLaborMarketShift(180, 0)
      expect(boom.shifted.quantity).toBeGreaterThan(boom.base.quantity)
      expect(boom.shifted.price).toBeGreaterThan(boom.base.price)
      expect(boom.wageDirection).toBe('up')
      expect(boom.vmplDirection).toBe('up')
      expect(boom.employmentDirection).toBe('up')
    })
  })

  describe('Productivity & real wages', () => {
    it('contains all 4 historical periods and computes ~35 years doubling at 2%', () => {
      expect(US_PRODUCTIVITY_WAGE_DATA).toHaveLength(4)
      const doubling = calculateDoublingYears(2)
      expect(doubling.ruleOf70).toBe(35)
      expect(doubling.exactYears).toBe(35)
    })
  })

  describe('Cross-factor linkages (Hurricane, Black Death, Capital Inflow)', () => {
    it('reduction in primary factor supply raises its price and lowers complementary factor price', () => {
      // Hurricane destroys ladders OR Black Death reduces labor
      const shock = simulateFactorLinkage(-45)
      expect(shock.primaryPriceDir).toBe('up')
      expect(shock.secondaryPriceDir).toBe('down')
      expect(shock.primaryShifted.price).toBeGreaterThan(shock.primaryBase.price)
      expect(shock.secondaryShifted.price).toBeLessThan(shock.secondaryBase.price)
    })

    it('increase in primary factor supply lowers its price and raises complementary factor price', () => {
      // Foreign capital inflow -> capital rent falls, wages rise
      const inflow = simulateFactorLinkage(45)
      expect(inflow.primaryPriceDir).toBe('down')
      expect(inflow.secondaryPriceDir).toBe('up')
      expect(inflow.primaryShifted.price).toBeLessThan(inflow.primaryBase.price)
      expect(inflow.secondaryShifted.price).toBeGreaterThan(inflow.secondaryBase.price)
    })
  })

  describe('End-of-chapter problems verification', () => {
    it('solves Smiling Cow Dairy milking robot problem (optimal 4 robots)', () => {
      const dairy = solveSmilingCowRobots(4, 100)
      expect(dairy.rows[1]!.vmp).toBe(200)
      expect(dairy.rows[2]!.vmp).toBe(140)
      expect(dairy.rows[3]!.vmp).toBe(120)
      expect(dairy.rows[4]!.vmp).toBe(100)
      expect(dairy.rows[5]!.vmp).toBe(40)
      expect(dairy.optimalRobots).toBe(4)
    })

    it('solves Ectenia 20 apple orchards base, price-doubling, and hurricane scenarios', () => {
      const base = solveEcteniaOrchards(2, 20, 200)
      expect(base.workersPerOrchard).toBe(10)
      expect(base.mplAtEquilibrium).toBe(80)
      expect(base.equilibriumWage).toBe(160)
      expect(base.profitPerOrchard).toBe(200)
      expect(base.totalWorkerIncome).toBe(32000)
      expect(base.totalOrchardProfit).toBe(4000)
      expect(base.totalNationalIncome).toBe(36000)

      const doubled = solveEcteniaOrchards(4, 20, 200)
      expect(doubled.equilibriumWage).toBe(320)
      expect(doubled.profitPerOrchard).toBe(400)
      expect(doubled.totalNationalIncome).toBe(72000)

      const hurricane = solveEcteniaOrchards(2, 10, 200)
      expect(hurricane.workersPerOrchard).toBe(20)
      expect(hurricane.mplAtEquilibrium).toBe(60)
      expect(hurricane.equilibriumWage).toBe(120)
      expect(hurricane.profitPerOrchard).toBe(800)
      expect(hurricane.totalWorkerIncome).toBe(24000)
      expect(hurricane.totalOrchardProfit).toBe(8000)
      expect(hurricane.totalNationalIncome).toBe(32000)
    })

    it('formats positive and negative currency cleanly', () => {
      expect(formatCh18Currency(1000)).toBe('$1,000')
      expect(formatCh18Currency(-100)).toBe('-$100')
    })
  })
})
