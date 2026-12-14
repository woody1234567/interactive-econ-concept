import { describe, it, expect } from 'vitest'
import {
  DEFAULT_OPEN_ECONOMY_PARAMS,
  solveOpenEconomyEquilibrium,
  compareEquilibria,
  evaluateOpenLoanableFundsAtRate,
  evaluateFxMarketAtRate,
  evaluateQuotaSectorEffects,
  evaluateCapitalFlightPair,
  CH32_FLASHCARDS,
  CH32_QUIZ_QUESTIONS,
  CH32_PROBLEMS
} from '../utils/ch32Economy'

describe('ch32Economy: Open-Economy Three-Panel Model', () => {
  it('solves baseline simultaneous equilibrium with S = I + NCO and NCO = NX', () => {
    const eq = solveOpenEconomyEquilibrium()
    expect(eq.r).toBe(5)
    expect(eq.saving).toBe(1000)
    expect(eq.investment).toBe(800)
    expect(eq.nco).toBe(200)
    expect(eq.nx).toBe(200)
    expect(eq.e).toBe(1)
    expect(eq.saving).toBe(eq.investment + eq.nco)
    expect(eq.nco).toBe(eq.nx)
  })

  it('detects shortage and surplus in loanable funds and FX markets', () => {
    const lfLow = evaluateOpenLoanableFundsAtRate(3)
    expect(lfLow.status).toBe('shortage')
    expect(lfLow.demand).toBeGreaterThan(lfLow.supply)

    const lfHigh = evaluateOpenLoanableFundsAtRate(7)
    expect(lfHigh.status).toBe('surplus')
    expect(lfHigh.supply).toBeGreaterThan(lfHigh.demand)

    // High interest rate can produce negative NCO (net capital inflow)
    const lfVeryHigh = evaluateOpenLoanableFundsAtRate(10)
    expect(lfVeryHigh.nco).toBeLessThan(0)

    const fxLow = evaluateFxMarketAtRate(0.8)
    expect(fxLow.status).toBe('shortage')
    expect(fxLow.demand).toBeGreaterThan(fxLow.supply)

    const fxHigh = evaluateFxMarketAtRate(1.2)
    expect(fxHigh.status).toBe('surplus')
    expect(fxHigh.supply).toBeGreaterThan(fxHigh.demand)
  })

  it('models government budget deficit (Twin Deficits): r↑, I↓, NCO↓, E↑, NX↓', () => {
    const base = solveOpenEconomyEquilibrium()
    const after = solveOpenEconomyEquilibrium({ deltaS: -200 })
    const delta = compareEquilibria(base, after)

    expect(after.r).toBe(6)
    expect(delta.r).toBeGreaterThan(0)
    expect(delta.investment).toBeLessThan(0)
    expect(delta.nco).toBeLessThan(0)
    expect(delta.e).toBeGreaterThan(0)
    expect(delta.nx).toBeLessThan(0)
    expect(after.saving).toBe(after.investment + after.nco)
    expect(after.nx).toBe(after.nco)
  })

  it('models private saving increase / deficit reduction: r↓, I↑, NCO↑, E↓, NX↑', () => {
    const base = solveOpenEconomyEquilibrium()
    const after = solveOpenEconomyEquilibrium({ deltaS: 200 })
    const delta = compareEquilibria(base, after)

    expect(delta.r).toBeLessThan(0)
    expect(delta.investment).toBeGreaterThan(0)
    expect(delta.nco).toBeGreaterThan(0)
    expect(delta.e).toBeLessThan(0)
    expect(delta.nx).toBeGreaterThan(0)
  })

  it('models investment tax credit: r↑, I↑, NCO↓, E↑, NX↓ (hurts exporters)', () => {
    const base = solveOpenEconomyEquilibrium()
    const after = solveOpenEconomyEquilibrium({ deltaI: 200 })
    const delta = compareEquilibria(base, after)

    expect(delta.r).toBeGreaterThan(0)
    expect(delta.saving).toBeGreaterThan(0)
    expect(delta.investment).toBeGreaterThan(0)
    expect(delta.nco).toBeLessThan(0)
    expect(delta.e).toBeGreaterThan(0)
    expect(delta.nx).toBeLessThan(0)
  })

  it('models import quota / trade policy paradox: E↑ while r, I, NCO, and aggregate NX stay unchanged', () => {
    const base = solveOpenEconomyEquilibrium()
    const after = solveOpenEconomyEquilibrium({ deltaNX: 100 })
    const delta = compareEquilibria(base, after)

    expect(delta.r).toBe(0)
    expect(delta.saving).toBe(0)
    expect(delta.investment).toBe(0)
    expect(delta.nco).toBe(0)
    expect(delta.nx).toBe(0)
    expect(after.e).toBe(1.25)
    expect(delta.e).toBeGreaterThan(0)

    const sector = evaluateQuotaSectorEffects(100)
    expect(sector.aggregateNxChange).toBe(0)
    expect(sector.protectedIndustryGain + sector.exportIndustryLoss).toBe(0)
    expect(sector.bilateralProtectedPartnerDelta + sector.bilateralOtherPartnersDelta).toBe(0)
  })

  it('models deficit-financed export subsidy: E appreciates even more and NX actually falls', () => {
    const base = solveOpenEconomyEquilibrium()
    const balancedSubsidy = solveOpenEconomyEquilibrium({ deltaNX: 100 })
    const deficitSubsidy = solveOpenEconomyEquilibrium({ deltaNX: 100, deltaS: -100 })

    expect(deficitSubsidy.e).toBeGreaterThan(balancedSubsidy.e)
    expect(deficitSubsidy.nx).toBeLessThan(base.nx)
    expect(deficitSubsidy.r).toBeGreaterThan(base.r)
    expect(deficitSubsidy.investment).toBeLessThan(base.investment)
  })

  it('models capital flight and safe-haven spillover: home r↑, NCO↑, E↓, NX↑, I↓; haven r↓, E↑, NX↓', () => {
    const pair = evaluateCapitalFlightPair(200)

    expect(pair.homeDelta.r).toBeGreaterThan(0)
    expect(pair.homeDelta.investment).toBeLessThan(0)
    expect(pair.homeDelta.nco).toBeGreaterThan(0)
    // Higher domestic r partly offsets the 200 capital flight shift
    expect(pair.homeDelta.nco).toBeLessThan(200)
    expect(pair.homeDelta.e).toBeLessThan(0)
    expect(pair.homeDelta.nx).toBeGreaterThan(0)

    // Safe-haven mirror image
    expect(pair.havenDelta.r).toBeLessThan(0)
    expect(pair.havenDelta.investment).toBeGreaterThan(0)
    expect(pair.havenDelta.nco).toBeLessThan(0)
    expect(pair.havenDelta.e).toBeGreaterThan(0)
    expect(pair.havenDelta.nx).toBeLessThan(0)
  })

  it('handles Purchasing-Power Parity (PPP) special case with fixed real exchange rate', () => {
    const pppBase = solveOpenEconomyEquilibrium({ pppMode: true, pppRate: 1.0 })
    const pppDeficit = solveOpenEconomyEquilibrium({ pppMode: true, pppRate: 1.0, deltaS: -200 })

    expect(pppBase.e).toBe(1.0)
    expect(pppDeficit.e).toBe(1.0)
    expect(pppDeficit.nx).toBeLessThan(pppBase.nx)
  })

  it('verifies elasticity sensitivity (Problem 9): high NCO slope dampens investment gain; low NX slope amplifies E drop', () => {
    const highNcoBase = solveOpenEconomyEquilibrium({ ncoSlope: 200 })
    const highNcoAfter = solveOpenEconomyEquilibrium({ ncoSlope: 200, deltaS: 200 })
    const lowNcoBase = solveOpenEconomyEquilibrium({ ncoSlope: 20 })
    const lowNcoAfter = solveOpenEconomyEquilibrium({ ncoSlope: 20, deltaS: 200 })

    expect(highNcoAfter.investment - highNcoBase.investment).toBeLessThan(
      lowNcoAfter.investment - lowNcoBase.investment
    )

    const lowNxSlopeBase = solveOpenEconomyEquilibrium({ nxSlope: 150 })
    const lowNxSlopeAfter = solveOpenEconomyEquilibrium({ nxSlope: 150, deltaS: 200 })
    const highNxSlopeBase = solveOpenEconomyEquilibrium({ nxSlope: 600 })
    const highNxSlopeAfter = solveOpenEconomyEquilibrium({ nxSlope: 600, deltaS: 200 })

    expect(Math.abs(lowNxSlopeAfter.e - lowNxSlopeBase.e)).toBeGreaterThan(
      Math.abs(highNxSlopeAfter.e - highNxSlopeBase.e)
    )
  })

  it('provides complete flashcards, quiz questions, and problems', () => {
    expect(DEFAULT_OPEN_ECONOMY_PARAMS.s0).toBe(500)
    expect(CH32_FLASHCARDS.length).toBeGreaterThanOrEqual(8)
    expect(CH32_QUIZ_QUESTIONS.length).toBe(6)
    expect(CH32_PROBLEMS.length).toBeGreaterThanOrEqual(8)
  })
})
