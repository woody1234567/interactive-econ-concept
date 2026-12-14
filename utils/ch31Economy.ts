// Pure TypeScript economic models & datasets for Chapter 31:
// Open-Economy Macroeconomics: Basic Concepts

export type TradeStatus = 'surplus' | 'deficit' | 'balanced'

export interface TradeBalanceResult {
  exportsValue: number
  importsValue: number
  netExports: number
  status: TradeStatus
  statusLabelZh: string
  statusLabelEn: string
}

export function computeTradeBalance(
  exportsValue: number,
  importsValue: number
): TradeBalanceResult {
  const netExports = Number((exportsValue - importsValue).toFixed(2))
  let status: TradeStatus = 'balanced'
  let statusLabelZh = '貿易平衡'
  let statusLabelEn = 'Balanced Trade'

  if (netExports > 0) {
    status = 'surplus'
    statusLabelZh = '貿易順差（出超）'
    statusLabelEn = 'Trade Surplus'
  } else if (netExports < 0) {
    status = 'deficit'
    statusLabelZh = '貿易逆差（入超）'
    statusLabelEn = 'Trade Deficit'
  }

  return {
    exportsValue,
    importsValue,
    netExports,
    status,
    statusLabelZh,
    statusLabelEn
  }
}

export interface GoodsTransactionSample {
  id: string
  title: string
  category: 'goods' | 'services'
  direction: 'export' | 'import'
  amountBillions: number
  description: string
}

export const GOODS_TRANSACTION_SAMPLES: GoodsTransactionSample[] = [
  {
    id: 'boeing-air-france',
    title: '波音客機售予法國航空',
    category: 'goods',
    direction: 'export',
    amountBillions: 120,
    description: '國內製造的客機賣給外國航空公司，計入本國商品出口，使淨出口上升。'
  },
  {
    id: 'volvo-us-buyer',
    title: '國內家庭購入瑞典 Volvo 汽車',
    category: 'goods',
    direction: 'import',
    amountBillions: 80,
    description: '外國製造的汽車在國內銷售，計入本國商品進口，使淨出口下降。'
  },
  {
    id: 'foreign-tourism-nba',
    title: '海外旅客赴美看球賽與觀光',
    category: 'services',
    direction: 'export',
    amountBillions: 65,
    description: '外國人在國內的旅遊住宿、餐飲與門票消費，在總體統計中屬於服務業出口。'
  },
  {
    id: 'foreign-tuition-royalties',
    title: '留學生學費與影視版權費',
    category: 'services',
    direction: 'export',
    amountBillions: 55,
    description: '外國學生繳交的大學學費、海外轉播與電影版權收入，皆屬於高附加價值的「新出口」。'
  },
  {
    id: 'overseas-vacation',
    title: '本國教授赴歐洲暑期自助旅行',
    category: 'services',
    direction: 'import',
    amountBillions: 45,
    description: '本國居民在海外購買旅遊與博物館服務，計入本國服務業進口，使淨出口下降。'
  },
  {
    id: 'imported-electronics',
    title: '國內企業採購亞洲製造消費性電子',
    category: 'goods',
    direction: 'import',
    amountBillions: 95,
    description: '高單價、輕量化的電子產品跨境運輸成本極低，成為現代商品進口大宗。'
  }
]

export interface OpennessPoint {
  year: number
  exportsPctGdp: number
  importsPctGdp: number
  milestone?: string
}

// Historical U.S. Exports & Imports as % of GDP (1950-2012)
export const HISTORICAL_OPENNESS_SERIES: OpennessPoint[] = [
  { year: 1950, exportsPctGdp: 4.2, importsPctGdp: 4.0, milestone: '平均商船載重低於 1 萬噸' },
  { year: 1955, exportsPctGdp: 4.5, importsPctGdp: 4.2 },
  { year: 1960, exportsPctGdp: 4.9, importsPctGdp: 4.3, milestone: '1956 跨大西洋電話電纜、1958 長程噴射客機問世' },
  { year: 1965, exportsPctGdp: 5.0, importsPctGdp: 4.4 },
  { year: 1970, exportsPctGdp: 5.5, importsPctGdp: 5.4, milestone: '1967 廣體客機大幅壓低空運成本' },
  { year: 1975, exportsPctGdp: 8.3, importsPctGdp: 7.5 },
  { year: 1980, exportsPctGdp: 10.0, importsPctGdp: 10.5 },
  { year: 1985, exportsPctGdp: 7.2, importsPctGdp: 9.8 },
  { year: 1990, exportsPctGdp: 9.5, importsPctGdp: 10.8 },
  { year: 1995, exportsPctGdp: 11.0, importsPctGdp: 12.2, milestone: 'GATT 與 NAFTA 等貿易協定逐步調降關稅' },
  { year: 2000, exportsPctGdp: 10.7, importsPctGdp: 14.5 },
  { year: 2005, exportsPctGdp: 10.0, importsPctGdp: 15.6, milestone: '電子郵件、輕量化電子業與數位影視全球普及' },
  { year: 2008, exportsPctGdp: 12.5, importsPctGdp: 17.5 },
  { year: 2010, exportsPctGdp: 12.4, importsPctGdp: 15.8 },
  { year: 2012, exportsPctGdp: 13.5, importsPctGdp: 17.0, milestone: '進出口佔 GDP 比重約為 1950 年代的三倍' }
]

export interface VisaRoiResult {
  officersAdded: number
  annualCostUsd: number
  travelExportsUsd: number
  visaFeesUsd: number
  exportsPerCostDollar: number
}

// Based on the tourism service export case: 1 consular official costs ~$280k/yr,
// generating ~$50M in travel exports (avg $5,000/traveler) + ~$1M in visa fees.
export function computeVisaOfficerRoi(
  officersAdded: number,
  avgSpendPerTraveler = 5000,
  travelersPerOfficer = 10000,
  costPerOfficer = 280000,
  visaFeePerTraveler = 100
): VisaRoiResult {
  const safeOfficers = Math.max(1, Math.round(officersAdded))
  const annualCostUsd = safeOfficers * costPerOfficer
  const travelExportsUsd = safeOfficers * travelersPerOfficer * avgSpendPerTraveler
  const visaFeesUsd = safeOfficers * travelersPerOfficer * visaFeePerTraveler
  const exportsPerCostDollar = Number((travelExportsUsd / annualCostUsd).toFixed(1))

  return {
    officersAdded: safeOfficers,
    annualCostUsd,
    travelExportsUsd,
    visaFeesUsd,
    exportsPerCostDollar
  }
}

// ============================================================================
// Section 2: Net Capital Outflow (NCO) & NCO = NX Identity
// ============================================================================

