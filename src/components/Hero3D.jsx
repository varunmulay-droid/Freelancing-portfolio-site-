import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const vert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`

// Flowing neon aurora driven by the mouse + time.
const frag = `
precision highp float;
varying vec2 vUv;
uniform float uTime; uniform vec2 uMouse; uniform vec2 uRes;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.0; a*=0.5; } return v; }
void main(){
  vec2 uv = vUv; vec2 p = (uv - 0.5) * vec2(uRes.x/uRes.y, 1.0);
  vec2 m = (uMouse - 0.5) * vec2(uRes.x/uRes.y, 1.0);
  float t = uTime * 0.08;
  vec2 q = vec2(fbm(p*2.0 + t), fbm(p*2.0 + vec2(5.2,1.3) - t));
  float f = fbm(p*2.2 + 2.0*q + t);
  float d = smoothstep(0.9, 0.0, length(p - m*0.6));
  vec3 c1 = vec3(0.02,0.03,0.09), c2 = vec3(0.30,0.20,0.95), c3 = vec3(0.0,0.85,0.95), c4 = vec3(0.95,0.25,0.65);
  vec3 col = mix(c1, c2, clamp(f*1.6, 0.0, 1.0));
  col = mix(col, c3, clamp(q.x*q.y*2.2, 0.0, 1.0)*0.55);
  col = mix(col, c4, clamp(d*f, 0.0, 1.0)*0.5);
  float vign = smoothstep(1.25, 0.2, length(p));
  col *= 0.35 + 0.9*vign;
  gl_FragColor = vec4(col, 1.0);
}`

export default function Hero3D() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return // no WebGL: CSS gradient fallback shows
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100)
    camera.position.z = 5

    // Full-screen shader background
    const bgScene = new THREE.Scene()
    const bgCam = new THREE.Camera()
    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uRes: { value: new THREE.Vector2(1, 1) },
    }
    bgScene.add(
      new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, depthWrite: false }))
    )

    // Floating wireframe knot + particles
    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.1, 0.34, 220, 24),
      new THREE.MeshBasicMaterial({ color: 0x7c8cff, wireframe: true, transparent: true, opacity: 0.35 })
    )
    knot.position.set(2.2, 0.1, 0)
    scene.add(knot)

    const N = 700
    const pos = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 14
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x8ff3ff, size: 0.025, transparent: true, opacity: 0.8 }))
    scene.add(pts)

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    const onMove = (e) => {
      mouse.tx = e.clientX / window.innerWidth
      mouse.ty = 1 - e.clientY / window.innerHeight
    }
    window.addEventListener('pointermove', onMove)

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      uniforms.uRes.value.set(w, h)
      knot.position.x = w < 800 ? 0 : 2.2
      knot.scale.setScalar(w < 800 ? 0.7 : 1)
    }
    resize()
    window.addEventListener('resize', resize)

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const clock = new THREE.Clock()
    let raf
    const loop = () => {
      const t = clock.getElapsedTime()
      mouse.x += (mouse.tx - mouse.x) * 0.05
      mouse.y += (mouse.ty - mouse.y) * 0.05
      uniforms.uTime.value = reduce ? 0 : t
      uniforms.uMouse.value.set(mouse.x, mouse.y)
      if (!reduce) {
        knot.rotation.x = t * 0.25 + (mouse.y - 0.5) * 0.8
        knot.rotation.y = t * 0.35 + (mouse.x - 0.5) * 0.8
        pts.rotation.y = t * 0.02
      }
      renderer.autoClear = true
      renderer.render(bgScene, bgCam)
      renderer.autoClear = false
      renderer.render(scene, camera)
      raf = requestAnimationFrame(loop)
    }
    loop()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', resize)
      renderer.dispose()
      geo.dispose()
      el.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={ref} className="hero3d" aria-hidden="true" />
}
