// ---- Stellschrauben ----------------------------------------------------
// Plätze von rechts nach links: [x in Kartenbreiten, y, Größe, Drehung, Schleier]
// u = -1 rechts vorn · u = 0 Mitte (Showcase) · u = +1 links hinten · ±2 außerhalb des Bildes
// Größe = Nähe: je weiter vorn, desto größer
const SPOTS = {
  '-2':[ 2.6,  .05,  1.5,   4, 1],
  '-1':[ 1.06, .025, 1.25,  2, 1],
   '0':[ 0,    0,    1,     0, 0],
   '1':[-.8,  -.025, .7,   -2, 1],
   '2':[-1.7, -.05,  .45,  -4, 1],
};
// Geöffneter Eintrag, senkrecht wie auf einer Trommel: [y in Kartenbreiten, Größe, Kippung, Schleier]
// u = -1 unten vorn · u = 0 Mitte · u = +1 oben hinten
const VSPOTS = {
  '-2':[ 2.0,  1.4, -55, 1],
  '-1':[ 1.03, 1.17,-32, 1],
   '0':[ 0,    1,     0, 0],
   '1':[ -.72, .74,  32, 1],
   '2':[-1.35, .5,   55, 1],
};
const BLUR = 5.5, VEIL = .4, WHEEL = 450;

const $ = s => document.querySelector(s), main = $('main');
const mod = (n, m) => ((n % m) + m) % m;
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const portrait = matchMedia('(orientation:portrait)');
const T = (x, y, r, s) => `translate(-50%,-50%) translate(${x},${y}) rotate(${r}deg) scale(${s})`;
// Enthüllung: Unschärfe + weißer Schleier, 0 = klar
function haze(el, h) {
  el.style.filter = h < .01 ? 'none' : `blur(${h * BLUR}px)`;   // ganze Karte inkl. Kanten
  el.querySelector('i + i').style.opacity = h * VEIL;
  el.style.setProperty('--k', 1 - h);                           // 3D-Kante nur in der Mitte
  el.querySelectorAll('b, span').forEach(t => t.style.opacity = 1 - h);
}

let mode = 'games';          // 'games' → 'show' (geöffneter Eintrag)
let pos = 0, target = 0;     // Drehung des aktiven Rings, 1 = eine Karte weiter
let game = 0, frame = 0;

// ---- Adresse: #slug = Übersicht (Projekt in der Mitte) · #slug/2 = Szene 2 des Projekts ----
// Öffnen eines Eintrags legt einen Verlauf-Eintrag an, Drehen ersetzt ihn nur.
// Esc und Browser-Zurück sind damit dasselbe.
const hashOf = () => '#' + games[mode === 'show' ? game : front()].slug + (mode === 'show' ? '/' + (front() + 1) : '');
function sync(push) {
  if (location.hash === hashOf()) return;
  push ? history.pushState({ app: 1 }, '', hashOf()) : history.replaceState(history.state, '', hashOf());
}
function fromHash(glide) {
  const [slug, n] = location.hash.slice(1).split('/');
  game = Math.max(0, games.findIndex(g => g.slug === slug));
  cancelAnimationFrame(frame); frame = 0;
  mode = n ? 'show' : 'games';
  pos = target = n ? Math.min(3, Math.max(1, parseInt(n) || 1)) - 1 : game;
  document.activeElement.blur();
  main.classList.toggle('glide', glide); render();
}

// Jeder Ring hat 6 Karten (alle Inhalte doppelt). So kann eine Karte links hinaus-
// und dieselbe gleichzeitig rechts hereinkommen; der Sprung passiert außerhalb des Bildes.
function ring(items, onClick) {
  return [0, 1, 2, 3, 4, 5].map(k => {
    const it = items[k % 3], el = main.appendChild(document.createElement('button'));
    el.className = 'card off';
    const media = it.src
      ? `<video src="${it.src}" muted loop playsinline preload="metadata"></video>`
      : `<img src="${it.img}" alt="" draggable="false">`;
    el.innerHTML = `${media}<i></i><i></i><b>${it.title}</b><span>${it.sub}</span>`;
    el.onclick = () => onClick(k);
    return el;
  });
}
const offset = k => mod(Math.round(target) - k + 3, 6) - 3;   // Platz einer Karte im Ruhezustand
const front = () => mod(Math.round(target), 3);               // Inhalt in der Mitte

const gameRing = ring(games.map(g => ({ ...g, title:g.name, sub:g.desc })), k => {
  const u = offset(k);
  u ? spin(Math.round(target) - u) : openShow();
});
const featureRings = games.map(g => ring(g.features.map(f => ({ title:f.name, sub:g.name, img:f.img, src:f.src })), k => {
  spin(Math.round(target) - (offset(k) || -1));               // Klick auf die Mitte: weiter
}));

