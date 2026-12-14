// Pure TypeScript economic models for Chapter 35:
// The Short-Run Trade-off between Inflation and Unemployment

export interface AdAsPhillipsState {
  adLevel: number
  basePriceLevel: number
  output: number
  priceLevel: number
  inflationRate: number
  unemploymentRate: number
  miseryIndex: number
}

export interface LongRunPolicyPreset {
  id: string
  label: string
  category: 'baseline' | 'lower' | 'higher'
  naturalUnemployment: number
  naturalOutput: number
  summary: string
  mechanism: string
}

export interface LongRunState {
  moneyGrowthRate: number
  inflationRate: number
  priceLevel: number
  naturalUnemployment: number
  naturalOutput: number
  miseryIndex: number
}

export interface SrpcPoint {
  unemployment: number
  inflation: number
}

export interface SupplyShockOutcome {
  shockSize: number
  policyResponse: 'none' | 'fight-inflation' | 'accommodate'
  output: number
  priceLevel: number
  inflationRate: number
  unemploymentRate: number
  expectedInflationNext: number
  miseryIndex: number
  regimeLabel: string
}

export interface DisinflationPlan {
  initialInflation: number
  targetInflation: number
  inflationReduction: number
  baseSacrificeRatio: number
  credibility: number
  effectiveSacrificeRatio: number
  years: number
  totalOutputLossPct: number
  annualOutputLossPct: number
  naturalUnemployment: number
  peakUnemployment: number
  midInflation: number
}

export interface HistoricalDataPoint {
  year: number
  unemployment: number
  inflation: number
  marker?: 'A' | 'B' | 'C'
  note: string
}

export interface HistoricalEra {
  id: string
  tabLabel: string
  period: string
  title: string
  takeaway: string
  points: HistoricalDataPoint[]
}

export interface FlashcardItem {
  termZh: string
  termEn: string
  definition: string
  example: string
}

export interface QuizOption {
  id: string
  label: string
}

export interface QuizQuestion {
  id: string
  question: string
  options: QuizOption[]
  correctId: string
  explanation: string
}

export interface ProblemItem {
  id: string
  title: string
  prompt: string
  steps: string[]
}

export function round1(val: number): number {
  return Math.round(val * 10) / 10
}

export function round2(val: number): number {
  return Math.round(val * 100) / 100
}

/**
 * 痛苦指數（Misery Index）= 通膨率 + 失業率
 */
export function calcMiseryIndex(inflationRate: number, unemploymentRate: number): number {
  return round1(inflationRate + unemploymentRate)
}

export function getMiseryAssessment(miseryIndex: number): {
  label: string
  color: 'success' | 'warning' | 'error'
} {
  if (miseryIndex <= 8) {
    return { label: '經濟體感溫和', color: 'success' }
  }
  if (miseryIndex <= 12) {
    return { label: '壓力浮現', color: 'warning' }
  }
  return { label: '高度經濟痛苦', color: 'error' }
}

/**
 * Lab 1: AD-AS 與短期菲利浦曲線雙圖連動
 * - 基準年物價水準 = 100
 * - adLevel = 25（低總合需求 A 點）：Y = 15,000、P = 102、通膨 2%、失業 7%
 * - adLevel = 75（高總合需求 B 點）：Y = 16,000、P = 106、通膨 6%、失業 4%
 */
export function calcAdAsPhillipsState(adLevel: number): AdAsPhillipsState {
  const clamped = Math.max(0, Math.min(100, adLevel))
  const basePriceLevel = 100
  const output = Math.round(15000 + (clamped - 25) * 20)
  const priceLevel = round1(102 + (output - 15000) * 0.004)
  const inflationRate = round1(((priceLevel - basePriceLevel) / basePriceLevel) * 100)
  const unemploymentRate = round1(7 - (output - 15000) * 0.003)
  const miseryIndex = calcMiseryIndex(inflationRate, unemploymentRate)

  return {
    adLevel: clamped,
    basePriceLevel,
    output,
    priceLevel,
    inflationRate,
    unemploymentRate,
    miseryIndex
  }
}

/**
 * Lab 2: 長期垂直菲利浦曲線與自然失業率政策
 */
