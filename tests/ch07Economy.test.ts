import { describe, expect, it } from 'vitest'
import {
  DEFAULT_ALBUM_BUYERS,
  DEFAULT_LINEAR_DEMAND,
  DEFAULT_LINEAR_SUPPLY,
  DEFAULT_PAINTER_SELLERS,
  DEFAULT_TURKEY_MARKET,
  buildStepDemandSchedule,
  buildStepSupplySchedule,
  consumerSurplusLinear,
  decomposeConsumerSurplusChange,
  decomposeProducerSurplusChange,
  evaluateBuyerAuction,
  evaluateDiscreteMarketEfficiency,
  evaluateOrganMarket,
  evaluateParkingPricing,
  evaluatePlannerQuantity,
  evaluateSellerAuction,
  getAuctionClearingPriceForUnits,
  getReverseAuctionClearingPriceForJobs,
  producerSurplusLinear,
  solveMarketEquilibrium
} from '../utils/ch07Economy'

describe('ch07Economy - Discrete Buyer Auction & Consumer Surplus', () => {
  it('reproduces the 1-album auction (P = $80 -> John CS = $20)', () => {
    const clearingPrice = getAuctionClearingPriceForUnits(DEFAULT_ALBUM_BUYERS, 1)
    expect(clearingPrice).toBe(80)

    const result = evaluateBuyerAuction(DEFAULT_ALBUM_BUYERS, clearingPrice)
    expect(result.quantityDemanded).toBe(1)
    expect(result.totalConsumerSurplus).toBe(20)
    expect(result.outcomes[0].name).toBe('John')
    expect(result.outcomes[0].surplus).toBe(20)
    expect(result.outcomes[1].status).toBe('indifferent')
  })

  it('reproduces the 2-album auction (P = $70 -> John $30 + Paul $10 = $40)', () => {
    const clearingPrice = getAuctionClearingPriceForUnits(DEFAULT_ALBUM_BUYERS, 2)
    expect(clearingPrice).toBe(70)

    const result = evaluateBuyerAuction(DEFAULT_ALBUM_BUYERS, clearingPrice)
    expect(result.quantityDemanded).toBe(2)
    expect(result.totalConsumerSurplus).toBe(40)
    expect(result.outcomes[0].surplus).toBe(30)
    expect(result.outcomes[1].surplus).toBe(10)
  })

  it('builds a complete 5-row step demand schedule', () => {
    const schedule = buildStepDemandSchedule(DEFAULT_ALBUM_BUYERS)
    expect(schedule).toHaveLength(5)
    expect(schedule[0].quantity).toBe(0)
    expect(schedule[4].quantity).toBe(4)
  })
})

describe('ch07Economy - Discrete Seller Auction & Producer Surplus', () => {
  it('reproduces the 1-house reverse auction (P = $600 -> Grandma PS = $100)', () => {
    const clearingPrice = getReverseAuctionClearingPriceForJobs(DEFAULT_PAINTER_SELLERS, 1)
    expect(clearingPrice).toBe(600)

    const result = evaluateSellerAuction(DEFAULT_PAINTER_SELLERS, clearingPrice)
    expect(result.quantitySupplied).toBe(1)
    expect(result.totalProducerSurplus).toBe(100)
    expect(result.outcomes[0].name).toBe('Grandma')
    expect(result.outcomes[0].surplus).toBe(100)
  })

  it('reproduces the 2-house reverse auction (P = $800 -> Grandma $300 + Georgia $200 = $500)', () => {
    const clearingPrice = getReverseAuctionClearingPriceForJobs(DEFAULT_PAINTER_SELLERS, 2)
    expect(clearingPrice).toBe(800)

    const result = evaluateSellerAuction(DEFAULT_PAINTER_SELLERS, clearingPrice)
    expect(result.quantitySupplied).toBe(2)
    expect(result.totalProducerSurplus).toBe(500)
    expect(result.outcomes[0].surplus).toBe(300)
    expect(result.outcomes[1].surplus).toBe(200)
  })

  it('builds a complete 5-row step supply schedule', () => {
    const schedule = buildStepSupplySchedule(DEFAULT_PAINTER_SELLERS)
    expect(schedule).toHaveLength(5)
    expect(schedule[0].quantity).toBe(4)
    expect(schedule[4].quantity).toBe(0)
  })
})

