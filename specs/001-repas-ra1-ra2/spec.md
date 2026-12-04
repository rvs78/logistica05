# Especificació 001 · «Fins al nivell 4» · Repàs RA1 (unitats 1 i 2)

- **Estat**: v1.0 (04-12-2026) · decisions del professor incorporades
- **Mòdul**: 0053 Logística sanitària en emergències · CFGM Emergències Sanitàries (TES) · grup TES 1M · ISVH
- **Unitats**: Unitat 1 · Les emergències extraordinàries · Unitat 2 · La gestió dels desastres. Totes dues pertanyen a l'RA1 (a la carpeta de Drive surten com a «RA1» i «RA2»); a la interfície es diuen «Unitat 1» i «Unitat 2»
- **Repositori**: `rvs78/logistica05` (GitHub Pages, branca `main`, carpeta arrel)
- **Model**: «Sentits Clínic» (`rvs78/anatomofisiologia04`, FAR 1L): estacions amb 4 nivells i un cas que es desbloqueja

Notació: `REQ-xx` requisit; acceptació en format **Donat / Quan / Aleshores**. Prioritat: **M** imprescindible · **S** convenient · **C** si hi ha temps.

## 0. Decisions del professor (04-12-2026)

| Pregunta | Decisió |
| --- | --- |
| Model d'app de FAR | A · Sentits Clínic (4 nivells per RA; el 4t és un cas que es desbloqueja) |
| Ús i avaluació | Informe PDF per lliurar a Classroom (nota 1–10, rúbrica, domini per RA i CA, respostes obertes) |
| Vídeo dels casos | Clips realistes generats amb IA + motion graphics · 6 clips de 8 s a 720p (≈ 2,40 $) |
| Publicació | Repositori nou `logistica05` |
| Estil | Colors i tipografia de les presentacions del mòdul, adaptats a pissarra digital i portàtil |

## 1. Històries d'usuari

| ID | Com a… | vull… | per… |
| --- | --- | --- | --- |
| HU-1 | alumne | entrar amb el correu de l'institut | que l'informe surti al meu nom |
| HU-2 | alumne | repassar les idees clau abans de cada nivell | saber què se'm preguntarà |
| HU-3 | alumne | fer exercicis variats (arrossegar, etiquetar, ordenar, 3D) | no avorrir-me i entendre-ho de diverses maneres |
| HU-4 | alumne | resoldre un cas pràctic amb vídeo | aplicar el que he après com un TES |
| HU-5 | alumne | rebre un informe amb nota i punts febles | saber què he de repassar per a l'examen |
| HU-6 | professor | projectar-ho a la pissarra digital i fer-ho en gran grup | corregir junts i comentar |
| HU-7 | professor | rebre un PDF uniforme a Classroom | avaluar i veure errors del grup |
| HU-8 | alumne NESE | lletra gran, lectura en veu alta i pistes sense penalització | poder fer-ho com la resta |

## 2. Requisits funcionals

### 2.1 Entrada i sessió
**REQ-01 (M)** Entrada amb correu `@isvh.cat` i la contrasenya de classe de Logística (`tes2026`, comprovada per SHA-256 com a `logistica01`–`04`). Barrera d'aula, no de seguretat.
**REQ-02 (M)** Sobre d'instruccions en entrar (vídeo de portada, com es juga, puntuació, nivells). Es pot reobrir des de la capçalera.
**REQ-03 (M)** Progrés desat al navegador (`localStorage`, clau `lse-repas-ra1ra2-v1`) a cada resposta. Botons *Descarrega la partida* / *Carrega una partida* (fitxer `.json`) per canviar d'ordinador.

### 2.2 Estructura
**REQ-04 (M) Tauler amb dues cadenes**, una per RA, de 4 nivells cadascuna (8 nivells):

| Nivell | Fase | Nivell cognitiu | Què es fa |
| --- | --- | --- | --- |
| N1 | **Identifica** | recordar | fitxa amb imatges de la presentació + càpsula de vídeo amb veu → 6 reptes |
| N2 | **Classifica** | comprendre | 6 reptes de classificar, relacionar i etiquetar |
| N3 | **Analitza** | aplicar | 6 reptes amb escena 3D, ordenar i analitzar escenaris |
| N4 | **Actua** · cas pràctic | analitzar / avaluar | expedient amb 3 clips de vídeo, veu, targeta d'evolució, decisions i informe escrit |

