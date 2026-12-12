export interface CompensatingPreset {
  id: string
  pleasantJob: string
  unpleasantJob: string
  defaultDisutility: number
  nonmonetaryNote: string
}

export const COMPENSATING_PRESETS: CompensatingPreset[] = [
  {
    id: 'beach-garbage',
    pleasantJob: '海灘許可證巡查員',
    unpleasantJob: '凌晨垃圾車清潔員',
    defaultDisutility: 12,
    nonmonetaryNote: '海灘巡查員白天在海邊悠閒散步；垃圾車清潔員則需在天亮前起床，駕駛吵雜且氣味不佳的車輛清運垃圾。'
  },
  {
    id: 'office-miner',
    pleasantJob: '一般室內行政人員',
    unpleasantJob: '地下煤礦開採工',
    defaultDisutility: 16,
    nonmonetaryNote: '相同學歷條件下，煤礦工必須承受黑暗、粉塵、職業傷害與長期健康風險，因此市場需支付更高的補償性工資。'
  },
  {
    id: 'day-night',
    pleasantJob: '工廠日班作業員',
    unpleasantJob: '工廠大夜班作業員',
    defaultDisutility: 10,
    nonmonetaryNote: '大夜班必須晚上工作、白天睡覺，與多數人的作息及家庭社交生活衝突，雇主必須加發夜班津貼才能招到足夠人力。'
  },
  {
    id: 'prof-lawyer',
    pleasantJob: '大學經濟學教授',
    unpleasantJob: '大型事務所企業律師',
    defaultDisutility: 14,
    nonmonetaryNote: '同樣受過長期高等教育，教授享有高度自主權與教學研究的成就感；律師與醫師的較高薪資，某種程度上補償了高壓與較少的個人彈性。'
  }
]

export interface LaborEquilibrium {
  wage: number
  employment: number
  supplyIntercept: number
  demandIntercept: number
}

export interface CompensatingDifferentialResult {
  disutility: number
  pleasant: LaborEquilibrium
  unpleasant: LaborEquilibrium
  wageDifferential: number
  employmentGap: number
}

/**
 * Dual labor market model for Compensating Differentials.
 * Demand in both markets: W = 42 - 0.25 * L
 * Pleasant job supply:   W = max(2, 10 - 0.5 * disutility) + 0.25 * L
 * Unpleasant job supply: W = 10 + 0.5 * disutility + 0.25 * L
 */
export function computeCompensatingDifferential(disutility: number): CompensatingDifferentialResult {
  const clamped = Math.max(0, Math.min(20, disutility))
  const demandIntercept = 42
  const slope = 0.25
  const baseSupply = 10

  const pleasantIntercept = Math.max(2, baseSupply - 0.5 * clamped)
  const unpleasantIntercept = baseSupply + 0.5 * clamped

  const pleasantL = (demandIntercept - pleasantIntercept) / (2 * slope)
  const pleasantW = demandIntercept - slope * pleasantL

  const unpleasantL = (demandIntercept - unpleasantIntercept) / (2 * slope)
  const unpleasantW = demandIntercept - slope * unpleasantL

  return {
    disutility: clamped,
    pleasant: {
      wage: Number(pleasantW.toFixed(2)),
      employment: Number(pleasantL.toFixed(1)),
      supplyIntercept: Number(pleasantIntercept.toFixed(2)),
      demandIntercept
    },
    unpleasant: {
      wage: Number(unpleasantW.toFixed(2)),
      employment: Number(unpleasantL.toFixed(1)),
      supplyIntercept: Number(unpleasantIntercept.toFixed(2)),
      demandIntercept
    },
    wageDifferential: Number((unpleasantW - pleasantW).toFixed(2)),
    employmentGap: Number((pleasantL - unpleasantL).toFixed(1))
  }
}

export interface EducationEarningsRow {
  group: 'men' | 'women'
  groupLabel: string
  year: 1975 | 2011
  highSchool: number
  college: number
  premiumPct: number
}

export function computePercentPremium(higher: number, lower: number): number {
  if (lower <= 0) return 0
  return Math.round(((higher - lower) / lower) * 100)
}

