export interface CpiBasketConfig {
  hotDogQty: number
  hamburgerQty: number
}

export interface CpiYearPrice {
  year: number
  hotDogPrice: number
  hamburgerPrice: number
}

export interface CpiYearResult extends CpiYearPrice {
  basketCost: number
  cpi: number
  inflationRate: number | null
}

export const DEFAULT_CPI_BASKET: CpiBasketConfig = {
  hotDogQty: 4,
  hamburgerQty: 2
}

export const DEFAULT_CPI_PRICES: CpiYearPrice[] = [
  { year: 2013, hotDogPrice: 1, hamburgerPrice: 2 },
  { year: 2014, hotDogPrice: 2, hamburgerPrice: 3 },
  { year: 2015, hotDogPrice: 3, hamburgerPrice: 4 }
]

/**
 * Computes basket cost, CPI index, and annual inflation rate for a 2-good fixed basket.
 */
export function computeCpiSeries(
  basket: CpiBasketConfig,
  prices: CpiYearPrice[],
  baseYear: number
): CpiYearResult[] {
  const costs = prices.map(
    (p) => Math.max(0, basket.hotDogQty) * Math.max(0, p.hotDogPrice) + Math.max(0, basket.hamburgerQty) * Math.max(0, p.hamburgerPrice)
  )
  const baseIndex = prices.findIndex((p) => p.year === baseYear)
  const resolvedBaseIndex = baseIndex >= 0 ? baseIndex : 0
  const baseCost = costs[resolvedBaseIndex] ?? 1

  const results: CpiYearResult[] = []
  for (let i = 0; i < prices.length; i++) {
    const p = prices[i]!
    const basketCost = costs[i]!
    const cpi = baseCost > 0 ? (basketCost / baseCost) * 100 : 0
    let inflationRate: number | null = null
    if (i > 0) {
      const prevCpi = results[i - 1]!.cpi
      inflationRate = prevCpi > 0 ? ((cpi - prevCpi) / prevCpi) * 100 : 0
    }
    results.push({
      ...p,
      basketCost,
      cpi,
      inflationRate
    })
  }
  return results
}

export interface GeneralGoodYear {
  year: number
  prices: number[]
}

export interface GeneralCpiResult {
  year: number
  basketCost: number
  cpi: number
  inflationRate: number | null
}

/**
 * Computes CPI and inflation for an arbitrary fixed basket of N goods.
 */
export function computeGeneralCpi(
  basketQuantities: number[],
  yearRows: GeneralGoodYear[],
  baseYear: number
): GeneralCpiResult[] {
  const costs = yearRows.map((row) =>
    basketQuantities.reduce((sum, qty, idx) => sum + Math.max(0, qty) * Math.max(0, row.prices[idx] ?? 0), 0)
  )
  const baseIdx = yearRows.findIndex((r) => r.year === baseYear)
  const baseCost = costs[baseIdx >= 0 ? baseIdx : 0] ?? 1

  const results: GeneralCpiResult[] = []
  for (let i = 0; i < yearRows.length; i++) {
    const basketCost = costs[i]!
    const cpi = baseCost > 0 ? (basketCost / baseCost) * 100 : 0
    let inflationRate: number | null = null
    if (i > 0) {
      const prevCpi = results[i - 1]!.cpi
      inflationRate = prevCpi > 0 ? ((cpi - prevCpi) / prevCpi) * 100 : 0
    }
    results.push({
      year: yearRows[i]!.year,
      basketCost,
      cpi,
      inflationRate
    })
  }
  return results
}

export interface CpiCategory {
  id: string
  labelZh: string
  labelEn: string
  weightPct: number
  color: string
  subItems: string
}

