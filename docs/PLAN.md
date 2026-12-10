# Plan: VR-Übersichtsseite (msmr)

Übergabe an Claude Code. Stand: 11.12.2026.

## 0. Regeln

- Sprache: Deutsch (UI, Kommentare, Antworten).
- KISS: statisches HTML, CSS, Vanilla-JS. Kein Framework, kein Build-Schritt.
- Erst Funktion, dann Design-Details.
- Das Design der Prototypen ist abgestimmt. Beim Umbau nichts „verbessern“: Werte unverändert übernehmen, Abweichungen vorher fragen.
- Die HTML-Prototypen enthalten sehr lange Base64-Zeilen. **Nicht komplett lesen**, erst Phase 1.1 ausführen.

## 1. Ausgangslage

Zwei eigenständige Varianten, **nicht mischen**:

| Datei | Idee |
|---|---|
| `evoke.html` | Typografisch, vier Ebenen, vollflächige Bilder (Vorbild: bahaasamir.me/jafenart/Evoke, eigene Umsetzung) |
| `index.html` | Kartenkarussell mit Tiefenstaffelung |

Beide nach `prototypes/` legen. Sie bleiben als Referenz unverändert.

Projekte:

| Name | URL | Repo (01msmr) |
|---|---|---|
| Alchemist VR | https://alchemist.msmr.co | alchemist-vr |
| Kan Artizzzt | https://artizzzt.msmr.co | kan-artizzzt |
| Afterwork Puzzles | https://afterworkphotos.com/puzzle/ | afterworkphotos-puzzle |

## 2. Vor dem Start klären (Uli fragen)

1. Welche Variante geht live: `evoke`, `index` oder beide?
2. Neues Repo (Name?) und Zieladresse (Vorschlag: `vr.msmr.co`).
3. Hosting: Netcup, Hetzner oder GitHub Pages?
4. Nur `evoke`: Soll Enter auf der untersten Ebene (Szenen) wie in `index` das Spiel starten? Aktuell blättert es weiter.

## 3. Soll-Verhalten

### 3.1 evoke

Ebenen: `intro → list → view → scenes`

| Ebene | Inhalt | Enter / Klick | Esc / Klick auf „msmr“ | Pfeile / Scrollen |
|---|---|---|---|---|
| intro | „Drei Projekte“ riesig kursiv (eine Zeile), Unterzeile klein, serifenlos, Versalien | list | – | runter → list |
| list | Nummern 1–3, Titel, Bildspalte unter den Titeln, links unten nur die Kurzbeschreibung | view | intro | Projekt wählen |
| view | Titelbild vollflächig, Name groß hereingedreht | scenes | list | kleiner Footer von unten, Inhalt bleibt fix |
| scenes | Bilder ohne Titel, Strich-Anzeige unten | nächstes Bild | view | Bild wechseln |

Festgelegt:

- **Kein** automatischer Bildwechsel.
- **Kein** „Schließen“ und kein „Alle Projekte“.
- „msmr“ außerhalb von `list` gedimmt.
- Aktiver Titel scharf mit weichem, nahem Schatten, inaktive leicht unscharf.
- Weiche Unterlage hinter der Beschreibung: `#0000004d`, `blur(26px)`.
- Footer: Überschrift, Kurzbeschreibung, Projekt/Art/Eingabe, „Starten“.

### 3.2 index

Ebenen: `games → show`

| Ebene | Anordnung | Enter | Esc | Pfeile, Scrollen, Wischen |
|---|---|---|---|---|
| games | waagerecht: rechts vorn (groß), Mitte Showcase, links hinten (klein) | mittleres Projekt öffnen | – | drehen |
| show | senkrechte Trommel: unten vorn, Mitte, oben hinten | Spiel starten (neuer Tab) | zurück | drehen |

Festgelegt:

- Wenig Überlappung, die rechte Karte verdeckt die mittlere nur leicht.
- Neue Karten kommen von außerhalb ins Bild, nichts springt auf.
- Nur die Mitte ist klar. Nachbarn: `BLUR = 5.5`, dunkler Schleier `VEIL = .4`, Kanten ebenfalls unscharf.
- Kartenradius 43 px, 3D-Kante mit wenig Glanz, nur 2° Drehung.
- Unter dem Titel die Kurzbeschreibung, keine Technik- oder Bedienangaben.
- Positionen stehen in `SPOTS` und `VSPOTS`.

## 4. Phasen

### Phase 1: Sauber zerlegen

- [ ] **1.1** Bilder und Schriften auslagern. Skript als `tools/extract.py` anlegen, im Repo-Wurzelverzeichnis ausführen: `python3 tools/extract.py prototypes/evoke.html site`

