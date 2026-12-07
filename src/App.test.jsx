import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import App from './App'

describe('EMI Calculator App', () => {
  it('renders default calculation for ₹5,00,000 at 10% for 5 years', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: /EMI Calculator/i })).toBeInTheDocument()
    expect(screen.getByTestId('monthly-emi-value')).toHaveTextContent('₹10,624')
    expect(screen.getByTestId('principal-value')).toHaveTextContent('₹5,00,000')
    expect(screen.getByTestId('interest-value')).toHaveTextContent('₹1,37,411')
    expect(screen.getByTestId('total-payment-value')).toHaveTextContent('₹6,37,411')
  })

  it('updates dynamically for ₹10,00,000 at 8.5% for 10 years via manual input', () => {
    render(<App />)

    const amountInput = screen.getByLabelText('Loan Amount')
    const rateInput = screen.getByLabelText('Annual Interest Rate')
    const tenureInput = screen.getByLabelText('Loan Tenure')

    fireEvent.change(amountInput, { target: { value: '1000000' } })
    fireEvent.change(rateInput, { target: { value: '8.5' } })
    fireEvent.change(tenureInput, { target: { value: '10' } })

    expect(screen.getByTestId('monthly-emi-value')).toHaveTextContent('₹12,399')
    expect(screen.getByTestId('principal-value')).toHaveTextContent('₹10,00,000')
    expect(screen.getByTestId('interest-value')).toHaveTextContent('₹4,87,828')
    expect(screen.getByTestId('total-payment-value')).toHaveTextContent('₹14,87,828')
  })

  it('handles zero-interest loans cleanly', () => {
    render(<App />)

    fireEvent.change(screen.getByLabelText('Loan Amount'), { target: { value: '120000' } })
    fireEvent.change(screen.getByLabelText('Annual Interest Rate'), { target: { value: '0' } })
    fireEvent.click(screen.getByRole('button', { name: 'Months' }))
    fireEvent.change(screen.getByLabelText('Loan Tenure'), { target: { value: '12' } })

    expect(screen.getByTestId('monthly-emi-value')).toHaveTextContent('₹10,000')
    expect(screen.getByTestId('interest-value')).toHaveTextContent('₹0')
    expect(screen.getByTestId('total-payment-value')).toHaveTextContent('₹1,20,000')
  })

  it('synchronizes sliders with manual inputs and converts tenure units', () => {
    render(<App />)

    const amountSlider = screen.getByLabelText('Loan Amount slider')
    fireEvent.change(amountSlider, { target: { value: '750000' } })
    expect(screen.getByLabelText('Loan Amount')).toHaveValue(750000)

    // 5 years -> 60 months
    fireEvent.click(screen.getByRole('button', { name: 'Months' }))
    expect(screen.getByLabelText('Loan Tenure')).toHaveValue(60)
    expect(screen.getByLabelText('Loan Tenure slider')).toHaveValue('60')
  })

  it('displays validation messages and prevents NaN on invalid/empty inputs', () => {
    render(<App />)

    fireEvent.change(screen.getByLabelText('Loan Amount'), { target: { value: '' } })
    fireEvent.change(screen.getByLabelText('Annual Interest Rate'), { target: { value: '-2' } })

    expect(screen.getByText('Enter a loan amount.')).toBeInTheDocument()
    expect(screen.getByText('Interest rate cannot be negative.')).toBeInTheDocument()
    expect(screen.getByTestId('monthly-emi-value')).toHaveTextContent('₹0')
    expect(screen.getByTestId('monthly-emi-value').textContent).not.toMatch(/NaN|Infinity/)
  })

  it('supports minimum and maximum tenure and reset button', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Months' }))
    fireEvent.change(screen.getByLabelText('Loan Tenure'), { target: { value: '1' } })
    expect(screen.getByText('1 installment')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Loan Tenure'), { target: { value: '360' } })
    expect(screen.getByText('360 installments')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Reset/i }))
    expect(screen.getByTestId('monthly-emi-value')).toHaveTextContent('₹10,624')
  })
})
