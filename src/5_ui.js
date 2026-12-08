/* ==========================================================
   INTERFEJS, MENU, PROLOG, STEROWANIE (mysz, klawiatura, dotyk)
   ========================================================== */
const UI = {
  stack: [], hudT: 0, rotDismissed: false,
  show(id, push = true) { $$('.screen').forEach(s => s.classList.remove('on')); const el = $('#s-' + id); if (el) el.classList.add('on'); if (push) this.stack.push(id); this.cur = id; MenuMap.cv.style.display = (Game.state === 'play' && id !== 'prolog') ? 'none' : 'block'; MenuMap.on = MenuMap.cv.style.display === 'block'; },
  back() { this.stack.pop(); const prev = this.stack.pop(); if (prev) { this.open(prev); } else if (Game.state === 'play') { this.resume(); } else this.open('title'); },
  closeAll() { $$('.screen').forEach(s => s.classList.remove('on')); this.stack = []; this.cur = null; },
  open(id) {
    Snd.sfx('click');
    if (id === 'title') { this.stack = []; this.titleRefresh(); }
    if (id === 'new') this.buildMissionList();
    if (id === 'load') this.buildSlots();
    if (id === 'hist') this.histTab(this.histCur || 'm');
    if (id === 'dl') this.buildDl();
    if (id === 'set') this.buildSettings();
    if (id === 'prolog') { Prolog.start(); return; }
    this.show(id);
  },
  layout() {
    document.documentElement.style.setProperty('--ui', Settings.uiScale);
    document.body.classList.toggle('touch', isTouchDev());
    const inGame = Game.state === 'play';
    R.top = inGame ? $('#topbar').getBoundingClientRect().height : 0;
    R.bot = inGame ? $('#hud').getBoundingClientRect().height : 0;
    if (inGame && isTouchDev() && window.innerHeight > window.innerWidth * 1.15 && !this.rotDismissed) $('#rotTip').style.display = 'block'; else $('#rotTip').style.display = 'none';
  },
  toast(msg, cls) {
    const box = $('#toasts'); const t = document.createElement('div'); t.className = 'toast ' + (cls || ''); t.textContent = msg; box.appendChild(t);
    while (box.children.length > 4) box.removeChild(box.firstChild);
    setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 600); }, 3200);
  },
  hint(html) { $('#hintTxt').innerHTML = html; $('#hint').style.display = 'block'; Snd.sfx('type'); },
  titleRefresh() {
    const c = $('#mContinue'); const n = Progress.unlocked;
    if (n > 0 || Progress.done[0]) { c.style.display = 'block'; const next = Math.min(10, Math.max(1, Progress.last || n)); $('#mContinueSub').textContent = `${MISSIONS[next].code}: ${MISSIONS[next].title} · ${Object.keys(Progress.done).filter(k => k > 0).length}/10 ukończonych`; c.onclick = () => { Snd.init(); this.selMission = next; this.selDiff = Progress.diff; this.briefing(); }; }
    else c.style.display = 'none';
  },
  /* ----- lista misji ----- */
  buildMissionList() {
    const L = $('#mlist'); L.innerHTML = ''; if (this.selMission === undefined) this.selMission = Math.min(10, Progress.unlocked); if (this.selDiff === undefined) this.selDiff = Progress.diff;
    $('#testAll').checked = !!Progress.testAll;
    MISSIONS.forEach((M, i) => {
      const lock = !Progress.testAll && i > Progress.unlocked; const d = document.createElement('div');
      d.className = 'mcard' + (i === this.selMission ? ' sel' : '') + (lock ? ' lock' : '');
      const best = Progress.best[i];
      d.innerHTML = `<b>${esc(M.code)}: ${esc(M.title)}</b><span>${esc(M.date)} · ${esc(M.place)}</span>${Progress.done[i] ? `<i>✔ ${best ? fmtTime(best.t) : ''}</i>` : lock ? '<i>🔒</i>' : ''}`;
      d.onclick = () => { if (lock) { this.toast('Misja zablokowana – ukończ poprzednią lub włącz tryb testowy.', 'bad'); return; } this.selMission = i; Snd.sfx('click'); this.buildMissionList(); };
      L.appendChild(d);
    });
    $$('#diffSeg button').forEach(b => { b.classList.toggle('on', +b.dataset.d === this.selDiff); b.onclick = () => { this.selDiff = +b.dataset.d; Progress.diff = this.selDiff; saveProgress(); this.buildMissionList(); Snd.sfx('click'); }; });
  },
  briefing(fromPause) {
    const M = MISSIONS[this.selMission]; this.briefFromPause = !!fromPause;
    $('#bTitle').textContent = `${M.code}: ${M.title}`;
    $('#bMeta').innerHTML = `<b>Data:</b> ${esc(M.date)} · <b>Miejsce:</b> ${esc(M.place)} · <b>Pora:</b> ${TOD[M.tod].name} · <b>Trudność:</b> ${DIFFS[this.selDiff].name}`;
    $('#bGoals').innerHTML = M.goals.map(g => `<li${g.opt ? ' style="opacity:.75;font-style:italic"' : ''}>${esc(g.text)}</li>`).join('');
    $('#bEq').innerHTML = `<b>Wyposażenie:</b> ładunki ×${M.eq.bombs}, granaty dymne ×${M.eq.smoke}, naboje snajperskie ×${M.eq.ammo}, apteczki ×${M.eq.meds}, pistolety ×8 naboi.`;
    const map = buildMission(this.selMission); const bm = $('#briefMap'); const g = bm.getContext('2d'); g.drawImage(miniBase(bm, map), 0, 0);
    const k = bm.width / (N * 64), P = (x, y) => [bm.width / 2 + (x - y) * 32 * k, (x + y) * 16 * k];
    M.objs.forEach(o => { const [x, y] = P(o.x + o.w / 2, o.y + o.h / 2); g.fillStyle = '#ffd040'; g.strokeStyle = '#000'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); g.stroke(); });
    M.start.forEach(([sx, sy]) => { const [x, y] = P(sx, sy); g.fillStyle = '#60e060'; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); });
    const E = M.evac, [ex, ey] = P(E[0] + E[2] / 2, E[1] + E[3] / 2); g.strokeStyle = '#7ab8ff'; g.lineWidth = 2; g.strokeRect(ex - 6, ey - 4, 12, 8);
    M.enemies.forEach(e => { const p = e.path ? e.path[0] : [e.x, e.y]; const [x, y] = P(p[0], p[1]); g.fillStyle = '#c03020'; g.fillRect(x - 1.5, y - 1.5, 3, 3); });
    $('#bGo').textContent = fromPause ? 'Wróć do misji ▸' : 'Do boju ▸';
    this.show('brief');
    typeText($('#bText'), M.brief);
  },
  /* ----- zapisy ----- */
  buildSlots() {
    const box = $('#slots'); box.innerHTML = ''; const inGame = Game.state === 'play' && !Game.over;
    ['quick', 1, 2, 3].forEach(sl => {
      const s = Store.get('save_' + sl, null); const d = document.createElement('div'); d.className = 'slot';
      const info = s ? `${MISSIONS[s.mi].code}: ${MISSIONS[s.mi].title}<div class="d">${DIFFS[s.diff].name} · czas ${fmtTime(s.t)} · ${new Date(s.date).toLocaleString('pl-PL')}</div>` : '<span class="d">— pusty —</span>';
      d.innerHTML = `<div><b>${sl === 'quick' ? 'Szybki zapis (F5/F9)' : 'Slot ' + sl}</b><br>${info}</div><div class="row"></div>`;
      const row = d.querySelector('.row');
      if (inGame) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Zapisz'; b.onclick = () => { saveTo(sl); this.buildSlots(); }; row.appendChild(b); }
      if (s) { const b = document.createElement('button'); b.className = 'btn red'; b.textContent = 'Wczytaj'; b.onclick = () => loadFrom(sl); row.appendChild(b); const x = document.createElement('button'); x.className = 'btn ghost'; x.textContent = '🗑'; x.title = 'Usuń zapis'; x.onclick = () => { if (confirmBox('Usunąć ten zapis?')) { Store.del('save_' + sl); this.buildSlots(); } }; row.appendChild(x); }
      box.appendChild(d);
    });
    $('#loadNote').style.display = inGame ? 'none' : 'block';
  },
  /* ----- historia ----- */
  histTab(t) {
    this.histCur = t; $$('#histTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); const B = $('#histBody');
    if (t === 'm') B.innerHTML = MISSIONS.map((M, i) => `<h3>${esc(M.code)}: ${esc(M.title)} ${Progress.done[i] ? '✔' : ''}</h3><p><i>${esc(M.date)} · ${esc(M.place)} · ${TOD[M.tod].name}</i><br>${esc(M.brief.split('\n\n')[0])}</p><p style="font-size:.85rem"><b>Cele:</b> ${M.goals.map(g => esc(g.text)).join(' · ')}</p>`).join('');
    if (t === 'h') B.innerHTML = HISTORY;
    if (t === 'o') { B.innerHTML = HEROES.map((h, i) => `<div class="hero"><canvas width="96" height="114" id="hp${i}"></canvas><div><h3 style="margin-top:0">${esc(h.name)}</h3><p><b>${esc(h.role)}</b><br>${esc(h.bio)}</p><p style="font-size:.85rem"><b>Umiejętności:</b> ${h.acts.map(a => `${ACTS[a].ic} ${ACTS[a].l} (<kbd>${ACTS[a].k}</kbd>)`).join(', ')}</p></div></div>`).join('') + '<p style="font-size:.85rem"><i>Oddział „Wataha Karpacka” i jego członkowie to postacie fikcyjne.</i></p>'; HEROES.forEach((h, i) => drawPortrait($('#hp' + i), i)); }
    if (t === 's') B.innerHTML = CONTROLS;
  },
  /* ----- pobieranie ----- */
  buildDl() {
    const has = !REPO_URL.includes('__REPO__'); const rel = REPO_URL + '/releases/latest/download/';
    const P = [
      { k: 'android', ic: '🤖', t: 'Android', f: '.apk · telefon i tablet', d: 'Instalator .apk budowany przez GitHub Actions (Capacitor). Możesz też dodać grę do ekranu głównego jako PWA.', file: 'CienieKarpat-android.apk' },
      { k: 'ios', ic: '🍎', t: 'iOS / iPadOS', f: 'PWA · .ipa (Xcode)', d: 'Safari → Udostępnij → „Do ekranu początkowego”: pełny ekran, działa offline. Plik .ipa wymaga podpisu Apple w Xcode – instrukcja jest w zestawie.', file: null },
      { k: 'windows', ic: '🪟', t: 'Windows', f: '.exe x64 · instalator / przenośna', d: 'Wersja desktopowa (Electron) z obsługą pełnego ekranu (F11).', file: 'CienieKarpat-Setup-x64.exe' },
      { k: 'linux', ic: '🐧', t: 'Linux', f: '.AppImage / .tar.gz x64', d: 'Uruchom bez instalacji: chmod +x i start.', file: 'CienieKarpat-linux-x64.AppImage' }
    ];
    $('#dlGrid').innerHTML = P.map(p => `<div class="dlc"><div class="ic">${p.ic}</div><h3>${p.t}</h3><p><b>${p.f}</b></p><p>${p.d}</p>${p.file ? `<a class="btn red" ${has ? `href="${rel + p.file}" target="_blank" rel="noopener"` : 'aria-disabled="true" style="opacity:.5;pointer-events:none"'}>⬇ Pobierz ${p.file.split('.').pop() === 'apk' ? '.apk' : p.file.endsWith('.exe') ? '.exe' : '.AppImage'}</a>` : ''}<button class="btn" data-kit="${p.k}">📦 Zestaw budowania (.zip)</button></div>`).join('') + (has ? `<p style="grid-column:1/-1;font-size:.8rem">Wszystkie wydania: <a href="${REPO_URL}/releases" target="_blank" rel="noopener">${REPO_URL}/releases</a></p>` : '<p style="grid-column:1/-1;font-size:.8rem">Linki do gotowych instalatorów pojawią się po podpięciu repozytorium GitHub z automatycznym budowaniem.</p>');
    $$('[data-kit]').forEach(b => b.onclick = () => { const z = makeZip(kitFiles(b.dataset.kit, SRC_HTML)); download(z, `CienieKarpat-${b.dataset.kit}-zestaw.zip`); });
  },
  /* ----- ustawienia ----- */
  buildSettings() {
    const F = $('#setForm'); const rows = [
      ['music', 'Głośność muzyki', 'range', 0, 1, .05], ['sfx', 'Głośność efektów (SFX)', 'range', 0, 1, .05], ['camSpeed', 'Prędkość kamery', 'range', .3, 2.5, .1], ['uiScale', 'Skala interfejsu', 'range', .75, 1.4, .05],
      ['res', 'Rozdzielczość renderowania', 'sel', [['auto', 'Auto (dynamiczna)'], ['native', 'Natywna (pełne DPI)'], ['1', '100%'], ['0.75', '75%'], ['0.5', '50% (wydajność)']]],
      ['quality', 'Jakość tekstur terenu', 'sel', [['high', 'Wysoka'], ['med', 'Średnia'], ['low', 'Niska']]], ['fps', 'Limit klatek', 'sel', [['60', '60 / odświeżanie ekranu'], ['30', '30 (oszczędzanie baterii)']]],
      ['control', 'Tryb sterowania', 'sel', [['auto', 'Automatyczny'], ['mouse', 'Mysz + klawiatura'], ['touch', 'Dotykowy']]], ['orient', 'Orientacja (mobile)', 'sel', [['auto', 'Dowolna'], ['landscape', 'Blokuj poziomą (pełny ekran)']]],
      ['edge', 'Przewijanie krawędzią ekranu', 'chk'], ['cones', 'Stożki wzroku zawsze widoczne', 'chk'], ['invertPan', 'Odwrócone przesuwanie dotykiem', 'chk'], ['haptics', 'Wibracje (mobile)', 'chk'], ['showFps', 'Licznik FPS i rozdzielczości', 'chk']
    ];
    F.innerHTML = '';
    rows.forEach(([k, l, type, a, b, st]) => {
      const lab = document.createElement('label'); lab.textContent = l; F.appendChild(lab); let el;
      if (type === 'range') { el = document.createElement('input'); el.type = 'range'; el.min = a; el.max = b; el.step = st; el.value = Settings[k]; el.oninput = () => { Settings[k] = +el.value; this.applySettings(k); }; }
      if (type === 'sel') { el = document.createElement('select'); a.forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; el.appendChild(o); }); el.value = String(Settings[k]); el.onchange = () => { Settings[k] = k === 'fps' ? +el.value : el.value; this.applySettings(k); }; }
      if (type === 'chk') { el = document.createElement('input'); el.type = 'checkbox'; el.checked = !!Settings[k]; el.style.cssText = 'width:1.4rem;height:1.4rem'; el.onchange = () => { Settings[k] = el.checked; this.applySettings(k); }; }
      F.appendChild(el);
    });
  },
  applySettings(k) {
    saveSettings(); Snd.applyVol();
    if (k === 'res' || k === 'uiScale' || k === 'control') { R.dyn = 1; resize(); if (Game.state === 'play') this.buildHUD(); }
    if (k === 'quality' && Game.state === 'play') prepareLevelGfx();
    if (k === 'cones') Game.showCones = Settings.cones;
    if (k === 'music' && Settings.music > 0) Snd.init();
  },
  /* ----- gra ----- */
  enterGame() {
    this.closeAll(); MenuMap.on = false; MenuMap.cv.style.display = 'none';
    $('#topbar').style.display = 'flex'; $('#hud').style.display = 'flex'; $('#hint').style.display = 'none';
    $('#tbTitle').textContent = `${Game.M.code}: ${Game.M.title} — ${Game.M.date}`;
    this.buildHUD(); this.goals(); this.layout(); drawMini(true);
    if (Settings.orient === 'landscape' && isTouchDev()) goFull(true);
    WakeLock.on();
  },
  exitGame() { Game.state = 'menu'; Game.over = true; $('#topbar').style.display = 'none'; $('#hud').style.display = 'none'; $('#hint').style.display = 'none'; $('#rotTip').style.display = 'none'; Snd.setMode('menu'); WakeLock.off(); R.top = R.bot = 0; this.open('title'); },
  buildHUD() {
    const P = $('#ports'); P.innerHTML = '<i class="rivet" style="left:2px;top:2px"></i><i class="rivet" style="right:2px;bottom:2px"></i>';
    Game.units.forEach((u, i) => {
      const h = HEROES[u.hero];
      const d = document.createElement('div'); d.className = 'port'; d.innerHTML = `<canvas width="86" height="100"></canvas><span class="k">${i + 1}</span><span class="st"></span><div class="hp"><div></div></div><div class="nm">${h.short}</div>`;
      drawPortrait(d.querySelector('canvas'), u.hero);
      d.onclick = ev => { selectHero(u.hero, ev.shiftKey || ev.ctrlKey); };
      d.ondblclick = () => { centerCam(u.x, u.y); };
      P.appendChild(d);
    });
    this.lastActsKey = null; this.refreshHUD(true);
    $('#mini').width = 240; $('#mini').height = 120; R.mini = null;
  },
  refreshHUD(force) {
    if (Game.state !== 'play') return;
    $$('#ports .port').forEach((d, i) => { const u = Game.units[i]; if (!u) return; d.classList.toggle('sel', Game.sel.includes(u.hero)); d.querySelector('.hp div').style.width = u.hp + '%'; d.querySelector('.st').textContent = u.dead ? '✝' : u.carry ? '🧍' : u.posture === 'crawl' ? '🐍' : ''; d.style.opacity = u.dead ? .45 : 1; });
    // akcje
    const u = primary(); const acts = u ? HEROES[u.hero].acts : [];
    const cnt = a => !u ? '' : a === 'bomb' || a === 'remote' ? u.bombs : a === 'smoke' ? u.smoke : a === 'snipe' ? u.ammo : a === 'heal' ? u.meds : a === 'pistol' ? u.pistol : a === 'bind' ? u.ropes : a === 'detonate' ? Game.bombs.filter(b => b.remote).length : '';
    const key = (u ? u.hero : -1) + '|' + Game.sel.join(',') + '|' + acts.map(a => cnt(a) + (Game.mode && Game.mode.act === a ? '*' : '') + (a === 'crawl' && u.posture === 'crawl' ? 'c' : '') + (a === 'binoc' && Game.showCones ? 'b' : '') + (a === 'disguise' && u.disguised ? 'd' : '') + (a === 'carry' && u.carry ? 'k' : '')).join(',');
    if (key !== this.lastActsKey || force) {
      this.lastActsKey = key; const A = $('#acts'); A.innerHTML = '<i class="rivet" style="left:2px;top:2px"></i><i class="rivet" style="right:2px;top:2px"></i>';
      if (Game.sel.length > 1) { const b = mkAct('crawl', '🐍', 'Czołganie', 'C', '', Game.sel.some(i => { const uu = heroUnit(i); return uu && uu.posture === 'crawl'; })); A.appendChild(b); }
      acts.forEach(a => {
        if (Game.sel.length > 1 && a === 'crawl') return;
        const c = cnt(a); const on = (Game.mode && Game.mode.act === a) || (a === 'crawl' && u.posture === 'crawl') || (a === 'binoc' && Game.showCones) || (a === 'disguise' && u.disguised) || (a === 'carry' && !!u.carry);
        const b = mkAct(a, ACTS[a].ic, a === 'carry' && u.carry ? 'Odłóż ciało' : a === 'disguise' ? (u.disguised ? 'Zdejmij przebranie' : 'Przebranie') : ACTS[a].l, ACTS[a].k, c, on); if (c === 0 && !['detonate', 'disguise', 'talk', 'sniff', 'bark', 'dogbite', 'push'].includes(a)) b.disabled = true; if (a === 'detonate' && !c) b.disabled = true; A.appendChild(b);
      });
      const all = mkAct('all', '👥', 'Wszyscy', 'Tab', '', false); A.appendChild(all);
      if (isTouchDev()) { A.appendChild(mkAct('stop', '✋', 'Stop', '', '', false)); }
    }
    // alarm
    const AB = $('#alarmBox'); AB.classList.toggle('on', Game.alarm.on); $('#alarmTxt').textContent = Game.alarm.on ? `🔔 ALARM ${Math.ceil(Game.alarm.t)} s` : '🔕 Cisza'; $('#alarmCnt').textContent = 'alarmy: ' + Game.alarm.count;
    $('#tbTime').textContent = fmtTime(Game.t); $('#tbPause').classList.toggle('on', Game.paused); $('#tbCones').classList.toggle('on', Game.showCones);
    const done = Object.keys(Progress.done).filter(k => +k > 0).length; $('#progTxt').textContent = `${done}/10`; $('#progBar').style.width = done * 10 + '%';
    const tip = $('#modeTip'); if (Game.mode) { tip.style.display = 'block'; tip.textContent = `${ACTS[Game.mode.act].ic} ${ACTS[Game.mode.act].l}: ${ACTS[Game.mode.act].tip} ${isTouchDev() ? '(przytrzymaj, aby anulować)' : '(PPM / Esc – anuluj)'}`; } else tip.style.display = 'none';
  },
  goals() {
    if (!Game.M) return;
    $('#goals').innerHTML = Game.M.goals.map(g => { const d = goalDone(g); return `<div class="goal ${d && g.t !== 'noAlarm' ? 'done' : ''} ${g.opt ? 'opt' : ''}"><span>${g.t === 'noAlarm' ? (d ? '☐' : '✗') : d ? '☑' : '☐'}</span><span>${esc(g.text)}</span></div>`; }).join('');
  },
  endScreen(win, why) {
    const M = Game.M; $('#eTitle').textContent = win ? 'MISJA WYKONANA' : 'MISJA NIEUDANA'; $('#eTitle').style.color = win ? '#2d5a1e' : '#8e2318';
    const last = win && Game.mi === 10;
    $('#eText').innerHTML = win ? (last ? EPILOG : `${esc(M.code)}: „${esc(M.title)}” – Wataha wraca bez strat. ${Game.mi < 10 ? `Następna operacja: <b>${esc(MISSIONS[Game.mi + 1].title)}</b>.` : ''}`) : esc(why || 'Oddział został rozbity.');
    const opt = M.goals.find(g => g.opt);
    $('#eStats').innerHTML = `<span>Czas operacji</span><b>${fmtTime(Game.t)}</b><span>Wyeliminowani wrogowie</span><b>${Game.stats.kills}</b><span>Ogłoszone alarmy</span><b>${Game.alarm.count}</b><span>Poziom trudności</span><b>${DIFFS[Game.diff].name}</b>${opt ? `<span>${esc(opt.text)}</span><b>${goalDone(opt) ? '✔' : '✗'}</b>` : ''}<span>Postęp kampanii</span><b>${Object.keys(Progress.done).filter(k => +k > 0).length}/10</b>`;
    const B = $('#eBtns'); B.innerHTML = '';
    const mk = (t, cls, fn) => { const b = document.createElement('button'); b.className = 'btn ' + cls; b.textContent = t; b.onclick = fn; B.appendChild(b); };
    mk('Menu główne', 'ghost', () => this.exitGame());
    mk('Powtórz misję', '', () => { const mi = Game.mi, d = Game.diff; this.closeAll(); startMission(mi, d); });
    if (win && Game.mi < 10) mk('Następna misja ▸', 'red', () => { this.selMission = Game.mi + 1; this.selDiff = Game.diff; Game.state = 'menu'; $('#topbar').style.display = 'none'; $('#hud').style.display = 'none'; this.briefing(); });
    this.show('end');
  },
  pause(on) { if (Game.state !== 'play' || Game.over) return; Game.paused = on; if (on) { this.stack = ['pause']; this.show('pause', false); } else this.closeAll(); },
  resume() { this.closeAll(); Game.paused = false; this.layout(); },
  tick(dt) { this.hudT -= dt; if (this.hudT <= 0) { this.hudT = .15; this.refreshHUD(); } }
};
function mkAct(a, ic, label, k, n, on) { const b = document.createElement('button'); b.className = 'act' + (on ? ' on' : ''); b.innerHTML = `<span class="kk">${k}</span>${n !== '' ? `<span class="n">${n}</span>` : ''}<span class="i">${ic}</span><span class="t">${label}</span>`; b.title = `${label}${k ? ' (' + k + ')' : ''}${ACTS[a] && ACTS[a].tip ? ' – ' + ACTS[a].tip : ''}`; b.onclick = e => { e.stopPropagation(); actPress(a); }; return b; }
function confirmBox(msg) { try { return window.confirm(msg); } catch (e) { return true; } }
function download(blob, name) { try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); UI.toast('Pobieranie: ' + name, 'good'); } catch (e) { UI.toast('Przeglądarka zablokowała pobieranie.', 'bad'); } }
function typeText(el, text) { clearInterval(typeText.iv); el.textContent = ''; let i = 0; typeText.iv = setInterval(() => { i += 2; el.textContent = text.slice(0, i); if (i % 6 === 0) Snd.sfx('type'); if (i >= text.length) clearInterval(typeText.iv); }, 16); el.onclick = () => { clearInterval(typeText.iv); el.textContent = text; }; }

