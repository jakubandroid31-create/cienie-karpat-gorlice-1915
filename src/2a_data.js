/* DANE POSTACI, AKCJI, TRUDNOŚCI – właściciel: Agent POSTACIE */
/* ---- Bohaterowie ---- */
const HEROES = [
  { name: 'Por. Janusz „Zawisza” Kordian', short: 'Zawisza', role: 'Dowódca / Zwiadowca', coat: '#5f6a3c', coat2: '#4a5530', cap: 'maciejowka', acts: ['knife', 'decoy', 'carry', 'binoc', 'pistol', 'crawl'],
    bio: 'Urodzony w 1889 r. w Nowym Sączu, absolwent szkoły leśnej. Zna każdą ścieżkę w Beskidzie Niskim. W konspiracji od 1912 roku. Porusza się bezszelestnie, zabija nożem, odwraca uwagę gwizdem lub rzuconym kamieniem. Przez lornetkę ocenia, gdzie patrzą wartownicy. Potrafi przenieść ciało w bezpieczne miejsce.' },
  { name: 'Sierż. Antoni „Saper” Kowalczyk', short: 'Saper', role: 'Inżynier / Pirotechnik', coat: '#6b5537', coat2: '#54412a', cap: 'cap', acts: ['bomb', 'remote', 'detonate', 'cut', 'smoke', 'defuse', 'pistol', 'crawl'],
    bio: 'Górnik z kopalń nafty pod Gorlicami, rocznik 1882. Materiały wybuchowe zna lepiej niż pacierz. Ma ładunki z zapalnikiem czasowym i zdalnym, nożyce do drutu kolczastego i granaty dymne. Potrafi też rozbroić minę.' },
  { name: 'Strz. Stanisław „Jastrząb” Halicki', short: 'Jastrząb', role: 'Snajper / Sanitariusz', coat: '#4c5e48', coat2: '#3b4a38', cap: 'hat', acts: ['snipe', 'heal', 'pistol', 'crawl'],
    bio: 'Myśliwy z lasów nad Dniestrem, rocznik 1894. Ma karabin Mannlicher z tłumikiem własnej roboty, ale niewiele amunicji. Nosi apteczkę polową. Z wieży obserwacyjnej trafia znacznie dalej.' }
];
const ACTS = {
  knife: { l: 'Nóż', k: 'Q', ic: '🗡️', tgt: 'enemy', tip: 'Wskaż wroga – Zawisza podejdzie i zlikwiduje go nożem.' },
  decoy: { l: 'Wabik', k: 'E', ic: '📯', tgt: 'point', tip: 'Kliknij Zawiszę (gwizd) lub punkt do 9 pól (rzut kamieniem).' },
  carry: { l: 'Nieś ciało', k: 'N', ic: '🧍', tgt: 'body', tip: 'Wskaż ciało wroga. Ponowne użycie – odłóż ciało (krzaki je ukryją).' },
  binoc: { l: 'Lornetka', k: 'V', ic: '🔭', tgt: null, tip: '' },
  pistol: { l: 'Pistolet', k: 'F', ic: '🔫', tgt: 'enemy', tip: 'Głośny strzał – zaalarmuje okolicę! Wskaż wroga w zasięgu 7 pól.' },
  bomb: { l: 'Ładunek czas.', k: 'B', ic: '💣', tgt: 'point', tip: 'Wskaż miejsce – Saper podłoży ładunek z zapalnikiem 6 s.' },
  remote: { l: 'Ładunek zdal.', k: 'R', ic: '🧨', tgt: 'point', tip: 'Wskaż miejsce – ładunek odpalisz przyciskiem Detonuj (X).' },
  detonate: { l: 'Detonuj', k: 'X', ic: '⚡', tgt: null, tip: '' },
  cut: { l: 'Nożyce', k: 'K', ic: '✂️', tgt: 'wire', tip: 'Wskaż zasiek z drutu kolczastego.' },
  smoke: { l: 'Dym', k: 'G', ic: '💨', tgt: 'point', tip: 'Wskaż miejsce (do 8 pól) – dym zasłania widok na 15 s.' },
  defuse: { l: 'Rozbrój', k: 'M', ic: '⚙️', tgt: 'mine', tip: 'Wskaż minę (widoczna w pobliżu Sapera).' },
  snipe: { l: 'Strzał', k: 'Z', ic: '🎯', tgt: 'enemy', tip: 'Wskaż cel w zasięgu 10 pól (14 z wieży). Strzał z tłumikiem.' },
  heal: { l: 'Apteczka', k: 'H', ic: '✚', tgt: 'ally', tip: 'Wskaż rannego towarzysza (lub Jastrzębia).' },
  crawl: { l: 'Czołganie', k: 'C', ic: '🐍', tgt: null, tip: '' }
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

