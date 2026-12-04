"""Partida completa amb Playwright: resol els 8 nivells amb les respostes correctes, fa captures de cada repte i descarrega l'informe PDF.
Ús: python3 tests/e2e.py http://localhost:8765/ /tmp/e2e 1920x1080 [errors]
'errors' fa que el primer repte de cada nivell es respongui malament (per provar la retroacció)."""
import sys, os, asyncio, json
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/e2e'
W, H = (int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '1920x1080').split('x'))
MISTAKES = 'errors' in sys.argv
os.makedirs(OUT, exist_ok=True)

async def tap(pg, chip_sel, slot_sel):
    await pg.click(chip_sel); await pg.click(slot_sel)

async def solve(pg, t, wrong=False):
    ty = t['type']
    if ty == 'mc':
        a = t['a'] if not wrong else (t['a'] + 1) % len(t['opts'])
        sel = f'.opt[data-i="{a}"]'
        if not await pg.locator(sel).count(): sel = f'.opt:not([data-i="{t["a"]}"])'
        await pg.locator(sel).first.click()
    elif ty == 'tf':
        for i, it in enumerate(t['items']):
            v = it[1] if not (wrong and i == 0) else not it[1]
            await pg.click(f'.tflist li[data-i="{i}"] .vbtn[data-v="{1 if v else 0}"]')
    elif ty == 'sort':
        bins = [b['id'] for b in t['bins']]
        for i, (_, b) in enumerate(t['cards']):
            if wrong and i == 0: b = [x for x in bins if x != b][0]
            await tap(pg, f'.chip[data-id="c{i}"]', f'.bin[data-slot="{b}"]')
    elif ty in ('match', 'order'):
        p = 'd' if ty == 'match' else 'o'
        n = len(t['pairs'] if ty == 'match' else t['items'])
        order = list(range(n))
        if wrong: order[0], order[1] = order[1], order[0]
        for i in range(n): await tap(pg, f'.chip[data-id="{p}{order[i]}"]', f'[data-slot="{p}{i}"]')
    elif ty in ('label', 'gaps'):
        answers = [s['a'] for s in t['spots']] if ty == 'label' else __import__('re').findall(r'\[([^\]]+)\]', t['text'])
        pre = 's' if ty == 'label' else 'g'
        for i, a in enumerate(answers):
            chip = pg.locator('.tray .chip', has_text=a).first if not (wrong and i == 0) else pg.locator('.tray .chip').last
            await chip.click(); await pg.click(f'[data-slot="{pre}{i}"]')
    elif ty == 'grid':
        for r, row in enumerate(t['rows']):
            a = row[2] if not (wrong and r == 0) else (row[2] + 1) % len(row[1])
            await pg.click(f'.grrow[data-r="{r}"] .gopt[data-i="{a}"]')
    elif ty == 'open':
        await pg.fill('.open textarea', t['model'] + ' ' + t['model'])
        for c in await pg.locator('.checklist input').all(): await c.check()
    elif ty == 'scene3d' and t['scene'] == 'escenaris':
        for k, z in enumerate(t['zones']):
            await pg.click(f'.zbtn[data-z="{z["id"]}"]')
            ans = z['a'] if not (wrong and k == 0) else t['zones'][(k + 1) % 4]['a']
            await pg.locator('.chooser .gopt', has_text=ans).click()
    elif ty == 'scene3d':
        for i, (_, tier) in enumerate(t['cards']):
            if wrong and i == 0: tier = (tier + 1) % 3
            await tap(pg, f'.chip[data-id="p{i}"]', f'.tier[data-slot="{tier}"]')

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, accept_downloads=True)
        pg = await ctx.new_page()
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and '404' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(600)
        await pg.fill('[name=name]', 'Alumne Prova'); await pg.fill('[name=email]', 'prova@isvh.cat'); await pg.fill('[name=pass]', 'tes2026')
        await pg.click('#lg button'); await pg.wait_for_timeout(700); await pg.keyboard.press('Escape')
        content = json.loads(await pg.evaluate("import('./data/content.js').then(m => JSON.stringify(m.RAS))"))
        for ra in content:
            for li, L in enumerate(ra['levels']):
                await pg.click(f'[data-l="{L["id"]}"]'); await pg.wait_for_timeout(400)
                await pg.screenshot(path=f'{OUT}/{L["id"]}-0brief.png')
                await pg.click('#start'); await pg.wait_for_timeout(500)
                for i, t in enumerate(L['tasks']):
                    await pg.wait_for_timeout(350 if t['type'] != 'scene3d' else 1500)
                    if t['type'] == 'video':
                        await pg.screenshot(path=f'{OUT}/{L["id"]}-{i+1:02d}-video.png')
                        await pg.click('#next'); continue
                    await solve(pg, t, wrong=MISTAKES and i == (1 if L.get('case') else 0))
                    await pg.screenshot(path=f'{OUT}/{L["id"]}-{i+1:02d}-{t["type"]}.png', full_page=True)
                    assert not await pg.locator('#check').is_disabled(), f'check disabled at {L["id"]} {i}'
                    await pg.click('#check'); await pg.wait_for_timeout(250)
                    await pg.screenshot(path=f'{OUT}/{L["id"]}-{i+1:02d}-{t["type"]}-fb.png', full_page=True)
                    await pg.click('#next')
                await pg.wait_for_timeout(500)
                await pg.screenshot(path=f'{OUT}/{L["id"]}-9summary.png')
                await pg.click('#toBoard')
                await pg.wait_for_timeout(400)
        await pg.wait_for_timeout(1200)
        await pg.screenshot(path=f'{OUT}/zz-board.png', full_page=True)
        await pg.click('#rep'); await pg.wait_for_timeout(400)
        await pg.screenshot(path=f'{OUT}/zz-report.png', full_page=True)
        async with pg.expect_download() as dl: await pg.click('#pdf')
        d = await dl.value; await d.save_as(f'{OUT}/informe.pdf')
        st = await pg.evaluate('JSON.stringify({p: __app.state.points, c: __app.state.correct, e: __app.state.errors})')
        print('STATE', st)
        print('ERRORS', errs)
        await b.close()

asyncio.run(main())