export interface NetCapitalOutflowResult {
  domesticBuyForeign: number
  foreignBuyDomestic: number
  nco: number
  directionLabelZh: string
  directionLabelEn: string
}

export function computeNetCapitalOutflow(
  domesticBuyForeign: number,
  foreignBuyDomestic: number
): NetCapitalOutflowResult {
  const nco = Number((domesticBuyForeign - foreignBuyDomestic).toFixed(2))
  let directionLabelZh = '資本淨流量平衡'
  let directionLabelEn = 'Balanced Capital Flow'

  if (nco > 0) {
    directionLabelZh = '資本淨流出（資金流向海外）'
    directionLabelEn = 'Net Capital Outflow (Capital Flowing Out)'
  } else if (nco < 0) {
    directionLabelZh = '資本淨流入（外資流入本國）'
    directionLabelEn = 'Net Capital Inflow (Capital Flowing In)'
  }

  return {
    domesticBuyForeign,
    foreignBuyDomestic,
    nco,
    directionLabelZh,
    directionLabelEn
  }
}

export interface CapitalFlowCase {
  id: string
  title: string
  description: string
  investmentType: 'fdi' | 'fpi'
  ncoDirection: 'increase' | 'decrease'
  explanation: string
}

export const CAPITAL_FLOW_CASES: CapitalFlowCase[] = [
  {
    id: 'mcdonalds-overseas',
    title: '速食集團赴海外開設直營門市',
    description: '本國餐飲企業出資在海外租地、裝潢並親自營運分店。',
    investmentType: 'fdi',
    ncoDirection: 'increase',
    explanation: '企業主動經營管理海外實體據點，屬於外人直接投資（FDI）；本國居民購買外國資產，使本國 NCO 上升。'
  },
  {
    id: 'buy-telmex-stock',
    title: '本國投資人買進墨西哥電信股票',
    description: '一般個人投資人透過券商購入外國上市公司股份，不參與日常營運。',
    investmentType: 'fpi',
    ncoDirection: 'increase',
    explanation: '單純持有股權收取股利與資本利得、扮演被動角色，屬於外人證券投資（FPI）；本國居民購入外國資產，使本國 NCO 上升。'
  },
  {
    id: 'japan-buys-us-bond',
    title: '日本投資人購入本國政府公債',
    description: '海外投資機構買進本國財政部發行的長期公債。',
    investmentType: 'fpi',
    ncoDirection: 'decrease',
    explanation: '外國人被動持有本國債券屬於證券投資（FPI）；外國人購買本國資產增加，使本國 NCO 下降（資本流入）。'
  },
  {
    id: 'honda-expands-factory',
    title: '日本車廠擴建本國境內汽車組裝廠',
    description: '外國汽車製造商加碼投資本國工廠設備並負責生產管理。',
    investmentType: 'fdi',
    ncoDirection: 'decrease',
    explanation: '外國企業主動管理設於本國的工廠屬於直接投資（FDI）；外國人購買本國資產增加，使本國 NCO 下降（資本流入）。'
  }
]

export interface IdentityPathScenario {
  id: string
  group: 'software-export' | 'clothing-import'
  label: string
  step1Text: string
  step2Text: string
  deltaExports: number
  deltaImports: number
  deltaNx: number
  deltaDomesticForeignAssets: number
  deltaForeignDomesticAssets: number
  deltaNco: number
  unit: string
  takeaway: string
}

export const IDENTITY_PATH_SCENARIOS: IdentityPathScenario[] = [
  {
    id: 'yen-mattress',
    group: 'software-export',
    label: '選項 A：把日圓現金塞進床墊',
    step1Text: '本國軟體工程師出售程式給日本買家，獲得 10,000 日圓（出口 +10,000 日圓）。',
    step2Text: '工程師直接保留 10,000 日圓現鈔——外幣本身就是一種「外國資產」。',
    deltaExports: 10000,
    deltaImports: 0,
    deltaNx: 10000,
    deltaDomesticForeignAssets: 10000,
    deltaForeignDomesticAssets: 0,
    deltaNco: 10000,
    unit: '日圓',
    takeaway: '淨出口增加 10,000 日圓，本國持有外國資產也增加 10,000 日圓，NCO = NX 嚴格成立。'
  },
  {
    id: 'yen-bond',
    group: 'software-export',
    label: '選項 B：用日圓買日本股票或公債',
    step1Text: '本國軟體工程師出售程式給日本買家，獲得 10,000 日圓（出口 +10,000 日圓）。',
    step2Text: '工程師拿這 10,000 日圓買入日本企業股票或日本政府公債（取得外國金融資產）。',
    deltaExports: 10000,
    deltaImports: 0,
    deltaNx: 10000,
    deltaDomesticForeignAssets: 10000,
    deltaForeignDomesticAssets: 0,
    deltaNco: 10000,
    unit: '日圓',
    takeaway: '無論持有現金、股票或債券，本國居民取得外國資產的金額都正好等於出口額，NCO = NX。'
  },
  {
    id: 'yen-console',
    group: 'software-export',
    label: '選項 C：用日圓買日本製遊戲機',
    step1Text: '本國軟體工程師出售程式給日本買家，獲得 10,000 日圓（出口 +10,000 日圓）。',
    step2Text: '工程師立刻用 10,000 日圓購買日本製遊戲機（進口 +10,000 日圓），沒有留下任何外國資產。',
    deltaExports: 10000,
    deltaImports: 10000,
    deltaNx: 0,
    deltaDomesticForeignAssets: 0,
    deltaForeignDomesticAssets: 0,
    deltaNco: 0,
    unit: '日圓',
    takeaway: '出口與進口同額增加，貿易保持平衡（ΔNX = 0）；資本帳也完全未變（ΔNCO = 0），恆等式依然成立。'
  },
  {
    id: 'yen-bank',
    group: 'software-export',
    label: '選項 D：去當地銀行換成美元',
    step1Text: '工程師把 10,000 日圓拿到本國銀行換成美元，自己手上不再持有日圓。',
    step2Text: '但銀行（同樣是本國機構）現在握有這 10,000 日圓，必須選擇買日本資產（ΔNCO = +10,000）或轉賣給想進口日貨的國人（ΔNX = 0, ΔNCO = 0）。',
    deltaExports: 10000,
    deltaImports: 0,
    deltaNx: 10000,
    deltaDomesticForeignAssets: 10000,
    deltaForeignDomesticAssets: 0,
    deltaNco: 10000,
    unit: '日圓',
    takeaway: '透過銀行換匯只是把外幣交給另一位本國居民，就整個國家總帳而言，NCO = NX 絕不會被打破。'
  },
  {
    id: 'walmart-treasury',
    group: 'clothing-import',
    label: '路徑 1：中國用 5,000 萬美元買美國公債',
    step1Text: '大型零售商從中國進口 5,000 萬美元服飾（本國進口 +5,000 萬美元，ΔNX = -5,000 萬）。',
    step2Text: '中國出口商或機構將這 5,000 萬美元投入購買美國公債（外國購入本國資產 +5,000 萬）。',
    deltaExports: 0,
    deltaImports: 50,
    deltaNx: -50,
    deltaDomesticForeignAssets: 0,
    deltaForeignDomesticAssets: 50,
    deltaNco: -50,
    unit: '百萬美元',
    takeaway: '貿易出現 5,000 萬美元逆差（ΔNX = -50M），同時出現等額資本流入（ΔNCO = -50M）。'
  },
  {
    id: 'walmart-boeing',
    group: 'clothing-import',
    label: '路徑 2：中國用 5,000 萬美元買波音飛機',
    step1Text: '大型零售商從中國進口 5,000 萬美元服飾（進口 +50M）。',
    step2Text: '中國接著拿這 5,000 萬美元向美國購買波音客機（出口 +50M），雙方互不持有對方金融資產。',
    deltaExports: 50,
    deltaImports: 50,
    deltaNx: 0,
    deltaDomesticForeignAssets: 0,
    deltaForeignDomesticAssets: 0,
    deltaNco: 0,
    unit: '百萬美元',
    takeaway: '服飾進口與飛機出口完全抵銷，ΔNX = 0 且 ΔNCO = 0，商品流與資本流永遠是同一枚硬幣的兩面。'
  }
]

