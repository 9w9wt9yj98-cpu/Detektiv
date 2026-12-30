# Genererar fall/nattaget-mot-narvik.json (källan för fallet – redigera här och kör om).
import json, os
T = True
def obj(id, typ, pos, **kw):
    d = {"id": id, "typ": typ, "pos": pos}; d.update(kw); return d
def ia(namn, text, fynd=None, material=None):
    d = {"namn": namn, "text": text}
    if fynd: d["ger_fynd"] = fynd
    if material: d["ger_material"] = material
    return d

def fr(id, text, material=None, fynd=None, svar=None, kraver=None):
    d = {"id": id, "text": text}
    if material: d["ger_material"] = material
    if fynd: d["ger_fynd"] = fynd
    if svar: d["svar"] = svar
    if kraver: d["kraver"] = kraver
    return d
def forhors(namn, text, fragor, visa, annars):
    """En person som förhörs ansikte mot ansikte: frågor, svar på fynd som läggs fram och svar när en invändning inte håller."""
    return {"namn": namn, "text": text, "forhor": {"fragor": fragor, "visa": visa, "annars": annars}}

fall = {
 "id": "nattaget-mot-narvik", "version": 1,
 "meta": {"titel": "Nattåget mot Narvik", "miljo": "Sovvagn på Malmbanan", "epok": "1930-tal", "brottstyp": "mord", "langd": "medel",
   "uppskattad_tid_min": [10, 15], "svarighet": 2, "karnmekanik": "forhor", "bimekaniker": ["scen"], "twist": None, "kraver_rang": 0,
   "accentfarg": "#2e3a5a", "omslag": "bilder/fall2/sovvagnen.jpg", "mal": "Ta reda på vem som dödade grosshandlare Berg", "handledning_mal": "kroppen"},
 "intro": {"rubrik": "Nattåget Stockholm–Narvik. Februari 1934.",
   "text": "Snöstormen har vräkt över Norrbotten hela natten. Du reser norrut med nattåget, och strax före halv sju på morgonen bultar konduktör Lind på din dörr.\n\nGrosshandlare Anton Berg ligger död i kupé 3, med ett slag mot tinningen. Dörren mot korridoren var hakad med säkerhetskedjan inifrån – Lind fick klippa av kedjan för att komma in. Läkaren ombord bedömer att döden inträffade mellan klockan ett och två i natt.\n\nKriminalkonstapel Nils Strand, på väg till ett uppdrag i Narvik, står redan i kupédörren. ”Ett låst rum på ett tåg i full fart”, säger han. ”Någon här ombord vet mer än vad som har sagts hittills. Prata med dem – och lyssna efter det som inte går ihop.”",
   "uppdrag": "Vem dödade grosshandlare Berg – och hur kom gärningspersonen ut ur kupén?", "bild": "bilder/fall2/sovvagnen.jpg", "berattare": "Kriminalkonstapel Nils Strand"},
 "personer": [
   {"id": "berg", "namn": "Anton Berg", "roll": "Grosshandlare, offret", "misstankt": False, "beskrivning": "Hård i affärer. Reste ensam i kupé 3."},
   {"id": "ahl", "namn": "Margit Ahl", "roll": "Änka, kupé 2", "misstankt": T, "beskrivning": "Tystlåten, i sorgflor."},
   {"id": "sundin", "namn": "Erik Sundin", "roll": "Handelsresande, kupé 4", "misstankt": T, "beskrivning": "Pratsam försäljare och inbiten kortspelare."},
   {"id": "nyqvist", "namn": "Ingrid Nyqvist", "roll": "Lärarinna, kupé 5", "misstankt": T, "beskrivning": "Noggrann och vaken. Vet alltid vad klockan är."},
   {"id": "lind", "namn": "Lind", "roll": "Konduktör", "misstankt": T, "beskrivning": "Har huvudnyckel till alla kupéer. Var ute på perrongen i Boden."},
   {"id": "olsson", "namn": "Olsson", "roll": "Servitör i restaurangvagnen", "misstankt": T, "beskrivning": "Har haft nattjänst bakom disken i restaurangvagnen."}
 ],
 "moment": [], "fynd": [], "slutsatser": [],
}

