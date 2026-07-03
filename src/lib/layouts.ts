import type { BalloonInstance, BalloonType, CompositionType } from '@/types'
import { BALLOON_TYPES } from './palette'
import { uid } from './utils'

// ============================================================================
// Генераторы стартовых композиций / Composition seed generators.
// Каждая функция возвращает набор шаров с рассчитанными позициями (в метрах).
// Positions are procedural so the app works without external glTF assets.
// ============================================================================

interface SeedOptions {
  colorIds: string[]
}

function pickColor(colorIds: string[], i: number): string {
  return colorIds[i % colorIds.length]
}

function make(
  type: BalloonType,
  colorId: string,
  position: [number, number, number],
  sizeCm?: number,
  glyph?: string,
): BalloonInstance {
  const spec = BALLOON_TYPES[type]
  return {
    id: uid(),
    type,
    colorId,
    sizeCm: sizeCm ?? spec.defaultSizeCm,
    position,
    helium: spec.floatsByDefault,
    glyph,
  }
}

/** Букет: связка летающих шаров, поднимающихся конусом вверх. */
function seedBouquet({ colorIds }: SeedOptions): BalloonInstance[] {
  const out: BalloonInstance[] = []
  const count = 9
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2
    const radius = 0.28 + (i % 3) * 0.06
    const height = 1.3 + Math.sin(i * 1.7) * 0.18
    out.push(
      make('latex', pickColor(colorIds, i), [
        Math.cos(angle) * radius,
        height,
        Math.sin(angle) * radius,
      ]),
    )
  }
  // Пара фольгированных сердец сверху для акцента.
  out.push(make('heart', pickColor(colorIds, 1), [0.12, 1.75, 0], 45))
  out.push(make('foil', pickColor(colorIds, 3), [-0.2, 1.62, 0.1], 45))
  return out
}

/** Арка: плотная гирлянда шаров разного размера по дуге. */
function seedArch({ colorIds }: SeedOptions): BalloonInstance[] {
  const out: BalloonInstance[] = []
  const count = 26
  const spanX = 1.9 // ширина арки, м
  const peak = 2.0 // высота в центре, м
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1)
    const x = (t - 0.5) * spanX
    // Полуэллипс: y = peak · sqrt(1 - (2x/span)²)
    const norm = (2 * x) / spanX
    const y = 0.15 + peak * Math.sqrt(Math.max(0, 1 - norm * norm))
    // Лёгкое «дыхание» толщины арки по нормали.
    const z = Math.sin(i * 1.3) * 0.12
    const sizeCm = 22 + (i % 3) * 9
    out.push(make('latex', pickColor(colorIds, i), [x, y, z], sizeCm))
  }
  return out
}

/** Гирлянда organic: горизонтальный разлив мелких шаров. */
function seedGarland({ colorIds }: SeedOptions): BalloonInstance[] {
  const out: BalloonInstance[] = []
  const count = 34
  const spanX = 2.4
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1)
    const x = (t - 0.5) * spanX
    const y = 0.9 + Math.sin(i * 0.9) * 0.14 + Math.cos(i * 0.4) * 0.08
    const z = Math.cos(i * 1.1) * 0.16
    const sizeCm = 9 + (i % 4) * 7
    out.push(make('organic', pickColor(colorIds, i), [x, y, z], sizeCm))
  }
  return out
}

/** Фотозона: широкий фон-стена из шаров + пара chrome-акцентов. */
function seedPhotozone({ colorIds }: SeedOptions): BalloonInstance[] {
  const out: BalloonInstance[] = []
  const cols = 9
  const rows = 5
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const jitter = (Math.sin(r * 3.1 + c) + Math.cos(c * 2.2)) * 0.05
      const x = (c / (cols - 1) - 0.5) * 2.6
      const y = 0.35 + r * 0.42 + jitter
      const z = -0.4 + Math.sin(c * 0.7 + r) * 0.08
      const sizeCm = 26 + ((r + c) % 3) * 8
      out.push(make('latex', pickColor(colorIds, r * cols + c), [x, y, z], sizeCm))
    }
  }
  // Хром-акценты и цифра.
  out.push(make('chrome', pickColor(colorIds, 0), [-0.9, 1.6, 0.2], 40))
  out.push(make('chrome', pickColor(colorIds, 2), [0.95, 1.9, 0.15], 40))
  return out
}

const SEEDERS: Record<CompositionType, (o: SeedOptions) => BalloonInstance[]> = {
  bouquet: seedBouquet,
  arch: seedArch,
  garland: seedGarland,
  photozone: seedPhotozone,
}

export function seedComposition(
  type: CompositionType,
  colorIds: string[],
): BalloonInstance[] {
  return SEEDERS[type]({ colorIds })
}
