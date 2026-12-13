export type CreditTier = 'treasury' | 'investment_grade' | 'high_yield'

export interface BondYieldInput {
  termYears: number
  isPerpetuity?: boolean
  creditTier: CreditTier
  taxExempt: boolean
  marginalTaxRatePct?: number
}

export interface BondYieldResult {
  baseRatePct: number
  termPremiumPct: number
  creditPremiumPct: number
  taxDiscountPct: number
  nominalYieldPct: number
  afterTaxYieldPct: number
}

export function computeBondYield(input: BondYieldInput): BondYieldResult {
  const baseRatePct = 2.0
  const termPremiumPct = input.isPerpetuity
    ? 2.2
    : Number((Math.min(30, Math.max(0.5, input.termYears)) * 0.06).toFixed(2))

  const creditPremiumMap: Record<CreditTier, number> = {
    treasury: 0,
    investment_grade: 1.4,
    high_yield: 5.2
  }
  const creditPremiumPct = creditPremiumMap[input.creditTier]

  const preTaxRate = baseRatePct + termPremiumPct + creditPremiumPct
  const marginalTaxRate = (input.marginalTaxRatePct ?? 25) / 100
  const taxDiscountPct = input.taxExempt
    ? Number((preTaxRate * marginalTaxRate * 0.8).toFixed(2))
    : 0

  const nominalYieldPct = Number(Math.max(0.5, preTaxRate - taxDiscountPct).toFixed(2))
  const afterTaxYieldPct = input.taxExempt
    ? nominalYieldPct
    : Number((nominalYieldPct * (1 - marginalTaxRate)).toFixed(2))

  return {
    baseRatePct,
    termPremiumPct,
    creditPremiumPct,
    taxDiscountPct,
    nominalYieldPct,
    afterTaxYieldPct
  }
}

export interface StockMetricsResult {
  price: number
  eps: number
  dividend: number
  peRatio: number
  dividendYieldPct: number
  payoutRatioPct: number
  retainedEarningsPerShare: number
  valuationLabel: '高於歷史均值（市場預期成長或偏貴）' | '接近歷史常態水準' | '低於歷史均值（市場偏保守或被低估）'
}

export function computeStockMetrics(
  price: number,
  eps: number,
  dividend: number
): StockMetricsResult {
  const safePrice = Math.max(1, price)
  const safeEps = Math.max(0.1, eps)
  const safeDividend = Math.max(0, Math.min(dividend, safeEps))

  const peRatio = Number((safePrice / safeEps).toFixed(1))
  const dividendYieldPct = Number(((safeDividend / safePrice) * 100).toFixed(2))
  const payoutRatioPct = Number(((safeDividend / safeEps) * 100).toFixed(1))
  const retainedEarningsPerShare = Number((safeEps - safeDividend).toFixed(2))

  let valuationLabel: StockMetricsResult['valuationLabel'] = '接近歷史常態水準'
  if (peRatio > 18) {
    valuationLabel = '高於歷史均值（市場預期成長或偏貴）'
  } else if (peRatio < 12) {
    valuationLabel = '低於歷史均值（市場偏保守或被低估）'
  }

  return {
    price: safePrice,
    eps: safeEps,
    dividend: safeDividend,
    peRatio,
    dividendYieldPct,
    payoutRatioPct,
    retainedEarningsPerShare,
    valuationLabel
  }
}

export interface FundGrowthPoint {
  year: number
  activeValue: number
  indexValue: number
  feeGap: number
}

export interface FundGrowthSummary {
  series: FundGrowthPoint[]
  finalActive: number
  finalIndex: number
  totalFeeGap: number
}

