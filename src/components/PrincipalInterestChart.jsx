import { formatINR } from '../utils/formatters'

const RADIUS = 62
const STROKE_WIDTH = 18
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function PrincipalInterestChart({
  principal,
  totalInterest,
  principalPercentage,
  interestPercentage,
  isValid,
}) {
  const safePrincipalPct = isValid ? Math.max(0, Math.min(100, principalPercentage)) : 0
  const safeInterestPct = isValid ? Math.max(0, Math.min(100, interestPercentage)) : 0

  const principalDash = (safePrincipalPct / 100) * CIRCUMFERENCE
  const interestDash = (safeInterestPct / 100) * CIRCUMFERENCE

  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:p-5">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        Principal vs. Interest Breakdown
      </h2>

      <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
        <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 160 160"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={
              isValid
                ? `Repayment split: ${safePrincipalPct}% principal and ${safeInterestPct}% interest`
                : 'Repayment breakdown chart awaiting valid inputs'
            }
          >
            {/* Track background */}
            <circle
              cx="80"
              cy="80"
              r={RADIUS}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth={STROKE_WIDTH}
            />

            {isValid && safeInterestPct > 0 && (
              <circle
                cx="80"
                cy="80"
                r={RADIUS}
                fill="none"
                stroke="#64748b"
                strokeWidth={STROKE_WIDTH}
                strokeDasharray={`${interestDash} ${CIRCUMFERENCE}`}
                strokeDashoffset={-principalDash}
                className="transition-all duration-300"
              />
            )}

            {isValid && safePrincipalPct > 0 && (
              <circle
                cx="80"
                cy="80"
                r={RADIUS}
                fill="none"
                stroke="#0f766e"
                strokeWidth={STROKE_WIDTH}
                strokeDasharray={`${principalDash} ${CIRCUMFERENCE}`}
                strokeDashoffset={0}
                className="transition-all duration-300"
              />
            )}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-medium text-slate-500">Interest</span>
            <span className="text-lg font-bold text-slate-900 tabular-nums">
              {isValid ? `${safeInterestPct}%` : '—'}
            </span>
          </div>
        </div>

        <div className="w-full space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-lg bg-white px-3.5 py-2.5 ring-1 ring-slate-200/70">
            <div className="flex items-center gap-2.5">
              <span className="h-3 w-3 rounded-full bg-teal-700" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-slate-700">Principal Amount</p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {isValid ? `${safePrincipalPct}% of total` : '—'}
                </p>
              </div>
            </div>
            <span className="text-sm font-semibold text-slate-900 tabular-nums">
              {formatINR(principal)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-lg bg-white px-3.5 py-2.5 ring-1 ring-slate-200/70">
            <div className="flex items-center gap-2.5">
              <span className="h-3 w-3 rounded-full bg-slate-500" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-slate-700">Total Interest</p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {isValid ? `${safeInterestPct}% of total` : '—'}
                </p>
              </div>
            </div>
            <span className="text-sm font-semibold text-slate-900 tabular-nums">
              {formatINR(totalInterest)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
