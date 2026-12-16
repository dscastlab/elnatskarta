// MapLibre + OpenFreeMap + Ei-uppslag
{
const cfg = window.APP_CONFIG || {};
const res = document.getElementById('res');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---- Tema (mörkt/ljust) ----
// Ljust läge ligger direkt i config.js, mörkt läge i config.js under "morkt".
const STANDARD = {
  nat: { foretagOpacitet: 0.25,
    ovrigaFarg: '#c9cecf', ovrigaOpacitet: 0.75, ovrigaValdFarg: '#4d5b66', ovrigaValdOpacitet: 0.4, kantFarg: '#a9b2b3', valdFarg: 'foretag' },
  utanfor: { farg: '#000000', opacitet: 0.15 },
  elomrade: { iPanelen: true, paKartan: true, farg: '#4d5b66', opacitet: 0.8 }
};
const FORETAG = window.NATFORETAG || []; // js/foretag.js
const systemMorkt = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : { matches: false };
const sparat = { las() { try { return localStorage.getItem('tema'); } catch { return null; } },
                 spara(v) { try { localStorage.setItem('tema', v); } catch { /* valet gäller då bara det här besöket */ } } };
const visaFarg = cfg.visaFarg || 'alltid'; // 'omrade', 'foretag' eller 'alltid'
let morkt, farger, nat, utanfor, elomrade;

// Ljusa upp en mörk färg så mycket att den syns mot den mörka kartan. Kulör och mättnad behålls.
function ljusna(hex, minst = 0.22) {
  const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(...rgb), min = Math.min(...rgb), d = max - min;
  let L = (max + min) / 2;
  const S = d ? d / (1 - Math.abs(2 * L - 1)) : 0;
  const H = !d ? 0 : max === rgb[0] ? ((rgb[1] - rgb[2]) / d + 6) % 6 : max === rgb[1] ? (rgb[2] - rgb[0]) / d + 2 : (rgb[0] - rgb[1]) / d + 4;
  const tillRgb = l => [0, 8, 4].map(n => { const k = (n + H * 2) % 12; return l - S * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); });
  const ljus = c => c.map(v => v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92)
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  while (ljus(tillRgb(L)) < minst && L < 0.95) L += 0.02;
  return '#' + tillRgb(L).map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
}

function valjTema(m) {
  const x = (m && cfg.morkt) || {};
  morkt = m;
  farger = { ...cfg.farger, ...x.farger };
  nat = { ...STANDARD.nat, ...cfg.nat, ...x.nat };
  nat.foretag = FORETAG.map(f => ({ ...f, farg: m ? ljusna(f.farg) : f.farg, opacitet: nat.foretagOpacitet }));
  utanfor = { ...STANDARD.utanfor, ...cfg.utanfor, ...x.utanfor };
  elomrade = { ...STANDARD.elomrade, ...cfg.elomrade, ...x.elomrade };
  document.documentElement.dataset.tema = m ? 'morkt' : 'ljust';
  document.getElementById('tema').checked = m;
  // Teckenförklaringen behövs bara när färgerna syns hela tiden. Annars står företaget i panelen vid klick.
  document.getElementById('forklaring').hidden = visaFarg !== 'alltid';
  // Teckenförklaringen visar färgerna som de ser ut på kartan, alltså blandade med landfärgen
  const rad = (farg, opacitet, text) => `<span><i style="background:color-mix(in srgb, ${esc(farg)} ${opacitet * 100}%, ${esc(farger.land || '#ffffff')})"></i>${esc(text)}</span>`;
  document.getElementById('forklaring').innerHTML =
    nat.foretag.map(f => rad(f.farg, f.opacitet, f.etikett || f.namn)).join('') + rad(nat.ovrigaFarg, nat.ovrigaOpacitet, 'Övriga nätföretag');
}

const startTema = () => {
  const t = sparat.las() || cfg.tema || 'auto';
  return t === 'auto' ? systemMorkt.matches : t === 'morkt';
};
valjTema(startTema());

