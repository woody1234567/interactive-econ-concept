// Chapter 28: Unemployment — Core Economic Models, Data & Calculators

export interface LaborForceInput {
  employed: number
  unemployed: number
  notInLaborForce: number
}

export interface LaborForceMetrics {
  adultPopulation: number
  laborForce: number
  unemploymentRate: number // percentage (0–100)
  laborForceParticipationRate: number // percentage (0–100)
  employmentPopulationRatio: number // percentage (0–100)
  employedShare: number // percentage of adult pop
  unemployedShare: number // percentage of adult pop
  notInLaborForceShare: number // percentage of adult pop
}

export function calcLaborForceMetrics(input: LaborForceInput): LaborForceMetrics {
  const employed = Math.max(0, input.employed)
  const unemployed = Math.max(0, input.unemployed)
  const notInLaborForce = Math.max(0, input.notInLaborForce)
  const laborForce = employed + unemployed
  const adultPopulation = laborForce + notInLaborForce

  return {
    adultPopulation,
    laborForce,
    unemploymentRate: laborForce > 0 ? (unemployed / laborForce) * 100 : 0,
    laborForceParticipationRate: adultPopulation > 0 ? (laborForce / adultPopulation) * 100 : 0,
    employmentPopulationRatio: adultPopulation > 0 ? (employed / adultPopulation) * 100 : 0,
    employedShare: adultPopulation > 0 ? (employed / adultPopulation) * 100 : 0,
    unemployedShare: adultPopulation > 0 ? (unemployed / adultPopulation) * 100 : 0,
    notInLaborForceShare: adultPopulation > 0 ? (notInLaborForce / adultPopulation) * 100 : 0
  }
}

export const US_2012_BASELINE: LaborForceInput = {
  employed: 142.5,
  unemployed: 12.5,
  notInLaborForce: 88.3
}

export const US_JAN_2013_EXACT: LaborForceInput = {
  employed: 143322000,
  unemployed: 12332000,
  notInLaborForce: 89008000
}

export const ECTENIA_EXAMPLE: LaborForceInput = {
  employed: 60, // 40 full-time + 20 half-time
  unemployed: 10, // 10 actively looking
  notInLaborForce: 30 // 10 discouraged + 10 students + 10 retired
}

export interface DemographicGroupStat {
  group: string
  category: 'prime' | 'teen'
  unemploymentRate: number
  lfpr: number
}

export const DEMOGRAPHIC_STATS_2012: DemographicGroupStat[] = [
  { group: '白人男性（25–54 歲）', category: 'prime', unemploymentRate: 6.2, lfpr: 90.0 },
  { group: '白人女性（25–54 歲）', category: 'prime', unemploymentRate: 6.4, lfpr: 74.7 },
  { group: '非裔男性（25–54 歲）', category: 'prime', unemploymentRate: 12.7, lfpr: 80.5 },
  { group: '非裔女性（25–54 歲）', category: 'prime', unemploymentRate: 11.3, lfpr: 76.2 },
  { group: '白人男性（16–19 歲）', category: 'teen', unemploymentRate: 24.5, lfpr: 36.7 },
  { group: '白人女性（16–19 歲）', category: 'teen', unemploymentRate: 18.4, lfpr: 37.1 },
  { group: '非裔男性（16–19 歲）', category: 'teen', unemploymentRate: 41.3, lfpr: 25.6 },
  { group: '非裔女性（16–19 歲）', category: 'teen', unemploymentRate: 35.6, lfpr: 28.2 }
]

export interface GenderLfprPoint {
  year: number
  men: number
  women: number
}

// Stylized historical trajectory reflecting U.S. data from 1950 to 2012
export const GENDER_LFPR_HISTORY: GenderLfprPoint[] = [
  { year: 1950, men: 87, women: 33 },
  { year: 1955, men: 85, women: 36 },
  { year: 1960, men: 83, women: 38 },
  { year: 1965, men: 81, women: 39 },
  { year: 1970, men: 80, women: 43 },
  { year: 1975, men: 78, women: 46 },
  { year: 1980, men: 77, women: 52 },
  { year: 1985, men: 76, women: 55 },
  { year: 1990, men: 76, women: 58 },
  { year: 1995, men: 75, women: 59 },
  { year: 2000, men: 75, women: 60 },
  { year: 2005, men: 73, women: 59 },
  { year: 2010, men: 71, women: 59 },
  { year: 2012, men: 70, women: 58 }
]

