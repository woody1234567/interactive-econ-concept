// Chapter 33: Aggregate Demand and Aggregate Supply
// Pure deterministic economic models, historical data, and assessment content

export interface FluctuationPoint {
  year: number
  realGdp: number // Billions of 2005 USD
  investment: number // Billions of 2005 USD
  unemployment: number // Percent of labor force
}

export interface RecessionBand {
  id: string
  label: string
  startYear: number
  endYear: number
  summary: string
}

export const US_FLUCTUATION_SERIES: FluctuationPoint[] = [
  { year: 1965, realGdp: 3560, investment: 480, unemployment: 4.5 },
  { year: 1967, realGdp: 3920, investment: 495, unemployment: 3.8 },
  { year: 1969, realGdp: 4260, investment: 525, unemployment: 3.5 },
  { year: 1970, realGdp: 4270, investment: 490, unemployment: 5.0 },
  { year: 1971, realGdp: 4410, investment: 545, unemployment: 5.9 },
  { year: 1973, realGdp: 4910, investment: 665, unemployment: 4.9 },
  { year: 1975, realGdp: 4880, investment: 515, unemployment: 8.5 },
  { year: 1977, realGdp: 5380, investment: 710, unemployment: 7.0 },
  { year: 1979, realGdp: 5860, investment: 820, unemployment: 5.8 },
  { year: 1980, realGdp: 5840, investment: 730, unemployment: 7.2 },
  { year: 1981, realGdp: 5990, investment: 795, unemployment: 7.6 },
  { year: 1982, realGdp: 5870, investment: 685, unemployment: 9.7 },
  { year: 1983, realGdp: 6140, investment: 750, unemployment: 9.6 },
  { year: 1985, realGdp: 6850, investment: 950, unemployment: 7.2 },
  { year: 1987, realGdp: 7310, investment: 970, unemployment: 6.2 },
  { year: 1989, realGdp: 7890, investment: 1030, unemployment: 5.3 },
  { year: 1991, realGdp: 8000, investment: 910, unemployment: 6.8 },
  { year: 1992, realGdp: 8280, investment: 985, unemployment: 7.5 },
  { year: 1994, realGdp: 8870, investment: 1210, unemployment: 6.1 },
  { year: 1996, realGdp: 9430, investment: 1360, unemployment: 5.4 },
  { year: 1998, realGdp: 10280, investment: 1650, unemployment: 4.5 },
  { year: 2000, realGdp: 11220, investment: 1970, unemployment: 4.0 },
  { year: 2001, realGdp: 11340, investment: 1830, unemployment: 4.7 },
  { year: 2003, realGdp: 11840, investment: 1870, unemployment: 6.0 },
  { year: 2005, realGdp: 12620, investment: 2170, unemployment: 5.1 },
  { year: 2006, realGdp: 12960, investment: 2230, unemployment: 4.6 },
  { year: 2007, realGdp: 13210, investment: 2160, unemployment: 4.6 },
  { year: 2008, realGdp: 13160, investment: 1940, unemployment: 5.8 },
  { year: 2009, realGdp: 12760, investment: 1460, unemployment: 9.3 },
  { year: 2010, realGdp: 13060, investment: 1660, unemployment: 9.6 },
  { year: 2011, realGdp: 13300, investment: 1750, unemployment: 8.9 },
  { year: 2012, realGdp: 13600, investment: 1910, unemployment: 8.1 },
  { year: 2013, realGdp: 13850, investment: 2010, unemployment: 7.4 }
]

export const RECESSION_BANDS: RecessionBand[] = [
  {
    id: 'rec-1970',
    label: '1970 衰退',
    startYear: 1969.9,
    endYear: 1970.9,
    summary: '失業率從 3.5% 升至約 6%，投資支出明顯回落。'
  },
  {
    id: 'rec-1974',
    label: '1974–75 石油危機',
    startYear: 1973.9,
    endYear: 1975.2,
    summary: '第一次石油危機引發停滯性通膨，投資大跌，失業率衝上 8.5%。'
  },
  {
    id: 'rec-1980',
    label: '1980 衰退',
    startYear: 1980.0,
    endYear: 1980.6,
    summary: '兩次衰退相隔極近，顯示景氣循環毫無固定週期可循。'
  },
  {
    id: 'rec-1982',
    label: '1981–82 衰退',
    startYear: 1981.5,
    endYear: 1982.9,
    summary: '為壓制雙位數通膨實施緊縮貨幣政策，失業率短暫突破 10%。'
  },
  {
    id: 'rec-1991',
    label: '1990–91 衰退',
    startYear: 1990.5,
    endYear: 1991.3,
    summary: '結束後迎來 1991–2001 長達十年的最長經濟擴張期。'
  },
  {
    id: 'rec-2001',
    label: '2001 網路泡沫',
    startYear: 2001.2,
    endYear: 2001.9,
    summary: '科技股崩跌使企業大幅縮減設備投資，結束十年擴張。'
  },
  {
    id: 'rec-2008',
    label: '2008–09 金融海嘯',
    startYear: 2007.9,
    endYear: 2009.5,
    summary: '實質 GDP 季資料跌幅達 4.7%，失業率由 4.4% 飆升至 10.0%，投資驟降超過三成。'
  }
]

export const INVESTMENT_VOLATILITY_STATS = {
  avgShareOfGdpPercent: 14.3, // ~1/7 of GDP
  recessionDropContributionPercent: 66.7 // ~2/3 of GDP drop during recessions
}

export interface DownturnSocialEffect {
  id: string
  title: string
  subtitle: string
  takeaway: string
  details: string
}

