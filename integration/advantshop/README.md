# 🛒 Интеграция с AdvantShop

Бэкенд вашего сайта — **AdvantShop**. Конфигуратор собирает *кастомную*
композицию, которой нет в каталоге как отдельного товара, поэтому есть
несколько способов передать её в корзину/заказ. Режим выбирается переменной
`VITE_INTEGRATION_MODE` в `.env` (см. `.env.example`).

| Режим | Когда использовать | Что нужно на стороне AdvantShop |
| --- | --- | --- |
| `postmessage` *(рекомендуется)* | Конфигуратор встроен в страницу сайта через `<iframe>` | Вставить `cart-bridge.js` + завести товар-конструктор |
| `link` | Конструктор продаётся как один товар (один `offerId`) | Знать `offerId`; состав уходит в комментарий заказа |
| `api` | Нужен полноценный заказ через REST API | Поднять `order-proxy.example.mjs` с ключом API |
| `download` | Демо/без бэкенда | Ничего — выгрузка JSON + PNG |

---

## Вариант A. `postmessage` (встраивание в iframe) — рекомендуется

1. **Заведите товар-конструктор** в AdvantShop, напр. «Композиция из шаров»
   (базовая цена/предоплата). Запомните его `offerId`.
2. **Соберите конфигуратор** и разместите его (напр. на поддомене
   `configurator.your-shop.ru` или как статику).
3. **Встройте на страницу сайта** AdvantShop:

   ```html
   <iframe
     src="https://configurator.your-shop.ru/"
     style="width:100%;height:88vh;border:0;border-radius:16px"
     allow="xr-spatial-tracking; camera; gyroscope; accelerometer"
   ></iframe>

   <script>
     window.SHARODUVY_OFFER_ID = '12345';               // offerId конструктора
     window.SHARODUVY_ORIGIN   = 'https://configurator.your-shop.ru'; // безопасность
   </script>
   <script src="/path/to/cart-bridge.js"></script>
   ```

4. В `.env` конфигуратора:

   ```env
   VITE_ADVANTSHOP_URL=https://your-shop.ru
   VITE_INTEGRATION_MODE=postmessage
   ```

Как это работает: по «Добавить в корзину» конфигуратор шлёт
`postMessage({ type: 'SHARODUVY_ADD_TO_CART', payload })` родителю. `cart-bridge.js`
кладёт товар-конструктор в корзину и сохраняет **состав** (человекочитаемый
список + JSON), чтобы подставить его в комментарий к заказу на оформлении.

> В `cart-bridge.js` проверьте под свою тему: селекторы поля комментария
> (`commentSelectors`) и метод добавления в корзину (`Modules.Cart` или
> документированная ссылка `/cart/add/{offerId}`).

---

## Вариант B. `link` (одна ссылка на добавление)

Подходит, если конструктор — один товар. Конфигуратор откроет
[документированную ссылку AdvantShop](https://www.advantshop.net/help/pages/link-product-to-cart)
на добавление в корзину.

```env
VITE_ADVANTSHOP_URL=https://your-shop.ru
VITE_INTEGRATION_MODE=link
VITE_ADVANTSHOP_OFFER_ID=12345
# при необходимости поправьте шаблон под свою версию:
VITE_ADVANTSHOP_CART_PATH=/cart/add/{offerId}?amount={amount}
```

Состав дополнительно кладётся в `sessionStorage` — `cart-bridge.js` (если
подключён) подставит его в комментарий на странице оформления.

---

## Вариант C. `api` (REST API через прокси)

Полноценное создание заказа. **Ключ API держим только на сервере.**

```bash
npm i express cors
ADVANTSHOP_URL=https://your-shop.ru \
ADVANTSHOP_API_KEY=xxxxxxxx \
node integration/advantshop/order-proxy.example.mjs
```

```env
VITE_INTEGRATION_MODE=api
VITE_ADVANTSHOP_API_PROXY=https://api.your-shop.ru/api/create-order
```

> Точные путь эндпоинта и схему тела заказа сверьте с разделом «Заказы» в
> [документации API AdvantShop](https://www.advantshop.net/api) — при
> необходимости поправьте `mapToAdvantOrder()` в `order-proxy.example.mjs`.

---

## Формат payload

Во всех режимах конфигуратор формирует объект (`toAdvantOrder()` в
`src/lib/advantshop.ts`):

```jsonc
{
  "name": "Композиция «Букет» — 12 шаров",
  "totalPrice": 2839,
  "comment": "…человекочитаемый состав…",
  "items": [
    {
      "name": "Латекс 30см · Fashion Pink",
      "amount": 9,
      "price": 90,
      "properties": { "Тип": "Латекс", "Цвет": "Fashion Pink", "Размер": "30 см", "Наполнение": "гелий" }
    }
  ],
  "offerId": "12345",
  "previewDataUrl": "data:image/png;base64,…",
  "configuration": { /* полный OrderPayload для восстановления сборки */ }
}
```

`configuration` — полный слепок конструктора (тип композиции, все шары с
позициями, расчёт). Храните его в свойствах заказа, чтобы флорист/сборщик мог
воспроизвести композицию.
