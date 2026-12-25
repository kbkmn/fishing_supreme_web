import { createHash } from 'crypto'
import fs from 'fs'
import { transformSync } from 'esbuild'

const HOST = 'cozyofflinefish.ing', HOME = `https://${HOST}`, OUT = 'docs'
const PLAY = 'https://play.google.com/store/apps/details?id=app.buildfor.cozyfishing'
const LANGS = {
  en: ['/', 'en', 'en_US', 'English'],
  de: ['/de/', 'de', 'de_DE', 'Deutsch'],
  es: ['/es/', 'es', 'es_ES', 'Español'],
  fr: ['/fr/', 'fr', 'fr_FR', 'Français'],
  it: ['/it/', 'it', 'it_IT', 'Italiano'],
  pt: ['/pt/', 'pt-BR', 'pt_BR', 'Português'],
  ru: ['/ru/', 'ru', 'ru_RU', 'Русский'],
  ja: ['/ja/', 'ja', 'ja_JP', '日本語'],
  ko: ['/ko/', 'ko', 'ko_KR', '한국어']
}
const FAQ = ['buzz', 'bites', 'flee', 'snap', 'reel', 'marks', 'time', 'gone', 'full', 'offline', 'legend', 'boot', 'moon']
const SKIES = {
  day: ['#2a7390', '#163970,#4d7aae 50%,#cdc4c1'],
  dusk: ['#1c4e62', '#1a0e2e,#5c2e60 50%,#ff6a42'],
  night: ['#0e262f', '#040612,#0a0e26 50%,#1a2042'],
  dawn: ['#225e75', '#0d183b,#3c457d 50%,#f19168']
}
const STATIC = /^(hp_q_|hp_a_|seo_|nav_|hero_|both_|how_|places_|mon_|hp_lure_|hp_watch|hp_phone|hp_popper|hp_plain|hp_sky|hp_leg_|hp_hol_|hp_who_|hp_key|hp_faq)/

const read = f => fs.readFileSync('src/' + f, 'utf8')
const write = (f, body) => { fs.mkdirSync(`${OUT}/${f}`.replace(/\/[^/]*$/, ''), { recursive: true }); fs.writeFileSync(`${OUT}/${f}`, body) }
const safe = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const json = v => JSON.stringify(v).replace(/</g, '\\u003c')
const small = (code, loader) => transformSync(code, { loader, minify: true, target: loader === 'js' ? 'es2021' : ['chrome100', 'safari15'] }).code.trim()

fs.rmSync(OUT, { recursive: true, force: true })
fs.cpSync('src/static', OUT, { recursive: true })

const art = fs.readdirSync('src/art').map(f => f.replace('.svg', ''))
const bundles = { rest: art.filter(n => !/^lake-(day|dusk|night|dawn)/.test(n)) }
for (const t of Object.keys(SKIES)) bundles['lake-' + t] = art.filter(n => n.startsWith(`lake-${t}-`))
const files = {}
for (const [name, list] of Object.entries(bundles)) {
  const body = JSON.stringify(Object.fromEntries(list.map(n => [n, read(`art/${n}.svg`).trim()])))
  files[name] = `/art/${name}-${createHash('sha1').update(body).digest('hex').slice(0, 8)}.json`
  write(files[name].slice(1), body)
}

const words = JSON.parse(read('i18n.json'))
const css = small(read('style.css'), 'css')
const script = small(`{${read('js/core.js')}\n${read('js/sizes.js')}\n${read('js/stats.js')}\n${['page', 'monsters', 'help'].map(f => `{\n${read(`js/${f}.js`)}\n}`).join('\n')}\nSite.start()}`, 'js')
const lakes = Object.fromEntries(Object.keys(SKIES).map(t => [t, files['lake-' + t]]))
const codes = Object.keys(LANGS)

