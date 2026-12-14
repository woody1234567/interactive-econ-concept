export interface MoneyMarketState {
  moneySupply: number
  priceLevel: number
  mdShift: number
  equilibriumRate: number
  testRate: number
  moneyDemandedAtTestRate: number
  excessMoney: number
  status: 'surplus' | 'shortage' | 'equilibrium'
  mdInterceptRate: number
  mdMaxMoney: number
}

export interface LinkedAdState {
  moneyMarket: MoneyMarketState
  output: number
  baselineOutput: number
  baselineRate: number
  adCurveShift: number
}

export interface TargetRegimeComparison {
  mdShock: number
  fixedMsRate: number
  fixedMsOutputDelta: number
  rateTargetMs: number
  rateTargetRate: number
  rateTargetOutputDelta: number
}

export interface ZlbRealRateResult {
  nominalRate: number
  expectedInflation: number
  realRate: number
  atZeroLowerBound: boolean
  minAchievableRealRate: number
}

export interface MultiplierRound {
  round: number
  label: string
  delta: number
  cumulative: number
}

export interface MultiplierResult {
  initialChange: number
  mpc: number
  multiplier: number
  totalShift: number
  rounds: MultiplierRound[]
  remainingTail: number
}

export interface FiscalNetEffect {
  deltaG: number
  mpc: number
  crowdingOutStrength: number
  grossMultiplierShift: number
  crowdingOutAmount: number
  netAdShift: number
  effectiveMultiplier: number
  deltaInterestRate: number
  netExceedsInitial: boolean
}

export interface TaxVsSpendingResult {
  policyAmount: number
  mpc: number
  permanenceFactor: number
  spendingInitial: number
  spendingTotal: number
  permanentTaxInitial: number
  permanentTaxTotal: number
  temporaryTaxInitial: number
  temporaryTaxTotal: number
  balancedBudgetNet: number
}

export type CycleShockType = 'pessimism' | 'optimism' | 'tax_hike'

export interface CycleQuarterPoint {
  quarter: number
  label: string
  noPolicy: number
  timelyActive: number
  laggedActive: number
  autoStabilizer: number
  balancedBudgetRule: number
}

export interface Ch34Flashcard {
  termZh: string
  termEn: string
  definition: string
  example: string
}

export interface Ch34QuizOption {
  id: string
  label: string
}

export interface Ch34QuizQuestion {
  id: string
  question: string
  options: Ch34QuizOption[]
  correctId: string
  explanation: string
}

export interface Ch34Problem {
  id: string
  title: string
  prompt: string
  steps: string[]
}

// Baseline constants for the stylized short-run money market & AD model
export const BASE_MONEY_SUPPLY = 1000 // $ billions
export const BASE_PRICE_LEVEL = 100 // index
export const BASE_INTEREST_RATE = 5 // %
export const BASE_OUTPUT = 2000 // $ billions
const MD_BASE_INTERCEPT = 1500 // M_d = 1500 - 100*r + 5*(P - 100) + mdShift
const MD_RATE_SLOPE = 100 // $ billions per 1% interest rate
const MD_PRICE_SENSITIVITY = 5 // $ billions per 1 index point of P
const AD_RATE_SENSITIVITY = 100 // $ billions of Y per 1% interest rate

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

/**
 * Computes money market equilibrium and disequilibrium diagnostics
 * according to Keynes's theory of liquidity preference.
 */
export function calculateMoneyMarket(params: {
  moneySupply?: number
  priceLevel?: number
  mdShift?: number
  testRate?: number
}): MoneyMarketState {
  const moneySupply = params.moneySupply ?? BASE_MONEY_SUPPLY
  const priceLevel = params.priceLevel ?? BASE_PRICE_LEVEL
  const mdShift = params.mdShift ?? 0

  const mdMaxMoney = MD_BASE_INTERCEPT + MD_PRICE_SENSITIVITY * (priceLevel - BASE_PRICE_LEVEL) + mdShift
  const rawEqRate = (mdMaxMoney - moneySupply) / MD_RATE_SLOPE
  const equilibriumRate = round2(Math.max(0, rawEqRate))
  const testRate = round2(params.testRate ?? equilibriumRate)

  const moneyDemandedAtTestRate = round2(Math.max(0, mdMaxMoney - MD_RATE_SLOPE * testRate))
  const excessMoney = round2(moneySupply - moneyDemandedAtTestRate)

  let status: 'surplus' | 'shortage' | 'equilibrium' = 'equilibrium'
  if (excessMoney > 1) status = 'surplus'
  else if (excessMoney < -1) status = 'shortage'

  const mdInterceptRate = round2(Math.max(0, mdMaxMoney / MD_RATE_SLOPE))

  return {
    moneySupply,
    priceLevel,
    mdShift,
    equilibriumRate,
    testRate,
    moneyDemandedAtTestRate,
    excessMoney,
    status,
    mdInterceptRate,
    mdMaxMoney: round2(mdMaxMoney)
  }
}

