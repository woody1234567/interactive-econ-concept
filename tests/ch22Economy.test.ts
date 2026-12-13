import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CONDORCET_GROUPS,
  DEFAULT_LEMONS_PARAMS,
  DEFAULT_MEDIAN_VOTER_BUCKETS,
  DEFAULT_MORAL_HAZARD_PARAMS,
  DEFAULT_SCREENING_PARAMS,
  analyzeCondorcet,
  computeBordaCount,
  computeMedianVoterStats,
  computeOdometerCarPrice,
  computeRetirementProjection,
  computeVividSampleBias,
  evaluateHealthInsurancePool,
  evaluateInsuranceScreening,
  evaluateLemonsMarket,
  evaluateMoralHazard,
  evaluateTimeInconsistency,
  evaluateUltimatumOffer,
  simulateAgendaVoting,
  simulateTwoPartyRace
} from '../utils/ch22Economy'

describe('Chapter 22: Frontiers of Microeconomics models', () => {
  describe('1. Moral Hazard (Principal-Agent)', () => {
    it('induces shirking when expected penalty is below effort cost', () => {
      // Default: p=0.4, penalty = 200+300 = 500 -> expected penalty 200 < effortCost 300
      const res = evaluateMoralHazard(DEFAULT_MORAL_HAZARD_PARAMS)
      expect(res.expectedPenalty).toBe(200)
      expect(res.willWork).toBe(false)
      expect(res.netWorkIncentive).toBe(-100)
    })

    it('prevents shirking when monitoring, efficiency wage, or bonus is raised sufficiently', () => {
      const res = evaluateMoralHazard({
        ...DEFAULT_MORAL_HAZARD_PARAMS,
        efficiencyPremium: 400,
        delayedBonus: 400,
        monitoringProb: 0.5
      })
      // expectedPenalty = 0.5 * 800 = 400 >= 300
      expect(res.expectedPenalty).toBe(400)
      expect(res.willWork).toBe(true)
      expect(res.netWorkIncentive).toBe(100)
    })
  })

  describe('2. Adverse Selection (Lemons & Health Insurance)', () => {
    it('unravels to lemons-only when peach share is below critical threshold', () => {
      // Default 50% peaches -> E[V] = 0.5*12000 + 0.5*5000 = 8500 < 10000
      const res = evaluateLemonsMarket(DEFAULT_LEMONS_PARAMS)
      expect(res.expectedBuyerValue).toBe(8500)
      expect(res.peachesStayInMarket).toBe(false)
      expect(res.marketState).toBe('lemons-only')
      expect(res.criticalPeachShare).toBeCloseTo(5 / 7, 3)
    })

    it('preserves pooling market when peach share is high enough', () => {
      const res = evaluateLemonsMarket({ ...DEFAULT_LEMONS_PARAMS, peachShare: 0.8 })
      expect(res.expectedBuyerValue).toBe(10600)
      expect(res.peachesStayInMarket).toBe(true)
      expect(res.marketState).toBe('pooling')
    })

    it('demonstrates adverse selection spiral when health insurance raises premiums', () => {
      const lowPrem = evaluateHealthInsurancePool(2800)
      expect(lowPrem.enrolledShare).toBeCloseTo(1.0, 4)

      const midPrem = evaluateHealthInsurancePool(5500)
      expect(midPrem.enrolledShare).toBeCloseTo(0.5, 4)
      expect(midPrem.avgMedicalCost).toBeGreaterThan(lowPrem.avgMedicalCost)
      expect(midPrem.isSustainable).toBe(false)
    })
  })

  describe('3. Screening via Auto Insurance Deductibles', () => {
    it('separates safe and risky drivers under default textbook-style $1,000 deductible', () => {
      const res = evaluateInsuranceScreening(DEFAULT_SCREENING_PARAMS)
      // Safe: 1050 + 0.05*1000 = 1100 < 1200 -> deductible
      // Risky: 1050 + 0.25*1000 = 1300 > 1200 -> full
      expect(res.safeCostDeductible).toBe(1100)
      expect(res.riskyCostDeductible).toBe(1300)
      expect(res.safeChoice).toBe('deductible')
      expect(res.riskyChoice).toBe('full')
      expect(res.isSeparating).toBe(true)
    })

    it('fails to separate when deductible is too small', () => {
      const res = evaluateInsuranceScreening({
        ...DEFAULT_SCREENING_PARAMS,
        deductibleAmount: 400
      })
      // Risky: 1050 + 0.25*400 = 1150 < 1200 -> both pick deductible
      expect(res.riskyChoice).toBe('deductible')
      expect(res.isSeparating).toBe(false)
    })
  })

  describe('4. Condorcet Voting Paradox & Borda Count (Arrow IIA)', () => {
    it('reproduces the textbook Condorcet cycle (A > B > C > A)', () => {
      const analysis = analyzeCondorcet(DEFAULT_CONDORCET_GROUPS)
      expect(analysis.ab.winner).toBe('A')
      expect(analysis.ab.votes1).toBe(55)
      expect(analysis.bc.winner).toBe('B')
      expect(analysis.bc.votes1).toBe(80)
      expect(analysis.ca.winner).toBe('C')
      expect(analysis.ca.votes1).toBe(65)
      expect(analysis.hasCycle).toBe(true)
      expect(analysis.condorcetWinner).toBeNull()
    })

    it('shows agenda setting can produce any winner (A, B, or C)', () => {
      expect(simulateAgendaVoting(DEFAULT_CONDORCET_GROUPS, ['A', 'B'], 'C').finalWinner).toBe('C')
      expect(simulateAgendaVoting(DEFAULT_CONDORCET_GROUPS, ['B', 'C'], 'A').finalWinner).toBe('A')
      expect(simulateAgendaVoting(DEFAULT_CONDORCET_GROUPS, ['A', 'C'], 'B').finalWinner).toBe('B')
    })

    it('violates Independence of Irrelevant Alternatives under Borda count', () => {
      const fullBorda = computeBordaCount(DEFAULT_CONDORCET_GROUPS, ['A', 'B', 'C'])
      expect(fullBorda.scores.A).toBe(190)
      expect(fullBorda.scores.B).toBe(225)
      expect(fullBorda.scores.C).toBe(185)
      expect(fullBorda.winner).toBe('B')

      const withoutC = computeBordaCount(DEFAULT_CONDORCET_GROUPS, ['A', 'B'])
      expect(withoutC.scores.A).toBe(155)
      expect(withoutC.scores.B).toBe(145)
      expect(withoutC.winner).toBe('A')
    })
  })

  describe('5. Median Voter Theorem', () => {
    it('computes median ($10B), mean ($9B), and mode ($15B) for the 100-voter budget example', () => {
      const stats = computeMedianVoterStats(DEFAULT_MEDIAN_VOTER_BUCKETS)
      expect(stats.totalVoters).toBe(100)
      expect(stats.median).toBe(10)
      expect(stats.mean).toBe(9)
      expect(stats.mode).toBe(15)
    })

    it('shows median position ($10B) beats mode position ($15B) with 60% of the vote', () => {
      const race = simulateTwoPartyRace(DEFAULT_MEDIAN_VOTER_BUCKETS, 15, 10)
      expect(race.votesA).toBe(40)
      expect(race.votesB).toBe(60)
      expect(race.winner).toBe('B')
    })

    it('solves the school district student-teacher ratio Quick Quiz (11:1)', () => {
      const schoolBuckets = [
        { value: 9, label: '9:1', voters: 20 },
        { value: 10, label: '10:1', voters: 25 },
        { value: 11, label: '11:1', voters: 15 },
        { value: 12, label: '12:1', voters: 40 }
      ]
      expect(computeMedianVoterStats(schoolBuckets).median).toBe(11)
    })
  })

  describe('6. Behavioral Economics Models', () => {
    it('reproduces the left-digit bias odometer cliff ($10 drop vs $210 drop)', () => {
      const p78 = computeOdometerCarPrice(78000)
      const p79 = computeOdometerCarPrice(79000)
      const p80 = computeOdometerCarPrice(80000)

      expect(p78.price - p79.price).toBe(10)
      expect(p79.price - p80.price).toBe(210)
    })

    it('computes rational vs vivid-bias sample reliability update', () => {
      const res = computeVividSampleBias(1000, 90, 250)
      expect(res.rationalReliabilityPct).toBeCloseTo(89.91, 2)
      expect(res.biasedReliabilityPct).toBeCloseTo(72, 1)
      expect(res.gapPct).toBeGreaterThan(17)
    })

    it('predicts ultimatum game rejection of $1 offers and peak proposer payoff around $30-$40', () => {
      const offer1 = evaluateUltimatumOffer(1)
      const offer35 = evaluateUltimatumOffer(35)
      const offer50 = evaluateUltimatumOffer(50)

      expect(offer1.acceptanceProb).toBeLessThan(0.1)
      expect(offer35.expectedPayoffA).toBeGreaterThan(offer1.expectedPayoffA)
      expect(offer35.expectedPayoffA).toBeGreaterThan(offer50.expectedPayoffA)
    })

    it('demonstrates time inconsistency with present bias beta < 1 and consistency when beta = 1', () => {
      const biased = evaluateTimeInconsistency(0.75)
      expect(biased.todayChoice).toBe('tomorrow')
      expect(biased.futureChoice).toBe('day90')
      expect(biased.isTimeInconsistent).toBe(true)

      const rational = evaluateTimeInconsistency(1.0)
      expect(rational.todayChoice).toBe('now')
      expect(rational.futureChoice).toBe('day90')
      expect(rational.isTimeInconsistent).toBe(false)
    })

    it('computes 30-year retirement compounding accurately', () => {
      expect(computeRetirementProjection(500, 0.06, 30)).toBeGreaterThan(500000)
    })
  })
})
