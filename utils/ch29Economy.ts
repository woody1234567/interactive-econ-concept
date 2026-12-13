/**
 * Pure TypeScript economic models, numerical calculators, and static data
 * for Chapter 29: The Monetary System (貨幣制度).
 */

// ---------------------------------------------------------------------------
// 1. Money Measures (M1 / M2) & Gold Element Filter
// ---------------------------------------------------------------------------

export interface MoneyStockBreakdown {
  currency: number
  checkableAndDemandDeposits: number
  m2OnlyAssets: number
  m1: number
  m2: number
}

export const US_MONEY_STOCK_DATA: MoneyStockBreakdown = {
  currency: 1100,
  checkableAndDemandDeposits: 1381,
  m2OnlyAssets: 7932,
  m1: 2481,
  m2: 10413
}

export function calcCurrencyPerAdult(currencyBillions: number, adultsMillions: number): number {
  if (adultsMillions <= 0) return 0
  return (currencyBillions * 1000) / adultsMillions
}

export interface LiquidityItem {
  id: string
  nameZh: string
  nameEn: string
  liquidityRank: number // 1 = most liquid, 6 = least liquid
  category: '貨幣（M1）' | '準貨幣（M2 非 M1）' | '高流動性金融資產' | '低流動性實物資產'
  description: string
}

export const LIQUIDITY_ITEMS: LiquidityItem[] = [
  {
    id: 'cash',
    nameZh: '現金與活期存款',
    nameEn: 'Currency & Demand Deposits',
    liquidityRank: 1,
    category: '貨幣（M1）',
    description: '可直接用於購買商品與服務，是最具流動性的交易媒介。'
  },
  {
    id: 'savings',
    nameZh: '儲蓄存款／貨幣市場基金',
    nameEn: 'Savings Deposits & Money Market Funds',
    liquidityRank: 2,
    category: '準貨幣（M2 非 M1）',
    description: '雖通常不能直接開支票付款，但幾乎可零成本立即轉入活期帳戶。'
  },
  {
    id: 'stocks',
    nameZh: '上市股票與債券',
    nameEn: 'Stocks & Government Bonds',
    liquidityRank: 3,
    category: '高流動性金融資產',
    description: '可在證券市場快速賣出換現，但需要手續費且價格可能波動。'
  },
  {
    id: 'gold-jewelry',
    nameZh: '黃金與貴金屬',
    nameEn: 'Gold & Precious Metals',
    liquidityRank: 4,
    category: '低流動性實物資產',
    description: '具有內在價值與抗通膨特性，但需檢驗純度並透過銀樓或交易商變現。'
  },
  {
    id: 'house',
    nameZh: '住宅房地產',
    nameEn: 'Real Estate / House',
    liquidityRank: 5,
    category: '低流動性實物資產',
    description: '價值龐大，但尋找買家、談判與過戶通常耗時數月且交易成本高。'
  },
  {
    id: 'painting',
    nameZh: '名畫與稀有棒球卡',
    nameEn: 'Rembrandt Painting / Rare Baseball Card',
    liquidityRank: 6,
    category: '低流動性實物資產',
    description: '買家市場非常小眾，需透過拍賣或專門管道估價，變現最費時費力。'
  }
]

export interface GoldFilterStep {
  id: string
  criterion: string
  eliminated: string
  remainingCount: number
  reason: string
}

