# Genererar fall/fyren-pa-graskar.json (källan för fallet – redigera här och kör om).
import json, os
T = True
# 3D-modeller för den verkliga stilen (se js/tre/modeller.js och modeller/KALLOR.md)
BORD = {"fil": "modeller/wooden_table_02.glb", "passa": "box"}
LAMPA = {"fil": "modeller/vintage_oil_lamp.glb", "passa": "skala", "skala": 0.7, "glas": ["vintage_oil_lamp_glass"]}
KANNOR = {"delar": {"kanna": {"fil": "modeller/oil_tin.glb", "passa": "box"}}}
def obj(id, typ, pos, **kw):
    d = {"id": id, "typ": typ, "pos": pos}; d.update(kw); return d
def ia(namn, text, fynd=None, material=None):
    d = {"namn": namn, "text": text}
    if fynd: d["ger_fynd"] = fynd
    if material: d["ger_material"] = material
    return d

fall = {"id": "fyren-pa-graskar", "version": 1,
 "meta": {"titel": "Fyren på Gråskär", "miljo": "Fyrplats i ytterskärgården", "epok": "1930-tal", "brottstyp": "mord", "langd": "lang",
   "uppskattad_tid_min": [20, 30], "svarighet": 4, "karnmekanik": "dokument", "bimekaniker": ["scen", "forhor", "tidslinje"], "twist": "opalitlig-berattare", "kraver_rang": 0,
   "accentfarg": "#3a4a52", "omslag": "bilder/fall6/fyren.jpg", "mal": "Ta reda på hur fyrmästare Wenngren dog – och vem som ljuger", "handledning_mal": "kroppen"},
 "intro": {"rubrik": "Gråskärs fyrplats, Stockholms ytterskärgård. Oktober 1931.",
   "text": "Bäste detektiv,\n\nförlåt min darriga hand – stormen har mojnat så pass i dag att en båt kan lägga till, för första gången på två dygn. Fyrmästare Holger Wenngren är död. Fru Signe fann honom klockan sex på morgonen den fjortonde, nedanför den smala spiraltrappan i tornet. Vi har låtit honom ligga, så som doktorn sade, och klivit över honom sedan dess. Gud förlåte oss. Vi är bara fyra kvar på ön: Signe, doktorn vid väderstationen, en skeppsbruten fiskare som flöt i land kvällen före – och jag.\n\nJag är bara fyrbiträde, men jag har varit tidningsman och vet hur viktigt det är med papper. Därför har jag samlat allt åt er: fyrinstruktionen, loggboken, doktorns anteckningar – och min egen dagbok, om den kan vara till någon hjälp. Allt ligger där ni hittar det.\n\nDet var nog en olyckshändelse. Trappan är brant, och Holger var inte så ung längre. Men ni ska få bedöma själv.\n\nEr tillgivne\nElof Granath, fyrbiträde",
   "uppdrag": "Hur dog fyrmästaren – och vem ljuger?", "bild": "bilder/fall6/fyren.jpg", "berattare": "Elof Granath, fyrbiträde"},
 "personer": [
   {"id": "elof", "namn": "Elof Granath", "roll": "Fyrbiträde", "misstankt": T, "beskrivning": "Vänlig och hjälpsam. Har lagt fram alla papper åt dig. Bor i biträdesstugan."},
   {"id": "signe", "namn": "Signe Wenngren", "roll": "Fyrmästarens hustru", "misstankt": T, "beskrivning": "Blek och tystlåten. Bor i fyrmästarbostaden."},
   {"id": "lagerkvist", "namn": "Dr. Arvid Lagerkvist", "roll": "Läkare och meteorolog vid väderstationen", "misstankt": T, "beskrivning": "Har grälat med fyrmästaren om stationens placering."},
   {"id": "johan", "namn": "Johan Sjöberg", "roll": "Skeppsbruten fiskare", "misstankt": T, "beskrivning": "Flöt i land kvällen innan med ett brutet ben. Ligger på köksbänken."},
   {"id": "holger", "namn": "Holger Wenngren", "roll": "Fyrmästare, död", "misstankt": False, "beskrivning": "Sträng, noggrann, alltid med blyertspennan i bröstfickan."},
 ]}

# ---------- Tornet ----------
tornet = {"id": "tornet", "namn": "Tornets nedre avsats", "mekanik": "scen", "payload": {"visning": "3d", "rum": {
  "bredd": 4.4, "djup": 4.4, "hojd": 4.2, "miljo": "inomhus", "vagg": "sten", "panel": False, "bakgrund": "#0e1216", "dimma": [5, 13, "#12171c"],
  "golv": {"typ": "sten"}, "verklig_golv": "hallar",
  "ljus": {"omgivning": "#c8d0d8", "omgivning_styrka": 0.45, "bas": 0.25},
  "start": {"pos": [-0.45, 1.45], "titta": 12},
  "objekt": [
    obj("kroppen", "taeckt", [-0.85, 0, -1.55], rot=82, farg="#5a5448", interaktiv=ia("Holger Wenngren",
        "Fyrmästaren ligger under en grå filt på nedre avsatsen, tvärs över trappans nedre avsats mot lanternan. Nålad på filten sitter doktor Lagerkvists anteckning från fyndet. Du lyfter filten: avlånga blåmärken på båda överarmarna. I bröstfickan sitter blyertspennan kvar.", "f-blamarken", ["dok-fyndet"])),
    obj("elof", "person", [1.3, 0, 1.0], rot=-140, rock="#3a4a5a", byxor="#2a2a30", har="#c8a060", glasogon=True, seed=3,
        interaktiv=ia("Elof Granath", "Elof tar din hand i båda sina. ”Tack för att ni kom! Papperen ligger där de hör hemma – loggboken och instruktionen uppe i lanternan, min dagbok i stugan, doktorns journal på stationen. Fråga mig vad som helst. Jag vill bara att det här ska bli utrett, för Signes skull.”", "f-elof-hjalp")),
    obj("kannor", "fotogen", [-1.6, 0, 1.7], antal=3, modell=KANNOR),
    obj("lampa1", "vagglampa", [-2.18, 2.0, -0.9], rot=90, styrka=1.2, flimrar=True, farg="#ffd08a"),
    obj("lampa2", "vagglampa", [2.18, 2.0, -0.2], rot=-90, styrka=1.0, flimrar=True, farg="#ffd08a"),
    obj("bok", "anteckningsbok", [-1.6, 0.45, 1.7], funktion="anteckningsbok", interaktiv={"namn": "Anteckningsboken"}),
    obj("dorr-upp", "dorr", [-1.3, 0, -2.19], farg="#3a3a36", gar_till="lanternan", interaktiv=ia("Uppför trappan till lanternan", "Trappan vindlar upp genom tornet till lanternan. För att komma upp måste du kliva över fyrmästaren.")),
    obj("skylt-upp", "skylt", [-1.3, 2.5, -2.185], text="LANTERNAN ↑", storlek=[0.8, 0.18], textstorlek=40),
    obj("dorr-koket", "dorr", [-2.19, 0, 0.6], rot=90, farg="#4a3a2a", gar_till="koket", interaktiv=ia("Till fyrmästarbostaden", "Över den våta klippan till fyrmästarbostadens kök.")),
    obj("dorr-stugan", "dorr", [2.19, 0, 1.0], rot=-90, farg="#4a3a2a", gar_till="stugan", interaktiv=ia("Till biträdesstugan", "Elofs stuga ligger i lä bakom tornet.")),
    obj("dorr-station", "dorr", [0.4, 0, 2.19], rot=180, farg="#4a3a2a", gar_till="stationen", interaktiv=ia("Till väderstationen", "Väderstationen ligger på öns södra udde – tio minuters väg i storm, enligt doktorn.")),
  ]}}}

