import { describe, expect, it } from 'vitest'
import {
  BASKETBALL_TICKET_SCHEDULE,
  PIZZA_SCHEDULE,
  benSupply,
  catherineDemand,
  cigaretteDemand,
  evaluateMarketAtPrice,
  findDiscreteEquilibrium,
  formatDollar,
  getComparativeStaticsOutcome,
  getDemandSchedule,
  getSupplySchedule,
  jerrySupply,
  marketDemand,
  marketSupply,
  nicholasDemand,
  solveShiftedEquilibrium
} from '../utils/ch04Economy'

describe('Chapter 4: Market Forces of Supply and Demand (Mankiw pp. 65–88)', () => {
  it('matches Figure 1 & 2 individual and market demand schedules', () => {
    const schedule = getDemandSchedule(false)
    expect(schedule.map((r) => r.catherine)).toEqual([12, 10, 8, 6, 4, 2, 0])
    expect(schedule.map((r) => r.nicholas)).toEqual([7, 6, 5, 4, 3, 2, 1])
    expect(schedule.map((r) => r.market)).toEqual([19, 16, 13, 10, 7, 4, 1])

    // At $2.00: Catherine = 4, Nicholas = 3, Market = 7
    expect(catherineDemand(2.0)).toBe(4)
    expect(nicholasDemand(2.0)).toBe(3)
    expect(marketDemand(2.0)).toBe(7)
  })

  it('shifts market demand right when Peter joins as a 3rd buyer (Section 4-2c)', () => {
    expect(marketDemand(2.0, false)).toBe(7)
    expect(marketDemand(2.0, true)).toBe(9)
    expect(marketDemand(0, true)).toBe(25)
  })

  it('matches Figure 5 & 6 individual and market supply schedules', () => {
    const schedule = getSupplySchedule()
    expect(schedule.map((r) => r.ben)).toEqual([0, 0, 1, 2, 3, 4, 5])
    expect(schedule.map((r) => r.jerry)).toEqual([0, 0, 0, 2, 4, 6, 8])
    expect(schedule.map((r) => r.market)).toEqual([0, 0, 1, 4, 7, 10, 13])

    expect(benSupply(2.0)).toBe(3)
    expect(jerrySupply(2.0)).toBe(4)
    expect(marketSupply(2.0)).toBe(7)
  })

  it('identifies equilibrium, surplus, and shortage accurately (Figures 8 & 9)', () => {
    const eq = evaluateMarketAtPrice(2.0)
    expect(eq.status).toBe('equilibrium')
    expect(eq.quantityDemanded).toBe(7)
    expect(eq.quantitySupplied).toBe(7)
    expect(eq.imbalance).toBe(0)

    const surplus = evaluateMarketAtPrice(2.5)
    expect(surplus.status).toBe('surplus')
    expect(surplus.quantitySupplied).toBe(10)
    expect(surplus.quantityDemanded).toBe(4)
    expect(surplus.imbalance).toBe(6)

    const shortage = evaluateMarketAtPrice(1.5)
    expect(shortage.status).toBe('shortage')
    expect(shortage.quantityDemanded).toBe(10)
    expect(shortage.quantitySupplied).toBe(4)
    expect(shortage.imbalance).toBe(6)
  })

  it('reproduces Figures 10, 11, and 12 comparative statics accurately', () => {
    // Baseline
    expect(solveShiftedEquilibrium(0, 0)).toMatchObject({ price: 2.0, quantity: 7 })

    // Figure 10: Hot summer increases demand -> P* rises from $2.00 to $2.50, Q* rises from 7 to 10
    expect(solveShiftedEquilibrium(6, 0)).toMatchObject({ price: 2.5, quantity: 10 })

    // Figure 11: Hurricane raises sugar price -> supply falls -> P* rises from $2.00 to $2.50, Q* falls from 7 to 4
    expect(solveShiftedEquilibrium(0, -6)).toMatchObject({ price: 2.5, quantity: 4 })

    // Figure 12a: Large increase in demand + small decrease in supply -> P rises, Q rises
    const fig12a = solveShiftedEquilibrium(6, -2)
    expect(fig12a.price).toBeGreaterThan(2.0)
    expect(fig12a.quantity).toBeGreaterThan(7)

    // Figure 12b: Small increase in demand + large decrease in supply -> P rises, Q falls
    const fig12b = solveShiftedEquilibrium(2, -6)
    expect(fig12b.price).toBeGreaterThan(2.0)
    expect(fig12b.quantity).toBeLessThan(7)
  })

  it('matches Table 4 comparative statics matrix (all 9 cells)', () => {
    expect(getComparativeStaticsOutcome('none', 'none')).toMatchObject({
      priceEffect: 'same',
      quantityEffect: 'same'
    })
    expect(getComparativeStaticsOutcome('increase', 'none')).toMatchObject({
      priceEffect: 'up',
      quantityEffect: 'up'
    })
    expect(getComparativeStaticsOutcome('none', 'decrease')).toMatchObject({
      priceEffect: 'up',
      quantityEffect: 'down'
    })
    expect(getComparativeStaticsOutcome('increase', 'increase')).toMatchObject({
      priceEffect: 'ambiguous',
      quantityEffect: 'up'
    })
    expect(getComparativeStaticsOutcome('increase', 'decrease')).toMatchObject({
      priceEffect: 'up',
      quantityEffect: 'ambiguous'
    })
    expect(getComparativeStaticsOutcome('decrease', 'increase')).toMatchObject({
      priceEffect: 'down',
      quantityEffect: 'ambiguous'
    })
    expect(getComparativeStaticsOutcome('decrease', 'decrease')).toMatchObject({
      priceEffect: 'ambiguous',
      quantityEffect: 'down'
    })
  })

  it('reproduces Figure 4 cigarette case study values (p. 72)', () => {
    // Baseline at $2.00 -> 20 cigarettes/day
    expect(cigaretteDemand(2.0, false)).toBe(20)
    // Panel (a): Shift in demand curve (anti-smoking warning) at $2.00 -> 10 cigarettes/day
    expect(cigaretteDemand(2.0, true)).toBe(10)
    // Panel (b): Movement along demand curve (tax raises price to $4.00) -> 12 cigarettes/day
    expect(cigaretteDemand(4.0, false)).toBe(12)
  })

  it('solves Problem 8 (Pizza) and Problem 11 (Basketball Tickets) equilibria', () => {
    const pizzaEq = findDiscreteEquilibrium(PIZZA_SCHEDULE)
    expect(pizzaEq).toEqual({ price: 6, quantityDemanded: 81, quantitySupplied: 81 })

    const oldTicketsEq = BASKETBALL_TICKET_SCHEDULE.find((r) => r.oldDemand === r.supply)
    expect(oldTicketsEq?.price).toBe(8)
    expect(oldTicketsEq?.supply).toBe(8000)

    const newTicketsEq = BASKETBALL_TICKET_SCHEDULE.find((r) => r.totalDemand === r.supply)
    expect(newTicketsEq?.price).toBe(12)
    expect(newTicketsEq?.supply).toBe(8000)
  })

  it('formats dollar prices cleanly', () => {
    expect(formatDollar(2)).toBe('$2.00')
    expect(formatDollar(2.5)).toBe('$2.50')
  })
})