/* ---------- sterowanie oddziałem ---------- */
function primary() { for (const i of Game.sel) { const u = heroUnit(i); if (u && !u.dead) return u; } return null; }
function selectHero(i, add) { const u = heroUnit(i); if (!u || u.dead) return; if (add) { Game.sel = Game.sel.includes(i) ? Game.sel.filter(x => x !== i) : [...Game.sel, i]; } else Game.sel = [i]; Game.mode = null; Snd.sfx('click'); UI.refreshHUD(true); }
function actPress(a) {
  if (Game.state !== 'play' || Game.over) return; Snd.init();
  if (a === 'all') { Game.sel = Game.units.filter(u => !u.dead).map(u => u.hero); Game.mode = null; UI.refreshHUD(true); return; }
  if (a === 'stop') { Game.sel.forEach(i => { const u = heroUnit(i); if (u) { u.path = []; u.task = null; } }); Game.mode = null; return; }
  if (a === 'binoc') { const k = heroUnit(0); if (!k || k.dead) { UI.toast('Lornetka przepadła razem z Zawiszą.', 'bad'); return; } Game.showCones = !Game.showCones; Snd.sfx('click'); UI.toast(Game.showCones ? 'Lornetka: stożki wzroku widoczne.' : 'Lornetka schowana.'); UI.refreshHUD(true); return; }
  if (a === 'detonate') { detonate(); return; }
  if (a === 'crawl') { const us = Game.sel.map(i => heroUnit(i)).filter(u => u && !u.dead && !u.carry && !HEROES[u.hero].animal); if (!us.length) return; const to = us.some(u => u.posture === 'stand') ? 'crawl' : 'stand'; us.forEach(u => { u.posture = to; u.run = false; }); Snd.sfx('step'); UI.refreshHUD(true); return; }
  let u = Game.sel.map(i => heroUnit(i)).find(x => x && !x.dead && HEROES[x.hero].acts.includes(a));
  if (!u) { const owner = Game.units.find(x => !x.dead && HEROES[x.hero].acts.includes(a)); if (!owner) return; Game.sel = [owner.hero]; u = owner; }
  if (a === 'carry' && u.carry) { const b = u.carry; b.carried = false; u.carry = null; b.x = u.x + Math.cos(u.dir) * .4; b.y = u.y + Math.sin(u.dir) * .4; b.hidden = Game.map.O(b.x | 0, b.y | 0) === OT.BUSH; UI.toast(b.hidden ? 'Ciało ukryte w krzakach.' : 'Ciało odłożone.'); UI.refreshHUD(true); return; }
  if (a === 'disguise') { u.disguised = !u.disguised; Snd.sfx('click'); UI.toast(u.disguised ? 'Wanda zakłada przebranie chłopki.' : 'Wanda zdejmuje przebranie.'); UI.refreshHUD(true); return; }
  if (a === 'sniff') { Game.sniff = { t: 10, pT: 0 }; Snd.sfx('sus'); UI.toast('Wilk węszy – wrogowie i miny w promieniu 9 pól widoczne przez 10 s.', 'good'); UI.refreshHUD(true); return; }
  if (a === 'bark') { Snd.sfx('whistle'); noise(u.x, u.y, 7, true); UI.toast('Wilk szczeka! To na pewno zwróci uwagę...', 'bad'); return; }
  const need = { bomb: u.bombs, remote: u.bombs, smoke: u.smoke, snipe: u.ammo, heal: u.meds, pistol: u.pistol, bind: u.ropes }[a];
  if (need !== undefined && need <= 0) { UI.toast('Brak zapasów!', 'bad'); return; }
  Game.mode = Game.mode && Game.mode.act === a ? null : { act: a, hero: u.hero }; Snd.sfx('click'); UI.refreshHUD(true);
}
function pickEnemy(sx, sy, f) { let best = null, bd = 1e9; const z = Game.cam.z; for (const e of Game.enemies) { if (!f(e)) continue; const onT = !e.dead && Game.map.O(e.x | 0, e.y | 0) === OT.TOWER; const [px, py] = w2s(e.x, e.y, (onT ? 48 : 0) + (e.dead || e.t === 'sl' ? (e.t === 'sl' ? 44 : 3) : 15)); const d = Math.hypot(sx - px, (sy - py) * .8); if (d < 20 * z + 12 && d < bd) { bd = d; best = e; } } return best; }
function pickUnit(sx, sy) { let best = null, bd = 1e9; const z = Game.cam.z; for (const u of Game.units) { if (u.dead) continue; const [px, py] = w2s(u.x, u.y, (u.onTower ? 48 : 0) + (u.posture === 'crawl' ? 3 : 15)); const d = Math.hypot(sx - px, (sy - py) * .8); if (d < 18 * z + 12 && d < bd) { bd = d; best = u; } } return best; }
function clickAt(sx, sy, run, add) {
  if (Game.state !== 'play' || Game.paused || Game.over) return;
  const [wx, wy] = s2w(sx, sy), m = Game.map;
  if (Game.mode) {
    const { act, hero } = Game.mode, u = heroUnit(hero), A = ACTS[act]; if (!u || u.dead) { Game.mode = null; return; }
    let tgt = null;
    if (A.tgt === 'enemy') {
      let filt = e => !e.dead && (act !== 'knife' || e.t !== 'sl');
      if (act === 'bind') filt = e => !e.dead && e.stunned;
      tgt = pickEnemy(sx, sy, filt);
      if (!tgt) { UI.toast(act === 'bind' ? 'Wskaż ogłuszonego wroga.' : 'Wskaż żywego wroga.', 'bad'); return; }
      if (act === 'snipe' && !los(u.x, u.y, tgt.x, tgt.y) && dist(u.x, u.y, tgt.x, tgt.y) < 10) UI.toast('Brak czystego strzału – Jastrząb zmieni pozycję.');
    }
    if (A.tgt === 'point') tgt = { x: wx, y: wy };
    if (A.tgt === 'body') { tgt = pickEnemy(sx, sy, e => e.dead && !e.bound && !e.carried && !e.burned && e.t !== 'sl'); if (!tgt) { UI.toast('Wskaż ciało wroga.', 'bad'); return; } }
    if (A.tgt === 'wire') { let best = null, bd = 1.6; for (let j = (wy | 0) - 1; j <= (wy | 0) + 1; j++) for (let i = (wx | 0) - 1; i <= (wx | 0) + 1; i++) if (m.in(i, j) && m.O(i, j) === OT.WIRE) { const d = dist(i + .5, j + .5, wx, wy); if (d < bd) { bd = d; best = [i, j]; } } if (!best) { UI.toast('Wskaż drut kolczasty.', 'bad'); return; } tgt = best; }
    if (A.tgt === 'mine') {
      let best = null, bd = 1.5; const sapU = heroUnit(1), dogU = heroUnit(5), sniffing = Game.sniff && Game.sniff.t > 0;
      for (const k of m.mines) {
        const i = k % N, j = (k / N) | 0, d = dist(i + .5, j + .5, wx, wy);
        const nearSap = sapU && !sapU.dead && dist(i + .5, j + .5, sapU.x, sapU.y) < 4.5;
        const nearSniff = sniffing && dogU && !dogU.dead && dist(i + .5, j + .5, dogU.x, dogU.y) < 9;
        if (d < bd && (nearSap || nearSniff)) { bd = d; best = [i, j]; }
      }
      if (!best) { UI.toast('Wskaż widoczną minę.', 'bad'); return; } tgt = best;
    }
    if (A.tgt === 'ally') { tgt = pickUnit(sx, sy); if (!tgt) { UI.toast('Wskaż towarzysza.', 'bad'); return; } }
    if (A.tgt === 'docs') { const o = Game.objs.find(o => o.kind === 'docs' && !o.collected && dist(wx, wy, o.x + .5, o.y + .5) < 2); if (!o) { UI.toast('Wskaż dokumenty.', 'bad'); return; } tgt = { x: o.x + .5, y: o.y + .5, obj: o }; }
    issueTask(u, act, tgt); if (!add) Game.mode = null; UI.refreshHUD(true); return;
  }
  const pu = pickUnit(sx, sy); if (pu) { const now = performance.now(); if (UI.lastSel === pu.hero && now - UI.lastSelT < 350) centerCam(pu.x, pu.y); UI.lastSel = pu.hero; UI.lastSelT = now; selectHero(pu.hero, add); return; }
  const pe = pickEnemy(sx, sy, e => !e.dead && e.t !== 'sl'); if (pe) { pe.watch = !pe.watch; Snd.sfx('click'); UI.toast(pe.watch ? 'Obserwujesz wartownika – jego stożek wzroku jest widoczny.' : 'Koniec obserwacji.'); return; }
  const pr = Game.objs.find(o => o.kind === 'pris' && !o.freed && dist(wx, wy, o.x + .5, o.y + .5) < 1.3);
  const u = primary(); if (!u) return;
  if (pr) { issueTask(u, 'use', { x: pr.x + .5, y: pr.y + .5, obj: pr }); return; }
  orderMove(Game.sel, wx, wy, run);
}