// ============================================================================
// Section 3: Saving, Investment, and International Flows (S = I + NCO)
// ============================================================================

export interface OpenEconomyIdentityResult {
  nationalSaving: number
  domesticInvestment: number
  nco: number
  netExports: number
  status: TradeStatus
  statusLabelZh: string
  incomeVsDomesticSpending: 'Y > C + I + G' | 'Y = C + I + G' | 'Y < C + I + G'
  savingVsInvestment: 'S > I' | 'S = I' | 'S < I'
  exportsVsImports: 'EX > IM' | 'EX = IM' | 'EX < IM'
  ncoRelation: 'NCO > 0' | 'NCO = 0' | 'NCO < 0'
  nxRelation: 'NX > 0' | 'NX = 0' | 'NX < 0'
}

export function computeOpenEconomyIdentity(
  nationalSaving: number,
  domesticInvestment: number
): OpenEconomyIdentityResult {
  const nco = Number((nationalSaving - domesticInvestment).toFixed(2))
  const netExports = nco

  if (nco > 0) {
    return {
      nationalSaving,
      domesticInvestment,
      nco,
      netExports,
      status: 'surplus',
      statusLabelZh: '貿易順差（資本淨流出）',
      incomeVsDomesticSpending: 'Y > C + I + G',
      savingVsInvestment: 'S > I',
      exportsVsImports: 'EX > IM',
      ncoRelation: 'NCO > 0',
      nxRelation: 'NX > 0'
    }
  }

  if (nco < 0) {
    return {
      nationalSaving,
      domesticInvestment,
      nco,
      netExports,
      status: 'deficit',
      statusLabelZh: '貿易逆差（資本淨流入）',
      incomeVsDomesticSpending: 'Y < C + I + G',
      savingVsInvestment: 'S < I',
      exportsVsImports: 'EX < IM',
      ncoRelation: 'NCO < 0',
      nxRelation: 'NX < 0'
    }
  }

  return {
    nationalSaving,
    domesticInvestment,
    nco: 0,
    netExports: 0,
    status: 'balanced',
    statusLabelZh: '貿易平衡（資本淨流量為零）',
    incomeVsDomesticSpending: 'Y = C + I + G',
    savingVsInvestment: 'S = I',
    exportsVsImports: 'EX = IM',
    ncoRelation: 'NCO = 0',
    nxRelation: 'NX = 0'
  }
}

export interface SavingInvestmentHistoryPoint {
  year: number
  savingPctGdp: number
  investmentPctGdp: number
  ncoPctGdp: number
}

// Historical U.S. National Saving, Domestic Investment, and NCO (% of GDP, 1960-2012)
// Satisfies ncoPctGdp = Number((savingPctGdp - investmentPctGdp).toFixed(1))
export const SAVING_INVESTMENT_HISTORY: SavingInvestmentHistoryPoint[] = [
  { year: 1960, savingPctGdp: 15.6, investmentPctGdp: 15.0, ncoPctGdp: 0.6 },
  { year: 1965, savingPctGdp: 16.9, investmentPctGdp: 16.2, ncoPctGdp: 0.7 },
  { year: 1970, savingPctGdp: 15.2, investmentPctGdp: 15.0, ncoPctGdp: 0.2 },
  { year: 1975, savingPctGdp: 15.4, investmentPctGdp: 14.5, ncoPctGdp: 0.9 },
  { year: 1980, savingPctGdp: 16.4, investmentPctGdp: 16.9, ncoPctGdp: -0.5 },
  { year: 1984, savingPctGdp: 15.5, investmentPctGdp: 18.0, ncoPctGdp: -2.5 },
  { year: 1987, savingPctGdp: 13.2, investmentPctGdp: 16.3, ncoPctGdp: -3.1 },
  { year: 1991, savingPctGdp: 13.7, investmentPctGdp: 14.2, ncoPctGdp: -0.5 },
  { year: 1995, savingPctGdp: 14.3, investmentPctGdp: 15.5, ncoPctGdp: -1.2 },
  { year: 2000, savingPctGdp: 14.0, investmentPctGdp: 17.8, ncoPctGdp: -3.8 },
  { year: 2006, savingPctGdp: 12.1, investmentPctGdp: 17.6, ncoPctGdp: -5.5 },
  { year: 2009, savingPctGdp: 9.8, investmentPctGdp: 12.6, ncoPctGdp: -2.8 },
  { year: 2012, savingPctGdp: 10.2, investmentPctGdp: 13.8, ncoPctGdp: -3.6 }
]

export interface TradeDeficitEpisode {
  id: string
  period: string
  startYear: number
  endYear: number
  title: string
  driver: string
  summary: string
  assessment: string
  tone: 'error' | 'success' | 'warning'
}

