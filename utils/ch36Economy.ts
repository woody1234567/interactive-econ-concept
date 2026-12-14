// Pure TypeScript economic models & data for Chapter 36: Six Debates over Macroeconomic Policy

export type StabilizationMode = 'passive' | 'monetary' | 'fiscal' | 'custom'

export interface StabilizationPoint {
  month: number
  naturalGap: number
  policyEffect: number
  netGap: number
}

export interface StabilizationResult {
  points: StabilizationPoint[]
  naturalRms: number
  netRms: number
  volatilityChangePct: number
  verdict: 'stabilized' | 'neutral' | 'destabilized'
}

/**
 * Simulates a 36-month business cycle output gap with optional counter-cyclical policy and implementation lag.
 * Period T = 32 months so a 0–3 month lag stabilizes, 6-month monetary lag has mixed/modest effect,
 * and 12–18 month legislative fiscal lag arrives during recovery and amplifies fluctuations.
 */
export function simulateStabilizationWave(params: {
  lagMonths: number
  strength: number
  amplitude?: number
  horizonMonths?: number
  periodMonths?: number
}): StabilizationResult {
  const amplitude = params.amplitude ?? 4.0
  const horizonMonths = params.horizonMonths ?? 36
  const periodMonths = params.periodMonths ?? 32
  const lagMonths = Math.max(0, Math.round(params.lagMonths))
  const strength = Math.max(0, Math.min(1.2, params.strength))

  const naturalAt = (m: number) => -amplitude * Math.sin((2 * Math.PI * m) / periodMonths)

  const points: StabilizationPoint[] = []
  let sumNatSq = 0
  let sumNetSq = 0

  for (let month = 0; month <= horizonMonths; month++) {
    const naturalGap = naturalAt(month)
    const policyEffect =
      strength === 0 || month < lagMonths ? 0 : -strength * naturalAt(month - lagMonths)
    const netGap = naturalGap + policyEffect

    sumNatSq += naturalGap * naturalGap
    sumNetSq += netGap * netGap

    points.push({
      month,
      naturalGap: Number(naturalGap.toFixed(2)),
      policyEffect: Number(policyEffect.toFixed(2)),
      netGap: Number(netGap.toFixed(2))
    })
  }

  const count = points.length
  const naturalRms = Math.sqrt(sumNatSq / count)
  const netRms = Math.sqrt(sumNetSq / count)
  const volatilityChangePct =
    naturalRms > 0 ? ((netRms - naturalRms) / naturalRms) * 100 : 0

  let verdict: 'stabilized' | 'neutral' | 'destabilized' = 'neutral'
  if (volatilityChangePct <= -5) verdict = 'stabilized'
  else if (volatilityChangePct >= 5) verdict = 'destabilized'

  return {
    points,
    naturalRms: Number(naturalRms.toFixed(2)),
    netRms: Number(netRms.toFixed(2)),
    volatilityChangePct: Number(volatilityChangePct.toFixed(1)),
    verdict
  }
}

// ---------------------------------------------------------------------------
// Debate 2: Government Spending Hikes vs. Tax Cuts
// ---------------------------------------------------------------------------

export const BENCHMARK_SPENDING_MULTIPLIER = 1.59
export const BENCHMARK_TAX_CUT_MULTIPLIER = 0.99

export const HISTORICAL_DOWNTURNS = [
  {
    id: 'great-depression',
    label: '1930 年代大蕭條',
    gdpDropPct: 27,
    peakUnemploymentPct: 25
  },
  {
    id: 'great-recession',
    label: '2008–2009 金融海嘯衰退',
    gdpDropPct: 4,
    peakUnemploymentPct: 10
  }
] as const

export interface FiscalStimulusResult {
  spendingBillions: number
  taxCutBillions: number
  keynesianSpendingMultiplier: number
  keynesianTaxCutMultiplier: number
  effectiveSpendingMultiplier: number
  effectiveTaxCutMultiplier: number
  gdpFromSpending: number
  gdpFromTaxCuts: number
  totalGdpImpact: number
  bangPerDollar: number
  adShiftIndex: number
  asShiftIndex: number
  pricePressureIndex: number
}

