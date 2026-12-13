export interface MicroMacroCase {
  id: string
  statement: string
  category: 'micro' | 'macro'
  explanation: string
}

export const MICRO_MACRO_CASES: MicroMacroCase[] = [
  {
    id: 'mm-1',
    statement: '今年全國消費者物價水準平均上漲 3.2%，民眾購買力縮水。',
    category: 'macro',
    explanation: '通貨膨脹反映整個經濟體的物價總水準變動，屬於總體經濟學（Macroeconomics）的研究範疇。'
  },
  {
    id: 'mm-2',
    statement: '連鎖咖啡店因咖啡豆歉收，決定將拿鐵售價調漲 10 元。',
    category: 'micro',
    explanation: '單一廠商的定價策略與單一商品市場的供需變動，屬於個體經濟學（Microeconomics）。'
  },
  {
    id: 'mm-3',
    statement: '景氣進入衰退期，全國失業率從 3.8% 攀升至 6.5%。',
    category: 'macro',
    explanation: '全國失業率與景氣循環波動影響整體勞動市場，屬於總體經濟學。'
  },
  {
    id: 'mm-4',
    statement: '某科技公司決定增聘 50 名工程師並調整員工加班費制度。',
    category: 'micro',
    explanation: '個別企業的雇用與薪資決策屬於個體經濟學。'
  },
  {
    id: 'mm-5',
    statement: '一國今年實質 GDP 成長 2.9%，出口總額大於進口總額形成貿易順差。',
    category: 'macro',
    explanation: '全國總產出成長與跨國貿易差額衡量的是整體經濟表現，屬於總體經濟學。'
  },
  {
    id: 'mm-6',
    statement: '大學生在打工賺取學費與多留時間準備期末考之間做取捨。',
    category: 'micro',
    explanation: '個別家戶或個人的時間分配與機會成本決策屬於個體經濟學。'
  }
]

export type GdpPhraseKey =
  | 'market-value'
  | 'all'
  | 'final'
  | 'goods-services'
  | 'produced'
  | 'within-country'
  | 'time-period'

export interface GdpInclusionCase {
  id: string
  title: string
  scenario: string
  phraseKey: GdpPhraseKey
  phraseLabel: string
  includedInGdp: 'included' | 'excluded' | 'inventory-exception'
  explanation: string
}

