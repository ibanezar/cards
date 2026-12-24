#!/usr/bin/env python3
"""Dnevnik trga: novice, prihajajoči izidi in cene. Vse je iz virov in številk (brez umetne inteligence).

Viri (vsi dovoljujejo samodejno branje; prej je bil PriceCharting, ki strežnike GitHub od 22. 12. 2026 zavrača):
  * api.tcgdex.net       – Pokémon: Cardmarket (trend, najnižja ponudba, povprečje 1/7/30 dni) + TCGplayer
  * db.ygoprodeck.com    – Yu-Gi-Oh!: cena najcenejše izdaje karte (sprememba iz lastnih dnevnih posnetkov)
  * RSS (FEEDS)          – naslovi novic s povezavo na izvirni članek
  * data/releases.json   – ročno preverjeni datumi izidov (pretečeni se skrijejo sami)
Sprememba cene (Cardmarket): 7-dnevno povprečje in trenutni trend proti 30-dnevnemu povprečju. Povprečja mešajo jezike in
stanja kartic, zato spremembo štejemo samo, če se oba strinjata v smeri, in vzamemo manjšo (glej change()).

Izhod: data/blog.js (window.BLOG, najnovejši prvi) in data/market-snap.json (stanje med teki).
Uporaba: python3 tools/daily_digest.py [--dry]
"""
import html as H
import json, re, subprocess, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import refresh_prices as RP  # from_tcgdex(): ista pravila za ceno kot v zbirki  # noqa: E402

BLOG_JS, SNAP_JSON, RELEASES = ROOT / "data" / "blog.js", ROOT / "data" / "market-snap.json", ROOT / "data" / "releases.json"
DRY = "--dry" in sys.argv
UA = {"User-Agent": "Mozilla/5.0 (compatible; cards-digest/2.0)"}
TCG = "https://api.tcgdex.net/v2/en/"

SET_RE = re.compile(r"^((sv|me)\d+(\.\d+[a-z]?)?|30th(-c)?|mep)$")   # fizični seti (brez Pocketa)
SETS_LATEST, SETS_ALWAYS = 14, ["sv03.5", "sv04.5"]
RESCAN_DAYS = 7         # cel set preberemo enkrat na teden, vmes samo kartice nad WATCH_MIN
WATCH_MIN = 3.0
SHOW_MIN = 5.0          # v pregledih samo kartice od te cene (EUR)
YGO_MIN = 4.0
KEEP_DAYS, KEEP_SNAPS = 30, 12
NEWS_DAYS, NEWS_MAX, NEWS_PER_FEED = 5, 9, 3

CARD_WORDS = r"tcg|trading card|booster|card game|elite trainer|psa\b|graded|pok[eé]mon card|yu-?gi-?oh"
FEEDS = [  # (vir, naslov, oznaka, mora vsebovati, ne sme vsebovati)
    ("YGOrganization", "https://ygorganization.com/feed/", "Yu-Gi-Oh!", None, r"rush duel|\[mw\]|master duel|decklist"),
    ("PokémonBlog", "https://pokemonblog.com/feed/", "Pokémon", CARD_WORDS, None),
    ("ICv2", "https://icv2.com/rss", "", CARD_WORDS, r"comics?|graphic novel"),
    ("Cardlines", "https://www.cardlines.com/feed/", "Zbirateljstvo", None, None),
    ("Polygon", "https://www.polygon.com/feed/", "", CARD_WORDS, None),
]


# ---------- branje ----------
def fetch(url, tries=3, timeout=40):
    last = None
    for i in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout).read()
        except Exception as e:  # noqa: BLE001
            last = e
            if getattr(e, "code", 0) in (401, 403, 404):
                break
            time.sleep(1.5 * (i + 1))
    raise last


def fetch_json(url, **k):
    return json.loads(fetch(url, **k))


def load_json(p, default):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except Exception:  # noqa: BLE001
        return default


def pct(a, b):
    return (a - b) / b if a and b else None


def change(p, a7, a30):
    """Previdna sprememba: 7-dnevno povprečje in trend morata kazati isto smer, velja manjša. Brez podatkov None."""
    a, b = pct(a7, a30), pct(p, a30)
    if a is None or b is None:
        return None
    return 0.0 if a * b <= 0 else min(a, b, key=abs)


