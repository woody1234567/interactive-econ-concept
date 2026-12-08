import { describe, expect, it } from 'vitest'
import {
  EXTERNALITY_PRESETS,
  HAPPY_VALLEY_FIRMS,
  RIVER_MILLS_FIRMS,
  computeCoaseOutcome,
  computeExternalityMarket,
  computePermitTrading,
  computePollutionRightsMarket,
  computeZlurpWelfare
} from '../utils/ch10Economy'

describe('ch10Economy: Externality Market Model', () => {
  it('computes negative externality (aluminum) market vs. social optimum and Pigovian tax', () => {
    const freeMarket = computeExternalityMarket(EXTERNALITY_PRESETS.aluminum)
    expect(freeMarket.qMarket).toBe(45)
    expect(freeMarket.pMarket).toBe(55)
    expect(freeMarket.qOptimum).toBe(35)
    expect(freeMarket.pOptimum).toBe(65)
    expect(freeMarket.optimalNetTax).toBe(20)
    expect(freeMarket.dwlMarket).toBe(100)
    expect(freeMarket.efficiencyStatus).toBe('overproduction')

    const taxed = computeExternalityMarket({
      ...EXTERNALITY_PRESETS.aluminum,
      policyTax: 20
    })
    expect(taxed.qPolicy).toBe(35)
    expect(taxed.pBuyerPolicy).toBe(65)
    expect(taxed.pSellerPolicy).toBe(45)
    expect(taxed.dwlPolicy).toBe(0)
    expect(taxed.dwlReduced).toBe(100)
    expect(taxed.policyStatus).toBe('optimal')
  })

  it('computes positive externality (education) market vs. social optimum and Pigovian subsidy', () => {
    const freeMarket = computeExternalityMarket(EXTERNALITY_PRESETS.education)
    expect(freeMarket.qMarket).toBe(40)
    expect(freeMarket.qOptimum).toBe(50)
    expect(freeMarket.optimalNetTax).toBe(-20)
    expect(freeMarket.dwlMarket).toBe(100)
    expect(freeMarket.efficiencyStatus).toBe('underproduction')

    const subsidized = computeExternalityMarket({
      ...EXTERNALITY_PRESETS.education,
      policyTax: -20
    })
    expect(subsidized.qPolicy).toBe(50)
    expect(subsidized.dwlPolicy).toBe(0)
    expect(subsidized.policyStatus).toBe('optimal')
  })

  it('computes dual externalities (San Francisco theater: -$5 traffic, +$2 safety)', () => {
    const theater = computeExternalityMarket(EXTERNALITY_PRESETS.theater)
    expect(theater.qMarket).toBe(60)
    expect(theater.qOptimum).toBe(54)
    expect(theater.optimalNetTax).toBe(3)
    expect(theater.efficiencyStatus).toBe('overproduction')

    const withNetTax = computeExternalityMarket({
      ...EXTERNALITY_PRESETS.theater,
      policyTax: 3
    })
    expect(withNetTax.qPolicy).toBe(54)
    expect(withNetTax.dwlPolicy).toBe(0)
  })
})

describe('ch10Economy: Pollution Policies & Tradable Permits', () => {
  it('solves Happy Valley 3-firm permit trading vs. command-and-control', () => {
    const res = computePermitTrading(HAPPY_VALLEY_FIRMS, 120)
    expect(res.totalInitialPollution).toBe(200)
    expect(res.requiredTotalAbatement).toBe(80)
    expect(res.totalNoTradeCost).toBe(1700)
    expect(res.totalMarketCost).toBe(1100)
    expect(res.costSavings).toBe(600)

    const firmA = res.firms.find((f) => f.id === 'A')!
    const firmB = res.firms.find((f) => f.id === 'B')!
    const firmC = res.firms.find((f) => f.id === 'C')!

    expect(firmC.marketAbatement).toBe(50)
    expect(firmC.permitsTraded).toBe(-40) // sells 40 permits
    expect(firmB.marketAbatement).toBe(0)
    expect(firmB.permitsTraded).toBe(40) // buys 40 permits
    expect(firmA.marketAbatement).toBe(30)
    expect(firmA.permitsTraded).toBe(0)
  })

  it('shows river paper mill vs. steel mill cost savings under market-based policy', () => {
    const res = computePermitTrading(RIVER_MILLS_FIRMS, 600)
    expect(res.totalNoTradeCost).toBe(200 * 30 + 200 * 70) // 20,000
    expect(res.totalMarketCost).toBe(400 * 30) // 12,000
    expect(res.costSavings).toBe(8000)
  })

  it('demonstrates equivalence of corrective tax and permits and divergence under tech improvement', () => {
    const base = computePollutionRightsMarket({
      demandIntercept: 100,
      demandSlope: 0.1,
      taxRate: 40,
      permitCap: 600,
      techShift: 0
    })
    expect(base.taxQuantity).toBe(600)
    expect(base.permitPrice).toBe(40)
    expect(base.taxRevenue).toBe(24000)
    expect(base.permitAuctionRevenue).toBe(24000)

    const withBetterTech = computePollutionRightsMarket({
      demandIntercept: 100,
      demandSlope: 0.1,
      taxRate: 40,
      permitCap: 600,
      techShift: 20
    })
    // Tax keeps price at 40, pollution quantity drops to 400
    expect(withBetterTech.taxPrice).toBe(40)
    expect(withBetterTech.taxQuantity).toBe(400)
    // Permits keep quantity at 600, permit price drops to 20
    expect(withBetterTech.permitQuantity).toBe(600)
    expect(withBetterTech.permitPrice).toBe(20)
  })
})

