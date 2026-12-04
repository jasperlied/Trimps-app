import asyncio, json, re
from playwright.async_api import async_playwright
store = {}
async def handler(route):
    req = route.request; url = req.url; m = req.method
    if req.headers.get('authorization') != 'Bearer ghp_test': return await route.fulfill(status=401, body='bad')
    if m == 'GET' and url.endswith('/gists?per_page=100'):
        lst = [{'id': gid, 'description': g['description'], 'files': {k: {} for k in g['files']}} for gid, g in store.items()]
        return await route.fulfill(status=200, content_type='application/json', body=json.dumps(lst), headers={'access-control-allow-origin':'*'})
    if m == 'POST' and url.endswith('/gists'):
        b = json.loads(req.post_data); gid = 'g1'; store[gid] = {'description': b['description'], 'files': {k: v['content'] for k,v in b['files'].items()}}
        return await route.fulfill(status=201, content_type='application/json', body=json.dumps({'id': gid}))
    mm = re.search(r'/gists/(\w+)$', url)
    if mm and m == 'PATCH':
        b = json.loads(req.post_data); store[mm.group(1)]['files'].update({k: v['content'] for k,v in b['files'].items()})
        return await route.fulfill(status=200, content_type='application/json', body='{}')
    if mm and m == 'GET':
        g = store[mm.group(1)]
        return await route.fulfill(status=200, content_type='application/json', body=json.dumps({'files': {k: {'content': v, 'truncated': False} for k,v in g['files'].items()}}))
    await route.fulfill(status=404, body='nf')
async def device(p, name, actions):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width':891,'height':411}, is_mobile=True)
    await ctx.add_init_script("navigator.serviceWorker && (navigator.serviceWorker.register = () => Promise.resolve())")
    await ctx.route('https://api.github.com/**', handler)
    pg = await ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(6000)
    await actions(pg)
    print(name, 'errs', errs[:3]); await b.close()
async def d1(pg):
    await pg.evaluate("() => { game.global.world = 777; }")  # mark device 1 save
    await pg.click('#cloudSaveBtn'); await pg.fill('input[type=password]', 'ghp_test'); await pg.click('text=Connect'); await pg.wait_for_timeout(2500)
    print('d1 cfg', await pg.evaluate("() => localStorage.getItem('trimpsAppCloud')"))
    print('store files', {k: len(v) for k,v in store['g1']['files'].items()}, json.loads(store['g1']['files']['meta.json']))
async def d2(pg):
    print('d2 world before', await pg.evaluate("() => game.global.world"))
    await pg.click('#cloudSaveBtn'); await pg.fill('input[type=password]', 'ghp_test'); await pg.click('text=Connect'); await pg.wait_for_timeout(2500)
    await pg.screenshot(path='C1.png')
    await pg.click('text=Yes, load it'); await pg.wait_for_timeout(7000)
    print('d2 world after', await pg.evaluate("() => game.global.world"), 'warp', await pg.evaluate("() => usingRealTimeOffline"))
async def main():
    async with async_playwright() as p:
        await device(p, 'device1', d1)
        await device(p, 'device2', d2)
asyncio.run(main())
