// Playwright-Test für site/ (Variante index). Start: node tests/index.test.js
// Voraussetzung: playwright installiert (require('playwright')). Der Server wird selbst gestartet.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');

const PORT = 8791, URL = `http://127.0.0.1:${PORT}/`;
const srv = spawn('python3', ['-m', 'http.server', PORT, '--bind', '127.0.0.1'], { cwd: path.join(__dirname, '..', 'site'), stdio: 'ignore' });
let fails = 0;
const ok = (c, name) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${name}`); if (!c) fails++; };

const views = [['Desktop 1440×900', { width: 1440, height: 900 }], ['Hochformat 390×800', { width: 390, height: 800 }]];

(async () => {
  await new Promise(r => setTimeout(r, 800));
  const b = await chromium.launch();
  for (const [label, viewport] of views) {
    const p = await b.newPage({ viewport });
    const errs = [];
    p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    p.on('pageerror', e => errs.push(e.message));
    p.on('requestfailed', r => errs.push('fail ' + r.url()));
    await p.goto(URL);
    const cap = () => p.textContent('#cap');
    const url = () => p.getAttribute('#go', 'href');
    const front = () => p.evaluate(() => document.querySelector('.card:not(.off)[style*="z-index: 100"] b')?.textContent);
    const settle = async () => { await p.waitForTimeout(150); await p.waitForFunction(() => frame === 0 && pos === target, null, { timeout: 15000 }); await p.waitForTimeout(100); };
    const t = s => `${label}: ${s}`;

    await settle();
    ok(await cap() === 'Alchemist VR', t('games: erstes Projekt in der Mitte'));
    ok(await p.locator('.card:not(.off)').count() >= 3, t('games: drei Karten sichtbar (Nachbarn kommen ins Bild)'));
    ok(await url() === 'https://alchemist.msmr.co', t('games: Starten-Link zeigt aufs Projekt'));

    await p.keyboard.press('ArrowRight'); await settle();
    ok(await cap() === 'Kan Artizzzt', t('games: Pfeil rechts dreht'));
    await p.keyboard.press('ArrowLeft'); await settle();
    ok(await cap() === 'Alchemist VR', t('games: Pfeil links dreht zurück'));
    await p.mouse.move(viewport.width / 2, viewport.height / 2);
    await p.mouse.wheel(0, 450); await p.waitForTimeout(1200);
    ok(await cap() === 'Kan Artizzzt', t('games: Scrollen dreht genau einen Eintrag'));
    await p.keyboard.press('ArrowLeft'); await settle();

    await p.keyboard.press('Escape'); await settle();
    ok(await cap() === 'Alchemist VR', t('games: Esc tut nichts'));

    await p.keyboard.press('Enter'); await settle();
    ok((await cap()).startsWith('Alchemist VR · 1 / 3'), t('show: Enter öffnet das mittlere Projekt'));
    ok(await front() === 'Der Labortisch', t('show: erste Szene in der Mitte'));
    await p.keyboard.press('ArrowDown'); await settle();
    ok((await cap()).endsWith('2 / 3'), t('show: Pfeil runter dreht'));
    await p.keyboard.press('ArrowUp'); await settle();
    ok((await cap()).endsWith('1 / 3'), t('show: Pfeil hoch dreht zurück'));

    const [popup] = await Promise.all([p.waitForEvent('popup', { timeout: 3000 }).catch(() => null), p.keyboard.press('Enter')]);
    ok(!!popup, t('show: Enter startet das Spiel in neuem Tab'));
    await popup?.close();

    await p.keyboard.press('Escape'); await settle();
    ok(await cap() === 'Alchemist VR', t('show: Esc geht zurück zu games'));

    // Wischen (Zeigerereignisse): nach links ziehen = nächste Karte
    await p.mouse.move(viewport.width * .7, viewport.height * .5);
    await p.mouse.down(); await p.mouse.move(viewport.width * .3, viewport.height * .5, { steps: 8 }); await p.mouse.up(); await settle();
    ok(await cap() === 'Kan Artizzzt', t('games: Wischen dreht'));


    // ---- Phase 3.1: Adresse und Verlauf ----
    const hash = () => p.evaluate(() => location.hash);
    await p.goto(URL); await settle();
    ok(await hash() === '#alchemist', t('url: Start setzt #alchemist'));
    await p.keyboard.press('ArrowRight'); await settle();
    ok(await hash() === '#artizzzt', t('url: Drehen ersetzt den Hash'));
    const len = await p.evaluate(() => history.length);
    await p.keyboard.press('Enter'); await settle();
    ok(await hash() === '#artizzzt/1', t('url: Öffnen setzt #artizzzt/1'));
    ok(await p.evaluate(() => history.length) === len + 1, t('url: Öffnen legt einen Verlauf-Eintrag an'));
    await p.keyboard.press('ArrowDown'); await settle();
    ok(await hash() === '#artizzzt/2' && await p.evaluate(() => history.length) === len + 1, t('url: Szenenwechsel ersetzt nur'));
    await p.goBack(); await settle();
    ok(await hash() === '#artizzzt' && !(await cap()).includes('/'), t('url: Browser-Zurück verlässt show wie Esc'));
    await p.goForward(); await settle();
    ok(await hash() === '#artizzzt/2' && (await cap()).endsWith('2 / 3'), t('url: Vorwärts stellt Szene 2 wieder her'));
    await p.keyboard.press('Escape'); await settle();
    ok(await hash() === '#artizzzt' && await cap() === 'Kan Artizzzt', t('url: Esc = Browser-Zurück'));
    ok((await p.title()).startsWith('Kan Artizzzt'), t('url: Titel folgt dem Projekt'));

    await p.goto(URL + '#puzzles/3'); await settle();
    ok((await cap()) === 'Afterwork Puzzles · 3 / 3' && await front() === 'Noch ein Motiv', t('url: Direktlink #puzzles/3 öffnet Szene 3'));
    const before = p.url();
    await p.keyboard.press('Escape'); await settle();
    ok(p.url().startsWith(URL) && await hash() === '#puzzles' && await cap() === 'Afterwork Puzzles', t('url: Esc nach Direktlink bleibt auf der Seite'));
    await p.goto(URL + '#quatsch'); await settle();
    ok(await cap() === 'Alchemist VR', t('url: unbekannter Hash fällt auf Anfang zurück'));

    // ---- Phase 3.3: Tastatur ----
    await p.keyboard.press('Tab');
    ok(await p.evaluate(() => document.activeElement.classList.contains('card') && document.activeElement.style.zIndex === '100'), t('a11y: erster Tab trifft die mittlere Karte'));
    ok(await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== 'none'), t('a11y: Fokus sichtbar'));
    ok(await p.evaluate(() => [...document.querySelectorAll('.card')].filter(c => c.getAttribute('aria-hidden') === 'false').length === 1), t('a11y: nur die mittlere Karte ist für Screenreader da'));
    ok(await p.getAttribute('#next', 'aria-label') === 'Nächstes Projekt', t('a11y: Knopf-Label je Ebene'));
    ok((await p.getAttribute('meta[name=description]', 'content')).length > 20 && await p.locator('link[rel=icon]').count() === 1, t('meta: Beschreibung und Favicon'));

    ok(errs.length === 0, t('keine Konsolenfehler ' + errs.join('|')));
    await p.close();
  }
  await b.close(); srv.kill();
  console.log(fails ? `\n${fails} FEHLER` : '\nalles ok');
  process.exit(fails ? 1 : 0);
})();