/* ---------- wejście ---------- */
const Input = { keys: {}, ptrs: new Map(), box: null, mx: undefined, my: undefined, lastTap: 0, lastTapX: 0, lastTapY: 0, longT: null, pinch: null, panning: false };
function goFull(lock) {
  const d = document.documentElement, fs = document.fullscreenElement || document.webkitFullscreenElement;
  if (!fs) { const p = d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : d.webkitRequestFullscreen ? d.webkitRequestFullscreen() : null; if (p && p.then) p.then(() => { if (lock || Settings.orient === 'landscape') try { screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } }).catch(() => { }); }
  else if (!lock) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
}
const WakeLock = { s: null, async on() { try { if ('wakeLock' in navigator) this.s = await navigator.wakeLock.request('screen'); } catch (e) { } }, off() { try { this.s && this.s.release(); } catch (e) { } this.s = null; } };

cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => {
  Snd.init(); if (Game.state !== 'play') return;
  cv.setPointerCapture(e.pointerId);
  Input.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), btn: e.button, type: e.pointerType, moved: false });
  if (e.pointerType === 'touch') {
    if (Input.ptrs.size === 2) { const [a, b] = [...Input.ptrs.values()]; Input.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: Game.cam.tz, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; clearTimeout(Input.longT); }
    else { clearTimeout(Input.longT); Input.longT = setTimeout(() => { const p = Input.ptrs.get(e.pointerId); if (p && !p.moved && Input.ptrs.size === 1) { p.long = true; vibrate(30); if (Game.mode) { Game.mode = null; UI.toast('Akcja anulowana.'); } else { const u = pickUnit(p.x, p.y); if (u) { selectHero(u.hero, true); } else actPress('crawl'); } UI.refreshHUD(true); } }, 520); }
  } else if (e.button === 0) Input.box = null;
});
cv.addEventListener('pointermove', e => {
  Input.mx = e.clientX; Input.my = e.clientY; if (Game.state !== 'play') return;
  const p = Input.ptrs.get(e.pointerId);
  if (!p) { if (e.pointerType === 'mouse') { const h = pickEnemy(e.clientX, e.clientY, x => !x.dead && x.t !== 'sl'); Game.hover = h; cv.style.cursor = Game.mode ? 'crosshair' : h ? 'help' : pickUnit(e.clientX, e.clientY) ? 'pointer' : 'default'; } return; }
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (Math.hypot(p.x - p.x0, p.y - p.y0) > (p.type === 'touch' ? 12 : 6)) p.moved = true;
  if (p.type === 'touch') {
    if (Input.ptrs.size >= 2 && Input.pinch) { const [a, b] = [...Input.ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; zoomAt(mx, my, clamp(Input.pinch.z * d / Input.pinch.d, .5, 2.6), true); Game.cam.x -= (mx - Input.pinch.mx) / Game.cam.z; Game.cam.y -= (my - Input.pinch.my) / Game.cam.z; Input.pinch.mx = mx; Input.pinch.my = my; }
    else if (p.moved) { const s = Settings.invertPan ? -1 : 1; Game.cam.x -= dx / Game.cam.z * s; Game.cam.y -= dy / Game.cam.z * s; Game.cam.goal = null; }
    return;
  }
  if (p.btn === 2 || p.btn === 1) { Game.cam.x -= dx / Game.cam.z; Game.cam.y -= dy / Game.cam.z; Game.cam.goal = null; return; }
  if (p.btn === 0 && p.moved && !Game.mode) Input.box = { x0: Math.min(p.x0, p.x), y0: Math.min(p.y0, p.y), x1: Math.max(p.x0, p.x), y1: Math.max(p.y0, p.y) };
});
function endPtr(e, cancel) {
  const p = Input.ptrs.get(e.pointerId); if (!p) return; Input.ptrs.delete(e.pointerId); clearTimeout(Input.longT);
  if (Input.ptrs.size < 2) Input.pinch = null;
  if (cancel || Game.state !== 'play') { Input.box = null; return; }
  if (p.type === 'touch') {
    if (p.moved || p.long || p.wasPinch) return;
    if (Input.ptrs.size > 0) { return; }
    const now = performance.now(); const dbl = now - Input.lastTap < 320 && Math.hypot(p.x - Input.lastTapX, p.y - Input.lastTapY) < 30;
    Input.lastTap = now; Input.lastTapX = p.x; Input.lastTapY = p.y;
    clickAt(p.x, p.y, dbl, false); return;
  }
  if (p.btn === 0) {
    if (Input.box) { const b = Input.box; Input.box = null; const sel = Game.units.filter(u => { if (u.dead) return false; const [sx, sy] = w2s(u.x, u.y); return sx >= b.x0 && sx <= b.x1 && sy >= b.y0 - 20 && sy <= b.y1 + 10; }).map(u => u.hero); if (sel.length) { Game.sel = e.shiftKey ? [...new Set([...Game.sel, ...sel])] : sel; Game.mode = null; Snd.sfx('click'); UI.refreshHUD(true); } return; }
    const now = performance.now(); const dbl = now - Input.lastTap < 320 && Math.hypot(p.x - Input.lastTapX, p.y - Input.lastTapY) < 10; Input.lastTap = now; Input.lastTapX = p.x; Input.lastTapY = p.y;
    clickAt(p.x, p.y, dbl || e.shiftKey && false, e.shiftKey || e.ctrlKey);
  } else if (p.btn === 2 && !p.moved) { if (Game.mode) { Game.mode = null; UI.refreshHUD(true); } else { Game.sel.forEach(i => { const u = heroUnit(i); if (u) u.task = null; }); } }
}
cv.addEventListener('pointerup', e => endPtr(e)); cv.addEventListener('pointercancel', e => endPtr(e, true));
cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { Input.mx = undefined; } });
cv.addEventListener('wheel', e => { e.preventDefault(); if (Game.state !== 'play') return; zoomAt(e.clientX, e.clientY, clamp(Game.cam.tz * Math.pow(1.0015, -e.deltaY), .5, 2.6)); }, { passive: false });
function zoomAt(sx, sy, nz, instant) { const [wx, wy] = s2w(sx, sy); Game.cam.tz = nz; if (instant) { Game.cam.z = nz; const [ix, iy] = iso(wx, wy); const [cx, cy] = viewC(); Game.cam.x = ix - (sx - cx) / nz; Game.cam.y = iy - (sy - cy) / nz; } else Game.cam.zoomAnchor = [sx, sy, wx, wy]; }

