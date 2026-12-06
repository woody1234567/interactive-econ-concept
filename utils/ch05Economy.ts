// Pure economic models and calculations for Mankiw Chapter 5:
// Elasticity and Its Application (pp. 89-110)

export type ElasticityCategory =
  | 'perfectly-inelastic'
  | 'inelastic'
  | 'unit-elastic'
  | 'elastic'
  | 'perfectly-elastic'

export interface ElasticityResult {
  pctChangeP: number | null
  pctChangeQ: number | null
  elasticity: number | null // absolute value for demand, signed (>=0) for supply
  signedElasticity: number | null
  category: ElasticityCategory | null
  categoryZh: string
  categoryEn: string
  standardFrom1To2: number | null
  standardFrom2To1: number | null
}

export function roundTo(value: number, decimals = 2): number {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

export function formatCh05Dollar(value: number, decimals = 2): string {
  return `$${value.toFixed(decimals)}`
}

export function formatPercent(value: number, decimals = 1): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(decimals)}%`
}

/**
 * Standard percentage change: (to - from) / from * 100
 */
export function calcStandardPctChange(from: number, to: number): number | null {
  if (from === 0) return null
  return ((to - from) / from) * 100
}

/**
 * Midpoint percentage change: (v2 - v1) / ((v2 + v1) / 2) * 100
 */
export function calcMidpointPctChange(v1: number, v2: number): number | null {
  const midpoint = (v1 + v2) / 2
  if (midpoint === 0) return null
  return ((v2 - v1) / midpoint) * 100
}

export function classifyElasticity(value: number): {
  category: ElasticityCategory
  categoryZh: string
  categoryEn: string
} {
  if (!Number.isFinite(value)) {
    return {
      category: 'perfectly-elastic',
      categoryZh: '完全有彈性',
      categoryEn: 'Perfectly Elastic'
    }
  }
  const abs = Math.abs(value)
  if (abs < 1e-9) {
    return {
      category: 'perfectly-inelastic',
      categoryZh: '完全無彈性',
      categoryEn: 'Perfectly Inelastic'
    }
  }
  if (Math.abs(abs - 1) <= 0.01) {
    return {
      category: 'unit-elastic',
      categoryZh: '單一彈性',
      categoryEn: 'Unit Elastic'
    }
  }
  if (abs < 1) {
    return {
      category: 'inelastic',
      categoryZh: '缺乏彈性',
      categoryEn: 'Inelastic'
    }
  }
  return {
    category: 'elastic',
    categoryZh: '富有彈性',
    categoryEn: 'Elastic'
  }
}

/**
 * Computes Price Elasticity of Demand using the Midpoint Method (pp. 91-92).
 * Follows Mankiw's convention of reporting elasticity as a positive number (absolute value).
 */
export function calcPriceElasticityDemand(
  p1: number,
  q1: number,
  p2: number,
  q2: number
): ElasticityResult {
  const pctP = calcMidpointPctChange(p1, p2)
  const pctQ = calcMidpointPctChange(q1, q2)

  // Standard directional comparisons (to illustrate the base problem on p. 92)
  const stdP12 = calcStandardPctChange(p1, p2)
  const stdQ12 = calcStandardPctChange(q1, q2)
  const stdP21 = calcStandardPctChange(p2, p1)
  const stdQ21 = calcStandardPctChange(q2, q1)

  const standardFrom1To2 =
    stdP12 !== null && stdQ12 !== null && Math.abs(stdP12) > 1e-9
      ? Math.abs(stdQ12 / stdP12)
      : null
  const standardFrom2To1 =
    stdP21 !== null && stdQ21 !== null && Math.abs(stdP21) > 1e-9
      ? Math.abs(stdQ21 / stdP21)
      : null

  if (p1 === p2 && q1 === q2) {
    return {
      pctChangeP: 0,
      pctChangeQ: 0,
      elasticity: null,
      signedElasticity: null,
      category: null,
      categoryZh: '兩點相同',
      categoryEn: 'Identical Points',
      standardFrom1To2: null,
      standardFrom2To1: null
    }
  }

  if (p1 === p2 && q1 !== q2) {
    const cls = classifyElasticity(Infinity)
    return {
      pctChangeP: 0,
      pctChangeQ: pctQ,
      elasticity: Infinity,
      signedElasticity: Infinity,
      ...cls,
      standardFrom1To2: Infinity,
      standardFrom2To1: Infinity
    }
  }

  if (pctP === null || pctQ === null) {
    return {
      pctChangeP: pctP,
      pctChangeQ: pctQ,
      elasticity: null,
      signedElasticity: null,
      category: null,
      categoryZh: '無法計算',
      categoryEn: 'Undefined',
      standardFrom1To2,
      standardFrom2To1
    }
  }

  const signed = pctQ / pctP
  const absVal = Math.abs(signed)
  const cls = classifyElasticity(absVal)

  return {
    pctChangeP: pctP,
    pctChangeQ: pctQ,
    elasticity: absVal,
    signedElasticity: signed,
    ...cls,
    standardFrom1To2,
    standardFrom2To1
  }
}

/**
 * Computes Price Elasticity of Supply using the Midpoint Method (p. 99).
 */
export function calcPriceElasticitySupply(
  p1: number,
  q1: number,
  p2: number,
  q2: number
): ElasticityResult {
  const result = calcPriceElasticityDemand(p1, q1, p2, q2)
  return result
}

// FYI Box: A Few Elasticities from the Real World (p. 94)
export interface RealWorldElasticityItem {
  id: string
  goodZh: string
  goodEn: string
  elasticity: number
  noteZh: string
}

export const REAL_WORLD_ELASTICITIES: RealWorldElasticityItem[] = [
  { id: 'eggs', goodZh: '雞蛋', goodEn: 'Eggs', elasticity: 0.1, noteZh: '日常基本食材，幾乎沒有相近替代品' },
  { id: 'healthcare', goodZh: '醫療保健', goodEn: 'Healthcare', elasticity: 0.2, noteZh: '高度必需品，生病時難以因漲價而放棄就醫' },
  { id: 'rice', goodZh: '白米', goodEn: 'Rice', elasticity: 0.5, noteZh: '主食類必需品，消費習慣穩定' },
  { id: 'housing', goodZh: '住房', goodEn: 'Housing', elasticity: 0.7, noteZh: '基本居住需求，短期搬家調整成本高' },
  { id: 'beef', goodZh: '牛肉', goodEn: 'Beef', elasticity: 1.6, noteZh: '可輕鬆改買豬肉、雞肉等相近替代品' },
  { id: 'restaurant', goodZh: '餐廳外食', goodEn: 'Restaurant Meals', elasticity: 2.3, noteZh: '偏向非必需消費，漲價時容易改為在家自煮' },
  { id: 'mountain-dew', goodZh: '激浪汽水', goodEn: 'Mountain Dew', elasticity: 4.4, noteZh: '市場定義極窄，其他品牌汽水是幾乎完美的替代品' }
]

// 5-1e Total Revenue & Price Elasticity (Figures 2 & 3, pp. 94-96)
export function calcTotalRevenue(price: number, quantity: number): number {
  return price * quantity
}

export interface TotalRevenueComparison {
  p1: number
  q1: number
  p2: number
  q2: number
  tr1: number
  tr2: number
  deltaTR: number
  priceEffectArea: number // Area A (positive when P rises)
  quantityEffectArea: number // Area B (negative when Q falls)
  elasticity: number | null
  category: ElasticityCategory | null
  revenueDirection: 'increase' | 'decrease' | 'unchanged'
}

export function compareTotalRevenueChange(
  p1: number,
  q1: number,
  p2: number,
  q2: number
): TotalRevenueComparison {
  const tr1 = calcTotalRevenue(p1, q1)
  const tr2 = calcTotalRevenue(p2, q2)
  const deltaTR = tr2 - tr1
  const { elasticity, category } = calcPriceElasticityDemand(p1, q1, p2, q2)

  // Decompose deltaTR = (p2 - p1) * q2 + p1 * (q2 - q1)
  // When p2 > p1 and q2 < q1:
  //   Area A (gain from higher price on remaining units) = (p2 - p1) * q2
  //   Area B (loss from fewer units sold at old price) = p1 * (q1 - q2)
  //   deltaTR = Area A - Area B
  const priceEffectArea = (p2 - p1) * Math.min(q1, q2)
  const quantityEffectArea = Math.min(p1, p2) * (q2 - q1)

  let revenueDirection: 'increase' | 'decrease' | 'unchanged' = 'unchanged'
  if (deltaTR > 1e-6) revenueDirection = 'increase'
  else if (deltaTR < -1e-6) revenueDirection = 'decrease'

  return {
    p1,
    q1,
    p2,
    q2,
    tr1,
    tr2,
    deltaTR,
    priceEffectArea,
    quantityEffectArea,
    elasticity,
    category,
    revenueDirection
  }
}

// 5-1f Elasticity and Total Revenue along a Linear Demand Curve (Figure 4, p. 97)
// Textbook curve: Q = 14 - 2P (P from $0 to $7, Q from 14 down to 0)
export function linearDemandQuantity(price: number): number {
  return Math.max(0, 14 - 2 * price)
}

export function linearDemandPointElasticity(price: number): number {
  const q = linearDemandQuantity(price)
  if (q <= 0) return Infinity
  if (price <= 0) return 0
  // |dQ/dP| * (P/Q) = 2 * P / Q
  return (2 * price) / q
}

export interface LinearDemandRow {
  price: number
  quantity: number
  totalRevenue: number
}

export interface LinearDemandSegment {
  pHigh: number
  pLow: number
  qLow: number
  qHigh: number
  pctChangeP: number
  pctChangeQ: number
  elasticity: number
  category: ElasticityCategory
  categoryZh: string
}

export const LINEAR_DEMAND_ROWS: LinearDemandRow[] = [7, 6, 5, 4, 3, 2, 1, 0].map((price) => {
  const quantity = linearDemandQuantity(price)
  return {
    price,
    quantity,
    totalRevenue: calcTotalRevenue(price, quantity)
  }
})

export function getLinearDemandSegments(): LinearDemandSegment[] {
  const segments: LinearDemandSegment[] = []
  for (let i = 0; i < LINEAR_DEMAND_ROWS.length - 1; i++) {
    const high = LINEAR_DEMAND_ROWS[i]!
    const low = LINEAR_DEMAND_ROWS[i + 1]!
    const res = calcPriceElasticityDemand(high.price, high.quantity, low.price, low.quantity)
    segments.push({
      pHigh: high.price,
      pLow: low.price,
      qLow: high.quantity,
      qHigh: low.quantity,
      pctChangeP: Math.abs(res.pctChangeP ?? 0),
      pctChangeQ: Math.abs(res.pctChangeQ ?? 0),
      elasticity: res.elasticity ?? 0,
      category: res.category ?? 'inelastic',
      categoryZh: res.categoryZh
    })
  }
  return segments
}

// 5-1g Other Demand Elasticities (pp. 97-98)
export interface IncomeElasticityResult {
  elasticity: number | null
  goodType: 'inferior' | 'normal-necessity' | 'normal-luxury' | 'neutral' | null
  labelZh: string
  labelEn: string
}

export function calcIncomeElasticity(
  pctChangeQ: number,
  pctChangeIncome: number
): IncomeElasticityResult {
  if (Math.abs(pctChangeIncome) < 1e-9) {
    return { elasticity: null, goodType: null, labelZh: '所得未變動', labelEn: 'No Income Change' }
  }
  const elasticity = pctChangeQ / pctChangeIncome
  if (elasticity < -1e-9) {
    return { elasticity, goodType: 'inferior', labelZh: '劣等財（負所得彈性）', labelEn: 'Inferior Good' }
  }
  if (Math.abs(elasticity) <= 1e-9) {
    return { elasticity: 0, goodType: 'neutral', labelZh: '所得無關財', labelEn: 'Income Neutral' }
  }
  if (elasticity <= 1) {
    return {
      elasticity,
      goodType: 'normal-necessity',
      labelZh: '正常財 · 必需品（小正值）',
      labelEn: 'Normal Good (Necessity)'
    }
  }
  return {
    elasticity,
    goodType: 'normal-luxury',
    labelZh: '正常財 · 奢侈品（大正值）',
    labelEn: 'Normal Good (Luxury)'
  }
}

export interface CrossPriceElasticityResult {
  elasticity: number | null
  relationType: 'substitutes' | 'complements' | 'unrelated' | null
  labelZh: string
  labelEn: string
}

export function calcCrossPriceElasticity(
  pctChangeQ1: number,
  pctChangeP2: number
): CrossPriceElasticityResult {
  if (Math.abs(pctChangeP2) < 1e-9) {
    return { elasticity: null, relationType: null, labelZh: '商品 2 價格未變動', labelEn: 'No Price Change' }
  }
  const elasticity = pctChangeQ1 / pctChangeP2
  if (elasticity > 1e-9) {
    return { elasticity, relationType: 'substitutes', labelZh: '替代品（正交叉彈性）', labelEn: 'Substitutes' }
  }
  if (elasticity < -1e-9) {
    return { elasticity, relationType: 'complements', labelZh: '互補品（負交叉彈性）', labelEn: 'Complements' }
  }
  return { elasticity: 0, relationType: 'unrelated', labelZh: '無關商品', labelEn: 'Unrelated Goods' }
}

// 5-2c Varying Price Elasticity of Supply (Figure 6, p. 101)
// Textbook points: (100, $3), (200, $4), (500, $12), (525, $15)
export interface SupplyCapacityRegion {
  id: 'idle-capacity' | 'near-capacity'
  titleZh: string
  p1: number
  q1: number
  p2: number
  q2: number
  elasticityResult: ElasticityResult
}

export function getCapacitySupplyRegions(): SupplyCapacityRegion[] {
  return [
    {
      id: 'idle-capacity',
      titleZh: '低產量區間（工廠有閒置產能）',
      p1: 3,
      q1: 100,
      p2: 4,
      q2: 200,
      elasticityResult: calcPriceElasticitySupply(3, 100, 4, 200)
    },
    {
      id: 'near-capacity',
      titleZh: '高產量區間（接近產能上限）',
      p1: 12,
      q1: 500,
      p2: 15,
      q2: 525,
      elasticityResult: calcPriceElasticitySupply(12, 500, 15, 525)
    }
  ]
}

// 5-3 Three Applications of Supply, Demand, and Elasticity (pp. 101-107)

// 5-3a Wheat Market (Figure 7, p. 102)
export interface WheatSimulationResult {
  p1: number
  q1: number
  tr1: number
  p2: number
  q2: number
  tr2: number
  deltaTR: number
  demandElasticity: number
  farmersBetterOff: boolean
}

/**
 * Simulates a rightward supply shift in the wheat market.
 * At default ('inelastic', shift=1.0), reproduces Figure 7 exactly:
 *   (P1=$3, Q1=100, TR=$300) -> (P2=$2, Q2=110, TR=$220).
 */
export function simulateWheatMarket(
  demandMode: 'inelastic' | 'elastic',
  supplyShiftFactor = 1 // 0 to 1.5; 1 = textbook hybrid discovery (+20% yield)
): WheatSimulationResult {
  const p1 = 3
  const q1 = 100
  const tr1 = p1 * q1

  // Linear demand through (100, 3):
  // Inelastic (Fig 7): passes through (100, 3) and (110, 2) => P = 13 - 0.1Q  (slope -0.1)
  // Elastic (comparison): passes through (100, 3) and (130, 2.7) => P = 4 - 0.01Q (slope -0.01)
  // Supply S1 passes through (100, 3) with slope +0.05: P = -2 + 0.05Q
  // Hybrid discovery shifts S rightward by deltaQ = 30 * supplyShiftFactor:
  //   At inelastic: 13 - 0.1Q = -2 + 0.05(Q - 30*s) => 15 + 1.5s = 0.15Q => Q2 = 100 + 10s, P2 = 3 - s
  //   At elastic:   4 - 0.01Q = -2 + 0.05(Q - 30*s) => 6 + 1.5s = 0.06Q => Q2 = 100 + 25s, P2 = 3 - 0.25s
  const s = Math.max(0, Math.min(1.5, supplyShiftFactor))

  let q2: number
  let p2: number
  if (demandMode === 'inelastic') {
    q2 = roundTo(100 + 10 * s, 2)
    p2 = roundTo(3 - 1 * s, 2)
  } else {
    q2 = roundTo(100 + 25 * s, 2)
    p2 = roundTo(3 - 0.25 * s, 2)
  }

  const tr2 = roundTo(p2 * q2, 2)
  const deltaTR = roundTo(tr2 - tr1, 2)
  const res = calcPriceElasticityDemand(p1, q1, p2, q2)

  return {
    p1,
    q1,
    tr1,
    p2,
    q2,
    tr2,
    deltaTR,
    demandElasticity: res.elasticity ?? 0,
    farmersBetterOff: deltaTR > 0
  }
}

// 5-3b OPEC Oil Market (Figure 8, p. 105)
export interface OpecSimulationResult {
  horizon: 'short-run' | 'long-run'
  p1: number
  q1: number
  p2: number
  q2: number
  priceChangePct: number
  quantityChangePct: number
  revenue1: number
  revenue2: number
  revenueChangePct: number
}

/**
 * Simulates the SAME horizontal leftward supply shift (OPEC cut) in short run vs. long run.
 * Initial equilibrium is (Q1 = 100, P1 = 50).
 * Short run: steep D (slope -1.2) and steep S (slope +1.2).
 * Long run: flat D (slope -0.25) and flat S (slope +0.25).
 */
export function simulateOpecMarket(
  horizon: 'short-run' | 'long-run',
  horizontalCut = 20 // units of oil cut at every price
): OpecSimulationResult {
  const p1 = 50
  const q1 = 100
  const cut = Math.max(0, Math.min(40, horizontalCut))

  // Demand: P = p1 - dSlope * (Q - q1)
  // Supply shifted left by `cut`: P = p1 + sSlope * (Q - (q1 - cut))
  // Equilibrium: -dSlope*(Q - q1) = sSlope*(Q - q1 + cut)
  // => Q - q1 = -(sSlope / (dSlope + sSlope)) * cut
  const dSlope = horizon === 'short-run' ? 1.2 : 0.25
  const sSlope = horizon === 'short-run' ? 1.2 : 0.25

  const deltaQ = -(sSlope / (dSlope + sSlope)) * cut
  const q2 = roundTo(q1 + deltaQ, 2)
  const p2 = roundTo(p1 - dSlope * deltaQ, 2)

  const revenue1 = roundTo(p1 * q1, 2)
  const revenue2 = roundTo(p2 * q2, 2)

  return {
    horizon,
    p1,
    q1,
    p2,
    q2,
    priceChangePct: roundTo(((p2 - p1) / p1) * 100, 1),
    quantityChangePct: roundTo(((q2 - q1) / q1) * 100, 1),
    revenue1,
    revenue2,
    revenueChangePct: roundTo(((revenue2 - revenue1) / revenue1) * 100, 1)
  }
}

// 5-3c Drug Interdiction vs. Drug Education (Figure 9, p. 106)
export interface DrugPolicySimulationResult {
  policy: 'interdiction' | 'education'
  horizon: 'short-run' | 'long-run'
  p1: number
  q1: number
  p2: number
  q2: number
  spending1: number
  spending2: number
  spendingDelta: number
  drugUseFalls: boolean
  crimePressure: 'increase' | 'decrease'
}

export function simulateDrugPolicy(
  policy: 'interdiction' | 'education',
  horizon: 'short-run' | 'long-run' = 'short-run'
): DrugPolicySimulationResult {
  const p1 = 50
  const q1 = 100
  const spending1 = p1 * q1 // $5,000

  // Short-run demand is inelastic (steep, slope -2.0); long-run demand is elastic (flat, slope -0.3)
  // Supply slope = +0.5
  const dSlope = horizon === 'short-run' ? 2.0 : 0.3
  const sSlope = 0.5

  let q2: number
  let p2: number

  if (policy === 'interdiction') {
    // Supply shifts left by 25 units
    const shift = 25
    const deltaQ = -(sSlope / (dSlope + sSlope)) * shift
    q2 = roundTo(q1 + deltaQ, 2)
    p2 = roundTo(p1 - dSlope * deltaQ, 2)
  } else {
    // Education shifts demand left by 25 units
    const shift = 25
    const deltaQ = -(dSlope / (dSlope + sSlope)) * shift
    q2 = roundTo(q1 + deltaQ, 2)
    p2 = roundTo(p1 + sSlope * deltaQ, 2)
  }

  const spending2 = roundTo(p2 * q2, 2)
  const spendingDelta = roundTo(spending2 - spending1, 2)

  return {
    policy,
    horizon,
    p1,
    q1,
    p2,
    q2,
    spending1,
    spending2,
    spendingDelta,
    drugUseFalls: q2 < q1,
    crimePressure: spendingDelta > 0 ? 'increase' : 'decrease'
  }
}
