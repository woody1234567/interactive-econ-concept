export interface ProducerConfig {
  id: string
  name: string
  role: string
  minPerMeat: number
  minPerPotato: number
  totalHours: number
}

export interface Point2D {
  potatoes: number
  meat: number
}

export interface OpportunityCostResult {
  meatInPotatoes: number // 1 oz meat costs X oz potatoes
  potatoInMeat: number   // 1 oz potato costs Y oz meat
}

export interface AdvantageComparison {
  absoluteMeat: string | 'tie'
  absolutePotatoes: string | 'tie'
  comparativeMeat: string | 'tie'
  comparativePotatoes: string | 'tie'
}

export interface TradePriceEvaluation {
  lowerBound: number
  upperBound: number
  meatSellerId: string | 'none'
  meatBuyerId: string | 'none'
  status: 'both_buy_meat' | 'both_sell_meat' | 'mutual_gain' | 'boundary' | 'no_gain_same_oc'
  frankSurplusPerMeat: number
  roseSurplusPerMeat: number
}

export const DEFAULT_FRANK: ProducerConfig = {
  id: 'frank',
  name: 'Frank',
  role: '農夫 (Farmer)',
  minPerMeat: 60,
  minPerPotato: 15,
  totalHours: 8
}

export const DEFAULT_ROSE: ProducerConfig = {
  id: 'rose',
  name: 'Rose',
  role: '牧場主人 (Rancher)',
  minPerMeat: 20,
  minPerPotato: 10,
  totalHours: 8
}

export function round2(val: number): number {
  return Math.round(val * 100) / 100
}

export function getMaxOutputs(producer: ProducerConfig): Point2D {
  const totalMinutes = producer.totalHours * 60
  return {
    meat: round2(totalMinutes / producer.minPerMeat),
    potatoes: round2(totalMinutes / producer.minPerPotato)
  }
}

export function getProductionAtMeatHours(producer: ProducerConfig, meatHours: number): Point2D {
  const clamped = Math.max(0, Math.min(producer.totalHours, meatHours))
  const potatoHours = producer.totalHours - clamped
  return {
    meat: round2((clamped * 60) / producer.minPerMeat),
    potatoes: round2((potatoHours * 60) / producer.minPerPotato)
  }
}

export function getOpportunityCosts(producer: ProducerConfig): OpportunityCostResult {
  return {
    meatInPotatoes: round2(producer.minPerMeat / producer.minPerPotato),
    potatoInMeat: round2(producer.minPerPotato / producer.minPerMeat)
  }
}

export function compareAdvantages(a: ProducerConfig, b: ProducerConfig): AdvantageComparison {
  const ocA = getOpportunityCosts(a)
  const ocB = getOpportunityCosts(b)

  const absoluteMeat =
    a.minPerMeat === b.minPerMeat ? 'tie' : a.minPerMeat < b.minPerMeat ? a.id : b.id

  const absolutePotatoes =
    a.minPerPotato === b.minPerPotato ? 'tie' : a.minPerPotato < b.minPerPotato ? a.id : b.id

  const comparativeMeat =
    Math.abs(ocA.meatInPotatoes - ocB.meatInPotatoes) < 1e-6
      ? 'tie'
      : ocA.meatInPotatoes < ocB.meatInPotatoes
        ? a.id
        : b.id

  const comparativePotatoes =
    Math.abs(ocA.potatoInMeat - ocB.potatoInMeat) < 1e-6
      ? 'tie'
      : ocA.potatoInMeat < ocB.potatoInMeat
        ? a.id
        : b.id

  return {
    absoluteMeat,
    absolutePotatoes,
    comparativeMeat,
    comparativePotatoes
  }
}

export function evaluateTradePrice(
  frank: ProducerConfig,
  rose: ProducerConfig,
  priceMeatInPotatoes: number
): TradePriceEvaluation {
  const ocFrank = getOpportunityCosts(frank).meatInPotatoes
  const ocRose = getOpportunityCosts(rose).meatInPotatoes

  if (Math.abs(ocFrank - ocRose) < 1e-6) {
    return {
      lowerBound: ocFrank,
      upperBound: ocRose,
      meatSellerId: 'none',
      meatBuyerId: 'none',
      status: 'no_gain_same_oc',
      frankSurplusPerMeat: 0,
      roseSurplusPerMeat: 0
    }
  }

  const lowerBound = Math.min(ocFrank, ocRose)
  const upperBound = Math.max(ocFrank, ocRose)
  const meatSellerId = ocRose < ocFrank ? rose.id : frank.id
  const meatBuyerId = ocRose < ocFrank ? frank.id : rose.id

  // Surplus assuming meatSeller sells 1 oz meat for P potatoes, meatBuyer buys 1 oz meat for P potatoes
  const frankSurplusPerMeat =
    meatBuyerId === frank.id ? round2(ocFrank - priceMeatInPotatoes) : round2(priceMeatInPotatoes - ocFrank)
  const roseSurplusPerMeat =
    meatSellerId === rose.id ? round2(priceMeatInPotatoes - ocRose) : round2(ocRose - priceMeatInPotatoes)

  let status: TradePriceEvaluation['status']
  if (priceMeatInPotatoes < lowerBound - 1e-6) {
    status = 'both_buy_meat'
  } else if (priceMeatInPotatoes > upperBound + 1e-6) {
    status = 'both_sell_meat'
  } else if (
    Math.abs(priceMeatInPotatoes - lowerBound) <= 1e-6 ||
    Math.abs(priceMeatInPotatoes - upperBound) <= 1e-6
  ) {
    status = 'boundary'
  } else {
    status = 'mutual_gain'
  }

  return {
    lowerBound,
    upperBound,
    meatSellerId,
    meatBuyerId,
    status,
    frankSurplusPerMeat,
    roseSurplusPerMeat
  }
}

