# Cadena de resposta · Repàs RA1 (unitats 1 i 2) · Logística sanitària en emergències

Activitat en línia de repàs per al mòdul **0053 Logística sanitària en emergències** (CFGM Emergències Sanitàries, grup **TES 1M**, Institut d'FP Sanitària Vall d'Hebron). Segueix el model de «Sentits Clínic» de FAR 1L: dues cadenes de 4 nivells, l'últim de cada una és un cas pràctic que es desbloqueja.

**Autor:** Rubén Vallejo Sáez · ISVH · ruben.vallejo@isvh.cat

**Accés:** https://rvs78.github.io/logistica05/ · correu `@isvh.cat` + contrasenya de classe de Logística (la de logistica01–04). Funciona a la pissarra digital (1920×1080), al portàtil (1366×768), a la tauleta i al mòbil.

| | Unitat 1 · Les emergències extraordinàries | Unitat 2 · La gestió dels desastres |
| --- | --- | --- |
| N1 Identifica | ordinària i extraordinària, equació del risc, origen | fases del desastre, mesures de gestió, plans |
| N2 Classifica | temps, víctimes, calamitat pública, efectes | models d'emergències, 112, funcions i àmbits de protecció civil, PROCICAT/INUNCAT/INFOCAT/PLASEQCAT, UME i Creu Roja |
| N3 Analitza | factors potenciadors, diorama 3D d'escenaris, avaluació, evacuació, cadena logística | principis, necessitats bàsiques, G/OIG/ONG, sigles, marc legal |
| N4 Actua (cas) | «Riuada a la comarca del Riberal»: 3 clips, targeta d'evolució, decisions i informe escrit | «Terratrèmol a Valdària»: sobirania i crida internacional, actors, principis, necessitats i informe escrit |

- **Nivells**: fitxa amb idees clau, imatges de les presentacions i veu (N1, a més, càpsula de vídeo) → 6 reptes. N4 s'obre en acabar N1–N3 de la mateixa unitat.
- **Motors**: test, vertader/fals, classificar en columnes, relacionar, ordenar en xebrons, etiquetar una imatge, completar amb banc de paraules, graella, escena 3D (diorama i piràmide), clip de vídeo i resposta oberta amb autoavaluació. Tot es fa amb ratolí, dit (toc-toc) o teclat.
- **Punts**: +10 encert · −3 error · −5 pista · +15 cada 3 encerts seguits. Nivell superat amb el 60 %.
- **Nota (1–10)** = 1 + 9 × (0,6 · mitjana N1–N3 + 0,4 · mitjana dels casos).
- **Informe PDF** (per a Classroom): nota, resultats per nivell, domini per criteri d'avaluació de la programació 0053, temes per repassar, informes escrits dels casos amb espai per al professor, respostes a revisar i adaptacions.
- **Accessibilitat**: mida de lletra, contrast alt, lletra de lectura fàcil (Atkinson Hyperlegible), sense animacions, lectura en veu alta i mode NESE.
- **Desar**: el progrés es desa al navegador; *Descarrega / Carrega la partida* per canviar d'ordinador.

## Mitjans
- Imatges de les presentacions «Emergències extraordinàries» (unitat 1) i «L'ajuda humanitària 2.5» (unitat 2), i il·lustracions generades amb IA de «Pla en marxa» (logistica04).
- 6 clips de vídeo generats amb IA (Veo 3.1 Lite, 8 s, 720p) per als casos; originals a la carpeta de Drive *LOGISTICA EMERGENCIES / REPAS*.
- Veu en català d'ElevenLabs (eleven-v4-turbo, veu «sarah», via OpenRouter), un MP3 per frase, muntada amb subtítols per `tools/voices.py`.
- Càpsules de vídeo amb Remotion (`../tools/remotion` a l'espai de treball) i portada amb HyperFrames.

## Desenvolupament
```bash
python3 -m http.server 8765                                   # http://localhost:8765
node tests/check.mjs                                          # contingut, fitxers i fórmula de nota
python3 tests/e2e.py http://localhost:8765/ /tmp/e2e 1920x1080 # partida completa + informe PDF
node tools/narration.mjs && python3 tools/voices.py <carpeta amb <id>-<n>.mp3>  # textos i veu (o un model .onnx de Piper)
```
Especificació (spec-driven): `PRODUCT.md`, `DESIGN.md` i `specs/001-repas-ra1-ra2/`. Contrasenya i pesos: `js/config.js`. Publicació: GitHub Pages des de `main` (carpeta arrel), sense compilació.