export const EDUCATION_EARNINGS_DATA: EducationEarningsRow[] = [
  {
    group: 'men',
    groupLabel: '男性全職受僱者',
    year: 1975,
    highSchool: 48720,
    college: 69146,
    premiumPct: computePercentPremium(69146, 48720) // 42%
  },
  {
    group: 'men',
    groupLabel: '男性全職受僱者',
    year: 2011,
    highSchool: 46038,
    college: 80508,
    premiumPct: computePercentPremium(80508, 46038) // 75%
  },
  {
    group: 'women',
    groupLabel: '女性全職受僱者',
    year: 1975,
    highSchool: 28066,
    college: 37804,
    premiumPct: computePercentPremium(37804, 28066) // 35%
  },
  {
    group: 'women',
    groupLabel: '女性全職受僱者',
    year: 2011,
    highSchool: 32249,
    college: 58229,
    premiumPct: computePercentPremium(58229, 32249) // 81%
  }
]

export interface SkillMarketsResult {
  tradeShock: number
  techShock: number
  skilled: {
    wage: number
    employment: number
    demandIntercept: number
    baselineWage: number
  }
  unskilled: {
    wage: number
    employment: number
    demandIntercept: number
    baselineWage: number
  }
  wageGap: number
  skillPremiumPct: number
}

/**
 * Dual labor market (Skilled vs. Unskilled) responding to international trade & technological change.
 * Both shocks shift skilled labor demand UP and unskilled labor demand DOWN.
 */
export function computeSkillMarkets(tradeShock: number, techShock: number): SkillMarketsResult {
  const trade = Math.max(0, Math.min(10, tradeShock))
  const tech = Math.max(0, Math.min(10, techShock))
  const combined = trade + tech // 0..20

  // Skilled market: Base D: W = 64 - 0.3L, S: W = 20 + 0.2L => Base L=88, W=37.6
  const baseSkilledD = 64
  const skilledD = baseSkilledD + 1.1 * combined
  const skilledSIntercept = 20
  const skilledL = (skilledD - skilledSIntercept) / 0.5
  const skilledW = skilledSIntercept + 0.2 * skilledL
  const baselineSkilledW = skilledSIntercept + 0.2 * ((baseSkilledD - skilledSIntercept) / 0.5)

  // Unskilled market: Base D: W = 44 - 0.3L, S: W = 12 + 0.2L => Base L=64, W=24.8
  const baseUnskilledD = 44
  const unskilledD = Math.max(20, baseUnskilledD - 0.7 * combined)
  const unskilledSIntercept = 12
  const unskilledL = (unskilledD - unskilledSIntercept) / 0.5
  const unskilledW = unskilledSIntercept + 0.2 * unskilledL
  const baselineUnskilledW = unskilledSIntercept + 0.2 * ((baseUnskilledD - unskilledSIntercept) / 0.5)

  const wageGap = skilledW - unskilledW
  const skillPremiumPct = ((skilledW - unskilledW) / unskilledW) * 100

  return {
    tradeShock: trade,
    techShock: tech,
    skilled: {
      wage: Number(skilledW.toFixed(1)),
      employment: Number(skilledL.toFixed(1)),
      demandIntercept: Number(skilledD.toFixed(1)),
      baselineWage: Number(baselineSkilledW.toFixed(1))
    },
    unskilled: {
      wage: Number(unskilledW.toFixed(1)),
      employment: Number(unskilledL.toFixed(1)),
      demandIntercept: Number(unskilledD.toFixed(1)),
      baselineWage: Number(baselineUnskilledW.toFixed(1))
    },
    wageGap: Number(wageGap.toFixed(1)),
    skillPremiumPct: Number(skillPremiumPct.toFixed(1))
  }
}

export interface InvestmentBenchmark {
  id: string
  label: string
  annualReturnPct: number
  highlight?: boolean
}

export const COLLEGE_ROI_BENCHMARKS: InvestmentBenchmark[] = [
  { id: 'college', label: '四年制大學學位', annualReturnPct: 15.2, highlight: true },
  { id: 'stocks', label: '美國股市（60 年平均）', annualReturnPct: 6.8 },
  { id: 'corp-bonds', label: '公司債', annualReturnPct: 2.9 },
  { id: 'gold', label: '黃金', annualReturnPct: 2.3 },
  { id: 'gov-bonds', label: '長期政府公債', annualReturnPct: 2.2 },
  { id: 'housing', label: '房地產', annualReturnPct: 0.4 }
]