export const LONG_RUN_LABOR_POLICIES: LongRunPolicyPreset[] = [
  {
    id: 'baseline',
    label: '基準勞動市場',
    category: 'baseline',
    naturalUnemployment: 5.0,
    naturalOutput: 15500,
    summary: '未進行結構改革時，經濟在長期會收斂至 5.0% 的自然失業率。',
    mechanism: '貨幣成長率只決定長期通膨率，無法改變自然失業率或自然產出水準。'
  },
  {
    id: 'job-training',
    label: '職業訓練與媒合平台',
    category: 'lower',
    naturalUnemployment: 3.8,
    naturalOutput: 15920,
    summary: '加速求職者與企業職缺媒合、縮短摩擦性與結構性失業時間。',
    mechanism: '自然失業率下降，長期菲利浦曲線（LRPC）向左移動，長期總合供給曲線（LRAS）同步向右移動。'
  },
  {
    id: 'ui-incentive',
    label: '再就業獎金改革',
    category: 'lower',
    naturalUnemployment: 4.3,
    naturalOutput: 15745,
    summary: '將部分失業補助改為提早重返職場的獎金，提高求職誘因。',
    mechanism: '求職期間縮短使自然失業率降低，LRPC 左移、LRAS 右移，相同通膨下享有更低失業與更高產出。'
  },
  {
    id: 'union-power',
    label: '工會談判力大幅擴張',
    category: 'higher',
    naturalUnemployment: 6.4,
    naturalOutput: 15010,
    summary: '工會將部分產業的實質工資推高至市場均衡之上，造成勞動力超額供給。',
    mechanism: '自然失業率上升，LRPC 向右移動、LRAS 向左移動。此時多印鈔票只會推高通膨，無法消除工會造成的結構性失業。'
  },
  {
    id: 'min-wage',
    label: '大幅提高法定最低工資',
    category: 'higher',
    naturalUnemployment: 6.0,
    naturalOutput: 15150,
    summary: '若最低工資顯著高於基層勞工的均衡工資，企業對低技能勞工的僱用意願下降。',
    mechanism: '結構性失業增加推高自然失業率，LRPC 右移、LRAS 左移。'
  }
]

export function calcLongRunState(
  moneyGrowthRate: number,
  naturalUnemployment: number
): LongRunState {
  const clampedMoney = Math.max(0, Math.min(12, moneyGrowthRate))
  const clampedNaturalU = Math.max(2.5, Math.min(8.5, naturalUnemployment))
  const inflationRate = round1(clampedMoney)
  const priceLevel = round1(100 * (1 + inflationRate / 100))
  const naturalOutput = Math.round(15500 - (clampedNaturalU - 5.0) * 350)
  return {
    moneyGrowthRate: clampedMoney,
    inflationRate,
    priceLevel,
    naturalUnemployment: round1(clampedNaturalU),
    naturalOutput,
    miseryIndex: calcMiseryIndex(inflationRate, clampedNaturalU)
  }
}

/**
 * Lab 3: 預期附加短期菲利浦曲線
 * u = u_n - a * (π - π^e)
 */
export function calcShortRunUnemployment(
  naturalRate: number,
  actualInflation: number,
  expectedInflation: number,
  sensitivityA = 0.75
): number {
  const raw = naturalRate - sensitivityA * (actualInflation - expectedInflation)
  return round2(Math.max(0.5, raw))
}

export function calcSrpcInflationAtU(
  unemployment: number,
  naturalRate: number,
  expectedInflation: number,
  sensitivityA = 0.75
): number {
  return round2(expectedInflation - (unemployment - naturalRate) / sensitivityA)
}

export function sampleSrpcCurve(
  naturalRate: number,
  expectedInflation: number,
  sensitivityA = 0.75,
  uMin = 1,
  uMax = 10
): SrpcPoint[] {
  const points: SrpcPoint[] = []
  for (let u = uMin; u <= uMax; u += 0.5) {
    const inflation = calcSrpcInflationAtU(u, naturalRate, expectedInflation, sensitivityA)
    if (inflation >= -1 && inflation <= 12) {
      points.push({ unemployment: round1(u), inflation })
    }
  }
  return points
}

/**
 * Lab 4: 供給衝擊、停滯性通膨與政策兩難
 * shockSize > 0 代表負面供給衝擊（例如油價翻倍）
 * shockSize < 0 代表正面供給衝擊（例如油價腰斬或技術突破）
 */
