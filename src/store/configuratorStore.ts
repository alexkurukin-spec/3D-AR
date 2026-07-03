import { create } from 'zustand'
import type {
  BalloonInstance,
  BalloonType,
  CompositionType,
  OrderPayload,
} from '@/types'
import { BALLOON_TYPES, PALETTE } from '@/lib/palette'
import { estimateOrder } from '@/lib/pricing'
import { seedComposition } from '@/lib/layouts'
import { uid } from '@/lib/utils'

// ============================================================================
// Zustand store — единый источник правды для конфигуратора.
// Single source of truth for balloons, selection and active composition.
// ============================================================================

interface ConfiguratorState {
  composition: CompositionType
  balloons: BalloonInstance[]
  selectedId: string | null
  /** Текущий выбранный цвет для новых шаров. */
  activeColorId: string
  /** Текущий выбранный тип для новых шаров. */
  activeType: BalloonType

  // — actions —
  setComposition: (c: CompositionType) => void
  loadPreset: (c: CompositionType) => void
  addBalloon: (type?: BalloonType) => void
  removeBalloon: (id: string) => void
  duplicateBalloon: (id: string) => void
  updateBalloon: (id: string, patch: Partial<BalloonInstance>) => void
  moveBalloon: (id: string, position: [number, number, number]) => void
  select: (id: string | null) => void
  setActiveColor: (colorId: string) => void
  setActiveType: (type: BalloonType) => void
  /** Применить активный цвет к выбранному шару (или ко всем, если clearAll). */
  paintSelected: (colorId: string) => void
  clear: () => void
  exportOrder: () => OrderPayload
}

const DEFAULT_COLORS = ['sx-pink', 'gm-blush', 'cr-rose', 'gm-ivory', 'sx-lilac']

export const useConfigurator = create<ConfiguratorState>((set, get) => ({
  composition: 'bouquet',
  balloons: seedComposition('bouquet', DEFAULT_COLORS),
  selectedId: null,
  activeColorId: 'sx-pink',
  activeType: 'latex',

  setComposition: (c) => set({ composition: c }),

  loadPreset: (c) =>
    set({
      composition: c,
      balloons: seedComposition(c, DEFAULT_COLORS),
      selectedId: null,
    }),

  addBalloon: (type) => {
    const t = type ?? get().activeType
    const spec = BALLOON_TYPES[t]
    const b: BalloonInstance = {
      id: uid(),
      type: t,
      colorId: get().activeColorId,
      sizeCm: spec.defaultSizeCm,
      // Новый шар появляется по центру, чуть выше уровня глаз.
      position: [(Math.random() - 0.5) * 0.4, 1.4, (Math.random() - 0.5) * 0.4],
      helium: spec.floatsByDefault,
      glyph: t === 'number' ? '1' : undefined,
    }
    set((s) => ({ balloons: [...s.balloons, b], selectedId: b.id }))
  },

  removeBalloon: (id) =>
    set((s) => ({
      balloons: s.balloons.filter((b) => b.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),

  duplicateBalloon: (id) =>
    set((s) => {
      const src = s.balloons.find((b) => b.id === id)
      if (!src) return s
      const copy: BalloonInstance = {
        ...src,
        id: uid(),
        position: [src.position[0] + 0.15, src.position[1], src.position[2] + 0.15],
      }
      return { balloons: [...s.balloons, copy], selectedId: copy.id }
    }),

  updateBalloon: (id, patch) =>
    set((s) => ({
      balloons: s.balloons.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    })),

  moveBalloon: (id, position) =>
    set((s) => ({
      balloons: s.balloons.map((b) => (b.id === id ? { ...b, position } : b)),
    })),

  select: (id) => set({ selectedId: id }),
  setActiveColor: (colorId) => set({ activeColorId: colorId }),
  setActiveType: (type) => set({ activeType: type }),

  paintSelected: (colorId) =>
    set((s) => {
      if (!s.selectedId) return { activeColorId: colorId }
      return {
        activeColorId: colorId,
        balloons: s.balloons.map((b) =>
          b.id === s.selectedId ? { ...b, colorId } : b,
        ),
      }
    }),

  clear: () => set({ balloons: [], selectedId: null }),

  exportOrder: () => {
    const { composition, balloons } = get()
    return {
      version: '1.0.0',
      createdAt: new Date().toISOString(),
      composition,
      balloons,
      estimate: estimateOrder(balloons),
    }
  },
}))

// Селектор расчёта — считается из актуального списка шаров.
export const selectEstimate = (s: ConfiguratorState) => estimateOrder(s.balloons)

// Доступ к палитре (для панелей).
export const ALL_COLORS = PALETTE