describe('ch10Economy: Coase Theorem Bargaining', () => {
  it('reaches efficient removal when Jane cost ($800) > Dick benefit ($500)', () => {
    const res = computeCoaseOutcome({
      dickBenefit: 500,
      janeCost: 800,
      transactionCost: 0,
      initialRight: 'dick'
    })
    expect(res.efficientOutcome).toBe('remove')
    expect(res.actualOutcome).toBe('remove')
    expect(res.bargainSucceeds).toBe(true)
    expect(res.payer).toBe('jane')
    expect(res.minPrice).toBe(500)
    expect(res.maxPrice).toBe(800)
  })

  it('reaches efficient keeping regardless of initial right when Dick benefit ($1,000) > Jane cost ($800)', () => {
    const dickHasRight = computeCoaseOutcome({
      dickBenefit: 1000,
      janeCost: 800,
      transactionCost: 0,
      initialRight: 'dick'
    })
    expect(dickHasRight.actualOutcome).toBe('keep')
    expect(dickHasRight.bargainNeeded).toBe(false)
    expect(dickHasRight.payer).toBe('none')

    const janeHasRight = computeCoaseOutcome({
      dickBenefit: 1000,
      janeCost: 800,
      transactionCost: 0,
      initialRight: 'jane'
    })
    expect(janeHasRight.actualOutcome).toBe('keep')
    expect(janeHasRight.bargainNeeded).toBe(true)
    expect(janeHasRight.bargainSucceeds).toBe(true)
    expect(janeHasRight.payer).toBe('dick')
    expect(janeHasRight.minPrice).toBe(800)
    expect(janeHasRight.maxPrice).toBe(1000)
  })

  it('fails to bargain when transaction costs exceed gross surplus gain', () => {
    const res = computeCoaseOutcome({
      dickBenefit: 500,
      janeCost: 800,
      transactionCost: 350,
      initialRight: 'dick'
    })
    expect(res.bargainSucceeds).toBe(false)
    expect(res.actualOutcome).toBe('keep')
    expect(res.isEfficient).toBe(false)
  })
})

describe('ch10Economy: Whoville Zlurp Welfare Model', () => {
  it('matches free market, voluntary reduction, and $1 corrective tax outcomes', () => {
    const freeMarket = computeZlurpWelfare(0, 0)
    expect(freeMarket.quantity).toBe(4)
    expect(freeMarket.consumerSurplus).toBe(8)
    expect(freeMarket.externalCost).toBe(4)
    expect(freeMarket.totalSurplus).toBe(4)
    expect(freeMarket.deadweightLoss).toBe(0.5)

    const cindyVoluntary = computeZlurpWelfare(0, 1)
    expect(cindyVoluntary.quantity).toBe(3)
    expect(cindyVoluntary.consumerSurplus).toBe(7.5)
    expect(cindyVoluntary.externalCost).toBe(3)
    expect(cindyVoluntary.totalSurplus).toBe(4.5)
    expect(cindyVoluntary.deadweightLoss).toBe(0)

    const grinchTax = computeZlurpWelfare(1, 0)
    expect(grinchTax.quantity).toBe(3)
    expect(grinchTax.consumerSurplus).toBe(4.5)
    expect(grinchTax.externalCost).toBe(3)
    expect(grinchTax.taxRevenue).toBe(3)
    expect(grinchTax.totalSurplus).toBe(4.5)
    expect(grinchTax.deadweightLoss).toBe(0)
  })
})
