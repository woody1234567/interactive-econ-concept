// Pure TypeScript financial economics models for Chapter 27: The Basic Tools of Finance

export interface TimeSeriesPoint {
  year: number
  value: number
}

export interface CoinFlipGambleResult {
  currentWealth: number
  betAmount: number
  winProb: number
  wealthWin: number
  wealthLose: number
  utilityCurrent: number
  utilityWin: number
  utilityLose: number
  utilityGain: number
  utilityLoss: number
  expectedWealth: number
  expectedUtility: number
  certaintyEquivalent: number
  willAccept: boolean
}

export interface TwoOutcomeGambleResult {
  sureAmount: number
  lowOutcome: number
  highOutcome: number
  highProb: number
  lowProb: number
  sureUtility: number
  expectedPrize: number
  expectedUtility: number
  certaintyEquivalent: number
  preferSureOption: boolean
}

export interface DiversificationPoint {
  numStocks: number
  totalRisk: number
  marketRisk: number
  firmSpecificRisk: number
}

export interface RiskReturnAllocation {
  stockSharePercent: number
  safeSharePercent: number
  expectedReturn: number
  stdDev: number
  range95Low: number
  range95High: number
}

export interface DividendCashFlowItem {
  year: number
  dividend: number
  presentValue: number
}

export interface StockValuationResult {
  dividendCashFlows: DividendCashFlowItem[]
  totalDividendsPv: number
  salePricePv: number
  intrinsicValue: number
}

export type ValuationStatus = 'undervalued' | 'fairly-valued' | 'overvalued'

export interface FundComparisonResult {
  indexFinal: number
  activeFinal: number
  wealthGap: number
  indexSeries: TimeSeriesPoint[]
  activeSeries: TimeSeriesPoint[]
}

export interface RandomWalkPoint {
  step: number
  price: number
  pctChange: number
}

/**
 * Future value of a present sum with annual compounding: PV * (1 + r)^N
 */
export function calcFutureValue(presentValue: number, rate: number, years: number): number {
  return presentValue * Math.pow(1 + rate, years)
}

/**
 * Present value of a future sum with annual discounting: FV / (1 + r)^N
 */
export function calcPresentValue(futureValue: number, rate: number, years: number): number {
  return futureValue / Math.pow(1 + rate, years)
}

/**
 * Present value of an ordinary annuity paying `annualPayment` at the end of each year for `years`.
 */
export function calcAnnuityPresentValue(
  annualPayment: number,
  rate: number,
  years: number
): number {
  if (years <= 0) return 0
  if (Math.abs(rate) < 1e-10) {
    return annualPayment * years
  }
  return annualPayment * ((1 - Math.pow(1 + rate, -years)) / rate)
}

/**
 * Break-even interest rate (IRR) where PV(futurePayoff) equals costToday.
 */
export function calcBreakEvenRate(costToday: number, futurePayoff: number, years: number): number {
  if (costToday <= 0 || futurePayoff <= 0 || years <= 0) return 0
  return Math.pow(futurePayoff / costToday, 1 / years) - 1
}

/**
 * Rule of 70: approximate years to double given annual growth rate in percentage points (e.g., 7 for 7%).
 */
export function calcRuleOf70Years(growthRatePercent: number): number {
  if (growthRatePercent <= 0) return Infinity
  return 70 / growthRatePercent
}

/**
 * Approximate future value using the Rule of 70 doubling count.
 */
export function calcRuleOf70FutureValue(
  initialValue: number,
  growthRatePercent: number,
  years: number
): number {
  if (growthRatePercent <= 0 || years <= 0) return initialValue
  const doublings = years / calcRuleOf70Years(growthRatePercent)
  return initialValue * Math.pow(2, doublings)
}

/**
 * Generate a compounding growth time series from year 0 to `years`.
 */
export function generateGrowthSeries(
  initialValue: number,
  rate: number,
  years: number,
  step = 1
): TimeSeriesPoint[] {
  const points: TimeSeriesPoint[] = []
  const safeStep = Math.max(1, step)
  for (let y = 0; y <= years; y += safeStep) {
    points.push({ year: y, value: calcFutureValue(initialValue, rate, y) })
  }
  if (points[points.length - 1]?.year !== years) {
    points.push({ year: years, value: calcFutureValue(initialValue, rate, years) })
  }
  return points
}

