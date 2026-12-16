# Vem äger elnätet här?

En karta där man klickar på en plats och direkt ser vilket elnätsföretag som har områdeskoncession där, alltså äger lokalnätet. Man ser även regionnätsföretaget, om det finns en områdeskoncession för regionnät, och vilket elområde (SE1–SE4) platsen ligger i.

- **Kartbibliotek:** MapLibre GL JS 4.7.1 (öppen källkod, ingen API-nyckel)
- **Kartdata:** OpenFreeMap (vektortiles från OpenStreetMap, gratis, ingen registrering)
- **Kartstil:** egen MapLibre-stil i `styles/karta.json`
- **Elnätsdata:** Energimarknadsinspektionen (Ei), hämtas live vid varje klick
- **Elområden:** Svenska kraftnät, hämtas live vid varje klick
- **Sökförslag:** Photon (OpenStreetMap-data)

## Kom igång
Kartan måste köras från en webbadress, inte genom att dubbelklicka på `index.html`. Webbläsaren låter nämligen inte en lokal fil läsa stilfilen.

```
# i projektmappen
python3 -m http.server 8000
# öppna http://localhost:8000
```
Det fungerar också med `npx serve` eller tillägget "Live Server" i VS Code.

Publicering: valfri statisk webbhosting, t.ex. GitHub Pages, Netlify, Azure Static Web Apps eller en vanlig webbserver.

## Justera kartans utseende

### Snabbt: `config.js`
- `tema`: hur kartan startar, `'morkt'`, `'ljust'` eller `'auto'` (följer datorns inställning). Besökaren kan byta med reglaget på kartan, och valet sparas i webbläsaren.
- `morkt`: färgerna för mörkt läge. Samma inställningar som för ljust läge, och det som inte anges där hämtas från det ljusa.
- `farger`: färg för land, vatten, skog, bebyggelse, vägar och ortnamn.
- `detaljniva`: `'lag'`, `'medel'` eller `'hog'`.
  - `lag`: land, vatten, motorvägar, städer.
  - `medel`: som ovan, plus skog, vanliga vägar, järnväg och mindre orter.
  - `hog`: allt i stilen, även byggnader, småvägar, gatunamn, lands- och länsgränser.
- `visaMinPosition`: `false` döljer länken "Använd min position", `true` visar den.
- `sokforslag`: `false` stänger av förslagen medan man skriver i sökrutan.
- `elomrade`: `iPanelen` visar elområdet för platsen man klickar på, `paKartan` visar streckade gränser och namnen SE1–SE4. `farg` och `opacitet` styr utseendet.
- `visaFarg`: när företagens färger syns. `'omrade'` färgar bara området man klickar på, `'foretag'` färgar alla områden som samma företag har och `'alltid'` visar alla färger hela tiden.
- `nat`: nätområdenas opacitet och neutrala färger. Företagens egna färger står i `js/foretag.js`: en rad per företag med namn och färg. I mörkt läge ljusas mörka färger upp automatiskt.
- `temaPlats`: var reglaget för ljust och mörkt läge ligger, `'topp'`, `'nere-vanster'` eller `'nere-hoger'`.
- `utanfor`: den mörka ytan över allt utanför Sverige. `opacitet` 0 stänger av den, 1 gör den helt svart. När den är på visas bara etiketter i Sverige.

### På djupet: stilfilen i Maputnik
1. Öppna https://maplibre.org/maputnik/
2. Välj **Open**, ladda upp `styles/karta.json`.
3. Ändra färger, linjebredder och typsnitt. Ange vid vilken zoomnivå varje lager ska synas (`minzoom`/`maxzoom`). Det är så du styr detaljrikedomen per zoomnivå.
4. Välj **Export** och spara över `styles/karta.json`.
5. Ta bort raderna för de färger du ändrat under `farger` i `config.js`. Färgerna där går alltid före stilfilens, så annars syns inte ändringen. På samma sätt styr `detaljniva` vilka lager som visas. Välj `'hog'` för att visa alla lager.

Lager i stilen (namnen används i `js/app.js` för färger och detaljnivå. Byter du namn på ett lager i Maputnik, uppdatera då `FARGLAGER` och `DETALJ` i `app.js`):

