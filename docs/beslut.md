# Beslut efter designförslag v1

Godkända av Martin Morén, oktober 2026. Kompletterar [forslag-v1.md](forslag-v1.md).

| # | Fråga | Beslut |
|---|---|---|
| 1 | Grafisk stil | Sepia, gravyr och akvarell på åldrat papper: varma bruna toner, mässingsknappar, serifftypsnitt (systemets egna, inga externa typsnitt). |
| 2 | Berättelse | Fristående fall med en lätt röd tråd. Prototypen använder Nils Strand som återkommande polis: ung konstapel på Ekbacka 1926, grånad kommissarie på Solgläntan 1954. |
| 3 | Detektiven | Spelaren är ”du”. |
| 4–5 | Poäng | Ledtrådar kostar −10/−25/−50 poäng (summeras), fel anklagelse −30. Två fel anklagelser tillåts, sedan visas upplösningen. 1–3 förstoringsglas: 1 för löst fall, +1 om minst 75 poäng återstår, +1 för bevis som håller (och rätt hur/när om det angavs). |
| 8 | Teknik | Bara frontend, ingen backend, progression i `localStorage`. **Avvikelse från förslaget:** vanlig HTML/CSS och JavaScript-moduler **utan byggsteg** (inte Vite/TypeScript), så att GitHub Pages kan servera repot direkt. |
| – | **3D-utredning** | **Varje fall har en gåbar förstapersonsmiljö i 3D** (three.js, vendrat lokalt i `vendor/three/`). Rummen beskrivs helt i fallets JSON (`moment[].payload.rum`) med föremål ur ett bibliotek av enkla primitiver och canvasgenererade texturer. Anteckningsboken är ett föremål i rummet som spelaren går fram till och trycker på; deduktionstavlan (logikrutnätet) och anklagelsen nås från boken och visas som 2D-lager. En liten bokikon i menyraden finns kvar som reserv. |
| – | Plattform | Mobil först (porträtt, iPhone Safari), fungerar även på dator. PWA med manifest och service worker så att spelet kan läggas på hemskärmen. |
| 12 | Första prototyp | Fall 1 (scenundersökning) och fall 3 (logikrutnät). |

## Avvikelser och tolkningar i prototypen

- **Fall 1** utreds i tre 3D-rum: sovrummet, köksgången och stora salen. Köksgången låses upp av fyndet *oskadat lås*, stora salen av *tre nycklar*. Två stödfynd har lagts till i sovrummet för 3D-scenen – avtryck på mattan och en vältad vas – och båda pekar, liksom fönsterblecket, på att fönstret öppnades inifrån. Lösningen är oförändrad.
- **Fall 3**: förslagets text säger att platserna räknas *medsols* från överstens högra sida. Sett ovanifrån leder medsols från en person som sitter vänd mot bordet alltid först till personens *vänstra* sida, så formuleringen har ändrats till ”räknat runt bordet från överstens högra sida”. Logiken (plats 1 och 4 bredvid översten, plats 4 = vänster sida) är oförändrad och fortfarande unik enligt lösaren.
- Förhörsuppgifterna L1–L9 i fall 3 låses upp när spelaren hittar förhörsprotokollen på verandan.

## Vägledning efter första speltestet (oktober 2026)

Martin spelade fall 1 på iPhone och kom inte fram till något svar. Pusslen är oförändrade – samma logik, samma svårighet – men spelet visar nu tydligare vad man ska göra och hur långt man har kommit:

| Problem | Ändring |
|---|---|
| Svårt att komma igång | **Interaktiv guide** första gången: gå (vänster tumme), titta (höger), undersök (en pil visar vägen till fönstret), öppna boken, anklaga. Den kan hoppas över och visas igen från *Platser* i boken. |
| Oklart vad målet är och när man har hittat allt | **Uppdragsrad** i HUD:en (`meta.mal`) och räknaren **Fynd 5/14**. Rumsnamnet visar ”3 kvar här”. Fliken **Platser** i boken visar varje rum med antal fynd kvar, låsta rum och vad som låser upp dem, samt en gratis rad om nästa steg. |
| Svårt att se och träffa föremål | Starkare glöd när man är nära, kraftig glöd på det man tittar mot, och en stor knapp **🔍 Undersök …** längst ned. Tryck som missar föremålet med upp till ca 48 px räknas ändå. |
| Ledtrådarna hjälpte inte | Varje ledtrådsnivå har `kraver` (fynd som behövs). Saknas något pekar ledtråden först ut **var** det finns (rum och föremål, och vad som låser upp ett låst rum). Kostnaderna är oförändrade. |
| Svårt att koppla ihop fynd | Ny flik **Slutsatser** med guidade flervalsfrågor (`slutsatser` i fallets JSON). En fråga öppnas när fynden den bygger på är hittade. Fel svar kostar inget men förklarar varför. |
| Ingen förklaring vid misslyckande | Efter två fel visas **hela lösningen direkt**: den skyldige, hur det gick till, alla steg, uteslutningar och villospår. Under ledtrådarna finns **”Jag ger upp – visa lösningen”** (fallet räknas då som olöst). |

Service workerns cacheversion höjs vid varje release med `node verktyg/release.mjs`, som också listar alla filer och skriver versionsnumret som visas längst ned i menyn.

## Fler fall: ordning och kapitel

| Kapitel | Nr | Fall | Kärnmekanik | Twist |
|---|---|---|---|---|
| I – Aspirant | 1 | Halsbandet på Ekbacka | Scenundersökning | – |
| | 2 | Nattåget mot Narvik | Förhör: hitta motsägelser | – |
| | 3 | Middagen på Solgläntan | Logikrutnät | – |
| | 4 | Brudskålen | Bildjämförelse | **ja** |
| II – Konstapel | 5 | Kvart i elva | Tidslinje med gångtider | – |
| | 6 | Fyren på Gråskär | Dokument: markera motsägelser | **ja** |

De två fallen med twist (4 och 6) ligger sist i var sitt kapitel, med ett vanligt fall emellan, så att spelaren inte börjar vänta sig en vändning i varje fall. Varje fall introducerar en ny mekanik; scenundersökningen i 3D finns i alla.

## Fall 2 – Nattåget mot Narvik

Tre gåbara rum (kupé 3, sovvagnskorridoren, restaurangvagnen) och den nya mekaniken **Förhör** (`mekanik: "forhor"`, kod i `js/mekaniker/jamfor.js`). Personerna står i 3D-rummen; att prata med dem ger *utsagor* (`interaktiv.ger_material`) som hamnar i förhörsprotokollet i boken. Spelaren väljer två utsagor, eller en utsaga och ett fynd, och trycker **Invänd!**. Rätt par ger ett fynd (`motsagelser[].ger_fynd`); fel par kostar inget. Vissa utsagor dyker upp först när spelaren vet mer (`utsagor[].kraver`), t.ex. fru Ahls minne av lyktan när tidtabellen är läst.

**Varför lösningen är unik** (allt finns i materialet):
1. Kupé 3 har fyra möjliga vägar ut: korridordörren (kedjan hakad inifrån), fönstret (fastfruset, obruten is), väggen mot kupé 4 (hel panel) och mellandörren till kupé 2 (regeln på Bergs sida öppen). Bara mellandörren återstår.
2. Kupé 2:s egen dörr var hakad inifrån tills fru Ahl hakade av den kl. 06.15 (Lind såg det). Den som gick via mellandörren kom alltså inte vidare ut; hen stannade i kupé 2, där bara fru Ahl fanns.
3. Det utesluter alla andra oavsett alibi. Alibina (Olsson om Sundin, Lind på perrongen) och fru Ahls lögn om sömnen, avslöjad av lyktan i Boden, bekräftar bilden och pekar ut dunsen kl. 01.25.
4. Villospår: Sundins skuldsedel och lögn (motiv men alibi), de våta fotspåren (Linds stövlar) och Sundins felminne om kortspelet (patiensen).

`node verktyg/validera_fall.mjs` simulerar nu ett helt genomspel: alla fynd, utsagor, motsägelser och slutsatser måste gå att nå i någon ordning från start, och alla id:n måste finnas.

## Fall 4 – Brudskålen

Tre miljöer: **salen** (skänken där skålen stod), **gården** utomhus (midsommarstång, kaffebord, bussen, Lenas Volvo) och **Gunnars kontor** (datorn med Instagram, försäkringspärmen). Kontoret låses upp när Gunnar har berättat om stölden. Ny mekanik **Bildjämförelse** (`mekanik: "bildjamforelse"`, kod i `js/mekaniker/bildjamforelse.js`): bilderna ritas som SVG utifrån fallets data (`bilder[].varden`), så varje skillnad är exakt. Spelaren väljer två bilder och trycker på en detalj. Viktiga skillnader (`upptackter`) ger fynd och ringas in med grönt, oviktiga (vas, ljus, gardin) ringas in streckat och förklaras – fel tryck kostar inget. Bilderna samlas in genom att prata med gästerna och undersöka Gunnars dator. Två upptäckter som ger samma fynd (bucklan eller S:et) räknas som en.

**Placering:** Fall 4, sist i kapitel I. Den ligger alltså inte direkt efter Fyren på Gråskär (fall 6, sist i kapitel II) – de två twistfallen har ett vanligt fall (Kvart i elva) emellan.

**Varför lösningen är unik:**
1. Bild A (09.12, dagens tidning) visar bucklan och S:et precis som försäkringsfotot från 2019: den äkta skålen fanns på gården i morse.
2. Alla bilder från 15.16 visar släta handtag och ingen buckla: en kopia. Bytet skedde 09.12–15.16.
3. Gästerna kom med bussen 15.14 (körloggen). Lena stod på Arlanda till 12.44, två och en halv timme bort, och hennes bil syns köra in 15.16. Gunnar säger själv att han var ensam på gården hela förmiddagen. Bara han kan ha gjort bytet.
4. Gunnar påstår att han såg bucklan 16.30 – då stod kopian där. Han ljuger.
5. Villospår: Olle vid skänken 17.05 (skålen står kvar efter honom), Mikaels väska (en tårtbricka) och själva ”stölden” 17.05–17.20, som bara gällde kopian.

*Rättning:* Parkeringskvittot ändrades från 14.31 till 12.44 – med två och en halv timmes bilväg hade Lena annars inte hunnit hem till 15.16.

## Fall 5 – Kvart i elva

Fyra miljöer: **urmakeriet** (glasmontern, den krossade väggklockan, den uppbrutna luckan, ekspån på golvet), **Österlånggatan** i snöfall med gaslyktor (nattväktaren, grannen, gesällen), **poliskammaren** (liggaren, krögarens intyg, gillets protokoll, spårvagnsbiljetten och kartan med gångtider) och **Rapps kök** på Kungsholmen. Poliskammaren och Rapps kök låses upp när Fältskog har berättat vilka som har nyckel.

Ny mekanik **Tidslinje** (`mekanik: "tidslinje"`, kod i `js/mekaniker/tidslinje.js`), som låses upp av kartan med gångtider:
- Uppgifterna i fallet blir **tidskort** (`kort`). Spelaren trycker på ett kort och lägger det på rätt persons tidslinje. Fel person kostar inget.
- Motorn räknar gångtiden (`gangtider`) mellan varje par av uppgifter och visar rött när det är omöjligt och gult när minst 15 minuter är oförklarade (Rapps tjugo minuter).
- Heldragna kort kommer från oberoende källor, streckade är personens eget påstående. Ett påstående som krockar med en uppgift ger en **⚡ motsägelse** som spelaren kan invända mot (`konflikter`).
- När brottstiden är fastställd (slutsatsen ger fyndet `f-brottstid`) kan varje person **prövas**: motorn lägger in ”vid montern 22.45–22.47” och räknar om. Resultatet ger ett fynd (`prov`).

**Varför lösningen är unik** – `validera_fall.mjs` räknar om alla tidslinjer och kräver att exakt den skyldige klarar prövningen:
1. Väktaren (hel 22.30, bruten 23.00), grannen (skräll strax efter tre kvart) och klockan (22.47) ger brottstiden 22.45–22.47.
2. Montern öppnades med nyckel. Bara Fältskog, Karl Ek och Rapp har nyckel; fru Lindh kan uteslutas redan här (och satt dessutom på spårvagnen 22.40–22.52).
3. Fältskog satt på Grand Hôtel inför fyrtio gäster.
4. Karl ljög om krogen, men stod på pantlånekontoret 22.40 – 20 minuter bort. Tidigast 23.00 i butiken.
5. Rapp: gillet 22.30 → urmakeriet 6 min (22.36) → ut 22.47 → hem 18 min = 23.05, precis när hustrun säger att han kom. Raka vägen (15 min) hade gett 22.45, som han själv påstår.
6. Stöd: färska ekspån i Rapps rock, fast han ”inte varit i butiken på sex år”; ritningen till Polaris ger motivet.

*Rättning mot förslaget:* krögaren säger att Karl gick ”strax efter kvart över tio” (22.20) i stället för 22.25 – med 16 minuters gångväg hade han annars inte hunnit till pantlånekontoret 22.40, och tidslinjen hade visat hans sanna uppgifter som omöjliga. Polaris konstruerades enligt ritningen av Rapp och Fältskog tillsammans.

## Fall 6 – Fyren på Gråskär

Fem miljöer: **tornets nedre avsats** (fyrmästaren under en filt tvärs över trappan, Elof), **lanternan** (linsen, urverket, fyrinstruktionen, loggboken, Holgers utkast till Lotsverket), **fyrmästarbostadens kök** (Signe, Johan med spjälat ben på köksbänken, Signes brev), **biträdesstugan** (Elofs dagbok, reservoarpennan, fotogenkannorna) och **väderstationen** (barografen, väderjournalen, doktor Lagerkvist). Lanternan är låst tills spelaren har undersökt kroppen – man måste kliva över honom.

Mekanik **Dokument** (befintliga `jamfor.js` i `visning: "dokument"`): tolv dokument i olika stilar (tryck, loggbok, handskrift, barografens rulle). Spelaren kan **markera** stycken och invänder med två stycken eller ett stycke och ett fynd. 04-raden i loggboken är satt i blått bläck och lutande handstil (`stil: "blacke"`). Sex motsägelser krävs; en sjunde (”Holger lånade min penna”) dyker upp först när bläcket är upptäckt och är frivillig (`kravs: false`, visas som ”+1 extra”).

**Twist – opålitlig berättare:** inledningen är Elofs vänliga brev till detektiven, och hans dagbok är ett av dokumenten. Ingenting markerar honom som särskilt misstänkt. Efterordet visas som ”🜂 Vändningen”.

**Varför lösningen är unik** (bevisas i texten; validatorn kontrollerar att allt går att nå i rätt ordning):
1. Blåmärken på överarmarna – han knuffades.
2. Signe (bostaden) och doktorn (stationen) hör dunsen oberoende av varandra 03.20.
3. Urverket går högst 2 t 15 min; uppdraget 02.00 hade det stannat 04.15, men journalen säger ”fyren lyser normalt” till 06. Alltså drog någon upp det vid fyra – och klev då över kroppen (doktorns anteckning: ingen kan passera utan att kliva över honom).
4. Loggboken förs alltid med blyerts; 04-raden ”H.W.” är skriven med bläck. Holger var död – förfalskning. Den enda reservoarpennan på ön är Elofs (hans egen dagbok).
5. Uteslutningar: Johan kan inte gå. Doktorn slog tidsmärken 03.15 och 03.30 (och 03.45–04.15) med tjugo minuters väg tur och retur. Signe kan bara gå ut genom köket där Johan låg vaken. Kvar blir Elof – som dessutom skriver att han hörde Holger vissla vid fyra.
6. Motiv: Holgers utkast till Lotsverket om sextio liter försvunnen fotogen; kannorna står i Elofs stuga.

**Ordning:** fallet ligger sist (6) i kapitel II. Brudskålen (twist) ligger sist i kapitel I, med Kvart i elva emellan.

**Allmänna förbättringar i samma release:** ledtrådspekaren skriver nu egennamn med versal (”undersök Holger Wenngren”, inte ”holger”); dokument- och förhörsstatus räknar frivilliga motsägelser separat; validatorn förstår dokumentstycken i motsägelsepar.

**Lanternan** byggs med nya prefaben `lanternglas` (järnbröstning med nitar, stora rutor i spröjs mot stormnatten) på alla fyra väggar, räfflad järnplåt som golv (`golv.typ: "jarn"`) och mörkt tak (`takfarg`). **Upplösningen** fick ett valfritt fält `aterkoppling.vandning` (rubrik, citat ur inledningen med kommentar, bekännelse) som visas under ”Vändningen” – i fall 6 läser detektiven Elofs brev en gång till och visar att varje vänlig mening var ett spår.

## Granskning och rättningar (november 2026)

Efter en genomgång av hela spelet rättades fel i fallen och i tekniken. Pusslen och lösningarna är oförändrade; texterna har rättats där tider, platser eller uteslutningar inte gick ihop. 3D-utredningen är kvar som enda sätt att spela.

**Fallen**

| Fall | Rättning |
|---|---|
| 1 Halsbandet | Friherrinnan kunde inte uteslutas efter kl. 21.00 eftersom hon gick upp ensam. Nu följer Elsa med henne upp och höll ljuset när halsbandet lades i skrinet kl. 19.55. Elsa ”lämnade aldrig salen” trots att hon serverade: kokerskan räcker nu in faten genom serveringsluckan. Upplösningen hittade halsbandet i ”hans livrérock” fast spelaren just sett en livrérock med tomma fickor – nu ligger det i rocken Holm bar under middagen. ”pipande” → ”piprökande”. |
| 2 Nattåget | Det var inte visat att kupé 2 saknade andra utgångar. Lind säger nu att fönstret är fastfruset och att väggen mot den tomma kupé 1 saknar dörr (fyndet *Fru Ahls kedja*). Linds väg efter Boden gick genom sovvagnen; nu kliver han på längst fram och går bakåt till restaurangvagnen. Fotspåren förklaras med Linds väg till kupé 3 strax efter sex. ”hen” i Strands replik 1934 är borttaget. |
| 3 Solgläntan | Förklaringen motiverade Cecilias plats med L5; det är L9 (David inte bredvid översten) som avgör. ”hen” 1954 borttaget. |
| 4 Brudskålen | Gunnar säger nu att han var ensam ”hela dagen tills bussen kom” (bytet kan ha skett fram till 15.16). Strand omnämns som ”han”. |
| 5 Kvart i elva | Hilma sa ”August ställer klockan” – Strands förnamn; nu ”Anders”. Fältskog sa att han satt på Grand ”från sju till ett” fast han står i butiken före midnatt; nu ”tills konstapeln hämtade mig vid halv tolv” (tidskortet slutar 23.30). Inledningen sa att väktaren larmade ”strax före midnatt”; nu ”strax efter elva”. |
| 6 Fyren | Johans ”ingen gick genom köket mellan midnatt och sex” krockade med Holgers uppdragningar. Nu berättar Signe att Holger gick upp i tornet vid tio och vakar där hela natten vid storm, och Johan säger att ingen gick ut efter det. Signe ser klockan på byrån i köket (inte i sovrummet). Elofs brev säger att bara fyra är kvar på ön. ”i morse den fjortonde” stämde inte med att det var första båten på två dygn. Loggboken har nu en ny blyertspenna från förrådet – Holgers satt i hans bröstficka, så kl. 04 fanns ingen blyertspenna i lanternan. Spelaren tilltalas ”detektiv”, inte ”herr detektiv”. |

**Tekniken**

