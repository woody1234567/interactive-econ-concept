export interface OrchardWorkerRow {
  workers: number
  output: number
  mpl: number | null
  vmpl: number | null
  wage: number
  marginalProfit: number | null
  marginalCost: number | null
  totalRevenue: number
  totalWageCost: number
  variableProfit: number
}

export interface OrchardDecisionSummary {
  rows: OrchardWorkerRow[]
  optimalWorkers: number
  totalOutput: number
  totalRevenue: number
  totalWageCost: number
  maxVariableProfit: number
  continuousOptimalWorkers: number
  outputPrice: number
  wage: number
  techMultiplier: number
}

export const BASE_ORCHARD_OUTPUTS = [0, 100, 180, 240, 280, 300] as const

export function buildOrchardSchedule(
  outputPrice = 10,
  wage = 500,
  techMultiplier = 1
): OrchardDecisionSummary {
  const rows: OrchardWorkerRow[] = []
  let optimalWorkers = 0

  for (let l = 0; l < BASE_ORCHARD_OUTPUTS.length; l++) {
    const output = Math.round(BASE_ORCHARD_OUTPUTS[l]! * techMultiplier * 10) / 10
    const prevOutput =
      l > 0 ? Math.round(BASE_ORCHARD_OUTPUTS[l - 1]! * techMultiplier * 10) / 10 : null
    const mpl = prevOutput !== null ? Math.round((output - prevOutput) * 10) / 10 : null
    const vmpl = mpl !== null ? Math.round(outputPrice * mpl * 100) / 100 : null
    const marginalProfit = vmpl !== null ? Math.round((vmpl - wage) * 100) / 100 : null
    const marginalCost =
      mpl !== null && mpl > 0 ? Math.round((wage / mpl) * 100) / 100 : null
    const totalRevenue = Math.round(outputPrice * output * 100) / 100
    const totalWageCost = Math.round(wage * l * 100) / 100
    const variableProfit = Math.round((totalRevenue - totalWageCost) * 100) / 100

    if (vmpl !== null && vmpl >= wage) {
      optimalWorkers = l
    }

    rows.push({
      workers: l,
      output,
      mpl,
      vmpl,
      wage,
      marginalProfit,
      marginalCost,
      totalRevenue,
      totalWageCost,
      variableProfit
    })
  }

  const optimalRow = rows[optimalWorkers]!
  // Continuous midpoint-aligned VMPL(L) = P * tech * (110 - 20L)
  // At P=10, tech=1, W=500 -> L = (110 - 50) / 20 = 3.0
  const rawContinuous =
    outputPrice > 0 && techMultiplier > 0
      ? (110 - wage / (outputPrice * techMultiplier)) / 20
      : 0
  const continuousOptimalWorkers = Math.max(0, Math.min(5.5, Math.round(rawContinuous * 100) / 100))

  return {
    rows,
    optimalWorkers,
    totalOutput: optimalRow.output,
    totalRevenue: optimalRow.totalRevenue,
    totalWageCost: optimalRow.totalWageCost,
    maxVariableProfit: optimalRow.variableProfit,
    continuousOptimalWorkers,
    outputPrice,
    wage,
    techMultiplier
  }
}

export function continuousVMPL(workers: number, outputPrice = 10, techMultiplier = 1): number {
  return Math.max(0, outputPrice * techMultiplier * (110 - 20 * workers))
}

export interface LinearMarketPoint {
  quantity: number
  price: number
}

export function solveLinearMarket(
  demandIntercept: number,
  demandSlope: number,
  supplyIntercept: number,
  supplySlope: number
): LinearMarketPoint {
  const denom = demandSlope + supplySlope
  if (denom <= 0) {
    return { quantity: 0, price: 0 }
  }
  const rawQ = (demandIntercept - supplyIntercept) / denom
  const quantity = Math.max(0, Math.round(rawQ * 100) / 100)
  const price = Math.max(0, Math.round((supplyIntercept + supplySlope * quantity) * 100) / 100)
  return { quantity, price }
}