# ---------- Rum 1: Kupé 3 ----------
kupe3 = {"id": "kupe3", "namn": "Kupé 3", "mekanik": "scen", "payload": {"visning": "3d", "rum": {
  "bredd": 2.6, "djup": 3.2, "hojd": 2.6, "miljo": "inomhus", "bakgrund": "#10141c", "dimma": [6, 14, "#141820"],
  "golv": "#3a2a22", "verklig_vagg": "tra", "tapet": {"grund": "#6a3a24", "monster": "#53301c"}, "panel": "#3a1a0e",
  "ljus": {"omgivning": "#ffd9a8", "omgivning_styrka": 0.5, "bas": 0.3},
  "start": {"pos": [-0.35, 1.05], "titta": -10},
  "objekt": [
    obj("matta", "matta", [0, 0, 0.3], storlek=[1.6, 2.2], monster="deco", ton="bla", kollision=False),
    obj("fonster", "tagfonster", [0, 0, -1.59], interaktiv=ia("Fönstret",
        "Fönstret är fastfruset. Isen sitter obruten i alla fogar, och snön ligger orörd mot glaset. Det här fönstret har inte öppnats i natt – det går inte ens att rubba.", "f-fonster-is")),
    obj("koj", "koj", [0.85, 0, -0.45], langd=1.82),
    obj("kroppen", "taeckt", [0.85, 0.55, -0.45], interaktiv=ia("Grosshandlare Berg",
        "Anton Berg ligger under en filt på kojen – Lind fann honom på golvet, och doktorn har lagt upp honom. Ett hårt slag mot vänster tinning. Doktor Wiklund, som reser i andra vagnen, har skrivit på en lapp: ”Döden inträffade mellan kl. 01.00 och 02.00. Slaget kommer från ett tungt föremål, inte från ett fall. Han föll där han stod. Inga tecken på kamp.”", "f-dodstid")),
    obj("bord", "bord", [-0.62, 0, -1.3], storlek=[0.7, 0.7, 0.42], modell={"fil": "modeller/classic_nightstand_01.glb", "passa": "box"}),
    obj("planboken", "papper", [-0.78, 0.7, -1.32], antal=2, interaktiv=ia("Bergs plånbok",
        "Bergs plånbok ligger uppslagen på bordet. Bland sedlarna finns en skuldsedel: ”Skyldig A. Berg trehundra kronor. Stockholm den 14 februari. /E. Sundin”", "f-skuldsedel")),
    obj("bok", "anteckningsbok", [-0.42, 0.7, -1.28], funktion="anteckningsbok", interaktiv={"namn": "Anteckningsboken"}),
    obj("portfolj", "resvaska", [-0.95, 0, -0.35], rot=90, interaktiv=ia("Bergs portfölj",
        "I portföljen ligger ett konkursprotokoll från 1932: trävaruhandeln Ahl & Söner i Sundsvall, försatt i konkurs på begäran av huvudborgenären – Anton Berg. Någon har strukit under namnet Ahl med blyerts.", "f-konkurs")),
    obj("mellandorr", "mellandorr", [-1.29, 0, 0.75], rot=90, interaktiv=ia("Mellandörren till kupé 2",
        "En smal dörr in till kupé 2. Den har en regel på var sida. Regeln här, på kupé 3:s sida, är ifrånskjuten – öppen. Du känner på dörren: den sitter fast. Den är reglad från kupé 2:s sida.", "f-mellandorr")),
    obj("vagg4", "tavla", [1.29, 1.38, 1.12], rot=-90, storlek=[0.5, 0.36], seed=74, interaktiv=ia("Väggen mot kupé 4",
        "Väggen mot kupé 4 är en hel mahognypanel med en liten tavla. Ingen dörr, ingen lucka – tavlan sitter fastskruvad.", "f-vagg4")),
    obj("korridordorr", "kupedorr", [0.45, 0, 1.59], rot=180, kedja="avklippt", gar_till="korridoren", interaktiv=ia("Korridordörren",
        "Säkerhetskedjan hänger avklippt. Konduktör Lind fick klippa av den kl. 06.10, eftersom den var hakad på inifrån – fröken Nyqvist stod i korridoren och såg att den satt på. En sådan kedja kan bara hakas på från insidan av kupén.", "f-kedja")),
    obj("lampa", "vagglampa", [-1.27, 1.85, -0.6], rot=90, styrka=1.4),
    obj("lampa2", "vagglampa", [1.27, 1.95, 0.9], rot=-90, styrka=0.9),
    obj("hatthylla", "skylt", [0.45, 2.3, 1.585], rot=180, text="KUPÉ 3", storlek=[0.4, 0.12], textstorlek=60)
  ]}}}