export const DOWNTURN_SOCIAL_EFFECTS: DownturnSocialEffect[] = [
  {
    id: 'leisure',
    title: '娛樂與生活習慣轉向',
    subtitle: '平價居家活動取代奢華消費',
    takeaway: '景氣低迷時，人們更傾向免費或低成本娛樂，且這種節儉習慣常延續數十年。',
    details: '1930 年代大蕭條讓人們養成在家聽廣播、玩桌遊的習慣並延續到 1950 年代；2008–09 衰退則促使民眾轉向線上免費內容、散步與公共圖書館，而非高級餐廳與昂貴度假。'
  },
  {
    id: 'health',
    title: '身心健康的反直覺悖論',
    subtitle: '心理壓力上升，但平均生理死亡率反而略降',
    takeaway: '失業對心理健康打擊沉重，但富裕國家在衰退期的整體死亡率卻呈現微幅下降。',
    details: '研究發現美國失業率每上升 1 個百分點，平均死亡率反而下降 0.5%。主因是通勤開車減少降低交通事故、菸酒與外食支出縮減，且人們有更多時間睡眠、運動與在家烹飪。'
  },
  {
    id: 'risk',
    title: '「大蕭條世代」的風險態度',
    subtitle: '年輕時的總體經驗形塑終身理財性格',
    takeaway: '在股市崩跌或高通膨時期成長的世代，即使數十年後仍對投資更為謹慎。',
    details: '實證研究指出，經歷低股市報酬時期的年輕人往後參與股市的比例顯著較低；經歷高通膨的世代則對債券更保守。這讓他們少犯魯莽錯誤，但也可能錯過良機。'
  }
]

// ---------------------------------------------------------------------------
// Section 2: Classical Dichotomy vs. Short-Run Reality
// ---------------------------------------------------------------------------

export interface MoneyVeilResult {
  horizon: 'short-run' | 'long-run'
  moneyGrowthPercent: number
  priceLevelIndex: number
  nominalWageIndex: number
  realWageIndex: number
  realGdpIndex: number
  unemploymentRate: number
  isMoneyNeutral: boolean
}

export function computeMoneyVeilComparison(
  moneyGrowthPercent: number,
  horizon: 'short-run' | 'long-run'
): MoneyVeilResult {
  const basePrice = 100
  const baseWage = 100
  const baseGdp = 100
  const naturalUnemployment = 5.5

  if (horizon === 'long-run') {
    const factor = 1 + moneyGrowthPercent / 100
    return {
      horizon,
      moneyGrowthPercent,
      priceLevelIndex: Number((basePrice * factor).toFixed(1)),
      nominalWageIndex: Number((baseWage * factor).toFixed(1)),
      realWageIndex: 100,
      realGdpIndex: baseGdp,
      unemploymentRate: naturalUnemployment,
      isMoneyNeutral: true
    }
  }

  // Short-run: prices adjust ~45% of money shock, nominal wages are sticky (~10% adjustment)
  const priceChangePct = moneyGrowthPercent * 0.45
  const wageChangePct = moneyGrowthPercent * 0.1
  const priceLevelIndex = Number((basePrice * (1 + priceChangePct / 100)).toFixed(1))
  const nominalWageIndex = Number((baseWage * (1 + wageChangePct / 100)).toFixed(1))
  const realWageIndex = Number(((nominalWageIndex / priceLevelIndex) * 100).toFixed(1))

  // Output moves in the same direction as money shock in the short run
  const realGdpChangePct = moneyGrowthPercent * 0.35
  const realGdpIndex = Number((baseGdp + realGdpChangePct).toFixed(1))
  const unemploymentRate = Number(
    Math.max(2.0, Math.min(14.0, naturalUnemployment - realGdpChangePct * 0.3)).toFixed(1)
  )

  return {
    horizon,
    moneyGrowthPercent,
    priceLevelIndex,
    nominalWageIndex,
    realWageIndex,
    realGdpIndex,
    unemploymentRate,
    isMoneyNeutral: Math.abs(moneyGrowthPercent) < 0.01
  }
}

// ---------------------------------------------------------------------------
// Section 3: Aggregate Demand Curve (Slope & Shifts)
// ---------------------------------------------------------------------------

export interface AdTransmissionResult {
  priceLevel: number
  realValueOf100Dollars: number
  candyBarsPerDollar: number
  interestRatePercent: number
  realExchangeRateIndex: number
  consumption: number
  investment: number
  government: number
  netExports: number
  totalOutputDemanded: number
}

export function computeAdTransmission(priceLevel: number, adShift = 0): AdTransmissionResult {
  const safeP = Math.max(40, Math.min(160, priceLevel))
  const deltaP = safeP - 100 // negative when price level falls

  // Wealth effect: $100 nominal money has real value 100 * (100 / P)
  const realValueOf100Dollars = Number(((100 * 100) / safeP).toFixed(1))
  const candyBarsPerDollar = Number((100 / safeP).toFixed(2))

  // Three spending components respond inversely to P (holding M fixed)
  const consumption = Number((60 - 0.35 * deltaP + adShift * 0.5).toFixed(1))
  const interestRatePercent = Number(Math.max(0.5, 5.0 + 0.06 * deltaP).toFixed(2))
  const investment = Number((20 - 0.25 * deltaP + adShift * 0.3).toFixed(1))
  const realExchangeRateIndex = Number((100 + 0.4 * deltaP).toFixed(1))
  const netExports = Number((5 - 0.2 * deltaP + adShift * 0.2).toFixed(1))
  const government = 15

  const totalOutputDemanded = Number(
    (consumption + investment + government + netExports).toFixed(1)
  )

  return {
    priceLevel: safeP,
    realValueOf100Dollars,
    candyBarsPerDollar,
    interestRatePercent,
    realExchangeRateIndex,
    consumption,
    investment,
    government,
    netExports,
    totalOutputDemanded
  }
}

