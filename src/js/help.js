const PLACES = {
  "lake": [
    200,
    "minnow 0 6 a worm|ruffe 1 10 a bloodworm|garfish 1 8 a spoon|perch 2 18 a worm|crucian 2 12 a bloodworm|grayling 2 14 m worm|bream 4 20 a bloodworm|bass 8 45 a spoon|carp 8 24 d bloodworm|sunfish 5 25 a -|pike 10 60 a livebait|zander 10 55 e spoon|eel 6 50 n glow|swordfish 15 90 a livebait|burbot 20 100 n bloodworm|cod 25 110 a livebait|flounder 30 140 a worm|grouper 40 120 a livebait|ray 45 150 a glow|angler 60 170 n glow|bleak 0 7 a bread|roach 1 9 a bread|sturgeon 40 130 a livebait|catfish 60 160 e livebait|blindfish 70 200 a glow|gloweel 80 200 a glow|coelacanth 120 200 a glow|goldfish 160 200 a glow|rudd 0 8 a bread 1|tench 2 12 e worm 2"
  ],
  "river": [
    15,
    "dace 0 5 a bread|chub 0 7 a bread|trout 0 9 m spoon|ide 2 11 a worm|nase 4 13 a bloodworm|asp 0 7 d spoon|barbel 6 15 a worm|sterlet 8 15 a bloodworm|lamprey 8 15 n bloodworm|amur 10 15 e bread|vimba 4 12 a bloodworm 1|salmon 2 15 a wobbler 3|perch 0 10 a worm|roach 0 8 a bread|bream 5 15 a bloodworm|pike 3 15 a livebait|eel 6 15 n glow"
  ],
  "ice": [
    30,
    "stickleback 0 8 a mormyshka|smelt 0 12 a mormyshka|vendace 2 16 a bloodworm|peled 6 20 a mormyshka|whitefish 8 24 a bloodworm|omul 10 26 e mormyshka|sculpin 16 30 a worm|char 14 30 a spoon|muksun 18 30 a bloodworm|tugun 0 10 a mormyshka 0|lenok 8 24 a spoon 3|perch 0 20 a worm|roach 0 14 a bread|pike 6 30 a livebait|burbot 16 30 n bloodworm"
  ],
  "sea": [
    300,
    "herring 0 25 a twister|mackerel 0 30 a spoon|mullet 0 15 a bread|seabass 5 40 a wobbler|dorada 10 50 a worm|redfish 60 200 a livebait|barracuda 10 80 a livebait|mahi 0 40 a popper|tuna 20 150 a livebait|wolffish 80 250 a worm|halibut 100 300 a livebait|oarfish 180 300 a glow|garfish 0 20 a spoon|flounder 20 120 a worm|cod 40 200 a livebait|ray 30 150 a glow"
  ],
  "prehistoric": [
    120,
    "ammonite 0 15 a bloodworm|tiktaalik 0 12 a worm|lungfish 2 22 n worm|alligatorgar 5 35 a livebait|nautilus 15 60 n glow|stethacanthus 20 70 a spoon|helicoprion 40 100 a livebait|chimaera 50 120 n glow|coelacanth 75 120 a glow|sturgeon 40 120 a livebait|lamprey 0 20 n bloodworm|mawsonia 70 120 a worm|frilledshark 95 120 a glow|xiphactinus 30 110 a livebait"
  ],
  "swamp": [
    20,
    "loach 0 8 a bloodworm|piranha 0 12 a livebait|oscar 0 8 a worm|arowana 0 4 a popper|bowfin 2 15 a livebait|snakehead 0 10 a wobbler|electriceel 5 20 n glow|redtail 10 20 n worm|swampray 12 20 a bloodworm|alligatorgar 4 20 a livebait"
  ],
  "cave": [
    150,
    "cavetetra 0 30 a bloodworm|cavegoby 0 25 a worm|olm 5 45 n bloodworm|crystaltrout 10 60 a twister|cavecat 20 80 n worm|ventbarb 50 110 a glow|lanterneel 30 100 n glow|ghostpike 30 110 a spoon|lamprey 0 40 n bloodworm|albinosturgeon 80 150 a worm"
  ],
  "tokyo": [
    200,
    "gridswarm 7 40 a mormyshka|twin 7 45 a worm|facet 10 80 a spoon|lash 15 90 a livebait|halo 25 110 a glow|watcher 30 120 n glow|strider 60 150 a worm|masked 70 160 n wobbler|stripeorb 90 190 a glow"
  ]
}
const HOLIDAYS = {
  "HALLOWEEN": "pumpkinseed 0 8 a worm|ghostcarp 2 14 n glow",
  "NEW_YEAR": "tinsel 0 8 a bread|frostfish 2 14 a mormyshka",
  "LUNAR": "koi 0 10 a bread|dragoncarp 4 14 a bloodworm",
  "SOLSTICE": "sunperch 0 8 a spoon|sunbream 2 14 a bread"
}
const LEGENDS = [["lake", "leviathan", "storm", "night", "livebait"], ["river", "taimen", "fog", "dawn", "spoon"], ["ice", "nelma", "clear", "dusk", "wobbler"], ["sea", "marlin", "clear", "day", "livebait"], ["prehistoric", "dunkleosteus", "rain", "night", "wobbler"], ["swamp", "arapaima", "fog", "dawn", "livebait"], ["cave", "paleking", "drip", "night", "glow"], ["tokyo", "seraph", "clear", "dusk", "glow"]]
const TIMES = { dawn: 'm', day: 'd', dusk: 'e', night: 'n' }

