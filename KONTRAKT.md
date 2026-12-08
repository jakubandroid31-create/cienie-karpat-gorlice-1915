# Kontrakt pracy trzech agentów – „Cienie Karpat: Gorlice 1915”

Gra to jeden plik HTML składany skryptem `python3 build.py` z `src/shell.html` i plików `src/*.js` (kolejność w `build.py`).
Wszystkie teksty widoczne dla gracza są **po polsku**. Wszystko jest generowane proceduralnie (Canvas 2D, Web Audio): bez zewnętrznych plików, bez bibliotek.

## Własność plików (edytujesz TYLKO swoje)

| Agent | Pliki |
|---|---|
| **TEREN** | `src/2_map.js` (GT/OT, GMap, mkBuilder, buildMission), `src/4_render.js` (pipeline renderu, pora dnia, pogoda, stożki, minimapa, mapa menu), `src/4a_ground.js`, `src/4b_objects.js` |
| **POSTACIE** | `src/2a_data.js` (HEROES, ACTS, DIFFS, TOD), `src/2c_path.js`, `src/3_game.js`, `src/4c_units.js`, `src/5_ui.js`, `src/shell.html` |
| **MISJE** | `src/2b_missions.js`, `src/5b_texts.js` |

Nie dotykaj plików innych agentów. Jeśli czegoś od nich potrzebujesz, trzymaj się interfejsu opisanego niżej. Jeśli interfejs naprawdę nie wystarcza, opisz problem w raporcie końcowym, zamiast edytować cudzy plik.
`1_core.js`, `6_kit.js` i `build.py` są zamrożone.

Budowanie i testy: każdy agent buduje do WŁASNEGO pliku, żeby nie nadpisywać innych:
`python3 build.py --out build/teren.html` / `build/postacie.html` / `build/misje.html`, potem `node --check build/<nazwa>.js`.
Playwright (Python) jest dostępny: `from playwright.async_api import async_playwright`, otwieraj `file:///home/claude/ck/build/<nazwa>.html`. Globalnie dostępne jest `window.CK = { Game, startMission, MISSIONS, UI, Settings, Progress }`, a funkcje najwyższego poziomu (np. `update(dt)`, `findPath`, `explode`) są globalne.
Zrzuty ekranu zapisuj do `shots/<agent>_*.png`. Nie używaj `rm` z wzorcami (`*`) – nadpisuj pliki.
Nie rób commitów git – zrobi to koordynator.

## Interfejs TEREN → MISJE (TEREN implementuje, MISJE używa)

Typy gruntu `GT` (istniejące 0–9 zostają bez zmian, nowe numery od 10):
- `GT.SHALLOW` – płycizna/bród: można przejść, spowalnia ×0.6, chlupot (hałas r=2 przy biegu)
- `GT.MARSH` – bagno/mokradło: można przejść, spowalnia ×0.55; czołgający się jest w nim ukryty (jak w krzakach)
- `GT.FIELD` – pole zboża (dojrzewające żyto/pszenica): można przejść; czołgający się jest w nim ukryty
- `GT.MEADOW` – łąka kwiecista (kosmetyka, jak trawa)
- `GT.COBBLE` – bruk miejski/rynek
- `GT.CRATER` – lej po pocisku: można przejść; czołgający się jest w nim niewidoczny ze strefy dalekiej
- `GT.SCREE` – piarg/skalisty stok górski
- `GT.OILMUD` – ziemia przesiąknięta ropą (rejon Gorlic, kopalnie nafty)
- `GT.SAND` – piaszczysty brzeg/łacha

Obiekty `OT` (istniejące 0–12 zostają bez zmian, nowe od 13):
- blokują ruch i wzrok: `OT.CHURCH` (drewniana cerkiew/kościółek, 1 kafel wieży – używaj builderem), `OT.CLIFF` (urwisko/ściana skalna), `OT.DERRICK` (szyb naftowy – drewniana wieża wiertnicza), `OT.RUIN` (ruina murowana), `OT.HAYSTACK` (stóg siana), `OT.WAGON` (wóz taborowy), `OT.BIGTREE` (stary buk/dąb)
- blokują ruch, nie blokują wzroku: `OT.FENCE` (płot z żerdzi), `OT.CROSS` (krzyż przydrożny/nagrobny), `OT.STUMP` (pień), `OT.BARREL` (beczki), `OT.WELL` (studnia z żurawiem), `OT.SHRINE` (kapliczka)
- przechodnie, ukrywają czołgających się: `OT.REEDS` (trzciny), `OT.FERN` (paprocie)
- Ukrywanie: TEREN eksportuje funkcję `tileHides(map, x, y)` → `true`, gdy czołgająca się postać na tym polu jest niewidoczna (krzak, trzciny, paprocie, pole, bagno). POSTACIE używają jej w logice ukrycia zamiast sprawdzania samego `OT.BUSH`.
- Spowolnienie: TEREN eksportuje `tileSpeed(map, x, y)` → mnożnik prędkości (1 domyślnie). POSTACIE stosują go w ruchu.
- Woda głęboka (`GT.WATER`) nadal blokuje wszystkich poza bohaterem pływającym – patrz POSTACIE.