- **Laddningen kan inte längre fastna tyst.** `index.html` har en liten reserv som efter 15 sekunder, eller om en modul inte går att läsa, visar *Ladda om* och *Hämta spelet på nytt* (avregistrerar service workern och tömmer cachen; progressionen ligger kvar). Webbläsare utan modulstöd får ett tydligt besked.
- **Service workern** hämtar fortfarande från nätet först, men utan webbläsarens HTTP-cache (så att gamla och nya moduler inte blandas efter en release) och faller tillbaka på cachen om nätet inte svarat inom 4 sekunder.
- **Menyn** hämtar alla fall samtidigt, och ett fall som inte går att läsa visas som ett eget kort i stället för att hela menyn faller.
- **three.js** importeras med relativ sökväg i stället för via en import map, så att 3D fungerar även i Safari före iOS 16.4.
- **3D-minnet** frigörs vid rumsbyte (geometrier och material som inte delas). Tidigare växte minnet för varje rumsbyte.
- **Tappad WebGL-kontext** (t.ex. när telefonen tar tillbaka grafikminne) pausar vyn och fortsätter när kontexten är tillbaka, i stället för att bli svart.
- **Prestanda:** telefoner renderar med högst 1,5 i pixeltäthet, och sjunker bildfrekvensen under 24 bilder/s i tre sekunder sänks den automatiskt.
- **Utan WebGL** visas nu ett läsbart besked mitt på skärmen med råd och *Försök igen* (det hamnade tidigare bakom menyraden).
- **Sparningen** rensar bort fynd och material som inte längre finns i fallet om fallets JSON ändrats sedan utredningen sparades.
- **Tillgänglighet:** synlig fokusmarkering för tangentbord, `prefers-reduced-motion`, inga texter under 11 px, och bokens knappar får plats på 320 px breda skärmar.
- **Verktyg:** `package.json` med `npm test` och `npm run validera`; `test/spela.mjs` startar en egen server; `node verktyg/release.mjs --kontrollera` misslyckas om fillistan i `sw.js` inte stämmer med repot eller versionerna skiljer sig åt.

**Inte ändrat – kräver beslut:** rangerna Kommissarie (22) och Mästerdetektiv (35) går inte att nå med sex fall; `kraver_rang` och kapitellås används inte; Strands återkommande roll går inte ihop i tid (1926, 1934, 1954, nutid, 1897 som *August* Strand); krav på rätt ”hur” i svårare fall; ljud.

## Rang, kapitel, Strand, ljud och föremålsbiblioteket (november 2026)

Beslut av Martin: gör allt utom ändrad svårighet (krav på rätt ”hur”), som får vänta.

- **Rangerna** går nu att nå med sex fall (högst 18 förstoringsglas): Aspirant 0, Konstapel 4, Kriminalassistent 8, Kommissarie 12, Mästerdetektiv 16. Kraven höjs när fler fall kommer till (`RANGER` i `js/motor/poang.js`).
- **Kapitellås:** kapitel II öppnas när alla fall i kapitel I är avslutade – lösta eller med lösningen visad – *eller* när spelaren når rangen Konstapel (`lases_upp_av_rang` i `fall/index.json`). Ingen kan fastna, eftersom ”Visa lösningen” alltid avslutar ett fall. Ett fall som redan är påbörjat stängs aldrig. Låset sitter i menyn; en direktlänk till ett fall fungerar fortfarande.
- **Strand-släkten:** varje tid har sin egen Strand. Överkonstapel *August* Strand (1897) är far till *Nils* Strand – konstapel på Ekbacka 1926, kriminalkonstapel på nattåget 1934 och kommissarie på Solgläntan 1954. I nutid utreder kriminalinspektör *Maja* Strand, Nils barnbarns barn, med hans gamla anteckningsbok i fickan.
- **Ljud:** miljöljud per rum och små effekter (fynd, dörr, bläddring i boken), syntetiserade med Web Audio i `js/ljud.js` – inga ljudfiler, inget extra att ladda ned. Ljudet startar vid första trycket (webbläsarnas krav), tystnar när fliken döljs och kan stängas av med 🔊-knappen i utredningen; valet sparas.
- **Föremålsbiblioteket** är uppdelat efter sort i `js/tre/foremal/` i stället för efter fall (`prefabs.js` … `prefabs4.js`). Färgkonstanterna finns på ett ställe. `dagfonster` och `stormfonster` delar nu stommen `korsfonster`. Övriga fönster- och dörrtyper ser medvetet olika ut och är kvar som egna föremål. Alla 76 kontrollbilder av rummen (fyra riktningar per rum) är identiska före och efter, så när som på en enda bildpunkt.

## Mer detaljerad grafik, steg 1 (november 2026)

Martin vill ha mer detaljerad grafik om det inte blir för mycket arbete. Första steget ger mest effekt för insatsen och behåller stilen, med enkla former och canvastexturer:

- **Skuggor:** rummets starkaste lampa – eller solen utomhus – kastar mjuka skuggor. Rum utan lampa får ett svagt takljus. Lampornas egna delar, glas och självlysande ytor kastar ingen skugga. Eftersom rummen står still räknas skuggkartan bara om när ett rum laddas, inte varje bildruta.
- **Personerna** har fått ansikte (ögon, ögonbryn, näsa, mun, öron), formad överkropp med axlar, armar med armbåge och händer, ben med lår och underben, formade skor, kavajslag och knappar, krage, kjol med fåll, hår vid tinningarna och en mustasch till skägget. Byggstenen `kapsel` finns i `foremal/grund.js`.
- **Färre ritanrop:** varje föremåls ogenomskinliga delar slås ihop till en mesh per material när rummet byggs (`slaIhop`). Trädgården i Brudskålen ritas med 80 anrop i stället för 215.
- **Svagare telefoner:** när bildfrekvensen ligger under 24 bilder/s sänks först pixeltätheten och därefter stängs skuggorna av.

Möjliga nästa steg, var för sig: rikare texturer och detaljer rum för rum (ungefär en halv dag per rum), eller riktiga 3D-modeller (flera veckor, kräver noggrann kontroll av filstorlek och mobilprestanda).

## Utropstecken och kompaktare menyrad (november 2026)

Efter Martins speltest i mobilen, liggande:
- **Utropstecken i stället för glöd.** Det som går att undersöka får en liten mässingsbricka med **!** ovanför sig. Den tonas in när man kommer närmare än cirka fyra meter och försvinner när föremålet är undersökt. Det man tittar på får ett lite större märke som guppar. Anteckningsboken har en bok och dörrar en pil; en undersökt dörr behåller pilen. Brickorna har samma storlek på skärmen oavsett avstånd och syns genom möbler. Guiden och boken säger ”utropstecken” i stället för ”det som glimmar”.
- **Menyraden** ryms på en enda rad när telefonen ligger ned (ca 56 px i stället för ca 110 px), med mindre knappar. Meddelanden, guide och Undersök-knappen flyttas efter.

## Blindtest av alla fall (november 2026)

Sex agenter fick var sitt fall som *spelarvy* – bara det spelaren ser, utan lösning, facit, villospårsmärkning, ledtrådar eller slutsatsfrågor – och skulle lösa fallet och rapportera luckor. Alla sex löste sitt fall rätt och kunde utesluta övriga misstänkta (säkerhet 4–5 av 5). Martins beslut: rätta luckorna, men låt svårighetsgraden vara.

| Fall | Rättning |
|---|---|
| 1 | Elsa bär sin nyckel i ett band runt halsen; gästerna såg Gustav vid bordet hela middagen; golvet vid tjänstetrappan är nyskurat (förklarar de fuktiga avtrycken). |
| 2 | Lind berättar själv att han skottade snö på plattformen strax efter sex och gick in genom bakdörren till kupé 3 (förklarar fotspåren). |
| 3 | Personbeskrivningarna säger ”han”/”hon” (L8 kräver inte längre att man gissar kön av förnamn); tavlan säger att plats 1 och 4 inte är grannar; läkarväskan stod öppen där alla gick förbi. |
| 4 | Bildinformationen visar att Instagrambilden togs 09.10 (Lena hade redan åkt); ”förmiddagen” borttaget där bytet bara kan sägas ha skett ”under dagen”. |
| 5 | Hilma tittade på köksuret när Rapp kom; kassören berättar att fickuret var Karls fars (E.E.); fru Lindh hade bara en handske; gångtiden heter ”Slussen (spårvagnen)”; raden om Strands son flyttad från inledningen till efterordet och rättad i tid (Nils är ännu inte född 1897). |
| 6 | Holgers penna sitter i bröstfickan även i personbeskrivningen; barografens märken går till 06.00 som journalen. |

Kvar till senare (svårighet): fall 6:s hakparentes om bläcket i loggboken avslöjar mycket, och i fall 3 och 5 antyder personbeskrivningar och spår den skyldige tidigt.

## Framkomlighet (november 2026)

Martin kom inte förbi fru Ahl i sovvagnskorridoren. Orsak: de nya, mer detaljerade personerna räknades som hinder över hela armbredden, och tillsammans med det lilla bordet stängde hon korridoren. Personer räknas nu bara som ett smalt fotavtryck (36 cm), och bordet med anteckningsboken står längre bak i korridoren.

Ett nytt test, `test/framkomlighet.mjs` (ingår i `npm test`), fyller i alla platser man kan gå till från rummets start och kräver att varje dörr kan nås inom 1,5 m och varje föremål inom 2,2 m. Det hittade två fel till i fall 6, som också är rättade: startpunkten i lanternan låg inne i bordets hinder, och Johan låg så långt upp på köksbänken att huvudet stack in i väggen.

## Förhandsgranskning: verklig grafik (november 2026) – väntar på beslut

Martin vill att grafiken ska se mer verklig ut. Det går delvis emot beslut 1 (sepia, gravyr och akvarell), så den nya stilen ligger som en **förhandsgranskning** som bara syns för den som slår på den:

- Slå på: `https://9w9wt9yj98-cpu.github.io/Detektiv/?stil=verklig` – valet sparas i webbläsaren, och menyn visar en skylt med länk tillbaka.
- Slå av: `?stil=vanlig`.

Förhandsgranskningen (`js/tre/stil.js`) byter till fysiskt baserade material (mässing glänser som metall, glas blankt, lackat trä halvblankt, tapet matt), relief av texturerna, reflektioner från en förfiltrerad omgivningskarta (varmt rum inomhus, himmel och gräs ute) och filmisk färgåtergivning (AgX). Fyllnadsljuset är något svagare eftersom omgivningskartan ger indirekt ljus. Allt annat – fall, rum, föremål, skuggor och markörer – är detsamma. Utan parametern är spelet oförändrat.

Om Martin väljer den: gör den till standard (och skriv om beslut 1). Om inte: ta bort `stil.js` och grenarna för VERKLIG.

## Förhandsgranskning: riktiga 3D-modeller i sovrummet, fall 1 (november 2026) – väntar på beslut

Martin tyckte att skillnaden med `?stil=verklig` var för liten och ville se riktiga 3D-modeller. Som prov har **sovrummet i Halsbandet på Ekbacka** fått modeller från Poly Haven (CC0) – bara i förhandsgranskningen. Utan `?stil=verklig` är spelet oförändrat (kontrollbilderna i vanlig stil är identiska), och varken modellerna eller GLTFLoader laddas.

- **Hur:** ett valfritt fält `modell` på föremålet i rummets JSON (`fil`, `passa`, `rot`, `skala`, `pos`, `glas`, `urtavla`, se `js/tre/modeller.js`). Prefaben byggs alltid först, så id, interaktiv-text, markör, kollision och träffyta är desamma; när modellen har laddats döljs prefabens delar och modellen ställs i dess ställe, anpassad till prefabens mått. Delar som måste synas för fallets skull står kvar (`userData.behall`): friherrinnans sjal på fåtöljen och vattnet och blommorna vid vasen. Pendylens urtavla läggs på av spelet och visar 21.14.
- **Modeller (9):** säng, byrå, fönsterbord, fåtölj, två runda bord, pendyl, oljelampa, vas och tavla. Källor och licenser i `modeller/KALLOR.md`. Dörr, fönster, eldstad, bokhylla (luckan i bokraden är ett fynd), matta, smyckeskrin, askkopp och anteckningsbok är kvar som prefaber – Poly Haven har ingen eldstad eller tidstypisk dörr.
- **Storlek:** 2,5 MB modeller (WebP-texturer, 1k för möbler och 512 för småsaker, förenklade nät) plus 167 kB GLTFLoader. Laddas bara i förhandsgranskningen och cachas av service workern när de har hämtats. Omkring 36 000 trianglar för modellerna i rummet; antalet ritanrop är ungefär detsamma som förut.
- **Personer:** inga ändrade. Det finns inga fria, realistiska personmodeller i 1920-talskläder hos de tillåtna källorna (Quaternius och Kenney har bara lågpolygonfigurer i modern stil).
- **Verktyg:** `vendor/three/addons/` innehåller GLTFLoader med beroenden ur npm-paketet three@0.186.1 (samma version som `three.module.min.js`), med importerna omskrivna till relativa sökvägar. `STIL=verklig node test/spela.mjs fall1` kör speltestet i förhandsgranskningen.

Före- och efterbilder (samma kameravinklar, dator och mobil): `docs/bilder/modeller-sovrum/`.

Avvikelse att ta ställning till: sängen i texten är en *himmelssäng*, men modellen är en sänggavelsäng med fyra höga stolpar utan sänghimmel.

## Verklig grafik: resten av fall 1, riktiga golv och väggar (november 2026)

Martin godkände sovrummet och bad om resten av fall 1, bättre texturer på väggar och golv och att småfel rättas på vägen.

- **Matsalen och köksgången** har fått modeller: skänk, bord, ljuskronor, krukväxt, tavla, pendyl, lampbord och oljelampa, och **stolarna runt långbordet** är nu läderstolar. Stolarna ingår i långbordets prefab; prefaben märker dem (`userData.del = "stol"`) och `modell.delar` byter bara dem. Långbordet med duk och kuvert är kvar. Ljuskronor hänger från taket (`modell.hanger`).
- **Golv, väggar, panel och tak** (`js/tre/ytor.js`, bara i förhandsgranskningen): trägolv blir fotograferade plankor färgade mot rummets golvfärg, eller fiskbensparkett med `rum.verklig_golv: "fiskben"` (matsalen). Stengolv blir rutiga kalkstensplattor. Tapet och puts får putsstruktur och matthetsvariation under mönstret, panelen får ådring och taket putsstruktur. Det gäller alla inomhusrum i förhandsgranskningen. Texturerna är 0,5 MB; källor i `texturer/KALLOR.md`.
- **Småfel:** sängen beskrivs nu som ”sängen med de fyra höga stolparna” i stället för ”himmelssängen”, vilket stämmer med både prefaben och modellen. Pendylen i sovrummet visade fel tid i vanlig stil (timvisaren nära elva, inte nio), fast texten säger 21.14. Nu har pendylen ett fält `tid`, och sovrummet visar 21.14. Matsalens pendyl visar 21.25 – spelaren kommer alltid dit efter sovrummet.

Före- och efterbilder: `docs/bilder/modeller-fall1/`.

## Verklig grafik: fall 2, Nattåget mot Narvik (november 2026)

Förhandsgranskningen i samma stil som fall 1 (`?stil=verklig`; vanlig stil är oförändrad):

- **Väggarna** i kupén, korridoren och restaurangvagnen är fanérad mahogny med lodrät ådring (`rum.verklig_vagg: "tra"`). Det gör störst skillnad i tåget och stämmer med texten om väggen mot kupé 4 (”en hel mahognypanel”), som i vanlig stil är tapetserad.
- **Modeller:** borden i restaurangvagnen och kupén, bordet i korridoren och ljuskronan i restaurangvagnen. Golven har trätextur.
- **Kvar som prefaber:** kojer, kupédörrar, tågfönster, bardisk, bänkar, väggampor och portföljen. Det finns inga fria modeller av tåginredning från 1930-talet. Läderbänken som provades (*sofa_02*) gav fel sitthöjd för personerna som sitter där, och Poly Havens resväskor (två väskor med resetiketter) är inte en portfölj.
- **Granskning av texterna:** tidtabellen, notorna, dunsen kl. 01.25, Linds väg i Boden och säkerhetskedjorna stämmer. Kupé 2 ligger åt samma håll från korridoren och från kupé 3. Inga fel hittades utöver väggen ovan.

Före- och efterbilder: `docs/bilder/modeller-fall2/`.

## Verklig grafik: inga synliga byten, och fall 3–5 (november 2026)

Martin såg att möblerna bytte utseende efter ungefär en sekund och ville att de gamla aldrig skulle synas, och att arbetet fortsatte med alla rum.

- **Laddningen:** i förhandsgranskningen visas rummet först när modeller och texturer är klara och materialen förberedda (`compileAsync`). Duken tonas in på 0,35 s. Dröjer det mer än 1,2 s visas ”Laddar rummet …”, och efter 8 s visas rummet ändå, med de enkla föremålen som reserv. Medan man är i ett rum hämtas modellerna och texturerna för rummen som dörrarna leder till (`Rum3D.forladda`).
- **Fall 3 (verandan):** målat bord och vita stolar. **Duken ligger kvar** på bordet, eftersom pulverspillet ligger ”på duken till vänster om överstens glas”, och **platsnumren** sitter kvar på stolarna. Krukväxter och plankgolv; verandor får nu golvtextur.
- **Fall 4 (salen och kontoret):** vita allmogestolar runt långbordet, tavla och skrivbord. **Skänken, vasen och ljusstaken är kvar som prefaber**, eftersom bildjämförelsen visar foton av skänken – en annan skänk i 3D skulle inte stämma med bilderna. Gården är oförändrad: Poly Haven har inga björkar, granar, gärdsgårdar, midsommarstång, bilar eller bussar, och stolarna där har personer sittande på sig.
- **Fall 5:** butiksdisk, bord och oljelampor, och **gatan** har kullersten (`verklig_golv: "kullersten"`) och gatlyktor vars glas glöder (`modell.lyser`). Fasaderna har fått putsstruktur. Väggur, monter, arbetsbänk, vedspis och pulpet är kvar, eftersom tider och detaljer i texterna hänger på dem.
- **Medan rummet laddas ritas inga bildrutor.** I testmiljön utan grafikkort köades annars de osynliga bildrutorna och betalades på en gång när rummet visades (8 s i köksgången i stället för 1 s). Därefter ritas en förberedande bild innan duken tonas in.
- **Testerna:** `TIDSFAKTOR=6` förlänger tidsgränserna i `test/hjalp.mjs`. Med `STIL=verklig TIDSFAKTOR=6` går fall 1–6 igenom utom handledningen i fall 1, som kräver att spelaren hinner gå under ett kort drag – med 1–2 bildrutor per sekund utan grafikkort hinner man inte (samma på `main`).
- **Rättat på vägen:** gatan i fall 5 hade fått schackrutiga kalkstensplattor i förhandsgranskningen (alla stengolv fick samma textur). Delar som står kvar bredvid en modell (duk, sjal, blommor) räknas inte längre in när modellen passas in, så att de inte göms under den.

Före- och efterbilder: `docs/bilder/modeller-fall3/`, `modeller-fall4/` och `modeller-fall5/`.

## Verklig grafik: fall 6, Fyren på Gråskär (november 2026)

Förhandsgranskningen i samma stil som fall 1 och 2 (`?stil=verklig`; vanlig stil är oförändrad utom småfelen nedan):

- **Golv och väggar** (`js/tre/ytor.js`): tornets stenväggar är natursten med kalkbruk och golvet grova stenhällar (`rum.verklig_golv: "hallar"`). Lanternans järngolv är nitade järnplåtar. Träpanelen i biträdesstugan och väderstationen är liggande panel, färgad mot rummets panelfärg. Stenväggar, träpanel och järngolv får texturerna automatiskt (bara fall 6 har sådana rum). Väggsorterna ligger i en tabell; fanéret i fall 2 är oförändrat. Texturerna är 1,7 MB (stenen har mycket relief); källor i `texturer/KALLOR.md`.
- **Modeller:** borden i lanternan, stugan och stationen, köksbordet (med modellens egen rutiga duk i stället för prefabens vita, `modell.behall: false`), byrån och pendylen i köket, oljelamporna och fotogenkannorna i tornet och stugan (plåtdunkar, en modell per kanna via `modell.delar`). Två nya modeller, 0,5 MB; resten återanvänds från fall 1 och 2.
- **Kvar som prefaber:** spiraltrappan, linsen, urverket, lanternglasen, pulpeten, barografen, loggboken och dagboken, skrivdonen, kojen som Johan ligger på, vedspisen, stormfönstren, dörrarna, väggklockan, vägglamporna och sängen. Det finns inga fria modeller av fyrutrustning eller väderinstrument från 1930-talet. Kökssoffan som provades (*painted_wooden_sofa*) gav fel liggyta för Johan, och sängarna som finns (den gotiska från fall 1, en järnsäng utan madrass) passar inte.
- **Småfel i fallet (rättade i `verktyg/fall/fyren.py`):** Elofs dagbok beskrivs som svart men var rödbrun. Brevet låg ovanpå byrån fast texten sa ”i byrålådan” – texten säger nu att det ligger på byrån och har legat undanstoppat i lådan. Fotogenkannorna i stugan stod inte ”bakom dörren”. Pendylen i köket hade en urtavla utan bestämd tid (omkring 10.15) medan klockan på stationen visar 7.05; den visar nu 7.00. Tiderna, gångvägarna, barografens märken och vem som kan gå var stämmer i övrigt.

