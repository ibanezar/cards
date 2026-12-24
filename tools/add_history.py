#!/usr/bin/env python3
"""Novo dodane kartice doda v ocenjene točke zgodovine (brez ponovnega branja vseh kartic).

Uporaba (po tools/refresh_prices.py --only id1,id2):  python3 tools/add_history.py id1,id2
Prejšnje prave meritve dobijo današnjo ceno nove kartice, da graf ob dodajanju ne poskoči.
"""
import json, re, sys
import backfill_history as B

ids = sys.argv[1].split(",")
cards = {c["id"]: c for c in B.node_json("global.window={};require('./data/cards.js');console.log(JSON.stringify(window.CARDS))")}
hist = B.node_json("global.window={};require('./data/prices.js');console.log(JSON.stringify(window.HISTORY))")
today = hist[-1]
for i in ids:
    pc = (cards[i].get("refs") or {}).get("pc")
    try:
        series = B.pc_series(pc) if pc else {}
    except Exception as e:  # noqa: BLE001
        print("!!", i, e, file=sys.stderr)
        series = {}
    now = series[max(series)] if series else None
    for h in hist[:-1]:
        then = series.get(h["d"]) if h.get("est") else None
        h["c"].setdefault(i, round(today["c"][i] * then / now, 2) if then and now else today["c"][i])
for h in hist[:-1]:
    h["n"], h["t"] = len(h["c"]), round(sum(v * int(cards.get(k, {}).get("qty") or 1) for k, v in h["c"].items()), 2)
for h in hist:
    print(h["d"], h["t"], h["n"])
p = B.ROOT / "data" / "prices.js"
s = re.sub(r"window\.HISTORY = .*?;\n", lambda m: "window.HISTORY = " + json.dumps(hist, ensure_ascii=False, separators=(",", ":")) + ";\n", p.read_text(encoding="utf-8"), flags=re.S)
p.write_text(s, encoding="utf-8")
