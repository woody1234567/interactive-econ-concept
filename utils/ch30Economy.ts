// Chapter 30: Money Growth and Inflation
// Pure TypeScript economic models, historical series, and assessment data.

export interface CompoundPriceResult {
  basePrice: number
  annualRatePct: number
  years: number
  multiplier: number
  finalPrice: number
  totalPctIncrease: number
}

export function calcCompoundPriceLevel(
  basePrice: number,
  annualRatePct: number,
  years: number
): CompoundPriceResult {
  const safeBase = Math.max(0.01, basePrice)
  const safeYears = Math.max(0, years)
  const rate = annualRatePct / 100
  const multiplier = Math.pow(1 + rate, safeYears)
  const finalPrice = safeBase * multiplier
  const totalPctIncrease = (multiplier - 1) * 100
  return {
    basePrice: safeBase,
    annualRatePct,
    years: safeYears,
    multiplier,
    finalPrice,
    totalPctIncrease
  }
}

export interface HistoricalInflationCase {
  id: string
  period: string
  region: string
  category: 'deflation' | 'moderate' | 'high' | 'hyperinflation'
  rateLabel: string
  annualizedPct: number
  summary: string
  impact: string
}

export const HISTORICAL_INFLATION_CASES: HistoricalInflationCase[] = [
  {
    id: 'us-1880-1896',
    period: '1880–1896',
    region: '美國（金本位時期）',
    category: 'deflation',
    rateLabel: '16 年累計 -23%',
    annualizedPct: -1.6,
    summary: '19 世紀末美國經歷長期通貨緊縮，整體物價水準在 16 年間下跌 23%。',
    impact: '農產品價格下跌導致背負固定金額債務的農民收入銳減，還債壓力大增，成為 1896 年總統大選的核心政治爭議。'
  },
  {
    id: 'japan-2012',
    period: '2012 年',
    region: '日本',
    category: 'deflation',
    rateLabel: '-0.1% / 年',
    annualizedPct: -0.1,
    summary: '日本長期面臨物價停滯甚至微幅下跌，1998 至 2012 年間整體物價累計下降約 4%。',
    impact: '溫和通縮往往伴隨消費與投資需求疲軟，考驗央行的政策空間。'
  },
  {
    id: 'us-2002-2012',
    period: '2002–2012',
    region: '美國（溫和通膨期）',
    category: 'moderate',
    rateLabel: '平均 +2.5% / 年',
    annualizedPct: 2.5,
    summary: '現代多數成熟經濟體維持每年約 2%–3% 的溫和通膨（2012 年美國為 2.1%）。',
    impact: '物價變動相對可預期，對日常交易與長期契約的干擾較低。'
  },
  {
    id: 'us-1970s',
    period: '1970 年代',
    region: '美國（高通膨期）',
    category: 'high',
    rateLabel: '平均 +7.8% / 年',
    annualizedPct: 7.8,
    summary: '短短十年間整體物價水準翻倍以上，通膨躍升為民調中最受關注的全國危機。',
    impact: '政府甚至發起「立即打擊通膨（WIN）」運動，高通膨成為 1980 年總統大選的重要勝負關鍵。'
  },
  {
    id: 'emerging-2012',
    period: '2012 年',
    region: '俄羅斯／印度／委內瑞拉',
    category: 'high',
    rateLabel: '+5.1% ~ +21.1% / 年',
    annualizedPct: 21.1,
    summary: '跨國通膨差異極大：同年俄羅斯 5.1%、印度 9.3%，委內瑞拉則高達 21.1%。',
    impact: '高平均通膨通常伴隨劇烈波動，使家庭與企業難以規劃儲蓄與長期投資。'
  },
  {
    id: 'zimbabwe-2008',
    period: '2008 年 2 月',
    region: '辛巴威',
    category: 'hyperinflation',
    rateLabel: '官方 +24,000% / 年',
    annualizedPct: 24000,
    summary: '政府以大量印鈔彌補龐大財政赤字，引發史上最極端的惡性通貨膨脹之一。',
    impact: '央行陸續印製 1,000 萬甚至 10 兆面額紙鈔，舊小額紙幣幾乎淪為廢紙，最終改用美元與南非蘭特才止血。'
  }
]

// ── Section 2: Money Supply, Money Demand, and Monetary Equilibrium ──

export interface MoneyMarketEquilibrium {
  moneySupply: number
  demandFactor: number
  priceLevel: number
  valueOfMoney: number
}

/**
 * Long-run classical money market:
 * Money Demand: M^d = demandFactor * P = demandFactor / (1/P)
 * Equilibrium M^s = M^d => P = M^s / demandFactor, 1/P = demandFactor / M^s
 * Default baseline: M^s = 100, demandFactor = 50 => P = 2, 1/P = 0.5
 * Doubling M^s to 200 => P = 4, 1/P = 0.25
 */
export function calcMoneyMarketEquilibrium(
  moneySupply: number,
  demandFactor: number = 50
): MoneyMarketEquilibrium {
  const safeMs = Math.max(10, moneySupply)
  const safeK = Math.max(10, demandFactor)
  const priceLevel = safeMs / safeK
  const valueOfMoney = safeK / safeMs
  return {
    moneySupply: safeMs,
    demandFactor: safeK,
    priceLevel,
    valueOfMoney
  }
}

export interface MoneyDemandPoint {
  m: number
  valueOfMoney: number
  priceLevel: number
}

export function getMoneyDemandCurvePoints(
  demandFactor: number = 50,
  minValueOfMoney: number = 0.16,
  maxValueOfMoney: number = 1.0,
  steps: number = 32
): MoneyDemandPoint[] {
  const safeK = Math.max(10, demandFactor)
  const points: MoneyDemandPoint[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const valueOfMoney = maxValueOfMoney - t * (maxValueOfMoney - minValueOfMoney)
    const priceLevel = 1 / valueOfMoney
    const m = safeK * priceLevel
    points.push({ m, valueOfMoney, priceLevel })
  }
  return points
}

export interface MoneyMarketDisequilibrium {
  testPriceLevel: number
  testValueOfMoney: number
  quantityDemanded: number
  quantitySupplied: number
  excessSupply: number
  status: 'excess-supply' | 'excess-demand' | 'equilibrium'
}

