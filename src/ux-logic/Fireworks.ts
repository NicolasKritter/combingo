interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  ttl: number
  size: number
  color: string
  trail: boolean
  rocket?: { tx: number, ty: number, power: number }
}

interface Style {
  colors: string[]
  particles: number
  speed: number
  gravity: number
  duration: number
  shape: string
}

export default class Fireworks {
  private canvas = document.createElement('canvas')
  private ctx = this.canvas.getContext('2d')!
  private particles: Particle[] = []
  private frame = 0
  private last = 0

  constructor() {
    this.canvas.className = 'fireworks-canvas'
    document.body.append(this.canvas)
    window.addEventListener('resize', () => this.resize())
    this.resize()
  }

  burst(x: number, y: number, power = 1) {
    const s = this.style()
    const count = Math.round(s.particles * power)
    const color = this.pick(s.colors)
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3
      const speed = s.speed * (0.35 + Math.random() * 0.65) * Math.sqrt(power)
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        ttl: s.duration * (0.6 + Math.random() * 0.4),
        size: 2 + Math.random() * 2.5,
        color: Math.random() < 0.7 ? color : this.pick(s.colors),
        trail: true
      })
    }
    this.start()
  }

  launch(x: number, targetY: number, power = 1, delay = 0) {
    setTimeout(() => {
      const s = this.style()
      this.particles.push({
        x, y: window.innerHeight,
        vx: (Math.random() - 0.5) * 60,
        vy: -Math.sqrt(2 * s.gravity * (window.innerHeight - targetY)),
        life: 0, ttl: Infinity, size: 3,
        color: this.pick(s.colors), trail: true,
        rocket: { tx: x, ty: targetY, power }
      })
      this.start()
    }, delay)
  }

  celebrate(power: number, waves: number, interval: number) {
    for (let i = 0; i < waves; i++) {
      this.launch(
        window.innerWidth * (0.15 + Math.random() * 0.7),
        window.innerHeight * (0.12 + Math.random() * 0.35),
        power,
        i * interval
      )
    }
  }

  clear() {
    this.particles = []
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
  }

  private style(): Style {
    const css = getComputedStyle(document.documentElement)
    const read = (name: string) => css.getPropertyValue(name).trim()
    return {
      colors: [1, 2, 3, 4].map(n => read(`--firework-color-${n}`)).filter(Boolean),
      particles: parseFloat(read('--firework-particles')),
      speed: parseFloat(read('--firework-speed')),
      gravity: parseFloat(read('--firework-gravity')),
      duration: parseFloat(read('--firework-duration')),
      shape: read('--firework-shape')
    }
  }

  private pick(list: string[]) {
    return list[Math.floor(Math.random() * list.length)]
  }

  private resize() {
    const dpr = window.devicePixelRatio || 1
    this.canvas.width = window.innerWidth * dpr
    this.canvas.height = window.innerHeight * dpr
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  private start() {
    if (this.frame) return
    this.last = performance.now()
    this.frame = requestAnimationFrame(t => this.tick(t))
  }

  private tick(now: number) {
    const dt = Math.min((now - this.last) / 1000, 0.05)
    this.last = now
    const { gravity, shape } = this.style()
    const ctx = this.ctx
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

    const spawned: Particle[] = []
    this.particles = this.particles.filter((p) => {
      p.life += dt * 1000
      p.vy += gravity * dt
      p.vx *= p.rocket ? 1 : 0.985
      p.x += p.vx * dt
      p.y += p.vy * dt

      if (p.rocket && p.vy >= 0) {
        this.explode(p, spawned)
        return false
      }
      if (p.life > p.ttl) return false

      const alpha = p.rocket ? 1 : 1 - p.life / p.ttl
      ctx.globalAlpha = alpha
      ctx.fillStyle = p.color
      if (p.trail && !p.rocket) {
        ctx.globalAlpha = alpha * 0.35
        this.draw(p.x - p.vx * dt * 2, p.y - p.vy * dt * 2, p.size * 0.8, shape)
        ctx.globalAlpha = alpha
      }
      this.draw(p.x, p.y, p.size * (p.rocket ? 1 : 0.5 + alpha / 2), shape)
      return true
    })
    this.particles.push(...spawned)
    ctx.globalAlpha = 1

    this.frame = this.particles.length ? requestAnimationFrame(t => this.tick(t)) : 0
  }

  private explode(p: Particle, out: Particle[]) {
    const before = this.particles.length
    this.burst(p.x, p.y, p.rocket!.power)
    out.push(...this.particles.splice(before))
  }

  private draw(x: number, y: number, size: number, shape: string) {
    const ctx = this.ctx
    ctx.beginPath()
    if (shape === 'square') {
      ctx.rect(x - size, y - size, size * 2, size * 2)
    } else if (shape === 'star') {
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? size * 0.45 : size * 1.6
        const a = (i / 8) * Math.PI * 2
        ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
      }
      ctx.closePath()
    } else {
      ctx.arc(x, y, size, 0, Math.PI * 2)
    }
    ctx.fill()
  }
}