/**
 * Concave utility function U(W) = sqrt(W), exhibiting diminishing marginal utility of wealth.
 */
export function calcSqrtUtility(wealth: number): number {
  return Math.sqrt(Math.max(0, wealth))
}

/**
 * Evaluate a symmetric +/- betAmount gamble with win probability `winProb`.
 */
export function evaluateCoinFlipGamble(
  currentWealth: number,
  betAmount: number,
  winProb = 0.5
): CoinFlipGambleResult {
  const clampedBet = Math.min(Math.max(0, betAmount), currentWealth)
  const wealthWin = currentWealth + clampedBet
  const wealthLose = currentWealth - clampedBet
  const utilityCurrent = calcSqrtUtility(currentWealth)
  const utilityWin = calcSqrtUtility(wealthWin)
  const utilityLose = calcSqrtUtility(wealthLose)
  const utilityGain = utilityWin - utilityCurrent
  const utilityLoss = utilityCurrent - utilityLose
  const expectedWealth = winProb * wealthWin + (1 - winProb) * wealthLose
  const expectedUtility = winProb * utilityWin + (1 - winProb) * utilityLose
  const certaintyEquivalent = expectedUtility * expectedUtility

  return {
    currentWealth,
    betAmount: clampedBet,
    winProb,
    wealthWin,
    wealthLose,
    utilityCurrent,
    utilityWin,
    utilityLose,
    utilityGain,
    utilityLoss,
    expectedWealth,
    expectedUtility,
    certaintyEquivalent,
    willAccept: expectedUtility > utilityCurrent + 1e-9
  }
}

/**
 * Evaluate a sure prize vs. a two-outcome lottery under U(W) = sqrt(W).
 */
export function evaluateTwoOutcomeGamble(
  sureAmount: number,
  lowOutcome: number,
  highOutcome: number,
  highProb: number
): TwoOutcomeGambleResult {
  const clampedHighProb = Math.min(1, Math.max(0, highProb))
  const lowProb = 1 - clampedHighProb
  const sureUtility = calcSqrtUtility(sureAmount)
  const expectedPrize = lowProb * lowOutcome + clampedHighProb * highOutcome
  const expectedUtility = lowProb * calcSqrtUtility(lowOutcome) + clampedHighProb * calcSqrtUtility(highOutcome)
  const certaintyEquivalent = expectedUtility * expectedUtility

  return {
    sureAmount,
    lowOutcome,
    highOutcome,
    highProb: clampedHighProb,
    lowProb,
    sureUtility,
    expectedPrize,
    expectedUtility,
    certaintyEquivalent,
    preferSureOption: sureUtility >= expectedUtility
  }
}

/**
 * Equal-weighted stock portfolio standard deviation (%) as a function of number of stocks N.
 * Uses classic variance decomposition: sqrt(marketRisk^2 + (singleStockRisk^2 - marketRisk^2) / N).
 */
export function calcPortfolioStdDev(
  numStocks: number,
  marketRisk = 20,
  singleStockRisk = 49
): DiversificationPoint {
  const n = Math.max(1, Math.round(numStocks))
  const marketVar = marketRisk * marketRisk
  const idiosyncraticVar = Math.max(0, singleStockRisk * singleStockRisk - marketVar)
  const totalRisk = Math.sqrt(marketVar + idiosyncraticVar / n)
  return {
    numStocks: n,
    totalRisk,
    marketRisk,
    firmSpecificRisk: Math.max(0, totalRisk - marketRisk)
  }
}

/**
 * Linear risk-return trade-off between a diversified stock portfolio and a risk-free asset.
 */
