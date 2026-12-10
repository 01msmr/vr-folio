# vr-folio

Übersichtsseite für msmr-VR-Projekte, Ziel: **https://vr.msmr.co**.
Statisches HTML/CSS/Vanilla-JS, kein Build-Schritt. Umgesetzt ist die Variante **index** (Kartenkarussell).

## Aufbau

| Pfad | Inhalt |
|---|---|
| `site/` | die Seite: `index.html`, `style.css`, `app.js`, `projects.js` (nur Daten), `media/` |
| `prototypes/index.html` | Referenz, unverändert (Bilder als Base64 eingebettet) |
| `prototypes/evoke.html` | **Archiviert.** Zweite Variante, wird nicht umgesetzt |
| `tools/extract.py` | zerlegt einen Prototyp in Dateien: `python3 tools/extract.py prototypes/index.html site` |
| `tests/index.test.js` | Playwright-Test (Desktop 1440×900, Hochformat 390×800) |
| `docs/PLAN.md` | ursprünglicher Plan |

## Lokal

```sh
cd site && python3 -m http.server 8765
NODE_PATH=$(npm root -g) node tests/index.test.js
```

## Bedienung

- **games**: Pfeile / Scrollen / Wischen drehen, Enter öffnet das mittlere Projekt.
- **show**: senkrechte Trommel, Enter startet das Spiel (neuer Tab), Esc zurück.
- Stellschrauben (`SPOTS`, `VSPOTS`, `BLUR`, `VEIL`) stehen oben in `site/app.js`. Werte nicht ohne Rücksprache ändern.

## Offen (siehe docs/PLAN.md)

- Phase 2: Die Bilder in `site/media/` sind Platzhalter (Desktop-Screenshots). Das Gekritzel bei Kan Artizzzt muss durch echte Quest-Aufnahmen ersetzt werden.
- Phase 3 ist fertig. Entscheidung Touch: kein Zurück-Knopf, Browser-Zurück und Tipp auf den Hintergrund genügen.
- Hosting: Netcup, der Pull von GitHub ist bei Uli schon eingerichtet. Der Webroot muss auf `site/` zeigen, sonst liefert vr.msmr.co weiter die Default-Seite.
- Phase 4 und 5 folgen nach den echten Medien.