export const GDP_INCLUSION_CASES: GdpInclusionCase[] = [
  {
    id: 'inc-1',
    title: '一磅魚子醬 vs. 一磅漢堡肉',
    scenario: '高級餐廳賣出一磅魚子醬（$400），速食店賣出一磅漢堡肉（$6）。',
    phraseKey: 'market-value',
    phraseLabel: '市場價值（Market Value）',
    includedInGdp: 'included',
    explanation: '兩者都計入 GDP，且因 GDP 以市場價格衡量願意支付的價值，一磅魚子醬對 GDP 的貢獻遠大於一磅漢堡肉。'
  },
  {
    id: 'inc-2',
    title: '阿德與小琳結婚後的割草服務',
    scenario: '原本小琳每週付 $100 請阿德割草；兩人結婚後阿德依然免費幫家裡割草。',
    phraseKey: 'all',
    phraseLabel: '所有合法市場交易（Of All）',
    includedInGdp: 'excluded',
    explanation: '婚後割草不再透過市場交易，因此不計入 GDP——這也是「結婚讓 GDP 下降」的經典統計悖論。'
  },
  {
    id: 'inc-3',
    title: '自住房屋的居住服務',
    scenario: '屋主住在自己買下的房子裡，沒有付房租給房東。',
    phraseKey: 'all',
    phraseLabel: '所有合法市場交易（Of All）',
    includedInGdp: 'included',
    explanation: '統計機關會估算「設算租金（Imputed Rent）」，視同屋主將房子租給自己，同時計入支出與所得，納入 GDP。'
  },
  {
    id: 'inc-4',
    title: '造紙廠賣紙給賀卡公司',
    scenario: '造紙廠賣出價值 $1 的紙張給賀卡公司，賀卡公司印製成卡片後以 $4 賣給消費者。',
    phraseKey: 'final',
    phraseLabel: '最終財貨（Final）',
    includedInGdp: 'excluded',
    explanation: '紙張屬於中間財（Intermediate Good），其價值已包含在 $4 的最終卡片售價中，若再計入紙張會造成重複計算（Double Counting）。'
  },
  {
    id: 'inc-5',
    title: '年底尚未賣出的毛衣存貨',
    scenario: '編織工坊今年做出 2 件各值 $40 的毛衣，其中 1 件賣給顧客，另 1 件留在架上待明年出售。',
    phraseKey: 'final',
    phraseLabel: '最終財貨（存貨投資特例）',
    includedInGdp: 'inventory-exception',
    explanation: '未賣出而加入存貨的商品暫時視為「最終財」，以存貨投資（Inventory Investment）計入今年 GDP（共 $80）；待明年賣出時再扣減存貨投資。'
  },
  {
    id: 'inc-6',
    title: '購買專輯 CD 與演唱會門票',
    scenario: '樂迷花 $15 買一張實體專輯，再花 $120 買同一樂團的現場演唱會門票。',
    phraseKey: 'goods-services',
    phraseLabel: '財貨與勞務（Goods & Services）',
    includedInGdp: 'included',
    explanation: 'GDP 同時包含有形財貨（CD）與無形勞務（演唱會、理髮、看診），兩筆消費都計入 GDP。'
  },
  {
    id: 'inc-7',
    title: '二手車私人轉售',
    scenario: '車主把 5 年前買的轎車以 $8,000 賣給鄰居。',
    phraseKey: 'produced',
    phraseLabel: '當期生產（Produced）',
    includedInGdp: 'excluded',
    explanation: '二手車是在過去年份生產的，當期轉售只是所有權移轉，並未創造新產出，因此不計入今年 GDP。'
  },
  {
    id: 'inc-8',
    title: '外籍工程師在本國工作',
    scenario: '一位加拿大籍公民暫時在美國工作並賺取薪資。',
    phraseKey: 'within-country',
    phraseLabel: '一國境內（Within a Country）',
    includedInGdp: 'included',
    explanation: 'GDP 採「屬地原則」（地理邊界），無論生產者國籍為何，只要在美國境內生產即計入美國 GDP。'
  },
  {
    id: 'inc-9',
    title: '本國公民在海外設廠',
    scenario: '一位美國企業家在海地投資開設工廠並生產服飾。',
    phraseKey: 'within-country',
    phraseLabel: '一國境內（Within a Country）',
    includedInGdp: 'excluded',
    explanation: '該工廠位於海地境內，其產出計入海地 GDP，而非美國 GDP（但會計入美國 GNP）。'
  }
]

export interface ValueAddedStage {
  stage: string
  producer: string
  outputPrice: number
  intermediateCost: number
  valueAdded: number
}

export interface ValueAddedSummary {
  stages: ValueAddedStage[]
  finalGdp: number
  totalValueAdded: number
  naiveDoubleCountedSum: number
  overcountAmount: number
}

/**
 * Computes value added across a 3-stage supply chain (e.g., Wheat -> Flour -> Bread).
 * Ensures monotonically valid intermediate costs.
 */
export function computeValueAddedChain(
  wheatPrice: number,
  flourPrice: number,
  breadPrice: number
): ValueAddedSummary {
  const p1 = Math.max(0, wheatPrice)
  const p2 = Math.max(p1, flourPrice)
  const p3 = Math.max(p2, breadPrice)

  const stages: ValueAddedStage[] = [
    {
      stage: '第一階段：原物料',
      producer: '小麥農夫',
      outputPrice: p1,
      intermediateCost: 0,
      valueAdded: p1
    },
    {
      stage: '第二階段：加工',
      producer: '麵粉廠',
      outputPrice: p2,
      intermediateCost: p1,
      valueAdded: p2 - p1
    },
    {
      stage: '第三階段：最終商品',
      producer: '麵包店',
      outputPrice: p3,
      intermediateCost: p2,
      valueAdded: p3 - p2
    }
  ]

  const totalValueAdded = stages.reduce((sum, s) => sum + s.valueAdded, 0)
  const naiveDoubleCountedSum = p1 + p2 + p3

  return {
    stages,
    finalGdp: p3,
    totalValueAdded,
    naiveDoubleCountedSum,
    overcountAmount: naiveDoubleCountedSum - p3
  }
}

