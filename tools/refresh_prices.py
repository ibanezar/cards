#!/usr/bin/env python3
"""Osveži cene vseh kartic in zapiše data/prices.js (cene, tečaj, zgodovina vrednosti).

Viri (po poljih  refs  v data/cards.js):
  tcgdex  – Pokémon: Cardmarket (trend, EUR) + TCGplayer (market, USD)      api.tcgdex.net
  ygo     – Yu-Gi-Oh!: Cardmarket, TCGplayer + ponudbe eBay/Amazon/CoolStuffInc  db.ygoprodeck.com
  pc      – PriceCharting (negradirana, USD), po izdaji                      www.pricecharting.com
  oj      – OnlyJody (evropska trgovina z japonskimi karticami, cena v EUR)   www.onlyjody.com
            trgovina je prodajalec (ponudbena cena), zato je samo informativna in ne šteje v povprečje
Tečaj dolar–evro: ECB (www.ecb.europa.eu). Brez tečaja ostane prejšnji.

Če vir ne odgovori, ostane prejšnja cena tistega vira (ne izgine), z datumom  at , kdaj je bila prebrana.
Če stran zavrne samodejno branje (HTTP 403), je v tem teku ne sprašujemo več; to ni napaka teka.
Podrobnosti cene so v polju  x : Cardmarket {low,avg1,avg7,avg30}, TCGplayer {low,mid},
PriceCharting {g:{ocena:USD}, vol:[n,obdobje], m:[[mesec,USD],...]}.
Uporaba:  python3 tools/refresh_prices.py [--dry] [--only id1,id2]   (--only osveži samo naštete kartice, ostale ostanejo kot so)
Potrebuje node (za branje cards.js); drugih paketov ne.
"""
import json, re, subprocess, sys, time, urllib.error, urllib.parse, urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PRICES_JS = ROOT / "data" / "prices.js"
UA = {"User-Agent": "Mozilla/5.0 (cards-app price refresh)"}
DRY = "--dry" in sys.argv
ONLY = None
for _i, _a in enumerate(sys.argv):
    if _a == "--only" and _i + 1 < len(sys.argv):
        ONLY = set(sys.argv[_i + 1].split(","))
FALLBACK_FX = 0.85


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


_OPENER = urllib.request.build_opener(_NoRedirect)
REFUSED, REFUSED_MAX = {}, 3   # gostitelj -> število zavrnitev (403); po treh ga pustimo pri miru


class Refused(Exception):
    """Stran je zavrnila samodejno branje."""


def get(url, tries=3):
    """Prebere stran. PriceCharting za športne kartice vrne CELO stran skupaj s preusmeritvijo (301) na
    SportsCardsPro (ta zahteva preverjanje brskalnika), zato preusmeritve NE sledimo in vzamemo telo odgovora."""
    last = None
    host = urllib.parse.urlsplit(url).netloc
    if REFUSED.get(host, 0) >= REFUSED_MAX:
        raise Refused(f"{host} zavrača branje, preskočeno")
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            try:
                return _OPENER.open(req, timeout=45).read().decode("utf-8", "ignore")
            except urllib.error.HTTPError as e:
                body = e.read().decode("utf-8", "ignore")
                if 300 <= e.code < 400 and len(body) > 5000:
                    return body
                if e.code == 403:
                    REFUSED[host] = REFUSED.get(host, 0) + 1
                    raise Refused(f"{host}: 403") from None
                raise
        except Refused:
            raise
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(2 + 3 * i)
    raise last


def load_cards():
    dump = subprocess.check_output(
        ["node", "-e",
         "global.window={};require('./data/cards.js');"
         "console.log(JSON.stringify({cards:window.CARDS,cond:window.COND_FACTOR}))"], cwd=ROOT)
    d = json.loads(dump)
    return d["cards"], d["cond"]


def load_prev():
    out = {}
    if PRICES_JS.exists():
        for line in PRICES_JS.read_text(encoding="utf-8").splitlines():
            m = re.match(r"window\.(\w+) = (.*);$", line)
            if m:
                out[m.group(1)] = json.loads(m.group(2))
    return out


def fetch_fx(prev):
    try:
        xml = get("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml")
        usd = float(re.search(r"currency=['\"]USD['\"]\s+rate=['\"]([\d.]+)['\"]", xml).group(1))
        day = re.search(r"time=['\"](\d{4}-\d{2}-\d{2})['\"]", xml).group(1)
        return {"usdEur": round(1 / usd, 4), "date": day, "source": "ECB"}
    except Exception as e:  # noqa: BLE001
        print("!! tečaj ECB ni dosegljiv:", e, file=sys.stderr)
        return prev or {"usdEur": FALLBACK_FX, "date": None, "source": "ocena"}


def money(x):
    try:
        v = float(x)
    except (TypeError, ValueError):
        return None
    return v if v > 0 else None


def extras(**kw):
    """Samo znane vrednosti (brez praznih in ničel)."""
    return {k: v for k, v in kw.items() if v}


