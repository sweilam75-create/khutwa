/* خطوة v2 — نظام المهارات الاثنتي عشرة ونموذج الإتقان الرباعي
   وفق وثيقة الرؤية المعتمدة — فكرة وتنفيذ الأستاذ سويلم أحمد
   يُحمَّل بعد skills.js (خارطة STAGES) */
(function () {
  'use strict';

  var STATES = ['لم يبدأ', 'يتعلم', 'أتقن', 'يحتاج مراجعة'];
  var STATE_CLS = ['', 'learning', 'mastered', 'review'];

  var LS_KEY = 'khutwa_data_v2';
  var LS_GH = 'khutwa_gh_token';
  var LS_SYNC = 'khutwa_last_sync';
  var REPO = 'sweilam75-create/khutwa';
  var RAW_BASE = 'https://raw.githubusercontent.com/' + REPO + '/main/';
  var APP_BASE = 'https://sweilam75-create.github.io/khutwa/';

  var flashMsg = null;
  function flashHtml() { if (!flashMsg) return ''; var m = '<div class="flash">' + esc(flashMsg) + '</div>'; flashMsg = null; return m; }

  function token(n) {
    var c = 'abcdefghjkmnpqrstuvwxyz23456789', s = '';
    for (var i = 0; i < n; i++) s += c[Math.floor(Math.random() * c.length)];
    return s;
  }
  function today() { return new Date().toISOString().slice(0, 10); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------- نموذج البيانات ---------- */
  function defaultSettings() {
    return { mastery: { pct: 90, consecutive: 2, trials: 5, reviewDays: 14 } };
  }

  function newStudent(name, cls) {
    return {
      id: 'st' + Date.now() + Math.floor(Math.random() * 100),
      name: name, parentName: '',
      parentToken: token(24), parentKey: null,
      skills: {}, /* "g:i" -> {hits:[[t,f,...]...], state:0..3, mastered:date} */
      log: [{ date: today(), type: 'إضافة', note: 'أضيف للتطبيق؛ بانتظار التشخيص الأولي.' }],
      lastActive: today()
    };
  }

  function seedData() {
    var c = { id: 'c1', name: 'الفصل التجريبي أ', students: [] };
    for (var i = 0; i < 4; i++) {
      var s = newStudent('طالب تجريبي ' + (i + 1));
      s.parentName = 'ولي أمر تجريبي ' + (i + 1);
      c.students.push(s);
    }
    return { version: 2, settings: defaultSettings(), classes: [c], created: today() };
  }

  function migrateV1(old) {
    /* بيانات v1: مستوى واحد لكل طالب على سلم من 8. نحوّلها: من بلغ مستوى L
       نعتبر المراحل المناظرة له متقنة. خريطة تقريبية: 0,1->مرحلة 2,3 | 2->4 | 3,4,5->5,6 | 6->8(جمل) | 7->9 */
    var d = seedData();
    d.created = old.created || today();
    d.classes = old.classes.map(function (c) {
      return {
        id: c.id, name: c.name,
        students: c.students.map(function (os) {
          var s = newStudent(os.name);
          s.id = os.id; s.parentName = os.parentName;
          s.parentToken = os.parentToken; s.parentKey = os.parentKey || null;
          s.log = os.log || s.log; s.lastActive = os.lastActive || today();
          var upto = [2, 3, 4, 5, 6, 6, 8, 9][Math.min(os.level || 0, 7)];
          for (var g = 0; g < upto && g < STAGES.length; g++) {
            for (var i = 0; i < STAGES[g].skills.length; i++) {
              s.skills[g + ':' + i] = { hits: [], state: 2, mastered: old.created || today() };
            }
          }
          return s;
        })
      };
    });
    return d;
  }

  function load() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) return JSON.parse(raw);
      var old = localStorage.getItem('khutwa_data_v1');
      if (old) { var m = migrateV1(JSON.parse(old)); save(m); return m; }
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
  function skillOf(s, g, i) {
    var k = s.skills[g + ':' + i];
    if (!k) { k = { hits: [], state: 0 }; s.skills[g + ':' + i] = k; }
    return k;
  }

  /* إحصاءات طالب */
  function stageStats(s, g) {
    var t = STAGES[g].skills.length, m = 0, learning = 0;
    for (var i = 0; i < t; i++) {
      var k = s.skills[g + ':' + i];
      if (k && k.state === 2) m++;
      else if (k && (k.state === 1 || k.state === 3)) learning++;
    }
    return { total: t, mastered: m, learning: learning, pct: t ? Math.round(100 * m / t) : 0 };
  }
  function overallPct(s) {
    var t = 0, m = 0;
    for (var g = 0; g < STAGES.length; g++) { var st = stageStats(s, g); t += st.total; m += st.mastered; }
    return t ? Math.round(100 * m / t) : 0;
  }
  function currentStage(s) {
    for (var g = 0; g < STAGES.length; g++) {
      var st = stageStats(s, g);
      if (st.mastered < st.total) return g;
    }
    return STAGES.length - 1;
  }
  function needsReview(s, settings) {
    var out = [], rd = (settings.mastery.reviewDays || 14) * 86400000;
    for (var key in s.skills) {
      var k = s.skills[key];
      if (k.state === 2 && k.mastered && (Date.now() - new Date(k.mastered).getTime()) > rd) out.push(key);
      if (k.state === 3) out.push(key);
    }
    return out;
  }
  /* توصية: أول مهارة غير متقنة في أول مرحلة غير مكتملة */
  function nextSkill(s) {
    var g = currentStage(s);
    for (var i = 0; i < STAGES[g].skills.length; i++) {
      var k = s.skills[g + ':' + i];
      if (!k || k.state !== 2) return { g: g, i: i };
    }
    return { g: g, i: 0 };
  }

  /* تسجيل جلسة تدريب على مهارة: results مصفوفة true/false */
  function recordSession(data, s, g, i, results) {
    var set = data.settings.mastery;
    var k = skillOf(s, g, i);
    k.hits.push(results);
    if (k.hits.length > 12) k.hits = k.hits.slice(-12);
    var score = Math.round(100 * results.filter(Boolean).length / results.length);
    var recent = k.hits.slice(-set.consecutive);
    var allPass = recent.length >= set.consecutive && recent.every(function (h) {
      return Math.round(100 * h.filter(Boolean).length / h.length) >= set.pct;
    });
    var wasMastered = k.state === 2;
    if (allPass) { k.state = 2; k.mastered = today(); }
    else if (wasMastered) { k.state = 3; }
    else k.state = 1;
    s.lastActive = today();
    var txt = score + '%';
    s.log.push({
      date: today(), type: allPass && !wasMastered ? 'إتقان' : 'تدريب',
      note: (allPass && !wasMastered ? 'أتقن مهارة' : 'تدريب على مهارة') + ' «' + STAGES[g].skills[i] + '» (' + STAGES[g].name + ') — ' + txt + (k.state === 3 ? ' — تحتاج مراجعة.' : '.')
    });
    return k.state;
  }
/* خطوة v2 — المزامنة والتشفير (نفس آلية النسخة الأولى) + عناصر واجهة مشتركة */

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
      if (!r.ok) return r.text().then(function (t) { throw new Error('GitHub ' + r.status); });
      return r.json();
    });
  }

  function projection(s) {
    var stages = STAGES.map(function (st, g) {
      var x = stageStats(s, g);
      return { name: st.name, total: x.total, mastered: x.mastered, pct: x.pct };
    });
    var cur = currentStage(s);
    var nx = nextSkill(s);
    return {
      studentName: s.name,
      parentName: s.parentName,
      className: s._class ? s._class.name : '',
      overall: overallPct(s),
      stages: stages,
      currentStage: cur,
      currentStageName: STAGES[cur].name,
      nextSkillName: STAGES[nx.g].skills[nx.i],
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
              var body = { message: 'مزامنة بيانات ولي أمر (مشفرة)', content: btoa(JSON.stringify(payload)) };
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

  /* ---------- عناصر واجهة مشتركة ---------- */
  function topbar(active) {
    var links = [
      ['#/', 'الرئيسية'], ['#/dashboard', 'لوحة التحكم'], ['#/students', 'الطلاب'],
      ['#/diagnose', 'تشخيص جديد'], ['#/report', 'التقارير']
    ];
    var nav = '';
    links.forEach(function (l) {
      nav += '<a href="' + l[0] + '"' + (active === l[0] ? ' class="active"' : '') + '>' + l[1] + '</a>';
    });
    return '<div class="topbar"><div class="brand"><img src="icons/icon-192.png" alt="">خطوة<small>معًا نحو التميز</small></div><nav>' + nav + '</nav></div>';
  }

  function credit() {
    return '<div class="footer-credit">فكرة وتنفيذ الأستاذ سويلم أحمد — نسخة تجريبية ببيانات وهمية</div>';
  }

  function stateBadge(st) {
    return '<span class="badge st-' + STATE_CLS[st] + '">' + STATES[st] + '</span>';
  }

  /* خريطة المراحل لطالب: ١٢ مرحلة بنسبة إتقان */
  function stageMapHtml(s) {
    var h = '<div class="ladder">';
    STAGES.forEach(function (st, g) {
      var x = stageStats(s, g);
      var cls = x.mastered === x.total ? 'step done' : (x.mastered > 0 || x.learning > 0 ? 'step current' : 'step');
      var mark = x.mastered === x.total ? '✓' : (g + 1);
      h += '<div class="' + cls + '"><span class="n">' + mark + '</span><div><b>' + esc(st.name) + '</b>' +
        ' <span class="badge">' + x.mastered + '/' + x.total + '</span>' +
        (x.mastered === x.total ? '' : (x.mastered > 0 || x.learning > 0 ? ' <span class="badge gold">المرحلة الحالية</span>' : '')) +
        '</div></div>';
    });
    return h + '</div>';
  }
/* خطوة v2 — صفحات المعلم (١) */

  function pageHome(app) {
    app.innerHTML =
      '<div class="splash">' +
      '<img class="brand-logo" src="icons/icon-192.png" alt="شعار خطوة">' +
      '<h1>خطوة</h1>' +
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

    /* المهارات الأكثر احتياجًا في الفصل */
    var weak = {};
    students.forEach(function (s) {
      for (var g = 0; g < STAGES.length; g++) {
        for (var i = 0; i < STAGES[g].skills.length; i++) {
          var k = s.skills[g + ':' + i];
          if (k && (k.state === 1 || k.state === 3)) {
            var key = g + ':' + i;
            weak[key] = (weak[key] || 0) + 1;
          }
        }
      }
    });
    var weakList = Object.keys(weak).map(function (k) {
      var p = k.split(':');
      return { g: +p[0], i: +p[1], n: weak[k] };
    }).sort(function (a, b) { return b.n - a.n; }).slice(0, 6);

    var reviewCount = students.reduce(function (n, s) { return n + needsReview(s, data.settings).length; }, 0);
    var masteredTotal = students.reduce(function (n, s) {
      return n + Object.keys(s.skills).filter(function (k) { return s.skills[k].state === 2; }).length;
    }, 0);
    var stalled = students.filter(function (s) {
      return (Date.now() - new Date(s.lastActive).getTime()) > 13 * 86400000;
    });

    var h = topbar('#/dashboard') +
      '<div class="notice">تنبيه: هذه نسخة تجريبية ببيانات وهمية للمراجعة فقط.</div>' +
      '<div class="card"><h3>المزامنة السحابية (روابط أولياء الأمور)</h3>' +
      '<div id="syncBadge"></div>' +
      '<p class="muted">عند تفعيلها تُنشر بيانات كل طالب مشفرةً، فيعمل رابط ولي الأمر من أي جهاز.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn small" id="syncNowBtn">نشر التحديثات الآن</button>' +
      (ghToken() ? '<button class="btn small ghost" id="unlinkBtn">إلغاء تفعيل المزامنة على هذا الجهاز</button>' : '') +
      '</div></div>' +
      '<div class="stats">' +
      '<div class="stat"><b>' + students.length + '</b><span>طالبًا</span></div>' +
      '<div class="stat"><b>' + data.classes.length + '</b><span>فصلًا</span></div>' +
      '<div class="stat"><b>' + masteredTotal + '</b><span>مهارة متقنة</span></div>' +
      '<div class="stat"><b>' + reviewCount + '</b><span>مهارة تحتاج مراجعة</span></div>' +
      '</div>';

    if (weakList.length) {
      h += '<div class="card"><h2>المهارات الأكثر احتياجًا في الفصل</h2><div class="rows">';
      weakList.forEach(function (w) {
        h += '<div class="rowline"><span>' + esc(STAGES[w.g].skills[w.i]) + ' <span class="muted">(' + esc(STAGES[w.g].name) + ')</span></span>' +
          '<span class="badge red">' + w.n + ' طالب</span></div>';
      });
      h += '</div></div>';
    }

    if (stalled.length) {
      h += '<div class="card"><h2>تنبيهات التوقف</h2><div class="rows">';
      stalled.forEach(function (s) {
        h += '<div class="rowline"><span>' + esc(s.name) + ' <span class="badge red">لا نشاط منذ أسبوعين</span></span>' +
          '<a class="btn small ghost" href="#/student/' + s.id + '">ملفه</a></div>';
      });
      h += '</div></div>';
    }

    h += '<div class="card"><h2>توزع الطلاب على خارطة المراحل</h2><div class="rows">';
    STAGES.forEach(function (st, g) {
      var n = students.filter(function (s) { return currentStage(s) === g; }).length;
      h += '<div class="rowline"><span>' + (g + 1) + '. ' + esc(st.name) + '</span><span class="badge">' + n + ' طالب</span></div>';
    });
    h += '</div></div>';

    data.classes.forEach(function (c) {
      h += '<div class="card"><h2>' + esc(c.name) + '</h2><div class="rows">';
      c.students.forEach(function (s) {
        h += '<div class="rowline"><span>' + esc(s.name) + '</span>' +
          '<span class="badge green">' + overallPct(s) + '% إتقان</span>' +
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
        '<span class="badge green">' + overallPct(s) + '%</span>' +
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
      var s = newStudent(name + ' (تجريبي)');
      s.parentName = 'ولي أمر ' + name + ' (تجريبي)';
      data.classes[0].students.push(s);
      save(data);
      schedulePublish(data);
      route();
    };
  }
/* خطوة v2 — ملف المهارات الفردي + جلسة التدريب */

  function pageStudent(app, id) {
    var data = load();
    var s = findStudent(data, id);
    if (!s) { app.innerHTML = topbar('') + '<div class="card"><p>الطالب غير موجود.</p></div>'; return; }
    var g0 = currentStage(s);
    var nx = nextSkill(s);

    var h = topbar('') + flashHtml() +
      '<div class="card"><h2>' + esc(s.name) + '</h2>' +
      '<p class="muted">' + esc(s._class.name) + ' — ولي الأمر: ' + esc(s.parentName) + '</p>' +
      '<p style="margin:6px 0"><span class="badge gold">المرحلة الحالية: ' + esc(STAGES[g0].name) + '</span> ' +
      '<span class="badge green">إتقان عام: ' + overallPct(s) + '%</span></p>' +
      stageMapHtml(s) + '</div>';

    /* المهارة التالية الموصى بها */
    h += '<div class="card"><h3>الخطوة التالية الموصى بها</h3>' +
      '<p><b>' + esc(STAGES[nx.g].skills[nx.i]) + '</b> <span class="muted">(' + esc(STAGES[nx.g].name) + ')</span></p>' +
      '<a class="btn green" href="#/train/' + s.id + '/' + nx.g + '/' + nx.i + '">بدء جلسة تدريب عليها</a></div>';

    /* ملف المهارات الفردي — كل مرحلة بمهاراتها وحالاتها */
    h += '<div class="card"><h3>ملف المهارات الفردي</h3>' +
      '<p class="muted">حالة كل مهارة: لم يبدأ · يتعلم · أتقن · يحتاج مراجعة. المهارة تُتقن بتحقيق المعيار في جلستين متتاليتين (قابل للضبط من الإعدادات).</p>';
    STAGES.forEach(function (st, g) {
      var x = stageStats(s, g);
      h += '<details' + (g === g0 ? ' open' : '') + '><summary><b>' + (g + 1) + '. ' + esc(st.name) + '</b> ' +
        '<span class="badge">' + x.mastered + '/' + x.total + '</span>' +
        (x.mastered === x.total ? ' <a class="badge gold" href="#/certificate/' + s.id + '/' + g + '">شهادة إتمام</a>' : '') +
        '</summary><div class="rows" style="margin-top:6px">';
        st.skills.forEach(function (sk, i) {
          var k = skillOf(s, g, i);
          h += '<div class="rowline"><span>' + esc(sk) + '</span>' + stateBadge(k.state) +
            '<a class="btn small ghost" href="#/train/' + s.id + '/' + g + '/' + i + '">تدريب</a></div>';
        });
      h += '</div></details>';
    });
    h += '</div>';

    /* رابط ولي الأمر */
    var link = parentLink(s);
    save(data);
    h += '<div class="card"><h3>رابط ولي الأمر</h3>' +
      '<p class="muted">يرى ولي الأمر تقدم ابنه فقط، بلا حساب، ويعمل الرابط من أي جهاز ' +
      (ghToken() ? 'لأن المزامنة مفعّلة.' : 'بعد تفعيل المزامنة؛ أما الآن فيعمل على هذا الجهاز فقط.') + '</p>' +
      '<div class="linkbox">' + esc(link) + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
      '<button class="btn small" id="copyBtn">نسخ الرابط</button>' +
      '<a class="btn small green" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('سلامًا عليكم، هذا رابط متابعة ' + s.name + ' في تطبيق خطوة: ' + link) + '">إرساله عبر واتساب</a>' +
      '<button class="btn small ghost" id="revokeBtn">إلغاء هذا الرابط</button>' +
      '</div></div>';

    /* السجل */
    h += '<div class="card"><h3>سجل المتابعة</h3><ul class="clean">';
    s.log.slice().reverse().slice(0, 15).forEach(function (e) {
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
  }

  /* جلسة تدريب بقيادة المعلم: ٥ محاولات سريعة ✓/✗ */
  function pageTrain(app, stId, g, i) {
    var data = load();
    var s = findStudent(data, stId);
    if (!s) { route(); return; }
    g = +g; i = +i;
    var set = data.settings.mastery;
    var k = skillOf(s, g, i);
    var results = [];

    function render() {
      var h = topbar('') +
        '<div class="card"><h2>جلسة تدريب: ' + esc(s.name) + '</h2>' +
        '<p><b>' + esc(STAGES[g].skills[i]) + '</b> <span class="muted">(' + esc(STAGES[g].name) + ')</span> ' + stateBadge(k.state) + '</p>' +
        '<p class="muted">درّب الطالب على المهارة، وسجّل نتيجة كل محاولة بلمسة. معيار الإتقان الحالي: ' + set.pct + '% في ' + set.consecutive + ' جلستين متتاليتين.</p>' +
        '<div class="diag-item" style="font-size:20px">' + esc(STAGES[g].skills[i]) + '</div>' +
        '<div class="trials">';
      for (var t = 0; t < set.trials; t++) {
        var r = results[t];
        h += '<div class="trial' + (r === true ? ' ok' : (r === false ? ' no' : '')) + '" data-t="' + t + '">' +
          '<span>محاولة ' + (t + 1) + '</span>' +
          '<button class="btn small green" data-t="' + t + '" data-v="1">✓</button>' +
          '<button class="btn small" style="background:var(--red)" data-t="' + t + '" data-v="0">✗</button>' +
          '</div>';
      }
      h += '</div>' +
        '<button class="btn green block" id="saveSession"' + (results.filter(function (x) { return x !== undefined; }).length < set.trials ? ' disabled' : '') + '>حفظ الجلسة وتحديث الحالة</button>' +
        '<a class="btn ghost block" href="#/student/' + s.id + '" style="margin-top:8px">عودة لملف الطالب</a></div>' + credit();
      app.innerHTML = h;
      app.querySelectorAll('.trial button').forEach(function (b) {
        b.onclick = function () {
          results[+b.getAttribute('data-t')] = b.getAttribute('data-v') === '1';
          render();
        };
      });
      var sv = app.querySelector('#saveSession');
      if (sv) sv.onclick = function () {
        var st = recordSession(data, s, g, i, results.slice(0, set.trials));
        save(data);
        schedulePublish(data);
        flashMsg = st === 2 ? 'أتقن المهارة وفق المعيار — أحسنتما معًا!' : (st === 3 ? 'سُجلت الجلسة؛ المهارة تحتاج مراجعة لاحقًا.' : 'سُجلت الجلسة؛ الطالب يتعلم المهارة.');
        location.hash = '#/student/' + s.id;
      };
    }
    render();
  }

  /* إعدادات معيار الإتقان */
  function pageSettings(app) {
    var data = load();
    var m = data.settings.mastery;
    app.innerHTML = topbar('') +
      '<div class="card"><h2>معيار الإتقان</h2>' +
      '<p class="muted">لا تُتقن المهارة بإجابة صحيحة واحدة. اضبط المعيار بما يناسب طلابك؛ ينطبق على الجلسات القادمة.</p>' +
      '<div class="rows">' +
      '<div class="rowline"><span>نسبة النجاح المطلوبة في الجلسة</span><input id="pct" type="number" min="50" max="100" value="' + m.pct + '" style="width:70px;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit"></div>' +
      '<div class="rowline"><span>عدد الجلسات المتتالية بالنسبة المطلوبة</span><input id="cons" type="number" min="1" max="5" value="' + m.consecutive + '" style="width:70px;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit"></div>' +
      '<div class="rowline"><span>عدد المحاولات في الجلسة</span><input id="trials" type="number" min="3" max="10" value="' + m.trials + '" style="width:70px;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit"></div>' +
      '<div class="rowline"><span>تذكير المراجعة بعد (يوم)</span><input id="rd" type="number" min="7" max="60" value="' + m.reviewDays + '" style="width:70px;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit"></div>' +
      '</div>' +
      '<button class="btn block" id="saveSet" style="margin-top:10px">حفظ المعيار</button></div>' + credit();
    app.querySelector('#saveSet').onclick = function () {
      m.pct = Math.max(50, Math.min(100, +app.querySelector('#pct').value || 90));
      m.consecutive = Math.max(1, Math.min(5, +app.querySelector('#cons').value || 2));
      m.trials = Math.max(3, Math.min(10, +app.querySelector('#trials').value || 5));
      m.reviewDays = Math.max(7, Math.min(60, +app.querySelector('#rd').value || 14));
      save(data);
      flashMsg = 'حُفظ معيار الإتقان الجديد.';
      location.hash = '#/dashboard';
    };
  }
/* خطوة v2 — التشخيص المرحلي + التقارير */

  function pageDiagnose(app) {
    var data = load();
    var students = allStudents(data);
    var h = topbar('#/diagnose') +
      '<div class="card"><h2>اختبار تشخيصي جديد</h2>' +
      '<p class="muted">جلسة متدرجة على خارطة المراحل: تبدأ من أول مرحلة غير مكتملة، وتختبر مهارة محورية من كل مرحلة. يقترح التطبيق موضع البدء — والقرار لك.</p>' +
      '<div class="rows" style="margin-top:10px">';
    students.forEach(function (s) {
      h += '<div class="rowline"><span>' + esc(s.name) + '</span>' +
        '<span class="badge green">' + overallPct(s) + '%</span>' +
        '<button class="btn small" data-st="' + s.id + '">بدء التشخيص</button></div>';
    });
    app.innerHTML = h + '</div></div>' + credit();
    app.querySelectorAll('[data-st]').forEach(function (b) {
      b.onclick = function () { runDiagnosis(app, b.getAttribute('data-st'), 0); };
    });
  }

  /* التشخيص: لكل مرحلة مهارة محورية (أول مهارة غير متقنة). أتقن = التالية، تعثر = توقف */
  function runDiagnosis(app, stId, g) {
    var data = load();
    var s = findStudent(data, stId);
    if (!s) { route(); return; }
    if (g >= STAGES.length) { finishDiagnosis(app, stId, STAGES.length - 1); return; }
    var st = STAGES[g];
    var probe = 0;
    for (var i = 0; i < st.skills.length; i++) {
      var k = s.skills[g + ':' + i];
      if (!k || k.state !== 2) { probe = i; break; }
      probe = i;
    }
    app.innerHTML = topbar('') +
      '<div class="card"><h2>تشخيص: ' + esc(s.name) + '</h2>' +
      '<p class="muted">المرحلة ' + (g + 1) + ' من ' + STAGES.length + ' — «' + esc(st.name) + '». اختبر الطالب في هذه المهارة:</p>' +
      '<div class="diag-item">' + esc(st.skills[probe]) + '</div>' +
      '<div class="diag-actions">' +
      '<button class="btn green" id="okBtn">أتقنها</button>' +
      '<button class="btn" id="noBtn" style="background:var(--red)">يحتاج دعمًا فيها</button>' +
      '</div></div>' + credit();
    app.querySelector('#okBtn').onclick = function () {
      var k = skillOf(s, g, probe);
      k.state = 2; k.mastered = today();
      s.log.push({ date: today(), type: 'تشخيص', note: 'تشخيص: أتقن «' + st.skills[probe] + '» (' + st.name + ').' });
      save(data);
      runDiagnosis(app, stId, g + 1);
    };
    app.querySelector('#noBtn').onclick = function () { finishDiagnosis(app, stId, g); };
  }

  function finishDiagnosis(app, stId, suggested) {
    var data = load();
    var s = findStudent(data, stId);
    if (!s) { route(); return; }
    var h = topbar('') +
      '<div class="card"><h2>نتيجة التشخيص</h2>' +
      '<p>موضع البدء المقترح: <span class="badge gold">' + esc(STAGES[suggested].name) + '</span></p>' +
      '<p class="muted">سيبدأ التدريب من أول مهارة غير متقنة في هذه المرحلة. يمكنك تعديل المرحلة قبل الاعتماد:</p>' +
      '<div class="skill-checks"><select id="lvSel" style="padding:10px;border-radius:8px;border:1px solid var(--line);font-family:inherit;font-size:15px">';
    STAGES.forEach(function (st, g) {
      h += '<option value="' + g + '"' + (g === suggested ? ' selected' : '') + '>' + (g + 1) + '. ' + esc(st.name) + '</option>';
    });
    h += '</select></div>' +
      '<button class="btn green block" id="okFinal">اعتماد موضع البدء</button></div>' + credit();
    app.innerHTML = h;
    app.querySelector('#okFinal').onclick = function () {
      var chosen = parseInt(app.querySelector('#lvSel').value, 10);
      /* اعتماد مرحلة بدء: اعتبر كل مراحل ما قبلها متقنة */
      for (var g = 0; g < chosen; g++) {
        for (var i = 0; i < STAGES[g].skills.length; i++) {
          var k = skillOf(s, g, i);
          if (k.state === 0) { k.state = 2; k.mastered = today(); }
        }
      }
      s.log.push({ date: today(), type: 'تشخيص', note: 'تشخيص جديد: اعتمد المعلم بدء العمل من مرحلة «' + STAGES[chosen].name + '».' });
      s.lastActive = today();
      save(data);
      schedulePublish(data);
      flashMsg = 'تم اعتماد موضع البدء: «' + STAGES[chosen].name + '». ملف المهارات أدناه محدث.';
      location.hash = '#/student/' + s.id;
    };
  }

  function pageReport(app) {
    var data = load();
    var students = allStudents(data);
    var h = topbar('#/report') +
      '<div class="card"><h2>التقرير الدوري</h2>' +
      '<p class="muted">ملخص الجهد والنتيجة، يصلح للعرض أمام الإدارة أو في مجلس الآباء. بيانات تجريبية.</p>' +
      '<p>منذ ' + esc(data.created) + ': يتابع التطبيق ' + students.length + ' طلابًا في ' + data.classes.length + ' فصلًا، بخارطة ' + STAGES.length + ' مرحلة و' +
      STAGES.reduce(function (n, st) { return n + st.skills.length; }, 0) + ' مهارة.</p></div>' +
      '<div class="card"><h3>تقدم الطلاب (قبل / الآن)</h3><div class="rows">';
    students.forEach(function (s) {
      var m = Object.keys(s.skills).filter(function (k) { return s.skills[k].state === 2; }).length;
      var first = s.log.length ? s.log[0].date : today();
      h += '<div class="rowline"><span>' + esc(s.name) + '<br><span class="muted">بدأ: ' + esc(first) + '</span></span>' +
        '<span class="badge green">' + overallPct(s) + '% إتقان</span>' +
        '<span class="badge">' + m + ' مهارة</span></div>';
    });
    h += '</div></div>' +
      '<div class="card"><h3>إتقان الفصل حسب المرحلة</h3><div class="rows">';
    STAGES.forEach(function (st, g) {
      var t = 0, m = 0;
      students.forEach(function (s) { var x = stageStats(s, g); t += x.total; m += x.mastered; });
      var pct = t ? Math.round(100 * m / t) : 0;
      h += '<div class="rowline"><span>' + (g + 1) + '. ' + esc(st.name) + '</span><span class="badge' + (pct >= 70 ? ' green' : (pct >= 40 ? ' gold' : ' red')) + '">' + pct + '%</span></div>';
    });
    app.innerHTML = h + '</div></div>' + credit();
  }
/* خطوة v2 — شهادة المرحلة + صفحة ولي الأمر + الإعداد + التوجيه */

  var ENCOURAGE = [
    'ابنك يتقدم بثبات، استمر في تشجيعه.',
    'خطوة جديدة كل أسبوع تصنع فرقًا كبيرًا.',
    'قراءتك مع ابنك عشر دقائق يوميًا تسرّع تقدمه.',
    'احتفلوا بكل خطوة صغيرة؛ التشجيع وقود التعلم.'
  ];

  /* شهادة إتمام مرحلة */
  function pageCertificate(app, id, g) {
    var data = load();
    var s = findStudent(data, id);
    if (!s) { route(); return; }
    g = +g;
    app.innerHTML = topbar('') +
      '<div class="cert">' +
      '<div class="slogan" style="color:var(--gold);font-weight:700">بسم الله الرحمن الرحيم</div>' +
      '<h2>شهادة إتمام مرحلة</h2>' +
      '<p>يشهد تطبيق خطوة بأن الطالب</p>' +
      '<div class="who">' + esc(s.name) + '</div>' +
      '<p>قد أتم بإتقان مرحلة</p>' +
      '<div class="who" style="color:var(--green)">«' + esc(STAGES[g].name) + '»</div>' +
      '<p>من رحلة التقدم والتميز في اللغة العربية، فأحسن وأجاد، ونتمنى له مزيدًا من التقدم.</p>' +
      '<p class="muted" style="margin-top:14px">التاريخ: ' + esc(today()) + ' — معًا نحو التميز</p>' +
      '</div>' +
      '<div style="display:flex;gap:8px">' +
      '<button class="btn gold" id="printBtn">طباعة الشهادة</button>' +
      '<a class="btn ghost" href="#/student/' + s.id + '">عودة لملف الطالب</a>' +
      '</div>' + credit();
    app.querySelector('#printBtn').onclick = function () { window.print(); };
  }

  /* صفحة ولي الأمر السحابية: #/p/<token>.<key> */
  function pageParentCloud(app, seg) {
    var dot = seg.indexOf('.');
    var tok = dot > 0 ? seg.slice(0, dot) : seg;
    var key = dot > 0 ? seg.slice(1 + dot) : '';
    app.innerHTML = '<div class="splash"><div class="logo">خُ</div>' +
      '<div class="card"><h2>خطوة</h2><p class="muted">جارٍ تحميل بيانات الطالب…</p></div></div>' + credit();

    function fail(msg) {
      app.innerHTML = '<div class="splash"><div class="logo">خُ</div>' +
        '<div class="card"><h2>تعذر فتح الرابط</h2><p>' + esc(msg) + '</p></div></div>' + credit();
    }
    if (!key) { fail('الرابط غير مكتمل؛ انسخه كاملًا من الرسالة التي أرسلها المعلم.'); return; }

    sha256hex(tok).then(function (hash) {
      var path = 'data/p/' + hash + '.json';
      return fetch('https://api.github.com/repos/' + REPO + '/contents/' + path + '?ref=main', {
        headers: { 'Accept': 'application/vnd.github.raw' }
      }).then(function (r) {
        if (r.ok) return r.json();
        if (r.status === 404) throw new Error('http 404');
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
      '<div class="slogan">خطوة — رحلة التقدم والتميز</div>' +
      '<h1>متابعة الطالب: ' + esc(p.studentName) + '</h1>' +
      '<div class="slogan">ولي الأمر: ' + esc(p.parentName) + '</div>' +
      '<div class="slogan" style="margin-top:6px">الإتقان العام: ' + p.overall + '%</div>' +
      '</div>' +
      '<div class="card"><h2>خريطة رحلة ابنك</h2><div class="ladder">';
    (p.stages || []).forEach(function (st, g) {
      var done = st.mastered === st.total;
      var current = g === p.currentStage;
      var cls = done ? 'step done' : (current ? 'step current' : 'step');
      h += '<div class="' + cls + '"><span class="n">' + (done ? '✓' : (g + 1)) + '</span><div><b>' + esc(st.name) + '</b>' +
        ' <span class="badge">' + st.pct + '%</span>' +
        (current ? ' <span class="badge gold">يعمل عليها الآن</span>' : '') +
        '</div></div>';
    });
    h += '</div></div>' +
      '<div class="card"><h2>إنجازات هذا الأسبوع</h2>';
    if (wins.length) {
      wins.forEach(function (w) { h += '<div class="win">🏆 ' + esc(w.note) + ' <span class="muted">(' + esc(w.date) + ')</span></div>'; });
    } else {
      h += '<p class="muted">لا إنجازات جديدة هذا الأسبوع، وابنك مستمر على خطته.</p>';
    }
    h += '</div>' +
      '<div class="card"><h2>يعمل ابنك الآن على</h2>' +
      '<p><b>' + esc(p.nextSkillName || '') + '</b></p><p class="muted">من مرحلة «' + esc(p.currentStageName || '') + '» — شجعه وعاونه في البيت.</p></div>' +
      '<div class="card"><h2>كلمة لك</h2><p>' + ENCOURAGE[Math.floor(Math.random() * ENCOURAGE.length)] + '</p></div>' +
      '<p class="muted" style="text-align:center">آخر تحديث من المعلم: ' + esc(String(p.updated || '').slice(0, 16).replace('T', ' ')) + '</p>';
    app.innerHTML = h + credit();
  }

  /* صفحة الإعداد: #/setup/<code> */
  function pageSetup(app, code) {
    app.innerHTML = '<div class="splash"><div class="logo">خُ</div>' +
      '<div class="card"><h2>تفعيل المزامنة</h2><p class="muted">جارٍ تفعيل المزامنة السحابية على هذا الجهاز…</p></div></div>' + credit();
    sha256hex(code).then(function (hash) {
      var path = 'data/setup/' + hash + '.json';
      return fetch('https://api.github.com/repos/' + REPO + '/contents/' + path + '?ref=main', {
        headers: { 'Accept': 'application/vnd.github.raw' }
      }).then(function (r) {
        if (r.ok) return r.json();
        if (r.status === 404) throw new Error('http 404');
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
    else if ((m = h.match(/^#\/train\/(.+)\/(\d+)\/(\d+)$/))) pageTrain(app, m[1], m[2], m[3]);
    else if ((m = h.match(/^#\/certificate\/(.+)\/(\d+)$/))) pageCertificate(app, m[1], m[2]);
    else if (h === '#/diagnose') pageDiagnose(app);
    else if (h === '#/report') pageReport(app);
    else if (h === '#/settings') pageSettings(app);
    else if ((m = h.match(/^#\/p\/(.+)$/))) pageParentCloud(app, m[1]);
    else if ((m = h.match(/^#\/setup\/(.+)$/))) pageSetup(app, m[1]);
    else pageHome(app);
  }

  window.addEventListener('hashchange', route);
  route();
})();