export interface IncomeWaterfallInput {
  gdp: number
  netForeignFactorIncome: number
  depreciation: number
  statisticalDiscrepancy: number
  indirectBusinessTaxes: number
  retainedEarnings: number
  corporateTaxes: number
  socialInsurance: number
  transfersAndGovInterest: number
  personalTaxes: number
}

export interface IncomeWaterfallResult {
  gdp: number
  gnp: number
  nnp: number
  nationalIncome: number
  personalIncome: number
  disposablePersonalIncome: number
}

/**
 * Computes the cascade of national income measures from GDP down to Disposable Personal Income.
 * Default Barry the Barber example:
 * GDP = 400, Depreciation = 50 -> NNP = 350, NI = 350,
 * Indirect taxes = 30, Retained earnings = 100 -> PI = 220,
 * Personal income tax = 70 -> DPI = 150.
 */
export function computeIncomeWaterfall(input: IncomeWaterfallInput): IncomeWaterfallResult {
  const gdp = input.gdp
  const gnp = gdp + input.netForeignFactorIncome
  const nnp = gnp - input.depreciation
  const nationalIncome = nnp - input.statisticalDiscrepancy
  const personalIncome =
    nationalIncome -
    input.indirectBusinessTaxes -
    input.retainedEarnings -
    input.corporateTaxes -
    input.socialInsurance +
    input.transfersAndGovInterest
  const disposablePersonalIncome = personalIncome - input.personalTaxes

  return {
    gdp,
    gnp,
    nnp,
    nationalIncome,
    personalIncome,
    disposablePersonalIncome
  }
}

export const BARRY_BARBER_DEFAULT: IncomeWaterfallInput = {
  gdp: 400,
  netForeignFactorIncome: 0,
  depreciation: 50,
  statisticalDiscrepancy: 0,
  indirectBusinessTaxes: 30,
  retainedEarnings: 100,
  corporateTaxes: 0,
  socialInsurance: 0,
  transfersAndGovInterest: 0,
  personalTaxes: 70
}

export interface GdpComponentsInput {
  consumption: number
  investment: number
  government: number
  exports: number
  imports: number
  populationMillions: number
}

export interface GdpComponentsResult {
  consumption: number
  investment: number
  government: number
  exports: number
  imports: number
  netExports: number
  totalGdp: number
  gdpPerPerson: number
  shares: {
    consumptionPct: number
    investmentPct: number
    governmentPct: number
    netExportsPct: number
  }
}

/**
 * U.S. 2012 baseline (in billions of dollars; population 314 million).
 * Note: C=11119, I=2059, G=3064, NX=-567 (e.g., Exports=2196, Imports=2763 -> NX=-567).
 * Sum = 15675 (published table shows 15676 due to rounding of subcomponents).
 */
export const US_GDP_2012_BASELINE: GdpComponentsInput = {
  consumption: 11119,
  investment: 2059,
  government: 3064,
  exports: 2196,
  imports: 2763,
  populationMillions: 314
}

export function computeGdpComponents(input: GdpComponentsInput): GdpComponentsResult {
  const netExports = input.exports - input.imports
  const totalGdp = input.consumption + input.investment + input.government + netExports
  const gdpPerPerson = input.populationMillions > 0 ? (totalGdp * 1000) / input.populationMillions : 0

  const safeDiv = (val: number) => (totalGdp !== 0 ? (val / totalGdp) * 100 : 0)

  return {
    consumption: input.consumption,
    investment: input.investment,
    government: input.government,
    exports: input.exports,
    imports: input.imports,
    netExports,
    totalGdp,
    gdpPerPerson,
    shares: {
      consumptionPct: safeDiv(input.consumption),
      investmentPct: safeDiv(input.investment),
      governmentPct: safeDiv(input.government),
      netExportsPct: safeDiv(netExports)
    }
  }
}