export function simulateFiscalStimulus(params: {
  budgetBillions: number
  spendingSharePct: number
  mpc: number
  futureTaxDiscount: number
  supplySideBoost: number
}): FiscalStimulusResult {
  const budget = Math.max(0, params.budgetBillions)
  const share = Math.max(0, Math.min(100, params.spendingSharePct)) / 100
  const mpc = Math.max(0.1, Math.min(0.9, params.mpc))
  const discount = Math.max(0, Math.min(0.6, params.futureTaxDiscount))
  const supplyBoost = Math.max(0, Math.min(0.8, params.supplySideBoost))

  const spendingBillions = budget * share
  const taxCutBillions = budget * (1 - share)

  const keynesianSpendingMultiplier = 1 / (1 - mpc)
  const keynesianTaxCutMultiplier = mpc / (1 - mpc)

  const effectiveSpendingMultiplier = keynesianSpendingMultiplier * (1 - discount)
  const effectiveTaxCutMultiplier =
    keynesianTaxCutMultiplier * (1 - discount * 0.5) + supplyBoost

  const gdpFromSpending = spendingBillions * effectiveSpendingMultiplier
  const gdpFromTaxCuts = taxCutBillions * effectiveTaxCutMultiplier
  const totalGdpImpact = gdpFromSpending + gdpFromTaxCuts
  const bangPerDollar = budget > 0 ? totalGdpImpact / budget : 0

  // Normalized indices for AD-AS SVG visualization (0 to 100 scale)
  const adShiftIndex = Math.min(
    100,
    (gdpFromSpending + taxCutBillions * keynesianTaxCutMultiplier * (1 - discount * 0.5)) / 18
  )
  const asShiftIndex = Math.min(100, (taxCutBillions * supplyBoost) / 6)
  const pricePressureIndex = Number((adShiftIndex - asShiftIndex * 0.85).toFixed(1))

  return {
    spendingBillions: Number(spendingBillions.toFixed(1)),
    taxCutBillions: Number(taxCutBillions.toFixed(1)),
    keynesianSpendingMultiplier: Number(keynesianSpendingMultiplier.toFixed(2)),
    keynesianTaxCutMultiplier: Number(keynesianTaxCutMultiplier.toFixed(2)),
    effectiveSpendingMultiplier: Number(effectiveSpendingMultiplier.toFixed(2)),
    effectiveTaxCutMultiplier: Number(effectiveTaxCutMultiplier.toFixed(2)),
    gdpFromSpending: Number(gdpFromSpending.toFixed(1)),
    gdpFromTaxCuts: Number(gdpFromTaxCuts.toFixed(1)),
    totalGdpImpact: Number(totalGdpImpact.toFixed(1)),
    bangPerDollar: Number(bangPerDollar.toFixed(2)),
    adShiftIndex: Number(adShiftIndex.toFixed(1)),
    asShiftIndex: Number(asShiftIndex.toFixed(1)),
    pricePressureIndex
  }
}

// ---------------------------------------------------------------------------
// Debate 3: Monetary Policy by Rule vs. Discretion
// ---------------------------------------------------------------------------

export type TimeInconsistencyStage =
  | 'rule_credible'
  | 'discretion_surprise'
  | 'discretion_skeptical'
  | 'discretion_painful_disinflation'

export interface PhillipsStageOutcome {
  stage: TimeInconsistencyStage
  expectedInflationPct: number
  actualInflationPct: number
  unemploymentPct: number
  naturalUnemploymentPct: number
  title: string
  summary: string
}

export function simulatePhillipsTimeInconsistency(
  stage: TimeInconsistencyStage,
  naturalUnemploymentPct = 5.0
): PhillipsStageOutcome {
  // Short-run Phillips curve: pi = pi_e - 1.0 * (u - u_n)  =>  u = u_n - (pi - pi_e)
  switch (stage) {
    case 'rule_credible':
      return {
        stage,
        expectedInflationPct: 0,
        actualInflationPct: 0,
        unemploymentPct: naturalUnemploymentPct,
        naturalUnemploymentPct,
        title: '法定法則鎖定承諾（低通膨均衡）',
        summary:
          '央行受法律約束必須維持物價穩定，民眾相信宣告（預期通膨 0%），經濟在自然失業率 5% 下享受零通膨。'
      }
    case 'discretion_surprise':
      return {
        stage,
        expectedInflationPct: 0,
        actualInflationPct: 3,
        unemploymentPct: naturalUnemploymentPct - 3,
        naturalUnemploymentPct,
        title: '短期突襲：違背承諾壓低失業',
        summary:
          '民眾原本相信 0% 通膨宣告，央行卻趁機寬鬆把通膨推到 3%，短期內沿著原短期菲利浦曲線把失業率壓低至 2%。'
      }
    case 'discretion_skeptical':
      return {
        stage,
        expectedInflationPct: 3,
        actualInflationPct: 3,
        unemploymentPct: naturalUnemploymentPct,
        naturalUnemploymentPct,
        title: '時間不一致陷阱：高通膨卻沒換到低失業',
        summary:
          '民眾看穿央行的誘因，將通膨預期上調至 3%，短期菲利浦曲線整條上移；最後失業率回到 5%，卻平白多出 3% 通膨。'
      }
    case 'discretion_painful_disinflation':
      return {
        stage,
        expectedInflationPct: 3,
        actualInflationPct: 0,
        unemploymentPct: naturalUnemploymentPct + 3,
        naturalUnemploymentPct,
        title: '缺乏公信力的硬著陸',
        summary:
          '若民眾仍預期 3% 通膨，央行即使咬牙把通膨壓回 0%，也會被迫承受失業率飆升至 8% 的嚴重衰退。'
      }
  }
}

