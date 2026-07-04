# 🎈 Шародувы — 3D/AR Конфигуратор воздушных шаров (Fable 5)

Премиальный веб-конфигуратор для магазина гелиевых шаров **«Шародувы»**.
Пользователь собирает композицию (букет, арка, гирлянда, фотозона) в реальном
3D, меняет цвета/размеры/фактуры по каталогам **Gemar / Sempertex / Kalisan
2026** (+ chrome / neon / earthy), примеряет её в своей комнате через **AR
(WebXR)** и получает instant-расчёт (количество, цена, литры гелия, Hi-Float)
одной кнопкой «Добавить в корзину».

> A premium web configurator for a helium-balloon shop. Build bouquets, arches,
> garlands and photo-zones in real-time 3D, recolor/resize them, preview them in
> your own room via WebXR AR, and get an instant price + helium estimate.

---

## ✨ Возможности / Features

- **8 типов шаров**: латекс, фольга, хром, LED, bubble, organic-спирали, цифры, сердца.
- **Палитра 2026**: 29 цветов Gemar / Sempertex / Kalisan + chrome / neon / earthy, с раздельными фактурами (matte, pearl, metallic, chrome, neon, crystal).
- **4 готовых композиции** с процедурной расстановкой + свободное добавление/удаление шаров.
- **Drag & drop в 3D**: перетаскивание шаров мышью/пальцем, орбита камеры, зум.
- **AR-режим (WebXR `immersive-ar`)**: разместите композицию в комнате, та же сцена — без отдельного рендера.
- **Instant-расчёт**: кол-во шаров, цена (размер + гелий + Hi-Float), объём гелия в литрах.
- **Экспорт заказа**: «Добавить в корзину» → JSON заказа + PNG-превью + копия в буфер обмена.
- **Премиальный тёмный UI** в стиле 2026: стекло, свечение, брендовый градиент.

---

## 🧱 Техстек / Tech Stack

| Слой | Технология |
| --- | --- |
| Сборка | **Vite 6** |
| UI | **React 19 + TypeScript** |
| Стили | **Tailwind CSS 3** + shadcn-style примитивы (`src/components/ui`) |
| Состояние | **Zustand 5** |
| 3D | **@react-three/fiber 9 + @react-three/drei 10 + three 0.174** |
| AR | **@react-three/xr 6** (WebXR) |
| Иконки | **lucide-react** |

### Архитектура

```
src/
├─ App.tsx                     # корневой layout: 3 колонки (каталог / сцена / расчёт+AR)
├─ main.tsx, index.css         # точка входа, tailwind + брендовые стили
├─ types/index.ts              # доменные типы (BalloonInstance, Estimate, OrderPayload…)
├─ lib/
│  ├─ palette.ts               # палитра 2026 + спецификации типов шаров
│  ├─ pricing.ts               # расчёт цены, объёма гелия, Hi-Float
│  ├─ layouts.ts               # процедурные пресеты композиций (букет/арка/…)
│  ├─ xr.ts                    # общий WebXR-store (createXRStore)
│  └─ utils.ts                 # cn(), uid()
├─ store/configuratorStore.ts  # Zustand — единый источник правды
└─ components/
   ├─ ui/                      # button, card, slider, badge (shadcn-style)
   ├─ layout/Header.tsx
   ├─ scene/
   │  ├─ BalloonScene.tsx      # Canvas + <XR> + свет + IBL + тени + OrbitControls
   │  ├─ Balloon.tsx           # 1 шар: геометрия/материал по типу + drag & drop
   │  └─ ARButton.tsx          # запуск/выход AR-сессии, проверка поддержки
   └─ panels/
      ├─ CompositionPanel.tsx  # выбор композиции
      ├─ BalloonPicker.tsx     # каталог типов шаров
      ├─ ColorPalette.tsx      # палитра цветов/фактур
      ├─ Inspector.tsx         # размер/гелий/цифра/дубль/удаление выбранного шара
      └─ SummaryPanel.tsx      # расчёт + «Добавить в корзину»
```

---

## 🚀 Запуск / Getting Started

Требуется **Node.js ≥ 20**.

```bash
npm install       # установить зависимости
npm run dev       # dev-сервер → http://localhost:5173
npm run build     # production-сборка в dist/
npm run preview   # предпросмотр production-сборки
npm run typecheck # проверка типов (tsc -b)
```

---

## 🥽 Запуск AR / Running AR

WebXR `immersive-ar` работает **только по HTTPS** (кроме `localhost`) и на
устройствах с поддержкой WebXR:

- **Android** — Chrome + установленный «Google Play Services for AR (ARCore)».
- **Meta Quest** — браузер Meta Quest.
- **Apple Vision Pro** — Safari (visionOS).

> iPhone/Safari пока **не** поддерживает `immersive-ar` в WebXR — кнопка AR
> корректно покажет «AR недоступен».

### Как открыть на телефоне по HTTPS

