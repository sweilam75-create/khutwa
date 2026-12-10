/* خُطوة — تطبيق متابعة الطلاب المتعثرين في اللغة العربية
   نسخة تجريبية ببيانات وهمية — فكرة وتنفيذ الأستاذ سويلم أحمد */
(function () {
  'use strict';

  var LEVELS = [
    { name: 'الحروف', items: ['حرف الباء: بَ، بُ، بِ', 'حرف التاء: تَ، تُ، تِ', 'حرف الميم: مَ، مُ، مِ'] },
    { name: 'الحروف بالحركات', items: ['دَ دُ دِ', 'سَ سُ سِ', 'لَ لُ لِ'] },
    { name: 'الكلمات الثلاثية', items: ['كَتَبَ', 'نَظَرَ', 'شَرِبَ'] },
    { name: 'المدود', items: ['قَالَ', 'نُور', 'دِين'] },
    { name: 'السكون والشدة', items: ['مَدْرَسَة', 'رَبِّي', 'شَمْس'] },
    { name: 'كلمات ومقاطع أطول', items: ['اِسْتَغْفَرَ', 'مُسْتَشْفَى', 'اِجْتَمَعَ'] },
    { name: 'الجمل القصيرة', items: ['ذَهَبَ الوَلَدُ إِلَى المَدْرَسَةِ.', 'الشَّمْسُ سَاطِعَةٌ فِي السَّمَاءِ.', 'قَرَأَ التِّلْمِيذُ الدَّرْسَ.'] },
    { name: 'القراءة والكتابة بطلاقة', items: ['فِي الصَّبَاحِ ذَهَبَ خَالِدٌ إِلَى المَكْتَبَةِ، وَاخْتَارَ كِتَابًا عَنِ النُّجُومِ، وَجَلَسَ يَقْرَأُ بِسَعَادَةٍ.', 'تَعِشُ النَّحْلَةُ مَعَ أَخَوَاتِهَا فِي خَلِيَّةٍ كَبِيرَةٍ، وَتَجْمَعُ الرَّحِيقَ مِنَ الأَزْهَارِ.', 'يُحِبُّ أَحْمَدُ أَنْ يُسَاعِدَ وَالِدَهُ فِي أَعْمَالِ البَيْتِ، وَيَرْتِبُ غُرْفَتَهُ كُلَّ يَوْمٍ.'] }
  ];

  var TASK_BANK = [
    ['بطاقات الحروف المصورة', 'قراءة الحرف وكتابته من نسخ ثم إملاءً'],
    ['تدريب نطق الحروف بالحركات', 'قراءة وكتابة وإملاء الحروف بالحركات الثلاث'],
    ['كلمات ثلاثية للقراءة والنسخ', 'قراءة الكلمة ونسخها وكتابتها إملاءً'],
    ['لعبة المدود: صنف الكلمة', 'قراءة كلمات المد وكتابتها وإملائها'],
    ['تدريب السكون والشدة', 'قراءة وكتابة وإملاء كلمات فيها سكون وشدة'],
    ['مقاطع طويلة متدرجة', 'قراءة وكتابة وإملاء كلمات من أربعة أحرف فأكثر'],
    ['قراءة جمل قصيرة بوقف صحيح', 'قراءة الجملة وكتابتها إملاءً سليمًا'],
    ['قراءة فقرة قصيرة وفهمها', 'قراءة الفقرة بطلاقة وكتابة مقتطفات منها إملاءً']
  ];

  var ENCOURAGE = [
    'ابنك يتقدم بثبات، استمر في تشجيعه.',
    'خطوة جديدة كل أسبوع تصنع فرقًا كبيرًا.',
    'قراءتك مع ابنك عشر دقائق يوميًا تسرّع تقدمه.',
    'احتفلوا بكل خطوة صغيرة؛ التشجيع وقود التعلم.'
  ];

  var LS_KEY = 'khutwa_data_v1';
  var flashMsg = null;
  function flashHtml() { if (!flashMsg) return ''; var m = '<div class="flash">' + esc(flashMsg) + '</div>'; flashMsg = null; return m; }

  function token(n) {
    var c = 'abcdefghjkmnpqrstuvwxyz23456789', s = '';
    for (var i = 0; i < n; i++) s += c[Math.floor(Math.random() * c.length)];
    return s;
  }

  function seedData() {
    var students = [];
    var levels = [0, 1, 1, 2, 3, 3, 4, 5, 6, 7];
    for (var i = 0; i < 10; i++) {
      var lv = levels[i];
      var log = [];
      var d = new Date();
      d.setDate(d.getDate() - 14);
      log.push({ date: d.toISOString().slice(0, 10), type: 'تشخيص', note: 'التشخيص الأولي: المستوى «' + LEVELS[lv].name + '».' });
      if (lv > 2) {
        var d2 = new Date();
        d2.setDate(d2.getDate() - 6);
        log.push({ date: d2.toISOString().slice(0, 10), type: 'إتقان', note: 'أتقن مستوى «' + LEVELS[lv - 1].name + '» قراءةً وكتابةً وإملاءً.' });
      }
      students.push({
        id: 'st' + (i + 1),
        name: 'طالب تجريبي ' + (i + 1),
        parentName: 'ولي أمر تجريبي ' + (i + 1),
        parentToken: 'demo-tok-' + (i + 1),
        level: lv,
        log: log,
        tasks: [],
        lastActive: new Date().toISOString().slice(0, 10)
      });
    }
    return {
      classes: [{ id: 'c1', name: 'الفصل التجريبي أ', students: students }],
      created: new Date().toISOString().slice(0, 10)
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { }
    var d = seedData();
    save(d);
    return d;
  }
  function save(d) { localStorage.setItem(LS_KEY, JSON.stringify(d)); }

  function allStudents(data) {
    var out = [];
    data.classes.forEach(function (c) { c.students.forEach(function (s) { Object.defineProperty(s, '_class', { value: c, enumerable: false, writable: true, configurable: true }); out.push(s); }); });
    return out;
  }
  function findStudent(data, id) {
    var f = null;
    allStudents(data).forEach(function (s) { if (s.id === id) f = s; });
    return f;
  }
  function findByToken(data, t) {
    var f = null;
    allStudents(data).forEach(function (s) { if (s.parentToken === t) f = s; });
    return f;
  }
  function today() { return new Date().toISOString().slice(0, 10); }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function ladderHtml(current) {
    var h = '<div class="ladder">';
    LEVELS.forEach(function (lv, i) {
      var cls = i < current ? 'step done' : (i === current ? 'step current' : 'step');
      var mark = i < current ? '✓' : (i + 1);
      h += '<div class="' + cls + '"><span class="n">' + mark + '</span><div><b>' + esc(lv.name) + '</b>' +
        (i === current ? ' <span class="badge gold">المستوى الحالي</span>' : '') +
        '</div></div>';
    });
    return h + '</div>';
  }

  function topbar(active) {
    var links = [
      ['#/', 'الرئيسية'], ['#/dashboard', 'لوحة التحكم'], ['#/students', 'الطلاب'],
      ['#/diagnose', 'تشخيص جديد'], ['#/report', 'التقرير الدوري']
    ];
    var nav = '';
    links.forEach(function (l) {
      nav += '<a href="' + l[0] + '"' + (active === l[0] ? ' class="active"' : '') + '>' + l[1] + '</a>';
    });
    return '<div class="topbar"><div class="brand">خُطوة<small>معًا نحو التميز</small></div><nav>' + nav + '</nav></div>';
  }

  function credit() {
    return '<div class="footer-credit">فكرة وتنفيذ الأستاذ سويلم أحمد — نسخة تجريبية ببيانات وهمية</div>';
  }

  /* ---------- الصفحات ---------- */

  function pageHome(app) {
    app.innerHTML =
      '<div class="splash">' +
      '<div class="logo">خُ</div>' +
      '<h1>خُطوة</h1>' +
      '<div class="slogan">معًا نحو التميز</div>' +
      '<div class="sub">متابعة · علاج · تقدم — لطلاب اللغة العربية المتعثرين، خطوة خطوة من الحرف إلى الطلاقة</div>' +
      '<div class="stairs"><span></span><span></span><span></span><span></span><span></span><span></span></div>' +
      '<a class="btn block" href="#/dashboard">دخول المعلم</a>' +
      '<p class="muted" style="margin-top:14px">نسخة تجريبية للمراجعة — كل الأسماء والبيانات فيها وهمية</p>' +
      '</div>' + credit();
  }

  function pageDashboard(app) {
    var data = load();
    var students = allStudents(data);
    var counts = {};
    LEVELS.forEach(function (_, i) { counts[i] = 0; });
    students.forEach(function (s) { counts[s.level]++; });

    var stalled = students.filter(function (s) {
      var last = s.log.length ? s.log[s.log.length - 1].date : s.lastActive;
      return (Date.now() - new Date(last).getTime()) > 13 * 86400000;
    });

    var mastered = students.reduce(function (n, s) {
      return n + s.log.filter(function (e) { return e.type === 'إتقان'; }).length;
    }, 0);

    var h = topbar('#/dashboard') +
      '<div class="notice">تنبيه: هذه نسخة تجريبية ببيانات وهمية للمراجعة فقط.</div>' +
      '<div class="stats">' +
      '<div class="stat"><b>' + students.length + '</b><span>طالبًا</span></div>' +
      '<div class="stat"><b>' + data.classes.length + '</b><span>فصلًا</span></div>' +
      '<div class="stat"><b>' + mastered + '</b><span>إتقانًا مسجلًا</span></div>' +
      '<div class="stat"><b>' + stalled.length + '</b><span>تنبيه توقف</span></div>' +
      '</div>';

    if (stalled.length) {
      h += '<div class="card"><h2>تنبيهات التوقف</h2><div class="rows">';
      stalled.forEach(function (s) {
        h += '<div class="rowline"><span>' + esc(s.name) + ' <span class="badge red">لم يصعد منذ أسبوعين</span></span>' +
          '<a class="btn small ghost" href="#/student/' + s.id + '">ملفه</a></div>';
      });
      h += '</div></div>';
    }

    h += '<div class="card"><h2>توزع الطلاب على سلم المستويات</h2><div class="rows">';
    LEVELS.forEach(function (lv, i) {
      h += '<div class="rowline"><span>' + (i + 1) + '. ' + esc(lv.name) + '</span><span class="badge">' + counts[i] + ' طالب</span></div>';
    });
    h += '</div></div>';

    data.classes.forEach(function (c) {
      h += '<div class="card"><h2>' + esc(c.name) + '</h2><div class="rows">';
      c.students.forEach(function (s) {
        h += '<div class="rowline"><span>' + esc(s.name) + '</span>' +
          '<span class="badge green">' + esc(LEVELS[s.level].name) + '</span>' +
          '<a class="btn small ghost" href="#/student/' + s.id + '">الملف</a></div>';
      });
      h += '</div></div>';
    });

    app.innerHTML = h + credit();
  }

  function pageStudents(app) {
    var data = load();
    var h = topbar('#/students') + '<div class="card"><h2>ملفات الطلاب</h2><div class="rows">';
    allStudents(data).forEach(function (s) {
      h += '<div class="rowline"><span>' + esc(s.name) + '<br><span class="muted">' + esc(s._class.name) + '</span></span>' +
        '<span class="badge green">' + esc(LEVELS[s.level].name) + '</span>' +
        '<a class="btn small ghost" href="#/student/' + s.id + '">الملف</a></div>';
    });
    h += '</div></div>' +
      '<div class="card"><h3>إضافة طالب (تجريبي)</h3>' +
      '<p class="muted">في النسخة الحقيقية تُضاف بيانات الطالب هنا. في النسخة التجريبية تكفي الأسماء الوهمية.</p>' +
      '<div style="display:flex;gap:8px;margin-top:8px">' +
      '<input id="newName" placeholder="اسم تجريبي" style="flex:1;padding:10px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' +
      '<button class="btn small" id="addBtn">إضافة</button></div></div>';
    app.innerHTML = h + credit();
    app.querySelector('#addBtn').onclick = function () {
      var name = app.querySelector('#newName').value.trim();
      if (!name) return;
      var c = data.classes[0];
      c.students.push({
        id: 'st' + Date.now(), name: name + ' (تجريبي)', parentName: 'ولي أمر ' + name + ' (تجريبي)',
        parentToken: token(10), level: 0,
        log: [{ date: today(), type: 'إضافة', note: 'أضيف للتطبيق؛ بانتظار التشخيص الأولي.' }],
        tasks: [], lastActive: today()
      });
      save(data);
      route();
    };
  }

  function pageStudent(app, id) {
    var data = load();
    var s = findStudent(data, id);
    if (!s) { app.innerHTML = topbar('') + '<div class="card"><p>الطالب غير موجود.</p></div>'; return; }

    var first = s.log[0] ? s.log[0].date : today();
    var h = topbar('') + flashHtml() +
      '<div class="card"><h2>' + esc(s.name) + '</h2>' +
      '<p class="muted">' + esc(s._class.name) + ' — ولي الأمر: ' + esc(s.parentName) + '</p>' +
      '<p style="margin:6px 0"><span class="badge gold">المستوى الحالي: ' + esc(LEVELS[s.level].name) + '</span></p>' +
      ladderHtml(s.level) + '</div>';

    /* بطاقة تطور الطالب */
    var masteredCount = s.log.filter(function (e) { return e.type === 'إتقان'; }).length;
    h += '<div class="card"><h3>بطاقة تطور الطالب</h3>' +
      '<div class="stats">' +
      '<div class="stat"><b>' + esc(first) + '</b><span>تاريخ التشخيص</span></div>' +
      '<div class="stat"><b>' + masteredCount + '</b><span>مستويات أتقنها</span></div>' +
      '<div class="stat"><b>' + (s.level + 1) + ' / ' + LEVELS.length + '</b><span>موقعه على السلم</span></div>' +
      '</div></div>';

    /* مهمة جديدة */
    var bank = TASK_BANK[s.level];
    h += '<div class="card"><h3>مهمة من مستوى «' + esc(LEVELS[s.level].name + '»') + '</h3>' +
      '<p><b>' + esc(bank[0]) + '</b> — ' + esc(bank[1]) + '</p>' +
      '<p class="muted">تُشغل المهمة في الحصة بقيادة المعلم. سجل نتيجة المحاولة بعد أدائها:</p>' +
      '<div class="skill-checks">' +
      '<label><input type="checkbox" id="ckRead"> أتقن القراءة</label>' +
      '<label><input type="checkbox" id="ckWrite"> أتقن الكتابة</label>' +
      '<label><input type="checkbox" id="ckSpell"> أتقن الإملاء</label>' +
      '</div>' +
      '<button class="btn small" id="logBtn">تسجيل المحاولة</button></div>';

    /* الصعود */
    var canUp = s.level < LEVELS.length - 1;
    h += '<div class="card"><h3>الصعود على السلم</h3>' +
      '<p class="muted">لا يصعد الطالب إلا بعد إتقان مهارة مستواه قراءةً وكتابةً وإملاءً. القرار لك.</p>' +
      '<button class="btn green block" id="upBtn"' + (canUp ? '' : ' disabled') + '>' +
      (canUp ? 'أتقن المستوى — ارفعه إلى «' + esc(LEVELS[s.level + 1].name) + '»' : 'بلغ قمة السلم') +
      '</button></div>';

    /* رابط ولي الأمر */
    h += '<div class="card"><h3>رابط ولي الأمر (تجريبي)</h3>' +
      '<p class="muted">يرى ولي الأمر مستوى ابنه والمهام المرسلة إليه فقط، بلا حساب. الرابط خاص بهذا الطالب وحده:</p>' +
      '<p style="word-break:break-all;font-size:13px"><a href="#/parent/' + s.parentToken + '">#/parent/' + s.parentToken + '</a></p>' +
      '<a class="btn small ghost" href="#/parent/' + s.parentToken + '">معاينة صفحة ولي الأمر</a></div>';

    /* السجل */
    h += '<div class="card"><h3>سجل المتابعة</h3><ul class="clean">';
    s.log.slice().reverse().forEach(function (e) {
      h += '<li><span class="badge">' + esc(e.date) + '</span> <b>' + esc(e.type) + '</b> — ' + esc(e.note) + '</li>';
    });
    app.innerHTML = h + '</ul></div>' + credit();

    app.querySelector('#logBtn').onclick = function () {
      var r = app.querySelector('#ckRead').checked,
        w = app.querySelector('#ckWrite').checked,
        p = app.querySelector('#ckSpell').checked;
      if (!r && !w && !p) { alert('حدد ما أتقنه الطالب في هذه المحاولة أولًا.'); return; }
      var parts = [];
      if (r) parts.push('القراءة');
      if (w) parts.push('الكتابة');
      if (p) parts.push('الإملاء');
      var full = r && w && p;
      s.log.push({
        date: today(), type: full ? 'إتقان' : 'محاولة',
        note: 'مهمة «' + bank[0] + '»: أتقن ' + parts.join(' و') + '.' + (full ? ' أتقن المهارات الثلاث معًا.' : '')
      });
      s.lastActive = today();
      save(data);
      flashMsg = 'سُجلت المحاولة بنجاح: أتقن ' + parts.join(' و') + '.';
      route();
    };
    var up = app.querySelector('#upBtn');
    if (up && canUp) up.onclick = function () {
      s.log.push({ date: today(), type: 'إتقان', note: 'أتقن مستوى «' + LEVELS[s.level].name + '» قراءةً وكتابةً وإملاءً وصعد خطوة.' });
      s.level++;
      s.lastActive = today();
      save(data);
      location.hash = '#/certificate/' + s.id;
    };
  }

  function pageCertificate(app, id) {
    var data = load();
    var s = findStudent(data, id);
    if (!s) { route(); return; }
    app.innerHTML = topbar('') +
      '<div class="cert">' +
      '<div class="slogan" style="color:var(--gold);font-weight:700">بسم الله الرحمن الرحيم</div>' +
      '<h2>شهادة تقدير</h2>' +
      '<p>يشهد تطبيق خُطوة بأن الطالب</p>' +
      '<div class="who">' + esc(s.name) + '</div>' +
      '<p>قد صعد خطوة جديدة على سلم التميز، وأصبح في مستوى</p>' +
      '<div class="who" style="color:var(--green)">«' + esc(LEVELS[s.level].name) + '»</div>' +
      '<p>فأحسن وأجاد، ونتمنى له مزيدًا من التقدم.</p>' +
      '<p class="muted" style="margin-top:14px">التاريخ: ' + esc(today()) + ' — معًا نحو التميز</p>' +
      '</div>' +
      '<div style="display:flex;gap:8px">' +
      '<button class="btn gold" id="printBtn">طباعة الشهادة</button>' +
      '<a class="btn ghost" href="#/student/' + s.id + '">عودة لملف الطالب</a>' +
      '</div>' + credit();
    app.querySelector('#printBtn').onclick = function () { window.print(); };
  }

  function pageDiagnose(app) {
    var data = load();
    var students = allStudents(data);
    var h = topbar('#/diagnose') +
      '<div class="card"><h2>تشخيص أولي جديد</h2>' +
      '<p class="muted">جلسة قصيرة مع الطالب: يقرأ ويكتب ويملي، وأنت تسجل بلمسة واحدة. يبدأ التطبيق من أسفل السلم ويتوقف عند أول تعثر، ويقترح المستوى — والقرار الأخير لك.</p>' +
      '<div class="rows" style="margin-top:10px">';
    students.forEach(function (s) {
      h += '<div class="rowline"><span>' + esc(s.name) + '</span>' +
        '<span class="badge green">' + esc(LEVELS[s.level].name) + '</span>' +
        '<button class="btn small" data-st="' + s.id + '">بدء التشخيص</button></div>';
    });
    app.innerHTML = h + '</div></div>' + credit();
    app.querySelectorAll('[data-st]').forEach(function (b) {
      b.onclick = function () { runDiagnosis(app, b.getAttribute('data-st'), 0); };
    });
  }

  function runDiagnosis(app, stId, lv) {
    var data = load();
    var s = findStudent(data, stId);
    if (!s) { route(); return; }
    if (lv >= LEVELS.length) { finishDiagnosis(app, stId, LEVELS.length - 1); return; }
    var item = LEVELS[lv].items[Math.floor(Math.random() * LEVELS[lv].items.length)];
    app.innerHTML = topbar('') +
      '<div class="card"><h2>تشخيص: ' + esc(s.name) + '</h2>' +
      '<p class="muted">الخطوة ' + (lv + 1) + ' من ' + LEVELS.length + ' — مستوى «' + esc(LEVELS[lv].name) + '». اعرض على الطالب ما يلي ليقرأه ويكتبه ويمليه:</p>' +
      '<div class="diag-item">' + esc(item) + '</div>' +
      '<div class="diag-actions">' +
      '<button class="btn green" id="okBtn">أتقن قراءةً وكتابةً وإملاءً</button>' +
      '<button class="btn" id="noBtn" style="background:var(--red)">تعثر</button>' +
      '</div></div>' + credit();
    app.querySelector('#okBtn').onclick = function () { runDiagnosis(app, stId, lv + 1); };
    app.querySelector('#noBtn').onclick = function () { finishDiagnosis(app, stId, lv); };
  }

  function finishDiagnosis(app, stId, suggested) {
    var data = load();
    var s = findStudent(data, stId);
    if (!s) { route(); return; }
    var h = topbar('') +
      '<div class="card"><h2>نتيجة التشخيص</h2>' +
      '<p>يقترح التطبيق المستوى: <span class="badge gold">' + esc(LEVELS[suggested].name) + '</span></p>' +
      '<p class="muted">التقدير النهائي لك أنت؛ يمكنك تعديل المستوى قبل الاعتماد:</p>' +
      '<div class="skill-checks"><select id="lvSel" style="padding:10px;border-radius:8px;border:1px solid var(--line);font-family:inherit;font-size:15px">';
    LEVELS.forEach(function (lv, i) {
      h += '<option value="' + i + '"' + (i === suggested ? ' selected' : '') + '>' + (i + 1) + '. ' + esc(lv.name) + '</option>';
    });
    h += '</select></div>' +
      '<button class="btn green block" id="okFinal">اعتماد المستوى</button></div>' + credit();
    app.innerHTML = h;
    app.querySelector('#okFinal').onclick = function () {
      var chosen = parseInt(app.querySelector('#lvSel').value, 10);
      s.level = chosen;
      s.log.push({ date: today(), type: 'تشخيص', note: 'تشخيص جديد: اعتمد المعلم مستوى «' + LEVELS[chosen].name + '».' });
      s.lastActive = today();
      save(data);
      flashMsg = 'تم اعتماد مستوى «' + LEVELS[chosen].name + '» بنجاح، وهذه نتيجة التشخيص محفوظة في ملف الطالب أدناه.';
      location.hash = '#/student/' + s.id;
    };
  }

  function pageReport(app) {
    var data = load();
    var students = allStudents(data);
    var h = topbar('#/report') +
      '<div class="card"><h2>التقرير الدوري</h2>' +
      '<p class="muted">ملخص الجهد والنتيجة، يصلح للعرض أمام الإدارة أو في مجلس الآباء. بيانات تجريبية.</p>' +
      '<p>منذ ' + esc(data.created) + ': يتابع التطبيق ' + students.length + ' طلابًا في ' + data.classes.length + ' فصلًا.</p></div>' +
      '<div class="card"><h3>تقدم الطلاب</h3><div class="rows">';
    students.forEach(function (s) {
      var m = s.log.filter(function (e) { return e.type === 'إتقان'; }).length;
      h += '<div class="rowline"><span>' + esc(s.name) + '</span>' +
        '<span class="badge green">' + esc(LEVELS[s.level].name) + '</span>' +
        '<span class="badge">' + m + ' إتقان</span></div>';
    });
    h += '</div></div>';
    app.innerHTML = h + credit();
  }

  function pageParent(app, tok) {
    var data = load();
    var s = findByToken(data, tok);
    if (!s) {
      app.innerHTML = '<div class="splash"><div class="logo">خُ</div>' +
        '<div class="card"><h2>رابط غير صحيح</h2><p>هذا الرابط لا يقود إلى صفحة طالب. تأكد من نسخه كاملًا.</p></div></div>' + credit();
      return;
    }
    var week = Date.now() - 7 * 86400000;
    var wins = s.log.filter(function (e) { return e.type === 'إتقان' && new Date(e.date).getTime() > week; });
    var bank = TASK_BANK[s.level];
    var h = '<div class="parent-hero">' +
      '<div class="slogan">خُطوة — معًا نحو التميز</div>' +
      '<h1>متابعة الطالب: ' + esc(s.name) + '</h1>' +
      '<div class="slogan">ولي الأمر: ' + esc(s.parentName) + '</div>' +
      '</div>' +
      '<div class="card"><h2>خطوة ابنك الحالية</h2>' + ladderHtml(s.level) + '</div>' +
      '<div class="card"><h2>إنجازات هذا الأسبوع</h2>';
    if (wins.length) {
      wins.forEach(function (w) { h += '<div class="win">🏆 ' + esc(w.note) + ' <span class="muted">(' + esc(w.date) + ')</span></div>'; });
    } else {
      h += '<p class="muted">لا إنجازات جديدة هذا الأسبوع، وابنك مستمر على خطته.</p>';
    }
    h += '</div>' +
      '<div class="card"><h2>المهمة المرسلة إليك</h2>' +
      '<p><b>' + esc(bank[0]) + '</b></p><p class="muted">' + esc(bank[1]) + ' — ساعد ابنك في البيت بما يوافق مستواه.</p></div>' +
      '<div class="card"><h2>كلمة لك</h2><p>' + ENCOURAGE[Math.floor(Math.random() * ENCOURAGE.length)] + '</p></div>';
    app.innerHTML = h + credit();
  }

  /* ---------- التوجيه ---------- */
  function route() {
    var app = document.getElementById('app');
    var h = location.hash || '#/';
    var m;
    if (h === '#/' || h === '#') pageHome(app);
    else if (h === '#/dashboard') pageDashboard(app);
    else if (h === '#/students') pageStudents(app);
    else if ((m = h.match(/^#\/student\/(.+)$/))) pageStudent(app, m[1]);
    else if ((m = h.match(/^#\/certificate\/(.+)$/))) pageCertificate(app, m[1]);
    else if (h === '#/diagnose') pageDiagnose(app);
    else if (h === '#/report') pageReport(app);
    else if ((m = h.match(/^#\/parent\/(.+)$/))) pageParent(app, m[1]);
    else pageHome(app);
  }

  window.addEventListener('hashchange', route);
  route();
})();
