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
  }
];
