export interface HistoricalGovRevenuePoint {
  year: number
  federalPct: number
  stateLocalPct: number
  totalPct: number
}

export const HISTORICAL_GOV_REVENUE_SERIES: HistoricalGovRevenuePoint[] = [
  { year: 1902, federalPct: 2.8, stateLocalPct: 4.3, totalPct: 7.1 },
  { year: 1913, federalPct: 2.5, stateLocalPct: 5.0, totalPct: 7.5 },
  { year: 1922, federalPct: 5.6, stateLocalPct: 6.1, totalPct: 11.7 },
  { year: 1929, federalPct: 3.7, stateLocalPct: 6.8, totalPct: 10.5 },
  { year: 1941, federalPct: 11.9, stateLocalPct: 6.9, totalPct: 18.8 },
  { year: 1951, federalPct: 18.5, stateLocalPct: 5.9, totalPct: 24.4 },
  { year: 1961, federalPct: 17.5, stateLocalPct: 8.1, totalPct: 25.6 },
  { year: 1971, federalPct: 17.4, stateLocalPct: 10.4, totalPct: 27.8 },
  { year: 1981, federalPct: 19.6, stateLocalPct: 9.7, totalPct: 29.3 },
  { year: 1991, federalPct: 18.4, stateLocalPct: 10.8, totalPct: 29.2 },
  { year: 2001, federalPct: 20.4, stateLocalPct: 11.1, totalPct: 31.5 },
  { year: 2011, federalPct: 16.5, stateLocalPct: 10.8, totalPct: 27.3 }
]

export interface CountryTaxBurden {
  id: string
  nameZh: string
  nameEn: string
  taxPctGdp: number
  region: 'europe' | 'americas' | 'asia-pacific'
}

export const OECD_TAX_BURDEN: CountryTaxBurden[] = [
  { id: 'dk', nameZh: '丹麥', nameEn: 'Denmark', taxPctGdp: 48, region: 'europe' },
  { id: 'se', nameZh: '瑞典', nameEn: 'Sweden', taxPctGdp: 45, region: 'europe' },
  { id: 'fr', nameZh: '法國', nameEn: 'France', taxPctGdp: 44, region: 'europe' },
  { id: 'it', nameZh: '義大利', nameEn: 'Italy', taxPctGdp: 43, region: 'europe' },
  { id: 'de', nameZh: '德國', nameEn: 'Germany', taxPctGdp: 37, region: 'europe' },
  { id: 'uk', nameZh: '英國', nameEn: 'United Kingdom', taxPctGdp: 36, region: 'europe' },
  { id: 'es', nameZh: '西班牙', nameEn: 'Spain', taxPctGdp: 32, region: 'europe' },
  { id: 'ca', nameZh: '加拿大', nameEn: 'Canada', taxPctGdp: 31, region: 'americas' },
  { id: 'gr', nameZh: '希臘', nameEn: 'Greece', taxPctGdp: 31, region: 'europe' },
  { id: 'jp', nameZh: '日本', nameEn: 'Japan', taxPctGdp: 28, region: 'asia-pacific' },
  { id: 'au', nameZh: '澳洲', nameEn: 'Australia', taxPctGdp: 26, region: 'asia-pacific' },
  { id: 'us', nameZh: '美國', nameEn: 'United States', taxPctGdp: 25, region: 'americas' },
  { id: 'cl', nameZh: '智利', nameEn: 'Chile', taxPctGdp: 21, region: 'americas' },
  { id: 'mx', nameZh: '墨西哥', nameEn: 'Mexico', taxPctGdp: 20, region: 'americas' }
]

export interface BudgetLineItem {
  id: string
  labelZh: string
  labelEn: string
  amountBillions: number
  amountPerPerson: number
  percent: number
  note: string
}