export const GOLD_FILTER_STEPS: GoldFilterStep[] = [
  {
    id: 'gas',
    criterion: '關卡 1：常溫不能是氣體',
    eliminated: '惰性氣體（氦、氖、氬等）',
    remainingCount: 112,
    reason: '雖然化學性質極度穩定，但裝在瓶子裡的氣體一打開就全跑光，你會瞬間破產。'
  },
  {
    id: 'reactive',
    criterion: '關卡 2：不會腐蝕或遇空氣起火',
    eliminated: '鋰、鈉等 38 種高活性元素',
    remainingCount: 74,
    reason: '鋰接觸空氣會劇烈燃燒甚至燒穿水泥牆，誰也不想把錢包變成燃燒彈。'
  },
  {
    id: 'radioactive',
    criterion: '關卡 3：不能具有放射性',
    eliminated: '鉕、鑀等底部兩排放射性元素',
    remainingCount: 30,
    reason: '把鑀放進口袋裡一年後，你大概就沒命花這些錢了。'
  },
  {
    id: 'rarity',
    criterion: '關卡 4：稀有但不能極度罕見',
    eliminated: '過於常見的元素與隕石才有的鋨',
    remainingCount: 5,
    reason: '篩選後只剩五種貴金屬：銠、鈀、銀、鉑、金。'
  },
  {
    id: 'final',
    criterion: '關卡 5：不氧化、古代能發現且熔點適中',
    eliminated: '銀（易氧化發黑）、銠與鈀（19世紀才發現）、鉑（熔點逾 3,000°F）',
    remainingCount: 1,
    reason: '只有「黃金」既不易變質、可在河床取得，熔點也足夠低讓古代工匠鑄造金幣。'
  }
]

// ---------------------------------------------------------------------------
// 2. Fractional-Reserve Banking & Money Multiplier
// ---------------------------------------------------------------------------

export interface BankRound {
  round: number
  bankName: string
  deposit: number
  reserves: number
  loan: number
  cumulativeMoneyCreated: number // deposits across all banks up to this round
}

export function calcMoneyMultiplier(reserveRatio: number): number {
  if (reserveRatio <= 0 || reserveRatio > 1) {
    throw new RangeError('Reserve ratio must be in (0, 1]')
  }
  return 1 / reserveRatio
}

export function calcTotalMoneyFromReserves(reserves: number, reserveRatio: number): number {
  return reserves * calcMoneyMultiplier(reserveRatio)
}

export function simulateFractionalReserveRounds(
  initialDeposit: number,
  reserveRatio: number,
  rounds = 6
): BankRound[] {
  const safeR = Math.max(0.01, Math.min(1, reserveRatio))
  const labels = [
    '第一國家銀行',
    '第二國家銀行',
    '第三國家銀行',
    '第四國家銀行',
    '第五國家銀行',
    '第六國家銀行',
    '第七國家銀行',
    '第八國家銀行'
  ]
  const results: BankRound[] = []
  let currentDeposit = initialDeposit
  let cumulative = 0

  for (let i = 0; i < rounds; i++) {
    const reserves = currentDeposit * safeR
    const loan = currentDeposit - reserves
    cumulative += currentDeposit
    results.push({
      round: i + 1,
      bankName: labels[i] ?? `第 ${i + 1} 銀行`,
      deposit: currentDeposit,
      reserves,
      loan,
      cumulativeMoneyCreated: cumulative
    })
    currentDeposit = loan
    if (currentDeposit < 0.005) break
  }

  return results
}

export function calcFirstBankMoneySupply(initialDeposit: number, reserveRatio: number): {
  deposits: number
  reserves: number
  loans: number
  moneySupplyAfterFirstBank: number
} {
  const safeR = Math.max(0.01, Math.min(1, reserveRatio))
  const reserves = initialDeposit * safeR
  const loans = initialDeposit - reserves
  // Depositors hold demand deposits (initialDeposit), borrowers hold currency (loans)
  return {
    deposits: initialDeposit,
    reserves,
    loans,
    moneySupplyAfterFirstBank: initialDeposit + loans
  }
}

// ---------------------------------------------------------------------------
// 3. Bank Capital, Leverage & Insolvency
// ---------------------------------------------------------------------------

export interface BankBalanceSheetInput {
  initialAssets: number
  leverageRatio: number
  assetChangePercent: number // e.g., -5 for -5%, +5 for +5%
}

export type BankHealthStatus = 'healthy' | 'under-capitalized' | 'zero-equity' | 'insolvent'

export interface BankBalanceSheetResult {
  initialAssets: number
  initialCapital: number
  initialLiabilities: number
  leverageRatio: number
  newAssets: number
  newLiabilities: number
  newCapital: number
  capitalChangeAmount: number
  capitalChangePercent: number
  newLeverageRatio: number | null
  status: BankHealthStatus
}

