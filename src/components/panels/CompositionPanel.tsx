import { Flower2, Rainbow, Waypoints, Frame } from 'lucide-react'
import type { CompositionType } from '@/types'
import { COMPOSITION_LABELS } from '@/lib/palette'
import { useConfigurator } from '@/store/configuratorStore'
import { cn } from '@/lib/utils'

const ICONS: Record<CompositionType, typeof Flower2> = {
  bouquet: Flower2,
  arch: Rainbow,
  garland: Waypoints,
  photozone: Frame,
}

const ORDER: CompositionType[] = ['bouquet', 'arch', 'garland', 'photozone']

/** Выбор типа композиции — загружает готовый пресет расстановки. */
export function CompositionPanel() {
  const composition = useConfigurator((s) => s.composition)
  const loadPreset = useConfigurator((s) => s.loadPreset)

  return (
    <div className="grid grid-cols-2 gap-2">
      {ORDER.map((c) => {
        const Icon = ICONS[c]
        const active = composition === c
        const meta = COMPOSITION_LABELS[c]
        return (
          <button
            key={c}
            onClick={() => loadPreset(c)}
            className={cn(
              'group flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-all',
              active
                ? 'border-brand-primary/70 bg-brand-primary/10 shadow-glow-sm'
                : 'border-brand-border bg-brand-card/50 hover:border-brand-primary/40',
            )}
          >
            <Icon
              className={cn(
                'h-5 w-5 transition-colors',
                active ? 'text-brand-primary' : 'text-brand-muted group-hover:text-brand-text',
              )}
            />
            <span className="text-sm font-medium text-brand-text">{meta.label}</span>
            <span className="text-[11px] leading-tight text-brand-muted">{meta.hint}</span>
          </button>
        )
      })}
    </div>
  )
}