export function calculateFeedbackRuleMoneyGrowth(
  unemploymentRatePct: number,
  naturalUnemploymentPct = 5.0,
  baseGrowthPct = 3.0
): number {
  const gap = unemploymentRatePct - naturalUnemploymentPct
  return Number(Math.max(0, baseGrowthPct + gap).toFixed(2))
}

// ---------------------------------------------------------------------------
// Debate 4: Zero Inflation vs. Moderate Inflation
// ---------------------------------------------------------------------------

export interface DisinflationResult {
  inflationReductionPct: number
  rawOutputLossPct: number
  adjustedOutputLossPct: number
  annualOngoingBenefitPct: number
  breakEvenYears: number | null
}

export function simulateDisinflation(params: {
  initialInflationPct: number
  targetInflationPct: number
  sacrificeRatio: number
  credibilityDiscountPct: number
  annualInflationCostPerPct?: number
}): DisinflationResult {
  const reduction = Math.max(0, params.initialInflationPct - params.targetInflationPct)
  const sacrificeRatio = Math.max(0, params.sacrificeRatio)
  const credibilityDiscount = Math.max(0, Math.min(80, params.credibilityDiscountPct)) / 100
  const annualCostPerPct = params.annualInflationCostPerPct ?? 0.4

  const rawOutputLossPct = reduction * sacrificeRatio
  const adjustedOutputLossPct = rawOutputLossPct * (1 - credibilityDiscount)
  const annualOngoingBenefitPct = reduction * annualCostPerPct
  const breakEvenYears =
    annualOngoingBenefitPct > 0
      ? Number((adjustedOutputLossPct / annualOngoingBenefitPct).toFixed(1))
      : null

  return {
    inflationReductionPct: Number(reduction.toFixed(2)),
    rawOutputLossPct: Number(rawOutputLossPct.toFixed(1)),
    adjustedOutputLossPct: Number(adjustedOutputLossPct.toFixed(1)),
    annualOngoingBenefitPct: Number(annualOngoingBenefitPct.toFixed(2)),
    breakEvenYears
  }
}

export interface RealRateSpaceResult {
  nominalRatePct: number
  inflationPct: number
  realRatePct: number
  minAchievableRealRatePct: number
  canAchieveNegativeRealRate: boolean
  realWageAdjustmentWithFrozenNominalPct: number
}

export function calculateRealRateSpace(
  nominalRatePct: number,
  inflationPct: number
): RealRateSpaceResult {
  const nominal = Math.max(0, nominalRatePct)
  const inflation = Math.max(0, inflationPct)
  const realRatePct = nominal - inflation
  const minAchievableRealRatePct = inflation === 0 ? 0 : -inflation

  return {
    nominalRatePct: Number(nominal.toFixed(2)),
    inflationPct: Number(inflation.toFixed(2)),
    realRatePct: Number(realRatePct.toFixed(2)),
    minAchievableRealRatePct: Number(minAchievableRealRatePct.toFixed(2)),
    canAchieveNegativeRealRate: inflation > 0,
    realWageAdjustmentWithFrozenNominalPct: inflation === 0 ? 0 : Number((-inflation).toFixed(2))
  }
}

// ---------------------------------------------------------------------------
// Debate 5: Balanced Budget vs. Sustainable Deficits
// ---------------------------------------------------------------------------

export interface DebtYearPoint {
  year: number
  debtToGdpPct: number
}

export interface DebtSustainabilityResult {
  nominalGrowthPct: number
  stableDeficitToGdpPct: number
  steadyStateDebtToGdpPct: number | null
  finalDebtToGdpPct: number
  deltaDebtToGdpPct: number
  trajectory: DebtYearPoint[]
  status: 'shrinking' | 'stable' | 'rising' | 'explosive'
}

