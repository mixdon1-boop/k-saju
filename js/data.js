/*
 * FablePocket K-Saju — editorial content
 *  - dayMasters: plain-English archetypes for the 10 Heavenly Stems (Day Master) + 2027 Fire Sheep forecast
 *  - idols: K-pop idols whose solar birth dates are listed on official artist profiles.
 *           Day Master / Day Pillar for each idol is computed at runtime from those dates with the
 *           same solar-term engine (js/saju.js) — never hard-coded.
 */
var KSAJU_DATA = {
  dayMasters: {
    '甲': {
      roman: 'Jia', element: 'wood', polarity: 'Yang',
      title: 'The Towering Tree',
      emoji: '🌲',
      mbtiVibe: 'ENFJ',
      tagline: 'Born to grow upward — and to bring everyone up with you.',
      summary: 'Jia is yang wood: the tall tree that breaks through the canopy. You are wired for growth, leadership and long games. People instinctively follow your direction, even when you are quietly unsure yourself.',
      strengths: ['Natural leadership that feels effortless', 'Big-picture vision and long-term patience', 'Dependable — you finish what you start'],
      love: 'Protective and steady. You show love by building a future together and showing up when it counts. You need a partner who respects your ambition and reminds you to slow down.',
      watchOut: 'A stubborn "my way" streak, and forgetting the small soft moments while chasing the big plan.',
      chemistry: 'Same 甲 tree energy: you hype each other’s ambitions. Just don’t turn every plan into a leadership contest.',
      year2027: {
        tenGod: 'Hurting Officer', hanja: '傷官', theme: 'Creative Spotlight',
        headline: 'Your voice turns up to eleven.',
        body: '2027’s 丁 Fire meets your 甲 Wood as your Hurting Officer — the star of self-expression, bold ideas and speaking your truth. It is a brilliant year for launching creative work, posting more, and being seen. Just don’t argue with the boss for sport.',
        do: 'Launch the side project, publish your work, say the thing.',
        skip: 'Winning arguments at the cost of your reputation.'
      }
    },
    '乙': {
      roman: 'Yi', element: 'wood', polarity: 'Yin',
      title: 'The Wildflower Vine',
      emoji: '🌿',
      mbtiVibe: 'INFP',
      tagline: 'Soft on the outside, unstoppable in how you adapt.',
      summary: 'Yi is yin wood: the vine, the wildflower, the plant that grows through stone. You read a room in seconds and reshape yourself to survive — then bloom in colours nobody expected.',
      strengths: ['Adaptable, graceful under pressure', 'Charm and emotional intelligence', 'Quiet, relentless resilience'],
      love: 'Attentive, romantic and fluent in the language between the lines. You need security and tenderness — and you give it back tenfold.',
      watchOut: 'People-pleasing, and bending so far that you forget where your own edges are.',
      chemistry: 'Same 乙 vine energy: you two understand each other without words. Remember to say the hard things out loud.',
      year2027: {
        tenGod: 'Eating God', hanja: '食神', theme: 'Soft Life & Flow',
        headline: 'A year that tastes as good as it feels.',
        body: '2027’s 丁 Fire is your Eating God — the ten god of enjoyment, creative flow and effortless talent. Good food, good company and creative work all go well. Your skill starts to pay simply because you enjoy what you make.',
        do: 'Create for pleasure, eat well, rest without guilt.',
        skip: 'Cozying so deep into the comfort zone that you never leave it.'
      }
    },
    '丙': {
      roman: 'Bing', element: 'fire', polarity: 'Yang',
      title: 'The Sun',
      emoji: '☀️',
      mbtiVibe: 'ENFP',
      tagline: 'You don’t walk into a room — you light it.',
      summary: 'Bing is yang fire: the sun itself. Warm, generous, expressive and impossible to miss. You give energy to everyone around you and expect life to be as bright as you are.',
      strengths: ['Charisma and warmth that draw people in', 'Generous, generous-hearted, optimistic', 'Courage to start things out of nothing'],
      love: 'All-in romantic. You love loudly — big gestures, thoughtful surprises, planning memories. You need someone who admires you and can match your pace.',
      watchOut: 'Burning white-hot one day and running on fumes the next; impatience with people who move slower than you.',
      chemistry: 'Same 丙 sun energy: pure chaotic sunshine together. Pace yourselves and share the spotlight.',
      year2027: {
        tenGod: 'Rob Wealth', hanja: '劫財', theme: 'Social Surge',
        headline: 'High-energy year — friends, rivals and bold moves.',
        body: '2027’s 丁 Fire meets your 丙 Fire as your Rob Wealth star: a social, competitive year when collaborations and friendly rivalry push you forward. Your network gets louder and luckier — so does your spending.',
        do: 'Team up, network, accept the friendly challenge.',
        skip: 'Lending money carelessly or chasing every shiny thing at once.'
      }
    },
    '丁': {
      roman: 'Ding', element: 'fire', polarity: 'Yin',
      title: 'The Candlelight',
      emoji: '🕯️',
      mbtiVibe: 'INFJ',
      tagline: 'Quiet glow, deep warmth, a whole universe inside.',
      summary: 'Ding is yin fire: the candle, the star, the light in a dark room. You feel everything deeply and notice what nobody else does. Your strength is subtle — intuition, taste and loyalty that lasts.',
      strengths: ['Intuition that borders on radar', 'Deep empathy and emotional precision', 'Creative focus and quiet loyalty'],
      love: 'Deeply devoted and quietly romantic. You remember tiny details and read your partner’s mood instantly. You need emotional safety and honesty.',
      watchOut: 'Late-night overthinking and keeping hurt feelings in the dark until they grow.',
      chemistry: 'Same 丁 candle energy: you read each other’s moods instantly. Keep a safe space where feelings can be said out loud.',
      year2027: {
        tenGod: 'Friend', hanja: '比肩', theme: 'Finding Your People',
        headline: 'A year that hands the microphone back to you.',
        body: '2027’s 丁 Fire is your Friend star — the ten god of self-reliance, identity and allies who simply get it. It is a year to trust your own voice, start your solo thing, and let the right people find you.',
        do: 'Back yourself, start the solo project, find your crew.',
        skip: 'Comparing your timeline with everyone else’s.'
      }
    },
    '戊': {
      roman: 'Wu', element: 'earth', polarity: 'Yang',
      title: 'The Mountain',
      emoji: '⛰️',
      mbtiVibe: 'ISTJ',
      tagline: 'The person everyone leans on — and secretly needs a rest.',
      summary: 'Wu is yang earth: the mountain. Calm, patient, unshakable. You are the anchor in every group chat and every family plan, and you prove your care with actions instead of words.',
      strengths: ['Reliability people build their plans around', 'Calm, steady decision-making', 'Generosity and long-term loyalty'],
      love: 'Slow to open up, loyal for life. You show love by protecting, providing and remembering. You need someone who gives you room to be soft too.',
      watchOut: 'Stubbornness, and bottling feelings until they become a landslide.',
      chemistry: 'Same 戊 mountain energy: the most stable duo on the roster. Make sure someone takes care of you too.',
      year2027: {
        tenGod: 'Direct Resource', hanja: '正印', theme: 'Mentors & Credentials',
        headline: 'The year that gives you back what you’ve given.',
        body: '2027’s 丁 Fire fuels your 戊 Earth as your Direct Resource — the star of mentors, study, credentials and receiving care. Great for going back to learn something, getting certified, or letting people help you for once.',
        do: 'Invest in a course, earn the certificate, accept support.',
        skip: 'Letting other people do your thinking for you.'
      }
    },
    '己': {
      roman: 'Ji', element: 'earth', polarity: 'Yin',
      title: 'The Garden',
      emoji: '🌱',
      mbtiVibe: 'ISFJ',
      tagline: 'Warm soil where everything else gets to grow.',
      summary: 'Ji is yin earth: the fertile garden. Nurturing, thoughtful, practical and quietly ambitious. You harmonise the people around you without anyone noticing how much work you did.',
      strengths: ['Natural caretaker and peacekeeper', 'Practical attention to detail', 'Patient, thoughtful and trustworthy'],
      love: 'Caring and accommodating; you love by making a home and remembering every small preference. You need someone who cares for the caretaker.',
      watchOut: 'Worrying in circles, and giving so much that your own needs drop off the list.',
      chemistry: 'Same 己 garden energy: cozy, caring and safe together. Make sure the care flows both ways.',
      year2027: {
        tenGod: 'Indirect Resource', hanja: '偏印', theme: 'Inner Radar',
        headline: 'Your intuition gets loud — in a good way.',
        body: '2027’s 丁 Fire warms your 己 Earth as your Indirect Resource: a year of intuition, unusual study and deep dives into niche hobbies. Ideas arrive from nowhere and turn out right, if you write them down.',
        do: 'Study something odd, trust your gut, create in private.',
        skip: 'Isolating when you feel overwhelmed — call someone.'
      }
    },
    '庚': {
      roman: 'Geng', element: 'metal', polarity: 'Yang',
      title: 'The Sword',
      emoji: '⚔️',
      mbtiVibe: 'ESTJ',
      tagline: 'Sharp values, clean decisions, zero fluff.',
      summary: 'Geng is yang metal: the blade. Decisive, principled and fearless. You cut through nonsense, defend the people you love, and expect everyone to say what they mean.',
      strengths: ['Decisiveness under pressure', 'Strong integrity and fairness', 'Bold courage to make the first move'],
      love: 'Direct, protective and loyal. You show love through action — fixing, planning, defending. You need someone who values straight talk and doesn’t play games.',
      watchOut: 'A sharp tongue and a pride that refuses to apologise first.',
      chemistry: 'Same 庚 sword energy: instant respect. Just don’t turn every disagreement into a duel.',
      year2027: {
        tenGod: 'Direct Officer', hanja: '正官', theme: 'Career & Reputation',
        headline: 'The year your name gets put on bigger things.',
        body: '2027’s 丁 Fire forges your 庚 Metal as your Direct Officer — the star of career, responsibility and reputation. Promotions, official roles and big commitments are favoured. Pressure comes with the territory; structure is your friend.',
        do: 'Step into the official role, build your name, commit.',
        skip: 'Overworking to prove you deserve it.'
      }
    },
    '辛': {
      roman: 'Xin', element: 'metal', polarity: 'Yin',
      title: 'The Jewel',
      emoji: '💎',
      mbtiVibe: 'INTJ',
      tagline: 'Refined, particular, and impossible to ignore.',
      summary: 'Xin is yin metal: the jewel. Polished, tasteful, precise. You notice the detail everyone missed, hold yourself to a high standard, and shine brightest in small, curated spaces.',
      strengths: ['Aesthetic taste and razor-sharp precision', 'Insightful, discerning mind', 'Understated charisma that lasts'],
      love: 'Selective and quietly romantic. You show love with thoughtful, perfectly chosen gestures and want to be appreciated for the details. High standards — for yourself first.',
      watchOut: 'Perfectionism, and taking criticism far harder than you let on.',
      chemistry: 'Same 辛 jewel energy: a refined-taste twin. Polish each other up — not each other’s flaws.',
      year2027: {
        tenGod: 'Seven Killings', hanja: '七殺', theme: 'High-Stakes Growth',
        headline: 'Challenging, thrilling, and it makes you formidable.',
        body: '2027’s 丁 Fire refines your 辛 Metal as your Seven Killings star — pressure that turns into power. Big opportunities with high stakes are on the table. Say yes to the bold thing, and build a real way to decompress.',
        do: 'Say yes to the ambitious opportunity.',
        skip: 'Carrying all the stress inside with no outlet.'
      }
    },
    '壬': {
      roman: 'Ren', element: 'water', polarity: 'Yang',
      title: 'The Ocean',
      emoji: '🌊',
      mbtiVibe: 'ENTP',
      tagline: 'Big dreams, deep tides — impossible to box.',
      summary: 'Ren is yang water: the ocean. Vast, adaptable, adventurous and full of ideas. You flow around obstacles, think in big moves, and energise every room with possibility.',
      strengths: ['Big-picture vision and adaptability', 'Social courage and quick wit', 'Generous, open-minded energy'],
      love: 'Fun, generous and exciting to be around. You need a partner who respects your freedom and joins the adventure — and someone who can anchor you when the tides turn.',
      watchOut: 'Restlessness, over-committing to everything, and emotional tides that knock you off course.',
      chemistry: 'Same 壬 ocean energy: an adventure every day. Plan the future too, not just the next trip.',
      year2027: {
        tenGod: 'Direct Wealth', hanja: '正財', theme: 'Steady Wins',
        headline: 'A grounded year for money, results and real commitment.',
        body: '2027’s 丁 Fire meets your 壬 Water as your Direct Wealth star — steady income, tangible results and grown-up commitments. Less chasing, more building. Savings and serious steps forward are rewarded.',
        do: 'Save consistently, formalise the plan, commit.',
        skip: 'Chasing quick flips while the steady path pays off.'
      }
    },
    '癸': {
      roman: 'Gui', element: 'water', polarity: 'Yin',
      title: 'The Morning Dew',
      emoji: '💧',
      mbtiVibe: 'INFP',
      tagline: 'Soft rain that somehow reaches everywhere.',
      summary: 'Gui is yin water: rain, mist, morning dew. Gentle, intuitive and imaginative. You absorb the mood of a room and quietly water everything around you until it grows.',
      strengths: ['Deep empathy and imagination', 'Intuition that reads people accurately', 'Gentle persistence — you wear mountains down'],
      love: 'Soulful, attentive and a little dreamy. You love with imagination and small daily care, and you feel your partner’s mood like weather.',
      watchOut: 'Overthinking, and daydreaming instead of deciding.',
      chemistry: 'Same 癸 dew energy: deep, gentle empathy. Remember to resurface into the real world together.',
      year2027: {
        tenGod: 'Indirect Wealth', hanja: '偏財', theme: 'Lucky Detours',
        headline: 'A playful year with surprise pockets of luck.',
        body: '2027’s 丁 Fire sparkles on your 癸 Water as your Indirect Wealth star — windfalls, side income, spontaneous trips and social luck. Say yes to the fun detour, then check your cart before checking out.',
        do: 'Explore a side hustle, take the invitation.',
        skip: 'Impulse spending you’ll regret by next week.'
      }
    }
  },

  // K-pop idols: stage names, group and solar birth dates exactly as listed on official artist profiles
  // (see sources below). Birth times are not public. No photos, logos or portraits are used.
  idols: [
    { name: 'RM', group: 'BTS', birth: '1994-09-12' },
    { name: 'Jin', group: 'BTS', birth: '1992-12-04' },
    { name: 'SUGA', group: 'BTS', birth: '1993-03-09' },
    { name: 'j-hope', group: 'BTS', birth: '1994-02-18' },
    { name: 'Jimin', group: 'BTS', birth: '1995-10-13' },
    { name: 'V', group: 'BTS', birth: '1995-12-30' },
    { name: 'Jung Kook', group: 'BTS', birth: '1997-09-01' },

    { name: 'Jisoo', group: 'BLACKPINK', birth: '1995-01-03' },
    { name: 'Jennie', group: 'BLACKPINK', birth: '1996-01-16' },
    { name: 'Rosé', group: 'BLACKPINK', birth: '1997-02-11' },
    { name: 'Lisa', group: 'BLACKPINK', birth: '1997-03-27' },

    { name: 'Bang Chan', group: 'Stray Kids', birth: '1997-10-03' },
    { name: 'Hyunjin', group: 'Stray Kids', birth: '2000-03-20' },
    { name: 'Felix', group: 'Stray Kids', birth: '2000-09-15' },
    { name: 'Seungmin', group: 'Stray Kids', birth: '2000-09-22' },

    { name: 'Nayeon', group: 'TWICE', birth: '1995-09-22' },
    { name: 'Momo', group: 'TWICE', birth: '1996-11-09' },
    { name: 'Sana', group: 'TWICE', birth: '1996-12-29' },
    { name: 'Tzuyu', group: 'TWICE', birth: '1999-06-14' },

    { name: 'S.Coups', group: 'SEVENTEEN', birth: '1995-08-08' },
    { name: 'Hoshi', group: 'SEVENTEEN', birth: '1996-06-15' },
    { name: 'Woozi', group: 'SEVENTEEN', birth: '1996-11-22' },

    { name: 'Karina', group: 'aespa', birth: '2000-04-11' },
    { name: 'Winter', group: 'aespa', birth: '2001-01-01' },
    { name: 'Ningning', group: 'aespa', birth: '2002-10-23' },

    { name: 'Yujin', group: 'IVE', birth: '2003-09-01' },
    { name: 'Rei', group: 'IVE', birth: '2004-02-03' },
    { name: 'Wonyoung', group: 'IVE', birth: '2004-08-31' },

    { name: 'Sakura', group: 'LE SSERAFIM', birth: '1998-03-19' },
    { name: 'Kim Chaewon', group: 'LE SSERAFIM', birth: '2000-08-01' },
    { name: 'Huh Yunjin', group: 'LE SSERAFIM', birth: '2001-10-08' },

    { name: 'Soobin', group: 'TXT', birth: '2000-12-05' },
    { name: 'Yeonjun', group: 'TXT', birth: '1999-09-13' },
    { name: 'Taehyun', group: 'TXT', birth: '2002-02-05' },

    { name: 'Sunghoon', group: 'ENHYPEN', birth: '2002-12-08' },
    { name: 'Jungwon', group: 'ENHYPEN', birth: '2004-02-09' },
    { name: 'Ni-ki', group: 'ENHYPEN', birth: '2005-12-09' },

    { name: 'Minji', group: 'NewJeans', birth: '2004-05-07' },
    { name: 'Hanni', group: 'NewJeans', birth: '2004-10-06' },
    { name: 'Hyein', group: 'NewJeans', birth: '2008-04-21' }
  ],

  sources: [
    'BTS — bighitmusic.com/bts/profile',
    'TOMORROW X TOGETHER — bighitmusic.com/txt/profile',
    'BLACKPINK — ygfamily.com/en/artists/blackpink/profile',
    'Stray Kids — straykids.jype.com/profile',
    'TWICE — twice.jype.com/profile',
    'SEVENTEEN — seventeen-17.jp/pages/profile (PLEDIS official)',
    'aespa — aespa-official.jp (SM official)',
    'IVE — ive-official.com/profile',
    'LE SSERAFIM — le-sserafim.jp/profile',
    'ENHYPEN — beliftlab.com/artist/profile/ENHYPEN',
    'NewJeans — NewJeans profile (KBS World / ADOR)'
  ]
};