export interface AdShiftScenario {
  id: string
  component: 'C' | 'I' | 'G' | 'NX'
  label: string
  shiftAmount: number // positive = right, negative = left
  mechanism: string
}

export const AD_SHIFT_SCENARIOS: AdShiftScenario[] = [
  {
    id: 'baseline',
    component: 'C',
    label: '回到基準狀態',
    shiftAmount: 0,
    mechanism: '無外生衝擊，總合需求位於初始位置 AD₁。'
  },
  {
    id: 'stock-boom',
    component: 'C',
    label: '股市大漲／減稅（C ↑）',
    shiftAmount: 18,
    mechanism: '家庭財富增加或可支配所得提高，在任何物價水準下都願意增加消費支出，AD 向右移。'
  },
  {
    id: 'retire-save',
    component: 'C',
    label: '恐慌多存錢／加稅（C ↓）',
    shiftAmount: -18,
    mechanism: '家庭縮減當前消費、提高儲蓄或面臨增稅，各物價水準的總需求下降，AD 向左移。'
  },
  {
    id: 'tech-invest',
    component: 'I',
    label: '新電腦問世／投資抵減／央行增發貨幣（I ↑）',
    shiftAmount: 18,
    mechanism: '企業對前景樂觀、享投資租稅抵減或利率因貨幣擴張而走低，刺激廠房與設備投資，AD 向右移。'
  },
  {
    id: 'firm-pessimism',
    component: 'I',
    label: '企業悲觀／央行緊縮貨幣（I ↓）',
    shiftAmount: -18,
    mechanism: '企業看淡未來景氣或利率因貨幣供給減少而上升，削減新設備投資，AD 向左移。'
  },
  {
    id: 'highway-spending',
    component: 'G',
    label: '政府大建高速公路（G ↑）',
    shiftAmount: 18,
    mechanism: '政府直接採購更多公共工程與財貨服務，是最直接推動 AD 向右移的政策手段。'
  },
  {
    id: 'defense-cut',
    component: 'G',
    label: '政府削減國防採購（G ↓）',
    shiftAmount: -18,
    mechanism: '政府減少武器系統與公共採購，各物價水準下的總需求減少，AD 向左移。'
  },
  {
    id: 'foreign-boom',
    component: 'NX',
    label: '海外經濟繁榮／本幣貶值（NX ↑）',
    shiftAmount: 18,
    mechanism: '海外市場擴張或投機客拋售本幣使匯率貶值，本國商品更便宜、出口大增，AD 向右移。'
  },
  {
    id: 'foreign-recession',
    component: 'NX',
    label: '歐洲陷入衰退／本幣升值（NX ↓）',
    shiftAmount: -18,
    mechanism: '貿易夥伴景氣低迷或避險資金湧入推升本幣匯率，出口受阻、淨出口減少，AD 向左移。'
  }
]

// ---------------------------------------------------------------------------
// Section 4: Long-Run Aggregate Supply & Long-Run Growth / Inflation
// ---------------------------------------------------------------------------

export interface LrasFactorInputs {
  laborDelta: number // -15 to +15
  capitalDelta: number // -15 to +15
  resourceDelta: number // -15 to +15
  techDelta: number // -15 to +15
}

export function computeLrasOutput(inputs: LrasFactorInputs, baseNaturalOutput = 100): number {
  const total =
    baseNaturalOutput +
    inputs.laborDelta +
    inputs.capitalDelta +
    inputs.resourceDelta +
    inputs.techDelta
  return Number(Math.max(55, Math.min(145, total)).toFixed(1))
}

export interface DecadeGrowthPoint {
  year: number
  label: string
  naturalOutput: number
  priceLevel: number
  adShift: number
  summary: string
}

export const LONG_RUN_DECADES: DecadeGrowthPoint[] = [
  {
    year: 1990,
    label: '1990 年代起點',
    naturalOutput: 76,
    priceLevel: 78,
    adShift: -36,
    summary: '初始技術水準決定自然產出 Y₁₉₉₀，貨幣存量決定初始物價水準 P₁₉₉₀。'
  },
  {
    year: 2000,
    label: '2000 年（十年後）',
    naturalOutput: 100,
    priceLevel: 100,
    adShift: 0,
    summary: '電腦與資訊科技普及推動 LRAS 右移至 Y₂₀₀₀；央行持續增加貨幣供給使 AD 右移，物價同步升至 P₂₀₀₀。'
  },
  {
    year: 2010,
    label: '2010 年（二十年後）',
    naturalOutput: 124,
    priceLevel: 122,
    adShift: 36,
    summary: '長期經濟呈現「產出持續成長（Y 上升）」與「持續通膨（P 上升）」雙軌並行；短期景氣波動即為圍繞此長期趨勢的偏離。'
  }
]

// ---------------------------------------------------------------------------
// Section 5: Short-Run Aggregate Supply (Three Theories & Equation)
// ---------------------------------------------------------------------------

export function computeSrasOutput(
  actualPrice: number,
  expectedPrice: number,
  naturalOutput = 100,
  sensitivityA = 0.8
): number {
  return Number((naturalOutput + sensitivityA * (actualPrice - expectedPrice)).toFixed(1))
}

export interface StickyWageFirmResult {
  actualPrice: number
  expectedPrice: number
  contractNominalWage: number
  realWage: number // nominal wage / (P / 100)
  revenueChangePercent: number
  profitStatus: 'loss-pressure' | 'normal' | 'profit-opportunity'
  firmAction: string
  outputSupplied: number
}