const $ = id => document.getElementById(id)
const make = (tag, cls, text) => {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (text !== undefined) e.textContent = text
  return e
}
const between = (a, b) => a + Math.random() * (b - a)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

{
  const canvas = $('hp-water'), say = $('hp-say')
  const M = 100, SLOW = .05 * M, FAST = .33 * M, SCARE = .54 * M, BUTTON = .19 * M
  const DEAD = 8, REACH = 396, REEL = .8125 * 2.5 * 3.4 * M, KNOB = 22
  const ICE = 10, TOP = ICE + 40
  let W = 300, H = 380, cx = 150
  let lure = 150, speed = 0, shown = 0, wheel = 0, held = 0, steady = 0, glint = 0, flash = 0, still = 0, lookWait = 0, moved = false
  let stick = null, stickFade = 0, lastStick = null, bite = 0, waveWait = 0, seenFor = 0, scared = 0, edge = false
  let state = '', want = '', wantFor = 0, spoken = 0
  const waves = [], sparks = [], motes = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), r: between(.5, 1.4), p: between(0, 6) }))
  const KINDS = [{ id: 'perch', len: 74, tall: .34 }, { id: 'roach', len: 64, tall: .34 }, ]
  const fish = [0, 1].map((k, i) => ({ kind: KINDS[k], x: 0, y: 0, dir: i % 2 ? 1 : -1, face: i % 2 ? 1 : -1, v: between(7, 11), mode: 'roam', t: 0, wag: between(0, 6), tilt: 0, home: .3 + i * .35 }))
  const floor = () => H - 34

  const place = (f, off) => {
    f.y = TOP + 20 + (floor() - TOP - 40) * clamp(f.home + between(-.06, .06), 0, 1)
    f.x = off ? (f.dir > 0 ? -f.kind.len * 1.5 : W + f.kind.len * 1.5) : f.x
    f.mode = 'roam'
    f.t = 0
  }
  const measure = () => {
    const [, w, h] = Site.fit(canvas)
    if (w < 10) return
    if (Math.abs(w - W) < 1 && Math.abs(h - H) < 1) return
    W = w
    H = h
    cx = W / 2
    lure = clamp(lure, TOP, floor())
  }
  measure()
  lure = TOP + (floor() - TOP) * .42
  fish.forEach((f, i) => { place(f); f.x = W * [.12, .84, .3, .7, .05][i] })

  const speak = (key, now) => {
    if (key === state) { want = ''; return }
    if (key !== want) { want = key; wantFor = 0; if (!now) return }
    if (!now && (wantFor < .35 || spoken < 1.1)) return
    state = key
    want = ''
    spoken = 0
    say.textContent = Site.t('hp_say_' + key)
  }
  const mouth = f => f.x + f.face * f.kind.len / 2
  const turn = (f, dir, dt) => { f.dir = dir; f.face += (dir - f.face) * Math.min(1, dt * 7) }

  const flee = (f, power) => {
    f.mode = 'flee'
    f.dir = f.x < cx ? -1 : 1
    f.v = 150 * power + 60
  }

  const swim = (f, dt) => {
    const calm = Site.calm && f.mode === 'roam'
    f.wag += dt * (f.mode === 'flee' ? 22 : f.mode === 'come' ? 9 : calm ? 0 : 5)
    f.t += dt
    if (f.mode === 'roam') {
      turn(f, f.dir, dt)
      if (!calm) f.x += f.dir * f.v * dt
      const out = f.kind.len * 1.6
      if (f.x > W + out || f.x < -out) { f.dir = f.x > cx ? -1 : 1; f.face = f.dir; f.v = between(11, 19); place(f, true) }
      return
    }
    if (f.mode === 'flee') {
      turn(f, f.dir, dt * 2)
      f.x += f.dir * f.v * dt
      if (f.x > W + f.kind.len * 2 || f.x < -f.kind.len * 2) { f.mode = 'away'; f.t = 0 }
      return
    }
    if (f.mode === 'away') {
      if (f.t > 1.6) { f.dir = f.x > cx ? -1 : 1; f.face = f.dir; f.v = between(11, 19); place(f, true) }
      return
    }
    const side = f.x < cx ? 1 : -1
    const gap = f.mode === 'look' ? 34 : 7
    const tx = cx - side * (gap + f.kind.len / 2), ty = lure + 5
    const dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy)
    turn(f, d > 30 && Math.abs(dx) > 14 ? Math.sign(dx) : side, dt)
    const pace = Math.min(d * 3, f.mode === 'look' ? 38 : 46)
    if (d > .5) { f.x += dx / d * pace * dt; f.y += dy / d * pace * dt }
    if (f.mode === 'look') {
      if (d < 14 && !f.at) f.at = f.t
      if ((f.at && f.t - f.at > 2.4) || f.t > 8) { f.at = 0; f.mode = 'roam'; f.t = 0; f.dir = -side; f.v = 24 }
    }
    if (f.mode === 'come' && d < 7) {
      f.near = (f.near || 0) + dt
      if (f.near > .7) take(f)
    }
  }

  const take = f => {
    f.mode = 'bite'
    f.near = 0
    f.x = cx - (f.x < cx ? 1 : -1) * (f.kind.len / 2 + 3)
    bite = 2.8
    flash = 1
    wheel = held = 0
    stick = null
    for (let i = 0; i < 14; i++) sparks.push({ x: cx, y: lure, vx: between(-46, 46), vy: between(-60, 14), t: between(.6, 1.3) })
    speak('bite', true)
  }

  const restart = () => {
    const f = fish.find(q => q.mode === 'bite')
    if (f) { f.dir = f.x < cx ? -1 : 1; f.x = f.dir > 0 ? -90 : W + 90; f.face = f.dir; place(f, true) }
    lure = TOP + (floor() - TOP) * .42
    steady = glint = still = 0
    moved = false
    speak('start', true)
  }

  const step = dt => {
    wantFor += dt
    spoken += dt
    flash = Math.max(0, flash - dt / .6)
    stickFade += ((stick ? 1 : 0) - stickFade) * Math.min(1, dt * 9)
    for (const w of waves) { w.r += 150 * dt; w.a = 1 - w.r / w.max }
    while (waves.length && waves[0].a <= 0) waves.shift()
    for (const s of sparks) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 60 * dt }
    while (sparks.length && sparks[0].t <= 0) sparks.shift()

    if (bite > 0) {
      bite -= dt
      const f = fish.find(q => q.mode === 'bite')
      const up = bite < 1.9 ? (1.9 - bite) * 90 : Math.sin(bite * 30) * 5
      if (f) { f.wag += dt * 16; f.y = lure + 5 - Math.max(0, up); f.shake = Math.sin(bite * 26) * .12 }
      fish.forEach(q => q !== f && swim(q, dt))
      glint += (0 - glint) * Math.min(1, dt * 3)
      if (bite <= 0) restart()
      return
    }

    const flow = wheel * 3.2
    wheel -= flow * dt
    let goal = flow + held * BUTTON
    if (stick) {
      const pull = stick.y - stick.from
      goal += Math.sign(pull) * clamp((Math.abs(pull) - DEAD) / REACH, 0, 1) * REEL
    }
    speed += (goal - speed) * Math.min(1, dt * 7)
    const before = lure
    lure = clamp(lure + speed * dt, TOP, floor())
    const real = dt > 0 ? Math.abs(lure - before) / dt : 0
    shown += (real - shown) * Math.min(1, dt * 14)
    edge = Math.abs(goal) > SLOW && real < .5
    if (edge) wheel = 0
    if (shown > SLOW) moved = true

    const good = shown >= SLOW && shown <= FAST
    const was = steady
    steady = good ? Math.min(1, steady + dt) : Math.max(0, steady - dt * 2.5)
    if (was < 1 && steady >= 1) flash = 1
    glint += (steady - glint) * Math.min(1, dt * (steady > glint ? 4 : 3))
    seenFor = steady >= 1 ? seenFor + dt : 0
    still = shown < SLOW ? still + dt : 0
    scared = Math.max(0, scared - dt)

    waveWait -= dt
    if (shown > .35 * M && waveWait <= 0) {
      waveWait = .22
      const power = clamp(shown / (3.6 * M), .1, 1)
      const max = 88 * clamp(power * 2, .5, 1.6)
      waves.push({ y: lure, r: 5, max, a: 1 })
      if (shown > SCARE) {
        for (const f of fish) {
          const d = Math.hypot(f.x - cx, f.y - lure)
          if (f.mode !== 'flee' && f.mode !== 'away' && d < max + 40) { flee(f, .5 + power); scared = 2 }
        }
      }
    }

    let coming = fish.find(f => f.mode === 'come')
    if (coming && steady <= 0) {
      coming.lost = (coming.lost || 0) + dt
      if (coming.lost > .5) { coming.lost = 0; coming.near = 0; coming.mode = shown > FAST ? 'flee' : 'look'; coming.v = 90; coming.dir = coming.x < cx ? -1 : 1; coming.t = 0; coming.at = 0; coming = null }
    } else if (coming) coming.lost = 0
    if (!coming && seenFor > .7) {
      const near = fish.filter(f => (f.mode === 'roam' || f.mode === 'look') && f.x > -20 && f.x < W + 20).sort((a, b) => Math.hypot(a.x - cx, a.y - lure) - Math.hypot(b.x - cx, b.y - lure))[0]
      if (near) { near.mode = 'come'; near.near = 0; near.lost = 0; coming = near }
    }
    lookWait -= dt
    if (still > 3.5 && lookWait <= 0 && !Site.calm && !fish.some(f => f.mode === 'look' || f.mode === 'come')) {
      const near = fish.filter(f => f.mode === 'roam' && f.x > 0 && f.x < W && Math.abs(f.x - cx) > 40).sort((a, b) => Math.abs(a.y - lure) - Math.abs(b.y - lure))[0]
      if (near) { near.mode = 'look'; near.t = 0; near.at = 0; lookWait = 14 }
    }
    fish.forEach(f => swim(f, dt))
    if (bite > 0) return

    const looking = fish.some(f => f.mode === 'look' && f.at)
    if (scared > 0) speak('scare')
    else if (edge) speak('edge')
    else if (shown > FAST) speak('fast')
    else if (coming && steady > .3) speak('come')
    else if (steady >= 1) speak('seen')
    else if (good) speak('good')
    else if (looking) speak('look')
    else if (Math.abs(goal) > 1 && shown > 1) speak('slow')
    else if (state !== 'look') speak(moved ? 'still' : 'start')
  }

  const drawFish = (c, f) => {
    if (f.mode === 'away') return
    const k = f.kind, L = k.len, T = L * k.tall
    const squeeze = Math.sign(f.face || 1) * Math.max(.18, Math.abs(f.face))
    c.save()
    c.translate(f.x, f.y)
    c.scale(squeeze, 1)
    if (f.mode === 'bite') c.rotate(-.55 + (f.shake || 0))
    Site.swim(c, k.id, L * 1.16, f.wag, f.mode === 'flee' ? 1.5 : 1)
    c.restore()

    if (f.mode === 'look' && f.at) {
      const a = Math.min(1, (f.t - f.at) * 4, (2.4 - f.t + f.at) * 4)
      if (a <= 0) return
      const by = f.y - T - 20
      c.globalAlpha = a
      c.fillStyle = 'rgba(12,18,24,.72)'
      c.strokeStyle = 'rgba(226,198,144,.8)'
      c.lineWidth = 1
      c.beginPath()
      c.arc(f.x, by, 14, 0, 7)
      c.fill()
      c.stroke()
      c.lineWidth = 1.5
      c.strokeStyle = '#e2c690'
      const bob = Math.sin(f.t * 5) * 1.5
      c.beginPath()
      c.moveTo(f.x, by - 7 + bob)
      c.lineTo(f.x, by + 7 + bob)
      c.moveTo(f.x - 3.5, by - 3.5 + bob)
      c.lineTo(f.x, by - 7 + bob)
      c.lineTo(f.x + 3.5, by - 3.5 + bob)
      c.moveTo(f.x - 3.5, by + 3.5 + bob)
      c.lineTo(f.x, by + 7 + bob)
      c.lineTo(f.x + 3.5, by + 3.5 + bob)
      c.stroke()
      c.globalAlpha = 1
    }
  }

  const drawScene = () => {
  }

  const drawLure = (c, time) => {
    c.strokeStyle = 'rgba(236,240,240,.6)'
    c.lineWidth = 1
    c.beginPath()
    c.moveTo(cx, 0)
    c.lineTo(cx, lure - 6)
    c.stroke()
    for (const w of waves) {
      c.strokeStyle = `rgba(236,244,248,${Math.max(0, w.a) * .45})`
      c.lineWidth = 1.5
      c.beginPath()
      c.arc(cx, w.y, w.r, 0, 7)
      c.stroke()
    }
    const twinkle = .55 + .45 * (.5 + .5 * Math.sin(time * 6)), a = Math.min(1, glint * twinkle + flash)
    const halo = c.createRadialGradient(cx, lure, 0, cx, lure, 34)
    halo.addColorStop(0, `rgba(255,208,110,${.5 * a})`)
    halo.addColorStop(1, 'rgba(255,208,110,0)')
    c.fillStyle = halo
    c.beginPath()
    c.arc(cx, lure, 34, 0, 7)
    c.fill()
    if (flash > 0) {
      c.strokeStyle = `rgba(255,208,110,${flash * .8})`
      c.lineWidth = 2
      c.beginPath()
      c.arc(cx, lure, 14 + 46 * (1 - flash), 0, 7)
      c.stroke()
    }
    c.strokeStyle = '#cfd8de'
    c.lineWidth = 2
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(cx - .5, lure + 3)
    c.lineTo(cx - .5, lure + 9)
    c.arc(cx + 4, lure + 9, 4.5, Math.PI, .2, true)
    c.stroke()
    c.fillStyle = '#e8836c'
    c.beginPath()
    c.ellipse(cx, lure, 5, 6.2, 0, 0, 7)
    c.fill()
    c.fillStyle = 'rgba(255,248,220,.75)'
    c.beginPath()
    c.arc(cx - 1.6, lure - 2, 1.5, 0, 7)
    c.fill()
    const ray = 15 * (.6 + .4 * twinkle) * Math.max(glint, flash) * (1 + flash * .7)
    if (ray > .5) {
      c.strokeStyle = `rgba(255,250,232,${a})`
      c.lineWidth = 1.6
      const gx = cx + 3, gy = lure - 4
      c.beginPath()
      for (let i = 0; i < 2; i++) {
        const q = (Site.calm ? .4 : time * .9) + i * Math.PI / 2
        c.moveTo(gx - Math.cos(q) * ray, gy - Math.sin(q) * ray)
        c.lineTo(gx + Math.cos(q) * ray, gy + Math.sin(q) * ray)
      }
      c.stroke()
    }
    for (const s of sparks) {
      c.fillStyle = `rgba(255,220,140,${clamp(s.t, 0, 1)})`
      c.beginPath()
      c.arc(s.x, s.y, 1.8, 0, 7)
      c.fill()
    }
  }

  const drawPace = c => {
    const w = Math.min(190, W - 40), x = (W - w) / 2, y = H - 15, max = .6 * M
    const at = v => x + w * clamp(v / max, 0, 1)
    c.fillStyle = 'rgba(8,14,20,0)'
    c.fillRect(x - 8, y - 9, w + 16, 18)
    c.fillStyle = 'rgba(230,240,250,.3)'
    c.fillRect(x, y - 1, w, 2)
    c.fillStyle = steady > 0 ? '#f2c14e' : '#a98a43'
    c.beginPath(); c.roundRect(at(SLOW), y - 3, at(FAST) - at(SLOW), 6, 3); c.fill()
    const m = at(bite > 0 ? 0 : shown)
    c.fillStyle = '#ffffff'
    c.save()
    c.translate(m, y)
    c.rotate(Math.PI / 4)
    c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill()
    c.restore()
  }

  const drawStick = c => {
    if (stickFade < .02 || !lastStick) return
    const s = lastStick
    c.globalAlpha = stickFade
    c.lineCap = 'round'
    c.strokeStyle = 'rgba(226,182,78,.55)'
    c.lineWidth = 10
    c.beginPath()
    c.moveTo(s.x, s.from)
    c.lineTo(s.x, clamp(s.y, s.from - 140, s.from + 140))
    c.stroke()
    c.fillStyle = 'rgba(255,255,255,.14)'
    c.strokeStyle = 'rgba(255,255,255,.6)'
    c.lineWidth = 1.5
    c.beginPath()
    c.arc(s.x, s.from, KNOB, 0, 7)
    c.fill()
    c.stroke()
    c.globalAlpha = 1
  }

  Site.frame(canvas, (dt, time) => {
    measure()
    const [c] = Site.fit(canvas)
    step(dt)
    c.clearRect(0, 0, W, H)
    drawScene()
    fish.filter(f => f.mode !== 'bite').forEach(f => drawFish(c, f))
    drawLure(c, time)
    fish.filter(f => f.mode === 'bite').forEach(f => drawFish(c, f))
    drawPace(c)
    drawStick(c)
    if (bite > 0 && bite < .45) {
      c.globalCompositeOperation = 'destination-out'
      c.fillStyle = `rgba(0,0,0,${1 - bite / .45})`
      c.fillRect(0, ICE + 8, W, H)
      c.globalCompositeOperation = 'source-over'
    }
  })

  const local = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  canvas.addEventListener('pointerdown', e => {
    if (e.button || bite > 0) return
    const [x, y] = local(e)
    stick = lastStick = { id: e.pointerId, x, y, from: y }
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove', e => { if (stick && stick.id === e.pointerId) stick.y = local(e)[1] })
  const drop = () => { stick = null }
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(n, drop)

  let hoverAt = -1, scrolledAt = 0, hx = 0, hy = 0
  canvas.addEventListener('pointermove', e => { if (e.clientX !== hx || e.clientY !== hy) { hx = e.clientX; hy = e.clientY; hoverAt = performance.now() } })
  addEventListener('scroll', () => { scrolledAt = performance.now() }, { passive: true })
  canvas.addEventListener('wheel', e => {
    if (e.ctrlKey || hoverAt < scrolledAt || !e.deltaY) return
    const down = e.deltaY > 0
    if ((down && lure >= floor() - .5) || (!down && lure <= TOP + .5)) return
    e.preventDefault()
    if (bite > 0) return
    const px = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 300 : e.deltaY
    wheel = clamp(wheel + px * .07, -200, 200)
  }, { passive: false })

  const keys = { ArrowUp: -1, ArrowDown: 1 }
  canvas.addEventListener('keydown', e => { if (keys[e.key]) { e.preventDefault(); held = keys[e.key] } })
  canvas.addEventListener('keyup', e => { if (keys[e.key] === held) held = 0 })
  canvas.addEventListener('blur', () => { held = 0 })
  document.querySelectorAll('.hp-keys button').forEach(b => {
    const on = () => { held = +b.dataset.move; b.classList.add('on') }
    const off = () => { if (held === +b.dataset.move) held = 0; b.classList.remove('on') }
    b.addEventListener('pointerdown', e => { if (!e.button) { b.setPointerCapture(e.pointerId); on() } })
    b.addEventListener('contextmenu', e => e.preventDefault())
    b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); on() } })
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'keyup', 'blur']) b.addEventListener(n, off)
  })
  speak('start', true)
  {
    if (state) say.textContent = Site.t('hp_say_' + state)
    $('hp-how').textContent = Site.t(Site.touch ? 'hp_how_touch' : 'hp_how_mouse')
  }
}

