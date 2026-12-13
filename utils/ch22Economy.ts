// Chapter 22: Frontiers of Microeconomics — Pure Economic & Behavioral Models

// ============================================================
// 1. Asymmetric Information: Moral Hazard (Principal-Agent)
// ============================================================

export interface MoralHazardParams {
  marketWage: number       // Equilibrium outside wage (e.g. $2,000)
  efficiencyPremium: number // Extra wage above market equilibrium ($0 - $800)
  delayedBonus: number     // Year-end / deferred bonus lost if fired ($0 - $1,000)
  monitoringProb: number   // Probability of catching shirking (0.05 - 0.80)
  effortCost: number       // Disutility of working hard (e.g. $300)
}

export interface MoralHazardResult {
  totalWage: number
  workUtility: number
  shirkExpectedUtility: number
  netWorkIncentive: number
  willWork: boolean
  penaltyIfCaught: number
  expectedPenalty: number
  monitoringCost: number
  firmExpectedProfit: number
}

export const DEFAULT_MORAL_HAZARD_PARAMS: MoralHazardParams = {
  marketWage: 2000,
  efficiencyPremium: 200,
  delayedBonus: 300,
  monitoringProb: 0.4,
  effortCost: 300
}

export function evaluateMoralHazard(params: MoralHazardParams): MoralHazardResult {
  const { marketWage, efficiencyPremium, delayedBonus, monitoringProb, effortCost } = params
  const p = Math.min(1, Math.max(0, monitoringProb))
  const totalWage = marketWage + efficiencyPremium
  const totalComp = totalWage + delayedBonus

  // If worker exerts effort, they receive totalComp minus effort disutility
  const workUtility = totalComp - effortCost

  // If worker shirks, with probability (1 - p) they keep totalComp;
  // with probability p they are caught, fired, and earn only outside marketWage.
  const shirkExpectedUtility = (1 - p) * totalComp + p * marketWage

  const penaltyIfCaught = efficiencyPremium + delayedBonus
  const expectedPenalty = p * penaltyIfCaught
  const netWorkIncentive = workUtility - shirkExpectedUtility // equals expectedPenalty - effortCost
  const willWork = netWorkIncentive >= 0

  // Firm economics: diligent worker produces $3,600 value; shirking worker produces $2,100
  const monitoringCost = Math.round(600 * p * p)
  const revenue = willWork ? 3600 : 2100
  const expectedWageBill = willWork ? totalComp : (1 - p) * totalComp + p * marketWage
  const firmExpectedProfit = Math.round(revenue - expectedWageBill - monitoringCost)

  return {
    totalWage,
    workUtility: Math.round(workUtility),
    shirkExpectedUtility: Math.round(shirkExpectedUtility),
    netWorkIncentive: Math.round(netWorkIncentive),
    willWork,
    penaltyIfCaught,
    expectedPenalty: Math.round(expectedPenalty),
    monitoringCost,
    firmExpectedProfit
  }
}

// ============================================================
// 2. Asymmetric Information: Adverse Selection (Lemons Market)
// ============================================================

export interface LemonsMarketParams {
  peachShare: number     // Fraction of good cars (0 - 1)
  peachSellerMin: number // Minimum price peach owner accepts (e.g. $10,000)
  peachBuyerMax: number  // Buyer valuation of a peach (e.g. $12,000)
  lemonSellerMin: number // Minimum price lemon owner accepts (e.g. $4,000)
  lemonBuyerMax: number  // Buyer valuation of a lemon (e.g. $5,000)
}

export interface LemonsMarketResult {
  expectedBuyerValue: number
  criticalPeachShare: number
  peachesStayInMarket: boolean
  marketState: 'pooling' | 'lemons-only'
  equilibriumPrice: number
}

export const DEFAULT_LEMONS_PARAMS: LemonsMarketParams = {
  peachShare: 0.5,
  peachSellerMin: 10000,
  peachBuyerMax: 12000,
  lemonSellerMin: 4000,
  lemonBuyerMax: 5000
}

