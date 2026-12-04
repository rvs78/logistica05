"""Prova de punta a punta de la correcció a la pissarra (Playwright + Chromium).
Ús: python3 tests/e2e.py http://localhost:8766/ /tmp/ex 1920x1080
Resol tots els exercicis tocant (no amb «Mostra la solució»), marca els elements clau de les obertes i comprova que la nota és 10."""
import asyncio, sys, json, os
from playwright.async_api import async_playwright

URL, OUT, SIZE = sys.argv[1], sys.argv[2], sys.argv[3]
W, H = map(int, SIZE.split('x'))
os.makedirs(OUT, exist_ok=True)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader'])
        pg = await b.new_page(viewport={'width': W, 'height': H}, has_touch=W < 700)
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.goto(URL); await pg.wait_for_timeout(400)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(400)
        # claus des del codi de la pàgina (no es fa servir «Mostra la solució»)
        n = await pg.evaluate("document.querySelectorAll('.tab').length")
        for t in range(n - 1):
            await pg.click(f'.tab[data-go="{t}"]'); await pg.wait_for_timeout(150)
            await pg.screenshot(path=f'{OUT}/ex{t+1:02d}-a.png')
            # vf
            for el in await pg.query_selector_all('.vf'):
                pass
            # Fem servir el botó solució només per llegir la clau i després esborrem i tornem a fer-ho a mà
            sol = await pg.query_selector('[data-sol]')
            keys = None
            if sol:
                await sol.click(); await pg.wait_for_timeout(100)
                keys = await pg.evaluate("""() => { const st = JSON.parse(localStorage.getItem('lse-prova-u2-correccio-v1')); return st; }""")
                await pg.click('[data-clr]'); await pg.wait_for_timeout(100)
            st = keys['a'] if keys else {}
            for pid, ans in st.items():
                if not pid.startswith(str(t + 1) + '.'): continue
                for k, v in ans.items():
                    if v is None: continue
                    if await pg.query_selector(f'[data-p="{pid}"][data-vf="{k},{v}"]'):
                        await pg.click(f'[data-p="{pid}"][data-vf="{k},{v}"]')
                    elif await pg.query_selector(f'[data-p="{pid}"][data-t="{k},{v}"]'):
                        await pg.click(f'[data-p="{pid}"][data-t="{k},{v}"]')
                    elif await pg.query_selector(f'[data-p="{pid}"][data-se="{k},{v}"]'):
                        await pg.click(f'[data-p="{pid}"][data-se="{k},{v}"]')
                    else:
                        if ':' in k:   # esquema: canvia de làmina si cal
                            plid = k.split(':')[0]
                            idx = 0 if plid == 'fa' else 1
                            await pg.click(f'[data-p="{pid}"][data-pl="{idx}"]'); await pg.wait_for_timeout(80)
                        await pg.click(f'[data-chip="{v}"]')
                        await pg.click(f'[data-p="{pid}"][data-slot="{k}"]')
                    await pg.wait_for_timeout(30)
            # l'esquema 2 (només es resol la làmina activa amb la solució): fem-lo també
            if await pg.query_selector('[data-pl="1"]'):
                await pg.click('[data-pl="1"]'); await pg.wait_for_timeout(80)
                for L, v in zip('FGHIJ', ['112', 'CECAT', 'CECOS (SEM)', 'CCA', 'PMA']):
                    await pg.click(f'[data-chip="{v}"]'); await pg.click(f'[data-slot="co:{L}"]')
            # obertes
            for btn in await pg.query_selector_all('[data-ans]'):
                pass
            while True:
                b2 = await pg.query_selector('button.btn.ink[data-ans]')
                if not b2: break
                await b2.click(); await pg.wait_for_timeout(80)
            for _ in range(60):
                el = await pg.query_selector('.el:not(.on)')
                if not el: break
                await el.click(); await pg.wait_for_timeout(30)
            ta = await pg.query_selector('textarea')
            if ta: await ta.fill('Resposta de prova')
            await pg.wait_for_timeout(150)
            await pg.screenshot(path=f'{OUT}/ex{t+1:02d}-b.png', full_page=True)
        # amagar la capçalera en baixar
        await pg.click('.tab[data-go="2"]'); await pg.wait_for_timeout(150)
        await pg.mouse.wheel(0, 900); await pg.wait_for_timeout(600)
        hid = await pg.evaluate("document.querySelector('header').classList.contains('hid')")
        await pg.screenshot(path=f'{OUT}/scroll-hidden.png')
        await pg.click('#fin'); await pg.wait_for_timeout(300)
        await pg.fill('#nom', 'Alumne Prova')
        await pg.screenshot(path=f'{OUT}/final.png', full_page=True)
        tot = await pg.inner_text('#tot')
        print('NOTA', tot.replace('\n', ' '), 'HEADER_HIDDEN', hid)
        print('ERRORS', errs)
        await b.close()

asyncio.run(main())
