// Uppslag mot Energimarknadsinspektionens (Ei) öppna karttjänst för nätkoncessioner för område.
// Licens för datat: CC0 1.0. Oberoende av kartbibliotek: returnerar vanlig GeoJSON / attribut.
window.Ei = (() => {
  const BASE = 'https://services5.arcgis.com/Ffl7K2y4MZ3it6C6/ArcGIS/rest/services/';
  const SVC = {
    lokal: BASE + 'Omradeskoncessioner_lokalnat/FeatureServer',
    region: BASE + 'Omradeskoncessioner_regionnat/FeatureServer'
  };
  const cache = {};

  // ArcGIS svarar ofta med HTTP 200 även vid fel och lägger felet i { error: … }.
  // Kasta då, så att ett fel aldrig tolkas som "inga områden här".
  async function getJson(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error('Ei svarade HTTP ' + r.status);
    const j = await r.json();
    if (j.error) throw new Error('Ei: ' + (j.error.message || 'okänt fel') + ' (' + j.error.code + ')');
    return j;
  }

  // Ei byter lager-id när datat uppdateras (ca var 6:e månad) – hämta aktuellt id.
  async function layer(key) {
    if (cache[key]) return cache[key];
    const r = await getJson(SVC[key] + '?f=json');
    if (!r.layers || !r.layers[0]) throw new Error('Ei: inget lager hittades i tjänsten');
    return (cache[key] = SVC[key] + '/' + r.layers[0].id);
  }

  // Ställ en fråga mot aktuellt lager. Vid fel glöms lager-id:t, så att nästa försök hämtar det på nytt
  // (id:t kan ha bytts medan sidan varit öppen).
  async function query(key, params) {
    const url = await layer(key);
    try {
      const j = await getJson(url + '/query?' + new URLSearchParams(params));
      if (!Array.isArray(j.features)) throw new Error('Ei: oväntat svar');
      return j;
    } catch (e) {
      delete cache[key];
      throw e;
    }
  }

  const pick = (a, re) => { const k = Object.keys(a || {}).find(k => re.test(k)); return k ? a[k] : null; };
  const info = a => ({
    foretag: pick(a, /^f.retag/i) || pick(a, /namn/i) || 'Okänt',
    koncession: pick(a, /^koncession$/i),
    spanningKv: pick(a, /^spanning$/i),
    teknik: pick(a, /teknisk/i)
  });

  // Alla lokalnätsområden, förenklade för visning (GeoJSON i WGS84).
  async function allAreas(simplifyDeg = 0.003) {
    const PAGE = 1000;
    const features = [];
    for (;;) {
      const j = await query('lokal', { where: '1=1', outFields: '*', outSR: 4326, f: 'geojson',
        maxAllowableOffset: simplifyDeg, geometryPrecision: 4, resultOffset: features.length, resultRecordCount: PAGE });
      features.push(...j.features);
      // Servern kan ha en lägre gräns per svar än PAGE och flaggar då att det finns mer att hämta.
      const more = j.exceededTransferLimit || (j.properties && j.properties.exceededTransferLimit);
      if (!j.features.length || (!more && j.features.length < PAGE)) break;
    }
    return { type: 'FeatureCollection', features };
  }

  // Vilka områden innehåller punkten? key = 'lokal' | 'region'
  // Tom lista = inget område där. Kastar om tjänsten inte svarar som den ska.
  async function at(key, lat, lng, withGeometry = false) {
    const j = await query(key, { geometry: `${lng},${lat}`, geometryType: 'esriGeometryPoint', inSR: 4326,
      spatialRel: 'esriSpatialRelIntersects', outFields: '*', returnGeometry: withGeometry, outSR: 4326, f: 'geojson' });
    return j.features.map(f => ({ ...info(f.properties), feature: f }));
  }

  return { allAreas, at, info };
})();