export function evaluateLemonsMarket(params: LemonsMarketParams): LemonsMarketResult {
  const { peachShare, peachSellerMin, peachBuyerMax, lemonSellerMin, lemonBuyerMax } = params
  const q = Math.min(1, Math.max(0, peachShare))
  const expectedBuyerValue = Math.round(q * peachBuyerMax + (1 - q) * lemonBuyerMax)

  const spread = peachBuyerMax - lemonBuyerMax
  const criticalPeachShare =
    spread > 0 ? Math.min(1, Math.max(0, (peachSellerMin - lemonBuyerMax) / spread)) : 1

  const peachesStayInMarket = expectedBuyerValue >= peachSellerMin
  const marketState = peachesStayInMarket ? 'pooling' : 'lemons-only'
  const equilibriumPrice = peachesStayInMarket
    ? expectedBuyerValue
    : Math.round((lemonSellerMin + lemonBuyerMax) / 2)

  return {
    expectedBuyerValue,
    criticalPeachShare,
    peachesStayInMarket,
    marketState,
    equilibriumPrice
  }
}

export interface InsuranceTier {
  label: string
  share: number       // Fraction of population
  expectedCost: number
  maxWtp: number      // Risk-adjusted willingness to pay
}

export const HEALTH_INSURANCE_TIERS: InsuranceTier[] = [
  { label: '低風險健康族群', share: 0.5, expectedCost: 2200, maxWtp: 2900 },
  { label: '中風險一般族群', share: 0.3, expectedCost: 5200, maxWtp: 6200 },
  { label: '高風險病史族群', share: 0.2, expectedCost: 10500, maxWtp: 11800 }
]

export interface HealthPoolResult {
  enrolledTiers: InsuranceTier[]
  enrolledShare: number
  avgMedicalCost: number
  profitPerEnrollee: number
  isSustainable: boolean
}

export function evaluateHealthInsurancePool(premium: number): HealthPoolResult {
  const enrolledTiers = HEALTH_INSURANCE_TIERS.filter((t) => t.maxWtp >= premium)
  const enrolledShare = enrolledTiers.reduce((acc, t) => acc + t.share, 0)

  if (enrolledShare === 0) {
    return {
      enrolledTiers: [],
      enrolledShare: 0,
      avgMedicalCost: 0,
      profitPerEnrollee: 0,
      isSustainable: false
    }
  }

  const avgMedicalCost = Math.round(
    enrolledTiers.reduce((acc, t) => acc + t.share * t.expectedCost, 0) / enrolledShare
  )
  const profitPerEnrollee = premium - avgMedicalCost

  return {
    enrolledTiers,
    enrolledShare,
    avgMedicalCost,
    profitPerEnrollee,
    isSustainable: profitPerEnrollee >= 0
  }
}

// ============================================================
// 3. Asymmetric Information: Screening (Auto Insurance Menu)
// ============================================================

export interface ScreeningParams {
  fullCoveragePremium: number // High-premium, $0 deductible plan (e.g. $1,200)
  deductiblePremium: number   // Low-premium plan with deductible (e.g. $1,050)
  deductibleAmount: number    // Deductible paid if accident occurs (e.g. $1,000)
  safeAccidentProb: number    // Default 0.05
  riskyAccidentProb: number   // Default 0.25
}

export interface ScreeningResult {
  safeCostFull: number
  safeCostDeductible: number
  safeChoice: 'full' | 'deductible'
  riskyCostFull: number
  riskyCostDeductible: number
  riskyChoice: 'full' | 'deductible'
  isSeparating: boolean
  minSeparatingDeductible: number
  maxSeparatingDeductible: number
}

export const DEFAULT_SCREENING_PARAMS: ScreeningParams = {
  fullCoveragePremium: 1200,
  deductiblePremium: 1050,
  deductibleAmount: 1000,
  safeAccidentProb: 0.05,
  riskyAccidentProb: 0.25
}

export function evaluateInsuranceScreening(params: ScreeningParams): ScreeningResult {
  const {
    fullCoveragePremium,
    deductiblePremium,
    deductibleAmount,
    safeAccidentProb,
    riskyAccidentProb
  } = params

  const safeCostFull = fullCoveragePremium
  const safeCostDeductible = Math.round(deductiblePremium + safeAccidentProb * deductibleAmount)
  const safeChoice: 'full' | 'deductible' =
    safeCostDeductible < safeCostFull ? 'deductible' : 'full'

  const riskyCostFull = fullCoveragePremium
  const riskyCostDeductible = Math.round(deductiblePremium + riskyAccidentProb * deductibleAmount)
  const riskyChoice: 'full' | 'deductible' =
    riskyCostDeductible < riskyCostFull ? 'deductible' : 'full'

  const premiumDiff = Math.max(0, fullCoveragePremium - deductiblePremium)
  const minSeparatingDeductible = Math.round(premiumDiff / riskyAccidentProb)
  const maxSeparatingDeductible = Math.round(premiumDiff / safeAccidentProb)

  const isSeparating = safeChoice === 'deductible' && riskyChoice === 'full'

  return {
    safeCostFull,
    safeCostDeductible,
    safeChoice,
    riskyCostFull,
    riskyCostDeductible,
    riskyChoice,
    isSeparating,
    minSeparatingDeductible,
    maxSeparatingDeductible
  }
}

