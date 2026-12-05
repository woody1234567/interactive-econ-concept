/**
 * Pure economic models & numerical helpers for Chapter 1:
 * Ten Principles of Economics (Mankiw, Principles of Economics, pp. 3–18).
 */

export interface PieTradeoffResult {
  redistributionLevel: number
  pieSize: number // 0–100 index representing Efficiency
  equalityIndex: number // 0–100 index representing Equality
  sliceShares: [number, number, number, number] // % shares summing to 100
  sliceValues: [number, number, number, number] // actual slice sizes
}

/**
 * Models the Principle 1 trade-off between Efficiency (size of the economic pie)
 * and Equality (uniformity of slices) as redistribution intensity moves from 0 to 100.
 */
export function computeEfficiencyEqualityPie(redistributionLevel: number): PieTradeoffResult {
  const r = Math.max(0, Math.min(100, redistributionLevel))
  const t = r / 100

  // Efficiency shrinks nonlinearly due to distorted work incentives (deadweight loss)
  const pieSize = Number((100 - 38 * Math.pow(t, 1.45)).toFixed(1))

  // Equality rises smoothly with diminishing marginal gains
  const equalityIndex = Number((20 + 76 * Math.pow(t, 0.75)).toFixed(1))

  // Four income quartiles converge from unequal [48, 26, 16, 10] toward nearly equal [26, 25, 25, 24]
  const baseShares: [number, number, number, number] = [48, 26, 16, 10]
  const targetShares: [number, number, number, number] = [26, 25, 25, 24]

  const rawShares = baseShares.map((base, idx) =>
    Number((base + (targetShares[idx] - base) * t).toFixed(1))
  ) as [number, number, number, number]

  // Ensure shares sum cleanly to 100.0
  const sumFirstThree = rawShares[0] + rawShares[1] + rawShares[2]
  rawShares[3] = Number((100 - sumFirstThree).toFixed(1))

  const sliceValues = rawShares.map((share) =>
    Number(((pieSize * share) / 100).toFixed(1))
  ) as [number, number, number, number]

  return {
    redistributionLevel: r,
    pieSize,
    equalityIndex,
    sliceShares: rawShares,
    sliceValues
  }
}

export interface CollegeCostInput {
  tuition: number
  books: number
  collegeRoomBoard: number
  homeRoomBoard: number
  forgoneWages: number
}

export interface CollegeCostResult {
  accountingOutlay: number
  extraRoomBoard: number
  nonEconomicRoomBoard: number
  trueOpportunityCost: number
  forgoneWagesSharePct: number
}

export const DEFAULT_COLLEGE_INPUT: CollegeCostInput = {
  tuition: 18000,
  books: 1200,
  collegeRoomBoard: 12000,
  homeRoomBoard: 9000,
  forgoneWages: 32000
}

export const PRO_ATHLETE_COLLEGE_INPUT: CollegeCostInput = {
  tuition: 18000,
  books: 1200,
  collegeRoomBoard: 12000,
  homeRoomBoard: 9000,
  forgoneWages: 2000000
}

/**
 * Principle 2 (pp. 5–6): True opportunity cost of attending college.
 * Room & board is only an economic cost to the extent it exceeds living costs elsewhere,
 * while forgone wages are typically the single largest cost.
 */
export function computeCollegeOpportunityCost(input: CollegeCostInput): CollegeCostResult {
  const tuition = Math.max(0, input.tuition)
  const books = Math.max(0, input.books)
  const collegeRoomBoard = Math.max(0, input.collegeRoomBoard)
  const homeRoomBoard = Math.max(0, input.homeRoomBoard)
  const forgoneWages = Math.max(0, input.forgoneWages)

  const accountingOutlay = tuition + books + collegeRoomBoard
  const extraRoomBoard = Math.max(0, collegeRoomBoard - homeRoomBoard)
  const nonEconomicRoomBoard = collegeRoomBoard - extraRoomBoard
  const trueOpportunityCost = tuition + books + extraRoomBoard + forgoneWages
  const forgoneWagesSharePct =
    trueOpportunityCost > 0
      ? Number(((forgoneWages / trueOpportunityCost) * 100).toFixed(1))
      : 0

  return {
    accountingOutlay,
    extraRoomBoard,
    nonEconomicRoomBoard,
    trueOpportunityCost,
    forgoneWagesSharePct
  }
}

export interface CellPhoneInput {
  fixedMonthlyFee: number
  perMinuteRate: number
  baselineMinutes: number
  extraCallMinutes: number
  marginalBenefit: number
}

export interface CellPhoneResult {
  baselineMonthlyBill: number
  averageCostPerMinute: number
  averageCostForCall: number
  marginalCostForCall: number
  netMarginalGain: number
  shouldMakeCall: boolean
  averageCostTrapWouldMakeCall: boolean
}

