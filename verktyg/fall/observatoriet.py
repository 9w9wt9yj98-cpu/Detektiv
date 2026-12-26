# Genererar fall/klockan-i-observatoriet.json (källan för fallet – redigera här och kör om).
import json, os

T = True
def obj(id, typ, pos, **kw):
    d = {"id": id, "typ": typ, "pos": pos}; d.update(kw); return d
def ia(namn, text, fynd=None, material=None):
    d = {"namn": namn, "text": text}
    if fynd: d["ger_fynd"] = fynd
    if material: d["ger_material"] = material
    return d
K = lambda id, person, plats, fran, titel, typ="fakta", till=None, **kw: dict(
    id=id, person=person, plats=plats, fran=fran, titel=titel, typ=typ,
    **({"till": till} if till else {}), **kw
)
S = lambda text, id=None, stil=None: {k: v for k, v in {"id": id, "text": text, "stil": stil}.items() if v}

# =============================================================================
# TIDSLINJE (svensk normaltid, 14 november 1906 – stjärntid = normaltid + 3h 30m):
# Gångtider (minuter):
#   kupolen–raknekammaren 2, raknekammaren–verkstaden 1, kupolen–verkstaden 3,
#   raknekammaren–portstugan 4, verkstaden–portstugan 4, kupolen–portstugan 6,
#   portstugan–paviljongen 5, raknekammaren–paviljongen 9, verkstaden–paviljongen 9,
#   kupolen–paviljongen 11.
# Brottstid: 22.15–22.17 i kupolen (kronografen stannad 01.46 stjärntid = 22.16 normaltid).
# - Torsten Rydberg: 21.45 kupolen (pass slut 01.15 stj.) -> 21.55 portstugan -> 22.05–22.40 paviljongen (schack med Åström). OMÖJLIG.
# - Klara Almqvist: 21.50–22.05 räknekammaren (Blom) -> 22.09 portstugan -> 22.14–22.24 paviljongen (Åström) -> 22.29 portstugan. OMÖJLIG.
# - Konrad Ekström: 21.50–22.00 verkstaden (Blom) -> 22.12 portstugan -> 22.18–22.25 paviljongen (Åström).
#   Påstår verkstaden 21.50–22.15 (motsägelse mot 22.12 portstugan). 22.12 portstugan -> 22.15 kupolen kräver 6 min (bara 3 min). OMÖJLIG.
# - Erik Nyström (SKYLDIG): 21.55–22.05 räknekammaren (Klara; sedan ensam!) -> [22.15–22.17 kupolen: 2 min dit, 6 min till porten] ->
#   22.28 portstugan (Blom; 19 min oförklarade!) -> 22.45 kupolen (slår larm).
#   Påstår räknekammaren 22.05–22.40 (motsägelse mot 22.28 portstugan). MÖJLIG!
# =============================================================================

fall = {
  "id": "klockan-i-observatoriet",
  "version": 1,
  "meta": {
    "titel": "Klockan i observatoriet",
    "miljo": "Observatorium i Uppsala",
    "epok": "1900-tal",
    "brottstyp": "mord",
    "langd": "lang",
    "uppskattad_tid_min": [20, 30],
    "svarighet": 4,
    "karnmekanik": "tidslinje",
    "bimekaniker": ["dokument", "scen"],
    "twist": None,
    "kraver_rang": 0,
    "accentfarg": "#2b3e58",
    "omslag": "bilder/fall12/observatoriet.jpg",
    "mal": "Ta reda på vem som dödade professor Söderberg – och avslöja klocktricket",
    "handledning_mal": "kroppen",
  },
  "intro": {
    "rubrik": "Uppsala astronomiska observatorium. 14 november 1906.",
    "text": "En klar, kall novembernatt i Observatorieparken. Kupolens springa står öppen mot stjärnhimlen, och det stora mässingsteleskopet pekar mot norr. Men vid kvart i elva finner förste assistenten professor Henrik Söderberg död på kupolgolvet, med teleskopets avlyfta mässingsmotvikt bredvid sig.\n\nKommissarie August Strand – nio år äldre sedan urmakeriet i Gamla stan, och nu i Uppsala på universitetets begäran – kliver in i kupolen och stannar vid det höga pendeluret med mässingsskylten STJÄRNTID.\n\n”Här inne går uret tre och en halv timme före stan”, säger Strand lugnt. ”Någon har räknat med att ingen skulle kolla både papperen och minuterna. Läs dokumenten, räkna om tiden – och pröva var och en på tidslinjen.”",
    "uppdrag": "Vem dödade professor Söderberg – och hur avslöjas förfalskningen i kupolen?",
    "bild": "bilder/fall12/observatoriet.jpg",
    "berattare": "Kommissarie August Strand",
  },
  "personer": [
    {"id": "soderberg", "namn": "Prof. Henrik Söderberg", "roll": "Observatoriets föreståndare, offret", "misstankt": False, "beskrivning": "Sträng och noggrann astronom. Skrev alltid sina observationsanteckningar med svart blyerts."},
    {"id": "nystrom", "namn": "Docent Erik Nyström", "roll": "Förste assistent", "misstankt": T, "beskrivning": "Ambitiös kandidat till nästa professur. Fann kroppen kl. 22.45 och slog larm."},
    {"id": "klara", "namn": "Klara Almqvist", "roll": "Räknebiträde", "misstankt": T, "beskrivning": "Mäter astronomiska glasplåtar med mikroskop i räknekammaren. Upptäckte spåret av komet 1906-c."},
    {"id": "ekstrom", "namn": "Konrad Ekström", "roll": "Instrumentmakare", "misstankt": T, "beskrivning": "Sköter teleskopet, pendeluren och kronografen. Ligger i tvist med professorn om ett kasserat objektiv."},
    {"id": "rydberg", "namn": "Torsten Rydberg", "roll": "Amanuens", "misstankt": T, "beskrivning": "Ung doktorand som hade det tidiga observationspasset i kupolen och just nekats ett resestipendium."},
    {"id": "blom", "namn": "Oskar Blom", "roll": "Vaktmästare", "misstankt": False, "beskrivning": "Sitter i portvaktsstugan vid parkgrinden och för noggrann portlogg efter normaltid."},
    {"id": "astrom", "namn": "Folke Åström", "roll": "Kandidat, meteorolog", "misstankt": False, "beskrivning": "Tjänstgör i meteorologiska paviljongen i norra änden av parken och för väderprotokoll."},
    {"id": "hallberg", "namn": "Dr. Nils-Olof Hallberg", "roll": "Stadsläkare i Uppsala", "misstankt": False, "beskrivning": "Undersökte professorn i kupolen strax efter larmet."},
  ],
  "moment": [],
  "fynd": [],
  "slutsatser": [],
}

INNE = {"omgivning": "#ffdcb0", "omgivning_styrka": 0.56, "bas": 0.28}
BORD = {"fil": "modeller/wooden_table_02.glb", "passa": "box"}
SIDOBORD = {"fil": "modeller/side_table_tall_01.glb", "passa": "box"}
LAMPA = {"fil": "modeller/vintage_oil_lamp.glb", "passa": "skala", "skala": 0.72, "glas": ["vintage_oil_lamp_glass"]}
LYKTA = {"fil": "modeller/street_lamp_01.glb", "passa": "skala", "skala": 0.88, "lyser": ["street_lamp_01_glass"]}
STOL = {"fil": "modeller/dining_chair_02.glb", "passa": "box"}