// ============================================================
// 4. Political Economy: Condorcet Paradox & Borda Count
// ============================================================

export type VotingOption = 'A' | 'B' | 'C'

export interface VoterGroup {
  id: string
  label: string
  share: number // Percentage (e.g. 35, 45, 20)
  ranking: VotingOption[] // Best to worst
}

export const DEFAULT_CONDORCET_GROUPS: VoterGroup[] = [
  { id: 'type1', label: '第一類選民', share: 35, ranking: ['A', 'B', 'C'] },
  { id: 'type2', label: '第二類選民', share: 45, ranking: ['B', 'C', 'A'] },
  { id: 'type3', label: '第三類選民', share: 20, ranking: ['C', 'A', 'B'] }
]

export interface PairwiseResult {
  option1: VotingOption
  option2: VotingOption
  votes1: number
  votes2: number
  winner: VotingOption | 'tie'
}

export function computePairwiseMatchup(
  groups: VoterGroup[],
  option1: VotingOption,
  option2: VotingOption
): PairwiseResult {
  let votes1 = 0
  let votes2 = 0

  for (const g of groups) {
    const idx1 = g.ranking.indexOf(option1)
    const idx2 = g.ranking.indexOf(option2)
    if (idx1 < idx2) {
      votes1 += g.share
    } else if (idx2 < idx1) {
      votes2 += g.share
    }
  }

  const winner: VotingOption | 'tie' =
    votes1 > votes2 ? option1 : votes2 > votes1 ? option2 : 'tie'

  return { option1, option2, votes1, votes2, winner }
}

export interface CondorcetAnalysis {
  ab: PairwiseResult
  bc: PairwiseResult
  ca: PairwiseResult
  hasCycle: boolean
  condorcetWinner: VotingOption | null
}

export function analyzeCondorcet(groups: VoterGroup[]): CondorcetAnalysis {
  const ab = computePairwiseMatchup(groups, 'A', 'B')
  const bc = computePairwiseMatchup(groups, 'B', 'C')
  const ca = computePairwiseMatchup(groups, 'C', 'A')

  const wins: Record<VotingOption, number> = { A: 0, B: 0, C: 0 }
  if (ab.winner !== 'tie') wins[ab.winner]++
  if (bc.winner !== 'tie') wins[bc.winner]++
  if (ca.winner !== 'tie') wins[ca.winner]++

  const condorcetWinner =
    (['A', 'B', 'C'] as VotingOption[]).find((opt) => wins[opt] === 2) ?? null

  const hasCycle =
    (ab.winner === 'A' && bc.winner === 'B' && ca.winner === 'C') ||
    (ab.winner === 'B' && bc.winner === 'C' && ca.winner === 'A')

  return { ab, bc, ca, hasCycle, condorcetWinner }
}

export interface AgendaResult {
  round1Pair: [VotingOption, VotingOption]
  round1Winner: VotingOption | 'tie'
  round2Challenger: VotingOption
  finalWinner: VotingOption | 'tie'
}

export function simulateAgendaVoting(
  groups: VoterGroup[],
  round1Pair: [VotingOption, VotingOption],
  round2Challenger: VotingOption
): AgendaResult {
  const r1 = computePairwiseMatchup(groups, round1Pair[0], round1Pair[1])
  if (r1.winner === 'tie') {
    return {
      round1Pair,
      round1Winner: 'tie',
      round2Challenger,
      finalWinner: 'tie'
    }
  }
  const r2 = computePairwiseMatchup(groups, r1.winner, round2Challenger)
  return {
    round1Pair,
    round1Winner: r1.winner,
    round2Challenger,
    finalWinner: r2.winner
  }
}

export interface BordaResult {
  scores: Record<string, number>
  ranking: { option: VotingOption; score: number }[]
  winner: VotingOption
}

export function computeBordaCount(
  groups: VoterGroup[],
  activeOptions: VotingOption[] = ['A', 'B', 'C']
): BordaResult {
  const scores: Record<string, number> = {}
  for (const opt of activeOptions) {
    scores[opt] = 0
  }

  const n = activeOptions.length
  for (const g of groups) {
    const filtered = g.ranking.filter((opt) => activeOptions.includes(opt))
    filtered.forEach((opt, idx) => {
      const points = n - idx
      scores[opt] += g.share * points
    })
  }

  const ranking = activeOptions
    .map((option) => ({ option, score: scores[option] }))
    .sort((a, b) => b.score - a.score)

  return {
    scores,
    ranking,
    winner: ranking[0].option
  }
}