export function simulateDebtSustainability(params: {
  initialDebtToGdpPct: number
  realGrowthPct: number
  inflationPct: number
  deficitToGdpPct: number
  years?: number
}): DebtSustainabilityResult {
  const years = Math.max(1, Math.round(params.years ?? 20))
  const nominalGrowthPct = params.realGrowthPct + params.inflationPct
  const g = nominalGrowthPct / 100
  const b = params.deficitToGdpPct
  const d0 = Math.max(0, params.initialDebtToGdpPct)

  const trajectory: DebtYearPoint[] = [{ year: 0, debtToGdpPct: Number(d0.toFixed(1)) }]
  let current = d0

  for (let year = 1; year <= years; year++) {
    current = (current + b) / (1 + g)
    trajectory.push({
      year,
      debtToGdpPct: Number(current.toFixed(1))
    })
  }

  const stableDeficitToGdpPct = Number((d0 * g).toFixed(2))
  const steadyStateDebtToGdpPct = g > 0 ? Number((b / g).toFixed(1)) : null
  const finalDebtToGdpPct = trajectory[trajectory.length - 1]!.debtToGdpPct
  const deltaDebtToGdpPct = Number((finalDebtToGdpPct - d0).toFixed(1))

  let status: 'shrinking' | 'stable' | 'rising' | 'explosive' = 'stable'
  if (finalDebtToGdpPct >= 130 || deltaDebtToGdpPct >= 40) status = 'explosive'
  else if (deltaDebtToGdpPct > 2) status = 'rising'
  else if (deltaDebtToGdpPct < -2) status = 'shrinking'

  return {
    nominalGrowthPct: Number(nominalGrowthPct.toFixed(2)),
    stableDeficitToGdpPct,
    steadyStateDebtToGdpPct,
    finalDebtToGdpPct,
    deltaDebtToGdpPct,
    trajectory,
    status
  }
}

/**
 * Computes maximum sustainable annual deficit (in billions) that keeps Debt/GDP constant.
 * Example: $11.3T debt with 3% real growth + 2% inflation (= 5% nominal) => $565B/year.
 */
export function calculateSustainableDeficitBillions(
  debtTrillions: number,
  realGrowthPct: number,
  inflationPct: number
): number {
  const nominalRate = (realGrowthPct + inflationPct) / 100
  return Number((debtTrillions * 1000 * nominalRate).toFixed(1))
}

export function calculateDebtLifetimeShare(
  debtPerPerson: number,
  annualSalary: number,
  workingYears: number
): { lifetimeIncome: number; sharePct: number } {
  const lifetimeIncome = Math.max(1, annualSalary * workingYears)
  const sharePct = Number(((debtPerPerson / lifetimeIncome) * 100).toFixed(2))
  return { lifetimeIncome, sharePct }
}

// ---------------------------------------------------------------------------
// Debate 6: Tax Reform to Encourage Saving
// ---------------------------------------------------------------------------

export interface SavingYearPoint {
  year: number
  taxFreeValue: number
  taxedValue: number
}

export interface CompoundSavingTaxResult {
  effectiveTaxRatePct: number
  afterTaxReturnPct: number
  taxFreeFinal: number
  taxedFinal: number
  wealthLostToTax: number
  wealthLostPct: number
  series: SavingYearPoint[]
}

export function simulateCompoundSavingTax(params: {
  principal: number
  years: number
  preTaxReturnPct: number
  personalTaxRatePct: number
  corporateTaxRatePct?: number
}): CompoundSavingTaxResult {
  const principal = Math.max(0, params.principal)
  const years = Math.max(1, Math.round(params.years))
  const r = Math.max(0, params.preTaxReturnPct) / 100
  const tPersonal = Math.max(0, Math.min(90, params.personalTaxRatePct)) / 100
  const tCorp = Math.max(0, Math.min(90, params.corporateTaxRatePct ?? 0)) / 100

  const effectiveTaxRate = 1 - (1 - tCorp) * (1 - tPersonal)
  const afterTaxR = r * (1 - effectiveTaxRate)

  const series: SavingYearPoint[] = []
  for (let year = 0; year <= years; year++) {
    series.push({
      year,
      taxFreeValue: Number((principal * Math.pow(1 + r, year)).toFixed(2)),
      taxedValue: Number((principal * Math.pow(1 + afterTaxR, year)).toFixed(2))
    })
  }

  const taxFreeFinal = series[series.length - 1]!.taxFreeValue
  const taxedFinal = series[series.length - 1]!.taxedValue
  const wealthLostToTax = Number((taxFreeFinal - taxedFinal).toFixed(2))
  const wealthLostPct =
    taxFreeFinal > 0 ? Number(((wealthLostToTax / taxFreeFinal) * 100).toFixed(1)) : 0

  return {
    effectiveTaxRatePct: Number((effectiveTaxRate * 100).toFixed(1)),
    afterTaxReturnPct: Number((afterTaxR * 100).toFixed(2)),
    taxFreeFinal,
    taxedFinal,
    wealthLostToTax,
    wealthLostPct,
    series
  }
}

export interface NationalSavingEffectResult {
  privateSavingChange: number
  publicSavingChange: number
  nationalSavingChange: number
  backfired: boolean
}