Före- och efterbilder: `docs/bilder/modeller-fall6/`.

## Verklig grafik: fall 7–9 (november 2026) – godkänt av Martin 5 november (#21)

Martins beslut: fall 7 (Sista akten), 8 (Nyårsnatten på Vitanäs) och 9 (Fjällgården, 1968) får modeller i förhandsgranskningen `?stil=verklig`, som fall 1–6. Vanlig stil är oförändrad utom småfelen nedan.

- **Återanvända modeller:** fåtöljerna, borden, krukväxten och ljuskronorna hade redan modeller. Nu också vita allmogestolar för brandmannens stol på scenen och stolen i logerna (fall 7), läderstolar för grevinnans stol i balsalen och stolen i telefonväxeln (fall 8) och gatlyktorna från fall 5 som gaslyktor på terrassen (fall 8, glaset glöder).
- **Nya modeller (2, 0,6 MB):** burlampor (*Industrial Wall Lamp*) som vägglampor i lindraget och undre maskineriet (fall 7) och i polisens arkiv (fall 9), och ett skrivbord i stål (*Metal Office Desk*) som bordet med akten i arkivet. Källor i `modeller/KALLOR.md`.
- **Golv:** terrassen på Vitanäs och skidrummet i källaren på Fjällgården har grova stenhällar (`verklig_golv: "hallar"`) i stället för schackrutiga kalkstensplattor.
- **Kvar som prefaber:** flygeln, biljardbordet, kakelugnarna (Poly Havens enda kakelugn är en grå plåtkamin som inte passar på ett slott), bokhyllorna, eldstaden, rustningarna, gobelängen, porträtten, kandelabrarna, väggklockorna, telefonväxeln, sminkbordet, klädställningen, pulpeten, strålkastarna, nagelbanken, spiraltrappan, bardisken, nyckelskåpet, skidorna, panelen, resväskan och arkivhyllorna. Poly Haven har inga flyglar eller biljardbord, och det mesta i teatern och på fjällgården är spelets egna föremål som texterna hänger på.
- **Småfel i fall 8 (rättade i `verktyg/fall/vitanas.py`):** fönstret i biblioteket visade en grön sommardag, fast det är nyårsnatt och snön ligger på blecket. `dagfonster` har fått ett fält `natt`, och fönstret visar nu mörkret utanför. Grevinnan ”sitter rak på en stol” enligt texten men stod upp inne i stolen; nu sitter hon.

## Blindtest 2 av alla fall (november 2026)

Efter grafikarbetet bad Martin om en blind agent som speltestar logiken och kontrollerar att allt går att lösa. Agenten fick bara spelarvyn, som skrivs av det nya verktyget `verktyg/spelarvy.mjs`: allt spelaren kan se, men ingen lösning, inga rätta svar, motsägelser, prövningar, ledtrådar, villospårsmärkning eller fynd som man bara får genom att lösa något. Först löste den varje fall, och först därefter fick den slutsatsfrågorna (`--slutsatser`). Hela rapporten: `docs/blindtest/rapport-2026-11-04.md`.

**Resultat:** alla sex fall lösta rätt, både skyldig och hur, med säkerhet 4–5 av 5. Alla 36 slutsatsfrågor besvarade rätt, och ingen fråga fick agenten att ändra sig. Inga allvarliga fel hittades. Två påpekanden stämde inte: slutsatsfrågorna om läkaren i fall 3 och om bläcket i fall 6 visas först när rutnätet respektive bläcket är löst. Att Gunnar själv lät kopian försvinna förklaras i upplösningen, som agenten inte såg.

**Rättat** (Martins beslut: allt som är ologiskt eller inte stämmer ska rättas; pusslen och lösningarna är oförändrade):

| Fall | Rättning |
|---|---|
| 1 | Avtrycken går från dörren till byrån, vidare till fönstret och samma väg tillbaka; inget börjar vid fönstret (förut ”de slutar där”, som kunde läsas som att tjuven gick ut genom fönstret). Friherrinnan och Elsa kom uppför huvudtrappan och lämnade torra spår. Holm gick ut genom serveringsdörren, och huset har två källartrappor – den i salen och en från köket – så gästerna hade inget att undra över. ”Flaskan är blank” i stället för ”glaset” (som kunde läsas som ett dricksglas). Slutsatsfrågan gäller vem som lämnade salen ”under middagen”. |
| 2 | Läkaren skriver att slaget kommer från ett tungt föremål, inte från ett fall. Förut uteslöt inget fynd anklagelsens alternativ ”Berg föll och slog sig”. Lind fann Berg på golvet och doktorn lade upp honom på kojen, vilket förklarar dunsen. Fröken Nyqvist stod i korridoren och såg att kedjan satt på när Lind klippte den – det låsta rummet vilar inte längre bara på den misstänkte konduktörens ord. Fyndet om fru Ahls kedja säger att den var hakad inifrån när Lind kom, inte ”hela natten”, som han inte kunde veta. Fru Ahl var vaken *under stoppet*, som slutade med dunsen. Lyktan lyste in ”genom isen på rutan” (fönstret är fastfruset). Sundin säger att konduktören var ute ”när vi stod i Boden” i stället för ”en kvart” (Lind var borta drygt 20 minuter). |
| 3 | Rutnätets instruktion säger att plats 2 och 3 räknas som grannar (närmast den lediga kortänden; i 3D sitter de mitt emot varandra), och att Dryck är vad var och en drack före middagen. Vinflaskan gäller ”vinet till förrätten”. |
| 4 | **Kopian hittas** (Martins beslut): en silverskål med slät kant och släta handtag står högst upp på bokhyllan i Gunnars kontor (nytt fynd *Skålen i kontoret*; fallet har nu 16 fynd). Förut visade inget i spelet vem som tog kopian från skänken, och efterordet sa att den låg i Gunnars bil. Bytet räknas från fotots tid 09.10, inte från inläggets 09.12, i frågor, fynd och bildremsan. Frågan om vem som var på gården gäller fram till bussens ankomst 15.14. Olle bar *in* tårtan och tog bilden ”åt farbror Gunnar” (det fanns ingen faster). Vasen står till höger på skänken och ljusstaken till vänster, som på bilderna efter 16.05. |
| 5 | Väggklockan hänger nu bredvid fönstret med den uppbrutna luckan, som texten säger. Den satt på motsatta väggen, nästan fyra meter bort, fast Rapp enligt lösningen slet ned den när han klättrade ut genom fönstret. Köksuret hos Rapps visar 00.25, inte samma minut som pendylen i urmakeriet (23.52) – man åker droska mellan platserna. Heldragna tidskort kommer från ”andra källor än personen själv – vittnen, papper och klockor”, inte ”oberoende källor” (hustrun vittnar om sin man). |
| 6 | Doktorns anteckning vid kroppen är skriven 06.30, när Elof hade hämtat honom. Förut stod 06.10, fast han satte barografmärket 06.00 på stationen och vägen tar tio minuter. Anteckningen säger att kläderna är torra, vilket utesluter ”föll från galleriet i stormen”, och att döden inträffade ”några timmar” före sex (03.20). Lagerkvist är ”läkare och meteorolog”. |

**Kvar till senare (Martins beslut: svårigheten höjs när spelet är klart i grunden):** flera fynd- och frågetexter drar slutsatsen åt spelaren, till exempel vasen i fall 1, fru Ahls kedja i fall 2, bläckkommentaren i loggboken i fall 6 och personbeskrivningarna som avslöjar yrkena i fall 3. Namnen återkommer mellan fallen (Holm, Berg, Lind/Lindh) – det är inget fel, men kan ses över.

### Andra blindgranskningen (samma dag)

En ny blind agent, som inte visste något om den första rundan, granskade de rättade spelarvyerna och letade bara efter det som är ologiskt eller inte stämmer, inte efter svårighet. Rapport: `docs/blindtest/rapport-2026-11-04-andra.md`. Alla sex fall löstes rätt igen, och varje oskyldig och varje felaktigt hur-alternativ kunde uteslutas. Rättat:

| Fall | Rättning |
|---|---|
| 1 | Sovrummets pendyl visade 21.14, bara fjorton minuter efter upptäckten, fast Strand hunnit förhöra gästerna och detektiven hunnit fram. Nu visar den 22.41 och salens 22.55. Middagen började klockan åtta (pendylen slog åtta när friherrinnan satte sig, och Elsa serverade förrätten, soppan och steken), så att tiden 19.55–20.30 också täcks. Friherrinnan och Elsa gick upp *klockan* nio, inte ”strax efter nio”, eftersom dörren var låst kl. 21.00. Sovrummets dörr leder till övre hallen, dit både huvudtrappan och tjänstetrappan kommer. Golvet vid tjänstetrappan skurades vid åttatiden, före Holms tur. Långbordet har sexton kuvert – femton gäster och friherrinnan – med friherrinnan och Gustav vid var sin kortände; de två platserna finns nu också i 3D. Slutsatsfrågan gäller vem som var borta från salen *innan friherrinnan gick upp klockan nio*. |
| 2 | Dörren till kupé 2: kedjan satt på ”när han knackade kl. 06.15”, inte ”i natt”. |
| 3 | Digitalis verkar inte på sekunden: översten drack sitt vin till förrätten och segnade ner en halvtimme senare, när varmrätten bars in. Placeringskorten blåste ut över verandan, där de ligger, inte ”bort i trädgården”. |
| 4 | **Skänken och fönstret bakom den sitter nu på salens södra vägg, mot gården.** Förut vette fönstret bort från gården, fast bilderna visar Lenas bil och kaffebordet genom det. Salen är speglad, så allt annat står som förut i förhållande till skänken. Mikael hade lånat ut ett kakfat till kaffet, inte en tårtbricka – tårtan bars in först efter att han gått. Lenas syster heter Birgitta Nordin, inte Sahlin. Slutsatsfrågan om kopian frågar om brudskålen stals då, eftersom den som tog kopian ju var Gunnar. |
| 5 | Spånen ligger från arbetsbänken fram till montern och fönstret, alltså där tjuven gick. ”Ekspån luktar gott” i stället för ”Ek luktar gott”, som kunde läsas som gesällen Karl Ek. Fru Lindh hämtades av en konstapel – hon kunde inte veta att handsken hittats. Spårvagnsbiljetten ligger på bordet, inte i luften. Rapp ”står bland de närvarande” i protokollet. |
| 6 | Stormen har ”mojnat så pass” att en båt kan lägga till – rummen visar fortfarande blåsten. Väderstationen ligger på öns *södra* udde, åt samma håll som dörren, och tvärs över viken – fågelvägen knappt hundra meter – så att doktorn kan höra dunsen. Signe såg att fyren blinkade som vanligt (förut ”såg ingenting”, som kunde läsas som att fyren var släckt). Kläderna är torra ”de sista timmarna” (Holger gick till tornet genom stormen vid tio). Elof har *lagt fram* papperen. Signe gick inte ut ”förrän vid sex”, i stället för ”aldrig”. Köksklockan visar 6.45, tjugo minuter före stationens klocka – det tar mer än tio minuter att gå mellan dem. |

**Inte ändrat:** vagnens mått i fall 2 (kupé och korridor bredare än en verklig vagn) och att utredningen i fall 5 går fort – det är förenklingar i spelet, inte motsägelser i fallet. Att samma namn återkommer mellan fallen (Holm, Berg, Anton, Lind/Lindh/Lund) och vem spelaren är i nutid (Maja Strand) får vänta på Martin.

## Vägledning: så löser du ett fall, hjälpen i lampan och signal när man fastnat (november 2026)

Martin frågade efter ett enkelt sätt att hjälpa den som fastnat, tydligare ledtrådar och en bättre förklaring av vad spelet går ut på, och bad om alla fyra delarna i förslaget. Inga pussel eller lösningar ändras, och poängen är densamma som förut.

1. **”Så löser du ett fall”** – fyra steg (Undersök, Läs fynden, Tänk i boken, Anklaga) och en rad om lampan. Rutan är utfälld på fallets första sida tills man har startat ett fall en gång, och sedan ihopfälld. Kortet kan också öppnas från hjälpen i lampan. Handledningens sista steg nämner det gratis tipset.
2. **Lampan är en hjälpstege.** Först ett **gratis tips** om nästa steg, som räknas fram ur hur långt spelaren har kommit: en ny fråga under Slutsatser, rummet man står i eller ett annat rum med mer att hitta, en mekanik i boken som inte är klar (hur många motsägelser, upptäckter eller steg som återstår, och hur man gör), ett låst moment och vägen dit, eller till sist att det är dags att anklaga. Tipset pekar på *var* och *hur*, aldrig på vem. Därefter de tre ledtrådarna som förut (−10/−25/−50 poäng) och sist ”Jag ger upp – visa lösningen”. Platser-fliken i boken visar samma tips.
3. **Fastnat-signal.** Har spelaren inte hittat, löst eller besvarat något på fyra minuter (tiden i anteckningsboken räknas med, men signalen väntar tills boken och korten är stängda) börjar lampan glöda och ett meddelande säger ”Fastnat? Tryck på lampan – första tipset är gratis.” Signalen ges en gång per stopp och slutar när lampan öppnas eller spelaren kommer vidare. Med ”minska rörelser” i systemet lyser lampan i stället för att pulsera.
4. **Jämnare ledtrådar i alla sex fall.** De tre ledtrådarna har nu fasta roller och rubriker: *1 · Var du ska titta*, *2 · Frågan att ställa* och *3 · Nästan svaret*. Tipset säger var i spelet (rum, flik, fråga), ledtrådarna vad i logiken – de upprepar inte varandra. Ingen ledtråd nämner den skyldiges namn eller roll. Borta är bland annat ”Den som reste i kupé 2” (fall 2), ”hen” och ”pastorn” (fall 3), ”berättarens dagbok” (fall 6) och påståendet i fall 5 att ”varje nyckelinnehavare” gick hem. Nivå, kostnad och pussel är oförändrade; bara ledtrådarnas text och `kraver` har ändrats. Ledtråd 3 i fall 3 räknar upp hela kedjan i rutnätet utom det sista steget.

Pekaren (”Du har inte hittat allt som behövs …”) har också förbättrats: den följer nu följdfrågor som låses upp av fynd och slutsatsfrågor som saknar underlag, i stället för att stanna vid ”arbeta under Slutsatser”. Den nämner inte personer vid namn längre (”prata med personerna där”), så att den aldrig råkar peka ut den skyldige.

Rättat på vägen:
- Bekräftelsen för ledtråd 2 och 3 sa att den kostade 10 poäng, fast knappen (och poängräkningen) sa 25 och 50.
- Fall 1: fyndet om middagen säger att friherrinnan och Elsa gick upp *klockan nio*, inte ”strax efter nio” (dörren var låst kl. 21.00).
- ”Hen” är ett nutida ord och passar inte 1897 och 1934. Fall 2: slutsatsens alternativ säger ”Den kunde …”/”Den måste …”. Fall 5: uppdraget är ”hur hann tjuven?”, och tidslinjens kort och prövningar talar om ”personen”. I förhören står personens namn (”Kanske har fru Ahl mer att säga”).
- Arbete i rutnätet och i anteckningarna räknas som framsteg, så att fastnat-signalen inte kommer mitt i arbetet.

Agenten som skrev ledtrådarna granskade också texterna i del 1–3, och de flesta förslagen är med: stegen nämner personer och räknaren, steg 3 heter ”Koppla ihop i boken” och gäller bara fall som har ett pussel, anklagelsen nämner de två försöken och att rätt bevis ger ett extra förstoringsglas, meddelandet säger ”ett gratis tips om vad du kan göra härnäst” (förut ”första tipset är gratis”, som kunde läsas som att ledtråd 1 var gratis), och det heter ”lampan” överallt.

`verktyg/spelarvy.mjs --ledtradar` skriver ut ledtrådarna i lampan för ett blindtest av att de hjälper stegvis.

### Blindtest av ledtrådarna (samma dag)

En ny blind agent fick bara spelarvyn och ledtrådarna (`verktyg/spelarvy.mjs --ledtradar`) och prövade dem som en spelare som har fastnat: vad säger varje ledtråd, vem pekar den ut om man bara läser ledtrådarna, och stämmer den med fallet? Rapport: `docs/blindtest/rapport-2026-11-04-ledtradar.md`. Ingen ledtråd nämnde den skyldiges namn, och alla tider och platser stämde – utom en. Rättat:

| Fall | Rättning |
|---|---|
| 3 | **Sakfel i ledtråd 2:** den sa att man med advokaten på plats 4 skulle se ”vad som blir kvar för David att dricka”, men David får whisky utan problem – motsägelsen kommer först när de två sista ska placeras (uppgift L5). Texten säger nu det. Ledtrådarna skriver ”uppgift L3 i rutnätet” så att L1–L9 inte blandas ihop med ledtråd 1–3. |
| 2 | Ledtråd 2 nämnde kupé 2 tre gånger och pekade därmed ut den som reste där redan på nivå 2. Nu: ”ta reda på hur det såg ut på andra sidan dörren”. Ledtråd 3 drar inte längre slutsatsen själv, utan frågar vems berättelse om natten som inte går ihop. |
| 4 | Ledtråd 1 säger inte längre exakt vad på skålen man ska titta på. Ledtråd 3 citerade den skyldiges egna ord två gånger och utelämnade att Lena åkte halv nio, före morgonbilden. Nu: skålen byttes mellan 09.10 och 15.14, Lena var borta hela tiden, och frågan är vem som var kvar och vems berättelse inte stämmer med bilderna. |
| 6 | Ledtråd 2 frågade ”med vilken penna?”, som ledde rakt till den enda reservoarpennan. Pennan kommer nu först i ledtråd 3. |

**Kvar för Martin:** i alla sex fall beskriver ledtråd 3 den skyldige med något bara den personen har, så det sista steget blir att slå upp vem det är. Det är tänkt som ”Nästan svaret”, men nivån kan sänkas om ledtrådarna känns för givmilda.

## Fall 7 – Sista akten (november 2026)

Martin bad om en fortsättning: fall 7 först, sedan fall 8 och vidare. En extra agent byggde teaterföremålen medan fallet skrevs.

**Fallet:** Teater Lyran i Göteborg, oktober 1952. Mitt i premiärens andra akt faller en sandsäck från lindraget och landar på kritkrysset en meter från stjärnan Viveka Sterner. Fyra rum – scenen, lindraget, undre maskineriet och logekorridoren – och förhör som kärnmekanik. Källa: `verktyg/fall/sista_akten.py`.

| Dimension | Fall 7 | Variationsreglerna |
|---|---|---|
| Miljö / epok | Teater, 1950-tal | Ny miljö. Kapitel II har nu 1890-, 1930- och 1950-tal. |
| Brott | Sabotage (mordförsök) | Ny brottstyp. Stöld och mord förekommer redan två gånger var bland de fem senaste. |
| Kärnmekanik | Förhör och motsägelser | Fall 6 hade dokument; förhör användes senast i fall 2. |
| Skyldig / motiv | Den mest sympatiska (sufflösen) / rädsla | Profilen och motivet är nya i rotationen. |
| Twist | Ingen | Fall 6 hade en vändning. |

**Lösningen i korthet:** linan har lyfts av nageln, så någon stod på lindraget kl. 21.32. Brandvakten såg att ingen gick uppför järnstegen; den andra vägen är spiraltrappan från undre maskineriet, dit man bara kommer med nyckel (Kalle och fru Wall) eller genom sufflörluckan. Kalle stod vid regnmaskinen under inspicientens ögon, Märta i kulissen bredvid brandvakten och Wern på rad 7 framför spelaren. Fru Wall säger att hon inte lämnade luckan – men när Ågren tappade repliken kl. 21.30 var den tom. Sandsäcken föll på kritkrysset, fru Sterners plats före generalrepetitionen som bara fru Wall missade, och hennes manus säger fortfarande ”V. vid krysset”.

