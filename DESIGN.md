# DESIGN · «Cadena de resposta» · Repàs RA1 (unitats 1 i 2)

Pla fet amb el skill `frontend-design`. El professor demana que s'assembli a les presentacions del mòdul en color i tipografia, i que funcioni a la pissarra digital i al portàtil.

## Font del sistema visual

| Presentació | Fons | Tinta | Accent | Lletres |
| --- | --- | --- | --- | --- |
| Unitat 1 · Emergències extraordinàries | verd sàlvia molt pàl·lid `#DEF4DE` / `#F4F9FC` | `#3B4540` | verd `#3E804C`, magenta i taronja puntuals | Inter / DM Sans |
| Unitat 2 · L'ajuda humanitària | crema `#F7F3EC` i blau marí `#1E2742` | `#343B50` | indi `#3F4F8F`, terracota `#D9774B` / `#A9502A` | DM Serif Display (títols) + Inter / DM Sans |

## 1. Tokens

| Token | Valor | Ús |
| --- | --- | --- |
| `--navy` | `#1E2742` | capçalera, panells foscos, text gran |
| `--ink` | `#2B3142` | text |
| `--ra1` / `--ra1-t` | `#2F6B3E` / `#E2F1E1` | Unitat 1: cadena, pastilles, fons de nivell (AA sobre blanc) |
| `--ra2` / `--ra2-t` | `#3F4F8F` / `#E3E6F2` | Unitat 2 |
| `--case` / `--case-t` | `#A9502A` / `#F7E4D6` | només el nivell 4 (expedient, alertes, targeta d'evolució) |
| `--paper` | `#F7F3EC` | targetes de fitxa i informe |
| `--card` | `#FFFFFF` | reptes i fitxes arrossegables |
| `--ok` / `--ko` | `#1F7A4A` / `#B3261E` | encert / error, sempre amb icona i text |

**Lletres:** DM Serif Display (títols, com les presentacions) i DM Sans variable (cos i interfície). Lletra de lectura fàcil opcional: Atkinson Hyperlegible. Escala: base `clamp(17px, 1.05vw + 6px, 22px)` → a 1920 px ≈ 26 px de títol de repte i 20 px de cos; a 1366 px ≈ 20 / 17 px.

**Icones:** Tabler (MIT), traç 2 px, les mateixes que la presentació de l'ajuda humanitària.

## 2. Element memorable: la cadena

El tauler mostra cada unitat com la **cadena logística** de la presentació de la unitat 1 (quatre fletxes en xebró encadenades: Valoració → Aprovisionament → Transport → Distribució). Aquí els xebrons són els quatre nivells: Identifica → Classifica → Analitza → Actua. Es van omplint del color de la RA en acabar cada nivell; el quart és un **expedient segellat** en terracota amb un cadenat que s'obre amb una sola animació quan es desbloqueja. La numeració és real: és un recorregut en ordre.

```
Pissarra / portàtil (≥ 1100 px)
┌ capçalera navy: Cadena de resposta · correu · punts · ratxa · accessibilitat · ? · sortir ┐
│ U1 · Emergències extraordinàries         │ U2 · La gestió dels desastres               │
│ [foto de la presentació, tint sàlvia]    │ [foto de la presentació, tint indi]          │
│ ▶ Identifica ▶ Classifica ▶ Analitza ▶ ✉ │ ▶ Identifica ▶ Classifica ▶ Analitza ▶ ✉     │
│ progrés · estrelles                      │ progrés · estrelles                          │
└ Informe (s'activa amb els dos casos) ─────────────────────────────────────────────────┘
Mòbil: les dues RA en columna; els xebrons es tornen una llista vertical numerada.
```

## 3. Pantalles

- **Fitxa del nivell**: esquerra 55 % imatge de la presentació o càpsula de vídeo; dreta idees clau (3–5) amb icones i botó d'escoltar. Botó *Comença els reptes*.
- **Repte**: barra amb 6 punts de progrés i la pastilla de la RA; objectiu en una frase; zona d'interacció gran; peu fix amb *Pista (−5)* i *Comprova*; després, retroacció i *Continua*.
- **Cas (N4)**: format d'expedient: barra terracota amb el codi del cas, clip de vídeo a dalt, la narració amb subtítols, i els passos com a fulls numerats. La **targeta d'evolució** entra com un avís de la sala de coordinació.
- **Informe**: resum a pantalla + botó *Descarrega l'informe PDF*.

Text alineat a l'esquerra; línies ≤ 70 caràcters. Res de majúscules decoratives.

## 4. Moviment
- Un sol moment orquestrat: en obrir el tauler, els xebrons es dibuixen en ordre i el segell del cas, si s'ha desbloquejat, s'obre.
- Respostes: encert (vora verda i petit «clic»), error (sacseig curt), arrossegar (ombra i escala 1,03).
- `prefers-reduced-motion` i l'opció *Sense animacions* ho desactiven tot (inclòs l'autoplay dels vídeos).

## 5. Revisió contra els tòpics
- El fons crema amb serif i terracota és un dels tòpics generats, però aquí ve de la presentació del professor; per no caure-hi, la crema queda només a les targetes de fitxa i l'informe, el fons de cada RA és el tint de la seva presentació (sàlvia / indi) i la terracota es reserva per al nivell 4, on té un significat (urgència del cas).
- Sense targetes idèntiques amb ombra suau a tot arreu: els reptes són superfícies blanques amb vora de 2 px del color de la RA; les fitxes arrossegables tenen vora de 2 px i ombra només mentre s'arrosseguen.
- Sense etiquetes en majúscules ni cadenes amb punts mitjans a la interfície.