export function computeStickyWageFirm(
  actualPrice: number,
  expectedPrice = 100,
  contractNominalWage = 20,
  naturalOutput = 100,
  sensitivityA = 0.8
): StickyWageFirmResult {
  const safeP = Math.max(50, Math.min(150, actualPrice))
  const realWage = Number((contractNominalWage / (safeP / 100)).toFixed(2))
  const revenueChangePercent = Number((((safeP - expectedPrice) / expectedPrice) * 100).toFixed(1))
  const outputSupplied = computeSrasOutput(safeP, expectedPrice, naturalOutput, sensitivityA)

  let profitStatus: StickyWageFirmResult['profitStatus'] = 'normal'
  let firmAction = '實際物價符合預期，利潤與產量維持在自然產出水準。'

  if (safeP < expectedPrice - 0.5) {
    profitStatus = 'loss-pressure'
    firmAction = '售價低於預期，但名目時薪卡在合約價，實質勞動成本上升 → 獲利縮水、裁員並減少產出。'
  } else if (safeP > expectedPrice + 0.5) {
    profitStatus = 'profit-opportunity'
    firmAction = '售價高於預期，但名目時薪暫未調漲，實質勞動成本下降 → 獲利擴大、增聘員工並提高產出。'
  }

  return {
    actualPrice: safeP,
    expectedPrice,
    contractNominalWage,
    realWage,
    revenueChangePercent,
    profitStatus,
    firmAction,
    outputSupplied
  }
}

// ---------------------------------------------------------------------------
// Sections 6 & 7: AD-AS Equilibrium Solver & Dynamic Shock Paths
// ---------------------------------------------------------------------------

export interface AdAsParams {
  yNatural?: number
  adShift?: number // + shifts AD right, - shifts AD left
  srasCostShift?: number // + is adverse cost shock (shifts SRAS left), - is favorable shock (shifts SRAS right)
  expectedPrice?: number
  adSlope?: number // b in Y = yNatural + adShift - b*(P - 100)
  srasSlope?: number // a in Y = yNatural - srasCostShift + a*(P - Pe)
}

export interface EquilibriumPoint {
  y: number
  p: number
}

export interface AdAsSolution {
  shortRun: EquilibriumPoint
  longRun: EquilibriumPoint
  longRunExpectedPrice: number
  outputGap: number
}

export function solveAdAsEquilibrium(params: AdAsParams = {}): AdAsSolution {
  const yNatural = params.yNatural ?? 100
  const adShift = params.adShift ?? 0
  const srasCostShift = params.srasCostShift ?? 0
  const expectedPrice = params.expectedPrice ?? 100
  const b = params.adSlope ?? 0.8
  const a = params.srasSlope ?? 0.8

  // AD:   Y = yNatural + adShift - b * (P - 100)
  // SRAS: Y = yNatural - srasCostShift + a * (P - expectedPrice)
  // Set equal:
  // adShift - b*(P - 100) = -srasCostShift + a*(P - expectedPrice)
  // adShift + srasCostShift + 100*b + a*expectedPrice = (a + b) * P
  const pSr = (adShift + srasCostShift + 100 * b + a * expectedPrice) / (a + b)
  const ySr = yNatural + adShift - b * (pSr - 100)

  // Long run: Y = yNatural on AD => P_lr = 100 + adShift / b
  const yLr = yNatural
  const pLr = 100 + adShift / b

  // Expected price level that brings SRAS through (yNatural, pLr)
  // yNatural = yNatural - srasCostShift + a * (pLr - Pe_lr) => Pe_lr = pLr - srasCostShift / a
  const longRunExpectedPrice = pLr - srasCostShift / a

  return {
    shortRun: {
      y: Number(ySr.toFixed(1)),
      p: Number(pSr.toFixed(1))
    },
    longRun: {
      y: Number(yLr.toFixed(1)),
      p: Number(pLr.toFixed(1))
    },
    longRunExpectedPrice: Number(longRunExpectedPrice.toFixed(1)),
    outputGap: Number((ySr - yNatural).toFixed(1))
  }
}

export interface AdShockPathResult {
  pointA: EquilibriumPoint // Initial long-run equilibrium
  pointB: EquilibriumPoint // Short-run equilibrium after AD shift
  pointC: EquilibriumPoint // New long-run equilibrium after Pe adjusts
  newExpectedPrice: number
  adShift: number
}

export function computeAdShockPath(
  adShift: number,
  yNatural = 100,
  adSlope = 0.8,
  srasSlope = 0.8
): AdShockPathResult {
  const initial = solveAdAsEquilibrium({ yNatural, adShift: 0, expectedPrice: 100, adSlope, srasSlope })
  const shocked = solveAdAsEquilibrium({ yNatural, adShift, expectedPrice: 100, adSlope, srasSlope })

  return {
    pointA: initial.longRun,
    pointB: shocked.shortRun,
    pointC: shocked.longRun,
    newExpectedPrice: shocked.longRunExpectedPrice,
    adShift
  }
}

export interface AsShockPathResult {
  pointA: EquilibriumPoint // Initial long-run equilibrium
  pointB: EquilibriumPoint // Short-run stagflation (or favorable boom)
  pointSpiral: EquilibriumPoint // If wage-price spiral lifts Pe further
  pointAccommodate: EquilibriumPoint // Policymaker shifts AD to keep Y = Y_N
  requiredAdShift: number
  costShock: number
}