export const TRADE_DEFICIT_EPISODES: TradeDeficitEpisode[] = [
  {
    id: 'fiscal-1980s',
    period: '1980 – 1987',
    startYear: 1980,
    endYear: 1987,
    title: '財政赤字導致儲蓄下滑',
    driver: '國民儲蓄 ↓ 3.2 個百分點',
    summary: '政府減稅並大幅增加國防支出，使公共儲蓄銳減；資本淨流入由佔 GDP 0.5% 升至 3.1%。',
    assessment: '值得警惕的是「低儲蓄」本身，而非貿易逆差。在儲蓄已下滑的前提下，外資流入反而保住了國內投資與長期生產力。',
    tone: 'error'
  },
  {
    id: 'it-boom-1990s',
    period: '1991 – 2000',
    startYear: 1991,
    endYear: 2000,
    title: '資訊科技投資熱潮',
    driver: '國內投資由 13.4% ↑ 至 17.8%',
    summary: '這段期間政府財政由赤字轉盈餘、儲蓄反而上升，但企業搶建資訊科技資本，使資本淨流入由 0.5% 擴大至 3.8%。',
    assessment: '向國外借錢投資高報酬的新科技與設備，只要未來產出能支撐債務，這種「審慎舉債」引發的貿易逆差未必是壞事。',
    tone: 'success'
  },
  {
    id: 'downturn-2000s',
    period: '2000 – 2012',
    startYear: 2000,
    endYear: 2012,
    title: '景氣衰退與雙降時期',
    driver: '儲蓄與投資同步下跌約 4.5 個百分點',
    summary: '2008 年金融危機使企業投資意願驟降，政府則為救市擴大預算赤字壓低儲蓄，期末國民儲蓄僅能支應約三分之二的國內投資。',
    assessment: '資本流入比重看似穩定，背後卻隱藏著「投資萎縮＋財政赤字擴大」的雙重壓力，必須拆開 S 與 I 才能看清真相。',
    tone: 'warning'
  }
]

// ============================================================================
// Section 4: Nominal & Real Exchange Rates
// ============================================================================

export interface NominalRateAnalysis {
  rateForeignPerDomestic: number
  rateDomesticPerForeign: number
  pctChangeFromBase: number
  domesticStatus: 'appreciated' | 'depreciated' | 'unchanged'
  domesticStatusZh: string
  foreignStatusZh: string
}

export function analyzeNominalExchangeRate(
  currentRate: number,
  baseRate = 80
): NominalRateAnalysis {
  const safeRate = Math.max(0.0001, currentRate)
  const rateDomesticPerForeign = Number((1 / safeRate).toFixed(5))
  const pctChangeFromBase = Number((((safeRate - baseRate) / baseRate) * 100).toFixed(1))

  if (safeRate > baseRate) {
    return {
      rateForeignPerDomestic: safeRate,
      rateDomesticPerForeign,
      pctChangeFromBase,
      domesticStatus: 'appreciated',
      domesticStatusZh: '美元升值（走強）',
      foreignStatusZh: '日圓貶值（走弱）'
    }
  }
  if (safeRate < baseRate) {
    return {
      rateForeignPerDomestic: safeRate,
      rateDomesticPerForeign,
      pctChangeFromBase,
      domesticStatus: 'depreciated',
      domesticStatusZh: '美元貶值（走弱）',
      foreignStatusZh: '日圓升值（走強）'
    }
  }
  return {
    rateForeignPerDomestic: safeRate,
    rateDomesticPerForeign,
    pctChangeFromBase: 0,
    domesticStatus: 'unchanged',
    domesticStatusZh: '匯率維持基準水準',
    foreignStatusZh: '匯率維持基準水準'
  }
}

export interface RealExchangeRateResult {
  nominalRate: number
  domesticPrice: number
  foreignPrice: number
  domesticPriceInForeignCurrency: number
  realExchangeRate: number
  competitiveness: 'domestic-cheaper' | 'parity' | 'foreign-cheaper'
  nxDirectionZh: string
}

export function computeRealExchangeRate(
  nominalRate: number,
  domesticPrice: number,
  foreignPrice: number
): RealExchangeRateResult {
  const safeForeignPrice = Math.max(0.0001, foreignPrice)
  const domesticPriceInForeignCurrency = Number((nominalRate * domesticPrice).toFixed(2))
  const realExchangeRate = Number(((nominalRate * domesticPrice) / safeForeignPrice).toFixed(3))

  let competitiveness: RealExchangeRateResult['competitiveness'] = 'parity'
  let nxDirectionZh = '國內外商品相對價格相當，對淨出口影響中性'

  if (realExchangeRate < 0.995) {
    competitiveness = 'domestic-cheaper'
    nxDirectionZh = '本國商品相對便宜 → 出口傾向增加、進口減少 → 淨出口（NX）上升'
  } else if (realExchangeRate > 1.005) {
    competitiveness = 'foreign-cheaper'
    nxDirectionZh = '本國商品相對昂貴 → 出口傾向減少、進口增加 → 淨出口（NX）下降'
  }

  return {
    nominalRate,
    domesticPrice,
    foreignPrice: safeForeignPrice,
    domesticPriceInForeignCurrency,
    realExchangeRate,
    competitiveness,
    nxDirectionZh
  }
}

export interface RealRatePreset {
  id: string
  label: string
  domesticItem: string
  foreignItem: string
  domesticCurrency: string
  foreignCurrency: string
  unitLabel: string
  nominalRate: number
  domesticPrice: number
  foreignPrice: number
  nominalMin: number
  nominalMax: number
  nominalStep: number
  pMin: number
  pMax: number
  pStep: number
  pStarMin: number
  pStarMax: number
  pStarStep: number
}

export const REAL_RATE_PRESETS: RealRatePreset[] = [
  {
    id: 'rice-us-jp',
    label: '美日稻米採購',
    domesticItem: '美國米（每蒲式耳）',
    foreignItem: '日本米（每蒲式耳）',
    domesticCurrency: '美元',
    foreignCurrency: '日圓',
    unitLabel: '蒲式耳日本米 / 蒲式耳美國米',
    nominalRate: 80,
    domesticPrice: 100,
    foreignPrice: 16000,
    nominalMin: 40,
    nominalMax: 200,
    nominalStep: 5,
    pMin: 50,
    pMax: 200,
    pStep: 5,
    pStarMin: 8000,
    pStarMax: 24000,
    pStarStep: 500
  },
  {
    id: 'hotel-miami-cancun',
    label: '邁阿密 vs. 坎昆飯店',
    domesticItem: '邁阿密海景房（每晚）',
    foreignItem: '坎昆海景房（每晚）',
    domesticCurrency: '美元',
    foreignCurrency: '披索',
    unitLabel: '晚坎昆飯店 / 晚邁阿密飯店',
    nominalRate: 12,
    domesticPrice: 200,
    foreignPrice: 2400,
    nominalMin: 6,
    nominalMax: 24,
    nominalStep: 0.5,
    pMin: 100,
    pMax: 400,
    pStep: 10,
    pStarMin: 1200,
    pStarMax: 4800,
    pStarStep: 100
  },
  {
    id: 'cpi-macro-basket',
    label: '整體 CPI 物價籃',
    domesticItem: '本國物價指數 (P)',
    foreignItem: '外國物價指數 (P*)',
    domesticCurrency: '本幣',
    foreignCurrency: '外幣',
    unitLabel: '單位外國物價籃 / 單位本國物價籃',
    nominalRate: 1.0,
    domesticPrice: 100,
    foreignPrice: 100,
    nominalMin: 0.5,
    nominalMax: 2.0,
    nominalStep: 0.05,
    pMin: 60,
    pMax: 180,
    pStep: 5,
    pStarMin: 60,
    pStarMax: 180,
    pStarStep: 5
  }
]

