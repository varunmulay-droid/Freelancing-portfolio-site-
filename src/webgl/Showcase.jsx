import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { planeVert, planeFrag } from './glsl.js'
import Adaptive from './Adaptive.jsx'
import { drawPoster } from '../lib/posters.js'

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

// Builds one texture per project: the uploaded image if present,
// otherwise the procedural poster. Sized per quality tier.
async function buildTexture(project, i, total, size, maxAniso) {
  let source
  if (project.image) {
    try { source = await loadImage(project.image) } catch { /* fall through to poster */ }
  }
  if (!source) {
    source = document.createElement('canvas')
    await drawPoster(source, project, i, total, size)
  }
  const tex = new THREE.Texture(source)
  tex.anisotropy = Math.min(4, maxAniso)
  tex.needsUpdate = true
  return tex
}

function Plane({ projects, posRef, ptr, quality }) {
  const size = useThree((s) => s.size)
  const gl = useThree((s) => s.gl)
  const invalidate = useThree((s) => s.invalidate)
  const [textures, setTextures] = useState([])

  const blank = useMemo(() => {
    const t = new THREE.DataTexture(new Uint8Array([10, 11, 13, 255]), 1, 1)
    t.needsUpdate = true
    return t
  }, [])

  const uniforms = useMemo(
    () => ({
      uA: { value: blank },
      uB: { value: blank },
      uAspA: { value: 1.25 },
      uAspB: { value: 1.25 },
      uMix: { value: 0 },
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uHover: { value: 0 },
    }),
    [blank]
  )

  useEffect(() => {
    let cancelled = false
    const made = []
    const aniso = gl.capabilities.getMaxAnisotropy()
    Promise.all(projects.map((p, i) => buildTexture(p, i, projects.length, quality.texSize, aniso))).then((arr) => {
      if (cancelled) { arr.forEach((t) => t.dispose()); return }
      made.push(...arr)
      setTextures(arr)
      invalidate()
    })
    return () => {
      cancelled = true
      made.forEach((t) => t.dispose())
    }
  }, [projects, quality.texSize, gl, invalidate])

  const smooth = useRef(0)
  const hover = useRef(0)
  const px = useRef(0.5)
  const py = useRef(0.5)

  useFrame((state, dt) => {
    const u = uniforms
    u.uRes.value.set(size.width, size.height)
    u.uTime.value = state.clock.elapsedTime
    smooth.current += (posRef.current - smooth.current) * (1 - Math.exp(-dt * 6))
    const pos = Math.max(0, Math.min(projects.length - 1, smooth.current))
    const iA = Math.floor(pos)
    const iB = Math.min(iA + 1, projects.length - 1)
    const f = pos - iA
    // hold each project, then transition across the middle of the scroll span
    u.uMix.value = THREE.MathUtils.smoothstep(f, 0.35, 0.65)

    const k = 1 - Math.exp(-dt * 8)
    hover.current += (ptr.current.h - hover.current) * k
    px.current += (ptr.current.x - px.current) * k
    py.current += (ptr.current.y - py.current) * k
    u.uHover.value = hover.current
    u.uPointer.value.set(px.current, py.current)

    if (textures.length) {
      const a = textures[iA], b = textures[iB]
      if (a && b) {
        u.uA.value = a
        u.uB.value = b
        const ia = a.image, ib = b.image
        u.uAspA.value = (ia.naturalWidth || ia.width) / (ia.naturalHeight || ia.height)
        u.uAspB.value = (ib.naturalWidth || ib.width) / (ib.naturalHeight || ib.height)
      }
    }
  })

  return (
    <mesh scale={[size.width, size.height, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial vertexShader={planeVert} fragmentShader={planeFrag} uniforms={uniforms} />
    </mesh>
  )
}

export default function Showcase({ projects, posRef, ptr, quality, active, onLost }) {
  return (
    <Canvas
      orthographic
      dpr={quality.dpr}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 10], zoom: 1, near: 0.1, far: 100 }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      flat
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          onLost?.()
        })
      }}
    >
      <Plane projects={projects} posRef={posRef} ptr={ptr} quality={quality} />
      <Adaptive range={quality.dpr} />
    </Canvas>
  )
}
