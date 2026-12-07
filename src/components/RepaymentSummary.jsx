import { CalendarCheck2, Percent, ShieldAlert } from 'lucide-react'

const SUMMARY_CARDS = [
  {
    icon: CalendarCheck2,
    title: 'How EMI Works',
    description:
      'An Equated Monthly Installment (EMI) combines principal repayment and reducing-balance interest into one fixed monthly amount. Early EMIs cover more interest, while later EMIs pay down more principal.',
  },
  {
    icon: Percent,
    title: 'How Interest Affects Total Repayment',
    description:
      'Both the interest rate and loan tenure determine your true borrowing cost. Stretching a tenure lowers the monthly EMI, but increases total interest payable over the life of the loan.',
  },
  {
    icon: ShieldAlert,
    title: 'Why Loan Commitments Matter for Credit Health',
    description:
      'Payment history is the largest factor in your CIBIL score. Checking your EMI beforehand helps you pick an affordable installment you can pay on time every month, avoiding overdue marks on your credit report.',
  },
]

export function RepaymentSummary() {
  return (
    <section
      aria-labelledby="repayment-summary-heading"
      className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="max-w-2xl">
        <h2
          id="repayment-summary-heading"
          className="text-lg font-semibold text-slate-900 sm:text-xl"
        >
          Loan Repayment Summary
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Understanding how your monthly installment behaves helps you borrow responsibly and protect your credit profile.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
        {SUMMARY_CARDS.map((card) => {
          const Icon = card.icon
          return (
            <article
              key={card.title}
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:p-5"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700 ring-1 ring-teal-200/70">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="mt-3.5 text-sm font-semibold text-slate-900">{card.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{card.description}</p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
