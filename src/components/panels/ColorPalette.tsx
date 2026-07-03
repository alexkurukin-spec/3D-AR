import { useMemo } from 'react'
import { Check } from 'lucide-react'
import type { BalloonColor } from '@/types'
import { ALL_COLORS, useConfigurator } from '@/store/configuratorStore'
import { cn } from '@/lib/utils'

// Порядок брендов/групп в палитре.
const GROUPS: BalloonColor['brand'][] = [
  'Sempertex',
  'Gemar',
  'Kalisan',
  'Chrome',
  'Neon',
  'Earthy',
]

/** Палитра цветов. Клик красит выбранный шар (или задаёт цвет для новых). */
export function ColorPalette() {
  const activeColorId = useConfigurator((s) => s.activeColorId)
  const selectedId = useConfigurator((s) => s.selectedId)
  const paintSelected = useConfigurator((s) => s.paintSelected)

  const grouped = useMemo(
    () =>
      GROUPS.map((brand) => ({
        brand,
        colors: ALL_COLORS.filter((c) => c.brand === brand),
      })),
    [],
  )

  return (
    <div className="space-y-3">
      {!selectedId && (
        <p className="text-[11px] text-brand-muted">
          Цвет применится к новым шарам. Выделите шар, чтобы перекрасить его.
        </p>
      )}
      {grouped.map(({ brand, colors }) => (
        <div key={brand}>
          <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-brand-muted">
            {brand}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {colors.map((c) => {
              const active = activeColorId === c.id
              return (
                <button
                  key={c.id}
                  title={`${c.name} · ${brand}`}
                  onClick={() => paintSelected(c.id)}
                  className={cn(
                    'relative h-8 w-8 rounded-lg border transition-transform hover:scale-110',
                    active
                      ? 'border-white ring-2 ring-brand-primary'
                      : 'border-black/30',
                    c.finish === 'chrome' && 'shadow-inner',
                  )}
                  style={{
                    background:
                      c.finish === 'chrome' || c.finish === 'metallic'
                        ? `linear-gradient(135deg, #fff6, ${c.hex}, #0004)`
                        : c.finish === 'neon'
                          ? c.hex
                          : c.hex,
                    boxShadow: c.finish === 'neon' ? `0 0 10px ${c.hex}` : undefined,
                  }}
                >
                  {active && (
                    <Check className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