const KEYMAP = {}; Object.entries(ACTS).forEach(([a, d]) => KEYMAP[d.k.toLowerCase()] = a);
window.addEventListener('keydown', e => {
  Snd.init(); const k = e.key, kl = k.toLowerCase();
  if (k === 'F5' || k === 'F9') { e.preventDefault(); if (Game.state === 'play') k === 'F5' ? saveTo('quick') : loadFrom('quick'); return; }
  if (Game.state !== 'play') { if (k === 'Escape' && UI.cur && UI.cur !== 'title' && UI.cur !== 'prolog') UI.back(); if (UI.cur === 'prolog' && (k === ' ' || k === 'Enter')) Prolog.next(); return; }
  if (k === 'Escape') { if (Game.mode) { Game.mode = null; UI.refreshHUD(true); } else if (UI.cur === 'pause') UI.pause(false); else if (UI.cur && UI.cur !== 'end') UI.back(); else if (!Game.over) UI.pause(true); return; }
  if (UI.cur) return;
  if (k === 'Tab') { e.preventDefault(); actPress('all'); return; }
  if (['1', '2', '3', '4', '5', '6'].includes(k)) { const u = Game.units[+k - 1]; if (u) selectHero(u.hero, e.shiftKey || e.ctrlKey); return; }
  if (kl === 'p' || k === 'Pause') { Game.paused = !Game.paused; return; }
  if (k === ' ') { e.preventDefault(); const u = primary(); if (u) centerCam(u.x, u.y); return; }
  if (k === '+' || k === '=') { zoomAt(R.W / 2, R.H / 2, clamp(Game.cam.tz * 1.15, .5, 2.6)); return; }
  if (k === '-') { zoomAt(R.W / 2, R.H / 2, clamp(Game.cam.tz / 1.15, .5, 2.6)); return; }
  if (k.startsWith('Arrow')) { Input.keys[k] = true; e.preventDefault(); return; }
  if (KEYMAP[kl] && !e.ctrlKey && !e.metaKey) { actPress(KEYMAP[kl]); }
});
window.addEventListener('keyup', e => { Input.keys[e.key] = false; });
$('#mini').addEventListener('pointerdown', e => { e.stopPropagation(); const r = e.target.getBoundingClientRect(), c = e.target, x = (e.clientX - r.left) / r.width * c.width, y = (e.clientY - r.top) / r.height * c.height, k = c.width / (N * 64); Game.cam.goal = [(x - c.width / 2) / k, y / k]; });

