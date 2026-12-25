const still = matchMedia('(prefers-reduced-motion:reduce)')
const Site = {
  lang: document.documentElement.lang,
  time: Hour.time,
  live: /^(www\.)?cozyofflinefish\.ing$/.test(location.hostname),
  calm: still.matches,
  touch: matchMedia('(hover:none)').matches,
  frameJobs: [],
  art: {},
  bundles: { ['lake-' + Hour.time]: Hour.art },
  words: WORDS,
  t(key) { return this.words[key] ?? key },
  load(name) {
    const get = this.bundles[name] ??= fetch(ART[name]).then(r => r.json())
    return get.then(all => { for (const id in all) this.art[id] ??= URL.createObjectURL(new Blob([all[id]], { type: 'image/svg+xml' })) })
  },
  track(name, more) { if (this.live) gtag('event', name, more) },
  frame(el, f) {
    const job = { f, on: !el }
    this.frameJobs.push(job)
    if (el) new IntersectionObserver(q => { job.on = q[q.length - 1].isIntersecting }, { rootMargin: '80px' }).observe(el)
    return job
  },
  fit(canvas, max = 2) {
    const r = canvas.getBoundingClientRect(), k = Math.min(max, devicePixelRatio || 1)
    const [w, h] = [Math.round(r.width * k), Math.round(r.height * k)]
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    const c = canvas.getContext('2d')
    c.setTransform(k, 0, 0, k, 0, 0)
    return [c, r.width, r.height]
  },
  start() {
    let last = performance.now()
    const loop = now => {
      const dt = Math.min(.05, (now - last) / 1000)
      last = now
      if (!document.hidden) for (const j of this.frameJobs) if (j.on) j.f(dt, now / 1000)
      requestAnimationFrame(loop)
    }
    requestAnimationFrame(loop)
  }
}
still.addEventListener('change', () => { Site.calm = still.matches })