export function calcMoneyMarketDisequilibrium(
  moneySupply: number,
  demandFactor: number,
  testPriceLevel: number
): MoneyMarketDisequilibrium {
  const safeP = Math.max(0.25, testPriceLevel)
  const quantityDemanded = demandFactor * safeP
  const excessSupply = moneySupply - quantityDemanded
  let status: MoneyMarketDisequilibrium['status'] = 'equilibrium'
  if (excessSupply > 0.5) status = 'excess-supply'
  else if (excessSupply < -0.5) status = 'excess-demand'

  return {
    testPriceLevel: safeP,
    testValueOfMoney: 1 / safeP,
    quantityDemanded,
    quantitySupplied: moneySupply,
    excessSupply,
    status
  }
}

// ── Section 3: Classical Dichotomy & Monetary Neutrality ──

export interface VariableClassificationItem {
  id: string
  labelZh: string
  labelEn: string
  example: string
  type: 'nominal' | 'real'
  explanation: string
}

export const VARIABLE_CLASSIFICATION_ITEMS: VariableClassificationItem[] = [
  {
    id: 'nominal-gdp',
    labelZh: '名目 GDP',
    labelEn: 'Nominal GDP',
    example: '今年全國總產值 10 兆美元',
    type: 'nominal',
    explanation: '以當期貨幣單位（美元）衡量總產出價值，屬於名目變數。'
  },
  {
    id: 'real-gdp',
    labelZh: '實質 GDP',
    labelEn: 'Real GDP',
    example: '今年全國實際生產的商品與服務總量',
    type: 'real',
    explanation: '排除物價變動、衡量實體產出數量，屬於實質變數。'
  },
  {
    id: 'corn-dollar-price',
    labelZh: '玉米的美元價格',
    labelEn: 'Dollar Price of Corn',
    example: '每蒲式耳玉米售價 2 美元',
    type: 'nominal',
    explanation: '以貨幣單位報價，當貨幣供給加倍時，長期也會跟著加倍。'
  },
  {
    id: 'relative-price',
    labelZh: '玉米對小麥的相對價格',
    labelEn: 'Relative Price (Corn / Wheat)',
    example: '1 蒲式耳玉米可換 2 蒲式耳小麥',
    type: 'real',
    explanation: '兩者價格相除時美元符號會消掉，留下純粹的實體交換比例，屬於實質變數。'
  },
  {
    id: 'nominal-wage',
    labelZh: '名目時薪',
    labelEn: 'Nominal Wage',
    example: '每小時薪資 20 美元',
    type: 'nominal',
    explanation: '以美元金額計價的工資，屬於名目變數。'
  },
  {
    id: 'real-wage',
    labelZh: '實質薪資',
    labelEn: 'Real Wage',
    example: '工作 1 小時可換取 10 蒲式耳玉米',
    type: 'real',
    explanation: '經物價校正後，衡量每單位勞動可換取的實體商品數量，屬於實質變數。'
  },
  {
    id: 'nominal-rate',
    labelZh: '名目利率',
    labelEn: 'Nominal Interest Rate',
    example: '銀行公告定存年利率 7%',
    type: 'nominal',
    explanation: '衡量帳戶中的美元數字每年增加多快，屬於名目變數。'
  },
  {
    id: 'real-rate',
    labelZh: '實質利率',
    labelEn: 'Real Interest Rate',
    example: '扣除通膨後購買力每年增加 4%',
    type: 'real',
    explanation: '衡量今日商品與未來商品之間的交換比率，屬於實質變數。'
  }
]

export interface MonetaryNeutralityState {
  moneyMultiplier: number
  // Nominal variables (scale proportionally)
  cornPriceUsd: number
  wheatPriceUsd: number
  nominalWageUsd: number
  nominalGdpUsd: number
  // Real variables (invariant in the long run)
  relativeCornToWheat: number
  realWageInCorn: number
  realGdpUnits: number
  realInterestRatePct: number
}

export function calcMonetaryNeutrality(moneyMultiplier: number): MonetaryNeutralityState {
  const m = Math.max(0.25, moneyMultiplier)
  const cornPriceUsd = 2 * m
  const wheatPriceUsd = 1 * m
  const nominalWageUsd = 20 * m
  const realGdpUnits = 1000
  const nominalGdpUsd = cornPriceUsd * realGdpUnits

  return {
    moneyMultiplier: m,
    cornPriceUsd,
    wheatPriceUsd,
    nominalWageUsd,
    nominalGdpUsd,
    relativeCornToWheat: cornPriceUsd / wheatPriceUsd,
    realWageInCorn: nominalWageUsd / cornPriceUsd,
    realGdpUnits,
    realInterestRatePct: 4
  }
}

// ── Section 4: Velocity and the Quantity Equation (M * V = P * Y) ──

export interface VelocityResult {
  priceLevel: number
  realOutput: number
  moneySupply: number
  nominalGdp: number
  velocity: number
}

export function calcVelocity(
  priceLevel: number,
  realOutput: number,
  moneySupply: number
): VelocityResult {
  const safeP = Math.max(0.01, priceLevel)
  const safeY = Math.max(0.01, realOutput)
  const safeM = Math.max(0.01, moneySupply)
  const nominalGdp = safeP * safeY
  const velocity = nominalGdp / safeM
  return {
    priceLevel: safeP,
    realOutput: safeY,
    moneySupply: safeM,
    nominalGdp,
    velocity
  }
}

export interface QuantityGrowthResult {
  moneyGrowthPct: number
  velocityGrowthPct: number
  realOutputGrowthPct: number
  approxNominalGdpGrowthPct: number
  approxInflationPct: number
  exactInflationPct: number
  requiredMoneyGrowthForZeroInflationPct: number
}

