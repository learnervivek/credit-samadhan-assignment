import { AlertCircle } from 'lucide-react'
import { formatINR } from '../utils/formatters'
import { PrincipalInterestChart } from './PrincipalInterestChart'

export function ResultsPanel({ result }) {
  const {
    isValid,
    emi,
    principal,
    totalInterest,
    totalPayment,
    totalMonths,
    principalPercentage,
    interestPercentage,
  } = result

  return (
    <section
      aria-label="EMI calculation results"
      className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
    >
      <div>
        <div className="rounded-xl border border-teal-100 bg-teal-50/70 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-800">
              Monthly EMI
            </span>
            {isValid && (
              <span className="text-xs font-medium text-teal-700 tabular-nums">
                {totalMonths} {totalMonths === 1 ? 'installment' : 'installments'}
              </span>
            )}
          </div>

          <p
            data-testid="monthly-emi-value"
            className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-4xl"
          >
            {formatINR(emi)}
          </p>

          {!isValid && (
            <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-amber-700">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Enter valid loan inputs to calculate your exact EMI.</span>
            </div>
          )}
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
            <dt className="text-xs font-medium text-slate-500">Principal Amount</dt>
            <dd
              data-testid="principal-value"
              className="mt-1 text-base font-semibold text-slate-900 tabular-nums"
            >
              {formatINR(principal)}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
            <dt className="text-xs font-medium text-slate-500">Total Interest</dt>
            <dd
              data-testid="interest-value"
              className="mt-1 text-base font-semibold text-teal-700 tabular-nums"
            >
              {formatINR(totalInterest)}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
            <dt className="text-xs font-medium text-slate-500">Total Payment</dt>
            <dd
              data-testid="total-payment-value"
              className="mt-1 text-base font-semibold text-slate-900 tabular-nums"
            >
              {formatINR(totalPayment)}
            </dd>
          </div>
        </dl>
      </div>

      <PrincipalInterestChart
        principal={principal}
        totalInterest={totalInterest}
        principalPercentage={principalPercentage}
        interestPercentage={interestPercentage}
        isValid={isValid}
      />
    </section>
  )
}