export function calcBankLeverageImpact(input: BankBalanceSheetInput): BankBalanceSheetResult {
  const safeLeverage = Math.max(1, input.leverageRatio)
  const initialAssets = Math.max(100, input.initialAssets)
  const initialCapital = initialAssets / safeLeverage
  const initialLiabilities = initialAssets - initialCapital

  const delta = initialAssets * (input.assetChangePercent / 100)
  const newAssets = initialAssets + delta
  const newLiabilities = initialLiabilities
  const newCapital = newAssets - newLiabilities
  const capitalChangeAmount = newCapital - initialCapital
  const capitalChangePercent = (capitalChangeAmount / initialCapital) * 100

  let status: BankHealthStatus = 'healthy'
  if (newCapital < -0.0001) {
    status = 'insolvent'
  } else if (Math.abs(newCapital) <= 0.0001) {
    status = 'zero-equity'
  } else if (newCapital < initialCapital * 0.6) {
    status = 'under-capitalized'
  }

  return {
    initialAssets,
    initialCapital,
    initialLiabilities,
    leverageRatio: safeLeverage,
    newAssets,
    newLiabilities,
    newCapital,
    capitalChangeAmount,
    capitalChangePercent,
    newLeverageRatio: newCapital > 0 ? newAssets / newCapital : null,
    status
  }
}

export function calcHappyBankDefault(): {
  initial: { reserves: number; loans: number; deposits: number; capital: number; assets: number; leverage: number }
  afterDefault: { reserves: number; loans: number; deposits: number; capital: number; assets: number; assetDropPct: number; capitalDropPct: number }
} {
  const capital = 200
  const deposits = 800
  const reserves = deposits * 0.125 // 100
  const assets = capital + deposits // 1000
  const loans = assets - reserves // 900
  const leverage = assets / capital // 5

  const defaultLoss = loans * 0.1 // 90
  const newLoans = loans - defaultLoss // 810
  const newAssets = reserves + newLoans // 910
  const newCapital = newAssets - deposits // 110

  return {
    initial: { reserves, loans, deposits, capital, assets, leverage },
    afterDefault: {
      reserves,
      loans: newLoans,
      deposits,
      capital: newCapital,
      assets: newAssets,
      assetDropPct: ((newAssets - assets) / assets) * 100,
      capitalDropPct: ((newCapital - capital) / capital) * 100
    }
  }
}

// ---------------------------------------------------------------------------
// 4. Monetary Control with Currency Drain & Excess Reserves (incl. Elmendyn)
// ---------------------------------------------------------------------------

export interface GeneralMoneySupplyResult {
  monetaryBase: number
  currencyDepositRatio: number
  reserveRatio: number
  effectiveMultiplier: number
  moneySupply: number
  currency: number
  deposits: number
  reserves: number
}

/**
 * Given monetary base B = C + R, currency-to-deposit ratio cr = C/D,
 * and total reserve ratio rr = R/D (required + excess):
 *   M = C + D = B * (1 + cr) / (cr + rr)
 */
export function calcGeneralMoneySupply(
  monetaryBase: number,
  currencyDepositRatio: number,
  reserveRatio: number
): GeneralMoneySupplyResult {
  const cr = Math.max(0, currencyDepositRatio)
  const rr = Math.max(0.01, Math.min(1, reserveRatio))
  const deposits = monetaryBase / (cr + rr)
  const currency = deposits * cr
  const reserves = deposits * rr
  const moneySupply = currency + deposits
  const effectiveMultiplier = moneySupply / monetaryBase

  return {
    monetaryBase,
    currencyDepositRatio: cr,
    reserveRatio: rr,
    effectiveMultiplier,
    moneySupply,
    currency,
    deposits,
    reserves
  }
}

export interface ElmendynScenario {
  id: string
  label: string
  description: string
  currency: number
  deposits: number
  reserves: number
  moneySupply: number
  multiplier: number
}