def group_change(lst):
    """Sprememba skupine: spremembe kartic, utežene z njihovo 30-dnevno ceno."""
    return pct(sum(c["a30"] * (1 + c["c"]) for c in lst), sum(c["a30"] for c in lst))


def sl_pct(x):
    return ("+" if x >= 0 else "−") + f"{abs(x) * 100:.0f} %"


# ---------- Pokémon ----------
def card_row(d, set_name, fx):
    cm = (d.get("pricing") or {}).get("cardmarket") or {}
    if not cm.get("trend"):
        return None
    tp = (d.get("pricing") or {}).get("tcgplayer") or {}
    us = next((v.get("marketPrice") for v in tp.values() if isinstance(v, dict) and v.get("marketPrice")), None)
    return {"id": d["id"], "n": d["name"], "no": str(d.get("localId", "")), "s": set_name, "r": d.get("rarity") or "",
            "p": cm["trend"], "low": cm.get("low"), "a1": cm.get("avg1"), "a7": cm.get("avg7"), "a30": cm.get("avg30"),
            "us": round(us * fx, 2) if us else None, "pid": cm.get("idProduct"), "img": d.get("image") or "",
            "c": change(cm["trend"], cm.get("avg7"), cm.get("avg30"))}


def scan_pokemon(state, today, fx):
    """Vrne (kartice, seti od najnovejšega). Cel set preberemo, ko je seznam opazovanih kartic starejši od RESCAN_DAYS."""
    ids = [s["id"] for s in fetch_json(TCG + "sets") if SET_RE.match(s["id"])]
    ids = list(dict.fromkeys(SETS_ALWAYS + ids[-SETS_LATEST:]))
    watch = state.setdefault("watch", {})
    jobs, sets = [], []
    for sid in ids:
        try:
            d = fetch_json(TCG + "sets/" + sid)
        except Exception as e:  # noqa: BLE001
            print("!! set", sid, e, file=sys.stderr)
            continue
        sets.append({"id": sid, "n": d["name"], "d": d.get("releaseDate") or ""})
        w = watch.get(sid)
        full = not w or (today - date.fromisoformat(w["at"])).days >= RESCAN_DAYS
        if full:
            watch[sid] = {"at": today.isoformat(), "ids": []}
        jobs += [(cid, sid, d["name"], full) for cid in ([c["id"] for c in d["cards"]] if full else w["ids"])]

    def one(job):
        try:
            return job, card_row(fetch_json(TCG + "cards/" + job[0]), job[2], fx)
        except Exception:  # noqa: BLE001
            return job, False
    out, bad = [], 0
    with ThreadPoolExecutor(6) as ex:
        for (cid, sid, _n, full), row in ex.map(one, jobs):
            bad += row is False
            if row:
                row["sid"] = sid
                if row["p"] >= WATCH_MIN:
                    out.append(row)
                    if full:
                        watch[sid]["ids"].append(cid)
    for sid in [k for k in watch if k not in ids]:
        del watch[sid]
    print(f"Pokémon: {len(jobs)} prebranih v {len(sets)} setih, {len(out)} nad {WATCH_MIN} €, napak {bad}", flush=True)
    if bad > len(jobs) * 0.3:
        raise RuntimeError("TCGdex: preveč napak")
    sets.sort(key=lambda s: s["d"], reverse=True)
    return out, sets, len(jobs)


HERO_DROP = re.compile(r"^(Mega|M|Dark|Light|Shiny|Shining|Radiant|Team Rocket's|[A-Z][\w.]*'s)\s+")


def hero_of(name):
    n = re.split(r"\s+&\s+", name)[0]
    prev = None
    while prev != n:
        prev = n
        n = HERO_DROP.sub("", n)
        n = re.sub(r"\s+(ex|EX|GX|V|VMAX|VSTAR|LEGEND|X|Y|Z)$", "", n).strip()
    return n