# ---------- Lanternan ----------
lanternan = {"id": "lanternan", "namn": "Lanternan", "mekanik": "scen", "last_upp_av": ["f-blamarken"],
  "last_text": "Fyrmästaren ligger tvärs över trappan. Undersök honom först.",
  "payload": {"visning": "3d", "rum": {
  "bredd": 3.6, "djup": 3.6, "hojd": 3.0, "miljo": "inomhus", "vagg": "puts", "putsfarg": "#2e3236", "panel": False, "takfarg": "#202428", "bakgrund": "#0a0e12", "dimma": [5, 12, "#0e1318"],
  "golv": {"typ": "jarn"},
  "ljus": {"omgivning": "#a8b8c8", "omgivning_styrka": 0.5, "bas": 0.24},
  "start": {"pos": [0.05, 1.3], "titta": 10},
  "objekt": [
    obj("lins", "lins", [0.3, 0, -0.6], skala=1.25, styrka=3.6),
    obj("urverk", "urverk", [1.25, 0, -0.4], rot=-90, interaktiv=ia("Urverket", "Urverket som vrider linsen tickar tungt. Det är fullt uppdraget nu – Elof har skött fyren sedan olyckan. En mässingsplåt på huset: ”Gångtid fullt uppdraget: 2 t. 15 m.”")),
    obj("glas-n", "lanternglas", [0, 0, -1.79], langd=3.6),
    obj("glas-o", "lanternglas", [1.79, 0, 0], rot=-90, langd=3.6),
    obj("glas-v", "lanternglas", [-1.79, 0, 0.9], rot=90, langd=1.8),
    obj("glas-s", "lanternglas", [-0.95, 0, 1.79], rot=180, langd=1.7),
    obj("instruktion", "tavelkarta", [-1.785, 1.6, -0.8], rot=90, storlek=[0.7, 0.9], textstorlek=20,
        text="KUNGL. LOTSVERKET\nFYRINSTRUKTION\nGråskär 1924\n\n§ 7. Urverket drages upp\nvarannan timme ...\n\n§ 9. Loggboken föres\nalltid med blyerts ...",
        interaktiv=ia("Fyrinstruktionen", "Den tryckta instruktionen hänger i ram på väggen. Du skriver av paragraferna om urverket och loggboken.", material=["dok-instruktion"])),
    obj("bord", "bord", [-0.9, 0, 1.1], storlek=[0.9, 0.75, 0.6], farg="#5a4a3a", modell=BORD),
    obj("loggboken", "liggare", [-0.9, 0.75, 1.1], storlek=[0.46, 0.32], farg="#2a3a4a", interaktiv=ia("Loggboken", "Fyrens loggbok ligger uppslagen vid natten mellan den 13 och 14 oktober. En ny blyertspenna från förrådet ligger i falsen.", material=["dok-loggbok"])),
    obj("bok", "anteckningsbok", [-0.6, 0.75, 1.25], funktion="anteckningsbok", interaktiv={"namn": "Anteckningsboken"}),
    obj("pulpet", "pulpet", [1.45, 0, 0.55], rot=-90, interaktiv=ia("Fyrmästarens pulpet", "I pulpetens lock ligger ett utkast i Holgers kantiga blyertsstil, adresserat till Kungl. Lotsverket. Han hann aldrig skicka det.", "f-anmalan", ["dok-anmalan"])),
    obj("dorr-ned", "dorr", [0.7, 0, 1.79], rot=180, farg="#3a3a36", gar_till="tornet", interaktiv=ia("Nedför trappan", "Ned till tornets nedre avsats.")),
  ]}}}

# ---------- Köket ----------
koket = {"id": "koket", "namn": "Fyrmästarbostadens kök", "mekanik": "scen", "payload": {"visning": "3d", "rum": {
  "bredd": 4.2, "djup": 3.8, "hojd": 2.5, "miljo": "inomhus", "vagg": "puts", "putsfarg": "#e2d6bc", "panel": "#5a6a5a", "bakgrund": "#140e08", "dimma": [6, 14, "#1a120a"],
  "golv": "#7a5a3a",
  "ljus": {"omgivning": "#ffd9a8", "omgivning_styrka": 0.55, "bas": 0.3},
  "start": {"pos": [0.4, 1.3], "titta": 0},
  "matta": {"monster": "trasmatta", "ton": "brun"},
  "objekt": [
    obj("spis", "vedspis", [-1.5, 0, -1.55], styrka=1.6),
    obj("bank", "koj", [1.65, 0, -0.5], bredd=0.8, langd=1.9, overkoj=False, tyg="#6a5a4a"),
    obj("johan", "person", [1.65, 0, -0.4], pose="ligga", lagHojd=0.62, spjalk="v", rock="#3a4a6a", byxor="#4a4a50", har="#4a3a2a", skagg=True, seed=1,
        interaktiv=ia("Johan Sjöberg", "Fiskaren ligger på köksbänken med vänsterbenet spjälat mellan två brädor. Doktorn spjälade det kvällen före olyckan. Johan kan inte ens sätta ned foten.", ["f-johan-ben", "f-johan-koket"], ["dok-johan"])),
    obj("signe", "person", [-0.4, 0, -0.5], rot=25, kon="k", rock="#2a2a30", har="#8a6a4a", hatt="sjalett", hattfarg="#1a1a1e", seed=0,
        interaktiv=ia("Signe Wenngren", "Signe står vid spisen och vrider en handduk mellan händerna. Hon talar lågt och ser mot fönstret.", "f-duns-signe", ["dok-signe"])),
    obj("byra", "byra", [-1.89, 0, 0.6], rot=90, storlek=[1.0, 0.85, 0.45], modell={"fil": "modeller/gothic_commode_01.glb", "passa": "box", "pos": [0, -0.015, 0]}),
    obj("klockan", "pendyl", [-1.89, 0.85, 0.3], rot=90, tid=[7, 0], modell={"fil": "modeller/mantel_clock_01.glb", "passa": "skala", "urtavla": {"nod": "mantel_clock_01_glass", "tid": [6, 55]}}),
    obj("brevet", "papper", [-1.85, 0.85, 0.85], rot=90, interaktiv=ia("Ett brev på byrån", "På byrån ligger ett oavsänt brev i Signes handstil, adresserat till en man i Norrtälje. Det har legat undanstoppat i byrålådan.", "f-signe-brev", ["dok-brevet"])),
    obj("fonster", "stormfonster", [0.3, 0, -1.89], bredd=0.9, hojd=1.0, y0=1.0, ram="#e8e2d2"),
    obj("bord", "bord", [0.3, 0, 0.5], storlek=[1.0, 0.75, 0.7], farg="#8a6a44", duk=True, modell={"fil": "modeller/dining_table.glb", "passa": "box", "pos": [0, -0.008, 0], "behall": False}),
    obj("lampa", "oljelampa", [0.5, 0.75, 0.4], ljus=True, styrka=2.0, modell=LAMPA),
    obj("bok", "anteckningsbok", [0.1, 0.75, 0.6], funktion="anteckningsbok", interaktiv={"namn": "Anteckningsboken"}),
    obj("dorr", "dorr", [0.9, 0, 1.89], rot=180, farg="#4a3a2a", gar_till="tornet", interaktiv=ia("Köksdörren", "Den enda dörren ut ur bostaden – genom köket. Tillbaka till tornet.")),
  ]}}}