export interface GdpTransactionEvent {
  id: string
  title: string
  description: string
  deltaC: number
  deltaI: number
  deltaG: number
  deltaNX: number
  explanation: string
}

export const GDP_TRANSACTION_EVENTS: GdpTransactionEvent[] = [
  {
    id: 'tx-volvo',
    title: '家戶購買 $40,000 瑞典進口車',
    description: '一位國內消費者向瑞典車廠 Volvo 買下一輛價值 $40,000 的新車。',
    deltaC: 40000,
    deltaI: 0,
    deltaG: 0,
    deltaNX: -40000,
    explanation: '買車使消費 C 增加 $40,000，但因車輛是在國外生產，進口增加使淨出口 NX 減少 $40,000，兩者完全抵銷，對本國 GDP 淨影響為 $0！'
  },
  {
    id: 'tx-house',
    title: '阿姨買下 $300,000 全新透天厝',
    description: '家戶向建商購入一棟今年剛完工的新建住宅。',
    deltaC: 0,
    deltaI: 300000,
    deltaG: 0,
    deltaNX: 0,
    explanation: '依國民所得會計慣例，家戶購買「新建住宅」屬於投資（I）而非消費（C），因為住宅將在未來數十年持續提供居住服務。'
  },
  {
    id: 'tx-inventory',
    title: '車廠從庫存賣出 $30,000 跑車',
    description: '福特車廠將去年生產並放在庫存中的野馬跑車賣給消費者。',
    deltaC: 30000,
    deltaI: -30000,
    deltaG: 0,
    deltaNX: 0,
    explanation: '消費者買車使 C 增加 $30,000，但同時車廠庫存減少使存貨投資 I 減少 $30,000，今年 GDP 淨變動為 $0（產出已計入去年 GDP）。'
  },
  {
    id: 'tx-highway',
    title: '州政府花 $500,000 重鋪高速公路',
    description: '地方政府雇用工程團隊重新鋪設 101 號公路路面。',
    deltaC: 0,
    deltaI: 0,
    deltaG: 500000,
    deltaG_note: undefined,
    deltaNX: 0,
    explanation: '公共工程支出屬於政府購買（G），直接換取當期生產的工程財貨與勞務，使 GDP 增加 $500,000。'
  } as GdpTransactionEvent,
  {
    id: 'tx-transfer',
    title: '政府發放 $15,000 社會安全年金',
    description: '聯邦政府寄出一筆社會安全福利支票給退休長者。',
    deltaC: 0,
    deltaI: 0,
    deltaG: 0,
    deltaNX: 0,
    explanation: '社會安全年金與失業救濟屬於移轉性支付（Transfer Payments），並非用來交換當期生產的商品或勞務，因此不計入 G 與 GDP。'
  },
  {
    id: 'tx-boeing',
    title: '外國航空購入 $200,000 國產客機零件',
    description: '英國航空向美國波音公司採購國內製造的航空設備。',
    deltaC: 0,
    deltaI: 0,
    deltaG: 0,
    deltaNX: 200000,
    explanation: '外國人購買本國生產的商品屬於出口（Exports），使淨出口 NX 與 GDP 同步增加 $200,000。'
  },
  {
    id: 'tx-stock',
    title: '上班族花 $10,000 買進上市公司股票',
    description: '透過證券交易所從另一位投資人手中買進科技股。',
    deltaC: 0,
    deltaI: 0,
    deltaG: 0,
    deltaNX: 0,
    explanation: '經濟學的「投資（I）」指購買廠房、機器設備與存貨；買賣股票債券屬於金融資產所有權移轉，不計入 GDP。'
  }
]

export interface TwoGoodYearData {
  year: number
  priceA: number
  qtyA: number
  priceB: number
  qtyB: number
}

export interface MacroYearResult extends TwoGoodYearData {
  nominalGdp: number
  realGdp: number
  gdpDeflator: number
  nominalGrowthPct: number | null
  realGrowthPct: number | null
  inflationRatePct: number | null
}

