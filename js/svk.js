// Elområden (SE1–SE4) från Svenska kraftnäts nätområdeskarta, samma tjänst som natomraden.se använder.
// Oberoende av kartbibliotek, precis som js/ei.js.
window.Svk = (() => {
  const NATOMRADEN = 'https://utility.arcgis.com/usrsvcs/servers/9fdfec2141ab41ba9e839d223a03df35/rest/services/GIS_F_SVK/'
    + encodeURIComponent('Nätområden') + '/FeatureServer';
  const GRANSER = 'https://services2.arcgis.com/L8WLzcxhwLqd80Jx/arcgis/rest/services/'
    + encodeURIComponent('Nätområden_m_elområdesgräns_WFL1') + '/FeatureServer';
  const NAMN = { SE1: 'Luleå', SE2: 'Sundsvall', SE3: 'Stockholm', SE4: 'Malmö' };
  const cache = {};

  // ArcGIS kan svara med HTTP 200 även vid fel, med felet i { error: … }
  async function getJson(url) {
    const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error('Svenska kraftnät svarade HTTP ' + r.status);
    const j = await r.json();
    if (j.error) throw new Error('Svenska kraftnät: ' + (j.error.message || 'okänt fel'));
    return j;
  }

  // Lager-id kan bytas när datat uppdateras, så lagret letas upp efter namn. Vid fel glöms det till nästa försök.
  async function query(tjanst, lagernamn, params) {
    try {
      if (!cache[tjanst]) {
        const lager = ((await getJson(tjanst + '?f=json')).layers || []).find(l => lagernamn.test(l.name));
        if (!lager) throw new Error('Svenska kraftnät: lagret hittades inte');
        cache[tjanst] = tjanst + '/' + lager.id;
      }
      const j = await getJson(cache[tjanst] + '/query?' + new URLSearchParams(params));
      if (!Array.isArray(j.features)) throw new Error('Svenska kraftnät: oväntat svar');
      return j;
    } catch (e) {
      delete cache[tjanst];
      throw e;
    }
  }

  // Elområdet i en punkt, t.ex. [{ kod: 'SE3', namn: 'Stockholm' }].
  // Tom lista = inget elområde där. Flera = nätområden överlappar vid en gräns.
  async function elomrade(lat, lng) {
    const j = await query(NATOMRADEN, /^nätområden$/i, { geometry: `${lng},${lat}`, geometryType: 'esriGeometryPoint', inSR: 4326,
      spatialRel: 'esriSpatialRelIntersects', outFields: 'Elomrade', returnGeometry: false, f: 'json' });
    const koder = [...new Set(j.features.map(f => f.attributes.Elomrade).filter(Boolean))].sort();
    return koder.map(kod => ({ kod, namn: NAMN[kod] || '' }));
  }

  // De ungefärliga gränserna mellan elområdena som linjer (GeoJSON i WGS84). De fortsätter ut i havet och in i Norge.
  const granser = () => query(GRANSER, /elområdesgräns/i,
    { where: '1=1', outSR: 4326, maxAllowableOffset: 0.003, geometryPrecision: 4, f: 'geojson' });

  return { elomrade, granser };
})();