# ---------- Yu-Gi-Oh! ----------
def scan_ygo(state, today):
    """Cena karte je najcenejša izdaja (Cardmarket). Spremembo dobimo iz lastnih posnetkov, starih vsaj 5 dni."""
    data = fetch_json("https://db.ygoprodeck.com/api/v7/cardinfo.php", timeout=120)["data"]
    sets = fetch_json("https://db.ygoprodeck.com/api/v7/cardsets.php")
    since = (today - timedelta(days=270)).isoformat()
    recent = {s["set_name"]: s["tcg_date"] for s in sets if since <= (s.get("tcg_date") or "") <= today.isoformat()}
    rows, snap = [], {}
    for c in data:
        pr = (c.get("card_prices") or [{}])[0]
        p = float(pr.get("cardmarket_price") or 0)
        if p < YGO_MIN:
            continue
        snap[str(c["id"])] = p
        own_sets = [s["set_name"] for s in c.get("card_sets") or []]
        rows.append({"id": str(c["id"]), "n": c["name"], "p": p, "us": float(pr.get("tcgplayer_price") or 0) or None,
                     "s": own_sets[-1] if own_sets else "", "new": bool(own_sets) and all(s in recent for s in own_sets),
                     "img": f"https://images.ygoprodeck.com/images/cards_small/{c['id']}.jpg"})
    days = state.setdefault("ygo", {})
    old = [k for k in sorted(days) if (today - date.fromisoformat(k)).days >= 5]
    ref = old[-1] if old else None
    for r in rows:
        r["c"] = pct(r["p"], days[ref].get(r["id"])) if ref else None
    days[today.isoformat()] = snap
    for k in sorted(days)[:-KEEP_SNAPS]:
        del days[k]
    print(f"Yu-Gi-Oh!: {len(rows)} kart nad {YGO_MIN} €, primerjava z {ref}", flush=True)
    return rows, ref


# ---------- novice ----------
def clean(s, n=None):
    s = H.unescape(H.unescape(re.sub(r"<!\[CDATA\[|\]\]>", "", s or "")))
    s = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s)).strip()
    s = re.sub(r"\s*(The post .* appeared first on .*|Continue reading.*|\[…\]|\[&hellip;\])$", "", s).strip()
    if n and len(s) > n:
        s = s[:n].rsplit(" ", 1)[0].rstrip(" ,.;:") + "…"
    return s


def tag_of(text, default):
    t = text.lower()
    if re.search(r"pok[eé]mon", t):
        return "Pokémon"
    if re.search(r"yu-?gi-?oh", t):
        return "Yu-Gi-Oh!"
    if re.search(r"soccer|football|uefa|fifa|world cup|premier league|panini|nba|nfl|baseball|basketball", t):
        return "Šport"
    return default or "Igre s kartami"


def parse_feed(xml, src, default, must, mustnt, now):
    out = []
    for it in re.findall(r"<item[ >].*?</item>", xml, re.S):
        def g(t):
            m = re.search(rf"<{t}[^>]*>(.*?)</{t}>", it, re.S)
            return m.group(1) if m else ""
        title, desc, link = clean(g("title")), clean(g("description"), 170), clean(g("link"))
        try:
            when = parsedate_to_datetime(clean(g("pubDate"))).astimezone(timezone.utc)
        except Exception:  # noqa: BLE001
            continue
        text = f"{title} {desc}"
        if not title or not link.startswith("https://") or not timedelta(0) <= now - when + timedelta(hours=1) <= timedelta(days=NEWS_DAYS):
            continue
        if (must and not re.search(must, text, re.I)) or (mustnt and re.search(mustnt, text, re.I)):
            continue
        out.append({"n": title, "x": desc, "u": link, "src": src, "g": tag_of(text, default), "d": when.date().isoformat(), "_t": when.timestamp()})
    out.sort(key=lambda a: -a["_t"])
    return out


def news(now, seen):
    """Najnovejše najprej, že objavljene (včerajšnji zapisi) samo za dopolnitev; največ NEWS_PER_FEED na vir."""
    got, ok = [], 0
    for src, url, default, must, mustnt in FEEDS:
        try:
            items = parse_feed(fetch(url, tries=2, timeout=25).decode("utf-8", "ignore"), src, default, must, mustnt, now)
            ok += 1
            print(f"novice {src}: {len(items)}", flush=True)
            got += sorted(items, key=lambda a: (a["u"] in seen, -a["_t"]))[:NEWS_PER_FEED]
        except Exception as e:  # noqa: BLE001
            print("!! novice", src, e, file=sys.stderr)
    got.sort(key=lambda a: (a["u"] in seen, -a["_t"]))
    got = sorted(got[:NEWS_MAX], key=lambda a: -a["_t"])
    return [{k: v for k, v in a.items() if k != "_t"} for a in got], ok