export const HOTDOG_HAMBURGER_DEFAULT: TwoGoodYearData[] = [
  { year: 2013, priceA: 1, qtyA: 100, priceB: 2, qtyB: 50 },
  { year: 2014, priceA: 2, qtyA: 150, priceB: 3, qtyB: 100 },
  { year: 2015, priceA: 3, qtyA: 200, priceB: 4, qtyB: 150 }
]

export const PURE_QUANTITY_PRESET: TwoGoodYearData[] = [
  { year: 2013, priceA: 1, qtyA: 100, priceB: 2, qtyB: 50 },
  { year: 2014, priceA: 1, qtyA: 150, priceB: 2, qtyB: 100 },
  { year: 2015, priceA: 1, qtyA: 200, priceB: 2, qtyB: 150 }
]

export const PURE_PRICE_PRESET: TwoGoodYearData[] = [
  { year: 2013, priceA: 1, qtyA: 100, priceB: 2, qtyB: 50 },
  { year: 2014, priceA: 2, qtyA: 100, priceB: 4, qtyB: 50 },
  { year: 2015, priceA: 3, qtyA: 100, priceB: 6, qtyB: 50 }
]

export const MILK_HONEY_PRESET: TwoGoodYearData[] = [
  { year: 2013, priceA: 1, qtyA: 100, priceB: 2, qtyB: 50 },
  { year: 2014, priceA: 1, qtyA: 200, priceB: 2, qtyB: 100 },
  { year: 2015, priceA: 2, qtyA: 200, priceB: 4, qtyB: 100 }
]

/**
 * Computes Nominal GDP, Real GDP (using baseYear prices), GDP Deflator,
 * growth rates, and inflation rate for a 2-good economy.
 */
export function computeMacroEconomySeries(
  rows: TwoGoodYearData[],
  baseYear: number
): MacroYearResult[] {
  const baseRow = rows.find((r) => r.year === baseYear) ?? rows[0]
  if (!baseRow) return []

  const results: MacroYearResult[] = []

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]
    const nominalGdp = r.priceA * r.qtyA + r.priceB * r.qtyB
    const realGdp = baseRow.priceA * r.qtyA + baseRow.priceB * r.qtyB
    const gdpDeflator = realGdp > 0 ? (nominalGdp / realGdp) * 100 : 0

    let nominalGrowthPct: number | null = null
    let realGrowthPct: number | null = null
    let inflationRatePct: number | null = null

    if (i > 0) {
      const prev = results[i - 1]
      if (prev.nominalGdp > 0) {
        nominalGrowthPct = ((nominalGdp - prev.nominalGdp) / prev.nominalGdp) * 100
      }
      if (prev.realGdp > 0) {
        realGrowthPct = ((realGdp - prev.realGdp) / prev.realGdp) * 100
      }
      if (prev.gdpDeflator > 0) {
        inflationRatePct = ((gdpDeflator - prev.gdpDeflator) / prev.gdpDeflator) * 100
      }
    }

    results.push({
      ...r,
      nominalGdp,
      realGdp,
      gdpDeflator,
      nominalGrowthPct,
      realGrowthPct,
      inflationRatePct
    })
  }

  return results
}

/**
 * Annualized compound growth rate: 100 * [(final / initial)^(1/years) - 1]
 */
export function computeAnnualizedGrowthRate(
  initialValue: number,
  finalValue: number,
  years: number
): number {
  if (initialValue <= 0 || finalValue <= 0 || years <= 0) return 0
  return 100 * (Math.pow(finalValue / initialValue, 1 / years) - 1)
}

/**
 * Deflates nominal GDP using GDP deflator (base = 100).
 */
export function computeRealFromDeflator(nominalGdp: number, gdpDeflator: number): number {
  if (gdpDeflator <= 0) return 0
  return (nominalGdp / gdpDeflator) * 100
}

export interface HistoricalGdpPoint {
  year: number
  realGdpBillions2005: number
}

export interface RecessionPeriod {
  id: string
  label: string
  startYear: number
  endYear: number
  summary: string
}

