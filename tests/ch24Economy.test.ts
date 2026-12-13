import { describe, expect, it } from 'vitest'
import {
  CPI_BASKET_CATEGORIES,
  DEFAULT_CPI_BASKET,
  DEFAULT_CPI_PRICES,
  computeBiasCompounding,
  computeColaIndexation,
  computeCpiSeries,
  computeCpiVsGdpDeflator,
  computeGeneralCpi,
  computeInterestRateOutcome,
  computeLoanRedistribution,
  computeSubstitutionBias,
  computeWeightedCategoryShock,
  computeWorkMinutesForGood,
  convertDollarsAcrossTime
} from '../utils/ch24Economy'

describe('ch24Economy: Measuring the Cost of Living', () => {
  it('computes hot dog & hamburger CPI and inflation rates accurately', () => {
    const res = computeCpiSeries(DEFAULT_CPI_BASKET, DEFAULT_CPI_PRICES, 2013)
    expect(res).toHaveLength(3)
    expect(res[0]!.basketCost).toBe(8)
    expect(res[0]!.cpi).toBe(100)
    expect(res[0]!.inflationRate).toBeNull()

    expect(res[1]!.basketCost).toBe(14)
    expect(res[1]!.cpi).toBe(175)
    expect(res[1]!.inflationRate).toBeCloseTo(75, 2)

    expect(res[2]!.basketCost).toBe(20)
    expect(res[2]!.cpi).toBe(250)
    expect(res[2]!.inflationRate).toBeCloseTo(42.86, 2)
  })

  it('keeps inflation rates invariant when changing the base year', () => {
    const base2013 = computeCpiSeries(DEFAULT_CPI_BASKET, DEFAULT_CPI_PRICES, 2013)
    const base2014 = computeCpiSeries(DEFAULT_CPI_BASKET, DEFAULT_CPI_PRICES, 2014)

    expect(base2014[1]!.cpi).toBe(100)
    expect(base2014[1]!.inflationRate).toBeCloseTo(base2013[1]!.inflationRate!, 5)
    expect(base2014[2]!.inflationRate).toBeCloseTo(base2013[2]!.inflationRate!, 5)
  })

  it('verifies Vegopia vegetable CPI problem', () => {
    // 2013: 100 cauliflower ($200 -> $2), 50 broccoli ($75 -> $1.5), 500 carrots ($50 -> $0.1)
    // 2014: 75 cauliflower ($225 -> $3), 80 broccoli ($120 -> $1.5), 500 carrots ($100 -> $0.2)
    const veg = computeGeneralCpi(
      [100, 50, 500],
      [
        { year: 2013, prices: [2, 1.5, 0.1] },
        { year: 2014, prices: [3, 1.5, 0.2] }
      ],
      2013
    )
    expect(veg[0]!.basketCost).toBeCloseTo(325, 2)
    expect(veg[0]!.cpi).toBe(100)
    expect(veg[1]!.basketCost).toBeCloseTo(475, 2)
    expect(veg[1]!.cpi).toBeCloseTo(146.15, 2)
    expect(veg[1]!.inflationRate).toBeCloseTo(46.15, 2)
  })

  it('ensures typical consumer basket weights sum to 100% and calculates weighted shock', () => {
    const totalWeight = CPI_BASKET_CATEGORIES.reduce((s, c) => s + c.weightPct, 0)
    expect(totalWeight).toBe(100)

    const housingShock = computeWeightedCategoryShock('housing', 10)
    expect(housingShock.overallCpiImpactPct).toBeCloseTo(4.1, 2)

    const apparelShock = computeWeightedCategoryShock('apparel', 10)
    expect(apparelShock.overallCpiImpactPct).toBeCloseTo(0.4, 2)
  })

  it('shows fixed-basket CPI overstates inflation under consumer substitution', () => {
    // Base: 8 apples @ $1 + 2 pears @ $2 = $12. Year 2: apples $3, pears $1.50
    const res = computeSubstitutionBias(3, 1.5, 50)
    expect(res.baseCost).toBe(12)
    expect(res.fixedBasketCost).toBe(27)
    expect(res.cpiInflationPct).toBeCloseTo(125, 2)
    // 50% of 8 apples = 4 apples shifted to pears -> 4 apples ($12) + 6 pears ($9) = $21
    expect(res.actualBasketCost).toBe(21)
    expect(res.actualInflationPct).toBeCloseTo(75, 2)
    expect(res.overstatementPctPoints).toBeCloseTo(50, 2)
  })

  it('computes compounding fiscal effect of CPI upward bias', () => {
    const comp = computeBiasCompounding(20000, 2, 1, 20)
    expect(comp.cpiBenefitAfterYears).toBeGreaterThan(comp.trueBenefitAfterYears)
    expect(comp.extraPct).toBeCloseTo(((1.03 / 1.02) ** 20 - 1) * 100, 2)
  })

  it('compares CPI and GDP deflator for the karaoke & CD economy', () => {
    const res = computeCpiVsGdpDeflator({
      q1Base: 10,
      p1Base: 40,
      q2Base: 30,
      p2Base: 10,
      q1Curr: 12,
      p1Curr: 60,
      q2Curr: 50,
      p2Curr: 12
    })
    expect(res.cpiInflationPct).toBeCloseTo(37.14, 2)
    expect(res.nominalGdpCurr).toBe(1320)
    expect(res.realGdpCurr).toBe(980)
    expect(res.gdpDeflatorInflationPct).toBeCloseTo(34.69, 2)
    expect(res.cpiInflationPct).toBeGreaterThan(res.gdpDeflatorInflationPct)
  })

  it('converts historical salaries and prices accurately', () => {
    // Babe Ruth 1931 $80,000 -> 2012 dollars (CPI 15.2 -> 229.5)
    const ruth = convertDollarsAcrossTime(80000, 15.2, 229.5)
    expect(ruth.equivalentToday).toBeCloseTo(1207894.74, 1)
    expect(ruth.priceMultiplier).toBeCloseTo(15.1, 1)

    // President Hoover 1931 $75,000 -> 2012 dollars
    const hoover = convertDollarsAcrossTime(75000, 15.2, 229.5)
    expect(hoover.equivalentToday).toBeCloseTo(1132401.32, 1)

    // Henry Ford 1914 $5/day (CPI 10 -> 230)
    const ford = convertDollarsAcrossTime(5, 10, 230)
    expect(ford.equivalentToday).toBeCloseTo(115, 2)

    // Quick Check Q5: $600 in 1980 (CPI 200 -> 300) = $900
    const q5 = convertDollarsAcrossTime(600, 200, 300)
    expect(q5.equivalentToday).toBeCloseTo(900, 2)
  })

  it('computes minutes of work required to buy a newspaper', () => {
    const mins1970 = computeWorkMinutesForGood(0.15, 3.36)
    const mins2011 = computeWorkMinutesForGood(2.0, 23.09)
    expect(mins1970).toBeCloseTo(2.68, 2)
    expect(mins2011).toBeCloseTo(5.2, 2)
  })

  it('simulates COLA indexation protection accurately', () => {
    const full = computeColaIndexation(50000, 5, 100)
    expect(full.newNominalWage).toBeCloseTo(52500, 2)
    expect(full.newRealWage).toBeCloseTo(50000, 2)
    expect(full.realChangePct).toBeCloseTo(0, 4)

    const none = computeColaIndexation(50000, 5, 0)
    expect(none.newNominalWage).toBe(50000)
    expect(none.newRealWage).toBeCloseTo(47619.05, 2)
    expect(none.realChangePct).toBeLessThan(0)
  })

  it('verifies Sally Saver DVD purchasing power across all five inflation/deflation cases', () => {
    const zero = computeInterestRateOutcome(1000, 10, 0, 10)
    expect(zero.unitsEnd).toBeCloseTo(110, 2)
    expect(zero.approxRealRatePct).toBe(10)

    const six = computeInterestRateOutcome(1000, 10, 6, 10)
    expect(six.unitsEnd).toBeCloseTo(103.77, 2)
    expect(six.approxRealRatePct).toBe(4)

    const ten = computeInterestRateOutcome(1000, 10, 10, 10)
    expect(ten.unitsEnd).toBeCloseTo(100, 2)
    expect(ten.approxRealRatePct).toBe(0)
    expect(ten.regime).toBe('zero-real')

    const twelve = computeInterestRateOutcome(1000, 10, 12, 10)
    expect(twelve.unitsEnd).toBeCloseTo(98.21, 2)
    expect(twelve.approxRealRatePct).toBe(-2)
    expect(twelve.regime).toBe('negative-real')

    const deflation = computeInterestRateOutcome(1000, 10, -2, 10)
    expect(deflation.unitsEnd).toBeCloseTo(112.24, 2)
    expect(deflation.approxRealRatePct).toBe(12)
    expect(deflation.regime).toBe('deflation')
  })

  it('identifies borrower/lender winners under unexpected inflation', () => {
    const highInfl = computeLoanRedistribution(100000, 6, 2, 7)
    expect(highInfl.expectedRealRatePct).toBe(4)
    expect(highInfl.actualRealRatePct).toBe(-1)
    expect(highInfl.winner).toBe('borrower')

    const lowInfl = computeLoanRedistribution(100000, 6, 4, 1)
    expect(lowInfl.actualRealRatePct).toBe(5)
    expect(lowInfl.winner).toBe('lender')
  })
})
