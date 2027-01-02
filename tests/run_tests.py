#!/usr/bin/env python3
"""FablePocket K-Saju — JS engine test suite (runs js/saju.js + js/data.js in quickjs).

Usage: python3 tests/run_tests.py
"""
import json
import os
import sys
import datetime

import quickjs

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PASS = 0
FAIL = 0


def check(cond, msg):
    global PASS, FAIL
    if cond:
        PASS += 1
        print(f"  ok   {msg}")
    else:
        FAIL += 1
        print(f"  FAIL {msg}")


def load_ctx():
    ctx = quickjs.Context()
    ctx.eval(open(os.path.join(ROOT, "vendor", "lunar.js"), encoding="utf-8").read())
    ctx.eval(open(os.path.join(ROOT, "js", "saju.js"), encoding="utf-8").read())
    ctx.eval(open(os.path.join(ROOT, "js", "data.js"), encoding="utf-8").read())
    return ctx


STEMS = "甲乙丙丁戊己庚辛壬癸"
BRANCHES = "子丑寅卯辰巳午未申酉戌亥"


def jdn(y, m, d):
    a = (14 - m) // 12
    y2 = y + 4800 - a
    m2 = m + 12 * a - 3
    return d + (153 * m2 + 2) // 5 + 365 * y2 + y2 // 4 - y2 // 100 + y2 // 400 - 32045


def day_pillar_by_jdn(y, m, d):
    # Anchor: 2000-01-01 was 戊午 (index 54 in the 60-cycle, 甲子 = 0)
    i = (jdn(y, m, d) + 49) % 60
    return STEMS[i % 10] + BRANCHES[i % 12]


def chart(ctx, y, m, d, h=None, mi=None):
    hh = "null" if h is None else str(h)
    mm = "null" if mi is None else str(mi)
    out = ctx.eval(
        f"JSON.stringify(Saju.computeChart({{year:{y},month:{m},day:{d},hour:{hh},minute:{mm}}}))"
    )
    return json.loads(out)