def releases(today):
    return [{**r, "in": (date.fromisoformat(r["d"]) - today).days}
            for r in sorted(load_json(RELEASES, []), key=lambda r: r["d"]) if r["d"] >= today.isoformat()][:6]


# ---------- lastna zbirka ----------
def my_cards():
    dump = subprocess.check_output(
        ["node", "-e", "global.window={};require('./data/cards.js');console.log(JSON.stringify(window.CARDS))"], cwd=ROOT)
    cards = [c for c in json.loads(dump) if not c.get("wish") and (c.get("refs") or {}).get("tcgdex")]

    def one(c):
        try:
            cm = next((p for p in RP.from_tcgdex(*c["refs"]["tcgdex"]) if p["key"] == "cardmarket"), None)
        except Exception:  # noqa: BLE001
            return None
        x = (cm or {}).get("x") or {}
        ch = change((cm or {}).get("value"), x.get("avg7"), x.get("avg30"))
        if ch is None:
            return None
        return {"n": c["name"], "img": c.get("image", ""), "p": cm["value"], "c": ch, "a1": x.get("avg1"), "a7": x["avg7"], "a30": x["avg30"],
                "low": x.get("low"), "u": cm.get("url")}
    with ThreadPoolExecutor(6) as ex:
        return [r for r in ex.map(one, cards) if r]


# ---------- zapis ----------
def item(c, game="Pokémon", cl="7 dni / 30 dni"):
    """Vrstica za stran; prazna polja izpustimo."""
    if c.get("pid"):
        u = f"https://www.cardmarket.com/en/Pokemon/Products?idProduct={c['pid']}"
    elif game == "Yu-Gi-Oh!":
        u = "https://www.cardmarket.com/en/YuGiOh/Products/Search?searchString=" + urllib.parse.quote(c["n"])
    else:
        u = c.get("u")
    img = c.get("img") or ""
    d = {"n": c["n"] + (f" #{c['no']}" if c.get("no") else ""), "s": c.get("s"), "g": game if c.get("s") else None, "r": c.get("r"),
         "p": round(c["p"], 2), "cur": "EUR", "c": round(c["c"], 4) if c.get("c") is not None else None, "cl": cl, "u": u,
         "i": img + "/low.webp" if "assets.tcgdex.net" in img else img,
         "low": c.get("low"), "a1": c.get("a1"), "a7": c.get("a7"), "a30": c.get("a30"), "us": c.get("us")}
    return {k: v for k, v in d.items() if v not in (None, "")}


