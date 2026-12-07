/**
 * Chapter 6: Supply, Demand, and Government Policies
 * Pure deterministic economic models for price ceilings, price floors,
 * minimum wage, tax equivalence, and elasticity-based tax incidence.
 */

export interface PriceControlResult {
  equilibriumPrice: number
  equilibriumQuantity: number
  controlPrice: number
  isBinding: boolean
  marketPrice: number
  quantityDemanded: number
  quantitySupplied: number
  quantityTraded: number
  shortage: number
  surplus: number
}

export interface GasolineShockResult {
  costShock: number
  ceilingPrice: number
  unregulatedPrice: number
  unregulatedQuantity: number
  isBinding: boolean
  marketPrice: number
  quantityDemanded: number
  quantitySupplied: number
  shortage: number
}

export type TimeHorizon = 'short-run' | 'long-run'

export interface RentControlResult {
  horizon: TimeHorizon
  equilibriumRent: number
  equilibriumQuantity: number
  controlledRent: number
  isBinding: boolean
  marketRent: number
  quantityDemanded: number
  quantitySupplied: number
  shortage: number
  /** Linear curve endpoints for SVG plotting (P from 400 to 2000) */
  demandSlopePer100Rent: number
  supplySlopePer100Rent: number
}

export type WorkerSegment = 'teenage' | 'skilled'

export interface MinimumWageResult {
  segment: WorkerSegment
  equilibriumWage: number
  equilibriumEmployment: number
  minimumWage: number
  isBinding: boolean
  actualWage: number
  laborDemanded: number
  laborSupplied: number
  employed: number
  unemployed: number
  unemploymentRate: number
  totalWageBill: number
  freeMarketWageBill: number
}

export type TaxSide = 'sellers' | 'buyers' | 'split'

export interface IceCreamTaxResult {
  taxAmount: number
  leviedOn: TaxSide
  equilibriumPriceNoTax: number
  equilibriumQuantityNoTax: number
  quantityWithTax: number
  priceBuyersPay: number
  priceSellersReceive: number
  postedMarketPrice: number
  buyerBurden: number
  sellerBurden: number
  buyerSharePct: number
  sellerSharePct: number
  taxRevenue: number
}

