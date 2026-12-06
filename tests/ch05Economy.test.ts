import { describe, expect, it } from 'vitest'
import {
  LINEAR_DEMAND_ROWS,
  REAL_WORLD_ELASTICITIES,
  calcCrossPriceElasticity,
  calcIncomeElasticity,
  calcMidpointPctChange,
  calcPriceElasticityDemand,
  calcPriceElasticitySupply,
  compareTotalRevenueChange,
  getCapacitySupplyRegions,
  getLinearDemandSegments,
  linearDemandPointElasticity,
  linearDemandQuantity,
  simulateDrugPolicy,
  simulateOpecMarket,
  simulateWheatMarket
} from '../utils/ch05Economy'

describe('ch05Economy - Midpoint Method & Price Elasticity of Demand', () => {
  it('reproduces textbook Point A ($4, 120) to Point B ($6, 80) midpoint vs standard contradiction (p. 91-92)', () => {
    const ab = calcPriceElasticityDemand(4, 120, 6, 80)
    const ba = calcPriceElasticityDemand(6, 80, 4, 120)

    // Midpoint method gives 1 in both directions
    expect(ab.pctChangeP).toBeCloseTo(40, 5)
    expect(ab.pctChangeQ).toBeCloseTo(-40, 5)
    expect(ab.elasticity).toBeCloseTo(1, 5)
    expect(ab.category).toBe('unit-elastic')

    expect(ba.pctChangeP).toBeCloseTo(-40, 5)
    expect(ba.pctChangeQ).toBeCloseTo(40, 5)
    expect(ba.elasticity).toBeCloseTo(1, 5)

    // Standard method differs by direction: 33.33%/50% = 0.667 vs 50%/33.33% = 1.5
    expect(ab.standardFrom1To2).toBeCloseTo(2 / 3, 2)
    expect(ab.standardFrom2To1).toBeCloseTo(1.5, 2)
  })

  it('reproduces Figure 1 five cases of demand elasticity (p. 93)', () => {
    // (a) Perfectly inelastic: Q stays 100
    const fig1a = calcPriceElasticityDemand(4, 100, 5, 100)
    expect(fig1a.elasticity).toBe(0)
    expect(fig1a.category).toBe('perfectly-inelastic')

    // (b) Inelastic: $4->$5 (+22.2%), 100->90 (-10.5%)
    const fig1b = calcPriceElasticityDemand(4, 100, 5, 90)
    expect(fig1b.elasticity!).toBeLessThan(1)
    expect(fig1b.category).toBe('inelastic')

    // (c) Unit elastic: $4->$5 (+22.2%), 100->80 (-22.2%)
    const fig1c = calcPriceElasticityDemand(4, 100, 5, 80)
    expect(fig1c.elasticity).toBeCloseTo(1, 5)
    expect(fig1c.category).toBe('unit-elastic')

    // (d) Elastic: $4->$5 (+22.2%), 100->50 (-66.7%)
    const fig1d = calcPriceElasticityDemand(4, 100, 5, 50)
    expect(fig1d.elasticity).toBeCloseTo(3, 5)
    expect(fig1d.category).toBe('elastic')

    // (e) Perfectly elastic: P fixed at $4, Q changes
    const fig1e = calcPriceElasticityDemand(4, 50, 4, 150)
    expect(fig1e.elasticity).toBe(Infinity)
    expect(fig1e.category).toBe('perfectly-elastic')
  })

  it('reproduces Quick Check #2 ($8->$12, 110->90 => 1/2)', () => {
    const res = calcPriceElasticityDemand(8, 110, 12, 90)
    expect(res.elasticity).toBeCloseTo(0.5, 5)
  })

  it('contains all 7 real-world elasticity items from the FYI box (p. 94)', () => {
    expect(REAL_WORLD_ELASTICITIES).toHaveLength(7)
    expect(REAL_WORLD_ELASTICITIES[0]?.elasticity).toBe(0.1)
    expect(REAL_WORLD_ELASTICITIES[6]?.elasticity).toBe(4.4)
  })
})

describe('ch05Economy - Total Revenue & Linear Demand Curve', () => {
  it('reproduces Figure 3(a) inelastic revenue increase ($400 -> $450)', () => {
    const res = compareTotalRevenueChange(4, 100, 5, 90)
    expect(res.tr1).toBe(400)
    expect(res.tr2).toBe(450)
    expect(res.deltaTR).toBe(50)
    expect(res.priceEffectArea).toBe(90) // Area A
    expect(res.quantityEffectArea).toBe(-40) // Area B
    expect(res.revenueDirection).toBe('increase')
  })

  it('reproduces Figure 3(b) elastic revenue decrease ($400 -> $350)', () => {
    const res = compareTotalRevenueChange(4, 100, 5, 70)
    expect(res.tr1).toBe(400)
    expect(res.tr2).toBe(350)
    expect(res.deltaTR).toBe(-50)
    expect(res.priceEffectArea).toBe(70) // Area A
    expect(res.quantityEffectArea).toBe(-120) // Area B
    expect(res.revenueDirection).toBe('decrease')
  })

  it('reproduces Figure 4 linear demand schedule and varying elasticities (p. 97)', () => {
    expect(LINEAR_DEMAND_ROWS).toHaveLength(8)
    expect(linearDemandQuantity(7)).toBe(0)
    expect(linearDemandQuantity(4)).toBe(6)
    expect(linearDemandQuantity(3)).toBe(8)
    expect(linearDemandQuantity(0)).toBe(14)

    const segments = getLinearDemandSegments()
    expect(segments).toHaveLength(7)
    // $7 -> $6: 200% / 15.38% = 13.0
    expect(segments[0]!.elasticity).toBeCloseTo(13.0, 1)
    expect(segments[0]!.category).toBe('elastic')
    // $4 -> $3: 28.57% / 28.57% = 1.0
    expect(segments[3]!.elasticity).toBeCloseTo(1.0, 2)
    expect(segments[3]!.category).toBe('unit-elastic')
    // $1 -> $0: 15.38% / 200% = 0.077 (~0.1 in textbook)
    expect(segments[6]!.elasticity).toBeCloseTo(0.08, 2)
    expect(segments[6]!.category).toBe('inelastic')

    // Point elasticity at midpoint ($3.50, Q=7) is exactly 1
    expect(linearDemandPointElasticity(3.5)).toBeCloseTo(1.0, 5)
  })
})