# ---------- Biträdesstugan ----------
stugan = {"id": "stugan", "namn": "Biträdesstugan", "mekanik": "scen", "payload": {"visning": "3d", "rum": {
  "bredd": 3.6, "djup": 3.4, "hojd": 2.4, "miljo": "inomhus", "vagg": "trapanel", "panelfarg": "#8a6a48", "panel": False, "bakgrund": "#140e08", "dimma": [6, 14, "#1a120a"],
  "golv": "#6a4a2c",
  "ljus": {"omgivning": "#ffd9a8", "omgivning_styrka": 0.5, "bas": 0.28},
  "start": {"pos": [-0.6, 1.1], "titta": 10},
  "matta": {"monster": "trasmatta", "ton": "gron"},
  "objekt": [
    obj("sang", "sang", [1.0, 0, -0.6]),
    obj("bord", "bord", [-0.9, 0, -1.2], storlek=[0.9, 0.75, 0.6], farg="#6a4a2c", modell=BORD),
    obj("dagboken", "liggare", [-1.05, 0.75, -1.2], storlek=[0.34, 0.24], farg="#1e1a18", interaktiv=ia("Elofs dagbok", "En svart dagbok, prydligt förd med reservoarpenna. Ett bokmärke ligger vid natten mot den fjortonde.", material=["dok-dagbok"])),
    obj("pennan", "skrivdon", [-0.65, 0.75, -1.25], interaktiv=ia("Reservoarpennan", "En fin reservoarpenna med guldnäbb och ett bläckhorn med blåsvart bläck. På pennan är ingraverat: ”Till E.G. från redaktionen, 1928”.", "f-pennan")),
    obj("lampa", "oljelampa", [-1.25, 0.75, -1.3], ljus=True, styrka=2.0, modell=LAMPA),
    obj("kannor", "fotogen", [1.0, 0, 1.2], antal=2, modell=KANNOR, interaktiv=ia("Fotogenkannor", "Två fotogenkannor med Kungl. Lotsverkets stämpel står på golvet innanför dörren. Båda är tomma.", "f-fotogen-stuga")),
    obj("fonster", "stormfonster", [0.0, 0, -1.69], bredd=0.8, hojd=0.9, y0=1.0, ram="#d8ccb0"),
    obj("bok", "anteckningsbok", [-0.6, 0.75, -1.05], funktion="anteckningsbok", interaktiv={"namn": "Anteckningsboken"}),
    obj("dorr", "dorr", [-0.8, 0, 1.69], rot=180, farg="#4a3a2a", gar_till="tornet", interaktiv=ia("Ut", "Tillbaka till tornet.")),
  ]}}}

# ---------- Väderstationen ----------
stationen = {"id": "stationen", "namn": "Väderstationen", "mekanik": "scen", "payload": {"visning": "3d", "rum": {
  "bredd": 3.6, "djup": 3.4, "hojd": 2.4, "miljo": "inomhus", "vagg": "trapanel", "panelfarg": "#7a6a50", "panel": False, "bakgrund": "#140e08", "dimma": [6, 14, "#1a120a"],
  "golv": "#5a4a34",
  "ljus": {"omgivning": "#ffe2b8", "omgivning_styrka": 0.55, "bas": 0.3},
  "start": {"pos": [-0.4, 1.1], "titta": 0},
  "matta": {"monster": "slat", "ton": "gron"},
  "objekt": [
    obj("bord", "bord", [0.0, 0, -1.2], storlek=[1.4, 0.78, 0.6], farg="#6a5a40", modell=BORD),
    obj("barografen", "barograf", [0.35, 0.78, -1.25], interaktiv=ia("Barografen", "Barografens trumma vrids av ett urverk. Rullen från natten mot den fjortonde sitter kvar. Vid varje observation har doktorn tryckt ned tidsmärkespaken, som slår ett litet hack i kurvan.", "f-barograf", ["dok-barograf"])),
    obj("journalen", "liggare", [-0.35, 0.78, -1.2], storlek=[0.42, 0.3], farg="#3a3a2a", interaktiv=ia("Väderjournalen", "Doktorns journal, förd med vetenskaplig noggrannhet.", "f-gangvag", ["dok-journal"])),
    obj("lagerkvist", "person", [1.0, 0, 0.1], rot=-120, rock="#4a4a3a", byxor="#2a2a24", har="#c8c4b8", glasogon=True, skagg=True, seed=2,
        interaktiv=ia("Dr. Lagerkvist", "Doktorn putsar sina glasögon. ”Ni har väl läst min anteckning vid kroppen? Jag skrev den klockan halv sju, när Elof hade hämtat mig. Och nej, jag lämnade inte stationen den natten – stormvarning betyder observation var femtonde minut, och det har jag gjort i tjugo år. Med blyerts, som Holger. Något bläck har jag inte ägt sedan första vintern här ute, det bara fryser.”", ["f-duns-lagerkvist", "f-grall"], ["dok-lagerkvist"])),
    obj("barometer", "vaggur", [1.79, 1.1, -0.6], rot=-90, tid=[7, 0], farg="#5a3a1a"),
    obj("lampa", "oljelampa", [-0.6, 0.78, -1.3], ljus=True, styrka=2.0, modell=LAMPA),
    obj("fonster", "stormfonster", [-1.79, 0, -0.3], rot=90, bredd=0.8, hojd=0.9, y0=1.0, ram="#d8ccb0"),
    obj("bok", "anteckningsbok", [0.0, 0.78, -1.05], funktion="anteckningsbok", interaktiv={"namn": "Anteckningsboken"}),
    obj("dorr", "dorr", [-0.6, 0, 1.69], rot=180, farg="#4a3a2a", gar_till="tornet", interaktiv=ia("Ut i blåsten", "Runt viken, tillbaka till tornet.")),
  ]}}}

