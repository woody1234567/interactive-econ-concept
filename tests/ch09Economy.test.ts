import { describe, expect, it } from 'vitest'
import {
  ISOLAND_TEXTILE_MARKET,
  KAWMIN_JELLYBEAN_MARKET,
  TEXTILIA_TSHIRT_MARKET,
  calculateAutarkyEquilibrium,
  calculateFreeTradeWelfare,
  calculateTariffWelfare,
  compareTariffAndQuotaRegimes,
  determineTradeRole,
  formatMoney,
  formatSignedMoney
} from '../utils/ch09Economy'

describe('ch09Economy - Autarky & Trade Direction', () => {
  it('computes Isoland autarky equilibrium accurately', () => {
    const eq = calculateAutarkyEquilibrium(ISOLAND_TEXTILE_MARKET)
    expect(eq.price).toBe(60)
    expect(eq.quantity).toBe(40)
    expect(eq.consumerSurplus).toBe(800)
    expect(eq.producerSurplus).toBe(800)
    expect(eq.totalSurplus).toBe(1600)
  })

  it('determines trade role by comparing domestic and world prices', () => {
    expect(determineTradeRole(60, 80)).toBe('exporter')
    expect(determineTradeRole(60, 40)).toBe('importer')
    expect(determineTradeRole(60, 60)).toBe('autarky')
    // Autarka wool suit Quick Quiz: domestic 3 oz gold vs world 2 oz gold -> importer
    expect(determineTradeRole(3, 2)).toBe('importer')
  })
})

describe('ch09Economy - Exporting & Importing Country Welfare', () => {
  it('calculates exporting country welfare and A/B/C/D areas', () => {
    const res = calculateFreeTradeWelfare(ISOLAND_TEXTILE_MARKET, 80)
    expect(res.role).toBe('exporter')
    expect(res.domesticDemandQty).toBe(20)
    expect(res.domesticSupplyQty).toBe(60)
    expect(res.exports).toBe(40)
    expect(res.imports).toBe(0)

    // Before: CS = A+B = 800, PS = C = 800, TS = 1600
    // After: CS = A = 200 (-600), PS = B+C+D = 1800 (+1000), TS = 2000 (+400)
    expect(res.areas.A).toBeCloseTo(200)
    expect(res.areas.B).toBeCloseTo(600)
    expect(res.areas.C).toBeCloseTo(800)
    expect(res.areas.D).toBeCloseTo(400)

    expect(res.consumerSurplusChange).toBeCloseTo(-res.areas.B)
    expect(res.producerSurplusChange).toBeCloseTo(res.areas.B + res.areas.D)
    expect(res.gainsFromTrade).toBeCloseTo(res.areas.D)
  })

  it('calculates importing country welfare and A/B/C/D areas', () => {
    const res = calculateFreeTradeWelfare(ISOLAND_TEXTILE_MARKET, 40)
    expect(res.role).toBe('importer')
    expect(res.domesticSupplyQty).toBe(20)
    expect(res.domesticDemandQty).toBe(60)
    expect(res.imports).toBe(40)
    expect(res.exports).toBe(0)

    // Before: CS = A = 800, PS = B+C = 800, TS = 1600
    // After: CS = A+B+D = 1800 (+1000), PS = C = 200 (-600), TS = 2000 (+400)
    expect(res.areas.A).toBeCloseTo(800)
    expect(res.areas.B).toBeCloseTo(600)
    expect(res.areas.C).toBeCloseTo(200)
    expect(res.areas.D).toBeCloseTo(400)

    expect(res.consumerSurplusChange).toBeCloseTo(res.areas.B + res.areas.D)
    expect(res.producerSurplusChange).toBeCloseTo(-res.areas.B)
    expect(res.gainsFromTrade).toBeCloseTo(res.areas.D)
  })

  it('matches Textilia T-shirt numerical problem (P*=20, Q*=3M -> P_W=16, Qd=4M, Qs=1M)', () => {
    const res = calculateFreeTradeWelfare(TEXTILIA_TSHIRT_MARKET, 16)
    expect(res.autarky.price).toBeCloseTo(20)
    expect(res.autarky.quantity).toBeCloseTo(3)
    expect(res.domesticDemandQty).toBeCloseTo(4)
    expect(res.domesticSupplyQty).toBeCloseTo(1)
    expect(res.imports).toBeCloseTo(3)
    expect(res.consumerSurplusChange).toBeCloseTo(14)
    expect(res.producerSurplusChange).toBeCloseTo(-8)
    expect(res.gainsFromTrade).toBeCloseTo(6)
  })
})