```python
import base64, pathlib, re, sys

src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
(out / 'media').mkdir(parents=True, exist_ok=True)
(out / 'fonts').mkdir(exist_ok=True)
n = 0

def save(m):
    global n
    key, kind, data = m['key'], m['kind'], base64.b64decode(m['data'])
    if kind.startswith('font'):
        n += 1
        path = f'fonts/font{n}.woff2'
    else:
        path = f'media/{key}.jpg'
    (out / path).write_bytes(data)
    return (m['pre'] or '') + path

html = re.sub(r"(?P<pre>(?P<key>\w+):')?data:(?P<kind>[\w/+-]+);base64,(?P<data>[A-Za-z0-9+/=]+)",
              save, src.read_text(encoding='utf-8'))
(out / 'index.html').write_text(html, encoding='utf-8')
```

- [ ] **1.2** `site/` aufteilen in `index.html`, `style.css`, `app.js`, `projects.js` (nur Daten: Name, URL, Texte, Medien).
- [ ] **1.3** Schriften sinnvoll benennen (Bodoni Moda 400, 500, Italic variabel) und die OFL-Lizenz beilegen.
- [ ] **1.4** Playwright-Test: jede Zeile der Tabelle aus 3 als Test, Desktop 1440×900 und Hochformat 390×800.

**Fertig, wenn:** `site/` läuft über `python3 -m http.server`, sieht aus wie der Prototyp, Tests grün, keine Konsolenfehler.

### Phase 2: Echte Medien

Die jetzigen Bilder sind Platzhalter: Screenshots aus dem Desktop-Modus. Das Gekritzel bei Artizzzt stammt nicht aus echter Nutzung und muss raus.

- [ ] **2.1** Uli liefert Aufnahmen aus der Quest, je Projekt 3–5 Bilder, optional einen Clip von 5–8 s.
- [ ] **2.2** Vor dem Einbau prüfen: Was ist im Raum zu sehen? EXIF/GPS entfernen.
- [ ] **2.3** Bilder: längste Seite 1920 px, WebP oder JPEG, möglichst unter 300 KB.
- [ ] **2.4** Clips stumm kodieren:

```sh
ffmpeg -i in.mp4 -t 8 -an -vf "scale=1600:-2,fps=30" -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart out.mp4
```

- [ ] **2.5** Nur das sichtbare Medium und seine Nachbarn laden, Videos mit Poster. Aktuell wird alles sofort geladen.

**Fertig, wenn:** keine Platzhalter mehr, erster Aufruf unter 2 MB.

### Phase 3: Funktion ergänzen

- [ ] **3.1** Direktlinks und Zurück-Taste: Zustand in der URL (`#alchemist`, `#alchemist/2`) mit `history.pushState` und `popstate`. Esc und Browser-Zurück verhalten sich gleich.
- [ ] **3.2** Touch: auf echtem iPhone prüfen, ob jede Ebene ohne Tastatur erreichbar und verlassbar ist.
- [ ] **3.3** Tastatur und Screenreader: Fokus sichtbar, sinnvolle Labels, `prefers-reduced-motion` beachten.
- [ ] **3.4** `<title>`, Beschreibung, Open-Graph-Bild, Favicon.

### Phase 4: Test auf echten Geräten

Bisher nur in headless Chromium getestet.

- [ ] Safari (macOS, iOS), Firefox, Chrome.
- [ ] Quest Browser: Bedienung mit Controller und Händen, Bildrate.
- [ ] Falls es ruckelt: animiertes `filter: blur` durch vorab weichgezeichnete Bilder ersetzen und nur `opacity` überblenden.
- [ ] Trackpad: Scroll-Nachlauf darf nicht mehrere Einträge überspringen.

### Phase 5: Veröffentlichen

- [ ] Prüfen, ob Impressum und Datenschutzhinweis nötig sind (Uli entscheidet).
- [ ] Keine Fremd-Requests: Schriften und Medien selbst hosten.
- [ ] Deployment nach Entscheidung aus Abschnitt 2. Falls Docker auf Hetzner: Anleitung für Arcane schreiben.
- [ ] **Keinen** Link auf eine echte Online-Galerie von Artizzzt setzen: Dort reicht der Name zum Löschen.

## 5. Separat: GPS-Daten im Repo `afterworkphotos`

Unabhängig von dieser Seite. Im öffentlichen Repo enthalten die 16 Fotos unter `img originals/` GPS-Koordinaten (`img/2000/` ist sauber).

- [ ] Uli fragen, ob das gewollt ist. Ohne Zustimmung nichts ändern.
- [ ] Falls nicht: `exiftool -gps:all= -overwrite_original "img originals/"`, committen.
- [ ] Die alten Stände bleiben in der Historie. Eine Bereinigung mit `git filter-repo` plus Force-Push ist nicht umkehrbar: vorher Backup und ausdrückliche Freigabe.

## 6. Später, nur auf Wunsch

- Button „An Quest senden“ (Meta Web Launch: `https://www.oculus.com/open_url/?url=<kodierte URL>`).
- Hinweis je nach Gerät, ob WebXR verfügbar ist (`navigator.xr.isSessionSupported`).