// Företagets plats i listan i js/foretag.js, eller -1 för övriga
const grupp = namn => FORETAG.findIndex(f => namn.toLowerCase().startsWith(f.namn.toLowerCase()));

document.querySelector('.vaxel')?.classList.add(cfg.temaPlats || 'topp');

// Vilka stillager som styrs av respektive färgnyckel i config.js
const FARGLAGER = {
  land: [['land', 'background-color']],
  vatten: [['vatten', 'fill-color'], ['vattendrag', 'line-color']],
  skog: [['skog', 'fill-color'], ['park', 'fill-color']],
  bebyggelse: [['bebyggelse', 'fill-color']],
  vagar: [['vagar', 'line-color'], ['vagar-sma', 'line-color']],
  motorvagar: [['motorvagar', 'line-color']],
  jarnvag: [['jarnvag', 'line-color']],
  byggnader: [['byggnader', 'fill-color']],
  granser: [['granser', 'line-color']],
  ortnamn: [['ortnamn', 'text-color'], ['ortnamn-sma', 'text-color']],
  vagnamn: [['vagnamn', 'text-color']],
  vattennamn: [['vattennamn', 'text-color']],
  textkant: ['ortnamn', 'ortnamn-sma', 'vagnamn', 'vattennamn'].map(l => [l, 'text-halo-color'])
};

// Vilka lager som visas på respektive detaljnivå
const DETALJ = {
  lag: ['land', 'vatten', 'motorvagar', 'ortnamn', 'vattennamn'],
  medel: ['land', 'vatten', 'vattendrag', 'skog', 'park', 'bebyggelse', 'vagar', 'motorvagar', 'jarnvag', 'ortnamn', 'ortnamn-sma', 'vattennamn'],
  hog: null // null = alla lager i stilen
};

// Stilfilens egna färger. Används för det som inte anges i config.js.
const stilfarg = {};

function visaDetaljniva() {
  const keep = DETALJ[cfg.detaljniva || 'medel'];
  for (const l of map.getStyle().layers) {
    if (l.id.startsWith('ei-')) continue;
    map.setLayoutProperty(l.id, 'visibility', !keep || keep.includes(l.id) ? 'visible' : 'none');
  }
}

// Sätt alla kartans färger efter valt tema
function farglagg() {
  const satt = (lager, egenskap, varde) => { if (map.getLayer(lager)) map.setPaintProperty(lager, egenskap, varde); };
  for (const [key, targets] of Object.entries(FARGLAGER))
    for (const [lager, egenskap] of targets) {
      if (!map.getLayer(lager)) continue;
      const id = lager + '/' + egenskap;
      if (!(id in stilfarg)) stilfarg[id] = map.getPaintProperty(lager, egenskap);
      satt(lager, egenskap, farger[key] || stilfarg[id]);
    }
  // Ett värde per företag i listan, annars värdet för övriga
  const perForetag = (egenskap, ovriga) => nat.foretag.length
    ? ['match', ['get', 'grupp'], ...nat.foretag.flatMap((f, i) => [i, f[egenskap]]), ovriga] : ovriga;
  const vidKlick = visaFarg !== 'alltid';
  const farg = perForetag('farg', vidKlick ? nat.ovrigaValdFarg : nat.ovrigaFarg);
  const opacitet = perForetag('opacitet', vidKlick ? nat.ovrigaValdOpacitet : nat.ovrigaOpacitet);
  satt('ei-fyllning', 'fill-color', farg);
  satt('ei-fyllning', 'fill-opacity', !vidKlick ? opacitet
    : visaFarg === 'foretag' && valtForetag ? ['case', ['==', ['get', 'foretag'], valtForetag], opacitet, 0] : 0);
  satt('ei-vald-yta', 'fill-color', farg);
  satt('ei-vald-yta', 'fill-opacity', visaFarg === 'omrade' ? opacitet : 0);
  satt('ei-kant', 'line-color', nat.kantFarg);
  satt('ei-vald', 'line-color', nat.valdFarg === 'foretag' ? perForetag('farg', nat.ovrigaValdFarg) : nat.valdFarg);
  if (map.getLayer('vatten')) satt('ei-hav', 'fill-color', map.getPaintProperty('vatten', 'fill-color'));
  satt('ei-elomrade', 'line-color', elomrade.farg);
  satt('ei-elomrade', 'line-opacity', elomrade.opacitet);
  satt('ei-elomrade-namn', 'text-color', elomrade.farg);
  satt('ei-elomrade-namn', 'text-halo-color', farger.textkant || farger.land || '#ffffff');
  for (const lager of ['ei-hav-mork', 'ei-utanfor']) {
    satt(lager, 'fill-color', utanfor.farg);
    satt(lager, 'fill-opacity', utanfor.opacitet);
  }
  visaUtanfor();
}