export const CPI_BASKET_CATEGORIES: CpiCategory[] = [
  {
    id: 'housing',
    labelZh: '居住',
    labelEn: 'Housing',
    weightPct: 41,
    color: '#4f46e5',
    subItems: '房租與設算租金 32%、燃料與水電瓦斯 5%、家具與居家維護 4%'
  },
  {
    id: 'transportation',
    labelZh: '交通運輸',
    labelEn: 'Transportation',
    weightPct: 17,
    color: '#0284c7',
    subItems: '汽車購置、汽油、公車、地鐵、機票與車輛維修'
  },
  {
    id: 'food',
    labelZh: '飲食與飲料',
    labelEn: 'Food & Beverages',
    weightPct: 15,
    color: '#10b981',
    subItems: '居家食材 8%、外食餐飲 6%、酒精飲料 1%'
  },
  {
    id: 'medical',
    labelZh: '醫療保健',
    labelEn: 'Medical Care',
    weightPct: 7,
    color: '#f59e0b',
    subItems: '門診費用、住院與手術、處方藥品與醫療保險'
  },
  {
    id: 'education',
    labelZh: '教育與通訊',
    labelEn: 'Education & Communication',
    weightPct: 7,
    color: '#8b5cf6',
    subItems: '學費 3%、電話服務 2%、電腦與網路 1%、書籍文具 0.3%'
  },
  {
    id: 'recreation',
    labelZh: '娛樂休閒',
    labelEn: 'Recreation',
    weightPct: 6,
    color: '#ec4899',
    subItems: '影劇門票、運動器材、寵物、影音設備與旅遊娛樂'
  },
  {
    id: 'apparel',
    labelZh: '服飾鞋包',
    labelEn: 'Apparel',
    weightPct: 4,
    color: '#f97316',
    subItems: '日常服裝、鞋類與飾品配件'
  },
  {
    id: 'other',
    labelZh: '其他商品與服務',
    labelEn: 'Other Goods & Services',
    weightPct: 3,
    color: '#64748b',
    subItems: '理髮美容、個人護理、菸草與喪葬雜項服務'
  }
]

/**
 * Calculates how much a single category's price change pushes the overall CPI.
 */
export function computeWeightedCategoryShock(
  categoryId: string,
  priceChangePct: number
): { weightPct: number; overallCpiImpactPct: number } {
  const cat = CPI_BASKET_CATEGORIES.find((c) => c.id === categoryId)
  const weightPct = cat ? cat.weightPct : 0
  const overallCpiImpactPct = (weightPct / 100) * priceChangePct
  return { weightPct, overallCpiImpactPct }
}

export interface SubstitutionBiasResult {
  baseCost: number
  fixedBasketCost: number
  actualBasketCost: number
  cpiInflationPct: number
  actualInflationPct: number
  overstatementPctPoints: number
  actualAppleQty: number
  actualPearQty: number
}

/**
 * Simulates substitution bias when apples rise sharply in price relative to pears.
 * Consumers keep total fruit consumption constant by shifting a share of apple purchases to pears.
 */
export function computeSubstitutionBias(
  applePriceY2: number,
  pearPriceY2: number,
  substitutionSharePct: number,
  baseAppleQty = 8,
  basePearQty = 2,
  applePriceY1 = 1,
  pearPriceY1 = 2
): SubstitutionBiasResult {
  const baseCost = baseAppleQty * applePriceY1 + basePearQty * pearPriceY1
  const fixedBasketCost = baseAppleQty * applePriceY2 + basePearQty * pearPriceY2

  const clampedShare = Math.min(100, Math.max(0, substitutionSharePct)) / 100
  let actualAppleQty = baseAppleQty
  let actualPearQty = basePearQty

  if (applePriceY2 > pearPriceY2) {
    const shifted = baseAppleQty * clampedShare
    actualAppleQty = baseAppleQty - shifted
    actualPearQty = basePearQty + shifted
  } else if (pearPriceY2 > applePriceY2) {
    const shifted = basePearQty * clampedShare
    actualPearQty = basePearQty - shifted
    actualAppleQty = baseAppleQty + shifted
  }

  const actualBasketCost = actualAppleQty * applePriceY2 + actualPearQty * pearPriceY2
  const cpiInflationPct = baseCost > 0 ? ((fixedBasketCost - baseCost) / baseCost) * 100 : 0
  const actualInflationPct = baseCost > 0 ? ((actualBasketCost - baseCost) / baseCost) * 100 : 0
  const overstatementPctPoints = cpiInflationPct - actualInflationPct

  return {
    baseCost,
    fixedBasketCost,
    actualBasketCost,
    cpiInflationPct,
    actualInflationPct,
    overstatementPctPoints,
    actualAppleQty,
    actualPearQty
  }
}

