#!/usr/bin/env python3
"""Dnevni blog o trgu kartic: kaj je »in«, kaj opazovati za nakup, kateri junaki rastejo, kaj se dogaja s tvojo zbirko.

VSE je izračunano iz številk (brez umetne inteligence in brez izmišljenih trditev):
  * trenutne cene: PriceCharting, strani setov (ungraded cena), samo posamezne kartice (zaprti izdelki so izločeni),
  * sprememba: PriceCharting objavi mesečne točke (1. v mesecu) -> primerjamo z 1. prejšnjega meseca; ko se nabere dnevni posnetek (data/market-snap.json), uporabimo spremembo zadnjih 7 dni.

Izhod: data/blog.js (window.BLOG, najnovejši prvi, največ 60 dni) in data/market-snap.json (posnetki cen).
Uporaba: python3 tools/daily_digest.py [--dry]
"""
import html as H
import json, re, subprocess, sys, time, urllib.error, urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BLOG_JS, SNAP_JSON = ROOT / "data" / "blog.js", ROOT / "data" / "market-snap.json"
DRY = "--dry" in sys.argv
UA = {"User-Agent": "Mozilla/5.0 (cards-app daily digest)"}

# Sledeni seti (PriceCharting console slug). Nov set = ena vrstica.
SETS = [
    "pokemon-mega-evolution", "pokemon-phantasmal-flames", "pokemon-ascended-heroes", "pokemon-perfect-order",
    "pokemon-prismatic-evolutions", "pokemon-surging-sparks", "pokemon-destined-rivals", "pokemon-black-bolt",
    "pokemon-white-flare", "pokemon-scarlet-&-violet-151", "pokemon-paldean-fates",
    "yugioh-supreme-darkness", "yugioh-quarter-century-stampede", "yugioh-rage-of-the-abyss",
    "soccer-cards-2026-panini-adrenalyn-xl-fifa-world-cup-limited-edition",
    "soccer-cards-2026-panini-adrenalyn-xl-fifa-world-cup",
    "soccer-cards-2026-panini-fifa-world-cup-stickers",
    "soccer-cards-2026-panini-fifa-world-cup-sticker-collection-extra",
]
KEEP_PER_SET = 50      # v posnetek: toliko najdražjih posameznih kartic na set
CHART_PER_SET = 12     # za toliko najdražjih preberemo mesečno zgodovino
MIN_PRICE = 3.0        # pod to ceno ne sledimo (šum)
MIN_SHOW = 5.0         # v blogu samo kartice nad to ceno
REF_MAX_AGE_DAYS = 5   # mesečno referenco osvežimo najpozneje čez toliko dni
SEALED = re.compile(r"\b(booster|display|bundle|box|case|tin|pack|collection|deck|blister|elite trainer|sleeves?|binder|"
                    r"playmat|bag|starter|theme|portfolio|etb|kit|album|tub|poster)\b", re.I)
NOT_HERO = re.compile(r"emblem|logo|trophy|mascot|stadium|ball\b|checklist|sticker|badge|patch|coins?\b|energy|team|world cup|fifa|boss|supporter|item|trainer", re.I)
LABEL = {"pokemon": "Pokémon", "yugioh": "Yu-Gi-Oh!", "soccer": "Šport"}


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


_OP = urllib.request.build_opener(_NoRedirect)


def get(path, tries=3, hops=2):
    """PriceCharting za športne kartice vrne celo stran + preusmeritev na SportsCardsPro; tej preusmeritvi ne sledimo
    (vzamemo telo odgovora). Navadne preusmeritve znotraj pricecharting.com (kratko telo) pa sledimo."""
    url = path if path.startswith("http") else "https://www.pricecharting.com" + path
    last = None
    for i in range(tries):
        try:
            try:
                return _OP.open(urllib.request.Request(url, headers=UA), timeout=45).read().decode("utf-8", "ignore")
            except urllib.error.HTTPError as e:
                body = e.read().decode("utf-8", "ignore")
                if 300 <= e.code < 400 and len(body) > 5000:
                    return body
                loc = e.headers.get("Location") or ""
                if 300 <= e.code < 400 and hops > 0 and (loc.startswith("/") or "pricecharting.com" in loc):
                    return get(urllib.request.urljoin(url, loc), tries=1, hops=hops - 1)
                raise
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(2 + 3 * i)
    raise last


def game_of(slug):
    return "pokemon" if slug.startswith("pokemon") else "yugioh" if slug.startswith("yugioh") else "soccer"


