import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useThree, type ThreeEvent } from '@react-three/fiber'
import type { BalloonInstance } from '@/types'
import { getColor } from '@/lib/palette'
import { useConfigurator } from '@/store/configuratorStore'

// ============================================================================
// Balloon — один шар на сцене. Геометрия и материал зависят от типа/финиша.
// Геометрия процедурная (без внешних glTF), поэтому проект работает «из коробки».
// A single balloon. Procedural geometry keeps the app asset-free; swap in
// glTF models later (см. README, раздел «Свои модели»).
// ============================================================================

interface BalloonProps {
  balloon: BalloonInstance
  selected: boolean
  /** Показывать ленту (только для летающих шаров в букете). */
  showString: boolean
  onDragStateChange: (dragging: boolean) => void
}

/** Рисуем цифру/символ на canvas → CanvasTexture (offline, без сетевых шрифтов). */
function useGlyphTexture(glyph: string | undefined, hex: string) {
  return useMemo(() => {
    if (!glyph) return null
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = hex
    ctx.fillRect(0, 0, size, size)
    ctx.fillStyle = 'rgba(255,255,255,0.92)'
    ctx.font = 'bold 190px Inter, Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(glyph, size / 2, size / 2 + 8)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [glyph, hex])
}

/** Плоская форма сердца (в плоскости XY), центрированная и нормированная. */
function useHeartGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0, 0.35)
    s.bezierCurveTo(0, 0.55, -0.25, 0.75, -0.5, 0.55)
    s.bezierCurveTo(-0.85, 0.28, -0.55, -0.15, 0, -0.5)
    s.bezierCurveTo(0.55, -0.15, 0.85, 0.28, 0.5, 0.55)
    s.bezierCurveTo(0.25, 0.75, 0, 0.55, 0, 0.35)
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.35,
      bevelEnabled: true,
      bevelSegments: 6,
      bevelSize: 0.12,
      bevelThickness: 0.12,
      steps: 1,
    })
    geo.center()
    geo.computeVertexNormals()
    return geo
  }, [])
}