function updateCamera(dt) {
  const c = Game.cam, sp = 900 * Settings.camSpeed * dt / c.z; let vx = 0, vy = 0;
  if (Input.keys.ArrowLeft) vx -= 1; if (Input.keys.ArrowRight) vx += 1; if (Input.keys.ArrowUp) vy -= 1; if (Input.keys.ArrowDown) vy += 1;
  if (Settings.edge && !isTouchDev() && Input.mx !== undefined && !Input.ptrs.size && document.hasFocus()) { const m = 10; if (Input.mx < m) vx -= 1; if (Input.mx > R.W - m) vx += 1; if (Input.my < m) vy -= 1; if (Input.my > R.H - m) vy += 1; }
  if (vx || vy) { c.x += vx * sp; c.y += vy * sp; c.goal = null; }
  if (c.goal) { c.x = lerp(c.x, c.goal[0], Math.min(1, dt * 8)); c.y = lerp(c.y, c.goal[1], Math.min(1, dt * 8)); if (Math.hypot(c.x - c.goal[0], c.y - c.goal[1]) < 1) c.goal = null; }
  if (Math.abs(c.z - c.tz) > .001) { const nz = lerp(c.z, c.tz, Math.min(1, dt * 12)); if (c.zoomAnchor) { const [sx, sy, wx, wy] = c.zoomAnchor; c.z = nz; const [ix, iy] = iso(wx, wy), [cx, cy] = viewC(); c.x = ix - (sx - cx) / nz; c.y = iy - (sy - cy) / nz; } else c.z = nz; } else c.zoomAnchor = null;
  clampCam();
}