export interface CollegeInvestmentResult {
  tuitionAndFees: number
  foregoneEarnings: number
  financialAid: number
  roomAndBoardExcluded: number
  totalEconomicCost: number
  lifetimeEarningsPremium: number
  netLifetimeGain: number
  benefitCostRatio: number
}

export function computeCollegeInvestment(
  tuitionAndFees: number,
  foregoneEarnings: number,
  financialAid: number,
  roomAndBoard: number,
  lifetimeEarningsPremium: number
): CollegeInvestmentResult {
  // Room and board is NOT an opportunity cost of college (you must eat and sleep either way).
  const totalEconomicCost = Math.max(1000, tuitionAndFees + foregoneEarnings - financialAid)
  const netLifetimeGain = lifetimeEarningsPremium - totalEconomicCost
  const benefitCostRatio = lifetimeEarningsPremium / totalEconomicCost

  return {
    tuitionAndFees,
    foregoneEarnings,
    financialAid,
    roomAndBoardExcluded: roomAndBoard,
    totalEconomicCost,
    lifetimeEarningsPremium,
    netLifetimeGain,
    benefitCostRatio: Number(benefitCostRatio.toFixed(2))
  }
}

export interface EducationPolicySimulation {
  collegeSharePct: number
  humanCapital: {
    collegeAvgWage: number
    nonCollegeAvgWage: number
    economyAvgWage: number
    wageGainVsBaseline: number
  }
  signaling: {
    collegeAvgWage: number
    nonCollegeAvgWage: number
    economyAvgWage: number
    wageGainVsBaseline: number
  }
}

/**
 * Compares Human Capital vs. Signaling theories when public policy expands college graduation
 * from 50% (all high-ability workers) up to 100% (bringing in low-ability workers too).
 * Population: 50% high-ability (base $80k), 50% low-ability (base $40k).
 * Human Capital view: college adds +$20k productivity to any graduate.
 * Signaling view: college adds $0 productivity; it only sorts workers.
 */
export function computeEducationPolicySimulation(collegeSharePct: number): EducationPolicySimulation {
  const share = Math.max(50, Math.min(100, collegeSharePct))
  const highShare = 50
  const lowInCollege = share - highShare // 0..50
  const lowWithoutCollege = 100 - share // 50..0

  const highBase = 80
  const lowBase = 40
  const hcBoost = 20

  // Baseline at share = 50%:
  // HC baseline economy avg = 0.5 * 100 + 0.5 * 40 = 70
  // Signaling baseline economy avg = 0.5 * 80 + 0.5 * 40 = 60
  const hcBaselineAvg = 70
  const sigBaselineAvg = 60

  // Human Capital view
  const hcCollegeAvg = (highShare * (highBase + hcBoost) + lowInCollege * (lowBase + hcBoost)) / share
  const hcNonCollegeAvg = lowWithoutCollege > 0 ? lowBase : 0
  const hcEconomyAvg = (highShare * (highBase + hcBoost) + lowInCollege * (lowBase + hcBoost) + lowWithoutCollege * lowBase) / 100

  // Signaling view
  const sigCollegeAvg = (highShare * highBase + lowInCollege * lowBase) / share
  const sigNonCollegeAvg = lowWithoutCollege > 0 ? lowBase : 0
  const sigEconomyAvg = (highShare * highBase + (lowInCollege + lowWithoutCollege) * lowBase) / 100

  return {
    collegeSharePct: share,
    humanCapital: {
      collegeAvgWage: Number(hcCollegeAvg.toFixed(1)),
      nonCollegeAvgWage: Number(hcNonCollegeAvg.toFixed(1)),
      economyAvgWage: Number(hcEconomyAvg.toFixed(1)),
      wageGainVsBaseline: Number((hcEconomyAvg - hcBaselineAvg).toFixed(1))
    },
    signaling: {
      collegeAvgWage: Number(sigCollegeAvg.toFixed(1)),
      nonCollegeAvgWage: Number(sigNonCollegeAvg.toFixed(1)),
      economyAvgWage: Number(sigEconomyAvg.toFixed(1)),
      wageGainVsBaseline: Number((sigEconomyAvg - sigBaselineAvg).toFixed(1))
    }
  }
}

