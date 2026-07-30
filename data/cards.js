/*
 * ZBIRKA KARTIC  —  to datoteko ureja Claude, ko mu pošlješ sliko kartice.
 * Vsak vnos je ena kartica. Vrednosti so v EUR.
 *
 * Polja:
 *   id        – enolična oznaka (poljubna, edinstvena)
 *   name      – ime kartice
 *   category  – "sport" | "pokemon" | "ostalo"
 *   value     – ocenjena vrednost v EUR (število)
 *   image     – pot do slike (npr. "images/moja-kartica.jpg")
 *   year, set, condition, notes – neobvezno
 *   addedAt   – datum dodajanja (YYYY-MM-DD)
 */
window.CARDS = [
  {
    id: "charizard-ex-151-006",
    name: "Charizard ex",
    category: "pokemon",
    value: 10.0,
    image: "images/charizard-ex-006-165-151.jpg",
    year: 2023,
    set: "Pokémon 151 · MEW (006/165)",
    condition: "NM",
    notes: "Double Rare (RR), angleška izdaja.",
    addedAt: "2026-07-12"
  },
  {
    id: "gyokeres-adrenalyn-wc2026-le",
    name: "Viktor Gyökeres — Limited Edition",
    category: "sport",
    value: 5.0,
    image: "images/gyokeres-adrenalyn-xl-wc2026-limited.jpg",
    year: 2026,
    set: "Panini Adrenalyn XL WC 2026 · Limited Edition",
    condition: "NM",
    notes: "Švedska. Chase kartica (ena od dveh LE v setu). Vrednost je ocena.",
    addedAt: "2026-07-16"
  },
  {
    id: "arda-guler-adrenalyn-wc2026-le",
    name: "Arda Güler — Limited Edition",
    category: "sport",
    value: 5.0,
    image: "images/arda-guler-adrenalyn-wc2026-limited.jpg",
    year: 2026,
    set: "Panini Adrenalyn XL WC 2026 · Limited Edition",
    condition: "NM",
    notes: "Turčija. Druga LE kartica v setu (poleg Gyökeresa). Vrednost je ocena.",
    addedAt: "2026-07-16"
  },
  {
    id: "vitinha-adrenalyn-fifa365-ff",
    name: "Vitinha — Fans' Favourite",
    category: "sport",
    value: 1.5,
    image: "images/vitinha-adrenalyn-fifa365-fans-favourite.jpg",
    year: 2025,
    set: "Panini Adrenalyn XL FIFA 365 · Fans' Favourite",
    condition: "NM",
    notes: "PSG / Portugalska. Vrednost je ocena.",
    addedAt: "2026-07-16"
  },
  {
    id: "mohanad-ali-adrenalyn-wc2026-ff",
    name: "Mohanad Ali — Fan Favourite",
    category: "sport",
    value: 1.0,
    image: "images/mohanad-ali-adrenalyn-wc2026-fan-favourite.jpg",
    year: 2026,
    set: "Panini Adrenalyn XL WC 2026 · Fan Favourite",
    condition: "NM",
    notes: "Irak. Vrednost je ocena.",
    addedAt: "2026-07-16"
  },
  {
    id: "doue-adrenalyn-fifa365-rtwc",
    name: "Désiré Doué — Road to WC 26",
    category: "sport",
    value: 3.0,
    image: "images/doue-adrenalyn-fifa365-road-to-wc.jpg",
    year: 2025,
    set: "Panini Adrenalyn XL FIFA 365 · Road to World Cup 26",
    condition: "NM",
    notes: "Francija. Vrednost je ocena.",
    addedAt: "2026-07-16"
  },
  {
    id: "shearer-adrenalyn-fifa365-legend",
    name: "Alan Shearer — Legend",
    category: "sport",
    value: 2.5,
    image: "images/shearer-adrenalyn-fifa365-legend.jpg",
    year: 2025,
    set: "Panini Adrenalyn XL FIFA 365 · Fans' Favourite / Legend",
    condition: "NM",
    notes: "Anglija (legenda). Vrednost je ocena.",
    addedAt: "2026-07-16"
  },
  {
    id: "dzeko-adrenalyn-wc2026-icon",
    name: "Edin Džeko — Icon",
    category: "sport",
    value: 2.0,
    image: "images/dzeko-adrenalyn-wc2026-icon.jpg",
    year: 2026,
    set: "Panini Adrenalyn XL WC 2026 · Icon",
    condition: "NM",
    notes: "Bosna in Hercegovina. Vrednost je ocena.",
    addedAt: "2026-07-16"
  },
  {
    id: "dzeko-adrenalyn-wc2026-goal-machine",
    name: "Edin Džeko — Goal Machine",
    category: "sport",
    value: 1.5,
    image: "images/dzeko-adrenalyn-wc2026-goal-machine.jpg",
    year: 2026,
    set: "Panini Adrenalyn XL WC 2026 · Power-Up / Goal Machine",
    condition: "NM",
    notes: "Bosna in Hercegovina. Vrednost je ocena.",
    addedAt: "2026-07-16"
  },
  {
    id: "messi-supreme-hero-ucl-30",
    name: "Lionel Messi — Supreme Hero",
    category: "sport",
    value: 4.0,
    image: "images/messi-supreme-hero-topps-ucl-30.jpg",
    year: 2025,
    set: "Topps UCL 2025/26 · Supreme Hero (#30)",
    condition: "NM",
    notes: "Foil nalepka, FC Barcelona. Vrednost je ocena.",
    addedAt: "2026-07-12"
  },
  {
    id: "valverde-panini-wc2026-extra",
    name: "Federico Valverde — Extra",
    category: "sport",
    value: 2.0,
    image: "images/valverde-panini-wc2026-extra.jpg",
    year: 2026,
    set: "Panini FIFA World Cup 2026 · Extra Sticker (zlata)",
    condition: "NM",
    notes: "Urugvaj. Zlata Extra nalepka – vrednost je ocena.",
    addedAt: "2026-07-12"
  },
  {
    id: "bellingham-panini-wc2026-extra",
    name: "Jude Bellingham — Extra",
    category: "sport",
    value: 2.0,
    image: "images/bellingham-panini-wc2026-extra.jpg",
    year: 2026,
    set: "Panini FIFA World Cup 2026 · Extra Sticker (zlata)",
    condition: "NM",
    notes: "Anglija. Zlata Extra nalepka – vrednost je ocena.",
    addedAt: "2026-07-12"
  },
  {
    id: "messi-panini-wc2026",
    name: "Lionel Messi",
    category: "sport",
    value: 1.5,
    image: "images/messi-panini-wc2026.jpg",
    year: 2026,
    set: "Panini FIFA World Cup 2026 (osnovna)",
    condition: "NM",
    notes: "Argentina / Inter Miami. Vrednost je ocena.",
    addedAt: "2026-07-12"
  },
  {
    id: "wugtrio-ir-paf-224",
    name: "Wugtrio (Illustration Rare)",
    category: "pokemon",
    value: 2.5,
    image: "images/wugtrio-224-091-paldean-fates.jpg",
    year: 2024,
    set: "Paldean Fates · PAF (224/091)",
    condition: "NM",
    notes: "Illustration Rare (AR), angleška izdaja.",
    addedAt: "2026-07-12"
  },
  {
    id: "luftballon-meg-166",
    name: "Luftballon (Air Balloon)",
    category: "pokemon",
    value: 2.5,
    image: "images/luftballon-air-balloon-166-132-mega-evolution.jpg",
    year: 2025,
    set: "Mega-Entwicklung · MEG (166/132)",
    condition: "NM",
    notes: "Ultra Rare (full art), Pokémon-Ausrüstung (Trainer), nemška izdaja.",
    addedAt: "2026-07-30"
  },
  {
    id: "mega-gardevoir-ex-m1s-042",
    name: "Mega Gardevoir ex",
    category: "pokemon",
    value: 2.0,
    image: "images/mega-gardevoir-ex-042-063-m1s.jpg",
    year: 2025,
    set: "Mega Symphonia · M1S (042/063)",
    condition: "NM",
    notes: "Double Rare (RR), japonska izdaja.",
    addedAt: "2026-07-12"
  },
  {
    id: "hisuian-zoroark-v-lor-146",
    name: "Hisuian Zoroark V",
    category: "pokemon",
    value: 2.0,
    image: "images/hisuian-zoroark-v-146-196-lost-origin.jpg",
    year: 2022,
    set: "Lost Origin · LOR (146/196)",
    condition: "NM",
    notes: "Full Art V, španska izdaja. Vrednost je ocena – pošlji zadnjo ceno, če jo želiš točneje.",
    addedAt: "2026-07-12"
  },
  {
    id: "noivern-ex-paf-069",
    name: "Noivern ex",
    category: "pokemon",
    value: 0.5,
    image: "images/noivern-ex-069-091-paldean-fates.jpg",
    year: 2024,
    set: "Paldean Fates · PAF (069/091)",
    condition: "NM",
    notes: "Double Rare (RR), angleška izdaja.",
    addedAt: "2026-07-12"
  },
  {
    id: "monargoras-tyrantrum-por-045",
    name: "Monargoras (Tyrantrum)",
    category: "pokemon",
    value: 0.5,
    image: "images/monargoras-tyrantrum-045-088-perfect-order.jpg",
    year: 2026,
    set: "Perfect Order · POR (045/088)",
    condition: "NM",
    notes: "Stage 2, Holo Rare, nemška izdaja.",
    addedAt: "2026-07-12"
  },
  {
    id: "sesko-best-of-football",
    name: "Benjamin Šeško",
    category: "sport",
    value: 0.5,
    image: "images/sesko-best-of-football-sticker.jpg",
    year: 2023,
    set: "Best of Football (nalepka)",
    condition: "NM",
    notes: "RB Leipzig. Regionalna nalepka – vrednost je groba ocena.",
    addedAt: "2026-07-12"
  },
  {
    id: "haaland-best-of-football",
    name: "Erling Haaland",
    category: "sport",
    value: 0.5,
    image: "images/haaland-best-of-football-sticker.jpg",
    year: 2024,
    set: "Best of Football (nalepka)",
    condition: "NM",
    notes: "Manchester City. Regionalna nalepka – vrednost je groba ocena.",
    addedAt: "2026-07-12"
  },
  {
    id: "luxray-luxtra-por-028",
    name: "Luxray (Luxtra)",
    category: "pokemon",
    value: 0.4,
    image: "images/luxray-luxtra-028-088-perfect-order.jpg",
    year: 2026,
    set: "Perfect Order · POR (028/088)",
    condition: "NM",
    notes: "Stage 2, Holo Rare, nemška izdaja.",
    addedAt: "2026-07-12"
  },
  {
    id: "raging-bolt-scr-111",
    name: "Raging Bolt",
    category: "pokemon",
    value: 0.3,
    image: "images/raging-bolt-111-142-stellar-crown.jpg",
    year: 2024,
    set: "Stellar Crown · SCR (111/142)",
    condition: "NM",
    notes: "Basic, Ancient/Paradox, Rare (navadni, ne ex), angleška izdaja.",
    addedAt: "2026-07-16"
  },
  {
    id: "grimmsnarl-scr-096",
    name: "Grimmsnarl",
    category: "pokemon",
    value: 0.3,
    image: "images/grimmsnarl-096-142-stellar-crown.jpg",
    year: 2024,
    set: "Stellar Crown · SCR (096/142)",
    condition: "NM",
    notes: "Stage 2, Holo Rare, angleška izdaja.",
    addedAt: "2026-07-12"
  },
  {
    id: "rhyperior-scr-076",
    name: "Rhyperior",
    category: "pokemon",
    value: 0.3,
    image: "images/rhyperior-076-142-stellar-crown.jpg",
    year: 2024,
    set: "Stellar Crown · SCR (076/142)",
    condition: "NM",
    notes: "Stage 2, Holo Rare, angleška izdaja.",
    addedAt: "2026-07-12"
  },
  {
    id: "beartic-blk-026",
    name: "Beartic",
    category: "pokemon",
    value: 0.3,
    image: "images/beartic-026-086-black-bolt.jpg",
    year: 2025,
    set: "Black Bolt · BLK (026/086)",
    condition: "NM",
    notes: "Stage 1, Holo Rare, angleška izdaja.",
    addedAt: "2026-07-12"
  },
  {
    id: "emboar-white-flare-013",
    name: "Emboar",
    category: "pokemon",
    value: 0.25,
    image: "images/emboar-013-086-white-flare.jpg",
    year: 2025,
    set: "White Flare · WHT (013/086)",
    condition: "NM",
    notes: "Stage 2, Rare, angleška izdaja.",
    addedAt: "2026-07-12"
  },
  {
    id: "drednaw-scr-044",
    name: "Drednaw",
    category: "pokemon",
    value: 0.25,
    image: "images/drednaw-044-142-stellar-crown.jpg",
    year: 2024,
    set: "Stellar Crown · SCR (044/142)",
    condition: "NM",
    notes: "Stage 1, Holo Rare, angleška izdaja.",
    addedAt: "2026-07-12"
  }
];
