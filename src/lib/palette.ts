import type { BalloonColor, BalloonType, BalloonTypeSpec } from '@/types'

// ============================================================================
// Палитра 2026: Gemar / Sempertex / Kalisan + Chrome / Neon / Earthy
// Colors are curated to match real 2026 latex catalogs. HEX approximated
// for on-screen rendering; production should use exact brand LAB values.
// ============================================================================

export const PALETTE: BalloonColor[] = [
  // — Sempertex Fashion / Pastel —
  { id: 'sx-white', name: 'White', hex: '#f7f6f2', brand: 'Sempertex', finish: 'matte' },
  { id: 'sx-pink', name: 'Fashion Pink', hex: '#f4a6c0', brand: 'Sempertex', finish: 'matte' },
  { id: 'sx-rose', name: 'Rose', hex: '#e8748f', brand: 'Sempertex', finish: 'matte' },
  { id: 'sx-lilac', name: 'Lilac', hex: '#c9a7e0', brand: 'Sempertex', finish: 'matte' },
  { id: 'sx-blue', name: 'Royal Blue', hex: '#3757c9', brand: 'Sempertex', finish: 'matte' },
  { id: 'sx-navy', name: 'Navy', hex: '#25314f', brand: 'Sempertex', finish: 'matte' },

  // — Gemar Pearl / Satin —
  { id: 'gm-ivory', name: 'Pearl Ivory', hex: '#efe7d3', brand: 'Gemar', finish: 'pearl' },
  { id: 'gm-blush', name: 'Pearl Blush', hex: '#f3cdd3', brand: 'Gemar', finish: 'pearl' },
  { id: 'gm-peach', name: 'Satin Peach', hex: '#f6c9a8', brand: 'Gemar', finish: 'pearl' },
  { id: 'gm-sage', name: 'Satin Sage', hex: '#b7c4a4', brand: 'Gemar', finish: 'pearl' },
  { id: 'gm-gold', name: 'Pearl Gold', hex: '#e6c15a', brand: 'Gemar', finish: 'pearl' },

  // — Kalisan Standard / Retro —
  { id: 'kl-terra', name: 'Terracotta', hex: '#c56a4e', brand: 'Kalisan', finish: 'matte' },
  { id: 'kl-mocha', name: 'Retro Mocha', hex: '#8c6f5a', brand: 'Kalisan', finish: 'matte' },
  { id: 'kl-desert', name: 'Desert Sand', hex: '#d9b48f', brand: 'Kalisan', finish: 'matte' },
  { id: 'kl-forest', name: 'Deep Forest', hex: '#2f5643', brand: 'Kalisan', finish: 'matte' },
  { id: 'kl-wine', name: 'Wine Red', hex: '#6e1f2f', brand: 'Kalisan', finish: 'matte' },

  // — Chrome / Metallic —
  { id: 'cr-silver', name: 'Chrome Silver', hex: '#cfd4da', brand: 'Chrome', finish: 'chrome' },
  { id: 'cr-gold', name: 'Chrome Gold', hex: '#e7c35b', brand: 'Chrome', finish: 'chrome' },
  { id: 'cr-rose', name: 'Chrome Rose Gold', hex: '#e0a1a0', brand: 'Chrome', finish: 'chrome' },
  { id: 'cr-blue', name: 'Chrome Blue', hex: '#5aa0d6', brand: 'Chrome', finish: 'chrome' },
  { id: 'cr-purple', name: 'Chrome Purple', hex: '#9d6fd0', brand: 'Chrome', finish: 'chrome' },

  // — Neon —
  { id: 'nn-pink', name: 'Neon Pink', hex: '#ff3fa4', brand: 'Neon', finish: 'neon' },
  { id: 'nn-green', name: 'Neon Green', hex: '#59ff8f', brand: 'Neon', finish: 'neon' },
  { id: 'nn-orange', name: 'Neon Orange', hex: '#ff7a1a', brand: 'Neon', finish: 'neon' },
  { id: 'nn-blue', name: 'Neon Blue', hex: '#22d3ff', brand: 'Neon', finish: 'neon' },

  // — Earthy / Boho —
  { id: 'er-oat', name: 'Oatmeal', hex: '#e3d8c3', brand: 'Earthy', finish: 'matte' },
  { id: 'er-clay', name: 'Warm Clay', hex: '#b98363', brand: 'Earthy', finish: 'matte' },
  { id: 'er-olive', name: 'Olive', hex: '#7c7a44', brand: 'Earthy', finish: 'matte' },
  { id: 'er-dusk', name: 'Dusty Blue', hex: '#8ba0b0', brand: 'Earthy', finish: 'matte' },
]

