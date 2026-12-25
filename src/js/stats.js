const gtag = function () { (window.dataLayer ??= []).push(arguments) }
if (Site.live) {
  const jar = new Map()
  Object.defineProperty(document, 'cookie', {
    get: () => [...jar].map(p => p.join('=')).join('; '),
    set(line) {
      const [pair, ...rest] = String(line).split(';'), cut = pair.indexOf('='), name = pair.slice(0, cut).trim()
      const ends = rest.map(r => r.trim()).find(r => /^expires=/i.test(r))
      if (ends && Date.parse(ends.slice(8)) < Date.now()) jar.delete(name)
      else jar.set(name, pair.slice(cut + 1).trim())
    }
  })
  gtag('js', new Date())
  gtag('config', 'G-L5ZWGC22D5', { allow_google_signals: false, allow_ad_personalization_signals: false })
  const start = () => setTimeout(() => {
    const s = document.createElement('script')
    s.async = true
    s.src = 'https://www.googletagmanager.com/gtag/js?id=G-L5ZWGC22D5'
    document.head.append(s)
  }, 1200)
  if (document.readyState === 'complete') start()
  else addEventListener('load', start)
}
document.querySelectorAll('[data-play]').forEach(a => a.addEventListener('click', () => Site.track('play_click', { spot: a.dataset.play })))
document.querySelectorAll('#faq details').forEach(d => d.addEventListener('toggle', () => { if (d.open) Site.track('question_open', { question: d.id }) }))
document.querySelectorAll('#lang a').forEach(a => a.addEventListener('click', () => {
  try { localStorage.setItem('cf-lang', a.hreflang) } catch {}
  Site.track('lang_pick', { to: a.hreflang })
}))
