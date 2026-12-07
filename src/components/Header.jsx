import { ShieldCheck } from 'lucide-react'

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-white shadow-xs"
              aria-hidden="true"
            >
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-semibold tracking-tight text-slate-900">
                Credit <span className="text-teal-700">Samadhaan</span>
              </span>
              <p className="text-xs text-slate-500">Credit Health &amp; Financial Clarity</p>
            </div>
          </div>

          <span className="inline-flex w-fit items-center rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
            Reducing-Balance EMI Estimator
          </span>
        </div>

        <div className="mt-6 max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            EMI Calculator
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
            Calculate your monthly loan payments with ease.
          </p>
        </div>
      </div>
    </header>
  )
}