export function getElmendynScenarios(base = 2000): ElmendynScenario[] {
  const sA = {
    id: 'a',
    label: '全抱現金',
    description: '居民不存銀行，將 2,000 張一元鈔票全部放在錢包與家中。',
    currency: base,
    deposits: 0,
    reserves: 0,
    moneySupply: base,
    multiplier: 1
  }
  const sBRes = calcGeneralMoneySupply(base, 0, 1)
  const sB: ElmendynScenario = {
    id: 'b',
    label: '全存銀行・100% 準備',
    description: '居民把所有鈔票存入銀行，且銀行保留全部存款不放貸。',
    currency: sBRes.currency,
    deposits: sBRes.deposits,
    reserves: sBRes.reserves,
    moneySupply: sBRes.moneySupply,
    multiplier: sBRes.effectiveMultiplier
  }
  const sCRes = calcGeneralMoneySupply(base, 1, 1)
  const sC: ElmendynScenario = {
    id: 'c',
    label: '現金存款各半・100% 準備',
    description: '居民持有等額現金與活期存款，銀行維持 100% 準備率。',
    currency: sCRes.currency,
    deposits: sCRes.deposits,
    reserves: sCRes.reserves,
    moneySupply: sCRes.moneySupply,
    multiplier: sCRes.effectiveMultiplier
  }
  const sDRes = calcGeneralMoneySupply(base, 0, 0.1)
  const sD: ElmendynScenario = {
    id: 'd',
    label: '全存銀行・10% 準備',
    description: '居民全數存入銀行，銀行僅留 10% 準備金並貸出其餘 90%。',
    currency: sDRes.currency,
    deposits: sDRes.deposits,
    reserves: sDRes.reserves,
    moneySupply: sDRes.moneySupply,
    multiplier: sDRes.effectiveMultiplier
  }
  const sERes = calcGeneralMoneySupply(base, 1, 0.1)
  const sE: ElmendynScenario = {
    id: 'e',
    label: '現金存款各半・10% 準備',
    description: '居民同時持有等額現金與存款，銀行維持 10% 準備率（部分現金外流削弱了乘數）。',
    currency: sERes.currency,
    deposits: sERes.deposits,
    reserves: sERes.reserves,
    moneySupply: sERes.moneySupply,
    multiplier: sERes.effectiveMultiplier
  }
  return [sA, sB, sC, sD, sE]
}

// ---------------------------------------------------------------------------
// 5. Monetary Policy Tools Catalog
// ---------------------------------------------------------------------------

export interface MonetaryToolInfo {
  id: string
  group: 'reserves' | 'ratio'
  nameZh: string
  nameEn: string
  frequency: string
  expansionAction: string
  expansionChain: string[]
  contractionAction: string
  contractionChain: string[]
  note: string
}

export const MONETARY_TOOLS: MonetaryToolInfo[] = [
  {
    id: 'omo',
    group: 'reserves',
    nameZh: '公開市場操作',
    nameEn: 'Open-Market Operations',
    frequency: '最常使用（日常彈性調控）',
    expansionAction: '向市場買進政府公債',
    expansionChain: ['央行印鈔付款給公眾', '銀行體系準備金增加', '乘數放貸擴張 → 貨幣供給上升'],
    contractionAction: '向市場賣出政府公債',
    contractionChain: ['公眾提領存款付錢給央行', '銀行體系準備金減少', '放款收縮 → 貨幣供給下降'],
    note: '不需修改法規即可每天微調任意金額，是央行最主要、最靈活的政策工具。'
  },
  {
    id: 'discount',
    group: 'reserves',
    nameZh: '貼現率與對銀行放款',
    nameEn: 'Discount Rate & Bank Lending',
    frequency: '危機救急與利率引導',
    expansionAction: '調降貼現率／擴大放款額度',
    expansionChain: ['銀行向央行借錢更便宜', '體系準備金增加', '可用放款變多 → 貨幣供給上升'],
    contractionAction: '調升貼現率／縮減放款額度',
    contractionChain: ['銀行向央行借款成本變高', '體系準備金減少', '銀行縮減放款 → 貨幣供給下降'],
    note: '除傳統貼現窗口外，危機時央行也可透過「定期拍賣機制」設定放款總量，由銀行競標決定利率。'
  },
  {
    id: 'reserve-req',
    group: 'ratio',
    nameZh: '法定準備率',
    nameEn: 'Reserve Requirements',
    frequency: '極少調整（對銀行衝擊大）',
    expansionAction: '調降法定準備率',
    expansionChain: ['銀行每筆存款需鎖住的錢變少', '貨幣乘數 (1/R) 上升', '可創造更多存款 → 貨幣供給上升'],
    contractionAction: '調升法定準備率',
    contractionChain: ['銀行必須增持更多準備金', '貨幣乘數 (1/R) 下降', '被迫縮減放款 → 貨幣供給下降'],
    note: '調高法定準備率會立刻打亂銀行營運；加上近年銀行常自願持有超額準備，此工具效果已明顯弱化。'
  },
  {
    id: 'ior',
    group: 'ratio',
    nameZh: '準備金付息',
    nameEn: 'Interest on Reserves',
    frequency: '現代重要利率地板工具',
    expansionAction: '調降準備金利率',
    expansionChain: ['把錢停在央行利息變低', '銀行更願意貸放出去（準備率下降）', '貨幣乘數上升 → 貨幣供給上升'],
    contractionAction: '調升準備金利率',
    contractionChain: ['把錢停在央行無風險賺更高息', '銀行減少對外放款（準備率上升）', '貨幣乘數下降 → 貨幣供給下降'],
    note: '2008 年後啟用，替短期市場利率設下「地板」；即使央行資產負債表龐大，也能藉此收緊市場資金。'
  }
]

