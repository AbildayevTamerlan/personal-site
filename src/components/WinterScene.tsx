import { useEffect, useRef } from 'react'
import { useSnow } from '../lib/motion'

/* ---------- Trans-Ili Alatau silhouette (original drawing, viewBox 2400 × 400) ----------
   Each copy is scaled by the scene's height ("meet"), so the peaks are never cropped; copies are
   repeated, mirrored, across wide screens, and phones see the central massif. */

type Pt = [number, number]

const W = 2400
const H = 400

/** Distant moonlit range with a dominant massif (in the spirit of Talgar) right of centre. */
const BACK: Pt[] = [
  [0, 250], [70, 232], [120, 240], [190, 200], [240, 214], [300, 176], [345, 190], [400, 150], [440, 168],
  [500, 132], [545, 152], [600, 120], [640, 140], [700, 168], [760, 150], [810, 172], [870, 134], [910, 150],
  [970, 104], [1010, 124], [1060, 92], [1100, 112], [1150, 78], [1185, 96], [1230, 64], [1270, 84],
  [1320, 46], [1350, 58], [1385, 36], [1420, 64], [1470, 88], [1510, 72], [1560, 98], [1610, 118],
  [1660, 96], [1700, 116], [1760, 140], [1810, 124], [1860, 150], [1920, 136], [1970, 166], [2030, 150],
  [2090, 180], [2150, 168], [2210, 196], [2270, 186], [2340, 214], [2400, 206],
]

/** Nearer foothills, darker, no snow. */
const MID: Pt[] = [
  [0, 300], [80, 282], [150, 294], [230, 262], [300, 278], [380, 250], [450, 270], [530, 244], [600, 266],
  [680, 238], [750, 258], [830, 230], [900, 252], [980, 226], [1050, 248], [1130, 218], [1200, 242],
  [1280, 222], [1350, 246], [1430, 214], [1500, 238], [1580, 224], [1660, 250], [1740, 228], [1820, 254],
  [1900, 236], [1980, 262], [2060, 244], [2140, 270], [2220, 252], [2300, 276], [2400, 262],
]

/** Closed ridge shape. Its sides and base lie 4 units outside the viewBox (clipped by the svg), so the
 *  outline is stroked only along the skyline and neighbouring copies show no vertical seam. */
const ridgePath = (pts: Pt[]) => {
  const first = pts[0][1]
  const last = pts[pts.length - 1][1]
  return `M-4 ${H + 4} L-4 ${first} L${pts.map(([x, y]) => `${x} ${y}`).join(' L')} L${W + 4} ${last} L${W + 4} ${H + 4} Z`
}

/** Snow caps on every peak above y = 150; higher peaks carry deeper snow with a jagged lower edge. */
function snowCaps(pts: Pt[]): string[] {
  const caps: string[] = []
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i]
    const [lx, ly] = pts[i - 1]
    const [rx, ry] = pts[i + 1]
    if (py > 150 || py > ly || py > ry) continue
    const depth = 0.34 + ((150 - py) / 150) * 0.36
    const at = (x0: number, y0: number, t: number): Pt => [px + (x0 - px) * t, py + (y0 - py) * t]
    const l = at(lx, ly, depth)
    const r = at(rx, ry, depth)
    // Jagged lower edge: five points between the two slope ends, alternately higher and lower.
    const edge: Pt[] = [0.2, 0.4, 0.6, 0.8].map((f, k) => {
      const x = r[0] + (l[0] - r[0]) * f
      const y = r[1] + (l[1] - r[1]) * f + (k % 2 === 0 ? -6 : 5) * (depth / 0.7)
      return [x, y]
    })
    const pts2 = [[px, py], r, ...edge, l] as Pt[]
    caps.push(`M${pts2.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} Z`)
  }
  return caps
}

