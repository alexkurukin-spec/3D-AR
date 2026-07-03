import { Copy, Trash2, Wind } from 'lucide-react'
import { useConfigurator } from '@/store/configuratorStore'
import { BALLOON_TYPES, getColor } from '@/lib/palette'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'

/** Инспектор выделенного шара: размер, гелий, символ, дубль/удаление. */
export function Inspector() {
  const balloons = useConfigurator((s) => s.balloons)
  const selectedId = useConfigurator((s) => s.selectedId)
  const update = useConfigurator((s) => s.updateBalloon)
  const remove = useConfigurator((s) => s.removeBalloon)
  const duplicate = useConfigurator((s) => s.duplicateBalloon)

  const balloon = balloons.find((b) => b.id === selectedId)

  if (!balloon) {
    return (
      <p className="text-xs text-brand-muted">
        Кликните по шару в сцене, чтобы изменить размер, цвет и наполнение.
      </p>
    )
  }

  const spec = BALLOON_TYPES[balloon.type]
  const color = getColor(balloon.colorId)

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <span
          className="h-6 w-6 rounded-md border border-black/30"
          style={{ background: color.hex }}
        />
        <div className="leading-tight">
          <div className="text-sm font-medium text-brand-text">{spec.label}</div>
          <div className="text-[11px] text-brand-muted">{color.name}</div>
        </div>
      </div>

      {/* Размер */}
      <div>
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="text-brand-muted">Размер</span>
          <span className="font-medium text-brand-text">{balloon.sizeCm} см</span>
        </div>
        <Slider
          value={balloon.sizeCm}
          min={spec.minSizeCm}
          max={spec.maxSizeCm}
          onChange={(v) => update(balloon.id, { sizeCm: v })}
          aria-label="Размер шара"
        />
      </div>

      {/* Символ для цифры */}
      {balloon.type === 'number' && (
        <div>
          <div className="mb-1 text-xs text-brand-muted">Цифра</div>
          <div className="flex flex-wrap gap-1">
            {'0123456789'.split('').map((d) => (
              <button
                key={d}
                onClick={() => update(balloon.id, { glyph: d })}
                className={cn(
                  'h-8 w-8 rounded-lg border text-sm font-semibold transition-colors',
                  balloon.glyph === d
                    ? 'border-brand-primary bg-brand-primary/15 text-brand-text'
                    : 'border-brand-border text-brand-muted hover:text-brand-text',
                )}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Гелий */}
      <button
        onClick={() => update(balloon.id, { helium: !balloon.helium })}
        className={cn(
          'flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-sm transition-colors',
          balloon.helium
            ? 'border-brand-mint/50 bg-brand-mint/10 text-brand-text'
            : 'border-brand-border text-brand-muted',
        )}
      >
        <span className="flex items-center gap-2">
          <Wind className="h-4 w-4" /> Гелий (летает)
        </span>
        <span
          className={cn(
            'h-5 w-9 rounded-full p-0.5 transition-colors',
            balloon.helium ? 'bg-brand-mint/70' : 'bg-brand-border',
          )}
        >
          <span
            className={cn(
              'block h-4 w-4 rounded-full bg-white transition-transform',
              balloon.helium && 'translate-x-4',
            )}
          />
        </span>
      </button>

      {/* Действия */}
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" className="flex-1" onClick={() => duplicate(balloon.id)}>
          <Copy className="h-4 w-4" /> Дубль
        </Button>
        <Button variant="danger" size="sm" className="flex-1" onClick={() => remove(balloon.id)}>
          <Trash2 className="h-4 w-4" /> Удалить
        </Button>
      </div>
    </div>
  )
}