export interface UnemploymentHistoryPoint {
  year: number
  actual: number
  natural: number
  note?: string
}

// Representative historical series (1960–2012) highlighting natural rate vs. cyclical swings
export const UNEMPLOYMENT_HISTORY: UnemploymentHistoryPoint[] = [
  { year: 1960, actual: 5.5, natural: 5.5 },
  { year: 1961, actual: 6.7, natural: 5.5, note: '1960s 初短期衰退' },
  { year: 1965, actual: 4.5, natural: 5.7 },
  { year: 1969, actual: 3.5, natural: 5.8, note: '1960s 末低失業擴張期' },
  { year: 1971, actual: 5.9, natural: 5.9 },
  { year: 1975, actual: 8.5, natural: 6.2, note: '第一次石油危機衝擊' },
  { year: 1979, actual: 5.8, natural: 6.2 },
  { year: 1982, actual: 9.7, natural: 6.1, note: '對抗高通膨緊縮衰退' },
  { year: 1985, actual: 7.2, natural: 6.0 },
  { year: 1989, actual: 5.3, natural: 5.8 },
  { year: 1992, actual: 7.5, natural: 5.6, note: '1990s 初衰退復甦緩慢' },
  { year: 1996, actual: 5.4, natural: 5.2 },
  { year: 2000, actual: 4.0, natural: 5.0, note: '網路繁榮期，低於自然失業率' },
  { year: 2003, actual: 6.0, natural: 5.0 },
  { year: 2007, actual: 4.6, natural: 5.0 },
  { year: 2009, actual: 9.3, natural: 5.1, note: '2008 金融海嘯後高失業' },
  { year: 2010, actual: 9.6, natural: 5.2, note: '海嘯後失業高峰' },
  { year: 2012, actual: 8.1, natural: 5.5, note: '實際 8.1% vs. 自然 5.5%（循環失業 +2.6%）' }
]

export interface AlternativeMeasure {
  code: 'U-1' | 'U-2' | 'U-3' | 'U-4' | 'U-5' | 'U-6'
  label: string
  description: string
  rate: number
  isOfficial?: boolean
}

export const ALTERNATIVE_MEASURES_2013: AlternativeMeasure[] = [
  {
    code: 'U-1',
    label: '長期失業',
    description: '失業達 15 週以上者，占民間勞動力的百分比。',
    rate: 4.2
  },
  {
    code: 'U-2',
    label: '非自願離職',
    description: '遭解僱者與臨時工作期滿者，占民間勞動力的百分比（不含自願離職）。',
    rate: 4.3
  },
  {
    code: 'U-3',
    label: '官方失業率',
    description: '全部失業人口占民間勞動力的百分比（新聞最常報導的標準指標）。',
    rate: 7.9,
    isOfficial: true
  },
  {
    code: 'U-4',
    label: '含沮喪勞工',
    description: '失業者＋沮喪勞工（因市場不景氣放棄求職者），占勞動力加上沮喪勞工之比例。',
    rate: 8.4
  },
  {
    code: 'U-5',
    label: '含邊緣勞工',
    description: '失業者＋所有邊緣勞工（目前未求職但近期曾找過且願意工作者）。',
    rate: 9.3
  },
  {
    code: 'U-6',
    label: '廣義低度就業',
    description: '失業者＋邊緣勞工＋經濟性兼職者（想做全職但只能找到兼職）。',
    rate: 14.4
  }
]

// Unemployment Duration Paradox
export interface DurationParadoxInput {
  longTermCount: number // people unemployed all year
  shortTermPerWeek: number // new people unemployed for 1 week each week
  weeks?: number // default 52
}

export interface DurationParadoxResult {
  weeks: number
  longTermCount: number
  shortTermPerWeek: number
  observedWeeklyTotal: number
  totalShortTermPeople: number
  totalDistinctPeople: number
  shortSpellSharePct: number // % of all unemployment spells that are short (1 week)
  longTermObservedSharePct: number // % of unemployment observed at any given moment that is long-term
}

