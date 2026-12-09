import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { blobVert, blobFrag } from './glsl.js'
import Adaptive from './Adaptive.jsx'
import { motionState } from '../lib/motionState.js'

function Blob({ quality, reduced }) {
  const mesh = useRef()
  const viewport = useThree((s) => s.viewport)
  const smooth = useRef({ x: 0, y: 0 })
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2() },
      uAmp: { value: 1 },
    }),
    []
  )
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1, quality.detail), [quality.detail])
  useEffect(() => () => geo.dispose(), [geo])

  useFrame((state, dt) => {
    const m = mesh.current
    if (!m) return
    const t = reduced ? 4.2 : state.clock.elapsedTime
    const k = 1 - Math.exp(-dt * 3)
    if (!reduced) {
      smooth.current.x += (motionState.px - smooth.current.x) * k
      smooth.current.y += (motionState.py - smooth.current.y) * k
    }
    const { x, y } = smooth.current
    const p = motionState.heroP
    uniforms.uTime.value = t
    uniforms.uPointer.value.set(x, y)
    uniforms.uAmp.value = 1 + p * 0.7

    const wide = viewport.width / viewport.height > 1.05
    const base = wide ? Math.min(1.25, viewport.height * 0.36) : Math.min(0.9, viewport.width * 0.34)
    m.scale.setScalar(base * (1 - p * 0.3))
    m.position.set(
      (wide ? viewport.width * 0.24 : 0) + x * 0.08,
      (wide ? 0.05 : viewport.height * 0.2) + p * 1.4 + y * 0.06,
      0
    )
    m.rotation.y = t * 0.07 + x * 0.3 + p * 1.2
    m.rotation.x = -y * 0.2 + p * 0.5
  })

  return (
    <mesh ref={mesh} geometry={geo} frustumCulled={false}>
      <shaderMaterial vertexShader={blobVert} fragmentShader={blobFrag} uniforms={uniforms} />
    </mesh>
  )
}

export default function HeroScene({ quality, active, reduced, onReady, onFail }) {
  return (
    <Canvas
      dpr={quality.dpr}
      frameloop={reduced ? 'demand' : active ? 'always' : 'never'}
      camera={{ position: [0, 0, 5], fov: 36 }}
      gl={{ antialias: quality.tier === 'high', alpha: true, powerPreference: 'high-performance' }}
      flat
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0)
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          onFail?.()
        })
        onReady?.()
      }}
    >
      <Blob quality={quality} reduced={reduced} />
      {!reduced && <Adaptive range={quality.dpr} />}
    </Canvas>
  )
}
