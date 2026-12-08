export interface DomesticMarket {
  /** Demand curve intercept: P = a - b * Q */
  demandIntercept: number
  /** Demand curve slope magnitude (b > 0) */
  demandSlope: number
  /** Supply curve intercept: P = c + d * Q */
  supplyIntercept: number
  /** Supply curve slope magnitude (d > 0) */
  supplySlope: number
}

export type TradeRole = 'exporter' | 'importer' | 'autarky'

export type QuotaRegime = 'tariff' | 'auctioned-quota' | 'domestic-quota' | 'ver'

export interface AutarkyEquilibrium {
  price: number
  quantity: number
  consumerSurplus: number
  producerSurplus: number
  totalSurplus: number
}

export interface FreeTradeWelfare {
  role: TradeRole
  autarky: AutarkyEquilibrium
  worldPrice: number
  domesticDemandQty: number
  domesticSupplyQty: number
  tradeVolume: number
  exports: number
  imports: number
  consumerSurplusBefore: number
  consumerSurplusAfter: number
  consumerSurplusChange: number
  producerSurplusBefore: number
  producerSurplusAfter: number
  producerSurplusChange: number
  totalSurplusBefore: number
  totalSurplusAfter: number
  gainsFromTrade: number
  /** Geometric areas matching standard A, B, C, D decomposition */
  areas: {
    A: number
    B: number
    C: number
    D: number
  }
}

export interface TariffWelfare {
  isImportingMarket: boolean
  isProhibitive: boolean
  worldPrice: number
  requestedTariff: number
  effectiveTariff: number
  priceWithTariff: number
  autarkyPrice: number
  autarkyQuantity: number
  /** Free trade quantities */
  qSupplyFree: number
  qDemandFree: number
  importsFree: number
  /** Tariff quantities */
  qSupplyTariff: number
  qDemandTariff: number
  importsTariff: number
  /** Welfare before tariff (free trade) */
  csBefore: number
  psBefore: number
  govRevBefore: number
  tsBefore: number
  /** Welfare after tariff */
  csAfter: number
  psAfter: number
  govRevAfter: number
  tsAfter: number
  /** Changes */
  csChange: number
  psChange: number
  govRevChange: number
  tsChange: number
  /** Deadweight loss breakdown */
  dwlOverproduction: number
  dwlUnderconsumption: number
  totalDwl: number
  /** A-G area decomposition for importing market with tariff */
  areas: {
    AplusB: number
    C: number
    D: number
    E: number
    F: number
    G: number
  }
}

export interface QuotaRegimeComparison {
  regime: QuotaRegime
  labelZh: string
  consumerSurplus: number
  producerSurplus: number
  governmentRevenue: number
  domesticLicenseRent: number
  foreignLicenseRent: number
  domesticTotalSurplus: number
  domesticWelfareLossVsFreeTrade: number
}

/**
 * Default Isoland textile market:
 * Demand: P = 100 - Q  (Q_D = 100 - P)
 * Supply: P = 20 + Q   (Q_S = P - 20)
 * Autarky equilibrium: P* = 60, Q* = 40, CS = 800, PS = 800, TS = 1600
 */
export const ISOLAND_TEXTILE_MARKET: DomesticMarket = {
  demandIntercept: 100,
  demandSlope: 1,
  supplyIntercept: 20,
  supplySlope: 1
}

/**
 * Kawmin jelly bean market:
 * Demand: Q_D = 8 - P  (P = 8 - Q)
 * Supply: Q_S = P      (P = Q)
 * Autarky equilibrium: P* = 4, Q* = 4, CS = 8, PS = 8, TS = 16
 */
export const KAWMIN_JELLYBEAN_MARKET: DomesticMarket = {
  demandIntercept: 8,
  demandSlope: 1,
  supplyIntercept: 0,
  supplySlope: 1
}

/**
 * Textilia T-shirt market (quantities in millions):
 * Autarky: P* = 20, Q* = 3
 * At P_W = 16: Q_D = 4, Q_S = 1
 * Demand: P = 32 - 4Q, Supply: P = 14 + 2Q
 */
export const TEXTILIA_TSHIRT_MARKET: DomesticMarket = {
  demandIntercept: 32,
  demandSlope: 4,
  supplyIntercept: 14,
  supplySlope: 2
}

export function quantityDemanded(market: DomesticMarket, price: number): number {
  return Math.max(0, (market.demandIntercept - price) / market.demandSlope)
}

export function quantitySupplied(market: DomesticMarket, price: number): number {
  return Math.max(0, (price - market.supplyIntercept) / market.supplySlope)
}

export function consumerSurplusAtPrice(market: DomesticMarket, price: number): number {
  const qd = quantityDemanded(market, price)
  if (qd <= 0) return 0
  return 0.5 * (market.demandIntercept - price) * qd
}

export function producerSurplusAtPrice(market: DomesticMarket, price: number): number {
  const qs = quantitySupplied(market, price)
  if (qs <= 0) return 0
  return 0.5 * (price - market.supplyIntercept) * qs
}

