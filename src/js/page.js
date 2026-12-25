const pics = {}
const picture = id => {
  if (!pics[id]) { pics[id] = new Image(); Site.load('rest').then(() => { pics[id].src = Site.art['fish-' + id] }) }
  return pics[id]
}
Site.swim = (c, id, len, phase, power) => {
  const pic = picture(id)
  if (!pic.complete || !pic.naturalWidth) return
  const [w, h] = [pic.naturalWidth, pic.naturalHeight]
  const k = len / w, n = 20
  for (let i = 0; i < n; i++) {
    const u = 1 - i / (n - 1)
    const bend = Math.sin(phase - u * 2.6) * len * .05 * power * u * u
    c.drawImage(pic, i * w / n, 0, w / n + 1, h, -len / 2 + i * len / n, -h * k / 2 + bend, len / n + .7, h * k)
  }
}

const $ = id => document.getElementById(id)
const NS = 'http://www.w3.org/2000/svg'
const node = (cls, [x, y, w, h], [ox, oy] = [0, 0]) => {
  const e = document.createElement('div')
  e.className = cls
  e.style.cssText = `left:calc(${x - ox}*var(--u));top:calc(${y - oy}*var(--u));width:calc(${w}*var(--u));height:calc(${h}*var(--u))`
  return e
}
const layer = (name, cls = '', from) => {
  const e = node(cls, Site.box[name], from), pic = new Image()
  pic.alt = ''
  pic.src = Site.art[name]
  e.append(pic)
  return e
}
const TILE = 320
const wave = (y, tone, crest, cls, [x, w, a = .5, z = 1] = [0, 1600]) => {
  const box = node('waves ' + cls, [x, y - 14, w, 150]), svg = document.createElementNS(NS, 'svg')
  const n = Math.ceil(w / TILE) + 1, id = 'g' + Math.random().toString(36).slice(2, 8)
  let line = 'M0 14'
  for (let i = 0; i < n; i++) line += `q${TILE / 4} -13 ${TILE / 2} 0t${TILE / 2} 0`
  svg.setAttribute('viewBox', `0 0 ${n * TILE} 150`)
  svg.style.cssText = `width:calc(${n * TILE}*var(--u));height:calc(150*var(--u))`
  svg.innerHTML = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="${a}" stop-color="${tone}"/><stop offset="${z}" stop-color="${tone}" stop-opacity="0"/></linearGradient></defs><path d="${line}V150H0z" fill="url(#${id})"/><path d="${line}" fill="none" stroke="${crest}" stroke-width="6"/>`
  box.append(svg)
  return box
}
const vessel = name => {
  const box = Site.box[name + '-boat'], e = node('boat', box)
  const hull = layer(name + '-boat', '', box), flag = layer(name + '-flag', 'flag', box)
  e.append(hull, flag)
  return e
}
const sky = (name, n) => Array.from({ length: n }, (_, i) => layer(`${name}-c${i + 1}`, `cloud k${i}`))

const WATER = { day: ['#2a7390', '#a9d6e6', '#1f5b75', 3], dusk: ['#1c4e62', '#e6a799', '#173f52', 1], night: ['#0e262f', '#7fa3b5', '#0c2029', 3], dawn: ['#225e75', '#ddbfb2', '#1b4b61', 2] }
const lake = (el, time) => {
  const n = 'lake-' + time, [tone, crest, back, clouds] = WATER[time]
  el.append(layer(n + '-sky'), ...(time === 'day' || time === 'night' ? [layer(n + '-sun', 'sun')] : []), ...sky(n, clouds), layer(n + '-land'))
  for (const i of [1, 2, 3]) el.append(layer(`${n}-t${i}`, 'tree w' + i))
  el.append(layer(n + '-front'), wave(1203, tone, crest, 'far'), vessel(n), wave(1212, tone, crest, 'near'))
  return tone
}
const PLACE = {
  lake: el => { el.append(layer('lake-deep')); lake(el, 'day') },
  river: el => el.append(layer('river-back'), layer('river-fan', 'fan'), ...sky('river', 3), layer('river-deep'), wave(499, '#3a8570', '#b9ddc9', 'far'), vessel('river'), wave(508, '#3a8570', '#d5efd9', 'near')),
  ice: el => el.append(layer('ice-back'), ...sky('ice', 3), layer('ice-deep'), wave(503, '#27697d', '#cfeef5', 'far', [330, 540, .42, .52]), vessel('ice'), wave(512, '#30798e', '#ffffff', 'near', [330, 540, .42, .52]), layer('ice-rim'))
}

const time = Site.time, hero = $('hero')
Site.load('lake-' + time).then(() => {
  lake(hero, time)
  Promise.all([...hero.querySelectorAll('img')].map(i => i.decode().catch(() => {}))).then(() => hero.classList.add('drawn'))
  Site.load('rest').then(() => {
    for (const id of ['hill', 'shore', 'sky-edge', 'bed']) document.documentElement.style.setProperty('--' + id, `url(${Site.art[id]})`)
    document.querySelectorAll('[data-art]').forEach(i => { i.src = Site.art[i.dataset.art]; i.decode().catch(() => {}).then(() => i.classList.add('drawn')) })
  })
})

const stage = $('stage'), list = $('spots').firstElementChild
const show = id => {
  stage.querySelectorAll('.scene').forEach(e => e.classList.toggle('on', e.dataset.v === id))
  list.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id))
}
const build = () => {
  for (const id of Object.keys(PLACE)) {
    const el = document.createElement('div')
    el.className = 'scene ' + id
    el.dataset.v = id
    PLACE[id](el)
    stage.append(el)
    el.querySelectorAll('img').forEach(i => i.decode().catch(() => {}))
  }
  show('lake')
}
for (const id of Object.keys(PLACE)) {
  const b = document.createElement('button')
  b.type = 'button'
  b.dataset.v = id
  b.textContent = Site.t('spot_' + id)
  b.addEventListener('click', () => { show(id); Site.track('place_pick', { place: id }) })
  list.append(b)
}
new IntersectionObserver((q, me) => { if (q.some(e => e.isIntersecting)) { me.disconnect(); Promise.all([Site.load('lake-day'), Site.load('rest')]).then(build) } }, { rootMargin: '1800px' }).observe(stage)
const awake = new IntersectionObserver(q => q.forEach(e => e.target.classList.toggle('rest', !e.isIntersecting)))
awake.observe($('hero'))
awake.observe(stage)