export interface BiasCompoundingResult {
  trueBenefitAfterYears: number
  cpiBenefitAfterYears: number
  extraAnnualSpend: number
  extraPct: number
}

/**
 * Shows how a small annual CPI upward bias compounds in indexed benefits over T years.
 */
export function computeBiasCompounding(
  initialAnnualBenefit: number,
  trueInflationPct: number,
  biasPctPoints: number,
  years: number
): BiasCompoundingResult {
  const trueRate = trueInflationPct / 100
  const cpiRate = (trueInflationPct + biasPctPoints) / 100
  const trueBenefitAfterYears = initialAnnualBenefit * Math.pow(1 + trueRate, years)
  const cpiBenefitAfterYears = initialAnnualBenefit * Math.pow(1 + cpiRate, years)
  const extraAnnualSpend = cpiBenefitAfterYears - trueBenefitAfterYears
  const extraPct = trueBenefitAfterYears > 0 ? (extraAnnualSpend / trueBenefitAfterYears) * 100 : 0
  return {
    trueBenefitAfterYears,
    cpiBenefitAfterYears,
    extraAnnualSpend,
    extraPct
  }
}

export interface TwoGoodDeflatorInput {
  q1Base: number
  p1Base: number
  q2Base: number
  p2Base: number
  q1Curr: number
  p1Curr: number
  q2Curr: number
  p2Curr: number
}

export interface CpiVsDeflatorResult {
  cpiBaseCost: number
  cpiCurrCost: number
  cpiIndexCurr: number
  cpiInflationPct: number
  nominalGdpBase: number
  nominalGdpCurr: number
  realGdpCurr: number
  gdpDeflatorCurr: number
  gdpDeflatorInflationPct: number
  divergencePctPoints: number
}

/**
 * Compares CPI (fixed base-year basket) vs. GDP Deflator (current-year output basket)
 * for a 2-good economy (e.g., Karaoke machines & CDs).
 */
export function computeCpiVsGdpDeflator(input: TwoGoodDeflatorInput): CpiVsDeflatorResult {
  const cpiBaseCost = input.q1Base * input.p1Base + input.q2Base * input.p2Base
  const cpiCurrCost = input.q1Base * input.p1Curr + input.q2Base * input.p2Curr
  const cpiIndexCurr = cpiBaseCost > 0 ? (cpiCurrCost / cpiBaseCost) * 100 : 100
  const cpiInflationPct = cpiIndexCurr - 100

  const nominalGdpBase = cpiBaseCost
  const nominalGdpCurr = input.q1Curr * input.p1Curr + input.q2Curr * input.p2Curr
  const realGdpCurr = input.q1Curr * input.p1Base + input.q2Curr * input.p2Base
  const gdpDeflatorCurr = realGdpCurr > 0 ? (nominalGdpCurr / realGdpCurr) * 100 : 100
  const gdpDeflatorInflationPct = gdpDeflatorCurr - 100

  return {
    cpiBaseCost,
    cpiCurrCost,
    cpiIndexCurr,
    cpiInflationPct,
    nominalGdpBase,
    nominalGdpCurr,
    realGdpCurr,
    gdpDeflatorCurr,
    gdpDeflatorInflationPct,
    divergencePctPoints: cpiInflationPct - gdpDeflatorInflationPct
  }
}

export interface HistoricalInflationPoint {
  year: number
  cpiInflation: number
  gdpDeflatorInflation: number
  note?: string
}