/* ---------- Prolog ---------- */
const Prolog = {
  i: 0,
  start() { Snd.init(); Snd.setMode('menu'); this.i = 0; MenuMap.pro = 0; MenuMap.phase = 0; UI.show('prolog'); MenuMap.cv.style.display = 'block'; MenuMap.on = true; this.render(); },
  render() {
    const s = PROLOG[this.i]; MenuMap.pro = this.i; $('#proWhen').textContent = s.w; typeText($('#proTxt'), s.t);
    $('#proDots').innerHTML = PROLOG.map((_, k) => `<i class="${k === this.i ? 'on' : ''}"></i>`).join('');
    $('#proNext').textContent = this.i === PROLOG.length - 1 ? 'Szkolenie ▸' : 'Dalej ▸';
    if (this.i >= 4) { const t0 = performance.now(); const an = () => { MenuMap.phase = clamp((performance.now() - t0) / 3500, 0, 1) * (this.i >= 5 ? 1 : .3); if (UI.cur === 'prolog' && MenuMap.phase < 1) requestAnimationFrame(an); }; an(); }
    if (this.i === 4) Snd.sfx('arty');
  },
  next() { if (this.i < PROLOG.length - 1) { this.i++; Snd.sfx('click'); this.render(); } else this.end(true); },
  end(play) { Settings.prologSeen = true; saveSettings(); MenuMap.pro = -1; MenuMap.phase = 0; clearInterval(typeText.iv); if (play) { UI.selMission = 0; UI.selDiff = Progress.diff; UI.briefing(); } else UI.open('title'); }
};

