import { describe, it, expect } from 'vitest'
import {
  calcMiseryIndex,
  getMiseryAssessment,
  calcAdAsPhillipsState,
  calcLongRunState,
  LONG_RUN_LABOR_POLICIES,
  calcShortRunUnemployment,
  calcSrpcInflationAtU,
  sampleSrpcCurve,
  calcSupplyShockOutcome,
  calcDisinflationPlan,
  HISTORICAL_ERAS,
  CH35_FLASHCARDS,
  CH35_QUIZ_QUESTIONS,
  CH35_PROBLEMS
} from '../utils/ch35Economy'

describe('ch35Economy', () => {
  describe('Misery Index', () => {
    it('adds inflation and unemployment accurately', () => {
      expect(calcMiseryIndex(2, 7)).toBe(9)
      expect(calcMiseryIndex(9.1, 7.1)).toBe(16.2)
    })

    it('classifies misery levels', () => {
      expect(getMiseryAssessment(6.5).color).toBe('success')
      expect(getMiseryAssessment(10.0).color).toBe('warning')
      expect(getMiseryAssessment(16.2).color).toBe('error')
    })
  })

  describe('AD-AS and Short-Run Phillips Curve linkage', () => {
    it('matches Point A (Low AD) numerical benchmark', () => {
      const pointA = calcAdAsPhillipsState(25)
      expect(pointA.output).toBe(15000)
      expect(pointA.priceLevel).toBe(102)
      expect(pointA.inflationRate).toBe(2)
      expect(pointA.unemploymentRate).toBe(7)
      expect(pointA.miseryIndex).toBe(9)
    })

    it('matches Point B (High AD) numerical benchmark', () => {
      const pointB = calcAdAsPhillipsState(75)
      expect(pointB.output).toBe(16000)
      expect(pointB.priceLevel).toBe(106)
      expect(pointB.inflationRate).toBe(6)
      expect(pointB.unemploymentRate).toBe(4)
      expect(pointB.miseryIndex).toBe(10)
    })

    it('shows inverse trade-off as AD increases', () => {
      const low = calcAdAsPhillipsState(10)
      const high = calcAdAsPhillipsState(90)
      expect(high.output).toBeGreaterThan(low.output)
      expect(high.inflationRate).toBeGreaterThan(low.inflationRate)
      expect(high.unemploymentRate).toBeLessThan(low.unemploymentRate)
    })
  })

  describe('Long-Run Phillips Curve & Monetary Neutrality', () => {
    it('leaves unemployment and output unchanged when money growth changes', () => {
      const lowMoney = calcLongRunState(2, 5.0)
      const highMoney = calcLongRunState(8, 5.0)
      expect(highMoney.inflationRate).toBe(8)
      expect(lowMoney.inflationRate).toBe(2)
      expect(highMoney.naturalUnemployment).toBe(lowMoney.naturalUnemployment)
      expect(highMoney.naturalOutput).toBe(lowMoney.naturalOutput)
    })

    it('shifts natural output inversely with natural unemployment', () => {
      const lowerU = calcLongRunState(3, 3.8)
      const higherU = calcLongRunState(3, 6.4)
      expect(lowerU.naturalOutput).toBeGreaterThan(higherU.naturalOutput)
      expect(LONG_RUN_LABOR_POLICIES.length).toBeGreaterThanOrEqual(4)
    })
  })

  describe('Expectations-Augmented Phillips Curve', () => {
    it('returns natural rate when actual inflation equals expected inflation', () => {
      expect(calcShortRunUnemployment(5, 2, 2, 0.75)).toBe(5)
      expect(calcShortRunUnemployment(6, 5, 5, 0.75)).toBe(6)
    })

    it('lowers unemployment below natural rate when actual > expected', () => {
      // u = 5 - 0.75 * (6 - 2) = 2
      expect(calcShortRunUnemployment(5, 6, 2, 0.75)).toBe(2)
    })

    it('raises unemployment above natural rate when actual < expected', () => {
      // u = 6 - 0.75 * (3 - 5) = 7.5
      expect(calcShortRunUnemployment(6, 3, 5, 0.75)).toBe(7.5)
    })

    it('intersects vertical LRPC at expected inflation', () => {
      expect(calcSrpcInflationAtU(5, 5, 4.5, 0.75)).toBe(4.5)
      const curve = sampleSrpcCurve(5, 4.5, 0.75)
      expect(curve.length).toBeGreaterThan(5)
    })
  })

  describe('Supply Shocks and Stagflation', () => {
    it('produces stagflation on adverse supply shock', () => {
      const base = calcSupplyShockOutcome(0, 'none')
      const adverse = calcSupplyShockOutcome(2.5, 'none')
      expect(adverse.output).toBeLessThan(base.output)
      expect(adverse.inflationRate).toBeGreaterThan(base.inflationRate)
      expect(adverse.unemploymentRate).toBeGreaterThan(base.unemploymentRate)
    })

    it('produces lower inflation and lower unemployment on favorable supply shock', () => {
      const base = calcSupplyShockOutcome(0, 'none')
      const favorable = calcSupplyShockOutcome(-2, 'none')
      expect(favorable.output).toBeGreaterThan(base.output)
      expect(favorable.inflationRate).toBeLessThan(base.inflationRate)
      expect(favorable.unemploymentRate).toBeLessThan(base.unemploymentRate)
    })

    it('illustrates policy dilemma between fighting inflation and accommodating', () => {
      const fight = calcSupplyShockOutcome(2.5, 'fight-inflation')
      const accommodate = calcSupplyShockOutcome(2.5, 'accommodate')
      expect(fight.inflationRate).toBeLessThan(accommodate.inflationRate)
      expect(fight.unemploymentRate).toBeGreaterThan(accommodate.unemploymentRate)
    })
  })

  describe('Disinflation, Sacrifice Ratio, and Credibility', () => {
    it('matches textbook Volcker sacrifice ratio example (10% -> 4%, ratio 5)', () => {
      const oneYear = calcDisinflationPlan(10, 4, 5, 1, 0)
      const fiveYear = calcDisinflationPlan(10, 4, 5, 5, 0)
      const tenYear = calcDisinflationPlan(10, 4, 5, 10, 0)

      expect(oneYear.totalOutputLossPct).toBe(30)
      expect(oneYear.annualOutputLossPct).toBe(30)
      expect(fiveYear.totalOutputLossPct).toBe(30)
      expect(fiveYear.annualOutputLossPct).toBe(6)
      expect(tenYear.totalOutputLossPct).toBe(30)
      expect(tenYear.annualOutputLossPct).toBe(3)
    })

    it('reduces output loss to zero under 100% rational-expectations credibility', () => {
      const fullCred = calcDisinflationPlan(10, 4, 5, 5, 100)
      expect(fullCred.effectiveSacrificeRatio).toBe(0)
      expect(fullCred.totalOutputLossPct).toBe(0)
      expect(fullCred.peakUnemployment).toBe(fullCred.naturalUnemployment)
    })
  })

  describe('Historical Data and Assessment Content', () => {
    it('contains 5 historical eras with valid data points', () => {
      expect(HISTORICAL_ERAS).toHaveLength(5)
      for (const era of HISTORICAL_ERAS) {
        expect(era.points.length).toBeGreaterThanOrEqual(8)
        for (const pt of era.points) {
          expect(pt.unemployment).toBeGreaterThan(0)
          expect(pt.inflation).toBeGreaterThanOrEqual(0)
        }
      }
    })

    it('contains complete flashcards, 6 quiz questions, and 5 problems', () => {
      expect(CH35_FLASHCARDS.length).toBe(8)
      expect(CH35_QUIZ_QUESTIONS.length).toBe(6)
      expect(CH35_PROBLEMS.length).toBe(5)
    })
  })
})