/**
 * Links the money market interest rate to the Aggregate Demand (AD) curve.
 * - Price-level changes move along a given AD curve (via MD shifting).
 * - Money-supply changes shift the entire AD curve at every price level.
 */
export function calculateLinkedAd(params: {
  moneySupply?: number
  priceLevel?: number
  mdShift?: number
  fiscalAdShift?: number
}): LinkedAdState {
  const moneySupply = params.moneySupply ?? BASE_MONEY_SUPPLY
  const priceLevel = params.priceLevel ?? BASE_PRICE_LEVEL
  const mdShift = params.mdShift ?? 0
  const fiscalAdShift = params.fiscalAdShift ?? 0

  const moneyMarket = calculateMoneyMarket({ moneySupply, priceLevel, mdShift })
  const output = round2(
    BASE_OUTPUT - AD_RATE_SENSITIVITY * (moneyMarket.equilibriumRate - BASE_INTEREST_RATE) + fiscalAdShift
  )

  // Horizontal shift of AD curve at baseline price level P = 100
  const mmAtBaseP = calculateMoneyMarket({ moneySupply, priceLevel: BASE_PRICE_LEVEL, mdShift })
  const adAtBaseP =
    BASE_OUTPUT - AD_RATE_SENSITIVITY * (mmAtBaseP.equilibriumRate - BASE_INTEREST_RATE) + fiscalAdShift
  const adCurveShift = round2(adAtBaseP - BASE_OUTPUT)

  return {
    moneyMarket,
    output,
    baselineOutput: BASE_OUTPUT,
    baselineRate: BASE_INTEREST_RATE,
    adCurveShift
  }
}

/**
 * Evaluates AD quantity demanded at any price level for plotting the AD line.
 */
export function getAdOutputAtPrice(
  priceLevel: number,
  moneySupply = BASE_MONEY_SUPPLY,
  fiscalAdShift = 0
): number {
  return calculateLinkedAd({ moneySupply, priceLevel, fiscalAdShift }).output
}

/**
 * Compares targeting a fixed money supply vs. targeting the federal funds rate
 * when money demand experiences an unexpected shock (e.g. holiday cash rush, ATM outage).
 */
export function simulateTargetRegime(mdShock: number): TargetRegimeComparison {
  const fixedMsState = calculateLinkedAd({
    moneySupply: BASE_MONEY_SUPPLY,
    priceLevel: BASE_PRICE_LEVEL,
    mdShift: mdShock
  })

  const rateTargetMs = round2(BASE_MONEY_SUPPLY + mdShock)
  const rateTargetState = calculateLinkedAd({
    moneySupply: rateTargetMs,
    priceLevel: BASE_PRICE_LEVEL,
    mdShift: mdShock
  })

  return {
    mdShock,
    fixedMsRate: fixedMsState.moneyMarket.equilibriumRate,
    fixedMsOutputDelta: round2(fixedMsState.output - BASE_OUTPUT),
    rateTargetMs,
    rateTargetRate: rateTargetState.moneyMarket.equilibriumRate,
    rateTargetOutputDelta: round2(rateTargetState.output - BASE_OUTPUT)
  }
}

/**
 * Computes real interest rate under the Zero Lower Bound (nominal rate >= 0).
 */
