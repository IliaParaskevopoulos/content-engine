import asyncio, sys, os, math, shutil
from playwright.async_api import async_playwright
CHECK = len(sys.argv) > 1 and sys.argv[1] == 'check'
OUT = '/home/claude/rec/frames'; KEYS = '/home/claude/rec/keys'
FAKE = open('/home/claude/rec/fake.js').read()
state = {'i': 0, 'x': 900, 'y': 500}
async def main():
    shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT); os.makedirs(KEYS, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx = await b.new_context(viewport={'width':1280,'height':720}, device_scale_factor=1.5, permissions=['clipboard-read','clipboard-write'])
        await ctx.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        pg = await ctx.new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FAKE)
        await pg.clock.install()
        await pg.goto('file:///home/claude/poiesis/index.html#app')
        await pg.clock.run_for(100)
        async def snap(n=1):
            for _ in range(n):
                await pg.clock.run_for(33)
                if not CHECK:
                    await pg.screenshot(path=f"{OUT}/{state['i']:05d}.jpg", type='jpeg', quality=92)
                state['i'] += 1
        async def key(name): await pg.screenshot(path=f"{KEYS}/{name}.jpg", type='jpeg', quality=80)
        async def hold(sec): await snap(int(sec * 30))
        async def move(sel, frames=16):
            bb = await pg.locator(sel).first.bounding_box()
            tx, ty = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
            sx, sy = state['x'], state['y']
            for k in range(1, frames + 1):
                t = k / frames; e = t * t * (3 - 2 * t)
                x, y = sx + (tx - sx) * e, sy + (ty - sy) * e
                await pg.mouse.move(x, y); await snap(1)
            state['x'], state['y'] = tx, ty
        async def click(sel, frames=16):
            await move(sel, frames); await pg.mouse.down(); await snap(2); await pg.mouse.up(); await snap(3)
        async def scroll_to(sel, frames=22, off=70):
            js = f"""(() => {{ const c = document.querySelector('#canvas'), e = document.querySelector('{sel}'); return [c.scrollTop, e.getBoundingClientRect().top - c.getBoundingClientRect().top + c.scrollTop - {off}]; }})()"""
            a, b2 = await pg.evaluate(js)
            for k in range(1, frames + 1):
                t = k / frames; e = t * t * (3 - 2 * t)
                await pg.evaluate(f"document.querySelector('#canvas').scrollTop = {a + (b2 - a) * e}"); await snap(1)
        async def typ(text, per=2):
            for ch in text: await pg.keyboard.type(ch); await snap(per)
        await pg.mouse.move(state['x'], state['y'])
        await hold(1.2)
        await click('[data-a=sample]'); await hold(1.2); await key('1-brief')
        await click('[data-a=brief-save]'); await hold(1.0)
        await click('#ci', 14)
        await typ('Google ads for our spring promo: 20% off annual plans')
        await hold(0.3); await pg.keyboard.press('Enter'); await hold(2.0); await key('2-streaming')
        await hold(1.6); await key('3-search-ad')
        await click('[data-a=shuffle]'); await hold(1.2); await click('[data-a=shuffle]'); await hold(1.0)
        await click('#stat'); await hold(1.8); await key('4-fixed-checks')
        await click('[data-a=view][data-v=edit]'); await hold(1.4); await key('5-edit')
        await click('[data-a=view][data-v=preview]'); await hold(0.6)
        await click('#ci', 18)
        await typ('Turn this into a LinkedIn post')
        await hold(0.3); await pg.keyboard.press('Enter'); await hold(2.2); await key('6-post-streaming')
        await hold(1.6); await key('7-post')
        await key('8-drawing'); await hold(1.4); await key('9-image')
        await move('#stage [data-a=dlimg]', 20); await hold(2.2); await key('10-end')
        print('frames', state['i'], 'seconds', round(state['i'] / 30, 1), errs)
        await b.close()
asyncio.run(main())
