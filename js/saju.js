/*
 * FablePocket K-Saju — saju (Four Pillars) engine wrapper
 * Built on lunar-javascript v1.8.3 (MIT) which computes the 24 solar terms
 * (Lichun, Jingzhe, Qingming, ...) astronomically, so year and month pillars
 * switch at the exact solar-term moment, not on January 1st.
 *
 * Works in the browser (window.Saju) and in the quickjs test harness (globalThis.Saju).
 */
(function (root) {
  'use strict';

  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

  var STEM_META = {
    '甲': { roman: 'Jia', element: 'wood', polarity: 'Yang' },
    '乙': { roman: 'Yi', element: 'wood', polarity: 'Yin' },
    '丙': { roman: 'Bing', element: 'fire', polarity: 'Yang' },
    '丁': { roman: 'Ding', element: 'fire', polarity: 'Yin' },
    '戊': { roman: 'Wu', element: 'earth', polarity: 'Yang' },
    '己': { roman: 'Ji', element: 'earth', polarity: 'Yin' },
    '庚': { roman: 'Geng', element: 'metal', polarity: 'Yang' },
    '辛': { roman: 'Xin', element: 'metal', polarity: 'Yin' },
    '壬': { roman: 'Ren', element: 'water', polarity: 'Yang' },
    '癸': { roman: 'Gui', element: 'water', polarity: 'Yin' }
  };

  var BRANCH_META = {
    '子': { roman: 'Zi', animal: 'Rat', element: 'water' },
    '丑': { roman: 'Chou', animal: 'Ox', element: 'earth' },
    '寅': { roman: 'Yin', animal: 'Tiger', element: 'wood' },
    '卯': { roman: 'Mao', animal: 'Rabbit', element: 'wood' },
    '辰': { roman: 'Chen', animal: 'Dragon', element: 'earth' },
    '巳': { roman: 'Si', animal: 'Snake', element: 'fire' },
    '午': { roman: 'Wu', animal: 'Horse', element: 'fire' },
    '未': { roman: 'Wei', animal: 'Sheep', element: 'earth' },
    '申': { roman: 'Shen', animal: 'Monkey', element: 'metal' },
    '酉': { roman: 'You', animal: 'Rooster', element: 'metal' },
    '戌': { roman: 'Xu', animal: 'Dog', element: 'earth' },
    '亥': { roman: 'Hai', animal: 'Pig', element: 'water' }
  };

  // Hidden stems (藏干) inside each earthly branch with traditional main/middle/residual weights.
  var HIDDEN_STEMS = {
    '子': [['癸', 1.0]],
    '丑': [['己', 0.6], ['癸', 0.3], ['辛', 0.1]],
    '寅': [['甲', 0.6], ['丙', 0.3], ['戊', 0.1]],
    '卯': [['乙', 1.0]],
    '辰': [['戊', 0.6], ['乙', 0.3], ['癸', 0.1]],
    '巳': [['丙', 0.6], ['庚', 0.3], ['戊', 0.1]],
    '午': [['丁', 0.7], ['己', 0.3]],
    '未': [['己', 0.6], ['丁', 0.3], ['乙', 0.1]],
    '申': [['庚', 0.6], ['壬', 0.3], ['戊', 0.1]],
    '酉': [['辛', 1.0]],
    '戌': [['戊', 0.6], ['辛', 0.3], ['丁', 0.1]],
    '亥': [['壬', 0.7], ['甲', 0.3]]
  };

  var ELEMENT_ORDER = ['wood', 'fire', 'earth', 'metal', 'water'];

  var ELEMENT_META = {
    wood: { roman: 'Wood', hanja: '木', color: '#4E8A63', soft: '#E3EFE3' },
    fire: { roman: 'Fire', hanja: '火', color: '#D9604A', soft: '#FBE5DE' },
    earth: { roman: 'Earth', hanja: '土', color: '#B58A4C', soft: '#F4E9D2' },
    metal: { roman: 'Metal', hanja: '金', color: '#A88A2A', soft: '#F1EAC8' },
    water: { roman: 'Water', hanja: '水', color: '#3F6FA8', soft: '#E0EAF6' }
  };

  // Generating cycle: wood -> fire -> earth -> metal -> water -> wood
  var PRODUCES = { wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' };
  // Controlling cycle: wood -> earth -> water -> fire -> metal -> wood
  var CONTROLS = { wood: 'earth', earth: 'water', water: 'fire', fire: 'metal', metal: 'wood' };

  var TEN_GODS = {
    'Friend': { hanja: '比肩', key: 'bijian' },
    'Rob Wealth': { hanja: '劫財', key: 'jiecai' },
    'Eating God': { hanja: '食神', key: 'shishen' },
    'Hurting Officer': { hanja: '傷官', key: 'shangguan' },
    'Indirect Wealth': { hanja: '偏財', key: 'piancai' },
    'Direct Wealth': { hanja: '正財', key: 'zhengcai' },
    'Seven Killings': { hanja: '七殺', key: 'qisha' },
    'Direct Officer': { hanja: '正官', key: 'zhengguan' },
    'Indirect Resource': { hanja: '偏印', key: 'pianyin' },
    'Direct Resource': { hanja: '正印', key: 'zhengyin' }
  };

  function elementOfStem(stem) {
    var meta = STEM_META[stem];
    return meta ? meta.element : null;
  }

  function stemInfo(stem) {
    var m = STEM_META[stem];
    if (!m) { return null; }
    return {
      hanja: stem,
      roman: m.roman,
      element: m.element,
      polarity: m.polarity,
      label: m.polarity + ' ' + ELEMENT_META[m.element].roman
    };
  }

  function branchInfo(branch) {
    var m = BRANCH_META[branch];
    if (!m) { return null; }
    return {
      hanja: branch,
      roman: m.roman,
      animal: m.animal,
      element: m.element,
      label: m.animal + ' (' + ELEMENT_META[m.element].roman + ')'
    };
  }

  // Ten God (十神) of `otherStem` seen from the Day Master `dayStem`
  function tenGod(dayStem, otherStem) {
    var me = STEM_META[dayStem];
    var other = STEM_META[otherStem];
    if (!me || !other) { return null; }
    var same = me.polarity === other.polarity;
    var eMe = me.element;
    var eOther = other.element;
    var name;
    if (eMe === eOther) {
      name = same ? 'Friend' : 'Rob Wealth';
    } else if (PRODUCES[eMe] === eOther) {
      name = same ? 'Eating God' : 'Hurting Officer';
    } else if (CONTROLS[eMe] === eOther) {
      name = same ? 'Indirect Wealth' : 'Direct Wealth';
    } else if (CONTROLS[eOther] === eMe) {
      name = same ? 'Seven Killings' : 'Direct Officer';
    } else if (PRODUCES[eOther] === eMe) {
      name = same ? 'Indirect Resource' : 'Direct Resource';
    } else {
      return null;
    }
    return { name: name, hanja: TEN_GODS[name].hanja, key: TEN_GODS[name].key };
  }

  function makePillar(key, ganzhi) {
    if (!ganzhi) { return null; }
    var stem = ganzhi.charAt(0);
    var branch = ganzhi.charAt(1);
    return {
      key: key,
      ganZhi: ganzhi,
      stem: stem,
      branch: branch,
      stemInfo: stemInfo(stem),
      branchInfo: branchInfo(branch),
      hidden: (HIDDEN_STEMS[branch] || []).map(function (h) {
        return { stem: h[0], weight: h[1], element: elementOfStem(h[0]) };
      })
    };
  }

  /**
   * Compute a full saju chart.
   * input = { year, month, day, hour: 0..23 | null, minute: 0..59 }
   * Birth date/time is read as the local clock time entered (solar calendar).
   */
  function computeChart(input) {
    if (!root.Solar) { throw new Error('lunar-javascript (Solar) is not loaded'); }
    var y = +input.year, m = +input.month, d = +input.day;
    var hasTime = (typeof input.hour === 'number' && !isNaN(input.hour) && input.hour >= 0 && input.hour <= 23);
    var hh = hasTime ? input.hour : 12;
    var mm = hasTime ? (+input.minute || 0) : 0;

    var solar = root.Solar.fromYmdHms(y, m, d, hh, mm, 0);
    var lunar = solar.getLunar();
    var ec = lunar.getEightChar();
    // Sect 1: a birth in the late Zi hour (23:00-23:59) counts toward the next day's pillar,
    // the traditional zi-hour convention used by Korean manseoryeok apps.
    ec.setSect(1);

    var pillars = {
      year: makePillar('year', ec.getYear()),
      month: makePillar('month', ec.getMonth()),
      day: makePillar('day', ec.getDay()),
      hour: hasTime ? makePillar('hour', ec.getTime()) : null
    };

    var dayStem = pillars.day.stem;
    var tenGods = {
      year: tenGod(dayStem, pillars.year.stem),
      month: tenGod(dayStem, pillars.month.stem),
      day: null,
      hour: pillars.hour ? tenGod(dayStem, pillars.hour.stem) : null
    };

    // Five-element balance: heavenly stems weigh 1.0; branches weigh 1.0 spread across
    // their hidden stems (the month branch, the "season", weighs 1.5).
    var weights = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    ['year', 'month', 'day', 'hour'].forEach(function (key) {
      var p = pillars[key];
      if (!p) { return; }
      weights[elementOfStem(p.stem)] += 1.0;
      var bw = key === 'month' ? 1.5 : 1.0;
      p.hidden.forEach(function (h) {
        weights[h.element] += bw * h.weight;
      });
    });
    var total = 0;
    ELEMENT_ORDER.forEach(function (e) { total += weights[e]; });
    var percents = {};
    ELEMENT_ORDER.forEach(function (e) { percents[e] = total > 0 ? Math.round((weights[e] / total) * 1000) / 10 : 0; });

    var strongest = ELEMENT_ORDER[0];
    var weakest = ELEMENT_ORDER[0];
    ELEMENT_ORDER.forEach(function (e) {
      if (weights[e] > weights[strongest]) { strongest = e; }
      if (weights[e] < weights[weakest]) { weakest = e; }
    });

    var myElement = elementOfStem(dayStem);
    var producer = null;
    ELEMENT_ORDER.forEach(function (e) { if (PRODUCES[e] === myElement) { producer = e; } });
    var support = (weights[myElement] + weights[producer]) / total;
    var strength = support >= 0.62 ? 'Strong' : (support >= 0.48 ? 'Balanced' : 'Needing support');

    return {
      input: { year: y, month: m, day: d, hour: hasTime ? input.hour : null, minute: hasTime ? mm : null, hasTime: hasTime },
      lunar: {
        year: lunar.getYear(),
        month: lunar.getMonth(),
        day: lunar.getDay()
      },
      solarTerm: (function () {
        try {
          var prev = lunar.getPrevJieQi();
          if (!prev) { return null; }
          var s = prev.getSolar();
          return {
            name: prev.getName(),
            date: s.getYear() + '-' + pad2(s.getMonth()) + '-' + pad2(s.getDay()),
            time: pad2(s.getHour()) + ':' + pad2(s.getMinute())
          };
        } catch (e) { return null; }
      })(),
      pillars: pillars,
      dayMaster: stemInfo(dayStem),
      dayPillar: pillars.day.ganZhi,
      dayPillarRoman: STEM_META[pillars.day.stem].roman + '-' + BRANCH_META[pillars.day.branch].roman,
      tenGods: tenGods,
      elements: {
        weights: weights,
        percents: percents,
        order: ELEMENT_ORDER,
        strongest: strongest,
        weakest: weakest,
        dayMasterElement: myElement,
        support: Math.round(support * 1000) / 10,
        strength: strength
      }
    };
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  // Params for the year-vibe card (2027 = Ding-Wei / Fire Sheep), verified in tests.
  var YEAR_VIBE = {
    year: 2027,
    pillar: '丁未',
    roman: 'Ding-Wei',
    elementLine: 'Yin Fire over Earth (Sheep)',
    nickname: 'The Fire Sheep',
    tenure: 'Year of the Fire Sheep — the first since 1967, bringing the cycle back around in 2027.'
  };

  function getYearVibe(year) {
    var mid = computeChart({ year: year, month: 7, day: 1, hour: null, minute: null });
    return {
      year: year,
      pillar: mid.pillars.year.ganZhi,
      stem: mid.pillars.year.stem,
      branch: mid.pillars.year.branch,
      roman: STEM_META[mid.pillars.year.stem].roman + '-' + BRANCH_META[mid.pillars.year.branch].roman
    };
  }

  var api = {
    STEMS: STEMS,
    BRANCHES: BRANCHES,
    ELEMENT_ORDER: ELEMENT_ORDER,
    ELEMENT_META: ELEMENT_META,
    STEM_META: STEM_META,
    BRANCH_META: BRANCH_META,
    HIDDEN_STEMS: HIDDEN_STEMS,
    TEN_GODS: TEN_GODS,
    PRODUCES: PRODUCES,
    CONTROLS: CONTROLS,
    elementOfStem: elementOfStem,
    stemInfo: stemInfo,
    branchInfo: branchInfo,
    tenGod: tenGod,
    computeChart: computeChart,
    getYearVibe: getYearVibe,
    YEAR_VIBE: YEAR_VIBE
  };

  root.Saju = api;
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
})(typeof globalThis !== 'undefined' ? globalThis : this);
