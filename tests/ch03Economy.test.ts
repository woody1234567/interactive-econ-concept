import { describe, expect, it } from 'vitest'
import {
  DEFAULT_FRANK,
  DEFAULT_ROSE,
  compareAdvantages,
  evaluateTradePrice,
  formatFraction,
  getMaxOutputs,
  getOpportunityCosts,
  getProductionAtMeatHours,
  simulateTrade
} from '../utils/ch03Economy'

describe('Chapter 3 Economic Utilities (Mankiw)', () => {
  it('computes Figure 1 max outputs for Frank and Rose', () => {
    expect(getMaxOutputs(DEFAULT_FRANK)).toEqual({ meat: 8, potatoes: 32 })
    expect(getMaxOutputs(DEFAULT_ROSE)).toEqual({ meat: 24, potatoes: 48 })
  })

  it('computes Figure 1 autarky points A and B at 4 hours each', () => {
    expect(getProductionAtMeatHours(DEFAULT_FRANK, 4)).toEqual({ meat: 4, potatoes: 16 })
    expect(getProductionAtMeatHours(DEFAULT_ROSE, 4)).toEqual({ meat: 12, potatoes: 24 })
  })

  it('computes Table 1 opportunity costs and verifies inverse relationship', () => {
    const ocFrank = getOpportunityCosts(DEFAULT_FRANK)
    const ocRose = getOpportunityCosts(DEFAULT_ROSE)

    expect(ocFrank).toEqual({ meatInPotatoes: 4, potatoInMeat: 0.25 })
    expect(ocRose).toEqual({ meatInPotatoes: 2, potatoInMeat: 0.5 })
    expect(ocFrank.meatInPotatoes * ocFrank.potatoInMeat).toBeCloseTo(1)
    expect(ocRose.meatInPotatoes * ocRose.potatoInMeat).toBeCloseTo(1)
  })

  it('correctly identifies absolute vs comparative advantage', () => {
    const adv = compareAdvantages(DEFAULT_FRANK, DEFAULT_ROSE)
    expect(adv.absoluteMeat).toBe('rose')
    expect(adv.absolutePotatoes).toBe('rose')
    expect(adv.comparativeMeat).toBe('rose')
    expect(adv.comparativePotatoes).toBe('frank')
  })

  it('reproduces Figure 2 specialization and trade gains (A* and B*)', () => {
    const res = simulateTrade({
      frank: DEFAULT_FRANK,
      rose: DEFAULT_ROSE,
      frankAutarkyMeatHours: 4,
      roseAutarkyMeatHours: 4,
      frankTradeMeatHours: 0,
      roseTradeMeatHours: 6,
      meatFromRoseToFrank: 5,
      potatoesFromFrankToRose: 15
    })

    expect(res.isFeasible).toBe(true)
    expect(res.bothBetterOff).toBe(true)
    expect(res.frankProduction).toEqual({ meat: 0, potatoes: 32 })
    expect(res.roseProduction).toEqual({ meat: 18, potatoes: 12 })
    expect(res.frankConsumption).toEqual({ meat: 5, potatoes: 17 })
    expect(res.roseConsumption).toEqual({ meat: 13, potatoes: 27 })
    expect(res.frankGain).toEqual({ meat: 1, potatoes: 1 })
    expect(res.roseGain).toEqual({ meat: 1, potatoes: 3 })
    expect(res.totalBefore).toEqual({ meat: 16, potatoes: 40 })
    expect(res.totalAfter).toEqual({ meat: 18, potatoes: 44 })
  })

  it('evaluates Section 3-2d price of trade bounds (between 2 and 4)', () => {
    expect(evaluateTradePrice(DEFAULT_FRANK, DEFAULT_ROSE, 1.5).status).toBe('both_buy_meat')
    expect(evaluateTradePrice(DEFAULT_FRANK, DEFAULT_ROSE, 2).status).toBe('boundary')
    expect(evaluateTradePrice(DEFAULT_FRANK, DEFAULT_ROSE, 3).status).toBe('mutual_gain')
    expect(evaluateTradePrice(DEFAULT_FRANK, DEFAULT_ROSE, 4).status).toBe('boundary')
    expect(evaluateTradePrice(DEFAULT_FRANK, DEFAULT_ROSE, 4.5).status).toBe('both_sell_meat')

    const at3 = evaluateTradePrice(DEFAULT_FRANK, DEFAULT_ROSE, 3)
    expect(at3.frankSurplusPerMeat).toBe(1)
    expect(at3.roseSurplusPerMeat).toBe(1)
  })

  it('formats common opportunity cost fractions cleanly', () => {
    expect(formatFraction(0.25)).toBe('1/4')
    expect(formatFraction(0.5)).toBe('1/2')
    expect(formatFraction(1 / 3)).toBe('1/3')
    expect(formatFraction(4)).toBe('4')
  })
})
