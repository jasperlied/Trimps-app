import asyncio, json
from playwright.async_api import async_playwright
Q = """() => ({w: game.global.world, cell: game.global.lastClearedCell, warp: usingRealTimeOffline, spires: game.global.spiresCompleted, at: typeof atConfig!=='undefined' && atConfig.initialise.loaded, profile: autoTrimpSettings.ATprofile, portal: getPageSetting('autoPortal'), heHr: getPageSetting('heliumHrPortal'), dont: getPageSetting('heliumHrDontPortalBefore'), hd: getPageSetting('hdFarmSettings')[0].active, b: game.global.b, imps: Object.values(game.unlocks.imps).every(Boolean), perma: Object.values(game.permaBoneBonuses).map(x=>x.owned), charges: game.permaBoneBonuses.boosts.charges, single: Object.values(game.singleRunBonuses).map(x=>x.owned), offline: game.options.menu.offlineProgress.enabled, sw: !!navigator.serviceWorker.controller, profiles: Object.keys(JSON.parse(localStorage.getItem('atSettingsProfiles')||'{}'))})"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':412,'height':915}, is_mobile=True, has_touch=True, device_scale_factor=2.6, user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)[:200]))
        pg.on('console', lambda m: errs.append(m.text[:200]) if m.type=='error' else None)
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(9000)
        print('FIRST', json.dumps(await pg.evaluate(Q))); print('AS1', await pg.evaluate('() => game.options.menu.autoSave.enabled'))
        await pg.screenshot(path='m1.png')
        # landscape
        await pg.set_viewport_size({'width':915,'height':412}); await pg.wait_for_timeout(1500); await pg.screenshot(path='m2.png')
        # reload: controlled by SW now
        await pg.reload(); await pg.wait_for_timeout(8000)
        print('RELOAD', json.dumps(await pg.evaluate(Q)))
        # offline test
        await ctx.set_offline(True)
        await pg.reload(); await pg.wait_for_timeout(8000)
        print('OFFLINE', json.dumps(await pg.evaluate(Q)))
        # simulate being away 2h -> time warp
        await pg.evaluate("() => { save(); const g = JSON.parse(LZString.decompressFromBase64(localStorage.getItem('trimpSave1'))); const T = 2*3600000; g.global.lastOnline -= T; g.global.start -= T; localStorage.setItem('trimpSave1', LZString.compressToBase64(JSON.stringify(g))); game.options.menu.autoSave.enabled = 0; }")
        await pg.reload(); await pg.wait_for_timeout(6000)
        print('AWAY', json.dumps(await pg.evaluate("() => ({warp: usingRealTimeOffline, done: offlineProgress.ticksProcessed, max: offlineProgress.progressMax, w: game.global.world, at: atConfig.initialise.loaded})")))
        await pg.screenshot(path='m3.png')
        await pg.wait_for_timeout(30000)
        print('AWAY2', json.dumps(await pg.evaluate("() => ({warp: usingRealTimeOffline, done: offlineProgress.ticksProcessed, w: game.global.world, cell: game.global.lastClearedCell})")))
        print('ERRS', errs[:15]); print('AUTOSAVE', await pg.evaluate('() => game.options.menu.autoSave.enabled'))
        await b.close()
asyncio.run(main())