# ---------- Rum 2: Korridoren ----------
korr = {"id": "korridoren", "namn": "Sovvagnskorridoren", "mekanik": "scen", "last_upp_av": ["f-kedja"],
  "last_text": "Strand håller upp handen: ”Titta på dörren och kedjan först – hur satt den?”",
  "payload": {"visning": "3d", "rum": {
  "bredd": 1.6, "djup": 9.0, "hojd": 2.5, "miljo": "inomhus", "bakgrund": "#10141c", "dimma": [5, 13, "#141820"],
  "golv": {"typ": "tra", "farg": "#3a2418"}, "verklig_vagg": "tra", "tapet": {"grund": "#6a3a24", "monster": "#53301c"}, "panel": "#3a1a0e",
  "ljus": {"omgivning": "#ffd9a8", "omgivning_styrka": 0.5, "bas": 0.3},
  "start": {"pos": [0.1, 0.6], "titta": 0},
  "objekt": [
    obj("matta", "matta", [0, 0, 0], storlek=[0.8, 8.6], monster="slat", ton="bla", kollision=False),
    *[obj(f"f{i}", "tagfonster", [-0.79, 0, z], rot=90, bredd=0.8, isig=True) for i, z in enumerate([-3.4, -1.7, 1.7, 3.4])],
    obj("tidtabell", "tavelkarta", [-0.785, 1.45, 0.05], rot=90, storlek=[0.62, 0.62], textstorlek=26,
        text="NATTÅG 3  STOCKHOLM–NARVIK\n\nVännäs      20.38\nBastuträsk  22.14\nBoden ank.  01.10\nBoden avg.  01.25\nGällivare   04.02\nKiruna      05.38",
        interaktiv=ia("Tidtabellen", "Tidtabellen i en mässingsram. Tåget stod i Boden från 01.10 till 01.25 – ett femton minuter långt stopp mitt i natten. Konduktören bekräftar att tåget höll tiden.", "f-tidtabell")),
    obj("d1", "kupedorr", [0.79, 0, -3.4], rot=-90, nummer=1),
    obj("d2", "kupedorr", [0.79, 0, -1.7], rot=-90, nummer=2, interaktiv=ia("Dörren till kupé 2", "Fru Ahls kupé. Säkerhetskedjan är avhakad nu – enligt konduktören satt den på när han knackade kl. 06.15.")),
    obj("d3", "kupedorr", [0.79, 0, 0], rot=-90, nummer=3, kedja="avklippt", gar_till="kupe3", interaktiv=ia("Kupé 3", "Brottsplatsen. Kedjan hänger avklippt.")),
    obj("d4", "kupedorr", [0.79, 0, 1.7], rot=-90, nummer=4),
    obj("d5", "kupedorr", [0.79, 0, 3.4], rot=-90, nummer=5),
    obj("ahl", "person", [0.3, 0, -1.55], rot=200, kon="k", rock="#1c1a1e", har="#6a5a4a", hatt="sjalett", hattfarg="#141216", seed=3,
        interaktiv=forhors("Fru Ahl", "Fru Ahl står vid dörren till sin kupé med händerna knäppta. Hon talar lågt.", [
            fr("q-natten", "Hur var natten för er?", ["u-ahl-sov"]),
            fr("q-dorren", "Det finns en dörr mellan er kupé och herr Bergs. Hur var den stängd?", ["u-ahl-regel"]),
            fr("q-berg", "Kände ni grosshandlare Berg?", ["u-ahl-berg"]),
            fr("q-boden", "Tåget stod en kvart i Boden. Hur var det på stationen?", ["u-ahl-lykta"], kraver=["u-ahl-sov", "f-tidtabell"])],
          {"f-mellandorr": "Hur herr Berg hade det på sin sida vet jag ingenting om. Min sida var reglad.",
           "f-duns": "Någon duns har jag inte hört.",
           "f-ahl-kedja": "Ja, jag hakade av den när konduktören knackade. Den hade suttit på hela natten.",
           "f-dodstid": "Då låg jag till sängs."},
          ["Jag förstår inte vad ni menar.", "Var det något mer ni ville veta?"])),
    obj("nyqvist", "person", [-0.25, 0, 2.55], rot=160, kon="k", rock="#4a5a3a", har="#8a6a3a", glasogon=True, seed=1,
        interaktiv=forhors("Fröken Nyqvist", "Fröken Nyqvist har redan klätt sig och håller i sitt fickur. Hon ser ut att ha väntat på att bli tillfrågad.", [
            fr("q-natten", "Märkte ni något i natt?", ["u-nyq-duns"], ["f-duns"]),
            fr("q-korridoren", "Såg ni någon i korridoren då?", ["u-nyq-korridor"], kraver=["u-nyq-duns"]),
            fr("q-kedjan", "Var ni här när de öppnade kupé 3?", svar="Ja, jag stod här när konduktören klippte kedjan, klockan tio över sex. Den satt på – det såg jag själv.")],
          {"f-fotspar": "De fanns inte där i natt. De kom i morse, med konduktören.",
           "f-tidtabell": "Avgång 01.25. Just så. Tidtabellen brukar jag lita på, och mitt ur ännu mer."},
          ["Det ena utesluter väl inte det andra?", "Nu gissar ni. Var noggrann."])),
    obj("fotspar", "fotspar", [0, 0, 0], kollision=False, punkter=[[0.15, 4.3], [0.1, 2.0], [0.35, 0.6], [0.5, 0.15]],
        interaktiv=ia("Våta fotspår", "Våta, snöiga fotspår går från vagnsdörren längst bak fram till kupé 3. Avtrycken är stora, med grova stövelklackar.", "f-fotspar")),
    obj("vagnsdorr", "kupedorr", [0.2, 0, 4.49], rot=180, interaktiv=ia("Vagnsdörren", "Dörren ut mot plattformen mellan vagnarna. Snö har yrt in över tröskeln.")),
    obj("restdorr", "kupedorr", [0, 0, -4.49], gar_till="restaurangvagnen", interaktiv=ia("Till restaurangvagnen", "Genom bälgen och vidare till restaurangvagnen.")),
    obj("restskylt", "skylt", [0, 2.28, -4.48], text="RESTAURANGVAGN", storlek=[0.7, 0.14], textstorlek=44),
    obj("fallbord", "bord", [-0.55, 0, 1.0], storlek=[0.4, 0.72, 0.32], modell={"fil": "modeller/side_table_tall_01.glb", "passa": "box"}),
    obj("bok", "anteckningsbok", [-0.55, 0.72, 1.0], funktion="anteckningsbok", interaktiv={"namn": "Anteckningsboken"}),
    obj("l1", "vagglampa", [-0.78, 2.0, -2.6], rot=90, styrka=1.0, rackvidd=4),
    obj("l2", "vagglampa", [-0.78, 2.0, 0.9], rot=90, styrka=1.0, rackvidd=4),
    obj("l3", "vagglampa", [-0.78, 2.0, 3.6], rot=90, styrka=0.9, rackvidd=4)
  ]}}}