export function simulateNationalSavingEffect(params: {
  substitutionEffect: number
  incomeEffect: number
  taxRevenueLoss: number
}): NationalSavingEffectResult {
  const privateSavingChange = Number((params.substitutionEffect - params.incomeEffect).toFixed(1))
  const publicSavingChange = Number((-Math.abs(params.taxRevenueLoss)).toFixed(1))
  const nationalSavingChange = Number((privateSavingChange + publicSavingChange).toFixed(1))

  return {
    privateSavingChange,
    publicSavingChange,
    nationalSavingChange,
    backfired: nationalSavingChange < 0
  }
}

// ---------------------------------------------------------------------------
// Assessment Data (Debate Compass, Flashcards, Quiz, Problems)
// ---------------------------------------------------------------------------

export interface DebateCompassItem {
  id: string
  topic: string
  proLabel: string
  conLabel: string
  tradeOff: string
}

export const CH36_DEBATE_COMPASS: DebateCompassItem[] = [
  {
    id: 'd1',
    topic: '1. 景氣穩定政策',
    proLabel: '積極干預（逆風而行）',
    conLabel: '順其自然（切勿傷害）',
    tradeOff: '減少衰退浪費 vs. 避免政策時滯與誤判放大波動'
  },
  {
    id: 'd2',
    topic: '2. 抗衰退財政工具',
    proLabel: '擴大政府支出',
    conLabel: '減稅刺激',
    tradeOff: '直接拉動總需求乘數 vs. 供給面誘因與民間分散決策效率'
  },
  {
    id: 'd3',
    topic: '3. 貨幣政策制度',
    proLabel: '遵循明確法則',
    conLabel: '保留權衡彈性',
    tradeOff: '杜絕時間不一致與政治循環 vs. 靈活應對突發危機'
  },
  {
    id: 'd4',
    topic: '4. 長期通膨目標',
    proLabel: '追求零通膨',
    conLabel: '容忍溫和通膨',
    tradeOff: '永久消除通膨扭曲 vs. 避免高犧牲率衰退與保留負實質利率空間'
  },
  {
    id: 'd5',
    topic: '5. 政府預算紀律',
    proLabel: '嚴格平衡預算',
    conLabel: '容忍適度赤字',
    tradeOff: '減輕未來世代債負與排擠 vs. 保留教育基建投資與反景氣彈性'
  },
  {
    id: 'd6',
    topic: '6. 儲蓄稅制改革',
    proLabel: '改採消費稅／擴大免稅帳戶',
    conLabel: '維持現行所得稅並注重公平',
    tradeOff: '釋放長期複利與資本累積 vs. 避免稅負向中低所得者傾斜'
  }
]

export interface Ch36FlashcardItem {
  termZh: string
  termEn: string
  definition: string
  example: string
}