export function calculateAutarkyEquilibrium(market: DomesticMarket): AutarkyEquilibrium {
  const price =
    (market.demandIntercept * market.supplySlope + market.supplyIntercept * market.demandSlope) /
    (market.demandSlope + market.supplySlope)
  const quantity = Math.max(0, (market.demandIntercept - market.supplyIntercept) / (market.demandSlope + market.supplySlope))
  const consumerSurplus = consumerSurplusAtPrice(market, price)
  const producerSurplus = producerSurplusAtPrice(market, price)
  return {
    price,
    quantity,
    consumerSurplus,
    producerSurplus,
    totalSurplus: consumerSurplus + producerSurplus
  }
}

export function determineTradeRole(domesticPrice: number, worldPrice: number, tolerance = 1e-9): TradeRole {
  if (worldPrice > domesticPrice + tolerance) return 'exporter'
  if (worldPrice < domesticPrice - tolerance) return 'importer'
  return 'autarky'
}

export function calculateFreeTradeWelfare(
  market: DomesticMarket,
  worldPrice: number
): FreeTradeWelfare {
  const autarky = calculateAutarkyEquilibrium(market)
  const role = determineTradeRole(autarky.price, worldPrice)

  const domesticDemandQty = quantityDemanded(market, worldPrice)
  const domesticSupplyQty = quantitySupplied(market, worldPrice)
  const exports = role === 'exporter' ? Math.max(0, domesticSupplyQty - domesticDemandQty) : 0
  const imports = role === 'importer' ? Math.max(0, domesticDemandQty - domesticSupplyQty) : 0
  const tradeVolume = exports + imports

  const csBefore = autarky.consumerSurplus
  const psBefore = autarky.producerSurplus
  const tsBefore = autarky.totalSurplus

  const csAfter = consumerSurplusAtPrice(market, worldPrice)
  const psAfter = producerSurplusAtPrice(market, worldPrice)
  const tsAfter = csAfter + psAfter

  const csChange = csAfter - csBefore
  const psChange = psAfter - psBefore
  const gainsFromTrade = tsAfter - tsBefore

  let areas: { A: number; B: number; C: number; D: number }
  if (role === 'exporter') {
    // Exporting country:
    // Before: CS = A + B, PS = C
    // After:  CS = A,     PS = B + C + D
    const A = csAfter
    const B = csBefore - csAfter
    const C = psBefore
    const D = gainsFromTrade
    areas = { A, B, C, D }
  } else if (role === 'importer') {
    // Importing country:
    // Before: CS = A,         PS = B + C
    // After:  CS = A + B + D, PS = C
    const A = csBefore
    const B = psBefore - psAfter
    const C = psAfter
    const D = gainsFromTrade
    areas = { A, B, C, D }
  } else {
    areas = { A: csBefore, B: 0, C: psBefore, D: 0 }
  }

  return {
    role,
    autarky,
    worldPrice,
    domesticDemandQty,
    domesticSupplyQty,
    tradeVolume,
    exports,
    imports,
    consumerSurplusBefore: csBefore,
    consumerSurplusAfter: csAfter,
    consumerSurplusChange: csChange,
    producerSurplusBefore: psBefore,
    producerSurplusAfter: psAfter,
    producerSurplusChange: psChange,
    totalSurplusBefore: tsBefore,
    totalSurplusAfter: tsAfter,
    gainsFromTrade,
    areas
  }
}