# ---------- Rum 3: Restaurangvagnen ----------
rest = {"id": "restaurangvagnen", "namn": "Restaurangvagnen", "mekanik": "scen", "last_upp_av": ["u-ahl-sov"],
  "last_text": "Strand: ”Förhör grannarna i korridoren först. Konduktören och de andra väntar i restaurangvagnen.”",
  "payload": {"visning": "3d", "rum": {
  "bredd": 2.9, "djup": 7.2, "hojd": 2.6, "miljo": "inomhus", "bakgrund": "#10141c", "dimma": [6, 15, "#141820"],
  "golv": "#4a2a1a", "verklig_vagg": "tra", "tapet": {"grund": "#7a4a2c", "monster": "#6a3a20"}, "panel": "#3a1a0e",
  "ljus": {"omgivning": "#ffdcae", "omgivning_styrka": 0.55, "bas": 0.3},
  "start": {"pos": [0.0, 2.9], "titta": 0},
  "matta": {"monster": "deco", "ton": "rod"},
  "objekt": [
    *[obj(f"fv{i}", "tagfonster", [-1.44, 0, z], rot=90, bredd=0.9, isig=True) for i, z in enumerate([-1.6, 0.4, 2.3])],
    *[obj(f"fh{i}", "tagfonster", [1.44, 0, z], rot=-90, bredd=0.9, isig=True) for i, z in enumerate([-1.6, 0.4, 2.3])],
    obj("disk", "bardisk", [0, 0, -2.95], storlek=[1.9, 1.05, 0.55]),
    obj("hylla", "hylla", [0, 0, -3.45], storlek=[2.2], kollision=False),
    obj("olsson", "person", [0.55, 0, -3.3], rot=0, rock="#e8e2d2", byxor="#1a1a20", forklade=True, slips="#1a1a20", har="#2a2018", seed=2,
        interaktiv=forhors("Servitör Olsson", "Olsson torkar glas bakom disken. Han har inte sovit en blund.", [
            fr("q-gaster", "Vilka satt här i natt?", ["u-ols"], ["f-sundin-alibi"]),
            fr("q-disken", "Gick ni själv ifrån disken någon gång?", svar="Aldrig. Någon måste vakta kassan. Fråga herr Sundin, han hade mig framför sig hela natten.")],
          {"f-notan": "Det är min handstil. Jag skriver klockslaget när jag ställer fram det, inte efteråt.",
           "f-skuldsedel": "Så han är skyldig andra också? Det förvånar mig inte. Men härifrån gick han aldrig."},
          ["Det där får ni nog fråga någon annan om.", "Jag har sagt som det är."])),
    obj("notor", "papper", [-0.45, 1.05, -2.95], antal=3, interaktiv=ia("Olssons notor",
        "Nattens notor från bord 4: kaffe 00.40, konjak 01.15, kaffe och smörgås 01.50. Varje rad är signerad av servitören när den bars fram.", "f-notan")),
    obj("bv1", "bord", [-0.95, 0, -0.6], storlek=[0.75, 0.75, 0.62], modell={"fil": "modeller/wooden_table_02.glb", "passa": "box"}),
    obj("bank1", "sittbank", [-0.95, 0, 0.05], rot=180, bredd=0.9),
    obj("bok", "anteckningsbok", [-0.95, 0.75, -0.6], funktion="anteckningsbok", interaktiv={"namn": "Anteckningsboken"}),
    obj("bv2", "bord", [-0.95, 0, 1.5], storlek=[0.75, 0.75, 0.62], modell={"fil": "modeller/wooden_table_02.glb", "passa": "box"}),
    obj("bank2", "sittbank", [-0.95, 0, 0.85], bredd=0.9),
    obj("bord4", "bord", [0.95, 0, 1.2], storlek=[0.75, 0.75, 0.62], modell={"fil": "modeller/wooden_table_02.glb", "passa": "box"}),
    obj("bank4", "sittbank", [0.95, 0, 1.9], rot=180, bredd=0.9),
    obj("kort", "kortlek", [0.95, 0.75, 1.15]),
    obj("sundin", "person", [0.95, 0, 1.75], rot=180, pose="sitta", rock="#5a4a3a", byxor="#3a3028", slips="#7a2e1f", har="#3a2a1a", skagg=True, seed=0,
        interaktiv=forhors("Herr Sundin", "Erik Sundin sitter kvar vid bord 4 med en kortlek framför sig. Han blandar den om och om igen.", [
            fr("q-natten", "Var var ni mellan ett och två i natt?", ["u-sun-kort"]),
            fr("q-berg", "Kände ni grosshandlare Berg?", ["u-sun-kande"])],
          {"f-notan": "Kaffe, konjak, kaffe och en smörgås. Olsson skriver upp varenda smula.",
           "f-sundin-alibi": "Där hör ni! Olsson har inte släppt mig med blicken.",
           "f-dodstid": "Då satt jag här, vid det här bordet."},
          ["Och? Det är väl inget konstigt med det.", "Det där går utmärkt ihop, om ni frågar mig."])),
    obj("lind", "person", [-0.55, 0, -1.75], rot=150, rock="#1e2433", byxor="#1e2433", hatt="mossa", har="#5a4a3a", seed=1,
        interaktiv=forhors("Konduktör Lind", "Konduktör Lind har snö kvar på stövlarna och huvudnyckeln i en kedja vid bältet.", [
            fr("q-boden", "Var var ni under stoppet i Boden?", ["u-lind-perrong"]),
            fr("q-morgon", "Berätta om i morse.", ["u-lind-morgon"]),
            fr("q-kupe2", "Vad gjorde ni sedan?", ["u-lind-kedja"], ["f-ahl-kedja"], kraver=["u-lind-morgon"]),
            fr("q-nyckel", "Vem har nyckel till kupéerna?", svar="Bara jag. Huvudnyckeln går till varje lås i vagnen, och den har hängt vid mitt bälte hela natten.")],
          {"f-fotspar": "Det är mina. Jag kom in från plattformen strax efter sex, med snö på stövlarna.",
           "f-kedja": "Den var hakad när jag kom. Dörren gick upp en handsbredd, inte mer. Jag hade inget annat val än att klippa.",
           "f-tidtabell": "Vi höll tiden på minuten i natt, trots snön."},
          ["Det ena hindrar väl inte det andra.", "Jag kan bara säga vad jag såg."])),
    obj("dorr", "kupedorr", [0, 0, 3.59], rot=180, gar_till="korridoren", interaktiv=ia("Till sovvagnen", "Tillbaka genom bälgen till sovvagnskorridoren.")),
    obj("l1", "vagglampa", [-1.42, 1.95, -0.6], rot=90, styrka=1.2),
    obj("l2", "vagglampa", [1.42, 1.95, 1.2], rot=-90, styrka=1.2),
    obj("l3", "ljuskrona", [0, 2.6, -2.2], styrka=1.2, modell={"fil": "modeller/chandelier_01.glb", "passa": "skala", "skala": 0.6, "hanger": True})
  ]}}}