const map = new maplibregl.Map({
  container: 'map',
  style: cfg.styleFile || 'styles/karta.json',
  center: cfg.center || [16.5, 62.5],
  zoom: cfg.zoom || 4.3,
  attributionControl: { customAttribution: '<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> | Nätområden © Energimarknadsinspektionen | Elområden © Svenska kraftnät' }
});
map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

// Källtexten ska alltid synas. På mobil läggs panelen ovanför den, och höjden ändras när texten fälls ihop.
const kalltext = document.querySelector('.maplibregl-ctrl-attrib');
if (kalltext) new ResizeObserver(() =>
  document.documentElement.style.setProperty('--kalla', kalltext.offsetHeight + 'px')).observe(kalltext);

// Upp till 640 px bredd lägger MapLibre källtexten bakom en i-knapp, men öppnar den från start. Ha den stängd i stället.
// Källorna står då i rutan (.bara-mobil i index.html), eftersom OpenStreetMap kräver att de syns när kartan öppnas.
let iKnapp = false;
function stangKalltext() {
  const nu = !!kalltext?.classList.contains('maplibregl-compact');
  if (nu && !iKnapp) kalltext.classList.remove('maplibregl-compact-show');
  iKnapp = nu;
}
stangKalltext();
map.on('resize', stangKalltext); // t.ex. när man vrider telefonen

const pinEl = document.createElement('div'); pinEl.className = 'pin';
const pin = new maplibregl.Marker({ element: pinEl });

const EMPTY = { type: 'FeatureCollection', features: [] };

let valtForetag = null; // företaget man senast klickat på
let klar = false; // true när kartans lager finns och kan färgläggas

map.on('load', async () => {
  visaDetaljniva();

  // Lagren skapas här utan färger, som sätts av farglagg(). Allt läggs under kartans etiketter.
  const under = firstSymbolLayer();

  // Nätområden (lokalnät): företagen i js/foretag.js i egna färger, övriga i en gemensam
  map.addSource('ei-omraden', { type: 'geojson', data: EMPTY });
  map.addLayer({ id: 'ei-fyllning', type: 'fill', source: 'ei-omraden', paint: { 'fill-antialias': false } }, under);
  map.addLayer({ id: 'ei-kant', type: 'line', source: 'ei-omraden',
    paint: { 'line-width': ['interpolate', ['linear'], ['zoom'], 4, 0.4, 10, 1.2] } }, under);

  // Markerat område
  map.addSource('ei-vald', { type: 'geojson', data: EMPTY });
  map.addLayer({ id: 'ei-vald-yta', type: 'fill', source: 'ei-vald', paint: { 'fill-antialias': false } }, under);
  map.addLayer({ id: 'ei-vald', type: 'line', source: 'ei-vald', paint: { 'line-width': 2.5 } }, under);

  // Ei:s områden går långt ut i havet. Rita havet ovanpå dem, så att färgen slutar vid kusten.
  // Den mörka ytan över havet använder samma kustlinje och ligger överst.
  if (map.getLayer('vatten')) {
    const hav = { type: 'fill', source: 'omt', 'source-layer': 'water', filter: ['==', ['get', 'class'], 'ocean'] };
    map.addLayer({ ...hav, id: 'ei-hav' }, under);
    map.addLayer({ ...hav, id: 'ei-hav-mork', paint: { 'fill-antialias': false } }, under);
  }

  if (elomrade.paKartan) laggTillElomraden();

  klar = true;
  farglagg();
  visaDeladPlats();

  try {
    const gj = await Ei.allAreas(0.001);
    for (const f of gj.features) {
      const namn = Ei.info(f.properties).foretag;
      f.properties.foretag = namn;
      f.properties.grupp = grupp(namn);
    }
    map.getSource('ei-omraden').setData(gj);
  } catch { /* områdena är bara bakgrund – uppslag vid klick fungerar ändå */ }
});