export interface TradeSimulationResult {
  frankWithoutTrade: Point2D
  roseWithoutTrade: Point2D
  frankProduction: Point2D
  roseProduction: Point2D
  frankConsumption: Point2D
  roseConsumption: Point2D
  frankGain: Point2D
  roseGain: Point2D
  totalBefore: Point2D
  totalAfter: Point2D
  isFeasible: boolean
  bothBetterOff: boolean
}

export function simulateTrade(params: {
  frank: ProducerConfig
  rose: ProducerConfig
  frankAutarkyMeatHours: number
  roseAutarkyMeatHours: number
  frankTradeMeatHours: number
  roseTradeMeatHours: number
  meatFromRoseToFrank: number
  potatoesFromFrankToRose: number
}): TradeSimulationResult {
  const {
    frank,
    rose,
    frankAutarkyMeatHours,
    roseAutarkyMeatHours,
    frankTradeMeatHours,
    roseTradeMeatHours,
    meatFromRoseToFrank,
    potatoesFromFrankToRose
  } = params

  const frankWithoutTrade = getProductionAtMeatHours(frank, frankAutarkyMeatHours)
  const roseWithoutTrade = getProductionAtMeatHours(rose, roseAutarkyMeatHours)

  const frankProduction = getProductionAtMeatHours(frank, frankTradeMeatHours)
  const roseProduction = getProductionAtMeatHours(rose, roseTradeMeatHours)

  const frankConsumption: Point2D = {
    meat: round2(frankProduction.meat + meatFromRoseToFrank),
    potatoes: round2(frankProduction.potatoes - potatoesFromFrankToRose)
  }

  const roseConsumption: Point2D = {
    meat: round2(roseProduction.meat - meatFromRoseToFrank),
    potatoes: round2(roseProduction.potatoes + potatoesFromFrankToRose)
  }

  const isFeasible =
    frankConsumption.meat >= 0 &&
    frankConsumption.potatoes >= 0 &&
    roseConsumption.meat >= 0 &&
    roseConsumption.potatoes >= 0

  const frankGain: Point2D = {
    meat: round2(frankConsumption.meat - frankWithoutTrade.meat),
    potatoes: round2(frankConsumption.potatoes - frankWithoutTrade.potatoes)
  }

  const roseGain: Point2D = {
    meat: round2(roseConsumption.meat - roseWithoutTrade.meat),
    potatoes: round2(roseConsumption.potatoes - roseWithoutTrade.potatoes)
  }

  const totalBefore: Point2D = {
    meat: round2(frankWithoutTrade.meat + roseWithoutTrade.meat),
    potatoes: round2(frankWithoutTrade.potatoes + roseWithoutTrade.potatoes)
  }

  const totalAfter: Point2D = {
    meat: round2(frankProduction.meat + roseProduction.meat),
    potatoes: round2(frankProduction.potatoes + roseProduction.potatoes)
  }

  const bothBetterOff =
    isFeasible &&
    frankGain.meat >= 0 &&
    frankGain.potatoes >= 0 &&
    (frankGain.meat > 0 || frankGain.potatoes > 0) &&
    roseGain.meat >= 0 &&
    roseGain.potatoes >= 0 &&
    (roseGain.meat > 0 || roseGain.potatoes > 0)

  return {
    frankWithoutTrade,
    roseWithoutTrade,
    frankProduction,
    roseProduction,
    frankConsumption,
    roseConsumption,
    frankGain,
    roseGain,
    totalBefore,
    totalAfter,
    isFeasible,
    bothBetterOff
  }
}

export function formatFraction(value: number): string {
  const tolerance = 1e-4
  const commonFractions: Array<[number, string]> = [
    [1 / 4, '1/4'],
    [1 / 3, '1/3'],
    [1 / 2, '1/2'],
    [2 / 3, '2/3'],
    [3 / 4, '3/4'],
    [1 / 5, '1/5'],
    [2 / 5, '2/5'],
    [3 / 5, '3/5'],
    [4 / 5, '4/5'],
    [1 / 6, '1/6'],
    [5 / 6, '5/6'],
    [1 / 8, '1/8'],
    [3 / 2, '3/2']
  ]
  for (const [num, label] of commonFractions) {
    if (Math.abs(value - num) < tolerance) return label
  }
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/\.?0+$/, '')
}