const CONTROLS = `<h3>Mysz i klawiatura</h3>
<p><b>LPM</b> na żołnierzu – zaznacz (z <kbd>Shift</kbd> – dodaj). <b>Ramka LPM</b> – zaznacz grupę. <b>LPM</b> na terenie – idź, <b>dwuklik</b> – biegnij. <b>LPM</b> na wrogu – pokaż jego stożek wzroku. <b>PPM</b> – anuluj akcję. <b>PPM/środkowy + przeciąganie</b> – przesuń kamerę. <b>Kółko</b> – przybliżenie. <b>Strzałki</b> lub krawędź ekranu – kamera.</p>
<p><kbd>1</kbd>–<kbd>6</kbd> wybór żołnierza (wg kolejności portretów) · <kbd>Tab</kbd> wszyscy · <kbd>C</kbd> czołganie · <kbd>Spacja</kbd> kamera na wybranego · <kbd>P</kbd> pauza · <kbd>Esc</kbd> menu · <kbd>F5</kbd> szybki zapis · <kbd>F9</kbd> szybkie wczytanie · <kbd>+</kbd>/<kbd>-</kbd> zoom</p>
<p><b>Zawisza:</b> <kbd>Q</kbd> nóż · <kbd>E</kbd> wabik · <kbd>N</kbd> nieś/odłóż ciało · <kbd>V</kbd> lornetka · <kbd>F</kbd> pistolet<br><b>Saper:</b> <kbd>B</kbd> ładunek czasowy · <kbd>R</kbd> ładunek zdalny · <kbd>X</kbd> detonuj · <kbd>K</kbd> nożyce · <kbd>G</kbd> dym · <kbd>M</kbd> rozbrój minę<br><b>Jastrząb:</b> <kbd>Z</kbd> strzał wyborowy · <kbd>H</kbd> apteczka<br><b>Niedźwiedź:</b> <kbd>Y</kbd> ogłuszenie ciupagą · <kbd>U</kbd> wiązanie · <kbd>J</kbd> przesuń skrzynię/beczkę<br><b>Sarna:</b> <kbd>T</kbd> przebranie · <kbd>L</kbd> zagadanie<br><b>Wilk:</b> <kbd>I</kbd> węszenie · <kbd>O</kbd> szczekanie · <kbd>P</kbd> atak · <kbd>A</kbd> aport</p>
<h3>Ekran dotykowy (Android / iOS)</h3>
<p><b>Stuknięcie</b> – zaznacz / idź / wskaż cel. <b>Dwa szybkie stuknięcia</b> – bieg. <b>Przeciągnięcie jednym palcem</b> – przesuwanie mapy. <b>Dwa palce</b> – przybliżanie i przesuwanie. <b>Przytrzymanie</b> – anuluj akcję; przytrzymanie żołnierza dodaje go do grupy, a przytrzymanie terenu przełącza czołganie. Przyciski akcji są w dolnym panelu. Gra dopasowuje układ do orientacji pionowej i poziomej.</p>
<h3>Zasady skradania</h3>
<p>Stożek wzroku ma dwie strefy. W <b>ciemniejszej (bliskiej)</b> wróg wykrywa każdego. W <b>jaśniejszej (dalekiej)</b> wykrywa stojących i biegnących, ale nie czołgających się. Bieg i strzały robią hałas. Czołganie się w krzakach ukrywa żołnierza, a ciało zostawione w krzakach nie zostanie znalezione. Reflektory wykrywają każdego. Dym zasłania widok. Wybuch zawsze zaalarmuje okolicę.</p>`;
/* ---------- podpięcie przycisków menu ---------- */
$$('[data-go]').forEach(b => b.onclick = () => { Snd.init(); UI.open(b.dataset.go); });
$$('[data-back]').forEach(b => b.onclick = () => UI.back());
$('#testAll').onchange = e => { Progress.testAll = e.target.checked; saveProgress(); UI.buildMissionList(); };
$('#toBrief').onclick = () => UI.briefing();
$('#bBack').onclick = () => { if (UI.briefFromPause) { UI.pause(true); } else UI.open('new'); };
$('#bGo').onclick = () => { Snd.init(); clearInterval(typeText.iv); if (UI.briefFromPause) { UI.resume(); return; } startMission(UI.selMission, UI.selDiff); };
$$('#histTabs button').forEach(b => b.onclick = () => { Snd.sfx('click'); UI.histTab(b.dataset.t); });
$('#dlHtml').onclick = () => download(new Blob([SRC_HTML], { type: 'text/html' }), 'CienieKarpat-Gorlice1915.html');
$('#setReset').onclick = () => { Object.assign(Settings, DEF_SETTINGS); saveSettings(); UI.buildSettings(); UI.applySettings('res'); Snd.applyVol(); };
$('#pResume').onclick = () => UI.pause(false);
$('#pSave').onclick = () => { UI.buildSlots(); UI.show('load'); };
$('#pBrief').onclick = () => { UI.selMission = Game.mi; UI.selDiff = Game.diff; UI.briefing(true); };
$('#pSet').onclick = () => { UI.buildSettings(); UI.show('set'); };
$('#pHelp').onclick = () => { UI.histTab('s'); UI.show('hist'); };
$('#pRestart').onclick = () => { if (confirmBox('Rozpocząć misję od nowa?')) { const mi = Game.mi, d = Game.diff; UI.closeAll(); startMission(mi, d); } };
$('#pQuit').onclick = () => { if (confirmBox('Wyjść do menu? Niezapisany postęp misji przepadnie.')) UI.exitGame(); };
$('#proNext').onclick = () => Prolog.next(); $('#proSkip').onclick = () => Prolog.end(true);
$('#tbMenu').onclick = () => UI.pause(true); $('#tbPause').onclick = () => { Game.paused = !Game.paused; UI.refreshHUD(true); };
$('#tbSave').onclick = () => saveTo('quick'); $('#tbLoad').onclick = () => loadFrom('quick');
$('#tbCones').onclick = () => actPress('binoc'); $('#tbFull').onclick = () => goFull(false);
$('#tbObj').onclick = () => { const i = $('#info'); if (getComputedStyle(i).display === 'none' || i.classList.contains('pop')) i.classList.toggle('pop'); else UI.toast(Game.M.goals.map(g => (goalDone(g) ? '☑ ' : '☐ ') + g.text).join('  ·  ')); };
$('#hintX').onclick = () => { $('#hint').style.display = 'none'; };
$('#rotOk').onclick = () => { UI.rotDismissed = true; $('#rotTip').style.display = 'none'; };
$$('.screen .panel').forEach(p => p.addEventListener('pointerdown', e => e.stopPropagation()));