// ============================================================================
// Section 5: Purchasing-Power Parity (PPP), Arbitrage & Hyperinflation
// ============================================================================

export function computePppExchangeRate(foreignPrice: number, domesticPrice: number): number {
  const safeDomestic = Math.max(0.0001, domesticPrice)
  return Number((foreignPrice / safeDomestic).toFixed(4))
}

export interface ArbitrageResult {
  nominalRate: number
  domesticPriceUsd: number
  foreignPriceForeign: number
  foreignPriceInUsd: number
  profitPerUnitUsd: number
  direction: 'export-to-foreign' | 'import-to-domestic' | 'none'
  realExchangeRate: number
}

export function computeArbitrageOpportunity(
  domesticPriceUsd: number,
  foreignPriceForeign: number,
  nominalRate: number
): ArbitrageResult {
  const safeRate = Math.max(0.0001, nominalRate)
  const foreignPriceInUsd = Number((foreignPriceForeign / safeRate).toFixed(2))
  const diff = Number((foreignPriceInUsd - domesticPriceUsd).toFixed(2))
  const realExchangeRate = Number(((safeRate * domesticPriceUsd) / Math.max(0.0001, foreignPriceForeign)).toFixed(3))

  if (Math.abs(diff) < 0.01) {
    return {
      nominalRate: safeRate,
      domesticPriceUsd,
      foreignPriceForeign,
      foreignPriceInUsd,
      profitPerUnitUsd: 0,
      direction: 'none',
      realExchangeRate: 1
    }
  }

  return {
    nominalRate: safeRate,
    domesticPriceUsd,
    foreignPriceForeign,
    foreignPriceInUsd,
    profitPerUnitUsd: Math.abs(diff),
    direction: diff > 0 ? 'export-to-foreign' : 'import-to-domestic',
    realExchangeRate
  }
}

export interface PppProjectionPoint {
  year: number
  domesticPriceIndex: number
  foreignPriceIndex: number
  nominalExchangeRate: number
  realExchangeRate: number
}

export function projectPppLongRun(
  initialNominalRate: number,
  domesticInflationPct: number,
  foreignInflationPct: number,
  years: number
): PppProjectionPoint[] {
  const points: PppProjectionPoint[] = []
  const piDom = domesticInflationPct / 100
  const piFor = foreignInflationPct / 100

  for (let t = 0; t <= years; t++) {
    const p = 100 * Math.pow(1 + piDom, t)
    const pStar = 100 * Math.pow(1 + piFor, t)
    const e = initialNominalRate * (pStar / p)
    points.push({
      year: t,
      domesticPriceIndex: Number(p.toFixed(2)),
      foreignPriceIndex: Number(pStar.toFixed(2)),
      nominalExchangeRate: Number(e.toFixed(3)),
      realExchangeRate: 1
    })
  }

  return points
}

export interface HyperinflationPoint {
  label: string
  yearFraction: number
  moneySupplyLog10: number // Jan 1921 = 100 -> log10 = 2
  priceLevelLog10: number
  exchangeRateLog10: number // U.S. cents per German mark, Jan 1921 = 100 -> log10 = 2
}

// Stylized log10 trajectory of German Hyperinflation (Jan 1921 - Dec 1924, Jan 1921 = 100)
export const GERMAN_HYPERINFLATION_SERIES: HyperinflationPoint[] = [
  { label: '1921/01', yearFraction: 1921.0, moneySupplyLog10: 2.0, priceLevelLog10: 2.0, exchangeRateLog10: 2.0 },
  { label: '1921/07', yearFraction: 1921.5, moneySupplyLog10: 2.05, priceLevelLog10: 2.02, exchangeRateLog10: 1.9 },
  { label: '1922/01', yearFraction: 1922.0, moneySupplyLog10: 2.2, priceLevelLog10: 2.4, exchangeRateLog10: 1.5 },
  { label: '1922/07', yearFraction: 1922.5, moneySupplyLog10: 2.4, priceLevelLog10: 2.8, exchangeRateLog10: 1.1 },
  { label: '1923/01', yearFraction: 1923.0, moneySupplyLog10: 3.4, priceLevelLog10: 4.3, exchangeRateLog10: -0.4 },
  { label: '1923/07', yearFraction: 1923.5, moneySupplyLog10: 4.8, priceLevelLog10: 5.7, exchangeRateLog10: -1.8 },
  { label: '1923/10', yearFraction: 1923.75, moneySupplyLog10: 8.6, priceLevelLog10: 9.7, exchangeRateLog10: -5.8 },
  { label: '1923/12', yearFraction: 1923.92, moneySupplyLog10: 11.8, priceLevelLog10: 12.9, exchangeRateLog10: -8.8 },
  { label: '1924/06', yearFraction: 1924.5, moneySupplyLog10: 12.0, priceLevelLog10: 12.9, exchangeRateLog10: -8.8 },
  { label: '1924/12', yearFraction: 1924.92, moneySupplyLog10: 12.2, priceLevelLog10: 12.9, exchangeRateLog10: -8.8 }
]

// ============================================================================
// Section 6: Big Mac Index & Limitations of PPP
// ============================================================================

export interface BigMacCountry {
  id: string
  countryZh: string
  currencyUnit: string
  localPrice: number
  actualRatePerUsd: number
}

export const US_BIG_MAC_PRICE_2013 = 4.37