forhor = {"id": "forhoret", "namn": "Förhör", "mekanik": "forhor", "payload": {
  "visning": "forhor", "kort_instruktion": "Leta efter utsagor som inte kan vara sanna samtidigt.",
  "instruktion": "Allt som har sagts under förhören står här. Du kan invända direkt när du talar med någon – eller här: tryck på en utsaga och sedan på en annan utsaga – eller ett fynd – som den inte kan stämma med. Tryck sedan på Invänd! Fel invändningar kostar ingenting.",
  "utsagor": [
    {"id": "u-ahl-sov", "person": "ahl", "titel": "Fru Ahl om natten", "text": "Jag hakade på kedjan när jag gick och lade mig, och sedan sov jag oavbrutet hela natten. Jag vaknade inte ens när vi stod i Boden."},
    {"id": "u-ahl-regel", "person": "ahl", "titel": "Fru Ahl om mellandörren", "text": "Mellandörren? Den var reglad från min sida hela natten. Jag rörde den inte."},
    {"id": "u-ahl-lykta", "person": "ahl", "titel": "Fru Ahl om stoppet i Boden", "text": "Boden? Det var alldeles stilla på stationen. Bara stinsens lykta som lyste in genom isen på rutan – ganska länge."},
    {"id": "u-ahl-berg", "person": "ahl", "titel": "Fru Ahl om Berg", "text": "Nej. Namnet säger mig ingenting."},
    {"id": "u-ahl-vaken", "person": "ahl", "titel": "Fru Ahl medger att hon var vaken", "kraver": ["f-ahl-vaken"], "text": "Jag … jag vaknade väl till. På ett tåg vet man knappt själv när man sover. Jag såg ljuset på rutan, det är allt."},
    {"id": "u-ahl-firman", "person": "ahl", "titel": "Fru Ahl medger att hon kände Berg", "kraver": ["f-ahl-firman"], "text": "Ahl & Söner var min mans firma. Berg begärde den i konkurs för två år sedan. Jag ville slippa tala om det."},
    {"id": "u-nyq-duns", "person": "nyqvist", "titel": "Fröken Nyqvist om dunsen", "text": "Jag var på väg till toaletten. Precis när tåget ryckte igång efter Boden – klockan var 01.25, jag tittade på mitt ur – hörde jag en tung duns inifrån kupé 3."},
    {"id": "u-nyq-korridor", "person": "nyqvist", "titel": "Fröken Nyqvist om korridoren", "text": "Korridoren var tom. Jag såg ingen komma eller gå, och alla kupédörrar var stängda."},
    {"id": "u-sun-kort", "person": "sundin", "titel": "Sundin om natten", "text": "Jag spelade kort med konduktören här i restaurangvagnen från halv ett till två. Hela tiden, utan uppehåll."},
    {"id": "u-sun-kande", "person": "sundin", "titel": "Sundin om Berg", "text": "Berg? Honom kände jag knappt. Vi hälsade på perrongen i Stockholm, det är allt."},
    {"id": "u-sun-erkann", "person": "sundin", "titel": "Sundin medger skulden", "kraver": ["f-sundin-motiv"], "text": "Nåja … jag förlorade trehundra kronor till honom på kortspel i Stockholm. Jag skäms. Men jag har inte rest mig från det här bordet i natt – fråga servitören!"},
    {"id": "u-sun-patiens", "person": "sundin", "titel": "Sundin om stoppet", "kraver": ["f-sundin-patiens"], "text": "Konduktören gick ut när vi stod i Boden, ja, det hade jag glömt. Jag lade patiens tills han kom tillbaka. Olsson stod där bakom disken hela tiden."},
    {"id": "u-ols", "person": "olsson", "titel": "Olsson om herr Sundin", "text": "Herr Sundin satt vid bord 4 hela natten. Han lämnade aldrig vagnen, inte ens när konduktören gick ut i Boden. Jag höll ögonen på honom – han hade obetalda notor."},
    {"id": "u-lind-perrong", "person": "lind", "titel": "Lind om stoppet", "text": "Jag var ute på perrongen i Boden från 01.10 till 01.25. Jag hoppade på i främsta vagnen när vi rullade och gick bakåt genom postvagnen. Strax efter halv två var jag tillbaka hos herr Sundin – genom sovvagnen gick jag inte."},
    {"id": "u-lind-morgon", "person": "lind", "titel": "Lind om morgonen", "text": "Strax efter sex skottade jag snö på plattformen bakom vagnen och gick sedan in genom bakdörren, raka vägen till kupé 3 – herr Berg hade bett att bli väckt i god tid före Narvik. Klockan 06.10 fick jag klippa kedjan till kupé 3."},
    {"id": "u-lind-kedja", "person": "lind", "titel": "Lind om kupé 2", "text": "Klockan 06.15 knackade jag på hos fru Ahl – och såg själv hur hon hakade av sin egen säkerhetskedja inifrån. Jag såg mig om där inne: fönstret var fastfruset som alla andra, och mot kupé 1 finns bara en hel vägg. Den kupén har stått tom och låst hela resan."}
  ],
  "motsagelser": [
    {"id": "m-ahl", "person": "ahl", "reaktion": "Fru Ahl öppnar munnen och stänger den igen.", "par": [["u-ahl-sov", "u-ahl-lykta"]], "ger_fynd": "f-ahl-vaken", "text": "Fru Ahl säger att hon sov oavbrutet – men hon minns stinsens lykta som lyste in ”ganska länge” under stoppet i Boden. Hon var vaken."},
    {"id": "m-ahl-berg", "person": "ahl", "reaktion": "Fru Ahl ser länge på protokollet innan hon svarar.", "par": [["u-ahl-berg", "f-konkurs"]], "ger_fynd": "f-ahl-firman", "text": "Fru Ahl säger att namnet Berg inte säger henne någonting – men han drev Ahl & Söner i konkurs, och någon har strukit under hennes efternamn."},
    {"id": "m-sundin", "person": "sundin", "reaktion": "Sundin slutar blanda. Ett kort faller ner på golvet.", "par": [["u-sun-kande", "f-skuldsedel"]], "ger_fynd": "f-sundin-motiv", "text": "Sundin påstår att han knappt kände Berg – men han var skyldig honom trehundra kronor."},
    {"id": "m-kortspel", "person": "sundin", "reaktion": "Sundin tänker efter och rycker på axlarna.", "par": [["u-sun-kort", "u-lind-perrong"], ["u-sun-kort", "u-ols"]], "ger_fynd": "f-sundin-patiens", "text": "Sundin säger att han spelade kort med konduktören hela tiden – men Lind var ute på perrongen i Boden 01.10–01.25."}
  ],
  "fel_text": "Strand skakar på huvudet: ”De två kan mycket väl vara sanna samtidigt.” Ingen motsägelse – försök med något annat."
}}

fall["moment"] = [kupe3, korr, rest, forhor]