/**
 * Representative U.S. annual inflation data (1965-2012) comparing CPI and GDP deflator.
 */
export const HISTORICAL_INFLATION_SERIES: HistoricalInflationPoint[] = [
  { year: 1965, cpiInflation: 1.6, gdpDeflatorInflation: 1.8 },
  { year: 1968, cpiInflation: 4.2, gdpDeflatorInflation: 4.3 },
  { year: 1970, cpiInflation: 5.7, gdpDeflatorInflation: 5.3 },
  { year: 1972, cpiInflation: 3.2, gdpDeflatorInflation: 4.3 },
  { year: 1974, cpiInflation: 11.0, gdpDeflatorInflation: 9.0, note: '第一次石油危機推升進口能源價格，CPI 漲幅高於 GDP 平減指數' },
  { year: 1976, cpiInflation: 5.8, gdpDeflatorInflation: 5.5 },
  { year: 1979, cpiInflation: 11.3, gdpDeflatorInflation: 8.3, note: '第二次石油危機爆發，油價翻倍使 CPI 明顯拉開差距' },
  { year: 1980, cpiInflation: 13.5, gdpDeflatorInflation: 9.1, note: 'CPI 通膨衝上 13.5% 高峰，遠超 GDP 平減指數的 9.1%' },
  { year: 1983, cpiInflation: 3.2, gdpDeflatorInflation: 3.9 },
  { year: 1986, cpiInflation: 1.9, gdpDeflatorInflation: 2.0 },
  { year: 1990, cpiInflation: 5.4, gdpDeflatorInflation: 3.7, note: '波斯灣危機帶動油價短暫走高，CPI 略高於 GDP 平減指數' },
  { year: 1995, cpiInflation: 2.8, gdpDeflatorInflation: 2.1 },
  { year: 2000, cpiInflation: 3.4, gdpDeflatorInflation: 2.3 },
  { year: 2005, cpiInflation: 3.4, gdpDeflatorInflation: 3.2 },
  { year: 2008, cpiInflation: 3.8, gdpDeflatorInflation: 1.9 },
  { year: 2009, cpiInflation: -0.4, gdpDeflatorInflation: 0.8, note: '金融海嘯期間油價暴跌，CPI 短暫出現負通膨（通縮）' },
  { year: 2011, cpiInflation: 3.2, gdpDeflatorInflation: 2.1 },
  { year: 2012, cpiInflation: 2.1, gdpDeflatorInflation: 1.8 }
]

export interface PurchasingPowerResult {
  equivalentToday: number
  priceMultiplier: number
  cumulativeInflationPct: number
}

/**
 * Converts a dollar figure from a past year into today's dollars using CPI ratio.
 */
export function convertDollarsAcrossTime(
  pastAmount: number,
  pastCpi: number,
  currentCpi: number
): PurchasingPowerResult {
  const safePastCpi = Math.max(0.01, pastCpi)
  const safeCurrentCpi = Math.max(0.01, currentCpi)
  const priceMultiplier = safeCurrentCpi / safePastCpi
  const equivalentToday = pastAmount * priceMultiplier
  const cumulativeInflationPct = (priceMultiplier - 1) * 100
  return {
    equivalentToday,
    priceMultiplier,
    cumulativeInflationPct
  }
}

/**
 * Computes how many minutes of work are needed to buy an item given its price and hourly wage.
 */
export function computeWorkMinutesForGood(price: number, hourlyWage: number): number {
  if (hourlyWage <= 0) return 0
  return (price / hourlyWage) * 60
}

export interface MovieBoxOfficeItem {
  id: string
  titleZh: string
  titleEn: string
  year: number
  nominalMillions: number
  realMillions: number
  nominalRank: number
  realRank: number
}