export const CH36_FLASHCARDS: Ch36FlashcardItem[] = [
  {
    termZh: '政策時滯',
    termEn: 'Policy Lag',
    definition: '從經濟出現波動、決策者制定政策，到政策真正影響總需求與產出之間所耗費的時間延遲。',
    example: '央行降息通常約 6 個月才顯著影響投資與消費；財政預算案經過國會審議與發包則可能耗時一至兩年。'
  },
  {
    termZh: '逆風而行',
    termEn: 'Leaning Against the Wind',
    definition: '景氣過冷時採取擴張性政策拉抬需求、景氣過熱時採取緊縮性政策降溫的積極穩定操作。',
    example: '衰退期失業飆升時，同時降息、減稅與增加公共建設以支撐總合需求。'
  },
  {
    termZh: '零利率下限',
    termEn: 'Zero Lower Bound (ZLB)',
    definition: '名目利率幾乎無法降到零以下，因為人們寧可持有零報酬的現金，也不願接受負利息的放款。',
    example: '2008–2009 金融危機後，央行把基準利率降到接近 0%，傳統降息工具受限，轉而仰賴財政刺激與前瞻指引。'
  },
  {
    termZh: '政治景氣循環',
    termEn: 'Political Business Cycle',
    definition: '因選舉時程而人為製造的經濟波動：若央行配合執政者在選前過度寬鬆，選後才浮現高通膨。',
    example: '支持貨幣法則的學者擔心，缺乏約束的央行可能在選前壓低失業率助選，卻讓經濟在選後付出通膨代價。'
  },
  {
    termZh: '政策的時間不一致性',
    termEn: 'Time Inconsistency of Policy',
    definition: '決策者事前宣告的政策目標，與事後在民眾形成預期後實際有誘因執行的行動之間出現落差。',
    example: '央行先宣告「零通膨」，等勞資簽完低薪資合約後，卻忍不住印鈔偷襲以壓低失業率，結果導致民眾不再信任宣告。'
  },
  {
    termZh: '通膨目標制',
    termEn: 'Inflation Targeting',
    definition: '央行公開承諾中長期的通膨目標（如 2% 或 1%–3% 區間），作為「法則」與「權衡」之間的折衷方案。',
    example: '央行仍可靈活應對油價衝擊，但因目標透明，社會大眾更容易監督其是否盡責，進而錨定長期通膨預期。'
  },
  {
    termZh: '犧牲率',
    termEn: 'Sacrifice Ratio',
    definition: '為了將通貨膨脹率永久降低 1 個百分點，經濟體在過渡期間必須放棄的年度實質 GDP 百分比。',
    example: '若犧牲率為 5%，將通膨從 4% 壓到 0% 大約需要付出相當於一年產出 20% 的衰退代價。'
  },
  {
    termZh: '通膨謬誤',
    termEn: 'Inflation Fallacy',
    definition: '誤以為通貨膨脹本身會直接侵蝕全國實質生活水準；實際上物價上漲時名目所得也會同步上升，生活水準取決於生產力。',
    example: '人們常把「買東西變貴」歸咎於通膨，卻忘了自己的名目薪資其實也受同一波物價水準推升。'
  },
  {
    termZh: '負實質利率與工資潤滑',
    termEn: 'Negative Real Interest Rate & Greasing the Wheels',
    definition: '溫和正通膨讓名目利率降到零時仍能產生負實質利率（r = i − π），並在不砍名目薪資的情況下讓實質工資自然微調。',
    example: '當通膨為 3% 且名目利率為 0% 時，實質利率可達 −3%，有助於在嚴重衰退期刺激借貸與投資。'
  },
  {
    termZh: '債務永續條件',
    termEn: 'Debt Sustainability Condition',
    definition: '只要政府債務的年成長率不超過名目 GDP 成長率（實質成長率＋通膨率），債務佔 GDP 比率就不會失控上升。',
    example: '若名目 GDP 年增 5% 且國債為 11.3 兆美元，每年赤字只要不超過 5,650 億美元，債務佔所得比例就能保持穩定。'
  },
  {
    termZh: '雙重課稅',
    termEn: 'Double Taxation',
    definition: '企業資本利得先被課徵一次企業所得稅，盈餘以股利發放給股東時再被課徵一次個人所得稅的現象。',
    example: '公司賺進 100 元先繳企業稅，剩下配息給投資人又繳個人所得稅，大幅壓低儲蓄與投資的稅後報酬率。'
  },
  {
    termZh: '消費稅',
    termEn: 'Consumption Tax',
    definition: '僅依據家庭「實際花費」課稅的稅制；儲蓄下來的所得在未來提領消費前一律免稅，形同將所有儲蓄放入免稅帳戶。',
    example: '相較於所得稅對利息年年課稅，消費稅能消除對長期複利的侵蝕，大幅提高儲蓄誘因，但可能引發累退與公平爭議。'
  }
]

export interface Ch36QuizQuestion {
  id: string
  prompt: string
  options: { id: string; text: string }[]
  correctId: string
  explanation: string
}

