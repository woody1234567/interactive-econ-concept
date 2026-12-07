import { describe, expect, it } from 'vitest'
import {
  evaluateGasolineShock,
  evaluateIceCreamTax,
  evaluateMinimumWage,
  evaluatePriceCeiling,
  evaluatePriceFloor,
  evaluateRentControl,
  evaluateTaxIncidence
} from '../utils/ch06Economy'

describe('ch06Economy - Price Ceilings', () => {
  it('handles non-binding price ceiling ($4 above $3 equilibrium)', () => {
    const res = evaluatePriceCeiling(4)
    expect(res.isBinding).toBe(false)
    expect(res.marketPrice).toBe(3)
    expect(res.quantityDemanded).toBe(100)
    expect(res.quantitySupplied).toBe(100)
    expect(res.quantityTraded).toBe(100)
    expect(res.shortage).toBe(0)
  })

  it('handles binding price ceiling ($2 below $3 equilibrium -> shortage of 50)', () => {
    const res = evaluatePriceCeiling(2)
    expect(res.isBinding).toBe(true)
    expect(res.marketPrice).toBe(2)
    expect(res.quantityDemanded).toBe(125)
    expect(res.quantitySupplied).toBe(75)
    expect(res.quantityTraded).toBe(75)
    expect(res.shortage).toBe(50)
  })

  it('turns non-binding gasoline ceiling into a binding shortage under oil supply shock', () => {
    const calm = evaluateGasolineShock(0, 3.5)
    expect(calm.isBinding).toBe(false)
    expect(calm.unregulatedPrice).toBe(3)
    expect(calm.shortage).toBe(0)

    const shock = evaluateGasolineShock(2.0, 3.5)
    expect(shock.isBinding).toBe(true)
    expect(shock.unregulatedPrice).toBe(4)
    expect(shock.marketPrice).toBe(3.5)
    expect(shock.quantityDemanded).toBe(90)
    expect(shock.quantitySupplied).toBe(70)
    expect(shock.shortage).toBe(20)
  })

  it('shows rent control shortage grows dramatically from short run to long run', () => {
    const sr = evaluateRentControl(900, 'short-run')
    const lr = evaluateRentControl(900, 'long-run')

    expect(sr.isBinding).toBe(true)
    expect(lr.isBinding).toBe(true)
    expect(sr.shortage).toBe(9)
    expect(lr.shortage).toBe(66)
    expect(lr.shortage).toBeGreaterThan(sr.shortage * 5)
  })
})

describe('ch06Economy - Price Floors & Minimum Wage', () => {
  it('handles non-binding price floor ($2 below $3 equilibrium)', () => {
    const res = evaluatePriceFloor(2)
    expect(res.isBinding).toBe(false)
    expect(res.marketPrice).toBe(3)
    expect(res.quantityTraded).toBe(100)
    expect(res.surplus).toBe(0)
  })

  it('handles binding price floor ($4 above $3 equilibrium -> surplus of 40)', () => {
    const res = evaluatePriceFloor(4)
    expect(res.isBinding).toBe(true)
    expect(res.marketPrice).toBe(4)
    expect(res.quantityDemanded).toBe(80)
    expect(res.quantitySupplied).toBe(120)
    expect(res.quantityTraded).toBe(80)
    expect(res.surplus).toBe(40)
  })

  it('distinguishes binding minimum wage for teenage labor vs non-binding for skilled labor', () => {
    const teen = evaluateMinimumWage(10, 'teenage')
    expect(teen.isBinding).toBe(true)
    expect(teen.employed).toBe(80)
    expect(teen.laborSupplied).toBe(120)
    expect(teen.unemployed).toBe(40)

    const skilled = evaluateMinimumWage(10, 'skilled')
    expect(skilled.isBinding).toBe(false)
    expect(skilled.actualWage).toBe(24)
    expect(skilled.employed).toBe(100)
    expect(skilled.unemployed).toBe(0)
  })
})

describe('ch06Economy - Tax Equivalence & Incidence', () => {
  it('proves a $0.50 tax on sellers, buyers, or 50/50 split yields identical economic outcomes', () => {
    const onSellers = evaluateIceCreamTax(0.5, 'sellers')
    const onBuyers = evaluateIceCreamTax(0.5, 'buyers')
    const split = evaluateIceCreamTax(0.5, 'split')

    for (const res of [onSellers, onBuyers, split]) {
      expect(res.quantityWithTax).toBe(90)
      expect(res.priceBuyersPay).toBe(3.3)
      expect(res.priceSellersReceive).toBe(2.8)
      expect(res.buyerBurden).toBe(0.3)
      expect(res.sellerBurden).toBe(0.2)
      expect(res.buyerSharePct).toBe(60)
      expect(res.sellerSharePct).toBe(40)
      expect(res.taxRevenue).toBe(45)
    }

    // Only the posted checkout price differs
    expect(onSellers.postedMarketPrice).toBe(3.3)
    expect(onBuyers.postedMarketPrice).toBe(2.8)
    expect(split.postedMarketPrice).toBe(3.05)
  })

  it('places greater tax burden on the less elastic side of the market', () => {
    // Elastic supply, inelastic demand -> buyers bear most
    const gas = evaluateTaxIncidence(0.5, 3.0, 4)
    expect(gas.dominantBurden).toBe('buyers')
    expect(gas.buyerSharePct).toBeGreaterThan(80)

    // Inelastic supply, elastic demand (luxury yacht tax) -> sellers bear most
    const yacht = evaluateTaxIncidence(2.8, 0.4, 4)
    expect(yacht.dominantBurden).toBe('sellers')
    expect(yacht.sellerSharePct).toBeGreaterThan(80)

    // Perfectly inelastic supply (fixed-seat stadium) -> sellers bear 100%
    const stadium = evaluateTaxIncidence(1.5, 0, 5)
    expect(stadium.buyerSharePct).toBe(0)
    expect(stadium.sellerSharePct).toBe(100)
    expect(stadium.quantityWithTax).toBe(100)
    expect(stadium.priceBuyersPay).toBe(10)
    expect(stadium.priceSellersReceive).toBe(5)
  })
})