export function calcSupplyShockOutcome(
  shockSize: number,
  policyResponse: 'none' | 'fight-inflation' | 'accommodate' = 'none',
  baseNaturalU = 5.0,
  baseInflation = 2.0,
  baseOutput = 15500
): SupplyShockOutcome {
  const clampedShock = Math.max(-3, Math.min(4, shockSize))

  let output = baseOutput - clampedShock * 300
  let inflationRate = baseInflation + clampedShock * 1.6
  let unemploymentRate = baseNaturalU + clampedShock * 0.8
  let expectedInflationNext = baseInflation + Math.max(0, clampedShock * 0.4)

  if (policyResponse === 'fight-inflation') {
    // 緊縮總合需求壓低通膨，但產出更低、失業更嚴重
    const intensity = Math.abs(clampedShock)
    output -= intensity * 260
    inflationRate -= intensity * 1.15
    unemploymentRate += intensity * 0.85
    expectedInflationNext = baseInflation
  } else if (policyResponse === 'accommodate') {
    // 融通衝擊：擴張總合需求穩住產出與就業，但通膨與預期通膨大幅攀升
    const intensity = Math.abs(clampedShock)
    output += intensity * 220
    inflationRate += intensity * 1.05
    unemploymentRate -= intensity * 0.65
    expectedInflationNext = round1(inflationRate * 0.85)
  }

  output = Math.round(output)
  inflationRate = round1(Math.max(-1, inflationRate))
  unemploymentRate = round1(Math.max(1.5, unemploymentRate))
  expectedInflationNext = round1(Math.max(0, expectedInflationNext))
  const priceLevel = round1(100 + inflationRate)
  const miseryIndex = calcMiseryIndex(inflationRate, unemploymentRate)

  let regimeLabel = '原始長期均衡'
  if (clampedShock > 0.2) {
    if (policyResponse === 'fight-inflation') {
      regimeLabel = '緊縮抗通膨（失業加深、通膨受控）'
    } else if (policyResponse === 'accommodate') {
      regimeLabel = '融通供給衝擊（就業止血、高通膨定型）'
    } else {
      regimeLabel = '停滯性通膨（Stagflation：高通膨＋高失業）'
    }
  } else if (clampedShock < -0.2) {
    regimeLabel = '正面供給衝擊（低通膨＋低失業雙贏）'
  }

  return {
    shockSize: clampedShock,
    policyResponse,
    output,
    priceLevel,
    inflationRate,
    unemploymentRate,
    expectedInflationNext,
    miseryIndex,
    regimeLabel
  }
}

/**
 * Lab 5: 反通膨、犧牲比率與央行公信力
 * 傳統估計：犧牲比率 = 5（每降 1 個百分點通膨需犧牲 5% 年產出）
 * 範例：10% -> 4%（降 6 個百分點）=> 總共犧牲 30% 年產出（1年 -30% / 5年 -6%/yr / 10年 -3%/yr）
 * 理性預期公信力（0~100%）越高，預期通膨下修越快，有效犧牲比率越低
 */
export function calcDisinflationPlan(
  initialInflation: number,
  targetInflation: number,
  baseSacrificeRatio = 5,
  years = 5,
  credibility = 0,
  naturalUnemployment = 5.0
): DisinflationPlan {
  const safeInitial = Math.max(1, Math.min(15, initialInflation))
  const safeTarget = Math.max(0, Math.min(safeInitial, targetInflation))
  const safeRatio = Math.max(1, Math.min(8, baseSacrificeRatio))
  const safeYears = Math.max(1, Math.min(10, Math.round(years)))
  const safeCredibility = Math.max(0, Math.min(100, credibility))

  const inflationReduction = round1(safeInitial - safeTarget)
  const effectiveSacrificeRatio = round2(safeRatio * (1 - safeCredibility / 100))
  const totalOutputLossPct = round1(inflationReduction * effectiveSacrificeRatio)
  const annualOutputLossPct = round1(totalOutputLossPct / safeYears)

  // 視覺化 B 點（過渡期最高失業率）：無公信力時需沿 SRPC 下滑，公信力 100% 時直接垂直下移
  const peakUnemployment = round1(
    naturalUnemployment + inflationReduction * 0.75 * (1 - safeCredibility / 100)
  )
  const midInflation = round1(safeTarget)

  return {
    initialInflation: safeInitial,
    targetInflation: safeTarget,
    inflationReduction,
    baseSacrificeRatio: safeRatio,
    credibility: safeCredibility,
    effectiveSacrificeRatio,
    years: safeYears,
    totalOutputLossPct,
    annualOutputLossPct,
    naturalUnemployment,
    peakUnemployment,
    midInflation
  }
}

/**
 * Lab 6: 美國 1961–2012 五大歷史時期實證數據（失業率 % 與 GDP 平減指數通膨率 %）
 */