fall["fynd"] = [
  {"id": "f-kedja", "titel": "Kedjan inifrån", "ikon": "⛓️", "typ": "nyckel", "text": "Kupé 3:s korridordörr var hakad med säkerhetskedjan inifrån. Lind fick klippa av den kl. 06.10, och fröken Nyqvist såg att den satt på. Kedjan kan inte hakas på utifrån."},
  {"id": "f-fonster-is", "titel": "Fastfruset fönster", "ikon": "❄️", "typ": "nyckel", "text": "Fönstret i kupé 3 är fastfruset. Isen i fogarna är obruten – det har inte öppnats i natt."},
  {"id": "f-mellandorr", "titel": "Mellandörren", "ikon": "🚪", "typ": "nyckel", "text": "Mellandörren mellan kupé 2 och 3 har en regel på var sida. Regeln på kupé 3:s sida är öppen; på kupé 2:s sida är den reglad."},
  {"id": "f-vagg4", "titel": "Ingen dörr till kupé 4", "ikon": "🧱", "typ": "stod", "text": "Väggen mellan kupé 3 och kupé 4 är en hel panel utan dörr eller lucka."},
  {"id": "f-dodstid", "titel": "Dödstiden", "ikon": "🕐", "typ": "nyckel", "text": "Läkaren: Berg dog mellan kl. 01.00 och 02.00, av ett slag mot tinningen med ett tungt föremål – inte av ett fall. Han föll där han stod. Inga tecken på kamp."},
  {"id": "f-skuldsedel", "titel": "Skuldsedeln", "ikon": "💴", "typ": "avledande", "galler": ["sundin"], "text": "I Bergs plånbok: en skuldsedel på 300 kronor, undertecknad E. Sundin.", "forklaring": "Skulden ger Sundin ett motiv – men ett motiv är inget bevis. Olsson såg honom i restaurangvagnen hela natten."},
  {"id": "f-konkurs", "titel": "Konkursprotokollet", "ikon": "📜", "typ": "stod", "galler": ["ahl"], "text": "Berg drev 1932 trävaruhandeln Ahl & Söner i konkurs. Namnet Ahl är understruket.", "forklaring": "Motivet: Berg ruinerade fru Ahls make. Det bevisar inget ensamt, men förklarar varför."},
  {"id": "f-tidtabell", "titel": "Stoppet i Boden", "ikon": "🚉", "typ": "bakgrund", "text": "Tåget stod i Boden 01.10–01.25 och höll tiden."},
  {"id": "f-fotspar", "titel": "Våta fotspår", "ikon": "👢", "typ": "avledande", "galler": ["lind"], "text": "Snöiga stövelspår går från vagnsdörren fram till kupé 3.", "forklaring": "Spåren är konduktör Linds egna: strax efter sex kom han in från plattformen, där han skottat snö, och gick raka vägen till kupé 3 för att väcka Berg."},
  {"id": "f-duns", "titel": "Dunsen kl. 01.25", "ikon": "🔊", "typ": "nyckel", "text": "Fröken Nyqvist hörde en tung duns inifrån kupé 3 precis när tåget lämnade Boden, kl. 01.25."},
  {"id": "f-sundin-alibi", "titel": "Sundin satt kvar", "ikon": "🍽️", "typ": "nyckel", "galler": ["sundin"], "text": "Servitör Olsson: Sundin satt vid bord 4 i restaurangvagnen hela natten och lämnade den aldrig."},
  {"id": "f-notan", "titel": "Notorna vid bord 4", "ikon": "🧾", "typ": "stod", "galler": ["sundin"], "text": "Olssons notor: kaffe 00.40, konjak 01.15, kaffe och smörgås 01.50 vid bord 4, signerade när de bars fram."},
  {"id": "f-ahl-kedja", "titel": "Fru Ahls kedja", "ikon": "🔗", "typ": "nyckel", "galler": ["ahl"], "text": "Konduktör Lind såg kl. 06.15 hur fru Ahl själv hakade av säkerhetskedjan på kupé 2 – inifrån."},
  {"id": "f-ahl-vaken", "titel": "Lyktan i Boden", "ikon": "🏮", "typ": "nyckel", "galler": ["ahl"], "text": "Fru Ahl påstår att hon sov oavbrutet, men hon minns stinsens lykta under stoppet i Boden."},
  {"id": "f-ahl-firman", "titel": "Fru Ahl ljög om Berg", "ikon": "🖋️", "typ": "stod", "galler": ["ahl"], "text": "Fru Ahl sa att Bergs namn inte sa henne någonting – men han drev hennes mans firma, Ahl & Söner, i konkurs 1932.", "forklaring": "Motivet. Det bevisar inget ensamt – Sundin hade också ett motiv, och ljög också om Berg."},
  {"id": "f-sundin-motiv", "titel": "Sundin ljög om Berg", "ikon": "🃏", "typ": "avledande", "galler": ["sundin"], "text": "Sundin sa att han knappt kände Berg – men han var skyldig honom 300 kronor.", "forklaring": "Sundin ljög av skam, inte av skuld. Han lämnade aldrig restaurangvagnen."},
  {"id": "f-sundin-patiens", "titel": "Patiensen", "ikon": "🂡", "typ": "bakgrund", "galler": ["sundin"], "text": "Sundin spelade inte kort med konduktören hela natten – under stoppet i Boden lade han patiens, inför Olsson.", "forklaring": "En oskyldig felsägning: Sundin mindes fel, men Olsson såg honom hela tiden."}
]