def build(poke, sets, ygo, ygo_ref, mine, news_items, rel, today, scanned):
    show = [c for c in poke if c["p"] >= SHOW_MIN and c["c"] is not None]
    # povprečja z eno samo čudno prodajo (7-dnevno povprečje daleč od trenda) niso zanesljiva
    solid = [c for c in show if 0.6 <= c["a7"] / c["p"] <= 1.6]
    up = sorted([c for c in solid if c["c"] >= 0.05 and c["low"]], key=lambda c: -c["c"])
    hot, hype = [c for c in up if c["c"] < 0.4][:6], [c for c in up if c["c"] >= 0.4][:4]
    dips = sorted([c for c in solid if c["c"] <= -0.08 and c["p"] >= 10], key=lambda c: c["c"])[:6]
    budget = [c for c in up if c["p"] <= 15 and c["c"] < 0.4 and c not in hot][:5]
    gap = sorted([c for c in solid if c["us"] and c["p"] >= 10 and 0.25 <= c["us"] / max(c["p"], c["a7"]) - 1 <= 1.5], key=lambda c: max(c["p"], c["a7"]) / c["us"])[:5]
    S = []

    def add(k, title, note, items=None, **kw):
        if items or kw:
            S.append({"k": k, "title": title, "note": note, **({"items": items} if items else {}), **kw})
    if news_items:
        add("news", "📰 Novice", "Najnovejši članki s spletnih strani o karticah. Naslovi so v izvirniku (angleško), klik odpre članek.", news=news_items)
    if rel:
        add("rel", "📅 Kmalu v trgovinah", "Napovedani izidi s strani založnikov. V Sloveniji je lahko dan ali dva razlike.", rel=rel)

    if solid:
        per = {}
        for c in solid:
            per.setdefault(c["sid"], []).append(c)
        names = {s["id"]: s["n"] for s in sets}
        rows = [{"n": names.get(k, k), "k": len(v), "v": round(sum(c["p"] for c in v), 2),
                 "c": round(group_change(v), 4)} for k, v in per.items() if len(v) >= 5]
        rows.sort(key=lambda r: -r["c"])
        n = len(solid)
        pulse = {"n": n, "up": sum(c["c"] >= 0.02 for c in solid), "down": sum(c["c"] <= -0.02 for c in solid),
                 "med": round(median(c["c"] for c in solid), 4), "sets": rows}
        add("pulse", "📊 Utrip trga Pokémon", f"{n} kartic, vrednih vsaj 5 €. Sprememba: zadnjih 7 dni proti zadnjim 30 dnem.", pulse=pulse)
    add("in", "🔥 Kaj je zdaj »in«", "Najhitrejša rast: povprečje prodaj zadnjih 7 dni proti zadnjim 30 dnem.", [item(c) for c in hot])
    add("budget", "💸 Rastejo, a stanejo do 15 €", "Kartice med 5 in 15 €, katerih cena raste.", [item(c) for c in budget])
    add("buy", "🛒 Za pod drobnogled pri nakupu",
        "Dražje kartice, ki so se pocenile. Opazovalni seznam, ne priporočilo: padec je lahko začetek trenda.", [item(c) for c in dips])
    add("gap", "🌍 V Evropi ceneje kot v ZDA", "Cena na Cardmarketu je vsaj petino pod ameriško (TCGplayer, preračunano v evre, brez poštnine).",
        [item({**c, "c": pct(c["p"], c["us"])}, cl="proti ZDA") for c in gap])
    add("hype", "⚠️ Previdno: nenaden skok", "Rast za 40 % ali več. Pogosto gre za kratek val zanimanja, ki se umiri.", [item(c) for c in hype])

    newest = next((s for s in sets if s["d"] and s["d"] <= today.isoformat() and sum(c["sid"] == s["id"] for c in poke) >= 5), None)
    if newest:
        top = sorted([c for c in poke if c["sid"] == newest["id"]], key=lambda c: -c["p"])[:5]
        y, m, d = newest["d"].split("-")
        add("set", f"🆕 Najdražje iz seta {newest['n']}", f"Najnovejši set, izšel {int(d)}. {int(m)}. {y}.", [item(c) for c in top])

    heroes = {}
    for c in solid:
        if not re.search(r"energy|trainer|stadium|ball|'s \w+$", c["n"], re.I):
            heroes.setdefault(hero_of(c["n"]), []).append(c)
    hr = [{"h": h, "n": len(v), "g": "Pokémon", "v": round(sum(c["p"] for c in v), 2), "cur": "EUR", "cl": "7 dni / 30 dni",
           "c": round(group_change(v), 4),
           "i": item(max(v, key=lambda c: c["p"]))["i"] if max(v, key=lambda c: c["p"])["img"] else ""} for h, v in heroes.items() if len(v) >= 3]
    hr.sort(key=lambda h: -h["c"])
    if hr:
        add("heroes", "🦸 Junaki dneva", "Junaki z vsaj 3 karticami nad 5 €; sprememba skupne vrednosti njihovih kartic.",
            heroes=[h for h in hr if h["c"] > 0][:5], down=[h for h in reversed(hr) if h["c"] < 0][:3])

    if ygo:
        ch = [r for r in ygo if r["c"] is not None and r["p"] >= 5 and abs(r["c"]) >= 0.08 and abs(r["c"]) <= 1.5]
        if ygo_ref and ch:
            y, m, d = ygo_ref.split("-")
            lab = f"od {int(d)}. {int(m)}."
            ch.sort(key=lambda r: -r["c"])
            pick = ch[:4] + [r for r in ch[-3:] if r["c"] < 0 and r not in ch[:4]]
            add("ygo", "🐉 Yu-Gi-Oh!: spremembe", "Cena najcenejše izdaje karte na Cardmarketu.", [item(r, "Yu-Gi-Oh!", lab) for r in pick])
        else:
            top = sorted([r for r in ygo if r["new"]], key=lambda r: -r["p"])[:5]
            add("ygo", "🐉 Yu-Gi-Oh!: najdražje novosti", "Karte iz setov zadnjih 9 mesecev, cena najcenejše izdaje (Cardmarket). Spremembe se pokažejo, ko se nabere nekaj dni meritev.",
                [item({**r, "c": None}, "Yu-Gi-Oh!") for r in top])

    if mine:
        tot = group_change(mine)
        mv = sorted([m for m in mine if abs(m["c"] * m["a30"]) >= 0.1 and abs(m["c"]) >= 0.05], key=lambda m: -m["c"])
        pick = [m for m in mv if m["c"] > 0][:4] + [m for m in mv if m["c"] < 0][-3:]
        note = f"{len(mine)} tvojih kartic Pokémon s ceno na Cardmarketu, skupaj {sl_pct(tot)} (7 dni proti 30)."
        add("mine", "🗂️ Tvoja zbirka", note + ("" if pick else " Danes ni večjih sprememb."), [item(m) for m in pick], tot=round(tot, 4))

    def short(n):
        return n if len(n) <= 26 else n[:25].rstrip() + "…"
    parts = [f"{short(c['n'])} {sl_pct(c['c'])}" for c in (hot[:1] + dips[:1])]
    title = ", ".join(parts) if parts else "miren dan na trgu"
    lead = []
    if solid:
        lead.append(f"Pregledanih je {scanned} kartic Pokémon v {len(sets)} setih. Od {len(solid)} dražjih jih {sum(c['c'] >= 0.02 for c in solid)} raste, "
                    f"{sum(c['c'] <= -0.02 for c in solid)} pada.")
    if rel:
        lead.append(f"Naslednji izid: {rel[0]['n']}, " + ("danes." if rel[0]["in"] == 0 else "jutri." if rel[0]["in"] == 1 else f"čez {rel[0]['in']} dni."))
    return {"date": today.isoformat(), "v": 2, "title": title, "lead": " ".join(lead), "sections": S}