export const HISTORICAL_ERAS: HistoricalEra[] = [
  {
    id: 'golden-60s',
    tabLabel: '1961–1968 黃金權衡',
    period: '1961–1968',
    title: '1960 年代：近乎完美的短期菲利浦曲線',
    takeaway: '這八年間通膨溫和上升、失業率一路下滑，讓當時政策制定者誤以為只要接受稍高通膨就能永久換取低失業。',
    points: [
      { year: 1961, unemployment: 6.7, inflation: 1.1, marker: 'A', note: '景氣剛走出衰退，失業率偏高（6.7%），通膨極低（1.1%）。' },
      { year: 1962, unemployment: 5.5, inflation: 1.4, note: '需求復甦帶動失業率明顯回落，物價仍維持穩定。' },
      { year: 1963, unemployment: 5.7, inflation: 1.1, note: '低通膨與溫和失業並存，市場預期物價將持續平穩。' },
      { year: 1964, unemployment: 5.2, inflation: 1.5, note: '減稅政策刺激總合需求，就業持續改善。' },
      { year: 1965, unemployment: 4.5, inflation: 1.8, note: '經濟接近充分就業，物價漲幅開始緩步抬頭。' },
      { year: 1966, unemployment: 3.8, inflation: 2.8, note: '越戰支出與社會福利擴張推升需求，失業跌破 4%。' },
      { year: 1967, unemployment: 3.8, inflation: 3.1, note: '勞動市場緊俏，通膨突破 3%。' },
      { year: 1968, unemployment: 3.6, inflation: 4.3, marker: 'B', note: '失業率創低點（3.6%），通膨升至 4.3%；同年經濟學家提出自然率假說預言曲線即將瓦解。' }
    ]
  },
  {
    id: 'breakdown-70s',
    tabLabel: '1961–1973 曲線崩解',
    period: '1961–1973',
    title: '1960 末至 1970 初：自然率假說的歷史驗證',
    takeaway: '隨著越戰財政擴張與貨幣供給高速成長，通膨居高不下，民眾上調通膨預期後，失業率反彈回 5%～6%（重現 A → B → C）。',
    points: [
      { year: 1961, unemployment: 6.7, inflation: 1.1, marker: 'A', note: '起點 A：低通膨、高失業。' },
      { year: 1964, unemployment: 5.2, inflation: 1.5, note: '沿著低預期通膨的短期曲線向左上方移動。' },
      { year: 1966, unemployment: 3.8, inflation: 2.8, note: '擴張政策持續拉低失業率。' },
      { year: 1968, unemployment: 3.6, inflation: 4.3, note: '失業率觸底，通膨明顯升溫。' },
      { year: 1969, unemployment: 3.5, inflation: 4.9, marker: 'B', note: '轉折點 B：短期擴張驚喜達到頂點，但民眾已開始適應高通膨。' },
      { year: 1970, unemployment: 4.9, inflation: 5.3, note: '預期通膨上升推動短期曲線右移，失業率反彈而通膨未降。' },
      { year: 1971, unemployment: 5.9, inflation: 5.1, marker: 'C', note: '終點 C：失業率回到 5%～6% 區間，通膨卻永久墊高至 5% 以上。' },
      { year: 1972, unemployment: 5.6, inflation: 4.3, note: '貨幣供給 M2 仍高速成長，通膨壓力持續累積。' },
      { year: 1973, unemployment: 4.9, inflation: 5.6, note: '曲線明顯脫離 1960 年代軌跡，證實長期不存在通膨與失業的永久權衡。' }
    ]
  },
  {
    id: 'oil-shocks',
    tabLabel: '1972–1981 石油衝擊',
    period: '1972–1981',
    title: '1970 年代：兩次石油危機與停滯性通膨',
    takeaway: '1974 與 1979 年兩度油價翻倍引發劇烈負面供給衝擊，疊加央行融通政策，使 1980 年痛苦指數突破 16%。',
    points: [
      { year: 1972, unemployment: 5.6, inflation: 4.3, note: '第一次石油危機前夕，通膨已逾 4%。' },
      { year: 1973, unemployment: 4.9, inflation: 5.6, note: '中東局勢緊張，能源與原物料價格開始起漲。' },
      { year: 1974, unemployment: 5.6, inflation: 9.0, note: '第一次 OPEC 石油禁運使油價近乎翻倍，通膨瞬間飆上 9%。' },
      { year: 1975, unemployment: 8.5, inflation: 9.3, note: '典型停滯性通膨高峰：失業率跳升至 8.5%，通膨仍高達 9.3%！' },
      { year: 1976, unemployment: 7.7, inflation: 5.8, note: '經濟緩慢消化衝擊，通膨暫時回落但仍遠高於 1960 年代。' },
      { year: 1977, unemployment: 7.1, inflation: 6.4, note: '擴張政策帶動就業改善，但通膨預期居高難下。' },
      { year: 1978, unemployment: 6.1, inflation: 7.0, note: '需求再度升溫，通膨回升至 7%。' },
      { year: 1979, unemployment: 5.8, inflation: 8.3, note: '第二次 OPEC 石油危機爆發，油價再度倍增。' },
      { year: 1980, unemployment: 7.1, inflation: 9.1, note: '痛苦指數超過 16%，選民對經濟高度不滿導致政黨輪替。' },
      { year: 1981, unemployment: 7.6, inflation: 9.4, note: '通膨觸及 9.4% 高峰，央行決心採取強硬反通膨行動。' }
    ]
  },
  {
    id: 'volcker-disinflation',
    tabLabel: '1979–1987 鐵腕反通膨',
    period: '1979–1987',
    title: '1980 年代初：高失業代價換取通膨降溫',
    takeaway: '央行大幅緊縮貨幣成功把通膨從近 10% 壓回 3%～4%，但也歷經 1982–1983 年近 10% 失業率的深度衰退（驗證 A → B → C）。',
    points: [
      { year: 1979, unemployment: 5.8, inflation: 8.3, marker: 'A', note: '起點 A：新任聯準會主席伏克爾上任，通膨已處於不可接受的高檔。' },
      { year: 1980, unemployment: 7.1, inflation: 9.1, note: '貨幣開始緊縮，但市場起初並不相信央行能堅持到底。' },
      { year: 1981, unemployment: 7.6, inflation: 9.4, note: '通膨見頂，利率大幅攀升以壓抑總合需求。' },
      { year: 1982, unemployment: 9.7, inflation: 6.1, note: '經濟陷入大蕭條以來最深衰退，失業率飆近 10%，通膨開始明顯下滑。' },
      { year: 1983, unemployment: 9.6, inflation: 3.9, marker: 'B', note: '谷底 B：通膨成功腰斬至 3.9%，但失業率仍停留在 9.6% 高檔。' },
      { year: 1984, unemployment: 7.5, inflation: 3.8, note: '通膨預期終於下調，短期菲利浦曲線下移，失業率快速回落。' },
      { year: 1985, unemployment: 7.2, inflation: 3.0, note: '經濟穩步復甦，通膨進一步降至 3%。' },
      { year: 1986, unemployment: 7.0, inflation: 2.2, note: 'OPEC 減產協議破裂帶來油價腰斬的正面供給衝擊。' },
      { year: 1987, unemployment: 6.2, inflation: 2.7, marker: 'C', note: '終點 C：失業率回歸自然水準附近，通膨成功定錨在低檔。' }
    ]
  },
  {
    id: 'greenspan-crisis',
    tabLabel: '1984–2012 溫和與海嘯',
    period: '1984–2012',
    title: '葛林斯潘溫和年代與 2008 金融海嘯的預期定錨',
    takeaway: '長達 20 年的穩健貨幣政策建立高度公信力；2008 年金融海嘯雖讓失業飆升，但預期通膨穩穩釘在約 2%，經濟沿著同一條曲線下滑後再緩步回升。',
    points: [
      { year: 1984, unemployment: 7.5, inflation: 3.8, note: '進入溫和波動時代的起點。' },
      { year: 1989, unemployment: 5.3, inflation: 3.8, note: '景氣過熱、通膨微升，央行預防性升息避免重演 1960 年代錯誤。' },
      { year: 1992, unemployment: 7.5, inflation: 2.3, note: '溫和衰退過後，通膨降至 2.3%。' },
      { year: 1995, unemployment: 5.6, inflation: 2.1, note: '1990 年代中後期進入低通膨、低失業的繁榮期。' },
      { year: 1998, unemployment: 4.5, inflation: 1.1, note: '科技生產力提升與低油價形成正面供給環境，雙指標極為亮眼。' },
      { year: 2000, unemployment: 4.0, inflation: 2.2, note: '失業率降至 4.0%，但網路泡沫即將破裂。' },
      { year: 2003, unemployment: 6.0, inflation: 2.1, note: '網路泡沫與 911 事件後短暫衰退，寬鬆政策協助復甦。' },
      { year: 2006, unemployment: 4.6, inflation: 3.1, note: '房市見頂前夕，失業率低、通膨約 3%。' },
      { year: 2007, unemployment: 4.6, inflation: 2.7, note: '次貸危機浮現，經濟準備沿著菲利浦曲線向右下方滑落。' },
      { year: 2008, unemployment: 5.8, inflation: 1.9, note: '金融海嘯引爆總合需求暴跌，失業開始急升、通膨下滑。' },
      { year: 2009, unemployment: 9.3, inflation: 0.8, note: '失業率飆至 9.3%、通膨降至 0.8%，但長期通膨預期並未崩潰。' },
      { year: 2010, unemployment: 9.6, inflation: 1.2, note: '失業率見頂，在央行公信力支撐下通膨預期維持在約 2%。' },
      { year: 2012, unemployment: 8.1, inflation: 1.8, note: '經濟緩步復甦，失業回落、通膨回到近 2%，沿同一條曲線往回走。' }
    ]
  }
]