export function calcQuantityGrowthPolicy(
  moneyGrowthPct: number,
  velocityGrowthPct: number,
  realOutputGrowthPct: number
): QuantityGrowthResult {
  const approxNominalGdpGrowthPct = moneyGrowthPct + velocityGrowthPct
  const approxInflationPct = approxNominalGdpGrowthPct - realOutputGrowthPct

  const mFactor = 1 + moneyGrowthPct / 100
  const vFactor = 1 + velocityGrowthPct / 100
  const yFactor = Math.max(0.01, 1 + realOutputGrowthPct / 100)
  const exactPriceFactor = (mFactor * vFactor) / yFactor
  const exactInflationPct = (exactPriceFactor - 1) * 100

  const requiredMoneyGrowthForZeroInflationPct = (yFactor / Math.max(0.01, vFactor) - 1) * 100

  return {
    moneyGrowthPct,
    velocityGrowthPct,
    realOutputGrowthPct,
    approxNominalGdpGrowthPct,
    approxInflationPct,
    exactInflationPct,
    requiredMoneyGrowthForZeroInflationPct
  }
}

export interface UsQuantityHistoryPoint {
  year: number
  nominalGdpIndex: number
  m2Index: number
  velocityIndex: number
}

// Indexed to 1960 = 100, representing the 1960–2012 U.S. historical trajectory
export const US_QUANTITY_HISTORY: UsQuantityHistoryPoint[] = [
  { year: 1960, nominalGdpIndex: 100, m2Index: 100, velocityIndex: 100 },
  { year: 1965, nominalGdpIndex: 137, m2Index: 145, velocityIndex: 94 },
  { year: 1970, nominalGdpIndex: 198, m2Index: 201, velocityIndex: 99 },
  { year: 1975, nominalGdpIndex: 312, m2Index: 325, velocityIndex: 96 },
  { year: 1980, nominalGdpIndex: 528, m2Index: 513, velocityIndex: 103 },
  { year: 1985, nominalGdpIndex: 805, m2Index: 801, velocityIndex: 100 },
  { year: 1990, nominalGdpIndex: 1105, m2Index: 1052, velocityIndex: 105 },
  { year: 1995, nominalGdpIndex: 1418, m2Index: 1170, velocityIndex: 121 },
  { year: 2000, nominalGdpIndex: 1898, m2Index: 1580, velocityIndex: 120 },
  { year: 2005, nominalGdpIndex: 2410, m2Index: 2150, velocityIndex: 112 },
  { year: 2008, nominalGdpIndex: 2710, m2Index: 2560, velocityIndex: 106 },
  { year: 2012, nominalGdpIndex: 2980, m2Index: 3220, velocityIndex: 93 }
]

// ── Section 5: Hyperinflation & The Inflation Tax ──

export interface MonthlyInflationResult {
  monthlyRatePct: number
  annualMultiplier: number
  annualRatePct: number
  isHyperinflation: boolean
}

export function calcMonthlyToAnnualInflation(monthlyRatePct: number): MonthlyInflationResult {
  const safeMonthly = Math.max(-50, monthlyRatePct)
  const annualMultiplier = Math.pow(1 + safeMonthly / 100, 12)
  const annualRatePct = (annualMultiplier - 1) * 100
  return {
    monthlyRatePct: safeMonthly,
    annualMultiplier,
    annualRatePct,
    isHyperinflation: safeMonthly >= 50
  }
}

export interface HyperinflationSeriesPoint {
  year: number
  moneyLog10: number
  priceLog10: number
}

export interface HyperinflationCountryData {
  id: 'austria' | 'hungary' | 'germany' | 'poland'
  nameZh: string
  nameEn: string
  baseLabel: string
  yTicksLog10: number[]
  summary: string
  points: HyperinflationSeriesPoint[]
}

export const HYPERINFLATION_COUNTRIES: HyperinflationCountryData[] = [
  {
    id: 'austria',
    nameZh: '奧地利',
    nameEn: 'Austria',
    baseLabel: '1921 年 1 月 = 100',
    yTicksLog10: [2, 3, 4, 5],
    summary: '1921–1922 年間貨幣供給與物價同步飆升百倍以上；1922 年底財政改革停止印鈔後，物價迅速平穩。',
    points: [
      { year: 1921.0, moneyLog10: 2.0, priceLog10: 2.0 },
      { year: 1921.5, moneyLog10: 2.25, priceLog10: 2.15 },
      { year: 1922.0, moneyLog10: 2.85, priceLog10: 3.05 },
      { year: 1922.5, moneyLog10: 3.5, priceLog10: 3.7 },
      { year: 1922.8, moneyLog10: 4.15, priceLog10: 4.25 },
      { year: 1923.5, moneyLog10: 4.22, priceLog10: 4.18 },
      { year: 1924.5, moneyLog10: 4.3, priceLog10: 4.28 }
    ]
  },
  {
    id: 'hungary',
    nameZh: '匈牙利',
    nameEn: 'Hungary',
    baseLabel: '1921 年 7 月 = 100',
    yTicksLog10: [2, 3, 4, 5],
    summary: '1922 至 1924 年貨幣發行加速，物價指數幾乎以相同斜率攀升；1924 年啟動財政整頓後雙雙止漲。',
    points: [
      { year: 1921.5, moneyLog10: 2.0, priceLog10: 2.0 },
      { year: 1922.0, moneyLog10: 2.2, priceLog10: 2.28 },
      { year: 1922.5, moneyLog10: 2.4, priceLog10: 2.55 },
      { year: 1923.0, moneyLog10: 2.75, priceLog10: 2.9 },
      { year: 1923.5, moneyLog10: 3.25, priceLog10: 3.65 },
      { year: 1924.0, moneyLog10: 3.9, priceLog10: 4.3 },
      { year: 1924.5, moneyLog10: 4.25, priceLog10: 4.65 },
      { year: 1925.0, moneyLog10: 4.35, priceLog10: 4.68 }
    ]
  },
  {
    id: 'germany',
    nameZh: '德國（威瑪共和）',
    nameEn: 'Germany',
    baseLabel: '1921 年 1 月 = 100',
    yTicksLog10: [2, 4, 6, 8, 10, 12, 14],
    summary: '史上最著名的惡性通膨之一：1923 年下半年貨幣供給與物價雙雙突破 10 兆倍，直到 1923 年底發行新貨幣並改革財政才嘎然而止。',
    points: [
      { year: 1921.0, moneyLog10: 2.0, priceLog10: 2.0 },
      { year: 1922.0, moneyLog10: 2.25, priceLog10: 2.4 },
      { year: 1922.8, moneyLog10: 2.9, priceLog10: 3.4 },
      { year: 1923.3, moneyLog10: 4.2, priceLog10: 4.8 },
      { year: 1923.7, moneyLog10: 7.5, priceLog10: 8.2 },
      { year: 1923.9, moneyLog10: 12.6, priceLog10: 13.0 },
      { year: 1924.5, moneyLog10: 12.8, priceLog10: 13.05 },
      { year: 1925.0, moneyLog10: 12.9, priceLog10: 13.1 }
    ]
  },
  {
    id: 'poland',
    nameZh: '波蘭',
    nameEn: 'Poland',
    baseLabel: '1921 年 1 月 = 100',
    yTicksLog10: [2, 3, 4, 5, 6, 7],
    summary: '1921 至 1924 年初波蘭印鈔彌補戰後財政赤字，物價與貨幣線幾乎重疊上揚；停止貨幣融資後立即回穩。',
    points: [
      { year: 1921.0, moneyLog10: 2.0, priceLog10: 2.0 },
      { year: 1922.0, moneyLog10: 2.6, priceLog10: 2.45 },
      { year: 1922.8, moneyLog10: 3.1, priceLog10: 3.0 },
      { year: 1923.3, moneyLog10: 3.8, priceLog10: 3.7 },
      { year: 1923.8, moneyLog10: 5.0, priceLog10: 5.1 },
      { year: 1924.2, moneyLog10: 6.3, priceLog10: 6.35 },
      { year: 1924.8, moneyLog10: 6.35, priceLog10: 6.4 }
    ]
  }
]

