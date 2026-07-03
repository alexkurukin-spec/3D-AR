import { Suspense } from 'react'
import { Palette, Boxes, LayoutTemplate, SlidersHorizontal, Move3d } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CompositionPanel } from '@/components/panels/CompositionPanel'
import { BalloonPicker } from '@/components/panels/BalloonPicker'
import { ColorPalette } from '@/components/panels/ColorPalette'
import { Inspector } from '@/components/panels/Inspector'
import { SummaryPanel } from '@/components/panels/SummaryPanel'
import { BalloonScene } from '@/components/scene/BalloonScene'
import { ARButton } from '@/components/scene/ARButton'

// ============================================================================
// App — корневой layout: Header + 3 колонки (каталог / 3D-сцена / расчёт+AR).
// Root layout: header + three columns (catalog / 3D stage / estimate + AR).
// На мобильных колонки складываются в вертикальный стек.
// ============================================================================

function SectionTitle({ icon: Icon, children }: { icon: typeof Palette; children: React.ReactNode }) {
  return (
    <CardTitle className="flex items-center gap-2">
      <Icon className="h-4 w-4 text-brand-primary" />
      {children}
    </CardTitle>
  )
}

/** Заставка загрузки 3D-сцены. */
function SceneLoader() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-brand-bg">
      <div className="flex flex-col items-center gap-3 text-brand-muted">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand-border border-t-brand-primary" />
        <span className="text-sm">Загружаем 3D-сцену…</span>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <div className="flex h-screen flex-col bg-brand-radial">
      <Header />

      <main className="flex flex-1 flex-col overflow-hidden lg:flex-row">
        {/* ── Левая колонка: каталог и палитра ── */}
        <aside className="scroll-thin order-2 w-full shrink-0 space-y-3 overflow-y-auto border-brand-border p-3 lg:order-1 lg:w-[340px] lg:border-r">
          <Card>
            <CardHeader>
              <SectionTitle icon={LayoutTemplate}>Композиция</SectionTitle>
            </CardHeader>
            <CardContent>
              <CompositionPanel />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <SectionTitle icon={Boxes}>Добавить шар</SectionTitle>
            </CardHeader>
            <CardContent>
              <BalloonPicker />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <SectionTitle icon={Palette}>Цвет и фактура</SectionTitle>
            </CardHeader>
            <CardContent>
              <ColorPalette />
            </CardContent>
          </Card>
        </aside>

        {/* ── Центр: 3D-сцена ── */}
        <section className="relative order-1 min-h-[46vh] flex-1 lg:order-2 lg:min-h-0">
          <Suspense fallback={<SceneLoader />}>
            <BalloonScene />
          </Suspense>

          {/* Подсказка по управлению */}
          <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full border border-brand-border bg-brand-surface/70 px-4 py-1.5 text-[11px] text-brand-muted backdrop-blur-md">
            <span className="inline-flex items-center gap-1.5">
              <Move3d className="h-3.5 w-3.5" />
              Тащите шары мышью · вращение — ЛКМ · зум — колесо
            </span>
          </div>
        </section>

        {/* ── Правая колонка: настройка, расчёт, AR ── */}
        <aside className="scroll-thin order-3 w-full shrink-0 space-y-3 overflow-y-auto border-brand-border p-3 lg:w-[340px] lg:border-l">
          <Card>
            <CardHeader>
              <SectionTitle icon={SlidersHorizontal}>Выбранный шар</SectionTitle>
            </CardHeader>
            <CardContent>
              <Inspector />
            </CardContent>
          </Card>

          <Card className="border-brand-primary/30">
            <CardHeader>
              <CardTitle>Расчёт заказа</CardTitle>
            </CardHeader>
            <CardContent>
              <SummaryPanel />
            </CardContent>
          </Card>

          <ARButton />

          <p className="px-1 text-center text-[10px] leading-relaxed text-brand-muted">
            AR работает на Android (Chrome), Meta Quest и Apple Vision Pro при
            открытии по HTTPS. См. README → «Запуск AR».
          </p>
        </aside>
      </main>
    </div>
  )
}