/**
 * Assessment Data: Flashcards, Quick Check MC, Problems & Applications
 */
export const CH35_FLASHCARDS: FlashcardItem[] = [
  {
    termZh: '菲利浦曲線',
    termEn: 'Phillips Curve',
    definition: '顯示通貨膨脹率與失業率之間短期負向權衡關係的曲線。當總合需求擴張時，經濟沿曲線往高通膨、低失業移動。',
    example: '央行降息刺激消費後，企業加緊徵才讓失業率從 7% 降至 4%，但同時也把物價年漲幅從 2% 推升至 6%。'
  },
  {
    termZh: '自然率假說',
    termEn: 'Natural-Rate Hypothesis',
    definition: '主張無論通貨膨脹率高低，失業率在長期終將回歸其正常（自然）水準的觀點，因此長期菲利浦曲線是一條垂直線。',
    example: '1970 年代初美國維持高通膨，失業率卻沒能留在低檔，反而在民眾調高通膨預期後回到 5%～6%。'
  },
  {
    termZh: '供給衝擊',
    termEn: 'Supply Shock',
    definition: '直接改變企業生產成本與定價的事件，會使總合供給曲線移動，並同步推動短期菲利浦曲線移位。',
    example: '產油國減產造成國際油價翻倍（負面供給衝擊），讓運輸與製造業成本暴增，短期菲利浦曲線向右上方移動。'
  },
  {
    termZh: '停滯性通膨',
    termEn: 'Stagflation',
    definition: '產出萎縮、失業攀升（停滯）與物價上漲（通膨）同時發生的經濟困境，通常由負面供給衝擊引發。',
    example: '1975 年美國在石油危機後同時面臨 8.5% 的高失業率與 9.3% 的高通膨率。'
  },
  {
    termZh: '反通膨與通貨緊縮',
    termEn: 'Disinflation vs. Deflation',
    definition: '反通膨（Disinflation）是指通膨率「下降」（物價漲得比較慢）；通貨緊縮（Deflation）則是整體物價水準「下跌」（通膨率為負）。',
    example: '用開車比喻：反通膨像是「踩煞車減速」，車子仍在往前；通貨緊縮則像是「打倒檔倒車」。'
  },
  {
    termZh: '犧牲比率',
    termEn: 'Sacrifice Ratio',
    definition: '為了將通貨膨脹率降低 1 個百分點，經濟體在過渡期間所需犧牲的年度實質產出百分比。傳統實證估計值約為 5。',
    example: '若犧牲比率為 5，把通膨從 10% 降至 4%（降 6 個百分點），累計約需犧牲 30% 的一年期 GDP（可分 5 年每年 -6%）。'
  },
  {
    termZh: '理性預期',
    termEn: 'Rational Expectations',
    definition: '主張人們在預測未來時，會充分利用所有可得資訊（包含政府與央行的政策承諾）來形成最佳預期的理論。',
    example: '若央行具備高度公信力並宣布堅定抗通膨，企業與勞工會立刻下調預期通膨，使反通膨的失業代價大幅縮小。'
  },
  {
    termZh: '痛苦指數',
    termEn: 'Misery Index',
    definition: '將一國的通貨膨脹率與失業率直接相加所得的簡易指標，用來衡量一般民眾對總體經濟狀況的體感壓力。',
    example: '當通膨 9.1%、失業 7.1% 時，痛苦指數高達 16.2；而通膨 2%、失業 4% 時僅為 6.0。'
  }
]