// ── Section 6: The Fisher Effect ──

export interface FisherEffectResult {
  realRatePct: number
  expectedInflationPct: number
  actualInflationPct: number
  nominalRatePct: number
  realizedRealRatePct: number
  inflationSurprisePct: number
}

export function calcFisherEffect(
  realRatePct: number,
  expectedInflationPct: number,
  actualInflationPct?: number
): FisherEffectResult {
  const actualPi = actualInflationPct ?? expectedInflationPct
  const nominalRatePct = realRatePct + expectedInflationPct
  const realizedRealRatePct = nominalRatePct - actualPi
  const inflationSurprisePct = actualPi - expectedInflationPct
  return {
    realRatePct,
    expectedInflationPct,
    actualInflationPct: actualPi,
    nominalRatePct,
    realizedRealRatePct,
    inflationSurprisePct
  }
}

export interface UsFisherHistoryPoint {
  year: number
  nominalRatePct: number
  inflationPct: number
}

// Annual/multi-year representative U.S. 3-month T-bill & CPI inflation (1960–2012)
export const US_FISHER_HISTORY: UsFisherHistoryPoint[] = [
  { year: 1960, nominalRatePct: 2.9, inflationPct: 1.7 },
  { year: 1963, nominalRatePct: 3.2, inflationPct: 1.3 },
  { year: 1966, nominalRatePct: 4.9, inflationPct: 2.9 },
  { year: 1969, nominalRatePct: 6.7, inflationPct: 5.5 },
  { year: 1972, nominalRatePct: 4.1, inflationPct: 3.2 },
  { year: 1974, nominalRatePct: 7.9, inflationPct: 11.0 },
  { year: 1976, nominalRatePct: 5.0, inflationPct: 5.7 },
  { year: 1979, nominalRatePct: 10.0, inflationPct: 11.3 },
  { year: 1981, nominalRatePct: 14.0, inflationPct: 10.3 },
  { year: 1984, nominalRatePct: 9.6, inflationPct: 4.3 },
  { year: 1987, nominalRatePct: 5.8, inflationPct: 3.6 },
  { year: 1990, nominalRatePct: 7.5, inflationPct: 5.4 },
  { year: 1993, nominalRatePct: 3.0, inflationPct: 3.0 },
  { year: 1996, nominalRatePct: 5.0, inflationPct: 2.9 },
  { year: 2000, nominalRatePct: 5.8, inflationPct: 3.4 },
  { year: 2003, nominalRatePct: 1.0, inflationPct: 2.3 },
  { year: 2006, nominalRatePct: 4.7, inflationPct: 3.2 },
  { year: 2009, nominalRatePct: 0.2, inflationPct: -0.4 },
  { year: 2012, nominalRatePct: 0.1, inflationPct: 2.1 }
]

// ── Section 7: Inflation Fallacy, Shoeleather, Menu Costs & Relative-Price Variability ──

export interface RealRaiseResult {
  nominalRaisePct: number
  inflationPct: number
  realRaisePct: number
}

export function calcRealRaise(nominalRaisePct: number, inflationPct: number): RealRaiseResult {
  return {
    nominalRaisePct,
    inflationPct,
    realRaisePct: nominalRaisePct - inflationPct
  }
}

export interface ShoeleatherResult {
  monthlySpend: number
  tripsPerMonth: number
  withdrawalPerTrip: number
  averageCashHeld: number
  annualInflationLossOnCash: number
}

export function calcShoeleatherWithdrawal(
  monthlySpend: number,
  tripsPerMonth: number,
  annualInflationPct: number
): ShoeleatherResult {
  const safeSpend = Math.max(10, monthlySpend)
  const safeTrips = Math.max(1, Math.round(tripsPerMonth))
  const withdrawalPerTrip = safeSpend / safeTrips
  const averageCashHeld = withdrawalPerTrip / 2
  const annualInflationLossOnCash = averageCashHeld * (Math.max(0, annualInflationPct) / 100)
  return {
    monthlySpend: safeSpend,
    tripsPerMonth: safeTrips,
    withdrawalPerTrip,
    averageCashHeld,
    annualInflationLossOnCash
  }
}

export interface RelativePriceMonthPoint {
  month: number
  relativePriceIndex: number
  menuPriceIndex: number
  economyPriceIndex: number
}

/**
 * Simulates a restaurant that reprints its menu `reprintsPerYear` times per year
 * while the rest of the economy experiences `annualInflationPct` steady inflation.
 */
