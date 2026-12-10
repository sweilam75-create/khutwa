/* خُطوة v2 — صفحات المعلم (١) */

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
