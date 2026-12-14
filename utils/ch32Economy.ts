export interface OpenEconomyParams {
  /** Base national saving intercept S0 ($B) */
  s0: number
  /** Saving responsiveness to real interest rate r ($B per 1% r) */
  sSlope: number
  /** Shift in national saving ΔS ($B); negative = government budget deficit */
  deltaS: number
  /** Base domestic investment intercept I0 ($B) */
  i0: number
  /** Investment responsiveness to real interest rate r ($B per 1% r) */
  iSlope: number
  /** Shift in domestic investment ΔI ($B); positive = investment tax credit */
  deltaI: number
  /** Base net capital outflow intercept NCO0 ($B) */
  nco0: number
  /** NCO responsiveness to real interest rate r ($B per 1% r) */
  ncoSlope: number
  /** Shift in NCO ΔNCO ($B); positive = capital flight / policy outflow */
  deltaNCO: number
  /** Base net exports intercept NX0 ($B) */
  nx0: number
  /** NX responsiveness to real exchange rate E ($B per 1.0 E) */
  nxSlope: number
  /** Shift in net exports ΔNX ($B); positive = import quota / export subsidy */
  deltaNX: number
  /** Purchasing-Power Parity special case: horizontal FX demand at E = pppRate */
  pppMode?: boolean
  /** Fixed real exchange rate under PPP special case */
  pppRate?: number
}

export interface OpenEconomyEquilibrium {
  /** Equilibrium real interest rate (%) */
  r: number
  /** Equilibrium real exchange rate (index, baseline 1.00) */
  e: number
  /** National saving S ($B) */
  saving: number
  /** Domestic investment I ($B) */
  investment: number
  /** Net capital outflow NCO ($B) */
  nco: number
  /** Net exports NX ($B), strictly equals NCO */
  nx: number
  /** Equilibrium quantity of loanable funds ($B), equals S = I + NCO */
  loanableFunds: number
}

export interface LoanableFundsStateAtRate {
  r: number
  supply: number
  investment: number
  nco: number
  demand: number
  gap: number
  status: 'equilibrium' | 'shortage' | 'surplus'
}

export interface FxMarketStateAtRate {
  e: number
  supply: number
  demand: number
  gap: number
  status: 'equilibrium' | 'shortage' | 'surplus'
}

export interface OpenEconomyDelta {
  r: number
  e: number
  saving: number
  investment: number
  nco: number
  nx: number
}

export interface Ch32FlashcardItem {
  termZh: string
  termEn: string
  definition: string
  example: string
}

export interface Ch32QuizQuestion {
  id: string
  question: string
  options: { id: string; text: string }[]
  correctId: string
  explanation: string
}

export interface Ch32ProblemItem {
  id: string
  title: string
  prompt: string
  steps: string[]
}

export const DEFAULT_OPEN_ECONOMY_PARAMS: OpenEconomyParams = {
  s0: 500,
  sSlope: 100,
  deltaS: 0,
  i0: 1050,
  iSlope: 50,
  deltaI: 0,
  nco0: 450,
  ncoSlope: 50,
  deltaNCO: 0,
  nx0: 600,
  nxSlope: 400,
  deltaNX: 0,
  pppMode: false,
  pppRate: 1.0
}

