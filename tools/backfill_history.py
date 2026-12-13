#!/usr/bin/env python3
"""Enkratno zapolni zgodovino vrednosti za nazaj (OCENA).

Zakaj ocena: nimamo arhiva cen Cardmarketa in TCGplayerja. PriceCharting na vsaki strani pa
objavi mesečno zgodovino cen (1. v mesecu). Za vsak zgodovinski datum vzamemo današnjo ceno kartice
(povprečje vseh virov) in jo pomnožimo z razmerjem PriceCharting(datum) / PriceCharting(danes).
Predpostavka: ostali viri so se gibali podobno kot PriceCharting. Zapisi so označeni z est:1,
aplikacija jih prikaže črtkano in z opombo.

Uporaba: python3 tools/backfill_history.py 2026-11-01 2026-12-01
"""
import json, re, subprocess, sys, time, urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UA = {"User-Agent": "Mozilla/5.0 (zbirka-kartic backfill)"}


def node_json(expr):
    return json.loads(subprocess.check_output(["node", "-e", expr], cwd=ROOT))


def pc_series(path):
    req = urllib.request.Request("https://www.pricecharting.com/game/" + path, headers=UA)
    html = urllib.request.urlopen(req, timeout=30).read().decode("utf8", "ignore")
    m = re.search(r"chart_data = (\{.*?\});", html)
    out = {}
    if not m:
        return out
    for ts, v in json.loads(m.group(1))["used"]:
        out[datetime.fromtimestamp(ts / 1000, timezone.utc).date().isoformat()] = v / 100
    return out


def main(dates):
    cards = node_json("global.window={};require('./data/cards.js');console.log(JSON.stringify(window.CARDS))")
    hist = node_json("global.window={};require('./data/prices.js');console.log(JSON.stringify(window.HISTORY))")
    today = hist[-1]  # zadnja prava meritev (današnje cene so v njej)
    est = {d: {} for d in dates}
    for c in cards:
        pc = (c.get("refs") or {}).get("pc")
        if c.get("wish") or c["id"] not in today["c"]:
            continue
        if not pc:  # kartica brez zgodovine cen: privzamemo, da je cena stalna (ocena)
            for d in dates:
                est[d][c["id"]] = today["c"][c["id"]]
            continue
        series = pc_series(pc)
        if not series or not any(series.values()):  # PriceCharting za kartico nima zgodovine (npr. cena samo iz ponudb): stalna cena (ocena)
            for d in dates:
                est[d][c["id"]] = today["c"][c["id"]]
            continue
        now = series[max(series)]  # zadnja točka = cena danes (1. v tekočem mesecu)
        for d in dates:
            then = series.get(d)
            if then is None or not then or not now:
                continue
            est[d][c["id"]] = round(today["c"][c["id"]] * then / now, 2)
        time.sleep(1)
    new = {h["d"]: h for h in hist if not h.get("est")}  # stare ocene zamenjamo z novimi (zbirka se je spremenila)
    for d in dates:
        per = est[d]
        if len(per) < len(today["c"]):
            print(f"!! {d}: samo {len(per)}/{len(today['c'])} kartic, preskočeno", file=sys.stderr)
            continue
        total = sum(per[i] * 1 for i in per)  # količine so 1 (glej cards.js)
        new[d] = {"d": d, "t": round(total, 2), "n": len(per), "c": per, "est": 1}
        print(d, round(total, 2))
    hist = sorted(new.values(), key=lambda h: h["d"])
    p = ROOT / "data" / "prices.js"
    s = p.read_text(encoding="utf-8")
    s = re.sub(r"window\.HISTORY = .*?;\n", lambda m: "window.HISTORY = " + json.dumps(hist, ensure_ascii=False, separators=(",", ":")) + ";\n", s, flags=re.S)
    p.write_text(s, encoding="utf-8")


if __name__ == "__main__":
    main(sys.argv[1:] or ["2026-11-01", "2026-12-01"])