describe('ch09Economy - Tariff & Import Quota Analysis', () => {
  it('computes Isoland tariff welfare and A-G area accounting', () => {
    const res = calculateTariffWelfare(ISOLAND_TEXTILE_MARKET, 30, 15)
    expect(res.isImportingMarket).toBe(true)
    expect(res.isProhibitive).toBe(false)
    expect(res.priceWithTariff).toBe(45)
    expect(res.qSupplyFree).toBe(10)
    expect(res.qDemandFree).toBe(70)
    expect(res.importsFree).toBe(60)
    expect(res.qSupplyTariff).toBe(25)
    expect(res.qDemandTariff).toBe(55)
    expect(res.importsTariff).toBe(30)

    expect(res.csBefore).toBeCloseTo(2450)
    expect(res.psBefore).toBeCloseTo(50)
    expect(res.csAfter).toBeCloseTo(1512.5)
    expect(res.psAfter).toBeCloseTo(312.5)
    expect(res.govRevAfter).toBeCloseTo(450)
    expect(res.dwlOverproduction).toBeCloseTo(112.5)
    expect(res.dwlUnderconsumption).toBeCloseTo(112.5)
    expect(res.totalDwl).toBeCloseTo(225)

    // Verify exact A-G accounting: -(C + D + E + F) = csChange
    const { C, D, E, F } = res.areas
    expect(res.csChange).toBeCloseTo(-(C + D + E + F))
    expect(res.psChange).toBeCloseTo(C)
    expect(res.govRevChange).toBeCloseTo(E)
    expect(res.tsChange).toBeCloseTo(-(D + F))
  })

  it('matches Kawmin jelly bean numerical problem (Q_D = 8 - P, Q_S = P, P_W = 1, T = 1)', () => {
    const free = calculateFreeTradeWelfare(KAWMIN_JELLYBEAN_MARKET, 1)
    expect(free.autarky.price).toBe(4)
    expect(free.autarky.quantity).toBe(4)
    expect(free.autarky.consumerSurplus).toBe(8)
    expect(free.autarky.producerSurplus).toBe(8)
    expect(free.autarky.totalSurplus).toBe(16)

    expect(free.domesticDemandQty).toBe(7)
    expect(free.domesticSupplyQty).toBe(1)
    expect(free.imports).toBe(6)
    expect(free.consumerSurplusAfter).toBeCloseTo(24.5)
    expect(free.producerSurplusAfter).toBeCloseTo(0.5)
    expect(free.totalSurplusAfter).toBeCloseTo(25)
    expect(free.gainsFromTrade).toBeCloseTo(9)

    const tariff = calculateTariffWelfare(KAWMIN_JELLYBEAN_MARKET, 1, 1)
    expect(tariff.priceWithTariff).toBe(2)
    expect(tariff.qSupplyTariff).toBe(2)
    expect(tariff.qDemandTariff).toBe(6)
    expect(tariff.importsTariff).toBe(4)
    expect(tariff.csAfter).toBeCloseTo(18)
    expect(tariff.psAfter).toBeCloseTo(2)
    expect(tariff.govRevAfter).toBeCloseTo(4)
    expect(tariff.tsAfter).toBeCloseTo(24)
    expect(tariff.dwlOverproduction).toBeCloseTo(0.5)
    expect(tariff.dwlUnderconsumption).toBeCloseTo(0.5)
    expect(tariff.totalDwl).toBeCloseTo(1)
  })

  it('caps prohibitive tariffs at autarky price with zero imports and zero revenue', () => {
    const res = calculateTariffWelfare(ISOLAND_TEXTILE_MARKET, 30, 50)
    expect(res.isProhibitive).toBe(true)
    expect(res.effectiveTariff).toBe(30)
    expect(res.priceWithTariff).toBe(60)
    expect(res.importsTariff).toBe(0)
    expect(res.govRevAfter).toBe(0)
    expect(res.tsAfter).toBeCloseTo(1600)
    // Total DWL equals the entire lost gains from trade (2500 - 1600 = 900)
    expect(res.totalDwl).toBeCloseTo(900)
  })

  it('shows tariff has no effect in an exporting market', () => {
    const res = calculateTariffWelfare(ISOLAND_TEXTILE_MARKET, 80, 15)
    expect(res.isImportingMarket).toBe(false)
    expect(res.effectiveTariff).toBe(0)
    expect(res.totalDwl).toBe(0)
    expect(res.tsChange).toBe(0)
  })

  it('compares tariff vs quota regimes accurately (including VER loss of area E)', () => {
    const tariff = calculateTariffWelfare(ISOLAND_TEXTILE_MARKET, 30, 15)
    const regimes = compareTariffAndQuotaRegimes(tariff)
    expect(regimes).toHaveLength(4)

    const [t, auction, domestic, ver] = regimes
    expect(t.domesticTotalSurplus).toBeCloseTo(2275)
    expect(auction.domesticTotalSurplus).toBeCloseTo(2275)
    expect(domestic.domesticTotalSurplus).toBeCloseTo(2275)
    expect(domestic.domesticLicenseRent).toBeCloseTo(450)
    expect(ver.foreignLicenseRent).toBeCloseTo(450)
    expect(ver.domesticTotalSurplus).toBeCloseTo(2275 - 450)
    expect(ver.domesticWelfareLossVsFreeTrade).toBeCloseTo(225 + 450)
  })

  it('formats money values cleanly', () => {
    expect(formatMoney(450)).toBe('$450')
    expect(formatMoney(112.5)).toBe('$112.5')
    expect(formatMoney(-20)).toBe('-$20')
    expect(formatSignedMoney(400)).toBe('+$400')
    expect(formatSignedMoney(-225)).toBe('-$225')
    expect(formatSignedMoney(0)).toBe('$0')
  })
})