export const US_REAL_GDP_SERIES: HistoricalGdpPoint[] = [
  { year: 1965, realGdpBillions2005: 3719 },
  { year: 1967, realGdpBillions2005: 4065 },
  { year: 1969, realGdpBillions2005: 4390 },
  { year: 1970, realGdpBillions2005: 4398 },
  { year: 1972, realGdpBillions2005: 4790 },
  { year: 1973, realGdpBillions2005: 5065 },
  { year: 1975, realGdpBillions2005: 4990 },
  { year: 1978, realGdpBillions2005: 5830 },
  { year: 1980, realGdpBillions2005: 5995 },
  { year: 1982, realGdpBillions2005: 5920 },
  { year: 1985, realGdpBillions2005: 6915 },
  { year: 1988, realGdpBillions2005: 7690 },
  { year: 1990, realGdpBillions2005: 8035 },
  { year: 1991, realGdpBillions2005: 8015 },
  { year: 1995, realGdpBillions2005: 9095 },
  { year: 2000, realGdpBillions2005: 11226 },
  { year: 2001, realGdpBillions2005: 11347 },
  { year: 2005, realGdpBillions2005: 12623 },
  { year: 2007, realGdpBillions2005: 13206 },
  { year: 2009, realGdpBillions2005: 12757 },
  { year: 2012, realGdpBillions2005: 13680 }
]

export const US_RECESSIONS: RecessionPeriod[] = [
  {
    id: 'rec-1970',
    label: '1970',
    startYear: 1969.9,
    endYear: 1970.9,
    summary: '財政緊縮與升息抑制通膨，實質 GDP 短暫停滯下滑。'
  },
  {
    id: 'rec-1974',
    label: '1973–75',
    startYear: 1973.8,
    endYear: 1975.3,
    summary: '第一次石油危機重創供給面，出現高通膨與產出下滑並存的停滯性通膨。'
  },
  {
    id: 'rec-1980',
    label: '1980–82',
    startYear: 1980.0,
    endYear: 1982.9,
    summary: '第二次石油危機與聯準會大幅升息抗通膨，引發雙底衰退與失業率飆升。'
  },
  {
    id: 'rec-1990',
    label: '1990–91',
    startYear: 1990.5,
    endYear: 1991.3,
    summary: '波斯灣戰爭推升油價加上儲貸危機，經濟短暫收縮。'
  },
  {
    id: 'rec-2001',
    label: '2001',
    startYear: 2001.2,
    endYear: 2001.9,
    summary: '網路科技泡沫破裂與企業投資驟降，造成溫和衰退。'
  },
  {
    id: 'rec-2008',
    label: '2007–09',
    startYear: 2007.9,
    endYear: 2009.5,
    summary: '次貸與全球金融海嘯（大衰退），實質 GDP 顯著下滑、失業率翻倍。'
  }
]

export interface CountryQualityOfLife {
  countryZh: string
  countryEn: string
  realGdpPerPerson: number
  lifeExpectancy: number
  schoolingYears: number
  waterSatisfactionPct: number
}

export const INTERNATIONAL_QOL_DATA: CountryQualityOfLife[] = [
  { countryZh: '美國', countryEn: 'United States', realGdpPerPerson: 43017, lifeExpectancy: 79, schoolingYears: 12, waterSatisfactionPct: 90 },
  { countryZh: '德國', countryEn: 'Germany', realGdpPerPerson: 35854, lifeExpectancy: 80, schoolingYears: 12, waterSatisfactionPct: 95 },
  { countryZh: '日本', countryEn: 'Japan', realGdpPerPerson: 32295, lifeExpectancy: 83, schoolingYears: 12, waterSatisfactionPct: 88 },
  { countryZh: '俄羅斯', countryEn: 'Russia', realGdpPerPerson: 14561, lifeExpectancy: 69, schoolingYears: 10, waterSatisfactionPct: 53 },
  { countryZh: '墨西哥', countryEn: 'Mexico', realGdpPerPerson: 13245, lifeExpectancy: 77, schoolingYears: 9, waterSatisfactionPct: 68 },
  { countryZh: '巴西', countryEn: 'Brazil', realGdpPerPerson: 10162, lifeExpectancy: 74, schoolingYears: 7, waterSatisfactionPct: 83 },
  { countryZh: '中國', countryEn: 'China', realGdpPerPerson: 7746, lifeExpectancy: 74, schoolingYears: 8, waterSatisfactionPct: 73 },
  { countryZh: '印尼', countryEn: 'Indonesia', realGdpPerPerson: 3716, lifeExpectancy: 69, schoolingYears: 6, waterSatisfactionPct: 87 },
  { countryZh: '印度', countryEn: 'India', realGdpPerPerson: 3468, lifeExpectancy: 65, schoolingYears: 4, waterSatisfactionPct: 63 },
  { countryZh: '巴基斯坦', countryEn: 'Pakistan', realGdpPerPerson: 2550, lifeExpectancy: 65, schoolingYears: 5, waterSatisfactionPct: 55 },
  { countryZh: '奈及利亞', countryEn: 'Nigeria', realGdpPerPerson: 2069, lifeExpectancy: 52, schoolingYears: 5, waterSatisfactionPct: 47 },
  { countryZh: '孟加拉', countryEn: 'Bangladesh', realGdpPerPerson: 1529, lifeExpectancy: 69, schoolingYears: 5, waterSatisfactionPct: 70 }
]