function roundTo(value: number, decimals = 2): number {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

export function nationalSavingAtRate(r: number, params: OpenEconomyParams = DEFAULT_OPEN_ECONOMY_PARAMS): number {
  return params.s0 + params.sSlope * r + params.deltaS
}

export function domesticInvestmentAtRate(r: number, params: OpenEconomyParams = DEFAULT_OPEN_ECONOMY_PARAMS): number {
  return params.i0 - params.iSlope * r + params.deltaI
}

export function netCapitalOutflowAtRate(r: number, params: OpenEconomyParams = DEFAULT_OPEN_ECONOMY_PARAMS): number {
  return params.nco0 - params.ncoSlope * r + params.deltaNCO
}

export function loanableFundsDemandAtRate(r: number, params: OpenEconomyParams = DEFAULT_OPEN_ECONOMY_PARAMS): number {
  return domesticInvestmentAtRate(r, params) + netCapitalOutflowAtRate(r, params)
}

export function netExportsAtExchangeRate(e: number, params: OpenEconomyParams = DEFAULT_OPEN_ECONOMY_PARAMS): number {
  return params.nx0 - params.nxSlope * e + params.deltaNX
}

/**
 * Solves simultaneous equilibrium in the open-economy three-panel model:
 * 1. Loanable funds: S(r) = I(r) + NCO(r) -> r*
 * 2. NCO bridge: NCO* = NCO(r*)
 * 3. Foreign-currency exchange: NX(E*) = NCO* -> E*
 */
export function solveOpenEconomyEquilibrium(
  overrides: Partial<OpenEconomyParams> = {}
): OpenEconomyEquilibrium {
  const p: OpenEconomyParams = { ...DEFAULT_OPEN_ECONOMY_PARAMS, ...overrides }
  const totalSlope = p.sSlope + p.iSlope + p.ncoSlope
  const r = totalSlope > 0
    ? ((p.i0 + p.nco0 + p.deltaI + p.deltaNCO) - (p.s0 + p.deltaS)) / totalSlope
    : 5

  const saving = nationalSavingAtRate(r, p)
  const investment = domesticInvestmentAtRate(r, p)
  const nco = netCapitalOutflowAtRate(r, p)

  const e = p.pppMode
    ? (p.pppRate ?? 1.0)
    : (p.nxSlope > 0 ? (p.nx0 + p.deltaNX - nco) / p.nxSlope : 1.0)

  const nx = nco

  return {
    r: roundTo(r, 3),
    e: roundTo(e, 3),
    saving: roundTo(saving, 2),
    investment: roundTo(investment, 2),
    nco: roundTo(nco, 2),
    nx: roundTo(nx, 2),
    loanableFunds: roundTo(saving, 2)
  }
}

export function compareEquilibria(
  baseline: OpenEconomyEquilibrium,
  after: OpenEconomyEquilibrium
): OpenEconomyDelta {
  return {
    r: roundTo(after.r - baseline.r, 3),
    e: roundTo(after.e - baseline.e, 3),
    saving: roundTo(after.saving - baseline.saving, 2),
    investment: roundTo(after.investment - baseline.investment, 2),
    nco: roundTo(after.nco - baseline.nco, 2),
    nx: roundTo(after.nx - baseline.nx, 2)
  }
}

export function evaluateOpenLoanableFundsAtRate(
  r: number,
  overrides: Partial<OpenEconomyParams> = {}
): LoanableFundsStateAtRate {
  const p: OpenEconomyParams = { ...DEFAULT_OPEN_ECONOMY_PARAMS, ...overrides }
  const supply = roundTo(nationalSavingAtRate(r, p), 2)
  const investment = roundTo(domesticInvestmentAtRate(r, p), 2)
  const nco = roundTo(netCapitalOutflowAtRate(r, p), 2)
  const demand = roundTo(investment + nco, 2)
  const gap = roundTo(supply - demand, 2)

  let status: LoanableFundsStateAtRate['status'] = 'equilibrium'
  if (gap < -1e-6) status = 'shortage'
  else if (gap > 1e-6) status = 'surplus'

  return { r: roundTo(r, 2), supply, investment, nco, demand, gap, status }
}

export function evaluateFxMarketAtRate(
  e: number,
  overrides: Partial<OpenEconomyParams> = {}
): FxMarketStateAtRate {
  const p: OpenEconomyParams = { ...DEFAULT_OPEN_ECONOMY_PARAMS, ...overrides }
  const eq = solveOpenEconomyEquilibrium(p)
  const supply = eq.nco
  const demand = p.pppMode
    ? (Math.abs(e - (p.pppRate ?? 1.0)) < 0.005 ? supply : (e < (p.pppRate ?? 1.0) ? supply + 250 : supply - 250))
    : roundTo(netExportsAtExchangeRate(e, p), 2)
  const gap = roundTo(supply - demand, 2)

  let status: FxMarketStateAtRate['status'] = 'equilibrium'
  if (gap < -1e-6) status = 'shortage'
  else if (gap > 1e-6) status = 'surplus'

  return { e: roundTo(e, 2), supply, demand, gap, status }
}

/**
 * Evaluates microeconomic industry & bilateral trade effects of an import quota.
 * Aggregate NX remains unchanged because NX = NCO = S - I.
 */
export function evaluateQuotaSectorEffects(quotaStrength: number) {
  const eqBase = solveOpenEconomyEquilibrium()
  const eqAfter = solveOpenEconomyEquilibrium({ deltaNX: quotaStrength })
  const appreciationPct = roundTo(((eqAfter.e - eqBase.e) / eqBase.e) * 100, 1)
  // Direct quota lowers auto imports by quotaStrength, while appreciation lowers other exports & raises other imports by the same total
  const protectedIndustryGain = roundTo(quotaStrength * 0.85, 1)
  const exportIndustryLoss = roundTo(-quotaStrength * 0.85, 1)
  const bilateralProtectedPartnerDelta = roundTo(quotaStrength, 1)
  const bilateralOtherPartnersDelta = roundTo(-quotaStrength, 1)

  return {
    appreciationPct,
    aggregateNxChange: roundTo(eqAfter.nx - eqBase.nx, 2),
    protectedIndustryGain,
    exportIndustryLoss,
    bilateralProtectedPartnerDelta,
    bilateralOtherPartnersDelta,
    eBefore: eqBase.e,
    eAfter: eqAfter.e
  }
}

/**
 * Evaluates both the crisis country experiencing capital flight and the mirror-image
 * spillover on the safe-haven country (scaled by relative economy size).
 */
export function evaluateCapitalFlightPair(flightMagnitude: number, safeHavenScale = 0.35) {
  const homeBase = solveOpenEconomyEquilibrium()
  const homeAfter = solveOpenEconomyEquilibrium({ deltaNCO: flightMagnitude })
  const homeDelta = compareEquilibria(homeBase, homeAfter)

  const havenBase = solveOpenEconomyEquilibrium()
  const havenAfter = solveOpenEconomyEquilibrium({ deltaNCO: -flightMagnitude * safeHavenScale })
  const havenDelta = compareEquilibria(havenBase, havenAfter)

  return {
    homeBase,
    homeAfter,
    homeDelta,
    havenBase,
    havenAfter,
    havenDelta
  }
}

export function formatSigned(value: number, decimals = 1, suffix = ''): string {
  const rounded = roundTo(value, decimals)
  if (Object.is(rounded, -0) || Math.abs(rounded) < 10 ** -(decimals + 1)) {
    return `0${decimals > 0 ? `.${'0'.repeat(decimals)}` : ''}${suffix}`
  }
  const sign = rounded > 0 ? '+' : ''
  return `${sign}${rounded.toFixed(decimals)}${suffix}`
}

export const CH32_FLASHCARDS: Ch32FlashcardItem[] = [
  {
    termZh: '可貸資金市場',
    termEn: 'Market for Loanable Funds',
    definition: '協調一國儲蓄、國內投資與淨資本流出的金融市場。供給來自國民儲蓄（S），需求來自國內投資（I）與淨資本流出（NCO），由實質利率（r）達成均衡。',
    example: '當國內實質利率上升時，民眾更願意儲蓄（供給增加），企業減少蓋廠（I 下降），投資人也更偏好留在國內買債（NCO 下降）。'
  },
  {
    termZh: '外匯市場',
    termEn: 'Market for Foreign-Currency Exchange',
    definition: '人們以本國貨幣交換外國貨幣的市場。供給來自淨資本流出（NCO，為垂直線），需求來自淨出口（NX，負斜率），由實質匯率（E）達成均衡。',
    example: '日本航空公司想買美國波音客機，必須把日圓換成美元（增加美元需求）；美國基金想買日本公債，必須拿美元換日圓（提供美元供給）。'
  },
  {
    termZh: '淨資本流出',
    termEn: 'Net Capital Outflow (NCO)',
    definition: '本國居民購買外國資產的金額減去外國人購買本國資產的金額。它是串連可貸資金市場（作為需求一部分）與外匯市場（作為外匯供給來源）的關鍵橋樑。',
    example: 'NCO > 0 代表資金淨流出海外；NCO < 0 代表外資淨流入本國。國內實質利率愈高，本國資產愈具吸引力，NCO 就會愈低。'
  },
  {
    termZh: '實質匯率',
    termEn: 'Real Exchange Rate (E)',
    definition: '本國商品與服務相對於外國商品與服務的交換比率，是外匯市場的均衡價格。實質匯率升值會讓本國商品變貴，導致出口減少、進口增加。',
    example: '若美元實質升值，美國製客機對歐洲航空公司而言變貴，同時歐洲紅酒對美國消費者而言變便宜，結果美國淨出口下降。'
  },
  {
    termZh: '雙赤字',
    termEn: 'Twin Deficits',
    definition: '指政府預算赤字與貿易逆差同步擴大的現象。預算赤字減少國民儲蓄、推升實質利率、壓低淨資本流出，進而使本國貨幣升值並把貿易餘額推向逆差。',
    example: '1980 年代美國大幅減稅但支出未同步減少，造成龐大財政赤字，隨後美元大幅升值並伴隨持續的貿易逆差。'
  },
  {
    termZh: '貿易政策',
    termEn: 'Trade Policy',
    definition: '政府直接影響一國進口或出口商品數量的政策，常見工具包括關稅（Tariff）、進口配額（Import Quota）與自動出口設限（VER）。',
    example: '對進口汽車設配額雖然能保護國內車廠，但會推升本幣實質匯率，反而打擊本國其他出口產業，使全國總體貿易餘額維持不變。'
  },
  {
    termZh: '資本外逃',
    termEn: 'Capital Flight',
    definition: '投資人因政治動盪、違約風險或金融恐慌，在短時間內大規模撤離一國資產並轉往避風港國家的現象。',
    example: '1994 年墨西哥政局危機引發資金大逃亡，導致墨西哥短期公債利率從 14% 飆升至 70%，披索匯率從 29 美分重貶至 15 美分。'
  },
  {
    termZh: '購買力平價特例',
    termEn: 'Purchasing-Power Parity (PPP) Special Case',
    definition: '當國際貿易對微小價差極度敏感、國內外商品幾乎完全可替代時，外匯市場的需求線會變成水平線，實質匯率固定在維持兩國購買力相等的水準。',
    example: '現實世界因運輸成本與商品差異，外匯需求線仍呈負斜率，因此實質匯率會隨財政、貿易或資金衝擊而變動。'
  }
]

export const CH32_QUIZ_QUESTIONS: Ch32QuizQuestion[] = [
  {
    id: 'q1',
    question: '在其他條件不變下，一國實質利率上升會導致哪兩項變數減少？',
    options: [
      { id: 'a', text: '國民儲蓄與國內投資' },
      { id: 'b', text: '國民儲蓄與淨資本流出' },
      { id: 'c', text: '國內投資與淨資本流出' },
      { id: 'd', text: '僅國民儲蓄減少' }
    ],
    correctId: 'c',
    explanation: '較高的實質利率會提高借貸成本（抑制國內投資 I），同時讓本國資產報酬更具吸引力，減少本國資金外流並吸引外資流入（降低淨資本流出 NCO）；國民儲蓄則是增加而非減少。'
  },
  {
    id: 'q2',
    question: '在其他條件不變下，一國貨幣升值會對進出口造成什麼影響？',
    options: [
      { id: 'a', text: '出口增加，進口減少' },
      { id: 'b', text: '出口減少，進口增加' },
      { id: 'c', text: '出口與進口同時增加' },
      { id: 'd', text: '出口與進口同時減少' }
    ],
    correctId: 'b',
    explanation: '本國貨幣升值會使本國商品相對於外國商品更昂貴，外國人減少購買本國商品（出口下降），本國人增加購買較便宜的外國商品（進口上升）。'
  },
  {
    id: 'q3',
    question: '開放經濟體中的政府削減支出以縮小預算赤字。結果實質利率會＿＿，導致資金呈現淨＿＿，實質匯率則＿＿。',
    options: [
      { id: 'a', text: '下降；流出；升值' },
      { id: 'b', text: '下降；流出；貶值' },
      { id: 'c', text: '下降；流入；升值' },
      { id: 'd', text: '上升；流入；升值' }
    ],
    correctId: 'b',
    explanation: '縮小預算赤字會提高公共儲蓄與國民儲蓄（可貸資金供給右移），使實質利率下降；較低利率促使資金淨流出（NCO 上升），增加外匯市場本幣供給，最終使實質匯率貶值。'
  },
  {
    id: 'q4',
    question: '某島國長期禁止出口珍貴貝殼，新任總統上台後解除這項出口禁令。此政策改變會使該國貨幣＿＿，並使該國進口的商品變得＿＿。',
    options: [
      { id: 'a', text: '升值；更便宜' },
      { id: 'b', text: '升值；更昂貴' },
      { id: 'c', text: '貶值；更便宜' },
      { id: 'd', text: '貶值；更昂貴' }
    ],
    correctId: 'a',
    explanation: '解除出口禁令在任何匯率下都會提高淨出口，使外匯市場對本國貨幣的需求右移，推升本國貨幣升值；貨幣變值錢後，購買外國進口商品就會變得更便宜。'
  },
  {
    id: 'q5',
    question: '海外爆發內戰，導致外國投資人將資金轉往美國尋求避風港。這會使美國實質利率＿＿，並使美元變得＿＿。',
    options: [
      { id: 'a', text: '更高；更弱勢' },
      { id: 'b', text: '更高；更強勢' },
      { id: 'c', text: '更低；更弱勢' },
      { id: 'd', text: '更低；更強勢' }
    ],
    correctId: 'd',
    explanation: '外資大舉湧入美國代表美國的淨資本流出（NCO）下降。這會減少美國可貸資金市場需求（壓低美國利率），同時減少外匯市場美元供給（推升美元走強）。'
  },
  {
    id: 'q6',
    question: '若英國企業領袖對經濟前景更有信心而擴大國內投資，這會使英鎊＿＿，並將英國貿易餘額推向＿＿。',
    options: [
      { id: 'a', text: '升值；逆差' },
      { id: 'b', text: '升值；順差' },
      { id: 'c', text: '貶值；逆差' },
      { id: 'd', text: '貶值；順差' }
    ],
    correctId: 'a',
    explanation: '企業擴大投資使可貸資金需求右移，推升英國實質利率；較高利率壓低英國淨資本流出（NCO 下降），減少外匯市場英鎊供給，使英鎊升值，進而壓低淨出口、將貿易餘額推向逆差。'
  }
]

export const CH32_PROBLEMS: Ch32ProblemItem[] = [
  {
    id: 'p1',
    title: '日本為何長期維持龐大貿易順差？',
    prompt: '日本長期擁有顯著的貿易順差。這最可能與下列哪一項因素有關：(1) 外國對日本商品的高需求、(2) 日本對外國商品的低需求、(3) 日本相對於國內投資的高儲蓄率，還是 (4) 日本對進口的結構性貿易壁壘？請運用開放經濟模型說明理由。',
    steps: [
      '核心答案是「(3) 日本相對於國內投資的高儲蓄率」。',
      '根據開放經濟恆等式 NX = NCO = S − I，一國的貿易餘額（淨出口）最終取決於國民儲蓄（S）與國內投資（I）的差額。',
      '若外國需求高、日本對外國商品需求低或存在進口壁壘，只會讓外匯市場的日圓需求右移，導致日圓升值，但不會改變 S 或 I，因此無法單獨解釋長期的總體貿易順差。',
      '日本高儲蓄率（S > I）產生大量淨資本流出（NCO > 0），在外匯市場增加日圓供給、壓低實質匯率，這才是支撐長期貿易順差的根本總體力量。'
    ]
  },
  {
    id: 'p2',
    title: '投資租稅抵減與大型出口商的反對',
    prompt: '假設國會正考慮實施「投資租稅抵減（Investment Tax Credit）」來補貼國內投資。(a) 此政策如何影響國民儲蓄、國內投資、淨資本流出、實質利率、實質匯率與貿易餘額？(b) 為何幾家大型出口企業的代表反而反對此政策？',
    steps: [
      '(a) 獎勵國內投資使可貸資金需求曲線右移 → 均衡實質利率 r 上升。',
      '在較高利率下：國民儲蓄 S 增加（沿供給線右上移動）、國內投資 I 增加（需求右移幅度大於利率上升的抑制作⽤）、但淨資本流出 NCO 減少。',
      'NCO 減少使外匯市場本幣供給線左移 → 實質匯率 E 升值 → 淨出口 NX 減少（貿易餘額推向逆差）。',
      '(b) 雖然補貼看似有利企業，但本幣升值讓美國出口商品在國際市場變貴，直接打擊出口商的海外銷量與獲利，因此大型出口商會反對這項政策。'
    ]
  },
  {
    id: 'p3',
    title: '1980 年代貿易逆差是「產品品質下滑」造成的嗎？',
    prompt: '媒體有時主張 1980 年代美國貿易逆差擴大，是因為美國產品相對於外國產品品質下滑。(a) 若品質真的下滑，在任一匯率下淨出口會如何變化？(b) 透過三圖模型，這會如何影響實質匯率與貿易餘額？(c) 此說法符合模型預測嗎？產品品質下滑是否仍會影響生活水準？',
    steps: [
      '(a) 產品品質下滑會使國內外消費者減少購買美國商品，在任何實質匯率下，美國淨出口（外匯需求線）都會向左移動。',
      '(b) 由於可貸資金市場與 NCO 曲線未受影響，實質利率 r 與 NCO 不變；外匯需求左移只會導致美元實質貶值（E 下降），最終總體淨出口 NX 維持不變。',
      '(c) 媒體說法與模型不符（品質下滑不會造成總體貿易逆差，而是壓低匯率）。但品質下滑確實會降低生活水準：因為美元貶值後，美國必須出口更多商品才能換回相同數量的外國進口商品（貿易條件惡化）。'
    ]
  },
  {
    id: 'p4',
    title: '單邊取消進口限制為何反而造福本國出口業？',
    prompt: '一位經濟學家指出：「即使其他國家不跟進降稅，美國單方面取消進口限制仍會讓美國的出口產業受益，更容易把商品賣到海外。」請用白話解釋這背後的總體機制。',
    steps: [
      '取消進口限制（關稅或配額）會使進口增加，在任何實質匯率下都降低了美國的淨出口，導致外匯市場對美元的需求向左移動。',
      '美元需求減少會使美元實質貶值。',
      '美元貶值讓美國製造的商品對外國買家來說變得更便宜、更具價格競爭力，因此即使他國不降關稅，美國出口產業仍能擴大海外銷售。'
    ]
  },
  {
    id: 'p5',
    title: '法國突然迷上加州葡萄酒',
    prompt: '假設法國消費者突然對加州葡萄酒產生強烈喜好。請問：(a) 外匯市場對美元的需求有何變化？(b) 美元實質匯率如何變動？(c) 美國總體淨出口量會增加嗎？',
    steps: [
      '(a) 法國增加購買加州葡萄酒，使美國在任一匯率下的淨出口上升，外匯市場對美元的需求曲線向右移動。',
      '(b) 美元需求增加推升美元實質匯率升值。',
      '(c) 美國總體淨出口「維持不變」！因為儲蓄與投資未變（r 與 NCO 不變），美元升值會讓其他美國出口商品變貴、外國進口變便宜，剛好完全抵銷加州葡萄酒出口增加的效果。'
    ]
  },
  {
    id: 'p6',
    title: '出口補貼 vs. 舉債融通的農業出口補貼',
    prompt: '一位參議員主張：「進口配額會激怒貿易夥伴，不如改用出口補貼來縮減貿易逆差。」(a) 若出口補貼維持財政平衡，能否縮減逆差？(b) 若政府補貼農產品出口卻「不增稅也不減其他支出（擴大財政赤字）」，最終淨出口會怎麼變？',
    steps: [
      '(a) 不認同參議員。維持財政平衡的出口補貼只會使外匯需求線右移，推升美元實質升值，但 S 與 I 未變，總體淨出口 NX 完全不變（進出口同幅增加）。',
      '(b) 若未增稅或減支，補貼會擴大政府預算赤字，使國民儲蓄 S 左移！',
      '結果雙重夾擊：可貸資金供給左移使利率 r 上升、排擠投資 I 並壓低 NCO（外匯供給左移），同時出口補貼又使外匯需求右移，美元將大幅升值。',
      '最終淨出口（= NCO）反而「下降」，貿易逆差不減反增（進口增幅超過出口增幅）。'
    ]
  },
  {
    id: 'p7',
    title: '歐洲實質利率全面上升的跨國衝擊',
    prompt: '假設歐洲各國的實質利率全面上升。這將如何影響美國的淨資本流出（NCO）、淨出口（NX）、美國實質利率（r）以及美元實質匯率（E）？',
    steps: [
      '歐洲資產報酬率提高，吸引美國與全球資金流向歐洲，導致美國在任何利率下的淨資本流出（NCO）向右移動（資金外流增加）。',
      '在美國可貸資金市場，因需求包含 I + NCO，NCO 右移帶動可貸資金需求右移，推升美國實質利率 r 上升（部分抑制了國內投資 I）。',
      '即使利率上升部分抵銷外流，均衡 NCO 仍淨增加；根據 NX = NCO，美國淨出口必然上升。',
      '在外匯市場，NCO 增加使美元供給右移，導致美元實質貶值（E 下降），進而刺激出口、抑制進口以達成更高的淨出口。'
    ]
  },
  {
    id: 'p8',
    title: 'NCO 彈性與出口彈性如何左右儲蓄增加的效果？',
    prompt: '假設美國民眾決定提高民間儲蓄。(a) 若美國 NCO 對實質利率的彈性非常高，儲蓄增加對美國國內投資的影響會很大還是很小？(b) 若美國出口對實質匯率的彈性非常低，儲蓄增加對美元實質匯率的影響會很大還是很小？',
    steps: [
      '民間儲蓄增加使可貸資金供給線右移，壓低實質利率並增加 NCO。',
      '(a) 影響「很小」：當 NCO 對利率極度敏感（NCO 曲線非常平緩）時，利率只要微幅下降就會引發大量資金流向海外，絕大部分新增儲蓄都會轉化為 NCO 而非國內投資 I。',
      '(b) 影響「很大」：當出口對匯率極不敏感（外匯需求線非常陡峭）時，為了讓淨出口增加到足以匹配上升的 NCO，美元實質匯率必須「大幅貶值」才能重新達成外匯市場均衡。'
    ]
  }
]
