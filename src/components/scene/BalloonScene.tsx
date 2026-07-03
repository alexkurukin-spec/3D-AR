import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import {
  OrbitControls,
  ContactShadows,
  Environment,
  Lightformer,
} from '@react-three/drei'
import { XR, useXR } from '@react-three/xr'
import { xrStore } from '@/lib/xr'
import { useConfigurator } from '@/store/configuratorStore'
import { Balloon } from './Balloon'

// ============================================================================
// BalloonScene — 3D-сцена: свет, окружение, тени, управление и все шары.
// Обёрнута в <XR>, поэтому та же сцена показывается в AR-режиме.
// The 3D stage: lighting, IBL, shadows, orbit controls and all balloons —
// wrapped in <XR> so the exact same scene renders inside an AR session.
// ============================================================================

/** Внутреннее содержимое сцены (внутри <XR>, знает про AR-сессию). */
function SceneContents() {
  const balloons = useConfigurator((s) => s.balloons)
  const selectedId = useConfigurator((s) => s.selectedId)
  const composition = useConfigurator((s) => s.composition)
  const select = useConfigurator((s) => s.select)

  // Когда пользователь тащит шар — временно выключаем орбиту.
  const [orbitEnabled, setOrbitEnabled] = useState(true)

  // Активна ли AR-сессия (тогда прячем пол/фон — комнату даёт камера телефона).
  const inAR = useXR((s) => s.session != null)

  return (
    <>
      {/* Фон и туман только вне AR — в AR комнату показывает камера телефона. */}
      {!inAR && (
        <>
          <color attach="background" args={['#0b0a12']} />
          <fog attach="fog" args={['#0b0a12', 9, 20]} />
        </>
      )}

      {/* — Свет / Lighting — */}
      <ambientLight intensity={inAR ? 0.9 : 0.35} />
      <directionalLight
        position={[4, 8, 5]}
        intensity={2.1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-6, 3, -4]} intensity={0.6} color="#ff8fb1" />
      <pointLight position={[0, 2.4, 2]} intensity={0.5} color="#c77dff" />

      {/* — IBL из Lightformer'ов (без сетевых HDRI) для металлик/хром — */}
      <Environment resolution={256}>
        <Lightformer intensity={2} position={[0, 4, -3]} scale={[8, 4, 1]} color="#ffffff" />
        <Lightformer intensity={1.2} position={[-4, 2, 2]} scale={[3, 3, 1]} color="#c77dff" />
        <Lightformer intensity={1.2} position={[4, 2, 2]} scale={[3, 3, 1]} color="#ff8fb1" />
      </Environment>

      {/* — Пол и тени (скрыты в AR) — */}
      {!inAR && (
        <>
          <ContactShadows
            position={[0, 0, 0]}
            opacity={0.5}
            scale={12}
            blur={2.6}
            far={5}
            color="#1a0f2e"
          />
          {/* Клик по «фону»/полу снимает выделение */}
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.001, 0]}
            onPointerMissed={() => select(null)}
            onPointerDown={() => select(null)}
            receiveShadow
          >
            <circleGeometry args={[6, 64]} />
            <meshStandardMaterial color="#120f1c" roughness={1} metalness={0} />
          </mesh>
        </>
      )}

      {/* — Шары / Balloons — */}
      <group position={inAR ? [0, 0, -1.2] : [0, 0, 0]}>
        {balloons.map((b) => (
          <Balloon
            key={b.id}
            balloon={b}
            selected={b.id === selectedId}
            showString={composition === 'bouquet'}
            onDragStateChange={(dragging) => setOrbitEnabled(!dragging)}
          />
        ))}
      </group>

      {/* — Управление камерой (только вне AR) — */}
      {!inAR && (
        <OrbitControls
          enabled={orbitEnabled}
          enablePan={false}
          minDistance={1.4}
          maxDistance={7}
          maxPolarAngle={Math.PI / 1.9}
          target={[0, 1.2, 0]}
          makeDefault
        />
      )}
    </>
  )
}

export function BalloonScene() {
  const select = useConfigurator((s) => s.select)
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 1.4, 3.4], fov: 45 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => select(null)}
      className="!absolute inset-0"
    >
      <XR store={xrStore}>
        <SceneContents />
      </XR>
    </Canvas>
  )
}
