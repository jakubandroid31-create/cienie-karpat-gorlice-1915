/* DEFINICJE MISJI – właściciel: Agent MISJE */
/* Tymczasowe łaty buildera terenu: gdy agent TEREN jeszcze nie dopisał danej
   funkcji do mkBuilder (B.field/B.village/...), uzupełniamy prostym
   zastępnikiem, żeby misje dały się budować i testować już teraz. Jeśli
   TEREN dostarczy własną implementację, ta funkcja jej NIE nadpisuje. */
function ensureBuilder(B) {
  const m = B.m, r = B.r;
  const has = k => typeof B[k] === 'function';
  if (!has('field')) B.field = (x, y, w, h) => { B.rect(x, y, w, h, GT.FIELD); };
  if (!has('orchard')) B.orchard = (x, y, w, h) => { for (let j = y + 1; j < y + h; j += 2) for (let i = x + 1; i < x + w; i += 2) if (m.in(i, j)) B.put(i, j, OT.TREE); };
  if (!has('marsh')) B.marsh = (x, y, w, h) => { B.rect(x, y, w, h, GT.MARSH); B.scatter(OT.REEDS, .12, [x, y, w, h], [GT.MARSH]); };
  if (!has('village')) B.village = (x, y, w, h, n = 4) => {
    for (let k = 0; k < n; k++) { const bx = x + Math.floor(r() * Math.max(1, w - 4)), by = y + Math.floor(r() * Math.max(1, h - 4)); B.building(bx, by, 3, 3, OT.HUT, [[1, 2]]); B.rectO(bx - 1, by, 1, 3, OT.FENCE); }
    B.put(x + (w >> 1), y + (h >> 1), OT.WELL);
    if (m.in(x, y)) B.put(x, y, OT.SHRINE);
  };
  if (!has('church')) B.church = (x, y) => { B.building(x, y, 3, 4, OT.CHURCH, [[1, 3]]); if (B.cemetery) B.cemetery(x + 4, y, 5, 5); };
  if (!has('cemetery')) B.cemetery = (x, y, w, h) => { B.rect(x, y, w, h, GT.MEADOW); B.scatter(OT.CROSS, .22, [x, y, w, h], [GT.MEADOW]); B.rectO(x, y, w, 1, OT.FENCE); B.rectO(x, y + h - 1, w, 1, OT.FENCE); };
  if (!has('oilfield')) B.oilfield = (x, y, w, h, n = 3) => { B.rect(x, y, w, h, GT.OILMUD); for (let k = 0; k < n; k++) { const dx = x + Math.floor(r() * w), dy = y + Math.floor(r() * h); B.put(dx, dy, OT.DERRICK); if (m.in(dx + 1, dy)) B.put(dx + 1, dy, OT.BARREL); } };
  if (!has('craters')) B.craters = (x, y, w, h, n = 10) => B.blobs(GT.CRATER, n, 1, 2, [x, y, w, h]);
  if (!has('ruins')) B.ruins = (x, y, w, h) => { B.rect(x, y, w, h, GT.MUD); B.scatter(OT.RUIN, .1, [x, y, w, h], [GT.MUD]); };
  if (!has('cliffs')) B.cliffs = (pts, th = 1) => { for (let k = 0; k < pts.length - 1; k++) B.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], (x, y) => { for (let t = 0; t < th; t++) B.put(x, y + t, OT.CLIFF); }); };
  if (!has('ridge')) B.ridge = (x, y, w, h) => { B.rect(x, y, w, h, GT.SCREE); B.scatter(OT.ROCK, .1, [x, y, w, h], [GT.SCREE]); B.rectO(x, y, w, 1, OT.CLIFF); B.rectO(x, y + h - 1, w, 1, OT.CLIFF); };
  if (!has('ford')) B.ford = (x, y, w, h) => B.rect(x, y, w, h, GT.SHALLOW);
  if (!has('riverBanks')) B.riverBanks = () => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (m.G(x, y) !== GT.WATER) { let near = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (m.in(x + dx, y + dy) && m.G(x + dx, y + dy) === GT.WATER) near = true; if (near && (m.G(x, y) === GT.GRASS || m.G(x, y) === GT.MUD) && m.O(x, y) === 0) { if (r() < .5) B.set(x, y, GT.SAND); else if (r() < .3) B.put(x, y, OT.REEDS); } } };
  if (!has('trenchLine')) B.trenchLine = pts => { for (let k = 0; k < pts.length - 1; k++) B.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], (x, y) => { B.set(x, y, GT.TRENCH); B.put(x, y, 0); if (m.in(x, y + 1)) B.put(x, y + 1, OT.SAND); }); };
  if (!has('forestDense')) B.forestDense = (x, y, w, h) => { B.rect(x, y, w, h, GT.FOREST); B.scatter(OT.BIGTREE, .08, [x, y, w, h], [GT.FOREST]); B.scatter(OT.FERN, .15, [x, y, w, h], [GT.FOREST]); B.scatter(OT.TREE, .25, [x, y, w, h], [GT.FOREST]); };
  if (!has('clearing')) B.clearing = (x, y, rr) => { for (let j = y - rr; j <= y + rr; j++) for (let i = x - rr; i <= x + rr; i++) if (m.in(i, j) && dist(i, j, x, y) <= rr) { B.set(i, j, GT.MEADOW); B.put(i, j, 0); } };
  return B;
}
/* ---- Definicje misji (0 = Prolog/szkolenie, 1–10 kampania) ---- */
const MISSIONS = [
  {
    code: 'Prolog', title: 'Szkoła Watahy', date: 'kwiecień 1915', place: 'Leśna polana pod Ciężkowicami', tod: 'day', theme: 'forest', seed: 1915,
    brief: 'Zanim ruszymy na front, sprawdzę, czy umiecie to, czego was uczyłem. Polanę obsadzili nasi ludzie, przebrani za nieprzyjaciela. Rozkaz jest jak w prawdziwej akcji: wartownik, zasieki, obserwator na wieży i skład amunicji. Nikt nie może was zauważyć.\n\nWskazówki pojawią się na ekranie. Czytajcie je uważnie.',
    eq: { bombs: 2, smoke: 1, ammo: 3, meds: 1 }, start: [[5, 39], [7, 40], [4, 41]], evac: [17, 3, 4, 4], reinf: null,
    squad: [0, 1, 2], palette: 'spring', weather: 'clear',
    objs: [{ id: 'dep', kind: 'depot', x: 7, y: 7, w: 2, h: 2, label: 'Skład ćwiczebny' }],
    goals: [{ t: 'kill', ref: 'cel', text: 'Wyeliminuj obserwatora z wieży (Jastrząb – strzał)' }, { t: 'destroy', ref: 'dep', text: 'Wysadź skład ćwiczebny (Saper – ładunek)' }, { t: 'evac', text: 'Doprowadź oddział do punktu zbiórki' }],
    enemies: [{ t: 's', x: 12, y: 31, d: 0, look: [0, 330] }, { t: 'p', path: [[5, 17], [19, 17]] }, { t: 'o', id: 'cel', x: 14, y: 12, d: 90, look: [90, 120] }, { t: 's', x: 10, y: 9, d: 90, look: [90, 0] }],
    hints: [
      { x: 6, y: 39, r: 4, text: '<b>Witaj w Watasze!</b> Zaznacz żołnierza: kliknij go, użyj klawiszy <b>1 2 3</b>, portretu w panelu albo ramki myszą (<b>Tab</b> zaznacza wszystkich). Kliknij teren, aby iść. Podwójne kliknięcie (lub dwukrotne stuknięcie) – <b>bieg</b>.' },
      { x: 10, y: 34, r: 3.5, text: 'Przed wami <b>wartownik</b>. Żółty <b>stożek wzroku</b> pokazuje, gdzie patrzy (kliknij wroga albo włącz Lornetkę <b>V</b>). W ciemnej części stożka wykryje cię zawsze. W jasnej części przejdziesz tylko czołgając się (<b>C</b>). Zajdź go od tyłu Zawiszą i użyj <b>Noża (Q)</b>.' },
      { x: 11, y: 26, r: 4, text: 'Ciało może znaleźć patrol. Zawisza potrafi je <b>nieść (N)</b>. Zostaw je w <b>krzakach</b> albo z dala od patroli. Przed wami <b>zasieki</b>: wybierz Sapera i użyj <b>Nożyc (K)</b> na drucie.' },
      { x: 12, y: 20, r: 4, text: 'Patrol chodzi wzdłuż polany. Odwróć jego uwagę <b>Wabikiem (E)</b>: rzuć kamień w bok albo gwizdnij. Wartownik pójdzie sprawdzić hałas.' },
      { x: 13, y: 15, r: 4.5, text: 'Na wieży stoi <b>obserwator</b>. Wybierz Jastrzębia i użyj <b>Strzału (Z)</b> z bezpiecznej odległości. Amunicja jest ograniczona!' },
      { x: 9, y: 11, r: 4, text: 'Skład trzeba wysadzić. Saper: <b>Ładunek czasowy (B)</b> wybucha po 6 s, a <b>zdalny (R)</b> odpalasz przyciskiem <b>Detonuj (X)</b>. Uciekaj z zasięgu wybuchu! Huk ściągnie wrogów, więc potem biegiem do <b>punktu zbiórki</b> (niebieska strefa).' }
    ],
    build(B) {
      B = ensureBuilder(B);
      const r = B.r; B.rect(0, 0, N, N, GT.MEADOW); B.blobs(GT.MUD, 10, 1, 2.5); B.blobs(GT.GRASS, 10, 2, 4);
      B.forestDense(23, 0, N - 23, N);
      B.rect(0, 0, 2, N, GT.FOREST); B.scatter(OT.TREE, .7, [0, 0, 2, N]);
      B.scatter(OT.TREE, .05, [2, 0, 21, N]); B.scatter(OT.BUSH, .05, [2, 0, 21, N]); B.scatter(OT.FERN, .04, [2, 0, 21, N]);
      B.field(2, 2, 7, 9);
      B.road([[4, 43], [8, 33], [12, 24], [12, 14], [16, 6]], 2, GT.MUD);
      B.wire(2, 24, 22, 24); B.put(14, 12, OT.TOWER); B.rectO(4, 28, 3, 2, OT.BUSH); B.rectO(15, 27, 2, 3, OT.BUSH);
      B.sand(5, 10, 11, 10, [3]); B.put(11, 6, OT.TENT); B.put(5, 6, OT.CRATE); B.put(6, 9, OT.STUMP);
      B.clear(16, 2, 6, 6);
      B.clearing(19, 20, 3);
    }
  },
  {
    code: 'Misja 1', title: 'Płomienie nad Sękówką', date: '1 maja 1915, noc', place: 'przedpole Gorlic, dolina Sękówki', tod: 'night', theme: 'field', seed: 501,
    brief: 'Jutro o świcie ruszy największe natarcie, jakie widziała Galicja. Nieprzyjaciel trzyma wysunięty posterunek za potokiem Sękówka i skład amunicji, który zasila jego karabiny maszynowe na całym odcinku.\n\nPrzejdźcie potok, zlikwidujcie wartę, a skład wysadźcie przed świtem. Potem wycofajcie się do punktu zbiórki na wschodnim brzegu. Noc jest nasza. Pamiętajcie: ciemność skraca wzrok wartowników, ale nie ich słuch.',
    eq: { bombs: 3, smoke: 2, ammo: 5, meds: 2, ropes: 3 }, start: [[4, 39], [5, 41], [3, 41], [4, 41]], evac: [38, 37, 4, 4], reinf: [41, 3],
    squad: [0, 1, 2, 3], palette: 'spring', weather: 'clear',
    objs: [{ id: 'dep', kind: 'depot', x: 32, y: 10, w: 2, h: 2, label: 'Skład amunicji' }],
    goals: [{ t: 'destroy', ref: 'dep', text: 'Wysadź skład amunicji na posterunku' }, { t: 'evac', text: 'Wycofaj oddział do punktu zbiórki' }, { t: 'noAlarm', opt: true, text: '(Dodatkowo) Nie wszczynaj alarmu' }],
    enemies: [{ t: 's', x: 31, y: 13, d: 90, look: [90, 180] }, { t: 's', x: 35, y: 12, d: 0, look: [0, 270, 90] }, { t: 'p', path: [[25, 27], [25, 36], [31, 36], [31, 27]] }, { t: 'p', path: [[8, 19], [17, 19], [17, 11]] },
      { t: 's', x: 20, y: 29, d: 180, look: [180, 90] }, { t: 's', x: 34, y: 24, d: 180, look: [180, 90] }, { t: 's', x: 28, y: 7, d: 270, look: [270, 180] }],
    build(B) {
      B = ensureBuilder(B);
      B.rect(0, 0, N, N, GT.MEADOW); B.blobs(GT.MUD, 20, 1, 3); B.scatter(OT.TREE, .05); B.scatter(OT.BUSH, .04);
      B.field(2, 20, 16, 9); B.orchard(2, 6, 7, 6);
      B.river([[23, 0], [22, 14], [22, 30], [21, 43]], 2); B.bridge(21, 30, 3, 2); B.bridge(21, 9, 3, 2); B.ford(21, 20, 3, 3); B.riverBanks();
      B.road([[0, 31], [21, 31], [24, 31], [43, 31]], 2); B.road([[23, 31], [28, 20], [30, 15]], 2, GT.MUD);
      B.building(4, 6, 4, 4, OT.HUT, [[1, 3]]); B.building(10, 4, 5, 4, OT.HUT, [[2, 3]]); B.building(6, 14, 4, 3, OT.HUT, [[1, 2]]); B.building(13, 24, 4, 4, OT.HUT, [[0, 2]]);
      B.rectO(5, 9, 1, 1, OT.FENCE); B.rectO(11, 8, 1, 1, OT.WELL);
      B.oilfield(30, 25, 9, 8, 3); B.craters(26, 3, 12, 10, 8);
      B.sand(29, 9, 36, 9); B.sand(29, 9, 29, 15, [3]); B.sand(29, 15, 36, 15, [2, 3]); B.put(36, 13, OT.TENT); B.put(37, 11, OT.TENT); B.put(34, 14, OT.CRATE);
      B.wire(26, 3, 26, 21); B.put(30, 18, OT.TOWER); B.rectO(19, 34, 2, 3, OT.BUSH); B.rectO(24, 22, 2, 2, OT.BUSH);
    }
  },
  {
    code: 'Misja 2', title: 'Przedświt nad Ropą', date: '2 maja 1915, świt', place: 'dolina Ropy pod Gorlicami', tod: 'dawn', theme: 'field', seed: 502,
    brief: 'Za godzinę ruszy ostrzał artyleryjski. Dwa punkty obserwacyjne na wieżach za Ropą kierują ogniem baterii. Jeśli przetrwają, nasze pozycje w dolinie zostaną zmiecione.\n\nZlikwidujcie obu obserwatorów. W drewnianym sztabie za okopami leżą meldunki z rozmieszczeniem dział. Zabierzcie je i wróćcie przez rzekę do punktu zbiórki.',
    eq: { bombs: 2, smoke: 2, ammo: 6, meds: 2 }, start: [[4, 39], [6, 40], [3, 41]], evac: [37, 37, 5, 4], reinf: [22, 1],
    squad: [0, 1, 2], palette: 'spring', weather: 'clear',
    objs: [{ id: 'docs', kind: 'docs', x: 21, y: 6, w: 1, h: 1, label: 'Meldunki' }],
    goals: [{ t: 'kill', ref: 'obs1', text: 'Zlikwiduj obserwatora na zachodniej wieży' }, { t: 'kill', ref: 'obs2', text: 'Zlikwiduj obserwatora na wschodniej wieży' }, { t: 'steal', ref: 'docs', text: 'Przejmij meldunki ze sztabu' }, { t: 'evac', text: 'Wróć do punktu zbiórki' }],
    enemies: [{ t: 'o', id: 'obs1', x: 8, y: 8, d: 270, look: [270, 0, 90] }, { t: 'o', id: 'obs2', x: 36, y: 8, d: 270, look: [270, 180, 90] }, { t: 's', x: 10, y: 24, d: 90, look: [90, 0] }, { t: 's', x: 35, y: 24, d: 90, look: [90, 180] },
      { t: 'p', path: [[13, 16], [31, 16]] }, { t: 'p', path: [[18, 11], [26, 11], [26, 2], [18, 2]] }, { t: 's', x: 22, y: 10, d: 90, look: [90, 45, 135] }, { t: 'p', path: [[15, 30], [30, 35]] }],
    build(B) {
      B = ensureBuilder(B);
      B.rect(0, 0, N, N, GT.GRASS); B.blobs(GT.MUD, 20, 1, 3); B.scatter(OT.TREE, .05); B.scatter(OT.BUSH, .05);
      B.field(3, 25, 11, 10); B.field(29, 25, 11, 10);
      B.river([[0, 20], [43, 21]], 3); B.bridge(10, 19, 2, 5); B.bridge(34, 19, 2, 5); B.ford(20, 19, 4, 5); B.riverBanks();
      B.rect(3, 14, 38, 1, GT.TRENCH); B.sand(3, 13, 40, 13, [7, 8, 19, 20, 30, 31]);
      B.building(19, 4, 6, 5, OT.HUT, [[3, 4]]); B.put(8, 8, OT.TOWER); B.put(36, 8, OT.TOWER);
      B.road([[11, 43], [11, 24]], 2, GT.MUD); B.road([[11, 18], [11, 14], [22, 10]], 2, GT.MUD); B.road([[35, 18], [35, 14]], 2, GT.MUD);
      B.rectO(16, 25, 3, 2, OT.BUSH); B.rectO(27, 26, 2, 3, OT.BUSH); B.put(25, 6, OT.CRATE); B.put(26, 7, OT.CRATE);
      B.craters(16, 2, 8, 8, 6);
    }
  },
  {
    code: 'Misja 3', title: 'Cienie Wzgórza Pustki', date: '2–3 maja 1915, zmierzch', place: 'Wzgórze Pustki pod Łużną', tod: 'dusk', theme: 'hills', seed: 503,
    brief: 'Na Wzgórzu Pustki pod Łużną od rana trwa rzeź. W chacie za linią okopów nieprzyjaciel trzyma naszych ludzi: chłopów z Łużnej, oskarżonych o szpiegostwo. Rano zostaną rozstrzelani.\n\nPrzejdźcie przez zasieki, uwolnijcie zakładników i zniszczcie baterię moździerzy na grzbiecie. Uważajcie na gniazdo karabinu maszynowego w środku linii.',
    eq: { bombs: 3, smoke: 3, ammo: 5, meds: 2 }, start: [[20, 40], [22, 41], [19, 42], [21, 42]], evac: [2, 37, 5, 5], reinf: [42, 2],
    squad: [0, 1, 2, 5], palette: 'war', weather: 'clear',
    objs: [{ id: 'pris', kind: 'pris', x: 8, y: 7, w: 1, h: 1, label: 'Zakładnicy' }, { id: 'mort', kind: 'mortar', x: 30, y: 5, w: 3, h: 2, label: 'Bateria moździerzy' }],
    goals: [{ t: 'free', ref: 'pris', text: 'Uwolnij zakładników z chaty' }, { t: 'destroy', ref: 'mort', text: 'Zniszcz baterię moździerzy' }, { t: 'evac', text: 'Wycofaj się do punktu zbiórki' }],
    enemies: [{ t: 's', x: 12, y: 22, d: 90, look: [90, 45] }, { t: 's', x: 31, y: 22, d: 90, look: [90, 135] }, { t: 'mg', x: 21, y: 16, d: 90 }, { t: 'p', path: [[4, 17], [40, 17]] },
      { t: 's', x: 9, y: 11, d: 90, look: [90, 0] }, { t: 's', x: 31, y: 9, d: 90, look: [90, 180, 45] }, { t: 'p', path: [[26, 3], [37, 3], [37, 10], [26, 10]] }, { t: 'o', x: 17, y: 6, d: 0, look: [0, 90, 180] }],
    build(B) {
      B = ensureBuilder(B);
      B.rect(0, 0, N, N, GT.GRASS); B.blobs(GT.ROCKG, 20, 1, 3); B.blobs(GT.MUD, 12, 1, 2); B.cluster(OT.ROCK, 10, 4); B.scatter(OT.TREE, .03); B.scatter(OT.BUSH, .04);
      B.craters(4, 22, 36, 16, 26); B.cemetery(34, 26, 7, 8);
      B.rect(2, 18, 40, 1, GT.TRENCH); B.sand(2, 17, 41, 17, [6, 7, 25, 26]); B.wire(2, 20, 41, 20, [10, 29]);
      B.building(6, 5, 5, 4, OT.HUT, [[2, 3]]); B.sand(28, 8, 34, 8, [2]); B.road([[21, 43], [21, 24], [12, 20]], 2, GT.MUD);
      B.rectO(15, 26, 3, 2, OT.BUSH); B.rectO(27, 25, 2, 3, OT.BUSH);
    }
  },
  {
    code: 'Misja 4', title: 'Mgła nad Bieczem', date: 'maj 1915, noc z mgłą', place: 'okolice Biecza, trakt zaopatrzeniowy', tod: 'fog', theme: 'town', seed: 504,
    brief: 'Front przesunął się na wschód. Przez Biecz ciągną nocą kolumny taborów. Mgła z Ropy jest naszym sprzymierzeńcem, ale wrogi wartownik też jej nie przegląda.\n\nW namiotach polowych przy szosie leżą szyfry polowe. Zabierzcie je. Radiostację w zagrodzie na zachodzie wysadźcie, żeby nie przekazała meldunku o kradzieży.',
    eq: { bombs: 2, smoke: 3, ammo: 4, meds: 2, disguise: true }, start: [[4, 40], [6, 41], [3, 42], [5, 42]], evac: [39, 39, 4, 4], reinf: [22, 0],
    squad: [0, 1, 2, 4], palette: 'spring', weather: 'fog',
    forbidden: [[6, 5, 4, 4], [33, 7, 6, 7]],
    objs: [{ id: 'docs', kind: 'docs', x: 35, y: 9, w: 1, h: 1, label: 'Szyfry polowe' }, { id: 'radio', kind: 'radio', x: 8, y: 7, w: 2, h: 2, label: 'Radiostacja' }],
    goals: [{ t: 'steal', ref: 'docs', text: 'Wykradnij szyfry polowe' }, { t: 'destroy', ref: 'radio', text: 'Unieszkodliw radiostację' }, { t: 'evac', text: 'Ewakuacja w punkcie zbiórki' }],
    enemies: [{ t: 'p', path: [[2, 23], [40, 23]] }, { t: 'p', path: [[20, 31], [20, 12]] }, { t: 's', x: 10, y: 11, d: 90, look: [90, 0, 180] }, { t: 's', x: 34, y: 11, d: 90, look: [90, 180] },
      { t: 's', x: 37, y: 10, d: 0, look: [0, 90] }, { t: 'p', path: [[26, 15], [40, 15]] }, { t: 's', x: 22, y: 22, d: 0, look: [0, 180] }, { t: 'p', path: [[5, 14], [14, 14], [14, 4]] }],
    build(B) {
      B = ensureBuilder(B);
      B.rect(0, 0, N, N, GT.MEADOW); B.blobs(GT.MUD, 26, 1, 3); B.scatter(OT.TREE, .03); B.scatter(OT.BUSH, .04);
      B.rect(16, 18, 12, 8, GT.COBBLE); B.put(21, 21, OT.WELL); B.put(23, 22, OT.SHRINE);
      B.road([[0, 22], [43, 22]], 2, GT.COBBLE); B.road([[20, 43], [20, 0]], 2, GT.COBBLE);
      B.building(4, 26, 5, 4, OT.HUT, [[2, 0]]); B.building(11, 27, 4, 4, OT.HUT, [[1, 0]]); B.building(24, 26, 5, 4, OT.WALL, [[2, 0]]); B.building(31, 27, 4, 3, OT.HUT, [[0, 1]]);
      B.building(24, 15, 4, 4, OT.HUT, [[1, 3]]); B.building(13, 15, 4, 4, OT.WALL, [[2, 3]]);
      B.church(5, 5); B.village(29, 4, 10, 9, 3);
      B.sand(5, 5, 12, 5); B.sand(5, 5, 5, 11); B.sand(12, 5, 12, 11); B.put(33, 7, OT.TENT); B.put(37, 7, OT.TENT); B.put(36, 12, OT.TENT);
      [[3, 20], [7, 20], [11, 20], [26, 24], [30, 24], [35, 24]].forEach(([x, y]) => { B.put(x, y, OT.CRATE); B.put(x + 1, y, OT.CRATE); });
      B.rectO(9, 32, 3, 2, OT.HAYSTACK); B.put(16, 29, OT.WAGON); B.put(27, 20, OT.FENCE); B.put(27, 21, OT.FENCE);
    }
  },
  {
    code: 'Misja 5', title: 'Most nad Wisłoką', date: 'maj 1915, świt', place: 'przeprawa na Wisłoce', tod: 'dawn', theme: 'field', seed: 505,
    brief: 'Ciężka artyleria wycofuje się za Wisłokę jedynym mostem w okolicy. Jeśli most padnie, działa utkną na zachodnim brzegu na wiele dni.\n\nPodłóżcie ładunek na moście i wysadźcie go. Lepiej zrobić to cicho, zanim most obsadzą większe siły. Po wybuchu nie zostańcie na przęsłach. Punkt zbiórki jest na zachodnim brzegu.',
    eq: { bombs: 3, smoke: 2, ammo: 5, meds: 2, ropes: 3 }, start: [[4, 38], [5, 40], [3, 40], [5, 38]], evac: [2, 2, 5, 4], reinf: [42, 21],
    squad: [0, 1, 2, 3], palette: 'spring', weather: 'clear',
    objs: [{ id: 'bridge', kind: 'bridge', x: 20, y: 20, w: 5, h: 3, label: 'Most', pass: true }],
    goals: [{ t: 'destroy', ref: 'bridge', text: 'Wysadź most na Wisłoce' }, { t: 'evac', text: 'Ewakuacja na zachodnim brzegu' }, { t: 'noAlarm', opt: true, text: '(Dodatkowo) Nie wszczynaj alarmu' }],
    enemies: [{ t: 's', x: 18, y: 18, d: 180, look: [180, 90] }, { t: 's', x: 18, y: 24, d: 180, look: [180, 270] }, { t: 'p', path: [[18, 21], [27, 21]] }, { t: 's', x: 27, y: 19, d: 0, look: [0, 180] },
      { t: 'mg', x: 28, y: 24, d: 180 }, { t: 'p', path: [[6, 14], [15, 14], [15, 28], [6, 28]] }, { t: 's', x: 9, y: 7, d: 90, look: [90, 0, 180] }],
    build(B) {
      B = ensureBuilder(B);
      B.rect(0, 0, N, N, GT.FIELD); B.field(0, 0, 16, N); B.field(25, 0, 19, N); B.blobs(GT.MUD, 18, 1, 3); B.scatter(OT.TREE, .05); B.scatter(OT.BUSH, .04);
      B.river([[21, 0], [20, 20], [20, 43]], 5); B.bridge(20, 20, 5, 3); B.road([[0, 20], [19, 20]], 3); B.road([[25, 20], [43, 20]], 3); B.riverBanks();
      B.scatter(OT.BUSH, .2, [16, 0, 4, N]); B.scatter(OT.BUSH, .16, [25, 0, 4, N]);
      B.put(31, 16, OT.TENT); B.put(34, 17, OT.TENT); B.rectO(30, 25, 3, 2, OT.CRATE); B.sand(26, 23, 30, 23, [1]); B.clear(18, 17, 2, 9);
      B.orchard(2, 30, 8, 8); B.orchard(33, 3, 8, 8);
    }
  },
  {
    code: 'Misja 6', title: 'Pociąg Pancerny z Zagórzan', date: 'maj 1915, noc', place: 'węzeł kolejowy Zagórzany', tod: 'night', theme: 'town', seed: 506,
    brief: 'Na bocznicy w Zagórzanach stoi pociąg pancerny, który ma wspierać kontrnatarcie. Dworzec pilnują wartownicy, a z wieży ciśnień omiata teren reflektor.\n\nZniszczcie lokomotywę ładunkiem wybuchowym. Z biura stacji zabierzcie listy transportowe: dowiemy się z nich, dokąd jadą działa. Reflektor da się zestrzelić, ale każdy strzał ryzykuje alarm.',
    eq: { bombs: 3, smoke: 2, ammo: 6, meds: 2, disguise: true }, start: [[4, 40], [6, 41], [3, 42], [5, 42]], evac: [38, 38, 5, 5], reinf: [42, 21],
    squad: [0, 1, 2, 4], palette: 'war', weather: 'clear',
    forbidden: [[26, 12, 8, 5]],
    objs: [{ id: 'loco', kind: 'loco', x: 11, y: 20, w: 6, h: 1, label: 'Pociąg pancerny' }, { id: 'docs', kind: 'docs', x: 29, y: 14, w: 1, h: 1, label: 'Listy transportowe' }],
    goals: [{ t: 'destroy', ref: 'loco', text: 'Unieszkodliw pociąg pancerny' }, { t: 'steal', ref: 'docs', text: 'Wykradnij listy transportowe z biura stacji' }, { t: 'evac', text: 'Ewakuacja w punkcie zbiórki' }],
    enemies: [{ t: 's', x: 13, y: 18, d: 270, look: [270, 180, 0] }, { t: 's', x: 15, y: 23, d: 90, look: [90, 0] }, { t: 'p', path: [[2, 25], [40, 25]] }, { t: 's', x: 29, y: 18, d: 90, look: [90, 45, 135] },
      { t: 's', x: 31, y: 14, d: 180, look: [180, 90] }, { t: 'p', path: [[22, 9], [37, 9]] }, { t: 'mg', x: 24, y: 28, d: 90 }, { t: 'sl', x: 21, y: 16, d: 90, sweep: [45, 160] }],
    build(B) {
      B = ensureBuilder(B);
      B.rect(0, 0, N, N, GT.GRASS); B.blobs(GT.MUD, 22, 1, 3); B.scatter(OT.TREE, .04); B.scatter(OT.BUSH, .04);
      B.rect(0, 20, N, 1, GT.RAIL); B.rect(0, 23, N, 1, GT.RAIL); B.rect(0, 21, N, 2, GT.COBBLE); B.clear(0, 19, N, 6);
      B.building(26, 12, 8, 5, OT.WALL, [[3, 4]]); B.put(21, 16, OT.TOWER); B.rectO(35, 17, 3, 2, OT.CRATE); B.rectO(8, 16, 2, 2, OT.CRATE);
      B.road([[29, 17], [29, 19]], 2); B.road([[30, 43], [30, 25]], 2, GT.COBBLE); B.building(3, 12, 4, 4, OT.HUT, [[2, 3]]); B.rectO(18, 33, 3, 2, OT.BUSH);
      B.village(6, 26, 10, 9, 3); B.oilfield(33, 28, 8, 7, 2);
      B.put(19, 21, OT.BARREL); B.put(20, 21, OT.BARREL); B.rectO(30, 10, 3, 1, OT.HAYSTACK);
    }
  },
  {
    code: 'Misja 7', title: 'Bunkier w Dukli', date: 'maj/czerwiec 1915', place: 'Przełęcz Dukielska', tod: 'day', theme: 'hills', seed: 507,
    brief: 'Przełęcz Dukielska to brama Karpat. Nieprzyjaciel wykuł w zboczu bunkier dowodzenia, który kieruje obroną całego odcinka. Prowadzą do niego trzy pasy zasieków, gniazda karabinów maszynowych i pole minowe.\n\nSaper musi prowadzić: tylko on widzi miny i umie je rozbroić. Bunkier wysadźcie ładunkiem przy ścianie. Potem wycofajcie się na południowy zachód.',
    eq: { bombs: 4, smoke: 4, ammo: 6, meds: 3, ropes: 4 }, start: [[21, 41], [23, 41], [20, 42], [22, 42], [19, 41]], evac: [3, 38, 5, 4], reinf: [22, 0],
    squad: [0, 1, 2, 3, 5], palette: 'mountain', weather: 'clear',
    objs: [{ id: 'hq', kind: 'bunker', x: 19, y: 5, w: 5, h: 3, label: 'Bunkier dowodzenia' }],
    goals: [{ t: 'destroy', ref: 'hq', text: 'Wysadź bunkier dowodzenia' }, { t: 'evac', text: 'Wycofaj się do punktu zbiórki' }],
    enemies: [{ t: 'mg', x: 16, y: 22, d: 90 }, { t: 'mg', x: 28, y: 22, d: 90 }, { t: 'mg', x: 22, y: 14, d: 90 }, { t: 'p', path: [[13, 27], [31, 27]] }, { t: 'p', path: [[13, 20], [31, 20]] },
      { t: 's', x: 19, y: 10, d: 90, look: [90, 0] }, { t: 's', x: 25, y: 10, d: 90, look: [90, 180] }, { t: 'p', path: [[14, 12], [30, 12]] }],
    mines: [[15, 25], [19, 26], [24, 25], [28, 26], [17, 29], [26, 29], [21, 19], [16, 18], [27, 18], [23, 21]],
    build(B) {
      B = ensureBuilder(B);
      B.rect(0, 0, N, N, GT.SCREE); B.rect(12, 0, 21, N, GT.GRASS); B.rect(0, 34, N, 10, GT.GRASS); B.blobs(GT.MUD, 12, 1, 2);
      B.ridge(0, 0, 12, 34); B.ridge(33, 0, 11, 34);
      B.cliffs([[12, 0], [12, 34]], 1); B.cliffs([[33, 0], [33, 34]], 1);
      B.scatter(OT.TREE, .2, [0, 34, 12, 10]); B.scatter(OT.TREE, .05, [12, 0, 21, 44]); B.scatter(OT.BUSH, .04);
      B.wire(12, 30, 32, 30, [9]); B.wire(12, 24, 32, 24); B.wire(12, 17, 32, 17, [4, 16]);
      B.sand(15, 23, 17, 23); B.sand(27, 23, 29, 23); B.sand(21, 15, 23, 15);
      B.road([[21, 43], [21, 33]], 2, GT.MUD); B.road([[21, 10], [21, 8]], 2, GT.MUD); B.clear(2, 36, 8, 8); B.road([[5, 40], [20, 40]], 2, GT.MUD);
      B.craters(14, 18, 18, 10, 10);
    }
  },
  {
    code: 'Misja 8', title: 'Tartak w Beskidzie', date: 'czerwiec 1915', place: 'tartak w Beskidzie Niskim', tod: 'day', theme: 'forest', seed: 508,
    brief: 'Kurier naszego podziemia niepodległościowego wpadł w ręce patrolu. Trzymają go w chacie przy starym tartaku. W jego torbie są listy do konspiracyjnego sztabu w Krakowie, a pod biciem może zacząć mówić.\n\nUwolnijcie kuriera i zlikwidujcie dowódcę patrolu, który go przesłuchiwał. Las jest gęsty: wróg nie widzi przez drzewa, ale wy też nie.',
    eq: { bombs: 2, smoke: 2, ammo: 6, meds: 2 }, start: [[4, 40], [6, 41], [3, 42], [5, 42]], evac: [38, 38, 5, 5], reinf: [42, 2],
    squad: [0, 1, 2, 5], palette: 'summer', weather: 'clear',
    objs: [{ id: 'pris', kind: 'pris', x: 31, y: 15, w: 1, h: 1, label: 'Kurier' }],
    goals: [{ t: 'free', ref: 'pris', text: 'Odbij kuriera z chaty przy tartaku' }, { t: 'kill', ref: 'dow', text: 'Zlikwiduj dowódcę patrolu' }, { t: 'evac', text: 'Ewakuacja w punkcie zbiórki' }],
    enemies: [{ t: 's', x: 22, y: 14, d: 90, look: [90, 0, 180] }, { t: 's', x: 29, y: 17, d: 180, look: [180, 90] }, { t: 'o', id: 'dow', path: [[18, 22], [33, 22], [33, 6], [18, 6]] }, { t: 'p', path: [[18, 23], [33, 23], [33, 7], [18, 7]] },
      { t: 'p', path: [[10, 30], [20, 26], [30, 31]] }, { t: 'p', path: [[37, 25], [37, 35]] }, { t: 's', x: 26, y: 4, d: 270, look: [270, 0] }, { t: 's', x: 16, y: 18, d: 45, look: [45, 135] }],
    build(B) {
      B = ensureBuilder(B);
      B.forestDense(0, 0, N, N); B.scatter(OT.STUMP, .03);
      B.rect(16, 5, 19, 18, GT.MUD); B.clear(16, 5, 19, 18); B.blobs(GT.GRASS, 0);
      B.clearing(26, 14, 9);
      B.building(20, 7, 8, 5, OT.HUT, [[4, 4]]); B.building(30, 13, 4, 4, OT.HUT, [[0, 2]]);
      B.rectO(18, 14, 2, 1, OT.LOGS); B.rectO(24, 16, 3, 1, OT.LOGS); B.rectO(19, 19, 3, 1, OT.LOGS); B.put(16, 18, OT.TOWER);
      B.road([[2, 41], [10, 32], [16, 25], [22, 20]], 2, GT.MUD); B.road([[33, 22], [38, 30], [40, 40]], 2, GT.MUD); B.clear(36, 36, 7, 7);
      B.put(17, 6, OT.BIGTREE); B.put(35, 20, OT.BIGTREE); B.rectO(21, 17, 2, 2, OT.BARREL);
    }
  },
  {
    code: 'Misja 9', title: 'Twierdza San – Przemyśl, Rubież', date: 'czerwiec 1915, noc', place: 'zewnętrzny pierścień umocnień Przemyśla', tod: 'night', theme: 'fort', seed: 509,
    brief: 'Na zewnętrznym pierścieniu twierdzy Przemyśl wróg urządził skład paliw i amunicji dla całego frontu nad Sanem. Fortu pilnują wartownicy i dwa reflektory na wieżach, których światło wykrywa nawet czołgających się.\n\nZniszczcie oba składy. Reflektory możecie zestrzelić albo ominąć. Punkt zbiórki jest za Sanem, na wschodnim brzegu.',
    eq: { bombs: 4, smoke: 3, ammo: 6, meds: 2, ropes: 2 }, start: [[19, 41], [21, 42], [18, 42], [20, 42], [17, 41]], evac: [38, 39, 5, 4], reinf: [22, 0],
    squad: [0, 1, 2, 3, 5], palette: 'war', weather: 'rain',
    forbidden: [[12, 5, 23, 18]],
    objs: [{ id: 'fuel', kind: 'fuel', x: 16, y: 9, w: 3, h: 2, label: 'Skład paliw' }, { id: 'ammo', kind: 'depot', x: 28, y: 9, w: 3, h: 2, label: 'Skład amunicji' }],
    goals: [{ t: 'destroy', ref: 'fuel', text: 'Wysadź skład paliw' }, { t: 'destroy', ref: 'ammo', text: 'Wysadź skład amunicji' }, { t: 'evac', text: 'Ewakuacja za Sanem' }],
    enemies: [{ t: 'sl', x: 13, y: 21, d: 90, sweep: [40, 140] }, { t: 'sl', x: 33, y: 21, d: 90, sweep: [40, 140] }, { t: 's', x: 22, y: 24, d: 90, look: [90, 45] }, { t: 's', x: 25, y: 24, d: 90, look: [90, 135] },
      { t: 'p', path: [[15, 14], [31, 14]] }, { t: 's', x: 17, y: 12, d: 90, look: [90, 0] }, { t: 's', x: 29, y: 12, d: 90, look: [90, 180] }, { t: 'p', path: [[8, 26], [38, 26]] }, { t: 'mg', x: 23, y: 7, d: 90 }],
    build(B) {
      B = ensureBuilder(B);
      B.rect(0, 0, N, N, GT.GRASS); B.blobs(GT.MUD, 22, 1, 3); B.scatter(OT.TREE, .04); B.scatter(OT.BUSH, .04);
      B.craters(2, 24, 40, 8, 14); B.ruins(2, 2, 9, 9); B.ruins(33, 2, 9, 9);
      B.rect(12, 5, 23, 18, GT.ROCKG); B.clear(12, 5, 23, 18);
      for (let x = 12; x <= 34; x++) { B.put(x, 5, OT.CONC); if (x < 22 || x > 25) B.put(x, 22, OT.CONC); }
      for (let y = 5; y <= 22; y++) { B.put(12, y, OT.CONC); B.put(34, y, OT.CONC); }
      B.put(13, 21, OT.TOWER); B.put(33, 21, OT.TOWER); B.road([[22, 43], [22, 22]], 4, GT.ROAD);
      B.river([[0, 33], [43, 34]], 3); B.bridge(22, 32, 4, 5); B.bridge(39, 32, 2, 5); B.ford(6, 33, 4, 3); B.riverBanks();
      B.rectO(14, 16, 2, 2, OT.CRATE); B.rectO(30, 17, 2, 2, OT.CRATE); B.put(20, 18, OT.TENT); B.put(27, 18, OT.TENT);
      B.oilfield(14, 7, 2, 2, 1); B.put(31, 7, OT.BARREL);
    }
  },
  {
    code: 'Misja 10', title: 'Świt nad Karpatami', date: 'lato 1915, świt – finał', place: 'węzeł łączności w Bieszczadach', tod: 'dawn', theme: 'hills', seed: 510,
    brief: 'To nasza ostatnia akcja w tym roku. Na górskiej przełęczy wróg ma główny węzeł łączności telegraficznej i skład zaopatrzenia dla dywizji w Karpatach. W obozie za drutem trzyma jeńców, Polaków wcielonych siłą do batalionów roboczych.\n\nZniszczcie węzeł łączności i skład, wyprowadźcie jeńców, a potem całą Watahę do punktu ewakuacji na zachodzie. Niech ten świt zapamiętają.',
    eq: { bombs: 4, smoke: 3, ammo: 7, meds: 3, ropes: 4, disguise: true }, start: [[22, 41], [24, 42], [21, 42], [23, 42], [20, 41], [25, 41]], evac: [2, 38, 5, 5], reinf: [42, 2],
    squad: [0, 1, 2, 3, 4, 5], palette: 'mountain', weather: 'clear',
    forbidden: [[17, 13, 7, 7]],
    objs: [{ id: 'comm', kind: 'radio', x: 7, y: 5, w: 2, h: 2, label: 'Węzeł łączności' }, { id: 'sup', kind: 'depot', x: 32, y: 7, w: 3, h: 2, label: 'Skład zaopatrzenia' }, { id: 'pris', kind: 'pris', x: 20, y: 16, w: 1, h: 1, label: 'Jeńcy' }],
    goals: [{ t: 'destroy', ref: 'comm', text: 'Zniszcz węzeł łączności' }, { t: 'destroy', ref: 'sup', text: 'Wysadź skład zaopatrzenia' }, { t: 'free', ref: 'pris', text: 'Uwolnij jeńców z obozu' }, { t: 'evac', text: 'Ewakuacja całej Watahy' }],
    enemies: [{ t: 's', x: 10, y: 9, d: 90, look: [90, 0] }, { t: 's', x: 5, y: 9, d: 90, look: [90, 180] }, { t: 's', x: 31, y: 11, d: 90, look: [90, 180] }, { t: 's', x: 36, y: 10, d: 0, look: [0, 90] },
      { t: 'p', path: [[16, 12], [25, 12], [25, 21], [16, 21]] }, { t: 's', x: 21, y: 22, d: 90, look: [90, 45, 135] }, { t: 'mg', x: 26, y: 26, d: 135 }, { t: 'p', path: [[6, 16], [6, 30], [14, 30]] },
      { t: 'p', path: [[30, 16], [40, 26]] }, { t: 'o', x: 20, y: 9, d: 90, look: [90, 0, 180] }, { t: 'p', path: [[12, 3], [28, 3]] }],
    build(B) {
      B = ensureBuilder(B);
      B.rect(0, 0, N, N, GT.SCREE); B.blobs(GT.GRASS, 20, 2, 4); B.blobs(GT.FOREST, 14, 2, 4); B.cluster(OT.ROCK, 14, 4); B.scatter(OT.TREE, .07); B.scatter(OT.BUSH, .04);
      B.ridge(0, 0, 7, 15); B.ridge(37, 0, 7, 15); B.cliffs([[7, 0], [7, 15]], 1); B.cliffs([[37, 0], [37, 15]], 1);
      B.wire(17, 13, 24, 13); B.wire(17, 20, 24, 20, [3, 4]); B.wire(17, 13, 17, 20); B.wire(24, 13, 24, 20); B.clear(18, 14, 6, 6);
      B.cemetery(13, 28, 6, 6);
      B.building(19, 15, 3, 3, OT.HUT, [[1, 2]]); B.put(16, 25, OT.TENT); B.put(27, 14, OT.TENT);
      B.road([[23, 43], [21, 23]], 2, GT.MUD); B.road([[20, 21], [8, 9]], 2, GT.MUD); B.road([[22, 12], [32, 9]], 2, GT.MUD); B.road([[8, 9], [4, 40]], 2, GT.MUD);
      B.sand(4, 8, 11, 8, [3]); B.sand(30, 10, 36, 10, [2]); B.put(24, 26, OT.SAND); B.put(25, 27, OT.SAND);
      B.rectO(28, 25, 3, 2, OT.HAYSTACK); B.put(31, 28, OT.WELL);
    }
  }
];

