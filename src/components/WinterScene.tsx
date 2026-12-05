import { useEffect, useRef } from 'react'
import { useSnow } from '../lib/motion'

/* ---------- Trans-Ili Alatau silhouette (original drawing, viewBox 1600 × 300) ---------- */

type Pt = [number, number]

const BACK: Pt[] = [
  [0, 150], [60, 138], [110, 120], [150, 128], [205, 92], [240, 104], [285, 72], [320, 86], [360, 64],
  [395, 80], [440, 58], [470, 74], [520, 96], [570, 82], [620, 100], [680, 76], [720, 88], [770, 52],
  [800, 66], [840, 42], [870, 60], [910, 78], [960, 70], [1010, 92], [1060, 74], [1100, 86], [1150, 58],
  [1185, 72], [1230, 48], [1270, 66], [1320, 90], [1380, 80], [1430, 102], [1490, 96], [1540, 118], [1600, 112],
]

const MID: Pt[] = [
  [0, 196], [70, 180], [130, 194], [190, 166], [250, 182], [320, 156], [380, 176], [450, 162], [520, 186],
  [600, 170], [660, 184], [740, 160], [810, 178], [880, 168], [960, 190], [1040, 172], [1110, 186],
  [1190, 158], [1260, 176], [1340, 166], [1420, 188], [1500, 174], [1600, 188],
]

const ridgePath = (pts: Pt[]) => `M0 300 L${pts.map(([x, y]) => `${x} ${y}`).join(' L')} L1600 300 Z`

/** Snow caps for every back-ridge peak higher than y = 76: a jagged band down both slopes. */
function snowCaps(pts: Pt[]): string[] {
  const caps: string[] = []
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i]
    const [lx, ly] = pts[i - 1]
    const [rx, ry] = pts[i + 1]
    if (py > 76 || py > ly || py > ry) continue
    const depth = 0.42
    const l: Pt = [px + (lx - px) * depth, py + (ly - py) * depth]
    const r: Pt = [px + (rx - px) * depth, py + (ry - py) * depth]
    const midY = (l[1] + r[1]) / 2
    caps.push(
      `M${px} ${py} L${r[0].toFixed(1)} ${r[1].toFixed(1)} L${(px + (r[0] - px) * 0.55).toFixed(1)} ${(midY - 1).toFixed(1)} ` +
        `L${(px + 2).toFixed(1)} ${(midY + 3).toFixed(1)} L${(px - (px - l[0]) * 0.4).toFixed(1)} ${(midY - 2).toFixed(1)} ` +
        `L${l[0].toFixed(1)} ${l[1].toFixed(1)} Z`,
    )
  }
  return caps
}

const FRONT =
  'M0 300 L0 238 Q120 224 240 233 T480 231 T720 238 T960 229 T1200 237 T1440 231 T1600 235 L1600 300 Z'

/* Deterministic pseudo-random city lights at the foot of the mountains. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Light {
  x: number
  y: number
  w: number
  o: number
  twinkle: number // 0 = steady, 1..4 = twinkle class variant
}

const LIGHTS: Light[] = (() => {
  const rand = mulberry32(126)
  const rows = [250, 259, 268, 278, 289]
  const lights: Light[] = []
  for (const [i, rowY] of rows.entries()) {
    let x = rand() * 30
    while (x < 1600) {
      // Denser towards the lower rows, like a city spreading below the foothills.
      x += 14 + rand() * (70 - i * 11)
      if (rand() < 0.18) continue
      lights.push({
        x,
        y: rowY + (rand() - 0.5) * 4,
        w: 2.4 + rand() * 2.6,
        o: 0.5 + rand() * 0.5,
        twinkle: rand() < 0.16 ? 1 + Math.floor(rand() * 4) : 0,
      })
    }
  }
  return lights
})()

function Mountains() {
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox="0 0 1600 300"
      preserveAspectRatio="xMidYMax slice"
      focusable="false"
    >
      <path
        d={ridgePath(BACK)}
        fill="var(--color-ridge-back)"
        stroke="#9cd3f5"
        strokeOpacity="0.16"
        strokeWidth="1.2"
        vectorEffect="non-scaling-stroke"
      />
      <g fill="#dbe8f5" opacity="0.42">
        {snowCaps(BACK).map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <path d={ridgePath(MID)} fill="var(--color-ridge-mid)" />
      <path d={FRONT} fill="var(--color-ridge-front)" />
      <g fill="#f5b544">
        {LIGHTS.map((l, i) => (
          <rect
            key={i}
            x={l.x.toFixed(1)}
            y={l.y.toFixed(1)}
            width={l.w.toFixed(1)}
            height="2.6"
            rx="0.6"
            opacity={l.o.toFixed(2)}
            className={l.twinkle ? `light-twinkle light-delay-${l.twinkle}` : undefined}
          />
        ))}
      </g>
    </svg>
  )
}

/* ---------- Falling snow: one canvas, about 60 flakes ---------- */

interface Flake {
  x: number
  y: number
  r: number
  speed: number
  phase: number
  sway: number
  alpha: number
}

function SnowCanvas({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let width = 0
    let height = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    if (!active) {
      ctx.clearRect(0, 0, width, height)
      return
    }

    const flakes: Flake[] = Array.from({ length: 60 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + Math.random() * 2.2,
      speed: 0.35 + Math.random() * 0.85,
      phase: Math.random() * Math.PI * 2,
      sway: 0.25 + Math.random() * 0.55,
      alpha: 0.35 + Math.random() * 0.5,
    }))

    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(50, now - last) / 16.67
      last = now
      ctx.clearRect(0, 0, width, height)
      for (const f of flakes) {
        f.y += f.speed * dt
        f.phase += 0.012 * dt
        f.x += Math.sin(f.phase) * f.sway * 0.6 * dt
        if (f.y > height + 6) {
          f.y = -6
          f.x = Math.random() * width
        }
        if (f.x > width + 6) f.x = -6
        else if (f.x < -6) f.x = width + 6
        ctx.globalAlpha = f.alpha
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(frame)
    }
    ctx.fillStyle = '#f4f8fc'

    const start = () => {
      if (raf) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }
    const onVisibility = () => (document.hidden ? stop() : start())
    const onResize = () => {
      resize()
      ctx.fillStyle = '#f4f8fc'
    }

    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)
    if (!document.hidden) start()
    return () => {
      stop()
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
      ctx.clearRect(0, 0, width, height)
    }
  }, [active])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] h-full w-full" />
}

export function WinterScene() {
  const { enabled } = useSnow()
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(110%_42%_at_50%_100%,#22407c_0%,rgba(34,64,124,0.4)_40%,transparent_72%)]"
      />
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 bottom-0 z-0 h-[var(--scene-h)]">
        <Mountains />
      </div>
      <SnowCanvas active={enabled} />
    </>
  )
}
