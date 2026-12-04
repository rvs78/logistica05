# Pla tècnic

- **Estructura**: `index.html` + mòduls ES (`js/app.js` encaminament i estat; `js/engines.js` motors; `js/dnd.js` arrossegar/toc-toc/teclat; `js/scene3d.js` three.js r128; `js/report.js` jsPDF; `js/logic.js` puntuació i nota; `data/content.js` tot el contingut).
- **Estat**: `localStorage` (`lse-repas-ra1ra2-v1`), millor intent per nivell, esborranys de les respostes obertes, temps actiu; fitxer `.cadena.json` signat per canviar d'ordinador.
- **3D**: diorama de 4 zones amb càmera orbital pròpia i marcadors projectats; piràmide de 3 pisos sincronitzada amb les caselles HTML. Alternativa 2D si no hi ha WebGL.
- **Vídeo**: clips Veo (OpenRouter) recomprimits a H.264 CRF 27, `faststart`, pòster WebP. Càpsules Remotion (una escena per frase de narració, subtítols cremats). Portada HyperFrames (GSAP).
- **Veu**: ElevenLabs `eleven-v4-turbo`, veu «sarah» (via OpenRouter), una frase per fitxer (Piper `ca-upc_ona-x-low` queda com a alternativa local), concatenades amb silencis; `tools/timings.json` dona els temps per als subtítols.
- **Proves**: `tests/check.mjs` (dades i fórmula) i `tests/e2e.py` (Playwright, 3 mides, amb errors provocats).