S = lambda text, id=None, stil=None: {k: v for k, v in {"id": id, "text": text, "stil": stil}.items() if v}
dokument = {"id": "dokumenten", "namn": "Dokumenten", "mekanik": "dokument", "payload": {"visning": "dokument",
  "kort_instruktion": "Läs dokumenten och hitta det som inte kan stämma.",
  "instruktion": "Läs noga – också det som inte står. Tryck på två stycken, eller ett stycke och ett fynd, som inte kan vara sanna samtidigt och tryck Invänd! Med Markera kan du stryka under det du vill komma ihåg. Fel kostar ingenting.",
  "fel_text": "De två kan mycket väl stämma samtidigt. Läs igen – vad säger de om tid, om penna, om vem som kan gå var?",
  "fynd_valbara": ["f-dodstid", "f-uppdragen", "f-forfalskad", "f-blamarken", "f-pennan", "f-barograf", "f-johan-ben", "f-signe-brev", "f-anmalan", "f-04-black"],
  "dokument": [
    {"id": "dok-instruktion", "titel": "Fyrinstruktion för Gråskär", "underrubrik": "Kungl. Lotsverket 1924 (tryck)", "ikon": "📕", "stil": "tryck", "stycken": [
      S("§ 7. Linsapparatens urverk."),
      S("Urverket drages upp varannan timme. Fullt uppdraget går det högst 2 timmar och 15 minuter; därefter stannar linsen och fyren slutar blinka.", "i-urverk"),
      S("§ 9. Loggboken."),
      S("Varje uppdragning antecknas genast i loggboken med klockslag och signatur. Anteckningarna föras alltid med blyerts, emedan bläck fryser i lanternan.", "i-blyerts"),
      S("§ 12. Vid storm skall fyrvaktaren hålla lanternans fönster fria från is och snö.")]},
    {"id": "dok-loggbok", "titel": "Gråskärs fyrloggbok", "underrubrik": "Natten mellan den 13 och 14 oktober 1931", "ikon": "📓", "stil": "logg", "stycken": [
      S("22.00  Uppdragning. Storm SV 9, sikt dålig.  – H.W.", "l-2200", "blyerts"),
      S("00.00  Uppdragning. Storm tilltagande.  – H.W.", "l-0000", "blyerts"),
      S("02.00  Uppdragning.  – H.W.", "l-0200", "blyerts"),
      S("04.00  Uppdragning  – H.W.   [blåsvart bläck]", "l-0400", "blacke"),
      S("06.00  Fyrmästaren funnen död i trappan. Uppdragning.  – E.G.", "l-0600", "blyerts")]},
    {"id": "dok-dagbok", "titel": "Elof Granaths dagbok", "underrubrik": "13–14 oktober 1931", "ikon": "📔", "stil": "hand", "stycken": [
      S("Jag sitter med min blåsvarta reservoarpenna från redaktionen och försöker samla tankarna.", "d-penna"),
      S("Doktorn och Holger grälade igen vid middagen, om var väderstationen skulle stå. Holger kan vara hård.", "d-grall"),
      S("Jag gick till kojs vid elva och sov tungt till sex, då Signes skrik väckte mig.", "d-sov"),
      S("Vid fyratiden vaknade jag kort av att Holger visslade uppe i tornet, som han alltid gör vid uppdragningen, och så somnade jag om.", "d-visslade"),
      S("Stackars Holger. Trappan är brant, och han var inte så ung längre.", "d-olycka")]},
    {"id": "dok-fyndet", "titel": "Dr. Lagerkvists anteckning vid fyndet", "underrubrik": "14 oktober, kl. 06.30", "ikon": "🩺", "stil": "hand", "stycken": [
      S("Kroppen låg tvärs över trappan på nedre avsatsen. Ingen kan passera upp till lanternan utan att kliva över honom.", "n-trappa"),
      S("Blåmärken på båda överarmarna efter ett hårt grepp. Nacken bruten. Kroppen kall – döden inträffade några timmar före sex. Kläderna är torra – han kan inte ha varit ute i stormen de sista timmarna.", "n-grepp")]},
    {"id": "dok-journal", "titel": "Väderjournal, Gråskärs station", "underrubrik": "13–14 oktober 1931", "ikon": "📒", "stil": "logg", "stycken": [
      S("Stormvarning från kl. 21. Observation var 15:e minut enligt instruktion; varje avläsning märks med tidsmärke på barografens rulle.", "j-storm"),
      S("02.00–06.00: vid varje observation antecknat ”Fyren lyser normalt”.", "j-fyr"),
      S("Gångväg stationen–fyrtornet i storm: 10 minuter runt viken (uppmätt i september). Fågelvägen knappt hundra meter.", "j-vag")]},
    {"id": "dok-barograf", "titel": "Barografens pappersrulle", "underrubrik": "Tidsmärken, natten mot den 14 oktober", "ikon": "📈", "stil": "maskin", "stycken": [
      S("Obrutna tidsmärken: 02.00 · 02.15 · 02.30 · 02.45 · 03.00 · 03.15 · 03.30 · 03.45 · 04.00 · 04.15 · 04.30 · 04.45 · 05.00 · 05.15 · 05.30 · 05.45 · 06.00", "b-marken"),
      S("Märkena slås för hand av observatören vid instrumentet.")]},
    {"id": "dok-signe", "titel": "Signe Wenngrens berättelse", "ikon": "🗣️", "stil": "hand", "stycken": [
      S("Holger gick upp i tornet vid tio. När det stormar vakar han där uppe hela natten och kommer inte ned förrän det ljusnar.", "s-vakar"),
      S("Jag vaknade av en duns och gick ut i köket. Klockan på byrån där visade tjugo över tre.", "s-duns"),
      S("Jag tittade ut mot tornet genom fönstret. Fyren blinkade som vanligt, så jag gick och lade mig igen. Holger ville aldrig bli störd när han vakade.", "s-koket")]},
    {"id": "dok-johan", "titel": "Johan Sjöbergs berättelse", "ikon": "🗣️", "stil": "hand", "stycken": [
      S("Jag låg vaken hela natten av smärta på köksbänken. Fyrmästaren gick ut till tornet vid tio, och efter det gick ingen ut genom köket förrän frun hittade honom vid sex.", "jo-vaken"),
      S("Det enda var frun, som kom ut efter dunsen, tittade genom fönstret och gick in igen.", "jo-frun"),
      S("(Köket är den enda vägen ut ur fyrmästarbostaden.)")]},
    {"id": "dok-lagerkvist", "titel": "Dr. Lagerkvists berättelse", "ikon": "🗣️", "stil": "hand", "stycken": [
      S("Jag hörde en tung duns från tornet, tvärs över viken, vid tjugo över tre, men trodde att det var stormen som slet i något.", "la-duns"),
      S("Ja, vi grälade om stationen. Men man dödar inte en man för en mätplats.", "la-grall")]},
    {"id": "dok-brevet", "titel": "Signes brev (oavsänt)", "ikon": "✉️", "stil": "hand", "stycken": [
      S("Käre Anton, snart är jag fri. Holger vet ingenting ännu, och jag ska säga det själv när båten går.", "br-fri")]},
    {"id": "dok-anmalan", "titel": "Holgers utkast till Lotsverket", "ikon": "📝", "stil": "hand", "stycken": [
      S("Förrådet saknar sextio liter fotogen sedan augusti. Jag har anledning att misstänka mitt biträde och avser att anmäla saken när båten går.", "a-fotogen")]},
    {"id": "dok-elof2", "titel": "Elof, konfronterad med bläcket", "ikon": "🗣️", "stil": "hand", "kraver": ["f-04-black"], "stycken": [
      S("Bläck? Då måste Holger ha lånat min penna. Det gjorde han ibland.", "e-lanat")]},
  ],
  "motsagelser": [
    {"id": "m-urverk", "par": [["i-urverk", "j-fyr"]], "ger_fynd": "f-uppdragen", "text": "Urverket går högst 2 timmar och 15 minuter. Uppdraget kl. 02 hade det stannat 04.15 – men doktorn såg fyren lysa normalt hela natten. Någon drog upp urverket vid fyra."},
    {"id": "m-klev", "par": [["n-trappa", "f-uppdragen"], ["n-trappa", "l-0400"]], "ger_fynd": "f-klev-over", "text": "Den som drog upp urverket vid fyra gick uppför trappan – och klev över fyrmästaren utan att slå larm."},
    {"id": "m-blyerts", "par": [["i-blyerts", "l-0400"]], "ger_fynd": "f-04-black", "text": "Loggboken förs alltid med blyerts, eftersom bläck fryser. 04-anteckningen är skriven med blåsvart bläck – och handstilen lutar åt fel håll."},
    {"id": "m-forfalskad", "par": [["l-0400", "f-dodstid"], ["l-0400", "s-duns"], ["l-0400", "la-duns"]], "ger_fynd": "f-forfalskad", "text": "”04.00 Uppdragning – H.W.” Men Holger föll 03.20. Han kan inte ha skrivit raden. Signaturen är förfalskad."},
    {"id": "m-penna", "par": [["d-penna", "l-0400"], ["d-penna", "f-04-black"], ["l-0400", "f-pennan"], ["f-04-black", "f-pennan"]], "ger_fynd": "f-elofs-penna", "text": "04-anteckningen är skriven med bläck, samma blåsvarta färg som i Elofs dagbok."},
    {"id": "m-visslade", "par": [["d-visslade", "f-dodstid"], ["d-visslade", "s-duns"], ["d-visslade", "la-duns"], ["d-sov", "d-visslade"]], "ger_fynd": "f-dagbok-logn", "text": "Elof skriver att han hörde Holger vissla i tornet vid fyra. Men Holger låg död i trappan sedan 03.20. Det har Elof hittat på."},
    {"id": "m-lanat", "kravs": False, "par": [["e-lanat", "f-dodstid"], ["e-lanat", "f-forfalskad"], ["e-lanat", "i-blyerts"], ["e-lanat", "l-0400"]], "ger_fynd": "f-elof-ljuger", "text": "En död man lånar ingen penna – och Holger skrev alltid med blyerts. Elof ljuger."},
  ]}}