- Donat un nivell N1–N3 acabat, aleshores s'obre el següent de la mateixa RA.
- **REQ-05 (M) Desbloqueig del cas**: N4 s'obre quan N1, N2 i N3 de la mateixa unitat estan acabats. Es veu tancat (sobre segellat) i diu què falta.
- Les dues RA són independents: es pot començar per qualsevol.
- Un nivell es considera **superat** amb ≥ 60 % d'encert; si no, es pot repetir (es desa el millor intent).

**REQ-06 (M) Bastida**: objectiu visible a cada repte, pista graduada (−5 punts; gratuïta en mode NESE), retroacció explicada després de comprovar, primer repte de N1 amb exemple.

### 2.3 Motors d'activitat (tots amb ratolí, dit i teclat)
**REQ-07 (M)** Tipus: test (1 resposta), vertader/fals amb justificació, classificar en columnes (arrossegar o tocar-tocar), relacionar parelles, ordenar una seqüència, etiquetar una imatge (arrossegar etiquetes a punts), completar text amb banc de paraules, escena 3D (girar i tocar zones), decisió de cas amb conseqüència, resposta oberta amb autoavaluació per llista de control.

### 2.4 Mitjans
**REQ-08 (M)** Imatges de les presentacions del mòdul (unitat 1 «Emergències extraordinàries», unitat 2 «L'ajuda humanitària») i il·lustracions generades amb IA, marcades com a tals.
**REQ-09 (M)** Veu en català (TTS) a les fitxes dels nivells i als casos, amb subtítols.
**REQ-10 (M)** Motion graphics: 2 càpsules (una per RA, Remotion) i portada animada (HyperFrames).
**REQ-11 (M)** 6 clips de vídeo realistes (IA, 8 s, 720p, so ambient): 3 per cas (arribada, evolució, desenlace).
**REQ-12 (S)** Efectes 3D: diorama d'escenaris (U1 N3) i piràmide de la protecció civil (U2 N2).

### 2.5 Puntuació i informe
**REQ-13 (M)** Punts de joc: +10 encert · −3 error · −5 pista · +15 cada 3 encerts seguits (com les apps de FAR).
**REQ-14 (M)** Nota 1–10 = 1 + 9 × (0,60 · mitjana d'encert de N1–N3 + 0,40 · mitjana dels 2 casos). Encert = encerts ÷ (encerts + errors + ½ pistes). Les respostes obertes compten ½ conceptes clau detectats + ½ autoavaluació.
**REQ-15 (M)** Informe PDF A4 (per a Classroom): capçalera amb mòdul, cicle, grup i centre; nota; domini per RA, per nivell i per criteri d'avaluació; temps; respostes obertes amb autoavaluació i espai per al professor; adaptacions actives.
**REQ-16 (M)** L'informe es pot generar quan s'han fet els dos casos (o, amb avís, en qualsevol moment: «informe parcial»).

### 2.6 Pantalla i accessibilitat
**REQ-17 (M)** Disseny per a pissarra digital 1920×1080 (tocs grans ≥ 56 px, text base ≥ 20 px) i portàtil 1366×768 sense desplaçament horitzontal; usable en mòbil (390 px).
**REQ-18 (M)** Panell d'accessibilitat: mida de lletra, contrast alt, lletra de lectura fàcil (Atkinson Hyperlegible), sense animacions, lectura en veu alta, mode NESE (pistes sense penalització i una opció incorrecta menys).
**REQ-19 (M)** Català a tota l'app; termes i sigles tal com les presentacions i els exàmens del mòdul.

## 3. Restriccions
- Estàtica, sense servidor ni compilació; llibreries locals a `vendor/` (three r128, jsPDF 2.5.1).
- Cap afirmació fora de les fonts (presentacions, refors, examen RA2 v2, Simulacre de gestió de crisi). Vegeu `content-map.md`.
- Sense imatges de persones reals identificables ni logos d'organitzacions.

## 4. Criteris d'acceptació globals
1. Partida completa (8 nivells + informe) amb Playwright sense errors de consola.
2. Captures a 1920×1080, 1366×768 i 390×844 sense desbordaments.
3. Cada repte té resposta correcta verificada contra la font (`tests/check.mjs`).
4. Informe PDF de 2–4 pàgines generat i llegible.
