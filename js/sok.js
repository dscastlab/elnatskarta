// Förslag medan man skriver i adressökningen. Använder Photon (photon.komoot.io, OpenStreetMap-data), som är gjord för det.
// Nominatim förbjuder förslag medan man skriver och används därför bara när man trycker på Sök.
// Oberoende av kartbibliotek.
window.Sok = (() => {
  const URL_PHOTON = 'https://photon.komoot.io/api/?';
  const LAGER = ['house', 'street', 'locality', 'district', 'city'];
  const cache = new Map(); // samma sökning ställs bara en gång per besök

  // Gör om Photons svar till { rubrik, under, lat, lng, id }. Ger null för sådant som inte är en adress eller ort.
  function tolka(f) {
    const p = f.properties, [lng, lat] = f.geometry.coordinates;
    if (p.osm_value === 'municipality') return null;            // "X kommun" ligger bredvid orten X
    if (p.type === 'house' && !p.housenumber) return null;      // butiker, arenor och liknande
    const rubrik = p.type === 'house' ? [p.street || p.locality || p.district || p.city, p.housenumber].join(' ') : p.name;
    if (!rubrik) return null;
    // En gata har ofta flera postnummer, så det visas bara för adresser
    const ort = p.type === 'city' ? '' : [p.type === 'house' && p.postcode, p.city || p.locality || p.district].filter(Boolean).join(' ');
    const delar = [p.type === 'house' && p.name, ort, p.county].filter((d, i, a) => d && d !== rubrik && a.indexOf(d) === i);
    return { rubrik, under: delar.join(', '), lat, lng, id: (rubrik + '|' + (p.type === 'house' ? p.city || ort : delar.join())).toLowerCase() };
  }

  // nara = { lat, lng, zoom } gör att träffar i närheten kommer först
  async function forslag(text, { nara, signal, antal = 5 } = {}) {
    const params = new URLSearchParams({ q: text, limit: 50, lang: 'default', countrycode: 'SE' });
    for (const l of LAGER) params.append('layer', l);
    if (nara) { params.set('lat', nara.lat.toFixed(1)); params.set('lon', nara.lng.toFixed(1)); params.set('zoom', Math.round(nara.zoom)); }
    const nyckel = params.toString();
    if (cache.has(nyckel)) return cache.get(nyckel);
    const r = await fetch(URL_PHOTON + nyckel, { signal });
    if (!r.ok) throw new Error('Photon svarade HTTP ' + r.status);
    const sedda = new Set();
    // Photon tar även med gator där bara något ord stämmer. Visa dem där alla ord stämmer först.
    const ord = t => t.toLowerCase().split(/[\s,]+/).filter(Boolean);
    const sokta = ord(text);
    const allaOrd = t => { const finns = ord(t.rubrik + ' ' + t.under); return sokta.every(o => finns.some(w => w.startsWith(o))); };
    // En gata eller adress kan finnas flera gånger i OpenStreetMap. Visa den en gång per ort.
    const lista = (await r.json()).features.map(tolka)
      .filter(t => t && !sedda.has(t.id) && sedda.add(t.id))
      .sort((a, b) => allaOrd(b) - allaOrd(a)).slice(0, antal);
    cache.set(nyckel, lista);
    return lista;
  }

  return { forslag };
})();
