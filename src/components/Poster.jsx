import { useEffect, useRef } from 'react'
import { drawPoster } from '../lib/posters.js'

// 2D version of a project visual: uploaded image, or the procedural poster.
// Used on mobile / reduced-motion and as the no-WebGL fallback.
export default function Poster({ project, index, total, className = '', width = 1024 }) {
  const ref = useRef(null)
  useEffect(() => {
    if (project.image || !ref.current) return
    drawPoster(ref.current, project, index, total, width)
  }, [project, index, total, width])

  if (project.image) {
    return <img src={project.image} alt={project.title} loading="lazy" className={'object-cover ' + className} />
  }
  return (
    <canvas
      ref={ref}
      width={width}
      height={Math.round(width * 0.8)}
      role="img"
      aria-label={`${project.title} — project visual`}
      className={'object-cover ' + className}
    />
  )
}