def from_tcgdex(lang, cid):
    return tcgdex_prices(json.loads(get(f"https://api.tcgdex.net/v2/{lang}/cards/{cid}")))


def tcgdex_prices(d):
    v = (d.get("variants_detailed") or [{}])[0]
    third, pr = v.get("thirdParty") or {}, v.get("pricing") or {}
    top = d.get("pricing") or {}  # rezerva: cena na vrhu zapisa, če prva različica nima svoje
    out = []
    cm = pr.get("cardmarket") or {}
    if not (money(cm.get("trend")) or money(cm.get("avg"))):
        cm = top.get("cardmarket") or {}
        third = third if third.get("cardmarket") else {"cardmarket": cm.get("idProduct")}
    val = money(cm.get("trend")) or money(cm.get("avg"))
    if val:
        pid = third.get("cardmarket")
        out.append({"key": "cardmarket", "source": "Cardmarket · trend", "value": val, "cur": "EUR",
                    "url": f"https://www.cardmarket.com/en/Pokemon/Products?idProduct={pid}" if pid else None,
                    "x": extras(**{k: money(cm.get(k)) for k in ("low", "avg1", "avg7", "avg30")})})
    tp = pr.get("tcgplayer") or top.get("tcgplayer") or {}
    h = next((x for x in tp.values() if isinstance(x, dict) and money(x.get("marketPrice"))), None)
    if h:
        out.append({"key": "tcgplayer", "source": "TCGplayer · market", "value": money(h["marketPrice"]), "cur": "USD",
                    "url": f"https://www.tcgplayer.com/product/{h.get('productId')}",
                    "x": extras(low=money(h.get("lowPrice")), mid=money(h.get("midPrice")))})
    return out


def from_ygo(name, card_level_info):
    u = "https://db.ygoprodeck.com/api/v7/cardinfo.php?name=" + urllib.parse.quote(name)
    cp = json.loads(get(u))["data"][0]["card_prices"][0]
    q = urllib.parse.quote(name)
    rows = [
        ("cardmarket", "Cardmarket · najcenejša izdaja karte", "cardmarket_price", "EUR",
         f"https://www.cardmarket.com/en/YuGiOh/Products/Search?searchString={q}", card_level_info),
        ("tcgplayer", "TCGplayer · najcenejša izdaja karte", "tcgplayer_price", "USD",
         f"https://www.tcgplayer.com/search/yugioh/product?q={q}", card_level_info),
        ("ebay", "eBay · ponudbe, karta", "ebay_price", "USD", None, True),
        ("amazon", "Amazon · ponudbe, karta", "amazon_price", "USD", None, True),
        ("coolstuffinc", "CoolStuffInc · ponudbe, karta", "coolstuffinc_price", "USD", None, True),
    ]
    out = []
    for key, src, f, cur, url, info in rows:
        v = money(cp.get(f))
        if v:
            e = {"key": key, "source": src, "value": v, "cur": cur, "url": url}
            if info:
                e["info"] = True
            out.append(e)
    return out


PC_GRADES = (("7", "complete_price"), ("8", "new_price"), ("9", "graded_price"), ("9.5", "box_only_price"), ("10", "manual_only_price"))


def pc_extras(s):
    g = {}
    for name, cell in PC_GRADES:
        m = re.search(r'id="%s"[^>]*>\s*<span class="price js-price"[^>]*>\s*\$?([\d,]+\.\d+)' % cell, s)
        if m:
            g[name] = money(m.group(1).replace(",", ""))
    v = re.search(r'data-show-tab="completed-auctions-used".*?<a href="#">\s*(\d+) sales? per (day|week|month|year)', s, re.S)
    months = []
    m = re.search(r"chart_data = (\{.*?\});", s)
    if m:
        for ts, val in json.loads(m.group(1)).get("used", []):
            if val:
                months.append([datetime.fromtimestamp(ts / 1000, timezone.utc).strftime("%Y-%m"), round(val / 100, 2)])
    return extras(g=g, vol=[int(v.group(1)), v.group(2)] if v else None, m=months[-13:])


def from_pc(path):
    url = "https://www.pricecharting.com/game/" + path
    s = get(url)
    # samo celica negradirane cene: ob »-« ne smemo skočiti na naslednjo (ocenjeno) ceno
    m = re.search(r'id="used_price">\s*<span class="price js-price">\s*\$?([\d,]+\.\d+)', s)
    if not m:
        return []
    return [{"key": "pricecharting", "source": "PriceCharting · negradirana", "value": money(m.group(1).replace(",", "")),
             "cur": "USD", "url": url, "x": pc_extras(s)}]


def from_oj(handle):
    """Cena izdelka v trgovini OnlyJody (JSON izdelka, cene so v centih). Najnižja cena med različicami stanja.
    Ponudbena cena prodajalca: vedno informativna (info), ne gre v povprečje. Razprodano je označeno v imenu vira."""
    url = "https://www.onlyjody.com/products/" + handle
    d = json.loads(get(url + ".js"))
    v = money(d.get("price"))
    if not v:
        return []
    e = {"key": "onlyjody", "source": "OnlyJody · cena trgovine" + ("" if d.get("available") else " (razprodano)"),
         "value": round(v / 100, 2), "cur": "EUR", "url": url, "info": True}
    return [e]