export function computeFundGrowthSeries(
  initialAmount: number,
  grossReturnPct: number,
  activeFeePct: number,
  indexFeePct: number,
  years: number
): FundGrowthSummary {
  const series: FundGrowthPoint[] = []
  const activeNet = (grossReturnPct - activeFeePct) / 100
  const indexNet = (grossReturnPct - indexFeePct) / 100

  for (let y = 0; y <= years; y++) {
    const activeValue = Math.round(initialAmount * Math.pow(1 + activeNet, y))
    const indexValue = Math.round(initialAmount * Math.pow(1 + indexNet, y))
    series.push({
      year: y,
      activeValue,
      indexValue,
      feeGap: indexValue - activeValue
    })
  }

  const last = series[series.length - 1]
  return {
    series,
    finalActive: last?.activeValue ?? initialAmount,
    finalIndex: last?.indexValue ?? initialAmount,
    totalFeeGap: last?.feeGap ?? 0
  }
}

export interface ClosedEconomyAccounts {
  Y: number
  C: number
  T: number
  G: number
  privateSaving: number
  publicSaving: number
  nationalSaving: number
  investment: number
  budgetStatus: 'surplus' | 'deficit' | 'balanced'
  savingRatePct: number
}

export function computeClosedEconomyAccounts(
  Y: number,
  C: number,
  T: number,
  G: number
): ClosedEconomyAccounts {
  const privateSaving = Y - T - C
  const publicSaving = T - G
  const nationalSaving = Y - C - G
  const investment = nationalSaving

  let budgetStatus: ClosedEconomyAccounts['budgetStatus'] = 'balanced'
  if (publicSaving > 0) budgetStatus = 'surplus'
  else if (publicSaving < 0) budgetStatus = 'deficit'

  const savingRatePct = Y > 0 ? Number(((nationalSaving / Y) * 100).toFixed(1)) : 0

  return {
    Y,
    C,
    T,
    G,
    privateSaving,
    publicSaving,
    nationalSaving,
    investment,
    budgetStatus,
    savingRatePct
  }
}

export interface FunlandiaSolution extends ClosedEconomyAccounts {
  equilibriumRealRatePct: number
}

export function solveClosedEconomyEquilibriumRate(
  Y: number,
  C: number,
  T: number,
  G: number,
  invIntercept: number,
  invSlope: number
): FunlandiaSolution {
  const accounts = computeClosedEconomyAccounts(Y, C, T, G)
  // I = invIntercept - invSlope * r, and S = I => r = (invIntercept - S) / invSlope
  const equilibriumRealRatePct = Number(((invIntercept - accounts.nationalSaving) / invSlope).toFixed(2))
  return {
    ...accounts,
    equilibriumRealRatePct
  }
}

export function computeRealInterestRate(nominalRatePct: number, inflationRatePct: number): number {
  return Number((nominalRatePct - inflationRatePct).toFixed(2))
}

export interface LoanableFundsEquilibrium {
  equilibriumRatePct: number
  equilibriumQuantity: number
  baselineRatePct: number
  baselineQuantity: number
  rateChangePct: number
  quantityChange: number
  crowdingOutAmount: number
}

export const LF_BASE_SUPPLY_INTERCEPT = 200
export const LF_SUPPLY_SLOPE = 200 // dQ/dr = +200 billion per 1%
export const LF_BASE_DEMAND_INTERCEPT = 3200
export const LF_DEMAND_SLOPE = 400 // dQ/dr = -400 billion per 1%

export function loanableFundsSupplyQ(ratePct: number, supplyShift = 0): number {
  return LF_BASE_SUPPLY_INTERCEPT + LF_SUPPLY_SLOPE * ratePct + supplyShift
}

export function loanableFundsDemandQ(ratePct: number, demandShift = 0): number {
  return LF_BASE_DEMAND_INTERCEPT - LF_DEMAND_SLOPE * ratePct + demandShift
}

