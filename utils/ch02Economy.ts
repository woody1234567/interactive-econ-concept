/**
 * Pure TypeScript economic models & textbook data for
 * Mankiw, Principles of Economics — Chapter 2: Thinking Like an Economist (pp. 19–45)
 */

// ---------------------------------------------------------------------------
// 1. Production Possibilities Frontier (Figure 2 & Figure 3, pp. 24–26)
// ---------------------------------------------------------------------------

export interface PpfParams {
  maxCars: number
  maxComputers: number
}

export const DEFAULT_PPF_PARAMS: PpfParams = {
  maxCars: 1000,
  maxComputers: 3000
}

export const SHIFTED_PPF_PARAMS: PpfParams = {
  maxCars: 1000,
  maxComputers: 4000
}

// Bowed-out concave curve: y(x) = maxComputers * (1 - a*t - (1-a)*t^k), t = x / maxCars
// Calibrated so that at default (1000, 3000):
//   x = 0 -> 3000, x = 600 -> 2200 (Point A), x = 700 -> 2000 (Point B), x = 1000 -> 0
const PPF_A = 0.42781
const PPF_K = 7.92

export function ppfComputersForCars(
  cars: number,
  params: PpfParams = DEFAULT_PPF_PARAMS
): number {
  const clampedCars = Math.max(0, Math.min(params.maxCars, cars))
  const t = clampedCars / params.maxCars
  const ratio = 1 - PPF_A * t - (1 - PPF_A) * Math.pow(t, PPF_K)
  return Math.max(0, params.maxComputers * ratio)
}

/**
 * Instantaneous (marginal) opportunity cost of 1 additional car in terms of computers:
 * |dy/dx| = (maxComputers / maxCars) * (a + (1 - a) * k * t^(k - 1))
 */
export function ppfMarginalOpportunityCostOfCar(
  cars: number,
  params: PpfParams = DEFAULT_PPF_PARAMS
): number {
  const clampedCars = Math.max(0, Math.min(params.maxCars, cars))
  const t = clampedCars / params.maxCars
  const slopeMagnitude =
    (params.maxComputers / params.maxCars) *
    (PPF_A + (1 - PPF_A) * PPF_K * Math.pow(t, PPF_K - 1))
  return slopeMagnitude
}

/**
 * Average opportunity cost of cars when moving between two points on the PPF.
 */
export function ppfAverageOpportunityCostOfCar(
  fromCars: number,
  toCars: number,
  params: PpfParams = DEFAULT_PPF_PARAMS
): number {
  if (fromCars === toCars) {
    return ppfMarginalOpportunityCostOfCar(fromCars, params)
  }
  const y1 = ppfComputersForCars(fromCars, params)
  const y2 = ppfComputersForCars(toCars, params)
  return Math.abs((y2 - y1) / (toCars - fromCars))
}

export type PpfEfficiencyStatus = 'efficient' | 'inefficient' | 'infeasible'

export function classifyPpfPoint(
  cars: number,
  computers: number,
  params: PpfParams = DEFAULT_PPF_PARAMS,
  tolerance = 25
): PpfEfficiencyStatus {
  if (cars < 0 || computers < 0 || cars > params.maxCars + tolerance) {
    return 'infeasible'
  }
  const maxFeasibleComputers = ppfComputersForCars(cars, params)
  if (computers > maxFeasibleComputers + tolerance) {
    return 'infeasible'
  }
  if (Math.abs(computers - maxFeasibleComputers) <= tolerance) {
    return 'efficient'
  }
  return 'inefficient'
}

export function generatePpfCurvePoints(
  params: PpfParams = DEFAULT_PPF_PARAMS,
  steps = 50
): Array<{ cars: number; computers: number }> {
  const pts: Array<{ cars: number; computers: number }> = []
  for (let i = 0; i <= steps; i++) {
    const cars = (params.maxCars * i) / steps
    pts.push({
      cars,
      computers: ppfComputersForCars(cars, params)
    })
  }
  return pts
}