export interface SuperstarOccupation {
  id: string
  name: string
  category: string
  wantsBest: boolean
  scalableTech: boolean
  isSuperstarMarket: boolean
  maxCustomersPerYear: number
  feePerCustomer: number
  explanation: string
}

export const SUPERSTAR_OCCUPATIONS: SuperstarOccupation[] = [
  {
    id: 'actor',
    name: '好萊塢頂尖電影演員',
    category: '影視娛樂',
    wantsBest: true,
    scalableTech: true,
    isSuperstarMarket: true,
    maxCustomersPerYear: 10000000,
    feePerCustomer: 2,
    explanation: '觀眾都想看演技最好的明星，而且電影膠捲與串流可以近乎零邊際成本同時播放給全球數千萬人。'
  },
  {
    id: 'tennis',
    name: '職業網球大滿貫選手',
    category: '職業運動',
    wantsBest: true,
    scalableTech: true,
    isSuperstarMarket: true,
    maxCustomersPerYear: 8000000,
    feePerCustomer: 1.5,
    explanation: '球迷最想觀賞世界頂尖對決，透過電視與網路轉播，一場比賽就能服務數百萬名觀眾。'
  },
  {
    id: 'musician',
    name: '流行樂壇頂尖歌手',
    category: '音樂產業',
    wantsBest: true,
    scalableTech: true,
    isSuperstarMarket: true,
    maxCustomersPerYear: 15000000,
    feePerCustomer: 1,
    explanation: '錄音與串流技術讓最受歡迎的歌手能以極低成本將作品傳送到全球每個角落。'
  },
  {
    id: 'carpenter',
    name: '全國手藝最好的木匠',
    category: '手工技藝',
    wantsBest: true,
    scalableTech: false,
    isSuperstarMarket: false,
    maxCustomersPerYear: 40,
    feePerCustomer: 3500,
    explanation: '雖然人人都想雇用最厲害的木匠，但木工無法大量複製，一年能親手服務的家庭極其有限，因此不會出現千萬年薪的「超級巨星木匠」。'
  },
  {
    id: 'dentist',
    name: '技術最精湛的牙醫師',
    category: '醫療服務',
    wantsBest: true,
    scalableTech: false,
    isSuperstarMarket: false,
    maxCustomersPerYear: 1200,
    feePerCustomer: 300,
    explanation: '牙科治療必須一對一親手操作，無法靠轉播或複製同時服務百萬名病患，因此普通牙醫依然能維持良好收入。'
  },
  {
    id: 'plumber',
    name: '經驗最豐富的水電師傅',
    category: '居家維修',
    wantsBest: true,
    scalableTech: false,
    isSuperstarMarket: false,
    maxCustomersPerYear: 500,
    feePerCustomer: 260,
    explanation: '居家管線維修受限於地理距離與工時，頂尖師傅收費較高，但無法獨占整個市場。'
  }
]

export function computeSuperstarRevenue(occ: SuperstarOccupation): number {
  return occ.maxCustomersPerYear * occ.feePerCustomer
}

export type AboveEqMechanism = 'minimum-wage' | 'union' | 'efficiency-wage'

export interface AboveEquilibriumResult {
  wage: number
  equilibriumWage: number
  equilibriumEmployment: number
  isBinding: boolean
  quantityDemanded: number
  quantitySupplied: number
  actualEmployment: number
  unemployment: number
  unemploymentRatePct: number
  wagePremiumPct: number
}

/**
 * Labor market model for Above-Equilibrium Wages:
 * Demand: W = 36 - 0.2 * L
 * Supply: W = 6 + 0.1 * L
 * Equilibrium: L* = 100 (thousand workers), W* = $16/hr
 */
