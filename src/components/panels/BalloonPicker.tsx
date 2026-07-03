import {
  Circle,
  Sparkles,
  Gem,
  Lightbulb,
  Droplets,
  Spline,
  Hash,
  Heart,
} from 'lucide-react'
import type { BalloonType } from '@/types'
import { BALLOON_TYPE_LIST } from '@/lib/palette'
import { useConfigurator } from '@/store/configuratorStore'
import { formatRub } from '@/lib/pricing'
import { cn } from '@/lib/utils'

const ICONS: Record<BalloonType, typeof Circle> = {
  latex: Circle,
  foil: Sparkles,
  chrome: Gem,
  led: Lightbulb,
  bubble: Droplets,
  organic: Spline,
  number: Hash,
  heart: Heart,
}

/** Каталог типов шаров: клик добавляет шар на сцену. */
export function BalloonPicker() {
  const activeType = useConfigurator((s) => s.activeType)
  const setActiveType = useConfigurator((s) => s.setActiveType)
  const addBalloon = useConfigurator((s) => s.addBalloon)

  return (
    <div className="grid grid-cols-4 gap-2">
      {BALLOON_TYPE_LIST.map((spec) => {
        const Icon = ICONS[spec.type]
        const active = activeType === spec.type
        return (
          <button
            key={spec.type}
            title={`${spec.description}\nот ${formatRub(spec.basePrice)}`}
            onClick={() => {
              setActiveType(spec.type)
              addBalloon(spec.type)
            }}
            className={cn(
              'flex flex-col items-center gap-1 rounded-xl border p-2.5 transition-all',
              active
                ? 'border-brand-primary/70 bg-brand-primary/10'
                : 'border-brand-border bg-brand-card/50 hover:border-brand-primary/40 hover:bg-brand-card',
            )}
          >
            <Icon
              className={cn(
                'h-5 w-5',
                active ? 'text-brand-primary' : 'text-brand-muted',
              )}
            />
            <span className="text-[11px] font-medium text-brand-text">{spec.label}</span>
          </button>
        )
      })}
    </div>
  )
}