export interface TextbookPpfPoint {
  id: 'A' | 'B' | 'C' | 'D' | 'E' | 'F'
  label: string
  cars: number
  computers: number
  status: PpfEfficiencyStatus
  description: string
}

export const TEXTBOOK_PPF_POINTS: TextbookPpfPoint[] = [
  {
    id: 'A',
    label: '點 A (600, 2,200)',
    cars: 600,
    computers: 2200,
    status: 'efficient',
    description: '落在 PPF 線上，屬於「有效率」生產組合：所有資源皆已充分利用。'
  },
  {
    id: 'B',
    label: '點 B (700, 2,000)',
    cars: 700,
    computers: 2000,
    status: 'efficient',
    description: '由點 A 移至點 B：多生產 100 輛汽車，必須放棄 200 台電腦（每輛車的機會成本為 2 台電腦）。'
  },
  {
    id: 'C',
    label: '點 C (700, 3,000)',
    cars: 700,
    computers: 3000,
    status: 'infeasible',
    description: '落在 PPF 外部，屬於「不可行」組合：以現有資源與技術無法達到。'
  },
  {
    id: 'D',
    label: '點 D (300, 1,000)',
    cars: 300,
    computers: 1000,
    status: 'inefficient',
    description: '落在 PPF 內部，屬於「無效率」組合（例如存在大規模失業）：若消除無效率，可同時增加兩種商品產量（如移往點 A）。'
  },
  {
    id: 'E',
    label: '點 E (950, 520)',
    cars: 950,
    computers: Math.round(ppfComputersForCars(950, DEFAULT_PPF_PARAMS)),
    status: 'efficient',
    description: '接近橫軸底端，PPF 斜率非常陡峭：連最擅長寫程式的電腦工程師都被調去造車，每多造 1 輛車的機會成本極高。'
  },
  {
    id: 'F',
    label: '點 F (150, 2,807)',
    cars: 150,
    computers: Math.round(ppfComputersForCars(150, DEFAULT_PPF_PARAMS)),
    status: 'efficient',
    description: '接近縱軸頂端，PPF 斜率相對平緩：把原本不擅長做電腦的汽車技工調回車廠，每多造 1 輛車只需放棄極少電腦。'
  }
]

// ---------------------------------------------------------------------------
// 2. Appendix: Emma's Demand Curve for Novels (Table A-1, Figures A-3 to A-5)
// ---------------------------------------------------------------------------

export type EmmaIncomeLevel = 20000 | 30000 | 40000

export const EMMA_INCOME_LEVELS: EmmaIncomeLevel[] = [20000, 30000, 40000]

/**
 * Exact formula matching Mankiw Table A-1 (p. 39):
 *   Income = $20,000 (D3): Q = 42 - 4P
 *   Income = $30,000 (D1): Q = 45 - 4P
 *   Income = $40,000 (D2): Q = 48 - 4P
 */
export function emmaNovelsDemanded(price: number, income: number): number {
  const q = 36 + 0.0003 * income - 4 * price
  return Math.max(0, Math.round(q * 100) / 100)
}

export interface Ch02Point2D {
  x: number
  y: number
}

/**
 * Calculates slope = Δy / Δx = (y2 - y1) / (x2 - x1).
 * Returns null if vertical line (Δx === 0).
 */
export function calculateSlope(p1: Ch02Point2D, p2: Ch02Point2D): number | null {
  const dx = p2.x - p1.x
  if (dx === 0) return null
  return (p2.y - p1.y) / dx
}

// ---------------------------------------------------------------------------
// 3. Problem 4: Larry, Moe, and Curly Piecewise PPF (p. 36)
// ---------------------------------------------------------------------------

export interface ThreeWorkerAllocation {
  id: 'A' | 'B' | 'C' | 'D'
  label: string
  lawns: number
  cars: number
  isEfficient: boolean
}