# ---------- Rum 1: Kupolen (övervåning, y = 1.6 m) ----------
kupolen = {
  "id": "kupolen", "namn": "Kupolen", "mekanik": "scen",
  "payload": {"visning": "3d", "rum": {
    "bredd": 6.2, "djup": 6.2, "hojd": 4.0, "miljo": "inomhus",
    "vagg": "puts", "putsfarg": "#bfb49c", "panel": "#4a3320", "takfarg": "#26282e",
    "bakgrund": "#0c111a", "dimma": [7, 18, "#12161e"],
    "golv": "#5a3c22", "verklig_golv": "plankor",
    "ljus": {"omgivning": "#b8c8dc", "omgivning_styrka": 0.48, "bas": 0.24},
    "start": {"pos": [-1.2, 2.0], "titta": 24},
    "objekt": [
      obj("kupolvalv", "kupolvalv", [0, 0, 0], bredd=6.2, djup=6.2, hojd=4.0, kollision=False),
      obj("teleskop", "teleskop", [0.1, 0, -0.3], motvikt=False,
          interaktiv=ia("Refraktorteleskopet",
              "Det stora mässingsteleskopet pekar upp genom den smala kupolspringan mot norr. Kupolen är fyra meter hög med släta järnväggar – ingen kan klättra in genom springan utifrån. På motviktsstången gapar den nedre haken tom.",
              "f-kupolspringan")),
      obj("kroppen", "taeckt", [-1.6, 0, -1.5], rot=55, farg="#4c4a46",
          interaktiv=ia("Professor Henrik Söderberg",
              "Professorn ligger på plankgolvet vid teleskopets fot, täckt av stadsläkarens filt. I bröstfickan sitter hans välvässade svarta blyertspenna kvar. Bredvid kroppen ligger dr. Hallbergs utlåtande.",
              "f-kroppen", ["dok-lakare"])),
      obj("motvikt", "motvikt", [-0.9, 0, -0.95], blod=True,
          interaktiv=ia("Mässingsmotvikten",
              "Teleskopets tunga mässingsmotvikt ligger på golvet med en mörk blodrand längs den nedre kanten. Den har lyfts av rakt från urverkets stång – samma motvikt som driver kupolens kronograf.",
              "f-motvikt")),
      obj("stjarnur", "stjarnur", [1.95, 0, -2.92], tid=[1, 46],
          interaktiv=ia("Stjärnuret",
              "Observatoriets höga precisionspendelur i mahogny. En mässingsskylt under tavlan lyder ”STJÄRNTID”. Urverket tickar jämnt – det är kopplat med koppartråd till kronografen bredvid.",
              "f-stjarnur")),
      obj("kronbord", "bord", [1.95, 0, -0.5], storlek=[1.05, 0.76, 0.62], modell=BORD),
      obj("kronograf", "kronograf", [1.95, 0.76, -0.5], rot=-90,
          interaktiv=ia("Kronografen",
              "Kronografens papperstrumma har stannat. Bläckstiftet har sjunkit ner i papperet och lämnat en tung svart bläckfläck rakt på sekundstrecket 01.46 stjärntid. Du tar av en avskrift av remsan.",
              "f-kronograf", ["dok-kronograf"])),
      obj("pulpet", "pulpet", [-2.65, 0, 0.55], rot=90,
          interaktiv=ia("Observationsjournalen",
              "Kupolens inbundna observationsjournal ligger uppslagen på pulpeten. De första raderna för kvällen är skrivna med svart blyerts – men den sista raden, kl. 02.10, lyser i tunn blågrön bläckskrift.",
              material=["dok-journal"])),
      obj("instruktion", "tavelkarta", [-3.09, 1.68, -0.65], rot=90, storlek=[0.78, 0.96], textstorlek=18,
          text="UPPSALA OBSERVATORIUM\nUR- OCH KRONOGRAFINSTRUKTION\n\n§ 3. Stjärnuret (14 nov 1906):\n+3 t. 30 m. före normaltid.\n\n§ 5. Motvikt avlyft ->\nkronografen stannar genast.",
          interaktiv=ia("Ur- och kronografinstruktionen",
              "En inramad tryckt instruktion bredvid pulpeten förklarar skillnaden mellan normaltid och stjärntid samt hur kronografen drivs av teleskopets motvikt.",
              material=["dok-instruktion"])),
      obj("hallberg", "person", [-2.1, 0, -0.25], rot=110, rock="#202226", byxor="#1c1e22", slips="#d8d4c8", har="#a8a49c", glasogon=True, skagg=True, seed=41,
          interaktiv=ia("Dr. Nils-Olof Hallberg",
              "Stadsläkaren knäpper sin svarta väska. ”Ett enda våldsamt slag i bakhuvudet med den tunga motvikten. Döden var ögonblicklig, och ingen faller baklänges och slår av sig nacken mot en rund mässingsvikt. Kroppstemperaturen säger mellan kvart i tio och kvart i elva normaltid.”",
              "f-lakare")),
      obj("bokbord", "bord", [2.15, 0, 1.75], storlek=[0.85, 0.76, 0.6], modell=SIDOBORD),
      obj("lampa", "oljelampa", [2.35, 0.76, 1.6], ljus=True, styrka=2.3, modell=LAMPA),
      obj("bok", "anteckningsbok", [1.95, 0.76, 1.85], funktion="anteckningsbok", interaktiv={"namn": "Anteckningsboken"}),
      obj("l1", "vagglampa", [-3.08, 2.25, 1.85], rot=90, styrka=1.2, rackvidd=6),
      obj("l2", "vagglampa", [3.08, 2.25, -1.75], rot=-90, styrka=1.1, rackvidd=6),
      obj("trappdorr", "dorr", [0, 0, 3.09], rot=180, gar_till="raknekammaren",
          interaktiv=ia("Nedför kupoltrappan", "Den smala trätrappan ner till räknekammaren – den enda vägen in i kupolen.")),
    ],
  }},
}

# ---------- Rum 2: Räknekammaren (bottenvåning, y = 0.0 m) ----------
raknekammaren = {
  "id": "raknekammaren", "namn": "Räknekammaren", "mekanik": "scen",
  "last_upp_av": ["f-motvikt"],
  "last_text": "Strand: ”Undersök mordvapnet vid kroppen först innan du går ned i huset.”",
  "payload": {"visning": "3d", "rum": {
    "bredd": 7.0, "djup": 6.0, "hojd": 3.2, "miljo": "inomhus",
    "tapet": {"grund": "#c8be9e", "monster": "#b8ae8e"}, "panel": "#4a301c",
    "bakgrund": "#140e08", "dimma": [7, 18, "#18110a"],
    "golv": "#5a3d24", "verklig_golv": "fiskben",
    "ljus": INNE,
    "start": {"pos": [0.0, -1.85], "titta": 180},
    "objekt": [
      obj("matta", "matta", [0, 0, 0], storlek=[3.2, 2.4], kollision=False),
      obj("soderbergbord", "bord", [-2.05, 0, -1.45], storlek=[1.5, 0.76, 0.75], modell=BORD),
      obj("kva_brev", "papper", [-2.35, 0.76, -1.5],
          interaktiv=ia("Söderbergs låsta skrivbordslåda",
              "Strand har låst upp professorns skrivbordslåda med nyckeln ur den dödes västficka. Längst upp ligger ett handskrivet utkast till Kungl. Vetenskapsakademien – undertecknat i kväll.",
              "f-kva", ["dok-kva"])),
      obj("skiss", "papper", [-1.7, 0.76, -1.35], antal=2,
          interaktiv=ia("Strands skiss över gångtiderna",
              "Kommissarie Strand har gått sträckorna med fickur tillsammans med vaktmästaren: kupolen–räknekammaren 2 minuter, räknekammaren–verkstaden 1, kupolen–verkstaden 3, räknekammaren–portvaktsstugan 4, verkstaden–portvaktsstugan 4, kupolen–portvaktsstugan 6, portvaktsstugan–paviljongen 5, räknekammaren–paviljongen 9, verkstaden–paviljongen 9 och kupolen–paviljongen 11. Tidslinjen är nu redo i anteckningsboken.",
              "f-gangtider")),
      obj("nystrombord", "bord", [2.05, 0, -1.5], storlek=[1.35, 0.76, 0.7], modell=BORD),
      obj("avhandling", "papper", [1.8, 0.76, -1.5],
          interaktiv=ia("Docent Nyströms korrektur",
              "På förste assistentens bord ligger korrekturarken till hans berömda avhandling om 1905 års kometbana, med färska marginalanteckningar i säreget blågrönt anilinbläck.",
              "f-avhandling", ["dok-avhandling"])),
      obj("penna", "skrivdon", [2.35, 0.76, -1.55],
          interaktiv=ia("Det blågröna bläckhornet",
              "Bredvid korrekturen står ett bläckhorn med importerat blågrönt anilinbläck och en reservoarpenna med guldspets märkt ”E.N.”. Ingen annan på observatoriet använder sådant bläck.",
              "f-blagront-horn")),
      obj("klarabord", "bord", [-2.05, 0, 1.45], storlek=[1.35, 0.76, 0.7], modell=BORD),
      obj("mikroskop", "mikroskop", [-2.35, 0.76, 1.42],
          interaktiv=ia("Plåtmätmikroskopet och plåt 47",
              "Under mässingsmikroskopet ligger glasplåt nr 47 – en knivskarp kometstrimma i glasemulsionen. Plåten är hel och orörd; mordet handlade inte om att förstöra plåten.",
              "f-plat47")),
      obj("klara_brev", "papper", [-1.72, 0.76, 1.52],
          interaktiv=ia("Klaras utkast till rektor",
              "Intill mikroskopet ligger ett vikt brevutkast i Klara Almqvists prydliga handstil, ställt till universitetets rektor.",
              "f-klara-motiv", ["dok-klara-brev"])),
      obj("nystrom", "person", [1.35, 0, -0.45], rot=-135, rock="#242834", byxor="#1e2028", slips="#6a2824", har="#4a3828", glasogon=True, seed=42,
          interaktiv=ia("Docent Erik Nyström",
              "Nyström håller armarna i kors och ser sammanbiten ut. ”En ofattbar tragedi. Jag satt här vid mitt bord och läste korrektur från fem över tio ända till tjugo i elva. När jag slutligen gick upp i kupolen kvart i elva låg han där. Men titta i journalen – professorn skrev ju själv 02.10 stjärntid att moln drog in, alltså levde han ännu kl. 22.40!”",
              material=["dok-nystrom", "k-nystrom-pastar"])),
      obj("klara", "person", [-1.1, 0, 0.85], rot=60, kon="k", rock="#2a3a4a", har="#5c3c24", seed=43,
          interaktiv=ia("Klara Almqvist",
              "Klara rättar till sin penna. ”Ja, jag var bitter över komet 1906-c – jag hittade den på plåt 47, inte professorn. Docent Nyström kom in hit fem i tio och satt vid sitt bord när jag gick ut fem över tio. Jag gick över parken till meteorologiska paviljongen och jämförde refraktionstabellen med kandidat Åström mellan 22.14 och 22.24. När jag gick var docenten ensam kvar här nere vid kupoltrappan.”",
              "f-klara-nystrom", ["k-nystrom-rak", "k-klara-pastar"])),
      obj("bokhylla", "bokhylla", [-3.22, 0, 0.0], rot=90, storlek=[1.5, 2.2]),
      obj("normalur", "vaggur", [3.48, 2.0, -1.5], rot=-90, tid=[23, 5],
          interaktiv=ia("Normaluret",
              "Vägguret i räknekammaren går efter svensk normaltid (telegraferad från Stockholm varje måndag). Under urtavlan står det: ”NORMAL-TID”.")),
      obj("lampa1", "oljelampa", [-2.55, 0.76, -1.65], ljus=True, styrka=2.2, modell=LAMPA),
      obj("lampa2", "oljelampa", [2.5, 0.76, -1.65], ljus=True, styrka=1.8, modell=LAMPA),
      obj("kanna", "kaffekanna", [-1.55, 0.76, 1.28]),
      obj("kopp", "kaffekopp", [-1.42, 0.76, 1.5]),
      obj("bok", "anteckningsbok", [-1.95, 0.76, 1.25], funktion="anteckningsbok", interaktiv={"namn": "Anteckningsboken"}),
      obj("kupoldorr", "dorr", [0, 0, -2.99], rot=0, gar_till="kupolen",
          interaktiv=ia("Uppför kupoltrappan", "Uppför trätrappan till observatoriets kupol.")),
      obj("verkdorr", "dorr", [3.49, 0, 0.4], rot=-90, gar_till="verkstaden",
          interaktiv=ia("Till instrumentverkstaden", "Dörren in till instrumentmakare Ekströms verkstad.")),
      obj("portdorr", "dorr", [0, 0, 2.99], rot=180, gar_till="portstugan",
          interaktiv=ia("Ut mot portvaktsstugan", "Ytterdörren ut i Observatorieparken och grinden vid portvaktsstugan.")),
    ],
  }},
}