def pretty_set(slug):
    s = re.sub(r"^(pokemon|yugioh|soccer-cards)-", "", slug)
    s = re.sub(r"^(\d{4})-", "", s)
    s = re.sub(r"^(panini|topps)-", "", s)
    return s.replace("&", "&").replace("-", " ").title().replace("Fifa", "FIFA").replace("Xl", "XL").replace("Ex", "ex")


def money(x):
    return float(x.replace(",", "").replace("$", "")) if x else None


def fetch_set(slug):
    h = get(f"/console/{slug}?sort=highest-price")
    out = []
    for m in re.finditer(r'<tr id="product-(\d+)".*?</tr>', h, re.S):
        row = m.group(0)
        a = re.search(r'class="title"[^>]*>\s*<a href="([^"]+)"[^>]*>\s*(.*?)\s*</a>', row, re.S)
        p = re.search(r'used_price">\s*<span class="js-price">\s*\$?([\d,\.]+)', row)
        im = re.search(r'/images\.pricecharting\.com/(\w+)/\d+\.jpg', row)
        if not a or not p:
            continue
        name = H.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", a.group(2)))).strip()
        price = money(p.group(1))
        if not price or price < MIN_PRICE or SEALED.search(name):
            continue
        path = a.group(1).replace("https://www.pricecharting.com", "")
        out.append({"id": m.group(1), "n": name, "p": price, "u": path, "i": im.group(1) if im else ""})
    out.sort(key=lambda c: -c["p"])
    return out[:KEEP_PER_SET]


def month_points(path):
    """Mesečne točke »used« iz zgodovine na strani kartice: {'2026-12-01': 8.44, ...} (USD)."""
    h = get(path)
    m = re.search(r"chart_data = (\{.*?\});", h)
    pts = {}
    for ts, v in json.loads(m.group(1)).get("used", []):
        if v:
            pts[datetime.fromtimestamp(ts / 1000, timezone.utc).date().isoformat()] = round(v / 100, 2)
    return pts


def ref_points(pts, today):
    """Referenčna točka: 1. prejšnjega meseca. (Točka za tekoči mesec je kar današnja cena, zato primerjava z njo ne pove nič.)"""
    first = (today.replace(day=1) - timedelta(days=1)).replace(day=1)
    d = first.isoformat()
    return (d, pts[d]) if d in pts else (None, None)


def hero_of(name, game):
    n = re.sub(r"\[[^\]]*\]|\s#\S+|\s[A-Z]{2,5}-[A-Z]{0,2}\d+\S*", "", name).strip()
    if game == "pokemon":
        n = re.sub(r"^(Mega|M|Team Rocket's|Dark|Light|Shiny|Radiant)\s+", "", n)
        n = re.sub(r"\s+(ex|EX|GX|V|VMAX|VSTAR|X|Y|\d+)$", "", n).strip()
        n = re.sub(r"\s+(ex|EX|GX|V|VMAX|VSTAR)$", "", n).strip()
        return n.split(" ")[0] if len(n.split()) > 2 else n
    if game == "soccer":
        return n
    return ""


def load_json(p, default):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except Exception:  # noqa: BLE001
        return default


def owned_cards():
    dump = subprocess.check_output(
        ["node", "-e", "global.window={};require('./data/cards.js');console.log(JSON.stringify(window.CARDS))"], cwd=ROOT)
    return json.loads(dump)


def pct(a, b):
    return (a - b) / b if b else None


