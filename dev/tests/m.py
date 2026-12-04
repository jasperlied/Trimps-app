import asyncio, json, sys
from playwright.async_api import async_playwright
JS = """() => { const o={}; for (const id of %s) { const e=document.getElementById(id); if(!e){o[id]=null;continue;} const b=e.getBoundingClientRect(); const cs=getComputedStyle(e); o[id]=[Math.round(b.top),Math.round(b.bottom),Math.round(b.height),cs.marginTop,cs.paddingTop,cs.height]; } return o; }"""
IDS = sys.argv[1].split(',')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':891,'height':411}, is_mobile=True, has_touch=True, device_scale_factor=2.625, user_agent='Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')
        await ctx.add_init_script("navigator.serviceWorker && (navigator.serviceWorker.register = () => Promise.resolve())")
        pg = await ctx.new_page()
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(7000)
        for k,v in (await pg.evaluate(JS % json.dumps(IDS))).items(): print(k, v)
        if len(sys.argv)>2: await pg.screenshot(path=sys.argv[2])
        await b.close()
asyncio.run(main())
