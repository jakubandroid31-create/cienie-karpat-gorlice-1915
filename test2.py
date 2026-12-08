import asyncio, json
from playwright.async_api import async_playwright
JS = r"""
(i)=>{
 const G=CK.Game; CK.startMission(i,1); const out={i};
 const M=G.M, s=M.start[0];
 // reachability
 const tg=[]; M.objs.forEach(o=>tg.push(['obj '+o.id,o.x+(o.w>>1),o.y+o.h]));
 tg.push(['evac',M.evac[0]+1,M.evac[1]+1]);
 out.unreach=tg.filter(([n,x,y])=>!findPath(G.map,s[0]+.5,s[1]+.5,x,y,true)).map(t=>t[0]);
 // run AI 20 s with units idle to see if detected at start
 for(let k=0;k<400;k++) update(.05);
 out.alarmIdle=G.alarm.count; out.dead=G.units.filter(u=>u.dead).length;
 // save/load roundtrip
 const sv=JSON.stringify(makeSave()); out.saveKB=(sv.length/1024).toFixed(1);
 // cheat-complete
 G.alarm.on=false;
 G.enemies.forEach(e=>{e.dead=true;});
 G.objs.forEach(o=>{ if(o.kind==='docs')o.collected=true; else if(o.kind==='pris'){freePris(o)} else { explode(o.x+o.w/2,o.y+o.h/2); } });
 G.units.forEach(u=>{u.hp=100;u.dead=false});
 G.over=false;
 orderMove([0,1,2],M.evac[0]+1.5,M.evac[1]+1.5,true);
 out.paths=G.units.map(u=>u.path.length);
 for(let k=0;k<1500 && !G.over;k++) update(.05);
 out.won=G.over; out.unitsAt=G.units.map(u=>[u.x.toFixed(1),u.y.toFixed(1),u.dead]);
 out.goals=M.goals.map(goalDone);
 return out;
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':1366,'height':800})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/ck/build/index.html'); await pg.wait_for_timeout(500)
        for i in range(11):
            r=await pg.evaluate(JS,i); print(json.dumps(r,ensure_ascii=False))
            await pg.evaluate("CK.UI.closeAll()")
        print('ERR',errs[:5]); await b.close()
asyncio.run(main())
