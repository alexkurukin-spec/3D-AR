import type { BalloonInstance, OrderPayload } from '@/types'
import { BALLOON_TYPES, COMPOSITION_LABELS, getColor } from './palette'
import { formatRub } from './pricing'

// ============================================================================
// Интеграция с AdvantShop / AdvantShop integration.
//
// Конфигуратор собирает КАСТОМНУЮ композицию, которой нет в каталоге как
// отдельного оффера. AdvantShop-корзина оффер-ориентирована, поэтому мы
// поддерживаем 4 стратегии (выбирается через VITE_INTEGRATION_MODE):
//
//   • 'postmessage' — конфигуратор встроен в страницу AdvantShop через <iframe>
//                     и шлёт заказ родителю; сниппет на стороне сайта кладёт
//                     позицию в корзину. Рекомендуется для кастомных сборок.
//                     (см. integration/advantshop/cart-bridge.js)
//   • 'link'        — весь конструктор продаётся как один товар-конструктор
//                     (один offerId); открываем документированную ссылку
//                     AdvantShop /cart/add/{offerId}. Состав уходит в свойства.
//   • 'api'         — заказ создаётся на бэкенде через REST API AdvantShop.
//                     Ключ API НИКОГДА не кладём во фронтенд — только прокси.
//                     (см. integration/advantshop/order-proxy.example.mjs)
//   • 'download'    — фолбэк по умолчанию: выгрузка JSON + PNG (без бэкенда).
//
// The configurator builds a CUSTOM arrangement with no single catalog offer,
// so we support four selectable strategies for pushing it to AdvantShop.
// ============================================================================

export type IntegrationMode = 'postmessage' | 'link' | 'api' | 'download'

export interface AdvantConfig {
  shopUrl: string
  mode: IntegrationMode
  offerId: string
  cartPath: string
  apiProxy: string
}

/** Читает конфигурацию интеграции из env (Vite). */
export function getAdvantConfig(): AdvantConfig {
  const env = import.meta.env
  const shopUrl = (env.VITE_ADVANTSHOP_URL ?? '').replace(/\/+$/, '')
  const rawMode = (env.VITE_INTEGRATION_MODE ?? '').toLowerCase()
  const valid: IntegrationMode[] = ['postmessage', 'link', 'api', 'download']
  // Если режим не задан, но задан URL магазина — по умолчанию postmessage.
  const mode: IntegrationMode = valid.includes(rawMode as IntegrationMode)
    ? (rawMode as IntegrationMode)
    : shopUrl
      ? 'postmessage'
      : 'download'

  return {
    shopUrl,
    mode,
    offerId: env.VITE_ADVANTSHOP_OFFER_ID ?? '',
    // Документированная ссылка AdvantShop на добавление в корзину.
    cartPath: env.VITE_ADVANTSHOP_CART_PATH ?? '/cart/add/{offerId}?amount={amount}',
    apiProxy: env.VITE_ADVANTSHOP_API_PROXY ?? '',
  }
}

// ── Группировка и человекочитаемый состав ───────────────────────────────────

export interface OrderLine {
  key: string
  type: BalloonInstance['type']
  typeLabel: string
  colorId: string
  colorName: string
  sizeCm: number
  helium: boolean
  glyph?: string
  qty: number
  /** Ориентировочная цена за позицию (qty × базовая), ₽. */
  linePrice: number
}

/** Схлопывает одинаковые шары в позиции с количеством. */
export function buildOrderLines(balloons: BalloonInstance[]): OrderLine[] {
  const map = new Map<string, OrderLine>()
  for (const b of balloons) {
    const spec = BALLOON_TYPES[b.type]
    const color = getColor(b.colorId)
    const key = `${b.type}|${b.colorId}|${b.sizeCm}|${b.helium}|${b.glyph ?? ''}`
    const existing = map.get(key)
    if (existing) {
      existing.qty += 1
      existing.linePrice += spec.basePrice
    } else {
      map.set(key, {
        key,
        type: b.type,
        typeLabel: spec.label,
        colorId: b.colorId,
        colorName: color.name,
        sizeCm: b.sizeCm,
        helium: b.helium,
        glyph: b.glyph,
        qty: 1,
        linePrice: spec.basePrice,
      })
    }
  }
  return [...map.values()]
}

/** Короткое название заказа для корзины. */
export function buildOrderName(order: OrderPayload): string {
  const comp = COMPOSITION_LABELS[order.composition]?.label ?? order.composition
  return `Композиция «${comp}» — ${order.estimate.balloonCount} шаров`
}

/** Человекочитаемый состав (комментарий к заказу для флориста/менеджера). */
export function buildOrderComment(order: OrderPayload): string {
  const lines = buildOrderLines(order.balloons).map((l) => {
    const glyph = l.glyph ? ` «${l.glyph}»` : ''
    const gas = l.helium ? ', гелий' : ', воздух'
    return `• ${l.qty}× ${l.typeLabel}${glyph} ${l.sizeCm}см — ${l.colorName}${gas}`
  })
  const e = order.estimate
  return [
    buildOrderName(order),
    ...lines,
    `Гелий: ${e.heliumLiters} л${e.hiFloatRecommended ? `, Hi-Float +${formatRub(e.hiFloatPrice)}` : ''}`,
    `Ориентировочно: ${formatRub(e.totalPrice)}`,
  ].join('\n')
}

