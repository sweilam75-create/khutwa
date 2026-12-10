/* خطوة — وضع الطالب: «رحلة التقدم والتميز»
   رحلة تفاعلية تبدأ من مستوى التشخيص: خريطة مراحل، تدريبات تفاعلية بتعليمات صوتية،
   نجوم وشارات، وسجل إنجازات — وكل نتيجة تُحفظ تلقائيًا في ملف الطالب وقاعدة المهارات. */
(function () {
  'use strict';
  var K = window.KHUTWA;
  var esc = K.esc;

  /* ---------- الصوت (Web Speech API — مجاني، داخل المتصفح) ---------- */
  var VOICE = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    var vs = speechSynthesis.getVoices();
    for (var i = 0; i < vs.length; i++) if (/^ar/i.test(vs[i].lang)) { VOICE = vs[i]; break; }
  }
  if ('speechSynthesis' in window) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }
  function speak(t) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(t);
    u.lang = 'ar-SA';
    if (VOICE) u.voice = VOICE;
    u.rate = 0.85;
    speechSynthesis.speak(u);
  }

  var PRAISE = ['أحسنت!', 'رائع!', 'ممتاز!', 'برافو عليك!', 'عمل جميل!'];
  var RETRY = ['حاول مرة أخرى، أنت تستطيع!', 'قريب! ركّز وحاول مجددًا.'];

  /* ---------- بنك المحتوى ---------- */
  var LETTERS = ['أ', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'هـ', 'و', 'ي'];
  var LETTER_NAMES = { 'أ': 'ألف', 'ب': 'باء', 'ت': 'تاء', 'ث': 'ثاء', 'ج': 'جيم', 'ح': 'حاء', 'خ': 'خاء', 'د': 'دال', 'ذ': 'ذال', 'ر': 'راء', 'ز': 'زاي', 'س': 'سين', 'ش': 'شين', 'ص': 'صاد', 'ض': 'ضاد', 'ط': 'طاء', 'ظ': 'ظاء', 'ع': 'عين', 'غ': 'غين', 'ف': 'فاء', 'ق': 'قاف', 'ك': 'كاف', 'ل': 'لام', 'م': 'ميم', 'ن': 'نون', 'هـ': 'هاء', 'و': 'واو', 'ي': 'ياء' };
  var SYL = {
    fatha: ['بَ', 'تَ', 'سَ', 'مَ', 'لَ', 'نَ', 'دَ', 'رَ', 'كَ', 'حَ'],
    damma: ['بُ', 'تُ', 'سُ', 'مُ', 'لُ', 'نُ', 'دُ', 'رُ', 'كُ', 'حُ'],
    kasra: ['بِ', 'تِ', 'سِ', 'مِ', 'لِ', 'نِ', 'دِ', 'رِ', 'كِ', 'حِ']
  };
  var WORDS = ['بَاب', 'نَار', 'فِيل', 'قِطّ', 'كَلْب', 'سَمَك', 'حُوت', 'شَمْس', 'قَمَر', 'كِتَاب', 'قَلَم', 'مِفْتَاح', 'بَقَرَة', 'حِصَان', 'تُفَّاح', 'عُصْفُور', 'مَدْرَسَة', 'وَرْدَة', 'شَجَرَة', 'مَطَر'];
  var WORD_PARTS = {
    'بَاب': ['بَا', 'ب'], 'كِتَاب': ['كِ', 'تَا', 'ب'], 'قَلَم': ['قَ', 'لَم'], 'مِفْتَاح': ['مِفْ', 'تَاح'],
    'مَدْرَسَة': ['مَدْ', 'رَ', 'سَة'], 'عُصْفُور': ['عُصْ', 'فُو', 'ر'], 'تُفَّاح': ['تُ', 'فَّا', 'ح'],
    'شَجَرَة': ['شَ', 'جَ', 'رَة'], 'وَرْدَة': ['وَرْ', 'دَة'], 'حِصَان': ['حِ', 'صَا', 'ن']
  };
  var SENTENCES = [
    'ذَهَبَ الوَلَدُ إلى المَدْرَسَةِ', 'أُحِبُّ القِراءَةَ كُلَّ يَوْمٍ', 'الشَّمْسُ سَاطِعَةٌ في السَّمَاءِ',
    'تَلْعَبُ البِنْتُ في الحَدِيقَةِ', 'القِطُّ يَشْرَبُ الحَلِيبَ', 'زَرَعَ أَبِي شَجَرَةً صَغِيرَةً',
    'قَرَأَ أَحْمَدُ القِصَّةَ', 'المَطَرُ يَنْزِلُ غَزِيرًا'
  ];
  var PARAS = [
    { text: 'خَرَجَ سَعِيدٌ إلى الحَدِيقَةِ مَعَ كُرَتِهِ الجَدِيدَةِ. لَعِبَ مَعَ أَصْدِقَائِهِ وَقْتًا جَمِيلًا. ثُمَّ عَادَ إلى البَيْتِ سَعِيدًا.', targets: ['كُرَتِهِ', 'أَصْدِقَائِهِ', 'البَيْتِ', 'الحَدِيقَةِ'] },
    { text: 'تُحِبُّ رِيمَ القِرَاءَةَ. تَقْرَأُ قِصَّةً كُلَّ مَسَاءٍ قَبْلَ النَّوْمِ. تَفْرَحُ أُمُّهَا بِهَذِهِ العَادَةِ الجَمِيلَةِ.', targets: ['القِرَاءَةَ', 'قِصَّةً', 'النَّوْمِ', 'الجَمِيلَةِ'] },
    { text: 'زَرَعَ الفَلَّاحُ القَمْحَ في الحَقْلِ. سَقَاهُ بِالمَاءِ كُلَّ يَوْمٍ. وَعِنْدَ الحَصَادِ فَرِحَ بِالمَحْصُولِ الوَفِيرِ.', targets: ['القَمْحَ', 'المَاءِ', 'الحَصَادِ', 'الوَفِيرِ'] },
    { text: 'سَافَرَ خَالِدٌ مَعَ أَبِيهِ إلى البَحْرِ. سَبَحَ في المَاءِ وَلَعِبَ في الرِّمَالِ. وَجَمَعَ أَصْدَافًا جَمِيلَةً مِنَ الشَّاطِئِ.', targets: ['البَحْرِ', 'الرِّمَالِ', 'أَصْدَافًا', 'الشَّاطِئِ'] }
  ];
  var COMP = [
    { text: 'خَرَجَ عُمَرُ إلى السُّوقِ مَعَ أُمِّهِ، وَاشْتَرَى تُفَّاحًا أَحْمَرَ وَمَوْزًا أَصْفَرَ.', q: 'مَاذَا اشْتَرَى عُمَرُ؟', opts: ['تُفَّاحًا وَمَوْزًا', 'بُرْتُقَالًا وَعِنَبًا', 'خُبْزًا وَحَلِيبًا'], ans: 0 },
    { text: 'النَّحْلَةُ تَعْمَلُ نَشِيطَةً طَوَالَ النَّهَارِ، تَجْمَعُ الرَّحِيقَ مِنَ الأَزْهَارِ لِتَصْنَعَ العَسَلَ.', q: 'مَاذَا تَصْنَعُ النَّحْلَةُ مِنَ الرَّحِيقِ؟', opts: ['الحَلِيبَ', 'العَسَلَ', 'الخُبْزَ'], ans: 1 },
    { text: 'ذَهَبَتْ نُورَةُ إلى المَكْتَبَةِ وَاسْتَعَارَتْ كِتَابَيْنِ: كِتَابًا عَنِ الحَيَوَانَاتِ وَكِتَابًا عَنِ الفَضَاءِ.', q: 'كَمْ كِتَابًا اسْتَعَارَتْ نُورَةُ؟', opts: ['وَاحِدًا', 'ثَلَاثَةً', 'كِتَابَيْنِ'], ans: 2 },
    { text: 'يُسَاعِدُ سَامِي أَبَاهُ في البُسْتَانِ: يَسْقِي الزُّرُوعَ وَيَقْطِفُ الثِّمَارَ النَّاضِجَةَ.', q: 'أَيْنَ يُسَاعِدُ سَامِي أَبَاهُ؟', opts: ['في البُسْتَانِ', 'في السُّوقِ', 'في المَدْرَسَةِ'], ans: 0 }
  ];
  var SPELL = [
    { word: 'بَقَرَة', opts: ['بَقَرَة', 'بَقَرَت'], ans: 0 }, { word: 'مِفْتَاح', opts: ['مِفْتَاح', 'مِفْتَاحة'], ans: 0 },
    { word: 'شَمْس', opts: ['شَمْس', 'شَمَس'], ans: 0 }, { word: 'قَمَر', opts: ['قَمَر', 'قَمَرْ'], ans: 0 },
    { word: 'كِتَاب', opts: ['كِتَاب', 'كَتَاب'], ans: 0 }, { word: 'وَرْدَة', opts: ['وَرْدَة', 'وَرْدَت'], ans: 0 },
    { word: 'نَار', opts: ['نَار', 'نَأر'], ans: 0 }, { word: 'فِيل', opts: ['فِيل', 'فَيْل'], ans: 0 }
  ];

  /* ---------- أدوات ---------- */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sample(a, n) { return shuffle(a).slice(0, n); }
  function starsOf(k) {
    if (!k || !k.hits.length) return 0;
    var best = 0;
    k.hits.forEach(function (h) { var p = Math.round(100 * h.filter(Boolean).length / h.length); if (p > best) best = p; });
    return best >= 90 ? 3 : (best >= 60 ? 2 : 1);
  }
  function starStr(n) { return n >= 3 ? '⭐⭐⭐' : (n === 2 ? '⭐⭐' : (n === 1 ? '⭐' : '☆')); }

  function awardBadges(data, s) {
    if (!s.badges) s.badges = [];
    var has = {}; s.badges.forEach(function (b) { has[b.id] = 1; });
    var fresh = [];
    function give(id, name) { if (!has[id]) { s.badges.push({ id: id, name: name, date: K.today() }); has[id] = 1; fresh.push(name); } }
    if (s.tests && s.tests.some(function (t) { return t.kind === 'جلسة تدريب'; })) give('first_session', 'انطلاقتي الأولى');
    var mastered = Object.keys(s.skills).filter(function (k) { return s.skills[k].state === 2; });
    if (mastered.length) give('first_master', 'أول إتقان');
    if (mastered.length >= 10) give('ten_master', 'عشرة إتقانات');
    var STAGES = K.getStages();
    for (var g = 0; g < STAGES.length; g++) {
      var x = K.stageStats(s, g);
      if (x.mastered === x.total && x.total > 0) give('stage_' + g, 'نجم مرحلة: ' + STAGES[g].name);
    }
    if ((s.stars || 0) >= 50) give('stars50', 'جامع النجوم (٥٠)');
    if ((s.stars || 0) >= 100) give('stars100', 'بطل النجوم (١٠٠)');
    return fresh;
  }

  /* ---------- صفحة اختيار الطالب ---------- */
  window.pagePlayHome = function (app) {
    var data = K.load();
    var h = '<div class="p-top"><a href="#/" class="p-home">🏠</a><b>اختر اسمك يا بطل</b><span></span></div><div class="p-wrap">';
    K.allStudents(data).forEach(function (s) {
      var x = K.overallPct(s);
      h += '<a class="p-kid" href="#/play/' + s.id + '"><div class="p-avatar">🧒</div>' +
        '<div class="p-kidname">' + esc(s.name) + '</div>' +
        '<div class="p-kidmeta">⭐ ' + (s.stars || 0) + ' · ' + x + '%</div></a>';
    });
    h += '</div><p class="p-note">نسخة تجريبية — أسماء وهمية</p>';
    app.innerHTML = h;
    speak('أهلًا بك في رحلة التقدم والتميز! اختر اسمك يا بطل');
  };

  /* ---------- خريطة الرحلة ---------- */
  window.pagePlayMap = function (app, stId) {
    var data = K.load();
    var s = K.findStudent(data, stId);
    if (!s) { location.hash = '#/play'; return; }
    var STAGES = K.getStages();
    var cur = K.currentStage(s);
    var nx = K.nextSkill(s);

    var h = '<div class="p-top"><a href="#/play" class="p-home">🏠</a><b>' + esc(s.name) + '</b>' +
      '<span class="p-stars">⭐ ' + (s.stars || 0) + '</span></div><div class="p-wrap">';

    /* زر الخطوة التالية الكبير */
    h += '<div class="p-next">' +
      '<div class="p-nextlabel">خطوتك التالية</div>' +
      '<a class="p-bigbtn" href="#/play/' + s.id + '/act/' + nx.g + '/' + nx.i + '">' +
      '▶ ' + esc(STAGES[nx.g].skills[nx.i].name) + '</a>' +
      '<button class="p-sound" data-say="خطوتك التالية: ' + esc(STAGES[nx.g].skills[nx.i].name) + '">🔊 اسمع</button></div>';

    /* الخريطة */
    h += '<div class="p-map">';
    STAGES.forEach(function (st, g) {
      var x = K.stageStats(s, g);
      var done = x.mastered === x.total;
      var isCur = g === cur;
      var locked = g > cur;
      var open = g <= cur;
      h += '<details class="p-stage' + (done ? ' done' : '') + (isCur ? ' cur' : '') + (locked ? ' locked' : '') + '"' + (isCur ? ' open' : '') + '>' +
        '<summary><span class="p-node">' + (done ? '✓' : (locked ? '🔒' : (g + 1))) + '</span>' +
        '<span class="p-stagename">' + esc(st.name) + '</span>' +
        '<span class="p-stageprog">' + x.mastered + '/' + x.total + '</span></summary><div class="p-skills">';
      if (!open) h += '<p class="p-note">أتقن المرحلة السابقة لتفتح هذه المرحلة.</p>';
      else st.skills.forEach(function (sk, i) {
        var k = s.skills[sk.id];
        var st3 = starsOf(k);
        var state = k ? k.state : 0;
        var icon = state === 2 ? '✅' : (state === 1 ? '🎯' : (state === 3 ? '🔁' : '⚪'));
        h += '<a class="p-skill" href="#/play/' + s.id + '/act/' + g + '/' + i + '">' +
          '<span>' + icon + ' ' + esc(sk.name) + '</span><span class="p-starsmini">' + starStr(st3) + '</span></a>';
      });
      h += '</div></details>';
    });
    h += '</div>';

    /* الشارات */
    h += '<div class="p-badges"><h3>شاراتي 🏅</h3>';
    if (!s.badges || !s.badges.length) h += '<p class="p-note">اجمع نجومًا وأتقن مهارات لتفوز بالشارات!</p>';
    else h += s.badges.map(function (b) { return '<span class="p-badge">🏅 ' + esc(b.name) + '</span>'; }).join('');
    h += '</div>';

    /* سجل الإنجازات */
    h += '<div class="p-badges"><h3>سجل إنجازاتي 📜</h3><ul class="clean">';
    var wins = s.log.filter(function (e) { return e.type === 'إتقان' || e.type === 'تشخيص'; }).slice(-8).reverse();
    if (!wins.length) h += '<li class="p-note">إنجازاتك القادمة تُسجَّل هنا.</li>';
    wins.forEach(function (e) { h += '<li><span class="badge">' + esc(e.date) + '</span> ' + esc(e.note) + '</li>'; });
    h += '</ul></div></div>';

    app.innerHTML = h;
    app.querySelectorAll('[data-say]').forEach(function (b) { b.onclick = function () { speak(b.getAttribute('data-say')); }; });
    speak('هذه خريطة رحلتك يا ' + s.name.split(' ')[0] + '. اضغط خطوتك التالية لتبدأ اللعب!');
  };

  /* ---------- محرك الأنشطة ---------- */
  function buildActivity(g, skillName) {
    var rounds = [];
    if (g <= 2) {
      /* اسمع واختر الحرف */
      sample(LETTERS, 5).forEach(function (L) {
        var opts = shuffle([L].concat(sample(LETTERS.filter(function (x) { return x !== L; }), 3)));
        rounds.push({ type: 'pick', say: 'أين حرف ' + LETTER_NAMES[L] + '؟', big: '', opts: opts, ans: opts.indexOf(L), cls: 'p-letters' });
      });
      return { title: 'اسمع واختر الحرف الصحيح', intro: 'سأسمّي حرفًا، واختره من البطاقات!', rounds: rounds };
    }
    if (g === 3) {
      /* الحركات */
      var kinds = ['fatha', 'damma', 'kasra'];
      for (var r = 0; r < 5; r++) {
        var kd = kinds[r % 3];
        var syl = sample(SYL[kd], 1)[0];
        var L = syl.charAt(0);
        var opts = shuffle([L + 'َ', L + 'ُ', L + 'ِ']);
        rounds.push({ type: 'pick', say: 'أين ' + syl + '؟', big: '', opts: opts, ans: opts.indexOf(syl), cls: 'p-letters' });
      }
      return { title: 'اسمع المقطع واختره', intro: 'سأقرأ مقطعًا بالحركة، اختره من البطاقات!', rounds: rounds };
    }
    if (g <= 7) {
      /* ركّب الكلمة من مقاطعها */
      var ws = sample(Object.keys(WORD_PARTS), 3);
      ws.forEach(function (w) {
        rounds.push({ type: 'arrange', say: 'ركّب كلمة ' + w, word: w, parts: shuffle(WORD_PARTS[w]) });
      });
      var lw = sample(WORDS, 2);
      lw.forEach(function (w) {
        var others = sample(WORDS.filter(function (x) { return x !== w; }), 2);
        var opts = shuffle([w].concat(others));
        rounds.push({ type: 'pick', say: 'أين كلمة ' + w + '؟', big: '', opts: opts, ans: opts.indexOf(w), cls: 'p-words' });
      });
      return { title: 'ركّب المقاطع واقرأ الكلمات', intro: 'ركّب الكلمة من مقاطعها بالترتيب، ثم اسمع واختر!', rounds: shuffle(rounds) };
    }
    if (g === 8) {
      /* ركّب الجملة */
      sample(SENTENCES, 4).forEach(function (sen) {
        var parts = sen.split(' ');
        rounds.push({ type: 'arrange', say: 'ركّب الجملة: ' + sen, word: sen, parts: shuffle(parts) });
      });
      return { title: 'ركّب الجملة من كلماتها', intro: 'اضغط الكلمات بالترتيب الصحيح لبناء الجملة!', rounds: rounds };
    }
    if (g === 9) {
      /* اقرأ الفقرة والتقط الكلمة */
      sample(PARAS, 2).forEach(function (p) {
        sample(p.targets, 2).forEach(function (t) {
          rounds.push({ type: 'find', say: 'اقرأ الفقرة، ثم اضغط كلمة ' + t, text: p.text, target: t });
        });
      });
      return { title: 'اقرأ الفقرة والتقط الكلمة', intro: 'اقرأ الفقرة بصوت عالٍ، ثم اضغط الكلمة التي تسمعها!', rounds: rounds };
    }
    if (g === 10) {
      /* فهم قرائي */
      sample(COMP, 3).forEach(function (c) {
        rounds.push({ type: 'pick', say: c.text + ' — ' + c.q, big: c.text, opts: c.opts, ans: c.ans, cls: 'p-words' });
      });
      return { title: 'اقرأ وأجب', intro: 'اقرأ النص ثم أجب عن السؤال!', rounds: rounds };
    }
    if (g === 11) {
      /* تعبير: ركّب إجابة */
      sample(SENTENCES, 3).forEach(function (sen) {
        rounds.push({ type: 'arrange', say: 'عبّر بجملة مرتبة: ' + sen, word: sen, parts: shuffle(sen.split(' ')) });
      });
      return { title: 'عبّر بجمل مرتبة', intro: 'رتّب الكلمات لتصنع جملة جميلة!', rounds: rounds };
    }
    /* الإملاء */
    sample(SPELL, 5).forEach(function (sp) {
      var opts = shuffle(sp.opts);
      rounds.push({ type: 'pick', say: 'اختر الكتابة الصحيحة لكلمة ' + sp.word, big: '', opts: opts, ans: opts.indexOf(sp.word), cls: 'p-words' });
    });
    return { title: 'اختر الكتابة الصحيحة', intro: 'اسمع الكلمة واختر كتابتها الصحيحة!', rounds: rounds };
  }

  window.pagePlayAct = function (app, stId, g, i) {
    var data = K.load();
    var s = K.findStudent(data, stId);
    if (!s) { location.hash = '#/play'; return; }
    g = +g; i = +i;
    var STAGES = K.getStages();
    var sk = STAGES[g].skills[i];
    var act = buildActivity(g, sk.name);
    var round = 0, results = [], picked = [];

    function render() {
      if (round >= act.rounds.length) return finish();
      var R = act.rounds[round];
      picked = [];
      var h = '<div class="p-top"><a href="#/play/' + s.id + '" class="p-home">🗺️</a><b>' + esc(act.title) + '</b>' +
        '<span class="p-stars">' + (round + 1) + '/' + act.rounds.length + '</span></div><div class="p-wrap">';
      h += '<div class="p-qcard">' +
        '<button class="p-sound big" id="sayBtn">🔊 اسمع التعليمة</button>';
      if (R.big) h += '<div class="p-bigtext">' + esc(R.big) + '</div>';
      if (R.type === 'arrange') {
        h += '<div class="p-build" id="buildZone"><span class="p-note">اضغط الأجزاء بالترتيب هنا ↓</span></div>' +
          '<div class="p-opts" id="optZone">' +
          R.parts.map(function (p, x) { return '<button class="p-opt p-part" data-x="' + x + '">' + esc(p) + '</button>'; }).join('') + '</div>' +
          '<button class="p-opt p-clear" id="clearBtn">🗑️ من جديد</button>';
      } else if (R.type === 'find') {
        var words = R.text.split(' ');
        h += '<div class="p-bigtext p-para">' + words.map(function (w) { var c = w.replace(/[.،؛!؟]+$/, ''); return '<button class="p-word" data-w="' + esc(c) + '">' + esc(w) + '</button>'; }).join(' ') + '</div>';
      } else {
        h += '<div class="p-opts ' + (R.cls || '') + '" id="optZone">' +
          R.opts.map(function (o, x) { return '<button class="p-opt" data-x="' + x + '">' + esc(o) + '</button>'; }).join('') + '</div>';
      }
      h += '<div class="p-feedback" id="fb"></div></div></div>';
      app.innerHTML = h;
      app.querySelector('#sayBtn').onclick = function () { speak(R.say); };
      speak(R.say);

      if (R.type === 'arrange') {
        app.querySelectorAll('.p-part').forEach(function (b) {
          b.onclick = function () {
            if (b.disabled) return;
            b.disabled = true; b.classList.add('used');
            picked.push(R.parts[+b.getAttribute('data-x')]);
            speak(R.parts[+b.getAttribute('data-x')]);
            var z = app.querySelector('#buildZone');
            z.innerHTML = picked.map(function (p) { return '<span class="p-chip">' + esc(p) + '</span>'; }).join('');
            if (picked.length === R.parts.length) {
              var ok = picked.join(R.word.indexOf(' ') >= 0 ? ' ' : '') === R.word;
              answer(ok, R.word);
            }
          };
        });
        app.querySelector('#clearBtn').onclick = function () { render(); };
      } else if (R.type === 'find') {
        app.querySelectorAll('.p-word').forEach(function (b) {
          b.onclick = function () {
            var w = b.getAttribute('data-w');
            answer(w === R.target, R.target);
            if (w === R.target) b.classList.add('hit');
          };
        });
      } else {
        app.querySelectorAll('.p-opt').forEach(function (b) {
          b.onclick = function () {
            var x = +b.getAttribute('data-x');
            app.querySelectorAll('.p-opt').forEach(function (o) { o.disabled = true; });
            if (x === R.ans) b.classList.add('hit'); else { b.classList.add('miss'); app.querySelectorAll('.p-opt')[R.ans].classList.add('hit'); }
            answer(x === R.ans, R.opts[R.ans]);
          };
        });
      }
    }

    function answer(ok, right) {
      results.push(!!ok);
      var fb = app.querySelector('#fb');
      var msg = ok ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : RETRY[Math.floor(Math.random() * RETRY.length)];
      fb.innerHTML = '<div class="p-fb ' + (ok ? 'ok' : 'no') + '">' + (ok ? '🌟 ' + msg : '💪 ' + msg + (right ? ' الصحيح: <b>' + esc(right) + '</b>' : '')) + '</div>';
      speak(ok ? msg : (msg + (right ? ' الإجابة الصحيحة: ' + right : '')));
      setTimeout(function () { round++; render(); }, 1700);
    }

    function finish() {
      var score = Math.round(100 * results.filter(Boolean).length / results.length);
      var earned = score >= 90 ? 3 : (score >= 60 ? 2 : (score > 0 ? 1 : 0));
      var st = K.recordSession(data, s, g, i, results);
      s.stars = (s.stars || 0) + earned;
      var newBadges = awardBadges(data, s);
      K.save(data);
      K.schedulePublish(data);
      var msg = st === 2 ? 'أتقنتَ المهارة! أنت بطل!' : (earned >= 2 ? 'تقدم رائع! واصل!' : 'محاولة طيبة! التدريب يصنع الأبطال!');
      var h = '<div class="p-top"><a href="#/play/' + s.id + '" class="p-home">🗺️</a><b>النتيجة</b><span></span></div><div class="p-wrap">' +
        '<div class="p-qcard p-result">' +
        '<div class="p-bigstars">' + starStr(earned) + '</div>' +
        '<div class="p-scoreline">' + score + '%</div>' +
        '<div class="p-skillname">' + esc(sk.name) + '</div>' +
        (st === 2 ? '<div class="p-mastered">🏆 أتقنتَ هذه المهارة!</div>' : '') +
        newBadges.map(function (b) { return '<div class="p-newbadge">🏅 شارة جديدة: ' + esc(b) + '</div>'; }).join('') +
        '<div style="display:flex;gap:8px;flex-direction:column;margin-top:10px">' +
        '<a class="p-bigbtn" href="#/play/' + s.id + '/act/' + g + '/' + i + '">🔁 العب مرة أخرى</a>' +
        '<a class="p-bigbtn p-nextbtn" href="#/play/' + s.id + '">🗺️ عودة للخريطة</a>' +
        '</div></div></div>';
      app.innerHTML = h;
      speak(msg + (newBadges.length ? ' وحصلتَ على شارة جديدة!' : ''));
    }

    /* بطاقة افتتاحية */
    app.innerHTML = '<div class="p-top"><a href="#/play/' + s.id + '" class="p-home">🗺️</a><b>' + esc(sk.name) + '</b><span></span></div><div class="p-wrap">' +
      '<div class="p-qcard p-result">' +
      '<div class="p-skillname" style="font-size:24px">' + esc(act.title) + '</div>' +
      '<p class="p-note" style="font-size:18px">' + esc(act.intro) + '</p>' +
      '<p class="p-note">' + esc(STAGES[g].name) + ' · ' + act.rounds.length + ' جولات</p>' +
      '<button class="p-bigbtn" id="startBtn">▶ ابدأ اللعب</button></div></div>';
    app.querySelector('#startBtn').onclick = function () { render(); };
    speak(sk.name + '. ' + act.intro);
  };
})();

/* تحميل لاحق لـ app2.js: أعد توجيه المسار إن كنا داخل وضع الطالب */
if (location.hash.indexOf('#/play') === 0) window.dispatchEvent(new Event('hashchange'));