export const FEDERAL_RECEIPTS: BudgetLineItem[] = [
  {
    id: 'ind-income',
    labelZh: '個人所得稅',
    labelEn: 'Individual income taxes',
    amountBillions: 1075,
    amountPerPerson: 3446,
    percent: 43,
    note: '中央政府最大稅源，依薪資、利息、股利與營業利潤採累進稅率課徵。'
  },
  {
    id: 'social-ins',
    labelZh: '社會保險薪資稅',
    labelEn: 'Social insurance (payroll) taxes',
    amountBillions: 906,
    amountPerPerson: 2904,
    percent: 36,
    note: '針對企業給付給員工的薪資課徵，專款用於退休年金與高齡醫療保險。'
  },
  {
    id: 'corp-income',
    labelZh: '企業所得稅',
    labelEn: 'Corporate income taxes',
    amountBillions: 304,
    amountPerPerson: 974,
    percent: 12,
    note: '對公司利潤課稅；當公司發放股利給股東時會再被課一次個人所得稅（雙重課稅）。'
  },
  {
    id: 'other',
    labelZh: '其他稅收（消費特種稅等）',
    labelEn: 'Other (excise, estate, customs)',
    amountBillions: 235,
    amountPerPerson: 753,
    percent: 9,
    note: '包含汽油、菸酒等特定商品消費稅（Excise taxes）、遺產稅與關稅。'
  }
]

export const FEDERAL_SPENDING: BudgetLineItem[] = [
  {
    id: 'income-sec',
    labelZh: '所得安全與移轉支付',
    labelEn: 'Income Security',
    amountBillions: 1233,
    amountPerPerson: 3951,
    percent: 33,
    note: '包含老年與身障年金、失業保險與低收入補助，屬於不換取商品或勞務的「移轉支付」。'
  },
  {
    id: 'health',
    labelZh: '醫療與健保計畫',
    labelEn: 'Health',
    amountBillions: 940,
    amountPerPerson: 3013,
    percent: 25,
    note: '涵蓋高齡醫療保險、低收入醫療補助與國家醫學研究經費。'
  },
  {
    id: 'defense',
    labelZh: '國防支出',
    labelEn: 'National defense',
    amountBillions: 717,
    amountPerPerson: 2298,
    percent: 19,
    note: '包含軍人薪資與武器裝備採購，隨國際局勢與戰爭風險而大幅波動。'
  },
  {
    id: 'net-interest',
    labelZh: '國債淨利息',
    labelEn: 'Net interest',
    amountBillions: 325,
    amountPerPerson: 1042,
    percent: 9,
    note: '政府向海內外投資人發行公債籌資所需支付的利息，負債越高利息負擔越重。'
  },
  {
    id: 'other',
    labelZh: '其他政府職能',
    labelEn: 'Other',
    amountBillions: 542,
    amountPerPerson: 1737,
    percent: 14,
    note: '涵蓋法院系統、太空計畫、農業補助、住宅信貸與政府官員薪資。'
  }
]

export const STATE_LOCAL_RECEIPTS: BudgetLineItem[] = [
  {
    id: 'fed-transfers',
    labelZh: '中央補助款',
    labelEn: 'Federal government transfers',
    amountBillions: 498,
    amountPerPerson: 1596,
    percent: 24,
    note: '中央政府將部分稅收分配給地方，某種程度上具高所得地區補貼低所得地區的效果。'
  },
  {
    id: 'sales',
    labelZh: '零售銷售稅',
    labelEn: 'Sales taxes',
    amountBillions: 462,
    amountPerPerson: 1481,
    percent: 22,
    note: '依零售消費金額比例課徵，由店家代收繳納；部分地區對食物與衣物免稅。'
  },
  {
    id: 'property',
    labelZh: '財產稅（房屋／土地）',
    labelEn: 'Property taxes',
    amountBillions: 440,
    amountPerPerson: 1410,
    percent: 21,
    note: '依土地與建築物的估定價值比例課徵，由不動產所有權人繳納。'
  },
  {
    id: 'ind-income',
    labelZh: '地方個人所得稅',
    labelEn: 'Individual income taxes',
    amountBillions: 323,
    amountPerPerson: 1035,
    percent: 16,
    note: '各州制度差異大，部分州完全不課個人所得稅。'
  },
  {
    id: 'other',
    labelZh: '其他規費與收入',
    labelEn: 'Other (tolls, fees, fares)',
    amountBillions: 293,
    amountPerPerson: 939,
    percent: 14,
    note: '包含道路橋梁過路費、大眾運輸票價與執照規費。'
  },
  {
    id: 'corp-income',
    labelZh: '地方企業所得稅',
    labelEn: 'Corporate income taxes',
    amountBillions: 48,
    amountPerPerson: 154,
    percent: 2,
    note: '地方對企業獲利課徵的稅收，佔比相對較小。'
  }
]

