import asyncio, json
from playwright.async_api import async_playwright
JS = r"""
()=>{
 const G=CK.Game; CK.startMission(0,1); const o={}; const run=s=>{for(let k=0;k<s*20;k++) update(.05)};
 const K=G.units[0],S=G.units[1],J=G.units[2]; const sentry=G.enemies[0];
 // approach from behind: sentry at 12,31 facing 0 (+x), looking 0 / 330
 K.posture='crawl'; setPath(K,10,32); run(8); o.kPos=[K.x,K.y]; o.sus=sentry.sus;
 issueTask(K,'knife',sentry); run(4); o.sentryDead=sentry.dead; o.alarm=G.alarm.count;
 issueTask(K,'carry',sentry); run(3); o.carry=!!K.carry; setPath(K,5,29); run(6); actPress && (G.sel=[0]); actPress('carry'); o.hidden=sentry.hidden;
 // cut wire
 issueTask(S,'cut',[12,24]); run(12); o.wireCut=G.map.O(12,24)===0;
 // decoy on patrol
 const pat=G.enemies[1]; doTask({x:K.x,y:K.y,dir:0,path:[],task:{type:'decoy',tgt:{x:pat.x+2,y:pat.y+1}}}); run(1); o.patState=pat.state;
 // snipe target
 const cel=G.enemies[2]; J.x=14.5;J.y=20.5; issueTask(J,'snipe',cel); run(2); o.celDead=cel.dead; o.ammo=J.ammo;
 // bomb
 S.x=9.5;S.y=12.5;S.path=[]; issueTask(S,'bomb',{x:8.5,y:9.5}); run(3); o.bombs=G.bombs.length; S.x=14.5;S.y=20.5; run(8); o.depot=G.objs[0].destroyed; o.alarmAfter=G.alarm.count;
 o.goals=G.M.goals.map(goalDone);
 const sv=makeSave(); Store.set('save_quick',sv); loadFrom('quick'); o.loaded=G.objs[0].destroyed && G.enemies[0].dead;
 return o;
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':1366,'height':800})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/ck/build/index.html'); await pg.wait_for_timeout(500)
        r=await pg.evaluate(JS); print(json.dumps(r,ensure_ascii=False)); print('ERR',errs[:5]); await b.close()
asyncio.run(main())