| Lager | Innehåll |
| --- | --- |
| land | Bakgrund (landmassa) |
| skog, park | Skog och parker |
| bebyggelse | Bostads- och industriområden |
| vatten, vattendrag | Sjöar, hav, älvar |
| byggnader | Byggnader (zoom 14+) |
| vagar-sma, vagar, motorvagar, jarnvag | Vägnät och järnväg |
| granser | Lands- och länsgränser |
| vagnamn, vattennamn, ortnamn-sma, ortnamn | Etiketter |

Stilen använder OpenMapTiles-schemat. Tillgängliga typsnitt på OpenFreeMap är t.ex. `Noto Sans Regular`, `Noto Sans Bold` och `Noto Sans Italic`.

## Projektets struktur
```
index.html          Sidan (panel + karta)
css.css             Panelens utseende
config.js           Färger, detaljnivå, startvy
styles/karta.json   Kartstilen (MapLibre style spec)
data/sverige.json   Sveriges kontur, för den mörka ytan utanför Sverige
js/foretag.js       De 30 största nätföretagens färger
js/ei.js            Uppslag mot Ei:s data, oberoende av kartbibliotek
js/svk.js           Elområden från Svenska kraftnät, oberoende av kartbibliotek
js/sok.js           Förslag medan man skriver, oberoende av kartbibliotek
js/app.js           Karta, färger/detaljnivå, klick, adressökning
```

## Datakällor och villkor
- **Nätkoncessioner för område** från Energimarknadsinspektionen. Licens CC0 1.0. Gränserna är ungefärliga, med små glipor och överlapp, och datat uppdateras ungefär var sjätte månad. Ei byter lager-id vid uppdatering, men koden hittar själv aktuellt lager.
  - Lokalnät: `https://services5.arcgis.com/Ffl7K2y4MZ3it6C6/ArcGIS/rest/services/Omradeskoncessioner_lokalnat/FeatureServer`
  - Regionnät: `https://services5.arcgis.com/Ffl7K2y4MZ3it6C6/ArcGIS/rest/services/Omradeskoncessioner_regionnat/FeatureServer`
  - Fält: `FöretagNamn`, `KONCESSION`, `Spanning` (kV), `Teknisk_specifikation`, `Enhet`
- **Elområden** från Svenska kraftnäts nätområdeskarta, samma tjänst som natomraden.se använder. Elområdet i panelen hämtas ur nätområdet på platsen. Linjerna på kartan är ungefärliga, enligt Svenska kraftnät. Svenska kraftnät anger ingen licens för datat, så ange dem som källa och fråga dem innan tjänsten används kommersiellt.
- **Sveriges kontur** (`data/sverige.json`) är gjord av OpenStreetMap-data via paketet `@geo-maps/countries-coastline-100m` 0.6.0. Licens ODbL, © OpenStreetMap contributors. Den används för landgränserna (cirka 100 m noggrannhet). Kusten kommer från kartans egna havsdata.
- **OpenFreeMap:** gratis och utan nyckel. Den publika tjänsten levereras i befintligt skick och kan ändras eller upphöra. Man kan byta till en annan leverantör av vektortiles, t.ex. MapTiler, eller drifta OpenFreeMap själv. Då behöver bara `sources` och `glyphs` i stilfilen ändras.
- **Attribution:** OpenStreetMap och OpenFreeMap ska anges på kartan. Det görs redan i kartans hörn.
- **Adressökning med Sök-knappen:** Nominatim (OpenStreetMap). Högst en sökning per sekund för hela sidan. Nominatim förbjuder förslag medan man skriver.
- **Förslag medan man skriver:** Photon (photon.komoot.io, OpenStreetMap). Gratis vid rimlig användning, men många sökningar bromsas och tjänsten har ingen garanti. Det man skriver skickas till Photon, som drivs av företaget komoot. Vid mer trafik krävs en annan geokodningstjänst.

## Idéer för nästa steg
- Länk till nätföretagets webbplats och kundservice.
- Svenska kartdata från Lantmäteriet (Topografi Visning, vector tiles). Kräver avtal och licens.