fall["slutsatser"] = [
  {"id": "s-utvag", "kraver": ["f-kedja", "f-fonster-is", "f-mellandorr", "f-vagg4"], "fraga": "Hur lämnade gärningspersonen kupé 3?", "alternativ": [
    {"text": "Genom korridordörren.", "svar": "Kedjan var hakad inifrån, och en sådan kedja går inte att haka på utifrån."},
    {"text": "Genom fönstret.", "svar": "Fönstret är fastfruset och isen i fogarna är obruten."},
    {"text": "Genom mellandörren till kupé 2.", "ratt": True},
    {"text": "Genom väggen till kupé 4.", "svar": "Väggen mot kupé 4 är en hel panel utan dörr."}],
   "slutsats": "Den enda vägen ut ur kupé 3 var mellandörren – in i kupé 2."},
  {"id": "s-kupe2", "kraver": ["f-ahl-kedja"], "efter": ["s-utvag"], "fraga": "Vart tog den vägen som gick genom mellandörren?", "alternativ": [
    {"text": "Ut i korridoren, medan fröken Nyqvist var på toaletten.", "svar": "Kupé 2 har en egen kedja. Hur satt den i morse, och vem hakade av den?"},
    {"text": "Vidare in i kupé 1, som stod tom hela resan.", "svar": "Fråga konduktören vad han såg i kupé 2. Finns det någon dörr dit?"},
    {"text": "Ingenstans – den blev kvar i kupé 2 till morgonen.", "ratt": True}],
   "slutsats": "Den som gick genom mellandörren blev kvar i kupé 2 till morgonen."},
  {"id": "s-vaken", "kraver": ["f-ahl-vaken", "f-duns", "f-dodstid"], "efter": ["s-kupe2"], "fraga": "Fru Ahl säger att hon sov hela natten. Stämmer det?", "alternativ": [
    {"text": "Nej – hon säger att det var dunsen som väckte henne.", "svar": "Det har hon inte sagt. Läs hennes utsagor en gång till."},
    {"text": "Nej – hon måste ha varit vaken åtminstone en stund.", "ratt": True},
    {"text": "Ja – ingen annan har sett henne vaken under resan.", "svar": "Lyssna på vad hon själv berättar om stoppet i Boden."}],
   "slutsats": "Fru Ahl sov inte hela natten. Hon minns stoppet i Boden, som slutade kl. 01.25."},
  {"id": "s-sundin", "kraver": ["f-sundin-alibi"], "efter": ["s-utvag"], "fraga": "Sundin hade en skuld till Berg. Kan han vara gärningsmannen?", "alternativ": [
    {"text": "Nej – han spelade kort med konduktören hela natten.", "svar": "Så säger han själv. Men konduktören var ute i Boden, och då lade Sundin patiens."},
    {"text": "Ja – han hade motiv och ljög om att han kände Berg.", "svar": "Ett motiv är inget bevis. Var befann han sig?"},
    {"text": "Nej – någon höll ögonen på honom hela natten.", "ratt": True}],
   "slutsats": "Sundin har ett oberoende alibi från Olsson. Hans lögn handlade om skam, inte om mord."},
  {"id": "s-lind", "kraver": ["u-lind-perrong", "f-kedja"], "efter": ["s-utvag"], "fraga": "Konduktören har huvudnyckel till alla kupéer. Kan han ha gjort det?", "alternativ": [
    {"text": "Ja – med huvudnyckeln kommer man in i varje kupé.", "svar": "En nyckel öppnar låset – men inte en säkerhetskedja som är hakad inifrån."},
    {"text": "Nej – han kunde inte ha lämnat kupén efteråt.", "ratt": True},
    {"text": "Nej – han lämnade aldrig restaurangvagnen den natten.", "svar": "Jo, han var ute på perrongen i Boden. Något annat hindrar honom."}],
   "slutsats": "Lind kan uteslutas: huvudnyckeln rår inte på kedjorna, och han var ute i Boden."},
  {"id": "s-nyqvist", "kraver": ["f-kedja", "f-duns", "f-ahl-kedja"], "efter": ["s-kupe2"], "fraga": "Fröken Nyqvist var ensam i korridoren när dunsen hördes. Kan hon ha gjort det?", "alternativ": [
    {"text": "Ja – hon stod ensam utanför när det hände.", "svar": "Ensam, ja. Men hur skulle hon ha kommit tillbaka ut i korridoren?"},
    {"text": "Nej – hon satt i restaurangvagnen med Sundin.", "svar": "Hon stod i sovvagnens korridor. Det säger hon själv."},
    {"text": "Nej – ingen kunde ta sig ut i korridoren efteråt.", "ratt": True}],
   "slutsats": "Fröken Nyqvist kan uteslutas. Båda kupéerna var hakade inifrån, så från dem kom ingen ut i korridoren."}
]

fall["losning"] = {"skyldig": "ahl", "hur": "mellandorr", "hur_text": "Genom mellandörren från kupé 2, när tåget lämnade Boden kl. 01.25. Berg öppnade sin regel när hon knackade; efter slaget reglade hon sin egen sida igen.",
  "bevisgrupper": [["f-mellandorr", "f-ahl-vaken"], ["f-ahl-kedja", "f-ahl-vaken"], ["f-mellandorr", "f-ahl-kedja"], ["f-kedja", "f-ahl-kedja", "f-ahl-vaken"]],
  "uteslutningar": {"sundin": ["f-sundin-alibi", "f-kedja"], "nyqvist": ["f-kedja", "f-ahl-kedja"], "lind": ["f-kedja", "f-tidtabell"], "olsson": ["f-kedja", "f-ahl-kedja"]},
  "uteslutningar_text": {
    "sundin": "Olsson såg honom vid bord 4 hela natten. Och ingen kunde ta sig förbi två säkerhetskedjor.",
    "nyqvist": "Hon stod i korridoren – men kupé 3:s dörr var hakad inifrån, och vägen via kupé 2 var också stängd av en kedja.",
    "lind": "Huvudnyckeln öppnar lås, inte säkerhetskedjor. Under stoppet var han på perrongen, och sedan gick han bakåt från främsta vagnen till restaurangvagnen – aldrig genom sovvagnen.",
    "olsson": "Han stod bakom disken i restaurangvagnen hela natten – och utan att passera två kedjor finns ingen väg in."}}
