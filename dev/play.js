/* خطوة — وضع الطالب: «رحلة التقدم والتميز»
   رحلة تفاعلية تبدأ من مستوى التشخيص: خريطة مراحل، تدريبات تفاعلية بتعليمات صوتية،
   نجوم وشارات، وسجل إنجازات — وكل نتيجة تُحفظ تلقائيًا في ملف الطالب وقاعدة المهارات. */
(function () {
  'use strict';
  var K = window.KHUTWA;
  var esc = K.esc;

  /* ---------- الصوت: تسجيلات صوت المعلم أولًا، ونطق المتصفح احتياطًا ---------- */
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
  /* نطق المتصفح: سبب القطع المعروف في كروم/أندرويد/آيفون أن الكائن يُجمَع من الذاكرة قبل أن ينتهي،
     وأن cancel() يتبعها speak() مباشرة فتُبتلع بداية الكلام، وأن النص الطويل يُقطع بعد ~15 ثانية.
     العلاج: نحتفظ بمرجع للكائنات، نؤخر النطق قليلًا بعد الإلغاء، ونقسم النص إلى مقاطع قصيرة. */
  var ttsRefs = [], ttsTimer = null, ttsKeep = null;
  function ttsChunks(t) {
    var parts = String(t).split(/(?<=[.!؟?،:؛])\s+|\s+—\s+/).filter(Boolean), out = [], cur = '';
    parts.forEach(function (p) {
      if ((cur + ' ' + p).length > 70 && cur) { out.push(cur); cur = p; } else cur = cur ? cur + ' ' + p : p;
    });
    if (cur) out.push(cur);
    return out;
  }
  function tts(t) {
    if (!('speechSynthesis' in window)) return;
    clearTimeout(ttsTimer); clearInterval(ttsKeep);
    speechSynthesis.cancel();
    ttsRefs = [];
    ttsTimer = setTimeout(function () {
      ttsChunks(t).forEach(function (c) {
        var u = new SpeechSynthesisUtterance(c);
        u.lang = 'ar-SA';
        if (VOICE) u.voice = VOICE;
        u.rate = 0.85;
        ttsRefs.push(u);
        speechSynthesis.speak(u);
      });
      ttsKeep = setInterval(function () {
        if (!speechSynthesis.speaking && !speechSynthesis.pending) { clearInterval(ttsKeep); ttsRefs = []; }
        else if (speechSynthesis.paused) speechSynthesis.resume();
      }, 2000);
    }, 120);
  }
  /* بنية التسجيلات: audio/manifest.json = { "files": { "<معرّف العبارة>": "<اسم الملف>" } }
     كل عبارة لها معرّف ثابت (انظر قائمة التسجيل). إن توفرت تسجيلات كل أجزاء العبارة تُشغَّل بالتتابع،
     وإلا يُنطق النص كاملًا بصوت المتصفح. */
  var AUDIO = { files: {}, ready: false };
  var ID_BY_TEXT = {};
  var playToken = 0, curAudio = null;
  function loadManifest() {
    try {
      fetch('audio/manifest.json?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : { files: {} }; })
        .then(function (m) { AUDIO.files = (m && m.files) || {}; AUDIO.ready = true; })
        .catch(function () { AUDIO.ready = true; });
    } catch (e) { AUDIO.ready = true; }
  }
  function stopAudio() {
    playToken++;
    if (curAudio) { try { curAudio.pause(); } catch (e) {} curAudio = null; }
    clearTimeout(ttsTimer); clearInterval(ttsKeep);
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }
  function speak(parts) {
    if (!Array.isArray(parts)) parts = [parts];
    parts = parts.filter(function (p) { return p; });
    stopAudio();
    var tok = playToken;
    var files = [];
    for (var i = 0; i < parts.length; i++) {
      var id = ID_BY_TEXT[parts[i]];
      if (!id || !AUDIO.files[id]) { files = null; break; }
      files.push('audio/' + AUDIO.files[id]);
    }
    if (!files || !files.length) { K.lastSpeech = 'tts'; tts(parts.join(' ')); return; }
    K.lastSpeech = 'audio:' + files.join(',');
    var n = 0;
    (function next() {
      if (tok !== playToken) return;
      if (n >= files.length) return;
      var a = new Audio(files[n++]);
      curAudio = a;
      a.onended = next;
      a.onerror = function () { if (tok === playToken) tts(parts.join(' ')); };
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () { if (tok === playToken && n === 1) tts(parts.join(' ')); });
    })();
  }
  loadManifest();
  K.speak = speak;
  K.audioFiles = function () { return AUDIO.files; };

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

  /* ---------- فهرس العبارات الصوتية (معرّف ثابت لكل عبارة) ---------- */
  var PHRASES = {
    welcome: 'أهلًا بك في رحلة التقدم والتميز! اختر اسمك يا بطل',
    map: 'هذه خريطة رحلتك يا بطل. اضغط خطوتك التالية لتبدأ اللعب!',
    next_step: 'خطوتك التالية',
    ok_master: 'أتقنتَ المهارة! أنت بطل!',
    ok_good: 'تقدم رائع! واصل!',
    ok_try: 'محاولة طيبة! التدريب يصنع الأبطال!',
    new_badge: 'وحصلتَ على شارة جديدة!',
    right_is: 'الإجابة الصحيحة',
    where_letter: 'أين حرف',
    where: 'أين',
    where_word: 'أين كلمة',
    arrange_word: 'ركّب كلمة',
    arrange_sentence: 'ركّب الجملة',
    express: 'عبّر بجملة مرتبة',
    find_word: 'اقرأ الفقرة، ثم اضغط كلمة',
    spell: 'اختر الكتابة الصحيحة لكلمة',
    diag_intro: 'سنبدأ باختبار صغير لنعرف من أين تبدأ رحلتك. اقرأ بصوت عالٍ، ولا تقلق!',
    diag_next: 'شكرًا لك! لننتقل إلى السؤال التالي.',
    diag_done: 'أحسنت! عرفنا من أين تبدأ رحلتك.'
  };
  var INTROS = [
    'سأسمّي حرفًا، واختره من البطاقات!',
    'سأقرأ مقطعًا بالحركة، اختره من البطاقات!',
    'ركّب الكلمة من مقاطعها بالترتيب، ثم اسمع واختر!',
    'اضغط الكلمات بالترتيب الصحيح لبناء الجملة!',
    'اقرأ الفقرة بصوت عالٍ، ثم اضغط الكلمة التي تسمعها!',
    'اقرأ النص ثم أجب عن السؤال!',
    'رتّب الكلمات لتصنع جملة جميلة!',
    'اسمع الكلمة واختر كتابتها الصحيحة!'
  ];
  function pad(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
  /* يعيد قائمة {id, cat, text, req} بترتيب ثابت؛ req = مطلوب أم اختياري */
  function buildCatalog() {
    var list = [];
    var dup = {};
    function add(id, cat, text, req) { if (dup[text]) return; dup[text] = 1; list.push({ id: id, cat: cat, text: text, req: req !== false }); }
    Object.keys(PHRASES).forEach(function (k, i) { add('A' + pad(i + 1, 2), 'تعليمات وعبارات عامة', PHRASES[k]); });
    PRAISE.forEach(function (t, i) { add('B' + pad(i + 1, 2), 'تغذية راجعة: تشجيع عند الإجابة الصحيحة', t); });
    RETRY.forEach(function (t, i) { add('C' + pad(i + 1, 2), 'تغذية راجعة: تشجيع عند المحاولة الخاطئة', t); });
    INTROS.forEach(function (t, i) { add('D' + pad(i + 1, 2), 'تعليمات افتتاح الأنشطة', t); });
    LETTERS.forEach(function (L, i) { add('L' + pad(i + 1, 2), 'أسماء الحروف', LETTER_NAMES[L]); });
    var n = 0;
    ['fatha', 'damma', 'kasra'].forEach(function (k) { SYL[k].forEach(function (t) { add('S' + pad(++n, 2), 'المقاطع بالحركات', t); }); });
    WORDS.forEach(function (t, i) { add('W' + pad(i + 1, 2), 'كلمات التدريب', t); });
    var seenP = {}, pi = 0;
    Object.keys(WORD_PARTS).forEach(function (w) { WORD_PARTS[w].forEach(function (p) { if (!seenP[p]) { seenP[p] = 1; add('P' + pad(++pi, 2), 'مقاطع الكلمات (تُنطق عند الضغط)', p); } }); });
    SENTENCES.forEach(function (t, i) { add('T' + pad(i + 1, 2), 'الجمل', t); });
    var seenW = {}, wi = 0;
    SENTENCES.forEach(function (t) { t.split(' ').forEach(function (w) { if (!seenW[w]) { seenW[w] = 1; add('X' + pad(++wi, 2), 'كلمات الجمل (تُنطق عند الضغط)', w); } }); });
    var seenT = {}, ti = 0;
    PARAS.forEach(function (p) { p.targets.forEach(function (w) { if (!seenT[w] && WORDS.indexOf(w) < 0) { seenT[w] = 1; add('Y' + pad(++ti, 2), 'كلمات الفقرات المطلوبة', w); } }); });
    COMP.forEach(function (c, i) { add('Q' + pad(i + 1, 2) + 'a', 'نصوص الفهم القرائي', c.text); add('Q' + pad(i + 1, 2) + 'b', 'أسئلة الفهم القرائي', c.q); });
    var STG = K.getStages ? K.getStages() : [];
    STG.forEach(function (st, g) { st.skills.forEach(function (sk, i) { add('K' + pad(g + 1, 2) + '-' + pad(i + 1, 2), 'أسماء المهارات (اختياري)', sk.name, false); }); });
    return list;
  }
  (function () {
    try {
      var seen = {};
      buildCatalog().forEach(function (r) { if (!seen[r.text]) { seen[r.text] = 1; ID_BY_TEXT[r.text] = r.id; } });
    } catch (e) {}
  })();
  K.audioCatalog = buildCatalog;
  K.audioText = ID_BY_TEXT;

  /* ---------- أدوات ---------- */
  var PASS_PCT = 60; /* حد النجاح لمنح النجوم والشارات؛ الإتقان له معيار المعلم (٩٠٪ مرتين) */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sample(a, n) { return shuffle(a).slice(0, n); }
  function starsOf(k) {
    if (!k || !k.hits.length) return 0;
    var best = 0;
    k.hits.forEach(function (h) { var p = Math.round(100 * h.filter(Boolean).length / h.length); if (p > best) best = p; });
    return best >= 90 ? 3 : (best >= 75 ? 2 : (best >= 60 ? 1 : 0));
  }
  function starStr(n) { return n >= 3 ? '⭐⭐⭐' : (n === 2 ? '⭐⭐' : (n === 1 ? '⭐' : '☆')); }

  function awardBadges(data, s) {
    if (!s.badges) s.badges = [];
    var has = {}; s.badges.forEach(function (b) { has[b.id] = 1; });
    var fresh = [];
    function give(id, name) { if (!has[id]) { s.badges.push({ id: id, name: name, date: K.today() }); has[id] = 1; fresh.push(name); } }
    if (s.tests && s.tests.some(function (t) { return t.kind === 'جلسة تدريب' && t.score >= PASS_PCT; })) give('first_session', 'انطلاقتي الأولى');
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
        '<div class="p-kidmeta">⭐ ' + (s.stars || 0) + ' · ' + x + '%</div>' + (s.diag ? '' : '<div class="p-kidmeta" style="color:#b8860b;font-weight:700">🧭 اختبار البداية</div>') + '</a>';
    });
    h += '</div><p class="p-note">نسخة تجريبية — أسماء وهمية</p>';
    app.innerHTML = h;
    speak(PHRASES.welcome);
  };

  /* ---------- خريطة الرحلة ---------- */
  window.pagePlayMap = function (app, stId) {
    var data = K.load();
    var s = K.findStudent(data, stId);
    if (!s) { location.hash = '#/play'; return; }
    if (!s.diag && (s.redoDiag || !s.diagSkipped)) { location.hash = '#/play/' + s.id + '/diag'; return; }
    var STAGES = K.getStages();
    var cur = K.currentStage(s);
    var nx = K.nextSkill(s);

    var h = '<div class="p-top"><a href="#/play" class="p-home">🏠</a><b>' + esc(s.name) + '</b>' +
      '<span class="p-stars">⭐ ' + (s.stars || 0) + '</span></div><div class="p-wrap">';

    if (!s.diag) h += '<div class="p-next" style="border:3px solid #e0a820"><div class="p-nextlabel">ابدأ رحلتك من هنا</div><a class="p-bigbtn" href="#/play/' + s.id + '/diag">🧭 ابدأ اختبار البداية</a></div>';
    /* زر الخطوة التالية الكبير */
    h += '<div class="p-next">' +
      '<div class="p-nextlabel">خطوتك التالية</div>' +
      '<a class="p-bigbtn" href="#/play/' + s.id + '/act/' + nx.g + '/' + nx.i + '">' +
      '▶ ' + esc(STAGES[nx.g].skills[nx.i].name) + '</a>' +
      '<button class="p-sound" data-say="' + PHRASES.next_step + '|' + esc(STAGES[nx.g].skills[nx.i].name) + '">🔊 اسمع</button></div>';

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
    app.querySelectorAll('[data-say]').forEach(function (b) { b.onclick = function () { speak(b.getAttribute('data-say').split('|')); }; });
    speak(PHRASES.map);
  };

  /* ---------- محرك الأنشطة ---------- */
  function buildActivity(g, skillName) {
    var rounds = [];
    if (g <= 2) {
      /* اسمع واختر الحرف */
      sample(LETTERS, 5).forEach(function (L) {
        var opts = shuffle([L].concat(sample(LETTERS.filter(function (x) { return x !== L; }), 3)));
        rounds.push({ type: 'pick', say: [PHRASES.where_letter, LETTER_NAMES[L]], rightSay: LETTER_NAMES[L], big: '', opts: opts, ans: opts.indexOf(L), cls: 'p-letters' });
      });
      return { title: 'اسمع واختر الحرف الصحيح', intro: INTROS[0], rounds: rounds };
    }
    if (g === 3) {
      /* الحركات */
      var kinds = ['fatha', 'damma', 'kasra'];
      for (var r = 0; r < 5; r++) {
        var kd = kinds[r % 3];
        var syl = sample(SYL[kd], 1)[0];
        var L = syl.charAt(0);
        var opts = shuffle([L + 'َ', L + 'ُ', L + 'ِ']);
        rounds.push({ type: 'pick', say: [PHRASES.where, syl], rightSay: syl, big: '', opts: opts, ans: opts.indexOf(syl), cls: 'p-letters' });
      }
      return { title: 'اسمع المقطع واختره', intro: INTROS[1], rounds: rounds };
    }
    if (g <= 7) {
      /* ركّب الكلمة من مقاطعها */
      var ws = sample(Object.keys(WORD_PARTS), 3);
      ws.forEach(function (w) {
        rounds.push({ type: 'arrange', say: [PHRASES.arrange_word, w], word: w, parts: shuffle(WORD_PARTS[w]) });
      });
      var lw = sample(WORDS, 2);
      lw.forEach(function (w) {
        var others = sample(WORDS.filter(function (x) { return x !== w; }), 2);
        var opts = shuffle([w].concat(others));
        rounds.push({ type: 'pick', say: [PHRASES.where_word, w], rightSay: w, big: '', opts: opts, ans: opts.indexOf(w), cls: 'p-words' });
      });
      return { title: 'ركّب المقاطع واقرأ الكلمات', intro: INTROS[2], rounds: shuffle(rounds) };
    }
    if (g === 8) {
      /* ركّب الجملة */
      sample(SENTENCES, 4).forEach(function (sen) {
        var parts = sen.split(' ');
        rounds.push({ type: 'arrange', say: [PHRASES.arrange_sentence, sen], word: sen, parts: shuffle(parts) });
      });
      return { title: 'ركّب الجملة من كلماتها', intro: INTROS[3], rounds: rounds };
    }
    if (g === 9) {
      /* اقرأ الفقرة والتقط الكلمة */
      sample(PARAS, 2).forEach(function (p) {
        sample(p.targets, 2).forEach(function (t) {
          rounds.push({ type: 'find', say: [PHRASES.find_word, t], text: p.text, target: t });
        });
      });
      return { title: 'اقرأ الفقرة والتقط الكلمة', intro: INTROS[4], rounds: rounds };
    }
    if (g === 10) {
      /* فهم قرائي */
      sample(COMP, 3).forEach(function (c) {
        rounds.push({ type: 'pick', say: [c.text, c.q], big: c.text, opts: c.opts, ans: c.ans, cls: 'p-words' });
      });
      return { title: 'اقرأ وأجب', intro: INTROS[5], rounds: rounds };
    }
    if (g === 11) {
      /* تعبير: ركّب إجابة */
      sample(SENTENCES, 3).forEach(function (sen) {
        rounds.push({ type: 'arrange', say: [PHRASES.express, sen], word: sen, parts: shuffle(sen.split(' ')) });
      });
      return { title: 'عبّر بجمل مرتبة', intro: INTROS[6], rounds: rounds };
    }
    /* الإملاء */
    sample(SPELL, 5).forEach(function (sp) {
      var opts = shuffle(sp.opts);
      rounds.push({ type: 'pick', say: [PHRASES.spell, sp.word], rightSay: sp.word, big: '', opts: opts, ans: opts.indexOf(sp.word), cls: 'p-words' });
    });
    return { title: 'اختر الكتابة الصحيحة', intro: INTROS[7], rounds: rounds };
  }

  /* رسم جولة واحدة وربط الإجابة. ctx.neutral = بلا كشف للصواب (التشخيص).
     cb(ok) تُستدعى بعد عرض التغذية الراجعة. */
  function playRound(app, R, ctx, cb) {
    var picked = [], answered = false;
    K.currentRound = R; /* للاختبار الآلي */
    var h = '<div class="p-top"><a href="' + ctx.back + '" class="p-home">' + ctx.icon + '</a><b>' + esc(ctx.title) + '</b>' +
      '<span class="p-stars">' + esc(ctx.counter) + '</span></div><div class="p-wrap">';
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

    function answer(ok, right, rightSay) {
      if (answered) return;
      answered = true;
      var fb = app.querySelector('#fb');
      if (ctx.neutral) {
        fb.innerHTML = '<div class="p-fb ok">👍 ' + esc(PHRASES.diag_next) + '</div>';
        setTimeout(function () { speak([PHRASES.diag_next]); }, R.type === 'arrange' ? 700 : 0);
      } else {
        var msg = ok ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : RETRY[Math.floor(Math.random() * RETRY.length)];
        fb.innerHTML = '<div class="p-fb ' + (ok ? 'ok' : 'no') + '">' + (ok ? '🌟 ' + msg : '💪 ' + msg + (right ? ' الصحيح: <b>' + esc(right) + '</b>' : '')) + '</div>';
        var say = ok ? [msg] : (right ? [msg, PHRASES.right_is, rightSay || right] : [msg]);
        setTimeout(function () { speak(say); }, R.type === 'arrange' ? 700 : 0);
      }
      setTimeout(function () { cb(!!ok, right, rightSay); }, ctx.neutral ? 1600 : (ok ? 1700 : 2600));
    }

    if (R.type === 'arrange') {
      app.querySelectorAll('.p-part').forEach(function (b) {
        b.onclick = function () {
          if (b.disabled || answered) return;
          b.disabled = true; b.classList.add('used');
          picked.push(R.parts[+b.getAttribute('data-x')]);
          speak(R.parts[+b.getAttribute('data-x')]);
          var z = app.querySelector('#buildZone');
          z.innerHTML = picked.map(function (p) { return '<span class="p-chip">' + esc(p) + '</span>'; }).join('');
          if (picked.length === R.parts.length) {
            var ok = picked.join(R.word.indexOf(' ') >= 0 ? ' ' : '') === R.word;
            answer(ok, R.word, R.word);
          }
        };
      });
      app.querySelector('#clearBtn').onclick = function () { if (answered) return; playRound(app, R, ctx, cb); };
    } else if (R.type === 'find') {
      app.querySelectorAll('.p-word').forEach(function (b) {
        b.onclick = function () {
          if (answered) return;
          var w = b.getAttribute('data-w');
          if (w === R.target) b.classList.add('hit');
          answer(w === R.target, R.target, R.target);
        };
      });
    } else {
      app.querySelectorAll('.p-opt').forEach(function (b) {
        b.onclick = function () {
          if (answered) return;
          var x = +b.getAttribute('data-x');
          app.querySelectorAll('.p-opt').forEach(function (o) { o.disabled = true; });
          if (!ctx.neutral) {
            if (x === R.ans) b.classList.add('hit'); else { b.classList.add('miss'); app.querySelectorAll('.p-opt')[R.ans].classList.add('hit'); }
          } else b.classList.add('hit');
          answer(x === R.ans, R.opts[R.ans], R.rightSay || R.opts[R.ans]);
        };
      });
    }
  }

  /* ---------- الاختبار التشخيصي المتدرج (10 مستويات) عند أول دخول ----------
     التصحيح: علامة المعلم (أجاد / لم يُجد) أو تحقق ذاتي (يسمع الطالب القراءة الصحيحة ثم يقرر).
     كل مستوى مربوط بمهارات من خارطة المراحل (164 مهارة / 13 مرحلة): المستوى الناجح تُعتبر مهاراته
     متقنة تلقائيًا (وسم auto يستطيع المعلم عكسه)، وما تعثّر فيه أو لم يُختبر يبقى في الخطة. */
  var DL_VOW = {
    pairs: ['لَهُ', 'بِهِ', 'كَمْ', 'مَنْ', 'هَلْ', 'بَلْ', 'عَنْ', 'قَدْ', 'أَنْ', 'لَنْ'],
    tri: ['قَلَم', 'جَمَل', 'شَجَر', 'كُتُب', 'رُسُل', 'قُفُل', 'عِنَب', 'نَمِر', 'كَتِف', 'حَذِر'],
    sukun: ['كَلْب', 'شَمْس', 'بَحْر', 'نَجْم', 'حِبْر', 'دَرْس', 'قَلْب', 'زَهْر'],
    madd: ['بَاب', 'نُور', 'فِيل', 'كِتَاب', 'جَمِيل', 'عُصْفُور', 'قَرِيب', 'سَمَاء'],
    tanwin: ['كِتَابٌ', 'وَلَدٌ', 'بَيْتًا', 'قَلَمًا', 'كِتَابٍ', 'بَيْتٍ', 'وَرْدَةً', 'بَابٍ'],
    shadda: ['مُعَلِّم', 'قِطَّة', 'سُلَّم', 'أُمّ', 'جَدّ', 'حَجّ', 'كُرَّاسَة', 'مَدَّ'],
    shams: ['الشَّمْسُ', 'النَّجْمُ', 'الرَّجُلُ', 'السَّمَاءُ', 'التُّفَّاحُ'],
    qamar: ['القَمَرُ', 'الكِتَابُ', 'البَيْتُ', 'الوَلَدُ', 'الحَدِيقَةُ'],
    maqsura: ['عَلَى', 'إِلَى', 'حَتَّى', 'فَتَى', 'هُدَى', 'مُوسَى', 'لَيْلَى', 'سَلْمَى'],
    s2: ['أَحْمَدُ نَشِيطٌ', 'السَّمَاءُ صَافِيَةٌ', 'المَطَرُ غَزِيرٌ', 'الوَرْدَةُ جَمِيلَةٌ'],
    s3: ['يَلْعَبُ الوَلَدُ كُرَةً', 'تَشْرَبُ البِنْتُ الحَلِيبَ', 'القِطُّ يَشْرَبُ الحَلِيبَ', 'الشَّمْسُ سَاطِعَةٌ جِدًّا'],
    s4: ['تَلْعَبُ البِنْتُ في الحَدِيقَةِ', 'ذَهَبَ الوَلَدُ إلى المَدْرَسَةِ', 'زَرَعَ أَبِي شَجَرَةً صَغِيرَةً', 'أُحِبُّ القِراءَةَ كُلَّ يَوْمٍ'],
    s5: ['يَذْهَبُ الأَطْفَالُ إلى المَدْرَسَةِ صَبَاحًا', 'تَجْمَعُ النَّحْلَةُ الرَّحِيقَ مِنَ الأَزْهَارِ', 'يَقْرَأُ سَعِيدٌ القِصَّةَ كُلَّ مَسَاءٍ']
  };
  /* ranges: [مرحلة(0-based), من مهارة, إلى مهارة] — مربوطة بقاعدة المهارات الحالية */
  var DIAG_LEVELS = [
    { n: 1, name: 'قراءة الحروف', total: 6, pass: 5, big: 62, ranges: [[1, 0, 15], [2, 0, 7]], items: function () { return sample(LETTERS, 6).map(function (L) { return { t: L, say: LETTER_NAMES[L] }; }); } },
    { n: 2, name: 'مقاطع من حرفين', total: 4, pass: 3, big: 56, ranges: [[3, 0, 7]], items: function () { return sample(DL_VOW.pairs, 4); } },
    { n: 3, name: 'كلمات ثلاثية بالفتح والضم والكسر', total: 4, pass: 3, big: 52, ranges: [[3, 8, 12]], items: function () { return sample(DL_VOW.tri, 4); } },
    { n: 4, name: 'كلمات بها مقطع ساكن', total: 4, pass: 3, big: 52, ranges: [[4, 0, 2]], items: function () { return sample(DL_VOW.sukun, 4); } },
    { n: 5, name: 'كلمات بها مد', total: 4, pass: 3, big: 52, ranges: [[5, 0, 5]], items: function () { return sample(DL_VOW.madd, 4); } },
    { n: 6, name: 'كلمات بها تنوين', total: 4, pass: 3, big: 52, ranges: [[4, 6, 11]], items: function () { return sample(DL_VOW.tanwin, 4); } },
    { n: 7, name: 'كلمات بها شدة', total: 4, pass: 3, big: 52, ranges: [[4, 3, 5]], items: function () { return sample(DL_VOW.shadda, 4); } },
    { n: 8, name: 'كلمات بها اللام القمرية والشمسية', total: 4, pass: 3, big: 46, ranges: [[6, 0, 2]], items: function () { return shuffle(sample(DL_VOW.shams, 2).concat(sample(DL_VOW.qamar, 2))); } },
    { n: 9, name: 'كلمات بها ألف مقصورة', total: 4, pass: 3, big: 52, ranges: [[6, 11, 11]], items: function () { return sample(DL_VOW.maqsura, 4); } },
    { n: 10, name: 'جمل بسيطة متدرجة الطول (كلمتان ثم ثلاث ثم أربع ثم خمس)', total: 4, pass: 4, big: 32, sentences: true,
      items: function () { return [sample(DL_VOW.s2, 1)[0], sample(DL_VOW.s3, 1)[0], sample(DL_VOW.s4, 1)[0], sample(DL_VOW.s5, 1)[0]]; } }
  ];
  function itemText(it) { return typeof it === 'string' ? it : it.t; }
  function itemSay(it) { return typeof it === 'string' ? it : (it.say || it.t); }

  window.pagePlayDiag = function (app, stId) {
    var data = K.load();
    var s = K.findStudent(data, stId);
    if (!s) { location.hash = '#/play'; return; }
    var STAGES = K.getStages();
    var mode = 'teacher', li = 0, ii = 0, items = null, correct = 0, marks = [], levels = [], failedLevels = 0;

    function intro() {
      app.innerHTML = '<div class="p-top"><a href="#/play" class="p-home">🏠</a><b>' + esc(s.name) + '</b><span></span></div><div class="p-wrap">' +
        '<div class="p-qcard p-result"><div class="p-bigstars">🧭</div>' +
        '<div class="p-skillname" style="font-size:30px;color:#163a66">اختبار البداية</div>' +
        '<p class="p-note" style="font-size:20px">' + esc(PHRASES.diag_intro) + '</p>' +
        '<p class="p-note" style="font-size:18px">عشرة مستويات قصيرة من الحروف إلى الجمل، تقرأ فيها بصوت عالٍ، ثم يُحدَّد التصحيح:</p>' +
        '<div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">' +
        '<button class="p-bigbtn" id="mT">👩‍🏫 مع المعلم (أجاد / لم يُجد)</button>' +
        '<button class="p-bigbtn p-nextbtn" id="mS">🙋 أصحّح بنفسي (تحقق ذاتي)</button>' +
        '<button class="p-sound" id="skipD" style="align-self:center">لاحقًا</button></div></div></div>';
      app.querySelector('#skipD').onclick = function () { s.diagSkipped = true; K.save(data); location.hash = '#/play/' + s.id; };
      app.querySelector('#mT').onclick = function () { mode = 'teacher'; nextItem(); };
      app.querySelector('#mS').onclick = function () { mode = 'self'; nextItem(); };
      speak([PHRASES.diag_intro]);
    }
    function nextItem() {
      var L = DIAG_LEVELS[li];
      if (!items) { items = L.items(); ii = 0; correct = 0; marks = []; }
      if (ii >= items.length) {
        var passed = correct >= L.pass;
        levels.push({ n: L.n, name: L.name, correct: correct, total: items.length, passed: passed, marks: marks.slice() });
        if (!passed) failedLevels++;
        items = null;
        li++;
        if (li >= DIAG_LEVELS.length || failedLevels >= 2) return finishDiag();
        return levelBreak();
      }
      var it = items[ii];
      var txt = itemText(it);
      var h = '<div class="p-top"><a href="#/play" class="p-home">🏠</a><b>المستوى ' + L.n + ' من ' + DIAG_LEVELS.length + '</b><span class="p-stars">' + (ii + 1) + '/' + items.length + '</span></div><div class="p-wrap">' +
        '<div class="p-qcard"><div class="p-skillname" style="font-size:20px">' + esc(L.name) + '</div>' +
        '<p class="p-note">اقرأ بصوت عالٍ ما تراه:</p>' +
        '<div class="p-bigtext" style="font-size:' + L.big + 'px;line-height:1.7;color:#163a66">' + esc(txt) + '</div>';
      if (mode === 'self') h += '<button class="p-sound big" id="hearBtn">🔊 اسمع القراءة الصحيحة</button>';
      h += '<div class="p-opts" style="gap:10px">' +
        '<button class="p-opt hit" id="okB" style="font-size:26px;min-width:140px">' + (mode === 'self' ? '✅ قرأتُها صح' : '✅ أجاد') + '</button>' +
        '<button class="p-opt miss" id="noB" style="font-size:26px;min-width:140px">' + (mode === 'self' ? '🌱 لم أقرأها صح' : '❌ لم يُجد') + '</button></div>' +
        '<p class="p-note" style="font-size:15px">' + (mode === 'self' ? 'قارن قراءتك بالقراءة الصحيحة ثم اختر بصدق.' : 'يضغط المعلم بعد أن يسمع القراءة.') + '</p></div></div>';
      app.innerHTML = h;
      if (mode === 'self') app.querySelector('#hearBtn').onclick = function () { speak([itemSay(it)]); };
      var done = false;
      function mark(ok) {
        if (done) return; done = true;
        if (ok) correct++;
        marks.push(!!ok); ii++; nextItem();
      }
      app.querySelector('#okB').onclick = function () { mark(true); };
      app.querySelector('#noB').onclick = function () { mark(false); };
    }
    function levelBreak() {
      var L = DIAG_LEVELS[li];
      app.innerHTML = '<div class="p-top"><a href="#/play" class="p-home">🏠</a><b>أحسنت!</b><span class="p-stars">' + li + '/' + DIAG_LEVELS.length + '</span></div><div class="p-wrap">' +
        '<div class="p-qcard p-result"><div class="p-bigstars">⭐</div>' +
        '<p class="p-note" style="font-size:22px">المستوى التالي:</p><div class="p-skillname" style="font-size:24px;color:#163a66">' + esc(L.name) + '</div>' +
        '<button class="p-bigbtn" id="goB">▶ التالي</button></div></div>';
      app.querySelector('#goB').onclick = nextItem;
    }
    function finishDiag() {
      var tot = 0, cor = 0;
      levels.forEach(function (r) { tot += r.total; cor += r.correct; });
      var pct = tot ? Math.round(100 * cor / tot) : 0;
      K.clearAutoMarks(s);
      K.autoMarkRange(s, 0, 0, STAGES[0].skills.length - 1); /* الوعي الصوتي: غير مُقيَّم في هذا الاختبار */
      levels.forEach(function (r) {
        var L = DIAG_LEVELS[r.n - 1];
        if (L.sentences) {
          var m = r.marks; /* كلمتان، ثلاث، أربع، خمس: سلسلة متصلة */
          if (m[0]) K.autoMarkRange(s, 8, 0, 0);
          if (m[0] && m[1]) K.autoMarkRange(s, 8, 1, 1);
          if (m[0] && m[1] && m[2] && m[3]) K.autoMarkRange(s, 8, 2, 2);
        } else if (r.passed) {
          L.ranges.forEach(function (x) { K.autoMarkRange(s, x[0], x[1], x[2]); });
        }
      });
      var startStage = K.currentStage(s), nx = K.nextSkill(s);
      var firstFail = null;
      levels.forEach(function (r) { if (!r.passed && !firstFail) firstFail = r; });
      delete s.redoDiag;
      s.diag = { date: K.today(), version: 2, mode: mode, levels: levels, startStage: startStage, startSkill: nx.i, firstFail: firstFail ? firstFail.n : null,
        untested: DIAG_LEVELS.length - levels.length, auto: true, reviewed: false, pct: pct, correct: cor, total: tot,
        results: levels.map(function (r) { return { n: r.n, name: r.name, correct: r.correct, total: r.total, passed: r.passed }; }) };
      s.baseline = { date: K.today(), stage: startStage, stageName: STAGES[startStage].name, pct: K.overallPct(s), auto: true };
      s.tests.push({ date: K.today(), kind: 'اختبار تشخيصي', skillId: '', skill: 'تشخيص متدرج (' + (mode === 'self' ? 'تحقق ذاتي' : 'علامة المعلم') + ')', stage: STAGES[startStage].name, score: pct, passed: cor, trials: tot });
      s.log.push({ date: K.today(), type: 'تشخيص', note: 'اختبار تشخيصي متدرج (' + cor + '/' + tot + '): ' + (firstFail ? 'أول تعثر في «' + firstFail.name + '»' : 'اجتاز كل المستويات') + '؛ تبدأ الخطة من «' + STAGES[startStage].skills[nx.i].name + '» (' + STAGES[startStage].name + ') — بانتظار مراجعة المعلم.' });
      s.lastActive = K.today();
      K.save(data);
      K.schedulePublish(data);
      var plan = K.planSkills(s, 5);
      var h = '<div class="p-top"><a href="#/play" class="p-home">🏠</a><b>رحلتك تبدأ!</b><span></span></div><div class="p-wrap">' +
        '<div class="p-qcard p-result"><div class="p-bigstars">🌱</div>' +
        '<div class="p-skillname" style="font-size:24px;color:#163a66">نقطة انطلاقك</div>' +
        '<div class="p-mastered" style="color:#1d4e89;font-size:22px">' + esc(STAGES[startStage].name) + '</div>' +
        '<ul class="clean" style="text-align:right;font-size:18px;margin:8px 0">' +
        levels.map(function (r) { return '<li>' + (r.passed ? '✅' : '🌱') + ' ' + esc(r.name.split(' (')[0]) + '</li>'; }).join('') + '</ul>' +
        '<p class="p-note" style="font-size:20px">خطواتك الأولى:</p><ul class="clean" style="text-align:right;font-size:20px">' +
        plan.map(function (x) { return '<li>' + esc(STAGES[x.g].skills[x.i].name) + '</li>'; }).join('') + '</ul>' +
        '<a class="p-bigbtn" href="#/play/' + s.id + '" style="margin-top:12px">🗺️ ابدأ رحلتي</a></div></div>';
      app.innerHTML = h;
      speak([PHRASES.diag_done]);
    }
    intro();
  };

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
      playRound(app, act.rounds[round], { back: '#/play/' + s.id, icon: '🗺️', title: act.title, counter: (round + 1) + '/' + act.rounds.length }, function (ok) {
        results.push(!!ok);
        round++;
        render();
      });
    }

    function finish() {
      var score = Math.round(100 * results.filter(Boolean).length / results.length);
      var earned = score >= 90 ? 3 : (score >= 75 ? 2 : (score >= PASS_PCT ? 1 : 0));
      var st = K.recordSession(data, s, g, i, results);
      s.stars = (s.stars || 0) + earned;
      var passed = score >= PASS_PCT;
      var newBadges = passed ? awardBadges(data, s) : [];
      K.save(data);
      K.schedulePublish(data);
      var msg = st === 2 ? PHRASES.ok_master : (earned >= 2 ? PHRASES.ok_good : PHRASES.ok_try);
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
      speak(newBadges.length ? [msg, PHRASES.new_badge] : [msg]);
    }

    /* بطاقة افتتاحية */
    app.innerHTML = '<div class="p-top"><a href="#/play/' + s.id + '" class="p-home">🗺️</a><b>' + esc(sk.name) + '</b><span></span></div><div class="p-wrap">' +
      '<div class="p-qcard p-result">' +
      '<div class="p-skillname" style="font-size:30px;color:#163a66">' + esc(act.title) + '</div>' +
      '<p class="p-note" style="font-size:22px">' + esc(act.intro) + '</p>' +
      '<p class="p-note">' + esc(STAGES[g].name) + ' · ' + act.rounds.length + ' جولات</p>' +
      '<button class="p-bigbtn" id="startBtn">▶ ابدأ اللعب</button></div></div>';
    app.querySelector('#startBtn').onclick = function () { render(); };
    speak([sk.name, act.intro]);
  };
})();

/* تحميل لاحق لـ app2.js: أعد توجيه المسار إن كنا داخل وضع الطالب */
if (location.hash.indexOf('#/play') === 0) window.dispatchEvent(new Event('hashchange'));
