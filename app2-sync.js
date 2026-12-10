/* خُطوة v2 — المزامنة والتشفير (نفس آلية النسخة الأولى) + عناصر واجهة مشتركة */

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
    return '<div class="topbar"><div class="brand">خُطوة<small>معًا نحو التميز</small></div><nav>' + nav + '</nav></div>';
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
