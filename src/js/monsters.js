const TAU = Math.PI * 2
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const lerp = (a, b, k) => a + (b - a) * k
const ease = (dt, k) => 1 - Math.exp(-dt * k)
const turn = (from, to) => { let d = (to - from) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d }
const tone = (h, s, l, a = 1) => `hsla(${h},${s * 100}%,${l * 100}%,${a})`
const noise = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s) }
const SHINE = '#f4e3b0'
const HOT = [238, 74, 54]
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k)))})`
const flashing = () => 0

class Pen {
  constructor(c, ink, hole, shine = SHINE) { this.c = c; this.ink = ink; this.hole = hole; this.shine = shine }
  path(p, closed) {
    const c = this.c
    const n = p.length
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    c.beginPath()
    if (closed) {
      c.moveTo(...mid(p[n - 1], p[0]))
      for (let i = 0; i < n; i++) c.quadraticCurveTo(...p[i], ...mid(p[i], p[(i + 1) % n]))
      c.closePath()
      return
    }
    c.moveTo(...p[0])
    for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(...p[i], ...mid(p[i], p[i + 1]))
    c.lineTo(...p[n - 1])
  }
  poly(p, color, lit) {
    this.c.beginPath()
    p.forEach(q => this.c.lineTo(...q))
    this.c.closePath()
    this.c.fillStyle = this.ink ? lit && this.lit || this.ink : color
    this.c.fill()
  }
  fill(p, color) { this.path(p, true); this.c.fillStyle = this.ink || color; this.c.fill() }
  fade(p, heat = 0) {
    if (!this.ink || !this.tint) return null
    const [a, b] = [p[0], p[p.length - 1]]
    const d = Math.max(...p.map(q => Math.hypot(q[0] - a[0], q[1] - a[1]))) || 1
    const g = this.c.createRadialGradient(...a, 0, ...a, d)
    g.addColorStop(0, this.ink); g.addColorStop(.35, this.ink); g.addColorStop(1, `rgb(${this.tint.map((v, i) => Math.round(lerp(v, HOT[i], heat)))})`)
    return g
  }
  grade(a, b, tones) {
    if (this.ink) return this.ink
    const g = this.c.createLinearGradient(...a, ...b)
    tones.forEach((q, i) => g.addColorStop(i / (tones.length - 1), q))
    return g
  }
  line(p, color, w, always) {
    if (this.ink && !always) return
    this.path(p, false)
    this.c.strokeStyle = this.ink || color
    this.c.lineWidth = w
    this.c.lineCap = this.c.lineJoin = 'round'
    this.c.stroke()
  }
  dot(x, y, r, color) { if (this.ink) return; this.c.beginPath(); this.c.arc(x, y, r, 0, TAU); this.c.fillStyle = color; this.c.fill() }
  eye(x, y, r, iris, pupil) {
    const c = this.c
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = this.ink ? this.shine : iris; c.fill()
    if (this.ink) return
    c.beginPath(); c.arc(x + r * .1, y, r * .56, 0, TAU); c.fillStyle = pupil || '#0d1116'; c.fill()
  }
  ribbon(p, width, color, lit) {
    const plain = this.ink
    if (plain && lit) this.ink = lit
    const [l, r] = [[], []]
    const n = p.length - 1
    for (let i = 0; i <= n; i++) {
      const [a, b] = [p[Math.max(0, i - 1)], p[Math.min(n, i + 1)]]
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      const w = width(i / n)
      const [nx, ny] = [-(b[1] - a[1]) / d * w, (b[0] - a[0]) / d * w]
      l.push([p[i][0] + nx, p[i][1] + ny])
      r.push([p[i][0] - nx, p[i][1] - ny])
    }
    this.fill([...l, ...r.reverse()], color)
    this.ink = plain
  }
}

class Chain {
  constructor(n, length) { this.n = n; this.step = length / n; this.p = null }
  pose(root, angle, bend) {
    const p = [[...root]]
    let a = angle
    for (let i = 1; i <= this.n; i++) {
      a += bend(i / this.n, i)
      p.push([p[i - 1][0] + Math.cos(a) * this.step, p[i - 1][1] + Math.sin(a) * this.step])
    }
    return p
  }
  arc(root, goal, side) {
    const [dx, dy] = [goal[0] - root[0], goal[1] - root[1]]
    const slack = clamp(1 - Math.hypot(dx, dy) / (this.step * this.n), 0, .8)
    const total = Math.min(4.6, Math.sqrt(24 * slack) * (1 + slack * .22))
    return { angle: Math.atan2(dy, dx) + side * total / 2, bend: -side * total / this.n }
  }
  reach(p, root, goal) {
    const pull = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) / d * this.step, a[1] + (b[1] - a[1]) / d * this.step] }
    for (let k = 0; k < 3; k++) {
      p[this.n] = [...goal]
      for (let i = this.n - 1; i >= 0; i--) p[i] = pull(p[i + 1], p[i])
      p[0] = [...root]
      for (let i = 1; i <= this.n; i++) p[i] = pull(p[i - 1], p[i])
    }
    return p
  }
  move(dt, root, angle, bend, goal, hold = 0, stiff = 9) {
    const want = this.pose(root, angle, bend)
    if (hold > .01) {
      const held = this.reach(want.map(q => [...q]), root, goal)
      want.forEach((q, i) => { q[0] = lerp(q[0], held[i][0], hold); q[1] = lerp(q[1], held[i][1], hold) })
    }
    if (!this.p) this.p = want
    this.p[0] = [...root]
    for (let i = 1; i <= this.n; i++) {
      const k = ease(dt, stiff * (1.25 - .95 * i / this.n))
      const q = [lerp(this.p[i][0], want[i][0], k), lerp(this.p[i][1], want[i][1], k)]
      const o = this.p[i - 1]
      const d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1
      this.p[i] = [o[0] + (q[0] - o[0]) / d * this.step, o[1] + (q[1] - o[1]) / d * this.step]
    }
  }
}

class Probe {
  constructor(k) { this.k = k; this.off = [0, 0]; this.want = [0, 0]; this.wait = 0; this.n = k * 17 }
  step(dt, radius, pace) {
    this.wait -= dt
    if (this.wait < 0) { this.n++; const a = noise(this.n) * TAU; const r = radius * (.35 + .65 * noise(this.n + 50)); this.want = [Math.cos(a) * r, Math.sin(a) * r]; this.wait = (.5 + noise(this.n + 90) * 1.1) / pace }
    this.off = this.off.map((v, i) => lerp(v, this.want[i], ease(dt, 3.4 * pace)))
  }
}

class Tentacle {
  constructor(n, rest) { this.n = n; this.rest = rest; this.p = null; this.tip = null; this.thin = 1 }
  move(dt, root, want, stiff) {
    if (!this.tip) { this.tip = [...want.goal]; this.lead = want.lead; this.end = want.end; this.curl = want.curl; this.bow = want.bow }
    this.tip = this.tip.map((v, i) => v + (want.goal[i] - v) * ease(dt, stiff))
    this.lead += turn(this.lead, want.lead) * ease(dt, 8)
    this.end += turn(this.end, want.end) * ease(dt, stiff * .7)
    this.curl += (want.curl - this.curl) * ease(dt, 4)
    this.bow += (want.bow - this.bow) * ease(dt, 4)
    const d = Math.hypot(this.tip[0] - root[0], this.tip[1] - root[1])
    const [h, g] = [Math.max(d * .4, this.bow), Math.max(d * .3, this.bow * .7)]
    const a = [root[0] + Math.cos(this.lead) * h, root[1] + Math.sin(this.lead) * h]
    const b = [this.tip[0] - Math.cos(this.end) * g, this.tip[1] - Math.sin(this.end) * g]
    const m = Math.round(this.n * .7)
    const p = []
    for (let i = 0; i <= m; i++) {
      const u = i / m
      const v = 1 - u
      const at = k => v * v * v * root[k] + 3 * v * v * u * a[k] + 3 * v * u * u * b[k] + u * u * u * this.tip[k]
      const dx = 3 * v * v * (a[0] - root[0]) + 6 * v * u * (b[0] - a[0]) + 3 * u * u * (this.tip[0] - b[0])
      const dy = 3 * v * v * (a[1] - root[1]) + 6 * v * u * (b[1] - a[1]) + 3 * u * u * (this.tip[1] - b[1])
      const l = Math.hypot(dx, dy) || 1
      const w = Math.sin(u * Math.PI) ** 2 * want.wave(u)
      p.push([at(0) - dy / l * w, at(1) + dx / l * w])
    }
    const left = this.n - m
    let q = this.end
    for (let i = 1; i <= left; i++) {
      q += this.curl / left * (.6 + .8 * i / left)
      const o = p[p.length - 1]
      p.push([o[0] + Math.cos(q) * want.tail / left, o[1] + Math.sin(q) * want.tail / left])
    }
    const long = p.reduce((s, o, i) => i ? s + Math.hypot(o[0] - p[i - 1][0], o[1] - p[i - 1][1]) : 0, 0)
    this.thin = clamp(Math.sqrt(this.rest / Math.max(long, 1)), .72, 1.12)
    this.p = p
  }
}

const Squid = (() => {
  const BODY = 62
  const ENTRY = [-.85, -2.4, -.3, -2.85, -1.35, .25, 2.9]
  class Squid {
    constructor() {
      this.t = 0; this.clock = 0; this.phase = 'feel'; this.turns = 0; this.a = ENTRY[0]; this.spin = 0; this.vx = 0; this.vy = 0; this.ph = 0; this.fin = 0; this.speed = 0
      this.cx = 205 - Math.cos(this.a) * 160; this.cy = 176 - Math.sin(this.a) * 160
      this.squeeze = 0; this.stream = 0; this.grip = 0; this.hold = 0; this.flip = 1; this.tug = [0, 0]; this.old = null; this.rush = 0; this.meals = 0; this.kick = 0
      this.arms = Array.from({ length: 8 }, () => new Tentacle(16, 122))
      this.whips = [new Tentacle(26, 150), new Tentacle(26, 150)]
      this.probes = Array.from({ length: 5 }, (_, i) => new Probe(i + 1))
      this.place()
    }
    place() { this.x = this.cx + Math.cos(this.a) * BODY; this.y = this.cy + Math.sin(this.a) * BODY }
    loc(u, v) { const [c, s] = [Math.cos(this.a), Math.sin(this.a)]; return [this.x + u * c - v * s, this.y + u * s + v * c] }
    step(dt, target, mode) {
      this.t += dt
      this.clock += dt
      const t = this.t
      const hook = [clamp(target[0], 30, 370), clamp(target[1], 40, 360)]
      const near = Math.hypot(hook[0] - target[0], hook[1] - target[1]) < 12
      if (this.old && near) this.rush = lerp(this.rush, Math.hypot(hook[0] - this.old[0], hook[1] - this.old[1]) / Math.max(dt, .001), ease(dt, 12))
      this.old = near ? [...hook] : null
      const bait = [hook[0] + this.tug[0], hook[1] + this.tug[1]]
      const gap = Math.hypot(bait[0] - this.x, bait[1] - this.y)
      if (this.plan(mode, gap, !mode && near && this.rush > 480)) this.enter(hook)
      const fleeing = this.phase === 'flee' || this.phase === 'lurk'
      const held = this.phase === 'haul' || this.phase === 'chew'
      const seized = held || this.phase === 'strike'
      const face = Math.atan2(bait[1] - this.cy, bait[0] - this.cx)
      const sway = Math.sin(t * .7) * .1 + (held && mode ? Math.sin(t * (mode === 2 ? 4.4 : 2)) * .24 : 0)
      const off = fleeing ? 0 : turn(this.a, face + sway)
      this.spin += (off * [6.5, 9, 16][mode] - this.spin * (fleeing ? 1.4 : 4.4)) * dt
      this.spin = clamp(this.spin, -2.6, 2.6)
      this.a += this.spin * dt
      const dir = [Math.cos(this.a), Math.sin(this.a)]
      let along = this.vx * dir[0] + this.vy * dir[1]
      let across = -this.vx * dir[1] + this.vy * dir[0]
      if (fleeing) {
        this.kick -= dt
        if (this.kick <= 0) { along -= 520; this.kick = .46 }
        along *= 1 - ease(dt, 2.7)
        this.squeeze += (clamp(-along / 460, 0, 1) - this.squeeze) * ease(dt, 18)
      } else {
        const stay = { creep: 92, feel: 88 + Math.sin(t * .8) * 8, strike: 82, haul: 27, chew: 27, back: 138 }[this.phase]
        const miss = gap - stay
        this.ph += dt * lerp([1.7, 3, 6][mode], 4.6, clamp(Math.abs(miss) / 160, 0, 1))
        const beat = Math.max(0, Math.sin(this.ph)) ** 3
        const aim = clamp(Math.cos(off), .15, 1)
        const pace = clamp(miss * [1.5, 2.2, 3.4][mode], [-80, -130, -210][mode], [88, 150, 240][mode]) * aim
        along += (pace - along) * ease(dt, 1.5 + beat * 3.6)
        if (held && mode) along -= beat * [0, 150, 620][mode] * dt * (this.phase === 'chew' ? 1 : .3)
        this.squeeze += (beat * clamp(.3 + Math.abs(miss) / 130 + mode * .25, 0, 1) - this.squeeze) * ease(dt, 10)
      }
      across *= 1 - ease(dt, 3.4)
      this.vx = along * dir[0] - across * dir[1]
      this.vy = along * dir[1] + across * dir[0]
      this.cx += this.vx * dt
      this.cy += this.vy * dt
      this.speed = lerp(this.speed, along, ease(dt, 6))
      this.place()
      const lean = Math.cos(this.a)
      if (Math.abs(lean) > .25) this.side = lean < 0 ? -1 : 1
      this.flip += ((this.side || 1) - this.flip) * ease(dt, 3)
      this.fin += dt * (3.4 + Math.min(7, Math.abs(this.speed) * .05) + Math.abs(this.spin) * 3)
      this.stream += ((fleeing ? 1 : 0) - this.stream) * ease(dt, fleeing ? 12 : 2.4)
      this.grip += ((seized ? 1 : 0) - this.grip) * ease(dt, seized ? 13 : 3.5)
      this.hold += ((held ? clamp((104 - gap) / 48, 0, 1) : 0) - this.hold) * ease(dt, held ? 5 : 3)
      const beak = this.loc(27, 0)
      const pull = held ? [beak[0] - hook[0], beak[1] - hook[1]] : [0, 0]
      const reach = Math.hypot(...pull) || 1
      const most = Math.min(reach, [62, 66, 92][mode])
      this.tug = this.tug.map((v, i) => v + (pull[i] / reach * most - v) * ease(dt, held ? 3.2 : 4.5))
      this.limbs(dt, [hook[0] + this.tug[0], hook[1] + this.tug[1]], mode)
    }
    limbs(dt, bait, mode) {
      const t = this.t
      const calm = 1 - this.stream
      const open = (1 - this.squeeze * .55) * lerp(1, .16, this.stream)
      const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
      const wrap = (side, r, slant) => { const e = this.a - side * slant; return { end: e, goal: [bait[0] - r * side * Math.sin(e), bait[1] + r * side * Math.cos(e)] } }
      this.probes.forEach((q, i) => q.step(dt, i < 2 ? 15 : 22, [1, 1.5, 2.2][mode]))
      const live = 1 + this.hold * .5
      const close = clamp((150 - Math.hypot(bait[0] - this.x, bait[1] - this.y)) / 50, 0, 1) * calm * (this.phase === 'back' ? 0 : 1)
      this.arms.forEach((arm, i) => {
        const row = i - 3.5
        const side = Math.sign(row)
        const hunter = [-1, 2, -1, 3, -1, -1, 4, -1][i]
        const sweep = Math.sin(t * 1.25 * live + i * 1.9)
        const idle = this.loc(106 - Math.abs(row) * 5 + Math.sin(t * .9 + i * 2.6) * 9 * calm - this.squeeze * 6, row * lerp(6, 19, open) + sweep * 13 * calm * open - this.spin * 14)
        const o = hunter > 0 ? this.probes[hunter].off : [0, 0]
        const loose = hunter > 0 ? mix(idle, [bait[0] + o[0], bait[1] + o[1]], close * .85) : idle
        const ring = wrap(side, 8 + (i * 5 % 8) * 1.3, 1.75 + (i * 3 % 8) * .11 + Math.sin(t * 2.2 + i * 1.7) * .16)
        const slow = clamp(this.hold * 1.5 - (i * 3 % 8) / 16, 0, 1) * (i === 0 || i === 7 ? 0 : i === 2 ? .35 : 1)
        const free = this.a + row * .13 * open + Math.sin(t * 1.5 * live + i * 2.3) * .42 * calm
        const forced = this.force && this.force[i]
        arm.move(dt, this.at(-2, row * 4.6), forced ? forced.want : {
          goal: mix(loose, ring.goal, slow), lead: this.a + row * lerp(.17 * open, .36, slow), end: free + turn(free, ring.end) * slow,
          curl: lerp((side * .5 + Math.sin(t * .95 + i * 1.3)) * calm * .9, -side * (2.2 + (i * 3 % 8) * .16), slow), bow: lerp(26, 42 + (i * 5 % 8) * 3.2 + Math.sin(t * 1.8 + i * 2.1) * 4, slow), tail: lerp(34, 27, slow),
          wave: u => Math.sin(t * 2.1 * live - u * 5 + i * 1.7) * lerp(5, 3, slow) * calm
        }, forced ? forced.stiff : lerp(5, 11, slow) + this.stream * 8)
      })
      this.whips.forEach((whip, i) => {
        const side = i ? 1 : -1
        const o = this.probes[i].off
        const span = Math.hypot(bait[0] - this.x, bait[1] - this.y)
        const far = Math.min(1, 205 / Math.max(span, 1))
        const to = mix([this.x, this.y], [bait[0] + o[0], bait[1] + o[1]], far * (i ? 1 : .86))
        const rest = this.loc(112, side * 7)
        const loose = mix(to, rest, this.stream)
        const g = i ? this.grip : clamp(this.grip * 1.6 - .6 + this.hold * .6, 0, 1)
        const ring = wrap(side, 9, 1.3)
        const free = Math.atan2(loose[1] - this.y, loose[0] - this.x) - side * .35 * calm + Math.sin(t * 1.4 + i * 2) * .3 * calm
        whip.move(dt, this.at(-2, side * 8), {
          goal: mix(loose, ring.goal, g), lead: this.a + side * lerp(.4, .75, this.hold) * calm, end: free + turn(free, ring.end) * g,
          curl: lerp(-side * .5 * calm, -side * 3.4, g), bow: lerp(30, 62, this.hold), tail: 30,
          wave: u => Math.sin(t * 1.7 - u * 6 + i * 2.4) * 8 * calm * (1 - g * .6)
        }, lerp(4.5, 24, this.grip) + this.stream * 10)
      })
    }
    at(u, v) {
      u *= .82; v *= .82
      const lag = u < 0 ? -clamp(this.spin, -1.7, 1.7) * u * u * .0011 : 0
      return this.loc(u, v + lag)
    }
    skin(v, dim = 0) { const k = clamp((v * this.flip + 24) / 48, 0, 1); return tone(lerp(4, 13, k), lerp(.41, .34, k), lerp(.215, .4, k) - dim) }
    arm(pen, i, far) {
      const { p, thin } = this.arms[i]
      const n = p.length - 1
      const heat = this.arms[i].heat = lerp(this.arms[i].heat || 0, this.force && this.force[i] && this.force[i].lit ? 1 : 0, .2)
      const thick = u => (7.6 * (1 - u) ** .75 + 1) * lerp(1, thin, u)
      pen.ribbon(p, thick, pen.grade(p[0], p[7], far ? [tone(4, .4, .17), tone(4, .4, .19)] : [this.skin((i - 3.5) * 5.6), this.skin((i - 3.5) * 5.6), tone(9, .38, .33)]), pen.fade(p, heat))
      if (!far) for (let j = 3; j < n; j++) { const w = 1 - j / n; pen.dot(p[j][0], p[j][1], .7 + w * 1.8, tone(18, .34, .52)) }
      if (pen.ink || heat < .02) return
      const reach = Math.max(...p.map(q => Math.hypot(q[0] - p[0][0], q[1] - p[0][1]))) || 1
      const red = pen.c.createRadialGradient(...p[0], 0, ...p[0], reach)
      for (const [at, a] of [[0, 0], [.2, 0], [.62, .92], [1, 1]]) red.addColorStop(at, `rgba(${HOT},${a * heat})`)
      pen.ribbon(p, u => thick(u) + .4, red)
    }
    whip(pen, i, far) {
      const { p, thin } = this.whips[i]
      pen.ribbon(p, u => u < .06 ? lerp(6, 3.2 * thin, u / .06) : u < .74 ? 3.2 * thin : 3.2 * thin + Math.max(0, Math.sin((u - .74) / .26 * Math.PI)) ** .8 * 4.4, far ? tone(4, .4, .2) : pen.grade(p[0], p[8], [this.skin(8), tone(8, .4, .31)]), pen.fade(p))
      for (let j = 20; j < 25; j++) pen.dot(...p[j], 1.7, tone(18, .34, .54))
    }
    draw(pen) {
      const at = (u, v) => this.at(u, v)
      const s = this.squeeze
      const f = this.flip
      const wide = 1.12 - s * .3
      const long = 1 + s * .09
      this.whip(pen, 0, true)
      for (const i of [0, 2, 4, 7]) this.arm(pen, i, true)
      const beat = 5 + Math.min(7, Math.abs(this.speed) * .06)
      const fold = 1 - this.stream * .5
      for (const k of [-1, 1]) {
        const push = clamp(1 + k * this.spin * .5, .4, 1.8)
        const flap = u => Math.sin(this.fin * Math.sign(this.speed || 1) + u * .06 + (k > 0 ? .5 : 0)) * beat * push * (1 - this.stream * .8)
        const fin = [[-104, 8], [-119, 29 + flap(-20) * .4], [-139, 43 + flap(0)], [-158, 41 + flap(20)], [-178, 25 + flap(40) * .7], [-197, 4], [-170, 0]].map(([u, v]) => at(u * long, v * k * fold))
        pen.fill(fin, pen.grade(at(-150, 0), at(-150, k * 44), [tone(6, .42, .26), tone(4, .42, .18)]))
        for (let i = 0; i < 4; i++) pen.line([at((-130 - i * 13) * long, k * 12), at((-134 - i * 14) * long, k * fold * (32 + flap(i * 13) * .7 - i * 3))], tone(10, .3, .5, .22), 1.2)
      }
      const web = [0, 1, 3, 5, 6, 7].map(i => this.arms[i].p[i % 6 ? 2 : 1])
      pen.fill([at(-8, -19), at(6, -20), ...web, at(6, 20), at(-8, 19)], pen.grade(at(4, -22), at(4, 22), [this.skin(-24, .03), this.skin(0, .03), this.skin(24, .04)]))
      const bite = 2 + 5 * this.hold * (.5 + .5 * Math.sin(this.t * 7))
      for (const k of [-1, 1]) pen.fill([at(8, k * 7), at(20, k * (7 + bite)), at(33, k * bite * .7), at(24, k * bite * .3), at(10, 0)], tone(24, .3, k * f < 0 ? .1 : .14))
      this.whip(pen, 1)
      for (const i of [1, 5, 6, 3]) this.arm(pen, i)
      pen.fill([[-24, 14], [-12, 21], [-2, 27 + s * 4], [-3, 34 + s * 4], [-18, 31], [-30, 24]].map(([u, v]) => at(u, v * f)), tone(12, .32, .37))
      const cheek = pen.grade(at(0, -22), at(0, 22), [this.skin(-24), this.skin(0), this.skin(24)])
      pen.fill([[13, -11], [6, -19], [-8, -22], [-22, -21], [-38, -18], [-38, 18], [-22, 21], [-8, 22], [6, 19], [13, 11], [16, 0]].map(q => at(...q)), cheek)
      const half = [[-24, 24], [-34, 30], [-64, 33], [-98, 31], [-132, 24], [-166, 13], [-192, 4]]
      const mantle = [...half.map(([u, v]) => [u * long, -v * wide]), [-203 * long, 0], ...half.slice().reverse().map(([u, v]) => [u * long, v * wide])]
      const back = k => { const q = k * f; return q < 0 ? tone(lerp(6, 3, -q), lerp(.42, .44, -q), lerp(.29, .19, -q)) : tone(lerp(6, 14, q), lerp(.42, .34, q), lerp(.29, .43, q)) }
      pen.fill(mantle.map(q => at(...q)), pen.grade(at(-90, -34), at(-90, 34), [back(-1), back(0), back(1)]))
      for (let i = 0; i < 16; i++) pen.dot(...at((-46 - noise(i) * 118) * long, (-22 + noise(i + 40) * 24) * f * wide * (1 - i / 60)), 1.2 + noise(i + 9) * 1.6, tone(2, .44, .15, .7))
      pen.line([[-26, -24], [-21, -10], [-20, 6], [-25, 24]].map(([u, v]) => at(u, v * wide)), tone(2, .42, .13, .6), 1.6)
      pen.eye(...at(-7, f), 8.6, tone(40, .42, .62))
    }
  }
  return Squid
})()

const Serpent = (() => {
  const SKIN = [[-.72, tone(199, .23, .385)], [-.42, tone(201, .25, .345)], [-.1, tone(203, .27, .3)], [.24, tone(205, .29, .255)], [.6, tone(206, .3, .21)], [.86, tone(207, .31, .175)]]
  const HIDE = [[-1, 196, .21, .43], [-.74, 196, .21, .43], [-.57, 199, .23, .385], [-.26, 201, .25, .345], [.07, 203, .27, .3], [.42, 205, .29, .255], [.73, 206, .3, .21], [.93, 207, .31, .175], [1, 207, .31, .175]]
  const hideAt = v => { let i = 1; while (i < HIDE.length - 1 && v > HIDE[i][0]) i++; const [a, b] = [HIDE[i - 1], HIDE[i]]; const k = clamp((v - a[0]) / (b[0] - a[0]), 0, 1); return tone(...[1, 2, 3].map(j => lerp(a[j], b[j], k))) }
  const SKULL = [[-5, 0, 18.4, 18.4], [5, -.6, 19.4, 19], [15, -1.6, 20, 19], [24, -1.5, 18.5, 17], [34, .5, 13.5, 14], [50, 2.5, 10, 11.5], [66, 3.5, 7.6, 9], [77, 3.5, 5, 6]]
  class Serpent {
    constructor() {
      this.t = 0; this.x = 90; this.y = 200; this.a = 0; this.look = 0; this.gape = .1; this.trail = []; this.roll = 0; this.side = 0; this.pace = 1
      this.crown = [0, 1, 2, 3].map(i => new Chain(8, 82 - i * 11))
      for (let i = 0; i < 700; i++) this.swim(.03, [200, 180], 0)
    }
    swim(dt, hook, mode) {
      this.t += dt
      const t = this.t
      const burst = Math.max(0, Math.sin(t * [.9, 1.5, 2.6][mode])) ** 4
      this.pace += (([78, 132, 215][mode] + burst * [130, 170, 220][mode]) - this.pace) * ease(dt, 5)
      let goal
      if (mode === 0) goal = [hook[0] + Math.sin(t * .47) * 172, hook[1] + 34 + Math.sin(t * .94 + .8) * 118]
      if (mode === 1) goal = [hook[0] + Math.cos(t * 1.3) * (112 - burst * 80), hook[1] + 16 + Math.sin(t * 1.3) * (96 - burst * 80)]
      if (mode === 2) goal = [hook[0] + Math.cos(Math.floor(t / 1.15) * 2.4) * 160, hook[1] + Math.sin(Math.floor(t / 1.15) * 2.4) * 140]
      const want = Math.atan2(goal[1] - this.y, goal[0] - this.x)
      const most = [1.9, 2.9, 4.6][mode] * dt
      this.a += clamp(turn(this.a, want), -most, most)
      const go = this.a + Math.sin(t * [2.5, 3.8, 6.4][mode]) * [.5, .46, .36][mode]
      this.look += turn(this.look, go) * ease(dt, 14)
      this.x += Math.cos(this.look) * this.pace * dt
      this.y += Math.sin(this.look) * this.pace * dt
      const across = Math.cos(this.a)
      if (Math.abs(across) > .3) this.side = across > 0 ? 0 : Math.PI
      this.roll += clamp(this.side - this.roll, -.023 * this.pace * dt, .023 * this.pace * dt)
      const last = this.trail[0]
      if (!last || Math.hypot(this.x - last[0], this.y - last[1]) > 3) this.trail.unshift([this.x, this.y, this.roll])
      if (this.trail.length > 340) this.trail.length = 340
    }
    spine() {
      const p = [[this.x, this.y, this.roll]]
      const gap = 9.6
      let left = gap
      let from = p[0]
      for (const q of this.trail) {
        let d = Math.hypot(q[0] - from[0], q[1] - from[1])
        while (d >= left && p.length < 76) {
          from = from.map((v, k) => v + (q[k] - v) * left / d)
          p.push(from)
          d = Math.hypot(q[0] - from[0], q[1] - from[1])
          left = gap
        }
        left -= d
        from = q
      }
      const n = p.length - 1
      this.p = p.map((q, i) => {
        if (!i || i === n) return q
        const [a, b] = [p[i - 1], p[i + 1]]
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1
        const wave = Math.sin(i * .3 - this.t * 5.2) * 9 * (i / n) ** 1.4
        return [(a[0] + q[0] * 2 + b[0]) / 4 + (a[1] - b[1]) / d * wave, (a[1] + q[1] * 2 + b[1]) / 4 - (a[0] - b[0]) / d * wave, q[2]]
      })
    }
    lead(dt, x, y, look, pace, gape, turns = 0) {
      this.t += dt
      this.x = x
      this.y = y
      this.look = this.a = look
      this.gape = gape
      const across = Math.cos(look)
      if (Math.abs(across) > .3) this.side = across > 0 ? 0 : Math.PI
      const most = .023 * Math.max(pace, 150) * dt
      this.roll += clamp(this.side + turns * TAU - this.roll, -most, most)
      const last = this.trail[0]
      if (!last || Math.hypot(x - last[0], y - last[1]) > 3) this.trail.unshift([x, y, this.roll])
      if (this.trail.length > 340) this.trail.length = 340
      this.spine()
      this.mane(dt)
    }
    mane(dt) {
      const flip = Math.cos(this.roll)
      this.crown.forEach((q, i) => q.move(dt, this.head(2 - i * 5, -17), this.look + Math.PI + flip * (.62 - i * .17), u => Math.sin(this.t * 3 - u * 4 + i) * .1 - flip * .05, null, 0, 8))
    }
    head(u, v) {
      const c = Math.cos(this.roll)
      const w = v * Math.abs(c) * (c < 0 ? -1 : 1)
      return this.raw(u, w)
    }
    raw(u, w) {
      const [cs, sn] = [Math.cos(this.look), Math.sin(this.look)]
      return [this.x + u * cs - w * sn, this.y + u * sn + w * cs]
    }
    face(pen) {
      const c = Math.cos(this.roll)
      const q = Math.abs(c)
      const flip = c < 0 ? -1 : 1
      const at = (u, v) => this.raw(u, v * flip)
      const swing = this.gape * q
      const jaw = (u, v, k = 1) => { const a = swing * k; const [x, y] = [u - 8, v - 8 * q]; return at(8 + x * Math.cos(a) - y * Math.sin(a), 8 * q + x * Math.sin(a) + y * Math.cos(a)) }
      const wide = ([, , h, w]) => Math.sqrt((h * q) ** 2 + (w * w) * (1 - q * q))
      const top = SKULL.map(s => at(s[0], s[1] * q - wide(s)))
      const low = SKULL.map(s => [s[0], s[1] * q + wide(s)])
      const lip = [[76, 7], [66, 4.5], [50, 5.5], [34, 8], [20, 11.5], [9, 14]]
      const under = low.slice(2).map(([u, v], i) => jaw(u - (i > 4 ? 4 : 0), v - 1, clamp((u - 8) / 22, .2, 1)))
      const dorsal = (h, s, l) => tone(lerp(207, h, q), lerp(.31, s, q), lerp(.185, l, q))
      const hide = pen.grade(this.raw(4, -19), this.raw(4, 19), Array.from({ length: 11 }, (_, i) => { const k = 1 - i / 5; return hideAt(k * c + Math.sqrt(1 - k * k) * Math.sin(this.roll)) }))
      if (q > .2 && !pen.ink) {
        const edge = [[34, 8], [20, 11.5], [9, 14]]
        const [a, b] = [at(34, 7 * q), jaw(32, 9.5 * q)]
        const m = [0, 1].map(k => (at(13, 11 * q)[k] + jaw(13, 13 * q)[k]) / 2)
        const web = Array.from({ length: 9 }, (_, i) => { const u = i / 8, v = 1 - u; return [0, 1].map(k => v * v * b[k] + 2 * v * u * m[k] + u * u * a[k]) })
        pen.poly([...edge.map(([u, v]) => at(u, (v - 1) * q)), ...edge.slice().reverse().map(([u, v]) => jaw(u - 2, (v + 1.5) * q)), ...web], tone(352, .3, .2))
        pen.line(web, tone(352, .3, .13), 1.6)
        pen.line(lip.slice(0, 5).map(([u, v]) => at(u, (v + .8) * q)), tone(352, .34, .3), 3.4)
        pen.line(lip.slice(0, 5).map(([u, v]) => jaw(u - 3, (v - .6) * q)), tone(352, .34, .26), 3.4)
      }
      const fang = (u, v, l, k) => pen.poly(k ? [jaw(u - 2, v * q), jaw(u + 1.2, (v - l) * q), jaw(u + 2, v * q)] : [at(u - 2.2, v * q), at(u - .6, (v + l) * q), at(u + 2, v * q)], tone(42, .2, .6))
      if (q > .35) [[22, 10, 5], [31, 8, 6], [41, 6.4, 7], [59, 5, 6], [67, 5, 8]].forEach(([u, v, l]) => fang(u, v + 1.5, l * .8, true))
      pen.fill([...top, at(81, 2 * q), ...lip.map(([u, v]) => at(u, v * q)), ...lip.slice().reverse().slice(1).map(([u, v]) => jaw(u - 3, (v + .5) * q, clamp((u - 8) / 22, 0, 1))), ...under.reverse(), ...low.slice(0, 2).reverse().map(([u, v]) => at(u, v))], hide)
      if (q > .35) [[27, 9, 7], [37, 7, 10], [47, 5.6, 7], [57, 5, 9], [66, 4.6, 12], [73, 6, 9]].forEach(([u, v, l]) => fang(u, v - 1, l))
      pen.line([at(8, -12.5 * q), at(16, -11.5 * q), at(26, -9 * q), at(44, -2 * q), at(64, .5 * q)], tone(208, .34, .12, .5 * q), 2)
      const gaze = (v, size) => {
        const r = 5.4 * size
        if (r < .8) return
        const [x, y] = at(23, v)
        const k = pen.c
        k.save(); k.translate(x, y); k.rotate(this.look); k.scale(1, flip)
        k.beginPath(); k.moveTo(-r * 1.5, -r * .5); k.quadraticCurveTo(0, -r * .35, r * 1.5, r * .55); k.quadraticCurveTo(0, r * 1.5, -r * 1.5, -r * .5); k.fillStyle = pen.ink ? pen.shine : tone(48, .55, .56); k.fill()
        if (!pen.ink) { k.beginPath(); k.ellipse(r * .1, r * .38, r * .2, r * .56, 0, 0, TAU); k.fillStyle = '#0b0d10'; k.fill() }
        k.restore()
      }
      gaze(-7 * q + 13 * (1 - q), lerp(.55, 1, q))
      gaze(-13, clamp(1 - q * 1.6, 0, 1) * .55)
      pen.fill([at(6, -16 * q - 4 * (1 - q)), at(20, -17 * q - 4 * (1 - q)), at(36, -8 * q), at(31, -5.4 * q), at(20, -9.8 * q), at(8, -11 * q)], dorsal(207, .32, .125))
      pen.dot(...at(69, .4 * q), 1.3, tone(208, .34, .08))
    }
    draw(pen) {
      const p = this.p
      const n = p.length - 1
      const width = i => { const u = i / n; return (u < .12 ? lerp(18.4, 20.5, u / .12) - Math.sin(u / .12 * Math.PI) * 1.6 : 20.5 * (1 - ((u - .12) / .88) ** 1.7) + 1.6) }
      const R = p.map((q, i) => { const [a, b] = [p[Math.max(0, i - 1)], p[Math.min(n, i + 1)]]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [(a[1] - b[1]) / d, -(a[0] - b[0]) / d] })
      const edge = (i, k, more = 0) => { const w = width(i) * k + more; return [p[i][0] + R[i][0] * w, p[i][1] + R[i][1] * w] }
      const spin = p.map(q => { const r = (q[2] + Math.PI / 2) % TAU; return (r < 0 ? r + TAU : r) - Math.PI / 2 })
      const span = (i, level) => { const a = Math.asin(level); return [Math.sin(clamp(a - spin[i], -Math.PI / 2, Math.PI / 2)), Math.sin(clamp(Math.PI - a - spin[i], -Math.PI / 2, Math.PI / 2))] }
      const rise = i => { const u = i / n; return (18 * Math.sin(Math.min(1, u * 7) * Math.PI / 2) * (1 - u * .7) * Math.min(1, i / 3) + Math.sin(i * .8 - this.t * 7) * 2.8 * Math.min(1, i / 5)) * (1 - u ** 7) * Math.cos(p[i][2]) }
      for (let e = n; e > 0; e -= 4) {
        const s = Math.max(0, e - 5)
        const ids = Array.from({ length: e - s + 1 }, (_, i) => s + i)
        const back = ids.slice().reverse()
        pen.poly([...ids.map(i => edge(i, 1)), ...back.map(i => edge(i, -1))], tone(196, .21, .43))
        if (!pen.ink) SKIN.forEach(([level, color]) => pen.poly([...ids.map(i => edge(i, span(i, level)[1])), ...back.map(i => edge(i, span(i, level)[0]))], color))
        ids.forEach(i => { if (i % 3 === 0 && i > 6 && i < n - 8) { const [a, b] = span(i, .3); if (b - a > .1) pen.line([edge(i, lerp(a, b, .12)), edge(i, lerp(a, b, .5))], tone(208, .34, .11, .5), 3.2 * (1 - i / n) + .8) } })
        {
          const root = i => edge(i, Math.cos(p[i][2]) * .96)
          const tip = i => edge(i, Math.cos(p[i][2]), rise(i))
          pen.poly([...ids.map(tip), ...back.map(root)], tone(352, .42, .3), true)
          pen.line(ids.map(root), tone(352, .42, .27), 2.6)
          ids.forEach(i => pen.line([root(i), tip(i)], tone(352, .36, .46, .5), 1.1))
        }
      }
      for (const i of [1.2, 2.1, 3]) { const [a, b] = [Math.floor(i), Math.ceil(i)]; const mid = k => { const [x, y] = [edge(a, k), edge(b, k)]; return [lerp(x[0], y[0], i - a), lerp(x[1], y[1], i - a)] }; const f = Math.cos(this.roll); if (Math.abs(f) > .3) pen.line([mid(.28 * f), mid(-.1 * f), mid(-.5 * f)], tone(208, .34, .11, .6), 1.8) }
      this.crown.forEach(q => pen.ribbon(q.p, u => u < .8 ? 2.4 - u * 1.2 : 1.5 + Math.sin((u - .8) / .2 * Math.PI) * 2.6, tone(352, .44, .33), pen.lit))
      this.face(pen)
    }
  }
  return Serpent
})()



const ACTS = {
  serpent: {
    frame: [900, 330], water: [[34, 92, 112], [10, 38, 58]], flow: 14, fast: true,
    create: () => { const rig = new Serpent(); rig.trail = []; return { rig, s: 2.2 } },
    step(a, dt, [w, h]) {
      const wide = w / 2 - 96, tall = Math.min(h / 2 - 58, wide * .44)
      const at = s => [w / 2 + Math.sin(s) * wide, h / 2 + 6 + Math.sin(s * 2 + .35) * tall]
      const pace = s => Math.hypot(Math.cos(s) * wide, 2 * Math.cos(s * 2 + .35) * tall) || 1
      const r = a.rig
      if (!r.trail.length || a.w !== w || a.h !== h) {
        Object.assign(a, { w, h })
        r.trail = []
        for (let s = a.s, far = 0; far < 1000; far += 3) { const x = Math.cos(s) > 0 ? 0 : Math.PI; r.trail.push([...at(s), x]); s -= 3 / pace(s) }
        r.side = r.roll = r.trail[0][2]
        r.trail.reduceRight((roll, q) => { q[2] = roll + clamp(q[2] - roll, -.069, .069); return q[2] }, r.trail[r.trail.length - 1][2])
        r.roll = r.trail[0][2]
        r.crown.forEach(q => { q.p = null })
      }
      const speed = 86 + 26 * Math.sin(r.t * .6)
      a.s += speed * dt / pace(a.s)
      const [x, y] = at(a.s), [u, v] = at(a.s + .03)
      r.lead(dt, x, y, Math.atan2(v - y, u - x) + Math.sin(r.t * 1.5) * .07, speed, .09 + .07 * Math.sin(r.t * .8) + .34 * Math.max(0, Math.sin(r.t * .37)) ** 12)
    }
  },
  squid: {
    frame: [430, 290], mid: [205, 205], water: [[38, 92, 104], [12, 36, 54]], flow: 6, fast: true,
    create: () => { const rig = new Squid(); rig.plan = () => false; rig.a = -.1; rig.cx = 128; rig.cy = 205; rig.place()
      const limbs = rig.limbs, a = { rig, goal: [300, 200], to: null }
      rig.limbs = (dt, bait, mode) => limbs.call(rig, dt, a.to || bait, mode)
      return a
    },
    step(a, dt, size, at) {
      const t = a.rig.t, r = a.rig
      const far = at ? Math.hypot(at[0] - r.x, at[1] - r.y) : 0
      if (far > 380) at = null
      a.to = null
      r.force = null
      if (at) {
        const aim = [0, 1].map(k => clamp(at[k], this.mid[k] - size[k] / 2 + 34, this.mid[k] + size[k] / 2 - 34))
        const way = Math.atan2(aim[1] - r.y, aim[0] - r.x), gap = Math.hypot(aim[0] - r.x, aim[1] - r.y)
        const point = d => [r.x + Math.cos(way) * d, r.y + Math.sin(way) * d]
        a.to = point(Math.min(gap, 215))
        r.force = r.arms.map((_, i) => {
          const row = i - 3.5, p = point(Math.min(gap * .92, 158 - Math.abs(row) * 9)), wide = row * 6 + Math.sin(t * 1.6 + i * 1.9) * 7
          return { stiff: 5, want: {
            goal: [p[0] - Math.sin(way) * wide, p[1] + Math.cos(way) * wide], lead: r.a + row * .16, end: way + row * .1 + Math.sin(t * 1.8 + i * 2.3) * .3,
            curl: Math.sign(row) * .5 + Math.sin(t * 1.3 + i) * .7, bow: 26, tail: 30, wave: u => Math.sin(t * 2.4 - u * 5 + i * 1.7) * 5
          } }
        })
      }
      const own = [300 + Math.sin(t * .31) * 12, 205 + Math.sin(t * .43) * 46]
      const want = at ? [clamp(at[0], 270, 340), clamp(at[1], 110, 300)] : own
      a.goal = a.goal.map((v, i) => v + (want[i] - v) * ease(dt, 1.6))
      a.rig.step(dt, a.goal, 0)
      const slip = 128 - a.rig.cx
      a.rig.cx += slip * ease(dt, .9)
      a.rig.cy += (205 - a.rig.cy) * ease(dt, .5)
      a.rig.place()
    }
  }
}

const veil = document.createElement('canvas')
const shaded = c => {
  const pen = new Pen(c, 'rgb(27,58,72)', 'rgb(15,36,47)', '#ffe58a')
  pen.tint = [122, 170, 184]
  pen.lit = `rgb(${pen.tint})`
  return pen
}
const waterIn = (c, w, h, k, act, t) => {
  c.clearRect(0, 0, w, h)
}

const mount = (fig, order) => {
  const act = ACTS[fig.dataset.mon]
  const button = fig.querySelector('.stand'), canvas = fig.querySelector('canvas')
  const m = { actor: null, bare: 0, w: 0, h: 0, k: 1, t: order * 7, wait: 0, turn: order, near: null, over: false, pressed: false, dirty: true }
  const size = () => {
    const r = canvas.getBoundingClientRect()
    if (!r.width) return
    m.w = r.width
    m.h = r.height
    m.dpr = Math.min(devicePixelRatio || 1, 1.5)
    canvas.width = Math.round(m.w * m.dpr)
    canvas.height = Math.round(m.h * m.dpr)
    m.k = act.mid || !act.fast ? Math.min(m.w / act.frame[0], m.h / act.frame[1]) : clamp(m.w / 820, .52, .9)
    m.dirty = true
  }
  new ResizeObserver(size).observe(canvas)
  const place = c => {
    const [x, y] = act.mid || [200, 200]
    if (!act.mid && act.fast) c.scale(m.k, m.k)
    else { c.translate(m.w / 2, m.h / 2); c.scale(m.k, m.k); c.translate(-x, -y) }
  }
  const wanted = () => { const r = canvas.getBoundingClientRect(), mid = (r.top + r.height / 2) / innerHeight; return mid > -.2 && mid < 1.2 }
  const step = dt => {
    if (fig.dataset.mon !== 'serpent') dt *= .5
    m.t += dt
    act.step(m.actor, dt, [m.w / m.k, m.h / m.k], m.seek ? m.seek() : null)
  }
  const paint = () => {
    const c = canvas.getContext('2d')
    c.setTransform(m.dpr, 0, 0, m.dpr, 0, 0)
    waterIn(c, m.w, m.h, m.k, act, m.t)
    const bare = m.bare * m.bare * (3 - 2 * m.bare)
    c.save()
    place(c)
    if (bare > 0) m.actor.rig.draw(new Pen(c))
    if (bare <= 0) m.actor.rig.draw(shaded(c))
    c.restore()
    if (bare <= 0 || bare >= 1) return
    if (veil.width < canvas.width || veil.height < canvas.height) { veil.width = Math.max(veil.width, canvas.width); veil.height = Math.max(veil.height, canvas.height) }
    const q = veil.getContext('2d')
    q.setTransform(1, 0, 0, 1, 0, 0)
    q.clearRect(0, 0, canvas.width, canvas.height)
    q.setTransform(m.dpr, 0, 0, m.dpr, 0, 0)
    q.save()
    place(q)
    m.actor.rig.draw(shaded(q))
    q.restore()
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.globalAlpha = 1 - bare
    c.drawImage(veil, 0, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height)
    c.globalAlpha = 1
  }
  Site.frame(canvas, dt => {
    if (!m.w) return
    if (!m.actor) {
      m.actor = act.create()
      for (let i = 0; i < 90; i++) step(1 / 30)
    }
    const goal = wanted() ? 1 : 0
    const fading = m.bare !== goal
    m.bare = goal > m.bare ? Math.min(1, m.bare + dt * 2) : Math.max(0, m.bare - dt * 1.4)
    if (Site.calm) {
      if (m.actor.rig.blink) m.actor.rig.blink = 0
      if (fading || m.dirty) paint()
      m.dirty = false
      return
    }
    m.wait += dt
    m.turn++
    if (!act.fast && m.turn % 2 && !(dt > .024)) return
    step(Math.min(.05, m.wait))
    m.wait = 0
    paint()
  })
  if (fig.dataset.mon !== 'squid') return
  const seek = () => {
    if (!hand.on || performance.now() > hand.until) return null
    const r = canvas.getBoundingClientRect(), [x, y] = act.mid
    return [(hand.x - r.left - r.width / 2) / m.k + x, (hand.y - r.top - r.height / 2) / m.k + y]
  }
  m.seek = seek
}
const hand = { on: false, x: 0, y: 0, until: 0 }
const feel = e => Object.assign(hand, { on: true, x: e.clientX, y: e.clientY, until: e.pointerType === 'mouse' ? Infinity : performance.now() + 3000 })
addEventListener('pointermove', feel, { passive: true })
addEventListener('pointerdown', feel, { passive: true })
document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hand.on = false })
document.querySelectorAll('.mon').forEach(mount)

