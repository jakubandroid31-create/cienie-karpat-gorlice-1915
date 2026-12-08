import asyncio, sys
from playwright.async_api import async_playwright
ONLY = sys.argv[1] if len(sys.argv) > 1 else 'all'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader'])
        pg = await b.new_page(viewport={'width': 1366, 'height': 800})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/ck/build/index.html'); await pg.wait_for_timeout(1200)
        if ONLY in ('all', 'menu'):
            await pg.screenshot(path='shots/a_menu.png')
            await pg.click('[data-go=prolog]'); await pg.wait_for_timeout(500)
            for k in range(4):
                await pg.click('#proNext'); await pg.wait_for_timeout(200)
            await pg.wait_for_timeout(3500); await pg.click('#proTxt'); await pg.wait_for_timeout(300)
            await pg.screenshot(path='shots/b_prolog.png')
            await pg.evaluate("CK.UI.selMission=3;CK.UI.selDiff=1;CK.UI.briefing()"); await pg.wait_for_timeout(300); await pg.click('#bText'); await pg.wait_for_timeout(200)
            await pg.screenshot(path='shots/c_brief.png')
        if ONLY in ('all', 'missions'):
            for i in range(11):
                await pg.evaluate(f"""()=>{{CK.startMission({i},1); const G=CK.Game; G.showCones=true; const o=G.objs[0]; const u=G.units[0];
                  const tx=(o.x+o.w/2)*0.55+u.x*0.45, ty=(o.y+o.h/2)*0.55+u.y*0.45; centerCam(tx,ty,true); G.cam.z=G.cam.tz=0.95; }}""")
                await pg.wait_for_timeout(1300)
                await pg.screenshot(path=f'shots/m{i:02d}.png')
        if ONLY in ('all', 'mobile'):
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
            mp = await ctx.new_page(); mp.on('pageerror', lambda e: errs.append(str(e)))
            await mp.goto('file:///home/claude/ck/build/index.html'); await mp.wait_for_timeout(800)
            await mp.screenshot(path='shots/x_mobile_menu.png')
            await mp.evaluate("CK.startMission(1,1); CK.UI.rotDismissed=true; CK.UI.layout()"); await mp.wait_for_timeout(1200)
            await mp.screenshot(path='shots/x_mobile_portrait.png')
            await mp.set_viewport_size({'width': 844, 'height': 390}); await mp.wait_for_timeout(1000)
            await mp.screenshot(path='shots/x_mobile_landscape.png')
        print('ERR', errs[:5]); await b.close()
asyncio.run(main())