export function calcDurationParadox(input: DurationParadoxInput): DurationParadoxResult {
  const weeks = Math.max(1, Math.round(input.weeks ?? 52))
  const longTermCount = Math.max(0, Math.round(input.longTermCount))
  const shortTermPerWeek = Math.max(0, Math.round(input.shortTermPerWeek))

  const observedWeeklyTotal = longTermCount + shortTermPerWeek
  const totalShortTermPeople = shortTermPerWeek * weeks
  const totalDistinctPeople = longTermCount + totalShortTermPeople

  return {
    weeks,
    longTermCount,
    shortTermPerWeek,
    observedWeeklyTotal,
    totalShortTermPeople,
    totalDistinctPeople,
    shortSpellSharePct: totalDistinctPeople > 0 ? (totalShortTermPeople / totalDistinctPeople) * 100 : 0,
    longTermObservedSharePct: observedWeeklyTotal > 0 ? (longTermCount / observedWeeklyTotal) * 100 : 0
  }
}

// Job Search & Unemployment Insurance (UI) stylized tradeoff model
export interface JobSearchUIInput {
  uiReplacementRatePct: number // 0–80% of prior wage
  uiDurationWeeks: number // 0–52 weeks
  matchingEfficiency: number // 0–100 (0 = slow info, 100 = instant digital matching)
}

export interface JobSearchUIResult {
  avgSpellWeeks: number
  incomeProtectionScore: number // 0–100
  matchQualityScore: number // 0–100
  frictionalUnemploymentPct: number // approximate %
  searchEffortIndex: number // 0–100 (higher = more intense search)
}

export function calcJobSearchUITradeoff(input: JobSearchUIInput): JobSearchUIResult {
  const replacement = Math.min(80, Math.max(0, input.uiReplacementRatePct))
  const duration = Math.min(52, Math.max(0, input.uiDurationWeeks))
  const efficiency = Math.min(100, Math.max(0, input.matchingEfficiency))

  const generosity = (replacement / 50) * (0.5 + 0.5 * (duration / 26))
  const searchEffortIndex = Math.max(30, Math.min(100, 95 - generosity * 24))
  const baseSpell = 10 + (100 - efficiency) * 0.08
  const avgSpellWeeks = Math.max(4, baseSpell * (0.8 + 0.25 * generosity))
  const frictionalUnemploymentPct = Math.max(1.2, Math.min(6.5, avgSpellWeeks * 0.24))
  const incomeProtectionScore = Math.min(100, Math.round((replacement / 80) * 60 + (duration / 52) * 40))
  const matchQualityScore = Math.min(100, Math.round(50 + efficiency * 0.25 + generosity * 16))

  return {
    avgSpellWeeks: Number(avgSpellWeeks.toFixed(1)),
    incomeProtectionScore,
    matchQualityScore,
    frictionalUnemploymentPct: Number(frictionalUnemploymentPct.toFixed(1)),
    searchEffortIndex: Math.round(searchEffortIndex)
  }
}

// Minimum Wage & Structural Unemployment Labor Market Model
export interface LaborMarketParams {
  demandIntercept: number // quantity demanded when w = 0
  demandSlope: number // decrease in Q_D per $1 wage increase
  supplyIntercept: number // quantity supplied when w = 0 (can be negative)
  supplySlope: number // increase in Q_S per $1 wage increase
}

export interface LaborMarketOutcome {
  eqWage: number
  eqQuantity: number
  appliedWage: number
  isBinding: boolean
  quantityDemanded: number
  quantitySupplied: number
  unemployment: number
  unemploymentRatePct: number
}

export const TEEN_LABOR_MARKET: LaborMarketParams = {
  demandIntercept: 160,
  demandSlope: 8, // Q_D = 160 - 8W
  supplyIntercept: 0,
  supplySlope: 8 // Q_S = 8W => W_E = 10, L_E = 80
}