export const BIG_MAC_COUNTRIES: BigMacCountry[] = [
  { id: 'indonesia', countryZh: '印尼', currencyUnit: '盧比', localPrice: 27939, actualRatePerUsd: 9767 },
  { id: 'south-korea', countryZh: '南韓', currencyUnit: '韓元', localPrice: 3700, actualRatePerUsd: 1085 },
  { id: 'japan', countryZh: '日本', currencyUnit: '日圓', localPrice: 320, actualRatePerUsd: 91 },
  { id: 'sweden', countryZh: '瑞典', currencyUnit: '克朗', localPrice: 48.4, actualRatePerUsd: 6.4 },
  { id: 'mexico', countryZh: '墨西哥', currencyUnit: '披索', localPrice: 37, actualRatePerUsd: 12.7 },
  { id: 'euro-area', countryZh: '歐元區', currencyUnit: '歐元', localPrice: 3.59, actualRatePerUsd: 0.74 },
  { id: 'britain', countryZh: '英國', currencyUnit: '英鎊', localPrice: 2.69, actualRatePerUsd: 0.63 },
  { id: 'chile', countryZh: '智利', currencyUnit: '披索', localPrice: 2050, actualRatePerUsd: 472 },
  { id: 'hungary', countryZh: '匈牙利', currencyUnit: '福林', localPrice: 830, actualRatePerUsd: 217 },
  { id: 'czech', countryZh: '捷克', currencyUnit: '克朗', localPrice: 70, actualRatePerUsd: 18.9 },
  { id: 'brazil', countryZh: '巴西', currencyUnit: '雷亞爾', localPrice: 11.25, actualRatePerUsd: 1.99 },
  { id: 'canada', countryZh: '加拿大', currencyUnit: '加幣', localPrice: 5.41, actualRatePerUsd: 1.0 }
]

export interface BigMacPppAnalysis {
  country: BigMacCountry
  usPrice: number
  predictedRatePerUsd: number
  impliedUsdPrice: number
  valuationPct: number // positive = local currency overvalued vs USD, negative = undervalued
  valuationLabelZh: string
}

export function computeBigMacPpp(
  country: BigMacCountry,
  usPrice = US_BIG_MAC_PRICE_2013
): BigMacPppAnalysis {
  const safeUs = Math.max(0.01, usPrice)
  const predictedRatePerUsd = Number((country.localPrice / safeUs).toFixed(2))
  const impliedUsdPrice = Number((country.localPrice / country.actualRatePerUsd).toFixed(2))
  // Local currency overvaluation vs USD = (predicted / actual - 1) * 100
  const valuationPct = Number((((predictedRatePerUsd - country.actualRatePerUsd) / country.actualRatePerUsd) * 100).toFixed(1))

  let valuationLabelZh = '接近購買力平價'
  if (valuationPct > 5) {
    valuationLabelZh = `當地貨幣相對高估 ${valuationPct}%`
  } else if (valuationPct < -5) {
    valuationLabelZh = `當地貨幣相對低估 ${Math.abs(valuationPct)}%`
  }

  return {
    country,
    usPrice: safeUs,
    predictedRatePerUsd,
    impliedUsdPrice,
    valuationPct,
    valuationLabelZh
  }
}

export interface BigMacCrossRateResult {
  predictedCrossRate: number // units of currency A per 1 unit of currency B
  actualCrossRate: number
}

export function computeBigMacCrossRate(
  countryA: BigMacCountry,
  countryB: BigMacCountry
): BigMacCrossRateResult {
  const predictedCrossRate = Number((countryA.localPrice / countryB.localPrice).toFixed(2))
  const actualCrossRate = Number((countryA.actualRatePerUsd / countryB.actualRatePerUsd).toFixed(2))
  return { predictedCrossRate, actualCrossRate }
}

// ============================================================================
// Section 7: Assessment Data (Flashcards, Quiz, Problems)
// ============================================================================

export interface Ch31Flashcard {
  id: string
  termZh: string
  termEn: string
  definition: string
  example: string
}

export const CH31_FLASHCARDS: Ch31Flashcard[] = [
  {
    id: 'closed-economy',
    termZh: '封閉經濟體',
    termEn: 'Closed Economy',
    definition: '不與世界其他國家進行商品貿易或金融資本往來的經濟體，模型中淨出口與淨資本流出皆為零。',
    example: '在封閉經濟體下，國民儲蓄完全等於國內投資（S = I）。'
  },
  {
    id: 'open-economy',
    termZh: '開放經濟體',
    termEn: 'Open Economy',
    definition: '能自由與世界其他經濟體進行商品服務交易及金融資產買賣的經濟體。',
    example: '民眾可以買進口車、出國旅遊，也能透過基金投資海外企業股票。'
  },
  {
    id: 'exports',
    termZh: '出口',
    termEn: 'Exports',
    definition: '在國內生產、並銷售給外國買家的商品與服務。',
    example: '波音把客機賣給法國航空，或外國觀光客在國內看球賽與住宿，都算出口。'
  },
  {
    id: 'imports',
    termZh: '進口',
    termEn: 'Imports',
    definition: '在外國生產、並在國內銷售給本國居民的商品與服務。',
    example: '國內居民購買瑞典汽車，或赴歐洲旅遊消費，皆計入本國進口。'
  },
  {
    id: 'net-exports',
    termZh: '淨出口',
    termEn: 'Net Exports (NX)',
    definition: '一國出口總值減去進口總值的差額，也稱為貿易餘額（Trade Balance）。',
    example: '若今年出口 500 億美元、進口 420 億美元，則淨出口為 +80 億美元。'
  },
  {
    id: 'trade-balance',
    termZh: '貿易餘額',
    termEn: 'Trade Balance',
    definition: '衡量一國在世界商品與服務市場中，整體上是淨賣家還是淨買家的指標，等同於淨出口。',
    example: '貿易餘額為正代表順差、為負代表逆差、為零代表貿易平衡。'
  },
  {
    id: 'trade-surplus',
    termZh: '貿易順差',
    termEn: 'Trade Surplus',
    definition: '一國出口總值大於進口總值（NX > 0）的狀態，表示賣給外國的商品服務多於向他國購買的金額。',
    example: '貿易順差國的國民儲蓄大於國內投資，必然伴隨資本淨流出（NCO > 0）。'
  },
  {
    id: 'trade-deficit',
    termZh: '貿易逆差',
    termEn: 'Trade Deficit',
    definition: '一國進口總值大於出口總值（NX < 0）的狀態，表示向國外購買的商品服務超過賣出的金額。',
    example: '貿易逆差國的國內投資超過國民儲蓄，必須靠出售資產吸引外資流入來融通（NCO < 0）。'
  },
  {
    id: 'balanced-trade',
    termZh: '貿易平衡',
    termEn: 'Balanced Trade',
    definition: '一國出口總值恰好等於進口總值（NX = 0）的狀態。',
    example: '貿易平衡時，國內總支出 C + I + G 恰好等於國內總所得 Y，且 S = I。'
  },
  {
    id: 'nco',
    termZh: '淨資本流出',
    termEn: 'Net Capital Outflow (NCO)',
    definition: '本國居民購買外國資產的總額，減去外國人購買本國資產的總額。',
    example: '包含外人直接投資（如海外設廠）與外人證券投資（如買外國股債）；總體恆等式下 NCO = NX。'
  },
  {
    id: 'nominal-exchange-rate',
    termZh: '名目匯率',
    termEn: 'Nominal Exchange Rate (e)',
    definition: '兩種國家貨幣彼此兌換的比率，通常以「每單位本國貨幣可換得的外國貨幣單位數」表示。',
    example: '若名目匯率為 80 日圓／美元，代表 1 美元可在銀行換得 80 日圓。'
  },
  {
    id: 'appreciation',
    termZh: '升值（走強）',
    termEn: 'Appreciation',
    definition: '一國貨幣價值上升，每單位本國貨幣能夠買到更多外國貨幣。',
    example: '匯率從 80 日圓／美元升至 90 日圓／美元時，美元升值，而日圓同時貶值。'
  },
  {
    id: 'depreciation',
    termZh: '貶值（走弱）',
    termEn: 'Depreciation',
    definition: '一國貨幣價值下降，每單位本國貨幣只能換到較少外國貨幣。',
    example: '匯率從 80 日圓／美元跌至 70 日圓／美元時，美元貶值，而日圓同時升值。'
  },
  {
    id: 'real-exchange-rate',
    termZh: '實質匯率',
    termEn: 'Real Exchange Rate (ε)',
    definition: '一國商品與服務交換另一國商品與服務的比率，公式為 ε = (e × P) / P*。',
    example: '美國米 $100、日本米 ¥16,000、匯率 80 日圓／美元時，實質匯率為 0.5 蒲式耳日本米／蒲式耳美國米。'
  },
  {
    id: 'ppp',
    termZh: '購買力平價',
    termEn: 'Purchasing-Power Parity (PPP)',
    definition: '一種長期匯率理論，認為同一單位貨幣在世界各國應具備相同的實質購買力（1/P = e/P*，即 e = P*/P）。',
    example: '若一國通膨率長期高於他國，PPP 預測該國名目匯率會貶值，而實質匯率維持不變。'
  }
]

