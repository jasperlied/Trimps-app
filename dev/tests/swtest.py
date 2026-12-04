import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':891,'height':411}, is_mobile=True)
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)[:150]))
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(7000)
        await pg.reload(); await pg.wait_for_timeout(6000)
        print('ctrl', await pg.evaluate("() => !!navigator.serviceWorker.controller"), 'cloud', await pg.evaluate("() => !!document.getElementById('cloudSaveBtn')"))
        await ctx.set_offline(True); await pg.reload(); await pg.wait_for_timeout(6000)
        print('offline cloud', await pg.evaluate("() => !!document.getElementById('cloudSaveBtn')"), 'world', await pg.evaluate("() => game.global.world"))
        print('errs', errs[:3]); await b.close()
asyncio.run(main())