export const CH36_QUIZ_QUESTIONS: Ch36QuizQuestion[] = [
  {
    id: 'q1',
    prompt: '根據許多實證研究，貨幣政策調整大約需要多久才會對總合需求產生明顯影響？',
    options: [
      { id: 'a', text: '約 1 個月' },
      { id: 'b', text: '約 6 個月' },
      { id: 'c', text: '約 2 年' },
      { id: 'd', text: '約 5 年' }
    ],
    correctId: 'b',
    explanation: '家庭與企業多半會提前規劃支出與投資計畫，因此利率變動對總合需求的影響存在時滯，實證研究指出約需 6 個月才顯現明顯效果。'
  },
  {
    id: 'q2',
    prompt: '依據傳統凱因斯分析，下列哪一項財政政策對「總合需求」的拉動效果最大？',
    options: [
      { id: 'a', text: '增加 1,000 億美元稅收' },
      { id: 'b', text: '減少 1,000 億美元稅收' },
      { id: 'c', text: '增加 1,000 億美元政府購買支出' },
      { id: 'd', text: '減少 1,000 億美元政府購買支出' }
    ],
    correctId: 'c',
    explanation: '減稅時家庭會將部分退稅存起來（尤其是暫時性減稅），不會全數轉化為消費；而政府直接購買商品與服務，每一美元都會立刻且完整地計入總合需求，再引發乘數效應。'
  },
  {
    id: 'q3',
    prompt: '主張貨幣政策應該「遵循法則而非權衡裁量」的經濟學家，最常提出下列哪項論點？',
    options: [
      { id: 'a', text: '擁有權衡權的央行總裁容易受誘惑而違背原本對低通膨的承諾（時間不一致性）' },
      { id: 'b', text: '遵循法則的央行能更積極配合政治選舉需求' },
      { id: 'c', text: '財政政策永遠比貨幣政策更適合用來穩定短期景氣' },
      { id: 'd', text: '偶爾製造突襲式通膨對長期經濟成長非常有利' }
    ],
    correctId: 'a',
    explanation: '一旦大眾形成低通膨預期，握有裁量權的央行就有誘因違背承諾、以突襲式寬鬆壓低短期失業率；民眾識破後會調高通膨預期，使菲利浦曲線惡化。'
  },
  {
    id: 'q4',
    prompt: '下列哪一項「不是」支持維持溫和正通膨（反對零通膨目標）的理由？',
    options: [
      { id: 'a', text: '正通膨使名目利率接近零時仍能出現負實質利率' },
      { id: 'b', text: '正通膨讓實質工資能在不刪減名目工資的情況下自然微調' },
      { id: 'c', text: '通膨會增加相對價格的變動性與資源配置扭曲' },
      { id: 'd', text: '將通膨壓低到零必須付出高昂的失業與產出衰退代價' }
    ],
    correctId: 'c',
    explanation: '「增加相對價格變動性」其實是通膨的成本之一（支持零通膨的理由），而不是支持維持溫和正通膨的理由。'
  },
  {
    id: 'q5',
    prompt: '回顧美國歷史，造成政府國債大幅攀升的最常見原因為何？',
    options: [
      { id: 'a', text: '一般景氣衰退' },
      { id: 'b', text: '戰爭' },
      { id: 'c', text: '金融危機' },
      { id: 'd', text: '常態性減稅' }
    ],
    correctId: 'b',
    explanation: '歷史上國債暴增最常見的原因是戰爭。戰時政府支出瞬間暴增，透過舉債分攤成本可避免戰時稅率驟升造成的嚴重無謂損失與世代不公。'
  },
  {
    id: 'q6',
    prompt: '主張「改以消費稅取代所得稅」的學者，主要基於下列哪項理由？',
    options: [
      { id: 'a', text: '消費稅是更強的自動穩定機制' },
      { id: 'b', text: '消費稅完全不會產生任何無謂損失' },
      { id: 'c', text: '高所得者的消費佔所得比例高於低所得者' },
      { id: 'd', text: '現行所得稅制對資本利息與儲蓄回報課重稅，嚴重抑制民眾儲蓄誘因' }
    ],
    correctId: 'd',
    explanation: '現行所得稅不論所得用於消費或儲蓄都會課稅，且儲蓄產生的利息年年被課稅，長期複利遭大幅侵蝕；改課消費稅相當於讓所有儲蓄享有免稅複利。'
  }
]

export interface Ch36ProblemItem {
  id: string
  title: string
  prompt: string
  steps: string[]
}

