import { hueFrom } from '../store.js'

export default function Avatar({ name = '?', photo, size = 120 }) {
  const initials = name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  const h = hueFrom(name)
  return (
    <div className="avatar" style={{ width: size, height: size }}>
      {photo ? (
        <img src={photo} alt={name} />
      ) : (
        <span style={{ background: `linear-gradient(135deg, hsl(${h} 80% 55%), hsl(${(h + 60) % 360} 80% 45%))`, fontSize: size / 3 }}>
          {initials}
        </span>
      )}
    </div>
  )
}