def main():
    ctx = load_ctx()

    print("\n[1] Known charts")
    c = chart(ctx, 1990, 10, 13)
    check(c["pillars"]["year"]["ganZhi"] == "庚午", "1990-10-13 year pillar 庚午")
    check(c["pillars"]["month"]["ganZhi"] == "丙戌", "1990-10-13 month pillar 丙戌 (after 寒露)")
    check(c["pillars"]["day"]["ganZhi"] == "辛亥", "1990-10-13 day pillar 辛亥")
    check(c["dayMaster"]["hanja"] == "辛" and c["dayMaster"]["roman"] == "Xin", "1990-10-13 Day Master = 辛 Xin")
    check(c["dayMaster"]["label"] == "Yin Metal", "1990-10-13 Day Master label = Yin Metal")
    check(c["pillars"]["hour"] is None and c["input"]["hasTime"] is False, "no birth time -> no Hour pillar")
    check(c["tenGods"]["year"]["name"] == "Rob Wealth", "1990-10-13 year stem 庚 = Rob Wealth (劫財)")
    check(c["tenGods"]["month"]["name"] == "Direct Officer", "1990-10-13 month stem 丙 = Direct Officer (正官)")

    c = chart(ctx, 1990, 10, 13, 8, 30)
    check(c["pillars"]["hour"]["ganZhi"] == "壬辰", "1990-10-13 08:30 hour pillar 壬辰")
    check(c["tenGods"]["hour"]["name"] == "Hurting Officer", "1990-10-13 hour stem 壬 = Hurting Officer (傷官)")

    c = chart(ctx, 1995, 10, 13)
    check(c["pillars"]["day"]["ganZhi"] == "丁丑", "1995-10-13 day pillar 丁丑 (Jimin BTS)")
    check(c["pillars"]["year"]["ganZhi"] == "乙亥", "1995-10-13 year pillar 乙亥")

    print("\n[2] 24 solar terms — Lichun boundaries")
    check(chart(ctx, 2027, 1, 1, 12, 0)["pillars"]["year"]["ganZhi"] == "丙午", "2027-01-01 12:00 is still 丙午 (before Lichun 2027)")
    check(chart(ctx, 2027, 2, 3, 12, 0)["pillars"]["year"]["ganZhi"] == "丙午", "2027-02-03 is still 丙午")
    check(chart(ctx, 2027, 2, 4, 8, 0)["pillars"]["year"]["ganZhi"] == "丙午", "2027-02-04 08:00 still 丙午 (before 09:46 Lichun)")
    c = chart(ctx, 2027, 2, 4, 11, 0)
    check(c["pillars"]["year"]["ganZhi"] == "丁未", "2027-02-04 11:00 flips to 丁未 (after Lichun)")
    check(c["pillars"]["month"]["ganZhi"] == "壬寅", "2027-02-04 11:00 month pillar flips to 壬寅 (Tiger month)")
    c = chart(ctx, 2027, 2, 5, 12, 0)
    check(c["pillars"]["year"]["ganZhi"] == "丁未", "2027-02-05 is 丁未")
    check(chart(ctx, 2026, 12, 31, 12, 0)["pillars"]["year"]["ganZhi"] == "丙午", "2026-12-31 is 丙午 (Fire Horse)")
    check(chart(ctx, 2026, 2, 4, 12, 0)["pillars"]["year"]["ganZhi"] == "丙午", "2026-02-04 (after Lichun 2026) is 丙午")
    check(chart(ctx, 2026, 2, 3, 12, 0)["pillars"]["year"]["ganZhi"] == "乙巳", "2026-02-03 (before Lichun 2026) is 乙巳")
    # Month boundaries: Jieqi (節) switch months
    check(chart(ctx, 2027, 1, 5, 20, 0)["pillars"]["month"]["ganZhi"] == "庚子", "2027-01-05 20:00 month 庚子 (before 小寒 22:09)")
    check(chart(ctx, 2027, 1, 5, 23, 0)["pillars"]["month"]["ganZhi"] == "辛丑", "2027-01-05 23:00 month 辛丑 (after 小寒 22:09)")
    check(chart(ctx, 2027, 1, 6, 12, 0)["pillars"]["month"]["ganZhi"] == "辛丑", "2027-01-06 month 辛丑 (Chou month)")
    check(chart(ctx, 2027, 3, 6, 12, 0)["pillars"]["month"]["ganZhi"] == "癸卯", "2027-03-06 month 癸卯 (after 驚蟄)")

    # Year vibe helper
    vibes = json.loads(ctx.eval("JSON.stringify([Saju.getYearVibe(2026), Saju.getYearVibe(2027), Saju.YEAR_VIBE])"))
    check(vibes[0]["pillar"] == "丙午", "getYearVibe(2026) = 丙午")
    check(vibes[1]["pillar"] == "丁未" and vibes[1]["roman"] == "Ding-Wei", "getYearVibe(2027) = 丁未 Ding-Wei (Fire Sheep)")
    check(vibes[2]["pillar"] == "丁未" and vibes[2]["nickname"] == "The Fire Sheep", "YEAR_VIBE constant = 丁未 Fire Sheep")

    print("\n[3] Late Zi-hour convention (sect 1: 23:00-23:59 = next day)")
    check(chart(ctx, 1995, 10, 13, 22, 59)["pillars"]["day"]["ganZhi"] == "丁丑", "1995-10-13 22:59 -> day 丁丑")
    check(chart(ctx, 1995, 10, 13, 23, 30)["pillars"]["day"]["ganZhi"] == "戊寅", "1995-10-13 23:30 -> next day 戊寅")
    check(chart(ctx, 1995, 10, 14, 0, 30)["pillars"]["day"]["ganZhi"] == "戊寅", "1995-10-14 00:30 -> 戊寅 (same as late zi)")

    print("\n[4] Day pillar vs independent Julian-day formula (200 dates, 1900-2026)")
    mismatches = 0
    d0 = datetime.date(1900, 1, 1)
    for i in range(200):
        day = d0 + datetime.timedelta(days=i * 232 + (i * 7) % 13)
        if day.year > 2026:
            break
        cc = chart(ctx, day.year, day.month, day.day)
        if cc["pillars"]["day"]["ganZhi"] != day_pillar_by_jdn(day.year, day.month, day.day):
            mismatches += 1
            print("     mismatch:", day, cc["pillars"]["day"]["ganZhi"], day_pillar_by_jdn(day.year, day.month, day.day))
    check(mismatches == 0, f"day pillar matched independent JDN formula on all sampled dates ({mismatches} mismatches)")

    print("\n[5] Ten Gods: own implementation vs lunar-javascript (all stems, 120 dates)")
    map_cn = json.dumps({v["hanja"]: k for k, v in json.loads(ctx.eval("JSON.stringify(Saju.TEN_GODS)")).items()}, ensure_ascii=False)
    ctx.eval(f"var __CN = {map_cn};")
    tg_bad = 0
    checked = 0
    for i in range(120):
        day = datetime.date(1955, 1, 1) + datetime.timedelta(days=i * 211)
        y, m, d = day.year, day.month, day.day
        res = json.loads(ctx.eval(f"""
        (function(){{
          var ec = Solar.fromYmdHms({y},{m},{d},10,30,0).getLunar().getEightChar();
          ec.setSect(1);
          var mine = Saju.computeChart({{year:{y},month:{m},day:{d},hour:10,minute:30}});
          return JSON.stringify({{
            lib: [ec.getYearShiShenGan(), ec.getMonthShiShenGan(), ec.getTimeShiShenGan()],
            mine: [mine.tenGods.year.hanja, mine.tenGods.month.hanja, mine.tenGods.hour.hanja]
          }});
        }})()
        """))
        for a, b in zip(res["lib"], res["mine"]):
            checked += 1
            # lunar-javascript returns simplified Chinese ten-god names; normalize to traditional
            norm = a.translate(str.maketrans("财杀伤", "財殺傷"))
            if norm != b:
                tg_bad += 1
                print("     ten-god mismatch", y, m, d, a, b)
    check(tg_bad == 0, f"ten gods match lunar-javascript in all {checked} positions")

    print("\n[6] Five elements balance")
    cc = chart(ctx, 1990, 10, 13, 8, 30)
    pcts = cc["elements"]["percents"]
    total_pct = sum(pcts.values())
    check(abs(total_pct - 100.0) < 0.6, f"percentages sum to ~100 ({total_pct})")
    check(all(pcts[k] > 0 for k in pcts), "all five elements present")
    # manual check: 庚午 丙戌 辛亥 壬辰 (stems: 庚 metal, 丙 fire, 辛 metal, 壬 water)
    # branches: 午(丁0.7 fire, 己0.3 earth), 戌(戊0.6 earth, 辛0.3 metal, 丁0.1 fire), 亥(壬0.7 water, 甲0.3 wood), 辰(戊0.6 earth, 乙0.3 wood, 癸0.1 water)
    w = {"wood": 0.0, "fire": 0.0, "earth": 0.0, "metal": 0.0, "water": 0.0}
    for stem, el in [("庚", "metal"), ("丙", "fire"), ("辛", "metal"), ("壬", "water")]:
        w[el] += 1.0
    # hidden stems repeated here by hand to keep the arithmetic check independent of Saju.HIDDEN_STEMS
    hidden = {"午": [("丁", .7), ("己", .3)], "戌": [("戊", .6), ("辛", .3), ("丁", .1)],
              "亥": [("壬", .7), ("甲", .3)], "辰": [("戊", .6), ("乙", .3), ("癸", .1)]}
    el_of = {"甲": "wood", "乙": "wood", "丙": "fire", "丁": "fire", "戊": "earth", "己": "earth",
             "庚": "metal", "辛": "metal", "壬": "water", "癸": "water"}
    for br, bw in [("午", 1.0), ("戌", 1.5), ("亥", 1.0), ("辰", 1.0)]:
        for hs, hw in hidden[br]:
            w[el_of[hs]] += bw * hw
    tot = sum(w.values())
    exp = {k: round(v / tot * 1000) / 10 for k, v in w.items()}
    check(all(abs(exp[k] - pcts[k]) < 0.11 for k in exp), f"weights match manual calculation (engine {pcts} vs manual {exp})")
    cc2 = chart(ctx, 1990, 10, 13)
    check(abs(sum(cc2["elements"]["percents"].values()) - 100.0) < 0.6, "percentages sum to ~100 without birth time too")

    print("\n[7] Editorial data — 10 Day Masters + 2027 ten gods")
    data = json.loads(ctx.eval("JSON.stringify(KSAJU_DATA)"))
    dms = data["dayMasters"]
    check(sorted(dms.keys()) == sorted(list(STEMS)), "content exists for all 10 heavenly stems")
    missing = []
    for stem in STEMS:
        d = dms.get(stem, {})
        for field in ["title", "mbtiVibe", "tagline", "summary", "strengths", "love", "watchOut", "chemistry"]:
            if not d.get(field):
                missing.append(f"{stem}.{field}")
        y27 = d.get("year2027", {})
        for field in ["tenGod", "hanja", "theme", "headline", "body", "do", "skip"]:
            if not y27.get(field):
                missing.append(f"{stem}.year2027.{field}")
        want = json.loads(ctx.eval(f"JSON.stringify(Saju.tenGod('{stem}','丁'))"))
        if y27.get("tenGod") != want["name"] or y27.get("hanja") != want["hanja"]:
            missing.append(f"{stem}.year2027 tenGod expected {want}")
    check(not missing, f"all Day Master fields present and 2027 ten gods consistent with 丁 ({missing[:3]})")

    print("\n[8] K-pop idol roster — engine-computed day masters")
    idols = data["idols"]
    check(len(idols) >= 20, f"roster has {len(idols)} idols (>= 20)")
    check(len({(i["name"], i["group"]) for i in idols}) == len(idols), "no duplicate idol entries")
    stems_seen = {s: [] for s in STEMS}
    pillar_map = {}
    for i in idols:
        y, m, d = map(int, i["birth"].split("-"))
        cc = chart(ctx, y, m, d)
        stems_seen[cc["dayMaster"]["hanja"]].append(f"{i['name']} ({i['group']})")
        pillar_map[i["name"]] = cc["pillars"]["day"]["ganZhi"]
    empty = [s for s, v in stems_seen.items() if not v]
    check(not empty, f"every one of the 10 Day Masters has >= 1 idol (missing: {empty})")
    print("     coverage:", {s: len(v) for s, v in stems_seen.items()})
    expect_pillars = {"RM": "辛丑", "Jin": "甲寅", "Jimin": "丁丑", "Jung Kook": "丙午", "Jisoo": "甲午",
                      "Jennie": "壬子", "Lisa": "戊辰", "Bang Chan": "戊寅", "Momo": "庚戌",
                      "Karina": "己亥", "Winter": "甲子", "Wonyoung": "壬午", "Hoshi": "癸未",
                      "Woozi": "癸亥", "S.Coups": "辛未", "Sunghoon": "庚戌", "Minji": "丙戌", "Hyein": "辛卯"}
    bad = {k: (pillar_map.get(k), v) for k, v in expect_pillars.items() if pillar_map.get(k) != v}
    check(not bad, f"spot-checked idol day pillars match expectations ({bad})")
    check(len(data["sources"]) >= 10, f"{len(data['sources'])} official source lines listed")
    # sanity: all idol birth dates are valid past dates and between 1980 and 2012
    bad_dates = [i["birth"] for i in idols if not (1980 <= int(i["birth"][:4]) <= 2012)]
    check(not bad_dates, "all idol birth years within 1980-2012")

    print("\n[9] Page shell / formatting helpers baked into the page")
    html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    low = html.lower()
    for needle in ["assets/og-image.png", "vendor/lunar.js", "js/saju.js", "js/data.js", "js/app.js",
                   "for entertainment", "unofficial fan-made birth-chart match for entertainment only",
                   "not affiliated with or endorsed by any artist or agency"]:
        check(needle in low, f"index.html contains {needle}")
    # Birthday input: Year / Month / Day selects instead of a native <input type="date">
    check('type="date"' not in html and 'id="birth-date"' not in html, "index.html no longer uses a native date input")
    for sid in ("birth-year", "birth-month", "birth-day"):
        check(f'id="{sid}"' in html, f"index.html has the {sid} select")
    month_labels = ["01 (Jan)", "02 (Feb)", "03 (Mar)", "04 (Apr)", "05 (May)", "06 (Jun)",
                    "07 (Jul)", "08 (Aug)", "09 (Sep)", "10 (Oct)", "11 (Nov)", "12 (Dec)"]
    check(all(f'>{lab}</option>' in html for lab in month_labels), "month select lists 01 (Jan) through 12 (Dec)")
    check('>Year</option>' in html and '>Month</option>' in html and '>Day</option>' in html,
          "selects start on Year / Month / Day placeholders")
    # forbidden personal identifiers must never appear in shipped files
    banned = ["이재현", "JAEHYUN", "jaehyeon", "mixdon1@gmail", "5633-4466"]
    shipped = ["index.html", "style.css", "js/app.js", "js/saju.js", "js/data.js"]
    leaks = []
    for f in shipped:
        txt = open(os.path.join(ROOT, f), encoding="utf-8").read()
        for b in banned:
            if b.lower() in txt.lower():
                leaks.append(f"{f}:{b}")
    check(not leaks, f"no personal identifiers in shipped files ({leaks})")
    # Paid CTA: live Gumroad product at $2.50 (replaces the old "Coming soon · $7" placeholder)
    prod_url = "https://mixdon3.gumroad.com/l/fablepocket-k-saju-2027-love-reading"
    check(prod_url in html, "index.html CTA links to the live Gumroad product URL")
    check(html.count(prod_url) == 1, f"Gumroad product URL appears once ({html.count(prod_url)})")
    check("$2.50" in html, "index.html CTA shows the $2.50 price")
    check("coming soon" not in low, "no 'Coming soon' copy left in index.html")
    check("$7" not in html and "not on sale yet" not in low, "old $7 / not-on-sale copy removed from index.html")
    check("ko-fi.com" not in low and "gumroad shop" not in low, "old shop placeholder buttons removed from index.html")
    check(f'href="{prod_url}"' in html, "Gumroad product URL is the href of the CTA button")
    check("Get the full reading" in html, "CTA button text invites the $2.50 purchase")

    print("\n[10] Privacy — address bar and share text carry no birth date / birth time")
    app_src = open(os.path.join(ROOT, "js", "app.js"), encoding="utf-8").read()
    app_code = "\n".join(line.split("//", 1)[0] for line in app_src.splitlines())
    # No code path may write birth data into a URL, and incoming query strings are never read.
    check("?d=" not in app_code and "&t=" not in app_code and "?t=" not in app_code, "app.js has no ?d= / ?t= URL builder")
    check("URLSearchParams" not in app_code and "location.search" not in app_code.replace("(location.search || location.hash)", ""),
          "app.js no longer parses URL query parameters (only wipes a dirty address bar)")
    check("history.pushState" not in app_code, "app.js never pushes URL history entries")
    check(app_src.count("history.replaceState(null, '', window.location.pathname)") >= 2,
          "app.js cleans the address bar on load and after every reading")
    check("location.pathname + '?'" not in app_code and "location.pathname + \"?\"" not in app_code,
          "app.js never appends a query string to the address bar")
    html2 = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    check("?v=20270102c" in html2 and "?v=20270102b" not in html2, "index.html cache-busting version bumped to 20270102c")
    check(html2.count("?v=20270102c") == 5, "all five assets (css, lunar, saju, data, app) carry the new version")
    preview = open(os.path.join(ROOT, "tests", "mobile-preview.html"), encoding="utf-8").read()
    check("?d=" not in preview, "mobile-preview.html no longer relies on a ?d= deep link")
    check("birth-date" not in preview and "KSajuForm.setBirthDate" in preview,
          "mobile-preview.html fills the Year/Month/Day selects via KSajuForm.setBirthDate")

    # Run the real share-text builders (js/app.js) in a DOM-less quickjs sandbox.
    host = quickjs.Context()
    host.eval(open(os.path.join(ROOT, "vendor", "lunar.js"), encoding="utf-8").read())
    host.eval(open(os.path.join(ROOT, "js", "saju.js"), encoding="utf-8").read())
    host.eval(open(os.path.join(ROOT, "js", "data.js"), encoding="utf-8").read())
    host.eval("var window = globalThis; var document = { readyState: 'loading', addEventListener: function () {} };")
    host.eval(app_src)
    share = json.loads(host.eval("""
      (function(){
        function run(chart){
          return { text: KSajuShare.buildShareText(chart), x: KSajuShare.buildXText(chart) };
        }
        return JSON.stringify({
          withTime: run(Saju.computeChart({year:1990,month:10,day:13,hour:14,minute:30})),
          noTime: run(Saju.computeChart({year:1990,month:10,day:13,hour:null,minute:null})),
          siteBase: KSajuShare.siteBase
        });
      })()
    """))
    base = "https://mixdon1-boop.github.io/k-saju/"
    check(share["siteBase"] == base, f"share site base is the clean app URL ({share['siteBase']})")
    for label in ("withTime", "noTime"):
        text = share[label]["text"]
        xtext = share[label]["x"]
        both = text + "\n" + xtext
        check(base in text, f"{label}: copy text ends with the clean app URL, no query string")
        check("?" not in text and "?" not in xtext, f"{label}: no '?' / query string in share text or X text")
        leaked = [t for t in ["1990", "10-13", "10.13", "October", "14:30", "1430", "14"] if t in both]
        check(not leaked, f"{label}: no birth date or birth time in share text ({leaked})")
        check(not any(t in both for t in ["Day Pillar:", "Five elements", "2027 Fire Sheep", "Horse", "birth time N/A"]),
              f"{label}: share text drops Day Pillar / elements / zodiac / year lines")
        dm = chart(host, 1990, 10, 13, 14 if label == "withTime" else None, 30 if label == "withTime" else None)["dayMaster"]
        check(f"Day Master: {dm['hanja']} {dm['roman']} ({dm['label']})" in text, f"{label}: Day Master line present ({dm['hanja']} {dm['roman']})")
        check(f"Day Master is {dm['hanja']} {dm['roman']} ({dm['label']})" in xtext, f"{label}: X text carries the Day Master ({dm['hanja']} {dm['roman']})")
        check("matches" in text and "matches" in xtext, f"{label}: idol match result present in share and X text")
    check(share["withTime"]["text"] == share["noTime"]["text"] and share["withTime"]["x"] == share["noTime"]["x"],
          "share text is identical with and without birth time (no time signal)")
    check("RM" in share["noTime"]["text"] or "S.Coups" in share["noTime"]["text"], "known 1990-10-13 match (辛 Day Master idol) appears in share text")

    print("\n[11] Birthday selects — Year range, month lengths and leap years")
    check("BIRTH_MIN_YEAR = 1920" in app_src and "BIRTH_BASE_MAX_YEAR = 2027" in app_src,
          "year range constants fixed at 1920 .. 2027")
    check("for (var y = maxYear; y >= BIRTH_MIN_YEAR; y--)" in app_src,
          "year select is built newest-first (2027 -> 1920)")
    check("syncDayOptions" in app_src and app_src.count("addEventListener('change', syncDayOptions)") == 2,
          "year and month changes both re-sync the day options")
    dim_cases = [("1990, 2", "1990", "2", 28), ("1992, 2", "1992", "2", 29),
                 ("2000, 2", "2000", "2", 29), ("1900, 2", "1900", "2", 28),
                 ("2027, 2", "2027", "2", 28), ("null, 2", "null", "2", 29),
                 ("1990, 4", "1990", "4", 30), ("1990, 12", "1990", "12", 31),
                 ("null, null", "null", "null", 31)]
    for label, y, m, want in dim_cases:
        got = host.eval(f"KSajuForm.daysInMonth({y}, {m})")
        check(got == want, f"daysInMonth({label}) = {want} (got {got})")

    print(f"\nRESULT: {PASS} passed, {FAIL} failed")
    return 0 if FAIL == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