export function calculateZlbRealRate(nominalRateInput: number, expectedInflation: number): ZlbRealRateResult {
  const nominalRate = round2(Math.max(0, nominalRateInput))
  const expInf = round2(expectedInflation)
  const realRate = round2(nominalRate - expInf)
  const atZeroLowerBound = nominalRate <= 0.01
  const minAchievableRealRate = round2(0 - expInf)

  return {
    nominalRate,
    expectedInflation: expInf,
    realRate,
    atZeroLowerBound,
    minAchievableRealRate
  }
}

/**
 * Computes the Keynesian spending multiplier 1 / (1 - MPC) and round-by-round cascade.
 */
export function calculateMultiplierRounds(
  initialChange: number,
  mpcInput: number,
  numRounds = 6
): MultiplierResult {
  const mpc = Math.min(0.95, Math.max(0.05, mpcInput))
  const multiplier = round2(1 / (1 - mpc))
  const totalShift = round2(initialChange / (1 - mpc))

  const rounds: MultiplierRound[] = []
  let cumulative = 0

  for (let k = 0; k < numRounds; k++) {
    const delta = initialChange * Math.pow(mpc, k)
    cumulative += delta
    rounds.push({
      round: k,
      label: k === 0 ? '初始支出變動' : `第 ${k} 輪衍生消費`,
      delta: round2(delta),
      cumulative: round2(cumulative)
    })
  }

  const remainingTail = round2(totalShift - cumulative)

  return {
    initialChange: round2(initialChange),
    mpc: round2(mpc),
    multiplier,
    totalShift,
    rounds,
    remainingTail
  }
}

/**
 * Computes the net AD shift of expansionary government purchases when both
 * the multiplier effect and the crowding-out effect are present.
 */
export function calculateFiscalNetEffect(
  deltaG: number,
  mpcInput: number,
  crowdingOutStrengthInput: number
): FiscalNetEffect {
  const mpc = Math.min(0.95, Math.max(0.05, mpcInput))
  const crowdingOutStrength = Math.min(1, Math.max(0, crowdingOutStrengthInput))

  const grossMultiplierShift = round2(deltaG / (1 - mpc))
  // At max crowding-out strength (1.0), up to 85% of gross expansion can be offset by higher r
  const crowdingOutAmount = round2(grossMultiplierShift * crowdingOutStrength * 0.85)
  const netAdShift = round2(grossMultiplierShift - crowdingOutAmount)
  const effectiveMultiplier = deltaG !== 0 ? round2(netAdShift / deltaG) : 0
  const deltaInterestRate = round2((Math.abs(crowdingOutAmount) / 25))

  return {
    deltaG: round2(deltaG),
    mpc: round2(mpc),
    crowdingOutStrength: round2(crowdingOutStrength),
    grossMultiplierShift,
    crowdingOutAmount,
    netAdShift,
    effectiveMultiplier,
    deltaInterestRate,
    netExceedsInitial: Math.abs(netAdShift) > Math.abs(deltaG)
  }
}

/**
 * Compares the AD impact of government purchases vs. permanent and temporary tax cuts
 * (assuming constant interest rate / no crowding out) and balanced-budget expansion.
 */
export function calculateTaxVsSpending(
  policyAmount: number,
  mpcInput: number,
  permanenceFactorInput = 0.3
): TaxVsSpendingResult {
  const mpc = Math.min(0.95, Math.max(0.05, mpcInput))
  const permanenceFactor = Math.min(1, Math.max(0.1, permanenceFactorInput))
  const spendingMult = 1 / (1 - mpc)

  const spendingInitial = round2(policyAmount)
  const spendingTotal = round2(policyAmount * spendingMult)

  const permanentTaxInitial = round2(policyAmount * mpc)
  const permanentTaxTotal = round2(permanentTaxInitial * spendingMult)

  const temporaryTaxInitial = round2(policyAmount * mpc * permanenceFactor)
  const temporaryTaxTotal = round2(temporaryTaxInitial * spendingMult)

  const balancedBudgetNet = round2(spendingTotal - permanentTaxTotal)

  return {
    policyAmount: round2(policyAmount),
    mpc: round2(mpc),
    permanenceFactor: round2(permanenceFactor),
    spendingInitial,
    spendingTotal,
    permanentTaxInitial,
    permanentTaxTotal,
    temporaryTaxInitial,
    temporaryTaxTotal,
    balancedBudgetNet
  }
}