**Nya föremål** (`js/tre/foremal/teater.js`): ridå, sufflörlucka, nagelbänk, sandsäck, järnstege, golvmärke (kryss/tejp), sminkbord, kuliss, klädställning och strålkastare. Omslaget `bilder/fall7/teatern.jpg` är tills vidare en sepiatonad bild ur 3D-scenen – de andra omslagen är tecknade, och ett tecknat omslag får Martin ta ställning till.

**Blindtest:** en blind agent löste fallet rätt (säkerhet 4/5) med bara spelarvyn. Rapport: `docs/blindtest/rapport-2026-11-04-fall7.md`. Rättat efter den: Märtas alibi gäller till ridån; scenen har två luckor och båda är fastskruvade; sufflörluckan sitter i rampljuset, så ingen kommer ner i den från scenen utan att publiken ser det; slutsatsfrågan om krysset frågar vem som fortfarande trodde att fru Sterner stod där (förut kunde ”hon ville bara skrämma” inte uteslutas); fru Sterner sa ut sitt krav i korridoren så att alla hörde; fru Wall har låga skor; ”belagd lina”.

## Fall 8 – Nyårsnatten på Vitanäs (november 2026)

Martin ville att fall 8 skulle utspela sig i ett ganska stort slott. En extra agent byggde slottsföremålen medan fallet skrevs.

**Fallet:** Vitanäs slott i Skåne, nyårsafton 1912. Under nyårsbalen dödas greve Edvard Vinge i biblioteket, mitt i ett telefonsamtal till överste Rehnberg. Sex rum – biblioteket, porträttgalleriet, balsalen, rökrummet, telefonväxeln och terrassen i snön – och tidslinje som kärnmekanik. Källa: `verktyg/fall/vitanas.py`.

| Dimension | Fall 8 | Variationsreglerna |
|---|---|---|
| Miljö / epok | Slott, 1910-tal | Ny miljö och ny epok. |
| Brott | Mord | Mord förekommer en gång bland de fem senaste (fall 6). |
| Kärnmekanik | Tidslinje | Fall 7 hade förhör; tidslinje användes senast i fall 5. |
| Skyldig / motiv | Auktoritet (ryttmästaren) / pengar och rädsla | Följer rotationen efter fall 7:s sympatiska sufflös. |
| Twist | Ingen | Senaste vändningen var fall 6. |

**Lösningen i korthet:** växeljournalen och telefonisten ger brottstiden 23.16. Fönstret är haspat och snön orörd, så gärningspersonen kom inifrån. Axel dansade kadriljen 23.14–23.22, fröken Sand låg i gästflygeln 23.10 (åtta minuter bort) och Lunde stod vid fyrverkeriet med trädgårdsmästaren. Ryttmästare Ekwall satt ensam i rökrummet från 23.05, säger att han satt kvar till halv tolv men dansade valsen 23.24 – och östra trappan till biblioteket tar tre minuter. I rökrummets spis ligger den brända växeln med grevens förfalskade namnteckning, och under skrivbordet en vit herrhandske; ryttmästaren dansade valsen utan handskar.

**Nya föremål** (`js/tre/foremal/slott.js`): biljardbord, väggtelefon, telefonväxel, rustning, flygel, notställ, kakelugn, pelare, gobeläng, balustrad, slottsfasad, fyrverkeri och kandelaber. Omslaget `bilder/fall8/vitanas.jpg` är, som för fall 7, en sepiatonad bild ur 3D-scenen tills Martin bestämt om de ska vara tecknade.

**Blindtest:** en blind agent löste fallet rätt (säkerhet 5/5) med bara spelarvyn. Rapport: `docs/blindtest/rapport-2026-11-04-fall8.md`. Rättat efter den: en slutsats sa ”åtta minuter” till biblioteket och tillbaka (det är sex); gångtiden terrassen–biblioteket är 5 minuter, som via balsalen eller rökrummet; kaptensgraden i kavalleriet hette ryttmästare 1912; hovmästaren fick telefonistens besked tjugo i tolv och gick upp kvart i tolv; biblioteket och galleriet ligger en trappa upp; växeln som greven hade framför sig finns inte kvar på skrivbordet; Lunde stod vid orkestern från kvart i elva; en ny slutsatsfråga utesluter fröken Sand; språkliga rättelser.

## Buggfixar får slås ihop direkt (november 2026)

Martin har bestämt att Claude själv får slå ihop rena buggfixar – sådant som redan är fel – när alla tester är gröna, eftersom han inte alltid hinner testa direkt. Varje sådan fix skrivs in här. Nya fall och förbättringar som ändrar hur något fungerar eller ser ut lämnas som pull request till Martin. Regeln står också i `CLAUDE.md`.

### Buggfix: rummen i löptext (november 2026)

Det gratis tipset, pekaren och slutsatsvyn skrev rummen med stor bokstav och alltid med ”i”: ”här i Scenen”, ”i Gården”, ”Gå till Sovrummet”. Varje rum har nu fältet `text_i` (”på scenen”, ”i sovrummet”, ”på Österlånggatan”), och texterna blir ”Det finns mer att hitta här på scenen” och ”Gå till sovrummet och undersök fönstret”. Gäller alla åtta fall.

### Buggfix: fall 8 efter andra blindgranskningen (november 2026)

En ny blind agent granskade fall 7 och 8 med nya ögon (rapport: `docs/blindtest/rapport-2026-11-05-fall7-8.md`). Fall 7 hade inga fel; sufflörluckan beskrivs nu som ”alldeles innanför ridån”. I fall 8 rättat:
- **Vägen gick inte att bevisa.** Gärningsmannen hann lika gärna genom galleriet som uppför östra trappan. Nu stod hovmästaren i dörrarna mellan balsalen och galleriet från 23.10 (nytt fynd *Ingen genom galleriet*), och en ny slutsatsfråga leder till östra trappan.
- **Telefonsamtalet höll inte ihop.** Telefonisten kunde inte både ”ligga kvar en stund” och höra dörren och dunsen fyra minuter senare. Nu lägger hon ifrån sig hörtelefonen som hon ska, ser klaffen falla 23.16 och skriver ner vad överste Rehnberg hörde när Strand ringer honom tio över tolv. Greven hann aldrig säga namnet.
- Greven ligger under väggtelefonen bakom skrivbordet (förut tre meter bort), handsken ligger under skrivbordet, kammarjungfrun ser på korridorsklockan (ett tornur slår inte ”tio över”), trädgårdsmästaren motsäger inte sig själv, hovmästaren går upp tjugo i tolv och finner greven kvart i tolv, gångtiderna gäller ”även med brådska”, och den brända växeln är från Ystads Sparbank i stället för den påhittade ”Skånska Banken”.

## Fall 9 – Fjällgården, 1968 (november 2026) – ihopslaget 5 november på Martins begäran efter blindtest

Martin gav friare tyglar över natten och bad om fortsättning med fall 8, 9 och vidare. Fall 9 är spelets första **tidshopp** (twisttyp 7 i `docs/forslag-v1.md` 3.3: ”ett gammalt kallt fall utreds med bara dokument”). Ingen ny mekanik – kärnan är dokumentmekaniken från fall 6.

**Fallet:** Oktober 2026. Fjällgården i Storlien renoveras, och bakom en panel i skidrummet hittar snickaren Birgit Hallströms skidor, pjäxor och packade resväska. Hon försvann i en snöstorm 1968, man trodde att hon gett sig ut på skidor, och fallet – Nils Strands sista – lades ned. Kriminalinspektör Maja Strand, hans barnbarns barn, läser den gamla akten igen. Tre rum: skidrummet, lobbyn och polisens arkiv i Östersund. Källa: `verktyg/fall/fjallgarden.py`. Ligger sist i kapitel II, som de andra twistfallen ligger sist i sina kapitel.

| Dimension | Fall 9 | Variationsreglerna |
|---|---|---|
| Miljö / epok | Fjällhotell, nutid (fallet från 1968) | Kapitel II hade ingen nutid. |
| Brott | Försvinnande | Ny brottstyp; mord finns två gånger bland de fem senaste. |
| Kärnmekanik | Dokument | Fall 8 hade tidslinje; dokument senast i fall 6. |
| Skyldig / motiv | Familj (ägarens son) / kärlek | Följer rotationen efter fall 8:s auktoritet och pengar. |
| Twist | Tidshopp | Senaste vändningen var fall 6 (opålitlig berättare). |

**Lösningen i korthet:** skidorna, pjäxorna och den röda anoraken låg bakom panelen, och Birgit hittades i tofflor – hon gick aldrig ut på skidor. Claes Rydén sa 1968 att han såg henne gå ut genom skiddörren 22.10 i röd anorak, men dörren låstes med kistlås 21.50 och nyckeln låg i portierns ficka. Direktören avfärdade portierns tider med att klockan gick fel – men hans egen signatur i klockboken säger att den gick rätt. Bara Claes gick ner i källaren efter Birgit, och han kom upp med snö i håret. Han lät spika igen panelen tre dagar senare. Hjort satt i baren, Holst talade i telefon och fru Rydén spelade bridge.

**Nya föremål** (`js/tre/foremal/fjall.js`, byggda av en extra agent): skidor, pjäxor, uppbruten panel, arkivlåda, byggarbetslampa, byggplast och skidställ. Omslaget är som för fall 7 och 8 en sepiatonad bild ur 3D-scenen.

**Blindtest:** en blind agent löste fallet rätt (säkerhet 5/5) med bara spelarvyn. Rapport: `docs/blindtest/rapport-2026-11-05-fall9.md`. Rättat efter den: biljetten gäller söndag 18 februari (förut ”lördag–söndag”) och är oklippt; Sune bommade varuintaget vid nio och det går inte att öppna utifrån (förut var det inte stängt som väg in); det finns bara en nyckel till skiddörren; ån forsar hundra meter bort och fryser inte vid forsen; Birgit tänkte ställa väskan vid skiddörren för att gå direkt till stationen i gryningen; Sune nämner att han själv gick ner och låste; panelens ålder bevisas av snickarboken, inte av trådspiken; ledtråd 3 frågar hur Claes kom ut med snö i håret; en slutsatsfrågas felsvar gäller nu både direktören och fru Rydén.

## Martins beslut 5 november 2026

- **Rangkraven** höjs inte.
- **Ledtråd 3** behåller sin nivå (”Nästan svaret”) så länge fallen inte blir för svåra.
- **Omslagen** till fall 7 och framåt får vara sepiatonade bilder ur 3D-scenerna – ”gammaldags är okej”.
- **Kapitel III** börjar med fall 10 (`fall/index.json`, låses upp när kapitel II är avslutat eller vid rangen Kriminalassistent).
- **Riktiga 3D-modeller** (verklig grafik) ska läggas in även i fall 7–9 – det görs på en egen gren av en extra agent.

## Fall 10 – Grönt bläck (november 2026) – ihopslaget 5 november på Martins begäran efter blindtest

**Fallet:** S/S Vätterstjärnan på Göta kanal, juli 1925. Under natten har någon skjutit in ett utpressningsbrev i grönt bläck under konsul Wahlgrens hyttdörr. Konstapel Nils Strand är på semester ombord. Tre rum – hyttkorridoren, salongen och promenaddäcket – och logikrutnät som kärnmekanik: purserns hyttlista är bortriven, och spelaren pusslar ihop vem som bor i vilken hytt, vilket yrke var och en har och vad var och en skriver med. Källa: `verktyg/fall/gront_black.py`. Första fallet i kapitel III.

| Dimension | Fall 10 | Variationsreglerna |
|---|---|---|
| Miljö / epok | Kanalångare, 1920-tal | Ny miljö; kapitel III börjar i 1920-talet. |
| Brott | Utpressning | Ny brottstyp; mord finns två gånger bland de fem senaste. |
| Kärnmekanik | Logikrutnät | Fall 9 hade dokument; rutnätet användes senast i fall 3. |
| Skyldig / motiv | Främling (en tystlåten medpassagerare) / hämnd för en dödsolycka | Följer rotationen efter fall 9:s familj och kärlek. |
| Twist | Ingen | Fall 9 hade tidshopp. |

**Lösningen i korthet:** stewarden satt vid trappan mellan hytt 2 och 3 hela natten och akterdörren var låst, så brevet kom från hytt 3 eller 4. Brevet är skrivet med grönt bläck – det finns bara en flaska ombord – på ett blad ur ritblocket på däcket. Rutnätet (sju uppgifter, exakt en lösning, ingen överflödig) ger hytt 3: journalisten Rut Malm, som skriver allt på maskin, och hytt 4: ingenjören Oskar Ring med det gröna bläcket.

**Kodändringar (små, för att rutnätet ska kunna gälla något annat än ett middagsbord):** `js/mekaniker/logikrutnat.js` kan rita en korridor med hytter i rad (`bord.typ: 'korridor'`, med vakt och sista hytt), och rubriken över uppgifterna (`ledtrad_rubrik`) och texten när rutnätet är löst (`lost_text`) kan sättas per fall. Fall 3 ser ut och fungerar som förut. Ny föremålsfil `js/tre/foremal/skepp.js` med en livbåt. Omslaget är en sepiatonad bild ur 3D-scenen.

**Blindtest:** en blind agent löste fallet rätt (säkerhet 5/5) och bekräftade att rutnätet har exakt en lösning; svårigheten kändes som 2 av 5. Rapport: `docs/blindtest/rapport-2026-11-05-fall10.md`. Rättat efter den: den gröna bläckflaskan står i hytt 4, som är låst när passageraren inte är där (förut kunde Rut i teorin ha lånat bläcket); ledtråd 3 ger nu en startpunkt i rutnätet i stället för att bygga på det lösta rutnätet; konsuln säger när han hittade brevet; stewarden säger att korridoren var tom när han satte sig; språkrättelser. Martin bad 5 november att fallet skulle läggas in i spelet om blindtestet gick bra.

## Buggfix: halvladdade omslag i menyn (november 2026)

Martin såg i mobilen att omslagen till fall 5 och 6 bara visade de översta raderna och grått under. Bildfilerna är hela; det var så iOS visar en JPEG som bara hunnit laddas ner delvis, troligen medan den nya versionen cachades. Menyn hämtar nu omslagen själv och visar dem först när filen är hel (en JPEG ska sluta med slutmarkören FF D9). Fattas något görs två nya försök; under tiden syns en mörk ruta i stället för en halv bild. Färdiga omslag sparas i minnet så att menyn inte laddar om dem. Ändrat: `js/vyer/meny.js`, `css/stil.css`. Slogs ihop som buggfix enligt regeln ovan.

## Buggfix: den första bilden i bildjämförelsen syntes inte (november 2026)

I fall 4 säger Olle ”det syns ju på bilden” och visar sin mobil, och anteckningsboken säger ”Nytt: Bild: Olle med tårtan” – men fliken Bilderna visade bara en knapp och texten ”Du behöver minst två bilder”, så bilden gick inte att se förrän man hade hittat en till. Nu visas den enda bilden direkt, med texten ”Du behöver en bild till för att kunna jämföra”. Att trycka i den gör ingenting förrän det finns två. Ändrat: `js/mekaniker/bildjamforelse.js`. Slogs ihop som buggfix.

## Buggfix: granskning av fall 1–10 (november 2026)

På Martins begäran gick två granskare igenom alla tio fall: text, logik och hur rummen ser ut i båda stilarna. Lösningarna, de skyldiga, mekanikerna och svårigheten är oförändrade. Varje fall går fortfarande att lösa med logik, med exakt en bevisbar skyldig. Det som rättades var motsägelser mellan text och 3D, språk och några fel i rummen. Rapporterna med före/efter per fall finns i `docs/granskning/2026-11-fall1-5.md` och `docs/granskning/2026-11-fall6-10.md`.

Rättelser i urval:
- **Fall 1:** fönstret är öppet överallt (inte ”på glänt” på ett ställe), och förklaringen av kulissen är rättad.
- **Fall 2:** Strand reser till Narvik i stället för Kiruna. Tåget hade redan passerat Kiruna när han står i kupédörren. Tidtabellen före Boden är nu realistisk (Vännäs, Bastuträsk). Tiderna i Boden är oförändrade.
- **Fall 3:** läkarväskan står vid verandadörren, eftersom det inte finns någon trappa. Utsikten tar inte längre slut i en rak kant.
- **Fall 4:** gästernas bilder visar samma vas och ljusstake som salen. S:et på försäkringsfotot syns.
- **Fall 5:** den hela fönsterluckan mot gatan är borttagen. Höstlöven på fönsterblecken är borta, eftersom det är december. Kusken tilltalar inte längre spelaren som ”herrn”.
- **Fall 6:** tilltalet i upplösningen är enhetligt, och motivet påstår inte längre något spelaren aldrig ser.
- **Fall 7:** repliker som angav fel plats är rättade.
- **Fall 8:** journalen och anteckningsboken svävade inte längre. De står på ett sidobord. Galleriets tavlor är porträtt. Dörrarna kallas inte längre glasdörrar.
- **Fall 9:** datorn i arkivet står på bordet och visar ärendet. Personalfotot är ett foto.
- **Fall 10:** skrivbordet blockerade inte längre dörren till däcket.
- **Tidslinjen:** prövningen skrev ”vid montern” i alla fall. Nu används fallets egen plats, till exempel ”i biblioteket”.

Små kodändringar, alla bakåtkompatibla:
- `tavla` har fått fältet `motiv` (`portratt`/`foto`).
- `fonster` har fått fältet `lov: false`.
- Verandans panorama i `motor3d.js` går nu tre kvarts varv runt.
- S:et på försäkringsfotot har fått kontur i `bildjamforelse.js`.
- Prövningstexten i `tidslinje.js` hämtar fallets plats.

Förslag som kräver Martins beslut (snö på terrassen och i urmakeriet, nytt omslag till fall 3, motivet i fall 3, rummens lägen i fall 7 med mera) står sist i respektive rapport.

## ”Rätta till allt”: förslagen från granskningen genomförda (november 2026)

Efter överblicken och granskningen bad Martin den 10 november att allt på listorna skulle rättas. Lösningarna, de skyldiga, mekanikerna och svårigheten är oförändrade.

**Startvyer och sidhuvud**
- **Fall 8:** biblioteket var nästan svart i startvyn. Det har fått en fotogenlampa på skrivbordet och en vägglampa.
- **Fall 7:** startvyn visar nu sandsäcken, inte en skådespelare på en halvmeters håll.
- **Fall 6:** startvyn visar kroppen vid trappans fot.
- **Rumsnamnet i sidhuvudet** bryts aldrig på flera rader. Ett långt namn kortas med … och räknaren (”3 kvar här”) syns alltid.

**Snö**
- Ny golvtyp `golv.typ: "sno"` och två föremål, `trampad_sno` och `snodriva`.
- **Fall 8:** terrassen är snötäckt. Snön är nertrampad runt fyrverkerilådorna och i en stig från dörren, och orörd i övrigt, som texterna säger.
- **Fall 5:** Österlånggatan är snötäckt, och innanför den uppbrutna luckan ligger en liten driva av insnöad snö. Gatan har inga fotspår, så att ingen tror att de är ett bevis.

**Fall 3**
- Översten är vänsterhänt och ville alltid ha glaset till vänster. Det står i personbeskrivningen och vid glaset.
- Motivet antyds nu i spelet: enligt protokollen hade översten ”en tråkig sak om pengar” att ta upp efter kaffet. Upplösningen knyter an till det.
- **Nytt omslag (11 november):** den tecknade bilden visade ett runt bord, men pusslet har ett avlångt. Martin bad att det skulle rättas, så omslaget är nu en sepiatonad bild ur 3D-verandan, som i fall 7–10: avlångt bord, fem kuvert och fjärden bakom. Det är det enda omslaget i kapitel I som inte är tecknat. En tecknad bild kan ersätta det senare utan andra ändringar (`bilder/fall3/verandan.jpg`).

**Fall 6**
- Kroppen ligger nu tvärs över trappans första steg, som texten säger.
- Johans spjälkade ben syns (nytt tillval `spjalk` på personer).
- Loggboken och väderjournalen visas som handskrivna. 04-raden, som är skriven med bläck, lutar åt andra hållet.