def refresh_card(c, prev_list):
    refs = c.get("refs") or {}
    fresh, errors = [], []
    today = datetime.now(timezone.utc).date().isoformat()
    for name, fn in (("tcgdex", lambda: from_tcgdex(*refs["tcgdex"])),
                     ("ygo", lambda: from_ygo(refs["ygo"], refs.get("cardLevelInfo", False))),
                     ("pc", lambda: from_pc(refs["pc"])),
                     ("oj", lambda: from_oj(refs["oj"]))):
        if name not in refs:
            continue
        try:
            fresh += [{**p, "at": today} for p in fn()]
        except Refused as e:
            errors.append(e)
        except Exception as e:  # noqa: BLE001
            errors.append(f"{name}: {e}")
        time.sleep(0.4)
    # ročno vpisani viri (npr. iz iskanja po netu), ki jih skripta ne more osvežiti: refs.static
    for p in refs.get("static") or []:
        fresh.append(dict(p))
    got = {p["key"] for p in fresh}
    # vir, ki tokrat ni odgovoril, obdrži prejšnjo ceno
    for p in prev_list or []:
        if errors and p["key"] not in got:
            fresh.append(p)
    return fresh, errors


def eur(p, fx):
    return p["value"] * fx["usdEur"] if p.get("cur") == "USD" else p["value"]


def unit_value(card, plist, fx, cond):
    counted = [eur(p, fx) for p in plist if not p.get("info")]
    base = sum(counted) / len(counted) if counted else float(card.get("value") or 0)
    return base * cond.get(card.get("condition") or "NM", 1)


def thin_history(hist, today, daily=14):
    """Zadnjih  daily  dni vsak dan, starejše ena točka na teden (zadnja v tednu); ocene ostanejo."""
    out, weeks = [], set()
    for h in sorted(hist, key=lambda h: h["d"], reverse=True):
        d = datetime.fromisoformat(h["d"]).date()
        wk = d.isocalendar()[:2]
        if h.get("est") or (today - d).days <= daily or wk not in weeks:
            out.append(h)
        if not h.get("est"):
            weeks.add(wk)
    return out[::-1]


def main():
    cards, cond = load_cards()
    prev = load_prev()
    meta_prev = prev.get("PRICEMETA", {})
    fx = fetch_fx(meta_prev.get("fx"))
    prices_prev = prev.get("PRICES", {})
    prices, problems = {}, 0
    for c in cards:
        if not c.get("refs"):
            continue
        if ONLY is not None and c["id"] not in ONLY:
            if prices_prev.get(c["id"]):
                prices[c["id"]] = prices_prev[c["id"]]
            continue
        plist, errs = refresh_card(c, prices_prev.get(c["id"]))
        for e in errs:
            if isinstance(e, Refused):
                continue  # ni napaka teka: obdržimo prejšnjo ceno
            problems += 1
            print(f"!! {c['id']}: {e}", file=sys.stderr)
        if plist:
            prices[c["id"]] = plist
        print(f"{c['id']}: {', '.join(p['key'] + ' ' + str(p['value']) for p in plist)}")
    today = datetime.now(timezone.utc).date().isoformat()
    total, per = 0.0, {}
    for c in cards:
        if c.get("wish"):
            continue
        u = unit_value(c, prices.get(c["id"], []), fx, cond)
        per[c["id"]] = round(u, 2)
        total += u * int(c.get("qty") or 1)
    hist = [h for h in prev.get("HISTORY", []) if h["d"] != today]
    hist.append({"d": today, "t": round(total, 2), "n": len(per), "c": per})
    hist = thin_history(hist, datetime.now(timezone.utc).date())
    meta = {"updated": today, "fx": fx}
    out = "\n".join([
        "/* Ustvari tools/refresh_prices.py. Ne urejaj ročno. */",
        "window.PRICEMETA = " + json.dumps(meta, ensure_ascii=False) + ";",
        "window.PRICES = " + json.dumps(prices, ensure_ascii=False, separators=(",", ":")) + ";",
        "window.HISTORY = " + json.dumps(hist, ensure_ascii=False, separators=(",", ":")) + ";",
        "",
    ])
    for h, n in REFUSED.items():
        print(f"!! {h} zavrača samodejno branje: cene s te strani ostanejo z zadnjega branja", file=sys.stderr)
    print(f"skupaj {total:.2f} €, tečaj {fx['usdEur']} ({fx['source']}), napake: {problems}")
    if not DRY:
        PRICES_JS.write_text(out, encoding="utf-8")
    # če je padlo več kot polovica virov, naj workflow javi napako (podatki so ohranjeni)
    return 1 if problems > len(cards) // 2 else 0


if __name__ == "__main__":
    sys.exit(main())