/**
 * Simulates a 12-quarter output-gap trajectory (%) under private-sector shocks
 * comparing: no policy, ideal timely stabilization, lagged stabilization,
 * automatic stabilizers, and a strict balanced-budget rule.
 */
export function simulateBusinessCycle(
  shockType: CycleShockType,
  lagQuarters = 4
): CycleQuarterPoint[] {
  const sign = shockType === 'optimism' ? 1 : -1
  const magnitude = shockType === 'tax_hike' ? 3.2 : 4.0

  // Natural shock wave peaking around Q2-Q3 and fading by Q6-Q7
  const rawWave = [0, 0.55, 1.0, 0.9, 0.55, 0.2, 0, -0.1, 0, 0, 0, 0]

  return rawWave.map((w, idx) => {
    const q = idx + 1
    const noPolicy = round2(sign * magnitude * w)

    // Ideal zero-lag policy offsets 80% of the gap immediately
    const timelyActive = round2(noPolicy * 0.2)

    // Lagged policy fires with an opposing impulse shifted by lagQuarters
    const laggedSourceIdx = idx - lagQuarters
    const laggedPolicyImpulse =
      laggedSourceIdx >= 0 ? -sign * magnitude * rawWave[laggedSourceIdx] * 0.75 : 0
    const laggedActive = round2(noPolicy + laggedPolicyImpulse)

    // Automatic stabilizers dampen fluctuations by ~40% with zero legislative lag
    const autoStabilizer = round2(noPolicy * 0.6)

    // Strict balanced-budget rule cuts spending / raises taxes during downturns (pro-cyclical)
    const balancedBudgetRule = round2(noPolicy * 1.3)

    return {
      quarter: q,
      label: `Q${q}`,
      noPolicy,
      timelyActive,
      laggedActive,
      autoStabilizer,
      balancedBudgetRule
    }
  })
}

export const CH34_FLASHCARDS: Ch34Flashcard[] = [
  {
    termZh: '流動性偏好理論',
    termEn: 'Theory of Liquidity Preference',
    definition: '凱因斯提出的短期利率決定理論，認為利率會自動調整，以使貨幣供給與貨幣需求達到平衡。',
    example: '當市場利率高於均衡水準時，大家覺得持有現金太虧，會拿多餘現金去買債券，進而把利率壓回均衡。'
  },
  {
    termZh: '利率效果',
    termEn: 'Interest-Rate Effect',
    definition: '物價水準上升會提高交易所需的貨幣需求，推升市場利率，進而減少企業與家庭的投資支出，使總合需求曲線呈負斜率。',
    example: '物價全面上漲後，民眾需要帶更多現金，市場利率因此走高，打算貸款買房或擴廠的人隨之減少。'
  },
  {
    termZh: '聯邦資金利率目標',
    termEn: 'Federal Funds Rate Target',
    definition: '央行設定銀行間短期拆款利率的目標水準，並透過公開市場買賣公債自動調整貨幣供給，以維持利率在目標值附近。',
    example: '當央行宣布「降息 1 碼」時，背後實際做法是買進公債、增加貨幣供給，讓市場均衡利率下降。'
  },
  {
    termZh: '零利率下限與流動性陷阱',
    termEn: 'Zero Lower Bound & Liquidity Trap',
    definition: '當名目利率降至接近 0% 時，人們寧可持有現金也不願以負利率放款，使傳統降息刺激失效的困境。',
    example: '2008 年金融危機後利率觸及 0%，央行改採量化寬鬆（QE）直接購買房貸債券與企業債來壓低長期利率。'
  },
  {
    termZh: '財政政策',
    termEn: 'Fiscal Policy',
    definition: '政府透過調整自身採購支出與租稅水準，來影響總合需求與短期景氣波動的政策工具。',
    example: '景氣衰退時，政府興建橋梁與公路或調降個人所得稅，以提振整體消費與就業。'
  },
  {
    termZh: '乘數效果',
    termEn: 'Multiplier Effect',
    definition: '擴張性財政政策或自發支出增加時，所得提高會引發一輪又一輪的衍生消費，使總合需求最終增幅大於最初支出。',
    example: '若邊際消費傾向 MPC = 0.75，乘數為 1/(1-0.75) = 4，政府多花 200 億美元可望帶動 800 億美元的總合需求。'
  },
  {
    termZh: '排擠效果',
    termEn: 'Crowding-Out Effect',
    definition: '擴張性財政政策推升國民所得與貨幣需求，導致利率上升、借貸成本變貴，進而抵銷部分民間投資支出的現象。',
    example: '政府大幅擴大公共工程後，若央行不增加貨幣供給，市場利率上升可能讓建商與企業延後原本的投資計畫。'
  },
  {
    termZh: '自動穩定器',
    termEn: 'Automatic Stabilizers',
    definition: '無須國會臨時立法或官員決策，在景氣衰退時自動減稅或增加移轉支出、藉此支撐總合需求的財政制度設計。',
    example: '衰退時民眾所得減少使所得稅自動下降，失業人口增加使失業保險給付自動發放，都能零落差緩衝景氣衝擊。'
  }
]