fall["moment"] = [tornet, lanternan, koket, stugan, stationen, dokument]

fall["fynd"] = [
  {"id": "f-blamarken", "titel": "Blåmärken på armarna", "ikon": "✋", "typ": "nyckel", "text": "Holger har avlånga blåmärken på båda överarmarna."},
  {"id": "f-elof-hjalp", "titel": "Elof har lagt fram papperen", "ikon": "📦", "typ": "bakgrund", "galler": ["elof"], "text": "Elof har lagt fram alla papper åt dig – och sin egen dagbok."},
  {"id": "f-anmalan", "titel": "Holgers anmälan", "ikon": "📝", "typ": "stod", "galler": ["elof"], "text": "Holger tänkte anmäla sitt biträde för att sextio liter fotogen saknades."},
  {"id": "f-johan-ben", "titel": "Johans brutna ben", "ikon": "🦴", "typ": "nyckel", "galler": ["johan"], "text": "Johan har ett spjälat, brutet ben. Han kan inte stödja på det."},
  {"id": "f-johan-koket", "titel": "Ingen gick genom köket", "ikon": "🚪", "typ": "nyckel", "galler": ["signe"], "text": "Johan låg vaken i köket, den enda vägen ut ur bostaden. Efter att Holger gått upp i tornet vid tio gick ingen ut förrän vid sex – Signe kom bara ut och tittade efter dunsen."},
  {"id": "f-duns-signe", "titel": "Signe hörde en duns", "ikon": "🔊", "typ": "nyckel", "text": "Signe vaknade av en duns och gick ut i köket. Klockan på byrån visade 03.20."},
  {"id": "f-signe-brev", "titel": "”Snart är jag fri”", "ikon": "✉️", "typ": "avledande", "galler": ["signe"], "text": "Ett oavsänt brev från Signe till en man i Norrtälje.", "forklaring": "Signe tänkte lämna Holger – ett motiv, men hon gick aldrig ut genom köket den natten."},
  {"id": "f-pennan", "titel": "Elofs reservoarpenna", "ikon": "🖋️", "typ": "stod", "galler": ["elof"], "text": "En reservoarpenna och ett bläckhorn med blåsvart bläck på Elofs bord."},
  {"id": "f-fotogen-stuga", "titel": "Fotogen i stugan", "ikon": "🛢️", "typ": "stod", "galler": ["elof"], "text": "Två tomma fotogenkannor med Lotsverkets stämpel står i Elofs stuga."},
  {"id": "f-barograf", "titel": "Barografens märken", "ikon": "📈", "typ": "nyckel", "galler": ["lagerkvist"], "text": "Doktorn slog tidsmärken för hand var femtonde minut 02.00–06.00, bland annat 03.15 och 03.30."},
  {"id": "f-gangvag", "titel": "Tio minuter i storm", "ikon": "🌬️", "typ": "bakgrund", "galler": ["lagerkvist"], "text": "Gångvägen mellan väderstationen och tornet tar tio minuter i storm."},
  {"id": "f-duns-lagerkvist", "titel": "Doktorn hörde en duns", "ikon": "🔊", "typ": "nyckel", "text": "Lagerkvist hörde en duns från tornet vid 03.20, från en annan byggnad än Signe."},
  {"id": "f-grall", "titel": "Grälet om stationen", "ikon": "💢", "typ": "avledande", "galler": ["lagerkvist"], "text": "Lagerkvist och Holger grälade om väderstationens placering.", "forklaring": "Ett gräl om en mätplats – och doktorn slog tidsmärken på barografen var femtonde minut hela natten."},
  {"id": "f-dodstid", "titel": "Holger föll 03.20", "ikon": "🕞", "typ": "nyckel", "text": "Två vittnen i två olika byggnader hörde dunsen 03.20. Då föll Holger."},
  {"id": "f-uppdragen", "titel": "Någon drog upp urverket vid fyra", "ikon": "⚙️", "typ": "nyckel", "text": "Urverket går högst 2 t 15 min, men fyren lyste hela natten. Någon drog upp det vid fyra – efter 03.20."},
  {"id": "f-klev-over", "titel": "Klev över honom", "ikon": "🪜", "typ": "nyckel", "text": "Den som drog upp urverket vid fyra klev över den döde fyrmästaren – och slog inte larm."},
  {"id": "f-04-black", "titel": "04-raden är skriven med bläck", "ikon": "🖋️", "typ": "nyckel", "text": "Loggboken förs alltid med blyerts. 04-anteckningen är skriven med blåsvart bläck."},
  {"id": "f-forfalskad", "titel": "Signaturen är förfalskad", "ikon": "✒️", "typ": "nyckel", "text": "Holger var död kl. 04. ”Uppdragning – H.W.” skrevs av någon annan för att han skulle verka leva."},
  {"id": "f-elofs-penna", "titel": "Elofs penna", "ikon": "🖋️", "typ": "nyckel", "galler": ["elof"], "text": "Elof skriver sin dagbok med blåsvart bläck. 04-raden i loggboken har samma färg."},
  {"id": "f-dagbok-logn", "titel": "Visslingen vid fyra", "ikon": "📔", "typ": "nyckel", "galler": ["elof"], "text": "Elof skriver att Holger visslade i tornet vid fyra. Holger var död sedan 03.20."},
  {"id": "f-elof-ljuger", "titel": "”Holger lånade pennan”", "ikon": "🗣️", "typ": "stod", "galler": ["elof"], "text": "Elof påstår att Holger lånade hans penna. En död man lånar ingen penna."},
  {"id": "f-lagerkvist-alibi", "titel": "Doktorn kunde inte gå ifrån", "ikon": "⏱️", "typ": "nyckel", "galler": ["lagerkvist"], "text": "Märkena 03.15 och 03.30: fram och tillbaka till tornet tar 20 minuter. Doktorn kan inte ha varit i tornet 03.20."},
  {"id": "f-signe-alibi", "titel": "Signe gick inte ut i natt", "ikon": "🚪", "typ": "nyckel", "galler": ["signe"], "text": "Johan, en främling utan skäl att skydda henne, låg vaken i köket. Signe gick inte ut förrän vid sex."},
]