// Den mörka ytan utanför Sverige (utanfor.opacitet i config.js). När den är på visas bara etiketter i Sverige.
// data/sverige.json har två delar: 'utanfor' är ytan över grannländerna (delad i rutor för att ritas rätt, och
// med marginal ut i havet som täcks av kartans eget hav) och 'grov' är en enkel Sverigekontur för etiketterna.
let kontur = null;      // löfte om konturfilen, hämtas först när den behövs
const hamtaKontur = () => kontur ??= fetch('data/sverige.json').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
const stilfilter = {};  // etiketternas filter i stilfilen

async function visaUtanfor() {
  const pa = () => utanfor.opacitet > 0;
  if (!pa() && !kontur) return;
  try {
    const gj = await hamtaKontur();
    const del = id => gj.features.find(f => f.properties.id === id).geometry;
    if (!map.getSource('ei-utanfor')) {
      map.addSource('ei-utanfor', { type: 'geojson', tolerance: 0.2,
        data: { type: 'Feature', properties: {}, geometry: del('utanfor') } });
      // Utan kantutjämning, annars syns skarvarna mellan rutorna. Under havet, som mörkas för sig.
      map.addLayer({ id: 'ei-utanfor', type: 'fill', source: 'ei-utanfor',
        paint: { 'fill-color': utanfor.farg, 'fill-opacity': utanfor.opacitet, 'fill-antialias': false } },
        map.getLayer('ei-hav') ? 'ei-hav' : firstSymbolLayer());
    }
    const inom = ['within', del('grov')];
    for (const l of map.getStyle().layers) {
      if (l.type !== 'symbol') continue;
      if (!(l.id in stilfilter)) stilfilter[l.id] = l.filter || null;
      const f = stilfilter[l.id];
      map.setFilter(l.id, pa() ? (f ? ['all', f, inom] : inom) : f);
    }
  } catch { kontur = null; /* utan konturfilen mörkas bara havet */ }
}

// ---- Elområden (SE1–SE4) på kartan ----
// Var namnen står när man ser hela Sverige. Vid klick står elområdet i panelen.
const ELOMRADESNAMN = { SE1: [19.6, 66.9], SE2: [15.6, 63.9], SE3: [14.9, 59.9], SE4: [14.3, 56.45] };

function laggTillElomraden() {
  map.addSource('ei-elomrade', { type: 'geojson', data: EMPTY });
  // Under havet, så att linjerna slutar vid kusten
  map.addLayer({ id: 'ei-elomrade', type: 'line', source: 'ei-elomrade',
    paint: { 'line-width': ['interpolate', ['linear'], ['zoom'], 4, 1.5, 10, 2.5], 'line-dasharray': [3, 2] } },
    map.getLayer('ei-hav') ? 'ei-hav' : firstSymbolLayer());
  map.addSource('ei-elomrade-namn', { type: 'geojson', data: { type: 'FeatureCollection',
    features: Object.entries(ELOMRADESNAMN).map(([kod, coordinates]) => ({ type: 'Feature', properties: { kod }, geometry: { type: 'Point', coordinates } })) } });
  map.addLayer({ id: 'ei-elomrade-namn', type: 'symbol', source: 'ei-elomrade-namn', maxzoom: 7.5,
    layout: { 'text-field': ['get', 'kod'], 'text-font': ['Noto Sans Bold'], 'text-size': 14, 'text-letter-spacing': 0.06 },
    paint: { 'text-halo-width': 1.5 } });
  Promise.all([Svk.granser(), hamtaKontur()]).then(([gj, sverige]) => {
    const grov = sverige.features.find(f => f.properties.id === 'grov').geometry;
    map.getSource('ei-elomrade').setData(klippTillSverige(gj, grov));
  }).catch(() => { /* gränserna är bara bakgrund, uppslaget vid klick fungerar ändå */ });
}

