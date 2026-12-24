#!/usr/bin/env python3
"""Preizkus dnevnika in branja cen brez omrežja:  python3 tools/tests/test_digest.py"""
import io, sys, urllib.error
from datetime import datetime, timedelta, timezone
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import daily_digest as D  # noqa: E402
import refresh_prices as RP  # noqa: E402

NOW = datetime(2026, 12, 24, 15, 0, tzinfo=timezone.utc)


def rss(*items):
    return "<rss><channel>" + "".join(
        f"<item><title><![CDATA[{t}]]></title><link>{u}</link><pubDate>{d}</pubDate><description><![CDATA[{x}]]></description></item>"
        for t, u, d, x in items) + "</channel></rss>"


def feed(name):
    return next(f for f in D.FEEDS if f[0] == name)


ygo = rss(("Limit Regulation for January 1st, 2027 [RUSH DUEL]", "https://a.si/1", "Thu, 24 Dec 2026 13:22:08 GMT", "x"),
          ("New “Zenet” Cards [PASO]", "https://a.si/2", "Thu, 24 Dec 2026 13:03:01 GMT", "<p>Will you &amp; reach Paradise?</p>"),
          ("Star članek", "https://a.si/3", "Thu, 10 Dec 2026 13:03:01 GMT", "x"),
          ("Slaba povezava", "javascript:alert(1)", "Thu, 24 Dec 2026 13:03:01 GMT", "x"),
          ("[MW] Will Your Pride", "https://a.si/4", "Thu, 24 Dec 2026 01:18:18 GMT", "x"))
got = D.parse_feed(ygo, *[feed("YGOrganization")[i] for i in (0, 2, 3, 4)], NOW)
assert [g["n"] for g in got] == ["New “Zenet” Cards [PASO]"], got
assert got[0]["x"] == "Will you & reach Paradise?" and got[0]["g"] == "Yu-Gi-Oh!"
pb = rss(("Pokémon GO Battle League’s Master League", "https://a.si/5", "Tue, 22 Dec 2026 21:00:00 +0000", "Trainers can now compete"),
         ("Pokémon TCG Flowing Fists revealed", "https://a.si/6", "Tue, 22 Dec 2026 20:05:50 +0000", "New booster set"))
got = D.parse_feed(pb, *[feed("PokémonBlog")[i] for i in (0, 2, 3, 4)], NOW)
assert [g["u"] for g in got] == ["https://a.si/6"], got

# previdna sprememba: obe meri v isto smer, manjša velja
assert D.change(11, 12, 10) and round(D.change(11, 12, 10), 3) == 0.1
assert D.change(9, 12, 10) == 0.0 and D.change(5, None, 10) is None and round(D.change(8, 5, 10), 3) == -0.2
assert D.hero_of("Mega Charizard X ex") == "Charizard" and D.hero_of("Iono's Wattrel") == "Wattrel" and D.hero_of("Pikachu & Zekrom GX") == "Pikachu"
assert D.clean("Besedilo. The post Naslov appeared first on Blog.") == "Besedilo."

# izid, ki je mimo, se skrije
assert all(r["in"] >= 0 for r in D.releases(NOW.date())) and not D.releases(NOW.date() + timedelta(days=4000))

# 403: po treh zavrnitvah gostitelja ne sprašujemo več; prejšnja cena ostane, tek ni v napaki
calls = []


class Deny:
    def open(self, req, timeout=0):
        calls.append(req.full_url)
        raise urllib.error.HTTPError(req.full_url, 403, "Forbidden", {}, io.BytesIO(b""))


RP._OPENER, RP.time.sleep = Deny(), lambda s: None
prev = [{"key": "pricecharting", "value": 5, "cur": "USD", "at": "2026-12-01"}]
for _ in range(6):
    fresh, errs = RP.refresh_card({"id": "a", "refs": {"pc": "x/y"}}, prev)
    assert fresh == prev and all(isinstance(e, RP.Refused) for e in errs)
assert len(calls) == RP.REFUSED_MAX, len(calls)
print("v redu")
