/* ============================================================================
 * Шародувы · AdvantShop cart bridge
 * ----------------------------------------------------------------------------
 * Вставьте этот скрипт на страницу вашего сайта AdvantShop (где встроен
 * конфигуратор через <iframe>, либо глобально в подвал темы). Он принимает
 * собранную композицию из конфигуратора (postMessage) и:
 *   1) добавляет товар-конструктор в корзину AdvantShop;
 *   2) сохраняет состав, чтобы подставить его в комментарий к заказу на
 *      странице оформления.
 *
 * Insert this on your AdvantShop site. It listens for the configurator's
 * postMessage, adds the "constructor" product to the AdvantShop cart, and
 * stashes the composition to prefill the order comment at checkout.
 *
 * ⚠️ ПРОВЕРЬТЕ ПОД СВОЮ ТЕМУ/ВЕРСИЮ AdvantShop:
 *    - CONFIG.offerId — offerId вашего товара-конструктора;
 *    - CONFIG.allowedOrigin — origin, где размещён конфигуратор (для безопасности);
 *    - CONFIG.addToCartUrl — эндпоинт добавления в корзину (по умолчанию —
 *      документированная ссылка AdvantShop /cart/add/{offerId});
 *    - CONFIG.commentSelectors — селекторы поля «Комментарий к заказу» в чекауте.
 * ==========================================================================*/
(function () {
  'use strict'

  var CONFIG = {
    // offerId товара-конструктора «Композиция из шаров».
    offerId: window.SHARODUVY_OFFER_ID || '0',
    // Разрешённый источник сообщений (origin конфигуратора). '*' — небезопасно.
    allowedOrigin: window.SHARODUVY_ORIGIN || '*',
    // Документированная ссылка AdvantShop на добавление в корзину.
    addToCartUrl: function (offerId, amount) {
      return '/cart/add/' + encodeURIComponent(offerId) + '?amount=' + amount
    },
    // Селекторы поля комментария к заказу на странице оформления (fallback-цепочка).
    commentSelectors: [
      '#OrderComment',
      'textarea[name="comment"]',
      'textarea[name="Comment"]',
      '.order-comment textarea',
    ],
    // Ключ хранилища для передачи состава на страницу чекаута.
    storageKey: 'sharoduvy:lastOrder',
  }

  /** Добавляет offerId в корзину AdvantShop. Пытается AJAX-эндпоинт темы,
   *  иначе — переход по документированной ссылке /cart/add. */
  function addToCart(offerId, amount) {
    amount = amount || 1
    // Многие темы AdvantShop дергают корзину через глобальный объект.
    // Если он есть — используем, чтобы не перезагружать страницу.
    try {
      if (window.Modules && window.Modules.Cart && window.Modules.Cart.addProduct) {
        window.Modules.Cart.addProduct(offerId, amount)
        return Promise.resolve()
      }
    } catch (e) {
      /* игнорируем — упадём на fetch */
    }
    // Универсальный путь: GET по документированной ссылке добавления.
    return fetch(CONFIG.addToCartUrl(offerId, amount), {
      credentials: 'same-origin',
    }).then(function () {
      // Обновляем мини-корзину, если тема предоставляет метод.
      try {
        if (window.Modules && window.Modules.Cart && window.Modules.Cart.reload) {
          window.Modules.Cart.reload()
        }
      } catch (e) {
        /* no-op */
      }
    })
  }

  /** Прячем состав, чтобы подставить в комментарий заказа на чекауте. */
  function stashOrder(payload) {
    try {
      sessionStorage.setItem(CONFIG.storageKey, JSON.stringify(payload))
    } catch (e) {
      /* приватный режим */
    }
  }

  /** Подставляет состав в поле комментария (если мы на странице оформления). */
  function prefillComment() {
    var raw
    try {
      raw = sessionStorage.getItem(CONFIG.storageKey)
    } catch (e) {
      return
    }
    if (!raw) return
    var payload
    try {
      payload = JSON.parse(raw)
    } catch (e) {
      return
    }
    for (var i = 0; i < CONFIG.commentSelectors.length; i++) {
      var el = document.querySelector(CONFIG.commentSelectors[i])
      if (el) {
        if (el.value && el.value.indexOf(payload.name) !== -1) return // уже вставлено
        el.value = (el.value ? el.value + '\n\n' : '') + payload.comment
        el.dispatchEvent(new Event('input', { bubbles: true }))
        el.dispatchEvent(new Event('change', { bubbles: true }))
        return
      }
    }
  }

  // Слушаем сообщения из iframe-конфигуратора.
  window.addEventListener('message', function (event) {
    if (CONFIG.allowedOrigin !== '*' && event.origin !== CONFIG.allowedOrigin) return
    var data = event.data || {}
    if (data.type !== 'SHARODUVY_ADD_TO_CART') return

    var payload = data.payload || {}
    var offerId = payload.offerId || CONFIG.offerId
    var amount = 1 // один товар-конструктор; состав — в комментарии/свойствах.

    stashOrder(payload)
    addToCart(offerId, amount)
      .then(function () {
        // Ответ конфигуратору (для UI-статуса) и переход в корзину.
        try {
          event.source &&
            event.source.postMessage(
              { type: 'SHARODUVY_ADD_TO_CART_OK' },
              event.origin === 'null' ? '*' : event.origin,
            )
        } catch (e) {
          /* no-op */
        }
        // Раскомментируйте, чтобы сразу вести в корзину:
        // window.location.href = '/cart'
      })
      .catch(function (err) {
        console.error('[Шародувы] Не удалось добавить в корзину:', err)
      })
  })

  // На странице оформления — подставляем комментарий.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', prefillComment)
  } else {
    prefillComment()
  }
})()