export function calcRelativePricePath(
  annualInflationPct: number,
  reprintsPerYear: number = 1
): RelativePriceMonthPoint[] {
  const safeReprints = Math.max(1, Math.min(12, Math.round(reprintsPerYear)))
  const monthlyInflation = annualInflationPct / 100 / 12
  const cycleLength = 12 / safeReprints
  const points: RelativePriceMonthPoint[] = []

  let currentMenuPrice = 100
  for (let month = 1; month <= 12; month++) {
    const economyPriceIndex = 100 * (1 + monthlyInflation * (month - 1))
    const isReprintMonth = (month - 1) % Math.max(1, Math.round(cycleLength)) === 0
    if (isReprintMonth) {
      // Reset menu price slightly ahead of economy price so average relative price stays near 100
      currentMenuPrice = economyPriceIndex * (1 + (monthlyInflation * (cycleLength - 1)) / 2)
    }
    const relativePriceIndex = (currentMenuPrice / economyPriceIndex) * 100
    points.push({
      month,
      relativePriceIndex,
      menuPriceIndex: currentMenuPrice,
      economyPriceIndex
    })
  }
  return points
}

// ── Section 8: Inflation-Induced Tax Distortions ──

export interface InterestTaxDistortionResult {
  realRatePct: number
  inflationPct: number
  taxRatePct: number
  indexed: boolean
  nominalRatePct: number
  taxPaidPct: number
  afterTaxNominalPct: number
  afterTaxRealPct: number
  effectiveTaxRateOnRealPct: number
}

export function calcInterestTaxDistortion(
  realRatePct: number,
  inflationPct: number,
  taxRatePct: number,
  indexed: boolean = false
): InterestTaxDistortionResult {
  const nominalRatePct = realRatePct + inflationPct
  const taxRate = Math.max(0, Math.min(100, taxRatePct)) / 100
  const taxableInterestPct = indexed ? realRatePct : nominalRatePct
  const taxPaidPct = Math.max(0, taxableInterestPct * taxRate)
  const afterTaxNominalPct = nominalRatePct - taxPaidPct
  const afterTaxRealPct = afterTaxNominalPct - inflationPct
  const effectiveTaxRateOnRealPct =
    realRatePct > 0 ? ((realRatePct - afterTaxRealPct) / realRatePct) * 100 : 0

  return {
    realRatePct,
    inflationPct,
    taxRatePct,
    indexed,
    nominalRatePct,
    taxPaidPct,
    afterTaxNominalPct,
    afterTaxRealPct,
    effectiveTaxRateOnRealPct
  }
}

export interface CapitalGainsTaxResult {
  buyPrice: number
  sellPrice: number
  priceLevelMultiplier: number
  taxRatePct: number
  indexed: boolean
  nominalGain: number
  inflationAdjustedCost: number
  realGain: number
  taxableGain: number
  taxOwed: number
  afterTaxRealGain: number
}

export function calcCapitalGainsTaxDistortion(
  buyPrice: number,
  sellPrice: number,
  priceLevelMultiplier: number,
  taxRatePct: number,
  indexed: boolean = false
): CapitalGainsTaxResult {
  const safeBuy = Math.max(1, buyPrice)
  const safeSell = Math.max(0, sellPrice)
  const safeMult = Math.max(0.5, priceLevelMultiplier)
  const taxRate = Math.max(0, Math.min(100, taxRatePct)) / 100

  const nominalGain = safeSell - safeBuy
  const inflationAdjustedCost = safeBuy * safeMult
  const realGain = safeSell - inflationAdjustedCost
  const taxableGain = Math.max(0, indexed ? realGain : nominalGain)
  const taxOwed = taxableGain * taxRate
  const afterTaxRealGain = realGain - taxOwed

  return {
    buyPrice: safeBuy,
    sellPrice: safeSell,
    priceLevelMultiplier: safeMult,
    taxRatePct,
    indexed,
    nominalGain,
    inflationAdjustedCost,
    realGain,
    taxableGain,
    taxOwed,
    afterTaxRealGain
  }
}

// ── Section 9: Unexpected Inflation, Deflation & The Wizard of Oz ──

export interface Ch30LoanRedistributionResult {
  principal: number
  nominalRatePct: number
  years: number
  expectedInflationPct: number
  actualInflationPct: number
  nominalRepayment: number
  expectedRealRepayment: number
  actualRealRepayment: number
  realBurdenChangePct: number
  winner: 'borrower' | 'lender' | 'neutral'
}

export function calcLoanRedistribution(
  principal: number,
  nominalRatePct: number,
  years: number,
  expectedInflationPct: number,
  actualInflationPct: number
): Ch30LoanRedistributionResult {
  const safePrincipal = Math.max(100, principal)
  const safeYears = Math.max(1, years)
  const nominalRepayment = safePrincipal * Math.pow(1 + nominalRatePct / 100, safeYears)
  const expectedPriceFactor = Math.pow(1 + expectedInflationPct / 100, safeYears)
  const actualPriceFactor = Math.max(0.05, Math.pow(1 + actualInflationPct / 100, safeYears))

  const expectedRealRepayment = nominalRepayment / expectedPriceFactor
  const actualRealRepayment = nominalRepayment / actualPriceFactor
  const realBurdenChangePct =
    ((actualRealRepayment - expectedRealRepayment) / expectedRealRepayment) * 100

  let winner: Ch30LoanRedistributionResult['winner'] = 'neutral'
  if (actualRealRepayment < expectedRealRepayment - 50) winner = 'borrower'
  else if (actualRealRepayment > expectedRealRepayment + 50) winner = 'lender'

  return {
    principal: safePrincipal,
    nominalRatePct,
    years: safeYears,
    expectedInflationPct,
    actualInflationPct,
    nominalRepayment,
    expectedRealRepayment,
    actualRealRepayment,
    realBurdenChangePct,
    winner
  }
}

export interface WizardOfOzAllegory {
  id: string
  characterZh: string
  characterEn: string
  symbolZh: string
  detail: string
  icon: string
}

