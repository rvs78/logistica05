import sys, asyncio
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/shots'
W, H = (int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '1920x1080').split('x'))
import os; os.makedirs(OUT, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H})
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(800)
        await pg.screenshot(path=f'{OUT}/01-login.png')
        await pg.fill('[name=name]', 'Prova Alumne'); await pg.fill('[name=email]', 'prova@isvh.cat'); await pg.fill('[name=pass]', 'tes2026')
        await pg.click('#lg button'); await pg.wait_for_timeout(900)
        await pg.screenshot(path=f'{OUT}/02-intro.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=f'{OUT}/03-board.png', full_page=True)
        print('ERRORS', errs)
        await b.close()
asyncio.run(main())