{
  const FEW = 8
  let place = 'lake', time = 'dawn', all = false
  const month = new Date().getMonth() + 1
  const season = month === 12 || month < 3 ? 0 : month < 6 ? 1 : month < 9 ? 2 : 3
  const read = row => {
    const [id, lo, hi, act, bait, when] = row.split(' ')
    return { id, lo: +lo, hi: +hi, act, bait, when }
  }
  const name = id => Site.t('n_' + id)
  const bait = id => id === '-' ? Site.t('hp_any_bait') : Site.t('b_' + id)
  const line = f => {
    const li = make('li'), hour = Object.keys(TIMES).find(k => TIMES[k] === f.act)
    const when = [hour && Site.t('hp_only_' + hour), f.when && Site.t('hp_season_' + f.when)].filter(Boolean).join(', ')
    const title = make('span', 'hp-name', name(f.id))
    if (when) title.append(make('small', '', when))
    li.append(title, make('span', '', `${f.lo}–${f.hi} ${Site.t('unit_m')}`), make('span', '', bait(f.bait)))
    return li
  }
  const select = $('hp-place'), times = $('hp-time'), more = $('hp-more')
  Object.keys(PLACES).forEach(id => { const o = make('option'); o.value = id; select.append(o) })
  select.addEventListener('change', () => { place = select.value; all = false; draw() })
  Object.keys(TIMES).forEach(id => {
    const b = make('button')
    b.type = 'button'
    b.dataset.v = id
    b.addEventListener('click', () => { time = id; draw() })
    times.append(b)
  })
  const draw = () => {
    const [bottom, rows] = PLACES[place]
    const list = rows.split('|').map(read).filter(f => f.act === 'a' || f.act === TIMES[time])
      .sort((a, b) => (a.act === 'a') - (b.act === 'a') || (b.when === String(season)) - (a.when === String(season)) || a.lo - b.lo || a.hi - b.hi)
    const shown = all ? list : list.slice(0, FEW)
    $('hp-fish').replaceChildren(...shown.map(f => line(f)))
    times.querySelectorAll('button').forEach(b => { b.textContent = Site.t('hp_' + b.dataset.v); b.setAttribute('aria-pressed', b.dataset.v === time) })
    const best = time === 'night' ? 'night' : time !== 'day' ? 'soft' : bottom > 25 ? 'day' : 'day_flat'
    $('hp-best').textContent = Site.t('hp_best_' + best) + (place === 'lake' ? ' ' + Site.t('hp_free') : '')
    $('hp-more-row').hidden = list.length <= FEW
    more.setAttribute('aria-expanded', all)
    more.textContent = all ? Site.t('hp_less') : Site.t('hp_all').replace('{n}', list.length)
  }
  more.addEventListener('click', () => { all = !all; draw() })

  {
    ;[...select.options].forEach(o => { o.textContent = Site.t('p_' + o.value) })
    draw()
    $('hp-hol').replaceChildren(...Object.keys(HOLIDAYS).flatMap(k => HOLIDAYS[k].split('|').map(read).map((f, i) => {
      const li = line(f)
      if (!i) { const head = make('li', 'hp-when', Site.t('hp_' + k)); return [head, li] }
      return [li]
    })).flat())
    $('hp-leg').replaceChildren(...LEGENDS.map(([where, id, sky, hour, food]) => {
      const li = make('li'), title = make('span', 'hp-name', name(id))
      title.append(make('span', 'note', Site.t('p_' + where)))
      li.append(title, make('span', '', Site.t('hp_' + sky)), make('span', '', Site.t('hp_' + hour)), make('span', '', Site.t('b_' + food)))
      return li
    }))
  }
}