export const CH35_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: '當中央銀行增加貨幣供給時，它會 ____ 總合需求，並使經濟在短期沿著菲利浦曲線移動到 ____ 通膨與 ____ 失業的點。',
    options: [
      { id: 'a', label: '擴張；較高；較高' },
      { id: 'b', label: '擴張；較高；較低' },
      { id: 'c', label: '擴張；較低；較高' },
      { id: 'd', label: '緊縮；較低；較高' }
    ],
    correctId: 'b',
    explanation: '增加貨幣供給會擴張總合需求（AD 右移），短期內推升產出與物價水準，因此通膨上升、失業下降。'
  },
  {
    id: 'q2',
    question: '如果中央銀行提高貨幣供給成長率並長期維持在這個較高水準，最終預期通膨將會 ____，而短期菲利浦曲線將會向 ____ 移動。',
    options: [
      { id: 'a', label: '下降；下方' },
      { id: 'b', label: '下降；上方' },
      { id: 'c', label: '上升；下方' },
      { id: 'd', label: '上升；上方（右上方）' }
    ],
    correctId: 'd',
    explanation: '長期維持高貨幣成長會使民眾調高預期通膨，企業與勞工在定價與談薪時納入高通膨，導致短期菲利浦曲線向上（右上方）移動，失業回到自然率。'
  },
  {
    id: 'q3',
    question: '當一場負面供給衝擊（如國際油價暴漲）使短期總合供給曲線向左移動時，它同時會對菲利浦曲線造成什麼影響？',
    options: [
      { id: 'a', label: '使經濟沿著原本的短期菲利浦曲線移向高通膨、低失業' },
      { id: 'b', label: '使經濟沿著原本的短期菲利浦曲線移向低通膨、高失業' },
      { id: 'c', label: '使整條短期菲利浦曲線向右上方移動' },
      { id: 'd', label: '使整條短期菲利浦曲線向左下方移動' }
    ],
    correctId: 'c',
    explanation: '負面供給衝擊造成產出減少（失業上升）且物價上漲（通膨上升），代表每一個失業率對應的通膨率都變高了，即短期菲利浦曲線向右上方移動。'
  },
  {
    id: 'q4',
    question: '下列哪一項最符合「理性預期（Rational Expectations）」理論支持者的觀點？',
    options: [
      { id: 'a', label: '如果政策制定者對低通膨做出可信承諾，犧牲比率可以大幅縮小' },
      { id: 'b', label: '如果反通膨政策出乎大家意料之外，對失業率的衝擊反而最小' },
      { id: 'c', label: '企業與勞工永遠不會相信央行會落實其政策宣示' },
      { id: 'd', label: '預期通膨只取決於過去幾年實際發生過的通膨率' }
    ],
    correctId: 'a',
    explanation: '理性預期認為民眾會把「可信的政策轉向」直接納入預期，立刻下修預期通膨，使短期菲利浦曲線迅速下移，進而降低犧牲比率。'
  },
  {
    id: 'q5',
    question: '從今年到明年，某國通膨率由 5% 降至 4%，同時失業率由 6% 升至 7%。下列哪一事件最可能是這項變化的原因？',
    options: [
      { id: 'a', label: '央行加快貨幣供給的成長速度' },
      { id: 'b', label: '政府為了縮減赤字而刪減支出並提高稅率' },
      { id: 'c', label: '新發現大型油田使國際油價暴跌' },
      { id: 'd', label: '新任央行總裁上任引發民眾預期通膨上升' }
    ],
    correctId: 'b',
    explanation: '通膨下降且失業上升，代表經濟沿著短期菲利浦曲線向右下方移動，這是由緊縮性總合需求政策（如政府減支增稅）所造成。'
  },
  {
    id: 'q6',
    question: '從今年到明年，某國通膨率由 4% 升至 5%，同時失業率也由 6% 升至 7%。下列哪一事件最可能造成這個結果？',
    options: [
      { id: 'a', label: '央行加快貨幣供給的成長速度' },
      { id: 'b', label: '政府刪減支出並提高稅率以縮減預算赤字' },
      { id: 'c', label: '新發現大型油田使國際油價暴跌' },
      { id: 'd', label: '新任央行總裁上任讓市場預期未來通膨將會升高' }
    ],
    correctId: 'd',
    explanation: '通膨與失業同時上升代表短期菲利浦曲線向右上方移動；預期通膨上升（或負面供給衝擊）都會導致此現象。'
  }
]