export interface UndergroundEconomyRow {
  countryZh: string
  countryEn: string
  shadowPctOfGdp: number
}

export const UNDERGROUND_ECONOMY_DATA: UndergroundEconomyRow[] = [
  { countryZh: '玻利維亞', countryEn: 'Bolivia', shadowPctOfGdp: 68 },
  { countryZh: '辛巴威', countryEn: 'Zimbabwe', shadowPctOfGdp: 63 },
  { countryZh: '秘魯', countryEn: 'Peru', shadowPctOfGdp: 61 },
  { countryZh: '泰國', countryEn: 'Thailand', shadowPctOfGdp: 54 },
  { countryZh: '墨西哥', countryEn: 'Mexico', shadowPctOfGdp: 33 },
  { countryZh: '阿根廷', countryEn: 'Argentina', shadowPctOfGdp: 29 },
  { countryZh: '瑞典', countryEn: 'Sweden', shadowPctOfGdp: 18 },
  { countryZh: '澳洲', countryEn: 'Australia', shadowPctOfGdp: 13 },
  { countryZh: '英國', countryEn: 'United Kingdom', shadowPctOfGdp: 12 },
  { countryZh: '日本', countryEn: 'Japan', shadowPctOfGdp: 11 },
  { countryZh: '瑞士', countryEn: 'Switzerland', shadowPctOfGdp: 9 },
  { countryZh: '美國', countryEn: 'United States', shadowPctOfGdp: 8 }
]

export interface WellbeingIndexRow {
  countryZh: string
  countryEn: string
  wellbeingIndex: number
  perCapitaGdpIndex: number
  highlightNote?: string
}