# ---------- Rum 3: Instrumentverkstaden (bottenvåning, öster om räknekammaren) ----------
verkstaden = {
  "id": "verkstaden", "namn": "Instrumentverkstaden", "mekanik": "scen",
  "last_upp_av": ["f-motvikt"],
  "last_text": "Strand: ”Undersök mordvapnet vid kroppen först innan du går ned i huset.”",
  "payload": {"visning": "3d", "rum": {
    "bredd": 5.2, "djup": 4.8, "hojd": 3.0, "miljo": "inomhus",
    "vagg": "trapanel", "panelfarg": "#6a523c", "panel": False,
    "bakgrund": "#140e08", "dimma": [6, 15, "#18110a"],
    "golv": "#4f3a26", "verklig_golv": "plankor",
    "ljus": INNE,
    "start": {"pos": [-1.4, 0.0], "titta": -90},
    "objekt": [
      obj("arbetsbank", "bord", [0.65, 0, -1.65], storlek=[2.1, 0.82, 0.75], modell=BORD),
      obj("svarv", "svarv", [0.25, 0.82, -1.65],
          interaktiv=ia("Urmakarsvarven",
              "En tung precisionssvarv med ett halvsvarvat mässingsrör i chucken och färska spån på bänken. En oljedränkt trasa ligger bredvid – vanlig maskinolja, inget blod.",
              "f-svarv")),
      obj("kvitto", "papper", [1.35, 0.82, -1.6],
          interaktiv=ia("Söderbergs kassationsbesked",
              "Ett skarpt formulerat brev från professor Söderberg ligger vikt bredvid svarven. Han underkänner Ekströms nya objektiv och vägrar betala 1 400 kronor.",
              "f-ekstrom-motiv", ["dok-ekstrom-kvitto"])),
      obj("hylla", "hylla", [2.28, 0, 0.35], rot=-90, storlek=[1.5, 2.1]),
      obj("kamin", "kamin", [-1.85, 0, -1.8], hojd=3.0, lyser=True, styrka=1.2),
      obj("ekstrom", "person", [0.85, 0, 0.45], rot=-135, rock="#3c342a", byxor="#2c2824", har="#969288", skagg=True, seed=44,
          interaktiv=ia("Konrad Ekström",
              "Instrumentmakaren torkar olja av knogarna och ser butter ut. ”Ja, vi grälade om objektivet – 1 400 kronor är en förmögenhet! Men jag rörde aldrig gubben. Jag stod här vid svarven från tio i tio ända till ungefär kvart över tio – jag har ingen klocka vid svarven – och först efter det gick jag bort till paviljongen för att hämta en sprucken termometer.”",
              material=["k-ekstrom-pastar"])),
      obj("fonster", "dagfonster", [0.2, 0, 2.39], rot=180, natt=True),
      obj("l1", "vagglampa", [0.65, 2.1, -2.38], styrka=1.5, rackvidd=6),
      obj("l2", "vagglampa", [-2.58, 2.0, 1.35], rot=90, styrka=1.1, rackvidd=5),
      obj("bok", "anteckningsbok", [1.05, 0.82, -1.45], funktion="anteckningsbok", interaktiv={"namn": "Anteckningsboken"}),
      obj("rakdorr", "dorr", [-2.59, 0, 0.0], rot=90, gar_till="raknekammaren",
          interaktiv=ia("Till räknekammaren", "Tillbaka in i räknekammaren.")),
    ],
  }},
}

# ---------- Rum 4: Portvaktsstugan / Observatorieparken (utomhus i månsken & snöfall) ----------
portstugan = {
  "id": "portstugan", "namn": "Portvaktsstugan", "mekanik": "scen",
  "last_upp_av": ["f-motvikt"],
  "last_text": "Strand: ”Undersök mordvapnet vid kroppen först innan du går ned i huset.”",
  "payload": {"visning": "3d", "rum": {
    "bredd": 9.0, "djup": 7.0, "hojd": 5.0, "miljo": "inomhus",
    "vagg": "fasad", "fasadfarg": "#b8ab8e", "tak": False, "panel": False, "sno": 420,
    "bakgrund": "#0b111c", "dimma": [9, 26, "#121824"],
    "golv": {"typ": "sno"},
    "ljus": {"omgivning": "#92aad0", "omgivning_styrka": 0.56, "bas": 0.26},
    "start": {"pos": [0.0, -2.1], "titta": 180},
    "objekt": [
      obj("lykta1", "gaslykta", [-2.4, 0, -1.2], styrka=1.8, modell=LYKTA),
      obj("lykta2", "gaslykta", [2.9, 0, 1.4], styrka=1.5, modell=LYKTA),
      obj("portbord", "bord", [-2.75, 0, 0.6], storlek=[1.1, 0.76, 0.65], modell=BORD),
      obj("portlogg", "liggare", [-2.75, 0.76, 0.6], farg="#2a2018",
          interaktiv=ia("Vaktmästarens portlogg",
              "Oskar Bloms portlogg, förd med bläck efter portstugans normalur: 21.55 Rydberg ut mot norra stigen · 22.09 Fröken Almqvist ut mot paviljongen · 22.12 Ekström ut genom grinden (åter 22.30) · 22.28 Docent Nyström framme vid stugan, frågar när telegrafbudet stänger · 22.29 Fröken Almqvist in från parken.",
              "f-portlogg", ["dok-portlogg", "k-rydberg-port", "k-klara-port1", "k-klara-port2", "k-ekstrom-port1", "k-nystrom-port"])),
      obj("bok", "anteckningsbok", [-2.42, 0.76, 0.75], funktion="anteckningsbok", interaktiv={"namn": "Anteckningsboken"}),
      obj("blom", "person", [-1.5, 0, 0.85], rot=65, rock="#2e3438", byxor="#222628", hatt="mossa", hattfarg="#222628", har="#a8a49c", skagg=True, seed=45,
          interaktiv=ia("Vaktmästare Oskar Blom",
              "Vaktmästaren lutar sig mot lyktstolpen med sin mässingsklocka i fickan. ”Jag håller koll på varje själ som passerar grinden, efter svensk normaltid. Klockan 21.50 bar jag in te till fröken Almqvist i räknekammaren och såg Ekström stå vid svarven till tio. 22.05 hämtade jag brickan hos fröken Almqvist – då satt docenten där också. 22.28 kom docent Nyström hit ut, märkbart uppjagad, och ville veta om kvällens telegrafbud redan hade stängt så inget kunde skickas före morgonen. Och kvart i elva skrek han från kupoltrappan att professorn var död.”",
              "f-blom", ["k-klara-rak1", "k-ekstrom-verk1", "k-nystrom-fynd"])),
      obj("rydberg", "person", [1.9, 0, -0.55], rot=-55, rock="#36322c", byxor="#262420", har="#8a683a", seed=46,
          interaktiv=ia("Amanuens Torsten Rydberg",
              "Rydberg fryser i sin tunna rock. ”Ja, professorn strök mitt resestipendium i går – men inte slår jag ihjäl honom för det! Jag avslutade mitt pass i kupolen 01.15 stjärntid, alltså kvart i tio normaltid, gick ut förbi porten och satt i meteorologiska paviljongen och spelade schack med Åström från 22.05 till 22.40.”",
              "f-rydberg-motiv", ["k-rydberg-pass", "k-rydberg-pastar"])),
      obj("astrom", "person", [1.35, 0, 1.45], rot=-135, rock="#344038", byxor="#262c28", hatt="hatt", hattfarg="#282c28", har="#5a442e", seed=47,
          interaktiv=ia("Kandidat Folke Åström",
              "Meteorologen bläddrar i sin väderbok. ”Jag gick just hit från paviljongen när jag hörde uppståndelsen. Hela kvällen har varit molnfri – noll åttondelar moln mellan nio och elva! Och jag hade fullt hus i paviljongen: Rydberg kom 22.05 och spelade schack med mig till 22.40. Fröken Almqvist kom in 22.14 och satt och jämförde refraktionstabellen till 22.24. Och Ekström kom förbi 22.18–22.25 för att hämta en sprucken kvicksilvertermometer.”",
              "f-astrom-vader", ["k-rydberg-pav", "k-klara-pav", "k-ekstrom-pav"])),
      obj("husdorr", "dorr", [0, 0, -3.49], rot=0, gar_till="raknekammaren",
          interaktiv=ia("In i observatoriet", "In genom huvudentrén till räknekammaren.")),
    ],
  }},
}