export const CH35_PROBLEMS: ProblemItem[] = [
  {
    id: 'p1',
    title: '四種預期與實際通膨組合的定位分析',
    prompt: '假設某國的自然失業率為 6%。請利用兩條不同預期通膨（3% 與 5%）的短期菲利浦曲線，判斷以下四種情境中失業率相對於 6% 的位置：(a) 實際通膨 5%、預期通膨 3%；(b) 實際通膨 3%、預期通膨 5%；(c) 實際通膨 5%、預期通膨 5%；(d) 實際通膨 3%、預期通膨 3%。',
    steps: [
      '步驟 1：寫出核心方程式 u = 6% − a(π − π^e)，並記住每條短期菲利浦曲線（SRPC）都必在「實際通膨 = 預期通膨」處與垂直於 6% 的長期菲利浦曲線（LRPC）相交。',
      '步驟 2：情境 (c)（π = 5%, π^e = 5%）與情境 (d)（π = 3%, π^e = 3%）皆滿足實際等於預期，因此兩點都落在垂直 LRPC 上，失業率剛好等於自然失業率 6%。',
      '步驟 3：情境 (a)（π = 5% > π^e = 3%）落在「預期 3%」的那條較低 SRPC 上，由於實際通膨高於預期，失業率低於 6%（位於 LRPC 左側）。',
      '步驟 4：情境 (b)（π = 3% < π^e = 5%）落在「預期 5%」的那條較高 SRPC 上，由於實際通膨低於預期，失業率高於 6%（位於 LRPC 右側）。'
    ]
  },
  {
    id: 'p2',
    title: '四種經濟事件對短期與長期菲利浦曲線的影響',
    prompt: '分析以下四項事件分別如何影響短期菲利浦曲線（SRPC）與長期菲利浦曲線（LRPC）：(a) 自然失業率上升；(b) 進口原油價格大幅下跌；(c) 政府支出增加；(d) 民眾的預期通膨下降。',
    steps: [
      '(a) 自然失業率上升：垂直的 LRPC 向右移動；由於在任何預期通膨下均衡失業率都變高，SRPC 也同步向右移動。',
      '(b) 進口油價下跌（正面供給衝擊）：企業生產成本降低，SRAS 右移，使 SRPC 向左下方移動（同樣失業下通膨更低）；長期自然失業率未變，LRPC 不動。',
      '(c) 政府支出增加（需求衝擊）：屬於總合需求擴張，短期內經濟沿著既有的 SRPC 向左上方移動（通膨升、失業降），兩條曲線本身在短期都不移動。',
      '(d) 預期通膨下降：企業與勞工調降漲價與加薪幅度，SRPC 向左下方移動；LRPC 仍垂直於自然失業率不變。'
    ]
  },
  {
    id: 'p3',
    title: '需求衰退 vs. 油價飆漲：央行的政策能力差異',
    prompt: '假設經濟原本處於長期均衡。(1) 若企業悲觀導致總合需求下滑，央行能用擴張性貨幣政策讓經濟同時回到原本的通膨率與失業率嗎？(2) 若改為進口油價飆漲，央行能單靠擴張或緊縮貨幣政策同時回到原本的通膨率與失業率嗎？',
    steps: [
      '情境 (1) 需求衝擊：企業悲觀使 AD 左移，經濟沿既有 SRPC 向右下移（低通膨、高失業）。此時央行採取擴張性貨幣政策把 AD 推回原位，就能讓經濟沿同一條 SRPC 精準回到原本的通膨率與失業率。',
      '情境 (2) 負面供給衝擊：油價飆漲把整條 SRPC 推向右上方（同時高通膨、高失業）。',
      '若央行採擴張政策：雖然能把失業率拉回原本水準，但會沿著新 SRPC 往上走，使通膨比衝擊後更高。',
      '若央行採緊縮政策：雖然能把通膨壓回原本水準，但會沿著新 SRPC 往下走，使失業率飆得更高。結論：貨幣政策只能移動 AD，面對供給衝擊無法魚與熊掌兼得。'
    ]
  },
  {
    id: 'p4',
    title: '當央行誤判自然失業率時會發生什麼事？',
    prompt: '假設某國央行的目標是將失業率維持在自然率以保持通膨穩定。央行誤以為自然失業率是 4%，但實際的自然失業率其實是 5%。若央行依據錯誤估計持續執行政策，經濟會出現什麼現象？央行最後會如何發現自己錯了？',
    steps: [
      '步驟 1：因為實際失業率（5%）高於央行認定的目標（4%），央行會誤以為經濟過冷，於是採取擴張性貨幣政策刺激總合需求。',
      '步驟 2：短期內失業率確實降到 4%，但通膨率會高於原本的預期水準。',
      '步驟 3：隨著高通膨持續，民眾上調預期通膨，SRPC 向上移動，失業率又會回升向 5%。若央行為了把失業率硬壓在 4% 而一再加碼寬鬆，通膨將進入不斷加速攀升的螺旋。',
      '步驟 4：當央行觀察到「通膨率持續不受控地加速上升」，就會意識到 4% 低於真正的自然失業率，必須上修對自然率的估計。'
    ]
  },
  {
    id: 'p5',
    title: '2008 年雙重衝擊：金融危機與原物料漲價同時發生',
    prompt: '2008 年央行同時面臨「房市與金融危機導致總合需求（AD）大減」以及「原物料上漲導致短期總合供給（SRAS）左移」。(a) 請判斷產出、失業率、物價水準與通膨率的變化方向；(b) 若央行迅速擴張貨幣讓失業與產出回到自然水準，為何央行可能反而選擇不這麼做？',
    steps: [
      '(a) 產出與失業：AD 左移與 SRAS 左移兩者都會讓產出下降、失業率明確上升。',
      '(a) 物價與通膨：AD 左移壓低物價與通膨，但 SRAS 左移（SRPC 右移）推升物價與通膨；兩股力量相反，因此物價與通膨的淨變化「方向不確定」，取決於哪一方衝擊較大。',
      '(b) 央行若強行擴張貨幣穩住產出與失業（回到自然率），會使 AD 右移，進一步推升物價與通膨率。',
      '央行之所以可能卻步，是因為擔心放任通膨大幅攀升會動搖長期建立的「低通膨公信力」，一旦民眾預期通膨脫錨上升，未來要再把通膨壓下來將付出更高的衰退代價。'
    ]
  }
]
