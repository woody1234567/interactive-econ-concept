import { describe, expect, it } from 'vitest'
import {
  DEFAULT_TAX_MARKET,
  LAFFER_MARKET,
  calculateDiscreteTaxOutcome,
  calculateElasticityMarket,
  calculateRevenueMaximizingTax,
  calculateTaxWelfare,
  evaluateBilateralTrade,
  generateLafferCurvePoints
} from '../utils/ch08Economy'

describe('ch08Economy — Tax Wedge & Welfare Areas', () => {
  it('verifies no-tax equilibrium and zero DWL when tax = 0', () => {
    const res = calculateTaxWelfare(DEFAULT_TAX_MARKET, 0)
    expect(res.noTaxQuantity).toBe(50)
    expect(res.noTaxPrice).toBe(50)
    expect(res.taxQuantity).toBe(50)
    expect(res.taxRevenue).toBe(0)
    expect(res.deadweightLoss).toBe(0)
    expect(res.csWithoutTax).toBe(1250)
    expect(res.psWithoutTax).toBe(1000)
    expect(res.tsWithoutTax).toBe(2250)
  })

  it('verifies exact welfare accounting identity ΔCS + ΔPS + TaxRev = -DWL', () => {
    const res = calculateTaxWelfare(DEFAULT_TAX_MARKET, 18)
    // Q1 = 50, Q2 = (90 - 18) / 1.8 = 40
    expect(res.taxQuantity).toBe(40)
    expect(res.quantityReduction).toBe(10)
    expect(res.buyerPrice).toBe(60)
    expect(res.sellerPrice).toBe(42)
    expect(res.taxRevenue).toBe(720)
    expect(res.deadweightLoss).toBe(90)

    // Areas A through F
    expect(res.areas.areaA).toBe(800)
    expect(res.areas.areaB).toBe(400)
    expect(res.areas.areaC).toBe(50)
    expect(res.areas.areaD).toBe(320)
    expect(res.areas.areaE).toBe(40)
    expect(res.areas.areaF).toBe(640)

    expect(res.areas.areaB + res.areas.areaD).toBe(res.taxRevenue)
    expect(res.areas.areaC + res.areas.areaE).toBe(res.deadweightLoss)
    expect(res.csChange + res.psChange + res.taxRevenue).toBe(-res.deadweightLoss)
  })
})

describe('ch08Economy — Bilateral Trade (Joe & Jane Cleaning Example)', () => {
  it('cancels the trade and produces $40 pure DWL with $0 revenue when tax = $50', () => {
    const res = evaluateBilateralTrade(120, 80, 50)
    expect(res.potentialGainsFromTrade).toBe(40)
    expect(res.noTaxPrice).toBe(100)
    expect(res.buyerSurplusWithoutTax).toBe(20)
    expect(res.sellerSurplusWithoutTax).toBe(20)
    expect(res.tradeOccurs).toBe(false)
    expect(res.taxRevenue).toBe(0)
    expect(res.deadweightLoss).toBe(40)
  })

  it('keeps the trade alive with $0 DWL when tax = $20 <= $40 gains from trade', () => {
    const res = evaluateBilateralTrade(120, 80, 20)
    expect(res.tradeOccurs).toBe(true)
    expect(res.taxRevenue).toBe(20)
    expect(res.deadweightLoss).toBe(0)
    expect(res.buyerSurplusWithTax).toBe(10)
    expect(res.sellerSurplusWithTax).toBe(10)
    expect(res.buyerPriceWithTax).toBe(110)
    expect(res.sellerReceivesWithTax).toBe(90)
  })
})

describe('ch08Economy — Elasticity Determinants of DWL', () => {
  it('produces larger DWL when supply is more elastic (holding demand and tax constant)', () => {
    const inelasticSupply = calculateElasticityMarket(1.0, 0.4, 20)
    const elasticSupply = calculateElasticityMarket(1.0, 2.5, 20)
    expect(elasticSupply.welfare.deadweightLoss).toBeGreaterThan(inelasticSupply.welfare.deadweightLoss)
    expect(elasticSupply.welfare.quantityReduction).toBeGreaterThan(inelasticSupply.welfare.quantityReduction)
  })

  it('produces larger DWL when demand is more elastic (holding supply and tax constant)', () => {
    const inelasticDemand = calculateElasticityMarket(0.4, 1.0, 20)
    const elasticDemand = calculateElasticityMarket(2.5, 1.0, 20)
    expect(elasticDemand.welfare.deadweightLoss).toBeGreaterThan(inelasticDemand.welfare.deadweightLoss)
    expect(elasticDemand.welfare.quantityReduction).toBeGreaterThan(inelasticDemand.welfare.quantityReduction)
  })
})

describe('ch08Economy — Quadratic DWL & Laffer Curve (Q^S=2P, Q^D=300-P)', () => {
  it('solves no-tax equilibrium Q = 200, P = 100 and optimal Laffer peak T* = 150', () => {
    const eq = calculateTaxWelfare(LAFFER_MARKET, 0)
    expect(eq.noTaxQuantity).toBe(200)
    expect(eq.noTaxPrice).toBe(100)

    const peak = calculateRevenueMaximizingTax(LAFFER_MARKET)
    expect(peak.optimalTax).toBe(150)
    expect(peak.maxRevenue).toBe(15000)
    expect(peak.dwlAtOptimalTax).toBe(7500)
  })

  it('follows the quadratic rule: doubling tax quadruples DWL, tripling tax multiplies DWL by 9', () => {
    const t30 = calculateTaxWelfare(LAFFER_MARKET, 30)
    const t60 = calculateTaxWelfare(LAFFER_MARKET, 60)
    const t90 = calculateTaxWelfare(LAFFER_MARKET, 90)

    expect(t30.deadweightLoss).toBe(300)
    expect(t60.deadweightLoss).toBe(1200)
    expect(t90.deadweightLoss).toBe(2700)
    expect(t60.deadweightLoss / t30.deadweightLoss).toBe(4)
    expect(t90.deadweightLoss / t30.deadweightLoss).toBe(9)
  })

  it('demonstrates the wrong side of the Laffer curve at T = 200 vs T = 100', () => {
    const t100 = calculateTaxWelfare(LAFFER_MARKET, 100)
    const t200 = calculateTaxWelfare(LAFFER_MARKET, 200)

    expect(t200.taxRevenue).toBe(t100.taxRevenue)
    expect(t200.deadweightLoss).toBeCloseTo(t100.deadweightLoss * 4, 1)
  })

  it('generates Laffer curve points that start and end at 0 revenue', () => {
    const pts = generateLafferCurvePoints(LAFFER_MARKET, 30)
    expect(pts).toHaveLength(31)
    expect(pts[0].taxRevenue).toBe(0)
    expect(pts[pts.length - 1].taxRevenue).toBe(0)
    expect(pts[15].tax).toBe(150)
    expect(pts[15].taxRevenue).toBe(15000)
  })
})

describe('ch08Economy — Smalltown Hotel Room Tax Example', () => {
  it('computes $10 vs $20 hotel room tax revenue and DWL accurately', () => {
    const tax10 = calculateDiscreteTaxOutcome(1000, 900, 10)
    const tax20 = calculateDiscreteTaxOutcome(1000, 800, 20)

    expect(tax10.taxRevenue).toBe(9000)
    expect(tax10.deadweightLoss).toBe(500)

    expect(tax20.taxRevenue).toBe(16000) // less than double 9000
    expect(tax20.deadweightLoss).toBe(2000) // 4x (more than double 500)
  })
})