/**
 * Principle 3 Textbook Example (p. 6):
 * $40/mo fixed fee + $0.50/min, 100 baseline minutes ($90 total -> $0.90/min AC).
 * A 10-minute call has MB = $7, AC = $9, MC = $5 -> rational to make the call.
 */
export const TEXTBOOK_CELLPHONE_INPUT: CellPhoneInput = {
  fixedMonthlyFee: 40,
  perMinuteRate: 0.5,
  baselineMinutes: 100,
  extraCallMinutes: 10,
  marginalBenefit: 7
}

export function evaluateCellPhoneCall(input: CellPhoneInput): CellPhoneResult {
  const fixedMonthlyFee = Math.max(0, input.fixedMonthlyFee)
  const perMinuteRate = Math.max(0, input.perMinuteRate)
  const baselineMinutes = Math.max(1, input.baselineMinutes)
  const extraCallMinutes = Math.max(1, input.extraCallMinutes)
  const marginalBenefit = Math.max(0, input.marginalBenefit)

  const baselineMonthlyBill = Number((fixedMonthlyFee + perMinuteRate * baselineMinutes).toFixed(2))
  const averageCostPerMinute = Number((baselineMonthlyBill / baselineMinutes).toFixed(2))
  const averageCostForCall = Number((averageCostPerMinute * extraCallMinutes).toFixed(2))
  const marginalCostForCall = Number((perMinuteRate * extraCallMinutes).toFixed(2))
  const netMarginalGain = Number((marginalBenefit - marginalCostForCall).toFixed(2))

  return {
    baselineMonthlyBill,
    averageCostPerMinute,
    averageCostForCall,
    marginalCostForCall,
    netMarginalGain,
    shouldMakeCall: marginalBenefit > marginalCostForCall,
    averageCostTrapWouldMakeCall: marginalBenefit > averageCostForCall
  }
}

export interface AirlineStandbyInput {
  totalFlightCost: number
  totalSeats: number
  emptySeats: number
  standbyOffer: number
  marginalCostPerPassenger: number
}

export interface AirlineStandbyResult {
  averageCostPerSeat: number
  shouldSellTicket: boolean
  profitChange: number
  belowAverageButProfitable: boolean
}

/**
 * Principle 3 Textbook Example (pp. 6–7):
 * 200-seat plane costs $100,000 ($500 AC/seat). 10 empty seats, standby pays $300,
 * MC is peanuts & soda (~$10). Rational airline sells the ticket (+$290 profit).
 */
export const TEXTBOOK_AIRLINE_INPUT: AirlineStandbyInput = {
  totalFlightCost: 100000,
  totalSeats: 200,
  emptySeats: 10,
  standbyOffer: 300,
  marginalCostPerPassenger: 10
}

export function evaluateStandbyTicket(input: AirlineStandbyInput): AirlineStandbyResult {
  const totalFlightCost = Math.max(0, input.totalFlightCost)
  const totalSeats = Math.max(1, input.totalSeats)
  const emptySeats = Math.max(0, Math.min(totalSeats, input.emptySeats))
  const standbyOffer = Math.max(0, input.standbyOffer)
  const marginalCostPerPassenger = Math.max(0, input.marginalCostPerPassenger)

  const averageCostPerSeat = Number((totalFlightCost / totalSeats).toFixed(2))
  const shouldSellTicket = emptySeats > 0 && standbyOffer > marginalCostPerPassenger
  const profitChange =
    emptySeats > 0 ? Number((standbyOffer - marginalCostPerPassenger).toFixed(2)) : 0
  const belowAverageButProfitable = shouldSellTicket && standbyOffer < averageCostPerSeat

  return {
    averageCostPerSeat,
    shouldSellTicket,
    profitChange,
    belowAverageButProfitable
  }
}

/**
 * Water-Diamond Paradox (p. 7): diminishing marginal benefit by current quantity held.
 */
export function computeWaterDiamondMB(waterCupsOwned: number, diamondsOwned: number) {
  const w = Math.max(0, waterCupsOwned)
  const d = Math.max(0, diamondsOwned)

  // First cup of water is priceless for survival, then drops rapidly as water is plentiful
  const waterMB = Number((120 / Math.pow(w + 1, 1.5)).toFixed(1))
  // Diamonds are rare (low quantity), so marginal benefit remains high
  const diamondMB = Number((500 / Math.pow(d + 1, 0.7)).toFixed(1))

  return { waterMB, diamondMB }
}

export interface CountryIncome2011 {
  id: string
  nameZh: string
  nameEn: string
  incomeUsd: number
}

