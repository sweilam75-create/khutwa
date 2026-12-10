/* خُطوة v2 — ملف المهارات الفردي + جلسة التدريب */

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
      '<a class="btn small green" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('سلامًا عليكم، هذا رابط متابعة ' + s.name + ' في تطبيق خُطوة: ' + link) + '">إرساله عبر واتساب</a>' +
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
