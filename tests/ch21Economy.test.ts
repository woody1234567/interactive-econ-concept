import { describe, expect, it } from 'vitest'
import {
  computeBudgetConstraint,
  generateBudgetTable,
  evaluateBundleAffordability,
  computeCesUtility,
  computeCesMrs,
  computePerfectSubstitutesUtility,
  computePerfectComplementsUtility,
  computeCesOptimum,
  evaluateMarginalUtilityRule,
  decomposePriceChangeY,
  computeStapleLuxuryOptimum,
  generateStapleLuxuryIndifferenceCurve,
  computeLaborLeisureOptimum,
  computeIntertemporalOptimum
} from '../utils/ch21Economy'

describe('Chapter 21: Theory of Consumer Choice utilities', () => {
  it('computes budget constraint intercepts, midpoint, and relative price for pizza & Pepsi', () => {
    const bc = computeBudgetConstraint(1000, 10, 2)
    expect(bc.maxX).toBe(100)
    expect(bc.maxY).toBe(500)
    expect(bc.relativePrice).toBe(5)
    expect(bc.midpoint).toEqual({ x: 50, y: 250 })

    const table = generateBudgetTable(1000, 10, 2, 10)
    expect(table).toHaveLength(11)
    expect(table[0]).toEqual({
      qtyX: 100,
      qtyY: 0,
      spendX: 1000,
      spendY: 0,
      totalSpend: 1000
    })
    expect(table[5]).toEqual({
      qtyX: 50,
      qtyY: 250,
      spendX: 500,
      spendY: 500,
      totalSpend: 1000
    })
    expect(table[10]).toEqual({
      qtyX: 0,
      qtyY: 500,
      spendX: 0,
      spendY: 1000,
      totalSpend: 1000
    })
  })

  it('evaluates bundle affordability and inflation neutrality', () => {
    expect(evaluateBundleAffordability(50, 250, 1000, 10, 2).status).toBe('on-budget')
    expect(evaluateBundleAffordability(30, 200, 1000, 10, 2).status).toBe('affordable')
    expect(evaluateBundleAffordability(60, 250, 1000, 10, 2).status).toBe('unaffordable')

    // 10% inflation + 10% income raise leaves budget constraint unchanged
    const yr1 = computeBudgetConstraint(100, 4, 2)
    const yr2 = computeBudgetConstraint(110, 4.4, 2.2)
    expect(yr2.maxX).toBeCloseTo(yr1.maxX, 5)
    expect(yr2.maxY).toBeCloseTo(yr1.maxY, 5)
    expect(yr2.relativePrice).toBeCloseTo(yr1.relativePrice, 5)
  })

  it('exhibits diminishing MRS along bowed indifference curves and handles extreme preferences', () => {
    const mrsHighPepsi = computeCesMrs(2, 12, 0.5, 1)
    const mrsLowPepsi = computeCesMrs(6, 4, 0.5, 1)
    expect(mrsHighPepsi).toBeCloseTo(6, 5)
    expect(mrsLowPepsi).toBeCloseTo(2 / 3, 5)
    expect(mrsHighPepsi).toBeGreaterThan(mrsLowPepsi)

    // Perfect substitutes (nickels & dimes, MRS = 2)
    expect(computePerfectSubstitutesUtility(1, 0, 2)).toBe(2)
    expect(computePerfectSubstitutesUtility(0, 2, 2)).toBe(2)

    // Perfect complements (left & right shoes)
    expect(computePerfectComplementsUtility(5, 5)).toBe(5)
    expect(computePerfectComplementsUtility(7, 5)).toBe(5)
    expect(computePerfectComplementsUtility(5, 7)).toBe(5)
  })

  it('finds consumer optimum where MRS equals relative price and verifies MU/P rule', () => {
    const opt = computeCesOptimum(1000, 10, 2, 0.5, 1)
    expect(opt.x).toBeCloseTo(50, 4)
    expect(opt.y).toBeCloseTo(250, 4)
    expect(opt.mrs).toBeCloseTo(5, 4)
    expect(computeCesMrs(opt.x, opt.y, 0.5, 1)).toBeCloseTo(5, 4)

    // Apples ($1) & Pears ($2): Claire (6, 12) & Alex (3, 6) are optimizing
    expect(evaluateMarginalUtilityRule(6, 1, 12, 2).status).toBe('optimal')
    expect(evaluateMarginalUtilityRule(3, 1, 6, 2).status).toBe('optimal')
    expect(evaluateMarginalUtilityRule(6, 1, 6, 2).status).toBe('buy-more-x')
    expect(evaluateMarginalUtilityRule(3, 1, 12, 2).status).toBe('buy-more-y')
  })

  it('decomposes a Pepsi price drop into substitution and income effects accurately', () => {
    const decomp = decomposePriceChangeY(1000, 10, 2, 1, 0.5, 1.6)
    // Point B stays on initial indifference curve I1
    expect(decomp.pointB.utility).toBeCloseTo(decomp.pointA.utility, 4)
    // Substitution effect: Pepsi rises, Pizza falls
    expect(decomp.substitutionEffectY).toBeGreaterThan(0)
    expect(decomp.substitutionEffectX).toBeLessThan(0)
    // Income effect (both normal): both rise
    expect(decomp.incomeEffectY).toBeGreaterThan(0)
    expect(decomp.incomeEffectX).toBeGreaterThan(0)
    // Total effect equals SE + IE
    expect(decomp.totalEffectY).toBeCloseTo(
      decomp.substitutionEffectY + decomp.incomeEffectY,
      5
    )
    expect(decomp.totalEffectX).toBeCloseTo(
      decomp.substitutionEffectX + decomp.incomeEffectX,
      5
    )
    // With sigma = 1.6 > 1, SE dominates IE for pizza so pizza falls overall
    expect(decomp.totalEffectX).toBeLessThan(0)
    expect(decomp.totalEffectY).toBeGreaterThan(0)
  })

  it('models inferior and Giffen goods with non-crossing indifference curves', () => {
    // Giffen case (beta = 0.1): potato price rise $2 -> $3 INCREASES potato consumption
    const lowP = computeStapleLuxuryOptimum(100, 10, 2, 24, 0.1)
    const highP = computeStapleLuxuryOptimum(100, 10, 3, 24, 0.1)
    expect(highP.potatoes).toBeGreaterThan(lowP.potatoes)
    expect(highP.meat).toBeLessThan(lowP.meat)
    expect(highP.utility).toBeLessThan(lowP.utility)

    // Higher income reduces potato consumption (strictly inferior)
    const richer = computeStapleLuxuryOptimum(120, 10, 2, 24, 0.1)
    expect(richer.potatoes).toBeLessThan(lowP.potatoes)
    expect(richer.meat).toBeGreaterThan(lowP.meat)

    // Indifference curves never cross: for every x, higher utility curve has strictly larger y
    const icHigh = generateStapleLuxuryIndifferenceCurve(lowP.utility, 24, 0.1, 1.5, 9, 100, 30)
    const icLow = generateStapleLuxuryIndifferenceCurve(highP.utility, 24, 0.1, 1.5, 9, 100, 30)
    expect(icHigh.length).toBeGreaterThan(10)
    expect(icLow.length).toBeGreaterThan(10)
    for (const ptH of icHigh) {
      const match = icLow.find((p) => Math.abs(p.x - ptH.x) < 1e-6)
      if (match) {
        expect(ptH.y).toBeGreaterThan(match.y)
      }
    }

    // Ordinary inferior case (beta = 0.45): potato price rise $2 -> $3 DECREASES potato consumption
    const infLowP = computeStapleLuxuryOptimum(100, 10, 2, 24, 0.45)
    const infHighP = computeStapleLuxuryOptimum(100, 10, 3, 24, 0.45)
    expect(infHighP.potatoes).toBeLessThan(infLowP.potatoes)
  })

  it('models upward-sloping vs backward-sloping labor supply for Carrie', () => {
    const baseUp = computeLaborLeisureOptimum(50, 1.8)
    expect(baseUp.leisureHours).toBeCloseTo(60, 2)
    expect(baseUp.laborHours).toBeCloseTo(40, 2)
    expect(baseUp.consumption).toBeCloseTo(2000, 1)

    // Upward-sloping (SE > IE): higher wage $60 -> less leisure, more labor
    const higherUp = computeLaborLeisureOptimum(60, 1.8)
    expect(higherUp.laborHours).toBeGreaterThan(baseUp.laborHours)
    expect(higherUp.leisureHours).toBeLessThan(baseUp.leisureHours)

    // Backward-sloping (IE > SE): higher wage $60 -> more leisure, less labor
    const baseBack = computeLaborLeisureOptimum(50, 0.45)
    const higherBack = computeLaborLeisureOptimum(60, 0.45)
    expect(baseBack.laborHours).toBeCloseTo(40, 2)
    expect(higherBack.laborHours).toBeLessThan(baseBack.laborHours)
    expect(higherBack.leisureHours).toBeGreaterThan(baseBack.leisureHours)
  })

  it('models interest rate effect on saving for Saul (two-period life)', () => {
    const baseRaise = computeIntertemporalOptimum(0.1, 1.8)
    expect(baseRaise.youngConsumption).toBeCloseTo(50000, 0)
    expect(baseRaise.saving).toBeCloseTo(50000, 0)
    expect(baseRaise.oldConsumption).toBeCloseTo(55000, 0)

    // SE > IE: higher interest rate (20%) lowers young consumption -> raises saving
    const highRaise = computeIntertemporalOptimum(0.2, 1.8)
    expect(highRaise.saving).toBeGreaterThan(baseRaise.saving)
    expect(highRaise.oldConsumption).toBeGreaterThan(baseRaise.oldConsumption)

    // IE > SE: higher interest rate (20%) raises young consumption -> lowers saving
    const baseLower = computeIntertemporalOptimum(0.1, 0.35)
    const highLower = computeIntertemporalOptimum(0.2, 0.35)
    expect(baseLower.saving).toBeCloseTo(50000, 0)
    expect(highLower.saving).toBeLessThan(baseLower.saving)
    expect(highLower.oldConsumption).toBeGreaterThan(baseLower.oldConsumption)
  })

  it('keeps CES utility monotonic', () => {
    expect(computeCesUtility(60, 300, 0.5, 1.5)).toBeGreaterThan(
      computeCesUtility(50, 250, 0.5, 1.5)
    )
  })
})