/* ---------- pętla główna ---------- */
let lastT = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const ms = now - lastT; if (Settings.fps === 30 && ms < 30) return; lastT = now;
  const dt = Math.min(.05, ms / 1000);
  R.fpsA = R.fpsA * .94 + (1000 / Math.max(1, ms)) * .06;
  if (Game.state === 'play' && Settings.res === 'auto' && !Game.paused) {
    if (R.fpsA < 42) { R.slowT += dt; R.fastT = 0; if (R.slowT > 2 && R.dyn > .5) { R.dyn = Math.max(.5, R.dyn - .15); R.slowT = 0; resize(); } }
    else if (R.fpsA > 57) { R.fastT += dt; R.slowT = 0; if (R.fastT > 5 && R.dyn < 1) { R.dyn = Math.min(1, R.dyn + .1); R.fastT = 0; resize(); } }
  }
  if (Game.state === 'play') { updateCamera(dt); update(dt); render(now); drawMini(); UI.tick(dt); }
  if (MenuMap.on) drawMenuMap(now);
}

/* ---------- start ---------- */
['resize', 'orientationchange'].forEach(ev => window.addEventListener(ev, () => setTimeout(resize, 60)));
if (window.visualViewport) visualViewport.addEventListener('resize', () => resize());
try { matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener('change', resize); } catch (e) { }
document.addEventListener('visibilitychange', () => { if (document.hidden && Game.state === 'play' && !Game.over && !Game.paused) UI.pause(true); if (!document.hidden && Game.state === 'play') WakeLock.on(); });
document.addEventListener('fullscreenchange', () => setTimeout(resize, 100));
window.addEventListener('pointerdown', () => Snd.init(), { once: true });
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/claude|anthropic|usercontent/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => { });
resize(); UI.layout(); UI.titleRefresh(); UI.show('title', false); UI.stack = [];
requestAnimationFrame(frame);
window.CK = { Game, startMission, MISSIONS, UI, Settings, Progress };
