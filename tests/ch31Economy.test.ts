import { describe, it, expect } from 'vitest'
import {
  computeTradeBalance,
  computeVisaOfficerRoi,
  computeNetCapitalOutflow,
  computeOpenEconomyIdentity,
  analyzeNominalExchangeRate,
  computeRealExchangeRate,
  computePppExchangeRate,
  computeArbitrageOpportunity,
  projectPppLongRun,
  computeBigMacPpp,
  computeBigMacCrossRate,
  BIG_MAC_COUNTRIES,
  IDENTITY_PATH_SCENARIOS,
  SAVING_INVESTMENT_HISTORY
} from '../utils/ch31Economy'

describe('Chapter 31: Open-Economy Macroeconomics Basic Concepts', () => {
  it('computes trade balance status for surplus, deficit, and balanced trade', () => {
    const surplus = computeTradeBalance(500, 420)
    expect(surplus.netExports).toBe(80)
    expect(surplus.status).toBe('surplus')

    const deficit = computeTradeBalance(300, 450)
    expect(deficit.netExports).toBe(-150)
    expect(deficit.status).toBe('deficit')

    const balanced = computeTradeBalance(250, 250)
    expect(balanced.netExports).toBe(0)
    expect(balanced.status).toBe('balanced')
  })

  it('computes visa officer tourism export ROI matching the service export case', () => {
    const roi = computeVisaOfficerRoi(1)
    expect(roi.annualCostUsd).toBe(280000)
    expect(roi.travelExportsUsd).toBe(50000000)
    expect(roi.visaFeesUsd).toBe(1000000)
    expect(roi.exportsPerCostDollar).toBeCloseTo(178.6, 1)
  })

  it('computes net capital outflow and verifies NCO = NX across all identity paths', () => {
    const outflow = computeNetCapitalOutflow(200, 120)
    expect(outflow.nco).toBe(80)

    const inflow = computeNetCapitalOutflow(90, 210)
    expect(inflow.nco).toBe(-120)

    for (const scenario of IDENTITY_PATH_SCENARIOS) {
      expect(scenario.deltaNx).toBe(scenario.deltaExports - scenario.deltaImports)
      expect(scenario.deltaNco).toBe(
        scenario.deltaDomesticForeignAssets - scenario.deltaForeignDomesticAssets
      )
      expect(scenario.deltaNco).toBe(scenario.deltaNx)
    }
  })

  it('verifies open-economy saving-investment identity S = I + NCO and historical data consistency', () => {
    const deficit = computeOpenEconomyIdentity(12, 16)
    expect(deficit.nco).toBe(-4)
    expect(deficit.netExports).toBe(-4)
    expect(deficit.status).toBe('deficit')
    expect(deficit.savingVsInvestment).toBe('S < I')

    const surplus = computeOpenEconomyIdentity(18, 15)
    expect(surplus.nco).toBe(3)
    expect(surplus.status).toBe('surplus')
    expect(surplus.incomeVsDomesticSpending).toBe('Y > C + I + G')

    const balanced = computeOpenEconomyIdentity(15, 15)
    expect(balanced.nco).toBe(0)
    expect(balanced.status).toBe('balanced')

    for (const pt of SAVING_INVESTMENT_HISTORY) {
      expect(pt.ncoPctGdp).toBeCloseTo(pt.savingPctGdp - pt.investmentPctGdp, 5)
    }
  })

  it('analyzes nominal exchange rate appreciation, depreciation, and reciprocals', () => {
    const base = analyzeNominalExchangeRate(80, 80)
    expect(base.rateDomesticPerForeign).toBeCloseTo(0.0125, 4)
    expect(base.domesticStatus).toBe('unchanged')

    const app = analyzeNominalExchangeRate(90, 80)
    expect(app.domesticStatus).toBe('appreciated')
    expect(app.pctChangeFromBase).toBeCloseTo(12.5, 1)

    const dep = analyzeNominalExchangeRate(70, 80)
    expect(dep.domesticStatus).toBe('depreciated')
    expect(dep.pctChangeFromBase).toBeCloseTo(-12.5, 1)
  })

  it('computes real exchange rate for the U.S. vs. Japan rice example', () => {
    // e = 80 yen/$, P = $100, P* = 16,000 yen -> real exchange rate = 0.5
    const rice = computeRealExchangeRate(80, 100, 16000)
    expect(rice.domesticPriceInForeignCurrency).toBe(8000)
    expect(rice.realExchangeRate).toBeCloseTo(0.5, 3)
    expect(rice.competitiveness).toBe('domestic-cheaper')

    // Parity when e = 160 yen/$
    const parity = computeRealExchangeRate(160, 100, 16000)
    expect(parity.realExchangeRate).toBeCloseTo(1, 3)
    expect(parity.competitiveness).toBe('parity')
  })

  it('computes PPP exchange rate, arbitrage profits, and long-run inflation projection', () => {
    // Coffee example: 500 yen in Japan, $5 in U.S. -> 100 yen/$
    expect(computePppExchangeRate(500, 5)).toBe(100)
    // Soda example: 12 pesos in Mexico, $0.75 in U.S. -> 16 pesos/$; doubled to 24 -> 32 pesos/$
    expect(computePppExchangeRate(12, 0.75)).toBe(16)
    expect(computePppExchangeRate(24, 0.75)).toBe(32)

    // Rice arbitrage: $100 US vs 16,000 yen Japan at 80 yen/$ -> $100 profit per bushel
    const arb = computeArbitrageOpportunity(100, 16000, 80)
    expect(arb.foreignPriceInUsd).toBe(200)
    expect(arb.profitPerUnitUsd).toBe(100)
    expect(arb.direction).toBe('export-to-foreign')

    // Ectenia (3.5%) vs Wiknam (7%) over 20 years starting at e = 3
    const proj = projectPppLongRun(3, 3.5, 7.0, 20)
    expect(proj.length).toBe(21)
    expect(proj[0]!.nominalExchangeRate).toBe(3)
    // After 20 years, e approx doubles (~5.84 exact compounding, ~6 by Rule of 70)
    expect(proj[20]!.nominalExchangeRate).toBeGreaterThan(5.7)
    expect(proj[20]!.nominalExchangeRate).toBeLessThan(6.1)
    expect(proj[20]!.realExchangeRate).toBe(1)
  })

  it('computes Big Mac Index PPP predictions and cross rates accurately', () => {
    const japan = BIG_MAC_COUNTRIES.find(c => c.id === 'japan')!
    const japanPpp = computeBigMacPpp(japan, 4.37)
    // 320 / 4.37 = 73.23 (textbook rounds ~72-73 yen/$)
    expect(japanPpp.predictedRatePerUsd).toBeCloseTo(73.23, 1)
    expect(japanPpp.valuationPct).toBeLessThan(0) // yen undervalued vs USD

    const sweden = BIG_MAC_COUNTRIES.find(c => c.id === 'sweden')!
    const swedenPpp = computeBigMacPpp(sweden, 4.37)
    expect(swedenPpp.predictedRatePerUsd).toBeCloseTo(11.08, 1)
    expect(swedenPpp.valuationPct).toBeGreaterThan(0) // krona overvalued vs USD

    const hungary = BIG_MAC_COUNTRIES.find(c => c.id === 'hungary')!
    const canada = BIG_MAC_COUNTRIES.find(c => c.id === 'canada')!
    const cross = computeBigMacCrossRate(hungary, canada)
    // 830 / 5.41 = 153.42 forints/C$, actual 217 / 1.00 = 217 forints/C$
    expect(cross.predictedCrossRate).toBeCloseTo(153.42, 1)
    expect(cross.actualCrossRate).toBe(217)
  })
})