// Svenska kraftnäts gränslinjer fortsätter in i Norge. Behåll bara delarna i Sverige.
function klippTillSverige(gj, sverige) {
  const ytor = sverige.type === 'Polygon' ? [sverige.coordinates] : sverige.coordinates;
  const iRing = ([x, y], ring) => ring.reduce((inne, [ax, ay], i) => {
    const [bx, by] = ring[(i || ring.length) - 1];
    return (ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !inne : inne;
  }, false);
  const inne = p => ytor.some(([yttre, ...hal]) => iRing(p, yttre) && !hal.some(h => iRing(p, h)));
  const linjer = [];
  for (const { geometry: g } of gj.features)
    for (const linje of g.type === 'LineString' ? [g.coordinates] : g.coordinates) {
      let del = [];
      const avsluta = () => { if (del.length > 1) linjer.push(del); del = []; };
      linje.forEach((b, i) => {
        const a = linje[i - 1] || b;
        // Dela långa sträckor i bitar om ungefär 1 km, så att linjen kapas nära riksgränsen
        const n = Math.max(1, Math.ceil(Math.hypot((b[0] - a[0]) / 2, b[1] - a[1]) / 0.01));
        for (let k = 1; k <= n; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
          if (inne(p)) del.push(p); else avsluta();
        }
      });
      avsluta();
    }
  return { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: linjer } };
}

// Byt tema med reglaget, eller när datorns inställning ändras (om tema är 'auto' och inget val sparats)
function bytTema(m) {
  valjTema(m);
  if (klar) farglagg();
}
document.getElementById('tema').addEventListener('change', e => {
  bytTema(e.target.checked);
  sparat.spara(morkt ? 'morkt' : 'ljust');
});
systemMorkt.addEventListener?.('change', () => bytTema(startTema()));

function firstSymbolLayer() {
  const l = map.getStyle().layers.find(l => l.type === 'symbol');
  return l ? l.id : undefined;
}

// Varje klick, sökning och positionsbegäran får ett nummer. Bara den senaste får ändra panelen och kartan,
// så att ett långsamt svar aldrig skriver över ett nyare.
let senaste = 0;


// Markera området man klickat på och visa företagets färg (eller ta bort markeringen)
function markera(omrade) {
  const src = map.getSource('ei-vald');
  if (src) src.setData(omrade
    ? { ...omrade.feature, properties: { ...omrade.feature.properties, grupp: grupp(omrade.foretag) } } : EMPTY);
  const foretag = omrade ? omrade.foretag : null;
  if (foretag === valtForetag) return;
  valtForetag = foretag;
  if (visaFarg === 'foretag' && klar) farglagg();
}