export const STATE_LOCAL_SPENDING: BudgetLineItem[] = [
  {
    id: 'education',
    labelZh: '公立教育',
    labelEn: 'Education',
    amountBillions: 730,
    amountPerPerson: 2340,
    percent: 34,
    note: '地方政府最大單一支出項目，支應幼稚園至高中公立學校與公立大學。'
  },
  {
    id: 'health',
    labelZh: '醫療與健保補助',
    labelEn: 'Health',
    amountBillions: 481,
    amountPerPerson: 1542,
    percent: 22,
    note: '如低收入戶醫療補助與地方公共衛生服務。'
  },
  {
    id: 'safety',
    labelZh: '公共秩序與安全',
    labelEn: 'Public order and safety',
    amountBillions: 285,
    amountPerPerson: 913,
    percent: 13,
    note: '包含警察、消防、地方法院與監獄運作。'
  },
  {
    id: 'other',
    labelZh: '其他市政服務',
    labelEn: 'Other',
    amountBillions: 271,
    amountPerPerson: 869,
    percent: 13,
    note: '圖書館、垃圾清運、除雪與社區公園維護。'
  },
  {
    id: 'income-sec',
    labelZh: '地方社會救助',
    labelEn: 'Income security',
    amountBillions: 163,
    amountPerPerson: 522,
    percent: 8,
    note: '地方配合執行的社福救助計畫。'
  },
  {
    id: 'highways',
    labelZh: '道路與公路維護',
    labelEn: 'Highways',
    amountBillions: 127,
    amountPerPerson: 407,
    percent: 6,
    note: '地方道路、橋梁與公路系統的興建與保養。'
  },
  {
    id: 'interest',
    labelZh: '地方債利息',
    labelEn: 'Interest',
    amountBillions: 109,
    amountPerPerson: 350,
    percent: 5,
    note: '地方政府發行市政債券所需支付的利息。'
  }
]

export interface BudgetBalanceResult {
  receiptsBillions: number
  spendingBillions: number
  balanceBillions: number
  absBalanceBillions: number
  status: 'surplus' | 'deficit' | 'balanced'
}

export function computeBudgetBalance(
  receiptsBillions: number,
  spendingBillions: number
): BudgetBalanceResult {
  const balanceBillions = receiptsBillions - spendingBillions
  const status =
    balanceBillions > 0 ? 'surplus' : balanceBillions < 0 ? 'deficit' : 'balanced'
  return {
    receiptsBillions,
    spendingBillions,
    balanceBillions,
    absBalanceBillions: Math.abs(balanceBillions),
    status
  }
}

export interface DemographicProjectionPoint {
  year: number
  elderlyPctOfWorkingAge: number
  workersPerElderly: number
  socialHealthPctGdp: number
}

export const DEMOGRAPHIC_FISCAL_PROJECTION: DemographicProjectionPoint[] = [
  { year: 1950, elderlyPctOfWorkingAge: 14, workersPerElderly: 7.1, socialHealthPctGdp: 0.7 },
  { year: 1970, elderlyPctOfWorkingAge: 18, workersPerElderly: 5.6, socialHealthPctGdp: 3.5 },
  { year: 1990, elderlyPctOfWorkingAge: 21, workersPerElderly: 4.8, socialHealthPctGdp: 6.8 },
  { year: 2010, elderlyPctOfWorkingAge: 21.5, workersPerElderly: 4.7, socialHealthPctGdp: 10.2 },
  { year: 2030, elderlyPctOfWorkingAge: 36, workersPerElderly: 2.8, socialHealthPctGdp: 15.1 },
  { year: 2050, elderlyPctOfWorkingAge: 40, workersPerElderly: 2.5, socialHealthPctGdp: 18.6 },
  { year: 2070, elderlyPctOfWorkingAge: 43, workersPerElderly: 2.3, socialHealthPctGdp: 22.0 }
]

