/* ============================================================================
 * Шародувы · AdvantShop order proxy (пример для режима VITE_INTEGRATION_MODE=api)
 * ----------------------------------------------------------------------------
 * Небольшой бэкенд-прокси: принимает заказ от конфигуратора и создаёт заказ в
 * AdvantShop через REST API. КЛЮЧ API живёт ТОЛЬКО здесь, на сервере — никогда
 * во фронтенде.
 *
 * A tiny backend proxy: receives the arrangement from the configurator and
 * creates an order in AdvantShop via its REST API. The API key stays server-side.
 *
 * Запуск / Run:
 *   npm i express cors
 *   ADVANTSHOP_URL=https://your-shop.ru \
 *   ADVANTSHOP_API_KEY=xxxxxxxx \
 *   node integration/advantshop/order-proxy.example.mjs
 *
 * Затем в .env фронтенда:
 *   VITE_INTEGRATION_MODE=api
 *   VITE_ADVANTSHOP_API_PROXY=http://localhost:8787/api/create-order
 *
 * ⚠️ Точные путь эндпоинта и схему тела заказа сверьте с вашей версией API:
 *    https://www.advantshop.net/api  (раздел «Заказы»).
 *    Ниже — типовая структура; при необходимости поправьте mapToAdvantOrder().
 * ==========================================================================*/
import express from 'express'
import cors from 'cors'

const {
  ADVANTSHOP_URL,
  ADVANTSHOP_API_KEY,
  PORT = 8787,
  // Разрешённый источник фронтенда для CORS.
  ALLOWED_ORIGIN = '*',
} = process.env

if (!ADVANTSHOP_URL || !ADVANTSHOP_API_KEY) {
  console.error('Задайте ADVANTSHOP_URL и ADVANTSHOP_API_KEY в окружении.')
  process.exit(1)
}

const app = express()
app.use(cors({ origin: ALLOWED_ORIGIN }))
app.use(express.json({ limit: '5mb' })) // превью PNG может быть крупным

/**
 * Маппинг нашего payload → тело заказа AdvantShop REST API.
 * Сверьте имена полей с документацией /api (Orders). Здесь — типовой вариант.
 */
function mapToAdvantOrder(payload) {
  return {
    // Позиции заказа. Для товара-конструктора можно отдать одну позицию с
    // offerId и передать состав в комментарии/свойствах, либо — по позиции на
    // каждый вид шара (как ниже).
    items: payload.items.map((it) => ({
      name: it.name,
      amount: it.amount,
      price: it.price,
      // AdvantShop принимает произвольные свойства позиции как selectedOptions.
      selectedOptions: Object.entries(it.properties).map(([title, value]) => ({
        title,
        value,
      })),
    })),
    comment: payload.comment,
    // Итоговая ориентировочная сумма (финально пересчитает AdvantShop).
    sum: payload.totalPrice,
  }
}

app.post('/api/create-order', async (req, res) => {
  const payload = req.body
  if (!payload || !Array.isArray(payload.items)) {
    return res.status(400).json({ ok: false, error: 'Некорректный payload' })
  }

  try {
    // Типовой эндпоинт создания заказа. Уточните путь/авторизацию в /api.
    const url = `${ADVANTSHOP_URL.replace(/\/+$/, '')}/api/orders?apiKey=${encodeURIComponent(
      ADVANTSHOP_API_KEY,
    )}`

    const upstream = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mapToAdvantOrder(payload)),
    })

    const text = await upstream.text()
    if (!upstream.ok) {
      console.error('AdvantShop API error', upstream.status, text)
      return res
        .status(502)
        .json({ ok: false, error: `AdvantShop ${upstream.status}`, detail: text })
    }

    let data
    try {
      data = JSON.parse(text)
    } catch {
      data = { raw: text }
    }
    return res.json({ ok: true, order: data })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ ok: false, error: String(err) })
  }
})

app.get('/health', (_req, res) => res.json({ ok: true }))

app.listen(PORT, () => {
  console.log(`Шародувы order-proxy → http://localhost:${PORT}`)
})
