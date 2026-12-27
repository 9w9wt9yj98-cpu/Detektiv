# Så byggdes de egna modellerna

Skripten är underlag, inte en del av spelet: de innehåller sökvägar från datorn där de kördes och behöver justeras innan de körs igen.
Kräver Blender som Python-modul (`pip install bpy`), OpenCV och, för träden, Playwright och npm-paketet `@dgreenheck/ez-tree`.

- `tacke.py` – filten över en kropp: en tygsimulering över grundfiguren (`modeller/tacke.glb`).
- `fordon.py buss|bil` – turistbussen och herrgårdsvagnen (`modeller/buss.glb`, `modeller/bil.glb`).
- `har_passning.py`, `har.py` – passar MakeHumans frisyrer till våra två figurer och bygger hårknuten (`modeller/person_har.glb`).
- `trad.html`, `trad.mjs` – björkar, gran, ek och buske (`modeller/natur_*.glb`).
- `himmel.py` – himmelspanoramat och vattnets krusningar (`texturer/himmel_kvall.webp`, `texturer/vagor_nor.webp`).
- `packa.mjs in.glb ut.glb` – krymper en modell (webp-texturer, kvantiserade hörn) med gltf-transform.