function place(el, u, vertical) {
  const table = vertical ? VSPOTS : SPOTS;
  const a = Math.max(-2, Math.min(1, Math.floor(u))), f = Math.max(0, Math.min(1, u - a));
  const v = table[a].map((n, i) => n + (table[a + 1][i] - n) * f);
  const w = el.offsetWidth;
  if (vertical) {
    const [y, s, tilt] = v;
    el.style.transform = `translate(-50%,-50%) translateY(${y * w}px) perspective(${w * 2.6}px) rotateX(${tilt}deg) scale(${s})`;
  } else {
    const [x, y, s, r] = v;
    el.style.transform = T(`${x * w}px`, `${y * w}px`, r, s);
  }
  haze(el, v.at(-1));
  el.style.zIndex = Math.round(100 - u * 20);                  // vorn liegt immer oben
  const o = Math.min(1, (2 - Math.abs(u)) * 2);                // weich aus- und einblenden
  el.style.opacity = o > 0 && o < 1 ? o : '';
  el.classList.toggle('off', Math.abs(u) > 1.95);
}
const placeRing = (els, vertical) => els.forEach((el, k) => place(el, mod(pos - k + 3, 6) - 3, vertical));

const hide = el => { el.style.opacity = ''; el.classList.add('off'); };
function render() {
  if (mode === 'games') placeRing(gameRing, false);
  else gameRing.forEach(hide);
  featureRings.forEach((els, i) => i === game && mode === 'show' ? placeRing(els, true) : els.forEach(hide));
  main.querySelectorAll('.card').forEach(el => {
    const off = el.classList.contains('off'), mid = !off && el.style.zIndex === '100';
    el.tabIndex = mid ? 0 : -1;               // Tab trifft nur die mittlere Karte, Nachbarn drehen per Pfeil
    el.inert = off;
    el.setAttribute('aria-hidden', !mid);     // Doppelte Karten nicht vorlesen
    const v = el.querySelector('video');
    if (v) mode === 'show' && el.style.zIndex === '100' && !el.classList.contains('off') ? v.play().catch(() => {}) : v.pause();
  });
  const g = games[mode === 'games' ? front() : game];
  $('#cap').textContent = mode === 'show' ? `${g.name} · ${front() + 1} / 3` : g.name;
  $('#prev').textContent = mode === 'show' ? '↑' : '←';
  $('#next').textContent = mode === 'show' ? '↓' : '→';
  $('#go').href = g.url;
  $('#go').setAttribute('aria-label', `${g.name} starten (neuer Tab)`);
  $('#prev').setAttribute('aria-label', mode === 'show' ? 'Vorherige Szene' : 'Vorheriges Projekt');
  $('#next').setAttribute('aria-label', mode === 'show' ? 'Nächste Szene' : 'Nächstes Projekt');
  document.title = mode === 'show' ? `${g.features[front()].name} · ${g.name} · VR-Projekte` : `${g.name} · VR-Projekte`;
}

// Drehen läuft Bild für Bild (ohne CSS-Übergang), Moduswechsel gleiten
function tick() {
  pos += (target - pos) * (calm.matches ? 1 : .11);
  if (Math.abs(target - pos) < .002) pos = target;
  render();
  frame = pos === target ? 0 : requestAnimationFrame(tick);
  if (!frame) sync();
}
function spin(to) { target = to; main.classList.remove('glide'); frame ||= requestAnimationFrame(tick); }
function switchTo(m, at) {
  cancelAnimationFrame(frame); frame = 0;
  mode = m; pos = target = at;
  document.activeElement.blur();
  main.classList.add('glide'); render();
}
function openShow() { game = front(); switchTo('show', 0); sync(true); }
// Zurück: mit eigenem Verlauf-Eintrag einen Schritt zurück, bei Direktaufruf (#slug/2) nur umschalten
function back() {
  if (mode !== 'show') return;
  if (history.state?.app) history.back(); else { switchTo('games', game); sync(); }
}
const move = dir => spin(Math.round(target) + dir);   // → / ↓ : die vordere Karte kommt in die Mitte

$('#prev').onclick = () => move(-1);
$('#next').onclick = () => move(1);
addEventListener('click', e => { if (e.target === document.body) back(); });
addEventListener('click', e => { if (e.detail) document.activeElement.blur(); });   // Mausklick hinterlässt keinen Fokus
addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') move(-1);
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') move(1);
  if (e.key === 'Escape') back();
  // Enter: Eintrag öffnen, auf der untersten Ebene das Spiel starten. Per Tab fokussierte Knöpfe verhalten sich normal.
  if (e.key === 'Enter' && !e.repeat && !e.target.closest('button, a')) mode === 'games' ? openShow() : $('#go').click();
});

// Scrollen: x und y drehen beide
let rest = 0;
addEventListener('wheel', e => {
  e.preventDefault();
  const px = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 30 : 1);
  clearTimeout(rest);
  spin(target + px / WHEEL);
  rest = setTimeout(() => spin(Math.round(target)), 160);
}, { passive:false });

// Ziehen und Wischen: die Karten folgen dem Finger
let drag = null, swiped = false;
addEventListener('pointerdown', e => { drag = { x:e.clientX, y:e.clientY, from:Math.round(target), d:0 }; swiped = false; });
addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag.d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
  if (Math.abs(drag.d) > 10) swiped = true;
  if (swiped) spin(drag.from - drag.d / gameRing[0].offsetWidth);
});
const drop = () => {
  if (drag && swiped) {
    const n = Math.round(target);
    spin(n === drag.from && Math.abs(drag.d) > 60 ? n - Math.sign(drag.d) : n);
  }
  drag = null;
};
addEventListener('pointerup', drop);
addEventListener('pointercancel', drop);
addEventListener('click', e => { if (swiped) { e.stopPropagation(); swiped = false; } }, true);
addEventListener('resize', render);
addEventListener('popstate', () => fromHash(true));
fromHash(false);
sync();