export interface DerivedDemandResult {
  goodsBase: LinearMarketPoint
  goodsShifted: LinearMarketPoint
  laborBase: LinearMarketPoint
  laborShifted: LinearMarketPoint
  goodsDemandIntercept: number
  laborDemandIntercept: number
}

export function simulateDerivedDemand(goodsDemandShift = 0): DerivedDemandResult {
  // Goods market: P_d = 20 + shift - 0.1Q, P_s = 2 + 0.08Q -> Base Q = 100, P = 10
  const baseGoodsIntercept = 20
  const goodsDemandSlope = 0.1
  const goodsSupplyIntercept = 2
  const goodsSupplySlope = 0.08

  const goodsBase = solveLinearMarket(
    baseGoodsIntercept,
    goodsDemandSlope,
    goodsSupplyIntercept,
    goodsSupplySlope
  )
  const goodsDemandIntercept = baseGoodsIntercept + goodsDemandShift
  const goodsShifted = solveLinearMarket(
    goodsDemandIntercept,
    goodsDemandSlope,
    goodsSupplyIntercept,
    goodsSupplySlope
  )

  // Labor market: W_d = 1000 + 60*(P_goods - 10) - 5L, W_s = 100 + 4L -> Base L = 100, W = 500
  const baseLaborIntercept = 1000
  const laborDemandSlope = 5
  const laborSupplyIntercept = 100
  const laborSupplySlope = 4

  const laborBase = solveLinearMarket(
    baseLaborIntercept,
    laborDemandSlope,
    laborSupplyIntercept,
    laborSupplySlope
  )
  const priceDelta = goodsShifted.price - goodsBase.price
  const laborDemandIntercept = Math.round((baseLaborIntercept + priceDelta * 60) * 100) / 100
  const laborShifted = solveLinearMarket(
    laborDemandIntercept,
    laborDemandSlope,
    laborSupplyIntercept,
    laborSupplySlope
  )

  return {
    goodsBase,
    goodsShifted,
    laborBase,
    laborShifted,
    goodsDemandIntercept,
    laborDemandIntercept
  }
}

export interface LeisureOpportunityResult {
  hourlyWage: number
  leisureHoursPerDay: number
  workHoursPerDay: number
  hourlyOpportunityCost: number
  dailyLeisureCost: number
  dailyEarnings: number
  weeklyEarnings: number
}

export function computeWorkLeisureTradeoff(
  hourlyWage: number,
  workHoursPerDay: number,
  discretionaryHours = 16
): LeisureOpportunityResult {
  const clampedWork = Math.max(0, Math.min(discretionaryHours, workHoursPerDay))
  const leisureHoursPerDay = Math.round((discretionaryHours - clampedWork) * 10) / 10
  const dailyLeisureCost = Math.round(hourlyWage * leisureHoursPerDay * 100) / 100
  const dailyEarnings = Math.round(hourlyWage * clampedWork * 100) / 100
  const weeklyEarnings = Math.round(dailyEarnings * 5 * 100) / 100

  return {
    hourlyWage,
    leisureHoursPerDay,
    workHoursPerDay: clampedWork,
    hourlyOpportunityCost: hourlyWage,
    dailyLeisureCost,
    dailyEarnings,
    weeklyEarnings
  }
}

export type Direction = 'up' | 'down' | 'unchanged'

export interface LaborMarketShiftResult {
  base: LinearMarketPoint
  shifted: LinearMarketPoint
  wageDirection: Direction
  employmentDirection: Direction
  vmplDirection: Direction
  demandIntercept: number
  supplyIntercept: number
}