fall["slutsatser"] = [
  {"id": "s-knuff", "kraver": ["f-blamarken"], "fraga": "Föll fyrmästaren av sig själv?", "alternativ": [
    {"text": "Ja – trappan är brant och han var inte ung, som Elof skriver.", "svar": "Titta på hans överarmar."},
    {"text": "Ja – blåmärkena kom när han slog i trappstegen.", "svar": "På båda överarmarna, men ingen annanstans? Läs doktorns anteckning."},
    {"text": "Nej – någon har hållit fast honom.", "ratt": True}],
   "slutsats": "Holger föll inte. Någon grep tag i honom och knuffade honom i trappan."},
  {"id": "s-dodstid", "kraver": ["f-duns-signe", "f-duns-lagerkvist"], "ger_fynd": "f-dodstid", "fraga": "När föll Holger?", "alternativ": [
    {"text": "Kl. 03.20.", "ratt": True},
    {"text": "Efter 04.00 – loggboken visar ju att han drog upp urverket då.", "svar": "Loggboken är ett papper. Två människor i två olika hus hörde dunsen tjugo över tre."},
    {"text": "Strax före sex, då Signe hittade honom.", "svar": "Doktorn skriver att kroppen var kall och att döden inträffat några timmar före sex."}],
   "slutsats": "Signe i bostaden och doktorn på stationen hörde dunsen, oberoende av varandra, 03.20. Då föll Holger."},
  {"id": "s-fyren", "kraver": ["dok-instruktion", "dok-loggbok", "dok-journal", "f-dodstid"], "efter": ["s-dodstid"], "fraga": "Fyren lyste hela natten, ända till sex. Vad betyder det?", "alternativ": [
    {"text": "Holger hann dra upp urverket en sista gång före fallet.", "svar": "Räkna från 03.20. Hur länge räcker en uppdragning – och hur länge såg doktorn fyren lysa?"},
    {"text": "Någon drog upp urverket när Holger redan var död.", "ratt": True},
    {"text": "Urverket räckte hela natten från uppdragningen klockan två.", "svar": "Läs § 7 i fyrinstruktionen och räkna från klockan två."}],
   "slutsats": "En uppdragning räcker i högst 2 timmar och 15 minuter. Någon var uppe i lanternan efter Holgers död."},
  {"id": "s-lagerkvist", "kraver": ["f-barograf", "f-gangvag"], "ger_fynd": "f-lagerkvist-alibi", "fraga": "Kan doktor Lagerkvist ha varit i tornet 03.20?", "alternativ": [
    {"text": "Nej – han säger själv att han var kvar på stationen.", "svar": "Hans ord räcker inte. Finns det något på stationen som bevisar det?"},
    {"text": "Nej – han hann inte dit och tillbaka mellan märkena.", "ratt": True},
    {"text": "Ja – han hade motiv och hörde dunsen över viken.", "svar": "Räkna: märken 03.15 och 03.30, tio minuter dit och tio tillbaka."}],
   "slutsats": "Doktorn kan inte ha varit i tornet 03.20 – och inte heller vid fyra (märken 03.45, 04.00 och 04.15)."},
  {"id": "s-signe", "kraver": ["f-johan-koket", "f-signe-brev"], "ger_fynd": "f-signe-alibi", "fraga": "Signe ville bli fri. Kan hon ha gjort det?", "alternativ": [
    {"text": "Nej – hon sov ända tills hon hittade honom vid sex.", "svar": "Hon var uppe 03.20 – det säger både hon och Johan. Men kom hon ut?"},
    {"text": "Ja – det oavsända brevet ger henne ett starkt motiv.", "svar": "Motiv, ja. Men hur kom hon ut ur huset?"},
    {"text": "Nej – hon kunde inte gå ut utan att bli sedd.", "ratt": True}],
   "slutsats": "Signe har motiv men gick inte ut förrän vid sex. Johan är en främling utan skäl att ljuga för henne."},
  {"id": "s-johan", "kraver": ["f-johan-ben"], "fraga": "Johan är en främling som flöt i land. Kan han ha gjort det?", "alternativ": [
    {"text": "Nej – han kan inte ta sig upp i trappan.", "ratt": True},
    {"text": "Ja – ingen vet ju säkert vem främlingen egentligen är.", "svar": "Titta på hans ben."},
    {"text": "Nej – han låg medvetslös efter förlisningen.", "svar": "Han låg vaken hela natten, det säger han själv. Något annat hindrar honom."}],
   "slutsats": "Johan kan inte gå. Han kan uteslutas."},
  {"id": "s-vem", "kraver": ["f-uppdragen", "f-klev-over", "f-04-black", "f-elofs-penna", "f-dodstid"], "efter": ["s-dodstid"], "fraga": "Raden ”H.W.” kl. 04.00 är skriven med bläck. Vad säger den?", "alternativ": [
    {"text": "Att Holger levde vid fyra och gjorde en sista anteckning.", "svar": "Holger låg död i trappan sedan 03.20."},
    {"text": "Att blyertspennan var slut och att Holger lånade bläck.", "svar": "Holger var död sedan 03.20. Han lånade ingenting vid fyra."},
    {"text": "Att någon annan klev över Holger och skrev i hans namn.", "ratt": True},
    {"text": "Att fyren slocknade och att raden skrevs dagen därpå.", "svar": "Fyren lyste hela natten, så någon drog verkligen upp urverket vid fyra."}],
   "slutsats": "Den som drog upp urverket vid fyra klev över Holger, slog inte larm och skrev hans signatur – med bläck."},
  {"id": "s-berattare", "kraver": ["f-dagbok-logn", "f-forfalskad"], "efter": ["s-vem"], "fraga": "Både loggboken och dagboken låter Holger leva vid fyra. Varför?", "alternativ": [
    {"text": "Elof och Holger skrev raderna tillsammans.", "svar": "Klockan fyra hade Holger varit död i fyrtio minuter."},
    {"text": "Någon vill att det ska se ut som om han levde.", "ratt": True},
    {"text": "Ett ljud i stormen lurade den som skrev.", "svar": "Ett ljud som råkar passa exakt med en förfalskad rad i loggboken?"}],
   "slutsats": "Dagboken och loggboken berättar samma lögn."},
]

