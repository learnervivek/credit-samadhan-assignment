import { describe, it, expect } from 'vitest'
import {
  calculateEMI,
  convertTenureUnit,
  TENURE_UNITS,
  LOAN_LIMITS,
  RATE_LIMITS,
  TENURE_LIMITS,
} from './emiCalculator'
import { formatINR, formatIndianNumber } from './formatters'

describe('calculateEMI', () => {
  it('calculates ₹5,00,000 loan at 10% interest for 5 years accurately', () => {
    const result = calculateEMI({
      loanAmount: 500000,
      annualRate: 10,
      tenure: 5,
      tenureUnit: TENURE_UNITS.YEARS,
    })

    expect(result.isValid).toBe(true)
    expect(result.totalMonths).toBe(60)
    expect(result.emi).toBe(10624)
    expect(result.principal).toBe(500000)
    expect(result.totalPayment).toBe(637411)
    expect(result.totalInterest).toBe(137411)
    expect(result.principal + result.totalInterest).toBe(result.totalPayment)
  })

  it('calculates ₹10,00,000 loan at 8.5% interest for 10 years accurately', () => {
    const result = calculateEMI({
      loanAmount: 1000000,
      annualRate: 8.5,
      tenure: 10,
      tenureUnit: TENURE_UNITS.YEARS,
    })

    expect(result.isValid).toBe(true)
    expect(result.totalMonths).toBe(120)
    expect(result.emi).toBe(12399)
    expect(result.principal).toBe(1000000)
    expect(result.totalPayment).toBe(1487828)
    expect(result.totalInterest).toBe(487828)
    expect(result.principal + result.totalInterest).toBe(result.totalPayment)
  })

  it('handles zero-interest loans without division by zero', () => {
    const result = calculateEMI({
      loanAmount: 120000,
      annualRate: 0,
      tenure: 12,
      tenureUnit: TENURE_UNITS.MONTHS,
    })

    expect(result.isValid).toBe(true)
    expect(result.emi).toBe(10000)
    expect(result.totalInterest).toBe(0)
    expect(result.totalPayment).toBe(120000)
    expect(result.principalPercentage).toBe(100)
    expect(result.interestPercentage).toBe(0)
  })

  it('handles minimum supported tenure (1 month) and maximum supported tenure (30 years / 360 months)', () => {
    const minMonthly = calculateEMI({
      loanAmount: 100000,
      annualRate: 12,
      tenure: TENURE_LIMITS[TENURE_UNITS.MONTHS].min,
      tenureUnit: TENURE_UNITS.MONTHS,
    })

    expect(minMonthly.isValid).toBe(true)
    expect(minMonthly.totalMonths).toBe(1)
    expect(minMonthly.emi).toBe(101000)
    expect(minMonthly.totalInterest).toBe(1000)
    expect(minMonthly.totalPayment).toBe(101000)

    const maxYearly = calculateEMI({
      loanAmount: 5000000,
      annualRate: 9,
      tenure: TENURE_LIMITS[TENURE_UNITS.YEARS].max,
      tenureUnit: TENURE_UNITS.YEARS,
    })
    const maxMonthly = calculateEMI({
      loanAmount: 5000000,
      annualRate: 9,
      tenure: TENURE_LIMITS[TENURE_UNITS.MONTHS].max,
      tenureUnit: TENURE_UNITS.MONTHS,
    })

    expect(maxYearly.isValid).toBe(true)
    expect(maxYearly.totalMonths).toBe(360)
    expect(maxYearly.emi).toBe(maxMonthly.emi)
    expect(maxYearly.totalPayment).toBe(maxMonthly.totalPayment)
    expect(Number.isFinite(maxYearly.emi)).toBe(true)
  })

  it('prevents NaN and Infinity on empty, whitespace, non-finite, negative, and out-of-range inputs', () => {
    const emptyResult = calculateEMI({
      loanAmount: '',
      annualRate: '',
      tenure: '',
      tenureUnit: TENURE_UNITS.YEARS,
    })
    expect(emptyResult.isValid).toBe(false)
    expect(emptyResult.emi).toBe(0)
    expect(emptyResult.errors.loanAmount).toBeTruthy()
    expect(emptyResult.errors.annualRate).toBeTruthy()
    expect(emptyResult.errors.tenure).toBeTruthy()

    const whitespaceResult = calculateEMI({
      loanAmount: 500000,
      annualRate: '   ',
      tenure: 5,
      tenureUnit: TENURE_UNITS.YEARS,
    })
    expect(whitespaceResult.isValid).toBe(false)
    expect(whitespaceResult.errors.annualRate).toBeTruthy()

    const nonFiniteResult = calculateEMI({
      loanAmount: Number.NaN,
      annualRate: Number.POSITIVE_INFINITY,
      tenure: Number.NEGATIVE_INFINITY,
      tenureUnit: TENURE_UNITS.YEARS,
    })
    expect(nonFiniteResult.isValid).toBe(false)
    expect(Number.isNaN(nonFiniteResult.emi)).toBe(false)
    expect(Number.isFinite(nonFiniteResult.emi)).toBe(true)

    const negativeResult = calculateEMI({
      loanAmount: -50000,
      annualRate: -5,
      tenure: -2,
      tenureUnit: TENURE_UNITS.YEARS,
    })
    expect(negativeResult.isValid).toBe(false)
    expect(Number.isNaN(negativeResult.emi)).toBe(false)
    expect(negativeResult.errors.loanAmount).toContain('negative')
    expect(negativeResult.errors.annualRate).toContain('negative')
    expect(negativeResult.errors.tenure).toBeTruthy()

    const overLimitResult = calculateEMI({
      loanAmount: LOAN_LIMITS.max + 1,
      annualRate: RATE_LIMITS.max + 1,
      tenure: 31,
      tenureUnit: TENURE_UNITS.YEARS,
    })
    expect(overLimitResult.isValid).toBe(false)
    expect(overLimitResult.errors.loanAmount).toBeTruthy()
    expect(overLimitResult.errors.annualRate).toBeTruthy()
    expect(overLimitResult.errors.tenure).toBeTruthy()
  })

  it('handles omitted tenureUnit, tiny positive interest rates, and decimal principals at 0%', () => {
    const omittedUnit = calculateEMI({
      loanAmount: 500000,
      annualRate: 10,
      tenure: 5,
    })
    expect(omittedUnit.isValid).toBe(true)
    expect(omittedUnit.totalMonths).toBe(60)
    expect(omittedUnit.emi).toBe(10624)

    const tinyRate = calculateEMI({
      loanAmount: 500000,
      annualRate: 1e-12,
      tenure: 5,
      tenureUnit: TENURE_UNITS.YEARS,
    })
    expect(tinyRate.isValid).toBe(true)
    expect(tinyRate.emi).toBe(8333)
    expect(tinyRate.totalPayment).toBe(500000)
    expect(tinyRate.principalPercentage).toBe(100)
    expect(tinyRate.interestPercentage).toBe(0)

    const zeroRateDecimal = calculateEMI({
      loanAmount: 10005.5,
      annualRate: 0,
      tenure: 19,
      tenureUnit: TENURE_UNITS.MONTHS,
    })
    expect(zeroRateDecimal.isValid).toBe(true)
    expect(zeroRateDecimal.principal + zeroRateDecimal.totalInterest).toBe(
      zeroRateDecimal.totalPayment,
    )
  })

  it('validates non-integer tenure cleanly', () => {
    const decimalTenure = calculateEMI({
      loanAmount: 500000,
      annualRate: 10,
      tenure: 2.5,
      tenureUnit: TENURE_UNITS.YEARS,
    })

    expect(decimalTenure.isValid).toBe(false)
    expect(decimalTenure.errors.tenure).toContain('whole number')
  })
})

