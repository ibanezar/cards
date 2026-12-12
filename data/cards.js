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
  }
];
