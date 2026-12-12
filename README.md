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
   zbirko (`data/cards.js`). Po objavi se pojavi v aplikaciji.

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
index.html               – zgradba strani
css/styles.css           – oblikovanje (temni/svetli način)
js/app.js                – logika (vrednosti, filtri, dodajanje)
data/cards.js            – zbirka kartic (ureja Claude)
images/                  – slike kartic
icons/ + manifest + sw.js – PWA (namestitev, delovanje brez povezave)
```


## Cene: povprečje več virov

Kartica v `data/cards.js` ima lahko seznam virov cen. Vrednost kartice je **povprečje vseh virov**
(v podrobnostih so vidni posamezni viri, povprečje in razpon):

```js
{
  id: "charizard-ex-151-006",
  name: "Charizard ex",
  category: "pokemon",
  image: "https://…",            // slika z neta (ne moja fotografija)
  prices: [
    { source: "Cardmarket",   value: 11.5, url: "https://…" },
    { source: "TCGplayer",    value: 9.8,  url: "https://…" },
    { source: "eBay (prodano)", value: 12.4 }
  ]
}
```

Brez `prices` velja ročno vpisan `value`. Če kartico v aplikaciji ročno spremeniš vrednost, ta preglasi povprečje.

Vir z `info: true` je v podrobnostih prikazan, v povprečje pa ne šteje (npr. ponudbene cene eBay, Amazon, CoolStuffInc
ali cena najcenejše izdaje, kadar ima kartica redkejšo).