export const COLOR_MAP: Record<string, BalloonColor> = Object.fromEntries(
  PALETTE.map((c) => [c.id, c]),
)

export function getColor(id: string): BalloonColor {
  return COLOR_MAP[id] ?? PALETTE[0]
}

// ============================================================================
// Спецификации типов шаров / Balloon type presets
// ============================================================================

export const BALLOON_TYPES: Record<BalloonType, BalloonTypeSpec> = {
  latex: {
    type: 'latex',
    label: 'Латекс',
    description: 'Классический латексный шар. Основа букетов, арок и гирлянд.',
    defaultSizeCm: 30,
    minSizeCm: 12,
    maxSizeCm: 45,
    basePrice: 90,
    floatsByDefault: true,
  },
  foil: {
    type: 'foil',
    label: 'Фольга',
    description: 'Фольгированный шар — яркий блеск и долгий полёт.',
    defaultSizeCm: 45,
    minSizeCm: 23,
    maxSizeCm: 90,
    basePrice: 350,
    floatsByDefault: true,
  },
  chrome: {
    type: 'chrome',
    label: 'Хром',
    description: 'Зеркально-металлический латекс. Премиальный акцент.',
    defaultSizeCm: 30,
    minSizeCm: 23,
    maxSizeCm: 45,
    basePrice: 150,
    floatsByDefault: true,
  },
  led: {
    type: 'led',
    label: 'LED',
    description: 'Прозрачный шар со светодиодной подсветкой изнутри.',
    defaultSizeCm: 40,
    minSizeCm: 30,
    maxSizeCm: 60,
    basePrice: 290,
    floatsByDefault: true,
  },
  bubble: {
    type: 'bubble',
    label: 'Bubble',
    description: 'Прозрачный Deco Bubble с наполнением. Эффект «шар в шаре».',
    defaultSizeCm: 50,
    minSizeCm: 45,
    maxSizeCm: 60,
    basePrice: 650,
    floatsByDefault: true,
  },
  organic: {
    type: 'organic',
    label: 'Organic',
    description: 'Мелкие шары для спиралей и organic-инсталляций без гелия.',
    defaultSizeCm: 13,
    minSizeCm: 5,
    maxSizeCm: 25,
    basePrice: 45,
    floatsByDefault: false,
  },
  number: {
    type: 'number',
    label: 'Цифра',
    description: 'Фольгированная цифра 100 см. Для дней рождения и юбилеев.',
    defaultSizeCm: 100,
    minSizeCm: 40,
    maxSizeCm: 100,
    basePrice: 750,
    floatsByDefault: false,
  },
  heart: {
    type: 'heart',
    label: 'Сердце',
    description: 'Фольгированное сердце — романтичный акцент композиции.',
    defaultSizeCm: 45,
    minSizeCm: 23,
    maxSizeCm: 90,
    basePrice: 380,
    floatsByDefault: true,
  },
}

export const BALLOON_TYPE_LIST = Object.values(BALLOON_TYPES)

export const COMPOSITION_LABELS: Record<string, { label: string; hint: string }> = {
  bouquet: { label: 'Букет', hint: 'Связка летающих шаров на лентах' },
  arch: { label: 'Арка', hint: 'Каркасная арка из плотно собранных шаров' },
  garland: { label: 'Гирлянда', hint: 'Разлив шаров разного размера (organic)' },
  photozone: { label: 'Фотозона', hint: 'Инсталляция-фон для съёмки' },
}