export const WIZARD_OF_OZ_ALLEGORIES: WizardOfOzAllegory[] = [
  {
    id: 'dorothy',
    characterZh: '桃樂絲',
    characterEn: 'Dorothy',
    symbolZh: '傳統美國價值觀',
    detail: '代表純樸、腳踏實地的美國中西部人民，在動盪的貨幣政策風暴中尋找回家的路。',
    icon: 'i-lucide-sparkles'
  },
  {
    id: 'scarecrow',
    characterZh: '稻草人',
    characterEn: 'Scarecrow',
    symbolZh: '中西部農民（債務人）',
    detail: '1880–1896 年物價大跌 23%，背負沉重房貸與農貸的農民受害最深，卻常被東岸精英嘲笑缺乏智慧。',
    icon: 'i-lucide-wheat'
  },
  {
    id: 'tin-woodsman',
    characterZh: '錫樵夫',
    characterEn: 'Tin Woodsman',
    symbolZh: '工業勞工',
    detail: '代表受經濟衰退與工廠停工所苦的製造業工人，需要與農民聯手尋求經濟復甦。',
    icon: 'i-lucide-wrench'
  },
  {
    id: 'cowardly-lion',
    characterZh: '膽小獅',
    characterEn: 'Cowardly Lion',
    symbolZh: '威廉・詹寧斯・布萊恩',
    detail: '1896 年民主黨總統候選人，以「黃金十字架」演說聞名、力推自由鑄造白銀，雖聲勢浩大卻在東岸選民前落敗。',
    icon: 'i-lucide-megaphone'
  },
  {
    id: 'oz-yellow-brick',
    characterZh: '奧茲國與黃磚路',
    characterEn: 'Oz & Yellow Brick Road',
    symbolZh: '黃金盎司（oz.）與金本位制',
    detail: '「Oz」正是黃金重量單位盎司（ounce）的縮寫；光鮮亮麗的黃磚路象徵限制貨幣供給的金本位制度。',
    icon: 'i-lucide-coins'
  },
  {
    id: 'silver-slippers',
    characterZh: '銀鞋（原著）',
    characterEn: 'Silver Slippers',
    symbolZh: '自由鑄造白銀（擴張貨幣）',
    detail: '原著中幫助桃樂絲回家的其實是「銀鞋」（1939 年電影為展示彩色技術才改成紅寶石鞋），象徵以白銀擴張貨幣供給、終結通縮的主張。',
    icon: 'i-lucide-footprints'
  },
  {
    id: 'witches-wizard',
    characterZh: '女巫與大法師',
    characterEn: 'Witches & The Wizard',
    symbolZh: '東岸金融政治權貴與共和黨主席',
    detail: '東／西女巫分別影射支持金本位的政治人物，大法師則是共和黨幕後推手漢納——外表威嚴，實則無法真正拯救農民。',
    icon: 'i-lucide-crown'
  }
]

// ── Section 10: Assessment Data ──

export interface Ch30Flashcard {
  termZh: string
  termEn: string
  definition: string
  example: string
}

export const CH30_FLASHCARDS: Ch30Flashcard[] = [
  {
    termZh: '貨幣數量理論',
    termEn: 'Quantity Theory of Money',
    definition: '主張經濟體中可用的貨幣數量決定整體物價水準，而貨幣數量的成長率則是長期通貨膨脹率的主要成因。',
    example: '當央行讓貨幣供給長期以每年 10% 速度擴張時，長期物價水準也會趨近每年上漲約 10%。'
  },
  {
    termZh: '名目變數',
    termEn: 'Nominal Variables',
    definition: '以貨幣單位（例如美元或新台幣）所衡量的經濟變數。',
    example: '名目 GDP、每杯咖啡的售價 120 元、月薪 50,000 元與銀行公告利率。'
  },
  {
    termZh: '實質變數',
    termEn: 'Real Variables',
    definition: '以實體單位或相對比例衡量、已排除物價水準影響的經濟變數。',
    example: '實質 GDP、農夫收成的玉米蒲式耳數、1 單位玉米可換 2 單位小麥的相對價格、實質薪資與實質利率。'
  },
  {
    termZh: '古典二分法',
    termEn: 'Classical Dichotomy',
    definition: '古典經濟學家將所有經濟變數區分為「名目變數」與「實質變數」的理論分類架構。',
    example: '分析長期經濟時，用生產力與要素供給解釋實質產出，用貨幣系統解釋物價與名目薪資。'
  },
  {
    termZh: '貨幣中立性',
    termEn: 'Monetary Neutrality',
    definition: '主張貨幣供給的變動在長期只會等比例影響名目變數，而不會改變產出、就業、實質薪資或實質利率等實質變數。',
    example: '如同把 1 碼從 36 英吋改成 18 英吋，所有標示數字都加倍，但兩地實際距離毫無改變。'
  },
  {
    termZh: '貨幣流通速度',
    termEn: 'Velocity of Money',
    definition: '一定期間內，經濟體中每一單位貨幣平均轉手用於購買新商品與服務的次數，公式為 V = (P × Y) / M。',
    example: '披薩小鎮一年名目總消費 1,000 美元、流通現金 50 美元，代表每張鈔票一年平均轉手 20 次。'
  },
  {
    termZh: '數量方程式',
    termEn: 'Quantity Equation',
    definition: '恆等式 M × V = P × Y，將貨幣數量（M）、貨幣流通速度（V）與名目產出（P × Y）連結在一起。',
    example: '若流通速度 V 穩定且實質產出 Y 由技術決定，增加貨幣 M 就會直接反映在物價 P 的上升。'
  },
  {
    termZh: '通貨膨脹稅',
    termEn: 'Inflation Tax',
    definition: '政府透過印製新鈔來支應財政支出時，導致物價上漲、稀釋民眾手中現金購買力，等同對所有持有貨幣者課徵的隱形稅。',
    example: '戰亂或嚴重財政赤字國家無法靠稅收或發債籌資時，仰賴印鈔機往往會演變成惡性通貨膨脹。'
  },
  {
    termZh: '費雪效果',
    termEn: 'Fisher Effect',
    definition: '在長期貨幣中立下，實質利率不受貨幣成長影響，因此名目利率會隨預期通貨膨脹率進行「一對一」同幅調整。',
    example: '若實質利率固定為 4%，當長期通膨率從 2% 升至 6%，名目利率會從 6% 同步升至 10%。'
  },
  {
    termZh: '鞋底成本',
    termEn: 'Shoeleather Costs',
    definition: '通貨膨脹侵蝕現金價值，促使人們減少現金持有量（例如更頻繁跑銀行提款或換匯）所浪費的時間、精力與便利性。',
    example: '在惡性通膨期間，上班族一領薪水就得立刻衝去搶購物資或兌換外幣，耗費大量生產力。'
  },
  {
    termZh: '菜單成本',
    termEn: 'Menu Costs',
    definition: '企業因物價變動而調整產品售價所需付出的各類成本，包含決策、重印價目表與型錄、通知客戶及處理顧客不滿。',
    example: '高通膨時期餐廳無法一年只印一次菜單，甚至必須每天重新標價以跟上食材成本。'
  }
]