export interface FiscalReformResult {
  baselineGapPctGdp: number
  revenueAddedPctGdp: number
  spendingSavedPctGdp: number
  remainingGapPctGdp: number
  effectiveTaxRatePctGdp: number
  taxHikeRelativePct: number
}

export function simulateFiscalReform(
  taxIncreasePctGdp: number,
  benefitTrimPct: number,
  retirementDelayYears: number
): FiscalReformResult {
  const baselineTaxPctGdp = 30
  const baselineGapPctGdp = 10
  const revenueAddedPctGdp = Math.max(0, taxIncreasePctGdp)
  // Each 10% benefit trim saves ~1.8% of GDP; each 1 year retirement delay saves ~0.7% of GDP
  const spendingSavedPctGdp = Number(
    (Math.max(0, benefitTrimPct) * 0.18 + Math.max(0, retirementDelayYears) * 0.7).toFixed(2)
  )
  const remainingGapPctGdp = Number(
    Math.max(0, baselineGapPctGdp - revenueAddedPctGdp - spendingSavedPctGdp).toFixed(2)
  )
  const effectiveTaxRatePctGdp = Number((baselineTaxPctGdp + revenueAddedPctGdp).toFixed(1))
  const taxHikeRelativePct = Number(((revenueAddedPctGdp / baselineTaxPctGdp) * 100).toFixed(1))

  return {
    baselineGapPctGdp,
    revenueAddedPctGdp,
    spendingSavedPctGdp,
    remainingGapPctGdp,
    effectiveTaxRatePctGdp,
    taxHikeRelativePct
  }
}

export interface PizzaTaxDwlResult {
  noTaxPrice: number
  withTaxPrice: number
  joeBuysBefore: boolean
  janeBuysBefore: boolean
  joeCsBefore: number
  janeCsBefore: number
  totalCsBefore: number
  joeBuysAfter: boolean
  janeBuysAfter: boolean
  joeCsAfter: number
  janeCsAfter: number
  totalCsAfter: number
  taxRevenue: number
  totalCsLoss: number
  deadweightLoss: number
}

export function computePizzaTaxDwl(
  joeWtp: number,
  janeWtp: number,
  basePrice: number,
  tax: number
): PizzaTaxDwlResult {
  const safeTax = Math.max(0, tax)
  const noTaxPrice = basePrice
  const withTaxPrice = basePrice + safeTax

  const joeBuysBefore = joeWtp >= noTaxPrice
  const janeBuysBefore = janeWtp >= noTaxPrice
  const joeCsBefore = joeBuysBefore ? joeWtp - noTaxPrice : 0
  const janeCsBefore = janeBuysBefore ? janeWtp - noTaxPrice : 0
  const totalCsBefore = joeCsBefore + janeCsBefore

  const joeBuysAfter = joeWtp >= withTaxPrice
  const janeBuysAfter = janeWtp >= withTaxPrice
  const joeCsAfter = joeBuysAfter ? joeWtp - withTaxPrice : 0
  const janeCsAfter = janeBuysAfter ? janeWtp - withTaxPrice : 0
  const totalCsAfter = joeCsAfter + janeCsAfter

  const unitsSoldAfter = (joeBuysAfter ? 1 : 0) + (janeBuysAfter ? 1 : 0)
  const taxRevenue = unitsSoldAfter * safeTax
  const totalCsLoss = totalCsBefore - totalCsAfter
  const deadweightLoss = Math.max(0, totalCsLoss - taxRevenue)

  return {
    noTaxPrice,
    withTaxPrice,
    joeBuysBefore,
    janeBuysBefore,
    joeCsBefore,
    janeCsBefore,
    totalCsBefore,
    joeBuysAfter,
    janeBuysAfter,
    joeCsAfter,
    janeCsAfter,
    totalCsAfter,
    taxRevenue,
    totalCsLoss,
    deadweightLoss
  }
}