export const THREE_WORKER_ALLOCATIONS: ThreeWorkerAllocation[] = [
  { id: 'A', label: 'A：三人全天割草', lawns: 40, cars: 0, isEfficient: true },
  { id: 'B', label: 'B：三人全天洗車', lawns: 0, cars: 40, isEfficient: true },
  { id: 'C', label: 'C：三人各花一半時間', lawns: 20, cars: 20, isEfficient: false },
  { id: 'D', label: 'D：Larry 各半、Moe 只洗車、Curly 只割草', lawns: 25, cars: 25, isEfficient: true }
]

/**
 * Piecewise linear bowed-out PPF for Larry (1L or 1C/hr), Moe (1L or 2C/hr), Curly (2L or 1C/hr), 10 hrs/day:
 * Vertices in (lawns, cars): (0, 40) -> (20, 30) -> (30, 20) -> (40, 0)
 */
export function threeWorkerMaxCarsForLawns(lawns: number): number {
  const clamped = Math.max(0, Math.min(40, lawns))
  if (clamped <= 20) {
    // Curly switches from cars to lawns first (OC = 0.5 car per lawn)
    return 40 - 0.5 * clamped
  }
  if (clamped <= 30) {
    // Larry switches next (OC = 1 car per lawn)
    return 30 - (clamped - 20)
  }
  // Moe switches last (OC = 2 cars per lawn)
  return 20 - 2 * (clamped - 30)
}

// ---------------------------------------------------------------------------
// 4. Section 2-3b: Peter vs. Paula Tax Fairness (p. 31)
// ---------------------------------------------------------------------------

export interface TaxComparison {
  peterIncome: number
  peterTax: number
  peterRate: number
  paulaIncome: number
  paulaTax: number
  paulaRate: number
  totalRevenue: number
}

export function computeWellTaxComparison(peterTax: number, paulaTax: number): TaxComparison {
  const peterIncome = 100000
  const paulaIncome = 20000
  return {
    peterIncome,
    peterTax,
    peterRate: (peterTax / peterIncome) * 100,
    paulaIncome,
    paulaTax,
    paulaRate: (paulaTax / paulaIncome) * 100,
    totalRevenue: peterTax + paulaTax
  }
}

// ---------------------------------------------------------------------------
// 5. Table 1: 20 Propositions About Which Most Economists Agree (p. 32)
// ---------------------------------------------------------------------------

export interface ConsensusProposition {
  id: number
  agreePercent: number
  category: '市場與貿易' | '總體與財政' | '政府與社會'
  zh: string
  en: string
}

