import { useMemo, useState } from 'react'
import { ShoppingCart, Check, Fuel, Droplet, Package } from 'lucide-react'
import { useConfigurator } from '@/store/configuratorStore'
import { estimateOrder, formatRub } from '@/lib/pricing'
import { Button } from '@/components/ui/button'

// ============================================================================
// SummaryPanel — instant-расчёт (кол-во, цена, гелий, Hi-Float) + «В корзину».
// «В корзину» = экспорт JSON-заказа + PNG-превью текущей сцены.
// Add-to-cart exports an order JSON plus a PNG snapshot of the live 3D scene.
// ============================================================================

function download(filename: string, dataUrl: string) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}

function StatRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Fuel
  label: string
  value: string
}) {
  return (
    <div className="flex items-center justify-between py-1.5 text-sm">
      <span className="flex items-center gap-2 text-brand-muted">
        <Icon className="h-4 w-4" /> {label}
      </span>
      <span className="font-medium text-brand-text">{value}</span>
    </div>
  )
}

export function SummaryPanel() {
  // Пересчёт «на лету». Селектор берёт стабильную ссылку на массив, а расчёт
  // мемоизируем — иначе новый объект на каждый рендер зациклит zustand v5.
  const balloons = useConfigurator((s) => s.balloons)
  const estimate = useMemo(() => estimateOrder(balloons), [balloons])
  const exportOrder = useConfigurator((s) => s.exportOrder)
  const [added, setAdded] = useState(false)

  function addToCart() {
    const order = exportOrder()
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)

    // 1) PNG-превью текущей сцены из <canvas>.
    const canvas = document.querySelector('canvas')
    if (canvas) {
      try {
        download(`sharoduvy-preview-${stamp}.png`, canvas.toDataURL('image/png'))
      } catch {
        /* toDataURL может упасть при активной AR-сессии — пропускаем превью */
      }
    }

    // 2) JSON-заказ (готов к отправке в корзину/бэкенд).
    const json = JSON.stringify(order, null, 2)
    download(
      `sharoduvy-order-${stamp}.json`,
      `data:application/json;charset=utf-8,${encodeURIComponent(json)}`,
    )

    // 3) Копируем в буфер обмена (удобно для интеграций).
    navigator.clipboard?.writeText(json).catch(() => {})

    setAdded(true)
    setTimeout(() => setAdded(false), 2200)
  }

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-brand-border bg-brand-surface/60 p-3">
        <StatRow icon={Package} label="Шаров в композиции" value={`${estimate.balloonCount} шт`} />
        <StatRow icon={Fuel} label="С гелием" value={`${estimate.heliumBalloons} шт`} />
        <StatRow
          icon={Droplet}
          label="Гелий"
          value={estimate.heliumLiters > 0 ? `${estimate.heliumLiters} л` : '—'}
        />
        <StatRow
          icon={Check}
          label="Hi-Float"
          value={estimate.hiFloatRecommended ? `+ ${formatRub(estimate.hiFloatPrice)}` : 'не нужен'}
        />
      </div>

      <div className="flex items-end justify-between rounded-xl bg-brand-gradient/10 px-1">
        <span className="text-xs uppercase tracking-wider text-brand-muted">Итого</span>
        <span className="bg-brand-gradient bg-clip-text text-3xl font-bold text-transparent">
          {formatRub(estimate.totalPrice)}
        </span>
      </div>

      <Button
        variant="primary"
        size="lg"
        className="w-full"
        onClick={addToCart}
        disabled={estimate.balloonCount === 0}
      >
        {added ? (
          <>
            <Check className="h-5 w-5" /> Добавлено! (JSON + превью)
          </>
        ) : (
          <>
            <ShoppingCart className="h-5 w-5" /> Добавить в корзину
          </>
        )}
      </Button>
    </div>
  )
}
