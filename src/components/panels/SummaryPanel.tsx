import { useMemo, useState } from 'react'
import { ShoppingCart, Check, Fuel, Droplet, Package, Loader2, AlertCircle } from 'lucide-react'
import { useConfigurator } from '@/store/configuratorStore'
import { estimateOrder, formatRub } from '@/lib/pricing'
import { getAdvantConfig, sendToAdvantShop, type AddToCartResult } from '@/lib/advantshop'
import { Button } from '@/components/ui/button'

// ============================================================================
// SummaryPanel — instant-расчёт (кол-во, цена, гелий, Hi-Float) + «В корзину».
// «В корзину» отправляет состав в AdvantShop согласно VITE_INTEGRATION_MODE
// (postmessage / link / api), а в режиме 'download' выгружает JSON + PNG.
// Add-to-cart pushes the arrangement to AdvantShop (or exports files as fallback).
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
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<AddToCartResult | null>(null)

  const mode = getAdvantConfig().mode

  /** Выгрузка JSON + PNG (режим 'download' и как локальная резервная копия). */
  function exportFiles(json: string, preview?: string) {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
    if (preview) download(`sharoduvy-preview-${stamp}.png`, preview)
    download(
      `sharoduvy-order-${stamp}.json`,
      `data:application/json;charset=utf-8,${encodeURIComponent(json)}`,
    )
    navigator.clipboard?.writeText(json).catch(() => {})
  }

  async function addToCart() {
    setBusy(true)
    setResult(null)
    const order = exportOrder()

    // PNG-превью текущей сцены (может упасть при активной AR-сессии).
    let preview: string | undefined
    const canvas = document.querySelector('canvas')
    if (canvas) {
      try {
        preview = canvas.toDataURL('image/png')
      } catch {
        /* пропускаем превью */
      }
    }

    // Отправляем в AdvantShop согласно режиму интеграции.
    const res = await sendToAdvantShop(order, preview)

    // В режиме без бэкенда — выгружаем файлы локально.
    if (res.mode === 'download') {
      exportFiles(JSON.stringify(order, null, 2), preview)
    }

    setResult(res)
    setBusy(false)
    if (res.ok) setTimeout(() => setResult(null), 3500)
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
        disabled={estimate.balloonCount === 0 || busy}
      >
        {busy ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" /> Отправляем…
          </>
        ) : result?.ok ? (
          <>
            <Check className="h-5 w-5" /> Готово!
          </>
        ) : (
          <>
            <ShoppingCart className="h-5 w-5" /> Добавить в корзину
          </>
        )}
      </Button>

      {/* Статус отправки в AdvantShop */}
      {result && (
        <p
          className={
            result.ok
              ? 'flex items-start gap-1.5 px-1 text-[11px] text-brand-mint'
              : 'flex items-start gap-1.5 px-1 text-[11px] text-rose-400'
          }
        >
          {result.ok ? (
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          )}
          <span>{result.message}</span>
        </p>
      )}

      {/* Активный режим интеграции (подсказка для настройки) */}
      <p className="px-1 text-center text-[10px] text-brand-muted">
        AdvantShop:{' '}
        <span className="font-medium text-brand-text">{mode}</span>
        {mode === 'download' && ' · задайте VITE_ADVANTSHOP_URL в .env'}
      </p>
    </div>
  )
}
