import { describe, it, expect } from 'vitest'
import {
  US_FLUCTUATION_SERIES,
  RECESSION_BANDS,
  computeMoneyVeilComparison,
  computeAdTransmission,
  computeLrasOutput,
  computeSrasOutput,
  computeStickyWageFirm,
  solveAdAsEquilibrium,
  computeAdShockPath,
  computeAsShockPath
} from '../utils/ch33Economy'

describe('Chapter 33: Aggregate Demand and Aggregate Supply Economy Model', () => {
  it('provides historical fluctuation series covering 1965-2013 and key recessions', () => {
    expect(US_FLUCTUATION_SERIES[0]?.year).toBe(1965)
    expect(US_FLUCTUATION_SERIES[US_FLUCTUATION_SERIES.length - 1]?.year).toBe(2013)
    expect(RECESSION_BANDS.length).toBeGreaterThanOrEqual(7)

    const p2007 = US_FLUCTUATION_SERIES.find(p => p.year === 2007)!
    const p2009 = US_FLUCTUATION_SERIES.find(p => p.year === 2009)!
    expect(p2009.realGdp).toBeLessThan(p2007.realGdp)
    expect(p2009.investment).toBeLessThan(p2007.investment)
    expect(p2009.unemployment).toBeGreaterThan(p2007.unemployment)
  })

  it('demonstrates classical monetary neutrality in the long run vs real effects in the short run', () => {
    const lr = computeMoneyVeilComparison(20, 'long-run')
    expect(lr.isMoneyNeutral).toBe(true)
    expect(lr.priceLevelIndex).toBe(120)
    expect(lr.nominalWageIndex).toBe(120)
    expect(lr.realWageIndex).toBe(100)
    expect(lr.realGdpIndex).toBe(100)
    expect(lr.unemploymentRate).toBe(5.5)

    const sr = computeMoneyVeilComparison(20, 'short-run')
    expect(sr.isMoneyNeutral).toBe(false)
    expect(sr.priceLevelIndex).toBeGreaterThan(100)
    expect(sr.realWageIndex).toBeLessThan(100)
    expect(sr.realGdpIndex).toBeGreaterThan(100)
    expect(sr.unemploymentRate).toBeLessThan(5.5)
  })

  it('shows downward-sloping AD via wealth, interest-rate, and exchange-rate effects', () => {
    const base = computeAdTransmission(100)
    const lowerP = computeAdTransmission(80)
    const higherP = computeAdTransmission(120)

    expect(base.totalOutputDemanded).toBe(100)
    expect(base.candyBarsPerDollar).toBe(1)

    // When price level falls, real wealth rises, r falls, currency depreciates => C, I, NX, Y all rise
    expect(lowerP.realValueOf100Dollars).toBeGreaterThan(base.realValueOf100Dollars)
    expect(lowerP.interestRatePercent).toBeLessThan(base.interestRatePercent)
    expect(lowerP.realExchangeRateIndex).toBeLessThan(base.realExchangeRateIndex)
    expect(lowerP.consumption).toBeGreaterThan(base.consumption)
    expect(lowerP.investment).toBeGreaterThan(base.investment)
    expect(lowerP.netExports).toBeGreaterThan(base.netExports)
    expect(lowerP.totalOutputDemanded).toBeGreaterThan(base.totalOutputDemanded)

    // Halving price level doubles candy bars per dollar
    const halfP = computeAdTransmission(50)
    expect(halfP.candyBarsPerDollar).toBe(2)
    expect(halfP.realValueOf100Dollars).toBe(200)

    // Higher price level reduces quantity demanded
    expect(higherP.totalOutputDemanded).toBeLessThan(base.totalOutputDemanded)
  })

  it('computes LRAS natural output from labor, capital, resources, and technology', () => {
    expect(computeLrasOutput({ laborDelta: 0, capitalDelta: 0, resourceDelta: 0, techDelta: 0 })).toBe(100)
    expect(computeLrasOutput({ laborDelta: 8, capitalDelta: 5, resourceDelta: -3, techDelta: 10 })).toBe(120)
    expect(computeLrasOutput({ laborDelta: -10, capitalDelta: -5, resourceDelta: 0, techDelta: 0 })).toBe(85)
  })

  it('verifies SRAS equation Y = Y_N + a*(P - Pe) and sticky-wage $20 contract example', () => {
    expect(computeSrasOutput(100, 100, 100, 0.8)).toBe(100)
    expect(computeSrasOutput(95, 100, 100, 0.8)).toBe(96)
    expect(computeSrasOutput(105, 100, 100, 0.8)).toBe(104)

    // Sticky-wage example: Pe = 100, W = $20
    const lowP = computeStickyWageFirm(95, 100, 20)
    expect(lowP.revenueChangePercent).toBe(-5)
    expect(lowP.realWage).toBeCloseTo(21.05, 2)
    expect(lowP.profitStatus).toBe('loss-pressure')
    expect(lowP.outputSupplied).toBeLessThan(100)

    const highP = computeStickyWageFirm(105, 100, 20)
    expect(highP.revenueChangePercent).toBe(5)
    expect(highP.realWage).toBeCloseTo(19.05, 2)
    expect(highP.profitStatus).toBe('profit-opportunity')
    expect(highP.outputSupplied).toBeGreaterThan(100)
  })

  it('solves AD contraction A -> B (recession) -> C (long-run self-correction)', () => {
    const path = computeAdShockPath(-24)
    // Point A: initial long-run equilibrium
    expect(path.pointA).toEqual({ y: 100, p: 100 })
    // Point B: short-run recession (Y falls, P falls)
    expect(path.pointB.y).toBeLessThan(100)
    expect(path.pointB.p).toBeLessThan(100)
    // Point C: long-run self-correction (Y returns to 100, P falls further below P_B)
    expect(path.pointC.y).toBe(100)
    expect(path.pointC.p).toBeLessThan(path.pointB.p)
    expect(path.newExpectedPrice).toBe(path.pointC.p)
  })

  it('solves adverse AS shock: stagflation (B), wage-price spiral, and accommodative policy (C)', () => {
    const path = computeAsShockPath(20)
    expect(path.pointA).toEqual({ y: 100, p: 100 })

    // Point B: stagflation (output falls, price rises)
    expect(path.pointB.y).toBeLessThan(100)
    expect(path.pointB.p).toBeGreaterThan(100)

    // Wage-price spiral worsens stagflation
    expect(path.pointSpiral.y).toBeLessThan(path.pointB.y)
    expect(path.pointSpiral.p).toBeGreaterThan(path.pointB.p)

    // Accommodative policy keeps output at natural level but raises price level permanently higher
    expect(path.pointAccommodate.y).toBe(100)
    expect(path.pointAccommodate.p).toBeGreaterThan(path.pointB.p)
    expect(path.requiredAdShift).toBeGreaterThan(0)
  })

  it('handles expected price level shifts in general AD-AS solver', () => {
    const eq = solveAdAsEquilibrium({ yNatural: 100, adShift: 0, expectedPrice: 110 })
    // Higher expected price shifts SRAS left => lower Y, higher P in short run
    expect(eq.shortRun.y).toBeLessThan(100)
    expect(eq.shortRun.p).toBeGreaterThan(100)
    expect(eq.outputGap).toBeLessThan(0)
  })
})
