# 🃏 Moja zbirka kartic

Aplikacija za trading kartice in nalepke. Na glavnem zaslonu vidiš **skupno vrednost**
zbirke in razdelitev po kategorijah: **Šport**, **Pokémon**, **Yu-Gi-Oh!** in **Ostalo**.

Deluje na telefonu, računalniku in jo lahko dodaš na domači zaslon kot pravo aplikacijo (PWA).

## Kako dodam kartico

Na dva načina:

### 1) Prek Claude klepeta (najlažje – jaz poiščem vrednost)
1. Poslikaj kartico s telefonom.
2. Pošlji mi sliko v klepetu.
3. Jaz prepoznam kartico, poiščem njeno tržno vrednost, shranim sliko in jo dodam v
   zbirko (`data/cards.js`). Cene in slike se ob dodajanju prenesejo v repozitorij. Po objavi se pojavi v aplikaciji.

### 2) Sam v aplikaciji
1. Tapni gumb **+** spodaj desno.
2. Dodaj/poslikaj fotografijo, vpiši ime, izberi kategorijo in vrednost.
3. Shrani. Vnos se shrani lokalno v tvoj telefon/brskalnik.

> Vzorčne kartice (Charizard, Luka Dončić, nalepka) so samo primer – lahko jih izbrišeš
> (tapni kartico → Uredi → Izbriši).

## Kje se shranjujejo podatki

- **Osnovna zbirka** je v `data/cards.js` – to datoteko urejam jaz (Claude), ko mi pošlješ slike.
- **Tvoji lastni vnosi** (dodani z gumbom +) se shranijo lokalno v brskalniku (`localStorage`),
  vključno s pomanjšanimi fotografijami.

## Objava na spletu (GitHub Pages)

Da bo aplikacija dostopna prek povezave na telefonu:

1. V repozitoriju odpri **Settings → Pages**.
2. Pod **Build and deployment → Source** izberi **GitHub Actions**.
3. Ob vsakem `push`-u se aplikacija samodejno objavi (workflow `.github/workflows/pages.yml`).
4. Povezavo najdeš v **Settings → Pages** ali v izpisu workflowa.

Na telefonu nato odpri povezavo v brskalniku in izberi **Dodaj na domači zaslon**.

## Lokalni preizkus

Odpri `index.html` neposredno v brskalniku, ali zaženi lokalni strežnik:

```bash
python3 -m http.server 8000
# nato odpri http://localhost:8000
```

## Struktura

```
index.html                 – zgradba strani
css/styles.css             – oblikovanje (temni/svetli način)
js/app.js                  – logika (vrednosti, filtri, graf, izvoz/uvoz)
data/cards.js              – zbirka kartic (ureja Claude): podatki in `refs` do virov cen
data/prices.js             – CENE, tečaj in ZGODOVINA (ustvari samodejno tools/refresh_prices.py)
images/cards/<id>.jpg      – lokalne slike kartic (prenesene z neta, zmanjšane)
tools/refresh_prices.py    – osveži cene (tcgdex, YGOPRODeck, PriceCharting) + tečaj ECB
tools/fetch_images.py      – prenese slike z neta v images/cards/
.github/workflows/         – pages.yml (objava) in refresh-prices.yml (cene vsak dan)
icons/ + manifest + sw.js  – PWA (namestitev, delovanje brez povezave)
```

## Cene: povprečje več virov (samodejno)

Vsaka kartica v `data/cards.js` ima `refs` (kje iskati ceno), cene pa so v `data/prices.js`:

```js
{
  id: "charizard-ex-151-006", name: "Charizard ex", category: "pokemon",
  image: "images/cards/charizard-ex-151-006.jpg",
  qty: 1,                                   // število kosov
  condition: "NM",                          // neobvezno: NM, LP, MP, HP, DMG (faktor cene v COND_FACTOR)
  refs: { tcgdex: ["en", "sv03.5-006"], pc: "/game/pokemon-scarlet-&-violet-151/charizard-ex-6" }
}
```