describe('ch05Economy - Income & Cross-Price Elasticities', () => {
  it('classifies inferior, normal necessity, and normal luxury goods', () => {
    expect(calcIncomeElasticity(-10, 20).goodType).toBe('inferior')
    expect(calcIncomeElasticity(8, 20).goodType).toBe('normal-necessity')
    expect(calcIncomeElasticity(35, 20).goodType).toBe('normal-luxury')
  })

  it('classifies substitutes and complements via cross-price elasticity', () => {
    expect(calcCrossPriceElasticity(15, 10).relationType).toBe('substitutes')
    expect(calcCrossPriceElasticity(-12, 10).relationType).toBe('complements')
  })
})

describe('ch05Economy - Price Elasticity of Supply & Capacity Curve', () => {
  it('reproduces textbook milk supply elasticity example ($2.85->$3.15, 9000->11000 => 2)', () => {
    const res = calcPriceElasticitySupply(2.85, 9000, 3.15, 11000)
    expect(res.pctChangeP).toBeCloseTo(10, 5)
    expect(res.pctChangeQ).toBeCloseTo(20, 5)
    expect(res.elasticity).toBeCloseTo(2, 5)
    expect(res.category).toBe('elastic')
  })

  it('reproduces Figure 6 varying supply elasticity with capacity limits (p. 101)', () => {
    const [idle, nearCap] = getCapacitySupplyRegions()
    expect(idle!.elasticityResult.elasticity!).toBeGreaterThan(1)
    expect(idle!.elasticityResult.category).toBe('elastic')

    expect(nearCap!.elasticityResult.elasticity!).toBeLessThan(1)
    expect(nearCap!.elasticityResult.category).toBe('inelastic')
    expect(calcMidpointPctChange(500, 525)).toBeCloseTo(4.88, 1)
  })
})

describe('ch05Economy - Three Applications (Figures 7, 8, 9)', () => {
  it('reproduces Figure 7 wheat market paradox ($300 -> $220 when demand is inelastic)', () => {
    const inelastic = simulateWheatMarket('inelastic', 1)
    expect(inelastic.p1).toBe(3)
    expect(inelastic.q1).toBe(100)
    expect(inelastic.tr1).toBe(300)
    expect(inelastic.p2).toBe(2)
    expect(inelastic.q2).toBe(110)
    expect(inelastic.tr2).toBe(220)
    expect(inelastic.deltaTR).toBe(-80)
    expect(inelastic.farmersBetterOff).toBe(false)

    // Counterfactual: if demand were elastic, hybrid raises total revenue
    const elastic = simulateWheatMarket('elastic', 1)
    expect(elastic.deltaTR).toBeGreaterThan(0)
    expect(elastic.farmersBetterOff).toBe(true)
  })

  it('reproduces Figure 8 OPEC short-run spike vs long-run moderation', () => {
    const sr = simulateOpecMarket('short-run', 20)
    const lr = simulateOpecMarket('long-run', 20)

    expect(sr.priceChangePct).toBeGreaterThan(lr.priceChangePct)
    expect(sr.revenue2).toBeGreaterThan(sr.revenue1)
    expect(lr.revenue2).toBeLessThan(lr.revenue1)
  })

  it('reproduces Figure 9 drug interdiction vs drug education', () => {
    const interdictionSR = simulateDrugPolicy('interdiction', 'short-run')
    expect(interdictionSR.drugUseFalls).toBe(true)
    expect(interdictionSR.p2).toBeGreaterThan(interdictionSR.p1)
    expect(interdictionSR.spendingDelta).toBeGreaterThan(0)
    expect(interdictionSR.crimePressure).toBe('increase')

    const interdictionLR = simulateDrugPolicy('interdiction', 'long-run')
    expect(interdictionLR.spendingDelta).toBeLessThan(0)
    expect(interdictionLR.crimePressure).toBe('decrease')

    const educationSR = simulateDrugPolicy('education', 'short-run')
    expect(educationSR.drugUseFalls).toBe(true)
    expect(educationSR.p2).toBeLessThan(educationSR.p1)
    expect(educationSR.spendingDelta).toBeLessThan(0)
    expect(educationSR.crimePressure).toBe('decrease')
  })
})