export const HOLLYWOOD_BOX_OFFICE: MovieBoxOfficeItem[] = [
  {
    id: 'gone-with-the-wind',
    titleZh: '亂世佳人',
    titleEn: 'Gone with the Wind',
    year: 1939,
    nominalMillions: 199,
    realMillions: 1604,
    nominalRank: 100,
    realRank: 1
  },
  {
    id: 'star-wars',
    titleZh: '星際大戰',
    titleEn: 'Star Wars',
    year: 1977,
    nominalMillions: 461,
    realMillions: 1414,
    nominalRank: 6,
    realRank: 2
  },
  {
    id: 'sound-of-music',
    titleZh: '真善美',
    titleEn: 'The Sound of Music',
    year: 1965,
    nominalMillions: 159,
    realMillions: 1131,
    nominalRank: 150,
    realRank: 3
  },
  {
    id: 'titanic',
    titleZh: '鐵達尼號',
    titleEn: 'Titanic',
    year: 1997,
    nominalMillions: 659,
    realMillions: 1076,
    nominalRank: 2,
    realRank: 5
  },
  {
    id: 'avatar',
    titleZh: '阿凡達',
    titleEn: 'Avatar',
    year: 2009,
    nominalMillions: 761,
    realMillions: 774,
    nominalRank: 1,
    realRank: 14
  },
  {
    id: 'avengers',
    titleZh: '復仇者聯盟',
    titleEn: "Marvel's The Avengers",
    year: 2012,
    nominalMillions: 623,
    realMillions: 623,
    nominalRank: 3,
    realRank: 28
  }
]

export interface ColaResult {
  newNominalWage: number
  newRealWage: number
  nominalChangePct: number
  realChangePct: number
}

/**
 * Simulates partial or complete Cost-of-Living Allowance (COLA) wage indexation.
 */
export function computeColaIndexation(
  baseWage: number,
  inflationPct: number,
  indexationSharePct: number
): ColaResult {
  const clampedShare = Math.min(100, Math.max(0, indexationSharePct)) / 100
  const nominalChangePct = inflationPct * clampedShare
  const newNominalWage = baseWage * (1 + nominalChangePct / 100)
  const priceLevelRatio = 1 + inflationPct / 100
  const newRealWage = priceLevelRatio > 0 ? newNominalWage / priceLevelRatio : 0
  const realChangePct = baseWage > 0 ? ((newRealWage - baseWage) / baseWage) * 100 : 0
  return {
    newNominalWage,
    newRealWage,
    nominalChangePct,
    realChangePct
  }
}

export interface InterestRateOutcome {
  finalNominalDollars: number
  interestEarnedDollars: number
  itemPriceEnd: number
  unitsStart: number
  unitsEnd: number
  approxRealRatePct: number
  exactRealRatePct: number
  regime: 'deflation' | 'positive-real' | 'zero-real' | 'negative-real'
}

/**
 * Computes Sally Saver's nominal vs. real purchasing power (in DVDs) after one year.
 */
export function computeInterestRateOutcome(
  deposit: number,
  nominalRatePct: number,
  inflationPct: number,
  itemPriceStart = 10
): InterestRateOutcome {
  const finalNominalDollars = deposit * (1 + nominalRatePct / 100)
  const interestEarnedDollars = finalNominalDollars - deposit
  const itemPriceEnd = Math.max(0.01, itemPriceStart * (1 + inflationPct / 100))
  const unitsStart = itemPriceStart > 0 ? deposit / itemPriceStart : 0
  const unitsEnd = finalNominalDollars / itemPriceEnd
  const approxRealRatePct = nominalRatePct - inflationPct
  const exactRealRatePct = ((1 + nominalRatePct / 100) / (1 + inflationPct / 100) - 1) * 100

  let regime: InterestRateOutcome['regime'] = 'positive-real'
  if (inflationPct < 0) {
    regime = 'deflation'
  } else if (Math.abs(approxRealRatePct) < 0.05) {
    regime = 'zero-real'
  } else if (approxRealRatePct < 0) {
    regime = 'negative-real'
  }

  return {
    finalNominalDollars,
    interestEarnedDollars,
    itemPriceEnd,
    unitsStart,
    unitsEnd,
    approxRealRatePct,
    exactRealRatePct,
    regime
  }
}