// ── AdvantShop-совместимая структура заказа (для API/прокси) ─────────────────

export interface AdvantOrderItem {
  name: string
  amount: number
  price: number
  /** Свойства позиции — уходят в комментарий/характеристики заказа. */
  properties: Record<string, string>
}

export interface AdvantOrderPayload {
  name: string
  totalPrice: number
  comment: string
  items: AdvantOrderItem[]
  /** Полная конфигурация конструктора (для восстановления/сборки). */
  configuration: OrderPayload
  /** offerId товара-конструктора, если задан. */
  offerId?: string
  /** PNG-превью сцены (dataURL), опционально. */
  previewDataUrl?: string
}

/** Готовит payload в форме, удобной для маппинга в REST API AdvantShop. */
export function toAdvantOrder(
  order: OrderPayload,
  previewDataUrl?: string,
): AdvantOrderPayload {
  const cfg = getAdvantConfig()
  const items: AdvantOrderItem[] = buildOrderLines(order.balloons).map((l) => ({
    name: `${l.typeLabel}${l.glyph ? ` «${l.glyph}»` : ''} ${l.sizeCm}см · ${l.colorName}`,
    amount: l.qty,
    price: Math.round(l.linePrice / l.qty),
    properties: {
      Тип: l.typeLabel,
      Цвет: l.colorName,
      Размер: `${l.sizeCm} см`,
      Наполнение: l.helium ? 'гелий' : 'воздух',
      ...(l.glyph ? { Символ: l.glyph } : {}),
    },
  }))

  return {
    name: buildOrderName(order),
    totalPrice: order.estimate.totalPrice,
    comment: buildOrderComment(order),
    items,
    configuration: order,
    offerId: cfg.offerId || undefined,
    previewDataUrl,
  }
}

// ── Стратегии добавления в корзину ──────────────────────────────────────────

export type AddToCartResult =
  | { ok: true; mode: IntegrationMode; message: string }
  | { ok: false; mode: IntegrationMode; message: string }

/** Собирает ссылку добавления в корзину AdvantShop из шаблона. */
export function buildCartLink(cfg: AdvantConfig, amount = 1): string {
  const path = cfg.cartPath
    .replace('{offerId}', encodeURIComponent(cfg.offerId))
    .replace('{amount}', String(amount))
  return `${cfg.shopUrl}${path.startsWith('/') ? '' : '/'}${path}`
}

/**
 * Отправляет заказ в AdvantShop согласно выбранному режиму.
 * Возвращает результат для показа статуса в UI. Никогда не бросает —
 * ошибки заворачиваются в { ok: false }.
 */
export async function sendToAdvantShop(
  order: OrderPayload,
  previewDataUrl?: string,
): Promise<AddToCartResult> {
  const cfg = getAdvantConfig()
  const payload = toAdvantOrder(order, previewDataUrl)

  try {
    switch (cfg.mode) {
      case 'postmessage': {
        // Шлём заказ родительской странице AdvantShop (iframe-встраивание).
        const message = { type: 'SHARODUVY_ADD_TO_CART', payload }
        window.parent?.postMessage(message, cfg.shopUrl || '*')
        return {
          ok: true,
          mode: cfg.mode,
          message: 'Композиция отправлена на сайт — добавляем в корзину…',
        }
      }

      case 'link': {
        if (!cfg.shopUrl || !cfg.offerId) {
          return {
            ok: false,
            mode: cfg.mode,
            message: 'Не задан VITE_ADVANTSHOP_URL или VITE_ADVANTSHOP_OFFER_ID.',
          }
        }
        // Переходим по документированной ссылке AdvantShop /cart/add/{offerId}.
        // Состав кладём в sessionStorage — тема сайта может подхватить его как
        // свойства позиции (см. cart-bridge.js).
        try {
          sessionStorage.setItem('sharoduvy:lastOrder', JSON.stringify(payload))
        } catch {
          /* приватный режим — пропускаем */
        }
        window.top!.location.href = buildCartLink(cfg, 1)
        return { ok: true, mode: cfg.mode, message: 'Переходим в корзину…' }
      }

      case 'api': {
        if (!cfg.apiProxy) {
          return {
            ok: false,
            mode: cfg.mode,
            message: 'Не задан VITE_ADVANTSHOP_API_PROXY (бэкенд-прокси).',
          }
        }
        const res = await fetch(cfg.apiProxy, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error(`Proxy ${res.status}`)
        return { ok: true, mode: cfg.mode, message: 'Заказ создан в AdvantShop.' }
      }

      default:
        // 'download' — режим без бэкенда: сигнализируем UI выгрузить файлы.
        return { ok: true, mode: 'download', message: 'Выгружаем заказ (JSON + превью).' }
    }
  } catch (err) {
    return {
      ok: false,
      mode: cfg.mode,
      message: `Не удалось отправить в AdvantShop: ${(err as Error).message}`,
    }
  }
}