**Fall 7**
- Rummen har samma väderstreck och hänger ihop. Järnstegen kommer upp i lindraget på samma ställe som den står på scenen, genom en lucka i golvet.
- Spiraltrappan går i ett eget trapphus bakom fondväggen, utan dörr mot scenen. Därför kan brandvakten inte se den, vilket lösningen förutsätter. Texterna säger det nu.
- Undre maskineriet är hela utrymmet under scenen: stegen står under sufflörluckan i scenkanten och spiraltrappan i trapphuset. Skylten om scenluckorna sitter på en stolpe under luckorna.
- Regnmaskinen som Kalles alibi bygger på står nu bakom högra kulissen, en meter från inspicientens pulpet.
- Dörren till undre maskineriet i logekorridoren sitter intill scendörren.

**Fall 8–10**
- **Fall 8:** dörren till östra trappan sitter på bibliotekets östra vägg.
- **Fall 9:** texten om den uppbrutna panelen stämmer med hur den ser ut (furupanel, inte ”pärlspont … som resten av rummets panel”).
- **Fall 10:** kaffekanna, koppar och Teodors tidning står på salongens bord, och däcket har riktiga däcksstolar.

**Fall 2:** Strand reser till Narvik, som granskningen ändrade till. Kiruna-alternativet valdes bort.

Nya föremål och fält står i `README.md`.

## Fall 11 – Låda sju (november 2026) – godkänt av Martin 11 november (#27)

Martin bad den 11 november att det som var kvar skulle göras: omslaget till fall 3 (ovan) och ett fall till i kapitel III, som bara hade ett. Fallet låg som pull request tills Martin sa ”kör” samma dag; han valde att släppa det utan blindtest.

**Fallet:** Storbergets gruva i Bergslagen, måndagen den 8 mars 1943. Den hemliga transportplanen för malmtågen ligger i ritkontorets förseglade låda sju. På eftermiddagen hittas förseglingsremsan avsliten; ingenting är stulet, men bladen ligger i fel ordning. Kommissarie Nils Strand och spelaren kommer från Örebro på kvällen. Tre rum – ritkontoret, disponentens rum och gruvbacken i snön – och bildjämförelse som kärnmekanik: jubileumsfotografen har tagit fyra bilder av ritkontoret under dagen. Källa: `verktyg/fall/lada_sju.py`.

| Dimension | Fall 11 | Variationsreglerna |
|---|---|---|
| Miljö / epok | Gruvkontor, 1940-tal (beredskapstid) | Ny miljö och ny epok. Fall 10 var en kanalångare 1925. |
| Brott | Spionage | Ny brottstyp. |
| Kärnmekanik | Bildjämförelse | Fall 10 hade logikrutnät; bildjämförelse användes senast i fall 4. |
| Skyldig / motiv | Den mest sympatiska (ritaren) / ideologi | Fall 9 familj och kärlek, fall 10 främling och hämnd. |
| Twist | Ingen | Fall 9 hade tidshopp. |

**Lösningen i korthet:** Ingenjör Falk förseglar alltid med remsan till vänster om handtaget. På bilden 09.15 sitter den där, på bilden 11.40 sitter en remsa till höger: lådan öppnades och förseglades om på förmiddagen. Remsan som slets av på eftermiddagen – när den tyske inköparen herr Kessler satt ensam i rummet – var en kuliss. Planen fotograferades med kontorets reprokamera (räkneverket har gått från 12 till 20, planen har åtta blad), och bara Falk och ritaren Maj Lindgren har nyckel till kameraskåpet. Falk och fotografen var nere i gruvan 09.30–11.30 (nedfartsboken), Kessler och disponenten kom med tåget 12.52, och vaktmästare Storm bar bara in ved. Maj Lindgren säger själv att hon satt i rummet hela förmiddagen och att ingen rörde skåpet.

**Kodändringar:**
- `js/mekaniker/bildjamforelse.js` har ett nytt motiv, `ritkontor`, med detaljerna förseglingsremsa, vedlår, gardin, lampa, väggklocka, utsikt och person. Fall 4 ritas som förut.
- Nytt i samma fil: `regioner.<detalj>.narmare`. En detalj som alltid är viktig (remsan) sorteras aldrig bort som oviktig. Jämför man två bilder som ligger för långt isär får man rådet att jämföra närmare i tid.
- Ny föremålsfil `js/tre/foremal/gruva.js`: ritbord, ritningsskåp, kameraskåp med reprokamera, kamin, vedlår, gruvlave och malmvagn.
- Omslaget är en sepiatonad bild ur 3D-scenen, som för fall 7–10.

**Inte gjort:** fallet är inte blindtestat av en fristående agent, som fall 7–10 blev. Det är genomläst i spelarvyn och spelat av testet. Ett blindtest i efterhand är fortfarande värt att göra.

## Buggfix: fall 11 efter blindtest (november 2026)

Martin bad den 11 november om ett blindtest av fall 11. En fristående testare löste fallet rätt utan att gissa (säkerhet 5 av 5 på vem, hur och när; svårighet 3 av 5, 20–30 minuter). Alla klockslag stämde med varandra, och alla oskyldiga gick att utesluta. Rapporten: `docs/blindtest/rapport-2026-11-12-fall11.md`. Lösningen, den skyldige och mekaniken är oförändrade.

**Två fel, båda i första slutsatsfrågan**
- ”När öppnades låda sju?” hade två sanna svar, eftersom lådan öppnades även på eftermiddagen. Frågan gäller nu första gången efter förseglingen.
- Ett alternativ sa ”mellan 15.20 och 16.35”, men Falk fann remsan avsliten 16.30.

**Eftermiddagen gick inte att bevisa**
- Inget fynd visade vem som slet av remsan. Disponenten säger nu att remsan satt hel när han hämtade herr Kessler 16.15, just som fröken Lindgren kom tillbaka (nytt fynd, ”Remsan hel kvart över fyra”). Slutsatsfrågan om eftermiddagen bygger på det.
- Bladen i fel ordning förklaras: de rördes om samtidigt, som en del av kulissen.
- Herr Kessler har ingen annan film än den i kameran, så han kan inte ha fotograferat åtta blad.

**Oberoende belägg för att remsan är falsk:** Falk signerar med bläck, och på den avslitna remsan står H.F. med blyerts.

**Fotografierna**
- Ett tryck på fönstret gäller alltid gardinen. Förut kunde man få svaret ”oviktig skillnad” på rätt iakttagelse.
- Remsan går bara över springan mellan låda 6 och 7 och har tydligare kant.
- Stolen vid ritbordet syns, kaminröret går upp till taket och herr Kessler har ingen hatt på sig inomhus.

**Repliker och rum**
- Fotografen tog bilden 11.40 ”som det stod, fast det var mörkt”, inte ”för ljusets skull”.
- Falk och fotografen kom tillbaka tillsammans 11.40; fynd och repliker säger nu samma sak.
- Kameran lyfts ut och ställs på ett bord när den används, och ritbordslampan tas till hjälp. Räkneverket läses av varje morgon.
- Nedfartsboken har även skiftets rader, och stegvägen är igenisad.
- Dörren ut till gruvbacken sitter på gaveln, inte i väggen mitt emot fönstret mot gruvbacken.
- Elektriska gårdslampor i stället för gaslyktor, ”spelstyrare” i stället för ”hissmaskinist”, och några ordval som passar 1943 bättre.

**Slutsatsfrågor och ledtrådar:** rätt svar står inte längre alltid sist. Ledtråd 1 pekar på ritningsskåpet utan att nämna remsan, och ledtråd 3 skriver inte ”hon”.

**Inte ändrat:** ”reprokamera” (kortare än ”reproduktionskamera” och begripligt), och fönstret hos disponenten.

## Verklig grafik: fall 10 och 11, första steget (november 2026) – godkänt av Martin (#29)

Martin valde den 12 november 3D-modeller i fall 10 och 11 som nästa steg. Första steget återanvänder modeller som redan finns i spelet, så inga nya filer laddas. Det syns bara i den verkliga stilen (`?stil=verklig`).

- **Fall 11:** skrivbordet hos disponenten, fotografens bord och det lilla bordet i ritkontoret (`wooden_table_02`), sidoborden (`side_table_tall_01`), stolen vid ritbordet (`dining_chair_02`), fåtöljen (`arm_chair_01`) och burlampor på gruvbacken (`industrial_wall_lamp`).
- **Fall 10:** stewardens stol i hyttkorridoren (`painted_wooden_chair_01`). Borden och ljuskronan hade redan modeller.

**Kvar till ett andra steg:** nya modeller från Poly Haven enligt `modeller/KALLOR.md`. Ritbordet, ritningsskåpet, kameraskåpet, kaminen, laven och malmvagnen i fall 11 och däcksstolarna, livbåten och kaffeservisen i fall 10 är fortfarande de enkla figurerna.

## Verklig grafik: fall 10 och 11, andra steget (november 2026) – godkänt av Martin 12 november (#30)

Martin bad den 12 november om några nya modeller från Poly Haven till fall 10 och 11 och godkände resultatet samma dag. Tre modeller har lagts in. De syns bara i den verkliga stilen (`?stil=verklig`), utom där annat sägs nedan.

- **Väggklockorna i fall 11** (`wall_clock`) i ritkontoret och disponentens rum: en rund klocka, som på fotografierna i anteckningsboken. Modellen är egentligen ett modernt kvartsur, men spelets egen urtavla läggs över hela tavlan (`modell.urtavla`), så märket, siffrorna och sekundvisaren syns inte. Kvar av modellen syns den mörka ringen och glaset.
- **Bokskåpet i disponentens rum** (`vintage_cabinet_01`) i bokhyllans ställe: ett mörkt vitrinskåp med glasdörrar. *Wooden Bookshelf Worn* provades också, men den är en tom, grå och sliten förrådshylla och ser inte ut att höra hemma hos en disponent. Skåpet är i verkligheten två meter brett och trycks ihop till bokhyllans plats (1,1 m), så det blir smalare än originalet. Böckerna i den enkla bokhyllan syns inte i den verkliga stilen.
- **Livbojen i fall 10** (`lifebuoy`) på salongsväggen på promenaddäcket. Den är ett nytt föremål, `livboj` i `js/tre/foremal/skepp.js`, och syns därför **även i den vanliga stilen** (röd ring med ljusa band och griplina). Den är bara dekor: ingen text, inget fynd och ingen kollision. På modellen står ”Lighthouse” svagt och slitet på ringen. Det syns bara på nära håll.

**Ändrat även i den vanliga stilen:** väggklockorna i fall 11 visar nu 18.50 (`tid`) i stället för prefabens förvalda tio över tio. Strand och spelaren kom 18.30, och ingen text nämner klockslaget på plats. Livbojen, se ovan.

**I koden:** `modell.urtavla.nod` får också vara namnet på glasets material, och urglaset letas upp innan glasmaterialet byts (`modell.glas`). Klockans glas byts mot spelets vanliga glas, så att modellens genomskinlighet inte kräver en extra ritomgång.

**Storlek:** `modeller/` växte med 1,14 MB, från 7,43 till 8,57 MB (klockan 160 kB, skåpet 743 kB, livbojen 239 kB). Skåpet är den största modellen i spelet. Modellerna laddas bara i den verkliga stilen. Källor i `modeller/KALLOR.md`.

**Inte rört:** ritningsskåpet med låda sju, ritbordet, kameraskåpet, kaminen, vedlåren, laven, malmvagnen, däcksstolarna, livbåten och kaffeservisen, och inga texter, lösningar eller fynd. Inget mer i Poly Havens lista passade gruvkontoret eller ångaren tillräckligt bra för att vara värt en fil till.

Före- och efterbilder: `docs/bilder/modeller-fall10-11/`.

## Verklig grafik är standard (november 2026) – Martins beslut 12 november

Martin: ”Kör verklig grafik som standard, jag vill ha ett bra grafiskt spel.” Den verkliga stilen (3D-modeller, fotograferade golv och väggar, fysiskt baserat ljus) är därmed inte längre en förhandsgranskning utan det spelaren får utan att göra något. Det ersätter beslutet om sepia, gravyr och akvarell som enda stil.

- **Standard:** `js/tre/stil.js` väljer den verkliga stilen om spelaren inte själv har valt den enkla. Den som tidigare har öppnat `?stil=vanlig` behåller sitt val.
- **Den enkla stilen finns kvar** bakom `?stil=vanlig` och en länk längst ned i menyn (”Går spelet trögt? Byt till enkel grafik”). Den ritar snabbare och är reserven för svagare telefoner. Varje föremål byggs fortfarande först som enkel figur, och den visas också om en modell inte går att hämta.
- **Offline:** modellerna (8,6 MB), ytorna (2,6 MB) och modelladdaren ligger nu i service workerns fillista, så att spelet ser likadant ut utan nät. Förut sparades de först när de hade hämtats. Det gör den första installationen ungefär 11 MB större.
- **Tester:** `node test/spela.mjs` och `npm test` kör standardstilen, alltså den verkliga. `STIL=vanlig` kör den enkla. Utan grafikkort hinner skärmbilderna i fall 1 inte tas inom tidsgränsen i den verkliga stilen; då behövs `TIDSFAKTOR=3`.

**Att följa upp:** bildhastigheten på riktiga telefoner är inte mätt här – testmiljön saknar grafikkort. Personerna är fortfarande de enkla figurerna, eftersom det inte finns fria modeller som passar epokerna.

## Uppdaterade rangkrav och kedjade kapitellås (december 2026) – Martins beslut (#32)

Med elva fall (högst 33 förstoringsglas) hade de gamla rangkraven (0 / 4 / 8 / 12 / 16) sprungit ifrån innehållet: man kunde nå högsta rangen halvvägs genom spelet och låsa upp kapitel III (krävde 8 glas) redan under kapitel I, utan att ha spelat kapitel II.

- **Nya rangkrav** i `js/motor/poang.js`: Aspirant 0, Konstapel 6 (öppnar kapitel II), Kriminalassistent 15 (öppnar kapitel III), Kommissarie 22 och Mästerdetektiv 29.
- **Kedjat kapitellås** i `kapitelStatus`: ett kapitel kan bara öppnas om kapitlet före också är öppet, utöver att det antingen är avslutat eller att rangen är nådd. Fall som spelaren redan har påbörjat stängs aldrig.
- **Smårättningar:** `window.blur`-lyssnaren i `js/tre/kontroller.js` städas nu upp vid rumsbyte, och `README.md` listar alla elva fall.

## Verklig grafik: riktiga 3D-personer (december 2026) – godkänt av Martin (#33)

Martin bad om riktiga 3D-figurer i stället för de enkla dockliknande personerna och godkände resultatet efter före- och efterbilderna. Alla **60 personer** i fall 1–11 ersätts nu automatiskt i den verkliga stilen av två riggade CC0-basmodeller från MakeHuman-projektet och Margaret Toigos kostympaket (`suits01`), utan att någon fall-JSON behöver ändras. I den enkla stilen (`?stil=vanlig`) står de gamla figurerna kvar oförändrade.

- **Två basmodeller (`modeller/person_man.glb`, 744 kB och `modeller/person_kvinna.glb`, 723 kB – totalt 1,47 MB):** riggade med skelett och separata materialzoner (`rock`, `byxor`/`kjol`, `skjorta`, `slips`, `har`, `hud`, `ogon`, `skor`) så varje person behåller sina färger ur fallets JSON. Källor och CC0-licenser i `modeller/KALLOR.md`.
- **Poser och liv (`js/tre/personmodell.js`):** varje modell har tre bakade poser (`sta`, `sta2` för variation mellan stående personer i samma rum, samt `sitta` för sittande personer; liggande personer använder den avslappnade `sta`-posen). Stående och sittande personer har en svag andningsrörelse i bröstkorgen och vrider huvudet lätt mot spelaren när man går fram.
- **Tillbehör fästa på skelettets ben:** hatt, skärmmössa, sjalett, glasögon och skägg sitter på huvudbenet (och följer med när personen vrider på huvudet), förkläde på överkroppen och Johans spjälkade ben i fall 6 på vadbenet.
- **Prestanda och offline:** klonas med `SkeletonUtils.clone` (redan vendrad i `vendor/three/addons/`) med delade geometrier och texturer; modellerna förladdas för intilliggande rum och ligger i `sw.js`.

Före- och efterbilder: `docs/bilder/modeller-personer/`.

## Mobilprestanda, sparningsexport och förhörskort (december 2026) – godkänt av Martin (#34)

Steg 3 i förbättringsplanen gör laddning och uppdateringar lättare på mobil, skyddar spelarens framsteg mellan webbläsare och hemskärms-app och gör förhörskorten tydligare:

- **Delad service worker-cache (`sw.js`, `verktyg/release.mjs`):** kärnan (`detektiv-v49`, ca 1,3 MB – HTML, CSS, JS, fall-JSON och Three.js) hämtas fortfarande direkt vid installation, medan tunga och sällan ändrade resurser i `modeller/`, `texturer/` och `bilder/` (~12 MB) läggs i en egen beständig cache (`detektiv-resurser-v1`) som laddas cache-first vid behov och behålls mellan kod- och textuppdateringar. Vid byte av befintliga modeller/bilder kan resurscachen bumpas med `node verktyg/release.mjs --ny-resurscache`. Nödknappen ”Hämta spelet på nytt” i `index.html` rensar fortfarande båda cacherna.
- **Snabbare meny (`fall/index.json`, `js/vyer/meny.js`):** menymetadata (`titel`, `miljo`, `epok`, `langd`, `uppskattad_tid_min`, `svarighet`, `omslag`, `accentfarg`) ligger nu i `fall/index.json` (6 kB), så startmenyn slipper hämta alla elva fulla fallfiler (~640 kB) bara för att rita korten. `verktyg/validera_fall.mjs` kontrollerar att `fall/index.json` alltid stämmer med respektive `fall/*.json`.
- **Flytta framsteg (`js/motor/lagring.js`, `js/vyer/meny.js`):** ny knapp ”Flytta framsteg” i menyns sidfot med export och import av en portabel sparkod (`DETEKTIV1:…`, UTF-8-säker base64). Viktigt särskilt på iOS där Safari och hemskärms-appen inte delar `localStorage`.
- **Medaljong och roll i förhör (`js/vyer/utredning.js`, `css/stil.css`):** när man pratar med eller undersöker en person i 3D-rummet visas personens initialmedaljong och roll överst i inspektionskortet, i samma stil som på fallets presentationssida.

## Enhetliga tecknade omslag för alla elva fall (december 2026) – godkänt av Martin (#35)

De sex fall som tidigare haft sepiatonade 3D-skärmdumpar som omslag – fall 3 (*Middagen på Solgläntan*) och fall 7–11 (*Sista akten*, *Nyårsnatten på Vitanäs*, *Fjällgården, 1968*, *Grönt bläck* och *Låda sju*) – har nu fått tecknade omslag i samma tusch- och akvarellstil som fall 1, 2, 4, 5 och 6 (960×720 JPEG, inga människor, ingen text).

- **Kanondetaljer kontrollerade på varje omslag:**
  - Fall 3 (`bilder/fall3/verandan.jpg`): avlångt bord med vit duk, fem kuvert och blåsta placeringskort på verandan mot fjärden i skymning.
  - Fall 7 (`bilder/fall7/teatern.jpg`): nedfallen sandsäck med sprucket hörn, utspilld sand vid kritkrysset och **hel, oskuren** lina hopringlad bredvid.
  - Fall 8 (`bilder/fall8/vitanas.jpg`): slottsbiblioteket i snöig nyårsnatt, 1910-talets vevtelefon utan fingerskiva med dinglande lur och en ensam vit herrhandske under skrivbordet.
  - Fall 9 (`bilder/fall9/fjallgarden.jpg`): uppbruten väggpanel i skidrummet med kofot, gamla träskidor, pjäxor, röd anorak och resväska.
  - Fall 10 (`bilder/fall10/vatterstjarnan.jpg`): vit 1920-tals kanalångare med livbåt och livboj förtöjd i morgondimma längs Göta kanal.
  - Fall 11 (`bilder/fall11/ritkontoret.jpg`): ritkontoret 1943 med ritbord, klocka på tio i sju, sjunde lådan på glänt med avsliten förseglingsremsa och gruvlaven i snön utanför.
- **Resurscache:** `sw.js` uppdaterad med `--ny-resurscache` (`detektiv-resurser-v2`) så att återvändande mobilanvändare hämtar de nya omslagen direkt.

## Mer liv och stämning i 3D-scenerna (december 2026) – godkänt av Martin (#36)

Lättviktiga visuella och ljudmässiga stämningseffekter utan extra textur- eller ljudfiler:

- **3D-stämning (`js/tre/stamning.js`, `js/tre/motor3d.js`, `js/tre/foremal/gruva.js`):**
  - Svävande dammkorn i inomhusrum (verkliga stilen, 1 ritanrop med befintlig glödtextur).
  - Levande lågor och stigande gnistor i öppna spisar (`eldstad`), pulserande glöd vid tända vedspisar och kaminer (samt ljusflimmer på kaminen i fall 11).
  - Långsamt roterande ljusstråle ur fyrens Fresnel-lins i fall 6 (`lanternan`).
  - Subtil gångrörelse på kameran när spelaren rör sig samt svag tågrörelse i fall 2 (`tag`) och lätt kanalbåtsgungning i fall 10 (`vatten`). Alla kamerarörelser stängs av vid `prefers-reduced-motion: reduce`, och ingen effekt blockerar klick (`raycast`).
- **Fotsteg och rikare miljöljud (`js/ljud.js`, `js/vyer/utredning.js`, fall 7, 8 och 10):**
  - Syntetiserade fotsteg (`ljud.fotsteg`) i takt med gångrörelsen, anpassade efter golvtyp (trä, sten, järn, snö, gräs).
  - Tre nya miljöljud: `sorl` (avlägset balsals- och teatersorl i fall 7 och 8), `knarr` (glest träknarr i gamla salar och scengolv i fall 7 och 8) och `vatten` (kluckande kanalvatten kring kanalångaren i fall 10).
- **Färgtonade medaljonger (`js/vyer/gemensamt.js`, `css/stil.css`):** varje person får en egen dämpad, tidsenlig nyans (åtta sepia-/juveltoner med mässingsram) så personerna känns igen direkt mellan presentationssida, 3D-förhör, anteckningsbok, tidslinje och anklagelse.

## Livligare 3D-rum: tavlor, speglar, hyllor, växter och lister (december 2026) – godkänt av Martin (#37)

För att göra rummen i alla elva fall mer ombonade och levande har spelet fått en geometri-medveten inredningsmotor (`js/tre/inredning.js`) och tolv tidstypiska konstverk i `bilder/tavlor/*.jpg` (totalt ca 519 kB, hämtas vid behov till `detektiv-resurser-v2`):

- **Väggdekorationer utan krockar (`inredRum` i `js/tre/inredning.js`):** räknar fram fria väggsträckor utifrån befintliga möbler, dörrar, fönster och interaktiva markörer (`halo`) och hänger upp inramade målningar, kopparstick, botaniska planscher, speglar (som speglar rummets ljus i den verkliga stilen), bokhyllor på väggen (`vagghylla`) samt diskreta dekorlampetter (utan extra `PointLight` för att spara mobil-GPU). Befintliga `fancy_picture_frame_01.glb` och `02.glb` återanvänds med egen duk över `canvas`-ytan.
- **Befintliga porträtt & tavlor:** oljeporträtten i Vitanäs porträttgalleri och disponentens rum i fall 11 får snidade 3D-ramar i den verkliga stilen, och den fasta tavlan i fall 2 får målad duk (medan fotot i fall 9, `motiv: "foto"`, lämnas orört).
- **Arkitektoniska lister, mattor och hörnmöbler:** inomhusrum får golv-, bröst- och hörnlister i ett enda sammanslaget ritanrop (avklippta runt dörrar och fönster), nya varianter av `T.matta(variant)` på tomma golv utan golvledtrådar, samt krukväxter och små hörnbord i fria hörn med god marginal till dörrar, startpunkt och ledtrådar.
- **Känsliga rum och enkel stil:** råa miljöer (tornet, lanternan, lindraget, undre maskineriet, skidrummet, utomhus) lämnas kala, och väggar/golv som förekommer på fotografier i bildjämförelserna (skänken i fall 4, ritkontorets norrvägg i fall 11, kulisserna på scenen i fall 7) skyddas helt. Bakom `?stil=vanlig` ritas förbättrade `T.malning(seed)`, `T.matta(variant)` och `T.spegel()` utan extra filhämtningar, och ingen dekor kan någonsin blockera klick (`raycast`).

## Sammanhängande hus i Fall 1 – Ekbacka (december 2026) – godkänt av Martin (#38)

För att ersätta rums-teleportation med riktig gång genom dörrar har spelet fått ett datadrivet husläge (`planritning` i fallets JSON, `js/tre/hus.js` och `Rum3D.laddaHus()` i `js/tre/motor3d.js`). Fall 1 (*Halsbandet på Ekbacka*) fungerar som första steg (pilot):

- **Planritning utan flyttade möbler:** de tre rummen (`sovrummet`, `koksgangen`, `matsalen`) ligger kvar i sina egna lokala koordinater och dockas ihop i samma 3D-värld via `planritning.rum` (`pos` + `rot`). Befintliga möbler, ledtrådar, inredning och testpositioner ligger orörda.
- **Riktiga dörrhål & korta tjänstetrappan (`js/tre/hus.js`):** kopplade väggar delas upp runt karmarna (`byggVaggarMedHal`) med sömlös tapet-UV och klippt bröstpanel. Mellan sovrummet (`y = 1,6 m`) och köksgången (`y = 0,0 m`) finns en 8-stegs trätrappa med vilplan, mörkröd löpare, mässingsstänger, ledstänger på mässingskonsoler och varm vägglampett. Mellan köksgången och stora salen sitter en träklädd dörrsmyg med låg ektröskel.
- **Öppningsbara dörrar (`js/tre/foremal/byggdelar.js`, `js/vyer/utredning.js`, `js/ljud.js`):** dörrblad har speglar, mässingsplåt och trycke på båda sidor och svänger upp mjukt ~95° vid ett tryck (med ljudet `dorr` / `dorr-stang`). En låst dörr skakar synligt med ljudet `last` och visar varför den är låst; en dörr med oupptäckt fynd visar först kortet och knappen *”Öppna dörren →”*.
- **Flerrums-kollision & prestanda:** `golvPunkt(x, z)` hanterar plana rumsgolv, öppna dörrpassager och trappans lutning. När spelaren kliver över tröskeln uppdateras rumsnamn, räknare, golvljud och miljöljud automatiskt, och endast aktiva rummets starkaste lampa kastar skuggor. Övriga fall (2–11) fortsätter i befintligt läge tills Steg 2.

## Steg 2: Sammanhängande hus, tåg och kartor i alla flerrumsfall (december 2026) – godkänt av Martin (#39)

Utvidgning av husläget (`planritning`, `js/tre/hus.js` och `Rum3D.laddaHus()`) till samtliga **9 återstående flerrumsfall** – fall 2 (*Nattåget mot Narvik*), 4 (*Brudskålen*), 5 (*Kvart i elva*), 6 (*Fyren på Gråskär*), 7 (*Sista akten*), 8 (*Nyårsnatten på Vitanäs*), 9 (*Fjällgården, 1968*), 10 (*Grönt bläck*) och 11 (*Låda sju*). Fall 3 (*Middagen på Solgläntan*) förblir en enda utomhusscen (`verandan`).

- **Planritningar (`verktyg/fall/*.py` + regenererade `fall/*.json`):** alla rum dockas ihop i samma 3D-värld med bevarade lokala möbel- och ledtrådskoordinater, med dörrsmygar, trappor/skeppstrappor/källartrappor och utomhuspassager (`gatan`, `terrass`, `gruvbacken`).
- **Öppningsbara sväng- och skjutdörrar (`js/tre/foremal/byggdelar.js`, `js/tre/motor3d.js`, `js/vyer/utredning.js`):** kupédörrar i fall 2 glider sidledes på skena, övriga dörrar svänger upp ~95°; låsta dörrar skakar med ljudet `last`. Korrekta dörrar kan öppnas och stängas direkt utan extra modal när fyndet redan är antecknat.
- **Sikt, synlighet och tester:** `uppdateraSynlighet()` döljer intilliggande rum bakom stängda dörrar och öppnar siktlinjen när en dörr svängs/glids upp. `test/framkomlighet.mjs`, `test/hjalp.mjs`, `test/spela.mjs` samt `test/scenarier/fall{1,2,8,9}.mjs` är uppdaterade för husläge och riktiga dörrar.

## Steg 3: Kritisk granskning och realismlyft i två rundor (december 2026) – godkänt av Martin (#39)

Spelet granskades kritiskt i två förbättringsrundor med fokus på ett mer återhållsamt, trovärdigt modernt kriminaldrama utan externa CDN:er och med oförändrad `?stil=vanlig`-reserv (inga extra filhämtningar).

- **Runda 1 – egen granskning och grundlyft:**
  - *Bugg & stabilitet:* `_forstord`-skydd i `motor3d.js`, döljning av dubbla dörr-/passage-markörer samt z-fighting-rättning på `slottsfasad` i `js/tre/foremal/slott.js`.
  - *Ljus, material & ytor:* balanserad IBL/exponering i `motor3d.js`, dämpade och mer naturliga texturer i `js/tre/texturer.js` (`tapet`, `panel`, `matta`, `duk`, `fasad`, `puts`, `tak`, `traDorr`, `ljusgloria`, `skuggaBlobb`, `aoRemsa`), förbättrade dörrblad/trycken/räcken/gardiner/AO och mattare klädmaterial med kontaktskugga under stående/sittande personer.
  - *Arkiv-UI:* sammanhållen färgskala i åldrat arkivpapper, mörk skiffer och borstad mässing i `css/stil.css`, `js/vyer/{gemensamt,utredning,anteckningsbok}.js` och `js/mekaniker/bildjamforelse.js`.
- **Oberoende granskning (subagent):** en fristående granskare speltestade den verkliga 3D-stilen i fall 1, 2, 6 och 11 och gick igenom samtliga 23 skärmdumpar från Runda 1. Kritiken lyfte bl.a. orange snöpartiklar/platt natthimmel, glipa vid stängd dörr, för lång kupéskena, dubbelskylt/kollisioner i fall 2 och fall 6, plastig glans/tillbehör på figurer, kantiga detaljer på möbler/trappor, kameraskåpets öppningsriktning i fall 11, emojis i UI samt enkolumns bildjämförelse och saknad sticky-fot på anklagelsen.
- **Runda 2 – åtgärder efter kritikerns feedback + slutputs:**
  - *Miljö, snö & natt:* `T.snoflinga()` med `THREE.NormalBlending` och `#dce8f8` (inga orange eldflugor), `T.natthimmel()` och takfotslist på rum med `tak === false`, svalare väderbiten `fasad()`, mörkare hav med regn i `stormnatt()`, samt ny 256×256 `snostorm()` för tågfönstren i fall 2 med mjuk snö och skogssiluett.
  - *Byggdelar, trappor & möbler:* `dorr()`-blad höjt till 2,25 m (ingen ljusglipa upptill), kortare `kupedorr()`-skena (1,42 m), veckade `gardinDraperi()` med `T.tyg()`, sömlös `T.trapplopare()` med mässingsstänger och räcken med väggreturner och rosetter i `js/tre/hus.js` + `forbattraTrappa()` i `js/tre/ytor.js`, samt detaljlyft på `fatolj()`, `langbord()`, `hylla()`, `koj()`, `vedspis()`, `ljusstake()`, `taeckt()` och vänsterhängd dörr på `kameraskap()` i `js/tre/foremal/gruva.js`.
  - *Karaktärer (`js/tre/personmodell.js`):* helt matta kläder/hår/hud (`metalness = 0`, `roughnessMap = null`), avslappnad `ligga`-pose, nättare `spjalk`, bredare `glasogon` med svagt tonade linser och skalmar. I slutputsen åtgärdades även två synliga artefakter: `sjalett` ändrades till en bakåtlutad öppen hätta (`DoubleSide`) så att den aldrig täcker ögonen eller klipper mot håret, och de två kantiga `kak`-lådorna i `skagg` (som stack ut som svarta trianglar på kinderna) ersattes med mjukt infällda rundade sfärer.
  - *Fallgeometri & UI:* dubblett `nummer=3` borttagen och `koj`/`kroppen`/`vagg4` flyttade i fall 2 (`verktyg/fall/nattaget.py`), dubblett `spiraltrappa` borttagen och `kroppen`/`start.titta` justerade i fall 6 (`verktyg/fall/fyren.py`), bredare dörrpassage vid `fatolj` i fall 1. Monokroma arkiv-SVG-ikoner (`kartaIkon`, `klockaIkon`, `dokIkon`, `fyndIkon`) ersatte emojis, tvåkolumns `.bj-par` i `.bok.bred` för bildjämförelse, mörk skiffer-`.jf-val` och naturlig `-6deg`-lutning på `.st-blacke` i `jamfor.js`, sticky `.anklagelse-fot`, `doljToast()` vid `pausa()`, `{ tyst }` vid rumsväxling och snävare `raknaFokus()`-kon.
  - *Teknik & prestanda:* `THREE.PCFSoftShadowMap` bytt mot `THREE.PCFShadowMap` (0 deprecationsvarningar). Alla fyra `backdrop-filter: blur(...)`-regler i `css/stil.css` ersattes med tätare mörk skifferbakgrund för att undvika kompositorlåsningar i Chromium över WebGL. I `forstor()` (`js/tre/motor3d.js`) togs det blockerande `forceContextLoss()`-anropet bort; PMREM-texturerna (`_miljo`) frigörs och canvasbufferten krymps till 1×1 innan DOM-rensning. Service worker bumpad till `detektiv-v58` (`detektiv-resurser-v2`).

## Etapp 1 & 2: Säkerhet, stabilitet, VRAM-fixar och offline-PWA (december 2026) – godkänt av Martin (#40)

Utförd utifrån den tekniska granskningen av hela kodbasen, uppdelad i Etapp 1 (säkerhet, synlig raycast, omladdningsposition och livscykel) och Etapp 2 (mobilprestanda, VRAM, ljud, offline-PWA och unika SVG-ID:n):

- **Etapp 1 – säkerhet & stabilitet:**
  - *Säker lagring och XSS-skydd (`js/motor/lagring.js`, `js/motor/poang.js`, `js/vyer/{gemensamt,meny,presentation,upplosning,utredning}.js`):* `lagring.js` filtrerar bort `__proto__`, `constructor` och `prototype` i både `las()` och `tolkaSparning()` och validerar/sanerar JSON-djup (max 6), inställningsnycklar, status, listor, position, `basta` och `resultat`. `totalGlas()` och `glasRad()` klämmer värden till heltal inom `[0, 3]`, och `accentfarg` escapas med `esc()` i style-attribut.
  - *Synlig raycast (`js/tre/motor3d.js`):* Three.js r186 `Raycaster.intersectObjects(..., true)` filtrerar inte på `visible === false`. `tryck()` filtrerar nu både rotnivå (`scen.children.filter((c) => c.visible)`) och nästlade föräldrar via `arSynligtObjekt()`, och 48 px-markörfallbacken kontrollerar `arSynligPost(p)`.
  - *Säker omladdningsposition (`js/tre/motor3d.js`, `js/vyer/utredning.js`):* ny `iAktivtRum()` gör att `sparaPosition()` endast sparar när spelaren står inne på ett aktivt rumsgolv (inte i trapphus eller dörrsmyg). `laddaHus()` validerar en sparad `position` vid omladdning och faller tillbaka till rummets `start` om den ligger utanför rumsgolvet eller kolliderar.
  - *Livscykel & route-races (`js/main.js`, `js/vyer/{gemensamt,anteckningsbok,utredning}.js`):* `routeId`/`avbruten()` i `main.js` städar bort vyer som hinner bli överspelade under `await` (skickas till `visaUtredning()`). `modal()` och `oppnaAnteckningsbok()` har `stangd`-skydd mot dubbelstängning, `oppnaLedtradar()` tar `onStang` (ersätter `MutationObserver` på `#lager`), `nyttToastTimer` rensas vid stängning och den överblivna `harHus`-variabeln togs bort.
- **Etapp 2 – prestanda, VRAM, ljud, offline-PWA och SVG-ID:n:**
  - *VRAM & asynkron avbrytning (`js/tre/{motor3d,hus,ytor,modeller,personmodell,inredning}.js`):* `aktiveraRum()` anropar `l.shadow.dispose()` på inaktiva `PointLight`-skuggkartor. Klonade PBR-texturer i `upprepad()` märks med `userData.frigor = true` och frigörs i `rensa()`. `byggTrappa()` i `hus.js` använder ett delat `lopMat` med `uvRekt()`-skalning i stället för att klona löpartexturer. Ett `aktiv`-predikat skickas till `forbattraYtor()`, `forbattraTrappa()`, `ersattMedModell()`, `ersattPerson()` och `inredRum()` så sena laddningar inte muterar en gammal scen. `laddaHus()` inverterar `rumGrupp.matrixWorld` en gång per rum (`invRum`).
  - *Golvcache & texturer (`js/tre/{texturer,motor3d,hus}.js`):* `texturer.js` skiljer `canvasCache` (`nyckel|w|h`) från `cache` med kvantiserad upprepning (`Math.max(0.5, Math.round(v * 2) / 2)`), delar `Texture.source` via `clone()` och lägger till `|`-separator i `tapet`-nyckeln. I `VERKLIG` stil (utom snö) används platta reservmaterial tills `ytor.js` byter in PBR-texturer.
  - *Ljud (`js/ljud.js`):* `nyttLager.upprepa()` återanvänder en timer-plats per loop och respekterar `stoppad`-flaggan så att timer-arrayen aldrig växer obegränsat. `satt(true)` undviker dubbel `startaLager()` när `AudioContext` skapas.
  - *Offline-PWA (`sw.js`, `verktyg/release.mjs`):* service workern returnerar nätsvar direkt endast när `svar?.ok` och faller annars tillbaka till cachad kopia (med reserv till nätsvaret om inget finns cachat). Samtliga `fall/*.json` förhandscachas nu så att alla 11 fall fungerar offline direkt efter installation. Service worker bumpad till `detektiv-v59` (71 kärnfiler, `detektiv-resurser-v2`).
  - *Unika SVG-ID:n (`js/mekaniker/bildjamforelse.js`):* `ritaFoto()` fick `{ medDefs = true }`; `.bildjamf` renderar nu en enda dold `<svg class="bj-defs">` och skickar `{ medDefs: false }` till varje foto så att inga duplicerade ID:n uppstår i DOM:en.

## Etapp 3: Arkitekturstädning och avduplicering i 3D-lagret (december 2026) – godkänt av Martin (#41)

Refaktorering utan beteendeförändring för att ta bort duplicerad logik och död kod som identifierades i den tekniska granskningen:

- **Ny delad hjälpmodul (`js/tre/hjalp.js`, utan Three.js-beroenden):** samlar `INGEN_TRAFF`, `ejKlickbar(rot, { ejSkugga })`, `doljMesh(rot, { allt })`, `uvRekt()`, `uvSkala()`, `sloIhopIntervall()` och `friaSpan(minU, maxU, blockerade, minLangd)`. Återanvänds av `js/tre/{hus,inredning,modeller,personmodell,stamning,motor3d}.js`.
- **Avduplicerad rumsbyggnad i `Rum3D` (`js/tre/motor3d.js`):** gemensamma hjälpmetoder `skapaGolvMat()`, `byggTakEllerHimmel()` (inkl. `kron`-listerna för rum med `tak === false`), `beraknaPrefabBox()`, `laggKollision()`, `skapaMarkor()`, `kopplaStamningOchModell()`, `skapaSno()` och `sattSkuggEgenskaper()` delas nu mellan `ladda()`, `laddaHus()`, `skuggor()` och `skuggorHus()`.
- **Städning i `js/vyer/utredning.js`:** tog bort oanvända `harHus`-variabeln, slog ihop två identiska `ds`-grenar vid dörröppning och samlade `ljud.spelaRum()` efter `if/else` i `laddaRum()`.
- **Service worker:** bumpad till `detektiv-v60` (72 kärnfiler inkl. `js/tre/hjalp.js`, `detektiv-resurser-v2`).

## Synliga dörrblad och handtag på delade dörrar (december 2026) – godkänt av Martin (#42)

Åtgärdar buggen där `Serveringsdörren` (och övriga delade dörrar samt trappdörrar sedda från andra sidan) saknade både dörrblad och mässingshandtag:

- **Orsak:** i `laddaHus()` (`js/tre/motor3d.js`) byggdes det delade dörrbladet (`blad`) som barn till det rum som ägde `svang_in` (t.ex. `matsalen:tillbaka` i fall 1), medan motsatta sidan (t.ex. `koksgangen:saldorr`) byggdes med `utanBlad: true`. När dörren var stängd dolde `uppdateraSynlighet()` grannrummets `grupp` — och därmed försvann hela dörrbladet med speglar, nyckelhål och handtag på alla 14 delade `typ: "dorr"`-kopplingar samt stängda trappdörrar sedda genom trapphuset.
- **Åtgärd (`js/tre/motor3d.js`):** ny hjälpfunktion `lossaBlad(bInfo)` i `laddaHus()` flyttar delade dörrblad och trappdörrblad till egna ankargrupper direkt under `scen` med bevarad världstransform (`bInfo.grupp.matrixWorld.decompose(...)`). `husKopplingar` lagrar `bladAnkare` för `typ: "dorr"` och `ankA`/`ankB` för `typ: "trappa"`. `uppdateraSynlighet()` visar `bladAnkare` när något av de två anslutande rummen är synligt och `ankA`/`ankB` när trapphuset eller ägarrummet är synligt.
- **Service worker:** bumpad till `detektiv-v61` (72 kärnfiler, `detektiv-resurser-v2`).
- **Verifiering:** Playwright i verklig stil (`fall1` `Serveringsdörren` inkl. närbild och klicktest som skakar dörren och öppnar modalen, `fall1` trappdörr, `fall2` `d3`/`restdorr`, `fall8` galleriet inkl. att avlägsna dörrar förblir dolda, 0 konsol-/HTTP-fel) samt `node test/framkomlighet.mjs` (11/11 fall ✓).

## Sänkt dörrmarkör och ingen frysning vid dörröppning (december 2026) – godkänt av Martin (#43)

Åtgärdar två saker som märks vid dörrar på mobil:

- **Sänkt dörrmarkör (`js/tre/foremal/byggdelar.js`):** `dorr()` returnerar nu `haloPos: new THREE.Vector3(0, 1.3, 0.12)` i brösthöjd (samma höjd som `kupedorr()`), i stället för `1,95 m`, så att knappen **Öppna …** inte försvinner när man står tätt inpå dörren på mobil.
- **Ingen frysning vid dörröppning (`js/tre/motor3d.js`):**
  - *Orsak:* dels låg rummens och trapphusets `PointLight` inuti `rumGrupp`/`trappGrupp`, så när en dörr öppnades ändrades `NUM_POINT_LIGHTS` (t.ex. `2 → 4`) vilket tvingade Three.js att synkront kompilera om 23 shaders; dels laddades inte texturer och specialshaders (t.ex. `transmission`/skuggpass) i dolda rum upp till GPU:n förrän rummet blev synligt (`23 → 65` texturer, **6 904 ms** på första bildrutan vid öppning av `Serveringsdörren`).
  - *Åtgärd:* `lossaLjus()` i `laddaHus()` flyttar husets `PointLight` till scenroten och `uppdateraSynlighet()` styr dem via `intensity` (`basStyrka`/`0`) så `NUM_POINT_LIGHTS` aldrig ändras (flimmrande ljus hoppas över när `aktiv === false`). `visaNarKlart()` ritar en enda dold uppvärmningsbildruta med alla rum synliga och `frustumCulled = false` innan portal-synligheten återställs, så att samtliga shaders och GPU-texturer är klara innan duken visas.
- **Service worker:** bumpad till `detektiv-v62` (72 kärnfiler, `detektiv-resurser-v2`).
- **Verifiering (Playwright, `halsbandet-pa-ekbacka` `saldorr`):** `PointLight` `7 → 7`, shader-program `37 → 37` (+0), GPU-texturer `113 → 113` (+0), första bildrutan vid dörröppning **`6 904 ms → 23,5 ms`**, `haloPos.y = 1,3 m` (öppna-knappen visas nu även `0,4 m` från dörren på mobil), 0 konsol-/HTTP-fel.

## Grafiskt lyft och levande 3D-värld (december 2026) – godkänt av Martin (#44)

Lyfter realismen och livskänslan i `VERKLIG` stil med **0 KB extra filnedladdningar**, bibehållen snabb dörröppning och oförändrad `?stil=vanlig`:

- **PBR-detaljer på dörrar, trä och gjutjärn (`js/tre/texturer.js`, `js/tre/foremal/grund.js`, `js/tre/ytor.js`):** `traDorr()`, procedurellt möbelträ (`TRA`/`MORKTRA`/`MAHOGNY`) och gjutjärn/plåt (`JARN`/metalliska spisar och kaminer) märks med `userData.pbr` och får befintliga `dark_wood_nor`/`rough` resp. `metal_plate_02_nor`/`rough` via nya `forbattraDetaljer()` och en delad `DELADE`-texturcache (frigörs ej i `rensa()`).
- **Hörn-AO och sammanslagna kontaktskuggor (`js/tre/inredning.js`, `js/tre/texturer.js`):** golv-/tak-AO höjd till `0.30`, vertikal hörn-AO dikt mot tapeten ovanför bröstpanelen i inomhusrum, samt nya `skuggaRekt()` och `byggKontaktskuggor()` som slår ihop mjuka kontaktskuggor under golvmöbler till **ett enda ritanrop per rum**.
- **Levande ljus, fönsterväder, fönsterljus & vind (`js/tre/stamning.js`, `js/tre/foremal/belysning.js`, `js/tre/foremal/byggdelar.js`):**
  - Dansande individuella lågor (`renderOrder = 1`, `userData.flamma`) och andande lampglorior (även lampetter och GLB-ersatta ljuskronor/oljelampor) samt mjuk nedåtriktad ljuskägla under `gaslykta`.
  - Rörlig vinddriven snöyra (`fonsterSno()`) i `tagfonster`/`lucka` och piskande stormregn (`fonsterRegn()`) + återhållsam dubbelblixt i `stormfonster`/`lanternglas`, scrollade en gång per bildruta av `uppdateraVaderTexturer(dt)`.
  - Mjukt golvsken (`fonsterLjus()`) framför fönster (svalt mån-/snöljus på natten, varmt dagsljus + svagt ljusstråk på dagen), bris i öppna fönsters gardiner och stillsam ånga ur kopparkannan på `vedspis`. Samtliga uppdaterare hoppar över dolda rum.
- **Mer realistiska och levande karaktärer (`js/tre/personmodell.js`):** procedurell kypert-/ylle-normalmap (`tygNormal()`) på `rock`/`byxor`/`kjol`/`skjorta`, blankare `ogon` (`roughness = 0.10`), `skor` (`0.34`) och `knappar` (`0.28`, `metalness = 0.65`), samt tyngdöverföring (`spine_01`), andning i bröst/axlar/överarmar, delad nack-/huvudblick (`40/60`) med pitch mot spelaren och diskret utblick när man står längre bort.
- **3-läges HDRI, skarpare mobilskuggor & dold-FPS-fix (`js/tre/motor3d.js`):** `miljoKarta()` har nu tre rikare miljöer (`inne`, `natt`, `ute`), `aktiveraRum()` växlar miljö per rum och jämför `basStyrka`, mobilskuggkartan höjd `512 → 768`, och `loop()`/`visaNarKlart()` mäter och nedgraderar inte längre FPS/skuggor medan duken är dold under laddning (`_dold = true`).
- **Service worker:** bumpad till `detektiv-v63` (72 kärnfiler, `detektiv-resurser-v2`).
- **Verifiering (Playwright i verklig stil + 6 manuellt granskade skärmbilder):** dörrbenchmark `halsbandet-pa-ekbacka` `saldorr`: `PointLight` `7 → 7`, shader-program **`40 → 40` (+0)**, GPU-texturer **`115 → 115` (+0)**, första bildruta **`25,0 ms`**; PBR-kartor (`dorrNor: 30`, `traNor: 18`, `jarnNor: 4` i Fall 6 / `7` i Fall 11), `tygNor`, `ogonRough: 0.1`, animerade lågor/gardiner/snöyra/regn/karaktärer, natt-HDRI i Fall 5 och 0 konsol-/HTTP-fel.

## Nya 3D-modeller, mer liv, positionellt ljud, mobilkänsla & karta (december 2026) – godkänt av Martin (#45)

Samlar tre parallella lyft i PR #45 med bibehållen `?stil=vanlig` (0 `.glb`/GLTFLoader-hämtningar):

- **Spår 1 – 9 nya Poly Haven CC0-modeller + detaljlyft (`modeller/*.glb`, `js/tre/modelltabell.js`, `js/tre/modeller.js`, `js/tre/inredning.js`, `js/tre/foremal/{belysning,smasaker,mobler,gruva}.js`):**
  - *Nya `.glb`-modeller:* `industrial_wall_sconce`, `binder_notebook` (stängd/öppen), `wine_bottle_bordeaux`, `tea_set_01` (kopp, kanna, tallrik), `steel_frame_shelves_01`, `gothic_cabinet_01`, `vintage_suitcase_02`, `ornate_mirror_01` och `brass_candleholders` (3- och 7-armad), samt återanvändning av `wall_clock.glb` (`vaggur`) och `dining_chair_02.glb` (`stolModern` i fall 4). Källor i `modeller/KALLOR.md`.
  - *Ny importfri tabell:* `js/tre/modelltabell.js` kopplar standardmodeller i `VERKLIG` stil (med respekt för skyddade ledtrådar som sovrummets bokhylla, kontorets skålhylla och fall 4-salens ljusstake). `modeller.js` fick nodfiltrering (`spec.nod`) och färgtoning (`spec.tona`).
  - *Uppgraderade procedurella föremål:* solfjäderformade `papper()` med reservoarpenna, 20-segments `LatheGeometry`-`vinglas()`, detaljerad `pulpet()`, dynsydd `sittbank()` med mahognyarmstöd samt `ritbord()` med ritningsrulle och emaljerad grön lampskärm.
- **Spår 2 – Levande karaktärer, djupare fönster, bloom & positionellt ljud (`js/tre/personmodell.js`, `js/tre/texturer.js`, `js/tre/stamning.js`, `js/ljud.js`, `js/tre/motor3d.js`):**
  - *Karaktärer:* 4 stående och 3 sittande posvarianter utifrån `seed`, starkare ögonkontakt (`±0.62 rad`) och 25 % bröstkorgsvridning vid fokus/samtal, välkomstnick (`0.65 s`) vid fokus (`sattFokus`) samt dubbelnick + högerarmsgest (`2.6 s`) via `reageraPerson()`.
  - *Fönster & mobilvänlig bloom:* rikare natt-, snöstorms- och stormnattsvyer med måne, horisontljus, silhuetter och diskret inre glasreflektion; tvålagers `bloomAura`-sprites på lampor/eldstäder/lins som automatiskt döljs efter 3 s under 28 FPS utan shader-omkompilering.
  - *Positionellt ljud:* nytt `regn`-lager (automatiskt vid `storm` + `stormfonster`/`lanternglas`), `StereoPannerNode` + `posGain` per miljölager, strypt `uppdateraLyssnare()` (~65 ms) samt stereopanorerade dörrljud (`dorr`, `dorr-stang`, `last`).
- **Spår 3 – Mobilkänsla & interaktiv planritningskarta (`js/tre/kontroller.js`, `js/tre/motor3d.js`, `js/vyer/anteckningsbok.js`, `js/vyer/utredning.js`, `css/stil.css`):**
  - *Mobilkontroll:* separata touch/mus-deltan, snabbare horisontell touchblick med hastighetsboost och dämpad tröghet (`Math.exp(-15 * dt)`), 6 px deadzone + kurva `1.2` + följande joystickbas, 16 px touch-tap-tolerans och 56 px markörträffradie på mobil.
  - *Interaktiv karta:* klickbar HUD-rumstitel (`▾`) öppnar *Platser* med skalad SVG-planritning (roteras automatiskt till liggande för höga hus/tåg, tydlig *Här nu*-markering, låsta rum med förklarande toast och *Gå hit*-knappar i rumslistan).
- **Service worker:** bumpad till `detektiv-v64` (73 kärnfiler inkl. `js/tre/modelltabell.js`, `detektiv-resurser-v2`).
- **Verifiering (Playwright i verklig stil + 13 granskade skärmbilder + `?stil=vanlig`):** dörrbenchmark `halsbandet-pa-ekbacka` `saldorr`: `PointLight` `7 → 7`, shader-program **`44 → 44` (+0)**, GPU-texturer **`130 → 130` (+0)**, första bildruta **`48,6 ms`** (`26,5 ms` i varm körning); positionellt ljud (`brasa`): `pan` `+0,717` höger / `−0,714` vänster, `gain` `1,449` nära / `0,661` långt bort; Fall 2 karaktärer: 5 riggade figurer (`varNr` `0/1/2/3/1`), `sattFokus` och `reagera` (`reaktionTid: 2,1 s`); mobil (`390×844`): snabb touch-swipe roterade **`195,6°`**, låst rum visar toast utan byte, upplåst rum (`f-dorr`) byter till *Köksgången* med toast, SVG-kartor verifierade i Fall 1, Fall 2 (roterat tåg) och Fall 8 (6-rumsslott); `?stil=vanlig`: `0` `.glb`-förfrågningar; `0` konsol-/HTTP-fel. `test/spela.mjs` (`fall1`, `fall2`, `fall6`, `fall9`) passerade samtliga scenarier utan konsolfel i både `verklig` stil (med `UTAN_BILDER=1`) och `vanlig` stil (inkl. bilder). Under bildgranskningen lades bågformad antik spegelyta in i `ornate_mirror_01.glb` (`js/tre/inredning.js`) och textskalningen i `byggPlanritningSvg()` (`js/vyer/anteckningsbok.js`) finjusterades för Fall 8.

## Fall 12 – Klockan i observatoriet (december 2026) – väntar på beslut

Nytt mordfall i **Kapitel III – Kriminalassistent** (Uppsala astronomiska observatorium, 14 november 1906, berättare: kommissarie August Strand – nio år efter *Kvart i elva*). Första fallet som förenar **båda** anteckningsboksmekanikerna – **Dokumenten** (`dokument`) och **Tidslinjen** (`tidslinje`) – i en sammanhängande 3D-byggnad:

- **Fyra sammanhängande 3D-rum (`planritning`):** **Kupolen** (övervåning, `y = 1,6 m`, med trappa ned till) **Räknekammaren**, varifrån dörrar leder österut till **Instrumentverkstaden** och söderut ut i den snöiga parken vid **Portvaktsstugan**. Rummen nedanför låses upp när mordvapnet (`f-motvikt`) undersökts.
- **Sju nya observatorie-prefabs (`js/tre/foremal/observatorium.js`):** ekvatorialmonterat refraktorteleskop (`teleskop`, tom motviktsstång), avlyft blodfläckad mässingsmotvikt (`motvikt`), stannad papperstrumma med svart bläckfläck på `01.46` (`kronograf`), högt mahognypendelur med mässingsskylt `STJÄRNTID` (`stjarnur`), stjärnbestrött kupolvalv med öppen springa (`kupolvalv`), mässingsmikroskop med glasplåt 47 (`mikroskop`) samt urmakarsvarv (`svarv`). `stjarnur` och `kronograf` har kopplats till positionellt tickljud i `js/tre/motor3d.js`; `raknekammaren`/`verkstaden` använder `gothic_cabinet_01.glb` resp. `steel_frame_shelves_01.glb` i `js/tre/modelltabell.js`.
- **Nytt omslag (`bilder/fall12/observatoriet.jpg`):** sepiatonad bläck-/akvarellillustration i samma stil som övriga omslag.
- **Varför lösningen är unik (båda mekanikerna + matematisk tidslinje):**
  1. Teleskopets nedre mässingsmotvikt driver kronografens papperstrumma; när motvikten lyftes av som mordvapen stannade trumman omedelbart med en bläckfläck på **01.46 stjärntid**.
  2. Den 14 november 1906 ligger lokal stjärntid i Uppsala **+3 t. 30 m.** före svensk normaltid → `01.46 − 3.30` = exakt **22.16 normaltid** (mitt i stadsläkarens intervall `21.45–22.45`).
  3. Journalraden *”02.10 Moln drar in – H.S.”* (`22.40` normaltid) är förfalskad: Söderberg var död sedan 22.16, kandidat Åströms väderprotokoll visar `0/8` moln och raden är skriven i framåtlutad stil med samma säregna blågröna anilinbläck som docent Erik Nyströms reservoarpenna och korrektur (i stället för blyerts).
  4. På **Tidslinjen** (`21.45–22.50`, 17 kort, 2 motsägelser, 4 prövningar mot `22.15–22.17` i kupolen) utesluts Torsten Rydberg (schack med Åström `22.05–22.40`), Klara Almqvist (refraktionstabell med Åström `22.14–22.24`) och Konrad Ekström (`22.12` vid portstugan + 6 min gångtid = tidigast `22.18` i kupolen, och `22.18` i paviljongen = 11 min från kupolen). Endast **docent Erik Nyström** (`22.05` ensam vid kupoltrappan → 2 min upp → `22.16` kupolen → 6 min ned → `22.28` portstugan) hinner – och hans lögn om räknekammaren avslöjas av portloggen. Motivet (anmälan om påhittade stjärnpassager av β Orionis kl. `11.40` stjärntid till Vetenskapsakademien nästa morgon) ligger i Söderbergs låsta skrivbordslåda.
- **Ranggränser (`js/motor/poang.js`):** uppdaterade för tolv fall (högst 36 förstoringsglas: *Kommissarie* `24`, *Mästerdetektiv* `32`).
- **Oberoende blindtest (`verktyg/spelarvy.mjs`):** separat granskare som enbart läst spelarmaterialet löste fallet entydigt och intygade att gåtan är helt vattentät. På granskarens förslag togs hårdkodad brottstid bort ur tidslinjens instruktionstext, Ekströms återkomst `(Åter 22.30.)` lades in i portloggen, β Orionis-tiden korrigerades astronomiskt till `11.40` stjärntid och samtliga 7 slutsatsfrågor fick 3 jämna svarsalternativ.
- **Service worker:** bumpad till `detektiv-v65` (75 kärnfiler inkl. `js/tre/foremal/observatorium.js` och `fall/klockan-i-observatoriet.json`, `detektiv-resurser-v2`).
- **Verifiering:** `node verktyg/validera_fall.mjs` (12/12 giltiga, `kan ha varit på platsen: nystrom`, 32 fynd, 28 material, 7 slutsatser), `node test/framkomlighet.mjs` (12/12 ✓), `node verktyg/release.mjs --kontrollera` (`detektiv-v65` ✓), nytt Playwright-scenario `test/scenarier/fall12.mjs` i både `STIL=vanlig` och `verklig` stil utan konsol-/HTTP-fel, samt visuell granskning av skärmbilder för meny, alla fyra rum, mobilkarta och båda bokflikarna.

### Blindtest och finslipning av samtliga tolv fall (december 2026)

Efter att en live-blindtestare spelade igenom *Klockan i observatoriet* i webbläsaren och fyra oberoende blindtestare granskade fall 1–12 utan tillgång till facit (samtliga 12/12 löstes korrekt på första försöket) åtgärdades alla verifierade motor-, UI-, CSS-, fokus- och fallförbättringar i samma PR:

- **Motor, UI, CSS och 3D-fokus:**
  - `js/motor/fall.js`: `rumTill()` tar nu även bort inledande `vid ` (rättar *”Gå till vid portvaktsstugan”*).
  - `css/stil.css`: `.stil-logg` använder `linear-gradient` i `background` i stället för `inset`-skugga och `.st-blacke` tog bort `skewX(-6deg)`, så att loggboken får en enda ren röd marginal utan upprepade ränder inuti knappar.
  - `js/vyer/gemensamt.js`, `js/vyer/slutsatser.js`, `js/vyer/anklagelse.js`: ny deterministisk `blanda(lista, nyckel)` (FNV-1a + Fisher-Yates) blandar svarsalternativ i slutsatser och anklagelsens *hur*-fråga stabilt per fråga/fall med bevarade originalindex.
  - `js/tre/motor3d.js` och `js/tre/foremal/observatorium.js`: `raknaFokus()` breddar nedåtkonen nära golvet (`minY = -0.78` vid `d < 2.3 m`) och prioriterar oundersökta fynd/personer före anteckningsbok (`0.22`) och redan undersökta dörrar (`0.16`)/föremål (`0.36`); `motvikt()` lyfte `haloPos.y` från `0.34` till `0.72`.
  - `js/vyer/utredning.js`: `fortsatt()` suddar `document.activeElement` när sista modalen stängs så att `W/A/S/D` fortsätter fungera direkt.