// ---------------------------------------------------------------------------
// 6. Federal Funds Market (Reserves Supply & Demand)
// ---------------------------------------------------------------------------

/**
 * Simple linear reserve demand curve: r = 9 - 0.08 * Q_R (Q_R in billions, r in %).
 * Equilibrium at Q_R = 50 -> r = 5.0%.
 * Open-market purchase increases Q_R (shifts supply right) -> lowers r.
 */
export function calcFedFundsRate(reservesBillions: number): number {
  const raw = 9 - 0.08 * reservesBillions
  return Math.max(0.25, Math.min(8.5, Number(raw.toFixed(2))))
}

export function calcReservesForTargetRate(targetRate: number): number {
  const q = (9 - targetRate) / 0.08
  return Math.max(10, Math.min(105, Number(q.toFixed(1))))
}

// ---------------------------------------------------------------------------
// 7. Assessment Data: Flashcards, Quick Check MC, Problems & Applications
// ---------------------------------------------------------------------------

export interface FlashcardItem {
  termZh: string
  termEn: string
  definition: string
  example: string
}

export const CH29_FLASHCARDS: FlashcardItem[] = [
  {
    termZh: '貨幣',
    termEn: 'Money',
    definition: '經濟體中人們經常用来彼此購買商品與服務的一組資產。',
    example: '錢包裡的現金與支票存款都是貨幣，但股票或房子不是。'
  },
  {
    termZh: '交易媒介',
    termEn: 'Medium of Exchange',
    definition: '買方在購買商品與服務時交給賣方的物品，免除「雙重需求巧合」的限制。',
    example: '用 100 元紙鈔買午餐，店家因為相信別人也會收這張鈔票而樂意接受。'
  },
  {
    termZh: '計價單位',
    termEn: 'Unit of Account',
    definition: '人們用來標示價格與記錄債務的共同尺度。',
    example: '襯衫標價 900 元、漢堡標價 90 元，而不是標示成「10 個漢堡」。'
  },
  {
    termZh: '價值儲存',
    termEn: 'Store of Value',
    definition: '讓人們能將購買力從現在轉移到未來的物品。',
    example: '今天賣咖啡賺來的錢，可留到下週去買鞋或繳房租。'
  },
  {
    termZh: '流動性',
    termEn: 'Liquidity',
    definition: '某項資產轉換成經濟體交易媒介的難易程度與速度。',
    example: '現金流動性最高，股票次之，房子與古董畫作流動性低。'
  },
  {
    termZh: '商品貨幣與法定貨幣',
    termEn: 'Commodity vs. Fiat Money',
    definition: '商品貨幣具有內在價值（不當貨幣也有用）；法定貨幣本身沒有內在價值，靠政府法令與社會共識通行。',
    example: '黃金與戰俘營香菸屬商品貨幣；各國現代紙鈔屬法定貨幣。'
  },
  {
    termZh: '準備金與準備率',
    termEn: 'Reserves & Reserve Ratio',
    definition: '準備金是銀行收受存款後未貸出、留在金庫或央行的金額；準備率為準備金占總存款的比例。',
    example: '收進 100 元存款、保留 10 元沒借出去，準備率就是 10%。'
  },
  {
    termZh: '貨幣乘數',
    termEn: 'Money Multiplier',
    definition: '銀行體系每擁有 1 元準備金所能創造出的貨幣總額，在無現金外流下等於準備率的倒數 1/R。',
    example: '若準備率為 10% (0.1)，貨幣乘數為 10，100 元準備金最多創造 1,000 元存款。'
  },
  {
    termZh: '銀行資本與槓桿率',
    termEn: 'Bank Capital & Leverage Ratio',
    definition: '銀行資本是股東投入的資金（資產減負債）；槓桿率為銀行總資產對銀行資本的比率。',
    example: '總資產 1,000 元、資本 50 元時槓桿率為 20 倍，資產漲跌 5% 會讓資本增減 100%。'
  },
  {
    termZh: '公開市場操作',
    termEn: 'Open-Market Operations',
    definition: '中央銀行在債券市場買進或賣出政府公債，是日常調節貨幣供給最常用的工具。',
    example: '央行買進公債會釋出準備金、擴張貨幣供給；賣出公債則收回資金。'
  },
  {
    termZh: '貼現率',
    termEn: 'Discount Rate',
    definition: '商業銀行直接向中央銀行借款時所需支付的利率。',
    example: '調升貼現率會提高銀行借款成本，抑制準備金與貨幣供給。'
  },
  {
    termZh: '聯邦資金利率',
    termEn: 'Federal Funds Rate',
    definition: '銀行之間互相進行短期（通常為隔夜）準備金借貸的利率，是央行政策的重要目標利率。',
    example: '央行透過買進公債壓低此利率（等同擴張貨幣供給），賣出公債推升此利率。'
  }
]