async function lookup(lat, lng, franLank = false) {
  const nr = ++senaste;
  // Väljer man en ny plats gäller inte den delade länken i adressfältet längre
  if (!franLank && location.hash) history.replaceState(null, '', location.pathname + location.search);
  pin.setLngLat([lng, lat]).addTo(map);
  res.style.display = 'block';
  res.textContent = 'Söker…';
  markera(null);
  // Elområdet hämtas från Svenska kraftnät samtidigt, men får aldrig försena svaret om vem som äger nätet. null = misslyckades
  const omrade = elomrade.iPanelen ? Svk.elomrade(lat, lng).catch(() => null) : null;
  try {
    const [lok, reg] = await Promise.all([Ei.at('lokal', lat, lng, true), Ei.at('region', lat, lng).catch(() => null)]); // null = frågan misslyckades
    if (nr !== senaste) return;
    markera(lok[0] || null);
    let html = lok.length
      ? lok.map(a => `<div class="lbl">Lokalnät</div><div class="owner">${esc(a.foretag)}</div>
          <div class="row">Koncession ${esc(a.koncession)}${a.spanningKv ? ' · upp till ' + esc(a.spanningKv) + ' kV' : ''}</div>`).join('')
      : '<div class="owner" style="font-size:17px">Ingen områdeskoncession hittades här</div><div class="row">Punkten kan ligga i en glipa mellan områden, i vatten eller utanför Sverige.</div>';
    if (!reg) html += '<div class="lbl">Regionnät (områdeskoncession)</div><div class="row">Kunde inte hämtas just nu.</div>';
    else if (reg.length) html += '<div class="lbl">Regionnät (områdeskoncession)</div>' + reg.map(a => `<div class="row" style="color:var(--ink)">${esc(a.foretag)}</div>`).join('');
    if (omrade) html += '<div id="elomrade"></div>';
    html += `<div class="row" style="margin-top:8px">${lat.toFixed(5)}, ${lng.toFixed(5)}</div>
      <button class="sec dela" type="button">Kopiera länk till platsen</button>`;
    res.innerHTML = html;
    const knapp = res.querySelector('.dela');
    knapp.addEventListener('click', () => dela(knapp, lat, lng));
    if (omrade) visaElomrade(res.querySelector('#elomrade'), omrade, nr, lok.length > 0);
  } catch {
    if (nr !== senaste) return;
    res.textContent = 'Kunde inte nå Energimarknadsinspektionens karttjänst. Försök igen.';
  }
}

async function visaElomrade(ruta, hamtning, nr, iSverige) {
  const visa = text => { ruta.innerHTML = `<div class="lbl">Elområde</div><div class="row" style="color:var(--ink)">${esc(text)}</div>`; };
  const svar = await Promise.race([hamtning, new Promise(r => setTimeout(r, 0, 'vantar'))]);
  if (svar === 'vantar') visa('Hämtar…');
  const lista = await hamtning;
  if (nr !== senaste) return;
  if (!lista) visa('Kunde inte hämtas just nu.');
  else if (lista.length) visa(lista.map(o => o.namn ? `${o.kod} (${o.namn})` : o.kod).join(' eller '));
  else if (iSverige) visa('Uppgift saknas för platsen.');
  else ruta.innerHTML = '';
}

map.on('click', e => lookup(e.lngLat.lat, e.lngLat.lng));

// Dela en plats: länken har formen …/#latitud,longitud,zoom
async function dela(knapp, lat, lng) {
  const url = `${location.origin}${location.pathname}#${lat.toFixed(5)},${lng.toFixed(5)},${map.getZoom().toFixed(1)}`;
  try {
    await navigator.clipboard.writeText(url);
    knapp.textContent = 'Länken är kopierad';
    setTimeout(() => { knapp.textContent = 'Kopiera länk till platsen'; }, 2500);
  } catch { // webbläsaren nekar åtkomst till urklipp: visa länken markerad i stället
    const falt = Object.assign(document.createElement('input'), { className: 'lank', readOnly: true, value: url });
    knapp.replaceWith(falt);
    falt.select();
  }
}

