// ============================================================================
// Доменные типы конфигуратора шаров / Balloon configurator domain types
// ============================================================================

/** Типы шаров, поддерживаемые конфигуратором. */
export type BalloonType =
  | 'latex' // классический латекс
  | 'foil' // фольгированный
  | 'chrome' // хром / металлик
  | 'led' // светящийся LED
  | 'bubble' // прозрачный bubble (Deco Bubble)
  | 'organic' // мелкие шары для organic-инсталляций/спиралей
  | 'number' // цифра
  | 'heart' // сердце

/** Финиш поверхности — влияет на материал в 3D. */
export type BalloonFinish = 'matte' | 'pearl' | 'metallic' | 'chrome' | 'neon' | 'crystal'

/** Тип готовой композиции. */
export type CompositionType = 'bouquet' | 'arch' | 'garland' | 'photozone'

/** Цвет из брендовой палитры производителя. */
export interface BalloonColor {
  id: string
  name: string
  /** HEX для UI и как base color материала. */
  hex: string
  /** Производитель / линейка. */
  brand: 'Gemar' | 'Sempertex' | 'Kalisan' | 'Chrome' | 'Neon' | 'Earthy'
  finish: BalloonFinish
}

/** Пресет типа шара с дефолтными размерами и физикой. */
export interface BalloonTypeSpec {
  type: BalloonType
  label: string
  /** Описание для UI. */
  description: string
  /** Диаметр по умолчанию, см. */
  defaultSizeCm: number
  /** Допустимый диапазон размеров, см. */
  minSizeCm: number
  maxSizeCm: number
  /** Базовая цена за штуку, ₽ (без гелия). */
  basePrice: number
  /** Требует ли гелий по умолчанию. */
  floatsByDefault: boolean
}

/** Экземпляр шара на сцене. */
export interface BalloonInstance {
  id: string
  type: BalloonType
  colorId: string
  /** Диаметр, см. */
  sizeCm: number
  /** Позиция в сцене [x, y, z] в метрах. */
  position: [number, number, number]
  /** Наполнен гелием (летает) — иначе воздух. */
  helium: boolean
  /** Символ для шара-цифры (0-9) или сердца. */
  glyph?: string
}

/** Итоговый расчёт по композиции. */
export interface Estimate {
  balloonCount: number
  totalPrice: number
  heliumBalloons: number
  /** Суммарный объём гелия, литров. */
  heliumLiters: number
  /** Нужен ли Hi-Float (для латекса, продлевает полёт). */
  hiFloatRecommended: boolean
  hiFloatPrice: number
}

/** Экспортируемый заказ (для корзины / Tilda / Shopify). */
export interface OrderPayload {
  version: string
  createdAt: string
  composition: CompositionType
  balloons: BalloonInstance[]
  estimate: Estimate
}