export interface SavingCompoundingPoint {
  year: number
  untaxedBalance: number
  taxedBalance: number
}

export interface SavingCompoundingResult {
  principal: number
  nominalRatePct: number
  interestTaxRatePct: number
  effectiveRatePct: number
  years: number
  untaxedFinal: number
  taxedFinal: number
  wealthLostToTax: number
  taxedToUntaxedRatio: number
  series: SavingCompoundingPoint[]
}

export function computeSavingCompounding(
  principal: number,
  nominalRatePct: number,
  interestTaxRatePct: number,
  years: number
): SavingCompoundingResult {
  const rUntaxed = nominalRatePct / 100
  const effectiveRatePct = Number((nominalRatePct * (1 - interestTaxRatePct / 100)).toFixed(2))
  const rTaxed = effectiveRatePct / 100
  const safeYears = Math.max(1, Math.round(years))

  const series: SavingCompoundingPoint[] = []
  for (let y = 0; y <= safeYears; y++) {
    series.push({
      year: y,
      untaxedBalance: principal * Math.pow(1 + rUntaxed, y),
      taxedBalance: principal * Math.pow(1 + rTaxed, y)
    })
  }

  const last = series[series.length - 1]
  const untaxedFinal = last.untaxedBalance
  const taxedFinal = last.taxedBalance
  const wealthLostToTax = untaxedFinal - taxedFinal
  const taxedToUntaxedRatio = untaxedFinal > 0 ? taxedFinal / untaxedFinal : 1

  return {
    principal,
    nominalRatePct,
    interestTaxRatePct,
    effectiveRatePct,
    years: safeYears,
    untaxedFinal,
    taxedFinal,
    wealthLostToTax,
    taxedToUntaxedRatio,
    series
  }
}

export interface TaxBracket {
  upTo: number | null
  rate: number
}

export const SIMPLE_TWO_BRACKET_SCHEDULE: TaxBracket[] = [
  { upTo: 50000, rate: 0.2 },
  { upTo: null, rate: 0.5 }
]

export const PROGRESSIVE_SEVEN_BRACKET_SCHEDULE: TaxBracket[] = [
  { upTo: 8925, rate: 0.1 },
  { upTo: 36250, rate: 0.15 },
  { upTo: 87850, rate: 0.25 },
  { upTo: 183250, rate: 0.28 },
  { upTo: 398350, rate: 0.33 },
  { upTo: 400000, rate: 0.35 },
  { upTo: null, rate: 0.396 }
]

export interface BracketSlice {
  from: number
  to: number
  taxableAmount: number
  rate: number
  taxPaid: number
}

export interface IncomeTaxResult {
  income: number
  totalTax: number
  afterTaxIncome: number
  averageRate: number
  marginalRate: number
  extra100Tax: number
  extra100Keep: number
  breakdown: BracketSlice[]
}

export function computeBracketTax(
  income: number,
  brackets: TaxBracket[]
): IncomeTaxResult {
  const safeIncome = Math.max(0, income)
  let previousCap = 0
  let totalTax = 0
  let marginalRate = brackets[0]?.rate ?? 0
  const breakdown: BracketSlice[] = []

  for (const bracket of brackets) {
    const cap = bracket.upTo ?? Infinity
    if (safeIncome > previousCap) {
      const upper = Math.min(safeIncome, cap)
      const taxableAmount = upper - previousCap
      const taxPaid = taxableAmount * bracket.rate
      totalTax += taxPaid
      marginalRate = bracket.rate
      breakdown.push({
        from: previousCap,
        to: upper,
        taxableAmount,
        rate: bracket.rate,
        taxPaid
      })
    } else if (safeIncome === 0 && previousCap === 0) {
      marginalRate = bracket.rate
      break
    }

    if (bracket.upTo !== null) {
      previousCap = bracket.upTo
    }
  }

  const averageRate = safeIncome > 0 ? totalTax / safeIncome : 0
  const extra100Tax = 100 * marginalRate
  const extra100Keep = 100 - extra100Tax

  return {
    income: safeIncome,
    totalTax,
    afterTaxIncome: safeIncome - totalTax,
    averageRate,
    marginalRate,
    extra100Tax,
    extra100Keep,
    breakdown
  }
}