export function computeAboveEquilibriumLaborMarket(setWage: number): AboveEquilibriumResult {
  const wage = Math.max(8, Math.min(30, setWage))
  const eqWage = 16
  const eqEmployment = 100

  if (wage <= eqWage) {
    return {
      wage,
      equilibriumWage: eqWage,
      equilibriumEmployment: eqEmployment,
      isBinding: false,
      quantityDemanded: eqEmployment,
      quantitySupplied: eqEmployment,
      actualEmployment: eqEmployment,
      unemployment: 0,
      unemploymentRatePct: 0,
      wagePremiumPct: 0
    }
  }

  const qd = Math.max(0, (36 - wage) / 0.2)
  const qs = Math.max(0, (wage - 6) / 0.1)
  const unemployment = Math.max(0, qs - qd)
  const unemploymentRatePct = qs > 0 ? (unemployment / qs) * 100 : 0
  const wagePremiumPct = ((wage - eqWage) / eqWage) * 100

  return {
    wage: Number(wage.toFixed(1)),
    equilibriumWage: eqWage,
    equilibriumEmployment: eqEmployment,
    isBinding: true,
    quantityDemanded: Number(qd.toFixed(1)),
    quantitySupplied: Number(qs.toFixed(1)),
    actualEmployment: Number(qd.toFixed(1)),
    unemployment: Number(unemployment.toFixed(1)),
    unemploymentRatePct: Number(unemploymentRatePct.toFixed(1)),
    wagePremiumPct: Number(wagePremiumPct.toFixed(1))
  }
}

export interface DiscriminationEarningsSummary {
  whiteMen: number
  blackMen: number
  whiteWomen: number
  blackWomen: number
  blackVsWhiteMenGapPct: number
  blackVsWhiteWomenGapPct: number
  womenVsMenWhiteGapPct: number
  womenVsMenBlackGapPct: number
}

export function computeGapLowerPct(higher: number, lower: number): number {
  if (higher <= 0) return 0
  return Math.round(((higher - lower) / higher) * 100)
}

export const DISCRIMINATION_EARNINGS_DATA: DiscriminationEarningsSummary = {
  whiteMen: 50070,
  blackMen: 39483,
  whiteWomen: 37719,
  blackWomen: 33501,
  blackVsWhiteMenGapPct: computeGapLowerPct(50070, 39483), // 21%
  blackVsWhiteWomenGapPct: computeGapLowerPct(37719, 33501), // 11%
  womenVsMenWhiteGapPct: computeGapLowerPct(50070, 37719), // 25%
  womenVsMenBlackGapPct: computeGapLowerPct(39483, 33501) // 15%
}

export interface TournamentPayoffResult {
  correctAnswers: number
  winProbabilityPct: number
  pieceRatePay: number
  tournamentExpectedPay: number
  tournamentWinPay: number
  betterChoice: 'piece-rate' | 'tournament' | 'indifferent'
}

/**
 * Niederle & Vesterlund (2006) competition experiment payoff calculator:
 * Piece-rate: $0.50 per correct answer
 * 4-player tournament: $2.00 per correct answer if winner, $0 otherwise
 * Break-even win probability = 25%
 */
export function computeTournamentComparison(
  correctAnswers: number,
  winProbabilityPct: number
): TournamentPayoffResult {
  const answers = Math.max(1, Math.min(30, correctAnswers))
  const prob = Math.max(0, Math.min(100, winProbabilityPct))

  const pieceRatePay = answers * 0.5
  const tournamentWinPay = answers * 2.0
  const tournamentExpectedPay = (prob / 100) * tournamentWinPay

  let betterChoice: 'piece-rate' | 'tournament' | 'indifferent' = 'indifferent'
  if (tournamentExpectedPay > pieceRatePay + 0.001) {
    betterChoice = 'tournament'
  } else if (pieceRatePay > tournamentExpectedPay + 0.001) {
    betterChoice = 'piece-rate'
  }

  return {
    correctAnswers: answers,
    winProbabilityPct: prob,
    pieceRatePay: Number(pieceRatePay.toFixed(2)),
    tournamentExpectedPay: Number(tournamentExpectedPay.toFixed(2)),
    tournamentWinPay: Number(tournamentWinPay.toFixed(2)),
    betterChoice
  }
}

export type DiscriminationRegime = 'employer' | 'customer' | 'government'

