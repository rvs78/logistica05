# Correcció de la prova · Unitat 2 · La gestió dels desastres

Correcció interactiva, per a la **pissarra digital**, de la prova escrita de la unitat 2 (RA1) del mòdul **0053 Logística sanitària en emergències** (CFGM Emergències Sanitàries, grup TES 1M, ISVH). Fa servir la versió adaptada de la prova del 27/11/2026.

**Accés:** https://rvs78.github.io/logistica05/

## Com funciona

- L'alumne surt a la pissarra i toca les respostes. Els exercicis 1, 2, 3, 6, 8, 9 a), 10 a) i 10 b) **es corregeixen sols** i en temps real (verd encert, rosa error). La nota surt sobre 10 a la capçalera.
- Els exercicis **4, 5, 7 i 9 b)** són oberts (✎). L'alumne hi pot escriure la resposta o dir-la en veu alta. Amb **Resposta** es mostren els elements clau de la rúbrica: el professorat toca els que hi surten (+0,1 cadascun).
- **Banc de termes**: toca un terme i després la casella. Es queda fix a dalt mentre es baixa per la pàgina.
- **Capçalera que s'amaga**: en baixar per la pàgina, la barra de navegació s'amaga perquè l'exercici ocupi tota la pantalla. Torna en pujar o amb el botó flotant de dalt a la dreta (mostra l'exercici i la nota).
- **Pantalla completa** amb el botó o la tecla **F**. **Lletra fàcil** canvia a Atkinson Hyperlegible.
- **Mostra la solució** i **Esborra l'exercici** a cada apartat. **Acaba** mostra la nota final, la qualificació, el desglossament per apartats, el que queda per fer i la llista de repàs. Es pot imprimir o desar en PDF amb el nom de l'alumne. **Nou alumne** ho esborra tot.
- El progrés es desa al navegador (`localStorage`), per si es recarrega la pàgina.

| # | Apartat | Tipus | Punts |
|---|---|---|---|
| 1 | Vertader o fals (10) | V/F, error −0,1 | 1 |
| 2 | Opció múltiple (8) | test, 0,25 cadascuna | 2 |
| 3 | Relaciona organitzacions (10) | relacionar | 1 |
| 4 | Ajuda i acció humanitària | oberta ✎ | 0,5 |
| 5 | La UME | oberta ✎ | 0,5 |
| 6 | Esquemes: fases del desastre (A–E) i coordinació a Catalunya (F–J) | banc de termes sobre imatges | 1 |
| 7 | Gestió de desastres i plans (a + b) | oberta ✎ | 1 |
| 8 | Seqüència del cas ERCC (A–J) | números 1–10 | 1 |
| 9 | Cas real: terratrèmol de Turquia i Síria | a) G/OIG/ONG · b) oberta ✎ | 1 |
| 10 | Cas fictici: riuada a Vilanoveta del Riu | a) preparació/resposta/recuperació · b) activació del pla | 1 |

**Canvi respecte a la clau en paper:** l'afirmació 1h (Pla Alfa) es corregeix com a **F**. El Pla Alfa és el pla de prevenció d'incendis forestals dels Agents Rurals, no el pla del SEM per a incidents amb múltiples víctimes. A l'esquema 1 s'hi ha afegit un banc de paraules amb un distractor («Prealerta»), perquè a la pissarra es respon tocant.

## Fitxers

`index.html` (tot el contingut i el codi), `img/` (il·lustracions de la prova, generades amb IA), `fonts/` (DM Serif Display, DM Sans i Atkinson Hyperlegible, llicència OFL). `tests/e2e.py` fa una correcció completa amb Playwright i comprova que la nota és 10.

```bash
python3 -m http.server 8766
python3 tests/e2e.py http://localhost:8766/ /tmp/ex 1920x1080
```