export interface Ch31QuizQuestion {
  id: string
  prompt: string
  options: { id: string; text: string }[]
  correctId: string
  explanation: string
}

export const CH31_QUIZ_QUESTIONS: Ch31QuizQuestion[] = [
  {
    id: 'q1',
    prompt: '比較近年的美國經濟與 1950 年代，進出口佔 GDP 的百分比呈現什麼變化？',
    options: [
      { id: 'a', text: '出口與進口佔 GDP 的比重雙雙大幅上升' },
      { id: 'b', text: '出口與進口佔 GDP 的比重雙雙下降' },
      { id: 'c', text: '出口比重上升，但進口比重下降' },
      { id: 'd', text: '出口比重下降，但進口比重上升' }
    ],
    correctId: 'a',
    explanation: '由於海空運技術進步、通訊成本驟降、輕量與數位商品崛起及貿易協定降稅，進出口佔 GDP 比重從 1950 年代的 4–5% 成長至約三倍水準。'
  },
  {
    id: 'q2',
    prompt: '在一個開放經濟體中，國民儲蓄（S）恆等於國內投資（I）加上下列何者？',
    options: [
      { id: 'a', text: '對外的淨資本流出（NCO）' },
      { id: 'b', text: '減去商品與服務的淨出口（-NX）' },
      { id: 'c', text: '政府的預算赤字' },
      { id: 'd', text: '減去外人證券投資' }
    ],
    correctId: 'a',
    explanation: '由 Y = C + I + G + NX 可整理出 S = Y - C - G = I + NX；又因會計恆等式 NCO = NX，故 S = I + NCO。'
  },
  {
    id: 'q3',
    prompt: '如果一個國家的進口總值大於出口總值，下列哪一項敘述是「錯誤」的？',
    options: [
      { id: 'a', text: '該國的淨出口（NX）為負數' },
      { id: 'b', text: 'GDP（Y）小於消費、投資與政府支出之總和（C + I + G）' },
      { id: 'c', text: '國內投資（I）大於國民儲蓄（S）' },
      { id: 'd', text: '該國正經歷資本淨流出（NCO > 0）' }
    ],
    correctId: 'd',
    explanation: '進口大於出口代表貿易逆差（NX < 0），因此 NCO = NX < 0，代表資金正從國外「淨流入」本國以融通逆差，而非淨流出。'
  },
  {
    id: 'q4',
    prompt: '若一國貨幣在外匯市場上的價值倍增（能換得兩倍外幣），該貨幣稱為______，這反映的是______匯率的變動。',
    options: [
      { id: 'a', text: '升值（appreciate）；名目（nominal）' },
      { id: 'b', text: '升值（appreciate）；實質（real）' },
      { id: 'c', text: '貶值（depreciate）；名目（nominal）' },
      { id: 'd', text: '貶值（depreciate）；實質（real）' }
    ],
    correctId: 'a',
    explanation: '外匯市場上貨幣之間兌換比率的上升稱為「升值」，衡量的是兩種貨幣的相對價格，即「名目匯率」。'
  },
  {
    id: 'q5',
    prompt: '假設一杯咖啡在巴黎賣 2 歐元、在紐約賣 6 美元，且購買力平價（PPP）成立，則名目匯率應為多少？',
    options: [
      { id: 'a', text: '1/4 歐元／美元' },
      { id: 'b', text: '1/3 歐元／美元' },
      { id: 'c', text: '3 歐元／美元' },
      { id: 'd', text: '4 歐元／美元' }
    ],
    correctId: 'b',
    explanation: '依購買力平價公式 e = P* / P = 2 歐元 / 6 美元 = 1/3 歐元／美元，如此 6 美元換成 2 歐元正好能買同一杯咖啡。'
  },
  {
    id: 'q6',
    prompt: '根據購買力平價理論（PPP），一國較高的通貨膨脹率會導致該國貨幣______，同時讓______匯率維持不變。',
    options: [
      { id: 'a', text: '升值；名目' },
      { id: 'b', text: '升值；實質' },
      { id: 'c', text: '貶值；名目' },
      { id: 'd', text: '貶值；實質' }
    ],
    correctId: 'd',
    explanation: '高通膨使本國物價 P 上升，依 e = P*/P 名目匯率會等比例貶值，因此實質匯率 ε = eP/P* 維持在常數 1 不變。'
  }
]

export interface Ch31Problem {
  id: string
  title: string
  prompt: string
  steps: string[]
}