export const CH34_QUIZ_QUESTIONS: Ch34QuizQuestion[] = [
  {
    id: 'ch34-q1',
    question: '如果中央銀行想要擴張總合需求（Aggregate Demand），它可以 ______ 貨幣供給，這會使市場利率 ______。',
    options: [
      { id: 'a', label: '增加；上升' },
      { id: 'b', label: '增加；下降' },
      { id: 'c', label: '減少；上升' },
      { id: 'd', label: '減少；下降' }
    ],
    correctId: 'b',
    explanation: '依據流動性偏好理論，央行增加貨幣供給（MS 右移）會壓低均衡利率，降低借貸成本並刺激投資與消費，使總合需求曲線向右移動。'
  },
  {
    id: 'ch34-q2',
    question: '如果政府想要緊縮總合需求以抑制過熱，它可以 ______ 政府採購，或是 ______ 稅賦。',
    options: [
      { id: 'a', label: '增加；增加' },
      { id: 'b', label: '增加；減少' },
      { id: 'c', label: '減少；增加' },
      { id: 'd', label: '減少；減少' }
    ],
    correctId: 'c',
    explanation: '減少政府採購會直接降低總合需求；提高稅賦會減少家庭可支配所得與消費支出，兩者皆會使總合需求曲線向左移動。'
  },
  {
    id: 'ch34-q3',
    question: '關於央行所設定的「短期利率目標（如聯邦資金利率目標）」，下列敘述何者正確？',
    options: [
      { id: 'a', label: '它是獨立於貨幣供給之外的全新政策工具，兩者互不影響。' },
      { id: 'b', label: '它代表央行承諾調整貨幣供給，讓貨幣市場的均衡利率正好落在該目標水準。' },
      { id: 'c', label: '由於央行只能控制貨幣供給，這個利率目標幾乎無法達成。' },
      { id: 'd', label: '它只影響銀行間拆款，不會對總合需求產生任何作用。' }
    ],
    correctId: 'b',
    explanation: '貨幣供給與利率目標是一體兩面：當央行宣布利率目標時，交易員會透過公開市場買賣公債來調整貨幣供給，直到均衡利率符合目標為止。'
  },
  {
    id: 'ch34-q4',
    question: '經濟體因總合需求不足而陷入衰退，政府增加 1,200 億美元採購支出。假設央行配合調整貨幣供給使利率維持不變（無排擠效果），且邊際消費傾向 MPC = 2/3，總合需求總共會增加多少？',
    options: [
      { id: 'a', label: '400 億美元' },
      { id: 'b', label: '800 億美元' },
      { id: 'c', label: '1,800 億美元' },
      { id: 'd', label: '3,600 億美元' }
    ],
    correctId: 'd',
    explanation: '支出乘數 = 1 / (1 - MPC) = 1 / (1 - 2/3) = 3。在沒有排擠效果下，1,200 億美元 × 3 = 3,600 億美元。'
  },
  {
    id: 'ch34-q5',
    question: '延續上題，若央行改採「維持貨幣供給不變」，任由市場利率自由調整，則該筆 1,200 億美元政府採購所帶來的總合需求增幅將會如何變化？',
    options: [
      { id: 'a', label: '變得更大' },
      { id: 'b', label: '維持完全相同' },
      { id: 'c', label: '變得較小，但仍為正值' },
      { id: 'd', label: '轉為負值' }
    ],
    correctId: 'c',
    explanation: '政府擴張支出推升所得與貨幣需求；若貨幣供給固定，利率會上升並產生「排擠效果」，抵銷部分民間投資，因此總合需求增幅會小於 3,600 億美元，但仍為正向擴張。'
  },
  {
    id: 'ch34-q6',
    question: '下列哪一項屬於「自動穩定器（Automatic Stabilizer）」的運作案例？',
    options: [
      { id: 'a', label: '經濟步入衰退時，更多人符合資格領取失業保險給付。' },
      { id: 'b', label: '景氣下滑時，景氣循環類股的股價大幅下跌。' },
      { id: 'c', label: '國會召開聽證會，開始草擬新的財政振興法案。' },
      { id: 'd', label: '央行召開會議，決議調降聯邦資金利率目標。' }
    ],
    correctId: 'a',
    explanation: '失業保險給付不須國會重新立法或央行開會，只要衰退導致失業增加便會自動發放，即時支撐家庭消費，是最典型的自動穩定器。'
  }
]

