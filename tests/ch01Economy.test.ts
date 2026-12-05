import { describe, expect, it } from 'vitest'
import {
  computeCollegeOpportunityCost,
  computeEfficiencyEqualityPie,
  computeInflationDoubling,
  computeProductivityGrowth,
  computeShortRunTradeoff,
  computeWaterDiamondMB,
  COUNTRY_INCOMES_2011,
  DEFAULT_COLLEGE_INPUT,
  evaluateCellPhoneCall,
  evaluateStandbyTicket,
  generateShortRunTradeoffCurve,
  getWeimarInflationRatio,
  PRO_ATHLETE_COLLEGE_INPUT,
  TEXTBOOK_AIRLINE_INPUT,
  TEXTBOOK_CELLPHONE_INPUT
} from '../utils/ch01Economy'

describe('Chapter 1 Economic Models (Mankiw pp. 3–18)', () => {
  describe('Principle 1: Efficiency vs. Equality Pie Model', () => {
    it('shrinks pie size (efficiency) and raises equality as redistribution increases', () => {
      const low = computeEfficiencyEqualityPie(0)
      const mid = computeEfficiencyEqualityPie(50)
      const high = computeEfficiencyEqualityPie(100)

      expect(low.pieSize).toBe(100)
      expect(mid.pieSize).toBeLessThan(low.pieSize)
      expect(high.pieSize).toBeLessThan(mid.pieSize)

      expect(mid.equalityIndex).toBeGreaterThan(low.equalityIndex)
      expect(high.equalityIndex).toBeGreaterThan(mid.equalityIndex)

      const sumShares = mid.sliceShares.reduce((a, b) => a + b, 0)
      expect(sumShares).toBeCloseTo(100, 1)
    })

    it('clamps out-of-range redistribution inputs', () => {
      expect(computeEfficiencyEqualityPie(-20).redistributionLevel).toBe(0)
      expect(computeEfficiencyEqualityPie(150).redistributionLevel).toBe(100)
    })
  })

  describe('Principle 2: College Opportunity Cost', () => {
    it('excludes baseline living costs and includes forgone wages', () => {
      const res = computeCollegeOpportunityCost(DEFAULT_COLLEGE_INPUT)
      // Accounting: 18000 + 1200 + 12000 = 31200
      expect(res.accountingOutlay).toBe(31200)
      // Extra room & board: 12000 - 9000 = 3000
      expect(res.extraRoomBoard).toBe(3000)
      expect(res.nonEconomicRoomBoard).toBe(9000)
      // True OC: 18000 + 1200 + 3000 + 32000 = 54200
      expect(res.trueOpportunityCost).toBe(54200)
      expect(res.forgoneWagesSharePct).toBeGreaterThan(50)
    })

    it('shows pro-athlete forgone wages dominate total opportunity cost', () => {
      const athlete = computeCollegeOpportunityCost(PRO_ATHLETE_COLLEGE_INPUT)
      expect(athlete.trueOpportunityCost).toBe(2022200)
      expect(athlete.forgoneWagesSharePct).toBeGreaterThan(98)
    })

    it('clamps extra room & board at 0 when college housing is cheaper than home', () => {
      const res = computeCollegeOpportunityCost({
        tuition: 10000,
        books: 1000,
        collegeRoomBoard: 6000,
        homeRoomBoard: 8000,
        forgoneWages: 20000
      })
      expect(res.extraRoomBoard).toBe(0)
      expect(res.trueOpportunityCost).toBe(31000)
    })
  })

  describe('Principle 3: Marginal Thinking (Cell Phone, Airline, Water-Diamond)', () => {
    it('matches textbook cell phone example ($40 fixed + $0.50/min, 100 min)', () => {
      const res = evaluateCellPhoneCall(TEXTBOOK_CELLPHONE_INPUT)
      expect(res.baselineMonthlyBill).toBe(90)
      expect(res.averageCostPerMinute).toBe(0.9)
      expect(res.averageCostForCall).toBe(9)
      expect(res.marginalCostForCall).toBe(5)
      expect(res.netMarginalGain).toBe(2)
      expect(res.shouldMakeCall).toBe(true)
      // Average cost reasoning ($9 > $7) would mistakenly reject the call
      expect(res.averageCostTrapWouldMakeCall).toBe(false)
    })

    it('matches textbook airline standby ticket example (200 seats, $100,000, $300 offer)', () => {
      const res = evaluateStandbyTicket(TEXTBOOK_AIRLINE_INPUT)
      expect(res.averageCostPerSeat).toBe(500)
      expect(res.shouldSellTicket).toBe(true)
      expect(res.profitChange).toBe(290)
      expect(res.belowAverageButProfitable).toBe(true)
    })

    it('refuses standby ticket when plane is full (0 empty seats)', () => {
      const res = evaluateStandbyTicket({ ...TEXTBOOK_AIRLINE_INPUT, emptySeats: 0 })
      expect(res.shouldSellTicket).toBe(false)
      expect(res.profitChange).toBe(0)
    })

    it('explains water-diamond paradox with diminishing marginal benefit', () => {
      const typical = computeWaterDiamondMB(15, 0)
      expect(typical.diamondMB).toBeGreaterThan(typical.waterMB)

      const desert = computeWaterDiamondMB(0, 10)
      expect(desert.waterMB).toBeGreaterThan(typical.waterMB)
    })
  })

  describe('Principle 8: Productivity & Compounding Growth', () => {
    it('contains textbook 2011 four-country income data', () => {
      expect(COUNTRY_INCOMES_2011).toHaveLength(4)
      expect(COUNTRY_INCOMES_2011[0].incomeUsd).toBe(48000)
      expect(COUNTRY_INCOMES_2011[3].incomeUsd).toBe(1200)
    })

    it('matches textbook 2% US growth rate (~35 years to double, ~7.24x–8x per century)', () => {
      const growth = computeProductivityGrowth(2, 100)
      expect(growth.ruleOf70DoublingYears).toBe(35)
      expect(growth.exactDoublingYears).toBeCloseTo(35, 0)
      expect(growth.centuryMultiplier).toBeGreaterThan(7)
      expect(growth.series[0]).toEqual({ year: 0, indexValue: 100 })
      expect(growth.series[growth.series.length - 1].year).toBe(100)
    })
  })

  describe('Principle 9: Inflation & Weimar Hyperinflation', () => {
    it('matches textbook 2.5% annual inflation (~28–30 years to double)', () => {
      const inf = computeInflationDoubling(2.5)
      expect(inf.doublingYears).toBeGreaterThan(27)
      expect(inf.doublingYears).toBeLessThanOrEqual(30)
      expect(inf.priceAfter30Years).toBeGreaterThan(200)
    })

    it('computes Weimar Germany newspaper price surge (0.30 -> 70,000,000 marks)', () => {
      expect(getWeimarInflationRatio()).toBe(233333333)
    })
  })

  describe('Principle 10: Short-Run Inflation-Unemployment Trade-off', () => {
    it('moves inflation and unemployment in opposite directions with stimulus', () => {
      const contraction = computeShortRunTradeoff(-40)
      const baseline = computeShortRunTradeoff(0)
      const expansion = computeShortRunTradeoff(40)

      expect(expansion.unemploymentRate).toBeLessThan(baseline.unemploymentRate)
      expect(expansion.inflationRate).toBeGreaterThan(baseline.inflationRate)

      expect(contraction.unemploymentRate).toBeGreaterThan(baseline.unemploymentRate)
      expect(contraction.inflationRate).toBeLessThan(baseline.inflationRate)

      expect(generateShortRunTradeoffCurve().length).toBeGreaterThan(10)
    })
  })
})