export const CH31_PROBLEMS: Ch31Problem[] = [
  {
    id: 'p1',
    title: '跨國交易歸類：淨出口（NX）與淨資本流出（NCO）',
    prompt: '請判斷以下四筆美國相關交易應計入淨出口（NX）或淨資本流出（NCO），並說明會使其增加或減少：(a) 美國人買一台 Sony 電視；(b) 美國人買進 Sony 股票；(c) Sony 退休基金買進美國公債；(d) 日本 Sony 工廠員工向美國農夫買喬治亞水蜜桃。',
    steps: [
      '(a) 電視屬於外國製造的商品 → 美國進口增加 → 美國淨出口（NX）減少。',
      '(b) 購買外國企業股票屬於金融資產交易 → 美國居民購入外國資產增加 → 美國淨資本流出（NCO）增加（屬證券投資 FPI）。',
      '(c) 外國退休基金買進美國公債 → 外國人購入美國資產增加 → 美國淨資本流出（NCO）減少（資本流入）。',
      '(d) 農產品賣給日本消費者 → 美國出口增加 → 美國淨出口（NX）增加。'
    ]
  },
  {
    id: 'p2',
    title: '直接投資（FDI）與證券投資（FPI）判別',
    prompt: '判斷下列事件對美國淨資本流出（NCO）的影響，並區分直接投資（FDI）或證券投資（FPI）：(a) 美國電信公司在捷克設立分公司；(b) 倫敦百貨出售股票給奇異退休基金；(c) 本田汽車擴建俄亥俄州工廠；(d) 富達共同基金將持有的福斯汽車股票賣給法國投資人。',
    steps: [
      '(a) 美國企業主動管理海外據點 → 外人直接投資（FDI），美國購入外國資產增加 → NCO 上升。',
      '(b) 美國退休基金被動購入外國股權 → 外人證券投資（FPI），美國購入外國資產增加 → NCO 上升。',
      '(c) 日本車廠主動管理美國境內工廠 → 外人直接投資（FDI），外國人購入美國資產增加 → NCO 下降。',
      '(d) 美國基金賣出外國股票給外國人 → 外人證券投資（FPI），美國持有外國資產減少 → NCO 下降。'
    ]
  },
  {
    id: 'p3',
    title: '美元升值時，誰開心、誰煩惱？',
    prompt: '如果美元名目匯率大幅升值，以下四個群體會感到開心還是不開心？(a) 持有美國公債的荷蘭退休基金；(b) 美國製造業出口商；(c) 計畫赴美旅遊的澳洲觀光客；(d) 打算在海外買房置產的美國企業。',
    steps: [
      '(a) 荷蘭退休基金：開心！手中的美元公債換回歐元時價值變高了。',
      '(b) 美國製造業：不開心！美元升值使美國商品以外幣計價變貴，削弱海外競爭力並壓低出口。',
      '(c) 澳洲觀光客：不開心！同樣的澳幣現在換到的美元變少，赴美旅遊成本變高。',
      '(d) 赴海外置產的美國企業：開心！每 1 美元能換到更多外幣，購買海外房產變便宜了。'
    ]
  },
  {
    id: 'p4',
    title: '實質匯率的比較靜態分析',
    prompt: '依公式 ε = (e × P) / P*，分析下列四種情境下美國實質匯率（ε）的變化方向：(a) e 不變，美國物價漲得比國外快；(b) e 不變，國外物價漲得比美國快；(c) e 下跌，國內外物價不變；(d) e 下跌，且國外物價漲得比美國快。',
    steps: [
      '(a) 分子 P 漲幅大於分母 P*，e 不變 → 實質匯率上升（實質升值，美國商品變貴）。',
      '(b) 分母 P* 漲幅大於分子 P，e 不變 → 實質匯率下降（實質貶值，美國商品變便宜）。',
      '(c) 分子 e 下降，P 與 P* 不變 → 實質匯率下降（實質貶值）。',
      '(d) 分子 e 下降，且分母 P* 相對 P 上升，兩股力量同方向作用 → 實質匯率明確大幅下降（實質貶值）。'
    ]
  },
  {
    id: 'p5',
    title: '美日稻米套利與單一價格法則',
    prompt: '假設美國米每蒲式耳 $100、日本米每蒲式耳 16,000 日圓，名目匯率為 80 日圓／美元。(a) 如何套利？每蒲式耳利潤多少？大家搶著套利後兩國米價會如何變化？(b) 若米是世界唯一商品，最終實質匯率會變成多少？',
    steps: [
      '步驟 1：先把日本米換算成美元：16,000 日圓 ÷ 80 日圓／美元 = $200／蒲式耳，比美國米（$100）貴一倍。',
      '步驟 2：在美國以 $100 買進稻米運往日本賣 16,000 日圓，再換回 $200，扣除運費前每蒲式耳套利利潤為 $100（或 8,000 日圓）。',
      '步驟 3：大量套利者湧入，會推升美國米需求（美國米價上漲）、增加日本米供給（日本米價下跌），直到價差消失。',
      '步驟 4：若稻米是唯一商品，套利均衡時 eP = P*，因此實質匯率 ε = eP / P* 會從 0.5 收斂至 1。'
    ]
  },
  {
    id: 'p6',
    title: '兩國 20 年通膨與「借低投高」套利陷阱',
    prompt: '假設艾克國（Ectenia）與威克國（Wiknam）只生產罐頭，且 PPP 成立。2000 年罐頭在艾克國賣 2 美元、在威克國賣 6 披索。未來 20 年艾克國年通膨 3.5%、威克國年通膨 7%。(a) 2000 年匯率為何？(b) 20 年後物價與匯率各變多少？(c) 哪國名目利率較高？(d) 朋友提議「借低利率貨幣、投資高利率貨幣」穩賺利差，這計畫有什麼漏洞？',
    steps: [
      '(a) 2000 年 PPP 匯率：e = 6 披索 / 2 美元 = 3 披索／美元。',
      '(b) 依 70 法則：艾克國 70/3.5 = 20 年物價翻 1 倍（2 → 4 美元）；威克國 70/7 = 10 年翻倍，20 年翻 2 次變 4 倍（6 → 24 披索）。2020 年匯率 e = 24 / 4 = 6 披索／美元（披索貶值一半）。',
      '(c) 依費雪效果（名目利率 = 實質利率 + 通膨率），通膨率較高的威克國（7%）名目利率會比艾克國（3.5%）高出約 3.5 個百分點。',
      '(d) 漏洞在於匯率風險！雖然在威克國多賺了約 3.5% 的名目利息，但威克國披索每年也會因較高通膨而對美元貶值約 3.5%，換回美元還債時匯損正好抵銷利差，無法穩賺不賠。'
    ]
  }
]
