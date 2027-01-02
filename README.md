# 🔮 FablePocket K-Saju

**Your Korean birth chart, decoded for the modern you.**

A free, static, mobile-first Korean **saju (Four Pillars, 사주팔자)** web app in plain English.
Enter a solar birth date (and optional birth time) to get:

- **Four Pillars** (년·월·일·시주) with heavenly stems, earthly branches and ten gods
- **Day Master** — one of 10 Heavenly Stems, each with an MBTI-style archetype, strengths, love style and watch-outs
- **Five Elements balance** — weighted Wood / Fire / Earth / Metal / Water bars with a simple support read
- **2027 Year Vibe** — 丁未 *Ding-Wei*, the **Fire Sheep** year, read as your personal ten god
- **✨ K-Pop Idols Who Share Your Day Master** — a fan-made match against 40 idols whose birth dates come from official artist profiles
- **Share** — copy your result, share a link, or post to X. The share text carries only your Day Master, your K-pop idol match and the clean app URL — never your birth date or birth time.
- **Privacy by design** — the whole calculation runs in your browser (no server calls). The address bar stays at the clean app URL: birth date/time are never written into a query string or hash, and any incoming `?…` or `#…` is wiped on load.
- A **$2.50 deep-dive reading** CTA — the personalized PDF is live on Gumroad: <https://mixdon3.gumroad.com/l/fablepocket-k-saju-2027-love-reading> (buyer sends birth details after checkout; PDF arrives by email within 48 hours)

> For entertainment & self-reflection purposes only. K-Pop idol matching is an unofficial fan-made birth-chart match for entertainment only; not affiliated with or endorsed by any artist or agency. No artist photos, portraits or logos are used.

## Accuracy

- Powered by [`lunar-javascript`](https://github.com/6tail/lunar-javascript) v1.8.3 (MIT), bundled in `vendor/lunar.js` — no CDN, no network calls at runtime.
- **Year and Month pillars switch at the 24 solar terms** (Lichun 立春 starts the saju year; each Jie 節 starts a month), computed astronomically rather than on January 1st.
  - e.g. 2027-02-03 → 丙午 (Fire Horse year), 2027-02-04 after Lichun (09:46 standard time) → **丁未 (Fire Sheep)**, 2027-02-05 → 丁未.
  - **2027 = 丁未 Ding-Wei, Year of the Fire Sheep** (first since 1967).
- **Late Zi hour (23:00–23:59)** counts toward the next day's pillar (traditional convention, `setSect(1)`).
- Solar-term clock times come from the library and follow its standard-time reference; births within roughly an hour of a solar-term moment may shift one pillar. True solar time / longitude correction is not applied.
- **K-pop idols are matched by birth date only** (Day Master, and the exact Day Pillar when it lines up). Idol birth times are not public, so the Hour Pillar is not compared; idol pillars are computed at runtime with the same engine — none are hard-coded.
- Roster covers all 10 Day Masters, so every birthday gets at least one match.

## Structure

```
index.html          single page
style.css           pastel cream / deep navy / gold design system
js/saju.js          Four Pillars engine wrapper, ten gods, five elements
js/data.js          Day Master editorial content + idol roster + sources
js/app.js           UI, rendering, share (clean app URL only — no birth data in address bar or links)
vendor/lunar.js     lunar-javascript v1.8.3 (MIT)
assets/             mascot, favicon, OG share image, Gumroad cover (1280×720) + thumbnail (900×900)
tests/run_tests.py  engine + privacy + CTA tests (quickjs) — 106 checks
```

## Testing

```bash
python3 tests/run_tests.py
```

Covers known charts (`1990-10-13` → 庚午 丙戌 辛亥), Lichun/solar-term boundaries (`2027-01-01`, `2027-02-03` vs `2027-02-04` vs `2027-02-05`), the late-Zi convention, the day pillar against an independent Julian-day formula on 200 dates, ten gods against the library on 360 positions, five-element arithmetic, all ten Day Masters' 2027 ten gods, idol day-master coverage, the paid CTA (live Gumroad product URL at $2.50, no leftover "coming soon" / $7 copy), and privacy: the address bar is always cleaned to the path, and the share / X texts (with and without birth time) contain no birth date or birth time — only the Day Master, the idol match and `https://mixdon1-boop.github.io/k-saju/`.

## Deploying

GitHub Pages serves `main` branch `/` directly — push and it is live at <https://mixdon1-boop.github.io/k-saju/>.

---

Created by **FablePocket Studio**.
