/* DANE POSTACI, AKCJI, TRUDNOŚCI – właściciel: Agent POSTACIE */
/* ---- Bohaterowie ---- */
const HEROES = [
  { name: 'Por. Janusz „Zawisza” Kordian', short: 'Zawisza', role: 'Dowódca / Zwiadowca', coat: '#5f6a3c', coat2: '#4a5530', cap: 'maciejowka', acts: ['knife', 'decoy', 'carry', 'binoc', 'pistol', 'crawl'],
    bio: 'Urodzony w 1889 r. w Nowym Sączu, absolwent szkoły leśnej. Zna każdą ścieżkę w Beskidzie Niskim. W konspiracji od 1912 roku. Porusza się bezszelestnie, zabija nożem, odwraca uwagę gwizdem lub rzuconym kamieniem. Przez lornetkę ocenia, gdzie patrzą wartownicy. Potrafi przenieść ciało w bezpieczne miejsce.' },
  { name: 'Sierż. Antoni „Saper” Kowalczyk', short: 'Saper', role: 'Inżynier / Pirotechnik', coat: '#6b5537', coat2: '#54412a', cap: 'cap', acts: ['bomb', 'remote', 'detonate', 'cut', 'smoke', 'defuse', 'pistol', 'crawl'],
    bio: 'Górnik z kopalń nafty pod Gorlicami, rocznik 1882. Materiały wybuchowe zna lepiej niż pacierz. Ma ładunki z zapalnikiem czasowym i zdalnym, nożyce do drutu kolczastego i granaty dymne. Potrafi też rozbroić minę.' },
  { name: 'Strz. Stanisław „Jastrząb” Halicki', short: 'Jastrząb', role: 'Snajper / Sanitariusz', coat: '#4c5e48', coat2: '#3b4a38', cap: 'hat', acts: ['snipe', 'heal', 'pistol', 'crawl'],
    bio: 'Myśliwy z lasów nad Dniestrem, rocznik 1894. Ma karabin Mannlicher z tłumikiem własnej roboty, ale niewiele amunicji. Nosi apteczkę polową. Z wieży obserwacyjnej trafia znacznie dalej.' },
  { name: 'Kpr. Józef „Niedźwiedź” Gąsienica', short: 'Niedźwiedź', role: 'Góral / Przewodnik', coat: '#5b4a30', coat2: '#423420', cap: 'goral', swim: true, carrySpd: 1.7, acts: ['stun', 'bind', 'push', 'carry', 'pistol', 'crawl'],
    bio: 'Przewodnik z Zakopanego, rocznik 1886, przed wojną noszący towar przez granicę po nocach górskimi ścieżkami. Zna każdy bród i potrafi przepłynąć nawet wezbraną rzekę. Ciupagą ogłusza wartownika jednym ciosem, a potem wiąże go liną, by się nie obudził z alarmem na ustach. Nosi ciała szybciej niż ktokolwiek w Watasze, a jego siła wystarczy, by przesunąć ciężką skrzynię albo beczkę.' },
  { name: 'Wanda „Sarna” Zielińska', short: 'Sarna', role: 'Łączniczka / Wywiadowczyni', coat: '#7a6248', coat2: '#5a4836', cap: 'chustka', woman: true, acts: ['disguise', 'talk', 'decoy', 'pistol', 'heal', 'crawl'],
    bio: 'Córka leśniczego spod Gorlic, rocznik 1893, łączniczka Watahy. W chłopskiej chuście i spódnicy przechodzi obok wartowników niezauważona – dopóki nie biegnie, nie czołga się i nie dźwiga niczego podejrzanego. Potrafi zagadać wartownika i zatrzymać jego uwagę na długie sekundy. Nosi mały pistolet, apteczkę i wabik – flakonik perfum albo podrzucony list.' },
  { name: '„Wilk”', short: 'Wilk', role: 'Owczarek podhalański', coat: '#d8d2c0', coat2: '#8a7a60', cap: null, animal: true, acts: ['sniff', 'bark', 'dogbite', 'fetch'],
    bio: 'Owczarek podhalański, maskotka i zwiadowca Watahy. Mały i szybki – wartownik, który go zauważy, bierze go najwyżej za zabłąkanego psa i idzie sprawdzić, nie podnosi od razu alarmu. Węszy miny i ukrytych wrogów z daleka, warczy i szczeka, potrafi jednym skokiem powalić wartownika na ziemię, a zgubione papiery przynosi prosto do przewodnika w zębach. Nie czołga się, nie strzela i nie nosi ciał.' }
];
const ACTS = {
  knife: { l: 'Nóż', k: 'Q', ic: '🗡️', tgt: 'enemy', tip: 'Wskaż wroga – podejdzie i zlikwiduje go nożem.' },
  decoy: { l: 'Wabik', k: 'E', ic: '📯', tgt: 'point', tip: 'Kliknij siebie (gwizd) lub punkt do 9 pól (rzut kamieniem / wabik).' },
  carry: { l: 'Nieś ciało', k: 'N', ic: '🧍', tgt: 'body', tip: 'Wskaż ciało wroga. Ponowne użycie – odłóż ciało (krzaki je ukryją).' },
  binoc: { l: 'Lornetka', k: 'V', ic: '🔭', tgt: null, tip: '' },
  pistol: { l: 'Pistolet', k: 'F', ic: '🔫', tgt: 'enemy', tip: 'Głośny strzał – zaalarmuje okolicę! Wskaż wroga w zasięgu 7 pól.' },
  bomb: { l: 'Ładunek czas.', k: 'B', ic: '💣', tgt: 'point', tip: 'Wskaż miejsce – Saper podłoży ładunek z zapalnikiem 6 s.' },
  remote: { l: 'Ładunek zdal.', k: 'R', ic: '🧨', tgt: 'point', tip: 'Wskaż miejsce – ładunek odpalisz przyciskiem Detonuj (X).' },
  detonate: { l: 'Detonuj', k: 'X', ic: '⚡', tgt: null, tip: '' },
  cut: { l: 'Nożyce', k: 'K', ic: '✂️', tgt: 'wire', tip: 'Wskaż zasiek z drutu kolczastego.' },
  smoke: { l: 'Dym', k: 'G', ic: '💨', tgt: 'point', tip: 'Wskaż miejsce (do 8 pól) – dym zasłania widok na 15 s.' },
  defuse: { l: 'Rozbrój', k: 'M', ic: '⚙️', tgt: 'mine', tip: 'Wskaż minę (widoczna w pobliżu Sapera albo wywęszoną przez Wilka).' },
  snipe: { l: 'Strzał', k: 'Z', ic: '🎯', tgt: 'enemy', tip: 'Wskaż cel w zasięgu 10 pól (14 z wieży). Strzał z tłumikiem.' },
  heal: { l: 'Apteczka', k: 'H', ic: '✚', tgt: 'ally', tip: 'Wskaż rannego towarzysza.' },
  crawl: { l: 'Czołganie', k: 'C', ic: '🐍', tgt: null, tip: '' },
  stun: { l: 'Ogłuszenie', k: 'Y', ic: '🥾', tgt: 'enemy', tip: 'Wskaż wroga – Niedźwiedź podejdzie i ogłuszy go ciupagą. Po 20 s budzi się i podnosi alarm, jeśli nie zostanie związany.' },
  bind: { l: 'Wiązanie', k: 'U', ic: '🪢', tgt: 'enemy', tip: 'Wskaż ogłuszonego lub powalonego wroga – Niedźwiedź zwiąże go na stałe, bez alarmu i bez zabójstwa.' },
  push: { l: 'Przesuń', k: 'J', ic: '📦', tgt: 'point', tip: 'Wskaż sąsiednią skrzynię albo beczkę – Niedźwiedź przesunie ją o jedno pole.' },
  disguise: { l: 'Przebranie', k: 'T', ic: '👒', tgt: null, tip: '' },
  talk: { l: 'Zagadanie', k: 'L', ic: '💬', tgt: 'enemy', tip: 'Wskaż wartownika w zasięgu wzroku – Wanda go zagada; będzie patrzył na nią 12 s.' },
  sniff: { l: 'Węszenie', k: 'I', ic: '👃', tgt: null, tip: '' },
  bark: { l: 'Szczekanie', k: 'O', ic: '🐕', tgt: null, tip: '' },
  dogbite: { l: 'Atak psa', k: 'D', ic: '🐺', tgt: 'enemy', tip: 'Wskaż wroga – Wilk skoczy i powali go na 6 sekund. Związ go albo dobij, zanim wstanie.' },
  fetch: { l: 'Aport', k: 'A', ic: '🎒', tgt: 'docs', tip: 'Wskaż dokumenty – Wilk po nie pobiegnie i przyniesie je do przewodnika.' }
};
const DIFFS = [
  { name: 'Rekrut', vis: .85, sus: .7, dmg: .55, acc: .42, reinf: 1 },
  { name: 'Weteran', vis: 1, sus: 1, dmg: 1, acc: .55, reinf: 2 },
  { name: 'Komandos', vis: 1.12, sus: 1.35, dmg: 1.35, acc: .68, reinf: 4 }
];
const TOD = {
  day: { name: 'dzień', vis: 1, dark: 0 }, dawn: { name: 'świt', vis: .88, dark: .18 }, dusk: { name: 'zmierzch', vis: .85, dark: .25 },
  night: { name: 'noc', vis: .68, dark: .58 }, fog: { name: 'noc, mgła', vis: .55, dark: .45 }
};