export function computeAsShockPath(
  costShock: number, // positive = adverse supply shock (shifts SRAS left)
  yNatural = 100,
  adSlope = 0.8,
  srasSlope = 0.8
): AsShockPathResult {
  const initial = solveAdAsEquilibrium({ yNatural, adShift: 0, srasCostShift: 0, expectedPrice: 100, adSlope, srasSlope })
  const shortRun = solveAdAsEquilibrium({
    yNatural,
    adShift: 0,
    srasCostShift: costShock,
    expectedPrice: 100,
    adSlope,
    srasSlope
  })

  // If expectations chase the higher price level (wage-price spiral)
  const spiralPe = 100 + (shortRun.shortRun.p - 100) * 0.6
  const spiral = solveAdAsEquilibrium({
    yNatural,
    adShift: 0,
    srasCostShift: costShock,
    expectedPrice: spiralPe,
    adSlope,
    srasSlope
  })

  // Accommodative policy: shift AD so that shortRun.y == yNatural
  // From Y = yNatural - costShock + a*(P - 100) = yNatural => P_C = 100 + costShock / a
  // On AD: Y = yNatural + requiredAdShift - b*(P_C - 100) = yNatural => requiredAdShift = b * (costShock / a)
  const requiredAdShift = Number(((adSlope / srasSlope) * costShock).toFixed(1))
  const accommodated = solveAdAsEquilibrium({
    yNatural,
    adShift: requiredAdShift,
    srasCostShift: costShock,
    expectedPrice: 100,
    adSlope,
    srasSlope
  })

  return {
    pointA: initial.longRun,
    pointB: shortRun.shortRun,
    pointSpiral: spiral.shortRun,
    pointAccommodate: accommodated.shortRun,
    requiredAdShift,
    costShock
  }
}

// ---------------------------------------------------------------------------
// Historical Case Studies Data
// ---------------------------------------------------------------------------

export interface HistoricalAdCase {
  id: string
  period: string
  title: string
  adDirection: 'left' | 'right'
  stats: { label: string; value: string }[]
  narrative: string
  policyNote: string
}

export const AD_HISTORICAL_CASES: HistoricalAdCase[] = [
  {
    id: 'great-depression',
    period: '1929–1933',
    title: '經濟大蕭條（The Great Depression）',
    adDirection: 'left',
    stats: [
      { label: '實質 GDP', value: '-27%' },
      { label: '失業率', value: '3% → 25%' },
      { label: '物價水準', value: '-22%' },
      { label: '貨幣供給', value: '-28%' }
    ],
    narrative:
      '美國史上最嚴重的經濟災難。銀行接連倒閉使民眾擠兌提現、銀行囤積準備金，貨幣乘數逆轉導致貨幣供給驟降 28%；同時股市崩跌約 90%，重創家庭財富與企業融資，使總合需求大幅左移。',
    policyNote:
      '許多經濟學家指出，當時聯準會未能以擴張性公開市場操作抵銷貨幣萎縮，是災難加劇的關鍵原因。'
  },
  {
    id: 'wwii-boom',
    period: '1939–1944',
    title: '二戰軍需榮景（World War II Boom）',
    adDirection: 'right',
    stats: [
      { label: '政府採購', value: '增近 5 倍' },
      { label: '實質產出', value: '近乎翻倍' },
      { label: '物價水準', value: '+20%' },
      { label: '失業率', value: '17% → 1%' }
    ],
    narrative:
      '美國投入二次世界大戰後，聯邦政府將龐大資源轉向軍需生產，政府採購在五年間暴增近五倍，成為史上最大規模的總合需求右移衝擊。',
    policyNote:
      '戰時失業率一度降至美國歷史最低的 1%；若非當時政府實施廣泛的物價管制，物價漲幅還會更劇烈。'
  },
  {
    id: 'great-recession',
    period: '2008–2009',
    title: '2008–2009 金融海嘯與大衰退',
    adDirection: 'left',
    stats: [
      { label: '全美房價', value: '-30%' },
      { label: '實質 GDP', value: '-4.7%' },
      { label: '失業率', value: '4.4% → 10.0%' },
      { label: '聯邦資金利率', value: '5.25% → ~0%' }
    ],
    narrative:
      '長期低利率加上次級房貸與證券化（MBS）推升房市泡沫（1995–2006 房價翻倍）。2006–2009 房價大跌三成後，大批屋主陷入「負資產（房貸大於房價）」而違約法拍；持有 MBS 的金融機構瀕臨破產、信貸凍結，引發總合需求劇烈收縮。',
    policyNote:
      '美國祭出三管齊下的救市：聯準會降息至近零並購買 MBS、國會撥款 7,000 億美元注資銀行體系、2009 年通過 7,870 億美元財政刺激法案。'
  }
]

export const BLANCHARD_LESSONS = [
  {
    num: '1',
    title: '保持謙卑（Humility）',
    summary: '長達二十年的平穩期（大溫和時代）讓人誤以為已開發國家不會再發生金融危機，但歷史確實會重演。'
  },
  {
    num: '2',
    title: '金融體系管道至關重要',
    summary: '不能只看單一政策利率就假設金融市場會自動傳導；金融體系內部的小扭曲疊加起來可能引爆系統性危機。'
  },
  {
    num: '3',
    title: '全球高度連動（Interconnectedness）',
    summary: '危機在數天內跨海蔓延，2009 年全球貿易驟降，原本自認曝險不高的國家也遭受重創。'
  },
  {
    num: '4',
    title: '總體審慎工具（Macro-prudential）效果有限',
    summary: '提高頭期款比例（壓低貸放成數）等定向工具雖比全面升息精準，但市場常找到繞道方式並在別處製造新扭曲。'
  },
  {
    num: '5',
    title: '央行獨立性的新考驗',
    summary: '當央行同時握有利率與金融監理大權，任務不再只是單純盯住通膨，如何兼顧專業獨立與民主監督成為難題。'
  }
]

export interface OilShockEpisode {
  id: string
  period: string
  title: string
  srasDirection: 'left' | 'right'
  oilPriceChange: string
  inflation: string
  unemployment: string
  summary: string
}