export function calculateTariffWelfare(
  market: DomesticMarket,
  worldPrice: number,
  requestedTariff: number
): TariffWelfare {
  const autarky = calculateAutarkyEquilibrium(market)
  const sanitizedTariff = Math.max(0, requestedTariff)
  const isImportingMarket = worldPrice < autarky.price - 1e-9

  const qSupplyFree = quantitySupplied(market, worldPrice)
  const qDemandFree = quantityDemanded(market, worldPrice)
  const importsFree = isImportingMarket ? Math.max(0, qDemandFree - qSupplyFree) : 0

  const csBefore = consumerSurplusAtPrice(market, worldPrice)
  const psBefore = producerSurplusAtPrice(market, worldPrice)
  const tsBefore = csBefore + psBefore

  if (!isImportingMarket) {
    // Tariff has no effect on an exporting or autarky market
    return {
      isImportingMarket: false,
      isProhibitive: false,
      worldPrice,
      requestedTariff: sanitizedTariff,
      effectiveTariff: 0,
      priceWithTariff: worldPrice,
      autarkyPrice: autarky.price,
      autarkyQuantity: autarky.quantity,
      qSupplyFree,
      qDemandFree,
      importsFree: 0,
      qSupplyTariff: qSupplyFree,
      qDemandTariff: qDemandFree,
      importsTariff: 0,
      csBefore,
      psBefore,
      govRevBefore: 0,
      tsBefore,
      csAfter: csBefore,
      psAfter: psBefore,
      govRevAfter: 0,
      tsAfter: tsBefore,
      csChange: 0,
      psChange: 0,
      govRevChange: 0,
      tsChange: 0,
      dwlOverproduction: 0,
      dwlUnderconsumption: 0,
      totalDwl: 0,
      areas: {
        AplusB: csBefore,
        C: 0,
        D: 0,
        E: 0,
        F: 0,
        G: psBefore
      }
    }
  }

  const maxEffectiveTariff = autarky.price - worldPrice
  const isProhibitive = sanitizedTariff >= maxEffectiveTariff - 1e-9 && sanitizedTariff > 0
  const effectiveTariff = Math.min(sanitizedTariff, maxEffectiveTariff)
  const priceWithTariff = worldPrice + effectiveTariff

  const qSupplyTariff = quantitySupplied(market, priceWithTariff)
  const qDemandTariff = quantityDemanded(market, priceWithTariff)
  const importsTariff = Math.max(0, qDemandTariff - qSupplyTariff)

  const csAfter = consumerSurplusAtPrice(market, priceWithTariff)
  const psAfter = producerSurplusAtPrice(market, priceWithTariff)
  const govRevAfter = effectiveTariff * importsTariff
  const tsAfter = csAfter + psAfter + govRevAfter

  const areaC = psAfter - psBefore
  const areaE = govRevAfter
  // Exact triangles even if worldPrice < supplyIntercept
  const dwlOverproduction = Math.max(0, (qSupplyTariff - qSupplyFree) * effectiveTariff - (psAfter - psBefore - qSupplyFree * effectiveTariff))
  const dwlUnderconsumption = Math.max(0, 0.5 * (qDemandFree - qDemandTariff) * effectiveTariff)
  const totalDwl = tsBefore - tsAfter

  return {
    isImportingMarket: true,
    isProhibitive,
    worldPrice,
    requestedTariff: sanitizedTariff,
    effectiveTariff,
    priceWithTariff,
    autarkyPrice: autarky.price,
    autarkyQuantity: autarky.quantity,
    qSupplyFree,
    qDemandFree,
    importsFree,
    qSupplyTariff,
    qDemandTariff,
    importsTariff,
    csBefore,
    psBefore,
    govRevBefore: 0,
    tsBefore,
    csAfter,
    psAfter,
    govRevAfter,
    tsAfter,
    csChange: csAfter - csBefore,
    psChange: psAfter - psBefore,
    govRevChange: govRevAfter,
    tsChange: tsAfter - tsBefore,
    dwlOverproduction,
    dwlUnderconsumption,
    totalDwl,
    areas: {
      AplusB: csAfter,
      C: areaC,
      D: dwlOverproduction,
      E: areaE,
      F: dwlUnderconsumption,
      G: psBefore
    }
  }
}

export function compareTariffAndQuotaRegimes(tariff: TariffWelfare): QuotaRegimeComparison[] {
  const E = tariff.areas.E
  const DplusF = tariff.totalDwl

  return [
    {
      regime: 'tariff',
      labelZh: '進口關稅（Tariff）',
      consumerSurplus: tariff.csAfter,
      producerSurplus: tariff.psAfter,
      governmentRevenue: E,
      domesticLicenseRent: 0,
      foreignLicenseRent: 0,
      domesticTotalSurplus: tariff.csAfter + tariff.psAfter + E,
      domesticWelfareLossVsFreeTrade: DplusF
    },
    {
      regime: 'auctioned-quota',
      labelZh: '拍賣進口執照配額',
      consumerSurplus: tariff.csAfter,
      producerSurplus: tariff.psAfter,
      governmentRevenue: E,
      domesticLicenseRent: 0,
      foreignLicenseRent: 0,
      domesticTotalSurplus: tariff.csAfter + tariff.psAfter + E,
      domesticWelfareLossVsFreeTrade: DplusF
    },
    {
      regime: 'domestic-quota',
      labelZh: '免費配額（國內進口商）',
      consumerSurplus: tariff.csAfter,
      producerSurplus: tariff.psAfter,
      governmentRevenue: 0,
      domesticLicenseRent: E,
      foreignLicenseRent: 0,
      domesticTotalSurplus: tariff.csAfter + tariff.psAfter + E,
      domesticWelfareLossVsFreeTrade: DplusF
    },
    {
      regime: 'ver',
      labelZh: '外國自願出口設限（VER）',
      consumerSurplus: tariff.csAfter,
      producerSurplus: tariff.psAfter,
      governmentRevenue: 0,
      domesticLicenseRent: 0,
      foreignLicenseRent: E,
      domesticTotalSurplus: tariff.csAfter + tariff.psAfter,
      domesticWelfareLossVsFreeTrade: DplusF + E
    }
  ]
}

export function formatMoney(value: number, decimals = 1): string {
  const absVal = Math.abs(value)
  const formatted = Number.isInteger(absVal) ? absVal.toFixed(0) : absVal.toFixed(decimals)
  if (value < -1e-9) return `-$${formatted}`
  return `$${formatted}`
}

export function formatSignedMoney(value: number, decimals = 1): string {
  if (Math.abs(value) < 1e-9) return '$0'
  const absVal = Math.abs(value)
  const formatted = Number.isInteger(absVal) ? absVal.toFixed(0) : absVal.toFixed(decimals)
  return value > 0 ? `+$${formatted}` : `-$${formatted}`
}