export function computeLoanableFundsEquilibrium(
  supplyShift = 0,
  demandShift = 0
): LoanableFundsEquilibrium {
  // 200 + 200r + supplyShift = 3200 - 400r + demandShift
  // 600r = 3000 + demandShift - supplyShift
  const baselineRatePct = 5
  const baselineQuantity = 1200

  const equilibriumRatePct = Number(
    ((LF_BASE_DEMAND_INTERCEPT - LF_BASE_SUPPLY_INTERCEPT + demandShift - supplyShift) /
      (LF_SUPPLY_SLOPE + LF_DEMAND_SLOPE)).toFixed(2)
  )
  const equilibriumQuantity = Number(
    loanableFundsSupplyQ(equilibriumRatePct, supplyShift).toFixed(1)
  )

  const rateChangePct = Number((equilibriumRatePct - baselineRatePct).toFixed(2))
  const quantityChange = Number((equilibriumQuantity - baselineQuantity).toFixed(1))
  const crowdingOutAmount =
    supplyShift < 0 && demandShift === 0
      ? Number(Math.max(0, baselineQuantity - equilibriumQuantity).toFixed(1))
      : 0

  return {
    equilibriumRatePct,
    equilibriumQuantity,
    baselineRatePct,
    baselineQuantity,
    rateChangePct,
    quantityChange,
    crowdingOutAmount
  }
}

export interface LoanableFundsDisequilibrium {
  ratePct: number
  quantitySupplied: number
  quantityDemanded: number
  gap: number
  status: 'equilibrium' | 'shortage' | 'surplus'
  pressureLabel: string
}

export function evaluateLoanableFundsAtRate(
  ratePct: number,
  supplyShift = 0,
  demandShift = 0
): LoanableFundsDisequilibrium {
  const qs = Number(loanableFundsSupplyQ(ratePct, supplyShift).toFixed(1))
  const qd = Number(loanableFundsDemandQ(ratePct, demandShift).toFixed(1))
  const gap = Number((qs - qd).toFixed(1))

  if (Math.abs(gap) < 1) {
    return {
      ratePct,
      quantitySupplied: qs,
      quantityDemanded: qd,
      gap: 0,
      status: 'equilibrium',
      pressureLabel: '供需平衡：儲蓄供給恰好等於投資需求，利率維持穩定。'
    }
  }
  if (gap < 0) {
    return {
      ratePct,
      quantitySupplied: qs,
      quantityDemanded: qd,
      gap: Math.abs(gap),
      status: 'shortage',
      pressureLabel: '資金短缺（需求大於供給）：放款人提高利率，鼓勵更多儲蓄並抑制部分投資需求。'
    }
  }
  return {
    ratePct,
    quantitySupplied: qs,
    quantityDemanded: qd,
    gap,
    status: 'surplus',
    pressureLabel: '資金剩餘（供給大於需求）：放款人競爭稀缺的借款者，壓低利率直到市場出清。'
  }
}

export interface TaxedSavingCompoundingResult {
  principal: number
  years: number
  preTaxRatePct: number
  taxRatePct: number
  afterTaxRatePct: number
  untaxedFinalValue: number
  taxedFinalValue: number
  wealthLostToTax: number
  series: { year: number; untaxed: number; taxed: number }[]
}

export function computeTaxedSavingCompounding(
  principal = 1000,
  preTaxRatePct = 9,
  taxRatePct = 33,
  years = 30
): TaxedSavingCompoundingResult {
  const afterTaxRatePct = Number((preTaxRatePct * (1 - taxRatePct / 100)).toFixed(2))
  const series: { year: number; untaxed: number; taxed: number }[] = []

  for (let y = 0; y <= years; y++) {
    const untaxed = Math.round(principal * Math.pow(1 + preTaxRatePct / 100, y))
    const taxed = Math.round(principal * Math.pow(1 + afterTaxRatePct / 100, y))
    series.push({ year: y, untaxed, taxed })
  }

  const last = series[series.length - 1]
  const untaxedFinalValue = last?.untaxed ?? principal
  const taxedFinalValue = last?.taxed ?? principal

  return {
    principal,
    years,
    preTaxRatePct,
    taxRatePct,
    afterTaxRatePct,
    untaxedFinalValue,
    taxedFinalValue,
    wealthLostToTax: untaxedFinalValue - taxedFinalValue,
    series
  }
}

export interface StudentParticipantOutcome {
  id: 'harry' | 'ron' | 'hermione'
  name: string
  projectReturnPct: number
  autarkyFinalWealth: number
  role: 'lender' | 'borrower' | 'self-funded'
  marketFinalWealth: number
  gainFromMarket: number
}