export const OIL_SHOCK_EPISODES: OilShockEpisode[] = [
  {
    id: 'opec-1973',
    period: '1973–1975',
    title: '第一次石油危機（不利供給衝擊）',
    srasDirection: 'left',
    oilPriceChange: '約翻漲 2 倍',
    inflation: 'CPI 通膨突破 10%',
    unemployment: '4.9% → 8.5%',
    summary: '石油輸出國組織（OPEC）聯手減產拉抬油價，推升汽油、輪胎與各業生產成本，SRAS 左移引發典型停滯性通膨。'
  },
  {
    id: 'opec-1978',
    period: '1978–1981',
    title: '第二次石油危機（反通膨不融通）',
    srasDirection: 'left',
    oilPriceChange: '翻漲超過 2 倍',
    inflation: '再度突破 10%',
    unemployment: '6% → 約 10%',
    summary: 'OPEC 再次限產使通膨重回雙位數；聯準會拒絕以寬鬆政策融通高通膨，經濟隨即經歷深度衰退。'
  },
  {
    id: 'oil-1986',
    period: '1986',
    title: 'OPEC 內訌油價腰斬（有利供給衝擊）',
    srasDirection: 'right',
    oilPriceChange: '暴跌約 50%',
    inflation: '創多年新低',
    unemployment: '明顯下滑、產出快成長',
    summary: '產油國違背限產協議使油價大跌一半，企業成本大降、SRAS 右移，出現停滯性通膨的相反奇蹟：高成長與低通膨並存。'
  },
  {
    id: 'oil-modern',
    period: '近年趨勢',
    title: '石油依賴度下降約 40%',
    srasDirection: 'right',
    oilPriceChange: '衝擊敏感度降低',
    inflation: '傳導幅度較小',
    unemployment: '衝擊較過去溫和',
    summary: '受惠於節能技術、產業轉型與替代能源，每單位實質 GDP 耗油量較 1970 年代下降約 40%，油價波動對總體經濟的衝擊相對減輕。'
  }
]

// ---------------------------------------------------------------------------
// Section 8: Assessment Data (Flashcards, Quick Check Quiz, Problems)
// ---------------------------------------------------------------------------

export interface FlashcardItem {
  termZh: string
  termEn: string
  definition: string
  example: string
}

export const CH33_FLASHCARDS: FlashcardItem[] = [
  {
    termZh: '經濟衰退',
    termEn: 'Recession',
    definition: '一段實質所得下降、且失業率上升的經濟收縮時期，程度相對溫和。',
    example: '2008–2009 年美國實質 GDP 下滑 4.7%，失業率從 4.4% 升至 10.0%。'
  },
  {
    termZh: '經濟蕭條',
    termEn: 'Depression',
    definition: '程度極為嚴重且持久的經濟衰退。',
    example: '1929–1933 年經濟大蕭條，美國實質 GDP 重挫 27%，失業率高達 25%。'
  },
  {
    termZh: '總合需求與總合供給模型',
    termEn: 'Model of Aggregate Demand and Aggregate Supply',
    definition: '大多數經濟學家分析短期經濟活動如何偏離長期趨勢的核心框架，橫軸為實質產出、縱軸為整體物價水準。',
    example: '透過 AD 與 SRAS/LRAS 的移動，可同時追蹤景氣衝擊對實質 GDP 與通膨的短期與長期影響。'
  },
  {
    termZh: '總合需求曲線',
    termEn: 'Aggregate-Demand (AD) Curve',
    definition: '顯示在每一個物價水準下，家庭、企業、政府與海外買家想要購買的財貨與服務總量，呈負斜率。',
    example: '整體物價下降時，透過財富效果、利率效果與匯率效果，帶動總需求量增加。'
  },
  {
    termZh: '總合供給曲線',
    termEn: 'Aggregate-Supply (AS) Curve',
    definition: '顯示在每一個物價水準下，企業願意生產並銷售的財貨與服務總量。長期為垂直線（LRAS），短期為正斜率（SRAS）。',
    example: '短期內物價意外上漲會使企業獲利增加而增產，但長期只取決於勞動、資本、資源與技術。'
  },
  {
    termZh: '自然產出水準',
    termEn: 'Natural Level of Output',
    definition: '當失業率處於其自然（正常）水準時，經濟體在長期所能達成的財貨與服務產量，又稱潛在產出或充分就業產出。',
    example: '無論物價水準是 80 或 120，長期總合供給線都垂直立於自然產出水準上。'
  },
  {
    termZh: '停滯性通膨',
    termEn: 'Stagflation',
    definition: '經濟同時出現「產出下降（停滯／衰退）」與「物價上漲（通膨）」的困境，通常由不利的總合供給衝擊引起。',
    example: '1970 年代 OPEC 兩度大幅減產使油價翻倍，造成高通膨與高失業並存。'
  },
  {
    termZh: '僵固工資理論與菜單成本',
    termEn: 'Sticky-Wage Theory & Menu Costs',
    definition: '名目工資因長期合約而調整緩慢（僵固工資），商品售價亦因重新印製目錄與標價的「菜單成本」而調整滯後，導致短期總合供給線呈正斜率。',
    example: '若簽約時預期物價 100、時薪 $20，結果實際物價跌到 95，實質工資變貴使企業縮編減產。'
  },
  {
    termZh: '融通政策',
    termEn: 'Accommodative Policy',
    definition: '面對不利供給衝擊（SRAS 左移）時，決策者主動擴張總合需求（AD 右移），以接受永久較高物價為代價，換取產出與就業維持在自然水準。',
    example: '油價暴漲後若央行降息刺激需求，可避免失業激增，但會使物價水準永久墊高。'
  }
]

export interface QuizQuestion {
  id: string
  question: string
  options: { id: string; text: string }[]
  correctId: string
  explanation: string
}

