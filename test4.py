import asyncio, json
from playwright.async_api import async_playwright
JS = r"""
()=>{
 const G=CK.Game; CK.startMission(0,1); const o={}; const run=s=>{for(let k=0;k<s*20;k++) update(.05)};
 const K=G.units[0],S=G.units[1],J=G.units[2]; const sentry=G.enemies[0];
 K.posture='crawl'; issueTask(K,'knife',sentry); o.t0=JSON.stringify(K.task&&K.task.type)+K.path.length;
 for(let s=0;s<14;s++){ run(1); if(sentry.dead) {o.knifeAt=s;break;} }
 o.k=[K.x.toFixed(1),K.y.toFixed(1),sentry.sus.toFixed(2),sentry.state,!!K.task]; o.sentryDead=sentry.dead;
 issueTask(S,'cut',[12,24]); o.sp=S.path.length+' '+JSON.stringify(S.task&&S.task.type);
 for(let s=0;s<25;s++){ run(1); if(G.map.O(12,24)===0){o.cutAt=s;break;} }
 o.s=[S.x.toFixed(1),S.y.toFixed(1),S.busy,!!S.task,S.path.length];
 S.x=9.5;S.y=12.5;S.path=[]; issueTask(S,'bomb',{x:8.5,y:8.5}); o.bp=S.path.length+' '+!!S.task+' inr '+(S.task&&taskInRange(S,S.task));
 run(2); o.b=[S.x.toFixed(1),S.y.toFixed(1),S.bombs,G.bombs.length,S.busy, !!S.task, G.alarm.count, S.dead, S.hp];
 return o;
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/ck/build/index.html'); await pg.wait_for_timeout(500)
        r=await pg.evaluate(JS); print(json.dumps(r,ensure_ascii=False)); print('ERR',errs[:5]); await b.close()
asyncio.run(main())
