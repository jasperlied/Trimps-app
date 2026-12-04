# Long-running browser holding the game; executes /home/claude/tools/cmd/*.js in order, writes results to .out
import asyncio, json, os, glob, time, traceback
from playwright.async_api import async_playwright
CMD='/home/claude/tools/cmd'
os.makedirs(CMD, exist_ok=True)
async def main():
    async with async_playwright() as p:
        ctx = await p.chromium.launch_persistent_context('/home/claude/tools/profile', executable_path='/usr/bin/google-chrome', headless=True, args=['--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'], viewport={'width':1400,'height':1000})
        pg = ctx.pages[0] if ctx.pages else await ctx.new_page()
        logs=[]
        pg.on('console', lambda m: logs.append(m.type+': '+m.text[:300]) if m.type in ('error',) else None)
        pg.on('pageerror', lambda e: logs.append('PAGEERR: '+str(e)[:300]))
        state={'pg':pg}
        while True:
            files = sorted(f for f in glob.glob(CMD+'/*.js') if not os.path.exists(f[:-3]+'.out'))
            for f in files:
                src=open(f).read()
                try:
                    if src.startswith('//NAV '):
                        url=src.split('\n')[0][6:].strip()
                        await pg.goto(url); await pg.wait_for_timeout(int(src.split('\n')[1][2:] or 5000) if src.split('\n')[1].startswith('//') else 5000)
                        res='navigated'
                    elif src.startswith('//SHOT '):
                        await pg.screenshot(path=src.split('\n')[0][7:].strip()); res='shot'
                    else:
                        res = await pg.evaluate(src)
                    out=json.dumps(res, default=str)
                except Exception as e:
                    out='EXC '+str(e)[:2000]
                out += '\nLOGS:\n'+'\n'.join(logs[-20:]); logs.clear()
                open(f[:-3]+'.out','w').write(out)
            await asyncio.sleep(0.3)
asyncio.run(main())