export const CH33_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: '當經濟體進入衰退（Recession）時，實質 GDP 通常會 ______，而失業率通常會 ______。',
    options: [
      { id: 'a', text: '上升；上升' },
      { id: 'b', text: '上升；下降' },
      { id: 'c', text: '下降；上升' },
      { id: 'd', text: '下降；下降' }
    ],
    correctId: 'c',
    explanation: '景氣波動的核心特徵是：當衰退發生時，企業減產導致實質 GDP 與各類所得同步下滑，同時裁員使失業率明顯上升。'
  },
  {
    id: 'q2',
    question: '股市突然發生嚴重崩盤，讓大量家庭資產縮水，這在短期內會直接使哪一條曲線移動？',
    options: [
      { id: 'a', text: '總合需求曲線（AD）' },
      { id: 'b', text: '僅短期總合供給曲線（SRAS），不影響長期總合供給曲線（LRAS）' },
      { id: 'c', text: '僅長期總合供給曲線（LRAS），不影響短期總合供給曲線（SRAS）' },
      { id: 'd', text: '同時移動短期與長期總合供給曲線' }
    ],
    correctId: 'a',
    explanation: '股市崩盤減少家庭財富、抑制消費支出（C），因此在任何物價水準下的總需求都下降，使總合需求曲線（AD）向左移動。'
  },
  {
    id: 'q3',
    question: '若勞工與企業對未來的「預期物價水準（Expected Price Level）」發生變動，會使哪一條曲線移動？',
    options: [
      { id: 'a', text: '總合需求曲線（AD）' },
      { id: 'b', text: '僅短期總合供給曲線（SRAS），不影響長期總合供給曲線（LRAS）' },
      { id: 'c', text: '僅長期總合供給曲線（LRAS），不影響短期總合供給曲線（SRAS）' },
      { id: 'd', text: '同時移動短期與長期總合供給曲線' }
    ],
    correctId: 'b',
    explanation: '預期物價水準會影響合約名目工資、定價與相對價格判斷，因此會移動 SRAS；但長期自然產出取決於實質要素與技術，LRAS 不受預期物價影響。'
  },
  {
    id: 'q4',
    question: '總合需求（AD）增加時，對「產出」的影響在 ______ 較大，而對「物價水準」的影響在 ______ 較大。',
    options: [
      { id: 'a', text: '短期；長期' },
      { id: 'b', text: '長期；短期' },
      { id: 'c', text: '短期；也是短期' },
      { id: 'd', text: '長期；也是長期' }
    ],
    correctId: 'a',
    explanation: 'AD 右移在短期內會沿著正斜率 SRAS 同時推升產出與物價；但到了長期，預期物價上調使 SRAS 左移，產出回到自然水準（淨變動為 0），衝擊全部反映在更高的物價水準上。'
  },
  {
    id: 'q5',
    question: '「停滯性通膨（Stagflation）」——也就是產出下跌同時伴隨物價上漲——是由哪一種曲線移動所造成？',
    options: [
      { id: 'a', text: '總合需求曲線（AD）向左移動' },
      { id: 'b', text: '總合需求曲線（AD）向右移動' },
      { id: 'c', text: '短期總合供給曲線（SRAS）向左移動' },
      { id: 'd', text: '短期總合供給曲線（SRAS）向右移動' }
    ],
    correctId: 'c',
    explanation: '當油價飆升或天災推高生產成本時，SRAS 向左移動，沿著負斜率 AD 曲線移向「產出更低、物價更高」的新短期均衡點，形成停滯性通膨。'
  },
  {
    id: 'q6',
    question: '「經濟衰退與大蕭條可能源自於總合需求不足，政府應透過公共支出等政策加以提振」這項核心觀點源自哪位經濟學家？',
    options: [
      { id: 'a', text: '亞當・斯密（Adam Smith）' },
      { id: 'b', text: '大衛・休謨（David Hume）' },
      { id: 'c', text: '大衛・李嘉圖（David Ricardo）' },
      { id: 'd', text: '約翰・梅納德・凱因斯（John Maynard Keynes）' }
    ],
    correctId: 'd',
    explanation: '凱因斯在 1936 年出版《就業、利息與貨幣的一般理論》，指出總合需求不足會引發衰退，並主張以政策擴大需求來縮短陣痛期。'
  },
  {
    id: 'q7',
    question: '在長期經濟體中，若央行將貨幣供給提高 5%，根據僵固工資理論與 AD-AS 模型，從短期到長期「實質工資」的變化順序為何？',
    options: [
      { id: 'a', text: '短期上升，長期維持在高檔' },
      { id: 'b', text: '短期下降，長期回到原始水準' },
      { id: 'c', text: '短期不變，長期下降' },
      { id: 'd', text: '短期與長期皆完全不變' }
    ],
    correctId: 'b',
    explanation: '短期名目工資卡在合約價而物價上漲，實質工資（W/P）暫時下降，刺激企業增產；長期薪資合約重談、名目工資與物價同比例上升，實質工資與產出皆回到原水準，體現長期貨幣中立性。'
  }
]

export interface PracticeProblem {
  id: string
  title: string
  prompt: string
  steps: string[]
}

