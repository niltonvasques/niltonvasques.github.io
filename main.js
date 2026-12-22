// Language: the page is written in Portuguese; English lives in data-en attributes.
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)], store = { get: () => { try { return localStorage.getItem('lang'); } catch { return null; } }, set: v => { try { localStorage.setItem('lang', v); } catch { } } };
for (const e of all('[data-en]')) e.dataset.pt = e.textContent;
function speak(lang) {
  for (const e of all('[data-en]')) e.textContent = e.dataset[lang];
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'; document.title = lang === 'pt' ? 'Nilton Vasques, desenvolvedor full stack' : 'Nilton Vasques, full stack developer';
  const b = $('#lang'); b.textContent = lang === 'pt' ? 'English' : 'Português'; b.lang = lang === 'pt' ? 'en' : 'pt-BR'; b.setAttribute('aria-label', lang === 'pt' ? 'Switch to English' : 'Mudar para português'); drawTrail();
}
let lang = store.get() || (/^pt/i.test(navigator.language) ? 'pt' : 'en');
$('#lang').onclick = () => { lang = lang === 'pt' ? 'en' : 'pt'; store.set(lang); speak(lang); };

// The address is assembled here so that simple scrapers do not find it in the page.
{ const a = $('#mail'), m = ['nilton.vasques', 'gmail.com'].join('@'); a.textContent = m; a.href = 'mailto:' + m; }

// Stars over the camp
{ let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; $('.stars').innerHTML = Array.from({ length: 70 }, () => { const z = 1.5 + r() * 2.5; return `<i style="left:${r() * 100}%;top:${r() * 72}%;width:${z}px;height:${z}px;opacity:${.35 + r() * .6}"></i>`; }).join(''); }

// The trail: a dashed path from the hiker down to the camp, walked in orange as you scroll.
const svg = $('#trail'), [path, walked] = svg.querySelectorAll('path'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let table = [];
function drawTrail() {
  const box = $('main').getBoundingClientRect(), W = box.width, small = W < 820, at = e => { const b = e.getBoundingClientRect(); return [b.left - box.left + b.width / 2, b.top - box.top + b.height / 2]; };
  const pts = [at($('#foot'))], L = small ? 11 : Math.max(18, (W - 1180) / 4), R = W - L, stops = []; pts[0][1] += 6;
  // It keeps to the margins beside the text and crosses over only on the ridges between sections.
  all('main > section:not(.hero)').forEach((s, i) => {
    const b = s.getBoundingClientRect(), top = b.top - box.top, side = i % 2 ? R : L, gap = small ? 34 : 70, tint = ['#ff8a3d', '#c4480c', '#ffd36b', '#fff0d0', '#ffc468', '#ffc468', '#ffc468'][i];
    stops.push([top - (small ? 10 : 24), tint], [top + b.height - (small ? 10 : 24), tint]); pts.push([side, top + gap]); if (!s.classList.contains('night')) pts.push([side, top + b.height - gap - (small ? 0 : 30)]);
  });
  const t = $('#tent').getBoundingClientRect(), foot = [t.left - box.left - 8, t.bottom - box.top - 4], last = pts[pts.length - 1]; pts.push([last[0], $('.camp').getBoundingClientRect().top - box.top], foot); const way = $('#way'); way.setAttribute('y2', box.height); way.innerHTML = stops.map(([y, c]) => `<stop offset="${y / box.height}" stop-color="${c}"/>`).join(''); let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], m = (y0 + y1) / 2; d += `C${x0} ${m} ${x1} ${m} ${x1} ${y1}`; }
  path.setAttribute('d', d); walked.setAttribute('d', d); const len = path.getTotalLength(), n = 260; table = Array.from({ length: n + 1 }, (_, i) => [path.getPointAtLength(len * i / n).y, len * i / n]); walk();
}
function walk() {                    // dashes are listed out so that only the walked part shows
  if (!table.length) return; const y = calm ? -1 : scrollY + innerHeight * (.62 + .38 * (scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) ** 6); let l = 0; for (const [py, pl] of table) if (py <= y) l = pl; const n = Math.floor(l / 18); walked.style.strokeDasharray = n ? '2 16 '.repeat(n) + '0 99999' : '0 99999';
}
addEventListener('scroll', () => requestAnimationFrame(walk), { passive: true }); new ResizeObserver(drawTrail).observe($('main'));

// Gameplay clips play only while they are on screen.
if (!calm) { const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => { }) : e.target.pause()), { threshold: .35 }); all('video').forEach(v => io.observe(v)); }
// The Digitalize screens come from its own site. If one stops loading, its frame goes away instead of showing a broken picture.
for (const i of all('.fade img')) i.addEventListener('error', () => { const f = i.parentElement; i.remove(); if (!f.querySelector('img')) f.hidden = true; });
for (const i of all('.shots img')) i.addEventListener('error', () => { i.closest('li').hidden = true; });
speak(lang); document.fonts?.ready.then(drawTrail);
