import { useMemo, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Header } from './components/Header'
import { RangeInputField } from './components/RangeInputField'
import { ResultsPanel } from './components/ResultsPanel'
import { RepaymentSummary } from './components/RepaymentSummary'
import {
  calculateEMI,
  convertTenureUnit,
  LOAN_LIMITS,
  parseNumericInput,
  RATE_LIMITS,
  TENURE_LIMITS,
  TENURE_UNITS,
} from './utils/emiCalculator'
import { formatINR } from './utils/formatters'

const INITIAL_STATE = {
  loanAmount: String(LOAN_LIMITS.defaultValue),
  annualRate: String(RATE_LIMITS.defaultValue),
  tenure: String(TENURE_LIMITS[TENURE_UNITS.YEARS].defaultValue),
  tenureUnit: TENURE_UNITS.YEARS,
}

export default function App() {
  const [loanAmount, setLoanAmount] = useState(INITIAL_STATE.loanAmount)
  const [annualRate, setAnnualRate] = useState(INITIAL_STATE.annualRate)
  const [tenure, setTenure] = useState(INITIAL_STATE.tenure)
  const [tenureUnit, setTenureUnit] = useState(INITIAL_STATE.tenureUnit)

  const result = useMemo(
    () =>
      calculateEMI({
        loanAmount,
        annualRate,
        tenure,
        tenureUnit,
      }),
    [loanAmount, annualRate, tenure, tenureUnit],
  )

  const currentTenureLimits = TENURE_LIMITS[tenureUnit]

  const handleTenureUnitChange = (nextUnit) => {
    if (nextUnit === tenureUnit) return
    const convertedTenure = convertTenureUnit(tenure, tenureUnit, nextUnit)
    setTenureUnit(nextUnit)
    setTenure(convertedTenure)
  }

  const handleReset = () => {
    setLoanAmount(INITIAL_STATE.loanAmount)
    setAnnualRate(INITIAL_STATE.annualRate)
    setTenure(INITIAL_STATE.tenure)
    setTenureUnit(INITIAL_STATE.tenureUnit)
  }

  const parsedLoan = parseNumericInput(loanAmount)
  const loanHelperText =
    parsedLoan !== null && parsedLoan >= 0 ? `Entered: ${formatINR(parsedLoan)}` : null

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Loan Inputs */}
          <section
            aria-label="Loan parameters"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-6"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Loan Details</h2>
                <p className="text-xs text-slate-500">
                  Adjust sliders or type values directly
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>

            <div className="mt-6 space-y-6">
              <RangeInputField
                id="loan-amount"
                label="Loan Amount"
                value={loanAmount}
                onChange={setLoanAmount}
                min={LOAN_LIMITS.min}
                max={LOAN_LIMITS.max}
                step={LOAN_LIMITS.step}
                prefix="₹"
                minLabel="₹10,000"
                maxLabel="₹1,00,00,000"
                helperText={loanHelperText}
                error={result.errors.loanAmount}
                inputMode="numeric"
              />

              <RangeInputField
                id="annual-rate"
                label="Annual Interest Rate"
                value={annualRate}
                onChange={setAnnualRate}
                min={RATE_LIMITS.min}
                max={RATE_LIMITS.max}
                step={RATE_LIMITS.step}
                suffix="%"
                minLabel="0%"
                maxLabel="36%"
                error={result.errors.annualRate}
                inputMode="decimal"
              />

              <RangeInputField
                id="loan-tenure"
                label="Loan Tenure"
                value={tenure}
                onChange={setTenure}
                min={currentTenureLimits.min}
                max={currentTenureLimits.max}
                step={currentTenureLimits.step}
                suffix={tenureUnit === TENURE_UNITS.YEARS ? 'Yr' : 'Mo'}
                minLabel={
                  tenureUnit === TENURE_UNITS.YEARS ? '1 Year' : '1 Month'
                }
                maxLabel={
                  tenureUnit === TENURE_UNITS.YEARS ? '30 Years' : '360 Months'
                }
                error={result.errors.tenure}
                inputMode="numeric"
                headerRight={
                  <div
                    role="group"
                    aria-label="Tenure unit"
                    className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => handleTenureUnitChange(TENURE_UNITS.YEARS)}
                      aria-pressed={tenureUnit === TENURE_UNITS.YEARS}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                        tenureUnit === TENURE_UNITS.YEARS
                          ? 'bg-white text-teal-800 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Years
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTenureUnitChange(TENURE_UNITS.MONTHS)}
                      aria-pressed={tenureUnit === TENURE_UNITS.MONTHS}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                        tenureUnit === TENURE_UNITS.MONTHS
                          ? 'bg-white text-teal-800 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Months
                    </button>
                  </div>
                }
              />
            </div>
          </section>

          {/* Right Column: Results & Visual Breakdown */}
          <div className="lg:col-span-6">
            <ResultsPanel result={result} />
          </div>
        </div>

        <RepaymentSummary />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>
            Credit Samadhaan EMI Calculator — Estimates follow the standard reducing-balance EMI formula.
          </p>
          <p>Actual lender terms, processing fees, and taxes may vary.</p>
        </div>
      </footer>
    </div>
  )
}
