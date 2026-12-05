export type ShiftDirection = 'none' | 'increase' | 'decrease'
export type OutcomeDirection = 'same' | 'up' | 'down' | 'ambiguous'

export interface DemandScheduleRow {
  price: number
  catherine: number
  nicholas: number
  peter: number
  market: number
}

export interface SupplyScheduleRow {
  price: number
  ben: number
  jerry: number
  market: number
}

export interface MarketState {
  price: number
  quantityDemanded: number
  quantitySupplied: number
  status: 'equilibrium' | 'surplus' | 'shortage'
  imbalance: number
}

export interface EquilibriumResult {
  price: number
  quantity: number
  shiftD: number
  shiftS: number
}

export interface ComparativeStaticsEntry {
  demandShift: ShiftDirection
  supplyShift: ShiftDirection
  priceEffect: OutcomeDirection
  quantityEffect: OutcomeDirection
  summaryZh: string
}

export interface SchedulePoint {
  price: number
  quantityDemanded: number
  quantitySupplied: number
}

export const ICE_CREAM_PRICES = [0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0] as const

/**
 * Figure 1 & 2 (pp. 68–69): Individual & Market Demand for Ice-Cream Cones
 */
export function catherineDemand(price: number): number {
  return Math.max(0, Math.round((12 - 4 * price) * 100) / 100)
}

export function nicholasDemand(price: number): number {
  return Math.max(0, Math.round((7 - 2 * price) * 100) / 100)
}

/**
 * Optional 3rd buyer Peter mentioned in Section 4-2c (p. 71)
 */
export function peterDemand(price: number): number {
  return Math.max(0, Math.round((6 - 2 * price) * 100) / 100)
}

export function marketDemand(price: number, includePeter = false): number {
  const base = catherineDemand(price) + nicholasDemand(price)
  const total = includePeter ? base + peterDemand(price) : base
  return Math.round(total * 100) / 100
}

export function getDemandSchedule(includePeter = false): DemandScheduleRow[] {
  return ICE_CREAM_PRICES.map((price) => {
    const catherine = catherineDemand(price)
    const nicholas = nicholasDemand(price)
    const peter = includePeter ? peterDemand(price) : 0
    return {
      price,
      catherine,
      nicholas,
      peter,
      market: Math.round((catherine + nicholas + peter) * 100) / 100
    }
  })
}

/**
 * Figure 5 & 6 (pp. 73–74): Individual & Market Supply for Ice-Cream Cones
 */
export function benSupply(price: number): number {
  if (price <= 0.5) return 0
  return Math.max(0, Math.round((2 * price - 1) * 100) / 100)
}

export function jerrySupply(price: number): number {
  if (price <= 1.0) return 0
  return Math.max(0, Math.round((4 * price - 4) * 100) / 100)
}

export function marketSupply(price: number): number {
  return Math.round((benSupply(price) + jerrySupply(price)) * 100) / 100
}

export function getSupplySchedule(): SupplyScheduleRow[] {
  return ICE_CREAM_PRICES.map((price) => {
    const ben = benSupply(price)
    const jerry = jerrySupply(price)
    return {
      price,
      ben,
      jerry,
      market: Math.round((ben + jerry) * 100) / 100
    }
  })
}

/**
 * Figure 8 & 9 (pp. 77–78): Market Equilibrium, Surplus, and Shortage
 */
export function evaluateMarketAtPrice(price: number): MarketState {
  const quantityDemanded = marketDemand(price)
  const quantitySupplied = marketSupply(price)
  const diff = Math.round((quantitySupplied - quantityDemanded) * 100) / 100

  if (Math.abs(diff) < 0.01) {
    return {
      price,
      quantityDemanded,
      quantitySupplied,
      status: 'equilibrium',
      imbalance: 0
    }
  }

  if (diff > 0) {
    return {
      price,
      quantityDemanded,
      quantitySupplied,
      status: 'surplus',
      imbalance: diff
    }
  }

  return {
    price,
    quantityDemanded,
    quantitySupplied,
    status: 'shortage',
    imbalance: Math.abs(diff)
  }
}

/**
 * Figures 10, 11, 12 (pp. 80–82): Linearized Comparative Statics around Ice-Cream Equilibrium
 * Baseline: Q_D = 19 - 6P + shiftD, Q_S = 6P - 5 + shiftS
 * - Baseline (0, 0) -> P* = $2.00, Q* = 7
 * - Figure 10 (Hot summer: shiftD = +6, shiftS = 0) -> P* = $2.50, Q* = 10
 * - Figure 11 (Hurricane sugar cost: shiftD = 0, shiftS = -6) -> P* = $2.50, Q* = 4
 * - Figure 12a (Large +D, Small -S: +6, -2) -> P* = $2.67, Q* = 9
 * - Figure 12b (Small +D, Large -S: +2, -6) -> P* = $2.67, Q* = 5
 */
export function shiftedDemandQuantity(price: number, shiftD: number): number {
  return Math.max(0, Math.round((19 - 6 * price + shiftD) * 100) / 100)
}

export function shiftedSupplyQuantity(price: number, shiftS: number): number {
  return Math.max(0, Math.round((6 * price - 5 + shiftS) * 100) / 100)
}