describe('ch07Economy - Smooth Curves & Price Change Decomposition', () => {
  it('decomposes consumer surplus gain from a price drop into existing + new buyers', () => {
    const res = decomposeConsumerSurplusChange(DEFAULT_LINEAR_DEMAND, 60, 40)
    expect(res.direction).toBe('price-drop')
    expect(res.cs1).toBe(800)
    expect(res.cs2).toBe(1800)
    expect(res.existingBuyersDelta).toBe(800)
    expect(res.newBuyersDelta).toBe(200)
    expect(res.existingBuyersDelta + res.newBuyersDelta).toBe(res.deltaCS)
  })

  it('decomposes producer surplus gain from a price rise into existing + new sellers', () => {
    const res = decomposeProducerSurplusChange(DEFAULT_LINEAR_SUPPLY, 40, 60)
    expect(res.direction).toBe('price-rise')
    expect(res.ps1).toBe(450)
    expect(res.ps2).toBe(1250)
    expect(res.existingSellersDelta).toBe(600)
    expect(res.newSellersDelta).toBe(200)
    expect(res.existingSellersDelta + res.newSellersDelta).toBe(res.deltaPS)
  })

  it('handles zero surplus when price exceeds demand intercept or falls below supply intercept', () => {
    expect(consumerSurplusLinear(DEFAULT_LINEAR_DEMAND, 120)).toBe(0)
    expect(producerSurplusLinear(DEFAULT_LINEAR_SUPPLY, 5)).toBe(0)
  })
})

describe('ch07Economy - Market Efficiency & Social Planner', () => {
  it('maximizes total surplus at market equilibrium', () => {
    const eq = solveMarketEquilibrium(DEFAULT_TURKEY_MARKET)
    expect(eq.qEq).toBe(40)
    expect(eq.pEq).toBe(60)
    expect(eq.csEq).toBe(800)
    expect(eq.psEq).toBe(800)
    expect(eq.tsEq).toBe(1600)

    const atEq = evaluatePlannerQuantity(DEFAULT_TURKEY_MARKET, 40)
    expect(atEq.status).toBe('efficient')
    expect(atEq.welfareLoss).toBe(0)
    expect(atEq.marginalNetBenefit).toBe(0)
  })

  it('detects welfare loss for both underproduction and overproduction', () => {
    const under = evaluatePlannerQuantity(DEFAULT_TURKEY_MARKET, 25)
    expect(under.status).toBe('underproduction')
    expect(under.marginalValue).toBeGreaterThan(under.marginalCost)
    expect(under.totalSurplus).toBeLessThan(under.equilibrium.tsEq)
    expect(under.welfareLoss).toBe(225)

    const over = evaluatePlannerQuantity(DEFAULT_TURKEY_MARKET, 55)
    expect(over.status).toBe('overproduction')
    expect(over.marginalValue).toBeLessThan(over.marginalCost)
    expect(over.totalSurplus).toBeLessThan(over.equilibrium.tsEq)
    expect(over.welfareLoss).toBe(225)
  })
})

describe('ch07Economy - Real-World Applications & Problem Verification', () => {
  it('reproduces San Francisco parking occupancy rates at $3.50 vs $4.50', () => {
    const before = evaluateParkingPricing(3.5)
    expect(before.occupancyPct).toBe(98)
    expect(before.status).toBe('congested')

    const after = evaluateParkingPricing(4.5)
    expect(after.occupancyPct).toBe(86)
    expect(after.status).toBe('target-zone')
    expect(after.avgSearchMinutes).toBeLessThan(before.avgSearchMinutes)
  })

  it('shows severe organ shortage under a $0 price ceiling vs zero shortage at equilibrium', () => {
    const ceiling = evaluateOrganMarket(0, true)
    expect(ceiling.shortage).toBe(100)

    const freeMarket = evaluateOrganMarket(0, false)
    expect(freeMarket.shortage).toBe(0)
    expect(freeMarket.quantitySupplied).toBe(freeMarket.quantityDemanded)
  })

  it('verifies Bert & Ernie water market and 4-customer haircut efficiency problem', () => {
    const bert = [
      { id: 'b1', name: '第 1 瓶', wtp: 7 },
      { id: 'b2', name: '第 2 瓶', wtp: 5 },
      { id: 'b3', name: '第 3 瓶', wtp: 3 },
      { id: 'b4', name: '第 4 瓶', wtp: 1 }
    ]
    const ernie = [
      { id: 'e1', name: '第 1 瓶', cost: 1 },
      { id: 'e2', name: '第 2 瓶', cost: 3 },
      { id: 'e3', name: '第 3 瓶', cost: 5 },
      { id: 'e4', name: '第 4 瓶', cost: 7 }
    ]
    const waterMarket = evaluateDiscreteMarketEfficiency(bert, ernie)
    expect(waterMarket.efficientQuantity).toBe(2)
    expect(waterMarket.maxTotalSurplus).toBe(8)

    const haircutBuyers = [
      { id: 'gloria', name: 'Gloria', wtp: 7 },
      { id: 'jay', name: 'Jay', wtp: 2 },
      { id: 'claire', name: 'Claire', wtp: 8 },
      { id: 'phil', name: 'Phil', wtp: 5 }
    ]
    const haircutSellers = [
      { id: 'a', name: 'Firm A', cost: 3 },
      { id: 'b', name: 'Firm B', cost: 6 },
      { id: 'c', name: 'Firm C', cost: 4 },
      { id: 'd', name: 'Firm D', cost: 2 }
    ]
    const haircuts = evaluateDiscreteMarketEfficiency(haircutBuyers, haircutSellers)
    expect(haircuts.efficientQuantity).toBe(3)
    expect(haircuts.maxTotalSurplus).toBe(11)
  })
})
