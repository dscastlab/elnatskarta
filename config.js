// Inställningar för kartan. Ingen API-nyckel behövs.
window.APP_CONFIG = {
  // Stilfil (MapLibre-stil). Kan redigeras visuellt i Maputnik: https://maplibre.org/maputnik/
  styleFile: 'styles/karta.json',

  // Tema vid start: 'morkt', 'ljust' eller 'auto' (följer datorns inställning).
  // Besökaren kan byta med reglaget på kartan, och valet sparas i webbläsaren.
  tema: 'ljust',

  // Reglagets plats på kartan: 'topp' (centrerat i överkant), 'nere-vanster' eller 'nere-hoger'
  temaPlats: 'nere-vanster',

  // Visa länken "Använd min position"? Dold tills vidare (december 2026), positionen gick inte att hämta på Daniels Mac.
  visaMinPosition: false,

  // Visa förslag på adresser och orter medan man skriver i sökrutan?
  sokforslag: true,

  // ---------- LJUST LÄGE (färgerna för mörkt läge finns längre ner) ----------

  // Snabbjustering av färger utan att öppna stilfilen. Färgerna här går alltid före stilfilens.
  // Har du ändrat en färg i Maputnik? Ta bort motsvarande rad här, annars syns inte ändringen.
  // Valda av Daniel 2026-12-17 och 18 i kartspec.html. Kommentaren är färgens namn i Figma-filen "00 Vattenfall - Brand - Tokens".
  farger: {
    land: '#F1F9F5',                       // brand/secondary/green/25
    vatten: '#ACD2F8',                     // brand/blue/150
    skog: '#C8E6D7',                       // brand/secondary/green/100
    bebyggelse: '#E5E6E8',                 // neutral/neutral/75
    byggnader: '#DCDEE0',                  // neutral/neutral/100. Visas bara i formulären
    motorvagar: '#AAAEB3',                 // neutral/neutral/250
    vagar: '#CBCED1',                      // neutral/neutral/150
    jarnvag: '#AAAEB3',                    // neutral/neutral/250
    ortnamn: '#373B3F',                    // neutral/neutral/650
    vattennamn: '#0E66AA',                 // brand/blue/500
    vagnamn: '#373B3F',                    // neutral/neutral/650. Visas bara i formulären
    textkant: '#FFFFFF'                    // aura white, kanten runt all text
  },

  // Detaljnivå: 'lag' (bara land, vatten, större vägar och städer),
  //             'medel' (som ovan + skog, vägar, mindre orter),
  //             'hog' (allt i stilen, även byggnader och gatunamn)
  detaljniva: 'medel',

  // När företagens färger syns på kartan:
  //   'omrade'  = först vid klick, bara på området man klickat på
  //   'foretag' = först vid klick, på alla områden som samma företag har
  //   'alltid'  = hela tiden, på alla områden
  visaFarg: 'omrade',

  // Nätområden. Opacitet: 0 = osynlig, 1 = helt täckande.
  nat: {
    // Företagens egna färger står i js/foretag.js
    foretagOpacitet: 0.25,                 // hur starkt området man klickat på färgas
    ovrigaFarg: '#ffffff',                 // alla andra nätföretag
    ovrigaOpacitet: 0.4,
    ovrigaValdFarg: '#4d5b66',             // alla andra nätföretag när färgen visas vid klick (vitt syns knappt då)
    ovrigaValdOpacitet: 0.25,
    kantFarg: '#AAAEB3',                   // tunna gränser mellan nätområden, neutral/neutral/250
    valdFarg: 'foretag'                    // linjen runt området man klickat på: 'foretag' = företagets färg, eller en färgkod
  },

  // Tonplatta över allt utanför Sverige. Opacitet: 0 = avstängd, 1 = helt täckande.
  utanfor: { farg: '#183046', opacitet: 0.3 }, // neutral/denim/700

  // Elområden (SE1–SE4)
  elomrade: {
    iPanelen: true,                        // visa elområdet för platsen man klickar på
    paKartan: true,                        // streckade gränser och namnen SE1–SE4 på kartan
    farg: '#373B3F',                       // gränsernas och namnens färg, neutral/neutral/650
    opacitet: 0.8
  },

  // ---------- MÖRKT LÄGE ----------
  // Samma inställningar som ovan. Det som inte står här hämtas från det ljusa läget.
  morkt: {
    // Kartan i neutrala gråtoner, färg bara på området man klickar på.
    // Valda av Daniel 2026-12-18 i kartspec.html, med färgernas namn i Figma-filen som ovan.
    farger: {
      land: '#373B3F',                     // neutral/neutral/650
      vatten: '#0A0B0D',                   // neutral/neutral/850
      skog: '#2B2E32',                     // neutral/neutral/700
      bebyggelse: '#44484D',               // neutral/neutral/600
      vagar: '#51565B',                    // neutral/neutral/550
      motorvagar: '#6D7277',               // neutral/neutral/450
      jarnvag: '#51565B',                  // neutral/neutral/550
      byggnader: '#5F6469',                // neutral/neutral/500. Visas inte på kartan i dag
      granser: '#686868',                  // visas inte i mörkt läge i dag, inte ur paletten
      ortnamn: '#EDEEF0',                  // neutral/neutral/50
      vagnamn: '#BBBEC2',                  // neutral/neutral/200. Visas inte på kartan i dag
      vattennamn: '#9A9FA3',               // neutral/neutral/300
      textkant: '#141619'                  // neutral/neutral/800, kanten runt all text
    },
    nat: {
      foretagOpacitet: 0.35,
      ovrigaFarg: '#ffffff',
      ovrigaOpacitet: 0.12,
      ovrigaValdFarg: '#ffffff',
      ovrigaValdOpacitet: 0.18,
      kantFarg: '#6D7277',                 // neutral/neutral/450
      valdFarg: 'foretag'
    },
    utanfor: { farg: '#000000', opacitet: 0.4 }, // coal black
    elomrade: { farg: '#CBCED1' }                // neutral/neutral/150
  },

  // Startvy
  center: [16.5, 62.5], // [longitud, latitud]
  zoom: 4.3
};