`vite dev`/`preview` уже слушают на всех интерфейсах (`--host`). Чтобы отдать
HTTPS на телефон, поднимите туннель:

```bash
npm run dev
# в другом терминале:
npx cloudflared tunnel --url http://localhost:5173
#   ── или ──
ngrok http 5173
```

Откройте выданный `https://…` адрес на телефоне → нажмите
**«Смотреть в комнате (AR)»** → наведите камеру на пол → композиция появится
перед вами (по умолчанию в ~1.2 м от камеры).

---

## 🧩 Как добавить свои glTF-модели шаров / Custom glTF models

Сейчас геометрия **процедурная** (сферы, сердца, фольга) — проект работает без
внешних ассетов. Чтобы подключить реалистичные модели:

1. Положите `.glb` в `public/models/`, напр. `public/models/latex.glb`.
2. Загрузите её через `useGLTF` из drei и подставьте в `Balloon.tsx`:

   ```tsx
   import { useGLTF } from '@react-three/drei'

   function LatexModel({ color, radius }: { color: string; radius: number }) {
     const { scene } = useGLTF('/models/latex.glb')
     const cloned = useMemo(() => scene.clone(true), [scene])
     useEffect(() => {
       cloned.traverse((o) => {
         if ((o as THREE.Mesh).isMesh) {
           const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial
           m.color.set(color) // перекрашиваем материал в выбранный цвет
         }
       })
     }, [cloned, color])
     // диаметр модели ~1 → масштабируем к радиусу в метрах
     return <primitive object={cloned} scale={radius * 2} />
   }
   // useGLTF.preload('/models/latex.glb')
   ```

3. В `Balloon.tsx → renderBody()` замените нужный `case` на `<LatexModel … />`.
   Для цифр можно держать по модели на глиф (`number-1.glb` …) и выбирать по
   `balloon.glyph`.

**Советы:** оптимизируйте модели через `gltf-transform` / Draco; держите центр
геометрии в основании узелка; сохраняйте PBR-материалы, чтобы chrome/pearl
корректно реагировали на IBL из `<Environment>`.

---

## 🛒 Интеграция с AdvantShop

Бэкенд магазина — **AdvantShop**, и кнопка «Добавить в корзину» уже
интегрирована. Поведение выбирается через `VITE_INTEGRATION_MODE` в `.env`
(см. `.env.example`), а логика — в `src/lib/advantshop.ts`:

| Режим | Что делает |
| --- | --- |
| `postmessage` *(реком.)* | Конфигуратор встроен в страницу через `<iframe>` и шлёт заказ на сайт; `cart-bridge.js` кладёт товар-конструктор в корзину и подставляет состав в комментарий заказа. |
| `link` | Открывает документированную ссылку AdvantShop `/cart/add/{offerId}`. |
| `api` | Создаёт заказ через REST API AdvantShop силами бэкенд-прокси (ключ API — только на сервере). |
| `download` | Фолбэк без бэкенда: выгрузка JSON + PNG. |

Пошаговая настройка каждого режима, готовый скрипт для сайта
(`cart-bridge.js`) и пример прокси (`order-proxy.example.mjs`) — в
**[`integration/advantshop/README.md`](integration/advantshop/README.md)**.

Быстрый старт (встраивание в iframe):

```env
# .env
VITE_ADVANTSHOP_URL=https://your-shop.ru
VITE_INTEGRATION_MODE=postmessage
```

```html
<!-- на странице сайта AdvantShop -->
<iframe src="https://configurator.your-shop.ru/" allow="xr-spatial-tracking; camera"
        style="width:100%;height:88vh;border:0"></iframe>
<script>window.SHARODUVY_OFFER_ID='12345';
        window.SHARODUVY_ORIGIN='https://configurator.your-shop.ru';</script>
<script src="/path/to/cart-bridge.js"></script>
```

> Состав заказа (`toAdvantOrder()`) содержит человекочитаемый список позиций,
> ориентировочную цену, PNG-превью и полный слепок конфигурации
> (`configuration`) для восстановления сборки флористом.

### TODO / развитие
- [ ] Сверить точный путь REST-эндпоинта заказов и схему тела с вашей версией [API AdvantShop](https://www.advantshop.net/api) (при необходимости поправить `mapToAdvantOrder()` в прокси).
- [ ] Подтвердить `offerId` товара-конструктора и селекторы поля комментария под вашу тему в `cart-bridge.js`.
- [ ] Загрузка/сохранение конфигураций (share-ссылка, кодирование состояния в URL).
- [ ] Реальные каталожные цены и наличие цветов из ERP/1С.
- [ ] Аналитика (что собирают чаще всего), A/B пресетов.
- [ ] Замена процедурной геометрии на glTF-библиотеку (см. раздел выше).

---

## 📄 Лицензия

Внутренний проект магазина «Шародувы». Ассеты и брендинг — собственность
владельца. Код можно свободно адаптировать под свой магазин.