export function computeLumpSumTax(
  income: number,
  lumpSumAmount = 4000
): IncomeTaxResult {
  const safeIncome = Math.max(0, income)
  const totalTax = Math.max(0, lumpSumAmount)
  const averageRate = safeIncome > 0 ? totalTax / safeIncome : 0

  return {
    income: safeIncome,
    totalTax,
    afterTaxIncome: safeIncome - totalTax,
    averageRate,
    marginalRate: 0,
    extra100Tax: 0,
    extra100Keep: 100,
    breakdown: [
      {
        from: 0,
        to: safeIncome,
        taxableAmount: safeIncome,
        rate: 0,
        taxPaid: totalTax
      }
    ]
  }
}

export interface CombinedTaxResult {
  income: number
  stateTax: number
  payrollTax: number
  federalIncomeTax: number
  totalTax: number
  averageTaxRate: number
  marginalTaxRate: number
}

export function computeCombinedTax(
  income: number,
  stateRate = 0.04,
  payrollRate = 0.153
): CombinedTaxResult {
  const safeIncome = Math.max(0, income)
  const stateTax = safeIncome * stateRate
  const payrollTax = safeIncome * payrollRate
  const federal = computeBracketTax(safeIncome, PROGRESSIVE_SEVEN_BRACKET_SCHEDULE)
  const totalTax = stateTax + payrollTax + federal.totalTax
  const averageTaxRate = safeIncome > 0 ? totalTax / safeIncome : 0
  const marginalTaxRate = stateRate + payrollRate + federal.marginalRate

  return {
    income: safeIncome,
    stateTax,
    payrollTax,
    federalIncomeTax: federal.totalTax,
    totalTax,
    averageTaxRate,
    marginalTaxRate
  }
}

export interface ThreeTaxSystemsPoint {
  income: number
  proportionalRate: number
  proportionalTax: number
  regressiveRate: number
  regressiveTax: number
  progressiveRate: number
  progressiveTax: number
}

export function computeThreeTaxSystems(income: number): ThreeTaxSystemsPoint {
  const safeIncome = Math.max(10000, income)
  // Exact anchors: $50,000 -> (25%, 30%, 20%), $100,000 -> (25%, 25%, 25%), $200,000 -> (25%, 20%, 30%)
  // Using log2(income / 100000): at 50k -> -1, at 100k -> 0, at 200k -> +1
  const logStep = Math.log2(safeIncome / 100000)
  const proportionalRate = 0.25
  const regressiveRate = Math.max(0.08, Math.min(0.45, 0.25 - 0.05 * logStep))
  const progressiveRate = Math.max(0.08, Math.min(0.45, 0.25 + 0.05 * logStep))

  return {
    income: safeIncome,
    proportionalRate,
    proportionalTax: safeIncome * proportionalRate,
    regressiveRate,
    regressiveTax: safeIncome * regressiveRate,
    progressiveRate,
    progressiveTax: safeIncome * progressiveRate
  }
}

export interface TaxQuintileRow {
  id: string
  labelZh: string
  labelEn: string
  averageIncome: number
  taxPctOfIncome: number
  netTaxPctWithTransfers: number
  shareOfAllIncome: number
  shareOfAllTaxes: number
  isSubset?: boolean
}