# ---------- Mekanik 1: Dokumenten ----------
dokument = {
  "id": "dokumenten", "namn": "Dokumenten", "mekanik": "dokument",
  "payload": {
    "visning": "dokument",
    "kort_instruktion": "Granska dokumenten och avslöja klocktricket och förfalskningen i journalen.",
    "instruktion": "Läs noga och jämför stjärntid med normaltid. Tryck på två stycken – eller ett stycke och ett fynd – som motsäger varandra eller tillsammans avslöjar ett viktigt samband, och tryck Invänd! Fel kostar ingenting.",
    "fel_text": "De två kan mycket väl stämma samtidigt. Titta på stjärntiden (+3 t. 30 m.), kronografens stopp, bläcket och vädret.",
    "fynd_valbara": [
      "f-motvikt", "f-kronograf-stopp", "f-omrakning", "f-brottstid",
      "f-forfalskad-rad", "f-blagront-horn", "f-astrom-vader", "f-kva", "f-portlogg",
    ],
    "dokument": [
      {"id": "dok-instruktion", "titel": "Ur- och kronografinstruktion", "underrubrik": "Uppsala observatorium (tryck)", "stil": "tryck", "stycken": [
        S("§ 3. Stjärnuret i kupolen går efter lokal stjärntid. Den 14 november 1906 ligger stjärntiden exakt 3 timmar och 30 minuter före svensk normaltid (22.00 normaltid = 01.30 stjärntid).", "i-stjarntid"),
        S("§ 5. Kronografens papperstrumma drives av teleskopets nedre mässingsmotvikt och stämplar varje sekund från stjärnuret. Lyftes motvikten av stannar trumman omedelbart och bläckstiftet lämnar en tung fläck vid exakt det klockslaget.", "i-kronograf"),
        S("§ 8. Alla anteckningar i kupolens observationsjournal införas i stjärntid och med blyerts, eftersom bläck tjocknar i kupolkylan.", "i-journal"),
      ]},
      {"id": "dok-kronograf", "titel": "Kronografens pappersremsa", "underrubrik": "Kupolen, 14 november 1906", "stil": "maskin", "stycken": [
        S("Tidsmarkeringar i stjärntid (utdrag): 01.15 (passbyte) · 01.30 · 01.38 · 01.44 · 01.46 [trumman tvärstannad – tung svart bläckfläck på sekundstrecket 01.46].", "kr-stopp"),
        S("(Inga markeringar eller nya streck efter 01.46 stjärntid.)"),
      ]},
      {"id": "dok-journal", "titel": "Kupolens observationsjournal", "underrubrik": "Natten den 14 november 1906", "stil": "logg", "stycken": [
        S("01.15  Pass avslutat, plåt 46 inlämnad. Prof. Söderberg övertar.  – T.R.", "j-rydberg", "blyerts"),
        S("01.30  Komet 1906-c återfunnen (jfr plåt 47), klar sikt.  – H.S.", "j-soderberg", "blyerts"),
        S("02.10  Moln drar in, avslutar passet.  – H.S.   [skrivet med blågrönt bläck i framåtlutad stil]", "j-falsk", "blacke"),
      ]},
      {"id": "dok-lakare", "titel": "Stadsläkare Hallbergs utlåtande", "underrubrik": "14 november 1906, kl. 23.00", "stil": "hand", "stycken": [
        S("Ett enda våldsamt slag bakifrån i bakhuvudet med den tunga mässingsmotvikten. Döden inträdde ögonblickligen – ingen olycka.", "la-slag"),
        S("Kroppens temperatur visar att döden inträffade mellan kl. 21.45 och 22.45 svensk normaltid.", "la-tid"),
      ]},
      {"id": "dok-kva", "titel": "Söderbergs utkast till Vetenskapsakademien", "underrubrik": "Ur den låsta skrivbordslådan, 14 nov", "stil": "hand", "stycken": [
        S("Jag nödgas anmäla att docent Nyströms avhandling om 1905 års kometbana bygger på uppdiktade mätvärden: två anförda jämförelsestjärnor stod under Uppsalas horisont den angivna natten.", "kv-fusk"),
        S("Jag har i afton underrättat docenten om att jag sänder in handlingarna med morgonposten jämte vår nya kometupptäckt (plåt 47).", "kv-post"),
      ]},
      {"id": "dok-avhandling", "titel": "Docent Nyströms korrektur", "underrubrik": "Särtryck med marginalanteckningar", "stil": "tryck", "stycken": [
        S("Tabell IV, 18 mars 1905: mätning av β Orionis kl. 11.40 stjärntid vid 14° höjd (en stjärna som den natten sedan länge gått ned bakom Uppsalas horisont).", "av-horisont"),
        S("I marginalen står färska rättelser i framåtlutad stil med blågrönt anilinbläck – exakt samma nyans som Nyströms reservoarpenna på bordet.", "av-penna"),
      ]},
      {"id": "dok-nystrom", "titel": "Docent Nyströms förklaring", "underrubrik": "Upptagen av kommissarie Strand", "stil": "hand", "stycken": [
        S("Jag satt ensam i räknekammaren från 22.05 till 22.40 och läste korrektur, och gick upp i kupolen först 22.45.", "ny-alibi"),
        S("Professorn levde ännu kl. 22.40 – det står ju i hans egen journal, 02.10 stjärntid, att moln drog in och att han avslutade passet!", "ny-moln"),
      ]},
      {"id": "dok-portlogg", "titel": "Vaktmästare Bloms portlogg", "underrubrik": "14 november 1906 (svensk normaltid)", "stil": "logg", "stycken": [
        S("21.55  Amanuens Rydberg ut mot norra stigen.", "pl-rydberg"),
        S("22.09  Fröken Almqvist ut mot paviljongen. (Åter 22.29.)", "pl-klara"),
        S("22.12  Instrumentmakare Ekström ut genom grinden. (Åter 22.30.)", "pl-ekstrom"),
        S("22.28  Docent Nyström framme vid stugan, frågar när telegrafbudet stänger.", "pl-nystrom"),
      ]},
      {"id": "dok-klara-brev", "titel": "Klara Almqvists brevutkast", "underrubrik": "Oavsänt, till universitetets rektor", "stil": "hand", "stycken": [
        S("Jag mätte och fann spåret av komet 1906-c på plåt 47. Professor Söderberg ämnar likväl utelämna mitt namn ur kungörelsen. Jag begär rättelse.", "kl-komet"),
      ]},
      {"id": "dok-ekstrom-kvitto", "titel": "Söderbergs kassationsbesked", "underrubrik": "Till instrumentmakare Ekström", "stil": "hand", "stycken": [
        S("Det nya objektivet från verkstaden är behäftat med slipfel och kan ej godkännas. Kostnaden om 1 400 kr stannar på tillverkaren.", "ek-objektiv"),
      ]},
      {"id": "dok-nystrom2", "titel": "Nyström, konfronterad med bläcket", "underrubrik": "Följdfråga av kommissarie Strand", "stil": "hand", "kraver": ["f-blagront-black"], "stycken": [
        S("Blågrönt bläck? Professorn måste ha lånat min penna nere i räknekammaren innan han skrev den sista raden kl. 22.40.", "ny-penna"),
      ]},
    ],
    "motsagelser": [
      {"id": "m-stopptid", "par": [["i-kronograf", "kr-stopp"], ["kr-stopp", "f-motvikt"], ["i-kronograf", "f-motvikt"]],
       "ger_fynd": "f-kronograf-stopp",
       "text": "Kronografen drivs av teleskopets motvikt och stannar genast om den lyfts av. Bläckfläcken på 01.46 stjärntid visar exakt när motvikten lyftes av som mordvapen."},
      {"id": "m-stjarntid", "par": [["i-stjarntid", "kr-stopp"], ["i-stjarntid", "f-kronograf-stopp"]],
       "ger_fynd": "f-omrakning",
       "text": "Stjärntiden ligger 3 timmar och 30 minuter före normaltid. 01.46 stjärntid minus 3 t. 30 m. är exakt 22.16 svensk normaltid – mitt i läkarens intervall."},
      {"id": "m-falsk-rad", "par": [["j-falsk", "kr-stopp"], ["j-falsk", "f-brottstid"], ["j-falsk", "f-omrakning"], ["j-falsk", "f-astrom-vader"], ["j-falsk", "i-journal"]],
       "ger_fynd": "f-forfalskad-rad",
       "text": "Journalraden ”02.10 Moln drar in – H.S.” motsvarar 22.40 normaltid och är skriven med bläck trots blyertsregeln och molnfri himmel. Söderberg var redan död sedan 22.16 – raden är förfalskad."},
      {"id": "m-black", "par": [["j-falsk", "av-penna"], ["j-falsk", "f-blagront-horn"], ["f-forfalskad-rad", "av-penna"], ["f-forfalskad-rad", "f-blagront-horn"]],
       "ger_fynd": "f-blagront-black",
       "text": "Den förfalskade 02.10-raden i kupolens journal är skriven med samma blågröna anilinbläck som sitter i Nyströms korrektur och reservoarpenna."},
      {"id": "m-nystrom-moln", "par": [["ny-moln", "f-forfalskad-rad"], ["ny-moln", "f-brottstid"], ["ny-moln", "kr-stopp"], ["ny-moln", "f-astrom-vader"], ["ny-moln", "f-kronograf-stopp"]],
       "ger_fynd": "f-nystrom-forsvar",
       "text": "Nyström stöder sig på den förfalskade 02.10-raden för att påstå att professorn levde kl. 22.40 – men professorn dödades kl. 22.16 och himlen var molnfri."},
      {"id": "m-lanad-penna", "kravs": False, "par": [["ny-penna", "f-brottstid"], ["ny-penna", "f-forfalskad-rad"], ["ny-penna", "i-journal"], ["ny-penna", "kr-stopp"], ["ny-penna", "av-penna"], ["ny-penna", "f-astrom-vader"]],
       "ger_fynd": "f-nystrom-logn-penna",
       "text": "En död man lånar ingen penna – Söderberg dog 22.16 med sin egen blyertspenna kvar i bröstfickan, och raden har dessutom Nyströms egen framåtlutade stil."},
      {"id": "m-nystrom-port", "kravs": False, "par": [["ny-alibi", "pl-nystrom"], ["ny-alibi", "f-portlogg"]],
       "ger_fynd": "f-nystrom-ljog",
       "text": "Nyström säger att han satt ensam i räknekammaren från 22.05 till 22.40 – men vaktmästarens portlogg visar att han stod ute vid portvaktsstugan kl. 22.28."},
    ],
  },
}

