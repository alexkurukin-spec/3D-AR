import { cn } from '@/lib/utils'

interface SliderProps {
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
  className?: string
  'aria-label'?: string
}

/** Лёгкий слайдер на нативном input[range] со стилизацией под бренд. */
export function Slider({
  value,
  min,
  max,
  step = 1,
  onChange,
  className,
  ...aria
}: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className={cn('brand-slider w-full', className)}
      style={{
        background: `linear-gradient(to right, #c77dff ${pct}%, #2a2536 ${pct}%)`,
      }}
      {...aria}
    />
  )
}