export const CH33_PROBLEMS: PracticeProblem[] = [
  {
    id: 'p1',
    title: '股市崩盤後的短期衰退與長期自我修正',
    prompt:
      '假設經濟體原本處於長期均衡。突然發生的股市崩盤讓家庭財富大幅縮水，總合需求隨之下降。若政府與央行不採取任何政策干預，請用僵固工資理論分析短期與長期的產出、物價與失業率變化。',
    steps: [
      '步驟 1（初始狀態）：AD、SRAS 與 LRAS 交於點 A，產出等於自然產出水準 Y_N，且預期物價水準等於實際物價 P₁。',
      '步驟 2（短期衝擊）：股市崩盤減少消費支出（C），AD 向左移至 AD₂。短期均衡沿著原 SRAS₁ 移至點 B：實質產出跌破 Y_N、物價跌至 P₂、失業率上升（進入衰退）。',
      '步驟 3（預期物價調整）：隨著實際物價低於先前預期（P₂ < P₁），勞工與企業在後續簽約時下修預期物價水準，並接受較低的名目工資。',
      '步驟 4（長期自我修正）：名目工資下降使企業生產成本降低，SRAS 向右移至 SRAS₂。最終經濟抵達新長期均衡點 C：產出與失業率回到自然水準，物價則進一步降至 P₃。'
    ]
  },
  {
    id: 'p2',
    title: '哪些事件會移動長期總合供給曲線（LRAS）？',
    prompt:
      '請判斷以下四個事件分別會使長期總合供給曲線（LRAS）向右移、向左移，或沒有影響：(a) 大量移民湧入；(b) 國會大幅調高最低工資；(c) 晶片大廠發明更強大的處理器；(d) 強烈颶風摧毀沿海工廠。',
    steps: [
      '(a) 大量移民湧入 → 勞動力供給增加，經濟長期生產能力提升，LRAS 向右移動。',
      '(b) 大幅調高最低工資 → 結構性失業增加、自然失業率上升，長期就業人數減少，LRAS 向左移動。',
      '(c) 發明更強大的電腦晶片 → 技術知識進步，同樣要素可產出更多財貨，LRAS 向右移動。',
      '(d) 強烈颶風摧毀工廠 → 實體資本存量減少，長期生產能力受損，LRAS 向左移動。'
    ]
  },
  {
    id: 'p3',
    title: '央行增發 5% 貨幣：名目工資、實質工資與貨幣中立性',
    prompt:
      '經濟原處長期均衡（點 A），央行將貨幣供給提高 5%。短期移至點 B，長期移至點 C。根據僵固工資理論，比較點 A、B、C 的名目工資與實質工資，並說明這如何印證「短期有效、長期中立」。',
    steps: [
      '短期移動（A → B）：貨幣供給增加降低利率並刺激投資，AD 右移。物價上漲、產出高於自然水準。由於名目工資受合約限制（點 B 名目工資 ≈ 點 A），但物價上升，因此點 B 的「實質工資」低於點 A，企業獲利增加而增產。',
      '長期移動（B → C）：勞工察覺物價上漲後調高預期物價水準，要求調漲名目工資，導致 SRAS 向左移動，直到產出回到自然水準（點 C）。',
      '點 A 與點 C 比較：在點 C，物價與名目工資皆比點 A 上升約 5%，兩者漲幅抵銷，因此點 C 的「實質工資」與點 A 完全相同。',
      '結論：短期內貨幣供給改變了實質工資與實質產出（具有實質效果）；長期只改變名目物價與名目工資，實質變數全數歸位（長期貨幣中立）。'
    ]
  },
  {
    id: 'p4',
    title: '1939 年羅斯福總統為何將感恩節提前一週？',
    prompt:
      '1939 年美國尚未完全走出經濟大蕭條，羅斯福總統宣布將感恩節提前一週，以延長感恩節到聖誕節之間的購物季。請用 AD-AS 模型解釋背後的經濟意圖。',
    steps: [
      '當時背景：大蕭條期間經濟位於長期均衡左側（產出低於自然產出水準、失業率高）。',
      '政策目標：延長年底購物季是為了鼓勵家庭增加消費支出（C），試圖將總合需求曲線（AD）向右推。',
      '模型預測：若消費確實增加，AD 右移可在短期內拉高實質產出並降低失業率，加快經濟重返自然產出水準的速度（同時伴隨溫和的物價回升）。'
    ]
  },
  {
    id: 'p5',
    title: '拆解四個常見的 AD-AS 錯誤陳述',
    prompt:
      '請說明為什麼下列四句話都是錯的：(a)「AD 負斜率是因為它是所有個別商品需求線的水平加總」；(b)「LRAS 垂直代表經濟力量無法影響長期供給」；(c)「若企業每天都能調價，SRAS 會變成水平線」；(d)「每次經濟衰退都代表 LRAS 左移」。',
    steps: [
      '(a) 錯誤：個別商品漲價時消費者可改買其他替代品，但實質 GDP 涵蓋全體市場無法跨市場替代；AD 負斜率來自「財富、利率、匯率」三大總體效果。',
      '(b) 錯誤：LRAS 垂直只代表「物價水準」不影響長期產出；勞動、資本、自然資源與技術等實質經濟力量仍會左右移動 LRAS。',
      '(c) 錯誤：若企業每天都能無成本調價（且無僵固工資或誤判），供給對物價完全無滯後反應，SRAS 會與 LRAS 重合而成為「垂直線」，而非水平線。',
      '(d) 錯誤：多數衰退（如金融海嘯或大蕭條）是 AD 左移造成產出暫時低於自然水準，而非長期生產能力（LRAS）受損。'
    ]
  },
  {
    id: 'p6',
    title: '任命「不在意通膨」的央行總裁會發生什麼事？',
    prompt:
      '經濟原處於長期均衡，總統卻任命了一位公開宣稱「通膨不是大問題」的新任央行總裁。假設總合需求暫時維持不變，這項人事消息會如何透過預期心理影響物價與產出？',
    steps: [
      '步驟 1（通膨預期跳升）：市場與勞工預期未來央行會放任通膨，因此立刻調高「預期物價水準（P^e）」。',
      '步驟 2（合約名目工資上漲）：勞工與企業在新的薪資合約中議定更高的名目工資，以防未來購買力縮水。',
      '步驟 3（成本上升與 SRAS 左移）：在任何既有售價下，更高的名目工資壓縮企業利潤，迫使廠商減少供給，SRAS 向左移動。',
      '步驟 4（短期結果）：在 AD 不變下，經濟出現「物價上漲且產出下滑」的停滯性通膨。由此可見，缺乏抗通膨信譽的央行任命，即使尚未真正印鈔，單靠預期就能傷害經濟。'
    ]
  }
]
