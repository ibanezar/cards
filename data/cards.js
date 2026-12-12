/*
 * ZBIRKA KARTIC  —  to datoteko ureja Claude, ko mu pošlješ sliko kartice.
 * Vsak vnos je ena kartica. Vrednosti so v EUR.
 *
 * Polja:
 *   id        – enolična oznaka (poljubna, edinstvena)
 *   name      – ime kartice
 *   category  – "sport" | "pokemon" | "yugioh" | "ostalo"
 *   value     – ocenjena vrednost v EUR (število)
 *   image     – pot do slike (npr. "images/moja-kartica.jpg")
 *   year, set, condition, notes – neobvezno
 *   addedAt   – datum dodajanja (YYYY-MM-DD)
 */
window.CARDS = [
  {
    id: "mega-clefable-ex-mep-072",
    name: "Mega-Pixi ex (Mega Clefable ex)",
    category: "pokemon",
    // Slika je z neta (PriceCharting), ne moja fotografija.
    image: "https://storage.googleapis.com/images.pricecharting.com/dju3f7aslznfnfmu/1600.jpg",
    // Vrednost = povprečje virov. Dolarji preračunani po oceni 0,85 €/$ (točnega tečaja v tem okolju ni bilo mogoče dobiti).
    prices: [
      { source: "Cardmarket · trend", value: 0.79, url: "https://www.cardmarket.com/en/Pokemon/Products?idProduct=891720" },
      { source: "TCGplayer · market (0,53 $)", value: 0.45, url: "https://www.tcgplayer.com/product/696607" },
      { source: "PriceCharting · negradirana (1,21 $)", value: 1.03, url: "https://www.pricecharting.com/game/pokemon-promo/mega-clefable-ex-72" }
    ],
    year: 2026,
    set: "MEP Black Star Promos (072)",
    notes: "Stage 1, holo promo, nemška izdaja. Viri cen vodijo angleško/splošno promo kartico, nemška izdaja se lahko razlikuje. Cardmarket: nizka cena 0,29 €, povprečje 7 dni 0,83 €.",
    addedAt: "2026-12-12"
  },
  {
    id: "salazzle-ex-por-016",
    name: "Amfira ex (Salazzle ex)",
    category: "pokemon",
    image: "https://storage.googleapis.com/images.pricecharting.com/neq2wa4yv5rcj4c7/1600.jpg",
    prices: [
      { source: "Cardmarket · trend", value: 0.50, url: "https://www.cardmarket.com/en/Pokemon/Products?idProduct=877428" },
      { source: "TCGplayer · market (0,47 $)", value: 0.40, url: "https://www.tcgplayer.com/product/684376" },
      { source: "PriceCharting · negradirana (1,18 $)", value: 1.00, url: "https://www.pricecharting.com/game/pokemon-perfect-order/salazzle-ex-16" }
    ],
    year: 2026,
    set: "Perfect Order · POR (016/088)",
    notes: "Double Rare, Stage 1, ogenj. Nemška izdaja. Cardmarket: nizka cena 0.02 €, povprečje 7 dni 0.51 €.",
    addedAt: "2026-12-12"
  },
  {
    id: "ninetales-ex-151-038",
    name: "Ninetales ex",
    category: "pokemon",
    image: "https://storage.googleapis.com/images.pricecharting.com/0e96138d59695d80cc22e65b8cc649b80c27160600762cc241e94db338b51f7f/1600.jpg",
    prices: [
      { source: "Cardmarket · trend", value: 1.80, url: "https://www.cardmarket.com/en/Pokemon/Products?idProduct=733633" },
      { source: "TCGplayer · market (1,84 $)", value: 1.56, url: "https://www.tcgplayer.com/product/516072" },
      { source: "PriceCharting · negradirana (2,23 $)", value: 1.90, url: "https://www.pricecharting.com/game/pokemon-scarlet-&-violet-151/ninetales-ex-38" }
    ],
    year: 2023,
    set: "Pokémon 151 · MEW (038/165)",
    notes: "Double Rare, Stage 1, ogenj. Angleška izdaja. Cardmarket: nizka cena 0.40 €, povprečje 7 dni 1.95 €.",
    addedAt: "2026-12-12"
  },
  {
    id: "banette-ex-sv1v-095",
    name: "ジュペッタex (Banette ex)",
    category: "pokemon",
    image: "https://storage.googleapis.com/images.pricecharting.com/a090e48c63086df39f380f698a42f4f7ededc2890f762bdc6f190053cbc33d47/1600.jpg",
    prices: [
      { source: "Cardmarket · trend", value: 1.65, url: "https://www.cardmarket.com/en/Pokemon/Products?idProduct=693170" },
      { source: "PriceCharting · negradirana (2,75 $)", value: 2.34, url: "https://www.pricecharting.com/game/pokemon-japanese-violet-ex/banette-ex-95" }
    ],
    year: 2023,
    set: "Violet ex · SV1V (095/078)",
    notes: "Special Art / Super Rare (SR), celotna ilustracija. Japonska izdaja. Cardmarket: nizka cena 0.99 €, povprečje 7 dni 1.94 €.",
    addedAt: "2026-12-12"
  },
  {
    id: "charizard-ex-151-006",
    name: "Charizard ex",
    category: "pokemon",
    image: "https://storage.googleapis.com/images.pricecharting.com/7a0b1c037e88193f4b4b2fb6d4f180fdf49f301cfe5ec9f336ea11f37ddba481/1600.jpg",
    prices: [
      { source: "Cardmarket · trend", value: 7.96, url: "https://www.cardmarket.com/en/Pokemon/Products?idProduct=733601" },
      { source: "TCGplayer · market (8,74 $)", value: 7.43, url: "https://www.tcgplayer.com/product/502558" },
      { source: "PriceCharting · negradirana (8,44 $)", value: 7.17, url: "https://www.pricecharting.com/game/pokemon-scarlet-&-violet-151/charizard-ex-6" }
    ],
    year: 2023,
    set: "Pokémon 151 · MEW (006/165)",
    notes: "Double Rare, Stage 2, ogenj. Angleška izdaja. Cardmarket: nizka cena 3.44 €, povprečje 7 dni 8.40 €.",
    addedAt: "2026-12-12"
  },
  {
    id: "mega-gardevoir-ex-m1s-042",
    name: "メガサーナイトex (Mega Gardevoir ex)",
    category: "pokemon",
    image: "https://storage.googleapis.com/images.pricecharting.com/bxybm3gsmalfhggc/1600.jpg",
    prices: [
      { source: "Cardmarket · trend", value: 0.28, url: "https://www.cardmarket.com/en/Pokemon/Products?idProduct=840601" },
      { source: "PriceCharting · negradirana (1,37 $)", value: 1.16, url: "https://www.pricecharting.com/game/pokemon-japanese-mega-symphonia/mega-gardevoir-ex-42" }
    ],
    year: 2026,
    set: "Mega Symphonia · M1S (042/063)",
    notes: "Double Rare (RR), Mega Evolution ex. Japonska izdaja. Cardmarket: nizka cena 0.02 €, povprečje 7 dni 0.32 €.",
    addedAt: "2026-12-12"
  },
  {
    id: "noivern-ex-paf-069",
    name: "Noivern ex",
    category: "pokemon",
    image: "https://storage.googleapis.com/images.pricecharting.com/13881586121c6f312a904b7fde19c550a3c87a2d744154110052479d114d289e/1600.jpg",
    prices: [
      { source: "Cardmarket · trend", value: 0.58, url: "https://www.cardmarket.com/en/Pokemon/Products?idProduct=751607" },
      { source: "TCGplayer · market (0,60 $)", value: 0.51, url: "https://www.tcgplayer.com/product/534431" },
      { source: "PriceCharting · negradirana (1,41 $)", value: 1.20, url: "https://www.pricecharting.com/game/pokemon-paldean-fates/noivern-ex-69" }
    ],
    year: 2024,
    set: "Paldean Fates · PAF (069/091)",
    notes: "Double Rare, Stage 1, zmaj. Angleška izdaja. Cardmarket: nizka cena 0.05 €, povprečje 7 dni 0.58 €.",
    addedAt: "2026-12-12"
  },
  {
    id: "wugtrio-paf-224",
    name: "Wugtrio",
    category: "pokemon",
    image: "https://storage.googleapis.com/images.pricecharting.com/33d5a734d0801db4f60ca440b5888d37a4d28fe8f850bcccdd0bd90a082adf09/1600.jpg",
    prices: [
      { source: "Cardmarket · trend", value: 1.22, url: "https://www.cardmarket.com/en/Pokemon/Products?idProduct=751771" },
      { source: "TCGplayer · market (1,91 $)", value: 1.62, url: "https://www.tcgplayer.com/product/534731" },
      { source: "PriceCharting · negradirana (2,49 $)", value: 2.12, url: "https://www.pricecharting.com/game/pokemon-paldean-fates/wugtrio-224" }
    ],
    year: 2024,
    set: "Paldean Fates · PAF (224/091)",
    notes: "Illustration Rare, Stage 1, voda. Angleška izdaja. Cardmarket: nizka cena 0.20 €, povprečje 7 dni 1.12 €.",
    addedAt: "2026-12-12"
  },
  {
    id: "punk-helmet-pfl-121",
    name: "Punk-Helm (Punk Helmet)",
    category: "pokemon",
    image: "https://storage.googleapis.com/images.pricecharting.com/hnpetnwygpcrxsi2/1600.jpg",
    prices: [
      { source: "Cardmarket · trend", value: 0.68, url: "https://www.cardmarket.com/en/Pokemon/Products?idProduct=857696" },
      { source: "TCGplayer · market (0,72 $)", value: 0.61, url: "https://www.tcgplayer.com/product/662218" },
      { source: "PriceCharting · negradirana (1,07 $)", value: 0.91, url: "https://www.pricecharting.com/game/pokemon-phantasmal-flames/punk-helmet-121" }
    ],
    year: 2025,
    set: "Phantasmal Flames · PFL (121/094)",
    notes: "Ultra Rare, Pokémon Tool (trener), celotna ilustracija. Nemška izdaja. Cardmarket: nizka cena 0.10 €, povprečje 7 dni 0.69 €.",
    addedAt: "2026-12-12"
  },
  {
    id: "air-balloon-meg-166",
    name: "Luftballon (Air Balloon)",
    category: "pokemon",
    image: "https://storage.googleapis.com/images.pricecharting.com/6htmczdsykjaj66g/1600.jpg",
    prices: [
      { source: "Cardmarket · trend", value: 2.16, url: "https://www.cardmarket.com/en/Pokemon/Products?idProduct=851237" },
      { source: "TCGplayer · market (2,44 $)", value: 2.07, url: "https://www.tcgplayer.com/product/654505" },
      { source: "PriceCharting · negradirana (3,29 $)", value: 2.80, url: "https://www.pricecharting.com/game/pokemon-mega-evolution/air-balloon-166" }
    ],
    year: 2025,
    set: "Mega Evolution · MEG (166/132)",
    notes: "Ultra Rare, Pokémon Tool (trener), celotna ilustracija. Nemška izdaja. Cardmarket: nizka cena 0.70 €, povprečje 7 dni 2.22 €.",
    addedAt: "2026-12-12"
  },
  {
    id: "world-legacy-world-crown-blmm-082",
    name: "World Legacy - \"World Crown\"",
    category: "yugioh",
    image: "https://storage.googleapis.com/images.pricecharting.com/tec5mrdvlxacsjoo/1600.jpg",
    prices: [
      { source: "Cardmarket · najcenejša izdaja karte (0,17 €)", value: 0.17, url: "https://www.cardmarket.com/en/YuGiOh/Products/Search?searchString=World%20Legacy%20-%20%22World%20Crown%22" },
      { source: "TCGplayer · najcenejša izdaja karte (0,15 $)", value: 0.13, url: "https://www.tcgplayer.com/search/yugioh/product?q=World%20Legacy%20-%20%22World%20Crown%22" },
      { source: "PriceCharting · ta izdaja BLMM-EN082 (0,24 $)", value: 0.20, url: "https://www.pricecharting.com/game/yugioh-battles-of-legend-monster-mayhem/world-legacy-world-crown-blmm-en082" },
      { source: "eBay · ponudbe, karta (1,25 $)", value: 1.06, info: true },
      { source: "Amazon · ponudbe, karta (0,98 $)", value: 0.83, info: true },
      { source: "CoolStuffInc · ponudbe, karta (0,39 $)", value: 0.33, info: true }
    ],
    year: 2023,
    set: "Battles of Legend: Monster Mayhem · BLMM-EN082",
    condition: "1st Edition",
    notes: "Ultra Rare, 1st Edition (redkost po sliki). Machine/Effect, DARK, stopnja 6. Angleška izdaja. eBay, Amazon in CoolStuffInc sta ponudbeni ceni in sta samo informativna.",
    addedAt: "2026-12-12"
  },
  {
    id: "levirtue-dragon-rota-042",
    name: "LeVirtue Dragon",
    category: "yugioh",
    image: "https://storage.googleapis.com/images.pricecharting.com/qkgfoy2ytkc33ivt/1600.jpg",
    prices: [
      { source: "Cardmarket · najcenejša izdaja karte (0,27 €)", value: 0.27, url: "https://www.cardmarket.com/en/YuGiOh/Products/Search?searchString=LeVirtue%20Dragon" },
      { source: "TCGplayer · najcenejša izdaja karte (0,21 $)", value: 0.18, url: "https://www.tcgplayer.com/search/yugioh/product?q=LeVirtue%20Dragon" },
      { source: "PriceCharting · ta izdaja ROTA-EN042 (0,24 $)", value: 0.20, url: "https://www.pricecharting.com/game/yugioh-rage-of-the-abyss/levirtue-dragon-rota-en042" }
    ],
    year: 2020,
    set: "Rage of the Abyss · ROTA-EN042",
    condition: "1st Edition",
    notes: "Super Rare, 1st Edition (redkost po sliki). Xyz, Sea Serpent, WATER, rang 3. Angleška izdaja. eBay, Amazon in CoolStuffInc sta ponudbeni ceni in sta samo informativna.",
    addedAt: "2026-12-12"
  },
  {
    id: "gem-turtle-blmm-111",
    name: "Gem-Turtle",
    category: "yugioh",
    image: "https://storage.googleapis.com/images.pricecharting.com/2pdqxnidqmm4cus4/1600.jpg",
    prices: [
      { source: "Cardmarket · najcenejša izdaja karte (0,03 €)", value: 0.03, url: "https://www.cardmarket.com/en/YuGiOh/Products/Search?searchString=Gem-Turtle" },
      { source: "TCGplayer · najcenejša izdaja karte (0,18 $)", value: 0.15, url: "https://www.tcgplayer.com/search/yugioh/product?q=Gem-Turtle" },
      { source: "PriceCharting · ta izdaja BLMM-EN111 (0,10 $)", value: 0.09, url: "https://www.pricecharting.com/game/yugioh-battles-of-legend-monster-mayhem/gem-turtle-blmm-en111" },
      { source: "eBay · ponudbe, karta (2,70 $)", value: 2.29, info: true },
      { source: "Amazon · ponudbe, karta (1,73 $)", value: 1.47, info: true },
      { source: "CoolStuffInc · ponudbe, karta (0,49 $)", value: 0.42, info: true }
    ],
    year: 2023,
    set: "Battles of Legend: Monster Mayhem · BLMM-EN111",
    condition: "1st Edition",
    notes: "Ultra Rare, 1st Edition (redkost po sliki). Flip Effect, Rock, EARTH. Angleška izdaja. eBay, Amazon in CoolStuffInc sta ponudbeni ceni in sta samo informativna.",
    addedAt: "2026-12-12"
  },
  {
    id: "number-69-heraldry-crest-blmm-153",
    name: "Number 69: Heraldry Crest",
    category: "yugioh",
    image: "https://storage.googleapis.com/images.pricecharting.com/ofv3q45pfkswlifz/1600.jpg",
    prices: [
      { source: "Cardmarket · najcenejša izdaja karte (0,15 €)", value: 0.15, url: "https://www.cardmarket.com/en/YuGiOh/Products/Search?searchString=Number%2069%3A%20Heraldry%20Crest" },
      { source: "TCGplayer · najcenejša izdaja karte (0,26 $)", value: 0.22, url: "https://www.tcgplayer.com/search/yugioh/product?q=Number%2069%3A%20Heraldry%20Crest" },
      { source: "PriceCharting · ta izdaja BLMM-EN153 (0,29 $)", value: 0.25, url: "https://www.pricecharting.com/game/yugioh-battles-of-legend-monster-mayhem/number-69-heraldry-crest-blmm-en153" },
      { source: "eBay · ponudbe, karta (3,99 $)", value: 3.39, info: true },
      { source: "Amazon · ponudbe, karta (1,76 $)", value: 1.50, info: true },
      { source: "CoolStuffInc · ponudbe, karta (0,99 $)", value: 0.84, info: true }
    ],
    year: 2023,
    set: "Battles of Legend: Monster Mayhem · BLMM-EN153",
    condition: "1st Edition",
    notes: "Ultra Rare, 1st Edition (redkost po sliki). Xyz, Psychic, LIGHT, rang 4. Angleška izdaja. eBay, Amazon in CoolStuffInc sta ponudbeni ceni in sta samo informativna.",
    addedAt: "2026-12-12"
  },
  {
    id: "number-67-pair-a-dice-smasher-jush-058",
    name: "Number 67: Pair-a-Dice Smasher",
    category: "yugioh",
    image: "https://storage.googleapis.com/images.pricecharting.com/nbfe24g6eiw3bpub/1600.jpg",
    prices: [
      { source: "Cardmarket · najcenejša izdaja karte (0,06 €)", value: 0.06, url: "https://www.cardmarket.com/en/YuGiOh/Products/Search?searchString=Number%2067%3A%20Pair-a-Dice%20Smasher" },
      { source: "TCGplayer · najcenejša izdaja karte (0,12 $)", value: 0.10, url: "https://www.tcgplayer.com/search/yugioh/product?q=Number%2067%3A%20Pair-a-Dice%20Smasher" },
      { source: "PriceCharting · ta izdaja JUSH-EN058 (0,13 $)", value: 0.11, url: "https://www.pricecharting.com/game/yugioh-justice-hunters/number-67-pair-a-dice-smasher-jush-en058" },
      { source: "eBay · ponudbe, karta (2,89 $)", value: 2.46, info: true },
      { source: "Amazon · ponudbe, karta (1,68 $)", value: 1.43, info: true },
      { source: "CoolStuffInc · ponudbe, karta (0,49 $)", value: 0.42, info: true }
    ],
    year: 2023,
    set: "Justice Hunters · JUSH-EN058",
    condition: "1st Edition",
    notes: "Rare, 1st Edition (redkost po sliki). Xyz, Fairy, LIGHT, rang 5. Angleška izdaja. eBay, Amazon in CoolStuffInc sta ponudbeni ceni in sta samo informativna.",
    addedAt: "2026-12-12"
  },
  {
    id: "evil-hero-dead-end-prison-suda-002",
    name: "Evil HERO Dead-End Prison",
    category: "yugioh",
    image: "https://storage.googleapis.com/images.pricecharting.com/bzt5quit5ftqpxrx/1600.jpg",
    prices: [
      { source: "Cardmarket · najcenejša izdaja karte (0,17 €)", value: 0.17, url: "https://www.cardmarket.com/en/YuGiOh/Products/Search?searchString=Evil%20HERO%20Dead-End%20Prison", info: true },
      { source: "TCGplayer · najcenejša izdaja karte (0,21 $)", value: 0.18, url: "https://www.tcgplayer.com/search/yugioh/product?q=Evil%20HERO%20Dead-End%20Prison", info: true },
      { source: "PriceCharting · ta izdaja SUDA-EN002 (8,71 $)", value: 7.40, url: "https://www.pricecharting.com/game/yugioh-supreme-darkness/evil-hero-dead-end-prison-suda-en002" }
    ],
    year: 2024,
    set: "Supreme Darkness · SUDA-EN002",
    condition: "1st Edition",
    notes: "Secret Rare, 1st Edition (redkost po sliki). Rock/Effect, LIGHT, stopnja 4. Angleška izdaja. eBay, Amazon in CoolStuffInc sta ponudbeni ceni in sta samo informativna. Cardmarket/TCGplayer veljata za najcenejšo izdajo te karte (ne za to redkejšo), zato ne štejeta v povprečje.",
    addedAt: "2026-12-12"
  },
  {
    id: "number-61-volcasaurus-jush-043",
    name: "Number 61: Volcasaurus",
    category: "yugioh",
    image: "https://storage.googleapis.com/images.pricecharting.com/dej7p6z6dxlmxrkj/1600.jpg",
    prices: [
      { source: "Cardmarket · najcenejša izdaja karte (0,02 €)", value: 0.02, url: "https://www.cardmarket.com/en/YuGiOh/Products/Search?searchString=Number%2061%3A%20Volcasaurus" },
      { source: "TCGplayer · najcenejša izdaja karte (0,09 $)", value: 0.08, url: "https://www.tcgplayer.com/search/yugioh/product?q=Number%2061%3A%20Volcasaurus" },
      { source: "PriceCharting · ta izdaja JUSH-EN043 (0,18 $)", value: 0.15, url: "https://www.pricecharting.com/game/yugioh-justice-hunters/number-61-volcasaurus-jush-en043" },
      { source: "eBay · ponudbe, karta (3,80 $)", value: 3.23, info: true },
      { source: "Amazon · ponudbe, karta (5,89 $)", value: 5.01, info: true },
      { source: "CoolStuffInc · ponudbe, karta (1,99 $)", value: 1.69, info: true }
    ],
    year: 2023,
    set: "Justice Hunters · JUSH-EN043",
    condition: "1st Edition",
    notes: "Rare, 1st Edition (redkost po sliki). Xyz, Dinosaur, FIRE, rang 5. Angleška izdaja. eBay, Amazon in CoolStuffInc sta ponudbeni ceni in sta samo informativna.",
    addedAt: "2026-12-12"
  },
  {
    id: "gem-knight-dispersion-blmm-023",
    name: "Gem-Knight Dispersion",
    category: "yugioh",
    image: "https://storage.googleapis.com/images.pricecharting.com/ctjgjaevt4dc372h/1600.jpg",
    prices: [
      { source: "Cardmarket · najcenejša izdaja karte (0,48 €)", value: 0.48, url: "https://www.cardmarket.com/en/YuGiOh/Products/Search?searchString=Gem-Knight%20Dispersion" },
      { source: "TCGplayer · najcenejša izdaja karte (0,30 $)", value: 0.26, url: "https://www.tcgplayer.com/search/yugioh/product?q=Gem-Knight%20Dispersion" },
      { source: "PriceCharting · ta izdaja BLMM-EN023 (0,44 $)", value: 0.37, url: "https://www.pricecharting.com/game/yugioh-battles-of-legend-monster-mayhem/gem-knight-dispersion-blmm-en023" }
    ],
    year: 2023,
    set: "Battles of Legend: Monster Mayhem · BLMM-EN023",
    condition: "1st Edition",
    notes: "Secret Rare, 1st Edition (redkost po sliki). Spell (Normal). Angleška izdaja. eBay, Amazon in CoolStuffInc sta ponudbeni ceni in sta samo informativna.",
    addedAt: "2026-12-12"
  }
];