export function simulateLaborMarketShift(
  demandShift = 0,
  supplyShiftRight = 0
): LaborMarketShiftResult {
  // Base: W_d = 1000 - 5L, W_s = 100 + 4L -> L = 100, W = 500
  // Shifting supply right by deltaL lowers vertical intercept by 4 * deltaL
  const baseDemandIntercept = 1000
  const baseSupplyIntercept = 100
  const demandSlope = 5
  const supplySlope = 4

  const base = solveLinearMarket(baseDemandIntercept, demandSlope, baseSupplyIntercept, supplySlope)
  const demandIntercept = baseDemandIntercept + demandShift
  const supplyIntercept = baseSupplyIntercept - supplyShiftRight * supplySlope
  const shifted = solveLinearMarket(demandIntercept, demandSlope, supplyIntercept, supplySlope)

  const getDir = (next: number, prev: number): Direction => {
    if (next - prev > 0.5) return 'up'
    if (next - prev < -0.5) return 'down'
    return 'unchanged'
  }

  const wageDirection = getDir(shifted.price, base.price)
  const employmentDirection = getDir(shifted.quantity, base.quantity)

  return {
    base,
    shifted,
    wageDirection,
    employmentDirection,
    vmplDirection: wageDirection,
    demandIntercept,
    supplyIntercept
  }
}

export interface ProductivityPeriod {
  period: string
  labelZh: string
  productivityGrowth: number
  realWageGrowth: number
  summaryZh: string
}

export const US_PRODUCTIVITY_WAGE_DATA: ProductivityPeriod[] = [
  {
    period: '1959–2012',
    labelZh: '長期全期平均',
    productivityGrowth: 2.1,
    realWageGrowth: 1.8,
    summaryZh: '半世紀以來，每小時產出與實質工資幾乎同步成長，約每 35 年翻倍一次。'
  },
  {
    period: '1959–1973',
    labelZh: '戰後高速成長期',
    productivityGrowth: 2.8,
    realWageGrowth: 2.8,
    summaryZh: '生產力高速躍升，實質工資以完全相同的年均 2.8% 速度成長。'
  },
  {
    period: '1973–1995',
    labelZh: '生產力放緩期',
    productivityGrowth: 1.4,
    realWageGrowth: 1.1,
    summaryZh: '生產力成長腰斬，實質工資年增率亦同步由 2.8% 滑落至 1.1%。'
  },
  {
    period: '1995–2012',
    labelZh: '資訊科技回溫期',
    productivityGrowth: 2.3,
    realWageGrowth: 1.9,
    summaryZh: '電腦與資訊科技普及帶動生產力反彈，實質工資成長率隨之回升。'
  }
]

export function calculateDoublingYears(annualGrowthPercent: number): {
  ruleOf70: number
  exactYears: number
} {
  if (annualGrowthPercent <= 0) {
    return { ruleOf70: Infinity, exactYears: Infinity }
  }
  const ruleOf70 = Math.round((70 / annualGrowthPercent) * 10) / 10
  const exactYears =
    Math.round((Math.log(2) / Math.log(1 + annualGrowthPercent / 100)) * 10) / 10
  return { ruleOf70, exactYears }
}

export interface FactorLinkageResult {
  primaryBase: LinearMarketPoint
  primaryShifted: LinearMarketPoint
  secondaryBase: LinearMarketPoint
  secondaryShifted: LinearMarketPoint
  primarySupplyIntercept: number
  secondaryDemandIntercept: number
  primaryPriceDir: Direction
  secondaryPriceDir: Direction
}

export function simulateFactorLinkage(
  primarySupplyShiftRight: number,
  couplingStrength = 3.2
): FactorLinkageResult {
  // Primary factor: P_d = 1000 - 5Q, P_s = 100 + 4Q -> Base Q = 100, P = 500
  // Secondary complementary factor: P_d = 1000 - 5Q, P_s = 100 + 4Q -> Base Q = 100, P = 500
  // When primary equilibrium quantity changes by dQ1, secondary factor's VMP shifts by couplingStrength * dQ1
  const baseD = 1000
  const baseS = 100
  const dSlope = 5
  const sSlope = 4

  const primaryBase = solveLinearMarket(baseD, dSlope, baseS, sSlope)
  const primarySupplyIntercept = baseS - primarySupplyShiftRight * sSlope
  const primaryShifted = solveLinearMarket(baseD, dSlope, primarySupplyIntercept, sSlope)

  const secondaryBase = solveLinearMarket(baseD, dSlope, baseS, sSlope)
  const deltaQ1 = primaryShifted.quantity - primaryBase.quantity
  const secondaryDemandIntercept = Math.round((baseD + couplingStrength * deltaQ1) * 100) / 100
  const secondaryShifted = solveLinearMarket(secondaryDemandIntercept, dSlope, baseS, sSlope)

  const getDir = (next: number, prev: number): Direction => {
    if (next - prev > 0.5) return 'up'
    if (next - prev < -0.5) return 'down'
    return 'unchanged'
  }

  return {
    primaryBase,
    primaryShifted,
    secondaryBase,
    secondaryShifted,
    primarySupplyIntercept,
    secondaryDemandIntercept,
    primaryPriceDir: getDir(primaryShifted.price, primaryBase.price),
    secondaryPriceDir: getDir(secondaryShifted.price, secondaryBase.price)
  }
}