const FRONT =
  'M0 400 L0 330 Q150 312 300 324 T600 320 T900 330 T1200 318 T1500 328 T1800 320 T2100 330 T2400 324 L2400 400 Z'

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
  const rows = [342, 354, 366, 379, 392]
  const lights: Light[] = []
  for (const [i, rowY] of rows.entries()) {
    let x = rand() * 30
    while (x < W) {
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

/**
 * One copy of the range, scaled by its height so the peaks are never cropped. Odd copies are
 * mirrored, so neighbouring copies meet seamlessly (each edge meets its own mirror image).
 * "lights" draws only the low foreground with the city lights (bottom quarter of the drawing),
 * for viewports too short for ridges (D-6).
 */
function MountainRange({
  variant,
  mirrored,
  withLights,
  gradientId,
}: {
  variant: 'ridges' | 'lights'
  mirrored: boolean
  withLights: boolean
  gradientId: string
}) {
  const ridges = variant === 'ridges'
  return (
    <svg
      className="h-full w-auto shrink-0"
      viewBox={ridges ? `0 0 ${W} ${H}` : `0 ${LIGHTS_TOP} ${W} ${H - LIGHTS_TOP}`}
      preserveAspectRatio="xMidYMax meet"
      focusable="false"
      data-range={variant}
    >
      {ridges && (
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.05" stopColor="#2c4a7a" />
            <stop offset="0.6" stopColor="var(--color-ridge-back)" />
          </linearGradient>
        </defs>
      )}
      <g transform={mirrored ? `translate(${W} 0) scale(-1 1)` : undefined}>
        {ridges && (
          <>
            <path
              d={ridgePath(BACK)}
              fill={`url(#${gradientId})`}
              stroke="#cfe3f7"
              strokeOpacity="0.32"
              strokeWidth="1.3"
              vectorEffect="non-scaling-stroke"
            />
            <g fill="#e8f0f9" opacity="0.86">
              {snowCaps(BACK).map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
            <path
              d={ridgePath(MID)}
              fill="var(--color-ridge-mid)"
              stroke="#9cd3f5"
              strokeOpacity="0.14"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
        <path d={FRONT} fill="var(--color-ridge-front)" />
        {withLights && (
          <g fill="#f5b544">
            {LIGHTS.map((l, i) => (
              <rect
                key={i}
                x={l.x.toFixed(1)}
                y={l.y.toFixed(1)}
                width={l.w.toFixed(1)}
                height="3"
                rx="0.7"
                opacity={l.o.toFixed(2)}
                className={l.twinkle ? `light-twinkle light-delay-${l.twinkle}` : undefined}
              />
            ))}
          </g>
        )}
      </g>
    </svg>
  )
}

/** Top of the lights-only strip in drawing units: just above the foreground hills (y ≥ 312). */
const LIGHTS_TOP = 304

/**
 * The range is drawn at the scene's height (never cropped, so short screens still show peaks), and
 * repeated, mirrored, to fill any width: each copy is 6 × the scene height wide, so 7 copies cover
 * screens up to 42 × the scene height. Only the 3 central copies carry city lights.
 */
const COPIES = [-3, -2, -1, 0, 1, 2, 3]

function RangeRow({ variant }: { variant: 'ridges' | 'lights' }) {
  return (
    <div className="absolute inset-0 flex justify-center overflow-hidden">
      {COPIES.map((i) => (
        <MountainRange
          key={i}
          variant={variant}
          mirrored={i % 2 !== 0}
          withLights={Math.abs(i) <= 1}
          gradientId={`ridge-moonlit-${i + 3}`}
        />
      ))}
    </div>
  )
}

/**
 * Ridges when the scene is at least 72 px tall; otherwise (short viewports, where any ridge would
 * rise into the Home hero text) only a 36 px strip of foreground and city lights (D-6). The switch
 * is a CSS container query on the scene's own height (index.css).
 */
function Mountains() {
  return (
    <>
      <div className="scene-ridges absolute inset-0">
        <RangeRow variant="ridges" />
      </div>
      <div className="scene-lights absolute inset-x-0 bottom-0 h-9">
        <RangeRow variant="lights" />
      </div>
    </>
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

/** About 30 drawn frames per second, whatever the display refresh rate (60–120 Hz). */
const FRAME_MS = 1000 / 30

/** Fewer flakes on small screens: phones get half the work of a desktop. */
const flakeCount = (width: number) => (width < 640 ? 28 : width < 1024 ? 42 : 60)

const newFlake = (width: number, height: number): Flake => ({
  x: Math.random() * width,
  y: Math.random() * height,
  r: 0.8 + Math.random() * 2.2,
  speed: 0.35 + Math.random() * 0.85,
  phase: Math.random() * Math.PI * 2,
  sway: 0.25 + Math.random() * 0.55,
  alpha: 0.35 + Math.random() * 0.5,
})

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

    const flakes: Flake[] = Array.from({ length: flakeCount(width) }, () => newFlake(width, height))
    const fitFlakes = () => {
      const target = flakeCount(width)
      while (flakes.length < target) flakes.push(newFlake(width, height))
      flakes.length = target
    }

    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (now - last < FRAME_MS - 1) return // skip display frames between 30 fps draws
      // Movement is scaled by elapsed time, so the snow falls at the same speed at any frame rate.
      const dt = Math.min(100, now - last) / 16.67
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
      fitFlakes()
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

/* ---------- Moon: original drawing, decorative ---------- */

function Moon() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 200 200" className="moon">
      <defs>
        <radialGradient id="moon-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.38" stopColor="#dbe7f6" stopOpacity="0.34" />
          <stop offset="0.55" stopColor="#c6d8ef" stopOpacity="0.12" />
          <stop offset="1" stopColor="#c6d8ef" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="moon-face" cx="0.36" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#fdfaf1" />
          <stop offset="0.55" stopColor="#efeadc" />
          <stop offset="1" stopColor="#cfd6e1" />
        </radialGradient>
        <radialGradient id="moon-shade" cx="0.78" cy="0.8" r="0.7">
          <stop offset="0" stopColor="#0b1630" stopOpacity="0.34" />
          <stop offset="1" stopColor="#0b1630" stopOpacity="0" />
        </radialGradient>
        <clipPath id="moon-disc">
          <circle cx="100" cy="100" r="40" />
        </clipPath>
      </defs>
      <circle cx="100" cy="100" r="100" fill="url(#moon-glow)" />
      <circle cx="100" cy="100" r="40" fill="url(#moon-face)" />
      <g clipPath="url(#moon-disc)">
        <g fill="#b9c3d1" opacity="0.38">
          <ellipse cx="86" cy="86" rx="11" ry="8" />
          <ellipse cx="111" cy="80" rx="7" ry="5.5" />
          <ellipse cx="104" cy="106" rx="13" ry="9" />
          <ellipse cx="80" cy="110" rx="6" ry="5" />
          <ellipse cx="122" cy="98" rx="4.5" ry="4" />
        </g>
        <g fill="none" stroke="#aab5c5" strokeOpacity="0.5" strokeWidth="0.9">
          <circle cx="94" cy="126" r="3.2" />
          <circle cx="120" cy="118" r="2.2" />
          <circle cx="76" cy="94" r="1.8" />
        </g>
        <circle cx="100" cy="100" r="40" fill="url(#moon-shade)" />
      </g>
    </svg>
  )
}

export function WinterScene() {
  const { enabled } = useSnow()
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(90%_22%_at_50%_100%,rgba(245,181,68,0.10)_0%,rgba(34,64,124,0.30)_45%,transparent_100%)]"
      />
      <Moon />
      <div aria-hidden="true" className="scene pointer-events-none fixed inset-x-0 bottom-0 z-0 h-[var(--scene-h)]">
        <Mountains />
      </div>
      <SnowCanvas active={enabled} />
    </>
  )
}