export const FEDERAL_TAX_QUINTILES: TaxQuintileRow[] = [
  {
    id: 'lowest',
    labelZh: '最低 20%',
    labelEn: 'Lowest quintile',
    averageIncome: 23500,
    taxPctOfIncome: 1.0,
    netTaxPctWithTransfers: -28.0,
    shareOfAllIncome: 5.1,
    shareOfAllTaxes: 0.3
  },
  {
    id: 'second',
    labelZh: '次低 20%',
    labelEn: 'Second quintile',
    averageIncome: 43400,
    taxPctOfIncome: 6.8,
    netTaxPctWithTransfers: -6.5,
    shareOfAllIncome: 9.8,
    shareOfAllTaxes: 3.8
  },
  {
    id: 'middle',
    labelZh: '中間 20%',
    labelEn: 'Middle quintile',
    averageIncome: 64300,
    taxPctOfIncome: 11.1,
    netTaxPctWithTransfers: 4.5,
    shareOfAllIncome: 14.7,
    shareOfAllTaxes: 9.4
  },
  {
    id: 'fourth',
    labelZh: '次高 20%',
    labelEn: 'Fourth quintile',
    averageIncome: 93800,
    taxPctOfIncome: 15.1,
    netTaxPctWithTransfers: 12.2,
    shareOfAllIncome: 21.1,
    shareOfAllTaxes: 18.3
  },
  {
    id: 'highest',
    labelZh: '最高 20%',
    labelEn: 'Highest quintile',
    averageIncome: 223500,
    taxPctOfIncome: 23.2,
    netTaxPctWithTransfers: 22.4,
    shareOfAllIncome: 50.8,
    shareOfAllTaxes: 67.9
  },
  {
    id: 'top1',
    labelZh: '前 1% 富豪',
    labelEn: 'Top 1%',
    averageIncome: 1219700,
    taxPctOfIncome: 28.9,
    netTaxPctWithTransfers: 28.8,
    shareOfAllIncome: 13.4,
    shareOfAllTaxes: 22.3,
    isSubset: true
  }
]

export interface HorizontalEquityResult {
  smithTaxableIncome: number
  smithTax: number
  smithEffectiveRate: number
  jonesTaxableIncome: number
  jonesTax: number
  jonesEffectiveRate: number
  taxGap: number
}

export function computeHorizontalEquity(
  income: number,
  smithMedicalExpense: number,
  jonesTuitionExpense: number,
  medicalDeductionPct: number,
  tuitionDeductionPct: number,
  taxRate = 0.25
): HorizontalEquityResult {
  const smithDeduction = smithMedicalExpense * (medicalDeductionPct / 100)
  const jonesDeduction = jonesTuitionExpense * (tuitionDeductionPct / 100)
  const smithTaxableIncome = Math.max(0, income - smithDeduction)
  const jonesTaxableIncome = Math.max(0, income - jonesDeduction)
  const smithTax = smithTaxableIncome * taxRate
  const jonesTax = jonesTaxableIncome * taxRate

  return {
    smithTaxableIncome,
    smithTax,
    smithEffectiveRate: income > 0 ? smithTax / income : 0,
    jonesTaxableIncome,
    jonesTax,
    jonesEffectiveRate: income > 0 ? jonesTax / income : 0,
    taxGap: smithTax - jonesTax
  }
}

export interface LuxuryTaxIncidenceResult {
  buyerSharePct: number
  workerSellerSharePct: number
  buyerBurdenDollars: number
  workerSellerBurdenDollars: number
}

export function computeLuxuryTaxIncidence(
  buyerElasticity: number,
  sellerElasticity: number,
  taxAmount: number
): LuxuryTaxIncidenceResult {
  const ed = Math.max(0.1, buyerElasticity)
  const es = Math.max(0.1, sellerElasticity)
  // Buyer bears Es / (Ed + Es); Seller/worker bears Ed / (Ed + Es)
  const buyerShare = es / (ed + es)
  const sellerShare = ed / (ed + es)
  return {
    buyerSharePct: Number((buyerShare * 100).toFixed(1)),
    workerSellerSharePct: Number((sellerShare * 100).toFixed(1)),
    buyerBurdenDollars: Number((taxAmount * buyerShare).toFixed(1)),
    workerSellerBurdenDollars: Number((taxAmount * sellerShare).toFixed(1))
  }
}