export const WELLBEING_INDEX_DATA: WellbeingIndexRow[] = [
  { countryZh: '美國', countryEn: 'U.S.', wellbeingIndex: 100.0, perCapitaGdpIndex: 100.0, highlightNote: '基準國（兩項指數皆設為 100）' },
  { countryZh: '德國', countryEn: 'Germany', wellbeingIndex: 98.0, perCapitaGdpIndex: 74.0, highlightNote: '較長休閒、較長壽命與較低不均，福祉指數幾乎追平美國' },
  { countryZh: '法國', countryEn: 'France', wellbeingIndex: 97.4, perCapitaGdpIndex: 70.1, highlightNote: '人均 GDP 僅美國七成，但高休閒與長壽使福祉達 97.4' },
  { countryZh: '日本', countryEn: 'Japan', wellbeingIndex: 91.5, perCapitaGdpIndex: 72.4, highlightNote: '全球領先的預期壽命顯著拉升綜合福祉' },
  { countryZh: '香港', countryEn: 'Hong Kong', wellbeingIndex: 90.0, perCapitaGdpIndex: 82.1 },
  { countryZh: '義大利', countryEn: 'Italy', wellbeingIndex: 89.7, perCapitaGdpIndex: 69.5 },
  { countryZh: '英國', countryEn: 'U.K.', wellbeingIndex: 89.0, perCapitaGdpIndex: 69.8 },
  { countryZh: '新加坡', countryEn: 'Singapore', wellbeingIndex: 43.6, perCapitaGdpIndex: 82.9, highlightNote: '人均 GDP 高達 82.9，但高工時與儲蓄／消費結構壓低福祉指數' },
  { countryZh: '南韓', countryEn: 'South Korea', wellbeingIndex: 29.7, perCapitaGdpIndex: 47.1 },
  { countryZh: '墨西哥', countryEn: 'Mexico', wellbeingIndex: 17.4, perCapitaGdpIndex: 25.9 },
  { countryZh: '巴西', countryEn: 'Brazil', wellbeingIndex: 12.2, perCapitaGdpIndex: 21.8 },
  { countryZh: '俄羅斯', countryEn: 'Russia', wellbeingIndex: 8.6, perCapitaGdpIndex: 20.9 },
  { countryZh: '中國', countryEn: 'China', wellbeingIndex: 5.3, perCapitaGdpIndex: 11.3 },
  { countryZh: '南非', countryEn: 'South Africa', wellbeingIndex: 4.4, perCapitaGdpIndex: 21.6, highlightNote: '較短壽命與高度所得不均，使福祉指數遠低於人均 GDP 指數' },
  { countryZh: '印度', countryEn: 'India', wellbeingIndex: 3.5, perCapitaGdpIndex: 6.6 },
  { countryZh: '波札那', countryEn: 'Botswana', wellbeingIndex: 1.8, perCapitaGdpIndex: 17.9 }
]

export interface WellbeingStressFlags {
  noWeekends: boolean
  cookAtHome: boolean
  noPollutionRules: boolean
  extremeInequality: boolean
}

export interface WellbeingStressResult {
  gdpPerPerson: number
  gdpDeltaPct: number
  wellbeingScore: number
  wellbeingDelta: number
  medianIncome: number
  insights: string[]
}

/**
 * Interactive stress test showing how GDP per person and true societal well-being
 * can move in opposite directions under GDP's four classic blind spots.
 */
export function computeWellbeingStressTest(flags: WellbeingStressFlags): WellbeingStressResult {
  const baseGdp = 50000
  const baseWellbeing = 80

  let gdp = baseGdp
  let wellbeing = baseWellbeing
  let medianIncome = 50000
  const insights: string[] = []

  if (flags.noWeekends) {
    gdp += 15000
    wellbeing -= 18
    insights.push('全民週末加班使產出與 GDP 暴增 +$15,000，但失去休閒與家庭時間導致真實福祉下降。')
  }
  if (flags.cookAtHome) {
    gdp -= 6000
    wellbeing += 4
    insights.push('外食改由家人自煮，帳面 GDP 減少 $6,000（非市場活動不計入），但實際營養與溫馨感不減反增。')
  }
  if (flags.noPollutionRules) {
    gdp += 10000
    wellbeing -= 22
    insights.push('取消環保法規讓工廠短期產出大增，但空氣與水質惡化的健康代價遠超過多賺的 GDP。')
  }
  if (flags.extremeInequality) {
    // 100 people: 10 earn $500,000 and 90 earn $0 -> exact same $50,000 average!
    medianIncome = 0
    wellbeing -= 28
    insights.push('10 人年賺 $500,000、90 人年收 $0：人均 GDP 仍完美維持 $50,000，但中位數所得歸零，多數人陷入赤貧。')
  }

  if (insights.length === 0) {
    insights.push('目前為基準社會（100 人均年收 $50,000、週休二日、正常環保法規）。試著切換左側情境，觀察帳面 GDP 與真實福祉如何背離！')
  }

  wellbeing = Math.max(5, Math.min(100, wellbeing))

  return {
    gdpPerPerson: gdp,
    gdpDeltaPct: ((gdp - baseGdp) / baseGdp) * 100,
    wellbeingScore: wellbeing,
    wellbeingDelta: wellbeing - baseWellbeing,
    medianIncome,
    insights
  }
}

export function formatCh23Usd(value: number, decimals = 0): string {
  const sign = value < 0 ? '-' : ''
  const abs = Math.abs(value)
  return `${sign}$${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })}`
}
