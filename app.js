/* خُطوة — تطبيق متابعة الطلاب في اللغة العربية
   نسخة تجريبية ببيانات وهمية — فكرة وتنفيذ الأستاذ سويلم أحمد
   v3: مزامنة سحابية مجانية عبر GitHub — رابط ولي الأمر يعمل من أي جهاز */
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
  var LS_GH = 'khutwa_gh_token';
  var LS_SYNC = 'khutwa_last_sync';
  var REPO = 'sweilam75-create/khutwa';
  var RAW_BASE = 'https://raw.githubusercontent.com/' + REPO + '/main/';
  var APP_BASE = 'https://sweilam75-create.github.io/khutwa/';
  var SETUP_WINDOW_MS = 2 * 3600000;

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

  /* ---------- التشفير والمزامنة ---------- */
  /* مبدأ العمل: بيانات كل طالب تُشفَّر بمفتاح خاص به لا يغادر جهاز المعلم
     إلا داخل رابط ولي الأمر نفسه. الملفات المنشورة على GitHub نص مشفر
     لا يُقرأ دون الرابط، واسم الملف بصمة لا تدل على الطالب. */

  function b64url(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function b64(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function sha256hex(str) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function (buf) {
      var b = new Uint8Array(buf), h = '';
      for (var i = 0; i < b.length; i++) h += ('0' + b[i].toString(16)).slice(-2);
      return h;
    });
  }
  function aesKey(keyBytes) {
    return crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
  }
  function encryptJSON(keyBytes, obj) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return aesKey(keyBytes).then(function (k) {
      return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, new TextEncoder().encode(JSON.stringify(obj)));
    }).then(function (buf) {
      return { v: 1, iv: b64(iv), ct: b64(new Uint8Array(buf)) };
    });
  }
  function decryptJSON(keyBytes, payload) {
    var iv = b64urlDecode(payload.iv);
    var ct = b64urlDecode(payload.ct);
    return aesKey(keyBytes).then(function (k) {
      return crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, k, ct);
    }).then(function (buf) {
      return JSON.parse(new TextDecoder().decode(buf));
    });
  }

  function ghToken() { return localStorage.getItem(LS_GH) || ''; }
  function setGhToken(t) { t ? localStorage.setItem(LS_GH, t) : localStorage.removeItem(LS_GH); }
  function lastSync() { return localStorage.getItem(LS_SYNC) || ''; }

  function ghApi(method, path, body) {
    return fetch('https://api.github.com' + path, {
      method: method,
      headers: {
        'Authorization': 'token ' + ghToken(),
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      if (r.status === 404) return null;
      if (!r.ok) return r.text().then(function (t) { throw new Error('GitHub ' + r.status + ': ' + t.slice(0, 200)); });
      return r.json();
    });
  }

  function projection(s) {
    return {
      studentName: s.name,
      parentName: s.parentName,
      className: s._class ? s._class.name : '',
      levelIdx: s.level,
      levelName: LEVELS[s.level].name,
      levels: LEVELS.map(function (l) { return l.name; }),
      task: TASK_BANK[s.level],
      log: s.log.slice(-6).reverse().map(function (e) { return { date: e.date, type: e.type, note: e.note }; }),
      updated: new Date().toISOString()
    };
  }

  function ensureParentKey(s) {
    if (!s.parentKey) s.parentKey = b64url(crypto.getRandomValues(new Uint8Array(32)));
  }

  var syncState = { running: false, msg: '' };

  function publishAll(data, done) {
    if (!ghToken()) { if (done) done('غير مربوط'); return; }
    if (syncState.running) { if (done) done('جارٍ'); return; }
    syncState.running = true;
    renderSyncBadge();
    ghApi('GET', '/repos/' + REPO + '/git/trees/main:data/p').then(function (tree) {
      var shas = {};
      if (tree && tree.tree) tree.tree.forEach(function (n) { shas[n.path] = n.sha; });
      var students = allStudents(data);
      var chain = Promise.resolve();
      students.forEach(function (s) {
        chain = chain.then(function () {
          ensureParentKey(s);
          return sha256hex(s.parentToken).then(function (hash) {
            return encryptJSON(b64urlDecode(s.parentKey), projection(s)).then(function (payload) {
              var body = {
                message: 'مزامنة بيانات ولي أمر (مشفرة)',
                content: btoa(JSON.stringify(payload))
              };
              if (shas[hash + '.json']) body.sha = shas[hash + '.json'];
              return ghApi('PUT', '/repos/' + REPO + '/contents/data/p/' + hash + '.json', body);
            });
          });
        });
      });
      return chain;
    }).then(function () {
      save(data);
      localStorage.setItem(LS_SYNC, new Date().toISOString());
      syncState.running = false; syncState.msg = '';
      renderSyncBadge();
      if (done) done(null);
    }).catch(function (e) {
      syncState.running = false; syncState.msg = String(e && e.message || e);
      renderSyncBadge();
      if (done) done(syncState.msg);
    });
  }

  var publishTimer = null;
  function schedulePublish(data) {
    if (!ghToken()) return;
    clearTimeout(publishTimer);
    publishTimer = setTimeout(function () { publishAll(data); }, 1500);
  }

  function renderSyncBadge() {
    var el = document.getElementById('syncBadge');
    if (!el) return;
    if (!ghToken()) { el.innerHTML = '<span class="badge">المزامنة غير مفعّلة على هذا الجهاز</span>'; return; }
    if (syncState.running) { el.innerHTML = '<span class="badge gold">جارٍ نشر التحديثات…</span>'; return; }
    if (syncState.msg) { el.innerHTML = '<span class="badge red">تعذرت المزامنة — تحقق من الاتصال</span>'; return; }
    var ls = lastSync();
    el.innerHTML = '<span class="badge green">المزامنة مفعّلة' + (ls ? ' — آخر نشر: ' + esc(ls.slice(0, 16).replace('T', ' ')) : '') + '</span>';
  }

  function parentLink(s) {
    ensureParentKey(s);
    return APP_BASE + '#/p/' + s.parentToken + '.' + s.parentKey;
  }

  function deleteParentFile(oldToken, done) {
    sha256hex(oldToken).then(function (hash) {
      return ghApi('GET', '/repos/' + REPO + '/contents/data/p/' + hash + '.json').then(function (f) {
        if (!f || !f.sha) { if (done) done(); return; }
        return ghApi('DELETE', '/repos/' + REPO + '/contents/data/p/' + hash + '.json', {
          message: 'إلغاء رابط ولي أمر', sha: f.sha
        }).then(function () { if (done) done(); });
      });
    }).catch(function () { if (done) done(); });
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

  function ladderHtmlNames(names, current) {
    var h = '<div class="ladder">';
    names.forEach(function (nm, i) {
      var cls = i < current ? 'step done' : (i === current ? 'step current' : 'step');
      var mark = i < current ? '✓' : (i + 1);
      h += '<div class="' + cls + '"><span class="n">' + mark + '</span><div><b>' + esc(nm) + '</b>' +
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
      '<div class="card"><h3>المزامنة السحابية (روابط أولياء الأمور)</h3>' +
      '<div id="syncBadge"></div>' +
      '<p class="muted">عند تفعيلها تُنشر بيانات كل طالب مشفرةً إلى حساب GitHub، فيعمل رابط ولي الأمر من أي جهاز. بدونها يعمل الرابط على هذا الجهاز فقط.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn small" id="syncNowBtn">نشر التحديثات الآن</button>' +
      (ghToken() ? '<button class="btn small ghost" id="unlinkBtn">إلغاء تفعيل المزامنة على هذا الجهاز</button>' : '') +
      '</div></div>' +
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
    renderSyncBadge();
    app.querySelector('#syncNowBtn').onclick = function () {
      if (!ghToken()) { alert('المزامنة غير مفعّلة على هذا الجهاز بعد. افتح رابط الإعداد الذي أرسله لك مساعدك على هذا الجهاز أولًا.'); return; }
      publishAll(data, function (err) {
        flashMsg = err ? 'تعذر النشر: تحقق من الاتصال ثم أعد المحاولة.' : 'تم نشر التحديثات بنجاح؛ روابط أولياء الأمور محدثة الآن.';
        route();
      });
    };
    var un = app.querySelector('#unlinkBtn');
    if (un) un.onclick = function () {
      if (!confirm('إلغاء تفعيل المزامنة على هذا الجهاز؟ (روابط أولياء الأمور المنشورة سابقًا تبقى كما هي)')) return;
      setGhToken('');
      route();
    };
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
      schedulePublish(data);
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
    var link = parentLink(s);
    save(data);
    h += '<div class="card"><h3>رابط ولي الأمر</h3>' +
      '<p class="muted">يرى ولي الأمر مستوى ابنه والمهام المرسلة إليه فقط، بلا حساب. الرابط خاص بهذا الطالب وحده، ويعمل من أي جهاز ' +
      (ghToken() ? 'لأن المزامنة مفعّلة.' : 'بعد تفعيل المزامنة؛ أما الآن فيعمل على هذا الجهاز فقط.') + '</p>' +
      '<div class="linkbox">' + esc(link) + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
      '<button class="btn small" id="copyBtn">نسخ الرابط</button>' +
      '<a class="btn small green" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('سلامًا عليكم، هذا رابط متابعة ' + s.name + ' في تطبيق خُطوة: ' + link) + '">إرساله عبر واتساب</a>' +
      '<button class="btn small ghost" id="revokeBtn">إلغاء هذا الرابط</button>' +
      '</div>' +
      '<p class="muted" style="margin-top:6px">زر «إلغاء هذا الرابط» يوقف الرابط الحالي نهائيًا ويصنع رابطًا جديدًا عند الحاجة.</p></div>';

    /* السجل */
    h += '<div class="card"><h3>سجل المتابعة</h3><ul class="clean">';
    s.log.slice().reverse().forEach(function (e) {
      h += '<li><span class="badge">' + esc(e.date) + '</span> <b>' + esc(e.type) + '</b> — ' + esc(e.note) + '</li>';
    });
    app.innerHTML = h + '</ul></div>' + credit();

    app.querySelector('#copyBtn').onclick = function () {
      var done = function () { flashMsg = 'نُسخ الرابط؛ أرسله لولي الأمر بأي وسيلة.'; route(); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(link).then(done, function () { prompt('انسخ الرابط:', link); });
      } else { prompt('انسخ الرابط:', link); }
    };
    app.querySelector('#revokeBtn').onclick = function () {
      if (!confirm('إلغاء رابط ولي الأمر الحالي لـ«' + s.name + '»؟ لن يعمل الرابط القديم بعدها.')) return;
      var oldTok = s.parentToken;
      s.parentToken = token(24);
      s.parentKey = b64url(crypto.getRandomValues(new Uint8Array(32)));
      s.log.push({ date: today(), type: 'خصوصية', note: 'أُلغي رابط ولي الأمر السابق وصدر رابط جديد.' });
      save(data);
      if (ghToken()) deleteParentFile(oldTok, function () { publishAll(data); });
      flashMsg = 'أُلغي الرابط السابق نهائيًا؛ انسخ الرابط الجديد وأرسله لولي الأمر.';
      route();
    };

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
      schedulePublish(data);
      flashMsg = 'سُجلت المحاولة بنجاح: أتقن ' + parts.join(' و') + '.';
      route();
    };
    var up = app.querySelector('#upBtn');
    if (up && canUp) up.onclick = function () {
      s.log.push({ date: today(), type: 'إتقان', note: 'أتقن مستوى «' + LEVELS[s.level].name + '» قراءةً وكتابةً وإملاءً وصعد خطوة.' });
      s.level++;
      s.lastActive = today();
      save(data);
      schedulePublish(data);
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
      schedulePublish(data);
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

  /* صفحة ولي الأمر السحابية: #/p/<token>.<key> — تعمل من أي جهاز */
  function pageParentCloud(app, seg) {
    var dot = seg.indexOf('.');
    var tok = dot > 0 ? seg.slice(0, dot) : seg;
    var key = dot > 0 ? seg.slice(dot + 1) : '';
    app.innerHTML = '<div class="splash"><div class="logo">خُ</div>' +
      '<div class="card"><h2>خُطوة</h2><p class="muted">جارٍ تحميل بيانات الطالب…</p></div></div>' + credit();

    function fail(msg) {
      /* محاولة أخيرة: البيانات المحلية على جهاز المعلم (روابط العرض القديمة) */
      var s = findByToken(load(), tok);
      if (s) { renderParentLocal(app, s); return; }
      app.innerHTML = '<div class="splash"><div class="logo">خُ</div>' +
        '<div class="card"><h2>تعذر فتح الرابط</h2><p>' + esc(msg) + '</p></div></div>' + credit();
    }

    if (!key) { fail('الرابط غير مكتمل؛ انسخه كاملًا من الرسالة التي أرسلها المعلم.'); return; }

    sha256hex(tok).then(function (hash) {
      var path = 'data/p/' + hash + '.json';
      /* المصدر الأول: واجهة GitHub (حديثة فورًا). الاحتياطي: ملف raw (قد يتأخر دقائق للتخزين المؤقت) */
      return fetch('https://api.github.com/repos/' + REPO + '/contents/' + path + '?ref=main', {
        headers: { 'Accept': 'application/vnd.github.raw' }
      }).then(function (r) {
        if (r.ok) return r.json();
        return fetch(RAW_BASE + path + '?t=' + Date.now()).then(function (r2) {
          if (!r2.ok) throw new Error('http ' + r2.status);
          return r2.json();
        });
      });
    }).then(function (payload) {
      return decryptJSON(b64urlDecode(key), payload);
    }).then(function (p) {
      renderParentCloud(app, p);
    }).catch(function () {
      fail('قد يكون المعلم ألغى هذا الرابط، أو لم تُنشر البيانات بعد. تواصل معه ليرسل لك الرابط الجديد.');
    });
  }

  function renderParentCloud(app, p) {
    var week = Date.now() - 7 * 86400000;
    var wins = (p.log || []).filter(function (e) { return e.type === 'إتقان' && new Date(e.date).getTime() > week; });
    var h = '<div class="parent-hero">' +
      '<div class="slogan">خُطوة — معًا نحو التميز</div>' +
      '<h1>متابعة الطالب: ' + esc(p.studentName) + '</h1>' +
      '<div class="slogan">ولي الأمر: ' + esc(p.parentName) + '</div>' +
      '</div>' +
      '<div class="card"><h2>خطوة ابنك الحالية</h2>' + ladderHtmlNames(p.levels, p.levelIdx) + '</div>' +
      '<div class="card"><h2>إنجازات هذا الأسبوع</h2>';
    if (wins.length) {
      wins.forEach(function (w) { h += '<div class="win">🏆 ' + esc(w.note) + ' <span class="muted">(' + esc(w.date) + ')</span></div>'; });
    } else {
      h += '<p class="muted">لا إنجازات جديدة هذا الأسبوع، وابنك مستمر على خطته.</p>';
    }
    h += '</div>' +
      '<div class="card"><h2>المهمة المرسلة إليك</h2>' +
      '<p><b>' + esc(p.task[0]) + '</b></p><p class="muted">' + esc(p.task[1]) + ' — ساعد ابنك في البيت بما يوافق مستواه.</p></div>' +
      '<div class="card"><h2>كلمة لك</h2><p>' + ENCOURAGE[Math.floor(Math.random() * ENCOURAGE.length)] + '</p></div>' +
      '<p class="muted" style="text-align:center">آخر تحديث من المعلم: ' + esc(String(p.updated || '').slice(0, 16).replace('T', ' ')) + '</p>';
    app.innerHTML = h + credit();
  }

  /* صفحة ولي الأمر المحلية (توافق قديم / معاينة على جهاز المعلم) */
  function pageParent(app, tok) {
    var data = load();
    var s = findByToken(data, tok);
    if (!s) {
      app.innerHTML = '<div class="splash"><div class="logo">خُ</div>' +
        '<div class="card"><h2>رابط غير صحيح</h2><p>هذا الرابط لا يقود إلى صفحة طالب. تأكد من نسخه كاملًا.</p></div></div>' + credit();
      return;
    }
    renderParentLocal(app, s);
  }

  function renderParentLocal(app, s) {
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

  /* صفحة الإعداد: #/setup/<code> — تفعل المزامنة على جهاز المعلم */
  function pageSetup(app, code) {
    app.innerHTML = '<div class="splash"><div class="logo">خُ</div>' +
      '<div class="card"><h2>تفعيل المزامنة</h2><p class="muted">جارٍ تفعيل المزامنة السحابية على هذا الجهاز…</p></div></div>' + credit();
    sha256hex(code).then(function (hash) {
      var path = 'data/setup/' + hash + '.json';
      return fetch('https://api.github.com/repos/' + REPO + '/contents/' + path + '?ref=main', {
        headers: { 'Accept': 'application/vnd.github.raw' }
      }).then(function (r) {
        if (r.ok) return r.json();
        return fetch(RAW_BASE + path + '?t=' + Date.now()).then(function (r2) {
          if (!r2.ok) throw new Error('http ' + r2.status);
          return r2.json();
        });
      });
    }).then(function (payload) {
      if (!payload.exp || Date.now() > payload.exp) throw new Error('expired');
      return sha256hex('khutwa-setup:' + code).then(function (khex) {
        var kb = new Uint8Array(32);
        for (var i = 0; i < 32; i++) kb[i] = parseInt(khex.slice(i * 2, i * 2 + 2), 16);
        return decryptJSON(kb, payload);
      });
    }).then(function (plain) {
      if (!plain || !plain.gh) throw new Error('bad');
      setGhToken(plain.gh);
      app.innerHTML = '<div class="splash"><div class="logo">خُ</div>' +
        '<div class="card"><h2>تم تفعيل المزامنة ✓</h2>' +
        '<p>أصبحت روابط أولياء الأمور تعمل من أي جهاز الآن. كل تحديث تسجله في التطبيق سيصلهم تلقائيًا.</p>' +
        '<a class="btn block" href="#/dashboard">إلى لوحة التحكم</a></div></div>' + credit();
      publishAll(load());
    }).catch(function () {
      app.innerHTML = '<div class="splash"><div class="logo">خُ</div>' +
        '<div class="card"><h2>رابط الإعداد لم يعد صالحًا</h2>' +
        '<p>روابط الإعداد تنتهي صلاحيتها خلال ساعتين. اطلب من مساعدك رابط إعداد جديدًا.</p></div></div>' + credit();
    });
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
    else if ((m = h.match(/^#\/p\/(.+)$/))) pageParentCloud(app, m[1]);
    else if ((m = h.match(/^#\/setup\/(.+)$/))) pageSetup(app, m[1]);
    else if ((m = h.match(/^#\/parent\/(.+)$/))) pageParent(app, m[1]);
    else pageHome(app);
  }

  window.addEventListener('hashchange', route);
  route();
})();