# ---------- Mekanik 2: Tidslinjen ----------
tidslinje = {
  "id": "tidslinjen", "namn": "Tidslinjen", "mekanik": "tidslinje",
  "last_upp_av": ["f-gangtider"],
  "last_text": "Utan gångtider går det inte att pröva alibina. Hämta Strands skiss på professorns bord i räknekammaren.",
  "payload": {
    "kort_instruktion": "Lägg tidskorten i normaltid på rätt person och pröva var och en mot brottstiden.",
    "instruktion": "Alla tider här står i svensk normaltid. Tryck på ett tidskort och sedan ”Lägg här” hos rätt person. Rött = omöjligt, gult = oförklarad lucka. Fastställ först brottstiden via Dokumenten och Slutsatser, pröva sedan varje misstänkt mot brottstiden i kupolen.",
    "fran": "21.45", "till": "22.50", "lucka_min": 15,
    "personer": ["nystrom", "klara", "ekstrom", "rydberg"],
    "platser": {
      "kupolen": "kupolen",
      "raknekammaren": "räknekammaren",
      "verkstaden": "verkstaden",
      "portstugan": "portvaktsstugan",
      "paviljongen": "paviljongen",
    },
    "gangtider": [
      ["kupolen", "raknekammaren", 2],
      ["raknekammaren", "verkstaden", 1],
      ["kupolen", "verkstaden", 3],
      ["raknekammaren", "portstugan", 4],
      ["verkstaden", "portstugan", 4],
      ["kupolen", "portstugan", 6],
      ["portstugan", "paviljongen", 5],
      ["raknekammaren", "paviljongen", 9],
      ["verkstaden", "paviljongen", 9],
      ["kupolen", "paviljongen", 11],
    ],
    "kort": [
      K("k-rydberg-pass", "rydberg", "kupolen", "21.45", "Lämnar kupolen (01.15 stj.)", kalla="observationsjournalen", text="Avslutade passet 01.15 stjärntid = 21.45 normaltid."),
      K("k-rydberg-port", "rydberg", "portstugan", "21.55", "Ut genom grinden", kalla="portvaktsloggen", text="Gick förbi portvaktsstugan 21.55."),
      K("k-rydberg-pav", "rydberg", "paviljongen", "22.05", "Schack med Åström", till="22.40", kalla="kandidat Åström", text="Spelade schack i paviljongen 22.05–22.40."),
      K("k-rydberg-pastar", "rydberg", "paviljongen", "22.05", "”Schack i paviljongen”", typ="pastaende", till="22.40", kalla="Rydberg själv", text="Rydberg: hos Åström 22.05–22.40."),

      K("k-klara-rak1", "klara", "raknekammaren", "21.50", "Vid mikroskopet", till="22.05", kalla="vaktmästare Blom", text="Blom bar in te 21.50 och hämtade brickan 22.05."),
      K("k-klara-port1", "klara", "portstugan", "22.09", "Ut mot paviljongen", kalla="portvaktsloggen", text="Passerade grinden norrut 22.09."),
      K("k-klara-pav", "klara", "paviljongen", "22.14", "Refraktionstabellen", till="22.24", kalla="kandidat Åström", text="Gick igenom tabellen med Åström 22.14–22.24."),
      K("k-klara-port2", "klara", "portstugan", "22.29", "Tillbaka från parken", kalla="portvaktsloggen", text="Kom tillbaka genom grinden 22.29."),
      K("k-klara-pastar", "klara", "paviljongen", "22.14", "”Hos Åström med tabellen”", typ="pastaende", till="22.24", kalla="Klara själv", text="Klara: i paviljongen 22.14–22.24."),

      K("k-ekstrom-verk1", "ekstrom", "verkstaden", "21.50", "Vid svarven", till="22.00", kalla="vaktmästare Blom", text="Blom såg honom arbeta vid svarven till 22.00."),
      K("k-ekstrom-pastar", "ekstrom", "verkstaden", "21.50", "”Vid svarven till 22.15”", typ="pastaende", till="22.15", kalla="Ekström själv", text="Ekström påstår att han stannade till kvart över tio."),
      K("k-ekstrom-port1", "ekstrom", "portstugan", "22.12", "Ut genom grinden", kalla="portvaktsloggen", text="Blom loggade Ekström vid grinden redan 22.12."),
      K("k-ekstrom-pav", "ekstrom", "paviljongen", "22.18", "Hämtar termometer", till="22.25", kalla="kandidat Åström", text="Hämtade sprucken termometer hos Åström 22.18–22.25."),

      K("k-nystrom-rak", "nystrom", "raknekammaren", "21.55", "Läser korrektur", till="22.05", kalla="Klara Almqvist", text="Satt i räknekammaren tills Klara gick 22.05 – sedan ensam."),
      K("k-nystrom-pastar", "nystrom", "raknekammaren", "22.05", "”Ensam vid bordet till 22.40”", typ="pastaende", till="22.40", kalla="Nyström själv", text="Nyström påstår att han aldrig lämnade räknekammaren före 22.40."),
      K("k-nystrom-port", "nystrom", "portstugan", "22.28", "Frågar om telegrafbudet", kalla="portvaktsloggen", text="Blom loggade Nyström vid portstugan 22.28."),
      K("k-nystrom-fynd", "nystrom", "kupolen", "22.45", "Slår larm från kupolen", kalla="vaktmästare Blom", text="Ropade från kupoltrappan 22.45 att professorn var död."),
    ],
    "brott": {
      "plats": "kupolen", "fran": "22.15", "till": "22.17",
      "kraver": ["f-brottstid"],
      "fraga": "i kupolen",
      "text": "I kupolen – om det var den här personen",
    },
    "konflikter": [
      {"id": "m-ekstrom", "kraver": ["k-ekstrom-pastar", "k-ekstrom-port1"], "ger_fynd": "f-ekstrom-ljog",
       "text": "Ekström säger att han stod i verkstaden till 22.15 – men portloggen visar att han gick ut genom grinden redan 22.12."},
      {"id": "m-nystrom", "kraver": ["k-nystrom-pastar", "k-nystrom-port"], "ger_fynd": "f-nystrom-ljog",
       "text": "Nyström påstår att han satt i räknekammaren ända till 22.40 – men 22.28 stod han ute vid portvaktsstugan."},
    ],
    "prov": [
      {"id": "p-rydberg", "person": "rydberg", "vantat": "omojlig", "kraver": ["k-rydberg-pav", "f-brottstid"], "ger_fynd": "f-rydberg-omojlig",
       "text_omojlig": "Rydberg spelade schack med Åström i paviljongen 22.05–22.40. Han kan inte ha varit i kupolen 22.16."},
      {"id": "p-klara", "person": "klara", "vantat": "omojlig", "kraver": ["k-klara-pav", "f-brottstid"], "ger_fynd": "f-klara-omojlig",
       "text_omojlig": "Klara gick igenom refraktionstabellen med Åström i paviljongen 22.14–22.24. Hon kan inte ha varit i kupolen 22.16."},
      {"id": "p-ekstrom", "person": "ekstrom", "vantat": "omojlig", "kraver": ["k-ekstrom-port1", "k-ekstrom-pav", "f-brottstid"], "ger_fynd": "f-ekstrom-omojlig",
       "text_omojlig": "Ekström stod vid portstugan 22.12 (6 min till kupolen = tidigast 22.18) och i paviljongen 22.18 (11 min från kupolen). Han hann inte."},
      {"id": "p-nystrom", "person": "nystrom", "vantat": "mojlig", "kraver": ["k-nystrom-rak", "k-nystrom-port", "f-brottstid"], "ger_fynd": "f-nystrom-hinner",
       "text_mojlig": "Räknekammaren 22.05 → trappan 2 min → kupolen 22.16 → portstugan 6 min → 22.28. Det går ihop, med god marginal."},
    ],
  },
}