- **Fall 12 (`verktyg/fall/observatoriet.py`):** motiv för Nyströms portstugebesök i Bloms dialog, förtydligad instruktion i *Dokumenten*, `f-portlogg` tillagd i `fynd_valbara`, extra giltiga motsägelsepar (`i-kronograf↔f-motvikt`, `ny-moln↔f-kronograf-stopp`, `ny-penna↔kr-stopp/av-penna/f-astrom-vader` samt extra `m-nystrom-port` i dokumentfliken), förtydligat stjärntidsutdrag i `dok-kronograf` och `(jfr plåt 47)` i `j-soderberg`, rättad tid `22.08 → 22.06` i `s-ekstrom`, utjämnade svarslängder och rikare `losning.hur_text`.
- **Fall 1–11 (generatorer + direkt-JSON för fall 1 och 3):**
  - *Fall 1:* `19.55–20.00` och kokerskans siktlinje i vittnesmålet/`f-servering`, diskret spelskuldsantydan för Holm, tydligare `s-borta`-fråga.
  - *Fall 2:* förklarande rad på `mellandorr`, nytt `m-kortspel`-par (`u-sun-kort↔u-ols`), borttagen obekräftad perrongfras i `s-lind`.
  - *Fall 3–4:* balanserade svarsalternativ (fall 3 & 4) och mjukare förhandsbeskrivning av silverskålen i Gunnars kontor (fall 4).
  - *Fall 5:* förtydligat klockfall på vägen ut i `vaggur`, korrigerad matte i `s-rapp` (`9 min extra gång plus 11 där`), bruten `BBBBBB`-serie (`ACABAB`).
  - *Fall 6:* synkroniserade rumsur (`koket` `06.55`, `stationen` `07.00`), mjukare `d-penna`-formulering, extra giltiga par i `m-penna`, `m-visslade` och `m-lanat`.
  - *Fall 7:* rättad 40 kg-fysik (*löste upp låsslaget och lät linan löpa av*), extra `m-wall`-par (`f-spar`, `f-exemplaret`).
  - *Fall 8:* rensad `ekwall`-beskrivning, tydliggjord Ystad-klocka hos Norén, tändsticksmotiv i Holgerssons utsaga, `k-ingeborg-bal` `till="22.56"` (tar bort röd lucka `22.58→23.00`), förtydligad `23.14`-polka i `s-axel`.
  - *Fall 9:* rättad kronologi i Sunes förhör 1968 (`s-bom` före `s-last`, *”Fem i tio…”*), extra par i `m-skidor`/`m-vanner`, omskriven `s-ovriga` A och bruten `BBBBBBB`-serie (`ABACABA`).
  - *Fall 10:* förtydligade `s-blacket` och `s-rut`, bror-motivet även i `losning.hur_text`.
  - *Fall 11:* naturlig snöbländningsförklaring i Majs dialog (`11.40`), stängd `16.15–16.30`-lucka i Brandels dialog, Storms `10.30`-observation i `s-gruvan`.
  - *Samtliga fall:* utjämnade svarslängder och varierade positioner i `slutsatser` och `anklagelse.hur_alternativ` (utöver `blanda()` i motorn); `ankl-langst` minskades från `12/12` till `4/12` (enbart med 1–3 teckens marginal).
- **Service worker:** bumpad till `detektiv-v66`.
- **Verifiering:** `node --check` på samtliga ändrade JS-filer, `node verktyg/validera_fall.mjs` (12/12 giltiga), `node test/framkomlighet.mjs` (12/12 ✓), kontroll att ingen ledtråd innehåller gärningspersonens namn, Playwright (`STIL=vanlig TIDSFAKTOR=3`) genom samtliga 12 fall samt `fall12` i `verklig` stil (`UTAN_BILDER=1`) utan konsolfel, plus omtagen och visuellt kontrollerad `08_mobil_dokument.png`.

## Svårare slutsatser och kostnad för felgissningar (december 2026) – Martins beslut 26 december

Martin bad om högre svårighetsgrad, med poängavdrag för felgissningar. Beslutet ersätter ”Fel svar kostar inget” från vägledningen i oktober och tar vid där ”svårigheten höjs när spelet är klart i grunden” slutade.

- **−10 poäng per felgissning** under Slutsatser (`GISSNING_KOSTNAD` i `js/motor/poang.js`). Två missar går bra; vid den tredje är poängen under 75 och ett förstoringsglas går förlorat. Fall 1 är övning (`meta.fria_gissningar`) och ger inget avdrag.
- **Markera, sedan Svara.** Ett tryck på ett svar markerar det bara, så att ett feltryck i mobilen inte kostar poäng. Ett prövat fel svar stryks och kan inte kosta två gånger.
- **Hann eller hann inte?** På tidslinjen (fall 5, 8 och 12) avgör spelaren själv om personen kan ha varit på brottsplatsen innan motorn räknar. En felbedömning kostar 10 poäng, men fyndet kommer ändå, så ingen kan fastna. Att lägga kort fel och att invända fel är fortfarande gratis.
- **Slutsatserna pekar inte längre ut den skyldige** i fall 2, 4 och 6–12 (och en mening i fall 5). Frågan stängs, men vem det handlar om får spelaren själv lägga ihop. Fall 1 och 3 är oförändrade. Lösningar, skyldiga, fynd och ledtrådar är oförändrade.
- **Sparade spel:** felen sparas i det nya fältet `felsvar` (det gamla `slutsatsFel` användes aldrig och är borttaget). Felgissningar från före uppdateringen kostar ingenting, och lösta fall behåller sina förstoringsglas. Upplösningen visar antalet felgissningar.

### Fynden beskriver, spelaren drar slutsatsen (samma dag) – på Martins begäran

Martin: man ska behöva tänka, men inte gissa, och det ska gå att komma på svaren med hjälp av ledtrådarna. Regler för alla fall, även nya:

- **Ett fynd säger vad man ser, inte vad det betyder.** Titlar och texter som drog slutsatsen är omskrivna, till exempel *Montern öppnad med nyckel* → *Monterns lås*, *Bara Claes gick ner* → *Sunes natt bakom disken* och *Remsan … till höger* (syns nu bara på fotografierna).
- **Rätt svar anger slutsatsen, inte beviset.** Förut stod beviset ofta i svaret, så att man kunde känna igen det i stället för att tänka.
- **Minst tre svar på varje fråga.** Ofta är ett av dem rätt slutsats av fel skäl. Varje fel svar ska gå att motbevisa med något i fallet, och återkopplingen säger var man ska titta, inte vad svaret är.
- **Ingen fråga får innehålla svaret på en annan.**
- Nya eller utbytta frågor: fröken Nyqvist (fall 2), advokaten på plats 4 (fall 3), när tjuven måste ha gått (fall 5), hur fyren kunde lysa hela natten (fall 6), varför säcken föll fel (fall 7), snön i håret (fall 9) och Gerda Lilja i hytt 3 (fall 10).
- Ledtrådarna 2 och 3 ställer frågor i stället för att lösa fallet.

**Rättade sakfel** (blindtest och granskning): tiden för konduktörens bultning och signerade i stället för kvitterade notor (fall 2); glasen ställdes fram när alla satt (fall 3); golvet ströddes nytt efter stängning (fall 5); vädret när spelaren kommer (fall 6); översten trodde att ledningen brast, och klockorna är jämförda (fall 8); stewardens huvudnyckel och alibi (fall 10); Storms replik om solen i ett norrfönster (fall 11); vaktmästare Bloms rundor, gångtiden från verkstaden (dörren går genom räknekammaren), Ekströms väg förbi docenten, Klaras återkomst, molnskalan och korrekturet (fall 12).

`verktyg/spelarvy.mjs` visar nu svaren i samma blandade ordning som spelet.

**Blindtest i två omgångar:** sex fristående testare utan facit. Första omgången (fyra testare, alla tolv fall) och andra (två testare, alla tolv, efter omskrivningen) löste varje fall rätt med säkerhet 5 av 5. I första omgången hade bara fall 8 en fråga på den svåraste nivån, i andra fall 3, 6, 8, 11 och 12; efter omskrivningen kräver de flesta frågor i fall 2, 4, 5, 8, 11 och 12 att man kopplar ihop minst två saker. Andra omgången hittade en fråga utan entydigt svar (Gerda Lilja, fall 10) och några fel svar som inte gick att motbevisa; de är rättade men inte blindtestade på nytt. **Kvar:** fall 9 är fortfarande lättast, eftersom Sunes berättelse pekar ut vem som gick ner i källaren.

### Fall 9: Sune håller inne med sitt vittnesmål (26 december 2026) – på Martins begäran

- **Låst person:** Sune Lindberg berättar först när spelaren har visat att receptionsklockan gick rätt (fyndet *Klockan gick rätt*, som kräver både akten och klockboken). Han blev inte trodd 1968. Eftersom samma sak stod i hans gamla förhör är namnet nu överstruket i protokollet, och Nils Strands anteckning nämner inte längre initialerna. Spelaren kan misstänka rätt person tidigare, men måste lägga ihop flera papper.
- **Ny möjlighet i motorn:** `interaktiv.kraver`, `last_text` och `upplast_text` på vilket föremål eller vilken person som helst. Lampans gratis tips och pekarna visar vägen till det som saknas, och validatorn kontrollerar att varje lås går att öppna.
- **Rättat logikfel (från början):** direktören sa att klockan gick *före*. Då låstes dörren ännu tidigare, och det hjälpte inte Claes. Nu säger han att den gick *efter*, vilket är det som skulle ha räddat Claes historia.
- **Övriga rättningar efter blindtesten:** bommen (fall 9), avtrycken krävs före dörrfrågan (fall 1), fru Ahls kedja (fall 2), Bertils beskrivning och vem som når glaset (fall 3), stegen och körschemat (fall 7), stewarden satt med ryggen åt hytt 3–5 (fall 10).
- **Blindtest:** en fristående testare löste fallet (säkerhet 5 av 5), blev säker efter cirka 65 % av materialet i stället för cirka 40 % och förstod vad Sune ville ha. Rättningarna efter det testet är speltestade men inte blindtestade.

### Skönhetsfel före sammanslagningen (26 december 2026) – godkänt av Martin (#47)

- **Fall 12:** startvyn visar teleskopet, kroppen och motvikten i stället för en vägg. Gården vid portvaktsstugan är en vinterpark med järnstaket (`rum.vagg_sidor`, `T.park()`), och bara observatoriets egen vägg är fasad.
- **Fotsida kjolar** (`kjol: "lang"`) för de åtta stående kvinnorna i fall 5 (1897), 8 (1912) och 12 (1906), i den verkliga stilen. Kvinnomodellens frisyr är fortfarande en page; en tidstypisk uppsättning kräver en ny modell.
- **Kartan i mobilen:** när rumsnamnen inte får plats i läsbar storlek visas nummer, samma som i listan under.
- **Fyndräknaren** på bokens ikon visar nu samma tal som ”Fynd x/y”.
- **Text:** telefonsladden är avsliten (fall 8), så att det går ihop att samtalet bröts.
- **Svårigheten** är lämnad som efter blindtesten: varje fall börjar med ett par lättare frågor och blir svårare, och Martin vill provspela först.

## Filmisk grafik (27 december 2026) – godkänt av Martin (#48)

Martin ville ha mer fotorealistiskt, nya 3D-modeller och en bild som känns som en film, och frågade om spelmotorn räcker. **Motorn behålls:** three.js klarade betydligt mer än vi använde. Bilden ritades rakt ut utan efterbehandling, och alla rum hade samma påhittade omgivningsljus. Ett byte till Unity eller Unreal skulle kräva en omskrivning och göra spelet tyngre på iPhone i webbläsaren, utan att lösa bristen på modeller. Allt nedan gäller den verkliga stilen; `?stil=vanlig` ser ut som förut.

- **Filmbild (`js/tre/film.js`):** HDR, kontaktskuggor i vrår, ljusglöd runt lågor och lampor, automatisk exponering som ögat, varm/kall färgsättning, svag vinjett, filmkorn och kantutjämning.
- **Ljus:** lampor avtar som riktigt ljus och är vitare, två (mobil) eller tre lampor per rum kastar skugga, och varje rum fotas från sin mitt så att blanka ytor speglar det riktiga rummet (även speglarna).
- **Snickerier i exakta mått (`foremal/snickeri.js`):** bröstpaneler med speglar, dörrar med karnislist och foder, taklister i gips eller trä, skrivbord med lådor och svarvade ben, dukar som faller i veck, avfasade kanter på alla lådformer. Trä får fotograferad ådring i föremålets egen färg; målat trä får ingen ådring.
- **Natur (`natur.js`):** fotograferad kvällshimmel, vatten, gräs, blommor, björkar, granar, ekar och buskar i fall 3 och 4. Däcket i fall 10 har nu hav runt sig i stället för en trädgård. Inget gräs växer vid föremålen, så fynd på marken syns.
- **Nya modeller:** filt över den döda (tygsimulering), turistbuss, herrgårdsvagn, lövad midsommarstång, grusgångar.
- **Personer:** varje person har egna ansiktsdrag, tre åldrar på huden, fyra herr- och tre damfrisyrer (hårknut till fotsida kjolar och gråhåriga damer), smalare axlar, ljus blus och läsbara mörka tyger. `alder` (`ung`, `medel`, `aldre`) och `frisyr` kan sättas i fallens JSON men behövs inte.
- **Prestanda:** kvaliteten sänks stegvis om bildfrekvensen inte räcker: först kontaktskuggorna, sedan upplösningen, sedan hela filmbilden, sist skuggorna. Nya filer: cirka 4 MB, hämtas bara i de rum som behöver dem.
- **Fallen är orörda:** ingen JSON, text, ledtråd eller poäng är ändrad.
- **Känt kvar:** natthimlen och granarna vid portvaktsstugan (fall 12) och husfasaderna i nattscenerna är fortfarande tecknade, och kvinnorna i knäkort dräkt har samma kläder. Inte provat på en riktig iPhone.

Före- och efterbilder: `docs/bilder/filmisk-grafik/`.

### Rättningar efter Martins första provspelning på telefonen (27 december 2026)

- **Bilden ändras inte längre när man går in i ett rum.** Spegelljus, grundljus och skuggor hörde till hela huset och byttes i samma ögonblick som spelaren passerade tröskeln, så att även rummet man lämnade ändrade utseende. Nu är de bundna till varje rums egna material (`js/tre/rumsljus.js`, `bindRumsljus()` i `motor3d.js`), och ett rum ser likadant ut inifrån som genom dörren. Mätt i dörröppningen med stillastående kamera: 9 % av bilden ändrades synligt vid tröskeln i fall 1, 35 % i fall 8 och 78 % i fall 12. Nu är det 0 % i alla tre.
- **Exponeringen följer med mjukt** på ungefär en sekund, som ögat, i stället för direkt. Dis och färgton tonas på samma sätt.
- **Bildkvaliteten sänks inte av dörrar och laddning.** Bara fyra tröga sekunder i lugnt läge räknas, och nivån sparas i tre dygn, så att den inte räknas ned på nytt i varje fall.
- **Källardörren i stora salen (fall 1):** väggens bröstpanel gick rakt genom dörröppningen. Nu är det ett riktigt hål med en murad trappa ned i mörkret (`byggKallarschakt()` i `hus.js`). Gäller båda stilarna.
- **Ljuskäglor:** strålkastaren på scenen (fall 7) lade en grå slöja med skarp kant över bilden. Käglorna har nu mjuka kanter.
- **Skuggor i mobilen:** en lampa per rum kastar skugga (förut två i rummet man stod i och ingen i nästa), så att skuggorna inte kommer och går. På dator två per rum.


## Buggfix: svart veranda i fall 3 och pålitligare tester (28 december 2026)

- **Fall 3, verandan:** nästan hela bilden var svart i den verkliga stilen när spelet ritades utan grafikkort. Kameran som fotar rummets omgivningsljus stod exakt i linje med hörn i markens rutnät, och sådana punkter gav ogiltiga värden (NaN) som smittade hela bilden. Kameran står nu en dryg centimeter vid sidan av (`sondPlats()` i `motor3d.js`), och filmbilden släpper inte igenom ogiltiga punkter (`film.js`). Felet fanns sedan den filmiska grafiken (#48). Det är inte känt om det syntes på en riktig iPhone.
- **Varför testerna inte såg det:** testernas skärmbilder ritades förbi filmbilden. Nu tas de på samma sätt som i spelet.
- **Nytt test, `test/rumsbilder.mjs`:** går in i alla 42 rum och underkänner svarta bilder och ogiltiga värden. Det ingår i `npm test`. Kört mot den gamla koden underkänner det verandan (89 % svart), med rättningen 0 %.
- **Tidsgränserna** i testerna är tre gånger längre i den verkliga stilen, eftersom testerna alltid ritar utan grafikkort. Sex delprov föll på tiden, inte på spelet, däribland i fall 11.

## Olika mattor, bättre startvyer och städad mobilvy (december 2026) – beställt av Martin 29 december

- **Mattor efter epok och miljö (`js/tre/mattor.js`):** samma rombmatta låg i 26 av 42 rum. Nu finns sex mönster (persisk, blommig, trasmatta, rölakan, art déco och slät) i fem färgtoner, valda per rum i fallens JSON. Långa mattor är löpare med mönster som upprepas i stället för att dras ut. Mattan är borttagen i balsalen (där dansas det), polisarkivet (fall 9) och instrumentverkstaden (fall 12). Gäller båda stilarna.
- **Startvyer:** blicken är lite högre i stående mobil, så att man ser mer av rummet och mindre golv. Sju rum har fått ny startplats som visar det viktiga: stora salen (fall 1), gården (fall 4), balsalen (fall 8), skidrummet och lobbyn (fall 9), ritkontoret (fall 11) och räknekammaren (fall 12). Nytt valfritt fält: `start.lutning`.
- **Balsalen (fall 8):** bord med champagne vid dörren till galleriet, i linje med hovmästarens vittnesmål, stolar längs väggen och två kandelabrar (synliga lågor utan egen ljuskälla, `lampa: false`, så att mobilen inte får fler lampor att räkna på). Inga nya personer, så inga alibin påverkas.
- **Mobilvyn:** hela uppdraget och fallets namn syns. I stående mobil skrivs fallets nummer inte ut högst upp. ”Nytt fynd” ligger över bokens rubrikrad i stället för över texten, och ledtrådarna numreras en gång.
- **Inte ändrat:** texter, ledtrådar, fynd, lösningar och poäng.

## Förhör ansikte mot ansikte, försök i fall 2 (december 2026) – godkänt av Martin 30 december

Ny mekanik på prov i *Nattåget mot Narvik*. Övriga fall är orörda.

- **Frågor:** den som förhörs vänder sig mot spelaren, eller så flyttas blicken till platsen mitt emot om personen sitter. Spelaren väljer frågor, och samtalet finns kvar när man kommer tillbaka. Vissa frågor öppnas först av ett fynd eller ett svar. Då tänds markören ovanför personen igen, och ett meddelande säger i vilket rum det finns en ny fråga, aldrig till vem.
- **Invänd i samtalet:** spelaren trycker *Invänd* på ett svar och lägger fram ett fynd eller en annan utsaga. En riktig motsägelse får personen att reagera och medge något. Fel invändning kostar ingenting. Några fynd ger ett eget svar.
- **Boken:** fliken Förhör finns kvar, och det går lika bra att invända där. Läget är gemensamt.
- **Ingen fråga kan missas:** alla frågor går att ställa, i valfri ordning, och räknaren *Fynd* och lampans gratis tips tar hänsyn till dem.
- **Nytt i fallet:** fru Ahl påstår att Bergs namn inte säger henne någonting, vilket konkursprotokollet motsäger (fyndet *Fru Ahl ljög om Berg*). Motivet syns därmed redan under utredningen och inte först i upplösningen. Det är inget bevis: Sundin ljög om samma sak. Linds berättelse om morgonen är delad på två frågor. Lösning, bevis, ledtrådar och poäng är oförändrade.
- **Kvar att bestämma:** om mekaniken ska införas i fler fall (närmast fall 7) efter Martins provspelning.
