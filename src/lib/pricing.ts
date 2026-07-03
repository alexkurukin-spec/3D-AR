import type { BalloonInstance, Estimate } from '@/types'
import { BALLOON_TYPES } from './palette'

// ============================================================================
// Расчёт заказа: цена, объём гелия, Hi-Float
// Order estimation: price, helium volume, Hi-Float treatment
// ============================================================================

/** Цена гелия за литр (баллонный, розница), ₽. */
const HELIUM_PRICE_PER_LITER = 4.5
/** Наценка Hi-Float за один латексный шар, ₽. */
const HI_FLOAT_PER_BALLOON = 25

/**
 * Объём сферического шара в литрах по диаметру (см).
 * V = 4/3 · π · r³, переводим см³ → литры (÷1000).
 * Реальные шары не идеальные сферы — берём коэффициент заполнения 0.9.
 */
export function balloonVolumeLiters(diameterCm: number): number {
  const r = diameterCm / 2
  const cm3 = (4 / 3) * Math.PI * r ** 3
  return (cm3 / 1000) * 0.9
}

/** Множитель цены за нестандартный размер относительно дефолтного. */
function sizeMultiplier(sizeCm: number, defaultCm: number): number {
  // Цена растёт ~ пропорционально объёму (кубу линейного размера), но мягче.
  const ratio = sizeCm / defaultCm
  return Math.max(0.5, ratio ** 2)
}

export function estimateOrder(balloons: BalloonInstance[]): Estimate {
  let totalPrice = 0
  let heliumLiters = 0
  let heliumBalloons = 0
  let hiFloatBalloons = 0

  for (const b of balloons) {
    const spec = BALLOON_TYPES[b.type]
    totalPrice += spec.basePrice * sizeMultiplier(b.sizeCm, spec.defaultSizeCm)

    if (b.helium) {
      heliumBalloons += 1
      heliumLiters += balloonVolumeLiters(b.sizeCm)
      // Hi-Float имеет смысл только для латекса/хрома (пористый латекс).
      if (b.type === 'latex' || b.type === 'chrome') hiFloatBalloons += 1
    }
  }

  const hiFloatPrice = hiFloatBalloons * HI_FLOAT_PER_BALLOON
  totalPrice += heliumLiters * HELIUM_PRICE_PER_LITER + hiFloatPrice

  return {
    balloonCount: balloons.length,
    totalPrice: Math.round(totalPrice),
    heliumBalloons,
    heliumLiters: Math.round(heliumLiters * 10) / 10,
    hiFloatRecommended: hiFloatBalloons > 0,
    hiFloatPrice: Math.round(hiFloatPrice),
  }
}

/** Форматирование цены в рублях. */
export function formatRub(value: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(value)
}