{
  const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSc0kQq4H6kaJpgQvbltkWljOGbAWCh6HVcHtnb2HitheICcKw/formResponse'
  const MAIL = 'entry.1615860987', TEXT = 'entry.625105328', USER = 'entry.2001806820', NO_MAIL = 'noreply@noreply.com'
  const DRAFT = 'cf-draft', MIN = 10, MAX = 2000, NEAR = 1800, WAIT = 15000
  const preview = !Site.live
  const dialog = $('wr'), form = $('wr-form'), text = $('wr-text'), mail = $('wr-mail'), reply = $('wr-reply'), send = $('wr-send'), title = $('wr-title'), done = $('wr-done')
  const pick = { topic: 'Question', device: '' }
  const errors = { text: '', mail: '', fail: '' }
  let sending = false, tried = false

  const paint = () => {
    for (const k of ['topic', 'device']) $('wr-' + k).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === pick[k]))
    $('wr-mail-f').hidden = !reply.checked
    for (const [k, field] of [['text', text], ['mail', mail]]) {
      $(`wr-${k}-e`).textContent = errors[k] ? Site.t(errors[k]) : ''
      if (errors[k]) field.setAttribute('aria-invalid', 'true')
      else field.removeAttribute('aria-invalid')
    }
    $('wr-fail').textContent = errors.fail ? Site.t(errors.fail) : ''
    const n = text.value.trim().length
    $('wr-count').textContent = n >= NEAR ? `${n} / ${MAX}` : ''
    send.disabled = sending
    send.textContent = Site.t(sending ? 'wr_sending' : errors.fail ? 'wr_retry' : 'wr_send')
    dialog.classList.toggle('sent', !done.hidden)
    title.textContent = Site.t(done.hidden ? 'wr_h' : 'wr_thanks')
  }
  const view = window.visualViewport
  const fit = () => {
    const tall = view ? view.height : innerHeight
    dialog.style.setProperty('--vh', `${tall}px`)
    dialog.style.setProperty('--vt', `${view ? view.offsetTop : 0}px`)
    dialog.classList.toggle('low', tall < 380)
    const field = document.activeElement
    if (dialog.open && (field === text || field === mail)) field.scrollIntoView({ block: 'nearest' })
  }
  const save = () => {
    try { sessionStorage.setItem(DRAFT, JSON.stringify({ ...pick, text: text.value, reply: reply.checked, mail: mail.value })) } catch {}
  }
  const restore = () => {
    try {
      const d = JSON.parse(sessionStorage.getItem(DRAFT) || 'null')
      if (!d) return
      pick.topic = d.topic || pick.topic
      pick.device = d.device || ''
      text.value = d.text || ''
      reply.checked = !!d.reply
      mail.value = d.mail || ''
    } catch {}
  }
  const check = () => {
    const n = text.value.trim().length, m = mail.value.trim()
    errors.text = !n ? 'wr_e_empty' : n < MIN ? 'wr_e_short' : n > MAX ? 'wr_e_long' : ''
    errors.mail = !reply.checked ? '' : !m ? 'wr_e_nomail' : /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(m) ? '' : 'wr_e_mail'
    return errors.text ? text : errors.mail ? mail : null
  }
  const post = async () => {
    const about = [`Topic: ${pick.topic}`, pick.device && `Device: ${pick.device}`, `Language: ${Site.lang}`].filter(Boolean).join('\n')
    const body = new URLSearchParams({ [MAIL]: reply.checked ? mail.value.trim() : NO_MAIL, [TEXT]: `${text.value.trim()}\n\n${about}`, [USER]: 'website', fvv: '1', pageHistory: '0' })
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), WAIT)
    try { await fetch(FORM, { method: 'POST', mode: 'no-cors', body, signal: stop.signal }) } finally { clearTimeout(timer) }
  }
  const thank = () => {
    form.hidden = true
    done.hidden = false
    $('wr-preview').hidden = !preview
    $('wr-sent').hidden = preview
    text.value = ''
    tried = false
    try { sessionStorage.removeItem(DRAFT) } catch {}
    paint()
    if (dialog.open) title.focus()
  }
  const fresh = () => {
    form.hidden = false
    done.hidden = true
    paint()
  }

  form.addEventListener('submit', async e => {
    e.preventDefault()
    if (sending) return
    tried = true
    errors.fail = ''
    const wrong = check()
    paint()
    if (wrong) { wrong.focus(); return }
    if (preview || $('wr-site').value) { thank(); return }

    sending = true
    form.inert = true
    paint()
    try {
      await post()
      Site.track('write_sent', { topic: pick.topic })
      sending = false
      thank()
    } catch {
      sending = false
      errors.fail = 'wr_e_fail'
      paint()
    }
    form.inert = false
    if (errors.fail && dialog.open) send.focus()
  })
  form.addEventListener('input', () => { if (tried) check(); save(); paint() })
  $('wr-topic').addEventListener('click', e => { const v = e.target.dataset.v; if (v) { pick.topic = v; save(); paint() } })
  $('wr-device').addEventListener('click', e => { const v = e.target.dataset.v; if (v) { pick.device = pick.device === v ? '' : v; save(); paint() } })
  $('wr-open').addEventListener('click', () => {
    if (!done.hidden) fresh()
    Site.track('write_open')
    fit()
    dialog.showModal()
    if (Site.touch) title.focus({ preventScroll: true })
    else text.focus({ preventScroll: true })
  })
  dialog.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => dialog.close()))
  dialog.addEventListener('pointerdown', e => { if (e.target === dialog) dialog.close() })
  dialog.addEventListener('close', () => $('wr-open').focus({ preventScroll: true }))
  dialog.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return
    const stops = [...dialog.querySelectorAll('button,input,textarea')].filter(q => !q.disabled && q.tabIndex >= 0 && q.offsetParent)
    const first = stops[0], last = stops[stops.length - 1]
    if (e.shiftKey && (document.activeElement === first || document.activeElement === title)) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  })
  view?.addEventListener('resize', fit)
  view?.addEventListener('scroll', () => { if (dialog.open) dialog.style.setProperty('--vt', `${view.offsetTop}px`) })
  restore()
  paint()
}
