/* TEKSTY: prolog, historia, epilog – właściciel: Agent MISJE */
const PROLOG = [
  { w: 'GALICJA · KWIECIEŃ 1915', t: 'Od zimy front stoi na Dunajcu i Białej. Biegnie przez błotniste okopy pod Tarnowem i Gorlicami, a dalej w górę, w Beskid Niski. Wzgórza, na których pasły się owce, przecięły zasieki, transzeje i pierwsze polowe cmentarze.' },
  { w: 'ZIEMIE POLSKIE · TRZY ZABORY', t: 'Polacy walczą w mundurach trzech zaborców, często przeciwko sobie. Bracia z tej samej wsi strzelają do siebie przez ziemię niczyją. Ale są ludzie, którzy w tej wojnie widzą szansę: na Polskę, której nie ma jeszcze na żadnej mapie.' },
  { w: 'NOWY SĄCZ · NOC', t: 'Porucznik Janusz Kordian, „Zawisza”, leśnik i konspirator, zbiera ludzi, którym ufa. Antoni Kowalczyk, „Saper”, górnik z kopalń nafty pod Gorlicami, zna dynamit lepiej niż pacierz. Stanisław Halicki, „Jastrząb”, myśliwy znad Dniestru, trafia w świecę ze stu kroków.' },
  { w: 'WATAHA KARPACKA', t: 'Tak powstaje „Wataha Karpacka”: trzech ludzi, oddział, którego nie ma w żadnym rozkazie. Będą walczyć tam, dokąd wielkie armie nie zaglądają: nocą, we mgle i w karpackim lesie. Cicho. Bez śladów.' },
  { w: 'PO DRODZE', t: 'W miarę jak front przesuwa się na wschód, do Watahy dołączają kolejni: góral Józef „Niedźwiedź” Gąsienica, silny jak tur i niezastąpiony przy rzekach i ciężkiej robocie; Wanda „Sarna” Zielińska, która potrafi przejść przez wieś czy miasteczko, nie budząc podejrzeń; i „Wilk”, owczarek podhalański, który wywęszy minę czy wartownika szybciej niż człowiek zdąży pomyśleć.' },
  { w: 'PRZED 2 MAJA 1915', t: 'Za linią frontu gromadzi się artyleria, jakiej ta ziemia nie widziała: setki dział, ciężkie moździerze Škody kalibru 305 mm. Na odcinku pod Gorlicami szykuje się przełamanie, które ruszy całym frontem wschodnim.' },
  { w: 'MAJ – CZERWIEC 1915', t: 'Gdy front pęknie, wojna potoczy się na wschód: przez Biecz, Jasło i Krosno, przez przełęcze Karpat, aż pod Przemyśl i Lwów. Wataha pójdzie za nią. W cieniu Karpat, krok przed nieprzyjacielem.' },
  { w: 'POLANA POD CIĘŻKOWICAMI', t: 'Ale najpierw szkolenie. Kordian chce zobaczyć, czy jego ludzie są gotowi. Ostatnia noc spokoju, ostatnia próba przed prawdziwą wojną.\n\n— Do roboty, panowie. Cisza i cienie.' }
];
const HISTORY = `<h3>Operacja gorlicka (maj 1915)</h3>
<p>Zimą 1914/1915 front wschodni w Galicji Zachodniej ustabilizował się na Dunajcu i Białej oraz w Beskidzie Niskim. Na odcinku Gorlice–Tarnów Rosyjską 3 Armię gen. Radko Dmitriewa naprzeciw stały wojska państw centralnych. Ich główną siłą była niemiecka 11 Armia gen. Augusta von Mackensena, wspierana przez austro-węgierską 4 Armię.</p>
<p><b>2 maja 1915 r.</b>, po kilkugodzinnym ostrzale artyleryjskim o niespotykanej wcześniej skali, ruszyło natarcie. Wśród dział były austro-węgierskie moździerze Škoda kalibru 305 mm. Front rosyjski został przełamany w ciągu kilku dni. Była to jedna z największych operacji I wojny światowej na ziemiach polskich.</p>
<h3>Wzgórze Pustki pod Łużną</h3>
<p>Jedne z najcięższych walk pierwszego dnia natarcia toczyły się o ufortyfikowane Wzgórze Pustki koło Łużnej. Dziś stoi tam jeden z największych cmentarzy wojennych z tamtych walk (cmentarz wojenny nr 123).</p>
<h3>Pościg na wschód</h3>
<p>Po przełamaniu wojska rosyjskie wycofały się za Wisłokę i San. <b>3 czerwca 1915 r.</b> odbito twierdzę Przemyśl, która wcześniej przetrwała długie oblężenie i padła w marcu 1915 r. <b>22 czerwca 1915 r.</b> wojska państw centralnych weszły do Lwowa. Front przesunął się daleko na wschód.</p>
<h3>Polacy w tej wojnie</h3>
<p>Polacy służyli we wszystkich trzech armiach zaborczych i często walczyli przeciwko sobie. Równolegle działały polskie formacje i organizacje niepodległościowe, w tym Legiony Polskie oraz konspiracyjne siatki wywiadowcze i kurierskie.</p>
<h3>Pamięć</h3>
<p>W latach 1916–1918 w Galicji Zachodniej zbudowano ponad 400 cmentarzy wojennych. Wiele z nich, w Beskidzie Niskim i okolicach Gorlic, zaprojektowali m.in. Dušan Jurkovič i Hans Mayr. Leżą na nich żołnierze wszystkich armii, także Polacy.</p>
<p style="font-size:.85rem"><i>Oddział „Wataha Karpacka”, jego członkowie i przebieg misji są fikcyjne. Tło wydarzeń, miejsca i daty operacji gorlickiej są prawdziwe. Lokalizacje misji są uproszczone na potrzeby rozgrywki.</i></p>`;
const EPILOG = `<b>Świt nad Karpatami.</b> Węzeł łączności płonie, skład zaopatrzenia wyleciał w powietrze, a jeńcy idą górską ścieżką ku wolności. Cała Wataha – Zawisza, Saper, Jastrząb, Niedźwiedź, Sarna i Wilk u nogi – wraca bez strat.<br><br>Wojna potrwa jeszcze ponad trzy lata. Ale ludzie i pies, którzy przeszli z Watahą od Sękówki po Bieszczady, będą w listopadzie 1918 r. wśród tych, którzy rozbrajali zaborców i witali niepodległą Polskę.<br><br><i>Koniec kampanii. Dziękujemy za grę!</i>`;