export interface LoanRedistributionResult {
  expectedRealRatePct: number
  actualRealRatePct: number
  unexpectedInflationPct: number
  winner: 'borrower' | 'lender' | 'neutral'
  annualRealTransferDollars: number
}

/**
 * Evaluates how unexpected inflation redistributes real wealth between borrower and lender.
 */
export function computeLoanRedistribution(
  loanPrincipal: number,
  nominalRatePct: number,
  expectedInflationPct: number,
  actualInflationPct: number
): LoanRedistributionResult {
  const expectedRealRatePct = nominalRatePct - expectedInflationPct
  const actualRealRatePct = nominalRatePct - actualInflationPct
  const unexpectedInflationPct = actualInflationPct - expectedInflationPct
  const annualRealTransferDollars = Math.abs(unexpectedInflationPct / 100) * loanPrincipal

  let winner: LoanRedistributionResult['winner'] = 'neutral'
  if (unexpectedInflationPct > 0.05) {
    winner = 'borrower'
  } else if (unexpectedInflationPct < -0.05) {
    winner = 'lender'
  }

  return {
    expectedRealRatePct,
    actualRealRatePct,
    unexpectedInflationPct,
    winner,
    annualRealTransferDollars
  }
}

export interface HistoricalInterestPoint {
  year: number
  nominalRate: number
  realRate: number
  note?: string
}

/**
 * Representative U.S. 3-month Treasury bill nominal vs. CPI-adjusted real interest rates (1965-2012).
 */
export const HISTORICAL_INTEREST_SERIES: HistoricalInterestPoint[] = [
  { year: 1965, nominalRate: 4.0, realRate: 2.4 },
  { year: 1968, nominalRate: 5.3, realRate: 1.1 },
  { year: 1970, nominalRate: 6.4, realRate: 0.7 },
  { year: 1974, nominalRate: 7.9, realRate: -3.1, note: '高通膨吞噬存款，實質利率跌至 -3.1% 負值' },
  { year: 1975, nominalRate: 5.8, realRate: -3.3, note: '1970 年代中期名目利率看似不低，實質購買力卻在縮水' },
  { year: 1979, nominalRate: 10.0, realRate: -1.3 },
  { year: 1980, nominalRate: 11.5, realRate: -2.0, note: '通膨高達 13.5%，即便雙位數名目利率仍為負實質利率' },
  { year: 1981, nominalRate: 14.0, realRate: 3.7, note: '央行強力升息抗通膨，名目利率衝上 14% 歷史高點' },
  { year: 1984, nominalRate: 9.5, realRate: 5.2, note: '通膨迅速回落，實質利率躍升至 5% 以上' },
  { year: 1989, nominalRate: 8.1, realRate: 3.3 },
  { year: 1993, nominalRate: 3.0, realRate: 0.0 },
  { year: 1998, nominalRate: 4.8, realRate: 3.2, note: '1990 年代末低通膨環境，較低的名目利率反而帶來較高的實質報酬' },
  { year: 2000, nominalRate: 5.8, realRate: 2.4 },
  { year: 2004, nominalRate: 1.4, realRate: -1.3 },
  { year: 2007, nominalRate: 4.4, realRate: 1.6 },
  { year: 2009, nominalRate: 0.2, realRate: 0.6, note: '2009 年短暫通縮，出現「實質利率高於名目利率」的罕見現象' },
  { year: 2011, nominalRate: 0.1, realRate: -3.1, note: '零利率政策下，溫和通膨即導致負實質利率' },
  { year: 2012, nominalRate: 0.1, realRate: -2.0 }
]

export function formatCh24Currency(value: number, decimals = 0): string {
  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })}`
}

export function formatCh24SignedPct(value: number, decimals = 1): string {
  const sign = value > 0.005 ? '+' : ''
  return `${sign}${value.toFixed(decimals)}%`
}
