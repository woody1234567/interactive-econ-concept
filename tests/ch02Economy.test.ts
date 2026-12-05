import { describe, expect, it } from 'vitest'
import {
  DEFAULT_PPF_PARAMS,
  SHIFTED_PPF_PARAMS,
  TABLE1_CONSENSUS_PROPOSITIONS,
  THREE_WORKER_ALLOCATIONS,
  calculateSlope,
  classifyPpfPoint,
  computeWellTaxComparison,
  emmaNovelsDemanded,
  generatePpfCurvePoints,
  ppfAverageOpportunityCostOfCar,
  ppfComputersForCars,
  ppfMarginalOpportunityCostOfCar,
  threeWorkerMaxCarsForLawns
} from '../utils/ch02Economy'

describe('Chapter 2 Economic Models (Mankiw pp. 19–45)', () => {
  describe('Figure 2 & Figure 3: Production Possibilities Frontier (Cars vs Computers)', () => {
    it('matches textbook endpoints and Points A(600, 2200) and B(700, 2000)', () => {
      expect(ppfComputersForCars(0, DEFAULT_PPF_PARAMS)).toBeCloseTo(3000, 2)
      expect(ppfComputersForCars(1000, DEFAULT_PPF_PARAMS)).toBeCloseTo(0, 2)
      expect(Math.round(ppfComputersForCars(600, DEFAULT_PPF_PARAMS))).toBe(2200)
      expect(Math.round(ppfComputersForCars(700, DEFAULT_PPF_PARAMS))).toBe(2000)
    })

    it('yields textbook average opportunity cost of 2 computers per car from A to B', () => {
      const avgOc = ppfAverageOpportunityCostOfCar(600, 700, DEFAULT_PPF_PARAMS)
      expect(avgOc).toBeCloseTo(2, 1)
    })

    it('exhibits strictly increasing opportunity cost (bowed-out shape from F to E)', () => {
      const ocAtF = ppfMarginalOpportunityCostOfCar(150, DEFAULT_PPF_PARAMS)
      const ocAtA = ppfMarginalOpportunityCostOfCar(600, DEFAULT_PPF_PARAMS)
      const ocAtE = ppfMarginalOpportunityCostOfCar(950, DEFAULT_PPF_PARAMS)
      expect(ocAtF).toBeLessThan(ocAtA)
      expect(ocAtA).toBeLessThan(ocAtE)
    })

    it('correctly classifies efficient, inefficient (D), and infeasible (C) points', () => {
      expect(classifyPpfPoint(600, 2200, DEFAULT_PPF_PARAMS)).toBe('efficient')
      expect(classifyPpfPoint(700, 2000, DEFAULT_PPF_PARAMS)).toBe('efficient')
      expect(classifyPpfPoint(300, 1000, DEFAULT_PPF_PARAMS)).toBe('inefficient')
      expect(classifyPpfPoint(700, 3000, DEFAULT_PPF_PARAMS)).toBe('infeasible')
      expect(classifyPpfPoint(-10, 500, DEFAULT_PPF_PARAMS)).toBe('infeasible')
    })

    it('shifts outward in Figure 3 so Point G(650, 2300) becomes feasible after computer tech advance', () => {
      expect(classifyPpfPoint(650, 2300, DEFAULT_PPF_PARAMS)).toBe('infeasible')
      expect(classifyPpfPoint(650, 2300, SHIFTED_PPF_PARAMS)).not.toBe('infeasible')
      expect(ppfComputersForCars(0, SHIFTED_PPF_PARAMS)).toBeCloseTo(4000, 2)
      expect(ppfComputersForCars(1000, SHIFTED_PPF_PARAMS)).toBeCloseTo(0, 2)
    })

    it('generates monotonic curve points', () => {
      const pts = generatePpfCurvePoints(DEFAULT_PPF_PARAMS, 20)
      expect(pts).toHaveLength(21)
      expect(pts[0]).toEqual({ cars: 0, computers: 3000 })
      expect(pts[20]?.cars).toBe(1000)
      expect(pts[20]?.computers).toBeCloseTo(0, 5)
      for (let i = 1; i < pts.length; i++) {
        expect(pts[i]!.computers).toBeLessThan(pts[i - 1]!.computers)
      }
    })
  })

  describe('Appendix Table A-1 & Figures A-3 to A-5: Emma Demand Curve & Slope', () => {
    it('reproduces every entry of Table A-1 for $20k, $30k, and $40k incomes', () => {
      // Income = $20,000 (D3)
      expect(emmaNovelsDemanded(10, 20000)).toBe(2)
      expect(emmaNovelsDemanded(8, 20000)).toBe(10)
      expect(emmaNovelsDemanded(5, 20000)).toBe(22)

      // Income = $30,000 (D1)
      expect(emmaNovelsDemanded(10, 30000)).toBe(5)
      expect(emmaNovelsDemanded(8, 30000)).toBe(13)
      expect(emmaNovelsDemanded(7, 30000)).toBe(17)
      expect(emmaNovelsDemanded(6, 30000)).toBe(21)
      expect(emmaNovelsDemanded(5, 30000)).toBe(25)

      // Income = $40,000 (D2)
      expect(emmaNovelsDemanded(10, 40000)).toBe(8)
      expect(emmaNovelsDemanded(8, 40000)).toBe(16)
      expect(emmaNovelsDemanded(5, 40000)).toBe(28)
    })

    it('computes textbook slope -1/4 for Figure A-5 points (21, $6) and (13, $8)', () => {
      const slope = calculateSlope({ x: 21, y: 6 }, { x: 13, y: 8 })
      expect(slope).toBeCloseTo(-0.25, 6)
    })

    it('returns null for vertical lines (infinite slope)', () => {
      expect(calculateSlope({ x: 10, y: 2 }, { x: 10, y: 8 })).toBeNull()
    })
  })

  describe('Problem 4: Larry, Moe, and Curly Piecewise PPF', () => {
    it('verifies A, B, D are on the frontier and C(20, 20) is strictly inefficient', () => {
      expect(threeWorkerMaxCarsForLawns(0)).toBe(40) // B
      expect(threeWorkerMaxCarsForLawns(20)).toBe(30) // Curly specializes in lawns
      expect(threeWorkerMaxCarsForLawns(25)).toBe(25) // D
      expect(threeWorkerMaxCarsForLawns(30)).toBe(20) // Curly + Larry mow lawns
      expect(threeWorkerMaxCarsForLawns(40)).toBe(0) // A

      const pointC = THREE_WORKER_ALLOCATIONS.find((a) => a.id === 'C')!
      expect(pointC.cars).toBeLessThan(threeWorkerMaxCarsForLawns(pointC.lawns))
      expect(pointC.isEfficient).toBe(false)
    })
  })

  describe('Section 2-3b & Table 1: Tax Fairness & Economist Consensus', () => {
    it('matches textbook Peter (10%) vs Paula (20%) well-tax rates', () => {
      const res = computeWellTaxComparison(10000, 4000)
      expect(res.peterRate).toBeCloseTo(10, 5)
      expect(res.paulaRate).toBeCloseTo(20, 5)
      expect(res.totalRevenue).toBe(14000)
    })

    it('contains all 20 Table 1 propositions sorted from 93% to 78%', () => {
      expect(TABLE1_CONSENSUS_PROPOSITIONS).toHaveLength(20)
      expect(TABLE1_CONSENSUS_PROPOSITIONS[0]?.agreePercent).toBe(93)
      expect(TABLE1_CONSENSUS_PROPOSITIONS[19]?.agreePercent).toBe(78)
    })
  })
})
