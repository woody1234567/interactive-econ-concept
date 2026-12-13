import { describe, expect, it } from 'vitest'
import {
  US_MONEY_STOCK_DATA,
  calcCurrencyPerAdult,
  calcMoneyMultiplier,
  calcTotalMoneyFromReserves,
  simulateFractionalReserveRounds,
  calcFirstBankMoneySupply,
  calcBankLeverageImpact,
  calcHappyBankDefault,
  calcGeneralMoneySupply,
  getElmendynScenarios,
  calcFedFundsRate,
  calcReservesForTargetRate
} from '../utils/ch29Economy'

describe('ch29Economy', () => {
  it('verifies M1 and M2 stock breakdown and currency per adult', () => {
    expect(US_MONEY_STOCK_DATA.currency + US_MONEY_STOCK_DATA.checkableAndDemandDeposits).toBe(US_MONEY_STOCK_DATA.m1)
    expect(US_MONEY_STOCK_DATA.m1 + US_MONEY_STOCK_DATA.m2OnlyAssets).toBe(US_MONEY_STOCK_DATA.m2)
    expect(Math.round(calcCurrencyPerAdult(1100, 245))).toBe(4490)
  })

  it('computes money multiplier and fractional-reserve rounds', () => {
    expect(calcMoneyMultiplier(0.1)).toBeCloseTo(10)
    expect(calcMoneyMultiplier(0.05)).toBeCloseTo(20)
    expect(calcMoneyMultiplier(0.25)).toBeCloseTo(4)
    expect(calcMoneyMultiplier(1)).toBeCloseTo(1)

    expect(calcTotalMoneyFromReserves(100, 0.1)).toBeCloseTo(1000)
    expect(calcTotalMoneyFromReserves(120, 0.25)).toBeCloseTo(480)

    const first = calcFirstBankMoneySupply(100, 0.1)
    expect(first.reserves).toBeCloseTo(10)
    expect(first.loans).toBeCloseTo(90)
    expect(first.moneySupplyAfterFirstBank).toBeCloseTo(190)

    const rounds = simulateFractionalReserveRounds(100, 0.1, 3)
    expect(rounds).toHaveLength(3)
    expect(rounds[0].loan).toBeCloseTo(90)
    expect(rounds[1].loan).toBeCloseTo(81)
    expect(rounds[2].loan).toBeCloseTo(72.9)
    expect(rounds[2].cumulativeMoneyCreated).toBeCloseTo(271)
  })

  it('throws for invalid reserve ratio', () => {
    expect(() => calcMoneyMultiplier(0)).toThrow(RangeError)
    expect(() => calcMoneyMultiplier(1.5)).toThrow(RangeError)
  })

  it('computes bank leverage amplification and Happy Bank default', () => {
    const up = calcBankLeverageImpact({ initialAssets: 1000, leverageRatio: 20, assetChangePercent: 5 })
    expect(up.initialCapital).toBeCloseTo(50)
    expect(up.newCapital).toBeCloseTo(100)
    expect(up.capitalChangePercent).toBeCloseTo(100)
    expect(up.status).toBe('healthy')

    const wipe = calcBankLeverageImpact({ initialAssets: 1000, leverageRatio: 20, assetChangePercent: -5 })
    expect(wipe.newCapital).toBeCloseTo(0)
    expect(wipe.status).toBe('zero-equity')

    const insolvent = calcBankLeverageImpact({ initialAssets: 1000, leverageRatio: 20, assetChangePercent: -7 })
    expect(insolvent.newCapital).toBeCloseTo(-20)
    expect(insolvent.status).toBe('insolvent')

    const qc4 = calcBankLeverageImpact({ initialAssets: 1000, leverageRatio: 5, assetChangePercent: -10 })
    expect(qc4.newCapital).toBeCloseTo(100)

    const happy = calcHappyBankDefault()
    expect(happy.initial.reserves).toBeCloseTo(100)
    expect(happy.initial.loans).toBeCloseTo(900)
    expect(happy.initial.leverage).toBeCloseTo(5)
    expect(happy.afterDefault.assets).toBeCloseTo(910)
    expect(happy.afterDefault.capital).toBeCloseTo(110)
    expect(happy.afterDefault.assetDropPct).toBeCloseTo(-9)
    expect(happy.afterDefault.capitalDropPct).toBeCloseTo(-45)
  })

  it('computes general money supply and Elmendyn 5 scenarios accurately', () => {
    const s = getElmendynScenarios(2000)
    expect(s[0].moneySupply).toBeCloseTo(2000)
    expect(s[1].moneySupply).toBeCloseTo(2000)
    expect(s[2].moneySupply).toBeCloseTo(2000)
    expect(s[3].moneySupply).toBeCloseTo(20000)
    expect(s[4].moneySupply).toBeCloseTo(3636.36, 1)

    const custom = calcGeneralMoneySupply(2000, 0.5, 0.2)
    expect(custom.moneySupply).toBeCloseTo(2000 * (1.5 / 0.7), 2)
  })

  it('maps reserves and federal funds rate consistently', () => {
    expect(calcFedFundsRate(50)).toBeCloseTo(5.0)
    expect(calcReservesForTargetRate(5.0)).toBeCloseTo(50)
    expect(calcFedFundsRate(75)).toBeLessThan(calcFedFundsRate(50))
    expect(calcFedFundsRate(25)).toBeGreaterThan(calcFedFundsRate(50))
  })
})
