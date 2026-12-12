// Pure economic calculation utilities for Chapter 21: The Theory of Consumer Choice

export interface Ch21Point {
  x: number
  y: number
}

export interface BudgetConstraintResult {
  income: number
  priceX: number
  priceY: number
  maxX: number
  maxY: number
  relativePrice: number // P_x / P_y (opportunity cost of 1 unit of X in terms of Y)
  midpoint: Ch21Point
}

export interface BudgetTableRow {
  qtyX: number
  qtyY: number
  spendX: number
  spendY: number
  totalSpend: number
}

export interface BundleAffordability {
  cost: number
  remaining: number
  status: 'affordable' | 'on-budget' | 'unaffordable'
}

export interface CesOptimumResult {
  x: number
  y: number
  utility: number
  mrs: number
  spendX: number
  spendY: number
}

export interface IncomeSubstitutionDecomposition {
  pointA: CesOptimumResult // Initial optimum
  pointB: CesOptimumResult // Hypothetical compensated optimum on initial IC at new relative price
  pointC: CesOptimumResult // New optimum
  compensatedIncome: number
  substitutionEffectX: number
  substitutionEffectY: number
  incomeEffectX: number
  incomeEffectY: number
  totalEffectX: number
  totalEffectY: number
}

export interface MarginalUtilityCheck {
  muPerDollarX: number
  muPerDollarY: number
  mrs: number
  relativePrice: number
  status: 'optimal' | 'buy-more-x' | 'buy-more-y'
}

export interface GiffenOptimumResult {
  meat: number
  potatoes: number
  utility: number
  spendMeat: number
  spendPotatoes: number
  maxMeat: number
  maxPotatoes: number
}

export interface LaborLeisureOptimum {
  wage: number
  totalHours: number
  leisureHours: number
  laborHours: number
  consumption: number
  maxConsumption: number
  utility: number
}

export interface IntertemporalOptimum {
  youngIncome: number
  interestRate: number
  youngConsumption: number
  saving: number
  oldConsumption: number
  maxOldConsumption: number
  utility: number
}