fall["losning"] = {"skyldig": "elof", "hur": "knuff-0320",
  "hur_text": "Holger hade upptäckt att fotogenet försvann och tänkte anmäla Elof. Kl. 03.20 grep Elof tag i honom i trappan och knuffade honom. Vid fyra klev han över kroppen, drog upp urverket och skrev ”Uppdragning – H.W.” i loggboken med sin egen reservoarpenna – för att Holger skulle verka leva. Sedan skrev han samma lögn i sin dagbok och skickade alltihop till dig.",
  "bevisgrupper": [["f-forfalskad", "f-elofs-penna"], ["f-04-black", "f-elofs-penna"], ["f-klev-over", "f-elofs-penna"], ["f-dagbok-logn", "f-forfalskad"], ["f-dagbok-logn", "f-elofs-penna"], ["f-elof-ljuger", "f-forfalskad"]],
  "uteslutningar": {"signe": ["f-signe-alibi", "f-johan-koket"], "johan": ["f-johan-ben"], "lagerkvist": ["f-lagerkvist-alibi", "f-barograf"]},
  "uteslutningar_text": {
    "signe": "Motiv i brevet – men Johan låg vaken i köket, den enda vägen ut, och hon gick inte förbi honom förrän vid sex.",
    "johan": "Ett spjälat, brutet ben. Ingen tar sig upp i en spiraltrappa så.",
    "lagerkvist": "Tidsmärken 03.15 och 03.30, och tjugo minuter fram och tillbaka till tornet. Han var vid barografen hela natten."}}
fall["anklagelse"] = {"hur_fraga": "Vad hände i tornet?", "hur_alternativ": [
    {"id": "olycka", "text": "Holger föll av sig själv i trappan – ren olycka"},
    {"id": "knuff-04", "text": "Holger knuffades i samband med uppdragningen kl. 04"},
    {"id": "knuff-0320", "text": "Knuffades kl. 03.20; loggboken förfalskades efteråt"},
    {"id": "galleri", "text": "Holger föll från galleriet i stormen och bars in"}], "hur_kravs": False, "bevis_max": 3}
fall["ledtradar"] = [
  {"niva": 1, "kostnad": 10, "kraver": ["dok-instruktion", "dok-loggbok", "f-duns-signe", "f-duns-lagerkvist"], "text": "Läs fyrinstruktionen och loggboken uppe i lanternan: vad säger instruktionen om urverket och om hur loggboken ska föras? Ta också reda på när dunsen hördes – i fyrmästarbostaden och på väderstationen."},
  {"niva": 2, "kostnad": 25, "kraver": ["dok-journal", "dok-fyndet", "f-duns-signe", "f-duns-lagerkvist", "f-dodstid", "f-uppdragen"], "text": "Hur länge går urverket – och slocknade fyren någon gång i natt? Tänk efter hur man tar sig upp till lanternan när det ligger någon i trappan. Titta sedan noga på 04-raden i loggboken – kan den vara skriven av den som signerat den?"},
  {"niva": 3, "kostnad": 50, "kraver": ["f-johan-ben", "f-johan-koket", "f-barograf", "f-04-black", "dok-dagbok"], "text": "Pröva alla fyra på ön mot 03.20: vem kunde inte ta sig till tornet, och vad visar det? Fråga dig sedan vem på ön som använder bläck. Loggboken och en annan text låter Holger leva vid fyra – vem har skrivit den?"}]
