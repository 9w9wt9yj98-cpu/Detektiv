# Texturer – källor och licenser

Fotograferade PBR-texturer för golv, väggar, panel och tak i den verkliga stilen, som är spelets standard (`js/tre/ytor.js`; inte i den enkla `?stil=vanlig`).
Där inget annat anges kommer de från [Poly Haven](https://polyhaven.com) och är licensierade **CC0 1.0** (public domain).

Bearbetning: 1k-versionen (jpg) har sparats som WebP: färg (`_diff`, kvalitet 80), normalkarta (`_nor`, OpenGL-varianten,
kvalitet 85) och matthet (`_rough`, gröna kanalen ur Poly Havens ARM-karta, kvalitet 80).

| Filer | Textur | Upphovspersoner | Källa | Licens | Används till |
|---|---|---|---|---|---|
| `wood_floor_worn_*` | Wood Floor Worn | Dimitrios Savva | https://polyhaven.com/a/wood_floor_worn | CC0 1.0 | Trägolv (standard), färgat mot rummets golvfärg |
| `herringbone_parquet_*` | Herringbone Parquet | Sergej Majboroda, Jenelle van Heerden | https://polyhaven.com/a/herringbone_parquet | CC0 1.0 | Fiskbensparkett (`rum.verklig_golv: "fiskben"`) |
| `floor_tiles_06_*` | Floor Tiles 06 | Rob Tuytel | https://polyhaven.com/a/floor_tiles_06 | CC0 1.0 | Stengolv (`golv.typ: "sten"`) |
| `cobblestone_floor_05_*` | Cobblestone Floor 05 | Rob Tuytel | https://polyhaven.com/a/cobblestone_floor_05 | CC0 1.0 | Gatsten (`rum.verklig_golv: "kullersten"`, gatan i fall 5) |
| `plastered_wall_04_*` | Plastered Wall 04 | Rob Tuytel | https://polyhaven.com/a/plastered_wall_04 | CC0 1.0 | Struktur under tapet, puts och fasader, och i taket |
| `dark_wood_*` | Dark Wood | Dimitrios Savva, Dario Barresi, Rico Cilliers | https://polyhaven.com/a/dark_wood | CC0 1.0 | Ådring i väggpanelen; fanérade träväggar (`rum.verklig_vagg: "tra"`, sovvagnen i fall 2) |
| `castle_wall_slates_*` | Castle Wall Slates | Rob Tuytel | https://polyhaven.com/a/castle_wall_slates | CC0 1.0 | Stenväggar (`rum.vagg: "sten"`, fyrtornet i fall 6): natursten med kalkbruk |
| `rock_tile_floor_02_*` | Rock Tile Floor 02 | Charlotte Baglioni | https://polyhaven.com/a/rock_tile_floor_02 | CC0 1.0 | Stenhällar (`rum.verklig_golv: "hallar"`, fyrtornet i fall 6) |
| `metal_plate_02_*` | Metal Plate 02 | Rob Tuytel | https://polyhaven.com/a/metal_plate_02 | CC0 1.0 | Järngolv (`golv.typ: "jarn"`, lanternan i fall 6): nitade plåtar |
| `brown_planks_05_*` | Brown Planks 05 | Rob Tuytel | https://polyhaven.com/a/brown_planks_05 | CC0 1.0 | Träpanel (`rum.vagg: "trapanel"`, stugorna i fall 6), färgad mot panelens färg |
| `himmel_kvall.webp` | Spruit Sunrise (HDRI), beskuren och bearbetad: halva varvet, grönare träd, lättare moln | Greg Zaal | https://polyhaven.com/a/spruit_sunrise (hämtad ur three.js exempel) | CC0 1.0 | Himlen i fall 3, 4 och 10 och utsikten genom dagsljusfönster |
| `vagor_nor.webp` | Vattenkrusningar | Egen | `verktyg/modeller/himmel.py` | Spelets egen | Vattnet i fall 3 och 10 |
| `gras_diff.webp`, `grus_diff.webp`, `grus_nor.webp` | Gräs och jord ur EZ-Tree (jorden omfärgad till grus) | Dan Greenheck | https://github.com/dgreenheck/ez-tree | MIT (`modeller/LICENS-ez-tree.txt`) | Marken i fall 3 och 4 |
| `hud_man_*`, `hud_kvinna_*` | Hud, medelålders och äldre (`middleage_/old_caucasian_male/female`) | MakeHuman-projektet | https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html | CC0 1.0 | Personernas ålder |

Licenstext: https://creativecommons.org/publicdomain/zero/1.0/ – Poly Havens licensvillkor: https://polyhaven.com/license