export const CH36_PROBLEMS: Ch36ProblemItem[] = [
  {
    id: 'p1',
    title: '經濟的「自然修復力」與 AD-AS 調整',
    prompt:
      '反對積極穩定政策的學者常把經濟比喻為人體，認為它擁有「自然修復力」。假設民間突然變得悲觀，導致總合需求（AD）向左移動：(1) 短期內總產出、所得與就業會如何變化？(2) 若政府完全不干預，長期經濟會如何自行修復？這個過程通常需要幾個月還是數年？(3) 這是否必然代表政府應該袖手旁觀？',
    steps: [
      '短期衝擊：AD 曲線左移，短期均衡沿著正斜率的短期總合供給（SRAS）向左下方移動，導致物價下跌、實質 GDP（總產出與所得）萎縮、失業率上升。',
      '長期自然修復：隨著長期失業與閒置產能持續，物價預期、名目工資與商品價格會逐漸下調，使 SRAS 曲線向右下方移動，經濟最終回到長期總合供給（LRAS）的自然產出水準（但物價水準更低）。',
      '時間尺度與政策思辨：名目工資與價格具有僵固性，這個自我修復過程通常需要「數年」而非幾個月。因此即使承認經濟能自行康復，支持積極穩定者仍認為不該讓社會白白忍受數年失業痛苦；反對者則提醒，若政策時滯與誤判風險過高，介入反而可能弄巧成拙。'
    ]
  },
  {
    id: 'p2',
    title: '財政政策中的「時間不一致性」陷阱',
    prompt:
      '時間不一致性不只出現在貨幣政策，也會發生在財政政策。假設政府為了刺激投資，宣布「未來大幅調降新設工廠等資本投資的所得稅」。(1) 若企業相信低稅率會長期維持，投資會如何反應？(2) 等企業把工廠都蓋好、資金已投入後，政府有沒有誘因反悔加稅？(3) 企業看穿這一點後會怎麼做？政府要如何建立公信力？',
    steps: [
      '相信承諾的結果：若投資人相信資本稅將維持低檔，稅後報酬率上升，企業會大幅增加新廠房與設備投資，促進經濟成長。',
      '事後反悔的誘因：工廠一旦建成，就成為難以搬走的沉沒資本（供給極度缺乏彈性）。此時政府有強烈誘因反悔並對既有的資本收益課重稅，因為既能大舉增加稅收，短期內又不會立刻減少既有工廠的產量。',
      '均衡陷阱與解法：理性的企業會預料到政府事後會反悔，因此一開始就不相信減稅宣告、不願蓋廠——這與央行「先宣告零通膨、事後偷印鈔」的時間不一致性完全相同。政府必須透過具法律約束力的長期契約、憲法或租稅條約限制任意加稅，或長期以實際行動累積聲譽來建立公信力。'
    ]
  },
  {
    id: 'p3',
    title: '實證分析 vs. 規範判斷：零通膨之爭',
    prompt:
      '在「央行是否該追求零通膨」的辯論中，經濟學家之間存在許多分歧。請區分哪些爭點屬於「實證分析（Positive statements，可用數據檢驗事實）」，哪些屬於「規範判斷（Normative judgments，涉及價值權衡）」？',
    steps: [
      '屬於實證分析的爭點：(1) 溫和通膨（如 3%–4%）造成的鞋底成本、菜單成本與稅制扭曲實際上有多大？(2) 將通膨每降 1 個百分點的犧牲率究竟是 5% 還是更低？(3) 央行建立公信力是否真能大幅縮減反通膨衰退的產出損失？(4) 溫和通膨對勞動市場實質工資調整的潤滑效果有多顯著？',
      '屬於規範判斷的爭點：(1) 社會是否願意為了換取未來的永久物價穩定，而讓當下某些弱勢勞工承受失業之苦？(2) 失業痛苦集中在低技能勞工身上所引發的不公平，在社會價值上有多嚴重？(3) 我們應該更重視長期穩定還是短期就業保障？'
    ]
  },
  {
    id: 'p4',
    title: '赤字佔 GDP 12% 可以永續嗎？',
    prompt:
      '假設政府大幅減稅並擴大支出，使年度預算赤字躍升至 GDP 的 12%，而該國名目 GDP 每年穩定成長 5%（3% 實質成長＋2% 通膨）。(1) 這樣的赤字規模能永遠維持嗎？若持續 20 年，債務佔 GDP 比例會走向何方？(2) 對你與下一代的稅負有何影響？(3) 你個人現在能採取什麼行動來抵銷這項影響？',
    steps: [
      '永續性檢驗：當名目 GDP 年增 5%（g = 0.05）且年赤字為 12% GDP（b = 12%）時，長期收斂的債務／GDP 比率高達 b / g = 12% / 0.05 = 240%！若起始債務為 70% GDP，持續 20 年後債務佔 GDP 比率將暴增至約 176%。實務上在到達該水準前，債市投資人就會喪失信心、要求極高利率，引發債務危機，因此不可永續。',
      '對未來稅負的影響：龐大國債與利息支出終究必須償還，未來政府將被迫大幅加稅或刪減公共服務；同時政府大量舉債排擠民間投資，也會壓低未來的資本存量與薪資成長。',
      '個人抵銷方式：具有前瞻眼光的父母可以「主動增加私人儲蓄並留給子女更多遺產」，讓下一代擁有足夠資產來應對未來更高的稅負（即李嘉圖等價觀點提到的私人遺贈抵銷機制）。'
    ]
  },
  {
    id: 'p5',
    title: '四項財政政策的跨世代所得重分配',
    prompt:
      '只盯著預算赤字數字容易見樹不見林。請分析以下四項政策分別將資源從「年輕世代 → 年長世代」，還是「年長世代 → 年輕世代」重分配：(a) 擴大政府預算赤字；(b) 提供更優渥的大學助學貸款補貼；(c) 大幅投資公路與橋樑建設；(d) 提高社會安全退休年金（並以薪資稅支應）。',
    steps: [
      '(a) 擴大預算赤字：年輕 → 年長。當代納稅人享受低稅或高支出，卻把還債與較低資本存量的代價留給年輕與未來世代。',
      '(b) 擴大助學貸款補貼：年長 → 年輕。主要由目前正在工作納稅的中壯年與年長世代出資，提升年輕世代的人力資本與未來賺錢能力。',
      '(c) 投資公路與橋樑建設：年長 → 年輕。由當代人承擔建設資金，但完工後的基礎設施能服務數十年，長期提升年輕世代的生產力與生活便利。',
      '(d) 提高社會安全年金：年輕 → 年長。透過對工作年齡人口加徵薪資稅來直接發放給退休長者，即便預算完全平衡（赤字為零），仍大幅將所得由年輕人轉移給年長者。'
    ]
  }
]