// ============================================================
// 5. Political Economy: Median Voter Theorem
// ============================================================

export interface BudgetBucket {
  value: number
  label: string
  voters: number
}

export const DEFAULT_MEDIAN_VOTER_BUCKETS: BudgetBucket[] = [
  { value: 0, label: '$0', voters: 25 },
  { value: 5, label: '$50億', voters: 15 },
  { value: 10, label: '$100億', voters: 20 },
  { value: 15, label: '$150億', voters: 35 },
  { value: 20, label: '$200億', voters: 5 }
]

export interface MedianVoterStats {
  totalVoters: number
  median: number
  mean: number
  mode: number
}

export function computeMedianVoterStats(buckets: BudgetBucket[]): MedianVoterStats {
  const sorted = [...buckets].sort((a, b) => a.value - b.value)
  const totalVoters = sorted.reduce((sum, b) => sum + b.voters, 0)

  if (totalVoters === 0) {
    return { totalVoters: 0, median: 0, mean: 0, mode: 0 }
  }

  // Mean
  const weightedSum = sorted.reduce((sum, b) => sum + b.value * b.voters, 0)
  const mean = Number((weightedSum / totalVoters).toFixed(2))

  // Mode
  let modeBucket = sorted[0]
  for (const b of sorted) {
    if (b.voters > modeBucket.voters) modeBucket = b
  }

  // Median: position at (totalVoters + 1) / 2
  const lowerPos = Math.ceil(totalVoters / 2)
  const upperPos = Math.floor(totalVoters / 2) + 1
  let cumulative = 0
  let lowerVal = sorted[0].value
  let upperVal = sorted[0].value
  let foundLower = false
  let foundUpper = false

  for (const b of sorted) {
    cumulative += b.voters
    if (!foundLower && cumulative >= lowerPos) {
      lowerVal = b.value
      foundLower = true
    }
    if (!foundUpper && cumulative >= upperPos) {
      upperVal = b.value
      foundUpper = true
    }
  }
  const median = totalVoters % 2 === 1 ? lowerVal : Number(((lowerVal + upperVal) / 2).toFixed(2))

  return {
    totalVoters,
    median,
    mean,
    mode: modeBucket.value
  }
}

export interface TwoPartyRaceResult {
  votesA: number
  votesB: number
  shareA: number
  shareB: number
  winner: 'A' | 'B' | 'tie'
}

export function simulateTwoPartyRace(
  buckets: BudgetBucket[],
  partyAPos: number,
  partyBPos: number
): TwoPartyRaceResult {
  let votesA = 0
  let votesB = 0
  const total = buckets.reduce((sum, b) => sum + b.voters, 0)

  for (const b of buckets) {
    const distA = Math.abs(b.value - partyAPos)
    const distB = Math.abs(b.value - partyBPos)
    if (distA < distB) {
      votesA += b.voters
    } else if (distB < distA) {
      votesB += b.voters
    } else {
      votesA += b.voters / 2
      votesB += b.voters / 2
    }
  }

  const shareA = total > 0 ? Number(((votesA / total) * 100).toFixed(1)) : 0
  const shareB = total > 0 ? Number(((votesB / total) * 100).toFixed(1)) : 0
  const winner: 'A' | 'B' | 'tie' =
    votesA > votesB ? 'A' : votesB > votesA ? 'B' : 'tie'

  return { votesA, votesB, shareA, shareB, winner }
}

// ============================================================
// 6. Behavioral Economics: Left-Digit Bias & Vivid Observation
// ============================================================

/**
 * Used car auction price model illustrating Left-Digit Bias on odometer readings:
 * - Smooth mileage depreciation: $10 per 1,000 miles
 * - Left-digit cliff drop: extra $200 drop at every 10,000-mile boundary
 *   (So 78k -> 79k drops $10, while 79k -> 80k drops $210!)
 */