export interface DiscriminationMarketState {
  regime: DiscriminationRegime
  round: number
  customerBiasPremium: number
  favoredWage: number
  disfavoredWage: number
  wageGap: number
  nondiscFirmSharePct: number
  discFirmPrice: number
  nondiscFirmPrice: number
  diagnosis: string
}

/**
 * Dynamic simulation of competitive markets and the profit motive under 3 discrimination regimes.
 * Both groups have identical marginal productivity ($27/hr equilibrium benchmark).
 * Round 0 starts with Group A (favored) at $32/hr and Group B (disfavored) at $22/hr ($10 gap).
 */
export function computeDiscriminationMarket(
  regime: DiscriminationRegime,
  round: number,
  customerBiasPremium = 6
): DiscriminationMarketState {
  const r = Math.max(0, Math.min(10, Math.round(round)))
  const bias = Math.max(0, Math.min(10, customerBiasPremium))
  const baseWage = 27
  const initialGap = 10

  if (regime === 'government') {
    return {
      regime,
      round: r,
      customerBiasPremium: bias,
      favoredWage: baseWage + initialGap / 2,
      disfavoredWage: baseWage - initialGap / 2,
      wageGap: initialGap,
      nondiscFirmSharePct: 0,
      discFirmPrice: 40,
      nondiscFirmPrice: 40,
      diagnosis: '政府立法強制隔離或限制就業，封鎖了非歧視廠商的進場套利管道；即使企業主只想賺錢，工資差距仍會被法規鎖死。'
    }
  }

  if (regime === 'employer') {
    const progress = r / 10
    const remainingGap = initialGap * (1 - progress)
    const favoredWage = baseWage + remainingGap / 2
    const disfavoredWage = baseWage - remainingGap / 2
    const nondiscFirmSharePct = Math.round(10 + 90 * progress)

    return {
      regime,
      round: r,
      customerBiasPremium: bias,
      favoredWage: Number(favoredWage.toFixed(2)),
      disfavoredWage: Number(disfavoredWage.toFixed(2)),
      wageGap: Number(remainingGap.toFixed(2)),
      nondiscFirmSharePct,
      discFirmPrice: Number((35 + remainingGap * 0.5).toFixed(2)),
      nondiscFirmPrice: Number((35 - remainingGap * 0.5).toFixed(2)),
      diagnosis:
        remainingGap <= 0.1
          ? '利潤動機完全發揮作用！只看成本與效率的非歧視廠商透過較低價格搶光客源，迫使歧視廠商退場，工資差距歸零。'
          : '非歧視廠商雇用薪資被低估的族群、享有成本優勢並降價搶市；隨回合推進，歧視廠商節節敗退，工資差距持續縮小。'
    }
  }

  // regime === 'customer'
  const progress = r / 10
  const floorGap = Math.min(initialGap, bias)
  const remainingGap = initialGap - (initialGap - floorGap) * progress
  const favoredWage = baseWage + remainingGap / 2
  const disfavoredWage = baseWage - remainingGap / 2
  const nondiscFirmSharePct = Math.round(10 + (10 - floorGap) * 6 * progress)

  return {
    regime,
    round: r,
    customerBiasPremium: bias,
    favoredWage: Number(favoredWage.toFixed(2)),
    disfavoredWage: Number(disfavoredWage.toFixed(2)),
    wageGap: Number(remainingGap.toFixed(2)),
    nondiscFirmSharePct: Math.min(100, Math.max(10, nondiscFirmSharePct)),
    discFirmPrice: Number((35 + remainingGap * 0.5).toFixed(2)),
    nondiscFirmPrice: Number((35 - remainingGap * 0.5).toFixed(2)),
    diagnosis:
      floorGap === 0
        ? '當顧客完全不在乎服務人員的身份（偏見溢價為 $0）時，競爭市場會像純雇主歧視一樣徹底消除工資差距。'
        : `有偏見的顧客願意多付 $${floorGap.toFixed(0)} 給歧視型店家；市場因此分裂為「高價歧視店」與「低價非歧視店」，競爭無法消除這段 $${floorGap.toFixed(0)} 的工資差距。`
  }
}