export const GRADUATE_LABOR_MARKET: LaborMarketParams = {
  demandIntercept: 200,
  demandSlope: 5, // Q_D = 200 - 5W
  supplyIntercept: 0,
  supplySlope: 5 // Q_S = 5W => W_E = 20, L_E = 100
}

export function calcLaborMarketWithFloor(
  params: LaborMarketParams,
  wageFloor: number
): LaborMarketOutcome {
  const eqWage = (params.demandIntercept - params.supplyIntercept) / (params.demandSlope + params.supplySlope)
  const eqQuantity = params.demandIntercept - params.demandSlope * eqWage
  const isBinding = wageFloor > eqWage
  const appliedWage = isBinding ? wageFloor : eqWage

  const quantityDemanded = Math.max(0, params.demandIntercept - params.demandSlope * appliedWage)
  const quantitySupplied = Math.max(0, params.supplyIntercept + params.supplySlope * appliedWage)
  const unemployment = Math.max(0, quantitySupplied - quantityDemanded)
  const unemploymentRatePct = quantitySupplied > 0 ? (unemployment / quantitySupplied) * 100 : 0

  return {
    eqWage: Number(eqWage.toFixed(2)),
    eqQuantity: Number(eqQuantity.toFixed(1)),
    appliedWage: Number(appliedWage.toFixed(2)),
    isBinding,
    quantityDemanded: Number(quantityDemanded.toFixed(1)),
    quantitySupplied: Number(quantitySupplied.toFixed(1)),
    unemployment: Number(unemployment.toFixed(1)),
    unemploymentRatePct: Number(unemploymentRatePct.toFixed(1))
  }
}

export interface MinWageProfileStat {
  label: string
  sharePct: number
  comparisonLabel?: string
  comparisonPct?: number
}

export const MIN_WAGE_PROFILE_2011: MinWageProfileStat[] = [
  { label: '青少年（16–19 歲）', sharePct: 23, comparisonLabel: '25 歲以上', comparisonPct: 3 },
  { label: '未獲高中學歷', sharePct: 11, comparisonLabel: '大學學歷', comparisonPct: 2 },
  { label: '兼職工作者（< 35 小時/週）', sharePct: 13, comparisonLabel: '全職工作者', comparisonPct: 2 },
  { label: '休閒與餐飲業', sharePct: 22, comparisonLabel: '女性時薪族 / 男性時薪族', comparisonPct: 6 }
]

// Two-Sector Union Spillover Model (Insiders vs. Outsiders)
export interface UnionSpilloverInput {
  unionPremiumPct: number // 0–30% above equilibrium wage
  spilloverRatio: number // 0–1 (share of displaced union workers shifting to nonunion sector)
}

export interface UnionSpilloverResult {
  unionEqWage: number
  unionEqEmployment: number
  unionWage: number
  unionEmployment: number
  unionSupplyAtWage: number
  displacedInsiders: number
  waitingUnemployed: number
  migratedWorkers: number
  nonUnionEqWage: number
  nonUnionEqEmployment: number
  nonUnionNewWage: number
  nonUnionNewEmployment: number
  nonUnionWageChangePct: number
}

