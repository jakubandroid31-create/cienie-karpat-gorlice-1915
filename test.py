import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1366,'height':800})
        errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append('console:'+m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/ck/build/index.html')
        await pg.wait_for_timeout(800)
        await pg.screenshot(path='shots/00_menu.png')
        for i in range(11):
            await pg.evaluate(f"CK.startMission({i},1)")
            await pg.wait_for_timeout(300)
            # simulate some seconds
            r = await pg.evaluate("""()=>{const G=CK.Game; for(let k=0;k<200;k++){ } return [G.enemies.length, G.units.map(u=>[u.x.toFixed(1),u.y.toFixed(1)]).join(' ')]}""")
            await pg.wait_for_timeout(1500)
            print(i, r, errs[-3:])
        print('ERRORS', errs[:10])
        await b.close()
asyncio.run(main())
