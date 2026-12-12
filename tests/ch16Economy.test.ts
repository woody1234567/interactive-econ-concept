import { describe, it, expect } from 'vitest'
import {
  solveFirmEquilibrium,
  calcATC,
  calcMarginalCost,
  calcDemandPrice,
  calcMarginalRevenue,
  evaluateEntryExternality,
  calcEyeglassesSavingsPercent,
  calculateSignalingOutcome,
  DEFAULT_SIGNALING_PARAMS,
  CONCENTRATION_INDUSTRIES,
  MARKET_CLASSIFICATION_ITEMS,
  MARKET_COMPARISON_ROWS
} from '../utils/ch16Economy'

describe('Chapter 16: Monopolistic Competition Economy Models', () => {
  describe('N-Firm Monopolistic Competition Equilibrium', () => {
    it('reaches exact zero-profit tangency long-run equilibrium at N = 5', () => {
      const eq = solveFirmEquilibrium(5, 100, 50)
      expect(eq.longRunFirmCount).toBeCloseTo(5, 5)
      expect(eq.demandIntercept).toBeCloseTo(20, 5)
      expect(eq.profitMaxQ).toBeCloseTo(5, 5)
      expect(eq.price).toBeCloseTo(15, 5)
      expect(eq.marginalCost).toBeCloseTo(10, 5)
      expect(eq.averageTotalCost).toBeCloseTo(15, 5)
      expect(eq.profit).toBeCloseTo(0, 5)
      expect(eq.markup).toBeCloseTo(5, 5)
      expect(eq.regime).toBe('zero-profit')

      // Verify tangency: slope of ATC at Q* = -F/Q^2 + 1 = -50/25 + 1 = -1, same as demand slope (-1)
      const atcLeft = calcATC(4.99, 50)
      const atcRight = calcATC(5.01, 50)
      const atcSlope = (atcRight - atcLeft) / 0.02
      expect(atcSlope).toBeCloseTo(-1, 2)
      expect(calcDemandPrice(5, 100, 5)).toBeCloseTo(15, 5)
      expect(calcMarginalRevenue(5, 100, 5)).toBeCloseTo(calcMarginalCost(5), 5)
    })

    it('shows positive economic profit when N < 5 (encouraging entry)', () => {
      const eq = solveFirmEquilibrium(3, 100, 50)
      expect(eq.profit).toBeGreaterThan(0)
      expect(eq.price).toBeGreaterThan(eq.averageTotalCost)
      expect(eq.regime).toBe('profit')
    })

    it('shows economic loss when N > 5 (encouraging exit)', () => {
      const eq = solveFirmEquilibrium(8, 100, 50)
      expect(eq.profit).toBeLessThan(0)
      expect(eq.price).toBeLessThan(eq.averageTotalCost)
      expect(eq.regime).toBe('loss')
    })

    it('demonstrates excess capacity, deadweight loss, and loss under P = MC regulation in long-run equilibrium', () => {
      const eq = solveFirmEquilibrium(5, 100, 50)
      // Efficient scale = sqrt(50) ≈ 7.071 > Q* = 5
      expect(eq.efficientScaleQ).toBeCloseTo(Math.sqrt(50), 5)
      expect(eq.excessCapacity).toBeCloseTo(Math.sqrt(50) - 5, 5)
      expect(eq.excessCapacity).toBeGreaterThan(2)

      // Socially efficient quantity where P = MC: 20 - Q = 2Q => Q = 20/3
      expect(eq.sociallyEfficientQ).toBeCloseTo(20 / 3, 5)
      expect(eq.sociallyEfficientPrice).toBeCloseTo(40 / 3, 5)
      expect(eq.deadweightLoss).toBeCloseTo(10000 / 2400, 5)

      // Forcing P = MC at long-run equilibrium causes the firm to lose money (P < ATC)
      expect(eq.regulatedProfitAtMC).toBeLessThan(0)
    })
  })

  describe('Entry Externalities', () => {
    it('identifies too few products when product-variety externality dominates', () => {
      const res = evaluateEntryExternality(85, 30)
      expect(res.verdict).toBe('too-few')
      expect(res.netSocialEffect).toBe(55)
    })

    it('identifies too many firms when business-stealing externality dominates', () => {
      const res = evaluateEntryExternality(25, 80)
      expect(res.verdict).toBe('too-many')
      expect(res.netSocialEffect).toBe(-55)
    })

    it('identifies balanced externalities when weights are close', () => {
      const res = evaluateEntryExternality(52, 50)
      expect(res.verdict).toBe('balanced')
    })
  })

  describe('Advertising & Eyeglasses Natural Experiment', () => {
    it('confirms advertising reduced average eyeglasses prices by over 20%', () => {
      const savings = calcEyeglassesSavingsPercent()
      expect(savings.percent1960s).toBeGreaterThan(20)
      expect(savings.percent2012).toBeGreaterThan(20)
    })
  })

  describe('Advertising as a Signal of Quality (Cereal Model)', () => {
    it('produces separating equilibrium at default $10M ad cost', () => {
      const out = calculateSignalingOutcome(DEFAULT_SIGNALING_PARAMS)
      expect(out.goodGrossProfitM).toBe(36)
      expect(out.badGrossProfitM).toBe(3)
      expect(out.goodNetProfitM).toBe(26)
      expect(out.badNetProfitM).toBe(-7)
      expect(out.goodAdvertises).toBe(true)
      expect(out.badAdvertises).toBe(false)
      expect(out.equilibrium).toBe('separating')
    })

    it('breaks down into pooling equilibrium when advertising is too cheap (< $3M)', () => {
      const out = calculateSignalingOutcome({
        ...DEFAULT_SIGNALING_PARAMS,
        adCostM: 2
      })
      expect(out.goodAdvertises).toBe(true)
      expect(out.badAdvertises).toBe(true)
      expect(out.equilibrium).toBe('pooling-all')
    })

    it('causes both firms to skip advertising when cost exceeds good firm gross profit ($36M)', () => {
      const out = calculateSignalingOutcome({
        ...DEFAULT_SIGNALING_PARAMS,
        adCostM: 40
      })
      expect(out.goodAdvertises).toBe(false)
      expect(out.badAdvertises).toBe(false)
      expect(out.equilibrium).toBe('pooling-none')
    })
  })

  describe('Reference Datasets Integrity', () => {
    it('contains valid concentration ratio, classification, and comparison datasets', () => {
      expect(CONCENTRATION_INDUSTRIES.length).toBeGreaterThanOrEqual(6)
      expect(MARKET_CLASSIFICATION_ITEMS.length).toBe(10)
      expect(MARKET_COMPARISON_ROWS.length).toBe(9)
    })
  })
})