export const TABLE1_CONSENSUS_PROPOSITIONS: ConsensusProposition[] = [
  {
    id: 1,
    agreePercent: 93,
    category: '市場與貿易',
    zh: '租金上限（租金管制）會減少可用房屋的數量與品質。',
    en: 'A ceiling on rents reduces the quantity and quality of housing available.'
  },
  {
    id: 2,
    agreePercent: 93,
    category: '市場與貿易',
    zh: '關稅與進口配額通常會降低整體經濟福祉。',
    en: 'Tariffs and import quotas usually reduce general economic welfare.'
  },
  {
    id: 3,
    agreePercent: 90,
    category: '總體與財政',
    zh: '彈性與浮動匯率制度能提供有效的國際貨幣安排。',
    en: 'Flexible and floating exchange rates offer an effective international monetary arrangement.'
  },
  {
    id: 4,
    agreePercent: 90,
    category: '總體與財政',
    zh: '財政政策（減稅或增加政府支出）在未達充分就業的經濟體中具有顯著刺激效果。',
    en: 'Fiscal policy has a significant stimulative impact on a less than fully employed economy.'
  },
  {
    id: 5,
    agreePercent: 90,
    category: '市場與貿易',
    zh: '美國不應限制雇主將工作外包至國外。',
    en: 'The United States should not restrict employers from outsourcing work to foreign countries.'
  },
  {
    id: 6,
    agreePercent: 88,
    category: '總體與財政',
    zh: '美國等已開發國家的經濟成長能帶來更高的生活福祉。',
    en: 'Economic growth in developed countries like the United States leads to greater levels of well-being.'
  },
  {
    id: 7,
    agreePercent: 85,
    category: '市場與貿易',
    zh: '美國應該取消農業補貼。',
    en: 'The United States should eliminate agricultural subsidies.'
  },
  {
    id: 8,
    agreePercent: 85,
    category: '總體與財政',
    zh: '設計得當的財政政策可以提高長期的資本累積速率。',
    en: 'An appropriately designed fiscal policy can increase the long-run rate of capital formation.'
  },
  {
    id: 9,
    agreePercent: 85,
    category: '政府與社會',
    zh: '地方與州政府應取消對職業運動球隊的補貼。',
    en: 'Local and state governments should eliminate subsidies to professional sports franchises.'
  },
  {
    id: 10,
    agreePercent: 85,
    category: '總體與財政',
    zh: '若要平衡聯邦預算，應以整個景氣循環為週期，而非每年強制平衡。',
    en: 'If the federal budget is to be balanced, it should be done over the business cycle rather than yearly.'
  },
  {
    id: 11,
    agreePercent: 85,
    category: '政府與社會',
    zh: '若現行政策不變，未來 50 年內社會安全基金的收支缺口將大到難以維繫。',
    en: 'The gap between Social Security funds and expenditures will become unsustainably large within the next 50 years.'
  },
  {
    id: 12,
    agreePercent: 84,
    category: '政府與社會',
    zh: '現金補助比等值的實物補助更能提升受助者的福祉。',
    en: 'Cash payments increase the welfare of recipients to a greater degree than do transfers-in-kind of equal cash value.'
  },
  {
    id: 13,
    agreePercent: 83,
    category: '總體與財政',
    zh: '龐大的聯邦預算赤字對經濟有不利影響。',
    en: 'A large federal budget deficit has an adverse effect on the economy.'
  },
  {
    id: 14,
    agreePercent: 83,
    category: '政府與社會',
    zh: '所得重分配是政府的正當職責之一。',
    en: 'The redistribution of income in the United States is a legitimate role for the government.'
  },
  {
    id: 15,
    agreePercent: 83,
    category: '總體與財政',
    zh: '通貨膨脹主要由貨幣供給成長過快所引起。',
    en: 'Inflation is caused primarily by too much growth in the money supply.'
  },
  {
    id: 16,
    agreePercent: 82,
    category: '市場與貿易',
    zh: '美國不應禁止基因改造作物。',
    en: 'The United States should not ban genetically modified crops.'
  },
  {
    id: 17,
    agreePercent: 79,
    category: '市場與貿易',
    zh: '最低工資會提高年輕與低技術勞工的失業率。',
    en: 'A minimum wage increases unemployment among young and unskilled workers.'
  },
  {
    id: 18,
    agreePercent: 79,
    category: '政府與社會',
    zh: '政府應以「負所得稅」的方式重組社會福利制度。',
    en: 'The government should restructure the welfare system along the lines of a "negative income tax."'
  },
  {
    id: 19,
    agreePercent: 78,
    category: '政府與社會',
    zh: '污染稅與可交易污染許可證比直接設定污染上限更能有效控制污染。',
    en: 'Effluent taxes and marketable pollution permits represent a better approach to pollution control than pollution ceilings.'
  },
  {
    id: 20,
    agreePercent: 78,
    category: '市場與貿易',
    zh: '政府應減少或取消對乙醇燃料的補貼。',
    en: 'Government subsidies on ethanol in the United States should be reduced or eliminated.'
  }
]

// ---------------------------------------------------------------------------
// Formatting helper
// ---------------------------------------------------------------------------

export function formatNumber(value: number, decimals = 0): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })
}