/** Textbook 2011 average income comparison (p. 13) */
export const COUNTRY_INCOMES_2011: CountryIncome2011[] = [
  { id: 'us', nameZh: '美國', nameEn: 'United States', incomeUsd: 48000 },
  { id: 'mx', nameZh: '墨西哥', nameEn: 'Mexico', incomeUsd: 9000 },
  { id: 'cn', nameZh: '中國', nameEn: 'China', incomeUsd: 5000 },
  { id: 'ng', nameZh: '奈及利亞', nameEn: 'Nigeria', incomeUsd: 1200 }
]

export interface GrowthProjection {
  annualGrowthRatePct: number
  ruleOf70DoublingYears: number | null
  exactDoublingYears: number | null
  centuryMultiplier: number
  series: Array<{ year: number; indexValue: number }>
}

/**
 * Principle 8 (p. 13): Productivity growth compounds living standards.
 * Historically ~2%/yr in the US -> doubles every ~35 years, ~8x over a century.
 */
export function computeProductivityGrowth(
  annualGrowthRatePct: number,
  horizonYears = 100
): GrowthProjection {
  const rate = Math.max(0, annualGrowthRatePct)
  const r = rate / 100

  const ruleOf70DoublingYears = rate > 0 ? Number((70 / rate).toFixed(1)) : null
  const exactDoublingYears = rate > 0 ? Number((Math.log(2) / Math.log(1 + r)).toFixed(1)) : null
  const centuryMultiplier = Number(Math.pow(1 + r, horizonYears).toFixed(2))

  const series: Array<{ year: number; indexValue: number }> = []
  for (let y = 0; y <= horizonYears; y += 10) {
    series.push({
      year: y,
      indexValue: Number((100 * Math.pow(1 + r, y)).toFixed(1))
    })
  }

  return {
    annualGrowthRatePct: rate,
    ruleOf70DoublingYears,
    exactDoublingYears,
    centuryMultiplier,
    series
  }
}

export interface InflationProjection {
  annualInflationPct: number
  doublingYears: number | null
  priceAfter30Years: number
}

/**
 * Principle 9 (p. 14): 2.5% annual inflation -> prices double in ~28–30 years.
 */
export function computeInflationDoubling(
  annualInflationPct: number,
  basePrice = 100
): InflationProjection {
  const rate = Math.max(0, annualInflationPct)
  const r = rate / 100

  const doublingYears = rate > 0 ? Number((Math.log(2) / Math.log(1 + r)).toFixed(1)) : null
  const priceAfter30Years = Number((basePrice * Math.pow(1 + r, 30)).toFixed(2))

  return {
    annualInflationPct: rate,
    doublingYears,
    priceAfter30Years
  }
}

/** Textbook Weimar Germany hyperinflation example (pp. 13–14) */
export const WEIMAR_NEWSPAPER_DATA = {
  startDate: '1921 年 1 月',
  startMarks: 0.3,
  endDate: '1922 年 11 月',
  endMarks: 70_000_000,
  monthsElapsed: 22
}

export function getWeimarInflationRatio(): number {
  return Math.round(WEIMAR_NEWSPAPER_DATA.endMarks / WEIMAR_NEWSPAPER_DATA.startMarks)
}

export interface ShortRunTradeoffPoint {
  stimulusLevel: number // -50 (tightening) to +50 (expansion)
  unemploymentRate: number // %
  inflationRate: number // %
  regime: 'expansion' | 'balanced' | 'contraction'
}

/**
 * Principle 10 (p. 15): Short-run trade-off between inflation and unemployment.
 * Stimulus increases aggregate demand -> lower unemployment, higher inflation.
 */
export function computeShortRunTradeoff(stimulusLevel: number): ShortRunTradeoffPoint {
  const s = Math.max(-50, Math.min(50, stimulusLevel))
  // Map s in [-50, 50] to unemployment u in [9.0%, 3.0%]
  const unemploymentRate = Number((6.0 - 0.06 * s).toFixed(2))
  // Convex Phillips-like relation: inflation = 1.0 + 18 / (u - 0.5) - 2.27
  const rawInflation = 18 / (unemploymentRate - 0.5) - 1.27
  const inflationRate = Number(Math.max(0.2, rawInflation).toFixed(2))

  const regime = s > 10 ? 'expansion' : s < -10 ? 'contraction' : 'balanced'

  return {
    stimulusLevel: s,
    unemploymentRate,
    inflationRate,
    regime
  }
}

export function generateShortRunTradeoffCurve(): ShortRunTradeoffPoint[] {
  const points: ShortRunTradeoffPoint[] = []
  for (let s = -50; s <= 50; s += 5) {
    points.push(computeShortRunTradeoff(s))
  }
  return points
}

export function formatUsd(amount: number): string {
  return '$' + Math.round(amount).toLocaleString('en-US')
}
