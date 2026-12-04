# Cadena de resposta · instruccions per a Claude

App estàtica (GitHub Pages) de repàs de l'RA1 (unitats 1 i 2) del mòdul 0053 (TES 1M). Llegeix `specs/001-repas-ra1-ra2/spec.md`, `DESIGN.md` i `content-map.md` abans de canviar res.
- Tot el text per a l'alumnat en català; cap afirmació fora de les fonts del mapa de continguts.
- Contingut només a `data/content.js`; després de canviar-lo, `node tests/check.mjs` i, si cal, `node tools/narration.mjs && python3 tools/voices.py`.
- Abans de publicar: `python3 tests/e2e.py http://localhost:8765/ /tmp/e2e 1920x1080` sense errors, i puja `version.json`.
