#!/usr/bin/env python3
"""Seznami kartic setov, iz katerih imaš vsaj eno kartico (za napredek seta in manjkajoče kartice).

Izhod:  data/sets/index.json   [{k, n, off, tot, d, kind, own}]   (k = ključ in ime datoteke)
        data/sets/<k>.json     {k, n, off, tot, d, at, img, cards: [[št., ime, redkost, cena EUR|null, ima sliko 0/1, id], ...]}
Viri: TCGdex (Pokémon, cena Cardmarket trend), YGOPRODeck (Yu-Gi-Oh!, cena najcenejše izdaje karte).
Kitajski Collect 151 nima API-ja: številke 1–151 so Pokédex, cen ni. Gem Pack Vol. 2 je ročen seznam (data/set-cbb2c.csv). Športne serije nimajo prostega seznama.

Uporaba: python3 tools/build_sets.py [--missing]   (--missing: samo seti, ki še nimajo datoteke)
"""
import csv, io, json, re, sys, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import refresh_prices as RP  # noqa: E402
from daily_digest import fetch, fetch_json  # noqa: E402

OUT = RP.ROOT / "data" / "sets"
MISSING = "--missing" in sys.argv
DEX_CSV = "https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/pokemon_species.csv"
DEX_FIX = {"mr-mime": "Mr. Mime", "farfetchd": "Farfetch'd", "nidoran-f": "Nidoran♀", "nidoran-m": "Nidoran♂", "ho-oh": "Ho-Oh", "porygon-z": "Porygon-Z", "mime-jr": "Mime Jr."}


def dex_names():
    rows = csv.DictReader(io.StringIO(fetch(DEX_CSV).decode("utf-8")))
    return {int(r["id"]): DEX_FIX.get(r["identifier"], r["identifier"].replace("-", " ").title()) for r in rows}


def slug(s):
    return re.sub(r"[^a-z0-9.]+", "-", s.lower()).strip("-")


def key_of(card):
    """Ključ seta kartice; ista pravila ima setKey() v js/core.js."""
    t = (card.get("refs") or {}).get("tcgdex")
    if t:
        return f"{t[0]}-{t[1].rsplit('-', 1)[0]}".lower()
    return slug(f"{card['category']}-{card.get('set') or ''}")


def build_tcgdex(lang, sid, dex):
    s = fetch_json(f"https://api.tcgdex.net/v2/{lang}/sets/{sid}")

    def one(b):
        try:
            return b, fetch_json(f"https://api.tcgdex.net/v2/{lang}/cards/{b['id']}")
        except Exception:  # noqa: BLE001
            return b, None
    cards, bad, base = [], 0, ""
    with ThreadPoolExecutor(6) as ex:
        for b, d in ex.map(one, s["cards"]):
            bad += d is None
            d = d or b
            cm = next((p for p in RP.tcgdex_prices(d) if p["key"] == "cardmarket"), None)
            name = d["name"]
            if lang == "ja" and d.get("dexId") and dex.get(d["dexId"][0]):
                name = f"{name} ({dex[d['dexId'][0]]})"
            if d.get("image") and not base:
                base = d["image"].rsplit("/", 1)[0] + "/"
            rar = d.get("rarity") or ""
            cards.append([b["localId"], name, "" if rar == "None" else rar, cm["value"] if cm else None, 1 if d.get("image") else 0, b["id"]])
    if bad > len(cards) * 0.2:
        raise RuntimeError(f"preveč napak ({bad})")
    cc = s["cardCount"]
    return {"n": s["name"], "off": cc.get("official") or len(cards), "tot": len(cards), "d": s.get("releaseDate"), "img": base, "cards": cards}


def build_ygo(name):
    data = fetch_json("https://db.ygoprodeck.com/api/v7/cardinfo.php?cardset=" + urllib.parse.quote(name))["data"]
    cards = {}
    for c in data:
        p = RP.money((c.get("card_prices") or [{}])[0].get("cardmarket_price"))
        for s in c.get("card_sets") or []:
            if s["set_name"] != name:
                continue
            row = cards.setdefault(s["set_code"], [s["set_code"], c["name"], s["set_rarity"], p, 1, str(c["id"])])
            if s["set_rarity"] not in row[2]:
                row[2] += " / " + s["set_rarity"]
    rows = sorted(cards.values(), key=lambda r: r[0])
    return {"n": name, "off": len(rows), "tot": len(rows), "d": None, "img": "https://images.ygoprodeck.com/images/cards_small/", "cards": rows}


def build_151c(name, dex):
    return {"n": name, "off": 151, "tot": 192, "d": "2025-10-17", "img": "", "noprice": 1,
            "cards": [[f"{i:03d}", dex[i], "", None, 0, f"151c-{i:03d}"] for i in range(1, 152)]}


def build_cbb2c(name):
    """Gem Pack Vol. 2: ročen seznam data/set-cbb2c.csv (cene Cardmarket prek Sparkl, posnetek 31. 12. 2026)."""
    with open(RP.ROOT / "data" / "set-cbb2c.csv", encoding="utf-8") as f:
        rows = [[r["st"], r["ime"], r["redkost"], RP.money(r["cardmarket_eur"]), 0, "cbb2c-" + r["st"]] for r in csv.DictReader(f)]
    return {"n": name, "off": len(rows), "tot": len(rows), "d": "2025-05-16", "img": "", "cards": rows}


def main():
    cards, _ = RP.load_cards()
    OUT.mkdir(parents=True, exist_ok=True)
    groups = {}
    for c in cards:
        groups.setdefault(key_of(c), c)
    dex = dex_names()
    index, failed = [], []
    for k, c in sorted(groups.items()):
        f = OUT / f"{k}.json"
        t = (c.get("refs") or {}).get("tcgdex")
        old = json.loads(f.read_text(encoding="utf-8")) if f.exists() else None
        try:
            if MISSING and old:
                s = old
            elif t:
                s = build_tcgdex(t[0], t[1].rsplit("-", 1)[0], dex)
            elif c["category"] == "yugioh":
                s = build_ygo(c["set"])
            elif "151C" in (c.get("set") or ""):
                s = build_151c(c["set"], dex)
            elif "CBB2C" in (c.get("set") or ""):
                s = build_cbb2c(c["set"])
            else:
                continue
        except Exception as e:  # noqa: BLE001
            print("!!", k, e, file=sys.stderr)
            failed.append(k)
            if not old:
                continue
            s = old
        if s is not old:
            s = {"k": k, **s, "at": datetime.now(timezone.utc).date().isoformat()}
            f.write_text(json.dumps(s, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        label = c["set"] if t and t[0] == "ja" else s["n"]
        index.append({"k": k, "n": label, "off": s["off"], "tot": s["tot"], "d": s.get("d"), "lang": t[0] if t else None, "g": c["category"]})
        print(k, s["off"], s["tot"], "cen", sum(r[3] is not None for r in s["cards"]), flush=True)
    (OUT / "index.json").write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("setov", len(index), "napake", failed)
    return 1 if len(failed) > len(groups) // 3 else 0


if __name__ == "__main__":
    sys.exit(main())