export function computeOdometerCarPrice(miles: number): {
  price: number
  leftDigit: number
  smoothPrice: number
  cliffPenalty: number
} {
  const clamped = Math.max(70000, Math.min(95000, miles))
  const thousandsOver70 = (clamped - 70000) / 1000
  const leftDigit = Math.floor(clamped / 10000)
  const cliffCrossings = Math.max(0, leftDigit - 7)

  const basePrice = 12000
  const smoothPrice = Math.round(basePrice - thousandsOver70 * 10)
  const cliffPenalty = cliffCrossings * 200
  const price = smoothPrice - cliffPenalty

  return { price, leftDigit, smoothPrice, cliffPenalty }
}

export function computeVividSampleBias(
  surveySize: number,
  surveyReliabilityPct: number,
  friendMentalWeight: number
): {
  rationalReliabilityPct: number
  biasedReliabilityPct: number
  gapPct: number
} {
  const goodCount = surveySize * (surveyReliabilityPct / 100)
  const rationalReliabilityPct = Number(((goodCount / (surveySize + 1)) * 100).toFixed(2))
  const biasedReliabilityPct = Number(
    ((goodCount / (surveySize + Math.max(1, friendMentalWeight))) * 100).toFixed(2)
  )
  const gapPct = Number((rationalReliabilityPct - biasedReliabilityPct).toFixed(2))

  return { rationalReliabilityPct, biasedReliabilityPct, gapPct }
}

// ============================================================
// 7. Behavioral Economics: Ultimatum Game & Time Inconsistency
// ============================================================

export interface UltimatumOutcome {
  offerToB: number
  keepForA: number
  acceptanceProb: number // 0 - 1
  expectedPayoffA: number
  expectedPayoffB: number
  fairnessLabel: string
}

export function evaluateUltimatumOffer(offerToB: number, totalPie = 100): UltimatumOutcome {
  const clamped = Math.max(0, Math.min(totalPie, offerToB))
  const keepForA = totalPie - clamped

  // Smooth logistic curve calibrated to behavioral experiments:
  // $1 -> ~3%, $20 -> ~40%, $30 -> ~77%, $40 -> ~94%, $50 -> ~99%
  const acceptanceProb =
    clamped <= 0 ? 0 : Number((1 / (1 + Math.exp(-0.16 * (clamped - 22.5)))).toFixed(4))

  const expectedPayoffA = Number((keepForA * acceptanceProb).toFixed(1))
  const expectedPayoffB = Number((clamped * acceptanceProb).toFixed(1))

  let fairnessLabel = '極度不公（高機率遭拒絕）'
  if (clamped >= 45) fairnessLabel = '高度公平（幾乎必被接受）'
  else if (clamped >= 30) fairnessLabel = '可接受範圍（實務最常見出價）'
  else if (clamped >= 18) fairnessLabel = '偏不公平（拒絕風險偏高）'

  return {
    offerToB: clamped,
    keepForA,
    acceptanceProb,
    expectedPayoffA,
    expectedPayoffB,
    fairnessLabel
  }
}

export interface TimeInconsistencyResult {
  todayCostA: number       // 50 min today
  todayCostB: number       // 60 min tomorrow (discounted)
  todayChoice: 'now' | 'tomorrow'
  futureCostA: number      // 50 min in 90 days (discounted)
  futureCostB: number      // 60 min in 91 days (discounted)
  futureChoice: 'day90' | 'day91'
  isTimeInconsistent: boolean
}

export function evaluateTimeInconsistency(beta: number, delta = 0.99): TimeInconsistencyResult {
  const b = Math.max(0.4, Math.min(1, beta))
  const todayCostA = 50
  const todayCostB = Number((b * delta * 60).toFixed(2))
  const todayChoice: 'now' | 'tomorrow' = todayCostB < todayCostA ? 'tomorrow' : 'now'

  const discount90 = Math.pow(delta, 90)
  const discount91 = Math.pow(delta, 91)
  const futureCostA = Number((b * discount90 * 50).toFixed(2))
  const futureCostB = Number((b * discount91 * 60).toFixed(2))
  const futureChoice: 'day90' | 'day91' = futureCostA <= futureCostB ? 'day90' : 'day91'

  const isTimeInconsistent = todayChoice === 'tomorrow' && futureChoice === 'day90'

  return {
    todayCostA,
    todayCostB,
    todayChoice,
    futureCostA,
    futureCostB,
    futureChoice,
    isTimeInconsistent
  }
}

export function computeRetirementProjection(
  monthlySaving: number,
  annualReturn = 0.06,
  years = 30
): number {
  const r = annualReturn / 12
  const n = years * 12
  if (r === 0) return Math.round(monthlySaving * n)
  return Math.round(monthlySaving * ((Math.pow(1 + r, n) - 1) / r))
}