export interface StudentLoanMarketResult {
  ratePct: number
  quantitySupplied: number
  quantityDemanded: number
  status: 'equilibrium' | 'shortage' | 'surplus'
  students: StudentParticipantOutcome[]
  totalAutarkyWealth: number
  totalMarketWealth: number
  totalGain: number
}

const STUDENTS_BASE = [
  { id: 'harry' as const, name: '哈利 (Harry)', projectReturnPct: 5 },
  { id: 'ron' as const, name: '榮恩 (Ron)', projectReturnPct: 8 },
  { id: 'hermione' as const, name: '妙麗 (Hermione)', projectReturnPct: 20 }
]

export function computeStudentLoanMarket(ratePct: number): StudentLoanMarketResult {
  const savingEach = 1000
  const maxProjectEach = 2000

  let quantitySupplied = 0
  let quantityDemanded = 0

  const students: StudentParticipantOutcome[] = STUDENTS_BASE.map((s) => {
    const autarkyFinalWealth = Math.round(savingEach * (1 + s.projectReturnPct / 100))

    if (ratePct > s.projectReturnPct) {
      // Lends $1,000
      quantitySupplied += savingEach
      const marketFinalWealth = Math.round(savingEach * (1 + ratePct / 100))
      return {
        ...s,
        autarkyFinalWealth,
        role: 'lender',
        marketFinalWealth,
        gainFromMarket: marketFinalWealth - autarkyFinalWealth
      }
    }

    if (ratePct < s.projectReturnPct) {
      // Borrows $1,000 and invests $2,000
      quantityDemanded += savingEach
      const projectPayoff = maxProjectEach * (1 + s.projectReturnPct / 100)
      const loanRepayment = savingEach * (1 + ratePct / 100)
      const marketFinalWealth = Math.round(projectPayoff - loanRepayment)
      return {
        ...s,
        autarkyFinalWealth,
        role: 'borrower',
        marketFinalWealth,
        gainFromMarket: marketFinalWealth - autarkyFinalWealth
      }
    }

    // Indifferent at r == projectReturnPct: invests own $1,000
    return {
      ...s,
      autarkyFinalWealth,
      role: 'self-funded',
      marketFinalWealth: autarkyFinalWealth,
      gainFromMarket: 0
    }
  })

  let status: StudentLoanMarketResult['status'] = 'equilibrium'
  if (quantitySupplied < quantityDemanded) status = 'shortage'
  else if (quantitySupplied > quantityDemanded) status = 'surplus'

  const totalAutarkyWealth = students.reduce((sum, s) => sum + s.autarkyFinalWealth, 0)
  const totalMarketWealth = students.reduce((sum, s) => sum + s.marketFinalWealth, 0)

  return {
    ratePct,
    quantitySupplied,
    quantityDemanded,
    status,
    students,
    totalAutarkyWealth,
    totalMarketWealth,
    totalGain: totalMarketWealth - totalAutarkyWealth
  }
}

export interface DebtHistoryPoint {
  year: number
  debtToGdpPct: number
}

export interface DebtMilestone {
  id: string
  year: number
  label: string
  debtToGdpPct: number
  category: 'war' | 'peace' | 'policy' | 'crisis'
  summary: string
  lesson: string
}

export const US_DEBT_HISTORY_POINTS: DebtHistoryPoint[] = [
  { year: 1790, debtToGdpPct: 42 },
  { year: 1800, debtToGdpPct: 20 },
  { year: 1815, debtToGdpPct: 14 },
  { year: 1836, debtToGdpPct: 0 },
  { year: 1860, debtToGdpPct: 2 },
  { year: 1865, debtToGdpPct: 34 },
  { year: 1880, debtToGdpPct: 18 },
  { year: 1900, debtToGdpPct: 7 },
  { year: 1914, debtToGdpPct: 3 },
  { year: 1919, debtToGdpPct: 32 },
  { year: 1929, debtToGdpPct: 16 },
  { year: 1933, debtToGdpPct: 42 },
  { year: 1940, debtToGdpPct: 44 },
  { year: 1945, debtToGdpPct: 107 },
  { year: 1955, debtToGdpPct: 56 },
  { year: 1965, debtToGdpPct: 38 },
  { year: 1974, debtToGdpPct: 24 },
  { year: 1980, debtToGdpPct: 26 },
  { year: 1993, debtToGdpPct: 50 },
  { year: 2001, debtToGdpPct: 33 },
  { year: 2007, debtToGdpPct: 36 },
  { year: 2012, debtToGdpPct: 70 }
]

