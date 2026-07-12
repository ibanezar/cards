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
 *   sample    – true samo za vzorčne kartice (lahko jih izbrišeš)
 */
window.CARDS = [
  {
    id: "sample-pokemon-1",
    name: "Charizard (primer)",
    category: "pokemon",
    value: 250,
    image: "images/sample-pokemon.svg",
    year: 1999,
    set: "Base Set",
    condition: "NM",
    notes: "Vzorčni vnos – lahko ga izbrišeš.",
    addedAt: "2026-07-12",
    sample: true
  },
  {
    id: "sample-sport-1",
    name: "Luka Dončić (primer)",
    category: "sport",
    value: 120,
    image: "images/sample-sport.svg",
    year: 2018,
    set: "Prizm Rookie",
    condition: "NM",
    notes: "Vzorčni vnos – lahko ga izbrišeš.",
    addedAt: "2026-07-12",
    sample: true
  },
  {
    id: "sample-ostalo-1",
    name: "Nalepka (primer)",
    category: "ostalo",
    value: 8,
    image: "images/sample-ostalo.svg",
    notes: "Vzorčni vnos – lahko ga izbrišeš.",
    addedAt: "2026-07-12",
    sample: true
  }
];
