import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'

// Watches real frame times and steps the pixel ratio down (or back up)
// so slow GPUs stay smooth without a hard device whitelist.
export default function Adaptive({ range }) {
  const setDpr = useThree((s) => s.setDpr)
  const acc = useRef({ n: 0, sum: 0, cur: Math.min(window.devicePixelRatio || 1, range[1]) })
  useFrame((_, dt) => {
    const a = acc.current
    a.sum += Math.min(dt, 0.25)
    a.n++
    if (a.n < 90) return
    const avg = a.sum / a.n
    a.n = 0
    a.sum = 0
    if (avg > 1 / 40 && a.cur > range[0]) {
      a.cur = Math.max(range[0], a.cur - 0.25)
      setDpr(a.cur)
    } else if (avg < 1 / 58 && a.cur < Math.min(window.devicePixelRatio || 1, range[1])) {
      a.cur = Math.min(range[1], a.cur + 0.25)
      setDpr(a.cur)
    }
  })
  return null
}