export function calcUnionSpillover(input: UnionSpilloverInput): UnionSpilloverResult {
  const premium = Math.max(0, Math.min(30, input.unionPremiumPct))
  const spillover = Math.max(0, Math.min(1, input.spilloverRatio))

  // Both sectors start at equilibrium W = 20, L = 100
  // Union sector: Q_D = 180 - 4W, Q_S = 20 + 4W
  const unionEqWage = 20
  const unionEqEmployment = 100
  const unionWage = unionEqWage * (1 + premium / 100)
  const unionEmployment = Math.max(0, 180 - 4 * unionWage)
  const unionSupplyAtWage = Math.max(0, 20 + 4 * unionWage)

  const displacedInsiders = Math.max(0, unionEqEmployment - unionEmployment)
  const migratedWorkers = displacedInsiders * spillover
  const waitingUnemployed = displacedInsiders - migratedWorkers

  // Nonunion sector: Q_D = 180 - 4W, Q_S = 20 + 4W + migratedWorkers
  const nonUnionEqWage = 20
  const nonUnionEqEmployment = 100
  // 180 - 4W = 20 + 4W + migratedWorkers => 8W = 160 - migratedWorkers
  const nonUnionNewWage = (160 - migratedWorkers) / 8
  const nonUnionNewEmployment = 180 - 4 * nonUnionNewWage
  const nonUnionWageChangePct = ((nonUnionNewWage - nonUnionEqWage) / nonUnionEqWage) * 100

  return {
    unionEqWage,
    unionEqEmployment,
    unionWage: Number(unionWage.toFixed(2)),
    unionEmployment: Number(unionEmployment.toFixed(1)),
    unionSupplyAtWage: Number(unionSupplyAtWage.toFixed(1)),
    displacedInsiders: Number(displacedInsiders.toFixed(1)),
    waitingUnemployed: Number(waitingUnemployed.toFixed(1)),
    migratedWorkers: Number(migratedWorkers.toFixed(1)),
    nonUnionEqWage,
    nonUnionEqEmployment,
    nonUnionNewWage: Number(nonUnionNewWage.toFixed(2)),
    nonUnionNewEmployment: Number(nonUnionNewEmployment.toFixed(1)),
    nonUnionWageChangePct: Number(nonUnionWageChangePct.toFixed(1))
  }
}

// Efficiency Wage Theory Model (e.g., Henry Ford's $5-a-day wage)
export interface EfficiencyWageInput {
  wageMultiplier: number // 1.0 = market equilibrium wage ($2.50/day), up to 2.2 ($5.50/day)
  interdependence: number // 0–1 (0 = independent task, 1 = tight assembly line)
}

export interface EfficiencyWageResult {
  dailyWage: number
  equilibriumDailyWage: number
  productivityIndex: number // 100 at equilibrium
  turnoverRatePct: number
  absenteeismRatePct: number
  unitLaborCostIndex: number // wage / productivity, normalized to 100 at eq
  profitIndex: number // higher = more profitable than equilibrium
  laborSurplusPct: number // excess applicants %
  isAboveEquilibriumOptimal: boolean
}

export function calcEfficiencyWageOutcome(input: EfficiencyWageInput): EfficiencyWageResult {
  const equilibriumDailyWage = 2.5
  const m = Math.max(0.8, Math.min(2.2, input.wageMultiplier))
  const dep = Math.max(0, Math.min(1, input.interdependence))
  const dailyWage = equilibriumDailyWage * m

  const premium = Math.max(0, m - 1)
  // Diminishing marginal boost to productivity from paying above equilibrium
  const gainStrength = 0.65 + 0.85 * dep
  const productivityBoost = gainStrength * (1 - Math.exp(-2.1 * premium))
  const penaltyBelow = m < 1 ? (1 - m) * 0.9 : 0
  const productivityIndex = Math.max(40, (1 + productivityBoost - penaltyBelow) * 100)

  const turnoverRatePct = Math.max(5, 45 * Math.exp(-1.5 * premium) + (m < 1 ? (1 - m) * 40 : 0))
  const absenteeismRatePct = Math.max(1.5, 12 * Math.exp(-1.6 * premium) + (m < 1 ? (1 - m) * 10 : 0))

  const unitLaborCostIndex = (m / (productivityIndex / 100)) * 100
  const profitIndex = 100 + (100 - unitLaborCostIndex) * 1.4
  const laborSurplusPct = m > 1 ? (m - 1) * 80 : 0

  return {
    dailyWage: Number(dailyWage.toFixed(2)),
    equilibriumDailyWage,
    productivityIndex: Number(productivityIndex.toFixed(1)),
    turnoverRatePct: Number(turnoverRatePct.toFixed(1)),
    absenteeismRatePct: Number(absenteeismRatePct.toFixed(1)),
    unitLaborCostIndex: Number(unitLaborCostIndex.toFixed(1)),
    profitIndex: Number(profitIndex.toFixed(1)),
    laborSurplusPct: Number(laborSurplusPct.toFixed(1)),
    isAboveEquilibriumOptimal: m > 1.02 && unitLaborCostIndex < 100
  }
}

export function formatPct(val: number, digits = 1): string {
  return `${val.toFixed(digits)}%`
}