export function solveShiftedEquilibrium(shiftD: number, shiftS: number): EquilibriumResult {
  const rawPrice = (24 + shiftD - shiftS) / 12
  const rawQuantity = (14 + shiftD + shiftS) / 2
  const price = Math.max(0, Math.round(rawPrice * 100) / 100)
  const quantity = Math.max(0, Math.round(rawQuantity * 100) / 100)
  return { price, quantity, shiftD, shiftS }
}

/**
 * Table 4 (p. 82): What Happens to Price and Quantity When Supply or Demand Shifts?
 */
export function getComparativeStaticsOutcome(
  demandShift: ShiftDirection,
  supplyShift: ShiftDirection
): ComparativeStaticsEntry {
  const matrix: Record<ShiftDirection, Record<ShiftDirection, ComparativeStaticsEntry>> = {
    none: {
      none: {
        demandShift: 'none',
        supplyShift: 'none',
        priceEffect: 'same',
        quantityEffect: 'same',
        summaryZh: '供需曲線皆未移動，均衡價格與均衡數量維持不變。'
      },
      increase: {
        demandShift: 'none',
        supplyShift: 'increase',
        priceEffect: 'down',
        quantityEffect: 'up',
        summaryZh: '供給右移造成原價下超額供給，迫使價格下降、成交量上升。'
      },
      decrease: {
        demandShift: 'none',
        supplyShift: 'decrease',
        priceEffect: 'up',
        quantityEffect: 'down',
        summaryZh: '供給左移造成原價下短缺，推升均衡價格並使成交量下降（如 Figure 11）。'
      }
    },
    increase: {
      none: {
        demandShift: 'increase',
        supplyShift: 'none',
        priceEffect: 'up',
        quantityEffect: 'up',
        summaryZh: '需求右移造成原價下短缺，推升均衡價格與成交量（如 Figure 10）。'
      },
      increase: {
        demandShift: 'increase',
        supplyShift: 'increase',
        priceEffect: 'ambiguous',
        quantityEffect: 'up',
        summaryZh: '供需同向增加必然推高成交量，但價格方向取決於哪一條曲線移動幅度較大。'
      },
      decrease: {
        demandShift: 'increase',
        supplyShift: 'decrease',
        priceEffect: 'up',
        quantityEffect: 'ambiguous',
        summaryZh: '需求增加與供給減少都推高價格，但成交量增減取決於相對移動幅度（如 Figure 12）。'
      }
    },
    decrease: {
      none: {
        demandShift: 'decrease',
        supplyShift: 'none',
        priceEffect: 'down',
        quantityEffect: 'down',
        summaryZh: '需求左移造成原價下剩餘，使均衡價格與成交量雙雙下降。'
      },
      increase: {
        demandShift: 'decrease',
        supplyShift: 'increase',
        priceEffect: 'down',
        quantityEffect: 'ambiguous',
        summaryZh: '需求減少與供給增加都壓低價格，但成交量方向不確定。'
      },
      decrease: {
        demandShift: 'decrease',
        supplyShift: 'decrease',
        priceEffect: 'ambiguous',
        quantityEffect: 'down',
        summaryZh: '供需同向減少必然壓低成交量，但價格方向取決於相對移動幅度。'
      }
    }
  }

  return matrix[demandShift][supplyShift]
}

/**
 * Case Study (p. 72, Figure 4): Two Ways to Reduce Smoking
 * D1: Q = 28 - 4P (at $2 -> 20; at $4 -> 12)
 * D2 (after anti-smoking campaign): Q = 18 - 4P (at $2 -> 10)
 */
export function cigaretteDemand(price: number, campaignActive: boolean): number {
  const intercept = campaignActive ? 18 : 28
  return Math.max(0, Math.round((intercept - 4 * price) * 100) / 100)
}

/**
 * Problem 8 (p. 87): Pizza Market Schedule
 */
export const PIZZA_SCHEDULE: SchedulePoint[] = [
  { price: 4, quantityDemanded: 135, quantitySupplied: 26 },
  { price: 5, quantityDemanded: 104, quantitySupplied: 53 },
  { price: 6, quantityDemanded: 81, quantitySupplied: 81 },
  { price: 7, quantityDemanded: 68, quantitySupplied: 98 },
  { price: 8, quantityDemanded: 53, quantitySupplied: 110 },
  { price: 9, quantityDemanded: 39, quantitySupplied: 121 }
]

export function findDiscreteEquilibrium(schedule: SchedulePoint[]): SchedulePoint | null {
  return schedule.find((row) => row.quantityDemanded === row.quantitySupplied) ?? null
}

/**
 * Problem 11 (p. 88): College Basketball Tickets (Vertical Supply = 8,000)
 */
export interface BasketballTicketRow {
  price: number
  oldDemand: number
  newStudentsDemand: number
  totalDemand: number
  supply: number
}

export const BASKETBALL_TICKET_SCHEDULE: BasketballTicketRow[] = [
  { price: 4, oldDemand: 10000, newStudentsDemand: 4000, totalDemand: 14000, supply: 8000 },
  { price: 8, oldDemand: 8000, newStudentsDemand: 3000, totalDemand: 11000, supply: 8000 },
  { price: 12, oldDemand: 6000, newStudentsDemand: 2000, totalDemand: 8000, supply: 8000 },
  { price: 16, oldDemand: 4000, newStudentsDemand: 1000, totalDemand: 5000, supply: 8000 },
  { price: 20, oldDemand: 2000, newStudentsDemand: 0, totalDemand: 2000, supply: 8000 }
]

export function formatDollar(value: number): string {
  return `$${value.toFixed(2)}`
}