fall["moment"] = [kupolen, raknekammaren, verkstaden, portstugan, dokument, tidslinje]

# ---------- Fynd ----------
fall["fynd"] = [
  {"id": "f-kroppen", "titel": "Professor Söderberg", "typ": "nyckel", "text": "Professorn hittades död vid teleskopets fot med sin svarta blyertspenna kvar i bröstfickan."},
  {"id": "f-motvikt", "titel": "Mässingsmotvikten", "typ": "nyckel", "text": "Teleskopets avlyfta mässingsmotvikt ligger på golvet med blod på kanten. Samma motvikt driver kronografen."},
  {"id": "f-kupolspringan", "titel": "Ingen väg utifrån", "typ": "stod", "text": "Kupolspringan sitter fyra meter upp längs släta järnväggar. Enda vägen in i kupolen är trappan från räknekammaren."},
  {"id": "f-stjarnur", "titel": "Stjärnuret", "typ": "bakgrund", "text": "Pendeluret i kupolen går efter stjärntid och är kopplat till kronografen."},
  {"id": "f-kronograf", "titel": "Bläckfläcken på 01.46", "typ": "nyckel", "text": "Kronografens trumma tvärstannade med en tjock bläckfläck på sekundstrecket 01.46 stjärntid."},
  {"id": "f-lakare", "titel": "Stadsläkarens bedömning", "typ": "nyckel", "text": "Ett enda slag bakifrån med motvikten, ingen olycka. Döden inträffade mellan 21.45 och 22.45 normaltid."},
  {"id": "f-gangtider", "titel": "Gångtiderna i parken", "typ": "bakgrund", "text": "Strand och vaktmästaren har mätt varje gångväg mellan kupolen, räknekammaren, verkstaden, portstugan och paviljongen."},
  {"id": "f-kva", "titel": "Anmälan till Vetenskapsakademien", "typ": "nyckel", "galler": ["nystrom"], "text": "I Söderbergs låsta låda låg ett utkast till Vetenskapsakademien: docent Nyströms avhandling från 1905 bygger på påhittade stjärnpassager under horisonten. Söderberg hade redan förvarnat honom i kväll.", "forklaring": "Skulle ha kostat Nyström både karriär och professur redan nästa morgon."},
  {"id": "f-avhandling", "titel": "Korrekturen med horisontfel", "typ": "stod", "galler": ["nystrom"], "text": "Nyströms korrektur har färska rättelser i blågrönt anilinbläck – och anger en stjärna som i mars redan gått ned bakom horisonten."},
  {"id": "f-blagront-horn", "titel": "Det blågröna bläckhornet", "typ": "nyckel", "galler": ["nystrom"], "text": "På Nyströms bord står ett bläckhorn med blågrönt anilinbläck och hans reservoarpenna ”E.N.”. Ingen annan på observatoriet använder sådant bläck."},
  {"id": "f-plat47", "titel": "Glasplåt 47 oskadd", "typ": "stod", "text": "Kometplåten ligger hel under mikroskopet i räknekammaren – mordet gällde inte att förstöra glasplåten."},
  {"id": "f-klara-motiv", "titel": "Klaras protest mot professorn", "typ": "avledande", "galler": ["klara"], "text": "Klara ville protestera hos rektor för att Söderberg tänkte utelämna hennes namn ur kometkungörelsen.", "forklaring": "Ett tydligt motiv – men hon befann sig i paviljongen med Åström 22.14–22.24."},
  {"id": "f-klara-nystrom", "titel": "Ensam vid kupoltrappan", "typ": "nyckel", "galler": ["nystrom"], "text": "När Klara lämnade räknekammaren kl. 22.05 blev docent Nyström ensam kvar nere vid foten av kupoltrappan."},
  {"id": "f-svarv", "titel": "Oljig trasa vid svarven", "typ": "avledande", "galler": ["ekstrom"], "text": "Vid Ekströms svarv ligger en oljedränkt trasa och färska mässingsspån, men inget blod.", "forklaring": "Helt vanlig maskinolja från kvällens arbete."},
  {"id": "f-ekstrom-motiv", "titel": "Det kasserade objektivet", "typ": "avledande", "galler": ["ekstrom"], "text": "Söderberg hade underkänt Ekströms objektiv och vägrat betala 1 400 kr.", "forklaring": "Ett ekonomiskt motiv – men gångtiderna utesluter Ekström helt."},
  {"id": "f-portlogg", "titel": "Portvaktsloggen", "typ": "nyckel", "text": "Bloms portlogg i svensk normaltid: Rydberg 21.55, Klara 22.09 & 22.29, Ekström 22.12, Nyström 22.28."},
  {"id": "f-blom", "titel": "Vaktmästarens iakttagelser", "typ": "stod", "text": "Blom såg Klara till 22.05, Ekström i verkstaden till 22.00 och docent Nyström vid grinden 22.28."},
  {"id": "f-rydberg-motiv", "titel": "Det nekade stipendiet", "typ": "avledande", "galler": ["rydberg"], "text": "Professorn hade just nekat Rydberg ett resestipendium.", "forklaring": "Rydberg spelade schack med Åström 22.05–22.40."},
  {"id": "f-astrom-vader", "titel": "Molnfri stjärnhimmel", "typ": "nyckel", "text": "Kandidat Åströms väderprotokoll: 0/8 moln mellan 21.00 och 23.00 – det drog aldrig in några moln vid 22.40."},
  # Fynd från Dokumenten
  {"id": "f-kronograf-stopp", "titel": "Motvikten stannade kronografen", "typ": "nyckel", "text": "När mässingsmotvikten lyftes av som mordvapen stannade kronograftrumman omedelbart kl. 01.46 stjärntid."},
  {"id": "f-omrakning", "titel": "01.46 stjärntid = 22.16 normaltid", "typ": "nyckel", "text": "Med 3 timmar och 30 minuters skillnad motsvarar kronografens stopp 01.46 exakt kl. 22.16 svensk normaltid."},
  {"id": "f-forfalskad-rad", "titel": "Förfalskad rad i journalen", "typ": "nyckel", "galler": ["nystrom"], "text": "Journalraden ”02.10 Moln drar in – H.S.” (22.40 normaltid) är förfalskad efter mordet för att flytta dödstiden framåt."},
  {"id": "f-blagront-black", "titel": "Blågrönt bläck i kupolen", "typ": "nyckel", "galler": ["nystrom"], "text": "Den förfalskade 02.10-raden är skriven med samma blågröna anilinbläck som docent Nyströms reservoarpenna."},
  {"id": "f-nystrom-forsvar", "titel": "Åberopar sin egen förfalskning", "typ": "nyckel", "galler": ["nystrom"], "text": "Nyström pekar själv på 02.10-raden som bevis för att professorn levde 22.40 – men den raden var förfalskad."},
  {"id": "f-nystrom-logn-penna", "titel": "Lögnen om den lånade pennan", "typ": "stod", "galler": ["nystrom"], "text": "Nyström skyller bläcket på att professorn skulle ha lånat hans penna kl. 22.40 – men professorn var redan död och skrev med blyerts."},
  # Fynd från Slutsatser & Tidslinjen
  {"id": "f-brottstid", "titel": "Brottstiden 22.16", "typ": "nyckel", "text": "Kronografen, stjärntidsregeln och läkaren ger exakt brottstid: professor Söderberg dödades kl. 22.16 normaltid."},
  {"id": "f-ekstrom-ljog", "titel": "Ekströms tre minuter", "typ": "avledande", "galler": ["ekstrom"], "text": "Ekström sa att han lämnade verkstaden 22.15, men gick ut genom grinden 22.12.", "forklaring": "Han skämdes över att ha smitit ut från arbetet i förtid, men kunde omöjligt hinna upp till kupolen."},
  {"id": "f-nystrom-ljog", "titel": "Nyströms lögn om räknekammaren", "typ": "nyckel", "galler": ["nystrom"], "text": "Nyström påstod att han satt i räknekammaren till 22.40, men Blom loggade honom vid portstugan 22.28."},
  {"id": "f-rydberg-omojlig", "titel": "Rydberg spelade schack", "typ": "nyckel", "galler": ["rydberg"], "text": "Torsten Rydberg satt i paviljongen med Åström 22.05–22.40."},
  {"id": "f-klara-omojlig", "titel": "Klara i paviljongen", "typ": "nyckel", "galler": ["klara"], "text": "Klara Almqvist satt i paviljongen med Åström 22.14–22.24."},
  {"id": "f-ekstrom-omojlig", "titel": "Ekström hann inte", "typ": "nyckel", "galler": ["ekstrom"], "text": "22.12 vid portstugan (6 min till kupolen = tidigast 22.18) och 22.18 i paviljongen (11 min från kupolen). Omöjligt."},
  {"id": "f-nystrom-hinner", "titel": "Nyström hinner till kupolen", "typ": "nyckel", "galler": ["nystrom"], "text": "Räknekammaren 22.05 → kupolen 22.16 (2 min) → portstugan 22.28 (6 min). Han är den ende som hinner."},
]