export function roundCh21(value: number, decimals = 2): number {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

/**
 * 1. Budget Constraint
 */
export function computeBudgetConstraint(
  income: number,
  priceX: number,
  priceY: number
): BudgetConstraintResult {
  const safeIncome = Math.max(0, income)
  const safePx = Math.max(0.01, priceX)
  const safePy = Math.max(0.01, priceY)
  const maxX = safeIncome / safePx
  const maxY = safeIncome / safePy

  return {
    income: safeIncome,
    priceX: safePx,
    priceY: safePy,
    maxX,
    maxY,
    relativePrice: safePx / safePy,
    midpoint: { x: maxX / 2, y: maxY / 2 }
  }
}

export function generateBudgetTable(
  income: number,
  priceX: number,
  priceY: number,
  steps = 10
): BudgetTableRow[] {
  const bc = computeBudgetConstraint(income, priceX, priceY)
  const safeSteps = Math.max(2, Math.round(steps))
  const rows: BudgetTableRow[] = []

  for (let i = 0; i <= safeSteps; i++) {
    const qtyX = roundCh21((bc.maxX * (safeSteps - i)) / safeSteps, 2)
    const spendX = roundCh21(qtyX * bc.priceX, 2)
    const spendY = roundCh21(Math.max(0, bc.income - spendX), 2)
    const qtyY = roundCh21(spendY / bc.priceY, 2)
    rows.push({
      qtyX,
      qtyY,
      spendX,
      spendY,
      totalSpend: roundCh21(spendX + spendY, 2)
    })
  }
  return rows
}

export function evaluateBundleAffordability(
  qtyX: number,
  qtyY: number,
  income: number,
  priceX: number,
  priceY: number
): BundleAffordability {
  const cost = qtyX * priceX + qtyY * priceY
  const remaining = income - cost
  const eps = 1e-6
  let status: BundleAffordability['status'] = 'affordable'
  if (Math.abs(remaining) <= eps) {
    status = 'on-budget'
  } else if (remaining < -eps) {
    status = 'unaffordable'
  }
  return { cost, remaining, status }
}

/**
 * 2. Indifference Curves & Preferences
 * General CES Utility:
 *   sigma = 1 -> Cobb-Douglas U(x, y) = x^a * y^(1 - a)
 *   sigma != 1 -> U(x, y) = (a * x^rho + (1 - a) * y^rho)^(1 / rho), rho = (sigma - 1) / sigma
 */
export function computeCesUtility(
  x: number,
  y: number,
  alpha = 0.5,
  sigma = 1
): number {
  const sx = Math.max(1e-6, x)
  const sy = Math.max(1e-6, y)
  if (Math.abs(sigma - 1) < 1e-4) {
    return sx ** alpha * sy ** (1 - alpha)
  }
  const rho = (sigma - 1) / sigma
  return (alpha * sx ** rho + (1 - alpha) * sy ** rho) ** (1 / rho)
}

export function computeCesMrs(
  x: number,
  y: number,
  alpha = 0.5,
  sigma = 1
): number {
  const sx = Math.max(1e-6, x)
  const sy = Math.max(1e-6, y)
  return (alpha / (1 - alpha)) * (sy / sx) ** (1 / sigma)
}

export function generateCesIndifferenceCurve(
  utility: number,
  alpha: number,
  sigma: number,
  xMin: number,
  xMax: number,
  yMaxLimit: number,
  samples = 60
): Ch21Point[] {
  const pts: Ch21Point[] = []
  const isCobbDouglas = Math.abs(sigma - 1) < 1e-4
  const rho = isCobbDouglas ? 0 : (sigma - 1) / sigma

  for (let i = 0; i <= samples; i++) {
    const x = xMin + ((xMax - xMin) * i) / samples
    if (x <= 1e-5) continue
    let y: number
    if (isCobbDouglas) {
      y = (utility / x ** alpha) ** (1 / (1 - alpha))
    } else {
      const inner = (utility ** rho - alpha * x ** rho) / (1 - alpha)
      if (inner <= 0) continue
      y = inner ** (1 / rho)
    }
    if (Number.isFinite(y) && y >= 0 && y <= yMaxLimit) {
      pts.push({ x, y })
    }
  }
  return pts
}

export function computePerfectSubstitutesUtility(
  dimes: number,
  nickels: number,
  mrs = 2
): number {
  return mrs * Math.max(0, dimes) + Math.max(0, nickels)
}

export function computePerfectComplementsUtility(
  rightShoes: number,
  leftShoes: number
): number {
  return Math.min(Math.max(0, rightShoes), Math.max(0, leftShoes))
}

/**
 * 3. Consumer Optimization (CES / Cobb-Douglas) & Marginal Utility Rule
 */
export function computeCesOptimum(
  income: number,
  priceX: number,
  priceY: number,
  alpha = 0.5,
  sigma = 1
): CesOptimumResult {
  const safeI = Math.max(0.01, income)
  const safePx = Math.max(0.01, priceX)
  const safePy = Math.max(0.01, priceY)

  let x: number
  let y: number

  if (Math.abs(sigma - 1) < 1e-4) {
    x = (alpha * safeI) / safePx
    y = ((1 - alpha) * safeI) / safePy
  } else {
    const termX = alpha ** sigma * safePx ** (1 - sigma)
    const termY = (1 - alpha) ** sigma * safePy ** (1 - sigma)
    const denom = termX + termY
    x = (safeI * alpha ** sigma * safePx ** -sigma) / denom
    y = (safeI * (1 - alpha) ** sigma * safePy ** -sigma) / denom
  }

  const utility = computeCesUtility(x, y, alpha, sigma)
  return {
    x,
    y,
    utility,
    mrs: safePx / safePy,
    spendX: x * safePx,
    spendY: y * safePy
  }
}

export function evaluateMarginalUtilityRule(
  muX: number,
  priceX: number,
  muY: number,
  priceY: number
): MarginalUtilityCheck {
  const muPerDollarX = muX / Math.max(0.01, priceX)
  const muPerDollarY = muY / Math.max(0.01, priceY)
  const mrs = muX / Math.max(1e-6, muY)
  const relativePrice = priceX / Math.max(0.01, priceY)

  let status: MarginalUtilityCheck['status'] = 'optimal'
  if (muPerDollarX - muPerDollarY > 1e-6) {
    status = 'buy-more-x'
  } else if (muPerDollarY - muPerDollarX > 1e-6) {
    status = 'buy-more-y'
  }

  return {
    muPerDollarX,
    muPerDollarY,
    mrs,
    relativePrice,
    status
  }
}

/**
 * 4. Hicksian Income & Substitution Effect Decomposition
 */
export function computeCesExpenditure(
  targetUtility: number,
  priceX: number,
  priceY: number,
  alpha = 0.5,
  sigma = 1
): number {
  if (Math.abs(sigma - 1) < 1e-4) {
    return (
      targetUtility *
      (priceX / alpha) ** alpha *
      (priceY / (1 - alpha)) ** (1 - alpha)
    )
  }
  const priceIndex =
    (alpha ** sigma * priceX ** (1 - sigma) +
      (1 - alpha) ** sigma * priceY ** (1 - sigma)) **
    (1 / (1 - sigma))
  return targetUtility * priceIndex
}

export function decomposePriceChangeY(
  income: number,
  priceX: number,
  initialPriceY: number,
  newPriceY: number,
  alpha = 0.5,
  sigma = 1.6
): IncomeSubstitutionDecomposition {
  const pointA = computeCesOptimum(income, priceX, initialPriceY, alpha, sigma)
  const pointC = computeCesOptimum(income, priceX, newPriceY, alpha, sigma)
  const compensatedIncome = computeCesExpenditure(
    pointA.utility,
    priceX,
    newPriceY,
    alpha,
    sigma
  )
  const pointB = computeCesOptimum(
    compensatedIncome,
    priceX,
    newPriceY,
    alpha,
    sigma
  )

  return {
    pointA,
    pointB,
    pointC,
    compensatedIncome,
    substitutionEffectX: pointB.x - pointA.x,
    substitutionEffectY: pointB.y - pointA.y,
    incomeEffectX: pointC.x - pointB.x,
    incomeEffectY: pointC.y - pointB.y,
    totalEffectX: pointC.x - pointA.x,
    totalEffectY: pointC.y - pointA.y
  }
}

/**
 * 5. Smooth Strictly Quasi-Concave Inferior & Giffen Good Model (Meat X, Potatoes Y)
 * Utility: U(x, y) = x * (x + y - K)^beta, with x > 0 and x + y > K.
 *   - For K = 24, beta = 0.1, I = 100, P_meat = 10:
 *     - Higher income I lowers potatoes y* (inferior good).
 *     - Higher potato price P_y in [1.5, 3.6] RAISES potatoes y* (Giffen good!).
 *   - For beta = 0.45:
 *     - Potatoes are still inferior when income rises,
 *     - Higher potato price P_y LOWERS potatoes y* (ordinary inferior good, SE > IE).
 */
export function computeStapleLuxuryOptimum(
  income: number,
  priceMeat: number,
  pricePotatoes: number,
  minCalories = 24,
  beta = 0.1
): GiffenOptimumResult {
  const safeI = Math.max(minCalories * pricePotatoes + 1, income)
  const maxMeat = safeI / priceMeat
  const maxPotatoes = safeI / pricePotatoes

  // First-order condition: MRS = ( (x+y-K) + beta*x ) / (beta*x) = Px / Py
  // => x + y - K = beta * (Px/Py - 1) * x
  // Substitute y = (I - Px*x)/Py => x* = (I - K*Py) / ((1 + beta) * (Px - Py))
  const denom = (1 + beta) * Math.max(0.01, priceMeat - pricePotatoes)
  const rawMeat = (safeI - minCalories * pricePotatoes) / denom
  const meat = Math.max(0.2, Math.min(maxMeat - 0.1, rawMeat))
  const potatoes = Math.max(0, (safeI - priceMeat * meat) / pricePotatoes)
  const excess = Math.max(1e-6, meat + potatoes - minCalories)
  const utility = meat * excess ** beta

  return {
    meat,
    potatoes,
    utility,
    spendMeat: meat * priceMeat,
    spendPotatoes: potatoes * pricePotatoes,
    maxMeat,
    maxPotatoes
  }
}

export function generateStapleLuxuryIndifferenceCurve(
  utility: number,
  minCalories = 24,
  beta = 0.1,
  xMin = 0.5,
  xMax = 10,
  yMaxLimit = 65,
  samples = 60
): Ch21Point[] {
  const pts: Ch21Point[] = []
  for (let i = 0; i <= samples; i++) {
    const x = xMin + ((xMax - xMin) * i) / samples
    if (x <= 1e-4) continue
    const ratio = utility / x
    if (ratio <= 0) continue
    const y = minCalories - x + ratio ** (1 / beta)
    if (Number.isFinite(y) && y >= 0 && y <= yMaxLimit) {
      pts.push({ x, y })
    }
  }
  return pts
}

/**
 * 6. Application 2: Work-Leisure Decision (Carrie's 100 Awake Hours)
 * Calibrated so at baseWage = $50, leisure = 60h, labor = 40h, consumption = $2,000
 * regardless of sigma!
 *   - sigma > 1 (e.g., 1.8): substitution effect > income effect -> upward-sloping labor supply
 *   - sigma < 1 (e.g., 0.45): income effect > substitution effect -> backward-sloping labor supply
 */
export function calibrateLeisureAlpha(
  sigma: number,
  baseWage = 50,
  baseLeisure = 60,
  totalHours = 100
): number {
  // At optimum: L* / (totalHours - L*) = (a / (1 - a))^sigma * w^(1 - sigma)
  const ratioL = baseLeisure / (totalHours - baseLeisure) // 60 / 40 = 1.5
  const aRatio = (ratioL * baseWage ** (sigma - 1)) ** (1 / sigma)
  return aRatio / (1 + aRatio)
}

export function computeLaborLeisureOptimum(
  wage: number,
  sigma: number,
  totalHours = 100,
  baseWage = 50,
  baseLeisure = 60
): LaborLeisureOptimum {
  const safeWage = Math.max(5, wage)
  const alpha = calibrateLeisureAlpha(sigma, baseWage, baseLeisure, totalHours)
  const fullIncome = totalHours * safeWage
  const opt = computeCesOptimum(fullIncome, safeWage, 1, alpha, sigma)

  const leisureHours = Math.min(totalHours, Math.max(0, opt.x))
  const laborHours = Math.max(0, totalHours - leisureHours)
  const consumption = laborHours * safeWage

  return {
    wage: safeWage,
    totalHours,
    leisureHours,
    laborHours,
    consumption,
    maxConsumption: fullIncome,
    utility: opt.utility
  }
}

export function generateLaborSupplyCurve(
  sigma: number,
  minWage = 20,
  maxWage = 90,
  step = 5
): LaborLeisureOptimum[] {
  const pts: LaborLeisureOptimum[] = []
  for (let w = minWage; w <= maxWage; w += step) {
    pts.push(computeLaborLeisureOptimum(w, sigma))
  }
  return pts
}

/**
 * 7. Application 3: Consumption-Saving Decision (Saul's Two-Period Life)
 * Calibrated so at baseRate = 10%, youngConsumption = $50,000, saving = $50,000, oldConsumption = $55,000
 * regardless of sigma!
 *   - sigma > 1 (e.g., 1.8): substitution effect > income effect -> higher interest rate raises saving
 *   - sigma < 1 (e.g., 0.35): income effect > substitution effect -> higher interest rate lowers saving
 */
export function calibrateIntertemporalAlpha(
  sigma: number,
  baseRate = 0.1,
  baseYoungShare = 0.5
): number {
  // C1* / (Y1 - C1*) = (a / (1 - a))^sigma * (1 + r)^(1 - sigma)
  const ratioC1 = baseYoungShare / (1 - baseYoungShare) // 1.0
  const aRatio = (ratioC1 * (1 + baseRate) ** (sigma - 1)) ** (1 / sigma)
  return aRatio / (1 + aRatio)
}

export function computeIntertemporalOptimum(
  interestRate: number,
  sigma: number,
  youngIncome = 100000,
  baseRate = 0.1
): IntertemporalOptimum {
  const safeR = Math.max(0, interestRate)
  const alpha = calibrateIntertemporalAlpha(sigma, baseRate, 0.5)
  const pvPriceOld = 1 / (1 + safeR)
  const opt = computeCesOptimum(youngIncome, 1, pvPriceOld, alpha, sigma)

  const youngConsumption = Math.min(youngIncome, Math.max(0, opt.x))
  const saving = Math.max(0, youngIncome - youngConsumption)
  const oldConsumption = saving * (1 + safeR)

  return {
    youngIncome,
    interestRate: safeR,
    youngConsumption,
    saving,
    oldConsumption,
    maxOldConsumption: youngIncome * (1 + safeR),
    utility: opt.utility
  }
}
