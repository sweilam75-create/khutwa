/* خُطوة v2 — التشخيص المرحلي + التقارير */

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
