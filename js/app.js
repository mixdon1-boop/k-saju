/* FablePocket K-Saju — page logic */
(function () {
  'use strict';

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var SITE_BASE = 'https://mixdon1-boop.github.io/k-saju/';

  var ELEMENT_TIPS = {
    wood: 'time in green spaces, slow walks and learning something new',
    fire: 'sunlight, warm meals and moving your body',
    earth: 'steady routines, grounding meals and time in nature',
    metal: 'a clear desk, tidy spaces and crisp decisions',
    water: 'water, real rest and deep conversations'
  };

  var state = {
    chart: null,
    copyText: '',
    xText: '',
    shareUrl: SITE_BASE
  };

  var idolPool = null;

  function $(id) { return document.getElementById(id); }

  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function elColor(elKey) {
    return (Saju.ELEMENT_META[elKey] || {}).color || '#c29a2c';
  }

  function parseDateStr(str) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || '');
    if (!m) { return null; }
    var y = +m[1], mo = +m[2], d = +m[3];
    if (y < 1900 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) { return null; }
    var dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) { return null; }
    return { year: y, month: mo, day: d };
  }

  function parseTimeStr(str) {
    var m = /^(\d{2}):(\d{2})$/.exec(str || '');
    if (!m) { return null; }
    var hh = +m[1], mm = +m[2];
    if (hh < 0 || hh > 23 || mm < 0 || mm > 59) { return null; }
    return { hour: hh, minute: mm };
  }

  function longDate(y, mo, d) {
    return MONTHS[mo - 1] + ' ' + d + ', ' + y;
  }

  /* ------------------------------------------------------------------ */
  /* Birthday selects (Year / Month / Day)                              */
  /* ------------------------------------------------------------------ */

  var BIRTH_MIN_YEAR = 1920;
  var BIRTH_BASE_MAX_YEAR = 2027;

  function daysInMonth(year, month) {
    if (!month || month < 1 || month > 12) { return 31; }
    if (month === 2) {
      // With no year picked yet, treat February as a leap year so the 29th stays
      // selectable; choosing a non-leap year afterwards clamps the day to the 28th.
      var y = year || 2000;
      var leap = (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
      return leap ? 29 : 28;
    }
    return (month === 4 || month === 6 || month === 9 || month === 11) ? 30 : 31;
  }

  function resetSelect(sel, placeholder) {
    while (sel.firstChild) { sel.removeChild(sel.firstChild); }
    var ph = document.createElement('option');
    ph.value = '';
    ph.textContent = placeholder;
    sel.appendChild(ph);
  }

  function fillYearOptions() {
    var sel = $('birth-year');
    var prev = sel.value;
    resetSelect(sel, 'Year');
    var maxYear = Math.max(BIRTH_BASE_MAX_YEAR, new Date().getFullYear());
    // Newest year first (2027 -> 1920) so a 20s-30s visitor reaches the 1990s in a flick.
    for (var y = maxYear; y >= BIRTH_MIN_YEAR; y--) {
      var opt = document.createElement('option');
      opt.value = String(y);
      opt.textContent = String(y);
      sel.appendChild(opt);
    }
    sel.value = prev || '';
  }

  function fillDayOptions(maxDay) {
    var sel = $('birth-day');
    var prev = parseInt(sel.value, 10) || 0;
    if (prev > maxDay) { prev = maxDay; }
    resetSelect(sel, 'Day');
    for (var d = 1; d <= maxDay; d++) {
      var opt = document.createElement('option');
      opt.value = String(d);
      opt.textContent = String(d);
      sel.appendChild(opt);
    }
    sel.value = prev ? String(prev) : '';
  }

  function syncDayOptions() {
    var y = parseInt($('birth-year').value, 10) || null;
    var m = parseInt($('birth-month').value, 10) || null;
    fillDayOptions(daysInMonth(y, m));
  }

  function getBirthDate() {
    var y = $('birth-year').value;
    var m = $('birth-month').value;
    var d = $('birth-day').value;
    if (!y || !m || !d) { return ''; }
    return y + '-' + pad2(parseInt(m, 10)) + '-' + pad2(parseInt(d, 10));
  }

  function setBirthDate(dateStr) {
    var p = parseDateStr(dateStr);
    if (!p) { return false; }
    var yearSel = $('birth-year');
    yearSel.value = String(p.year);
    if (yearSel.value !== String(p.year)) { return false; }
    $('birth-month').value = String(p.month);
    fillDayOptions(daysInMonth(p.year, p.month));
    $('birth-day').value = String(p.day);
    return $('birth-day').value === String(p.day);
  }

  function dotDate(str) {
    return String(str).replace(/-/g, '.');
  }

  /* ------------------------------------------------------------------ */
  /* Idol roster — Day Master / Day Pillar computed with the same engine */
  /* ------------------------------------------------------------------ */

  function getIdolPool() {
    if (idolPool) { return idolPool; }
    idolPool = (window.KSAJU_DATA && KSAJU_DATA.idols ? KSAJU_DATA.idols : []).map(function (item) {
      var p = parseDateStr(item.birth);
      var chart = Saju.computeChart({ year: p.year, month: p.month, day: p.day, hour: null, minute: null });
      return {
        name: item.name,
        group: item.group,
        birth: item.birth,
        stem: chart.pillars.day.stem,
        branch: chart.pillars.day.branch,
        pillar: chart.dayPillar,
        pillarRoman: chart.dayPillarRoman,
        stemRoman: chart.dayMaster.roman,
        stemElement: chart.dayMaster.element,
        stemLabel: chart.dayMaster.label
      };
    });
    return idolPool;
  }

  function findIdolMatches(chart) {
    var pool = getIdolPool();
    var myStem = chart.dayMaster.hanja;
    var myPillar = chart.dayPillar;
    var sameMaster = pool.filter(function (i) { return i.stem === myStem; });
    var exact = sameMaster.filter(function (i) { return i.pillar === myPillar; });
    var others = sameMaster.filter(function (i) { return i.pillar !== myPillar; });
    return { all: sameMaster, exact: exact, others: others };
  }

  /* ------------------------------------------------------------------ */
  /* Rendering                                                          */
  /* ------------------------------------------------------------------ */

  function pillarCard(key, label, pillar, tenGod) {
    if (!pillar) {
      return '<div class="pillar pillar--empty" role="listitem">' +
        '<span class="pillar__label">' + esc(label) + '</span>' +
        '<span class="pillar__none" aria-hidden="true">—</span>' +
        '<span class="pillar__branch-roman">Birth time N/A</span>' +
        '</div>';
    }
    var el = pillar.stemInfo.element;
    var color = elColor(el);
    var god = tenGod ? esc(tenGod.name) + ' · ' + esc(tenGod.hanja) : 'Day Master';
    var isDay = key === 'day';
    return '<div class="pillar' + (isDay ? ' pillar--day' : '') + '" role="listitem" style="--el-color:' + color + '">' +
      '<span class="pillar__label">' + esc(label) + '</span>' +
      '<span class="pillar__stem" lang="zh-Hant">' + esc(pillar.stem) + '</span>' +
      '<span class="pillar__stem-roman">' + esc(pillar.stemInfo.roman) + '</span>' +
      '<span class="pillar__branch" lang="zh-Hant">' + esc(pillar.branch) + '</span>' +
      '<span class="pillar__branch-roman">' + esc(pillar.branchInfo.roman) + ' · ' + esc(pillar.branchInfo.animal) + '</span>' +
      '<span class="pillar__god">' + god + '</span>' +
      '</div>';
  }

  function renderPillars(chart) {
    var s = chart.solarTerm
      ? 'Last solar term before birth: ' + esc(chart.solarTerm.name) + ' (' + esc(chart.solarTerm.date) + ' ' + esc(chart.solarTerm.time) + ' standard time)'
      : '';
    var lunarMonth = Math.abs(chart.lunar.month);
    var lunarText = chart.lunar.year + '-' + pad2(lunarMonth) + '-' + pad2(chart.lunar.day) + (chart.lunar.month < 0 ? ' (leap month)' : '');
    return '<section class="panel section reveal" aria-labelledby="pillars-title">' +
      '<p class="kicker">Four Pillars · 사주팔자</p>' +
      '<h3 id="pillars-title">Your birth chart</h3>' +
      '<p class="section-sub">Solar ' + esc(chart.solarDate) + ' · Lunar ' + esc(lunarText) + (s ? ' · ' + s : '') + '</p>' +
      '<div class="pillars" role="list">' +
      pillarCard('year', 'Year', chart.pillars.year, chart.tenGods.year) +
      pillarCard('month', 'Month', chart.pillars.month, chart.tenGods.month) +
      pillarCard('day', 'Day', chart.pillars.day, null) +
      pillarCard('hour', 'Hour', chart.pillars.hour, chart.tenGods.hour) +
      '</div>' +
      '<p class="el-note">Read left to right: how the world sees you (Year), the career &amp; season energy you were born into (Month), <strong>you</strong> (Day), and your private drive (Hour). Year and Month are set by the 24 solar terms — the saju year starts at Lichun, not January 1.</p>' +
      '</section>';
  }

  function renderDayMaster(chart) {
    var dm = chart.dayMaster;
    var data = KSAJU_DATA.dayMasters[dm.hanja];
    var color = elColor(dm.element);
    var pillars = chart.pillars;
    var dayPillarText = pillars.day.ganZhi + ' · ' + chart.dayPillarRoman + ' (' + pillars.day.branchInfo.animal + ')';
    var strengthList = data.strengths.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    return '<article class="panel section dm-card reveal" style="--el-color:' + color + '" aria-labelledby="dm-title">' +
      '<p class="kicker">Your Day Master · 일간</p>' +
      '<div class="dm-top">' +
        '<div class="dm-glyph" aria-hidden="true" lang="zh-Hant">' + esc(dm.hanja) + '</div>' +
        '<div class="dm-id">' +
          '<h3 class="dm-name" id="dm-title">' + esc(dm.roman) + ' — ' + esc(data.title) + ' ' + esc(data.emoji) + '</h3>' +
          '<p class="dm-element">' + esc(dm.label) + ' · ' + esc(dm.hanja) + '</p>' +
          '<div class="dm-tags">' +
            '<span class="tag tag--gold">Day Pillar ' + esc(dayPillarText) + '</span>' +
            '<span class="tag">MBTI vibe: ' + esc(data.mbtiVibe) + '</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<p class="dm-tagline">“' + esc(data.tagline) + '”</p>' +
      '<p class="dm-summary">' + esc(data.summary) + '</p>' +
      '<div class="dm-grid">' +
        '<div class="dm-block">' +
          '<h4>Strengths</h4>' +
          '<ul>' + strengthList + '</ul>' +
        '</div>' +
        '<div class="dm-block">' +
          '<h4>In love</h4>' +
          '<p>' + esc(data.love) + '</p>' +
        '</div>' +
        '<div class="dm-block dm-block--wide">' +
          '<h4>Watch out for</h4>' +
          '<p>' + esc(data.watchOut) + '</p>' +
        '</div>' +
      '</div>' +
      '</article>';
  }

  function renderElements(chart) {
    var e = chart.elements;
    var rows = e.order.map(function (key) {
      var meta = Saju.ELEMENT_META[key];
      var pct = e.percents[key];
      var isDm = key === e.dayMasterElement;
      return '<div class="el-row">' +
        '<div class="el-name">' + esc(meta.roman) + ' <small>' + esc(meta.hanja) + '</small>' + (isDm ? ' <span class="el-dm-star" title="Your Day Master element">★</span>' : '') + '</div>' +
        '<div class="el-track" role="img" aria-label="' + esc(meta.roman + ' ' + pct + ' percent') + '"><div class="el-fill" style="width:' + Math.max(pct, 1.5) + '%;background:' + meta.color + '"></div></div>' +
        '<div class="el-val">' + esc(String(pct)) + '%</div>' +
        '</div>';
    }).join('');

    var dmMeta = Saju.ELEMENT_META[e.dayMasterElement];
    var producer = null;
    Saju.ELEMENT_ORDER.forEach(function (k) { if (Saju.PRODUCES[k] === e.dayMasterElement) { producer = k; } });
    var producerMeta = Saju.ELEMENT_META[producer];
    var strengthLine = e.strength === 'Strong'
      ? 'Plenty of fuel in your chart — the trick is channeling it outward instead of sitting on it.'
      : (e.strength === 'Balanced'
        ? 'You stand on steady ground: momentum comes from consistency, not from pushing harder.'
        : 'You recharge best by inviting more ' + producerMeta.roman + ' and ' + dmMeta.roman + ' energy into your days — try ' + ELEMENT_TIPS[producer] + ', plus ' + ELEMENT_TIPS[e.dayMasterElement] + '.');

    return '<section class="panel section reveal" aria-labelledby="elements-title">' +
      '<p class="kicker">Five Elements · 오행</p>' +
      '<h3 id="elements-title">Your element balance</h3>' +
      '<p class="section-sub">Weighted from all four pillars (month branch = season, weighted 1.5×). ★ marks your Day Master element.</p>' +
      rows +
      '<p class="el-note"><strong>' + esc(cap(e.strongest)) + '</strong> leads your chart at ' + esc(String(e.percents[e.strongest])) + '%, while <strong>' + esc(cap(e.weakest)) + '</strong> sits at ' + esc(String(e.percents[e.weakest])) + '%. Your Day Master is <strong>' + esc(chart.dayMaster.label) + '</strong> (' + esc(chart.dayMaster.hanja) + ' ' + esc(chart.dayMaster.roman) + ') with ' + esc(String(e.support)) + '% elemental support — <strong>' + esc(e.strength) + '</strong>. ' + esc(strengthLine) + '</p>' +
      '</section>';
  }

  function renderYearVibe(chart) {
    var dmStem = chart.dayMaster.hanja;
    var data = KSAJU_DATA.dayMasters[dmStem];
    var y = data.year2027;
    var vibe = Saju.YEAR_VIBE;
    // Double-check the 2027 pillar with the same engine at runtime
    var computed = Saju.getYearVibe(vibe.year);
    var pillar = computed.pillar || vibe.pillar;
    var roman = computed.roman || vibe.roman;
    return '<article class="panel section year-card reveal" aria-labelledby="year-title">' +
      '<p class="kicker">2027 Year Vibe · 신년 운세</p>' +
      '<div class="year-title">' +
        '<span class="hanja" lang="zh-Hant">' + esc(pillar) + '</span>' +
        '<span class="roman" id="year-title">' + esc(roman) + ' — The Fire Sheep</span>' +
        '<span class="animal">🐑🔥 Fire Sheep</span>' +
      '</div>' +
      '<p class="year-line">Yin Fire over Earth (Sheep) · the first Fire Sheep year since 1967 · the next is 2087.</p>' +
      '<div class="year-theme">You meet 2027 as: <b>' + esc(y.hanja) + ' ' + esc(y.tenGod) + '</b> · ' + esc(y.theme) + '</div>' +
      '<h4 class="year-headline">' + esc(y.headline) + '</h4>' +
      '<p class="year-body">' + esc(y.body) + '</p>' +
      '<div class="year-do">' +
        '<div class="do"><b>Do</b>' + esc(y.do) + '</div>' +
        '<div class="skip"><b>Skip</b>' + esc(y.skip) + '</div>' +
      '</div>' +
      '<p class="year-foot">How this works: 2027’s heavenly stem 丁 (Yin Fire) enters your chart as the ten god above, calculated from your ' + esc(dmStem) + ' Day Master. The saju new year begins at Lichun on Feb 4, 2027 — until then, we are still wrapping up the 2026 丙午 Fire Horse year.</p>' +
      '</article>';
  }

  function renderIdols(chart) {
    var matches = findIdolMatches(chart);
    var dm = chart.dayMaster;
    var color = elColor(dm.element);
    var data = KSAJU_DATA.dayMasters[dm.hanja];

    function card(i, isExact) {
      var c = elColor(i.stemElement);
      var badge = isExact
        ? '<span class="idol__badge idol__badge--exact">✦ Exact Day-Pillar twin · ' + esc(i.pillar) + '</span>'
        : '<span class="idol__badge">Same Day Master · ' + esc(i.stem) + ' ' + esc(i.stemRoman) + '</span>';
      var chem = isExact
        ? 'Born on the same Day Pillar (' + esc(i.pillar) + ' · ' + esc(i.pillarRoman) + ', ' + esc(Saju.BRANCH_META[i.branch].animal) + ') as you. ' + data.chemistry
        : data.chemistry;
      return '<article class="idol' + (isExact ? ' idol--exact' : '') + '">' +
        '<div class="idol__mark" aria-hidden="true" lang="zh-Hant" style="--el-color:' + c + '">' + esc(i.stem) + '</div>' +
        '<div class="idol__body">' +
          '<div class="idol__line"><span class="idol__name">' + esc(i.name) + '</span><span class="idol__group">' + esc(i.group) + '</span></div>' +
          badge +
          '<p class="idol__meta">Born ' + esc(dotDate(i.birth)) + ' · Day Master ' + esc(i.stem) + ' ' + esc(i.stemRoman) + ' (' + esc(i.stemLabel) + ') · birth time N/A</p>' +
          '<p class="idol__chem">' + esc(chem) + '</p>' +
        '</div>' +
      '</article>';
    }

    var exactHtml = matches.exact.map(function (i) { return card(i, true); }).join('');
    var otherHtml = matches.others.map(function (i) { return card(i, false); }).join('');

    var countLine = 'Your Day Master is <strong>' + esc(dm.hanja) + ' ' + esc(dm.roman) + ' (' + esc(dm.label) + ')</strong>. ' +
      esc(String(matches.all.length)) + ' idols on our roster share it' +
      (matches.exact.length
        ? ' — and <strong>' + esc(String(matches.exact.length)) + '</strong> ' + (matches.exact.length === 1 ? 'is' : 'are') + ' born on your exact Day Pillar, <strong>' + esc(chart.dayPillar) + '</strong>.'
        : ' (none share your exact Day Pillar ' + esc(chart.dayPillar) + ', so the match is Day Master).');

    var sources = (KSAJU_DATA.sources || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');

    return '<article class="panel section idols-card reveal" aria-labelledby="idols-title">' +
      '<p class="kicker">K-Pop Twin Match · 케이팝 사주 매칭</p>' +
      '<h3 id="idols-title">✨ K-Pop Idols Who Share Your Day Master</h3>' +
      '<p class="section-sub">Matched by birth date (Day Master / Day Pillar · birth time N/A)</p>' +
      '<p class="idols-count">' + countLine + '</p>' +
      '<div class="idol-grid">' + exactHtml + otherHtml + '</div>' +
      '<p class="idol-note">Every idol’s Day Master and Day Pillar is calculated on the spot from their public birth date with the same 24-solar-term engine as your chart — nothing is hand-typed. Birth times are not public, so only the three date pillars are compared. Text only: no photos, portraits or logos.</p>' +
      '<details class="sources">' +
        '<summary>How the match works &amp; official birth-date sources</summary>' +
        '<p>Roster: ' + esc(String(getIdolPool().length)) + ' idols across 11 groups, with at least one idol for each of the 10 Day Masters, so every birthday gets a match. Birth dates are solar-calendar dates listed on official artist profiles:</p>' +
        '<ul>' + sources + '</ul>' +
        '<p>We only match the Day Master (the heavenly stem of your birth day) and, when it lines up, the full Day Pillar (stem + branch). This is a fan-made similarity for fun — not a compatibility score, prediction about any artist, or affiliation of any kind.</p>' +
      '</details>' +
      '</article>';
  }

  function renderShare() {
    return '<section class="panel section share-card reveal" aria-labelledby="share-title">' +
      '<p class="kicker">Share · 공유하기</p>' +
      '<h3 id="share-title">Share your K-Saju</h3>' +
      '<p class="section-sub">Post your Day Master and your K-pop twin — then tag a friend so they can find theirs.</p>' +
      '<div class="share-row">' +
        '<button type="button" class="share-btn share-btn--dark" id="copy-btn">📋 Copy my result</button>' +
        '<button type="button" class="share-btn" id="link-btn">🔗 Share link</button>' +
        '<a class="share-btn" id="x-btn" href="#" target="_blank" rel="noopener noreferrer">𝕏 Share on X</a>' +
      '</div>' +
      '</section>';
  }

  /* Share text carries ONLY the Day Master, the K-pop idol match result and the clean app URL.
     Birth date, birth time, age, birth year, zodiac animal and Day Pillar are left out on purpose. */
  function buildShareText(chart) {
    var dm = chart.dayMaster;
    var data = KSAJU_DATA.dayMasters[dm.hanja];
    var matches = findIdolMatches(chart);
    var top = matches.exact[0] || matches.others[0] || matches.all[0];
    var lines = [];
    lines.push('✨ My FablePocket K-Saju ✨');
    lines.push('Day Master: ' + dm.hanja + ' ' + dm.roman + ' (' + dm.label + ') — ' + data.title + ' ' + data.emoji);
    if (top) {
      lines.push('My K-Saju Day Master matches ' + top.name + ' (' + top.group + ')!');
      var rest = matches.all.filter(function (i) { return i.name !== top.name; }).map(function (i) { return i.name + ' (' + i.group + ')'; });
      if (rest.length) { lines.push('Also sharing my Day Master: ' + rest.join(', ')); }
      if (matches.exact.length) {
        lines.push('✦ Exact Day-Pillar twin: ' + matches.exact.map(function (i) { return i.name + ' (' + i.group + ')'; }).join(', '));
      }
    }
    lines.push('Get your free K-Saju reading → ' + SITE_BASE);
    return lines.join('\n');
  }

  function buildXText(chart) {
    var dm = chart.dayMaster;
    var data = KSAJU_DATA.dayMasters[dm.hanja];
    var matches = findIdolMatches(chart);
    var top = matches.exact[0] || matches.others[0] || matches.all[0];
    var t = 'My K-Saju Day Master is ' + dm.hanja + ' ' + dm.roman + ' (' + dm.label + ') — ' + data.title + ' ' + data.emoji + '\n';
    if (top) { t += 'My K-Saju Day Master matches ' + top.name + ' (' + top.group + ')!' + (matches.exact.length ? ' ✦ Exact Day-Pillar twin!' : '') + '\n'; }
    t += 'Find your K-pop twin 👇';
    return t;
  }

  function renderResult(chart) {
    var dm = chart.dayMaster;
    var dateObj = chart.input;
    state.chart = chart;
    // The share link is always the clean app address — no birth date or time in any URL.
    state.shareUrl = SITE_BASE;
    state.copyText = buildShareText(chart);
    state.xText = buildXText(chart);
    window.__kSajuShare = { copyText: state.copyText, xText: state.xText, url: state.shareUrl };

    var inner = $('result-inner');
    inner.innerHTML =
      '<header class="result-head reveal">' +
        '<p class="eyebrow">Your K-Saju Result</p>' +
        '<h2 class="result-title">Born on <span>' + esc(longDate(dateObj.year, dateObj.month, dateObj.day)) + '</span></h2>' +
        '<p class="result-sub">' + (chart.input.hasTime ? 'at ' + esc(pad2(chart.input.hour) + ':' + pad2(chart.input.minute)) + ' (local time)' : 'birth time not entered — Year, Month and Day pillars only') + '</p>' +
      '</header>' +
      renderPillars(chart) +
      renderDayMaster(chart) +
      renderElements(chart) +
      renderYearVibe(chart) +
      renderIdols(chart) +
      renderShare();

    var result = $('result');
    result.hidden = false;

    $('copy-btn').addEventListener('click', function () { copyText(state.copyText, 'Result copied — go post it! 📋'); });
    $('link-btn').addEventListener('click', shareLink);
    var xBtn = $('x-btn');
    xBtn.href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(state.xText) + '&url=' + encodeURIComponent(state.shareUrl);
  }

  /* ------------------------------------------------------------------ */
  /* Share helpers                                                      */
  /* ------------------------------------------------------------------ */

  var toastTimer = null;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  }

  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? okMsg : 'Copy failed — long-press the link to copy it.');
      return ok;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    } else {
      fallback();
    }
  }

  function shareLink() {
    var payload = { title: 'FablePocket K-Saju', text: state.xText, url: state.shareUrl };
    if (navigator.share) {
      navigator.share(payload).catch(function (err) {
        if (err && err.name === 'AbortError') { return; }
        copyText(state.shareUrl, 'Link copied — paste it anywhere! 🔗');
      });
    } else {
      copyText(state.shareUrl, 'Link copied — paste it anywhere! 🔗');
    }
  }

  /* ------------------------------------------------------------------ */
  /* Form                                                               */
  /* ------------------------------------------------------------------ */

  function showError(msg) {
    var e = $('form-error');
    if (!msg) { e.hidden = true; e.textContent = ''; return; }
    e.textContent = msg;
    e.hidden = false;
  }

  function runRead(dateStr, timeStr, opts) {
    opts = opts || {};
    var d = parseDateStr(dateStr);
    if (!d) { showError('Please enter a valid birth date (solar calendar).'); return; }
    var today = new Date();
    var todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    if (Date.UTC(d.year, d.month - 1, d.day) > todayUtc) { showError('Birth date can’t be in the future.'); return; }
    var t = timeStr ? parseTimeStr(timeStr) : null;
    showError('');

    var chart;
    try {
      chart = Saju.computeChart({ year: d.year, month: d.month, day: d.day, hour: t ? t.hour : null, minute: t ? t.minute : null });
    } catch (err) {
      showError('Something went wrong while reading the calendar. Please try again.');
      if (window.console) { console.error(err); }
      return;
    }
    chart.solarDate = dateStr;
    renderResult(chart);

    if (window.history && history.replaceState) {
      // Keep the address bar clean: strip any query string or hash.
      history.replaceState(null, '', window.location.pathname);
    }
    if (opts.scroll !== false) {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      $('result').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function init() {
    // Privacy guard: if the page was opened with anything after the path (for example a legacy
    // ?d=YYYY-MM-DD&t=HHMM link), wipe it immediately. Such links are no longer read.
    if (window.history && history.replaceState && (location.search || location.hash)) {
      history.replaceState(null, '', window.location.pathname);
    }

    var yearSel = $('birth-year');
    var monthSel = $('birth-month');
    var daySel = $('birth-day');
    var timeInput = $('birth-time');
    var noTime = $('no-time');
    var form = $('saju-form');

    fillYearOptions();
    syncDayOptions();

    yearSel.addEventListener('change', syncDayOptions);
    monthSel.addEventListener('change', syncDayOptions);

    noTime.addEventListener('change', function () {
      timeInput.disabled = noTime.checked;
      if (noTime.checked) { timeInput.value = ''; }
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var dateStr = getBirthDate();
      if (!dateStr) {
        showError('Please choose your birth year, month and day.');
        (!yearSel.value ? yearSel : (!monthSel.value ? monthSel : daySel)).focus();
        return;
      }
      var timeStr = (!noTime.checked && timeInput.value) ? timeInput.value : null;
      runRead(dateStr, timeStr, { scroll: true });
    });

    $('sample-btn').addEventListener('click', function () {
      setBirthDate('1995-10-13');
      noTime.checked = false;
      timeInput.disabled = false;
      timeInput.value = '';
      runRead('1995-10-13', null, { scroll: true });
    });

    // Warm the idol cache (also validates the engine on load)
    try { getIdolPool(); } catch (err) { if (window.console) { console.error(err); } }
  }

  // Pure share-text builders exposed for the test suite (no DOM needed).
  window.KSajuShare = { buildShareText: buildShareText, buildXText: buildXText, siteBase: SITE_BASE };
  // Birthday select helpers (daysInMonth is pure; the rest need the page DOM).
  window.KSajuForm = {
    daysInMonth: daysInMonth,
    getBirthDate: getBirthDate,
    setBirthDate: setBirthDate,
    syncDayOptions: syncDayOptions
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
