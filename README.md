# Cienie Karpat: Gorlice 1915

**Taktyczna gra skradankowa czasu rzeczywistego** w klimacie *Commandos: Behind Enemy Lines* (1998), osadzona w realiach I wojny światowej, podczas Ofensywy Gorlickiej (2 maja 1915) i następujących po niej walk na froncie karpacko-galicyjskim.

Gra w 100% po polsku, działa w przeglądarce jako pojedynczy plik HTML — bez żadnych zewnętrznych zasobów graficznych czy dźwiękowych (cała grafika rysowana na Canvas, cała muzyka i efekty dźwiękowe generowane proceduralnie przez Web Audio API).

![Ekran główny](docs/screenshots/01_menu.png)

## O grze

Wcielasz się w dowódcę **Watahy Karpackiej** — fikcyjnego oddziału zwiadowczo-dywersyjnego działającego na tyłach i linii frontu w trakcie przełomu gorlickiego i dalszych walk o Karpaty i Galicję w 1915 roku. Każda z 10 misji kampanii (plus prolog szkoleniowy) oparta jest na realnym tle historycznym — konkretnych miejscowościach, datach i wydarzeniach ofensywy — a sami bohaterowie i ich czyny są fikcyjni.

Rozgrywka toczy się w czasie rzeczywistym, z pauzą taktyczną: obserwujesz stożki widzenia wrogów, planujesz trasy unikające patroli, czołgasz się w wysokiej trawie i zbożu, ukrywasz ciała ogłuszonych żołnierzy, przecinasz druty kolczaste i wysadzasz obiekty wroga — klasyczna formuła skradanki w stylu *Commandos*, zaadaptowana do kontekstu frontu wschodniego I wojny światowej.

## Drużyna — do 6 dowodzonych postaci

| # | Postać | Specjalizacja |
|---|--------|----------------|
| 1 | **Por. Zawisza** | zwiadowca, walka nożem, cichy skryty ruch |
| 2 | **Sierż. Saper** | ładunki wybuchowe, przecinanie drutu, miny |
| 3 | **Strz. Jastrząb** | karabin snajperski, pierwsza pomoc |
| 4 | **Kpr. Józef „Niedźwiedź” Gąsienica** | góral, pływanie, ogłuszanie, wiązanie i przenoszenie jeńców |
| 5 | **Wanda „Sarna” Zielińska** | jedyna kobieta w składzie — przebieranie się za cywila/wroga, rozmowy z wartownikami, wabiki, leczenie |
| 6 | **„Wilk”** | pies zwiadowczy — węszenie za minami i ukrytymi wrogami, szczekanie jako wabik, atak kłami |

Każda misja ma inny, zdefiniowany skład wyjściowy drużyny (`M.squad`) dopasowany do jej charakteru — nie zawsze wszyscy sześcioro biorą udział naraz.

![Pełny skład sześciu bohaterów w HUD-zie](docs/screenshots/02_szostka_bohaterow.png)

## Zróżnicowane środowiska

Każda z 11 map generowana jest proceduralnie, ale z unikalną paletą terenu, pogodą i zabudową — miasteczka z rynkiem brukowanym, twierdze nad Sanem, mgliste lasy pod Bieczem, zalane deszczem okopy, bagna i trzcinowiska, kamieniste zbocza i urwiska karpackie, pola i sady, cmentarze wojenne. Teren ma realny wpływ na rozgrywkę:

- **ukrywanie się** w wysokiej trawie, zbożu, trzcinach i paprociach podczas czołgania,
- **spowolnienie ruchu** w bagnie i płyciznach,
- **pogoda** (deszcz, mgła, wiatr) zmniejszająca zasięg wzroku wrogów i tłumiąca hałas kroków.

![Nocna misja we mgle pod Bieczem](docs/screenshots/03_mgla_biecz.png)

![Szturm na twierdzę nad Sanem w deszczu](docs/screenshots/04_twierdza_san_deszcz.png)

## Pełny interfejs taktyczny

- odprawa przed misją z tłem historycznym, mapą i listą celów,
- HUD z portretami drużyny, paskami życia, akcjami kontekstowymi i minimapą,
- system zapisu: 3 sloty ręczne + szybki zapis/wczytanie (F5/F9) w `localStorage`,
- tryb dnia/nocy, alarm garnizonu, reflektory przeszukujące teren.

![Odprawa taktyczna przed misją](docs/screenshots/06_odprawa.png)

## Pełne wsparcie dotykowe i mobilne

Interfejs automatycznie przeskalowuje się do urządzeń dotykowych — układ portretów 2×3, powiększone przyciski akcji, obsługa orientacji ekranu i różnych rozdzielczości.

![Widok na urządzeniu mobilnym z pełnym składem drużyny](docs/screenshots/05_mobile.png)

## Budowa i pakiety natywne

Gra buduje się do jednego samodzielnego pliku `index.html` ze skryptu `build.py`, łączącego moduły źródłowe z katalogu `src/`. Menu główne zawiera też generator paczek do natywnego uruchomienia na Androidzie, iOS, Windows i Linuksie.

```bash
python3 build.py        # tworzy build/index.html (gotowy do otwarcia w przeglądarce)
```

## Struktura repozytorium

```
src/            — moduły źródłowe JS (rdzeń, mapa, misje, render, UI, dźwięk)
build.py        — skrypt budujący pojedynczy plik HTML
KONTRAKT.md      — specyfikacja interfejsów użyta przy równoległym rozwoju gry
docs/screenshots — zrzuty ekranu użyte w tym README
```

---

*Wersja 1.0 — cała grafika i dźwięk generowane proceduralnie. Fikcyjni bohaterowie na tle prawdziwych wydarzeń Ofensywy Gorlickiej 1915 roku.*
