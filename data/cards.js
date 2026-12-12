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
window.CARDS = [];
