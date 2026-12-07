# Credit Samadhaan — EMI Calculator

A clean, responsive, production-quality **EMI Calculator** built with React, Vite, Tailwind CSS, and Lucide React icons.

## Features

- **Real-Time EMI Calculation:** Instant updates for Monthly EMI, Principal Amount, Total Interest Payable, and Total Payment.
- **Reducing-Balance Formula:** Uses the standard `EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)` calculation with dedicated handling for `0%` interest loans.
- **Synchronized Controls:** Supports both direct manual typing and smooth range sliders across Loan Amount (`₹10,000` – `₹1,00,00,000`), Annual Interest Rate (`0%` – `36%`), and Loan Tenure (`1–30 years` or `1–360 months`).
- **Indian Numbering Format:** Formats currency in `en-IN` grouping (e.g., `₹1,00,000`).
- **Principal vs. Interest Breakdown:** Lightweight SVG donut chart with live percentage split.
- **Validation & Safety:** Handles empty, negative, non-integer tenure, and out-of-range inputs cleanly without `NaN` or `Infinity`.
- **Credit Health Context:** Concise repayment summary tailored to Credit Samadhaan's focus on responsible borrowing and CIBIL score awareness.

## Tech Stack

- React 19 (JavaScript, functional components & hooks)
- Vite
- Tailwind CSS
- Lucide React
- Vitest + React Testing Library

## Local Development

```bash
npm install
npm run dev
```

## Run Tests & Build

```bash
npm test
npm run build
```
