import { useEffect, useState } from 'react'
import { Glasses, ScanLine, X } from 'lucide-react'
import { xrStore } from '@/lib/xr'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// ============================================================================
// ARButton — запуск WebXR immersive-ar сессии (@react-three/xr v6).
// Проверяет поддержку устройства, показывает статус и позволяет выйти из AR.
// Launches an immersive-ar session; degrades gracefully where unsupported.
// ============================================================================

type Support = 'checking' | 'supported' | 'unsupported'

export function ARButton({ className }: { className?: string }) {
  const [support, setSupport] = useState<Support>('checking')
  const [active, setActive] = useState(false)

  // Проверка поддержки immersive-ar.
  useEffect(() => {
    let cancelled = false
    const xr = (navigator as Navigator & { xr?: XRSystem }).xr
    if (!xr || !window.isSecureContext) {
      setSupport('unsupported')
      return
    }
    xr
      .isSessionSupported('immersive-ar')
      .then((ok) => !cancelled && setSupport(ok ? 'supported' : 'unsupported'))
      .catch(() => !cancelled && setSupport('unsupported'))
    return () => {
      cancelled = true
    }
  }, [])

  // Следим за состоянием сессии, чтобы менять надпись/выходить.
  useEffect(() => {
    const unsub = xrStore.subscribe((s) => setActive(s.session != null))
    return unsub
  }, [])

  async function toggle() {
    if (active) {
      await xrStore.getState().session?.end()
      return
    }
    try {
      await xrStore.enterAR()
    } catch (err) {
      console.error('Не удалось запустить AR / Failed to start AR:', err)
      setSupport('unsupported')
    }
  }

  if (support === 'unsupported') {
    return (
      <div
        className={cn(
          'flex items-center gap-2 rounded-xl border border-brand-border bg-brand-card/60 px-3 py-2 text-xs text-brand-muted',
          className,
        )}
        title="Для AR нужен телефон/очки с WebXR (Android Chrome, Quest, Vision Pro) и HTTPS."
      >
        <ScanLine className="h-4 w-4 shrink-0 opacity-70" />
        <span>AR недоступен на этом устройстве</span>
      </div>
    )
  }

  return (
    <Button
      variant={active ? 'danger' : 'primary'}
      size="lg"
      onClick={toggle}
      disabled={support === 'checking'}
      className={cn('w-full', className)}
    >
      {active ? (
        <>
          <X className="h-5 w-5" /> Выйти из AR
        </>
      ) : (
        <>
          <Glasses className="h-5 w-5" />
          {support === 'checking' ? 'Проверка AR…' : 'Смотреть в комнате (AR)'}
        </>
      )}
    </Button>
  )
}