export const CH34_PROBLEMS: Ch34Problem[] = [
  {
    id: 'ch34-p1',
    title: '電腦病毒癱瘓全國 ATM：貨幣需求衝擊與央行因應',
    prompt:
      '假設一場電腦病毒癱瘓全國自動提款機（ATM），民眾領錢變得極為不便，因此決定平時在身上多留現金，導致貨幣需求大幅增加。(1) 若央行不改變貨幣供給，利率與總合需求會如何變化？(2) 若央行希望穩定總合需求，應如何透過公開市場操作因應？',
    steps: [
      '步驟 1（貨幣需求右移）：ATM 故障使民眾在每個利率水準都想持有更多現金，貨幣需求曲線 MD 向右移動。',
      '步驟 2（央行按兵不動的結果）：在垂直的貨幣供給線 MS 固定下，MD 右移造成貨幣短缺，推升均衡利率 r；利率升高使投資與借貸成本增加，總合需求曲線 AD 向左移動，經濟面臨衰退壓力。',
      '步驟 3（央行穩定對策）：為了阻止利率上升並守住總合需求，央行應「增加貨幣供給（MS 右移）」，使均衡利率維持原水準。',
      '步驟 4（公開市場操作）：央行交易員應在公開市場「買進政府公債」，將資金注入銀行體系以擴大貨幣供給。'
    ]
  },
  {
    id: 'ch34-p2',
    title: '短期貨幣擴張 vs. 長期貨幣中立性',
    prompt:
      '假設央行將貨幣供給增加 5%。請說明：(1) 短期內利率、總合需求、產出與物價如何變化？(2) 當經濟從短期均衡過渡到長期均衡時，物價與利率會如何調整？這與「貨幣長期中立性」是否一致？',
    steps: [
      '步驟 1（短期衝擊）：貨幣供給增加 5%（MS 右移），在短期物價僵固下，均衡利率下降，刺激投資使 AD 右移，短期產出與物價水準雙雙上升。',
      '步驟 2（過渡到長期）：由於短期產出高於自然產出水準，薪資與預期物價逐步調漲，短期總合供給（SRAS）向左上方移動，物價進一步上升，產出回到自然水準。',
      '步驟 3（貨幣市場的二次調整）：更高的物價水準使交易所需的貨幣需求右移（MD 上移），把原本下降的利率推回最初的均衡水準。',
      '步驟 4（與長期中立性一致）：短期內貨幣擴張確實壓低利率並提振實質產出；但在長期，物價等比例上升 5%、利率與實質產出皆回到原點，完全符合「貨幣短期有實質效果、長期呈中立」的結論。'
    ]
  },
  {
    id: 'ch34-p3',
    title: '從觀測到的財政效果反推 MPC 與排擠效果',
    prompt:
      '經濟學家觀察到政府增加 100 億美元支出後，總合需求總共增加了 300 億美元。(1) 若忽略排擠效果，估計的 MPC 是多少？(2) 若考量現實中存在排擠效果，真實的 MPC 應比原本估計更大還是更小？',
    steps: [
      '步驟 1（無排擠下的乘數）：觀測到的總效果為 300 / 100 = 3 倍。由乘數公式 1 / (1 - MPC) = 3，可得 1 - MPC = 1/3，因此估計 MPC = 2/3（約 0.67）。',
      '步驟 2（納入排擠效果的思考）：若現實中有排擠效果，它會「抵銷」一部分乘數擴張，讓淨乘數變小。',
      '步驟 3（結論）：既然在被排擠抵銷之後，淨效果仍然高達 3 倍，代表原本未被抵銷前的「純乘數」必須大於 3，因此真實的 MPC 必定「大於 2/3」。'
    ]
  },
  {
    id: 'ch34-p4',
    title: '200 億美元減稅 vs. 政府採購與「平衡預算乘數」',
    prompt:
      '假設無排擠效果且 MPC = 3/4。(1) 政府減稅 200 億美元的初始與總體 AD 效果為何？(2) 與增加 200 億美元政府採購相比有何差異？(3) 政府如何在「不擴大預算赤字」的前提下刺激總合需求？',
    steps: [
      '步驟 1（減稅初始效果）：減稅 200 億美元讓家庭可支配所得增加 200 億，但家庭會把其中 1/4（50 億）存起來，只把 MPC × 200 = 150 億美元拿去消費，故初始 AD 右移 150 億美元。',
      '步驟 2（減稅總效果）：乘數 = 1 / (1 - 3/4) = 4，因此總合需求共增加 150 × 4 = 600 億美元。',
      '步驟 3（與政府採購比較）：若政府直接採購 200 億美元，全額直接進入第一輪需求，總效果為 200 × 4 = 800 億美元，比同額減稅多出 200 億美元（因為減稅第一輪有一部分流向儲蓄）。',
      '步驟 4（平衡預算刺激）：政府可同時「增加 200 億美元採購」並「加稅 200 億美元」，預算赤字維持不變，但 AD 淨增 800 - 600 = +200 億美元（平衡預算乘數為 1）！'
    ]
  },
  {
    id: 'ch34-p5',
    title: '填補 4,000 億美元衰退缺口需要多少政府支出？',
    prompt:
      '某經濟體目前產出低於自然水準 4,000 億美元（衰退缺口）。央行承諾配合調整貨幣供給維持利率固定（無排擠效果），且短期物價固定、MPC = 4/5（0.8）。政府支出應朝哪個方向調整、金額多少才能消除缺口？',
    steps: [
      '步驟 1（計算支出乘數）：MPC = 4/5 = 0.8，因此支出乘數 = 1 / (1 - 0.8) = 1 / 0.2 = 5。',
      '步驟 2（反推所需初始支出）：目標總合需求增量 ΔAD = +4,000 億美元。由 ΔAD = 5 × ΔG，解得 ΔG = 4,000 / 5 = +800 億美元。',
      '步驟 3（政策意義）：由於無排擠效果且物價短期僵固，政府只需增加 800 億美元採購，乘數效應便能帶動 4,000 億美元的產出回升至充分就業。'
    ]
  },
  {
    id: 'ch34-p6',
    title: '擴張性財政政策何時反而能讓民間投資增加？',
    prompt:
      '通常我們擔心擴張性財政政策會「排擠」民間投資。請判斷在下列哪種情況下，擴張性財政政策反而較有機會在短期內「帶動」民間投資增加？(1) 投資加速因子大還是小？(2) 投資對利率的敏感度大還是小？',
    steps: [
      '步驟 1（投資加速因子大）：當產出與需求增加時，企業為了擴充產能而追加設備與廠房的意願越強（投資加速因子越大），越容易產生「擠入效應（Crowding In）」，推動投資上升。',
      '步驟 2（投資對利率的敏感度小）：財政擴張雖然會推高利率，但如果企業投資對利率變動不敏感，高利率所造成的排擠幅度就會很小。',
      '步驟 3（總結）：當「投資加速因子大」且「投資對利率敏感度小」時，正向需求拉動會壓過利率上升的阻力，讓短期民間投資淨增加。'
    ]
  }
]