fall["anklagelse"] = {"hur_fraga": "Hur tog sig gärningspersonen in och ut?", "hur_alternativ": [
    {"id": "korridor", "text": "Genom korridordörren, upplåst med huvudnyckeln"},
    {"id": "fonster", "text": "Genom fönstret utifrån, under stoppet i Boden"},
    {"id": "mellandorr", "text": "Genom mellandörren från kupé 2, vid avgången"},
    {"id": "olycka", "text": "Ingen gjorde det – Berg föll och slog sig själv"}], "hur_kravs": False, "bevis_max": 3}
fall["ledtradar"] = [
  {"niva": 1, "kostnad": 10, "kraver": ["f-kedja", "f-fonster-is", "f-vagg4", "f-mellandorr"], "text": "Börja med hur gärningspersonen kom ut ur kupé 3. Korridordörren var hakad inifrån – undersök de andra vägarna: fönstret, väggen mot kupé 4 och mellandörren."},
  {"niva": 2, "kostnad": 25, "kraver": ["f-mellandorr", "f-ahl-kedja"], "text": "Om mellandörren var den enda vägen ut: vart ledde den, och gick det att ta sig vidare därifrån utan att lämna spår? Ta reda på hur det såg ut på andra sidan dörren i morse."},
  {"niva": 3, "kostnad": 50, "kraver": ["f-tidtabell", "f-ahl-kedja", "u-ahl-sov", "u-ahl-lykta"], "text": "Även kupé 2 var stängd inifrån i morse. Pröva det mot var och en av de misstänkta: vem kunde ha blivit kvar bakom båda kedjorna? Läs sedan förhören igen – vems berättelse om natten går inte ihop med sig själv?"}]
fall["aterkoppling"] = {
  "ratt": "Ett låst rum har alltid en dörr man glömmer. Kedjan och isen stängde två vägar, och mellandörren ledde till en kupé som också var hakad inifrån. Fru Ahl var vaken – det avslöjade hon själv med stinsens lykta. Berg hade drivit hennes make i konkurs; hon knackade på mellandörren, han drog undan regeln, och när tåget ryckte igång efter Boden slog hon till.",
  "fel": {
    "sundin": "Ett motiv är inget bevis. Servitören såg honom vid bord 4 hela natten.",
    "lind": "Lind var på perrongen – och en huvudnyckel rår inte på två säkerhetskedjor.",
    "nyqvist": "Fröken Nyqvist stod i korridoren, men kupé 3:s dörr var hakad inifrån. Hur skulle hon ha kommit in – och ut?",
    "olsson": "Olsson stod bakom disken hela natten, och ingen väg in i kupé 3 går förbi två kedjor."},
  "fel_allman": "Kriminalkonstapel Strand rynkar pannan …",
  "forklaring_steg": [
    {"text": "Kedjan på korridordörren var hakad inifrån och fönstret var fastfruset. Gärningspersonen lämnade inte kupé 3 den vägen.", "fynd": ["f-kedja", "f-fonster-is"]},
    {"text": "Väggen mot kupé 4 saknar dörr. Den enda andra utgången är mellandörren till kupé 2 – och regeln på Bergs sida var öppen.", "fynd": ["f-vagg4", "f-mellandorr"]},
    {"text": "Kupé 2:s egen korridordörr var hakad inifrån tills fru Ahl hakade av den kl. 06.15. Den som gick via kupé 2 måste ha stannat där – och där fanns bara fru Ahl.", "fynd": ["f-ahl-kedja"]},
    {"text": "Fru Ahl påstår att hon sov oavbrutet, men hon minns stinsens lykta i Boden. Hon var vaken när fröken Nyqvist hörde dunsen kl. 01.25 – mitt i läkarens tidsfönster.", "fynd": ["f-ahl-vaken", "f-duns", "f-dodstid"]},
    {"text": "Sundin ljög om skulden och mindes fel om kortspelet, men Olsson såg honom i restaurangvagnen hela natten. Lind var på perrongen, och ingen huvudnyckel rår på en kedja.", "fynd": ["f-sundin-alibi", "f-sundin-patiens", "f-skuldsedel"]},
    {"text": "Fru Ahl är skyldig. Berg hade drivit hennes makes firma i konkurs. Hon knackade på mellandörren, Berg drog undan sin regel – och efter slaget reglade hon sin egen sida igen.", "fynd": ["f-konkurs", "f-ahl-firman"]}]}

# Miljöljud per rum (se js/ljud.js)
LJUD = {"kupe3": ["tag"], "korridoren": ["tag", {"typ": "vind", "styrka": 0.6}], "restaurangvagnen": ["tag"]}
for m in fall["moment"]:
  if m["id"] in LJUD: m["payload"]["rum"]["ljud"] = LJUD[m["id"]]

# Hur rummen skrivs i löptext (”Det finns mer att hitta på scenen”, ”Gå till scenen”)
TEXT_I = {"kupe3": "i kupé 3", "korridoren": "i sovvagnskorridoren", "restaurangvagnen": "i restaurangvagnen"}
for m in fall["moment"]:
  if m["id"] in TEXT_I: m["text_i"] = TEXT_I[m["id"]]

fall["planritning"] = {
  "rum": {
    "korridoren": {"pos": [0, 0, 0], "rot": 0},
    "kupe3": {"pos": [2.56, 0, -0.45], "rot": -90},
    "restaurangvagnen": {"pos": [0, 0, -8.34], "rot": 0},
  },
  "kopplingar": [
    {"fran": {"rum": "korridoren", "dorr": "d3"}, "till": {"rum": "kupe3", "dorr": "korridordorr"}, "typ": "dorr", "djup": 0.16, "svang_in": "kupe3", "skjut_riktning": 1},
    {"fran": {"rum": "korridoren", "dorr": "restdorr"}, "till": {"rum": "restaurangvagnen", "dorr": "dorr"}, "typ": "dorr", "djup": 0.24, "svang_in": "restaurangvagnen", "skjut_riktning": 1},
  ],
}

ut = os.path.join(os.path.dirname(__file__), '..', '..', 'fall', 'nattaget-mot-narvik.json')
json.dump(fall, open(ut, 'w'), ensure_ascii=False, indent=2)
print('skrev', os.path.normpath(ut))