Nowe funkcje buildera `B` (w `mkBuilder`), oprócz istniejących (rect, rectO, clear, line, road, river, bridge, building, wire, sand, blobs, scatter, cluster, border):
- `B.field(x,y,w,h)` – pole zboża z miedzą; `B.orchard(x,y,w,h)` – sad (drzewa w rzędach); `B.marsh(x,y,w,h)` – bagno z trzcinami
- `B.village(x,y,w,h,n)` – n chat z płotami, studnią i kapliczką; `B.church(x,y)` – cerkiew/kościół 3×4 z cmentarzem obok; `B.cemetery(x,y,w,h)` – cmentarz wojenny z krzyżami i płotem
- `B.oilfield(x,y,w,h,n)` – n szybów naftowych na gruncie OILMUD z beczkami
- `B.craters(x,y,w,h,n)` – pole lejów po ostrzale; `B.ruins(x,y,w,h)` – zrujnowane zabudowania
- `B.cliffs(pts,th)` – pas urwisk wzdłuż łamanej; `B.ridge(x,y,w,h)` – grzbiet górski (piarg, skały, urwiska na krawędziach)
- `B.ford(x,y,w,h)` – bród (SHALLOW) na rzece; `B.riverBanks()` – dodaje piaszczyste łachy i trzciny przy całej wodzie
- `B.trenchLine(pts)` – transzeja zygzakiem z workami z piaskiem po stronie nieprzyjaciela
- `B.forestDense(x,y,w,h)` – gęsty las z paprociami i starymi bukami; `B.clearing(x,y,r)` – polana

Paleta mapy: misja może ustawić `M.palette`: `'spring'` (maj, soczysta zieleń), `'summer'` (czerwiec–lipiec, złote pola), `'mountain'` (zimniejsze, szare zielenie), `'war'` (zryte, brunatne). Pogoda: `M.weather`: `'clear' | 'rain' | 'fog' | 'wind'` (deszcz skraca zasięg wzroku wrogów ×0.85 i tłumi hałas kroków ×0.7; wiatr – tylko efekt wizualny liści i dymu). Pora dnia `M.tod` bez zmian. TEREN dba, żeby brak tych pól oznaczał wartości domyślne.

## Interfejs POSTACIE → MISJE (POSTACIE implementuje, MISJE używa)

Indeksy bohaterów są stałe (`HEROES[i]`):
0. **Por. Janusz „Zawisza” Kordian** – dowódca/zwiadowca (bez zmian)
1. **Sierż. Antoni „Saper” Kowalczyk** – pirotechnik (bez zmian)
2. **Strz. Stanisław „Jastrząb” Halicki** – snajper/sanitariusz (bez zmian)
3. **Kpr. Józef „Niedźwiedź” Gąsienica** – góral z Podhala, siłacz i przewodnik: **pływa** przez głęboką wodę (GT.WATER), ogłusza ciupagą (wróg nieprzytomny 20 s, potem budzi się i ogłasza alarm, jeśli nie zostanie związany), **wiąże** ogłuszonych, nosi ciała szybciej od Zawiszy, może przestawiać skrzynie/beczki (OT.CRATE, OT.BARREL) o jedno pole
4. **Wanda „Sarna” Zielińska** – łączniczka i wywiadowczyni (kobieta): **przebranie** chłopki (wrogowie w strefie dalekiej i bliskiej jej nie wykrywają, dopóki nie biegnie, nie czołga się, nie niesie niczego i nie stoi w zakazanej strefie – zasięg wykrycia przebrania tylko 1,5 pola), **zagadanie** (wskazany wartownik odwraca się do niej i stoi 12 s, patrząc na nią), wabik perfumą/listem, pistolet, apteczka (1 sztuka)
5. **„Wilk”** – owczarek podhalański (pies): szybki, mały (wrogowie wykrywają go dwa razy wolniej, a wykrycie psa wywołuje tylko „?” i sprawdzenie, nie alarm), **węszenie** (na 10 s pokazuje wszystkich wrogów i miny w promieniu 9 pól, także przez ściany), **szczekanie** (hałas r=7 w miejscu psa), **atak** (powala wartownika na 6 s – inni mogą go wtedy dobić lub związać), **aport** (pies przynosi do przewodnika dokumenty z celu typu `docs`, zalicza cel „steal”). Nie czołga się, nie używa broni, nie nosi ciał.

Pola misji używane przez POSTACIE:
- `M.squad` – tablica indeksów bohaterów biorących udział (1–6 elementów, kolejność dowolna); domyślnie `[0,1,2]`
- `M.start` – tablica pozycji `[x,y]` o **tej samej długości i kolejności co `M.squad`**
- `M.eq` – istniejące pola (`bombs, smoke, ammo, meds`) i nowe opcjonalne: `ropes` (liny do wiązania, domyślnie 3), `disguise` (czy Sarna ma przebranie, domyślnie true)
- `M.forbidden` – opcjonalna lista prostokątów `[x,y,w,h]`, w których przebranie Sarny nie działa (np. wnętrze fortu)
- Funkcja `heroUnit(i)` zwraca jednostkę bohatera albo `null`, gdy nie ma go w misji. `Game.units` zawiera tylko bohaterów z `M.squad`, a każda jednostka ma pole `hero`.
- Cel `{t:'evac'}` wymaga, żeby wszyscy żywi członkowie oddziału (łącznie z psem) byli w strefie ewakuacji.

## Wymagania wspólne
- Zero błędów w konsoli (pageerror) na wszystkich 11 misjach (indeks 0 = Prolog).
- Działa mysz, klawiatura i dotyk, pion i poziom, a interfejs mieści 6 portretów także na telefonie 390×844.
- Wydajność: płynnie przy mapie 44×44, ogranicz rysowanie do widocznego obszaru.