def main():
    today = datetime.now(timezone.utc).date()
    snap = load_json(SNAP_JSON, {"days": {}, "ref": {}})
    days, refs = snap.setdefault("days", {}), snap.setdefault("ref", {})

    # 1) trenutne cene po setih
    cards, ok = {}, 0
    for slug in SETS:
        try:
            rows = fetch_set(slug)
        except Exception as e:  # noqa: BLE001
            print("!!", slug, e, file=sys.stderr)
            continue
        ok += 1
        for r in rows:
            r.update(set=pretty_set(slug), game=game_of(slug), slug=slug)
            cards[r["id"]] = r
        print(f"{slug}: {len(rows)} kartic", flush=True)
        time.sleep(1.0)
    if ok < len(SETS) // 2:
        print("premalo setov, ne pišem", file=sys.stderr)
        return 1

    # 2) mesečna referenca za najdražje kartice v vsakem setu
    by_set = {}
    for c in cards.values():
        by_set.setdefault(c["slug"], []).append(c)
    cand = [c for lst in by_set.values() for c in sorted(lst, key=lambda x: -x["p"])[:CHART_PER_SET]]
    fetched = 0
    for c in cand:
        r = refs.get(c["id"])
        if r and (today - datetime.fromisoformat(r["at"]).date()).days < REF_MAX_AGE_DAYS and r.get("d"):
            continue
        try:
            d, p = ref_points(month_points(c["u"]), today)
        except Exception as e:  # noqa: BLE001
            print("!! zgodovina", c["n"], e, file=sys.stderr)
            continue
        refs[c["id"]] = {"d": d, "p": p, "at": today.isoformat()}
        fetched += 1
        time.sleep(1.0)
    print("zgodovina: prebrano", fetched, "kartic", flush=True)

    # 3) lastna zbirka (iste reference prek PriceCharting)
    mine = []
    for oc in owned_cards():
        pcp = (oc.get("refs") or {}).get("pc")
        if oc.get("wish") or not pcp:
            continue
        path = "/game/" + pcp
        key = "own:" + oc["id"]
        r = refs.get(key)
        cur = None
        try:
            h = get(path)
            m = re.search(r'id="used_price".*?price js-price">\s*\$?([\d,]+\.\d+)', h, re.S)
            cur = money(m.group(1)) if m else None
            if not (r and (today - datetime.fromisoformat(r["at"]).date()).days < REF_MAX_AGE_DAYS and r.get("d")):
                d, p = ref_points(month_points(path), today)
                r = refs[key] = {"d": d, "p": p, "at": today.isoformat()}
        except Exception as e:  # noqa: BLE001
            print("!! zbirka", oc["id"], e, file=sys.stderr)
        if cur and r and r.get("p"):
            mine.append({"n": oc["name"], "i": oc.get("image", ""), "p": cur, "c": pct(cur, r["p"]), "u": path, "d": r["d"], "id": oc["id"]})
        time.sleep(1.0)

    # 4) dnevni posnetek in sprememba zadnjih 7 dni, če obstaja
    days[today.isoformat()] = {c["id"]: c["p"] for c in cards.values()}
    for k in sorted(days)[:-35]:
        del days[k]
    wk = None
    for k in sorted(days):
        if 6 <= (today - datetime.fromisoformat(k).date()).days <= 9:
            wk = k
    def change(c):
        """(sprememba, oznaka obdobja). Prednost ima 7-dnevna, sicer od 1. v mesecu."""
        if wk and c["id"] in days[wk]:
            return pct(c["p"], days[wk][c["id"]]), "7 dni"
        r = refs.get(c["id"])
        if r and r.get("p") and r.get("d"):
            d = datetime.fromisoformat(r["d"]).date()
            return pct(c["p"], r["p"]), f"od {d.day}. {d.month}."
        return None, ""
    movers = []
    for c in cand:
        ch, lab = change(c)
        if ch is not None and c["p"] >= MIN_SHOW:
            movers.append({**c, "c": ch, "cl": lab})
    if len(movers) < 6:
        print("premalo podatkov o spremembah", file=sys.stderr)
        return 1

    # 5) razdelki bloga
    def item(c):
        return {"n": c["n"], "s": c.get("set", ""), "g": LABEL[c.get("game", "soccer")] if c.get("game") else "", "p": c["p"],
                "c": round(c["c"], 4), "cl": c.get("cl", ""), "u": "https://www.pricecharting.com" + c["u"], "i": c.get("i", "")}
    risers = sorted([m for m in movers if m["c"] >= 0.05], key=lambda m: -m["c"])
    fallers = sorted([m for m in movers if m["c"] <= -0.08], key=lambda m: m["c"])
    hot = [m for m in risers if m["c"] < 0.6][:6]                       # rast, ki ni videti kot enkraten skok
    hype = [m for m in risers if m["c"] >= 0.6][:4]                     # nenadni skoki: previdnost
    dips = [m for m in fallers if m["p"] >= 8][:6]                      # padec pri dražjih kartah: opazovalni seznam

    heroes = {}
    for m in movers:
        hn = hero_of(m["n"], m["game"])
        if hn and not NOT_HERO.search(hn) and len(hn) > 2:
            heroes.setdefault(hn, []).append(m)
    hero_rows = []
    for hn, lst in heroes.items():
        if len(lst) >= 2:
            avg = sum(x["c"] for x in lst) / len(lst)
            hero_rows.append({"h": hn, "n": len(lst), "c": round(avg, 4), "v": round(sum(x["p"] for x in lst), 2),
                              "g": LABEL[lst[0]["game"]], "cl": lst[0]["cl"],
                              "best": item(max(lst, key=lambda x: x["p"]))})
    hero_rows.sort(key=lambda h: -h["c"])
    hero_up, hero_down = hero_rows[:5], [h for h in sorted(hero_rows, key=lambda h: h["c"]) if h["c"] < 0][:3]

    mine.sort(key=lambda m: -m["c"])
    mine_show = [m for m in mine if abs(m["c"]) >= 0.005 and abs(m["p"] - m["p"] / (1 + m["c"])) >= 0.25]  # drobiž (pod 0,25 $) ni novica
    mine_show = (mine_show[:3] + [m for m in mine_show[-3:] if m not in mine_show[:3] and m["c"] < 0]) if mine_show else []
    my_tot_now = sum(m["p"] for m in mine)
    my_tot_ref = sum(m["p"] / (1 + m["c"]) for m in mine)
    my_ch = pct(my_tot_now, my_tot_ref) if mine else None

    def pc_(x): return f"{x*100:+.0f} %".replace("+", "+").replace("-", "−")
    def short(n):  # za naslov: brez številke in oklepajev, največ 28 znakov
        n = re.sub(r"\s*(#\S+|\[.*)$", "", n).strip()
        return n if len(n) <= 28 else n[:27].rstrip(" /,") + "…"
    lead_parts = []
    if hot: lead_parts.append(f"{short(hot[0]['n'])} {pc_(hot[0]['c'])}")
    if dips: lead_parts.append(f"{short(dips[0]['n'])} {pc_(dips[0]['c'])}")
    elif fallers: lead_parts.append(f"{short(fallers[0]['n'])} {pc_(fallers[0]['c'])}")
    title = "Dnevnik trga: " + (", ".join(lead_parts) if lead_parts else "mirni dan")
    nsets, ncards = len(by_set), len(cards)
    lead = (f"Pregledala sem {ncards} najdražjih posameznih kartic v {nsets} setih (Pokémon, Yu-Gi-Oh!, nogomet). "
            f"Spremembe so primerjane {'z zadnjim tednom' if wk else 'z začetkom prejšnjega meseca'}; "
            f"pri kartici z manj kot nekaj prodajami na mesec lahko eno samo dejanje spremeni ceno.")
    sections = []
    if hot:
        sections.append({"k": "in", "title": "🔥 Kaj je zdaj »in«", "note": "Najhitreje rastoče kartice (cena od 5 $).", "items": [item(m) for m in hot]})
    if dips:
        sections.append({"k": "buy", "title": "🛒 Za pod drobnogled pri nakupu",
                         "note": "Dražje kartice, ki so v zadnjem obdobju močno padle. To je opazovalni seznam, ne priporočilo za nakup: padec je lahko začetek trenda.",
                         "items": [item(m) for m in dips]})
    if hype:
        sections.append({"k": "hype", "title": "⚠️ Previdno: nenaden skok",
                         "note": "Cena je poskočila za več kot 60 %. Pri redkih prodajah gre pogosto za enkraten izpad ali hype, ki se vrne.", "items": [item(m) for m in hype]})
    if hero_up:
        sections.append({"k": "heroes", "title": "🦸 Junaki dneva",
                         "note": "Povprečna sprememba cen kartic istega junaka (samo junaki z vsaj 2 spremljanima kartama).",
                         "heroes": hero_up, "down": hero_down})
    if mine_show:
        sections.append({"k": "mine", "title": "🗂️ Tvoja zbirka",
                         "note": (f"Skupaj {pc_(my_ch)} {mine[0].get('d') and ('od ' + str(int(mine[0]['d'][8:])) + '. ' + str(int(mine[0]['d'][5:7])) + '.')} (samo PriceCharting cene, brez drugih virov)." if my_ch is not None else ""),
                         "items": [item({**m, "cl": "", "g": "", "s": ""}) for m in mine_show]})
    entry = {"date": today.isoformat(), "title": title, "lead": lead, "sections": sections,
             "meta": {"cards": ncards, "sets": nsets, "window": "7 dni" if wk else "od začetka prejšnjega meseca"}}

    blog = load_json_js()
    blog = [b for b in blog if b["date"] != entry["date"]]
    blog.insert(0, entry)
    blog = blog[:60]
    out = "/* Ustvari tools/daily_digest.py. Ne urejaj ročno. */\nwindow.BLOG = " + json.dumps(blog, ensure_ascii=False, separators=(",", ":")) + ";\n"
    print(title)
    print(f"razdelki: {[s['k'] for s in sections]}, velikost {len(out)//1024} KB")
    if not DRY:
        BLOG_JS.write_text(out, encoding="utf-8")
        SNAP_JSON.write_text(json.dumps(snap, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return 0


def load_json_js():
    try:
        s = BLOG_JS.read_text(encoding="utf-8")
        return json.loads(s[s.index("window.BLOG = ") + 14:].rstrip().rstrip(";"))
    except Exception:  # noqa: BLE001
        return []


if __name__ == "__main__":
    sys.exit(main())