export interface TaxExpenditureComparison {
  activityUnits: number
  amountPerUnit: number
  totalBenefitToActor: number
  subsidyPlan: {
    govReportedSpendingChange: number
    govReportedRevenueChange: number
    netBudgetImpact: number
    actorNetIncome: number
  }
  taxCreditPlan: {
    govReportedSpendingChange: number
    govReportedRevenueChange: number
    netBudgetImpact: number
    actorNetIncome: number
  }
  economicallyIdentical: boolean
}

export function computeTaxExpenditureEquivalence(
  activityUnits: number,
  amountPerUnit = 100,
  actorPreTaxIncome = 50000,
  baseTaxRate = 0.2
): TaxExpenditureComparison {
  const units = Math.max(0, Math.round(activityUnits))
  const totalBenefitToActor = units * amountPerUnit
  const baseTax = actorPreTaxIncome * baseTaxRate

  // Plan A (Direct Subsidy): Spending +B, Revenue 0 -> Net Budget -B; Actor pays baseTax and receives +B
  const subsidyNetIncome = actorPreTaxIncome - baseTax + totalBenefitToActor
  // Plan B (Tax Credit / Tax Expenditure): Spending 0, Revenue -B -> Net Budget -B; Actor pays (baseTax - B)
  const creditNetIncome = actorPreTaxIncome - (baseTax - totalBenefitToActor)

  return {
    activityUnits: units,
    amountPerUnit,
    totalBenefitToActor,
    subsidyPlan: {
      govReportedSpendingChange: totalBenefitToActor,
      govReportedRevenueChange: 0,
      netBudgetImpact: -totalBenefitToActor,
      actorNetIncome: subsidyNetIncome
    },
    taxCreditPlan: {
      govReportedSpendingChange: 0,
      govReportedRevenueChange: -totalBenefitToActor,
      netBudgetImpact: -totalBenefitToActor,
      actorNetIncome: creditNetIncome
    },
    economicallyIdentical:
      subsidyNetIncome === creditNetIncome && -totalBenefitToActor === -totalBenefitToActor
  }
}

export interface HistoricalTopRatePoint {
  year: number
  eraLabel: string
  topEarnedRatePct: number
  emphasis: 'efficiency' | 'equity'
  summary: string
}

export const HISTORICAL_TOP_MARGINAL_RATES: HistoricalTopRatePoint[] = [
  {
    year: 1980,
    eraLabel: '1980（改革前）',
    topEarnedRatePct: 50,
    emphasis: 'equity',
    summary: '勞動所得最高邊際稅率達 50%（利息所得更高達 70%），高稅率引發對工作與儲蓄誘因扭曲的擔憂。'
  },
  {
    year: 1989,
    eraLabel: '1989（雷根減稅後）',
    topEarnedRatePct: 28,
    emphasis: 'efficiency',
    summary: '主張高稅率效率代價過高，經 1981 與 1986 兩度大幅減稅，將最高邊際稅率降至 28%。'
  },
  {
    year: 1993,
    eraLabel: '1993（柯林頓增稅）',
    topEarnedRatePct: 39.6,
    emphasis: 'equity',
    summary: '認為高所得族群未負擔足夠份額、違反垂直公平，將最高邊際稅率調升至約 40%。'
  },
  {
    year: 2003,
    eraLabel: '2003（小布希減稅）',
    topEarnedRatePct: 35,
    emphasis: 'efficiency',
    summary: '再度強調減稅對經濟效率與成長的激勵，將最高邊際稅率調降至 35%。'
  },
  {
    year: 2013,
    eraLabel: '2013（歐巴馬調升）',
    topEarnedRatePct: 39.6,
    emphasis: 'equity',
    summary: '針對個人年所得逾 $400,000（夫妻逾 $450,000）提高稅率，最高邊際稅率重回 39.6%。'
  }
]