- **Vrednost kartice** = povprečje virov (Cardmarket trend, TCGplayer market, PriceCharting negradirana) × faktor stanja × količina.
- Vir z `info: true` je viden, v povprečje pa ne šteje (ponudbene cene eBay/Amazon ali cena najcenejše izdaje).
- **USD → EUR** po dnevnem tečaju ECB (zapisan v `data/prices.js`).
- **Osvežitev** vsak ponedeljek (workflow *Osveži cene kartic*; lahko tudi ročno v zavihku Actions). Zgodovina vrednosti se doda v `HISTORY`, graf se izriše od druge meritve naprej.
- Brez `refs` velja ročno vpisan `value`. Če v aplikaciji ročno spremeniš vrednost, ta preglasi povprečje.
- Športne kartice: dovolj je `refs.pc` (pot na PriceCharting, npr. `soccer-cards-2026-panini-adrenalyn-xl-fifa-world-cup-limited-edition/lamine-yamal-premium-gold`).
  PriceCharting za športne kartice vrne celo stran skupaj s preusmeritvijo na SportsCardsPro, zato jo skripta bere brez sledenja preusmeritvi.
- `refs.static`: seznam ročno vpisanih virov (iz iskanja po netu), ki jih skripta ne osvežuje: `{key, source, value, cur, url, info?}`.
  Ponudbene cene (eBay, trgovine) naj imajo `info: true`; v povprečje štejejo samo prodane/referenčne cene.

## Orodja v aplikaciji

Filtri (set, redkost, jezik), najdražjih 5, seznam želja (❤), listanje med karticami (puščice ali poteg),
povečava slike (tap), izvoz **JSON** (varnostna kopija lastnih vnosov), **CSV** (tabela) in uvoz kopije.

## Orodja (`orodja.html`)

Skupna koda je v `js/core.js` (shramba, cene, seti, povezava za menjavo), opozorila v `js/alerts.js` (isto kodo uporablja `sw.js`), zavihki v `js/tools.js`.
Vse, kar vpišeš (nakupne cene, opozorila, količine, želje), je samo v brskalniku in v varnostni kopiji JSON.

- **Seti:** `tools/build_sets.py` zapiše `data/sets/<ključ>.json` za vsak set, iz katerega imaš kartico (workflow *Seznami setov*, ob ponedeljkih in ob spremembi `data/cards.js`). Ključ seta računata `key_of()` v Pythonu in `setKey()` v JS po istih pravilih. Kitajski Collect 151 nima cen, športne serije nimajo seznama.
- **Opozorila:** meja nad ali pod ceno kartice. V ozadju jih preverja samo aplikacija, nameščena s Chromom na Androidu (Periodic Background Sync; pogostost določi Chrome). Drugje jih pokaže domača stran ob odprtju.
- **Dobiček:** polje `paid` (cena na kos); skupni nakup se razdeli po trenutni vrednosti.
- **Menjava:** `offer` je število kosov za menjavo (privzeto vsi razen enega). `menjava.html#…` je stran za prejemnika; ves seznam je v povezavi, na strežnik ne gre nič.
- **Preizkus:** `node tools/tests/test_app.js`.

## Dnevnik trga (`blog.html`)

Dnevno osvežen »blog«: kaj je zdaj *in*, kaj opazovati za nakup, kateri junaki so v trendu in kaj se dogaja s tvojo zbirko.
Besedilo je sestavljeno **samodejno iz številk** (brez umetne inteligence) s `tools/daily_digest.py`; workflow *Dnevnik trga (blog)* ga zažene vsak dan (ali ročno v zavihku Actions).

- **Viri cen:** TCGdex (Pokémon: Cardmarket + TCGplayer) in YGOPRODeck (Yu-Gi-Oh!, najcenejša izdaja karte). PriceCharting strežnike GitHub od 22. 12. 2026 zavrača, zato ga dnevnik ne uporablja; cen športnih kartic v dnevniku ni.
- **Novice:** viri RSS v `FEEDS` (naslov, kratek opis, povezava). **Izidi:** `data/releases.json`, ročno preverjeni datumi; pretečeni se skrijejo sami, nove je treba dodati.
- **Sprememba:** zadnjih 7 dni proti zadnjim 30; tedensko povprečje in trend morata kazati isto smer, velja manjša sprememba (`change()`).
- **Preizkus:** `python3 tools/tests/test_digest.py` (brez omrežja).
- **Razdelki:** novice, izidi, utrip setov, »in« (rast do 40 %), do 15 €, »za pod drobnogled« (vsaj 10 € in padec vsaj 8 %), ceneje v Evropi, »previdno« (skok od 40 %), najnovejši set, junaki (vsaj 3 kartice), Yu-Gi-Oh! in tvoja zbirka.
- **To ni priporočilo za nakup ali finančni nasvet.** Pri kartah z redkimi prodajami lahko eno dejanje premakne ceno.