def load_blog():
    try:
        s = BLOG_JS.read_text(encoding="utf-8")
        return json.loads(s[s.index("window.BLOG = ") + 14:].rstrip().rstrip(";"))
    except Exception:  # noqa: BLE001
        return []


def main():
    now = datetime.now(timezone.utc)
    today = now.date()
    state = load_json(SNAP_JSON, {})
    if state.get("v") != 2:
        state = {"v": 2}
    prev = RP.load_prev().get("PRICEMETA", {})
    fx = RP.fetch_fx(prev.get("fx"))["usdEur"]
    blog = [b for b in load_blog() if b["date"] != today.isoformat()]
    seen = {n["u"] for b in blog for s in b["sections"] for n in s.get("news", [])}

    failed = []

    def safe(name, fn, default):
        try:
            return fn()
        except Exception as e:  # noqa: BLE001
            print("!!", name, "ni uspelo:", e, file=sys.stderr)
            failed.append(name)
            return default
    poke, sets, scanned = safe("Pokémon", lambda: scan_pokemon(state, today, fx), ([], [], 0))
    ygo, ygo_ref = safe("Yu-Gi-Oh!", lambda: scan_ygo(state, today), ([], None))
    news_items, _ok = safe("novice", lambda: news(now, seen), ([], 0))
    mine = safe("zbirka", my_cards, [])
    entry = build(poke, sets, ygo, ygo_ref, mine, news_items, releases(today), today, scanned)
    if not poke and not news_items:
        print("ni ne cen ne novic, ne pišem", file=sys.stderr)
        return 1
    blog.insert(0, entry)
    out = "/* Ustvari tools/daily_digest.py. Ne urejaj ročno. */\nwindow.BLOG = " + json.dumps(blog[:KEEP_DAYS], ensure_ascii=False, separators=(",", ":")) + ";\n"
    print(entry["title"], "|", entry["lead"])
    print("razdelki:", {s["k"]: len(s.get("items") or s.get("news") or s.get("rel") or s.get("heroes") or [1]) for s in entry["sections"]}, f"{len(out) // 1024} KB, izpad: {failed}")
    if not DRY:
        BLOG_JS.write_text(out, encoding="utf-8")
        SNAP_JSON.write_text(json.dumps(state, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
