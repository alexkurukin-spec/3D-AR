/// <reference types="vite/client" />

// Типизация переменных окружения интеграции с AdvantShop.
// Типы для import.meta.env — см. .env.example.
interface ImportMetaEnv {
  /** Базовый URL магазина, напр. https://shop.ru (без слэша в конце). */
  readonly VITE_ADVANTSHOP_URL?: string
  /** Режим интеграции: 'postmessage' | 'link' | 'api' | 'download'. */
  readonly VITE_INTEGRATION_MODE?: string
  /** ID торгового предложения (offer) товара-конструктора для режима 'link'. */
  readonly VITE_ADVANTSHOP_OFFER_ID?: string
  /** Шаблон ссылки добавления в корзину. По умолчанию /cart/add/{offerId}?amount={amount}. */
  readonly VITE_ADVANTSHOP_CART_PATH?: string
  /** URL вашего бэкенд-прокси для создания заказа через REST API (режим 'api'). */
  readonly VITE_ADVANTSHOP_API_PROXY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
