import { describe, expect, it } from 'vitest'
import {
  DEFAULT_FIRM_PARAMS,
  computeCompetitiveRevenueTable,
  computeDemandShiftDynamics,
  computeScarceLandLongRunPrice,
  computeShortRunMarketSupply,
  computeVacaProfitTable,
  computeZeroProfitBreakdown,
  evaluateBallBearings,
  evaluateEcteniaApplePies,
  evaluateFirmCostAt,
  evaluateHeterogeneousPainters,
  evaluateMovieTicketDecision,
  evaluateRestaurantLunch,
  getFirmKeyThresholds,
  solveFirmOptimalDecision
} from '../utils/ch14Economy'

describe('ch14Economy — Firms in Competitive Markets', () => {
  it('computes competitive revenue table where P = AR = MR', () => {
    const rows = computeCompetitiveRevenueTable(6, 8)
    expect(rows).toHaveLength(8)
    expect(rows[0]).toEqual({ q: 1, price: 6, tr: 6, ar: 6, mr: 6 })
    expect(rows[7]).toEqual({ q: 8, price: 6, tr: 48, ar: 6, mr: 6 })
  })

  it('reproduces Vaca Family Dairy Farm profit maximization at P = $6', () => {
    const summary = computeVacaProfitTable(6)
    expect(summary.maxProfit).toBe(7)
    expect(summary.optimalQuantities).toEqual([4, 5])
    expect(summary.rows[0]!.profit).toBe(-3)
    expect(summary.rows[1]!.mc).toBe(2)
    expect(summary.rows[1]!.changeInProfit).toBe(4)
    expect(summary.rows[5]!.mc).toBe(6)
    expect(summary.rows[5]!.changeInProfit).toBe(0)
    expect(summary.rows[6]!.mc).toBe(7)
    expect(summary.rows[6]!.changeInProfit).toBe(-1)
  })

  it('computes exact continuous firm shutdown and break-even thresholds', () => {
    const thresholds = getFirmKeyThresholds(DEFAULT_FIRM_PARAMS)
    expect(thresholds.shutdownQ).toBe(6)
    expect(thresholds.shutdownPrice).toBe(3.2)
    expect(thresholds.efficientScaleQ).toBe(10)
    expect(thresholds.breakEvenPrice).toBe(8)

    const atMinAvc = evaluateFirmCostAt(6)
    expect(atMinAvc.mc).toBe(atMinAvc.avc)

    const atMinAtc = evaluateFirmCostAt(10)
    expect(atMinAtc.mc).toBe(atMinAtc.atc)
  })

  it('classifies short-run shutdown, operate-at-loss, breakeven, and profit regimes accurately', () => {
    // Profit regime: P = $12.20 -> q = 12
    const profitCase = solveFirmOptimalDecision(12.2)
    expect(profitCase.regime).toBe('profit')
    expect(profitCase.optimalQ).toBe(12)
    expect(profitCase.shouldProduceSR).toBe(true)
    expect(profitCase.shouldStayLR).toBe(true)
    expect(profitCase.profitIfProduce).toBeGreaterThan(0)

    // Breakeven regime: P = $8.00 -> q = 10, profit = 0
    const breakevenCase = solveFirmOptimalDecision(8)
    expect(breakevenCase.regime).toBe('breakeven')
    expect(breakevenCase.optimalQ).toBe(10)
    expect(breakevenCase.profitIfProduce).toBe(0)

    // SR operate, LR exit: P = $5.00 -> q = 8, loss (-27.2) is smaller than shutdown loss (-40)
    const lossOperateCase = solveFirmOptimalDecision(5)
    expect(lossOperateCase.regime).toBe('sr-operate-lr-exit')
    expect(lossOperateCase.optimalQ).toBe(8)
    expect(lossOperateCase.shouldProduceSR).toBe(true)
    expect(lossOperateCase.shouldStayLR).toBe(false)
    expect(lossOperateCase.profitIfProduce).toBe(-27.2)
    expect(lossOperateCase.profitIfProduce).toBeGreaterThan(lossOperateCase.profitIfShutdown)

    // Shutdown regime: P = $2.50 < min AVC ($3.20)
    const shutdownCase = solveFirmOptimalDecision(2.5)
    expect(shutdownCase.regime).toBe('shutdown')
    expect(shutdownCase.optimalQ).toBe(0)
    expect(shutdownCase.shouldProduceSR).toBe(false)
    expect(shutdownCase.profitIfShutdown).toBe(-40)
  })

  it('evaluates sunk cost cases (movie ticket and lunchtime restaurant)', () => {
    const movie = evaluateMovieTicketDecision(15, 10, 10)
    expect(movie.shouldBuyAnother).toBe(true)
    expect(movie.marginalNetBenefit).toBe(5)
    expect(movie.sunkCostIgnored).toBe(10)

    const restaurantOpen = evaluateRestaurantLunch(1800, 1200, 3000)
    expect(restaurantOpen.shouldOpen).toBe(true)
    expect(restaurantOpen.profitIfOpen).toBe(-2400)
    expect(restaurantOpen.profitIfClosed).toBe(-3000)
    expect(restaurantOpen.contributionMargin).toBe(600)

    const restaurantClose = evaluateRestaurantLunch(900, 1200, 3000)
    expect(restaurantClose.shouldOpen).toBe(false)
    expect(restaurantClose.profitIfOpen).toBe(-3300)
  })

  it('computes short-run market supply summation and zero-profit accounting breakdown', () => {
    const sr1 = computeShortRunMarketSupply(1, 1000)
    expect(sr1.firmQuantity).toBe(100)
    expect(sr1.marketQuantity).toBe(100000)

    const sr2 = computeShortRunMarketSupply(2, 1000)
    expect(sr2.firmQuantity).toBe(200)
    expect(sr2.marketQuantity).toBe(200000)

    const farmer = computeZeroProfitBreakdown(200000, 120000, 1000000, 5, 30000)
    expect(farmer.forgoneInterest).toBe(50000)
    expect(farmer.implicitCosts).toBe(80000)
    expect(farmer.accountingProfit).toBe(80000)
    expect(farmer.economicProfit).toBe(0)
  })

  it('tracks short-run and long-run adjustment after a demand increase or decrease', () => {
    const inc = computeDemandShiftDynamics(400)
    expect(inc.initial.marketPrice).toBe(8)
    expect(inc.initial.marketQuantity).toBe(1000)
    expect(inc.shortRun.marketPrice).toBeGreaterThan(8)
    expect(inc.shortRun.firmProfit).toBeGreaterThan(0)
    expect(inc.shortRun.firmCount).toBe(100)
    expect(inc.longRun.marketPrice).toBe(8)
    expect(inc.longRun.marketQuantity).toBe(1400)
    expect(inc.longRun.firmCount).toBe(140)
    expect(inc.longRun.firmProfit).toBe(0)

    const dec = computeDemandShiftDynamics(-400)
    expect(dec.shortRun.marketPrice).toBeLessThan(8)
    expect(dec.shortRun.firmProfit).toBeLessThan(0)
    expect(dec.longRun.marketPrice).toBe(8)
    expect(dec.longRun.marketQuantity).toBe(600)
    expect(dec.longRun.firmCount).toBe(60)
  })

  it('models upward-sloping long-run supply via heterogeneous painters and scarce farmland', () => {
    const painters = evaluateHeterogeneousPainters(45)
    expect(painters.activeCount).toBe(3)
    expect(painters.totalRoomsSupplied).toBe(30)
    expect(painters.marginalFirmName).toContain('小晴')
    // Anna earns (45-25)*10 = 200, Ben earns (45-35)*10 = 100, Claire earns 0 -> total 300
    expect(painters.totalIndustryProfit).toBe(300)

    expect(computeScarceLandLongRunPrice(1000)).toBe(8)
    expect(computeScarceLandLongRunPrice(1500)).toBe(10)
  })

  it('verifies textbook problems (Ball Bearings Inc. and Ectenia Apple Pies)', () => {
    const bb = evaluateBallBearings(50)
    expect(bb.shutdownProfit).toBe(-100)
    expect(bb.q1Profit).toBe(-100)
    expect(bb.bestQ).toBe(3)
    expect(bb.bestProfit).toBe(-40)

    const pies = evaluateEcteniaApplePies()
    expect(pies.shortRunAt11.firmQ).toBe(5)
    expect(pies.shortRunAt11.firmCount).toBe(40)
    expect(pies.shortRunAt11.firmProfit).toBe(16)
    expect(pies.longRunEquilibrium.price).toBe(7)
    expect(pies.longRunEquilibrium.firmQ).toBe(3)
    expect(pies.longRunEquilibrium.marketQ).toBe(600)
    expect(pies.longRunEquilibrium.firmCount).toBe(200)
    expect(pies.longRunEquilibrium.firmProfit).toBe(0)
  })
})
