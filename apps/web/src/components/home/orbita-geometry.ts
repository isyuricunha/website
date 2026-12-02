type Point = [number, number, number]

const orbitaColors = [
  [122, 137, 255],
  [68, 218, 176],
  [255, 158, 91]
] as const

const tau = Math.PI * 2
const columns = 96
const rows = 21

function point(scene: number, u: number, v: number): Point {
  const cos = Math.cos
  const sin = Math.sin
  if (scene === 1) {
    const a = 2 + 0.6 * cos(3 * u)
    const r = 0.28 + 0.04 * cos(6 * u)
    return [
      (a + r * cos(v)) * cos(2 * u),
      (a + r * cos(v)) * sin(2 * u),
      0.7 * sin(3 * u) + r * sin(v)
    ]
  }
  const a = scene === 2 ? 1.65 + 0.22 * cos(4 * u) : 1.51 + 0.47 * cos(3 * u)
  const r = scene === 2 ? 0.54 : 0.47 + 0.14 * sin(3 * u)
  const z = scene === 2 ? 0.55 * sin(4 * u) + 0.78 * sin(v) : 0.83 * sin(3 * u) + r * sin(v)
  return [(a + r * cos(v)) * cos(u), (a + r * cos(v)) * sin(u), z]
}

const meshes = orbitaColors.map((_, scene) =>
  Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, col) =>
      point(scene, (col / columns) * tau, (row / rows) * tau)
    )
  )
)

export function startOrbita(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  let from = 0
  let target = 0
  let progress = 1
  let angle = 0
  let width = 0
  let height = 0
  let x = 0
  let y = 0
  let goalX = 0
  let goalY = 0
  let previous = 0
  let frame = 0
  let paused = true
  let visible = true

  function paint() {
    if (!ctx || !width || !height) return
    const t = 1 - (1 - progress) ** 3
    const compact = width < 560
    const scale = Math.min(width * (compact ? 0.177 : 0.169), height * 0.201)
    const ox = width * (compact ? 0.5 : 0.565)
    const oy = height * 0.5
    const color = orbitaColors[target] ?? orbitaColors[0]
    const oldColor = orbitaColors[from] ?? orbitaColors[0]
    const shade = color
      .map((c, i) => Math.round((oldColor[i] ?? c) + (c - (oldColor[i] ?? c)) * t))
      .join(',')
    const a = angle + 0.24 + x * 0.27
    const b = -0.66 + y * 0.28
    const ca = Math.cos(a)
    const sa = Math.sin(a)
    const cb = Math.cos(b)
    const sb = Math.sin(b)
    const grid = (meshes[target] ?? []).map((row, j) =>
      row.map((p, i): Point => {
        const o = meshes[from]?.[j]?.[i] ?? p
        const xx = o[0] + (p[0] - o[0]) * t
        const yy = o[1] + (p[1] - o[1]) * t
        const zz = o[2] + (p[2] - o[2]) * t
        const rx = xx * ca - yy * sa
        const ry = xx * sa + yy * ca
        const rz = ry * sb + zz * cb
        const perspective = 5.2 / (5.2 - rz)
        return [ox + rx * perspective * scale, oy + (ry * cb - zz * sb) * perspective * scale, rz]
      })
    )
    ctx.clearRect(0, 0, width, height)
    const buckets = Array.from({ length: 12 }, () => new Path2D())
    const edge = (p: Point, q: Point, weight: number) => {
      const depth = Math.max(0, Math.min(1, ((p[2] + q[2]) * 0.5 + 1.8) / 3.6))
      const path = buckets[Math.round(Math.min(1, (0.13 + 0.64 * depth) * weight) * 11)]
      path?.moveTo(p[0], p[1])
      path?.lineTo(q[0], q[1])
    }
    for (const [j, row] of grid.entries()) {
      for (const [i, p] of row.entries()) {
        const next = row[(i + 1) % columns]
        if (next) edge(p, next, j % 7 === 0 ? 1.4 : 1)
        const cross = grid[(j + 1) % rows]?.[i]
        if (cross && i % 3 === 0) edge(p, cross, 0.74)
      }
    }
    ctx.lineWidth = 0.82
    for (const [i, path] of buckets.entries()) {
      ctx.strokeStyle = `rgba(${shade},${i / 11})`
      ctx.stroke(path)
    }
    ctx.fillStyle = `rgba(${shade},.64)`
    for (let i = 0; i < 34; i++) {
      const spin = i * 2.39996
      const distance = (2.16 + (i % 7) * 0.146) * scale
      const starX = ox + Math.cos(spin) * distance
      const starY = oy + Math.sin(spin) * distance * 0.86
      if (starX < 8 || starX > width - 8 || starY < 8 || starY > height - 8) continue
      ctx.beginPath()
      ctx.arc(starX, starY, i % 7 === 0 ? 1.35 : 0.7, 0, tau)
      ctx.fill()
    }
  }

  function loop(ms: number) {
    frame = 0
    if (paused || !visible || document.hidden) return
    if (!previous || ms - previous >= 31) {
      const dt = previous ? Math.min(ms - previous, 64) : 16
      previous = ms
      angle += dt * 0.00021
      progress = Math.min(1, progress + dt / 570)
      x += (goalX - x) * 0.07
      y += (goalY - y) * 0.07
      paint()
    }
    frame = requestAnimationFrame(loop)
  }

  function sync() {
    if (paused || !visible || document.hidden) {
      cancelAnimationFrame(frame)
      frame = 0
    } else if (!frame) {
      previous = 0
      frame = requestAnimationFrame(loop)
    }
  }
  const size = new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio || 1, 1.7)
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    paint()
  })
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    sync()
  })
  size.observe(canvas)
  visibility.observe(canvas)
  document.addEventListener('visibilitychange', sync)
  return {
    scene(next: number, freeze: boolean) {
      if (next !== target) {
        from = target
        target = next
        progress = freeze || !visible ? 1 : 0
      }
      paused = freeze
      if (freeze) {
        progress = 1
        x = y = goalX = goalY = 0
      }
      paint()
      sync()
    },
    pointer(nextX: number, nextY: number) {
      goalX = nextX
      goalY = nextY
    },
    dispose() {
      cancelAnimationFrame(frame)
      size.disconnect()
      visibility.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }
}