export function Balloon({
  balloon,
  selected,
  showString,
  onDragStateChange,
}: BalloonProps) {
  const groupRef = useRef<THREE.Group>(null)
  const { camera } = useThree()
  const moveBalloon = useConfigurator((s) => s.moveBalloon)
  const select = useConfigurator((s) => s.select)

  const color = getColor(balloon.colorId)
  const glyphTex = useGlyphTexture(balloon.glyph, color.hex)
  const heartGeo = useHeartGeometry()

  // Радиус в метрах (диаметр см → м).
  const radius = balloon.sizeCm / 200

  // — Drag & drop через плоскость, перпендикулярную камере —
  const dragging = useRef(false)
  const plane = useRef(new THREE.Plane())
  const hit = useRef(new THREE.Vector3())
  const grabOffset = useRef(new THREE.Vector3())

  function onPointerDown(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation()
    select(balloon.id)
    dragging.current = true
    onDragStateChange(true)
    ;(e.target as Element).setPointerCapture(e.pointerId)
    const camDir = camera.getWorldDirection(new THREE.Vector3())
    const pos = new THREE.Vector3(...balloon.position)
    plane.current.setFromNormalAndCoplanarPoint(camDir, pos)
    if (e.ray.intersectPlane(plane.current, hit.current)) {
      grabOffset.current.copy(hit.current).sub(pos)
    }
  }

  function onPointerMove(e: ThreeEvent<PointerEvent>) {
    if (!dragging.current) return
    if (e.ray.intersectPlane(plane.current, hit.current)) {
      const p = hit.current.clone().sub(grabOffset.current)
      p.y = Math.max(0.1, p.y) // не проваливаемся под пол
      moveBalloon(balloon.id, [p.x, p.y, p.z])
    }
  }

  function onPointerUp(e: ThreeEvent<PointerEvent>) {
    dragging.current = false
    onDragStateChange(false)
    ;(e.target as Element).releasePointerCapture(e.pointerId)
  }

  // — Материал по финишу —
  function renderMaterial() {
    switch (color.finish) {
      case 'chrome':
        return <meshPhysicalMaterial color={color.hex} metalness={1} roughness={0.06} clearcoat={1} clearcoatRoughness={0.1} />
      case 'metallic':
        return <meshStandardMaterial color={color.hex} metalness={0.85} roughness={0.18} />
      case 'pearl':
        return <meshPhysicalMaterial color={color.hex} metalness={0.2} roughness={0.28} clearcoat={0.6} sheen={0.6} sheenColor={'#ffffff'} />
      case 'neon':
        return <meshStandardMaterial color={color.hex} emissive={color.hex} emissiveIntensity={1.6} roughness={0.35} toneMapped={false} />
      case 'crystal':
        return <meshPhysicalMaterial color={color.hex} transmission={0.92} thickness={0.4} roughness={0.05} ior={1.2} transparent opacity={0.85} metalness={0} />
      default: // matte
        return <meshStandardMaterial color={color.hex} roughness={0.55} metalness={0.04} />
    }
  }

  // — Геометрия по типу шара —
  function renderBody() {
    switch (balloon.type) {
      case 'foil':
      case 'heart': {
        if (balloon.type === 'heart') {
          const scale = radius * 2.2
          return (
            <mesh geometry={heartGeo} scale={[scale, scale, scale * 0.5]} castShadow>
              <meshPhysicalMaterial color={color.hex} metalness={0.75} roughness={0.2} clearcoat={0.8} />
            </mesh>
          )
        }
        // Фольгированный круг — приплюснутая сфера.
        return (
          <mesh scale={[1, 1, 0.32]} castShadow>
            <sphereGeometry args={[radius, 48, 48]} />
            <meshPhysicalMaterial color={color.hex} metalness={0.8} roughness={0.16} clearcoat={0.7} />
          </mesh>
        )
      }
      case 'number': {
        // Фольгированная «подушка»-цифра: приплюснутый rounded-бокс с текстурой.
        const w = radius * 1.3
        return (
          <mesh scale={[w, radius * 1.8, radius * 0.5]} castShadow>
            <boxGeometry args={[1, 1, 1, 4, 4, 4]} />
            {glyphTex ? (
              <meshPhysicalMaterial map={glyphTex} metalness={0.7} roughness={0.22} clearcoat={0.6} />
            ) : (
              <meshPhysicalMaterial color={color.hex} metalness={0.7} roughness={0.22} />
            )}
          </mesh>
        )
      }
      case 'led': {
        // Прозрачная оболочка + светящееся ядро + точечный свет.
        return (
          <group>
            <mesh castShadow>
              <sphereGeometry args={[radius, 48, 48]} />
              <meshPhysicalMaterial color={'#ffffff'} transmission={0.9} thickness={0.2} roughness={0.08} transparent opacity={0.5} />
            </mesh>
            <mesh scale={0.55}>
              <sphereGeometry args={[radius, 24, 24]} />
              <meshStandardMaterial color={color.hex} emissive={color.hex} emissiveIntensity={2.2} toneMapped={false} />
            </mesh>
            <pointLight color={color.hex} intensity={0.6} distance={radius * 6} />
          </group>
        )
      }
      case 'bubble': {
        // Deco Bubble: стеклянная сфера + конфетти внутри.
        return (
          <group>
            <mesh castShadow>
              <sphereGeometry args={[radius, 64, 64]} />
              <meshPhysicalMaterial transmission={0.96} thickness={0.35} roughness={0.02} ior={1.25} transparent opacity={0.9} metalness={0} />
            </mesh>
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i / 8) * Math.PI * 2
              const rr = radius * 0.55
              return (
                <mesh key={i} position={[Math.cos(a) * rr, Math.sin(a * 1.7) * rr * 0.6, Math.sin(a) * rr]}>
                  <sphereGeometry args={[radius * 0.09, 12, 12]} />
                  <meshStandardMaterial color={color.hex} roughness={0.4} />
                </mesh>
              )
            })}
          </group>
        )
      }
      default: {
        // latex / chrome / organic — сфера с лёгкой «каплей» и узелком.
        return (
          <group>
            <mesh scale={[1, 1.08, 1]} castShadow>
              <sphereGeometry args={[radius, 48, 48]} />
              {renderMaterial()}
            </mesh>
            {/* Узелок снизу */}
            <mesh position={[0, -radius * 1.08, 0]}>
              <coneGeometry args={[radius * 0.14, radius * 0.24, 12]} />
              {renderMaterial()}
            </mesh>
          </group>
        )
      }
    }
  }

  return (
    <group
      ref={groupRef}
      position={balloon.position}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      {renderBody()}

      {/* Лента для летающих шаров букета */}
      {showString && balloon.helium && (
        <mesh position={[0, -radius * 1.08 - 0.25, 0]}>
          <cylinderGeometry args={[0.003, 0.006, 0.5, 6]} />
          <meshStandardMaterial color="#d9cfe8" roughness={0.9} />
        </mesh>
      )}

      {/* Контур выделения */}
      {selected && (
        <mesh scale={1.06}>
          <sphereGeometry args={[radius * 1.12, 24, 24]} />
          <meshBasicMaterial color="#c77dff" wireframe transparent opacity={0.35} />
        </mesh>
      )}
    </group>
  )
}