fall["aterkoppling"] = {
  "ratt": "Du lät dig inte förföras av en vänlig röst. Den som berättar en historia väljer vad som utelämnas. Elof glömde bara att hans egen penna skrev i bläck – och att en fyr med ett lik i trappan inte drar upp sig själv.",
  "efterord": "Det här fallet berättades av gärningsmannen. Brevet du fick, papperen som låg så prydligt framlagda, dagboken med visslingen vid fyra – allt var Elofs. Läs hans brev en gång till. Allt stod där.",
  "vandning": {"rubrik": "Elofs brev, läst en gång till", "rader": [
    {"citat": "Vi har låtit honom ligga, så som doktorn sade, och klivit över honom sedan dess.", "kommentar": "Han skriver det själv. Den som drog upp urverket vid fyra måste ha klivit över en död man – och Elof var den som skötte fyren."},
    {"citat": "Jag är bara fyrbiträde, men jag har varit tidningsman och vet hur viktigt det är med papper.", "kommentar": "En tidningsman skriver med reservoarpenna. Det fanns en enda på ön, och 04-raden i loggboken är skriven med bläck."},
    {"citat": "…och min egen dagbok, om den kan vara till någon hjälp.", "kommentar": "Dagboken var ingen hjälp. Den var hans alibi: visslingen vid fyra skulle låta Holger leva en timme till."},
    {"citat": "Allt ligger där ni hittar det.", "kommentar": "Han valde vad du skulle läsa. Men han letade aldrig i Holgers pulpet, där utkastet till Lotsverket låg kvar."},
    {"citat": "Det var nog en olyckshändelse.", "kommentar": "Den enda meningen i brevet som var en ren lögn."}],
   "bekannelse": "När båten från Sandhamn lägger till sitter Elof redan på bryggan med mössan i händerna. ”Sextio liter fotogen, detektiven. Han skulle ha fått mig avskedad och utskämd för sextio liter. Jag ville bara att han skulle släppa mig – och sedan låg han där.” Han ser upp mot lanternan. ”Fyren slocknade i alla fall inte. Det såg jag till.”"},
  "fel": {
    "signe": "Brevet ger ett motiv, men Johan låg vaken i köket hela natten. Signe gick inte ut förrän vid sex.",
    "johan": "Främlingen är alltid lätt att misstänka, men med ett spjälat ben kommer man inte upp i en spiraltrappa.",
    "lagerkvist": "Ett gräl är inget mord. Barografen fick ett tidsmärke var femtonde minut, och tornet ligger tio minuter bort.",
    "elof": ""},
  "fel_allman": "Elof ser bekymrat på dig. ”Är ni säker, detektiven?” …",
  "forklaring_steg": [
    {"text": "Blåmärkena på överarmarna visar ett hårt grepp. Holger föll inte – han knuffades.", "fynd": ["f-blamarken"]},
    {"text": "Signe och doktorn hörde dunsen, oberoende av varandra, 03.20. Då dog Holger.", "fynd": ["f-duns-signe", "f-duns-lagerkvist", "f-dodstid"]},
    {"text": "Urverket går högst 2 t 15 min, men fyren lyste hela natten. Någon drog upp det vid fyra – och klev då över kroppen utan att slå larm.", "fynd": ["f-uppdragen", "f-klev-over"]},
    {"text": "04-raden är skriven med bläck, fast loggboken alltid förs med blyerts. Holger var död; signaturen är förfalskad. Den enda på ön som skriver med bläck är Elof – doktorn och Holger använde blyerts.", "fynd": ["f-04-black", "f-forfalskad", "f-elofs-penna"]},
    {"text": "Elofs dagbok påstår att Holger visslade vid fyra och att Elof sov 23–06. Båda påståendena faller.", "fynd": ["f-dagbok-logn", "f-elof-ljuger"]},
    {"text": "Johan kan inte gå. Doktorn slog tidsmärken var femtonde minut. Signe gick inte förbi Johan i köket förrän vid sex. Kvar blir Elof.", "fynd": ["f-johan-ben", "f-lagerkvist-alibi", "f-signe-alibi"]},
    {"text": "Motivet: Holger tänkte anmäla Elof för de sextio liter fotogen som försvunnit ur förrådet. De tomma kannorna står i hans stuga.", "fynd": ["f-anmalan", "f-fotogen-stuga"]}]}

# Miljöljud per rum (se js/ljud.js)
LJUD = {"tornet": ["storm"], "lanternan": ["storm", {"typ": "tick", "styrka": 0.7}], "koket": [{"typ": "storm", "styrka": 0.6}, "brasa"], "stugan": [{"typ": "storm", "styrka": 0.7}], "stationen": [{"typ": "storm", "styrka": 0.7}, {"typ": "tick", "styrka": 0.5}]}
for m in fall["moment"]:
  if m["id"] in LJUD: m["payload"]["rum"]["ljud"] = LJUD[m["id"]]

# Hur rummen skrivs i löptext (”Det finns mer att hitta på scenen”, ”Gå till scenen”)
TEXT_I = {"tornet": "på tornets nedre avsats", "lanternan": "i lanternan", "koket": "i fyrmästarbostadens kök", "stugan": "i biträdesstugan", "stationen": "på väderstationen"}
for m in fall["moment"]:
  if m["id"] in TEXT_I: m["text_i"] = TEXT_I[m["id"]]

fall["planritning"] = {
  "rum": {
    "tornet": {"pos": [0, 0, 0], "rot": 0},
    "lanternan": {"pos": [-2, 2, -8.56], "rot": 0},
    "stugan": {"pos": [4.18, 0, 1.8], "rot": -90},
  },
  "kopplingar": [
    {"fran": {"rum": "lanternan", "dorr": "dorr-ned"}, "till": {"rum": "tornet", "dorr": "dorr-upp"}, "typ": "trappa", "bredd": 1.35, "smyg": 0.12, "vilplan_uppe": 0.72, "vilplan_nere": 0.72, "steg": 10, "stil": "sten", "lopare": False},
    {"fran": {"rum": "tornet", "dorr": "dorr-stugan"}, "till": {"rum": "stugan", "dorr": "dorr"}, "typ": "dorr", "djup": 0.28, "svang_in": "stugan"},
  ],
}

ut = os.path.join(os.path.dirname(__file__), '..', '..', 'fall', 'fyren-pa-graskar.json')
json.dump(fall, open(ut, 'w'), ensure_ascii=False, indent=2)
print('skrev', os.path.normpath(ut))