# ---------- Slutsatser ----------
fall["slutsatser"] = [
  {"id": "s-brottstid", "kraver": ["f-kronograf-stopp", "f-omrakning", "f-lakare"], "ger_fynd": "f-brottstid",
   "fraga": "Exakt när – i svensk normaltid – dödades professor Söderberg?",
   "alternativ": [
     {"text": "Kl. 01.46 normaltid, precis som kronografens bläckfläck anger.", "svar": "01.46 är stjärntid, inte normaltid. Läkaren fann honom redan kl. 22.45!"},
     {"text": "Kl. 22.16 normaltid – 01.46 stjärntid minus 3 timmar och 30 minuter.", "ratt": True},
     {"text": "Kl. 22.40 normaltid, när journalen anger att moln drog in över kupolen.", "svar": "Kronografen stannade redan 01.46 stjärntid – när mordvapnet lyftes av."}],
   "slutsats": "Kronografen stannade kl. 01.46 stjärntid, vilket är exakt 22.16 svensk normaltid. Brottstiden syns nu på tidslinjen."},
  {"id": "s-vag", "kraver": ["f-kupolspringan", "f-lakare"],
   "fraga": "Kan professorn ha fallit själv, eller kom någon in utifrån?",
   "alternativ": [
     {"text": "Nej – mördaren gick uppför trappan inifrån räknekammaren.", "ratt": True},
     {"text": "Professorn snubblade vid teleskopet och slog i mässingsmotvikten.", "svar": "Stadsläkaren: ett våldsamt slag bakifrån med den avlyfta motvikten – ingen olycka."},
     {"text": "En inkräktare klättrade upp och tog sig in genom kupolspringan.", "svar": "Springan sitter fyra meter upp längs släta järnväggar."}],
   "slutsats": "Enda vägen in i kupolen är trappan från räknekammaren."},
  {"id": "s-forfalskning", "kraver": ["f-forfalskad-rad", "f-blagront-black"], "efter": ["s-brottstid"],
   "fraga": "Varför skrevs raden ”02.10 Moln drar in” i observationsjournalen – och med vems penna?",
   "alternativ": [
     {"text": "Professorn lånade en penna nere i räknekammaren och skrev raden kl. 22.40.", "svar": "Professorn var redan död sedan 22.16 och himlen var helt molnfri."},
     {"text": "Amanuens Rydberg fyllde i raden i förväg med bläck innan sitt pass tog slut.", "svar": "Rydberg skrev sin egen rad med blyerts kl. 01.15 – bläcket hör till Nyströms bord."},
     {"text": "Gärningsmannen förfalskade raden med Nyströms blågröna bläck för att skjuta fram dödstiden.", "ratt": True}],
   "slutsats": "Raden var en förfalskning för att flytta dödstiden framåt till 22.40 – men det blågröna bläcket avslöjar vems penna som höll i den."},
  {"id": "s-motiv", "kraver": ["f-kva", "f-plat47"],
   "fraga": "Vad var det verkliga motivet bakom mordet?",
   "alternativ": [
     {"text": "Att stjäla eller krossa glasplåt 47 med den nya kometupptäckten.", "svar": "Glasplåt 47 ligger helt oskadd under mikroskopet i räknekammaren."},
     {"text": "Att hindra en anmälan om påhittade mätvärden till Vetenskapsakademien nästa morgon.", "ratt": True},
     {"text": "En bitter hämnd för det indragna resestipendiet dagen innan.", "svar": "Rydberg spelade schack i paviljongen – titta i professorns låsta skrivbordslåda."}],
   "slutsats": "Söderberg hade redan förvarnat Nyström om morgondagens anmälan om forskningsfusk till Vetenskapsakademien."},
  {"id": "s-rydberg-klara", "kraver": ["f-rydberg-omojlig", "f-klara-omojlig"], "efter": ["s-brottstid"],
   "fraga": "Kan Torsten Rydberg eller Klara Almqvist ha varit i kupolen kl. 22.16?",
   "alternativ": [
     {"text": "Nej – båda har vittne i meteorologiska paviljongen under hela brottstiden.", "ratt": True},
     {"text": "Ja, Klara hade precis hunnit smita upp före sitt besök i paviljongen.", "svar": "Hon passerade portstugan kl. 22.09 och satt med Åström 22.14–22.24."},
     {"text": "Ja, Rydberg kunde ha sprungit tillbaka från schackpartiet i pausen.", "svar": "Paviljongen ligger 11 minuter från kupolen och Åström intygar att han satt där 22.05–22.40."}],
   "slutsats": "Både Rydberg (22.05–22.40) och Klara (22.14–22.24) satt hos kandidat Åström i paviljongen kl. 22.16."},
  {"id": "s-ekstrom", "kraver": ["f-ekstrom-ljog", "f-ekstrom-omojlig", "f-ekstrom-motiv"], "efter": ["s-brottstid"],
   "fraga": "Ekström grälade om 1 400 kr och angav fel tid för verkstaden. Är han mördaren?",
   "alternativ": [
     {"text": "Ja – han hade starkt ekonomiskt motiv, verkstaden intill och ljög om tiden.", "svar": "Räkna gångtiden från portstugan (22.12) till kupolen (6 min) och vidare till paviljongen (11 min)!"},
     {"text": "Ja – han hann smita upp mellan 22.00 och 22.06 innan han gick mot grinden.", "svar": "Kronografen stämplade oavbrutet ända till 22.16 utan någon tidigare bläckfläck."},
     {"text": "Nej – han stod vid porten 22.12 och i paviljongen 22.18 och hann aldrig till kupolen.", "ratt": True}],
   "slutsats": "Gångtiderna utesluter Ekström helt: från portstugan 22.12 når han kupolen tidigast 22.18, då han redan stod i paviljongen."},
  {"id": "s-nystrom", "kraver": ["f-nystrom-ljog", "f-nystrom-hinner", "f-klara-nystrom"], "efter": ["s-brottstid"],
   "fraga": "Vad visar tidslinjen om docent Erik Nyström?",
   "alternativ": [
     {"text": "Att han satt oavbrutet i räknekammaren från 22.05 till 22.40 som han påstår.", "svar": "Vaktmästare Blom loggade honom ute vid portstugan kl. 22.28."},
     {"text": "Att han var ensam vid trappan 22.05 och med 19 min lucka hinner till kupolen 22.16.", "ratt": True},
     {"text": "Att hans besök vid portvaktsstugan kl. 22.28 ger honom alibi mot brottstiden.", "svar": "Från kupolen till portstugan tar det bara 6 minuter – efter 22.16 hinner han med god marginal."}],
   "slutsats": "Docent Nyström är den ende som hann till kupolen kl. 22.16 – och hans lögn om räknekammaren döljer precis de minuterna."},
]

