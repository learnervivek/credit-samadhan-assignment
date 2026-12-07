import { formatINR } from './formatters'

export const TENURE_UNITS = {
  YEARS: 'years',
  MONTHS: 'months',
}

export const LOAN_LIMITS = {
  min: 10000,
  max: 10000000,
  step: 10000,
  defaultValue: 500000,
}

export const RATE_LIMITS = {
  min: 0,
  max: 36,
  step: 0.1,
  defaultValue: 10,
}

export const TENURE_LIMITS = {
  [TENURE_UNITS.YEARS]: {
    min: 1,
    max: 30,
    step: 1,
    defaultValue: 5,
  },
  [TENURE_UNITS.MONTHS]: {
    min: 1,
    max: 360,
    step: 1,
    defaultValue: 60,
  },
}

function normalizeTenureUnit(unit) {
  return unit === TENURE_UNITS.MONTHS ? TENURE_UNITS.MONTHS : TENURE_UNITS.YEARS
}

function createInvalidResult(errors, totalMonths = 0) {
  return {
    isValid: false,
    errors,
    emi: 0,
    principal: 0,
    totalInterest: 0,
    totalPayment: 0,
    totalMonths,
    principalPercentage: 0,
    interestPercentage: 0,
  }
}

/**
 * Parse a raw input value (string or number) into a finite number or null if empty/invalid.
 */
export function parseNumericInput(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null
  }
  if (typeof value !== 'string') {
    return null
  }
  const trimmed = value.trim()
  if (trimmed === '') {
    return null
  }
  const num = Number(trimmed)
  return Number.isFinite(num) ? num : null
}

/**
 * Convert tenure value to total monthly installments.
 */
export function toTotalMonths(tenure, unit) {
  const numericTenure = parseNumericInput(tenure)
  if (numericTenure === null) return 0
  return normalizeTenureUnit(unit) === TENURE_UNITS.MONTHS
    ? Math.round(numericTenure)
    : Math.round(numericTenure * 12)
}

/**
 * Convert a tenure value between years and months, clamped to valid limits.
 */
export function convertTenureUnit(currentValue, fromUnit, toUnit) {
  if (fromUnit === toUnit) return currentValue
  const parsed = parseNumericInput(currentValue)
  if (parsed === null || parsed <= 0) {
    return String(TENURE_LIMITS[toUnit].defaultValue)
  }

  const limits = TENURE_LIMITS[toUnit]
  const converted =
    fromUnit === TENURE_UNITS.YEARS
      ? Math.round(parsed * 12)
      : Math.max(1, Math.round(parsed / 12))

  const clamped = Math.min(limits.max, Math.max(limits.min, converted))
  return String(clamped)
}

/**
 * Validate loan amount, annual interest rate, and tenure inputs.
 */
export function validateInputs({ loanAmount, annualRate, tenure, tenureUnit }) {
  const errors = {}

  const parsedAmount = parseNumericInput(loanAmount)
  if (parsedAmount === null) {
    errors.loanAmount = 'Enter a loan amount.'
  } else if (parsedAmount < 0) {
    errors.loanAmount = 'Loan amount cannot be negative.'
  } else if (parsedAmount < LOAN_LIMITS.min || parsedAmount > LOAN_LIMITS.max) {
    errors.loanAmount = `Enter an amount between ${formatINR(LOAN_LIMITS.min)} and ${formatINR(LOAN_LIMITS.max)}.`
  }

  const parsedRate = parseNumericInput(annualRate)
  if (parsedRate === null) {
    errors.annualRate = 'Enter an annual interest rate.'
  } else if (parsedRate < 0) {
    errors.annualRate = 'Interest rate cannot be negative.'
  } else if (parsedRate > RATE_LIMITS.max) {
    errors.annualRate = `Interest rate cannot exceed ${RATE_LIMITS.max}%.`
  }

  const unit = normalizeTenureUnit(tenureUnit)
  const tenureBounds = TENURE_LIMITS[unit]
  const parsedTenure = parseNumericInput(tenure)

  if (parsedTenure === null) {
    errors.tenure = 'Enter a loan tenure.'
  } else if (parsedTenure <= 0) {
    errors.tenure = 'Tenure must be greater than zero.'
  } else if (!Number.isInteger(parsedTenure)) {
    errors.tenure = `Enter a whole number of ${unit}.`
  } else if (parsedTenure < tenureBounds.min || parsedTenure > tenureBounds.max) {
    errors.tenure = `Tenure must be between ${tenureBounds.min} and ${tenureBounds.max} ${unit}.`
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    parsed: {
      loanAmount: parsedAmount,
      annualRate: parsedRate,
      tenure: parsedTenure,
    },
  }
}

/**
 * Calculate monthly EMI, total interest, and total payment using the
 * standard reducing-balance formula:
 *   EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 * Zero-interest loans (r === 0) use EMI = P / n to avoid division by zero.
 */
export function calculateEMI({ loanAmount, annualRate, tenure, tenureUnit }) {
  const unit = normalizeTenureUnit(tenureUnit)
  const validation = validateInputs({ loanAmount, annualRate, tenure, tenureUnit: unit })

  if (!validation.isValid) {
    return createInvalidResult(validation.errors)
  }

  const principal = validation.parsed.loanAmount
  const rate = validation.parsed.annualRate
  const totalMonths = toTotalMonths(validation.parsed.tenure, unit)

  if (totalMonths <= 0 || principal <= 0) {
    return createInvalidResult(validation.errors)
  }

  const roundedPrincipal = Math.round(principal)
  let rawEmi
  let isZeroRate = rate === 0

  if (isZeroRate) {
    rawEmi = principal / totalMonths
  } else {
    const monthlyRate = rate / 12 / 100
    // Use expm1/log1p to avoid catastrophic cancellation when monthlyRate is tiny
    const expm1 = Math.expm1(totalMonths * Math.log1p(monthlyRate))

    if (!Number.isFinite(expm1)) {
      return createInvalidResult(
        { annualRate: 'Rate and tenure combination is too large to calculate.' },
        totalMonths,
      )
    }

    if (expm1 === 0) {
      isZeroRate = true
      rawEmi = principal / totalMonths
    } else {
      rawEmi = (principal * monthlyRate * (1 + expm1)) / expm1
    }
  }

  if (!Number.isFinite(rawEmi)) {
    return createInvalidResult(validation.errors, totalMonths)
  }

  const emi = Math.round(rawEmi)
  const totalPayment = isZeroRate
    ? roundedPrincipal
    : Math.max(roundedPrincipal, Math.round(rawEmi * totalMonths))
  const totalInterest = isZeroRate ? 0 : Math.max(0, totalPayment - roundedPrincipal)

  const rawPrincipalPct =
    totalPayment > 0 ? (roundedPrincipal / totalPayment) * 100 : 0
  const principalPercentage = Math.min(
    100,
    Math.max(0, Number(rawPrincipalPct.toFixed(1))),
  )
  const interestPercentage = Number((100 - principalPercentage).toFixed(1))

  return {
    isValid: true,
    errors: {},
    emi,
    principal: roundedPrincipal,
    totalInterest,
    totalPayment,
    totalMonths,
    principalPercentage,
    interestPercentage,
  }
}