describe('convertTenureUnit', () => {
  it('converts years to months and months to years within bounds', () => {
    expect(convertTenureUnit('5', TENURE_UNITS.YEARS, TENURE_UNITS.MONTHS)).toBe('60')
    expect(convertTenureUnit('60', TENURE_UNITS.MONTHS, TENURE_UNITS.YEARS)).toBe('5')
    expect(convertTenureUnit('6', TENURE_UNITS.MONTHS, TENURE_UNITS.YEARS)).toBe('1')
    expect(convertTenureUnit('', TENURE_UNITS.YEARS, TENURE_UNITS.MONTHS)).toBe('60')
  })
})

describe('Indian currency formatting', () => {
  it('formats amounts using Indian numbering system', () => {
    expect(formatINR(100000)).toBe('₹1,00,000')
    expect(formatINR(500000)).toBe('₹5,00,000')
    expect(formatINR(10000000)).toBe('₹1,00,00,000')
    expect(formatINR(-0.4)).toBe('₹0')
    expect(formatINR(Number.NaN)).toBe('₹0')
    expect(formatINR(Number.POSITIVE_INFINITY)).toBe('₹0')
    expect(formatIndianNumber(-0.4)).toBe('0')
    expect(formatIndianNumber(100000)).toBe('1,00,000')
  })
})