for (const [lang, [path, code, locale, title]] of Object.entries(LANGS)) {
  const w = words[lang], url = HOME + path
  const play = spot => safe(`${PLAY}&referrer=${encodeURIComponent(`utm_source=website&utm_medium=${lang}&utm_campaign=${spot}`)}`)
  const jump = lang === 'en' ? `try{var c=localStorage.getItem('cf-lang')||'',n=(c||navigator.language||'').slice(0,2).toLowerCase();if(${json(codes.slice(1))}.includes(n)&&(c||document.referrer.indexOf(location.origin)))location.replace('/'+n+'/'+location.hash)}catch(e){}` : ''
  const hour = small(`${jump};var Hour=function(h,S,A){var t=h<5||h>21?'night':h<9?'dawn':h<17?'day':'dusk',r=document.documentElement.style;r.setProperty('--water',S[t][0]);r.setProperty('--sky',S[t][1]);return{time:t,art:fetch(A[t]).then(function(r){return r.json()})}}(new Date().getHours(),${json(SKIES)},${json(lakes)})`, 'js')
  const used = Object.fromEntries(Object.entries(w).filter(([k]) => !STATIC.test(k)))
  const faq = FAQ.map(id => `<details class="hp-d" id="${id}"><summary>${safe(w['hp_q_' + id])}</summary><div><p>${safe(w['hp_a_' + id])}</p></div></details>`).join('')
  const langs = `<details id="lang"><summary>${title}</summary><div>${Object.values(LANGS).map(([p, c, , n]) => `<a href="${p}" hreflang="${c}" lang="${c}"${c === code ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</div></details>`
  const about = [
    { '@type': 'WebSite', name: 'Cozy Fishing', url: HOME + '/', inLanguage: code },
    { '@type': ['VideoGame', 'MobileApplication'], name: 'Cozy Fishing', description: w.seo_desc, url, image: HOME + '/preview.png', inLanguage: code, applicationCategory: 'GameApplication', operatingSystem: 'Android, Wear OS', gamePlatform: ['Android', 'Wear OS'], genre: 'Fishing', installUrl: PLAY, sameAs: PLAY, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    { '@type': 'FAQPage', inLanguage: code, mainEntity: [['hp_lure_h', 'hp_lure_p'], ...FAQ.map(id => ['hp_q_' + id, 'hp_a_' + id]), ['hp_sky_h', 'hp_sky']].map(([q, a]) => ({ '@type': 'Question', name: w[q], acceptedAnswer: { '@type': 'Answer', text: w[a] } })) }
  ]
  const face = `@font-face{font-family:Nunito;font-weight:400 800;src:url(data:font/woff2;base64,${fs.readFileSync(`src/font/${lang}.woff2`).toString('base64')}) format("woff2")}`
  const body = read('index.html')
    .replace('{{langs}}', langs).replace('{{faq}}', faq).replace('{{play_top}}', play('top')).replace('{{play_bottom}}', play('bottom'))
    .replace(/(<[^>]*?) data-t="(\w+)"([^>]*>)[^<]*/g, (_, a, k, b) => { if (!w[k]) throw Error(`${lang} ${k}`); return a + b + safe(w[k]) })
    .replace(/data-aria="(\w+)"/g, (_, k) => { if (!w[k]) throw Error(`${lang} ${k}`); return `aria-label="${safe(w[k])}"` })
    .replace(/\n\s*/g, '')
  write(path.slice(1) + 'index.html', `<!DOCTYPE html><html lang="${code}"><head><meta charset="utf-8"><title>${safe(w.seo_title)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><script>${hour}</script><meta name="description" content="${safe(w.seo_desc)}"><link rel="canonical" href="${url}">${Object.values(LANGS).map(([p, c]) => `<link rel="alternate" hreflang="${c}" href="${HOME + p}">`).join('')}<link rel="alternate" hreflang="x-default" href="${HOME}/"><meta name="theme-color" content="#0b202c"><meta name="robots" content="max-image-preview:large"><meta property="og:type" content="website"><meta property="og:site_name" content="Cozy Fishing"><meta property="og:title" content="${safe(w.seo_title)}"><meta property="og:description" content="${safe(w.seo_desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${HOME}/preview.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="${locale}"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><style>${face}${css}</style><script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': about })}</script></head><body>${body}<script>const WORDS=${json(used)},ART=${json(files)};${script}</script></body></html>`)
}

const day = new Date().toISOString().slice(0, 10)
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${Object.values(LANGS).map(([p]) => `<url><loc>${HOME + p}</loc><lastmod>${day}</lastmod>${Object.values(LANGS).map(([q, c]) => `<xhtml:link rel="alternate" hreflang="${c}" href="${HOME + q}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${HOME}/"/></url>`).join('\n')}\n</urlset>\n`)
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${HOME}/sitemap.xml\n`)
write('CNAME', HOST + '\n')
write('.nojekyll', '')
write('404.html', `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Cozy Fishing</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><style>body{margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;background:#0b202c;color:#fff;font:700 20px system-ui,sans-serif}a{padding:16px 28px;border-radius:99px;background:#f2c14e;color:#111}</style></head><body><h1>404</h1><a href="/">Cozy Fishing</a></body></html>`)