export interface QuizQuestion {
  id: string
  prompt: string
  options: { id: string; text: string }[]
  correctId: string
  explanation: string
}

export const CH29_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    prompt: '一國的貨幣供給（Money Supply）包含下列各項，但何者「除外」？',
    options: [
      { id: 'a', text: '金屬硬幣' },
      { id: 'b', text: '紙鈔通貨' },
      { id: 'c', text: '信用卡可用的信用額度' },
      { id: 'd', text: '可透過簽帳金融卡（Debit Card）動用的銀行存款餘額' }
    ],
    correctId: 'c',
    explanation: '信用卡只是「延後付款」的工具，刷卡時是發卡銀行先墊付，日後你仍須用活期帳戶餘額還款；真正算作貨幣的是存款餘額本身。'
  },
  {
    id: 'q2',
    prompt: 'Chloe 從錢包拿出 $100 現金存入支票帳戶。如果銀行把 $100 全部列為準備金，貨幣供給會______；但如果銀行把其中一部分放貸出去，貨幣供給會______。',
    options: [
      { id: 'a', text: '增加；增加更多' },
      { id: 'b', text: '增加；增加較少' },
      { id: 'c', text: '不變；增加' },
      { id: 'd', text: '減少；減少較少' }
    ],
    correctId: 'c',
    explanation: '單純存入現金只是把「通貨」變成「活期存款」，若銀行保留 100% 準備金則貨幣總量不變；一旦銀行把部分資金借出去，市場上同時存在原存款與新借出的現金，貨幣供給便會增加。'
  },
  {
    id: 'q3',
    prompt: '如果銀行的準備率為 1/4（25%），且中央銀行讓銀行體系的準備金增加了 $120，在不考慮現金外流與超額準備下，貨幣供給最多會增加多少？',
    options: [
      { id: 'a', text: '$90' },
      { id: 'b', text: '$150' },
      { id: 'c', text: '$160' },
      { id: 'd', text: '$480' }
    ],
    correctId: 'd',
    explanation: '貨幣乘數 = 1 / R = 1 / (1/4) = 4。準備金增加 $120，貨幣供給最多增加 $120 × 4 = $480。'
  },
  {
    id: 'q4',
    prompt: '某銀行擁有 $200 的銀行資本（Capital），且槓桿率（Leverage Ratio）為 5。如果該銀行的總資產價值下跌 10%，它的銀行資本會降為多少？',
    options: [
      { id: 'a', text: '$100' },
      { id: 'b', text: '$150' },
      { id: 'c', text: '$180' },
      { id: 'd', text: '$185' }
    ],
    correctId: 'a',
    explanation: '槓桿率 = 總資產 / 資本 → 總資產 = $200 × 5 = $1,000，負債為 $800。資產下跌 10% 變成 $900，負債不變仍是 $800，因此新資本 = $900 - $800 = $100（capital 跌幅 50%，正好是資產跌幅的 5 倍）。'
  },
  {
    id: 'q5',
    prompt: '中央銀行的下列哪一項行動會「減少」貨幣供給？',
    options: [
      { id: 'a', text: '公開市場買進政府公債' },
      { id: 'b', text: '調降銀行的法定準備率' },
      { id: 'c', text: '調升對銀行準備金支付的利率' },
      { id: 'd', text: '調降貼現率（讓銀行向央行借款更便宜）' }
    ],
    correctId: 'c',
    explanation: '提高準備金利率會讓銀行更願意把錢留在央行賺取無風險利息，而非放貸給民間，因此準備率提高、貨幣乘數下降，貨幣供給隨之減少。'
  },
  {
    id: 'q6',
    prompt: '在部分準備銀行制度下，即使中央銀行沒有採取任何緊縮行動，只要家戶決定持有______現金，或是銀行決定持有______超額準備，貨幣供給都會下降。',
    options: [
      { id: 'a', text: '更多；更多' },
      { id: 'b', text: '更多；更少' },
      { id: 'c', text: '更少；更多' },
      { id: 'd', text: '更少；更少' }
    ],
    correctId: 'a',
    explanation: '家戶多抱現金會減少流入銀行的準備金；銀行多留超額準備會降低放貸比例與貨幣乘數。兩者都會導致貨幣供給萎縮。'
  }
]

