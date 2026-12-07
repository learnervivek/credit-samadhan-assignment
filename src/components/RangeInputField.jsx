export function RangeInputField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step,
  prefix,
  suffix,
  minLabel,
  maxLabel,
  error,
  headerRight,
  helperText,
  inputMode = 'decimal',
}) {
  const numericValue = Number(value)
  const clampedSliderValue = Number.isFinite(numericValue)
    ? Math.min(max, Math.max(min, numericValue))
    : min

  const progressPercent =
    max > min ? ((clampedSliderValue - min) / (max - min)) * 100 : 0

  const sliderBackground = `linear-gradient(to right, #0f766e ${progressPercent}%, #e2e8f0 ${progressPercent}%)`
  const errorId = `${id}-error`

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
        </label>
        {headerRight}
      </div>

      <div className="relative flex items-center">
        {prefix && (
          <span
            className="pointer-events-none absolute left-3.5 text-sm font-medium text-slate-500"
            aria-hidden="true"
          >
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          inputMode={inputMode}
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`no-spinner w-full rounded-lg border bg-white py-2.5 text-base font-semibold text-slate-900 tabular-nums transition-colors focus:outline-none focus:ring-2 ${
            prefix ? 'pl-8' : 'pl-3.5'
          } ${suffix ? 'pr-10' : 'pr-3.5'} ${
            error
              ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
              : 'border-slate-300 focus:border-teal-600 focus:ring-teal-100'
          }`}
        />
        {suffix && (
          <span
            className="pointer-events-none absolute right-3.5 text-sm font-medium text-slate-500"
            aria-hidden="true"
          >
            {suffix}
          </span>
        )}
      </div>

      {helperText && !error && (
        <p className="text-xs text-slate-500 tabular-nums">{helperText}</p>
      )}

      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}

      <div className="pt-1">
        <input
          type="range"
          aria-label={`${label} slider`}
          min={min}
          max={max}
          step={step}
          value={clampedSliderValue}
          onChange={(event) => onChange(event.target.value)}
          style={{ background: sliderBackground }}
          className="emi-slider w-full"
        />
        <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 tabular-nums">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      </div>
    </div>
  )
}
