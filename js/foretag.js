// Nätföretagens färger. De 30 största efter antal elnätskunder 2024 (Energimarknadsinspektionen).
//
// namn:  början på företagets namn hos Ei, så som det står i panelen.
// farg:  färg ur företagets logotyp, avläst från företagets webbplats i december 2026.
//        Företag som gränsar till varandra och har för lika färg har justerats, se kommentaren.
// I mörkt läge ljusas mörka färger upp automatiskt (js/app.js).
// Företag som inte finns här får den neutrala färgen ovrigaValdFarg i config.js.
window.NATFORETAG = [
  { namn: 'E.ON',                      farg: '#EA1B0A' },
  { namn: 'Ellevio',                   farg: '#FF8300' },
  { namn: 'Vattenfall Eldistribution', farg: '#FFDA00' }, // vald av Daniel
  { namn: 'Göteborg Energi',           farg: '#278700' },
  { namn: 'Mälarenergi',               farg: '#0055D7' },
  { namn: 'Öresundskraft',             farg: '#009FDC' }, // logotypens ljusblå, den mörkblå (#00205B) är för lik grannen Kraftringen
  { namn: 'Kraftringen',               farg: '#013C57' }, // logotypen är vit, färgen kommer från sidhuvudet
  { namn: 'Tekniska verken',           farg: '#001C64' }, // mörkare nyans av #00288F, för lik grannen Mälarenergi
  { namn: 'Skellefteå Kraft',          farg: '#702082' },
  { namn: 'Umeå Energi',               farg: '#007F58' },
  { namn: 'Jämtkraft',                 farg: '#006583' },
  { namn: 'Jönköping Energi',          farg: '#0994CF' },
  { namn: 'Telge',                     farg: '#F57D5B' }, // logotypen är svart, detta är profilfärgen Telge Röd
  { namn: 'Gävle Energi',              farg: '#B85A00' }, // mörkare nyans av #F29409, för lik grannen Ellevio
  { namn: 'Eskilstuna Energi',         farg: '#9AC331' },
  { namn: 'Nätkraft Borås',            farg: '#009F98' }, // första färgen i logotypens toning
  { namn: 'Gotlands',                  farg: '#1065AF' }, // logotypens blå, den gula är för lik Vattenfall
  { namn: 'Luleå Energi',              farg: '#CD491D' },
  { namn: 'Halmstads Energi',          farg: '#F7A800' },
  { namn: 'Växjö Energi',              farg: '#195D64' }, // webbplatsens gröna, logotypens röda (#D83019) är för lik grannen E.ON
  { namn: 'Dala Energi',               farg: '#FFED00' },
  { namn: 'Falu',                      farg: '#00508C' }, // mörkare nyans av logotypens blå (#0069B3), den orange är för lik grannen Ellevio
  { namn: 'Karlstads',                 farg: '#265F39' }, // webbplatsens gröna, logotypens orange (#ED7F00) är för lik grannen Ellevio
  { namn: 'AB Borlänge Energi',        farg: '#008ECF' },
  { namn: 'Sollentuna',                farg: '#00613A' }, // logotypen är svart, färgen kommer från webbplatsen
  { namn: 'Nacka Energi',              farg: '#993366' }, // logotypens lila, den orange är lik grannen Ellevio
  { namn: 'C4 Elnät',                  farg: '#16355B' },
  { namn: 'Sundsvall',                 farg: '#8F1710' }, // mörkare nyans av #DB2415, för lik grannen E.ON
  { namn: 'Härjeåns',                  farg: '#0B1E66' },
  { namn: 'Uddevalla Energi',          farg: '#B71918' }
];