export interface ProblemItem {
  id: string
  title: string
  prompt: string
  steps: string[]
}

export const CH29_PROBLEMS: ProblemItem[] = [
  {
    id: 'p1',
    title: '哪些算美國經濟裡的貨幣？',
    prompt: '從「交易媒介、計價單位、價值儲存」三大職能判斷，以下四項是否屬於美國經濟中的貨幣：(a) 1 美分硬幣 (b) 墨西哥披索 (c) 畢卡索名畫 (d) 塑膠信用卡。',
    steps: [
      '(a) 1 美分硬幣：是貨幣。雖然面額小，但它同時具備交易媒介、計價單位與價值儲存三大職能。',
      '(b) 墨西哥披索：不算美國的貨幣。它在美國境內不被廣泛接受作為交易媒介或標價單位（僅能算外幣價值儲存資產）。',
      '(c) 畢卡索名畫：不是貨幣。雖然是非常好的價值儲存工具，但幾乎無法直接拿去買菜或作為計價單位。',
      '(d) 塑膠信用卡：不是貨幣。信用卡只是延後付款的借貸工具，真正清償帳單的是你支票帳戶裡的存款餘額。'
    ]
  },
  {
    id: 'p2',
    title: '叔叔開支票還銀行貸款，他變窮了嗎？',
    prompt: '你的叔叔用自己支票帳戶開出一張 $100 的支票，清償他欠第十國家銀行（TNB）的 $100 貸款。這對叔叔與銀行的 T 字帳有何影響？叔叔的財富改變了嗎？',
    steps: [
      '對叔叔而言：資產端的「支票存款」減少 $100，負債端的「銀行貸款」也減少 $100，資產與負債同步縮減。',
      '對銀行（TNB）而言：資產端的「放款」減少 $100，負債端的「存款」也減少 $100。',
      '叔叔的財富（淨值 = 資產 − 負債）完全沒有改變，因為資產和負債同時減少了 $100；不過，這筆交易確實讓經濟體中的活期存款（貨幣供給）減少了 $100。'
    ]
  },
  {
    id: 'p3',
    title: '床底下的 $100 存進銀行',
    prompt: '假設你把藏在床底下的 $100 現金存入銀行。若這筆錢留在銀行體系作為準備金，且銀行維持 10% 的準備率，銀行體系的總存款增加多少？貨幣供給增加多少？',
    steps: [
      '準備率 R = 10% = 0.1，因此貨幣乘數 = 1 / 0.1 = 10。',
      '銀行體系新增 $100 準備金後，總存款最多可增加 $100 × 10 = $1,000。',
      '但別忘了：原先這 $100 就在你手上算作貨幣（通貨），存進去後現金減少 $100、存款增加 $1,000，所以「貨幣供給的淨增加量」= $1,000 − $100 = $900。'
    ]
  },
  {
    id: 'p4',
    title: '快樂銀行（Happy Bank）的槓桿與違約衝擊',
    prompt: '快樂銀行起始資本為 $200，收受 $800 存款，保留存款的 12.5%（1/8）當準備金，其餘全數放貸。若 10% 的借款人違約導致貸款變成呆帳，該銀行資產與資本各下跌幾趴？',
    steps: [
      '起始資產負債表：準備金 = $800 × 12.5% = $100；總資金 $1,000，扣除準備金後放款 = $900；負債（存款）$800，資本 $200。',
      '槓桿率 = 總資產 / 資本 = $1,000 / $200 = 5。',
      '10% 貸款違約：損失 = $900 × 10% = $90。新放款 = $810，新總資產 = $100 + $810 = $910。存款負債仍是 $800，新資本 = $910 − $800 = $110。',
      '資產下跌幅度 = $90 / $1,000 = 9%；資本下跌幅度 = $90 / $200 = 45%。資本跌幅正好是資產跌幅的 5 倍（等於槓桿率）！'
    ]
  },
  {
    id: 'p5',
    title: '央行想擴張貨幣供給 $4,000 萬，該買多少債券？',
    prompt: '假設法定準備率為 20%，銀行不持有超額準備，且公眾完全不持有現金。中央銀行想透過公開市場操作讓貨幣供給增加 $4,000 萬，該買進還是賣出債券？金額是多少？',
    steps: [
      '要讓貨幣供給「增加」，央行必須「買進」政府公債，將新準備金注入銀行體系。',
      '法定準備率 R = 20% = 0.2，貨幣乘數 = 1 / 0.2 = 5。',
      '目標增量 $4,000 萬 ÷ 貨幣乘數 5 = $800 萬。因此央行需要買進 $800 萬的政府公債。'
    ]
  },
  {
    id: 'p6',
    title: '艾爾門丁（Elmendyn）小鎮的 2,000 張一元鈔票',
    prompt: 'Elmendyn 經濟體共有 2,000 張 1 元紙鈔。在 (a) 全抱現金、(b) 全存銀行且 100% 準備、(c) 現金存款各半且 100% 準備、(d) 全存銀行且 10% 準備、(e) 現金存款各半且 10% 準備 五種情況下，貨幣供給各是多少？',
    steps: [
      '(a) 全抱現金：貨幣供給 = $2,000。',
      '(b) 全存銀行、100% 準備：所有現金換成活期存款，貨幣供給 = $2,000。',
      '(c) 現金存款各半、100% 準備：現金 $1,000 + 存款 $1,000 = $2,000。',
      '(d) 全存銀行、10% 準備：貨幣乘數 = 1 / 0.1 = 10，貨幣供給 = $2,000 × 10 = $20,000。',
      '(e) 現金存款各半、10% 準備：設現金 C = 存款 D，且準備金 R = 0.1D。總基礎貨幣 C + R = D + 0.1D = 1.1D = $2,000 → D ≈ $1,818.18，C ≈ $1,818.18，總貨幣供給 M = C + D ≈ $3,636.36。'
    ]
  }
]
