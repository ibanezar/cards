/*
 * ZBIRKA KARTIC  —  to datoteko ureja Claude, ko mu pošlješ sliko kartice.
 * Cene NISO tukaj: piše jih tools/refresh_prices.py v data/prices.js (tedensko samodejno).
 *
 * Polja kartice:
 *   id, name         – enolična oznaka in ime
 *   category         – "sport" | "pokemon" | "yugioh" | "ostalo"
 *   image            – pot do slike (images/cards/<id>.jpg), imageSource = od kod je prenesena
 *   set, number      – set in številka kartice;  rarity – redkost;  lang – EN | DE | JA …
 *   edition          – npr. "1st Edition";  year;  notes;  addedAt (YYYY-MM-DD)
 *   qty              – število kosov (privzeto 1)
 *   condition        – NM | LP | MP | HP | DMG (vpliva na vrednost, glej COND_FACTOR)
 *   wish             – true = na seznamu želja (ne šteje v zbirko)
 *   refs             – od kod osvežujemo cene: { tcgdex: [jezik, id], ygo: "ime", pc: "pot na PriceCharting",
 *                      cardLevelInfo: true = Cardmarket/TCGplayer sta za najcenejšo izdajo in ne štejeta v povprečje }
 *   refs.oj          – ročaj izdelka v trgovini OnlyJody (onlyjody.com/products/<ročaj>), ponudbena cena trgovine v EUR (informativna, ne šteje v povprečje)
 *   value            – ročna ocena v EUR, če kartica nima virov cen
 */
// Ocena vpliva stanja na ceno (viri cen veljajo za kartice v dobrem stanju, NM). Ocena, ne obračun.
window.COND_FACTOR = { NM: 1, LP: 0.85, MP: 0.7, HP: 0.5, DMG: 0.35 };