export interface RobotRow {
  robots: number
  totalGallons: number
  mp: number | null
  vmp: number | null
  rentalPrice: number
  marginalProfit: number | null
}

export const SMILING_COW_GALLONS = [0, 50, 85, 115, 140, 150, 155] as const

export function solveSmilingCowRobots(milkPrice = 4, rentalPrice = 100): {
  rows: RobotRow[]
  optimalRobots: number
} {
  const rows: RobotRow[] = []
  let optimalRobots = 0

  for (let k = 0; k < SMILING_COW_GALLONS.length; k++) {
    const totalGallons = SMILING_COW_GALLONS[k]!
    const mp = k > 0 ? totalGallons - SMILING_COW_GALLONS[k - 1]! : null
    const vmp = mp !== null ? mp * milkPrice : null
    const marginalProfit = vmp !== null ? vmp - rentalPrice : null
    if (vmp !== null && vmp >= rentalPrice) {
      optimalRobots = k
    }
    rows.push({
      robots: k,
      totalGallons,
      mp,
      vmp,
      rentalPrice,
      marginalProfit
    })
  }

  return { rows, optimalRobots }
}

export interface EcteniaEquilibrium {
  applePrice: number
  numOrchards: number
  totalWorkers: number
  workersPerOrchard: number
  mplAtEquilibrium: number
  equilibriumWage: number
  outputPerOrchard: number
  revenuePerOrchard: number
  wageBillPerOrchard: number
  profitPerOrchard: number
  totalWorkerIncome: number
  totalOrchardProfit: number
  totalNationalIncome: number
}

export function solveEcteniaOrchards(
  applePrice = 2,
  numOrchards = 20,
  totalWorkers = 200
): EcteniaEquilibrium {
  // Each orchard: Q = 100L - L^2, MPL = 100 - 2L
  const workersPerOrchard = totalWorkers / numOrchards
  const mplAtEquilibrium = 100 - 2 * workersPerOrchard
  const equilibriumWage = applePrice * mplAtEquilibrium
  const outputPerOrchard = 100 * workersPerOrchard - workersPerOrchard * workersPerOrchard
  const revenuePerOrchard = applePrice * outputPerOrchard
  const wageBillPerOrchard = equilibriumWage * workersPerOrchard
  const profitPerOrchard = revenuePerOrchard - wageBillPerOrchard
  const totalWorkerIncome = equilibriumWage * totalWorkers
  const totalOrchardProfit = profitPerOrchard * numOrchards
  const totalNationalIncome = totalWorkerIncome + totalOrchardProfit

  return {
    applePrice,
    numOrchards,
    totalWorkers,
    workersPerOrchard,
    mplAtEquilibrium,
    equilibriumWage,
    outputPerOrchard,
    revenuePerOrchard,
    wageBillPerOrchard,
    profitPerOrchard,
    totalWorkerIncome,
    totalOrchardProfit,
    totalNationalIncome
  }
}

export function formatCh18Currency(value: number): string {
  const abs = Math.abs(value)
  const formatted = Number.isInteger(abs) ? abs.toLocaleString('en-US') : abs.toFixed(2)
  return value < 0 ? `-$${formatted}` : `$${formatted}`
}
