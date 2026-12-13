import { describe, it, expect } from 'vitest'
import {
  computeValueAddedChain,
  computeIncomeWaterfall,
  BARRY_BARBER_DEFAULT,
  computeGdpComponents,
  US_GDP_2012_BASELINE,
  GDP_TRANSACTION_EVENTS,
  computeMacroEconomySeries,
  HOTDOG_HAMBURGER_DEFAULT,
  PURE_QUANTITY_PRESET,
  PURE_PRICE_PRESET,
  MILK_HONEY_PRESET,
  computeAnnualizedGrowthRate,
  computeRealFromDeflator,
  computeWellbeingStressTest,
  INTERNATIONAL_QOL_DATA,
  UNDERGROUND_ECONOMY_DATA,
  WELLBEING_INDEX_DATA
} from '../utils/ch23Economy'

describe('Chapter 23 Economy Utilities', () => {
  describe('Value Added Chain (Wheat -> Flour -> Bread)', () => {
    it('computes exact value added and avoids double counting', () => {
      const res = computeValueAddedChain(100, 150, 180)
      expect(res.finalGdp).toBe(180)
      expect(res.totalValueAdded).toBe(180)
      expect(res.stages[0].valueAdded).toBe(100)
      expect(res.stages[1].valueAdded).toBe(50)
      expect(res.stages[2].valueAdded).toBe(30)
      expect(res.naiveDoubleCountedSum).toBe(430)
      expect(res.overcountAmount).toBe(250)
    })
  })

  describe('Other Measures of Income Waterfall (Barry the Barber)', () => {
    it('matches Barry the Barber numerical example', () => {
      const res = computeIncomeWaterfall(BARRY_BARBER_DEFAULT)
      expect(res.gdp).toBe(400)
      expect(res.gnp).toBe(400)
      expect(res.nnp).toBe(350)
      expect(res.nationalIncome).toBe(350)
      expect(res.personalIncome).toBe(220)
      expect(res.disposablePersonalIncome).toBe(150)
    })

    it('handles foreign factor income and transfers', () => {
      const res = computeIncomeWaterfall({
        ...BARRY_BARBER_DEFAULT,
        netForeignFactorIncome: 25,
        transfersAndGovInterest: 40
      })
      expect(res.gnp).toBe(425)
      expect(res.nnp).toBe(375)
      expect(res.personalIncome).toBe(285)
      expect(res.disposablePersonalIncome).toBe(215)
    })
  })

  describe('GDP Components (Y = C + I + G + NX)', () => {
    it('computes 2012 U.S. GDP composition accurately', () => {
      const res = computeGdpComponents(US_GDP_2012_BASELINE)
      expect(res.netExports).toBe(-567)
      expect(res.totalGdp).toBe(15675)
      expect(res.gdpPerPerson).toBeCloseTo(49920.38, 1)
      expect(res.shares.consumptionPct).toBeCloseTo(70.93, 1)
      expect(res.shares.investmentPct).toBeCloseTo(13.14, 1)
      expect(res.shares.governmentPct).toBeCloseTo(19.55, 1)
      expect(res.shares.netExportsPct).toBeCloseTo(-3.62, 1)
    })

    it('verifies import offset and inventory sale have zero net effect on GDP', () => {
      const volvo = GDP_TRANSACTION_EVENTS.find((e) => e.id === 'tx-volvo')!
      expect(volvo.deltaC + volvo.deltaI + volvo.deltaG + volvo.deltaNX).toBe(0)

      const inv = GDP_TRANSACTION_EVENTS.find((e) => e.id === 'tx-inventory')!
      expect(inv.deltaC + inv.deltaI + inv.deltaG + inv.deltaNX).toBe(0)

      const transfer = GDP_TRANSACTION_EVENTS.find((e) => e.id === 'tx-transfer')!
      expect(transfer.deltaC + transfer.deltaI + transfer.deltaG + transfer.deltaNX).toBe(0)
    })
  })

  describe('Nominal GDP, Real GDP, and GDP Deflator', () => {
    it('matches the hot dogs & hamburgers 2013-2015 numerical example', () => {
      const series = computeMacroEconomySeries(HOTDOG_HAMBURGER_DEFAULT, 2013)
      expect(series).toHaveLength(3)

      // 2013 (Base Year)
      expect(series[0].nominalGdp).toBe(200)
      expect(series[0].realGdp).toBe(200)
      expect(series[0].gdpDeflator).toBe(100)
      expect(series[0].inflationRatePct).toBeNull()

      // 2014
      expect(series[1].nominalGdp).toBe(600)
      expect(series[1].realGdp).toBe(350)
      expect(series[1].gdpDeflator).toBeCloseTo(171.43, 2)
      expect(series[1].inflationRatePct).toBeCloseTo(71.43, 2)

      // 2015
      expect(series[2].nominalGdp).toBe(1200)
      expect(series[2].realGdp).toBe(500)
      expect(series[2].gdpDeflator).toBe(240)
      expect(series[2].inflationRatePct).toBeCloseTo(40.0, 2)
    })

    it('keeps GDP deflator constant at 100 when only quantities change', () => {
      const series = computeMacroEconomySeries(PURE_QUANTITY_PRESET, 2013)
      expect(series[0].gdpDeflator).toBe(100)
      expect(series[1].gdpDeflator).toBe(100)
      expect(series[2].gdpDeflator).toBe(100)
      expect(series[1].inflationRatePct).toBe(0)
      expect(series[2].inflationRatePct).toBe(0)
    })

    it('keeps real GDP constant when only prices change', () => {
      const series = computeMacroEconomySeries(PURE_PRICE_PRESET, 2013)
      expect(series[0].realGdp).toBe(200)
      expect(series[1].realGdp).toBe(200)
      expect(series[2].realGdp).toBe(200)
      expect(series[1].realGrowthPct).toBe(0)
      expect(series[1].gdpDeflator).toBe(200)
      expect(series[2].gdpDeflator).toBe(300)
    })

    it('matches Milk & Honey problem (2014 pure quantity growth, 2015 pure price inflation)', () => {
      const series = computeMacroEconomySeries(MILK_HONEY_PRESET, 2013)
      expect(series[0].nominalGdp).toBe(200)
      expect(series[1].nominalGdp).toBe(400)
      expect(series[1].realGdp).toBe(400)
      expect(series[1].gdpDeflator).toBe(100)
      expect(series[1].realGrowthPct).toBe(100)
      expect(series[1].inflationRatePct).toBe(0)

      expect(series[2].nominalGdp).toBe(800)
      expect(series[2].realGdp).toBe(400)
      expect(series[2].gdpDeflator).toBe(200)
      expect(series[2].realGrowthPct).toBe(0)
      expect(series[2].inflationRatePct).toBe(100)
    })

    it('computes 2002-2012 U.S. compound growth rates and deflated real GDP', () => {
      const nomGrowth = computeAnnualizedGrowthRate(10642, 15676, 10)
      const deflatorGrowth = computeAnnualizedGrowthRate(92.2, 115.4, 10)
      const real2002 = computeRealFromDeflator(10642, 92.2)
      const real2012 = computeRealFromDeflator(15676, 115.4)
      const realGrowth = computeAnnualizedGrowthRate(real2002, real2012, 10)

      expect(nomGrowth).toBeCloseTo(3.95, 2)
      expect(deflatorGrowth).toBeCloseTo(2.27, 2)
      expect(real2002).toBeCloseTo(11542.3, 1)
      expect(real2012).toBeCloseTo(13584.06, 1)
      expect(realGrowth).toBeCloseTo(1.64, 2)
      expect(nomGrowth).toBeGreaterThan(realGrowth)
    })
  })

  describe('Well-Being Stress Test & International Datasets', () => {
    it('shows divergence between GDP per person and well-being under extreme inequality', () => {
      const res = computeWellbeingStressTest({
        noWeekends: false,
        cookAtHome: false,
        noPollutionRules: false,
        extremeInequality: true
      })
      expect(res.gdpPerPerson).toBe(50000)
      expect(res.medianIncome).toBe(0)
      expect(res.wellbeingDelta).toBeLessThan(0)
    })

    it('includes complete international datasets', () => {
      expect(INTERNATIONAL_QOL_DATA).toHaveLength(12)
      expect(UNDERGROUND_ECONOMY_DATA).toHaveLength(12)
      expect(WELLBEING_INDEX_DATA.length).toBeGreaterThanOrEqual(15)
    })
  })
})
