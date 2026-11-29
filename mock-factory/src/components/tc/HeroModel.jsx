'use client'

/**
 * The Taylor's Collision hero viewer (src/components/HeroCarModel.tsx in the
 * live site), reused as-is: same Canvas, camera, OrbitControls drag-to-rotate
 * (touch included), auto-rotate that pauses on interaction, Float, contact
 * shadow and auto-fit. Only the model is swapped.
 *
 * One deliberate difference: the original's <Environment preset="city"> fetches
 * an HDR file from a third-party CDN on every visit. Mocks must make no
 * third-party calls, so the same studio-style reflections come from local
 * <Lightformer>s instead — zero downloads.
 */
import { Canvas } from '@react-three/fiber'
import { useGLTF, ContactShadows, Float, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { Suspense, useEffect, useMemo } from 'react'
import * as THREE from 'three'

export default function HeroModel({ src, view, colors, onReady, rotateSpeed = 0.6 }) {
  const yOffset = view?.yOffset ?? -0.15
  const reduceMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    []
  )

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [4.0, 1.4, 5.0], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ background: 'transparent', position: 'absolute', inset: 0, zIndex: 1 }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[6, 8, 4]} intensity={2.0} color="#ffffff" />
      <pointLight position={[-5, 3, -4]} intensity={1.5} color={colors?.p400 || '#38bdf8'} />
      <pointLight position={[4, -2, 5]} intensity={1.0} color={colors?.p200 || '#bae6fd'} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, -6]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1.4} position={[-6, 1.5, 0]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[6, 1, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color={colors?.p300 || '#ffffff'} />
        <Lightformer form="ring" intensity={1.6} position={[0, 6, 4]} scale={3} />
      </Environment>

      <Suspense fallback={null}>
        <Float speed={0.6} rotationIntensity={0.05} floatIntensity={0.08}>
          <Model src={src} view={view} yOffset={yOffset} onReady={onReady} />
        </Float>
      </Suspense>

      <ContactShadows
        position={[0, yOffset - 0.85, 0]}
        opacity={0.55}
        scale={8}
        blur={2.4}
        far={4}
        color={colors?.p900 || '#0c4a6e'}
      />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        autoRotate={!reduceMotion}
        autoRotateSpeed={rotateSpeed}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 2}
        target={[0, yOffset, 0]}
      />
    </Canvas>
  )
}

function Model({ src, view, yOffset, onReady }) {
  const { scene } = useGLTF(src)

  // Centre the model and scale its largest side to a fixed size, exactly like
  // the Taylor's viewer, so any stockpile model frames the same way.
  const fitted = useMemo(() => {
    const root = scene.clone(true)
    const box = new THREE.Box3().setFromObject(root)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)
    root.position.sub(center)
    const maxDim = Math.max(size.x, size.y, size.z)
    const s = maxDim > 0 ? 4.2 / maxDim : 1
    const g = new THREE.Group()
    g.add(root)
    g.scale.setScalar(s)
    return g
  }, [scene])

  useEffect(() => { onReady?.() }, [fitted, onReady])

  const rotY = ((view?.rotationY ?? 0) * Math.PI) / 180
  return (
    <group position={[0, yOffset, 0]} rotation={[0, rotY, 0]} scale={view?.scale ?? 1}>
      <primitive object={fitted} />
    </group>
  )
}
