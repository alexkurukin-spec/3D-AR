import { createXRStore } from '@react-three/xr'

// ============================================================================
// Единый WebXR-store (@react-three/xr v6). Общий для <XR> внутри Canvas и
// кнопки запуска AR-сессии. Shared XR store for the <XR> provider and the
// "Enter AR" button so both talk to the same session.
// ============================================================================
export const xrStore = createXRStore({
  // Небольшая «ручка захвата» (grab) для перемещения объектов рукой/контроллером.
  hand: { grabPointer: true, rayPointer: true },
  controller: { rayPointer: true },
  // Мягкое затемнение окружения не используем — AR показывает реальную комнату.
})