export interface TaxIncidenceResult {
  demandElasticity: number
  supplyElasticity: number
  taxAmount: number
  basePrice: number
  baseQuantity: number
  priceBuyersPay: number
  priceSellersReceive: number
  quantityWithTax: number
  buyerBurden: number
  sellerBurden: number
  buyerSharePct: number
  sellerSharePct: number
  taxRevenue: number
  dominantBurden: 'buyers' | 'sellers' | 'equal'
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/**
 * Ice-cream market with a price ceiling.
 * Baseline equilibrium: P* = $3, Q* = 100 cones.
 * Demand: Qd = 175 - 25P ; Supply: Qs = 25 + 25P
 * At binding ceiling $2: Qd = 125, Qs = 75, shortage = 50.
 */
export function evaluatePriceCeiling(ceilingPrice: number): PriceControlResult {
  const equilibriumPrice = 3
  const equilibriumQuantity = 100
  const clampedCeiling = Math.max(0.5, Math.min(6, ceilingPrice))
  const isBinding = clampedCeiling < equilibriumPrice
  const marketPrice = isBinding ? clampedCeiling : equilibriumPrice

  const quantityDemanded = round2(Math.max(0, 175 - 25 * marketPrice))
  const quantitySupplied = round2(Math.max(0, 25 + 25 * marketPrice))
  const quantityTraded = round2(Math.min(quantityDemanded, quantitySupplied))
  const shortage = round2(Math.max(0, quantityDemanded - quantitySupplied))

  return {
    equilibriumPrice,
    equilibriumQuantity,
    controlPrice: round2(clampedCeiling),
    isBinding,
    marketPrice: round2(marketPrice),
    quantityDemanded,
    quantitySupplied,
    quantityTraded,
    shortage,
    surplus: 0
  }
}

/**
 * Gasoline market with a fixed price ceiling ($3.50/gal) and a crude oil supply shock.
 * Demand: Qd = 160 - 20P ; Baseline Supply S1: Qs = 40 + 20P (P1 = $3.00, Q1 = 100).
 * Supply shock shifts S upward by `costShock`: Qs = max(0, 40 + 20 * (P - costShock)).
 */
export function evaluateGasolineShock(
  costShock: number,
  ceilingPrice = 3.5
): GasolineShockResult {
  const shock = Math.max(0, Math.min(3, costShock))
  const unregulatedPrice = round2(3 + 0.5 * shock)
  const unregulatedQuantity = round2(Math.max(0, 100 - 10 * shock))

  const isBinding = unregulatedPrice > ceilingPrice
  const marketPrice = isBinding ? ceilingPrice : unregulatedPrice
  const quantityDemanded = round2(Math.max(0, 160 - 20 * marketPrice))
  const quantitySupplied = round2(Math.max(0, 40 + 20 * (marketPrice - shock)))
  const shortage = round2(Math.max(0, quantityDemanded - quantitySupplied))

  return {
    costShock: round2(shock),
    ceilingPrice: round2(ceilingPrice),
    unregulatedPrice,
    unregulatedQuantity,
    isBinding,
    marketPrice: round2(marketPrice),
    quantityDemanded,
    quantitySupplied,
    shortage
  }
}

/**
 * Rental housing market under rent control: short-run (inelastic) vs long-run (elastic).
 * Baseline equilibrium: Rent* = $1200, Q* = 100 (thousand apartments).
 */
export function evaluateRentControl(
  controlledRent: number,
  horizon: TimeHorizon
): RentControlResult {
  const equilibriumRent = 1200
  const equilibriumQuantity = 100
  const clampedRent = Math.max(600, Math.min(1600, controlledRent))
  const isBinding = clampedRent < equilibriumRent
  const marketRent = isBinding ? clampedRent : equilibriumRent

  // Slopes in thousand apartments per $100 rent change
  const demandSlopePer100Rent = horizon === 'short-run' ? 2 : 12
  const supplySlopePer100Rent = horizon === 'short-run' ? 1 : 10

  const deltaPer100 = (marketRent - equilibriumRent) / 100
  const quantityDemanded = round2(Math.max(0, equilibriumQuantity - demandSlopePer100Rent * deltaPer100))
  const quantitySupplied = round2(Math.max(0, equilibriumQuantity + supplySlopePer100Rent * deltaPer100))
  const shortage = round2(Math.max(0, quantityDemanded - quantitySupplied))

  return {
    horizon,
    equilibriumRent,
    equilibriumQuantity,
    controlledRent: round2(clampedRent),
    isBinding,
    marketRent: round2(marketRent),
    quantityDemanded,
    quantitySupplied,
    shortage,
    demandSlopePer100Rent,
    supplySlopePer100Rent
  }
}

/**
 * Ice-cream market with a price floor.
 * Baseline equilibrium: P* = $3, Q* = 100 cones.
 * Demand: Qd = 160 - 20P ; Supply: Qs = 40 + 20P
 * At binding floor $4: Qd = 80, Qs = 120, surplus = 40.
 */
export function evaluatePriceFloor(floorPrice: number): PriceControlResult {
  const equilibriumPrice = 3
  const equilibriumQuantity = 100
  const clampedFloor = Math.max(0.5, Math.min(6, floorPrice))
  const isBinding = clampedFloor > equilibriumPrice
  const marketPrice = isBinding ? clampedFloor : equilibriumPrice

  const quantityDemanded = round2(Math.max(0, 160 - 20 * marketPrice))
  const quantitySupplied = round2(Math.max(0, 40 + 20 * marketPrice))
  const quantityTraded = round2(Math.min(quantityDemanded, quantitySupplied))
  const surplus = round2(Math.max(0, quantitySupplied - quantityDemanded))

  return {
    equilibriumPrice,
    equilibriumQuantity,
    controlPrice: round2(clampedFloor),
    isBinding,
    marketPrice: round2(marketPrice),
    quantityDemanded,
    quantitySupplied,
    quantityTraded,
    shortage: 0,
    surplus
  }
}

/**
 * Labor market under a statutory minimum wage.
 * - teenage/unskilled: W* = $8, L* = 100k (Ld = 180 - 10W, Ls = 20 + 10W)
 * - skilled/experienced: W* = $24, L* = 100k (Ld = 220 - 5W, Ls = -20 + 5W)
 */
export function evaluateMinimumWage(
  minimumWage: number,
  segment: WorkerSegment
): MinimumWageResult {
  const clampedWage = Math.max(4, Math.min(28, minimumWage))
  const equilibriumWage = segment === 'teenage' ? 8 : 24
  const equilibriumEmployment = 100
  const isBinding = clampedWage > equilibriumWage
  const actualWage = isBinding ? clampedWage : equilibriumWage

  const laborDemanded =
    segment === 'teenage'
      ? round2(Math.max(0, 180 - 10 * actualWage))
      : round2(Math.max(0, 220 - 5 * actualWage))

  const laborSupplied =
    segment === 'teenage'
      ? round2(Math.max(0, 20 + 10 * actualWage))
      : round2(Math.max(0, -20 + 5 * actualWage))

  const employed = round2(Math.min(laborDemanded, laborSupplied))
  const unemployed = round2(Math.max(0, laborSupplied - laborDemanded))
  const unemploymentRate = laborSupplied > 0 ? round2((unemployed / laborSupplied) * 100) : 0

  return {
    segment,
    equilibriumWage,
    equilibriumEmployment,
    minimumWage: round2(clampedWage),
    isBinding,
    actualWage: round2(actualWage),
    laborDemanded,
    laborSupplied,
    employed,
    unemployed,
    unemploymentRate,
    totalWageBill: round2(actualWage * employed),
    freeMarketWageBill: round2(equilibriumWage * equilibriumEmployment)
  }
}

/**
 * Per-unit tax in the ice-cream market illustrating buyer/seller tax equivalence.
 * Inverse Demand: Pd(Q) = 6.00 - 0.03Q
 * Inverse Supply: Ps(Q) = 1.00 + 0.02Q
 * Baseline: P* = $3.00, Q* = 100 cones.
 * With $0.50 tax: Q = 90, Pb = $3.30 (+$0.30), Ps = $2.80 (-$0.20), Revenue = $45.
 */
export function evaluateIceCreamTax(
  taxAmount: number,
  leviedOn: TaxSide
): IceCreamTaxResult {
  const t = Math.max(0, Math.min(2.5, taxAmount))
  const equilibriumPriceNoTax = 3.0
  const equilibriumQuantityNoTax = 100

  const quantityWithTax = round2(Math.max(0, 100 - 20 * t))
  const priceBuyersPay = round2(6.0 - 0.03 * quantityWithTax)
  const priceSellersReceive = round2(1.0 + 0.02 * quantityWithTax)

  let postedMarketPrice = equilibriumPriceNoTax
  if (leviedOn === 'sellers') {
    postedMarketPrice = priceBuyersPay
  } else if (leviedOn === 'buyers') {
    postedMarketPrice = priceSellersReceive
  } else {
    postedMarketPrice = round2(priceSellersReceive + t / 2)
  }

  const buyerBurden = round2(priceBuyersPay - equilibriumPriceNoTax)
  const sellerBurden = round2(equilibriumPriceNoTax - priceSellersReceive)
  const totalBurden = buyerBurden + sellerBurden
  const buyerSharePct = totalBurden > 0 ? round2((buyerBurden / totalBurden) * 100) : 0
  const sellerSharePct = totalBurden > 0 ? round2((sellerBurden / totalBurden) * 100) : 0
  const taxRevenue = round2(t * quantityWithTax)

  return {
    taxAmount: round2(t),
    leviedOn,
    equilibriumPriceNoTax,
    equilibriumQuantityNoTax,
    quantityWithTax,
    priceBuyersPay,
    priceSellersReceive,
    postedMarketPrice,
    buyerBurden,
    sellerBurden,
    buyerSharePct,
    sellerSharePct,
    taxRevenue
  }
}

/**
 * Elasticity and tax incidence model pivoting around (Q0 = 100, P0 = 10).
 * Supports supplyElasticity === 0 (perfectly inelastic supply, e.g., fixed-seat stadium).
 * Buyer share = Es / (Ed + Es), Seller share = Ed / (Ed + Es).
 */
export function evaluateTaxIncidence(
  demandElasticity: number,
  supplyElasticity: number,
  taxAmount = 4
): TaxIncidenceResult {
  const ed = Math.max(0.1, Math.min(5, demandElasticity))
  const es = Math.max(0, Math.min(5, supplyElasticity))
  const t = Math.max(0, Math.min(8, taxAmount))
  const basePrice = 10
  const baseQuantity = 100

  const buyerShare = es / (ed + es)
  const sellerShare = ed / (ed + es)

  const buyerBurden = round2(t * buyerShare)
  const sellerBurden = round2(t * sellerShare)
  const priceBuyersPay = round2(basePrice + buyerBurden)
  const priceSellersReceive = round2(Math.max(0, basePrice - sellerBurden))

  const deltaQ = ((baseQuantity * t) / basePrice) * ((ed * es) / (ed + es))
  const quantityWithTax = round2(Math.max(0, baseQuantity - deltaQ))
  const taxRevenue = round2(t * quantityWithTax)

  const buyerSharePct = round2(buyerShare * 100)
  const sellerSharePct = round2(sellerShare * 100)

  let dominantBurden: 'buyers' | 'sellers' | 'equal' = 'equal'
  if (Math.abs(buyerSharePct - sellerSharePct) >= 2) {
    dominantBurden = buyerSharePct > sellerSharePct ? 'buyers' : 'sellers'
  }

  return {
    demandElasticity: round2(ed),
    supplyElasticity: round2(es),
    taxAmount: round2(t),
    basePrice,
    baseQuantity,
    priceBuyersPay,
    priceSellersReceive,
    quantityWithTax,
    buyerBurden,
    sellerBurden,
    buyerSharePct,
    sellerSharePct,
    taxRevenue,
    dominantBurden
  }
}