window.CARDS = [
  {
    id: "mega-clefable-ex-mep-072",
    name: "Mega-Pixi ex (Mega Clefable ex)",
    category: "pokemon",
    image: "images/cards/mega-clefable-ex-mep-072.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/dju3f7aslznfnfmu/1600.jpg",
    set: "MEP Black Star Promos",
    number: "072",
    rarity: "Promo",
    lang: "DE",
    year: 2026,
    qty: 1,
    notes: "Stage 1, holo promo, psihična.",
    refs: {"tcgdex": ["en", "mep-072"], "pc": "pokemon-promo/mega-clefable-ex-72"},
    addedAt: "2026-12-12"
  },
  {
    id: "salazzle-ex-por-016",
    name: "Amfira ex (Salazzle ex)",
    category: "pokemon",
    image: "images/cards/salazzle-ex-por-016.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/neq2wa4yv5rcj4c7/1600.jpg",
    set: "Perfect Order",
    number: "016/088",
    rarity: "Double Rare",
    lang: "DE",
    year: 2026,
    qty: 1,
    notes: "Stage 1, ogenj.",
    refs: {"tcgdex": ["en", "me03-016"], "pc": "pokemon-perfect-order/salazzle-ex-16"},
    addedAt: "2026-12-12"
  },
  {
    id: "ninetales-ex-151-038",
    name: "Ninetales ex",
    category: "pokemon",
    image: "images/cards/ninetales-ex-151-038.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/0e96138d59695d80cc22e65b8cc649b80c27160600762cc241e94db338b51f7f/1600.jpg",
    set: "Pokémon 151",
    number: "038/165",
    rarity: "Double Rare",
    lang: "EN",
    year: 2023,
    qty: 1,
    notes: "Stage 1, ogenj.",
    refs: {"tcgdex": ["en", "sv03.5-038"], "pc": "pokemon-scarlet-&-violet-151/ninetales-ex-38"},
    addedAt: "2026-12-12"
  },
  {
    id: "banette-ex-sv1v-095",
    name: "ジュペッタex (Banette ex)",
    category: "pokemon",
    image: "images/cards/banette-ex-sv1v-095.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/a090e48c63086df39f380f698a42f4f7ededc2890f762bdc6f190053cbc33d47/1600.jpg",
    set: "Violet ex (SV1V)",
    number: "095/078",
    rarity: "Special Art Rare (SR)",
    lang: "JA",
    year: 2023,
    qty: 1,
    notes: "Celotna ilustracija, psihična.",
    refs: {
      oj: "banette-ex-sv1v-095-078-sr","tcgdex": ["ja", "SV1V-095"], "pc": "pokemon-japanese-violet-ex/banette-ex-95"},
    addedAt: "2026-12-12"
  },
  {
    id: "charizard-ex-151-006",
    name: "Charizard ex",
    category: "pokemon",
    image: "images/cards/charizard-ex-151-006.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/7a0b1c037e88193f4b4b2fb6d4f180fdf49f301cfe5ec9f336ea11f37ddba481/1600.jpg",
    set: "Pokémon 151",
    number: "006/165",
    rarity: "Double Rare",
    lang: "EN",
    year: 2023,
    qty: 1,
    notes: "Stage 2, ogenj.",
    refs: {"tcgdex": ["en", "sv03.5-006"], "pc": "pokemon-scarlet-&-violet-151/charizard-ex-6"},
    addedAt: "2026-12-12"
  },
  {
    id: "mega-gardevoir-ex-m1s-042",
    name: "メガサーナイトex (Mega Gardevoir ex)",
    category: "pokemon",
    image: "images/cards/mega-gardevoir-ex-m1s-042.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/bxybm3gsmalfhggc/1600.jpg",
    set: "Mega Symphonia (M1S)",
    number: "042/063",
    rarity: "Double Rare (RR)",
    lang: "JA",
    year: 2025,
    qty: 1,
    notes: "Mega Evolution ex, psihična.",
    refs: {
      oj: "mega-gardevoir-ex-m1s-042-063-rr","tcgdex": ["ja", "M1S-042"], "pc": "pokemon-japanese-mega-symphonia/mega-gardevoir-ex-42"},
    addedAt: "2026-12-12"
  },
  {
    id: "noivern-ex-paf-069",
    name: "Noivern ex",
    category: "pokemon",
    image: "images/cards/noivern-ex-paf-069.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/13881586121c6f312a904b7fde19c550a3c87a2d744154110052479d114d289e/1600.jpg",
    set: "Paldean Fates",
    number: "069/091",
    rarity: "Double Rare",
    lang: "EN",
    year: 2024,
    qty: 1,
    notes: "Stage 1, zmaj.",
    refs: {"tcgdex": ["en", "sv04.5-069"], "pc": "pokemon-paldean-fates/noivern-ex-69"},
    addedAt: "2026-12-12"
  },
  {
    id: "wugtrio-paf-224",
    name: "Wugtrio",
    category: "pokemon",
    image: "images/cards/wugtrio-paf-224.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/33d5a734d0801db4f60ca440b5888d37a4d28fe8f850bcccdd0bd90a082adf09/1600.jpg",
    set: "Paldean Fates",
    number: "224/091",
    rarity: "Illustration Rare",
    lang: "EN",
    year: 2024,
    qty: 1,
    notes: "Stage 1, voda.",
    refs: {"tcgdex": ["en", "sv04.5-224"], "pc": "pokemon-paldean-fates/wugtrio-224"},
    addedAt: "2026-12-12"
  },
  {
    id: "punk-helmet-pfl-121",
    name: "Punk-Helm (Punk Helmet)",
    category: "pokemon",
    image: "images/cards/punk-helmet-pfl-121.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/hnpetnwygpcrxsi2/1600.jpg",
    set: "Phantasmal Flames",
    number: "121/094",
    rarity: "Ultra Rare",
    lang: "DE",
    year: 2025,
    qty: 1,
    notes: "Pokémon Tool (trener), celotna ilustracija.",
    refs: {"tcgdex": ["en", "me02-121"], "pc": "pokemon-phantasmal-flames/punk-helmet-121"},
    addedAt: "2026-12-12"
  },
  {
    id: "air-balloon-meg-166",
    name: "Luftballon (Air Balloon)",
    category: "pokemon",
    image: "images/cards/air-balloon-meg-166.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/6htmczdsykjaj66g/1600.jpg",
    set: "Mega Evolution",
    number: "166/132",
    rarity: "Ultra Rare",
    lang: "DE",
    year: 2025,
    qty: 1,
    notes: "Pokémon Tool (trener), celotna ilustracija.",
    refs: {"tcgdex": ["en", "me01-166"], "pc": "pokemon-mega-evolution/air-balloon-166"},
    addedAt: "2026-12-12"
  },
  {
    id: "world-legacy-world-crown-blmm-082",
    name: "World Legacy - \"World Crown\"",
    category: "yugioh",
    image: "images/cards/world-legacy-world-crown-blmm-082.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/tec5mrdvlxacsjoo/1600.jpg",
    set: "Battles of Legend: Monster Mayhem",
    number: "BLMM-EN082",
    rarity: "Ultra Rare",
    lang: "EN",
    edition: "1st Edition",
    year: 2023,
    qty: 1,
    notes: "Machine/Effect, DARK, stopnja 6.",
    refs: {"ygo": "World Legacy - \"World Crown\"", "pc": "yugioh-battles-of-legend-monster-mayhem/world-legacy-world-crown-blmm-en082"},
    addedAt: "2026-12-12"
  },
  {
    id: "levirtue-dragon-rota-042",
    name: "LeVirtue Dragon",
    category: "yugioh",
    image: "images/cards/levirtue-dragon-rota-042.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/qkgfoy2ytkc33ivt/1600.jpg",
    set: "Rage of the Abyss",
    number: "ROTA-EN042",
    rarity: "Super Rare",
    lang: "EN",
    edition: "1st Edition",
    year: 2020,
    qty: 1,
    notes: "Xyz, Sea Serpent, WATER, rang 3.",
    refs: {"ygo": "LeVirtue Dragon", "pc": "yugioh-rage-of-the-abyss/levirtue-dragon-rota-en042"},
    addedAt: "2026-12-12"
  },
  {
    id: "gem-turtle-blmm-111",
    name: "Gem-Turtle",
    category: "yugioh",
    image: "images/cards/gem-turtle-blmm-111.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/2pdqxnidqmm4cus4/1600.jpg",
    set: "Battles of Legend: Monster Mayhem",
    number: "BLMM-EN111",
    rarity: "Ultra Rare",
    lang: "EN",
    edition: "1st Edition",
    year: 2023,
    qty: 1,
    notes: "Flip Effect, Rock, EARTH.",
    refs: {"ygo": "Gem-Turtle", "pc": "yugioh-battles-of-legend-monster-mayhem/gem-turtle-blmm-en111"},
    addedAt: "2026-12-12"
  },
  {
    id: "number-69-heraldry-crest-blmm-153",
    name: "Number 69: Heraldry Crest",
    category: "yugioh",
    image: "images/cards/number-69-heraldry-crest-blmm-153.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/ofv3q45pfkswlifz/1600.jpg",
    set: "Battles of Legend: Monster Mayhem",
    number: "BLMM-EN153",
    rarity: "Ultra Rare",
    lang: "EN",
    edition: "1st Edition",
    year: 2023,
    qty: 1,
    notes: "Xyz, Psychic, LIGHT, rang 4.",
    refs: {"ygo": "Number 69: Heraldry Crest", "pc": "yugioh-battles-of-legend-monster-mayhem/number-69-heraldry-crest-blmm-en153"},
    addedAt: "2026-12-12"
  },
  {
    id: "number-67-pair-a-dice-smasher-jush-058",
    name: "Number 67: Pair-a-Dice Smasher",
    category: "yugioh",
    image: "images/cards/number-67-pair-a-dice-smasher-jush-058.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/nbfe24g6eiw3bpub/1600.jpg",
    set: "Justice Hunters",
    number: "JUSH-EN058",
    rarity: "Rare",
    lang: "EN",
    edition: "1st Edition",
    year: 2023,
    qty: 1,
    notes: "Xyz, Fairy, LIGHT, rang 5.",
    refs: {"ygo": "Number 67: Pair-a-Dice Smasher", "pc": "yugioh-justice-hunters/number-67-pair-a-dice-smasher-jush-en058"},
    addedAt: "2026-12-12"
  },
  {
    id: "evil-hero-dead-end-prison-suda-002",
    name: "Evil HERO Dead-End Prison",
    category: "yugioh",
    image: "images/cards/evil-hero-dead-end-prison-suda-002.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/bzt5quit5ftqpxrx/1600.jpg",
    set: "Supreme Darkness",
    number: "SUDA-EN002",
    rarity: "Secret Rare",
    lang: "EN",
    edition: "1st Edition",
    year: 2024,
    qty: 1,
    notes: "Rock/Effect, LIGHT, stopnja 4. Cardmarket/TCGplayer veljata za najcenejšo izdajo karte, zato ne štejeta v povprečje.",
    refs: {"ygo": "Evil HERO Dead-End Prison", "pc": "yugioh-supreme-darkness/evil-hero-dead-end-prison-suda-en002", "cardLevelInfo": true},
    addedAt: "2026-12-12"
  },
  {
    id: "number-61-volcasaurus-jush-043",
    name: "Number 61: Volcasaurus",
    category: "yugioh",
    image: "images/cards/number-61-volcasaurus-jush-043.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/dej7p6z6dxlmxrkj/1600.jpg",
    set: "Justice Hunters",
    number: "JUSH-EN043",
    rarity: "Rare",
    lang: "EN",
    edition: "1st Edition",
    year: 2023,
    qty: 1,
    notes: "Xyz, Dinosaur, FIRE, rang 5.",
    refs: {"ygo": "Number 61: Volcasaurus", "pc": "yugioh-justice-hunters/number-61-volcasaurus-jush-en043"},
    addedAt: "2026-12-12"
  },
  {
    id: "gem-knight-dispersion-blmm-023",
    name: "Gem-Knight Dispersion",
    category: "yugioh",
    image: "images/cards/gem-knight-dispersion-blmm-023.jpg",
    imageSource: "https://storage.googleapis.com/images.pricecharting.com/ctjgjaevt4dc372h/1600.jpg",
    set: "Battles of Legend: Monster Mayhem",
    number: "BLMM-EN023",
    rarity: "Secret Rare",
    lang: "EN",
    edition: "1st Edition",
    year: 2023,
    qty: 1,
    notes: "Spell (Normal).",
    refs: {"ygo": "Gem-Knight Dispersion", "pc": "yugioh-battles-of-legend-monster-mayhem/gem-knight-dispersion-blmm-en023"},
    addedAt: "2026-12-12"
  },
  {
    "id": "jude-bellingham-extra-bronze-wc26",
    "name": "Jude Bellingham (Extra Sticker, Bronze)",
    "category": "sport",
    "image": "images/cards/jude-bellingham-extra-bronze-wc26.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corrdeopwgphz75poc4j/1600.jpg",
    "set": "Panini FIFA World Cup 2026 Sticker Collection Extra",
    "rarity": "Extra Sticker Bronze",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Nalepka Extra Sticker, bronasta različica, Anglija.",
    "refs": {
      "pc": "soccer-cards-2026-panini-fifa-world-cup-sticker-collection-extra/jude-bellingham-bronze",
      "static": [
        {
          "key": "ebay-fr-ask",
          "source": "eBay FR · ponudbena cena",
          "value": 15.96,
          "cur": "EUR",
          "url": "https://www.ebay.fr/itm/318718526436",
          "info": true
        },
        {
          "key": "todocoleccion-ask",
          "source": "todocoleccion · izklicna cena",
          "value": 19.99,
          "cur": "EUR",
          "url": "https://www.todocoleccion.net/cromos-futbol/jude-bellingham-extra-sticker-bronce-bronze-mundial-2026-panini-fifa-world-cup-usa-mexico-canada~x690826450",
          "info": true
        }
      ]
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "lionel-messi-sticker-arg17-wc26",
    "name": "Lionel Messi (nalepka ARG17)",
    "category": "sport",
    "image": "images/cards/lionel-messi-sticker-arg17-wc26.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corru27wjv2b5xzi7gwt/1600.jpg",
    "set": "Panini FIFA World Cup 2026 Stickers",
    "number": "ARG17",
    "rarity": "Osnovna nalepka",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Argentina, Inter Miami CF. Cena velja za osnovno različico (International je $10,50, United Edition okoli $20).",
    "refs": {
      "pc": "soccer-cards-2026-panini-fifa-world-cup-stickers/lionel-messi-arg17"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "lionel-messi-supreme-hero-topps-ucl-2526-30",
    "name": "Lionel Messi (Supreme Hero)",
    "category": "sport",
    "image": "images/cards/lionel-messi-supreme-hero-topps-ucl-2526-30.jpg",
    "set": "Topps UEFA Champions League Sticker Collection 2025/26",
    "number": "30",
    "rarity": "Supreme Hero (Hat-Trick Hero, folija)",
    "lang": "EN",
    "year": 2025,
    "qty": 1,
    "notes": "FC Barcelona, holo nalepka. Cena je OCENA: prodanih prodaj ni našla, to je najnižja ponudbena cena (eBay FR 4,63 €; todocoleccion 9,95 €). Slika je tvoja fotografija, ker kartice nisem našla na spletu.",
    "value": 4.63,
    "refs": {
      "static": [
        {
          "key": "ebay-fr-ask",
          "source": "eBay FR · ponudbena cena",
          "value": 4.63,
          "cur": "EUR",
          "url": "https://www.ebay.fr/itm/287710685738",
          "info": true
        },
        {
          "key": "todocoleccion-ask",
          "source": "todocoleccion · ponudbena cena",
          "value": 9.95,
          "cur": "EUR",
          "url": "https://fr.todocoleccion.net/cartes-a-collectionner-football/30-lionel-messi-supreme-hero-legend-barcelona-barca-sticker-champions-league-2025-2026-25-26-topps~x691528965",
          "info": true
        }
      ]
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "phil-foden-premium-adrenalyn-wc26",
    "name": "Phil Foden (Premium Limited Edition)",
    "category": "sport",
    "image": "images/cards/phil-foden-premium-adrenalyn-wc26.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corr6elojavsab7tiuq6/1600.jpg",
    "set": "Panini Adrenalyn XL FIFA World Cup 2026",
    "number": "LE",
    "rarity": "Limited Edition Premium (srebrna)",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Anglija, skupna moč 277.",
    "refs": {
      "pc": "soccer-cards-2026-panini-adrenalyn-xl-fifa-world-cup-limited-edition/phil-foden-premium"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "memphis-depay-premium-gold-adrenalyn-wc26",
    "name": "Memphis Depay (Premium Gold)",
    "category": "sport",
    "image": "images/cards/memphis-depay-premium-gold-adrenalyn-wc26.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corrzhzpmqz2a2fl7ffd/1600.jpg",
    "set": "Panini Adrenalyn XL FIFA World Cup 2026",
    "number": "LE",
    "rarity": "Limited Edition Premium Gold",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Nizozemska, skupna moč 273.",
    "refs": {
      "pc": "soccer-cards-2026-panini-adrenalyn-xl-fifa-world-cup-limited-edition/memphis-depay-premium-gold",
      "static": [
        {
          "key": "ebay-de-ask",
          "source": "eBay DE · ponudbena cena",
          "value": 2.49,
          "cur": "EUR",
          "url": "https://www.ebay.de/itm/236670133009",
          "info": true
        },
        {
          "key": "fanshop-sk-ask",
          "source": "Fanshop SK · ponudbena cena",
          "value": 1.29,
          "cur": "EUR",
          "url": "https://www.fanshop.sk/produkty/futbal---karty-solo-a-sady-kariet/world-cup-2026-solo-cards-panini?order=1",
          "info": true
        },
        {
          "key": "ebay-nl-ask",
          "source": "eBay NL · ponudbena cena",
          "value": 4.0,
          "cur": "EUR",
          "url": "https://www.ebay.nl/itm/900112743968",
          "info": true
        }
      ]
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "mike-maignan-premium-gold-adrenalyn-wc26",
    "name": "Mike Maignan (Premium Gold)",
    "category": "sport",
    "image": "images/cards/mike-maignan-premium-gold-adrenalyn-wc26.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corrdktr7vfxrcvml6nn/1600.jpg",
    "set": "Panini Adrenalyn XL FIFA World Cup 2026",
    "number": "PGLE4",
    "rarity": "Limited Edition Premium Gold",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Francija, vratar, skupna moč 270.",
    "refs": {
      "pc": "soccer-cards-2026-panini-adrenalyn-xl-fifa-world-cup-limited-edition/mike-maignan-premium-gold",
      "static": [
        {
          "key": "ebay-de-ask",
          "source": "eBay DE · ponudbena cena",
          "value": 1.79,
          "cur": "EUR",
          "url": "https://www.ebay.de/itm/398172236720",
          "info": true
        },
        {
          "key": "ebay-com-ask",
          "source": "eBay · ponudbena cena",
          "value": 2.49,
          "cur": "EUR",
          "url": "https://www.ebay.com/itm/236670133182",
          "info": true
        },
        {
          "key": "worldtradingcards-ask",
          "source": "World Trading Cards · ponudbena cena",
          "value": 9.99,
          "cur": "EUR",
          "url": "https://www.worldtradingcards.com/en-nl/products/mike-maignan-pgle4-francia-panini-adrenalyn-xl-fifa-world-cup-premium-gold-limited-edition",
          "info": true
        }
      ]
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "lionel-messi-icon-adrenalyn-wc26-24",
    "name": "Lionel Messi (Icon)",
    "category": "sport",
    "image": "images/cards/lionel-messi-icon-adrenalyn-wc26-24.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corrlqmfjlpjtavpd7r3/1600.jpg",
    "set": "Panini Adrenalyn XL FIFA World Cup 2026",
    "number": "24",
    "rarity": "Icon",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Argentina, skupna moč 242, holo.",
    "refs": {
      "pc": "soccer-cards-2026-panini-adrenalyn-xl-fifa-world-cup/lionel-messi-24",
      "static": [
        {
          "key": "hobbyscan",
          "source": "HobbyScan · eBay prodaje (ročno)",
          "value": 14.43,
          "cur": "USD",
          "url": "https://www.hobbyscan.com/card/937059"
        },
        {
          "key": "mikander-ask",
          "source": "Mikander · ponudbena cena",
          "value": 15.0,
          "cur": "EUR",
          "url": "https://mikandersportscards.com/en/products/2026-panini-adrenalyn-xl-fifa-world-cup-icon-lionel-messi",
          "info": true
        },
        {
          "key": "todocoleccion-ask",
          "source": "todocoleccion · ponudbena cena",
          "value": 12.99,
          "cur": "EUR",
          "url": "https://www.todocoleccion.net/cromos-futbol/24-lionel-messi-icon-argentina-adrenalyn-xl-fifa-world-cup-2026-mundial-26~x692286750",
          "info": true
        }
      ]
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "lamine-yamal-premium-gold-adrenalyn-wc26",
    "name": "Lamine Yamal (Premium Gold)",
    "category": "sport",
    "image": "images/cards/lamine-yamal-premium-gold-adrenalyn-wc26.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corrzvuv52nzjwcmbufm/1600.jpg",
    "set": "Panini Adrenalyn XL FIFA World Cup 2026",
    "number": "LE",
    "rarity": "Limited Edition Premium Gold",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Španija, skupna moč 274. Ponudbene cene na eBayu so 6–10 €, zato je cena PriceCharting verjetno nekoliko previsoka.",
    "refs": {
      "pc": "soccer-cards-2026-panini-adrenalyn-xl-fifa-world-cup-limited-edition/lamine-yamal-premium-gold",
      "static": [
        {
          "key": "ebay-fr-ask",
          "source": "eBay FR · ponudbena cena",
          "value": 6.43,
          "cur": "EUR",
          "url": "https://www.ebay.fr/itm/860128380379",
          "info": true
        },
        {
          "key": "ebay-ca-ask",
          "source": "eBay · ponudbena cena",
          "value": 7.69,
          "cur": "EUR",
          "url": "https://www.ebay.ca/itm/298542820687",
          "info": true
        },
        {
          "key": "ebay-de-ask",
          "source": "eBay DE · ponudbena cena",
          "value": 9.6,
          "cur": "EUR",
          "url": "https://www.ebay.de/itm/267593270653",
          "info": true
        }
      ]
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "fifa-world-cup-2026-350-coins-le350",
    "name": "FIFA World Cup 2026 – 350 Coins",
    "category": "sport",
    "image": "images/cards/fifa-world-cup-2026-350-coins-le350.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corrutolfd246i4u52oi/1600.jpg",
    "set": "Panini Adrenalyn XL FIFA World Cup 2026 Limited Edition",
    "number": "LE350",
    "rarity": "Limited Edition",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Kartica »350 Coins« iz Adrenalyn XL, srebrna folija.",
    "refs": {
      "pc": "soccer-cards-2026-panini-adrenalyn-xl-fifa-world-cup-limited-edition/350-coins",
      "static": [
        {
          "key": "tcdb",
          "source": "Trading Card Database · mediana (ročno)",
          "value": 2.0,
          "cur": "USD",
          "url": "https://www.tcdb.com/Prices.cfm/sid/603425/2026-Panini-Adrenalyn-XL-FIFA-World-Cup-Limited-Edition"
        },
        {
          "key": "worldtradingcards-ask",
          "source": "World Trading Cards · ponudbena cena",
          "value": 9.99,
          "cur": "EUR",
          "url": "https://www.worldtradingcards.com/en-es/products/350-coins-le81-panini-adrenalyn-xl-fifa-world-cup-limited-edition",
          "info": true
        }
      ]
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "haxorus-sv10.5b-070",
    "name": "Haxorus",
    "category": "pokemon",
    "image": "images/cards/haxorus-sv10.5b-070.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/wxne3iuzzyhe76rh/1600.jpg",
    "set": "Black Bolt",
    "number": "070/086",
    "rarity": "Rare",
    "lang": "EN",
    "year": 2025,
    "qty": 1,
    "notes": "Stage 2, zmaj.",
    "refs": {
      "tcgdex": [
        "en",
        "sv10.5b-070"
      ],
      "pc": "pokemon-black-bolt/haxorus-70"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "ho-oh-me04-010",
    "name": "Ho-Oh",
    "category": "pokemon",
    "image": "images/cards/ho-oh-me04-010.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corrcuhkfh76e52oeycj/1600.jpg",
    "set": "Chaos Rising",
    "number": "010/086",
    "rarity": "Rare",
    "lang": "DE",
    "year": 2026,
    "qty": 1,
    "notes": "Basic, ogenj.",
    "refs": {
      "tcgdex": [
        "en",
        "me04-010"
      ],
      "pc": "pokemon-chaos-rising/ho-oh-10"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "luxray-me03-028",
    "name": "Luxtra (Luxray)",
    "category": "pokemon",
    "image": "images/cards/luxray-me03-028.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/ak2yejdwoa5yuquh/1600.jpg",
    "set": "Perfect Order",
    "number": "028/088",
    "rarity": "Rare",
    "lang": "DE",
    "year": 2026,
    "qty": 1,
    "notes": "Stage 2, strela.",
    "refs": {
      "tcgdex": [
        "en",
        "me03-028"
      ],
      "pc": "pokemon-perfect-order/luxray-28"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "raging-bolt-sv07-111",
    "name": "Raging Bolt",
    "category": "pokemon",
    "image": "images/cards/raging-bolt-sv07-111.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/mtdwyusdwhacg2v5/1600.jpg",
    "set": "Stellar Crown",
    "number": "111/142",
    "rarity": "Rare",
    "lang": "EN",
    "year": 2024,
    "qty": 1,
    "notes": "Basic, Ancient, zmaj.",
    "refs": {
      "tcgdex": [
        "en",
        "sv07-111"
      ],
      "pc": "pokemon-stellar-crown/raging-bolt-111"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "alcremie-sv07-065",
    "name": "Alcremie",
    "category": "pokemon",
    "image": "images/cards/alcremie-sv07-065.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/c754cn7pfqrcb47i/1600.jpg",
    "set": "Stellar Crown",
    "number": "065/142",
    "rarity": "Rare",
    "lang": "EN",
    "year": 2024,
    "qty": 1,
    "notes": "Stage 1, vila.",
    "refs": {
      "tcgdex": [
        "en",
        "sv07-065"
      ],
      "pc": "pokemon-stellar-crown/alcremie-65"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "tyrantrum-me03-045",
    "name": "Monargoras (Tyrantrum)",
    "category": "pokemon",
    "image": "images/cards/tyrantrum-me03-045.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corrrjou6duj743x3aya/1600.jpg",
    "set": "Perfect Order",
    "number": "045/088",
    "rarity": "Rare",
    "lang": "DE",
    "year": 2026,
    "qty": 1,
    "notes": "Stage 1, boj.",
    "refs": {
      "tcgdex": [
        "en",
        "me03-045"
      ],
      "pc": "pokemon-perfect-order/tyrantrum-holo-45"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "archeops-sv10.5w-051",
    "name": "Archeops",
    "category": "pokemon",
    "image": "images/cards/archeops-sv10.5w-051.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/jg76borz4dimz76x/1600.jpg",
    "set": "White Flare",
    "number": "051/086",
    "rarity": "Rare",
    "lang": "EN",
    "year": 2025,
    "qty": 1,
    "notes": "Stage 2, boj.",
    "refs": {
      "tcgdex": [
        "en",
        "sv10.5w-051"
      ],
      "pc": "pokemon-white-flare/archeops-51"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "rapidash-swsh12-022",
    "name": "Rapidash",
    "category": "pokemon",
    "image": "images/cards/rapidash-swsh12-022.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/b00669580e3737fc38d3b34b4916300d893f77a4dc8fbf18085170e6232daa7b/1600.jpg",
    "set": "Silver Tempest",
    "number": "022/195",
    "rarity": "Holo Rare",
    "lang": "EN",
    "year": 2022,
    "qty": 1,
    "notes": "Stage 1, ogenj, holo.",
    "refs": {
      "tcgdex": [
        "en",
        "swsh12-022"
      ],
      "pc": "pokemon-silver-tempest/rapidash-holo-22"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "emboar-sv10.5w-013",
    "name": "Emboar",
    "category": "pokemon",
    "image": "images/cards/emboar-sv10.5w-013.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/zbjcm5ytq7n3dpsp/1600.jpg",
    "set": "White Flare",
    "number": "013/086",
    "rarity": "Rare",
    "lang": "EN",
    "year": 2025,
    "qty": 1,
    "notes": "Stage 2, ogenj.",
    "refs": {
      "tcgdex": [
        "en",
        "sv10.5w-013"
      ],
      "pc": "pokemon-white-flare/emboar-13"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "ralts-m1s-040",
    "name": "ラルトス (Ralts)",
    "category": "pokemon",
    "image": "images/cards/ralts-m1s-040.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/7obvo2ekccbohxbg/1600.jpg",
    "set": "Mega Symphonia (M1S)",
    "number": "040/063",
    "rarity": "Common (C)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Basic, psihična.",
    "refs": {
      "tcgdex": [
        "ja",
        "M1S-040"
      ],
      "pc": "pokemon-japanese-mega-symphonia/ralts-40"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "ethans-typhlosion-sv9a-017",
    "name": "ヒビキのバクフーン (Ethan's Typhlosion)",
    "category": "pokemon",
    "image": "images/cards/ethans-typhlosion-sv9a-017.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/6zgl6cbfpd7d4sjg/1600.jpg",
    "set": "Heat Wave Arena (SV9a)",
    "number": "017/063",
    "rarity": "Rare (R)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Stage 2, ogenj, holo.",
    "refs": {
      "oj": "ethans-typhlosion-sv9a-017-063-r",
      "tcgdex": [
        "ja",
        "SV9a-017"
      ],
      "pc": "pokemon-japanese-heat-wave-arena/ethan%27s-typhlosion-17"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "cynthias-gible-sv9a-042",
    "name": "シロナのフカマル (Cynthia's Gible)",
    "category": "pokemon",
    "image": "images/cards/cynthias-gible-sv9a-042.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/653l22c6bprmgico/1600.jpg",
    "set": "Heat Wave Arena (SV9a)",
    "number": "042/063",
    "rarity": "Common (C)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Basic, zmaj.",
    "refs": {
      "tcgdex": [
        "ja",
        "SV9a-042"
      ],
      "pc": "pokemon-japanese-heat-wave-arena/cynthia%27s-gible-42"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "croagunk-m1l-030",
    "name": "グレッグル (Croagunk)",
    "category": "pokemon",
    "image": "images/cards/croagunk-m1l-030.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/z4rljmzz5ptjpxlx/1600.jpg",
    "set": "Mega Brave (M1L)",
    "number": "030/063",
    "rarity": "Common (C)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Basic, strup.",
    "refs": {
      "tcgdex": [
        "ja",
        "M1L-030"
      ],
      "pc": "pokemon-japanese-mega-brave/croagunk-30"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "houndoom-sv1v-018",
    "name": "ヘルガー (Houndoom)",
    "category": "pokemon",
    "image": "images/cards/houndoom-sv1v-018.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/46471fa255aa6e4f5ceba19b6f81f809f104a325f60981aff150a85e3c986b43/1600.jpg",
    "set": "Violet ex (SV1V)",
    "number": "018/078",
    "rarity": "Common (C)",
    "lang": "JA",
    "year": 2023,
    "qty": 1,
    "notes": "Stage 1, tema.",
    "refs": {
      "tcgdex": [
        "ja",
        "SV1V-018"
      ],
      "pc": "pokemon-japanese-violet-ex/houndoom-18"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "mewtwo-sv07-059",
    "name": "Mewtwo",
    "category": "pokemon",
    "image": "images/cards/mewtwo-sv07-059.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/migbkfbeshvniwyt/1600.jpg",
    "set": "Stellar Crown",
    "number": "059/142",
    "rarity": "Uncommon",
    "lang": "EN",
    "year": 2024,
    "qty": 1,
    "notes": "Basic, psihična.",
    "refs": {
      "tcgdex": [
        "en",
        "sv07-059"
      ],
      "pc": "pokemon-stellar-crown/mewtwo-59"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "goodra-me04-068",
    "name": "Viscogon (Goodra)",
    "category": "pokemon",
    "image": "images/cards/goodra-me04-068.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/zurqszm63l6orkii/1600.jpg",
    "set": "Chaos Rising",
    "number": "068/086",
    "rarity": "Rare",
    "lang": "DE",
    "year": 2026,
    "qty": 1,
    "notes": "Stage 2, zmaj, holo (slika zamegljena).",
    "refs": {
      "tcgdex": [
        "en",
        "me04-068"
      ],
      "pc": "pokemon-chaos-rising/goodra-holo-68"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "keldeo-me04-019",
    "name": "Keldeo",
    "category": "pokemon",
    "image": "images/cards/keldeo-me04-019.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/k2rpgbtgrlnxmn7y/1600.jpg",
    "set": "Chaos Rising",
    "number": "019/086",
    "rarity": "Rare",
    "lang": "DE",
    "year": 2026,
    "qty": 1,
    "notes": "Basic, voda, holo.",
    "refs": {
      "tcgdex": [
        "en",
        "me04-019"
      ],
      "pc": "pokemon-chaos-rising/keldeo-19"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "melmetal-sv07-104",
    "name": "Melmetal",
    "category": "pokemon",
    "image": "images/cards/melmetal-sv07-104.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/n42m3y4uc7ppcqpi/1600.jpg",
    "set": "Stellar Crown",
    "number": "104/142",
    "rarity": "Rare",
    "lang": "EN",
    "year": 2024,
    "qty": 1,
    "notes": "Stage 1, kovinska, holo.",
    "refs": {
      "tcgdex": [
        "en",
        "sv07-104"
      ],
      "pc": "pokemon-stellar-crown/melmetal-104"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "klinklang-sv10.5b-063",
    "name": "Klinklang",
    "category": "pokemon",
    "image": "images/cards/klinklang-sv10.5b-063.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/u7zzpsjlbqe6wgvr/1600.jpg",
    "set": "Black Bolt",
    "number": "063/086",
    "rarity": "Rare",
    "lang": "EN",
    "year": 2025,
    "qty": 1,
    "notes": "Stage 2, kovinska, holo.",
    "refs": {
      "tcgdex": [
        "en",
        "sv10.5b-063"
      ],
      "pc": "pokemon-black-bolt/klinklang-63"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "samurott-sv10.5w-023",
    "name": "Samurott",
    "category": "pokemon",
    "image": "images/cards/samurott-sv10.5w-023.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/dtngpodbthzhzqri/1600.jpg",
    "set": "White Flare",
    "number": "023/086",
    "rarity": "Rare",
    "lang": "EN",
    "year": 2025,
    "qty": 1,
    "notes": "Stage 2, voda, holo.",
    "refs": {
      "tcgdex": [
        "en",
        "sv10.5w-023"
      ],
      "pc": "pokemon-white-flare/samurott-23"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "chien-pao-m3-053",
    "name": "パオジアン (Chien-Pao)",
    "category": "pokemon",
    "image": "images/cards/chien-pao-m3-053.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/dsxyldhwsdikprpv/1600.jpg",
    "set": "Nihil Zero (M3)",
    "number": "053/080",
    "rarity": "Rare (R)",
    "lang": "JA",
    "year": 2026,
    "qty": 1,
    "notes": "Basic, tema, holo.",
    "refs": {
      "tcgdex": [
        "ja",
        "M3-053"
      ],
      "pc": "pokemon-japanese-nihil-zero/chien-pao-53"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "ignition-energy-sv10.5w-086",
    "name": "Ignition Energy",
    "category": "pokemon",
    "image": "images/cards/ignition-energy-sv10.5w-086.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/yox6aszdvomvcwpj/1600.jpg",
    "set": "White Flare",
    "number": "086/086",
    "rarity": "Uncommon",
    "lang": "EN",
    "year": 2025,
    "qty": 1,
    "notes": "Posebna energija (trener).",
    "refs": {
      "tcgdex": [
        "en",
        "sv10.5w-086"
      ],
      "pc": "pokemon-white-flare/ignition-energy-86"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "raikou-me01-048",
    "name": "Raikou",
    "category": "pokemon",
    "image": "images/cards/raikou-me01-048.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/jaciiog4aw22zdpx/1600.jpg",
    "set": "Mega Evolution",
    "number": "048/132",
    "rarity": "Rare",
    "lang": "DE",
    "year": 2025,
    "qty": 1,
    "notes": "Basic, strela, holo.",
    "refs": {
      "tcgdex": [
        "en",
        "me01-048"
      ],
      "pc": "pokemon-mega-evolution/raikou-48"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "snivy-sv10.5b-001",
    "name": "Snivy",
    "category": "pokemon",
    "image": "images/cards/snivy-sv10.5b-001.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/xjhvopqpee3dzflf/1600.jpg",
    "set": "Black Bolt",
    "number": "001/086",
    "rarity": "Common",
    "lang": "EN",
    "year": 2025,
    "qty": 1,
    "notes": "Basic, trava, reverse holo.",
    "refs": {
      "tcgdex": [
        "en",
        "sv10.5b-001"
      ],
      "pc": "pokemon-black-bolt/snivy-reverse-1"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "bellibolt-sv03-078",
    "name": "Bellibolt",
    "category": "pokemon",
    "image": "images/cards/bellibolt-sv03-078.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/f54a8c410e66d237812187a82ed6d1b28670d15c0ca739570182560224602d4a/1600.jpg",
    "set": "Obsidian Flames",
    "number": "078/197",
    "rarity": "Uncommon",
    "lang": "EN",
    "year": 2023,
    "qty": 1,
    "notes": "Stage 1, strela, reverse holo.",
    "refs": {
      "tcgdex": [
        "en",
        "sv03-078"
      ],
      "pc": "pokemon-obsidian-flames/bellibolt-reverse-holo-78"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "beartic-sv10.5b-026",
    "name": "Beartic",
    "category": "pokemon",
    "image": "images/cards/beartic-sv10.5b-026.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/loftpkusf2pfnvoq/1600.jpg",
    "set": "Black Bolt",
    "number": "026/086",
    "rarity": "Rare",
    "lang": "EN",
    "year": 2025,
    "qty": 1,
    "notes": "Stage 1, voda, holo.",
    "refs": {
      "tcgdex": [
        "en",
        "sv10.5b-026"
      ],
      "pc": "pokemon-black-bolt/beartic-26"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "professors-research-sv10.5b-085",
    "name": "Professor's Research (Professor Juniper)",
    "category": "pokemon",
    "image": "images/cards/professors-research-sv10.5b-085.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/qbmmcth64mofot2b/1600.jpg",
    "set": "Black Bolt",
    "number": "085/086",
    "rarity": "Uncommon",
    "lang": "EN",
    "year": 2025,
    "qty": 1,
    "notes": "Supporter (trener), reverse holo.",
    "refs": {
      "tcgdex": [
        "en",
        "sv10.5b-085"
      ],
      "pc": "pokemon-black-bolt/professor%27s-research-professor-juniper-reverse-85"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "stunfisk-sv08-064",
    "name": "Flunschlik (Stunfisk)",
    "category": "pokemon",
    "image": "images/cards/stunfisk-sv08-064.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/5bjg6euxzqgwe63k/1600.jpg",
    "set": "Surging Sparks",
    "number": "064/191",
    "rarity": "Common",
    "lang": "DE",
    "year": 2024,
    "qty": 1,
    "notes": "Basic, strela, reverse holo.",
    "refs": {
      "tcgdex": [
        "en",
        "sv08-064"
      ],
      "pc": "pokemon-surging-sparks/stunfisk-reverse-holo-64"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "oddish-me02-001",
    "name": "Myrapla (Oddish)",
    "category": "pokemon",
    "image": "images/cards/oddish-me02-001.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/dtzgyvhbd67te5y4/1600.jpg",
    "set": "Phantasmal Flames",
    "number": "001/094",
    "rarity": "Common",
    "lang": "DE",
    "year": 2025,
    "qty": 1,
    "notes": "Basic, trava.",
    "refs": {
      "tcgdex": [
        "en",
        "me02-001"
      ],
      "pc": "pokemon-phantasmal-flames/oddish-1"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "dipplin-sv07-013",
    "name": "Dipplin",
    "category": "pokemon",
    "image": "images/cards/dipplin-sv07-013.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corrixjztatry5iemkr2/1600.jpg",
    "set": "Stellar Crown",
    "number": "013/142",
    "rarity": "Common",
    "lang": "EN",
    "year": 2024,
    "qty": 1,
    "notes": "Stage 1, trava, reverse holo.",
    "refs": {
      "tcgdex": [
        "en",
        "sv07-013"
      ],
      "pc": "pokemon-stellar-crown/dipplin-reverse-holo-13"
    },
    "addedAt": "2026-12-12"
  },
  {
    "id": "luis-diaz-fans-favourite-106-adrenalyn-wc26",
    "name": "Luis Díaz (Fans' Favourite)",
    "category": "sport",
    "image": "images/cards/luis-diaz-fans-favourite-106-adrenalyn-wc26.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corrclmucjbl7fhlayym/1600.jpg",
    "set": "Panini Adrenalyn XL FIFA World Cup 2026",
    "number": "106",
    "rarity": "Fans' Favourite",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Kolumbija, foil. Cena je samo PriceCharting (prodani podatki).",
    "refs": {
      "pc": "soccer-cards-2026-panini-adrenalyn-xl-fifa-world-cup/luis-diaz-106"
    },
    "addedAt": "2026-12-13"
  },
  {
    "id": "arda-guler-limited-final-teams-adrenalyn-wc26",
    "name": "Arda Güler (Limited Edition)",
    "category": "sport",
    "image": "images/cards/arda-guler-limited-final-teams-adrenalyn-wc26.jpg",
    "imageSource": "user-photo",
    "set": "Panini Adrenalyn XL FIFA World Cup 2026 Limited Edition",
    "number": "LEFT-AG",
    "rarity": "Limited Edition (Final Teams)",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Turčija, Final Teams Set. Cena je OCENA: prodanih prodaj ni našla, to je najnižja ponudbena cena (Aukro 3,80 €). Slika je tvoja fotografija, ker kartice nisem našla na spletu.",
    "value": 3.8,
    "refs": {
      "static": [
        {
          "key": "aukro-de-ask",
          "source": "Aukro · ponudbena cena",
          "value": 3.8,
          "cur": "EUR",
          "url": "https://aukro.de/limitierte-edition-guler-world-cup-panini-adrenalyn-xl-2026-7139291742",
          "info": true
        },
        {
          "key": "ebay-de-ask",
          "source": "eBay DE · ponudbena cena (ni več na zalogi)",
          "value": 4.19,
          "cur": "EUR",
          "url": "https://www.ebay.de/itm/188952283760",
          "info": true
        },
        {
          "key": "collect-it-ask",
          "source": "collect-it.de · ponudbena cena",
          "value": 14.29,
          "cur": "EUR",
          "url": "https://www.ebay.com.hk/itm/298623911476",
          "info": true
        }
      ]
    },
    "addedAt": "2026-12-13"
  },
  {
    "id": "viktor-gyokeres-limited-final-teams-adrenalyn-wc26",
    "name": "Viktor Gyökeres (Limited Edition)",
    "category": "sport",
    "image": "images/cards/gyokeres-limited-final-teams-adrenalyn-wc26.jpg",
    "imageSource": "user-photo",
    "set": "Panini Adrenalyn XL FIFA World Cup 2026 Limited Edition",
    "number": "LEFT-VG",
    "rarity": "Limited Edition (Final Teams)",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Švedska, Final Teams Set. Cena je OCENA: prodanih prodaj ni našla, to je najnižja ponudbena cena (Aukro 3,50 €). Slika je tvoja fotografija, ker kartice nisem našla na spletu.",
    "value": 3.5,
    "refs": {
      "static": [
        {
          "key": "aukro-sk-ask",
          "source": "Aukro · ponudbena cena",
          "value": 3.5,
          "cur": "EUR",
          "url": "https://aukro.sk/limited-edition-gyokeres-world-cup-panini-adrenalyn-xl-2026-7139291130",
          "info": true
        },
        {
          "key": "vendora-ask",
          "source": "Vendora · ponudbena cena",
          "value": 10.0,
          "cur": "EUR",
          "url": "https://vendora.eu/items/n09qkde/panini-adrenalyn-xl-fifa-world-cup-2026-limited-edition-viktor-gykeres-card.html",
          "info": true
        },
        {
          "key": "ebay-de-ask",
          "source": "eBay DE · ponudbena cena",
          "value": 19.99,
          "cur": "EUR",
          "url": "https://www.grelly.de/itm/panini-adrenalyn-xl-fifa-world-cup-2026-gyokeres-limited-edition-sweden-gyokeres-366476297425",
          "info": true
        }
      ]
    },
    "addedAt": "2026-12-13"
  },
  {
    "id": "vitinha-fans-favourite-fan28-fifa365",
    "name": "Vitinha (Fans' Favourite)",
    "category": "sport",
    "image": "images/cards/vitinha-fans-favourite-fan28-fifa365.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corrlrklu2qp2lxjkaop/1600.jpg",
    "set": "Panini Adrenalyn XL FIFA 365 2025/26",
    "number": "FAN28",
    "rarity": "Fans' Favourite",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "PSG, foil. Ni gotovo, ali je osnovna ali modra paralela (Blue, ponudbe okoli 2 €): vrednost je ocena za osnovno. Slika je s PriceCharting strani modre paralele (enak izgled).",
    "refs": {
      "pc": "soccer-cards-2026-panini-adrenalyn-xl-fifa-365/vitinha-fan28",
      "static": [
        {
          "key": "tct",
          "source": "Trading Cards Tracker · ocena",
          "value": 1.0,
          "cur": "EUR",
          "url": "https://tradingcardstracker.com/en/cards/vitinha-adrenalyn-xl-fifa-365-2026-fan28-mul/"
        },
        {
          "key": "lichcards-blue-ask",
          "source": "Lichcards (Blue Parallel) · ponudbena cena",
          "value": 2.0,
          "cur": "EUR",
          "url": "https://lichcards.nl/en/products/vitinha-fifa-365-2026-adrenalyn-xl-fan-favourite-blue-parallel-fan28",
          "info": true
        },
        {
          "key": "aukro-at-ask",
          "source": "Aukro · ponudbena cena",
          "value": 1.48,
          "cur": "EUR",
          "url": "https://aukro.at/vitinha-karticka-panini-adrenalyn-xl-fifa-2026-27575-7127592144",
          "info": true
        }
      ]
    },
    "addedAt": "2026-12-13"
  },
  {
    "id": "alan-shearer-fans-favourite-fan89-fifa365",
    "name": "Alan Shearer (Fans' Favourite · Legend)",
    "category": "sport",
    "image": "images/cards/alan-shearer-fans-favourite-fan89-fifa365.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corrgp2syg3ltmighpqr/1600.jpg",
    "set": "Panini Adrenalyn XL FIFA 365 2025/26",
    "number": "FAN89",
    "rarity": "Fans' Favourite (Legend)",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Anglija, legenda, foil. Cena je OCENA: prodanih prodaj ni našla, to je najnižja ponudbena cena (kolekcjonerkart.pl, 5 PLN).",
    "value": 1.18,
    "refs": {
      "pc": "soccer-cards-2026-panini-adrenalyn-xl-fifa-365/alan-shearer-fan89",
      "static": [
        {
          "key": "kolekcjonerkart-ask",
          "source": "kolekcjonerkart.pl · ponudbena cena (5 PLN)",
          "value": 1.18,
          "cur": "EUR",
          "url": "https://kolekcjonerkart.pl/produkt/2026-panini-adrenalyn-xl-fifa-365-fan89-alan-shearer",
          "info": true
        },
        {
          "key": "genx-ask",
          "source": "Genx.gr · ponudbena cena",
          "value": 2.0,
          "cur": "EUR",
          "url": "https://www.genx.gr/collectibles-and-sports-cards/sports-cards/adrenalyn-xl-fifa-365-2026/fans-favourite-legend-alan-shearer-fan89-p_80874.html",
          "info": true
        }
      ]
    },
    "addedAt": "2026-12-13"
  },
  {
    "id": "tomas-soucek-fts27-icon-adrenalyn-wc26",
    "name": "Tomáš Souček (Icon)",
    "category": "sport",
    "image": "images/cards/tomas-soucek-fts27-icon-adrenalyn-wc26.jpg",
    "imageSource": "user-photo",
    "set": "Panini Adrenalyn XL FIFA World Cup 2026 (Final Teams Set)",
    "number": "FTS27",
    "rarity": "Icon",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Češka, Final Teams Set (Final Qualification Update). Cena je OCENA: prodanih prodaj nisem našla, to je najnižja ponudbena cena (Corinthian 0.70 £). Slika je tvoja fotografija, ker kartice nisem našla na spletu.",
    "value": 0.84,
    "refs": {
      "static": [
        {
          "key": "corinthian-ask",
          "source": "Corinthian Seller · ponudbena cena",
          "value": 0.84,
          "cur": "EUR",
          "url": "https://www.corinthianseller.co.uk/adrenalyn-xl-wc-2026-cards-final-qualification.php",
          "info": true
        },
        {
          "key": "rmb-ask",
          "source": "rmb_collectibles · ponudbena cena",
          "value": 1.8,
          "cur": "EUR",
          "info": true
        }
      ]
    },
    "addedAt": "2026-12-13"
  },
  {
    "id": "patrik-schick-fts25-fans-favourite-adrenalyn-wc26",
    "name": "Patrik Schick (Fans' Favourite)",
    "category": "sport",
    "image": "images/cards/patrik-schick-fts25-fans-favourite-adrenalyn-wc26.jpg",
    "imageSource": "user-photo",
    "set": "Panini Adrenalyn XL FIFA World Cup 2026 (Final Teams Set)",
    "number": "FTS25",
    "rarity": "Fans' Favourite",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Češka, Final Teams Set (Final Qualification Update). Cena je OCENA: prodanih prodaj nisem našla, to je najnižja ponudbena cena (Corinthian 0.70 £). Slika je tvoja fotografija, ker kartice nisem našla na spletu.",
    "value": 0.84,
    "refs": {
      "static": [
        {
          "key": "corinthian-ask",
          "source": "Corinthian Seller · ponudbena cena",
          "value": 0.84,
          "cur": "EUR",
          "url": "https://www.corinthianseller.co.uk/adrenalyn-xl-wc-2026-cards-final-qualification.php",
          "info": true
        },
        {
          "key": "vendora-ask",
          "source": "Vendora · ponudbena cena",
          "value": 2.0,
          "cur": "EUR",
          "info": true,
          "url": "https://vendora.eu"
        }
      ]
    },
    "addedAt": "2026-12-13"
  },
  {
    "id": "hakan-calhanoglu-fts63-icon-adrenalyn-wc26",
    "name": "Hakan Çalhanoğlu (Icon)",
    "category": "sport",
    "image": "images/cards/hakan-calhanoglu-fts63-icon-adrenalyn-wc26.jpg",
    "imageSource": "user-photo",
    "set": "Panini Adrenalyn XL FIFA World Cup 2026 (Final Teams Set)",
    "number": "FTS63",
    "rarity": "Icon",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Turčija, Final Teams Set (Final Qualification Update). Cena je OCENA: prodanih prodaj nisem našla, to je najnižja ponudbena cena (Corinthian 0.70 £). Slika je tvoja fotografija, ker kartice nisem našla na spletu.",
    "value": 0.84,
    "refs": {
      "static": [
        {
          "key": "corinthian-ask",
          "source": "Corinthian Seller · ponudbena cena",
          "value": 0.84,
          "cur": "EUR",
          "url": "https://www.corinthianseller.co.uk/adrenalyn-xl-wc-2026-cards-final-qualification.php",
          "info": true
        }
      ]
    },
    "addedAt": "2026-12-13"
  },
  {
    "id": "tomas-soucek-fts77-power-up-adrenalyn-wc26",
    "name": "Tomáš Souček (Power-Up, Midfield Maestro)",
    "category": "sport",
    "image": "images/cards/tomas-soucek-fts77-power-up-adrenalyn-wc26.jpg",
    "imageSource": "user-photo",
    "set": "Panini Adrenalyn XL FIFA World Cup 2026 (Final Teams Set)",
    "number": "FTS77",
    "rarity": "Power-Up (Midfield Maestro)",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Češka, Final Teams Set (Final Qualification Update). Cena je OCENA: prodanih prodaj nisem našla, to je najnižja ponudbena cena (Corinthian 0.60 £). Cena za FTS77 je ocena: na trgovini ni v ponudbi, vzeta je cena drugih Power-Up kartic iz istega kompleta (0,60 £). Slika je tvoja fotografija, ker kartice nisem našla na spletu.",
    "value": 0.72,
    "refs": {
      "static": [
        {
          "key": "corinthian-ask",
          "source": "Corinthian Seller · ponudbena cena",
          "value": 0.72,
          "cur": "EUR",
          "url": "https://www.corinthianseller.co.uk/adrenalyn-xl-wc-2026-cards-final-qualification.php",
          "info": true
        }
      ]
    },
    "addedAt": "2026-12-13"
  },
  {
    "id": "cedric-bakambu-fts15-icon-adrenalyn-wc26",
    "name": "Cédric Bakambu (Icon)",
    "category": "sport",
    "image": "images/cards/cedric-bakambu-fts15-icon-adrenalyn-wc26.jpg",
    "imageSource": "user-photo",
    "set": "Panini Adrenalyn XL FIFA World Cup 2026 (Final Teams Set)",
    "number": "FTS15",
    "rarity": "Icon",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "DR Kongo, Final Teams Set (Final Qualification Update). Cena je OCENA: prodanih prodaj nisem našla, to je najnižja ponudbena cena (Corinthian 0.70 £). Slika je tvoja fotografija, ker kartice nisem našla na spletu.",
    "value": 0.84,
    "refs": {
      "static": [
        {
          "key": "corinthian-ask",
          "source": "Corinthian Seller · ponudbena cena",
          "value": 0.84,
          "cur": "EUR",
          "url": "https://www.corinthianseller.co.uk/adrenalyn-xl-wc-2026-cards-final-qualification.php",
          "info": true
        }
      ]
    },
    "addedAt": "2026-12-13"
  },
  {
    "id": "chancel-mbemba-fts75-power-up-adrenalyn-wc26",
    "name": "Chancel Mbemba (Power-Up, Defensive Rock)",
    "category": "sport",
    "image": "images/cards/chancel-mbemba-fts75-power-up-adrenalyn-wc26.jpg",
    "imageSource": "user-photo",
    "set": "Panini Adrenalyn XL FIFA World Cup 2026 (Final Teams Set)",
    "number": "FTS75",
    "rarity": "Power-Up (Defensive Rock)",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "DR Kongo, Final Teams Set (Final Qualification Update). Cena je OCENA: prodanih prodaj nisem našla, to je najnižja ponudbena cena (Corinthian 0.60 £). Slika je tvoja fotografija, ker kartice nisem našla na spletu.",
    "value": 0.72,
    "refs": {
      "static": [
        {
          "key": "corinthian-ask",
          "source": "Corinthian Seller · ponudbena cena",
          "value": 0.72,
          "cur": "EUR",
          "url": "https://www.corinthianseller.co.uk/adrenalyn-xl-wc-2026-cards-final-qualification.php",
          "info": true
        }
      ]
    },
    "addedAt": "2026-12-13"
  },
  {
    "id": "fezandipiti-ex-sv6a-038",
    "name": "キチキギスex (Fezandipiti ex)",
    "category": "pokemon",
    "image": "images/cards/fezandipiti-ex-sv6a-038.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/3c9dc91428583f84e709bba7c8bd2e77f277b616a1fa104c397bf96ecd09ccb0/1600.jpg",
    "set": "Night Wanderer (SV6a)",
    "number": "038/064",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2024,
    "qty": 1,
    "notes": "Zlobna, ex, 210 HP.",
    "refs": {
      "oj": "fezandipiti-ex-sv6a-038-064-rr",
      "tcgdex": [
        "ja",
        "SV6a-038"
      ],
      "pc": "pokemon-japanese-night-wanderer/fezandipiti-ex-38"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "shroodle-m1l-072",
    "name": "シルシュルー (Shroodle)",
    "category": "pokemon",
    "image": "images/cards/shroodle-m1l-072.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/rccvagegyqh2qr3b/1600.jpg",
    "set": "Mega Brave (M1L)",
    "number": "072/063",
    "rarity": "Illustration Rare (AR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Celotna ilustracija, zlobna.",
    "refs": {
      "oj": "shroodle-m1l-072-063-ar",
      "tcgdex": [
        "ja",
        "M1L-072"
      ],
      "pc": "pokemon-japanese-mega-brave/shroodle-72"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "kingdra-ex-sv6a-012",
    "name": "キングドラex (Kingdra ex)",
    "category": "pokemon",
    "image": "images/cards/kingdra-ex-sv6a-012.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/bf934c33accc7f1f4dd4e0699abc25580c905d2d2f69ed5c9ff5278b1bc1c847/1600.jpg",
    "set": "Night Wanderer (SV6a)",
    "number": "012/064",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2024,
    "qty": 1,
    "notes": "Stage 2, voda, ex, 310 HP.",
    "refs": {
      "oj": "kingdra-ex-sv6a-012-064-rr",
      "tcgdex": [
        "ja",
        "SV6a-012"
      ],
      "pc": "pokemon-japanese-night-wanderer/kingdra-ex-12"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "garchomp-v-s12a-109",
    "name": "ガブリアスV (Garchomp V)",
    "category": "pokemon",
    "image": "images/cards/garchomp-v-s12a-109.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corrmuvql5b7joe5o5h5/1600.jpg",
    "set": "VSTAR Universe (S12a)",
    "number": "109/172",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2022,
    "qty": 1,
    "notes": "Pokémon V, zmaj, 200 HP.",
    "refs": {
      "oj": "garchomp-v-s12a-109-172-rr",
      "tcgdex": [
        "ja",
        "S12a-109"
      ],
      "pc": "pokemon-japanese-vstar-universe/garchomp-v-109"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "hops-trevenant-m2a-204",
    "name": "ホップのオーロット (Hop's Trevenant)",
    "category": "pokemon",
    "image": "images/cards/hops-trevenant-m2a-204.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/q6sbbwnrktejf5da/1600.jpg",
    "set": "Mega Dream ex (M2a)",
    "number": "204/193",
    "rarity": "Art Rare (AR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Celotna ilustracija s trenerjem Hopom, psihična.",
    "refs": {
      "oj": "hops-trevenant-m2a-204-193-ar",
      "tcgdex": [
        "ja",
        "M2a-204"
      ],
      "pc": "pokemon-japanese-mega-dream-ex/hop%27s-trevenant-204"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "latias-ex-m2a-075",
    "name": "ラティアスex (Latias ex)",
    "category": "pokemon",
    "image": "images/cards/latias-ex-m2a-075.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/xcrzdnhyli4ca35s/1600.jpg",
    "set": "Mega Dream ex (M2a)",
    "number": "075/193",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Psihična, ex, 210 HP.",
    "refs": {
      "tcgdex": [
        "ja",
        "M2a-075"
      ],
      "pc": "pokemon-japanese-mega-dream-ex/latias-ex-75"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "toucannon-m5-092",
    "name": "ドデカバシ (Toucannon)",
    "category": "pokemon",
    "image": "images/cards/toucannon-m5-092.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/etkcjguvewjzltbo/1600.jpg",
    "set": "Abyss Eye (M5)",
    "number": "092/081",
    "rarity": "Illustration Rare (AR)",
    "lang": "JA",
    "year": 2026,
    "qty": 1,
    "notes": "Stage 2, brezbarvna, celotna ilustracija.",
    "refs": {
      "oj": "toucannon-m5-092-081-ar",
      "tcgdex": [
        "ja",
        "M5-092"
      ],
      "pc": "pokemon-japanese-abyss-eye/toucannon-92"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "rotom-ex-m2-029",
    "name": "ロトムex (Rotom ex)",
    "category": "pokemon",
    "image": "images/cards/rotom-ex-m2-029.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/wnfnh4w3sjyo3cqr/1600.jpg",
    "set": "Inferno X (M2)",
    "number": "029/080",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Električna, ex, 190 HP.",
    "refs": {
      "tcgdex": [
        "ja",
        "M2-029"
      ],
      "pc": "pokemon-japanese-inferno-x/rotom-ex-29"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "mega-dragalge-ex-m4-063",
    "name": "メガドラミドロex (Mega Dragalge ex)",
    "category": "pokemon",
    "image": "images/cards/mega-dragalge-ex-m4-063.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/vm3ulgoqy77kh4kz/1600.jpg",
    "set": "Ninja Spinner (M4)",
    "number": "063/083",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2026,
    "qty": 1,
    "notes": "Mega razvoj, strup, 330 HP.",
    "refs": {
      "tcgdex": [
        "ja",
        "M4-063"
      ],
      "pc": "pokemon-japanese-ninja-spinner/mega-dragalge-ex-63"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "decidueye-ex-m3-012",
    "name": "ジュナイパーex (Decidueye ex)",
    "category": "pokemon",
    "image": "images/cards/decidueye-ex-m3-012.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/c2gdejyigzu6iia2/1600.jpg",
    "set": "Nihil Zero (M3)",
    "number": "012/080",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2026,
    "qty": 1,
    "notes": "Stage 2, trava, ex, 320 HP.",
    "refs": {
      "oj": "decidueye-ex-m3-012-080-rr",
      "tcgdex": [
        "ja",
        "M3-012"
      ],
      "pc": "pokemon-japanese-nihil-zero/decidueye-ex-12"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "hydrapple-ex-sv7-012",
    "name": "カミツオロチex (Hydrapple ex)",
    "category": "pokemon",
    "image": "images/cards/hydrapple-ex-sv7-012.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/ajhijvkswbsf4nmm/1600.jpg",
    "set": "Stellar Miracle (SV7)",
    "number": "012/102",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2024,
    "qty": 1,
    "notes": "Stage 2, trava, ex, 330 HP.",
    "refs": {
      "oj": "hydrapple-ex-sv7-012-102-rr",
      "tcgdex": [
        "ja",
        "SV7-012"
      ],
      "pc": "pokemon-japanese-stellar-miracle/hydrapple-ex-12"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "walking-wake-ex-sv8a-049",
    "name": "ウネルミナモex (Walking Wake ex)",
    "category": "pokemon",
    "image": "images/cards/walking-wake-ex-sv8a-049.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/mqmmyij6lemks4dg/1600.jpg",
    "set": "Terastal Festival ex (SV8a)",
    "number": "049/187",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2024,
    "qty": 1,
    "notes": "Antična, voda, ex, 220 HP.",
    "refs": {
      "oj": "walking-wake-ex-sv8a-049-187-rr",
      "tcgdex": [
        "ja",
        "SV8a-049"
      ],
      "pc": "pokemon-japanese-terastal-festival/walking-wake-ex-49"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "magmortar-m6-079",
    "name": "ブーバーン (Magmortar)",
    "category": "pokemon",
    "image": "images/cards/magmortar-m6-079.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corruo2mpr4bunutvdpp/1600.jpg",
    "set": "Storm Emeralda (M6)",
    "number": "079/076",
    "rarity": "Illustration Rare (AR)",
    "lang": "JA",
    "year": 2026,
    "qty": 1,
    "notes": "Celotna ilustracija, ogenj.",
    "refs": {
      "oj": "magmortar-m6-079-076-ar",
      "tcgdex": [
        "ja",
        "M6-079"
      ],
      "pc": "pokemon-japanese-storm-emeralda/magmortar-79"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "cobalion-ex-m4-062",
    "name": "コバルオンex (Cobalion ex)",
    "category": "pokemon",
    "image": "images/cards/cobalion-ex-m4-062.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/kwtaax3vilwdud4s/1600.jpg",
    "set": "Ninja Spinner (M4)",
    "number": "062/083",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2026,
    "qty": 1,
    "notes": "Jeklena, ex, 210 HP.",
    "refs": {
      "oj": "cobalion-ex-m4-062-083-rr",
      "tcgdex": [
        "ja",
        "M4-062"
      ],
      "pc": "pokemon-japanese-ninja-spinner/cobalion-ex-62"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "raging-bolt-ex-sv8a-124",
    "name": "タケルライコex (Raging Bolt ex)",
    "category": "pokemon",
    "image": "images/cards/raging-bolt-ex-sv8a-124.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/a3zhn53uaqlrodrb/1600.jpg",
    "set": "Terastal Festival ex (SV8a)",
    "number": "124/187",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2024,
    "qty": 1,
    "notes": "Antična, zmaj, ex, 240 HP.",
    "refs": {
      "tcgdex": [
        "ja",
        "SV8a-124"
      ],
      "pc": "pokemon-japanese-terastal-festival/raging-bolt-ex-124"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "yanmega-ex-m2a-003",
    "name": "メガヤンマex (Yanmega ex)",
    "category": "pokemon",
    "image": "images/cards/yanmega-ex-m2a-003.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/cvxln6qmzfshwkth/1600.jpg",
    "set": "Mega Dream ex (M2a)",
    "number": "003/193",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Stage 1, trava, ex, 280 HP. Japonsko ime メガヤンマ je Yanmega (ni mega razvoj).",
    "refs": {
      "oj": "yanmega-ex-m2a-003-193-rr",
      "tcgdex": [
        "ja",
        "M2a-003"
      ],
      "pc": "pokemon-japanese-mega-dream-ex/yanmega-ex-3"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "beedrill-ex-m4-003",
    "name": "スピアーex (Beedrill ex)",
    "category": "pokemon",
    "image": "images/cards/beedrill-ex-m4-003.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/jmibmvsxipienru6/1600.jpg",
    "set": "Ninja Spinner (M4)",
    "number": "003/083",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2026,
    "qty": 1,
    "notes": "Stage 2, trava, ex, 310 HP.",
    "refs": {
      "tcgdex": [
        "ja",
        "M4-003"
      ],
      "pc": "pokemon-japanese-ninja-spinner/beedrill-ex-3"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "reshiram-ex-m2a-029",
    "name": "レシラムex (Reshiram ex)",
    "category": "pokemon",
    "image": "images/cards/reshiram-ex-m2a-029.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/2dhfuandolgs4g4y/1600.jpg",
    "set": "Mega Dream ex (M2a)",
    "number": "029/193",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Ogenj, ex, 230 HP.",
    "refs": {
      "oj": "reshiram-ex-m2a-029-193-rr",
      "tcgdex": [
        "ja",
        "M2a-029"
      ],
      "pc": "pokemon-japanese-mega-dream-ex/reshiram-ex-29"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "terapagos-ex-m2a-145",
    "name": "テラパゴスex (Terapagos ex)",
    "category": "pokemon",
    "image": "images/cards/terapagos-ex-m2a-145.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/vduymsfcl3nnbuv6/1600.jpg",
    "set": "Mega Dream ex (M2a)",
    "number": "145/193",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Double Rare (RR), 230 HP.",
    "refs": {
      "oj": "terapagos-ex-m2a-145-193-rr",
      "tcgdex": [
        "ja",
        "M2a-145"
      ],
      "pc": "pokemon-japanese-mega-dream-ex/terapagos-ex-145"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "genesect-ex-m2a-119",
    "name": "ゲノセクトex (Genesect ex)",
    "category": "pokemon",
    "image": "images/cards/genesect-ex-m2a-119.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/6u5rhrb47x27hvzy/1600.jpg",
    "set": "Mega Dream ex (M2a)",
    "number": "119/193",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Double Rare (RR), 220 HP.",
    "refs": {
      "tcgdex": [
        "ja",
        "M2a-119"
      ],
      "pc": "pokemon-japanese-mega-dream-ex/genesect-ex-119"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "n-s-zoroark-ex-m2a-112",
    "name": "Nのゾロアークex (N's Zoroark ex)",
    "category": "pokemon",
    "image": "images/cards/n-s-zoroark-ex-m2a-112.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/ebgsf6c5kesrxf2o/1600.jpg",
    "set": "Mega Dream ex (M2a)",
    "number": "112/193",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Double Rare (RR), 280 HP.",
    "refs": {
      "oj": "ns-zoroark-ex-m2a-112-193-rr",
      "tcgdex": [
        "ja",
        "M2a-112"
      ],
      "pc": "pokemon-japanese-mega-dream-ex/n%27s-zoroark-ex-112"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "galarian-obstagoon-m2a-209",
    "name": "ガラル タチフサグマ (Galarian Obstagoon)",
    "category": "pokemon",
    "image": "images/cards/galarian-obstagoon-m2a-209.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/pwqldy5j2bbfqz3h/1600.jpg",
    "set": "Mega Dream ex (M2a)",
    "number": "209/193",
    "rarity": "Illustration Rare (AR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Illustration Rare (AR), 170 HP.",
    "refs": {
      "oj": "galarian-obstagoon-m2a-209-193-ar",
      "tcgdex": [
        "ja",
        "M2a-209"
      ],
      "pc": "pokemon-japanese-mega-dream-ex/galarian-obstagoon-209"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "dreepy-m2a-211",
    "name": "ドラメシヤ (Dreepy)",
    "category": "pokemon",
    "image": "images/cards/dreepy-m2a-211.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/dvyzwgm4cqz3ofig/1600.jpg",
    "set": "Mega Dream ex (M2a)",
    "number": "211/193",
    "rarity": "Illustration Rare (AR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Illustration Rare (AR), 70 HP.",
    "refs": {
      "oj": "dreepy-m2a-211-193-ar",
      "tcgdex": [
        "ja",
        "M2a-211"
      ],
      "pc": "pokemon-japanese-mega-dream-ex/dreepy-211"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "ceruledge-ex-m2a-031",
    "name": "ソウブレイズex (Ceruledge ex)",
    "category": "pokemon",
    "image": "images/cards/ceruledge-ex-m2a-031.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/mehg7u66m36sknfa/1600.jpg",
    "set": "Mega Dream ex (M2a)",
    "number": "031/193",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Double Rare (RR), 270 HP.",
    "refs": {
      "oj": "ceruledge-ex-m2a-031-193-rr",
      "tcgdex": [
        "ja",
        "M2a-031"
      ],
      "pc": "pokemon-japanese-mega-dream-ex/ceruledge-ex-31"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "n-s-point-up-m2a-214",
    "name": "Nのポイントアップ (N's Point Up)",
    "category": "pokemon",
    "image": "images/cards/n-s-point-up-m2a-214.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/qvvp7tf56ukvqu5p/1600.jpg",
    "set": "Mega Dream ex (M2a)",
    "number": "214/193",
    "rarity": "Ultra Rare (SR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Ultra Rare (SR).",
    "refs": {
      "tcgdex": [
        "ja",
        "M2a-214"
      ],
      "pc": "pokemon-japanese-mega-dream-ex/n%27s-pp-up-214"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "misdreavus-m2a-202",
    "name": "ムウマ (Misdreavus)",
    "category": "pokemon",
    "image": "images/cards/misdreavus-m2a-202.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/s26ygsa43xalbmlu/1600.jpg",
    "set": "Mega Dream ex (M2a)",
    "number": "202/193",
    "rarity": "Illustration Rare (AR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Illustration Rare (AR), 60 HP.",
    "refs": {
      "oj": "misdreavus-m2a-202-193-ar",
      "tcgdex": [
        "ja",
        "M2a-202"
      ],
      "pc": "pokemon-japanese-mega-dream-ex/misdreavus-202"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "drakloak-m2a-212",
    "name": "ドロンチ (Drakloak)",
    "category": "pokemon",
    "image": "images/cards/drakloak-m2a-212.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/ohyskw4infguggif/1600.jpg",
    "set": "Mega Dream ex (M2a)",
    "number": "212/193",
    "rarity": "Illustration Rare (AR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Illustration Rare (AR), 90 HP.",
    "refs": {
      "oj": "drakloak-m2a-212-193-ar",
      "tcgdex": [
        "ja",
        "M2a-212"
      ],
      "pc": "pokemon-japanese-mega-dream-ex/drakloak-212"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "team-rocket-s-crobat-ex-m2a-101",
    "name": "ロケット団のクロバットex (Team Rocket's Crobat ex)",
    "category": "pokemon",
    "image": "images/cards/team-rocket-s-crobat-ex-m2a-101.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/yghiweofjmk6y2yo/1600.jpg",
    "set": "Mega Dream ex (M2a)",
    "number": "101/193",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Double Rare (RR), 310 HP.",
    "refs": {
      "oj": "team-rockets-crobat-ex-m2a-101-193-rr",
      "tcgdex": [
        "ja",
        "M2a-101"
      ],
      "pc": "pokemon-japanese-mega-dream-ex/team-rocket%27s-crobat-ex-101"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "tyranitar-v-s5i-046",
    "name": "バンギラスV (Tyranitar V)",
    "category": "pokemon",
    "image": "images/cards/tyranitar-v-s5i-046.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/klccwgnkxgj4iygt/1600.jpg",
    "set": "Single Strike Master (S5I)",
    "number": "046/070",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2021,
    "qty": 1,
    "notes": "Double Rare (RR), 230 HP.",
    "refs": {
      "oj": "tyranitar-v-s5i-046-070-rr",
      "tcgdex": [
        "ja",
        "S5I-046"
      ],
      "pc": "pokemon-japanese-single-strike-master/tyranitar-v-46"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "gourgeist-ex-m4-041",
    "name": "パンプジンex (Gourgeist ex)",
    "category": "pokemon",
    "image": "images/cards/gourgeist-ex-m4-041.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/7xiawvpwcfz3ufgs/1600.jpg",
    "set": "Ninja Spinner (M4)",
    "number": "041/083",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2026,
    "qty": 1,
    "notes": "Double Rare (RR), 270 HP.",
    "refs": {
      "tcgdex": [
        "ja",
        "M4-041"
      ],
      "pc": "pokemon-japanese-ninja-spinner/gourgeist-ex-41"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "sliggoo-m4-093",
    "name": "ヌメイル (Sliggoo)",
    "category": "pokemon",
    "image": "images/cards/sliggoo-m4-093.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/7vv2ssulvheyc55i/1600.jpg",
    "set": "Ninja Spinner (M4)",
    "number": "093/083",
    "rarity": "Illustration Rare (AR)",
    "lang": "JA",
    "year": 2026,
    "qty": 1,
    "notes": "Illustration Rare (AR), 90 HP.",
    "refs": {
      "oj": "sliggoo-m4-093-083-ar",
      "tcgdex": [
        "ja",
        "M4-093"
      ],
      "pc": "pokemon-japanese-ninja-spinner/sliggoo-93"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "dachsbun-ex-sv7-046",
    "name": "バウッツェルex (Dachsbun ex)",
    "category": "pokemon",
    "image": "images/cards/dachsbun-ex-sv7-046.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/jrf2ghutzvhbse7o/1600.jpg",
    "set": "Stellar Miracle (SV7)",
    "number": "046/102",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2024,
    "qty": 1,
    "notes": "Double Rare (RR), 250 HP.",
    "refs": {
      "oj": "dachsbun-ex-sv7-046-102-rr",
      "tcgdex": [
        "ja",
        "SV7-046"
      ],
      "pc": "pokemon-japanese-stellar-miracle/dachsbun-ex-46"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "raikou-ex-m6-024",
    "name": "ライコウex (Raikou ex)",
    "category": "pokemon",
    "image": "images/cards/raikou-ex-m6-024.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corry6lz2owpgdmjxx7c/1600.jpg",
    "set": "Storm Emeralda (M6)",
    "number": "024/076",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2026,
    "qty": 1,
    "notes": "Double Rare (RR), 200 HP.",
    "refs": {
      "tcgdex": [
        "ja",
        "M6-024"
      ],
      "pc": "pokemon-japanese-storm-emeralda/raikou-ex-24"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "yveltal-ex-m3-052",
    "name": "イベルタルex (Yveltal ex)",
    "category": "pokemon",
    "image": "images/cards/yveltal-ex-m3-052.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/mm6gwefm4s4o6ai4/1600.jpg",
    "set": "Nihil Zero (M3)",
    "number": "052/080",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2026,
    "qty": 1,
    "notes": "Double Rare (RR), 210 HP.",
    "refs": {
      "tcgdex": [
        "ja",
        "M3-052"
      ],
      "pc": "pokemon-japanese-nihil-zero/yveltal-ex-52"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "hisuian-samurott-v-s12a-086",
    "name": "ヒスイ ダイケンキV (Hisuian Samurott V)",
    "category": "pokemon",
    "image": "images/cards/hisuian-samurott-v-s12a-086.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/7591bed0029adfeb7a3bb6f46f1f6afd1c339f2e8f3e3ea019ece843b6c30e6f/1600.jpg",
    "set": "VSTAR Universe (S12a)",
    "number": "086/172",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2022,
    "qty": 1,
    "notes": "Double Rare (RR), 220 HP.",
    "refs": {
      "tcgdex": [
        "ja",
        "S12a-086"
      ],
      "pc": "pokemon-japanese-vstar-universe/hisuian-samurott-v-86"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "wellspring-mask-ogerpon-ex-sv6-038",
    "name": "オーガポン いどのめんex (Wellspring Mask Ogerpon ex)",
    "category": "pokemon",
    "image": "images/cards/wellspring-mask-ogerpon-ex-sv6-038.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/234da39f39b768955a20f29afe882d9ed8932428b3bd51db683ba4fb76cdaaf6/1600.jpg",
    "set": "Mask of Change (SV6)",
    "number": "038/101",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2024,
    "qty": 1,
    "notes": "Double Rare (RR), 210 HP.",
    "refs": {
      "oj": "wellspring-mask-ogerpon-ex-sv6-038-101-rr",
      "tcgdex": [
        "ja",
        "SV6-038"
      ],
      "pc": "pokemon-japanese-mask-of-change/wellspring-mask-ogerpon-ex-38"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "spiritomb-m1l-071",
    "name": "ミカルゲ (Spiritomb)",
    "category": "pokemon",
    "image": "images/cards/spiritomb-m1l-071.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/frzwq4ftnvoxbar4/1600.jpg",
    "set": "Mega Brave (M1L)",
    "number": "071/063",
    "rarity": "Illustration Rare (AR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Illustration Rare (AR), 80 HP.",
    "refs": {
      "oj": "spiritomb-m1l-071-063-ar",
      "tcgdex": [
        "ja",
        "M1L-071"
      ],
      "pc": "pokemon-japanese-mega-brave/spiritomb-71"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "yveltal-m1l-040",
    "name": "イベルタル (Yveltal)",
    "category": "pokemon",
    "image": "images/cards/yveltal-m1l-040.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/yijgqmdigsuq3tca/1600.jpg",
    "set": "Mega Brave (M1L)",
    "number": "040/063",
    "rarity": "Rare (R)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Rare (R), 110 HP.",
    "refs": {
      "tcgdex": [
        "ja",
        "M1L-040"
      ],
      "pc": "pokemon-japanese-mega-brave/yveltal-40"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "alolan-vulpix-v-s11a-022",
    "name": "アローラ ロコンV (Alolan Vulpix V)",
    "category": "pokemon",
    "image": "images/cards/alolan-vulpix-v-s11a-022.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/601255c8432485f5f51621ccdb6bb984c443c89938325314df4fa0c29cc8b7d2/1600.jpg",
    "set": "Incandescent Arcana (S11a)",
    "number": "022/068",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2022,
    "qty": 1,
    "notes": "Double Rare (RR), 190 HP.",
    "refs": {
      "oj": "alolan-vulpix-v-s11a-022-068-rr",
      "tcgdex": [
        "ja",
        "S11a-022"
      ],
      "pc": "pokemon-japanese-incandescent-arcana/alolan-vulpix-v-22"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "reshiram-v-s11a-015",
    "name": "レシラムV (Reshiram V)",
    "category": "pokemon",
    "image": "images/cards/reshiram-v-s11a-015.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/48bf15f8713c20f3aca0bd2c5ad797c8189f07bd34315696046d7d479a1dbdfb/1600.jpg",
    "set": "Incandescent Arcana (S11a)",
    "number": "015/068",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2022,
    "qty": 1,
    "notes": "Double Rare (RR), 220 HP.",
    "refs": {
      "oj": "reshiram-v-s11a-015-068-rr",
      "tcgdex": [
        "ja",
        "S11a-015"
      ],
      "pc": "pokemon-japanese-incandescent-arcana/reshiram-v-15"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "lillie-s-clefairy-ex-sv9-033",
    "name": "リーリエのピッピex (Lillie's Clefairy ex)",
    "category": "pokemon",
    "image": "images/cards/lillie-s-clefairy-ex-sv9-033.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/in5m7flqfhhlll6x/1600.jpg",
    "set": "Battle Partners (SV9)",
    "number": "033/100",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Double Rare (RR), 190 HP.",
    "refs": {
      "oj": "lillies-clefairy-ex-sv9-033-100-rr",
      "tcgdex": [
        "ja",
        "SV9-033"
      ],
      "pc": "pokemon-japanese-battle-partners/lillie%27s-clefairy-ex-33"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "whimsicott-ex-sv11w-005",
    "name": "エルフーンex (Whimsicott ex)",
    "category": "pokemon",
    "image": "images/cards/whimsicott-ex-sv11w-005.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/75tauq6gzgszaohn/1600.jpg",
    "set": "White Flare (SV11W)",
    "number": "005/086",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Double Rare (RR), 230 HP.",
    "refs": {
      "oj": "whimsicott-ex-sv11w-005-086-rr",
      "tcgdex": [
        "ja",
        "SV11W-005"
      ],
      "pc": "pokemon-japanese-white-flare/whimsicott-ex-5"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "reshiram-ex-sv11w-017",
    "name": "レシラムex (Reshiram ex)",
    "category": "pokemon",
    "image": "images/cards/reshiram-ex-sv11w-017.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/egdqe377ewvoxpbd/1600.jpg",
    "set": "White Flare (SV11W)",
    "number": "017/086",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Double Rare (RR), 230 HP.",
    "refs": {
      "oj": "reshiram-ex-sv11w-017-086-rr",
      "tcgdex": [
        "ja",
        "SV11W-017"
      ],
      "pc": "pokemon-japanese-white-flare/reshiram-ex-17"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "zekrom-ex-sv11b-037",
    "name": "ゼクロムex (Zekrom ex)",
    "category": "pokemon",
    "image": "images/cards/zekrom-ex-sv11b-037.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/ngfdybh72svv7iwn/1600.jpg",
    "set": "Black Bolt (SV11B)",
    "number": "037/086",
    "rarity": "Double Rare (RR)",
    "lang": "JA",
    "year": 2025,
    "qty": 1,
    "notes": "Double Rare (RR), 230 HP.",
    "refs": {
      "oj": "zekrom-ex-sv11b-037-086-rr",
      "tcgdex": [
        "ja",
        "SV11B-037"
      ],
      "pc": "pokemon-japanese-black-bolt/zekrom-ex-37"
    },
    "addedAt": "2026-12-14"
  },
  {
    "id": "expurrely-happiness-amde-017",
    "name": "Expurrely Happiness",
    "category": "yugioh",
    "image": "images/cards/expurrely-happiness-amde-017.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/fe00c56f1182ab240849a1127065a6a8ce2a66b4d505b52d893f8141f40fe0a6/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/fe00c56f1182ab240849a1127065a6a8ce2a66b4d505b52d893f8141f40fe0a6/1600.jpg",
    "set": "Amazing Defenders",
    "number": "AMDE-EN017",
    "rarity": "Collector's Rare",
    "lang": "EN",
    "edition": "1st Edition",
    "year": 2020,
    "qty": 1,
    "notes": "Xyz, Fairy, LIGHT, rang 7. Rarost določena po fotografiji (lahko tudi Super Rare).",
    "refs": {
      "ygo": "Expurrely Happiness",
      "pc": "yugioh-amazing-defenders/expurrely-happiness-amde-en017"
    },
    "addedAt": "2026-12-18"
  },
  {
    "id": "yubel-loving-defender-forever-mp25-001",
    "name": "Yubel - The Loving Defender Forever",
    "category": "yugioh",
    "image": "images/cards/yubel-loving-defender-forever-mp25-001.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/4uncudb47fqgeqhw/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/4uncudb47fqgeqhw/1600.jpg",
    "set": "2025 Mega-Pack Tin",
    "number": "MP25-EN001",
    "rarity": "Starlight Rare",
    "lang": "EN",
    "edition": "1st Edition",
    "year": 2025,
    "qty": 1,
    "notes": "Fusion, Fiend, DARK.",
    "refs": {
      "ygo": "Yubel - The Loving Defender Forever",
      "pc": "yugioh-2025-mega-pack-tin/yubel-the-loving-defender-forever-mp25-en001"
    },
    "addedAt": "2026-12-18"
  },
  {
    "id": "veidos-eruption-dragon-mp25-175",
    "name": "Veidos the Eruption Dragon of Extinction",
    "category": "yugioh",
    "image": "images/cards/veidos-eruption-dragon-mp25-175.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/zucv5gbiykatifk6/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/zucv5gbiykatifk6/1600.jpg",
    "set": "2025 Mega-Pack Tin",
    "number": "MP25-EN175",
    "rarity": "Ultra Rare",
    "lang": "EN",
    "edition": "1st Edition",
    "year": 2025,
    "qty": 1,
    "notes": "Pyro, DARK, 2800 ATK.",
    "refs": {
      "ygo": "Veidos the Eruption Dragon of Extinction",
      "pc": "yugioh-2025-mega-pack-tin/veidos-the-eruption-dragon-of-extinction-mp25-en175"
    },
    "addedAt": "2026-12-18"
  },
  {
    "id": "fire-king-courtier-ulcanix-mp25-262",
    "name": "Fire King Courtier Ulcanix",
    "category": "yugioh",
    "image": "images/cards/fire-king-courtier-ulcanix-mp25-262.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/mlcbxesl4r72bnya/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/mlcbxesl4r72bnya/1600.jpg",
    "set": "2025 Mega-Pack Tin",
    "number": "MP25-EN262",
    "rarity": "Ultra Rare",
    "lang": "EN",
    "edition": "1st Edition",
    "year": 2025,
    "qty": 1,
    "notes": "Winged Beast, FIRE.",
    "refs": {
      "ygo": "Fire King Courtier Ulcanix",
      "pc": "yugioh-2025-mega-pack-tin/fire-king-courtier-ulcanix-mp25-en262"
    },
    "addedAt": "2026-12-18"
  },
  {
    "id": "legendary-fire-king-ponix-mp25-048",
    "name": "Legendary Fire King Ponix",
    "category": "yugioh",
    "image": "images/cards/legendary-fire-king-ponix-mp25-048.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/3ishglmhtekcirga/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/3ishglmhtekcirga/1600.jpg",
    "set": "2025 Mega-Pack Tin",
    "number": "MP25-EN048",
    "rarity": "Starlight Rare",
    "lang": "EN",
    "edition": "1st Edition",
    "year": 2025,
    "qty": 1,
    "notes": "Winged Beast, FIRE.",
    "refs": {
      "ygo": "Legendary Fire King Ponix",
      "pc": "yugioh-2025-mega-pack-tin/legendary-fire-king-ponix-mp25-en048"
    },
    "addedAt": "2026-12-18"
  },
  {
    "id": "mementomictlan-tecuhtlica-mp25-010",
    "name": "Mementomictlan Tecuhtlica - Creation King",
    "category": "yugioh",
    "image": "images/cards/mementomictlan-tecuhtlica-mp25-010.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/dxdpjecm55z5yzxd/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/dxdpjecm55z5yzxd/1600.jpg",
    "set": "2025 Mega-Pack Tin",
    "number": "MP25-EN010",
    "rarity": "Starlight Rare",
    "lang": "EN",
    "edition": "1st Edition",
    "year": 2025,
    "qty": 1,
    "notes": "Fusion, Illusion, EARTH.",
    "refs": {
      "ygo": "Mementomictlan Tecuhtlica - Creation King",
      "pc": "yugioh-2025-mega-pack-tin/mementomictlan-tecuhtlica-creation-king-mp25-en010"
    },
    "addedAt": "2026-12-18"
  },
  {
    "id": "astellar-of-the-white-forest-mp25-079",
    "name": "Astellar of the White Forest",
    "category": "yugioh",
    "image": "images/cards/astellar-of-the-white-forest-mp25-079.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/blylwgejqxj26hxu/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/blylwgejqxj26hxu/1600.jpg",
    "set": "2025 Mega-Pack Tin",
    "number": "MP25-EN079",
    "rarity": "Prismatic Secret Rare",
    "lang": "EN",
    "edition": "1st Edition",
    "year": 2025,
    "qty": 1,
    "notes": "Spellcaster, LIGHT.",
    "refs": {
      "ygo": "Astellar of the White Forest",
      "pc": "yugioh-2025-mega-pack-tin/astellar-of-the-white-forest-mp25-en079"
    },
    "addedAt": "2026-12-18"
  },
  {
    "id": "primite-lordly-lode-blmm-172",
    "name": "Primite Lordly Lode",
    "category": "yugioh",
    "image": "images/cards/primite-lordly-lode-blmm-172.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/2q4i55eywmcpoqfj/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/2q4i55eywmcpoqfj/1600.jpg",
    "set": "Battles of Legend: Monster Mayhem",
    "number": "BLMM-EN172",
    "rarity": "Secret Rare",
    "lang": "EN",
    "edition": "1st Edition",
    "year": 2023,
    "qty": 1,
    "notes": "Spell (Normal).",
    "refs": {
      "ygo": "Primite Lordly Lode",
      "pc": "yugioh-battles-of-legend-monster-mayhem/primite-lordly-lode-blmm-en172"
    },
    "addedAt": "2026-12-18"
  },
  {
    "id": "jurrac-meteor-blmm-150",
    "name": "Jurrac Meteor",
    "category": "yugioh",
    "image": "images/cards/jurrac-meteor-blmm-150.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/7etdc2n7jfm3v6hq/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/7etdc2n7jfm3v6hq/1600.jpg",
    "set": "Battles of Legend: Monster Mayhem",
    "number": "BLMM-EN150",
    "rarity": "Secret Rare",
    "lang": "EN",
    "edition": "1st Edition",
    "year": 2023,
    "qty": 1,
    "notes": "Synchro, Dinosaur, FIRE.",
    "refs": {
      "ygo": "Jurrac Meteor",
      "pc": "yugioh-battles-of-legend-monster-mayhem/jurrac-meteor-blmm-en150"
    },
    "addedAt": "2026-12-18"
  },
  {
    "id": "artifact-lancea-blmm-125",
    "name": "Artifact Lancea",
    "category": "yugioh",
    "image": "images/cards/artifact-lancea-blmm-125.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/kchhsz6ae3i6isao/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/kchhsz6ae3i6isao/1600.jpg",
    "set": "Battles of Legend: Monster Mayhem",
    "number": "BLMM-EN125",
    "rarity": "Secret Rare",
    "lang": "EN",
    "edition": "1st Edition",
    "year": 2023,
    "qty": 1,
    "notes": "Fairy, LIGHT.",
    "refs": {
      "ygo": "Artifact Lancea",
      "pc": "yugioh-battles-of-legend-monster-mayhem/artifact-lancea-blmm-en125"
    },
    "addedAt": "2026-12-18"
  },
  {
    "id": "ojama-trio-blmm-010",
    "name": "Ojama Trio",
    "category": "yugioh",
    "image": "images/cards/ojama-trio-blmm-010.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/7ldgogajiy4ztj6k/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/7ldgogajiy4ztj6k/1600.jpg",
    "set": "Battles of Legend: Monster Mayhem",
    "number": "BLMM-EN010",
    "rarity": "Secret Rare",
    "lang": "EN",
    "edition": "1st Edition",
    "year": 2023,
    "qty": 1,
    "notes": "Trap (Normal).",
    "refs": {
      "ygo": "Ojama Trio",
      "pc": "yugioh-battles-of-legend-monster-mayhem/ojama-trio-blmm-en010"
    },
    "addedAt": "2026-12-18"
  },
  {
    "id": "federico-valverde-extra-gold-wc26",
    "name": "Federico Valverde (Extra Sticker, Gold)",
    "category": "sport",
    "image": "images/cards/federico-valverde-extra-gold-wc26.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corrjz6wh5hicq435nzn/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/corrjz6wh5hicq435nzn/1600.jpg",
    "set": "Panini FIFA World Cup 2026 Sticker Collection Extra",
    "rarity": "Extra Sticker Gold",
    "lang": "EN",
    "year": 2026,
    "qty": 1,
    "notes": "Nalepka Extra Sticker, zlata različica, Urugvaj. Cena temelji na eni sami prodaji (eBay, junij 2026), zato je groba ocena.",
    "refs": {
      "pc": "soccer-cards-2026-panini-fifa-world-cup-sticker-collection-extra/federico-valverde-gold"
    },
    "addedAt": "2026-12-19"
  },
  {
    "id": "rhyhorn-151c-111-reverse",
    "name": "独角犀牛 (Rhyhorn)",
    "category": "pokemon",
    "image": "images/cards/rhyhorn-151c-111-reverse.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/osssewas7lpe7s73/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/osssewas7lpe7s73/1600.jpg",
    "set": "Collect 151 (151C)",
    "number": "111/151",
    "rarity": "Common, Reverse Holo (Poké Ball)",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "notes": "Basic, fighting, 100 HP. Poenostavljena kitajščina. Različica z vzorcem Poké Ball (po fotografiji); Cardmarket cena je po Sparkl, različica je izbrana po vrstnem redu zapisov.",
    "refs": {
      "pc": "pokemon-chinese-151-collect/rhyhorn-reverse-111",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · cena različice (prek Sparkl)",
          "value": 0.86,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/collect-151-surprise-hope-journey-gathering/"
        }
      ]
    },
    "addedAt": "2026-12-21"
  },
  {
    "id": "grimer-151c-088-reverse",
    "name": "臭泥 (Grimer)",
    "category": "pokemon",
    "image": "images/cards/grimer-151c-088-reverse.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/wm3vwbfj7k6iuwhg/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/wm3vwbfj7k6iuwhg/1600.jpg",
    "set": "Collect 151 (151C)",
    "number": "088/151",
    "rarity": "Common, Reverse Holo (Poké Ball)",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "notes": "Basic, dark, 80 HP. Poenostavljena kitajščina. Različica z vzorcem Poké Ball (po fotografiji); Cardmarket cena je po Sparkl, različica je izbrana po vrstnem redu zapisov.",
    "refs": {
      "pc": "pokemon-chinese-151-collect/grimer-reverse-88",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · cena različice (prek Sparkl)",
          "value": 0.98,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/collect-151-surprise-hope-journey-gathering/"
        }
      ]
    },
    "addedAt": "2026-12-21"
  },
  {
    "id": "fearow-151c-022-reverse",
    "name": "大嘴雀 (Fearow)",
    "category": "pokemon",
    "image": "images/cards/fearow-151c-022-reverse.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/3km2k2b7qnorsscz/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/3km2k2b7qnorsscz/1600.jpg",
    "set": "Collect 151 (151C)",
    "number": "022/151",
    "rarity": "Uncommon, Reverse Holo (Poké Ball)",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "notes": "Stage 1, colorless. Poenostavljena kitajščina. Različica z vzorcem Poké Ball (po fotografiji); Cardmarket cena je po Sparkl, različica je izbrana po vrstnem redu zapisov.",
    "refs": {
      "pc": "pokemon-chinese-151-collect/fearow-reverse-22",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · cena različice (prek Sparkl)",
          "value": 0.26,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/collect-151-surprise-hope-journey-gathering/"
        }
      ]
    },
    "addedAt": "2026-12-21"
  },
  {
    "id": "zapdos-ex-151c-145",
    "name": "闪电鸟ex (Zapdos ex)",
    "category": "pokemon",
    "image": "images/cards/zapdos-ex-151c-145.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/qn2hyd4cmbkmc4fb/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/qn2hyd4cmbkmc4fb/1600.jpg",
    "set": "Collect 151 (151C)",
    "number": "145/151",
    "rarity": "Double Rare (RR)",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "notes": "Pokémon ex, lightning. Poenostavljena kitajščina. Navadna ex različica (št. 145); Super Rare #184 in Special Art #190 sta druga, dražja kartica.",
    "refs": {
      "pc": "pokemon-chinese-151-collect/zapdos-ex-145",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · cena različice (prek Sparkl)",
          "value": 0.27,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/collect-151-surprise-hope-journey-gathering/"
        }
      ]
    },
    "addedAt": "2026-12-21"
  },
  {
    "id": "slowbro-151c-080-reverse",
    "name": "呆壳兽 (Slowbro)",
    "category": "pokemon",
    "image": "images/cards/slowbro-151c-080-reverse.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/o2625ppsqcfp5de6/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/o2625ppsqcfp5de6/1600.jpg",
    "set": "Collect 151 (151C)",
    "number": "080/151",
    "rarity": "Uncommon, Reverse Holo (Poké Ball)",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "notes": "Stage 1, water. Poenostavljena kitajščina. Različica z vzorcem Poké Ball (po fotografiji); Cardmarket cena je po Sparkl, različica je izbrana po vrstnem redu zapisov.",
    "refs": {
      "pc": "pokemon-chinese-151-collect/slowbro-reverse-80",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · cena različice (prek Sparkl)",
          "value": 1.33,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/collect-151-surprise-hope-journey-gathering/"
        }
      ]
    },
    "addedAt": "2026-12-21"
  },
  {
    "id": "staryu-151c-166-shiny",
    "name": "海星星 (Staryu)",
    "category": "pokemon",
    "image": "images/cards/staryu-151c-166-shiny.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/xjdfecwxet2bwrej/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/xjdfecwxet2bwrej/1600.jpg",
    "set": "Collect 151 (151C)",
    "number": "166/151",
    "rarity": "Shiny Rare",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "notes": "Basic, water. Poenostavljena kitajščina. Shiny različica (št. 166 od 151).",
    "refs": {
      "pc": "pokemon-chinese-151-collect/staryu-166",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · cena različice (prek Sparkl)",
          "value": 1.27,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/collect-151-surprise-hope-journey-gathering/"
        }
      ]
    },
    "addedAt": "2026-12-21"
  },
  {
    "id": "squirtle-151c-007-reverse",
    "name": "杰尼龟 (Squirtle)",
    "category": "pokemon",
    "image": "images/cards/squirtle-151c-007-reverse.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/fe6es632zwun3mh2/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/fe6es632zwun3mh2/1600.jpg",
    "set": "Collect 151 (151C)",
    "number": "007/151",
    "rarity": "Common, Reverse Holo (Poké Ball)",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "notes": "Basic, water, 60 HP. Poenostavljena kitajščina. Različica z vzorcem Poké Ball (po fotografiji); Cardmarket cena je po Sparkl, različica je izbrana po vrstnem redu zapisov.",
    "refs": {
      "pc": "pokemon-chinese-151-collect/squirtle-reverse-7",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · cena različice (prek Sparkl)",
          "value": 1.0,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/collect-151-surprise-hope-journey-gathering/"
        }
      ]
    },
    "addedAt": "2026-12-21"
  },
  {
    "id": "nidoking-151c-034-reverse",
    "name": "尼多王 (Nidoking)",
    "category": "pokemon",
    "image": "images/cards/nidoking-151c-034-reverse.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/ja2umutyzmpeebgl/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/ja2umutyzmpeebgl/1600.jpg",
    "set": "Collect 151 (151C)",
    "number": "034/151",
    "rarity": "Rare, Reverse Holo (Poké Ball)",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "notes": "Stage 2, darkness, 170 HP. Poenostavljena kitajščina. Različica z vzorcem Poké Ball (po fotografiji); Cardmarket cena je po Sparkl, različica je izbrana po vrstnem redu zapisov.",
    "refs": {
      "pc": "pokemon-chinese-151-collect/nidoking-reverse-34",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · cena različice (prek Sparkl)",
          "value": 0.4,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/collect-151-surprise-hope-journey-gathering/"
        }
      ]
    },
    "addedAt": "2026-12-21"
  },
  {
    "id": "nidoran-m-151c-032-reverse",
    "name": "尼多朗 (Nidoran♂)",
    "category": "pokemon",
    "image": "images/cards/nidoran-m-151c-032-reverse.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/dg44l62jnnqcsbf6/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/dg44l62jnnqcsbf6/1600.jpg",
    "set": "Collect 151 (151C)",
    "number": "032/151",
    "rarity": "Common, Reverse Holo (Poké Ball)",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "notes": "Basic, darkness, 60 HP. Poenostavljena kitajščina. Različica z vzorcem Poké Ball (po fotografiji); Cardmarket cena je po Sparkl, različica je izbrana po vrstnem redu zapisov.",
    "refs": {
      "pc": "pokemon-chinese-151-collect/nidoran-reverse-32",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · cena različice (prek Sparkl)",
          "value": 0.51,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/collect-151-surprise-hope-journey-gathering/"
        }
      ]
    },
    "addedAt": "2026-12-21"
  },
  {
    "id": "raichu-151c-026-reverse",
    "name": "雷丘 (Raichu)",
    "category": "pokemon",
    "image": "images/cards/raichu-151c-026-reverse.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/6utdk5ywspattvuv/1600.jpg",
    "imageSource": "https://storage.googleapis.com/images.pricecharting.com/6utdk5ywspattvuv/1600.jpg",
    "set": "Collect 151 (151C)",
    "number": "026/151",
    "rarity": "Rare, Reverse Holo (Poké Ball)",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "notes": "Stage 1, lightning, 120 HP. Poenostavljena kitajščina. Različica z vzorcem Poké Ball (po fotografiji); Cardmarket cena je po Sparkl, različica je izbrana po vrstnem redu zapisov.",
    "refs": {
      "pc": "pokemon-chinese-151-collect/raichu-reverse-26",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · cena različice (prek Sparkl)",
          "value": 1.42,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/collect-151-surprise-hope-journey-gathering/"
        }
      ]
    },
    "addedAt": "2026-12-21"
  },
  {
    "id": "pikachu-30c-040",
    "name": "Pikachu",
    "category": "pokemon",
    "image": "images/cards/pikachu-30c-040.jpg",
    "imageSource": "https://assets.tcgdex.net/de/me/30th/040/high.webp",
    "imageSource": "https://assets.tcgdex.net/de/me/30th/040/high.webp",
    "set": "30th Celebration",
    "number": "040/128",
    "rarity": "Pikachu Rare (30th)",
    "lang": "DE",
    "year": 2026,
    "qty": 1,
    "notes": "Wechselblitz, 80 KP. Ilustracija: Shinji Kanda. Pikachu 18/30 iz jubilejne serije ob 30-letnici. Cene veljajo za vse jezike skupaj.",
    "refs": {
      "tcgdex": [
        "en",
        "30th-040"
      ],
      "pc": "pokemon-30th-celebration/pikachu-40"
    },
    "addedAt": "2026-12-24"
  },
  {
    "id": "pikachu-30c-047",
    "name": "Pikachu",
    "category": "pokemon",
    "image": "images/cards/pikachu-30c-047.jpg",
    "imageSource": "https://assets.tcgdex.net/de/me/30th/047/high.webp",
    "imageSource": "https://assets.tcgdex.net/de/me/30th/047/high.webp",
    "set": "30th Celebration",
    "number": "047/128",
    "rarity": "Pikachu Rare (30th)",
    "lang": "DE",
    "year": 2026,
    "qty": 1,
    "notes": "Knuddler, 70 KP. Ilustracija: Atsuko Nishida. Pikachu 25/30 iz jubilejne serije ob 30-letnici. Cene veljajo za vse jezike skupaj.",
    "refs": {
      "tcgdex": [
        "en",
        "30th-047"
      ],
      "pc": "pokemon-30th-celebration/pikachu-47"
    },
    "addedAt": "2026-12-24"
  },
  {
    "id": "pikachu-30c-050",
    "name": "Pikachu",
    "category": "pokemon",
    "image": "images/cards/pikachu-30c-050.jpg",
    "imageSource": "https://assets.tcgdex.net/de/me/30th/050/high.webp",
    "imageSource": "https://assets.tcgdex.net/de/me/30th/050/high.webp",
    "set": "30th Celebration",
    "number": "050/128",
    "rarity": "Pikachu Rare (30th)",
    "lang": "DE",
    "year": 2026,
    "qty": 1,
    "notes": "Freudenfunke, 80 KP. Ilustracija: Shimaris Yukichi. Pikachu 28/30 iz jubilejne serije ob 30-letnici. Cene veljajo za vse jezike skupaj.",
    "refs": {
      "tcgdex": [
        "en",
        "30th-050"
      ],
      "pc": "pokemon-30th-celebration/pikachu-50"
    },
    "addedAt": "2026-12-24"
  },
  {
    "id": "eevee-v-cbb2c-0113",
    "name": "伊布V (Eevee V)",
    "category": "pokemon",
    "image": "images/cards/eevee-v-cbb2c-0113.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0113-15-eevee-v.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0113/15",
    "rarity": "Rare ★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/eevee-v-113",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 1.54,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "eevee-vmax-cbb2c-0114",
    "name": "伊布VMAX (Eevee VMAX)",
    "category": "pokemon",
    "image": "images/cards/eevee-vmax-cbb2c-0114.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0114-15-eevee-vmax.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0114/15",
    "rarity": "Triple Rare ★★★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/eevee-vmax-114",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 4.96,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "vaporeon-v-cbb2c-0213",
    "name": "水伊布V (Vaporeon V)",
    "category": "pokemon",
    "image": "images/cards/vaporeon-v-cbb2c-0213.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0213-14-vaporeon-v.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0213/14",
    "rarity": "Rare ★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/vaporeon-v-213",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 0.76,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "vaporeon-vmax-cbb2c-0214",
    "name": "水伊布VMAX (Vaporeon VMAX)",
    "category": "pokemon",
    "image": "images/cards/vaporeon-vmax-cbb2c-0214.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0214-14-vaporeon-vmax.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0214/14",
    "rarity": "Triple Rare ★★★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/vaporeon-vmax-214",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 2.14,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "jolteon-v-cbb2c-0313",
    "name": "雷伊布V (Jolteon V)",
    "category": "pokemon",
    "image": "images/cards/jolteon-v-cbb2c-0313.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0313-14-jolteon-v.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0313/14",
    "rarity": "Rare ★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/jolteon-v-313",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 0.34,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "jolteon-vmax-cbb2c-0314",
    "name": "雷伊布VMAX (Jolteon VMAX)",
    "category": "pokemon",
    "image": "images/cards/jolteon-vmax-cbb2c-0314.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0314-14-jolteon-vmax.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0314/14",
    "rarity": "Triple Rare ★★★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/jolteon-vmax-314",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 2.47,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "flareon-v-cbb2c-0413",
    "name": "火伊布V (Flareon V)",
    "category": "pokemon",
    "image": "images/cards/flareon-v-cbb2c-0413.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0413-14-flareon-v.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0413/14",
    "rarity": "Rare ★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/flareon-v-413",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 0.75,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "flareon-vmax-cbb2c-0414",
    "name": "火伊布VMAX (Flareon VMAX)",
    "category": "pokemon",
    "image": "images/cards/flareon-vmax-cbb2c-0414.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0414-14-flareon-vmax.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0414/14",
    "rarity": "Triple Rare ★★★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/flareon-vmax-414",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 3.63,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "espeon-v-cbb2c-0513",
    "name": "太阳伊布V (Espeon V)",
    "category": "pokemon",
    "image": "images/cards/espeon-v-cbb2c-0513.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0513-14-espeon-v.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0513/14",
    "rarity": "Rare ★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/espeon-v-513",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 0.68,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "espeon-vmax-cbb2c-0514",
    "name": "太阳伊布VMAX (Espeon VMAX)",
    "category": "pokemon",
    "image": "images/cards/espeon-vmax-cbb2c-0514.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0514-14-espeon-vmax.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0514/14",
    "rarity": "Triple Rare ★★★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/espeon-vmax-514",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 5.5,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "umbreon-v-cbb2c-0613",
    "name": "月亮伊布V (Umbreon V)",
    "category": "pokemon",
    "image": "images/cards/umbreon-v-cbb2c-0613.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0613-15-umbreon-v.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0613/15",
    "rarity": "Rare ★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/umbreon-v-613",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 1.12,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "umbreon-vmax-cbb2c-0614",
    "name": "月亮伊布VMAX (Umbreon VMAX)",
    "category": "pokemon",
    "image": "images/cards/umbreon-vmax-cbb2c-0614.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0614-15-umbreon-vmax.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0614/15",
    "rarity": "Triple Rare ★★★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/umbreon-vmax-614",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · povprečje 30 dni (prek TCGGO)",
          "value": 5.07,
          "cur": "EUR",
          "url": "https://tcggo.com/pokemon-cn/gem-pack-vol-2/umbreon-vmax-6"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "leafeon-v-cbb2c-0713",
    "name": "叶伊布V (Leafeon V)",
    "category": "pokemon",
    "image": "images/cards/leafeon-v-cbb2c-0713.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0713-15-leafeon-v.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0713/15",
    "rarity": "Rare ★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/leafeon-v-713",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 0.49,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "leafeon-vmax-cbb2c-0714",
    "name": "叶伊布VMAX (Leafeon VMAX)",
    "category": "pokemon",
    "image": "images/cards/leafeon-vmax-cbb2c-0714.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0714-15-leafeon-vmax.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0714/15",
    "rarity": "Triple Rare ★★★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/leafeon-vmax-714",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 3.03,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "glaceon-v-cbb2c-0813",
    "name": "冰伊布V (Glaceon V)",
    "category": "pokemon",
    "image": "images/cards/glaceon-v-cbb2c-0813.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0813-14-glaceon-v.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0813/14",
    "rarity": "Rare ★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/glaceon-v-813",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 0.61,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "glaceon-vmax-cbb2c-0814",
    "name": "冰伊布VMAX (Glaceon VMAX)",
    "category": "pokemon",
    "image": "images/cards/glaceon-vmax-cbb2c-0814.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0814-14-glaceon-vmax.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0814/14",
    "rarity": "Triple Rare ★★★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/glaceon-vmax-814",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 2.37,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "sylveon-v-cbb2c-0913",
    "name": "仙子伊布V (Sylveon V)",
    "category": "pokemon",
    "image": "images/cards/sylveon-v-cbb2c-0913.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0913-15-sylveon-v.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0913/15",
    "rarity": "Rare ★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/sylveon-v-913",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 0.57,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  },
  {
    "id": "sylveon-vmax-cbb2c-0914",
    "name": "仙子伊布VMAX (Sylveon VMAX)",
    "category": "pokemon",
    "image": "images/cards/sylveon-vmax-cbb2c-0914.jpg",
    "imageSource": "https://cdn.shopify.com/s/files/1/1542/8615/files/gem-vol-2-0914-15-sylveon-vmax.webp",
    "set": "Gem Pack Vol. 2 (CBB2C)",
    "number": "0914/15",
    "rarity": "Triple Rare ★★★",
    "lang": "ZH",
    "year": 2025,
    "qty": 1,
    "condition": "NM",
    "notes": "Poenostavljena kitajščina. Iz kompleta 18 kart Eeveelutions V in VMAX; izdaja določena po opisu kompleta (leto 2025, 18 kart), ne po fotografiji karte.",
    "refs": {
      "pc": "pokemon-chinese-gem-pack-2/sylveon-vmax-914",
      "static": [
        {
          "key": "cardmarket-sparkl",
          "source": "Cardmarket · trend (prek Sparkl)",
          "value": 3.46,
          "cur": "EUR",
          "url": "https://sparkl.gg/pokemon/chinese/gem-pack-vol-2/"
        }
      ]
    },
    "addedAt": "2026-12-31"
  }
];
