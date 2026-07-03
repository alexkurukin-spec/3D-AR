import { Sparkles, Trash2 } from 'lucide-react'
import { useConfigurator } from '@/store/configuratorStore'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

/** Верхняя панель: логотип бренда, название и быстрые действия. */
export function Header() {
  const count = useConfigurator((s) => s.balloons.length)
  const clear = useConfigurator((s) => s.clear)

  return (
    <header className="z-20 flex items-center justify-between border-b border-brand-border bg-brand-surface/80 px-4 py-3 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-gradient shadow-glow-sm">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div className="leading-tight">
          <div className="flex items-center gap-2">
            <h1 className="font-display text-lg font-bold tracking-tight text-brand-text">
              Шародувы
            </h1>
            <Badge className="border-brand-primary/40 text-brand-primary">3D · AR</Badge>
          </div>
          <p className="text-[11px] text-brand-muted">
            Конфигуратор воздушных шаров · Fable 5
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Badge>{count} шаров на сцене</Badge>
        <Button variant="ghost" size="sm" onClick={clear} title="Очистить сцену">
          <Trash2 className="h-4 w-4" /> Очистить
        </Button>
      </div>
    </header>
  )
}
