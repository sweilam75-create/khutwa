/* خُطوة v2 — شهادة المرحلة + صفحة ولي الأمر + الإعداد + التوجيه */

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
      '<p>يشهد تطبيق خُطوة بأن الطالب</p>' +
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
      '<div class="card"><h2>خُطوة</h2><p class="muted">جارٍ تحميل بيانات الطالب…</p></div></div>' + credit();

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
      '<div class="slogan">خُطوة — رحلة التقدم والتميز</div>' +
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