export function calcRiskReturnAllocation(
  stockSharePercent: number,
  stockReturn = 8,
  stockStdDev = 20,
  safeReturn = 3
): RiskReturnAllocation {
  const clampedShare = Math.min(100, Math.max(0, stockSharePercent))
  const w = clampedShare / 100
  const expectedReturn = w * stockReturn + (1 - w) * safeReturn
  const stdDev = w * stockStdDev
  return {
    stockSharePercent: clampedShare,
    safeSharePercent: 100 - clampedShare,
    expectedReturn,
    stdDev,
    range95Low: expectedReturn - 2 * stdDev,
    range95High: expectedReturn + 2 * stdDev
  }
}

/**
 * Fundamental valuation of a stock: PV of annual dividend stream + PV of expected final sale price.
 */
export function calcStockIntrinsicValue(
  annualDividend: number,
  years: number,
  expectedSalePrice: number,
  discountRate: number
): StockValuationResult {
  const safeYears = Math.max(1, Math.round(years))
  const dividendCashFlows: DividendCashFlowItem[] = []
  let totalDividendsPv = 0

  for (let t = 1; t <= safeYears; t++) {
    const pv = calcPresentValue(annualDividend, discountRate, t)
    dividendCashFlows.push({ year: t, dividend: annualDividend, presentValue: pv })
    totalDividendsPv += pv
  }

  const salePricePv = calcPresentValue(expectedSalePrice, discountRate, safeYears)
  return {
    dividendCashFlows,
    totalDividendsPv,
    salePricePv,
    intrinsicValue: totalDividendsPv + salePricePv
  }
}

/**
 * Classify whether a stock's market price is undervalued, fairly valued, or overvalued relative to intrinsic value.
 */
export function classifyStockValuation(
  marketPrice: number,
  intrinsicValue: number,
  toleranceRatio = 0.015
): ValuationStatus {
  if (intrinsicValue <= 0) return 'overvalued'
  const diffRatio = (marketPrice - intrinsicValue) / intrinsicValue
  if (diffRatio < -toleranceRatio) return 'undervalued'
  if (diffRatio > toleranceRatio) return 'overvalued'
  return 'fairly-valued'
}

/**
 * Expected number of managers flipping all heads by pure chance over `numYears`.
 */
export function calcExpectedCoinFlipStreaks(numManagers: number, numYears: number): number {
  if (numManagers <= 0 || numYears < 0) return 0
  return numManagers * Math.pow(0.5, numYears)
}

/**
 * Compare long-run wealth accumulation of an index fund vs. an actively managed fund with fee/trading drag.
 */
export function calcActiveVsIndexGrowth(
  initialInvestment: number,
  years: number,
  indexReturn = 0.08,
  feeDrag = 0.0121
): FundComparisonResult {
  const activeReturn = indexReturn - feeDrag
  const indexSeries = generateGrowthSeries(initialInvestment, indexReturn, years, 1)
  const activeSeries = generateGrowthSeries(initialInvestment, activeReturn, years, 1)
  const indexFinal = indexSeries[indexSeries.length - 1]?.value ?? initialInvestment
  const activeFinal = activeSeries[activeSeries.length - 1]?.value ?? initialInvestment
  return {
    indexFinal,
    activeFinal,
    wealthGap: indexFinal - activeFinal,
    indexSeries,
    activeSeries
  }
}

/**
 * Deterministic seeded random walk generator for illustrating unpredictable stock price movements.
 */
export function generateRandomWalk(
  startPrice: number,
  steps: number,
  seed = 42,
  volatility = 0.06
): RandomWalkPoint[] {
  const points: RandomWalkPoint[] = [{ step: 0, price: startPrice, pctChange: 0 }]
  let state = (Math.abs(Math.round(seed)) % 2147483647) || 1
  const nextRand = () => {
    state = (state * 48271) % 2147483647
    return state / 2147483647
  }

  let current = startPrice
  for (let i = 1; i <= steps; i++) {
    // Approximate centered shock in [-1, 1] using sum of 3 uniforms
    const shock = (nextRand() + nextRand() + nextRand() - 1.5) * 1.15
    const pctChange = shock * volatility
    current = Math.max(5, current * (1 + pctChange))
    points.push({
      step: i,
      price: Number(current.toFixed(2)),
      pctChange: Number((pctChange * 100).toFixed(2))
    })
  }
  return points
}