// Läs en delad plats ur adressen. Ger null om den saknas, är felaktig eller ligger långt utanför Sverige.
function platsUrAdress() {
  const m = location.hash.match(/^#(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?:,(\d+(?:\.\d+)?))?$/);
  if (!m) return null;
  const lat = +m[1], lng = +m[2], zoom = m[3] ? Math.min(Math.max(+m[3], 4), 17) : 12;
  return lat >= 54 && lat <= 70 && lng >= 9 && lng <= 26 ? { lat, lng, zoom } : null;
}

function visaDeladPlats() {
  const p = platsUrAdress();
  if (!p) return;
  map.jumpTo({ center: [p.lng, p.lat], zoom: p.zoom });
  lookup(p.lat, p.lng, true);
}
window.addEventListener('hashchange', visaDeladPlats);

function goTo(lat, lng) {
  map.flyTo({ center: [lng, lat], zoom: 12 });
  lookup(lat, lng);
}

document.getElementById('sok').addEventListener('submit', async e => {
  e.preventDefault();
  const q = document.getElementById('q').value.trim();
  if (!q) return;
  const forsta = forslagen.text === q ? forslagen.lista[0] : null;
  stangForslag();
  if (forslagen.valt?.text === q) return goTo(forslagen.valt.f.lat, forslagen.valt.f.lng); // samma förslag en gång till
  const nr = ++senaste;
  res.style.display = 'block'; res.textContent = 'Söker adress…';
  try {
    // Nominatim (OpenStreetMap) – gratis, högst ca 1 sökning/sekund.
    const j = await fetch('https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ q, format: 'json', limit: 1, countrycodes: 'se' })).then(r => r.json());
    if (nr !== senaste) return;
    if (!j.length && forsta) return goTo(forsta.lat, forsta.lng); // t.ex. en halvskriven ort
    if (!j.length) { res.textContent = 'Hittade ingen plats med det namnet.'; return; }
    goTo(+j[0].lat, +j[0].lon);
  } catch { if (nr === senaste) res.textContent = 'Adressökningen fungerar inte just nu. Klicka i kartan i stället.'; }
});

// ---- Förslag medan man skriver (js/sok.js) ----
// Styrs med mus eller med pil upp, pil ner, Enter och Escape.
const falt = document.getElementById('q'), lista = document.getElementById('forslag');
const forslagen = { text: '', lista: [], vald: -1, valt: null, timer: 0, avbryt: null };

// Stäng listan och avbryt pågående hämtning, så att ett sent svar inte öppnar den igen
function stangForslag() {
  clearTimeout(forslagen.timer);
  forslagen.avbryt?.abort();
  Object.assign(forslagen, { text: '', lista: [], vald: -1 });
  lista.hidden = true;
  falt.setAttribute('aria-expanded', 'false');
  falt.removeAttribute('aria-activedescendant');
}

function markeraForslag(i) {
  forslagen.vald = i;
  [...lista.children].forEach((li, n) => li.setAttribute('aria-selected', String(n === i)));
  if (i < 0) falt.removeAttribute('aria-activedescendant');
  else falt.setAttribute('aria-activedescendant', 'forslag-' + i);
}

function valjForslag(i) {
  const f = forslagen.lista[i];
  if (!f) return;
  falt.value = f.under ? `${f.rubrik}, ${f.under}` : f.rubrik;
  stangForslag();
  forslagen.valt = { text: falt.value, f };
  goTo(f.lat, f.lng);
}

async function hamtaForslag(text) {
  const avbryt = forslagen.avbryt = new AbortController();
  try {
    const c = map.getCenter(), zoom = map.getZoom();
    // Har man zoomat in kommer träffar i närheten först
    const svar = await Sok.forslag(text, { signal: avbryt.signal, nara: zoom >= 8 ? { lat: c.lat, lng: c.lng, zoom } : null });
    if (avbryt.signal.aborted) return;
    if (!svar.length) return stangForslag();
    Object.assign(forslagen, { text, lista: svar });
    lista.innerHTML = svar.map((f, i) => `<li id="forslag-${i}" role="option" aria-selected="false">${esc(f.rubrik)}${f.under ? `<small>${esc(f.under)}</small>` : ''}</li>`).join('');
    lista.hidden = false;
    falt.setAttribute('aria-expanded', 'true');
    markeraForslag(-1);
  } catch { if (!avbryt.signal.aborted) stangForslag(); /* Sök-knappen fungerar ändå */ }
}

if (cfg.sokforslag !== false) {
  falt.addEventListener('input', () => {
    clearTimeout(forslagen.timer);
    forslagen.avbryt?.abort();
    const text = falt.value.trim();
    if (text.length < 3) return stangForslag();
    // Vänta tills man slutat skriva en kort stund, för att inte belasta den kostnadsfria tjänsten
    forslagen.timer = setTimeout(hamtaForslag, 350, text);
  });
  falt.addEventListener('keydown', e => {
    if (lista.hidden) return;
    const n = forslagen.lista.length;
    if (e.key === 'ArrowDown') markeraForslag((forslagen.vald + 1) % n);
    else if (e.key === 'ArrowUp') markeraForslag((forslagen.vald < 1 ? n : forslagen.vald) - 1);
    else if (e.key === 'Escape') stangForslag();
    else if (e.key === 'Enter' && forslagen.vald >= 0) valjForslag(forslagen.vald);
    else return;
    e.preventDefault();
  });
  falt.addEventListener('blur', stangForslag);
  lista.addEventListener('mousedown', e => e.preventDefault()); // behåll fokus i fältet, annars stängs listan före klicket
  lista.addEventListener('mousemove', e => { const li = e.target.closest('li'); if (li) markeraForslag([...lista.children].indexOf(li)); });
  lista.addEventListener('click', e => { const li = e.target.closest('li'); if (li) valjForslag([...lista.children].indexOf(li)); });
}

// ---- Fäll in rutan på mobil (knappen visas bara där, se css.css) ----
// Infälld visar rutan en rad med svaret, t.ex. "Ellevio AB · SE3". Den är kvar infälld när man klickar i kartan.
const panel = document.getElementById('panel'), fall = document.getElementById('fall'), kort = document.getElementById('kort');

function fallIn(infalld) {
  panel.classList.toggle('infalld', infalld);
  fall.setAttribute('aria-expanded', String(!infalld));
  fall.setAttribute('aria-label', infalld ? 'Fäll ut rutan' : 'Fäll in rutan');
  if (infalld) { stangForslag(); falt.blur(); }
}
// Infälld går hela raden att trycka på, annars bara pilen
document.getElementById('rubrikrad').addEventListener('click', e => {
  if (panel.classList.contains('infalld')) fallIn(false);
  else if (e.target.closest('#fall')) fallIn(true);
});

// Raden följer det som står i rutan
new MutationObserver(() => {
  const agare = [...new Set([...res.querySelectorAll('.owner')].map(o => o.textContent))].join(' / ');
  const omrade = res.querySelector('#elomrade .row')?.textContent.match(/SE\d/g)?.join('/');
  const text = agare ? agare + (omrade ? ' · ' + omrade : '') : res.textContent.trim();
  if (text !== kort.textContent) kort.textContent = text;
}).observe(res, { childList: true, subtree: true, characterData: true });

document.getElementById('gps').hidden = cfg.visaMinPosition === false;
document.getElementById('gps').addEventListener('click', () => {
  const nr = ++senaste;
  const visa = text => { if (nr === senaste) res.textContent = text; };
  res.style.display = 'block';
  visa('Hämtar din position…');
  if (!navigator.geolocation) return visa('Webbläsaren kan inte dela din position. Sök en adress i stället.');
  // En dator kan behöva en stund första gången. Säg till, så att det inte ser ut som att sidan hängt sig.
  const tal = setTimeout(() => visa('Hämtar din position… Det kan ta upp till en minut på en dator.'), 6000);
  navigator.geolocation.getCurrentPosition(
    p => { clearTimeout(tal); if (nr === senaste) goTo(p.coords.latitude, p.coords.longitude); },
    fel => { clearTimeout(tal); visa(
      fel.code === 1 ? 'Webbläsaren får inte använda din position. Tillåt plats för sidan i webbläsarens inställningar, eller sök en adress.'
      : fel.code === 3 ? 'Det tog för lång tid att hämta din position. Kontrollera att wifi är på och försök igen, eller sök en adress.'
      : 'Datorn eller telefonen kunde inte avgöra var du är. Kontrollera att platstjänster är på, eller sök en adress.'); },
    { timeout: 60000, maximumAge: 600000 }); // en position som är högst 10 minuter gammal duger
});
}