# ---------- Lösning, anklagelse, ledtrådar, återkoppling ----------
fall["losning"] = {
  "skyldig": "nystrom",
  "hur": "trappan-klocktrick",
  "hur_text": "När Klara gick kl. 22.05 blev docent Nyström ensam vid kupoltrappan. Han gick upp (2 min), slog ihjäl professor Söderberg kl. 22.16 (01.46 stjärntid) med teleskopets mässingsmotvikt, förfalskade raden ”02.10 Moln drar in” med sin egen blågröna reservoarpenna för att flytta dödstiden fram till 22.40, och gick ned till portvaktsstugan 22.28 – nervös över om kvällens telegrafbud redan stängt, och för att samtidigt synas på annat håll.",
  "bevisgrupper": [
    ["f-nystrom-hinner", "f-blagront-black"],
    ["f-nystrom-hinner", "f-nystrom-ljog"],
    ["f-nystrom-hinner", "f-kva"],
    ["f-blagront-black", "f-nystrom-ljog"],
    ["f-blagront-black", "f-kva", "f-forfalskad-rad"],
    ["f-nystrom-hinner", "f-ekstrom-omojlig", "f-klara-omojlig"],
  ],
  "uteslutningar": {
    "klara": ["f-klara-omojlig"],
    "ekstrom": ["f-ekstrom-omojlig"],
    "rydberg": ["f-rydberg-omojlig"],
  },
  "uteslutningar_text": {
    "klara": "Gick igenom refraktionstabellen med kandidat Åström i paviljongen 22.14–22.24 (och loggades vid grinden 22.09 och 22.29).",
    "ekstrom": "Stod vid portvaktsstugan 22.12 (6 min från kupolen) och hos Åström i paviljongen 22.18 (11 min från kupolen). Omöjligt att hinna.",
    "rydberg": "Spelade schack med kandidat Åström i meteorologiska paviljongen 22.05–22.40.",
  },
}

fall["anklagelse"] = {
  "hur_fraga": "Hur gick mordet och villospåret till?",
  "hur_alternativ": [
    {"id": "trappan-klocktrick", "text": "Uppför trappan 22.16, slog med motvikten och skrev falsk 02.10-rad"},
    {"id": "utifran", "text": "Klättrade in utifrån genom den öppna kupolspringan omkring kl. 22.40"},
    {"id": "forstora-plat", "text": "Försökte stjäla eller förstöra glasplåt 47 under en häftig uppgörelse"},
    {"id": "olycka", "text": "Ingen – professorn halkade själv vid teleskopet och slog i motvikten"},
  ],
  "hur_kravs": False,
  "bevis_max": 3,
}

# Viktigt: ledtrådarna får aldrig innehålla något ord ur den skyldiges namn (Erik / Nyström).
fall["ledtradar"] = [
  {"niva": 1, "kostnad": 10, "kraver": ["dok-instruktion", "dok-kronograf", "f-motvikt"],
   "text": "Börja i fliken Dokumenten: hur hänger teleskopets motvikt ihop med bläckfläcken på 01.46 – och vad blir 01.46 stjärntid om du räknar om till svensk normaltid?"},
  {"niva": 2, "kostnad": 25, "kraver": ["f-brottstid", "f-gangtider", "f-portlogg"],
   "text": "När brottstiden är fastställd, lägg alla tidskort på Tidslinjen och pröva var och en mot kupolen. Två har vittne i paviljongen och en hinner inte på gångtiden – vem är den ende som har lucka nog?"},
  {"niva": 3, "kostnad": 50, "kraver": ["f-forfalskad-rad", "f-blagront-horn", "f-kva"],
   "text": "Jämför den sista raden i kupolens journal (02.10) med det ovanliga blågröna bläckhornet i räknekammaren och utkastet till Vetenskapsakademien i professorns låsta låda."},
]

fall["aterkoppling"] = {
  "ratt": "”Stjärnorna ljuger aldrig – men det gör människor som försöker lura klockan”, säger kommissarie Strand lågt. Docent Erik Nyström blev ensam vid kupoltrappan kl. 22.05. När han lyfte av teleskopets mässingsmotvikt kl. 22.16 stannade kronografen på sekunden vid 01.46 stjärntid. För att flytta dödstiden framåt skrev han den falska 02.10-raden med sin egen blågröna reservoarpenna och gick ned till portvakten kl. 22.28 – men både bläcket, portloggen och minuterna fällde honom.",
  "fel": {
    "klara": "Klara hade skäl att vara arg över komet 1906-c – men både portloggen och kandidat Åström visar att hon satt i paviljongen 22.14–22.24.",
    "ekstrom": "Ekström ljög om tre minuter och grälade om objektivet, men från portvaktsstugan kl. 22.12 hinner ingen till kupolen kl. 22.16 och sedan till paviljongen 22.18.",
    "rydberg": "Rydberg hade grälat om stipendiet, men han spelade schack med kandidat Åström i paviljongen 22.05–22.40.",
  },
  "fel_allman": "Kommissarie Strand knäpper upp sitt fickur och skakar sakta på huvudet …",
  "forklaring_steg": [
    {"text": "Teleskopets mässingsmotvikt driver kronografen. När den lyftes av som mordvapen tvärstannade trumman med en bläckfläck på 01.46 stjärntid.", "fynd": ["f-motvikt", "f-kronograf", "f-kronograf-stopp"]},
    {"text": "Den 14 november ligger stjärntiden 3 timmar och 30 minuter före normaltid: 01.46 stjärntid = exakt 22.16 svensk normaltid.", "fynd": ["f-omrakning", "f-lakare", "f-brottstid"]},
    {"text": "Journalraden ”02.10 Moln drar in – H.S.” (22.40 normaltid) var förfalskad efter mordet – himlen var helt molnfri och bläcket kommer från docent Nyströms blågröna reservoarpenna.", "fynd": ["f-forfalskad-rad", "f-blagront-black", "f-astrom-vader", "f-nystrom-forsvar"]},
    {"text": "Rydberg (22.05–22.40) och Klara (22.14–22.24) satt hos Åström i paviljongen. Ekström stod vid portstugan 22.12 och i paviljongen 22.18 – gångtiderna utesluter honom helt.", "fynd": ["f-rydberg-omojlig", "f-klara-omojlig", "f-ekstrom-omojlig"]},
    {"text": "Docent Nyström blev ensam vid kupoltrappan kl. 22.05, ljög om att han aldrig lämnade räknekammaren (Blom såg honom 22.28) och är den ende som hinner till kupolen 22.16.", "fynd": ["f-klara-nystrom", "f-nystrom-ljog", "f-nystrom-hinner"]},
    {"text": "Motivet låg i Söderbergs låsta låda: nästa morgon tänkte professorn anmäla Nyströms påhittade stjärnpassager från 1905 till Vetenskapsakademien.", "fynd": ["f-kva", "f-avhandling"]},
  ],
}

# Miljöljud per rum (se js/ljud.js)
LJUD = {
  "kupolen": [{"typ": "tick", "styrka": 0.75}, {"typ": "vind", "styrka": 0.35}],
  "raknekammaren": [{"typ": "tick", "styrka": 0.45}, {"typ": "knarr", "styrka": 0.25}],
  "verkstaden": ["brasa", {"typ": "knarr", "styrka": 0.2}],
  "portstugan": [{"typ": "vind", "styrka": 0.65}],
}
for m in fall["moment"]:
  if m["id"] in LJUD:
    m["payload"]["rum"]["ljud"] = LJUD[m["id"]]

# Hur rummen skrivs i löptext
TEXT_I = {
  "kupolen": "i kupolen",
  "raknekammaren": "i räknekammaren",
  "verkstaden": "i instrumentverkstaden",
  "portstugan": "vid portvaktsstugan",
}
for m in fall["moment"]:
  if m["id"] in TEXT_I:
    m["text_i"] = TEXT_I[m["id"]]

# Sammanhängande 3D-planritning: Kupolen (y=1.6) --trappa--> Räknekammaren (y=0) --dörr--> Verkstaden & Portvaktsstugan
fall["planritning"] = {
  "rum": {
    "kupolen": {"pos": [0, 1.6, 0], "rot": 0},
    "raknekammaren": {"pos": [0, 0, 9.7], "rot": 0},
    "verkstaden": {"pos": [6.3, 0, 10.1], "rot": 0},
    "portstugan": {"pos": [0, 0, 16.44], "rot": 0},
  },
  "kopplingar": [
    {"fran": {"rum": "kupolen", "dorr": "trappdorr"}, "till": {"rum": "raknekammaren", "dorr": "kupoldorr"},
     "typ": "trappa", "bredd": 1.5, "smyg": 0.12, "vilplan_uppe": 0.75, "vilplan_nere": 0.75, "steg": 8},
    {"fran": {"rum": "raknekammaren", "dorr": "verkdorr"}, "till": {"rum": "verkstaden", "dorr": "rakdorr"},
     "typ": "dorr", "djup": 0.2, "svang_in": "verkstaden"},
    {"fran": {"rum": "raknekammaren", "dorr": "portdorr"}, "till": {"rum": "portstugan", "dorr": "husdorr"},
     "typ": "dorr", "djup": 0.24, "svang_in": "raknekammaren"},
  ],
}

ut = os.path.join(os.path.dirname(__file__), '..', '..', 'fall', 'klockan-i-observatoriet.json')
json.dump(fall, open(ut, 'w'), ensure_ascii=False, indent=2)
print('skrev', os.path.normpath(ut))