export interface Ch30QuizQuestion {
  id: string
  prompt: string
  options: { id: string; text: string }[]
  correctId: string
  explanation: string
}

export const CH30_QUIZ_QUESTIONS: Ch30QuizQuestion[] = [
  {
    id: 'q1',
    prompt: '古典經濟學的「貨幣中立性」主張：貨幣供給的變動不會影響 _____ 變數，且此原則最適用於 _____ 期分析。',
    options: [
      { id: 'a', text: '名目（nominal）；短（short）' },
      { id: 'b', text: '名目（nominal）；長（long）' },
      { id: 'c', text: '實質（real）；短（short）' },
      { id: 'd', text: '實質（real）；長（long）' }
    ],
    correctId: 'd',
    explanation: '貨幣中立性認為在「長期」中，貨幣供給只改變名目變數（如物價、名目薪資），不影響「實質」變數（如產出、就業、實質薪資與實質利率）。'
  },
  {
    id: 'q2',
    prompt: '若某經濟體的名目 GDP 為 $400、實質 GDP 為 $200、貨幣供給量為 $100，則物價水準（P）與貨幣流通速度（V）分別為何？',
    options: [
      { id: 'a', text: '物價水準為 1/2，流通速度為 2' },
      { id: 'b', text: '物價水準為 1/2，流通速度為 4' },
      { id: 'c', text: '物價水準為 2，流通速度為 2' },
      { id: 'd', text: '物價水準為 2，流通速度為 4' }
    ],
    correctId: 'd',
    explanation: '物價水準 P = 名目 GDP / 實質 GDP = 400 / 200 = 2；貨幣流通速度 V = 名目 GDP / M = 400 / 100 = 4。'
  },
  {
    id: 'q3',
    prompt: '根據貨幣數量理論，在數量方程式 M × V = P × Y 的四個變數中，哪一個變數在長期最為穩定？',
    options: [
      { id: 'a', text: '貨幣數量（M）' },
      { id: 'b', text: '貨幣流通速度（V）' },
      { id: 'c', text: '物價水準（P）' },
      { id: 'd', text: '實質產出（Y）' }
    ],
    correctId: 'b',
    explanation: '長期實證顯示，名目 GDP 與貨幣供給都可能成長數十倍，但貨幣流通速度 V 相對平穩，這是數量理論連結貨幣成長與通膨的關鍵前提。'
  },
  {
    id: 'q4',
    prompt: '惡性通貨膨脹通常發生在政府出現龐大預算 _____ ，而中央銀行以大規模貨幣 _____ 為其融資的時候。',
    options: [
      { id: 'a', text: '赤字（deficit）；緊縮（contraction）' },
      { id: 'b', text: '赤字（deficit）；擴張（expansion）' },
      { id: 'c', text: '盈餘（surplus）；緊縮（contraction）' },
      { id: 'd', text: '盈餘（surplus）；擴張（expansion）' }
    ],
    correctId: 'b',
    explanation: '當政府財政赤字龐大且難以靠稅收或發債融通，便會仰賴央行印鈔（貨幣擴張）課徵通膨稅，進而引發惡性通膨。'
  },
  {
    id: 'q5',
    prompt: '根據貨幣數量理論與費雪效果，如果中央銀行長期提高貨幣供給的成長率，會造成什麼結果？',
    options: [
      { id: 'a', text: '通貨膨脹率與名目利率雙雙上升' },
      { id: 'b', text: '通貨膨脹率與實質利率雙雙上升' },
      { id: 'c', text: '名目利率與實質利率雙雙上升' },
      { id: 'd', text: '通貨膨脹率、實質利率與名目利率三者皆上升' }
    ],
    correctId: 'a',
    explanation: '貨幣成長加速會推升長期通膨率；依費雪效果，實質利率維持不變，名目利率則與通膨率一對一同步上升。'
  },
  {
    id: 'q6',
    prompt: '如果一個經濟體「永遠穩定且完全可預期地」維持每年 10% 的通貨膨脹率，它「不會」承受下列哪一項通膨代價？',
    options: [
      { id: 'a', text: '因減少現金持有而產生的鞋底成本' },
      { id: 'b', text: '因更頻繁調整價格而產生的菜單成本' },
      { id: 'c', text: '對名目資本利得課稅所造成的稅制扭曲' },
      { id: 'd', text: '債務人與債權人之間任意的財富重分配' }
    ],
    correctId: 'd',
    explanation: '借貸雙方只要能完全預期 10% 的通膨率，就會透過費雪效果將其反映在名目利率上，因此不會發生「未預期通膨」造成的任意財富重分配；但鞋底成本、菜單成本與稅制扭曲仍會存在。'
  }
]

export interface Ch30Problem {
  id: string
  title: string
  prompt: string
  steps: string[]
}