export const US_DEBT_MILESTONES: DebtMilestone[] = [
  {
    id: 'rev-war',
    year: 1790,
    label: '獨立戰爭後',
    debtToGdpPct: 42,
    category: 'war',
    summary: '美國建國初期承接了獨立戰爭累積的龐大軍費債務，債務占 GDP 比率超過 40%。',
    lesson: '戰時透過舉債而非暴增稅率籌資，能避免經濟效率劇烈扭曲。'
  },
  {
    id: 'zero-debt',
    year: 1836,
    label: '零負債低點',
    debtToGdpPct: 0,
    category: 'peace',
    summary: '和平時期經濟成長加上財政盈餘，使聯邦政府債務在 1836 年一度歸零。',
    lesson: '長期和平與預算盈餘可有效償還國債，降低債務占 GDP 比率。'
  },
  {
    id: 'civil-war',
    year: 1865,
    label: '南北戰爭',
    debtToGdpPct: 34,
    category: 'war',
    summary: '南北戰爭期間國防支出暴增，國債比率由不到 2% 急升至約 34%，戰後再次逐步回落。',
    lesson: '歷史上戰爭是國債比率急劇攀升的最主要原因。'
  },
  {
    id: 'ww1',
    year: 1919,
    label: '第一次世界大戰',
    debtToGdpPct: 32,
    category: 'war',
    summary: '一戰爆發使債務比率從低檔躍升至 32%，戰後 1920 年代繁榮期迅速下降。',
    lesson: '戰爭結束、軍費縮減後，經濟成長會帶動稅基擴大並稀釋債務比率。'
  },
  {
    id: 'ww2',
    year: 1945,
    label: '第二次世界大戰高峰',
    debtToGdpPct: 107,
    category: 'war',
    summary: '二戰全面動員推升聯邦債務占 GDP 比率創下 107% 歷史新高，戰後隨經濟成長逐步降至 1970 年代低點。',
    lesson: '舉債支應戰爭也把部分國防成本分攤給同樣受惠於和平的未來世代。'
  },
  {
    id: 'reagan-1980s',
    year: 1993,
    label: '1980 年代和平時期赤字',
    debtToGdpPct: 50,
    category: 'policy',
    summary: '1980 年代大幅減稅，但政治上難以同步削減支出，使國債比率在和平時期從 1980 年的 26% 攀升至 1993 年的 50%。',
    lesson: '和平時期持續赤字會降低國民儲蓄，引發對長期經濟成長的憂慮。'
  },
  {
    id: 'surplus-1990s',
    year: 2001,
    label: '1990 年代財政盈餘',
    debtToGdpPct: 33,
    category: 'peace',
    summary: '縮減赤字法案搭配 1990 年代末期景氣繁榮帶來豐沛稅收，聯邦預算由赤字轉盈餘，債務比率顯著下降。',
    lesson: '財政紀律與經濟擴張能雙重改善政府債務體質。'
  },
  {
    id: 'crisis-2008',
    year: 2012,
    label: '2008 金融海嘯與衰退',
    debtToGdpPct: 70,
    category: 'crisis',
    summary: '2008 年金融危機引發深度衰退，稅收自動減少加上紓困與刺激方案，使 2009–2012 年預算赤字平均達 GDP 的 9%，債務比率再度急升。',
    lesson: '嚴重衰退會同時透過自動穩定機制與反景氣政策大幅推升赤字。'
  }
]
