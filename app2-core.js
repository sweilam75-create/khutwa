/* خُطوة v2 — نظام المهارات الاثنتي عشرة ونموذج الإتقان الرباعي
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