export const CH30_PROBLEMS: Ch30Problem[] = [
  {
    id: 'p1',
    title: '數量方程式與央行貨幣成長目標',
    prompt:
      '假設今年貨幣供給量為 5,000 億美元（$0.5 兆），名目 GDP 為 10 兆美元，實質 GDP 為 5 兆美元。(a) 今年的物價水準 P 與貨幣流通速度 V 各是多少？(b) 若 V 固定且實質產出每年成長 5%，央行明年維持貨幣供給不變，名目 GDP 與物價水準會如何變化？(c) 若央行希望明年物價維持穩定（0% 通膨），貨幣供給應設為多少？(d) 若央行希望明年通膨率為 10%，貨幣供給又該設為多少？',
    steps: [
      '步驟 (a)：物價水準 P = 名目 GDP / 實質 GDP = 10 / 5 = 2；貨幣流通速度 V = (P × Y) / M = 10 / 0.5 = 20。',
      '步驟 (b)：由 M × V = P × Y，若 M（$0.5 兆）與 V（20）都不變，明年名目 GDP 仍為 $10 兆；因實質產出 Y 成長 5% 至 5.25 兆，物價水準 P = 10 / 5.25 ≈ 1.905（約下跌 4.76%，即出現約 5% 通縮）。',
      '步驟 (c)：要讓物價穩定（P 維持 2），貨幣供給成長率必須等於實質產出成長率 5%，因此明年貨幣供給應增加 5% 至 5,250 億美元（0.5 × 1.05 = $0.525 兆）。',
      '步驟 (d)：若目標通膨率為 10%（P 升至 2.2）且 Y 成長 5%（至 5.25 兆），名目 GDP 成為 2.2 × 5.25 = 11.55 兆，所需貨幣供給 M = 11.55 / 20 = 5,775 億美元（精確成長 15.5%；以線性近似公式 %ΔM ≈ 10% + 5% = 15% 估算則約為 5,750 億美元）。'
    ]
  },
  {
    id: 'p2',
    title: '信用卡普及與貨幣市場均衡',
    prompt:
      '假設銀行法規放寬，使信用卡變得更普及，民眾日常交易不再需要攜帶那麼多現金。(a) 這對貨幣需求曲線有何影響？(b) 若央行不採取任何行動，長期物價水準會如何變化？(c) 若央行希望維持物價穩定，應該怎麼做？',
    steps: [
      '步驟 (a)：信用卡替代了部分現金交易功能，在任何給定的物價水準下，人們想持有的貨幣數量減少，因此貨幣需求曲線（MD）向左移動。',
      '步驟 (b)：若貨幣供給（MS）維持不變，在原本物價水準下會出現超額貨幣供給，人們把多餘現金拿去消費與借貸，推升整體物價水準 P 上漲（貨幣價值 1/P 下降）。',
      '步驟 (c)：為了抵銷貨幣需求減少的通膨壓力並穩定物價，央行應透過公開市場賣出公債等方式「減少貨幣供給（MS 左移）」。'
    ]
  },
  {
    id: 'p3',
    title: '豆農與米農：整體通膨 vs. 相對價格',
    prompt:
      '想像一個只有兩人的經濟體：豆農 Bob 與米農 Rita，兩人永遠消費等量的米與豆。2013 年豆價 $1、米價 $3。請問在下列三種 2014 年價格情境下，整體通膨率為何？誰變好、誰變差？(a) 豆 $2、米 $6；(b) 豆 $2、米 $4；(c) 豆 $2、米 $1.50。',
    steps: [
      '步驟 (a) 豆 $2、米 $6：購物籃成本從 $1+$3=$4 漲至 $2+$6=$8，通膨率 +100%。但相對價格（米/豆）仍維持 3:1，兩人實質購買力完全不受影響。',
      '步驟 (b) 豆 $2、米 $4：購物籃成本從 $4 漲至 $6，通膨率 +50%。此時豆價翻倍（相對變貴）、米價僅漲 33.3%（相對變便宜），豆農 Bob 變好、米農 Rita 變差。',
      '步驟 (c) 豆 $2、米 $1.50：購物籃成本從 $4 降至 $3.50，出現 -12.5% 通縮。然而豆的相對價格大幅上升，豆農 Bob 依然變好、米農 Rita 變差。',
      '結論：決定兩人實質福祉高低的關鍵不是整體通膨率，而是他們所生產與消費商品之間的「相對價格」。'
    ]
  },
  {
    id: 'p4',
    title: '40% 所得稅率下的稅後實質利率',
    prompt:
      '假設利息所得稅率高達 40%，請分別計算以下三種情境的「稅前實質利率」與「稅後實質利率」：(a) 名目利率 10%、通膨率 5%；(b) 名目利率 6%、通膨率 2%；(c) 名目利率 4%、通膨率 1%。',
    steps: [
      '情境 (a)：稅前實質利率 = 10% - 5% = 5%；稅後名目利率 = 10% × (1 - 0.4) = 6%；稅後實質利率 = 6% - 5% = 1%。',
      '情境 (b)：稅前實質利率 = 6% - 2% = 4%；稅後名目利率 = 6% × (1 - 0.4) = 3.6%；稅後實質利率 = 3.6% - 2% = 1.6%。',
      '情境 (c)：稅前實質利率 = 4% - 1% = 3%；稅後名目利率 = 4% × (1 - 0.4) = 2.4%；稅後實質利率 = 2.4% - 1% = 1.4%。',
      '洞見：雖然情境 (a) 的稅前實質利率（5%）最高，但因通膨率也最高（5%），未指數化稅制對通膨補償課重稅，反而讓情境 (a) 的稅後實質報酬（1%）成為三者最低！'
    ]
  },
  {
    id: 'p5',
    title: '未預期高通膨的贏家與輸家',
    prompt:
      '假設社會大眾原本預期通膨率為 3%，但實際物價卻上漲了 5%。這場比預期高出 2 個百分點的意外通膨，會讓以下四類對象受益還是受損？(a) 政府；(b) 背負固定利率房貸的屋主；(c) 處於多年期固定薪資合約第二年的工會勞工；(d) 將部分校務基金投資於政府公債的大學。',
    steps: [
      '(a) 政府 → 受益：政府通常是龐大的固定名目債務人，未預期高通膨會減輕既有公債的實質償還負擔，同時名目所得與資本利得膨脹也會增加實質稅收。',
      '(b) 固定利率房貸屋主 → 受益：房貸利率早已鎖定（反映當初 3% 預期通膨），意外 5% 通膨使屋主能用購買力較低的美元償還房貸，實質利率下降。',
      '(c) 固定薪資合約中的工會勞工 → 受損：薪資漲幅已按當初 3% 預期寫進合約，物價卻漲 5%，在合約重新談判前，實質薪資縮水。',
      '(d) 持有政府公債的大學 → 受損：公債持有者屬於債權人，領取固定名目利息與本金，意外高通膨會侵蝕這筆債券投資的實質報酬率。'
    ]
  }
]
