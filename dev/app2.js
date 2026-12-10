/* خطوة v2 — قاعدة المهارات الكاملة (13 مرحلة / 164 مهارة بمعرفات ثابتة) ونموذج الإتقان الرباعي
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
    return { mastery: { pct: 90, consecutive: 2, trials: 5, reviewDays: 14 }, teacher: '', school: '' };
  }


  /* ---------- هوية المهارات الثابتة + تعديلات المعلم ---------- */
  var LS_SKILLS = 'khutwa_skillmods_v1';
  var BASE_STAGES = JSON.parse(JSON.stringify(STAGES));
  function skillMods() { try { return JSON.parse(localStorage.getItem(LS_SKILLS)) || {}; } catch (e) { return {}; } }
  function saveSkillMods(m) { localStorage.setItem(LS_SKILLS, JSON.stringify(m)); }
  /* يعيد بناء STAGES من القاعدة ثم يطبق تعديلات المعلم (تحرير/إضافة/ترتيب) */
  function applySkillMods() {
    STAGES = JSON.parse(JSON.stringify(BASE_STAGES));
    var mods = skillMods();
    var edits = mods.edits || {}, order = mods.order || {}, adds = mods.adds || {};
    STAGES.forEach(function (st) {
      st.skills.forEach(function (sk) {
        var e = edits[sk.id];
        if (e) Object.keys(e).forEach(function (f) { sk[f] = e[f]; });
      });
      (adds[st.id] || []).forEach(function (sk) { st.skills.push(sk); });
      var ord = order[st.id];
      if (ord) {
        var byId = {};
        st.skills.forEach(function (sk) { byId[sk.id] = sk; });
        var out = [];
        ord.forEach(function (id) { if (byId[id]) { out.push(byId[id]); delete byId[id]; } });
        st.skills.forEach(function (sk) { if (byId[sk.id]) out.push(sk); });
        st.skills = out;
      }
    });
  }
  function skillName(g, i) { return STAGES[g].skills[i].name; }
  function skillById(id) {
    for (var g = 0; g < STAGES.length; g++) for (var i = 0; i < STAGES[g].skills.length; i++)
      if (STAGES[g].skills[i].id === id) return { skill: STAGES[g].skills[i], g: g, i: i, stage: STAGES[g] };
    return null;
  }
  /* خارطة المراحل الاثنتي عشرة القديمة — لهجرة مفاتيح الإتقان "g:i" إلى المعرف الثابت بالاسم */
  var OLD12 = [{"name": "مهارات الاستعداد والوعي الصوتي", "skills": ["التمييز بين الأصوات المختلفة", "التمييز بين الأصوات المتشابهة", "تحديد الصوت الأول في الكلمة", "تحديد الصوت الأخير في الكلمة", "تحديد الصوت الأوسط في الكلمة", "تقسيم الكلمة إلى مقاطع صوتية", "دمج الأصوات لتكوين كلمة", "حذف صوت من كلمة والتعرف على الناتج", "التمييز بين الكلمات المتشابهة صوتيًا", "إدراك العلاقة بين الصوت والحرف"]}, {"name": "التعرف على الحروف الهجائية", "skills": ["التعرف على الحروف الهجائية بصريًا", "تسمية الحروف عند رؤيتها", "التعرف على الحروف عند سماع أسمائها", "ربط كل حرف بصوته الصحيح", "التمييز بين الحروف المتشابهة شكلًا: ب، ت، ث", "التمييز بين ج، ح، خ", "التمييز بين د، ذ", "التمييز بين ر، ز", "التمييز بين س، ش", "التمييز بين ص، ض", "التمييز بين ط، ظ", "التمييز بين ع، غ", "التمييز بين ف، ق", "التمييز بين الحروف المتشابهة الأخرى", "ترتيب الحروف الهجائية", "تحديد الحرف الناقص في ترتيب الحروف"]}, {"name": "أشكال الحروف ومواضعها", "skills": ["التعرف على شكل الحرف منفردًا", "التعرف على شكل الحرف في أول الكلمة", "التعرف على شكل الحرف في وسط الكلمة", "التعرف على شكل الحرف في آخر الكلمة", "التمييز بين الأشكال المختلفة للحرف الواحد", "معرفة الحروف التي لا تتصل بما بعدها", "التمييز بين الحروف المتصلة والمنفصلة", "تحديد الحرف داخل كلمة مكتوبة"]}, {"name": "الحركات القصيرة", "skills": ["التعرف على الفتحة", "قراءة الحرف المفتوح", "التعرف على الضمة", "قراءة الحرف المضموم", "التعرف على الكسرة", "قراءة الحرف المكسور", "التمييز بين الحركات الثلاث", "قراءة مقاطع من حرفين بحركات مختلفة", "قراءة كلمات ثلاثية بالفتحة", "قراءة كلمات ثلاثية بالضمة", "قراءة كلمات ثلاثية بالكسرة", "قراءة كلمات متنوعة الحركات", "قراءة كلمات تحتوي على حركات متتابعة"]}, {"name": "السكون والشدة والتنوين والمدود", "skills": ["التعرف على السكون", "قراءة الحرف الساكن", "قراءة المقاطع التي تحتوي على السكون", "التعرف على الشدة", "قراءة الحرف المشدد", "التمييز بين الحرف المشدد وغير المشدد", "التعرف على تنوين الفتح", "قراءة الكلمات المنونة بالفتح", "التعرف على تنوين الضم", "قراءة الكلمات المنونة بالضم", "التعرف على تنوين الكسر", "قراءة الكلمات المنونة بالكسر", "التعرف على المد بالألف", "التعرف على المد بالواو", "التعرف على المد بالياء", "التمييز بين الحركة القصيرة والمد", "قراءة كلمات تحتوي على المدود الثلاثة", "قراءة كلمات تجمع السكون والشدة والمدود"]}, {"name": "مهارات خاصة في القراءة", "skills": ["قراءة اللام الشمسية", "قراءة اللام القمرية", "التمييز بين اللام الشمسية والقمرية", "قراءة التاء المفتوحة", "قراءة التاء المربوطة", "التمييز بين التاء المفتوحة والمربوطة", "قراءة الهاء في آخر الكلمة", "التمييز بين الهاء والتاء المربوطة", "قراءة الهمزة في أول الكلمة", "قراءة همزة القطع", "التعرف على همزة الوصل وقراءتها", "قراءة الألف اللينة", "قراءة كلمات تحتوي على حروف مختلفة الرسم والنطق", "قراءة الكلمات الشائعة والمتكررة", "قراءة الكلمات التي تحتوي على مقاطع متعددة"]}, {"name": "قراءة الكلمات", "skills": ["دمج المقاطع لتكوين كلمات", "قراءة كلمات من حرفين", "قراءة كلمات من ثلاثة أحرف", "قراءة كلمات من أربعة أحرف", "قراءة كلمات من خمسة أحرف فأكثر", "قراءة كلمات مألوفة", "قراءة كلمات غير مألوفة سبق تعلم أنماطها", "قراءة كلمات متشابهة في الشكل", "قراءة كلمات متشابهة في النطق", "قراءة الكلمات الطويلة", "قراءة الكلمات متعددة المقاطع", "قراءة الكلمات دون تهجئة حرفية متقطعة"]}, {"name": "قراءة الجمل", "skills": ["قراءة جملة من كلمتين", "قراءة جملة من ثلاث كلمات", "قراءة جملة من أربع إلى خمس كلمات", "قراءة جمل متنوعة التراكيب", "التمييز بين الجملة الاسمية والفعلية بصورة مبسطة", "فهم معنى الجملة", "ترتيب كلمات لتكوين جملة صحيحة", "إكمال الجملة بالكلمة المناسبة", "اختيار الصورة المناسبة للجملة", "قراءة الجملة دون حذف أو إضافة كلمات"]}, {"name": "قراءة الفقرات والطلاقة", "skills": ["قراءة فقرة قصيرة من جملتين", "قراءة فقرة من ثلاث إلى أربع جمل", "قراءة فقرة من خمسة أسطر", "قراءة فقرة من عشرة أسطر", "القراءة الصحيحة دون حذف كلمات", "القراءة الصحيحة دون إبدال الحروف", "القراءة الصحيحة دون تكرار غير ضروري", "مراعاة الحركات أثناء القراءة", "مراعاة علامات الترقيم", "الوقف المناسب عند نهاية الجمل", "القراءة بطلاقة مناسبة لمستوى الصف", "القراءة بصوت واضح", "التعبير الصوتي المناسب لمعنى النص", "المحافظة على تسلسل الأحداث والأفكار أثناء القراءة"]}, {"name": "الفهم القرائي", "skills": ["فهم معنى الكلمة من خلال السياق", "تحديد معنى كلمة", "اختيار مرادف كلمة", "اختيار مضاد كلمة", "تحديد الشخصيات الواردة في النص", "تحديد المكان", "تحديد الزمان", "تحديد الحدث الرئيسي", "تحديد الفكرة العامة", "تحديد الأفكار الفرعية", "استخراج معلومة صريحة من النص", "الإجابة عن أسئلة من النص مباشرة", "ترتيب الأحداث", "تحديد سبب الحدث", "تحديد نتيجة الحدث", "استنتاج معلومات غير مصرح بها مباشرة", "التنبؤ بما سيحدث", "تحديد الهدف من النص", "التمييز بين الحقيقة والرأي", "إبداء الرأي في موقف ورد في النص", "تلخيص النص بأسلوب الطالب", "اقتراح عنوان مناسب للنص", "استخلاص القيمة أو الدرس المستفاد"]}, {"name": "مهارات التعبير والإجابة", "skills": ["الإجابة عن سؤال بكلمة", "الإجابة بجملة مفيدة", "تكوين إجابة كاملة من النص", "التعبير عن فكرة النص شفهيًا", "إعادة سرد الأحداث", "وصف شخصية أو مكان", "تكوين جمل من كلمات معطاة", "التعبير عن الرأي مع ذكر السبب", "كتابة ملخص قصير", "كتابة فقرة قصيرة مترابطة"]}, {"name": "الإملاء والكتابة الداعمة", "skills": ["كتابة الحروف الهجائية", "كتابة الحروف بأشكالها المختلفة", "كتابة الحروف مع الحركات", "كتابة المقاطع الصوتية", "كتابة كلمات بسيطة", "كتابة كلمات تحتوي على المدود", "كتابة كلمات تحتوي على الشدة والسكون", "كتابة الكلمات المنونة", "كتابة التاء المفتوحة والمربوطة", "كتابة اللام الشمسية والقمرية", "كتابة الهمزات الأساسية", "إكمال الكلمات الناقصة", "كتابة جمل تملى عليه", "كتابة جمل من إنشائه", "كتابة فقرة قصيرة"]}];
  function migrateSkillKeys(st) {
    Object.keys(st.skills).forEach(function (key) {
      var m = key.match(/^(\d+):(\d+)$/);
      if (!m) return;
      var g = +m[1], i = +m[2];
      var name = OLD12[g] && OLD12[g].skills[i];
      if (name) {
        for (var g2 = 0; g2 < STAGES.length; g2++) for (var i2 = 0; i2 < STAGES[g2].skills.length; i2++) {
          if (STAGES[g2].skills[i2].name === name) { st.skills[STAGES[g2].skills[i2].id] = st.skills[key]; name = null; break; }
        }
      }
      delete st.skills[key];
    });
  }
  applySkillMods();

  /* خطة التشخيص الآلي: المراحل قبل مرحلة البدء تُعتبر متقنة وتُوسَم auto ليستطيع المعلم عكسها */
  function clearAutoMarks(s) {
    for (var key in s.skills) {
      var k = s.skills[key];
      if (k.auto) { k.state = 0; delete k.mastered; delete k.auto; }
    }
  }
  function autoMarkRange(s, g, i1, i2) {
    for (var i = i1; i <= i2 && i < STAGES[g].skills.length; i++) {
      var k = skillOf(s, g, i);
      if (k.state === 0) { k.state = 2; k.mastered = today(); k.auto = true; }
    }
  }
  function applyStart(s, chosen) {
    clearAutoMarks(s);
    for (var g = 0; g < chosen; g++) {
      for (var i = 0; i < STAGES[g].skills.length; i++) {
        var k = skillOf(s, g, i);
        if (k.state === 0) { k.state = 2; k.mastered = today(); k.auto = true; }
      }
    }
  }
  function planSkills(s, n) {
    var out = [];
    for (var g = currentStage(s); g < STAGES.length && out.length < n; g++) {
      for (var i = 0; i < STAGES[g].skills.length && out.length < n; i++) {
        var k = s.skills[STAGES[g].skills[i].id];
        if (!k || k.state !== 2) out.push({ g: g, i: i });
      }
    }
    return out;
  }

  function newStudent(name, cls) {
    return {
      id: 'st' + Date.now() + Math.floor(Math.random() * 100),
      name: name, parentName: '',
      parentToken: token(24), parentKey: null,
      skills: {}, /* skillId -> {hits:[[t,f,...]...], state:0..3, mastered:date} */
      tests: [], /* {date, kind, skillId, skill, stage, score, passed, trials} */
      notes: [], /* ملاحظات المعلم {date, text} */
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
    /* هجرة مفاتيح المهارات القديمة عند أول تحميل بعد الترقية */
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) {
        var d0 = JSON.parse(raw);
        if (!d0.skillsMigrated) {
          allStudents(d0).forEach(function (st) { migrateSkillKeys(st); });
          d0.skillsMigrated = true;
          save(d0);
        }
        return d0;
      }
      var old = localStorage.getItem('khutwa_data_v1');
      if (old) { var m = migrateV1(JSON.parse(old)); m.skillsMigrated = false; save(m); return load(); }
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
  function normStudent(s) { if (!s.tests) s.tests = []; if (!s.notes) s.notes = []; if (!s.badges) s.badges = []; return s; }

  /* نسبة إتقان مهارة من جلساتها: متوسط نسب المحاولات */
  function skillPct(k) {
    if (!k || !k.hits.length) return null;
    var sum = 0;
    k.hits.forEach(function (h) { sum += 100 * h.filter(Boolean).length / h.length; });
    return Math.round(sum / k.hits.length);
  }

  /* الأخطاء المتكررة: مهارات بجلسات متعددة ومعدل خطأ مرتفع أو حالة مراجعة */
  function errorPatterns(s) {
    var out = [];
    STAGES.forEach(function (st, g) {
      st.skills.forEach(function (sk, i) {
        var k = s.skills[sk.id];
        if (!k || k.hits.length < 2) return;
        var t = 0, f = 0;
        k.hits.forEach(function (h) { h.forEach(function (x) { x ? t++ : f++; }); });
        var failRate = Math.round(100 * f / (t + f));
        if (failRate >= 30 || k.state === 3) out.push({ g: g, i: i, sk: sk, failRate: failRate, sessions: k.hits.length, state: k.state });
      });
    });
    return out.sort(function (a, b) { return b.failRate - a.failRate; });
  }

  function findStudent(data, id) {
    var f = null;
    allStudents(data).forEach(function (s) { normStudent(s); if (s.id === id) f = s; });
    return f;
  }
  function skillOf(s, g, i) {
    var id = STAGES[g].skills[i].id;
    var k = s.skills[id];
    if (!k) { k = { hits: [], state: 0 }; s.skills[id] = k; }
    return k;
  }

  /* إحصاءات طالب */
  function stageStats(s, g) {
    var t = STAGES[g].skills.length, m = 0, learning = 0;
    for (var i = 0; i < t; i++) {
      var k = s.skills[STAGES[g].skills[i].id];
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
      var k = s.skills[STAGES[g].skills[i].id];
      if (!k || k.state !== 2) return { g: g, i: i };
    }
    return { g: g, i: 0 };
  }

  /* تسجيل جلسة تدريب على مهارة: results مصفوفة true/false */
  function recordSession(data, s, g, i, results, kind) {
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
    s.tests.push({
      date: today(), kind: kind || 'جلسة تدريب', skillId: STAGES[g].skills[i].id,
      skill: skillName(g, i), stage: STAGES[g].name,
      score: score, passed: results.filter(Boolean).length, trials: results.length
    });
    s.log.push({
      date: today(), type: allPass && !wasMastered ? 'إتقان' : 'تدريب',
      note: (allPass && !wasMastered ? 'أتقن مهارة' : 'تدريب على مهارة') + ' «' + skillName(g, i) + '» (' + STAGES[g].name + ') — ' + txt + (k.state === 3 ? ' — تحتاج مراجعة.' : '.')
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
      cache: 'no-store',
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
      nextSkillName: skillName(nx.g, nx.i),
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
      students.forEach(function (s) { ensureParentKey(s); });
      /* احسب بصمات الطلاب الحاليين أولًا حتى لا تُحذف ملفاتهم خطأً */
      return Promise.all(students.map(function (s) { return sha256hex(s.parentToken); })).then(function (hashes) {
        var keep = {};
        hashes.forEach(function (h) { keep[h + '.json'] = true; });
        var chain = Promise.resolve();
        students.forEach(function (s, si) {
          chain = chain.then(function () {
            var hash = hashes[si];
            return encryptJSON(b64urlDecode(s.parentKey), projection(s)).then(function (payload) {
              var body = { message: 'مزامنة بيانات ولي أمر (مشفرة)', content: btoa(JSON.stringify(payload)) };
              if (shas[hash + '.json']) body.sha = shas[hash + '.json'];
              return ghApi('PUT', '/repos/' + REPO + '/contents/data/p/' + hash + '.json', body);
            });
          });
        });
        /* حذف ملفات الطلاب المحذوفين أو الروابط الملغاة حتى لا يبقى وصول قديم */
        Object.keys(shas).forEach(function (path) {
          if (keep[path]) return;
          chain = chain.then(function () {
            return ghApi('DELETE', '/repos/' + REPO + '/contents/data/p/' + path, { message: 'حذف بيانات طالب لم يعد موجودًا', sha: shas[path] });
          });
        });
        return chain;
      });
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
      ['#/', 'الرئيسية'], ['#/dashboard', 'لوحة التحكم'], ['#/students', 'الطلاب'], ['#/classes', 'الفصول'],
      ['#/skills', 'المهارات'], ['#/exercises', 'التدريبات'], ['#/report', 'التقارير'], ['#/settings', 'الإعدادات']
    ];
    var nav = '';
    links.forEach(function (l) {
      nav += '<a href="' + l[0] + '"' + (active === l[0] ? ' class="active"' : '') + '>' + l[1] + '</a>';
    });
    return '<div class="topbar"><div class="brand"><img src="icons/icon-192.png" alt="">خطوة<small>معًا نحو التميز</small></div><nav>' + nav + '</nav></div>';
  }

  function credit() {
    return '<div class="footer-credit">فكرة وتنفيذ الأستاذ سويلم أحمد — نسخة تجريبية ببيانات وهمية · <a href="#/about" style="color:inherit">حول التطبيق</a></div>';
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
      '<div class="sub">متابعة · علاج · تقدم — لكل طالب يخطو في القراءة العربية، خطوة خطوة من الحرف إلى الطلاقة</div>' +
      '<div class="stairs"><span></span><span></span><span></span><span></span><span></span><span></span></div>' +
      '<a class="btn green block" href="#/play" style="font-size:20px;padding:14px">دخول الطالب 🌟</a>' +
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
          var k = s.skills[STAGES[g].skills[i].id];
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

    var undiag = students.filter(function (x) { return !x.diag; });
    var h = topbar('#/dashboard') + flashHtml() +
      '<div class="notice">تنبيه: هذه نسخة تجريبية ببيانات وهمية للمراجعة فقط.</div>' +
      (undiag.length ? '<div class="card" style="border:2px solid var(--gold)"><h3>🧭 الاختبار التشخيصي (عشرة مستويات)</h3>' +
        '<p>' + undiag.length + ' من ' + students.length + ' طلاب لم يُجرَ لهم الاختبار التشخيصي بعد. بعد الاختبار تُبنى الخطة العلاجية تلقائيًا من أول مستوى تعثّر، وتراجعها وتعتمدها.</p>' +
        undiag.slice(0, 8).map(function (x) { return '<a class="btn small" style="margin:3px" href="#/play/' + x.id + '/diag">ابدأ اختبار ' + esc(x.name) + '</a>'; }).join('') + '</div>' : '') +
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
      '</div>' +
      '<div class="card"><h2>أقسام اللوحة</h2><div class="rows">' +
      '<div class="rowline"><span>١ · الصفحة الرئيسية والإحصائيات</span><span class="badge green">أنت هنا</span></div>' +
      '<div class="rowline"><span>٢ · إدارة الطلاب</span><a class="btn small ghost" href="#/students">فتح</a></div>' +
      '<div class="rowline"><span>٣ · إدارة الفصول</span><a class="btn small ghost" href="#/classes">فتح</a></div>' +
      '<div class="rowline"><span>٤ · الاختبارات التشخيصية</span><a class="btn small ghost" href="#/diagnose">فتح</a></div>' +
      '<div class="rowline"><span>٥ · ملفات متابعة الطلاب</span><a class="btn small ghost" href="#/students">فتح</a></div>' +
      '<div class="rowline"><span>٦ · سجل المهارات</span><a class="btn small ghost" href="#/skills">فتح</a></div>' +
      '<div class="rowline"><span>٧ · البرامج العلاجية</span><a class="btn small ghost" href="#/programs">فتح</a></div>' +
      '<div class="rowline"><span>٨ · تقارير التحسن</span><a class="btn small ghost" href="#/report">فتح</a></div>' +
      '<div class="rowline"><span>٩ · إدارة التدريبات</span><a class="btn small ghost" href="#/exercises">فتح</a></div>' +
      '<div class="rowline"><span>١٠ · إعدادات التطبيق</span><a class="btn small ghost" href="#/settings">فتح</a></div>' +
      '</div></div>';

    /* أحدث النشاطات */
    var recent = [];
    students.forEach(function (s) { s.log.forEach(function (e) { recent.push({ date: e.date, who: s.name, type: e.type, note: e.note, id: s.id }); }); });
    recent.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (recent.length) {
      h += '<div class="card"><h2>أحدث النشاطات</h2><ul class="clean">';
      recent.slice(0, 8).forEach(function (e) {
        h += '<li><span class="badge">' + esc(e.date) + '</span> <a href="#/student/' + e.id + '" style="color:var(--blue)">' + esc(e.who) + '</a> — ' + esc(e.note) + '</li>';
      });
      h += '</ul></div>';
    }

    if (weakList.length) {
      h += '<div class="card"><h2>المهارات الأكثر احتياجًا في الفصل</h2><div class="rows">';
      weakList.forEach(function (w) {
        h += '<div class="rowline"><span>' + esc(skillName(w.g, w.i)) + ' <span class="muted">(' + esc(STAGES[w.g].name) + ')</span></span>' +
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
    var h = topbar('#/students') + flashHtml() + '<div class="card"><h2>إدارة الطلاب</h2><div class="rows">';
    allStudents(data).forEach(function (s) {
      h += '<div class="rowline"><span>' + esc(s.name) + '<br><span class="muted">' + esc(s._class.name) + '</span></span>' +
        '<span class="badge green">' + overallPct(s) + '%</span>' +
        '<a class="btn small ghost" href="#/student/' + s.id + '">الملف</a>' +
        '<a class="btn small ghost" href="#/student-edit/' + s.id + '">تعديل</a>' +
        '<button class="btn small ghost" data-del="' + s.id + '" style="color:var(--red)">حذف</button></div>';
    });
    h += '</div></div>' +
      '<div class="card"><h3>إضافة طالب (تجريبي)</h3>' +
      '<p class="muted">في النسخة الحقيقية تُضاف بيانات الطالب هنا. في النسخة التجريبية تكفي الأسماء الوهمية.</p>' +
      '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">' +
      '<input id="newName" placeholder="اسم تجريبي" style="flex:1;min-width:140px;padding:10px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' +
      '<select id="newCls" style="padding:10px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' +
      data.classes.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join('') +
      '</select>' +
      '<button class="btn small" id="addBtn">إضافة</button></div></div>';
    app.innerHTML = h + credit();
    app.querySelector('#addBtn').onclick = function () {
      var name = app.querySelector('#newName').value.trim();
      if (!name) { flashMsg = 'اكتب اسم الطالب أولًا ثم اضغط إضافة.'; route(); return; }
      var s = newStudent(name + ' (تجريبي)');
      s.parentName = 'ولي أمر ' + name + ' (تجريبي)';
      var cid = app.querySelector('#newCls').value;
      data.classes.forEach(function (c) { if (c.id === cid) c.students.push(s); });
      save(data);
      schedulePublish(data);
      route();
    };
    app.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () {
        var s = findStudent(data, b.getAttribute('data-del'));
        if (!s) return;
        if (!confirm('حذف الطالب «' + s.name + '» نهائيًا؟ تفقد كل سجلاته ونتائجه على هذا الجهاز.')) return;
        data.classes.forEach(function (c) {
          c.students = c.students.filter(function (x) { return x.id !== s.id; });
        });
        save(data);
        schedulePublish(data);
        flashMsg = 'حُذف الطالب «' + s.name + '».';
        route();
      };
    });
  }

  /* تعديل بيانات طالب: الاسم، ولي الأمر، الفصل */
  function pageStudentEdit(app, id) {
    var data = load();
    var s = findStudent(data, id);
    if (!s) { location.hash = '#/students'; return; }
    app.innerHTML = topbar('#/students') + flashHtml() +
      '<div class="card"><h2>تعديل: ' + esc(s.name) + '</h2>' +
      '<label class="muted" style="display:block;margin:8px 0 2px">اسم الطالب</label>' +
      '<input id="e_name" value="' + esc(s.name) + '" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' +
      '<label class="muted" style="display:block;margin:8px 0 2px">اسم ولي الأمر</label>' +
      '<input id="e_parent" value="' + esc(s.parentName) + '" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' +
      '<label class="muted" style="display:block;margin:8px 0 2px">الفصل</label>' +
      '<select id="e_cls" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' +
      data.classes.map(function (c) { return '<option value="' + c.id + '"' + (c.id === s._class.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') +
      '</select>' +
      '<button class="btn block green" id="saveBtn" style="margin-top:12px">حفظ التعديلات</button>' +
      '<a class="btn ghost block" href="#/student/' + s.id + '" style="margin-top:8px">عودة لملف الطالب</a></div>' + credit();
    app.querySelector('#saveBtn').onclick = function () {
      var name = app.querySelector('#e_name').value.trim();
      if (!name) { flashMsg = 'اسم الطالب مطلوب.'; route(); return; }
      s.name = name;
      s.parentName = app.querySelector('#e_parent').value.trim();
      var cid = app.querySelector('#e_cls').value;
      if (cid !== s._class.id) {
        s._class.students = s._class.students.filter(function (x) { return x.id !== s.id; });
        data.classes.forEach(function (c) { if (c.id === cid) c.students.push(s); });
      }
      save(data);
      schedulePublish(data);
      flashMsg = 'حُفظت بيانات الطالب.';
      location.hash = '#/student/' + s.id;
    };
  }

  /* إدارة الفصول: إضافة وإعادة تسمية وحذف */
  function pageClasses(app) {
    var data = load();
    var h = topbar('#/classes') + flashHtml() + '<div class="card"><h2>إدارة الفصول</h2><div class="rows">';
    data.classes.forEach(function (c) {
      h += '<div class="rowline"><span>' + esc(c.name) + '<br><span class="muted">' + c.students.length + ' طالبًا</span></span>' +
        '<button class="btn small ghost" data-ren="' + c.id + '">إعادة تسمية</button>' +
        '<button class="btn small ghost" data-del="' + c.id + '" style="color:var(--red)"' + (c.students.length ? ' disabled title="انقل طلابه أولًا"' : '') + '>حذف</button></div>';
    });
    h += '</div></div>' +
      '<div class="card"><h3>إضافة فصل</h3>' +
      '<div style="display:flex;gap:8px;margin-top:8px">' +
      '<input id="newClsName" placeholder="اسم الفصل (تجريبي)" style="flex:1;padding:10px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' +
      '<button class="btn small" id="addClsBtn">إضافة</button></div></div>';
    app.innerHTML = h + credit();
    app.querySelector('#addClsBtn').onclick = function () {
      var name = app.querySelector('#newClsName').value.trim();
      if (!name) return;
      data.classes.push({ id: 'c' + Date.now(), name: name, students: [] });
      save(data);
      flashMsg = 'أُضيف الفصل «' + name + '».';
      route();
    };
    app.querySelectorAll('[data-ren]').forEach(function (b) {
      b.onclick = function () {
        var c = null;
        data.classes.forEach(function (x) { if (x.id === b.getAttribute('data-ren')) c = x; });
        var name = prompt('الاسم الجديد للفصل:', c.name);
        if (!name || !name.trim()) return;
        c.name = name.trim();
        save(data);
        schedulePublish(data);
        flashMsg = 'أُعيدت تسمية الفصل.';
        route();
      };
    });
    app.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () {
        var c = null;
        data.classes.forEach(function (x) { if (x.id === b.getAttribute('data-del')) c = x; });
        if (!c || c.students.length) return;
        if (!confirm('حذف الفصل «' + c.name + '»؟')) return;
        data.classes = data.classes.filter(function (x) { return x.id !== c.id; });
        save(data);
        flashMsg = 'حُذف الفصل.';
        route();
      };
    });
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
      '<p><b>' + esc(skillName(nx.g, nx.i)) + '</b> <span class="muted">(' + esc(STAGES[nx.g].name) + ')</span></p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<a class="btn green" href="#/train/' + s.id + '/' + nx.g + '/' + nx.i + '">بدء جلسة تدريب عليها</a>' +
      '<a class="btn" href="#/program/' + s.id + '">البرنامج العلاجي الكامل</a>' +
      '<a class="btn ghost" href="#/student-edit/' + s.id + '">تعديل البيانات</a></div></div>';

    /* الخطة التلقائية من التشخيص الآلي للطالب */
    if (s.diag) {
      var dg = s.diag;
      h += '<div class="card"><h3>الخطة من الاختبار التشخيصي الآلي ' + (dg.reviewed ? '<span class="badge green">اعتمدها المعلم</span>' : '<span class="badge gold">بانتظار مراجعتك</span>') + '</h3>' +
        '<p class="muted">أُجري بتاريخ ' + esc(dg.date) + ' بنمط «' + (dg.mode === 'self' ? 'تحقق ذاتي من الطالب' : 'علامة المعلم') + '» (' + dg.correct + '/' + dg.total + ' = ' + dg.pct + '%). ' + (dg.firstFail ? 'أول تعثر: المستوى ' + dg.firstFail + '. ' : '') + 'بُنيت الخطة تلقائيًا: المستويات الناجحة اعتُبرت متقنة (وسم تلقائي)، والباقي يبقى في الخطة بالتدرج. القرار الأخير لك: عدّل مرحلة البدء أو اعتمد الخطة.' + (dg.mode === 'self' ? ' <b>تنبيه:</b> التصحيح كان ذاتيًا؛ يُنصح بتأكيده بسماع الطالب.' : '') + ' مرحلة «الوعي الصوتي» لا يقيسها الاختبار فاعتُبرت متقنة؛ أعدها بتعديل مرحلة البدء إن لزم.</p>' +
        '<div class="rows">' + dg.results.map(function (r) {
          return '<div class="rowline"><span>' + (r.n || (r.g + 1)) + '. ' + esc(r.name) + '</span><span class="badge ' + (r.passed ? 'green' : 'red') + '">' + r.correct + '/' + r.total + (r.passed ? ' ✓' : ' يحتاج تدريبًا') + '</span></div>';
        }).join('') + (dg.untested ? '<div class="rowline"><span class="muted">' + dg.untested + ' مستويات لم تُختبر (توقف الاختبار بعد مستويين متعثرين لرفق الطالب).</span></div>' : '') + '</div>' +
        '<p style="margin-top:10px"><b>المهارات الأولى في الخطة:</b></p><ol style="margin:4px 18px">' +
        planSkills(s, 5).map(function (x) { return '<li>' + esc(skillName(x.g, x.i)) + ' <span class="muted">(' + esc(STAGES[x.g].name) + ')</span></li>'; }).join('') + '</ol>' +
        '<div class="skill-checks"><select id="planStage" style="padding:10px;border-radius:8px;border:1px solid var(--line);font-family:inherit;font-size:15px">' +
        STAGES.map(function (st, g) { return '<option value="' + g + '"' + (g === dg.startStage ? ' selected' : '') + '>' + (g + 1) + '. ' + esc(st.name) + '</option>'; }).join('') + '</select>' +
        '<button class="btn small" id="planApply">تعديل مرحلة البدء</button></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        (dg.reviewed ? '' : '<button class="btn small green" id="planOk">اعتماد الخطة</button>') +
        '<button class="btn small ghost" id="planRedo">إعادة التشخيص الآلي</button></div></div>';
    } else {
      h += '<div class="card"><h3>الاختبار التشخيصي الآلي</h3><p class="muted">لم يُجرِه الطالب بعد. يظهر له تلقائيًا عند أول دخول لرحلته، ثم تُبنى خطته من نتيجته.</p>' +
        '<a class="btn small" href="#/play/' + s.id + '/diag">فتح الاختبار للطالب</a></div>';
    }

    /* أدوات الاختبارات والتقارير */
    var rv = needsReview(s, data.settings).length;
    h += '<div class="card"><h3>الاختبارات والتقارير</h3>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<a class="btn small green" href="#/test/' + s.id + '/' + nx.g + '/' + nx.i + '">اختبار قصير للمهارة الحالية</a>' +
      '<a class="btn small" href="#/stage-test/' + s.id + '/' + g0 + '">اختبار المرحلة الحالية</a>' +
      '<a class="btn small' + (rv ? ' gold' : '') + '" href="#/retention/' + s.id + '">اختبار الاحتفاظ الدوري' + (rv ? ' (' + rv + ')' : '') + '</a>' +
      '<a class="btn small" href="#/report/' + s.id + '">تقرير الطالب (PDF) — لولي الأمر</a>' +
      '<a class="btn small ghost" href="#/report/' + s.id + '/teacher">تقرير تفصيلي للمعلم</a>' +
      '</div></div>';

    /* المهارات التي يحتاج تطويرها */
    var developing = [], masteredList = [];
    STAGES.forEach(function (st, g) {
      st.skills.forEach(function (sk, i) {
        var k = s.skills[sk.id];
        if (!k) return;
        if (k.state === 1 || k.state === 3) {
          var last = k.hits.length ? Math.round(100 * k.hits[k.hits.length - 1].filter(Boolean).length / k.hits[k.hits.length - 1].length) : null;
          developing.push({ g: g, i: i, sk: sk, k: k, last: last });
        } else if (k.state === 2) masteredList.push({ g: g, i: i, sk: sk, k: k });
      });
    });
    h += '<div class="card"><h3>المهارات التي يحتاج إلى تطويرها <span class="badge red">' + developing.length + '</span></h3>';
    if (!developing.length) h += '<p class="muted">يواصل ابنك التقدم في خطته.</p>';
    else {
      h += '<div class="rows">';
      developing.forEach(function (d) {
        h += '<div class="rowline"><span>' + esc(d.sk.name) + '<br><span class="muted">' + esc(STAGES[d.g].name) +
          (d.last !== null ? ' — آخر نتيجة: ' + d.last + '%' : '') +
          (function () { var p = skillPct(d.k); return p !== null ? ' — نسبة الإتقان: ' + p + '%' : ''; })() + '</span></span>' + stateBadge(d.k.state) +
          '<a class="btn small ghost" href="#/test/' + s.id + '/' + d.g + '/' + d.i + '">اختبار</a>' +
          '<a class="btn small ghost" href="#/train/' + s.id + '/' + d.g + '/' + d.i + '">تدريب</a></div>';
      });
      h += '</div>';
    }
    h += '</div>';

    /* الأخطاء المتكررة */
    var errs = errorPatterns(s);
    h += '<div class="card"><h3>الأخطاء المتكررة <span class="badge red">' + errs.length + '</span></h3>';
    if (!errs.length) h += '<p class="muted">لا أنماط خطأ متكررة مسجلة (تظهر بعد جلستين أو أكثر على المهارة بمعدل خطأ 30% فأكثر أو تراجع في الاحتفاظ).</p>';
    else {
      h += '<p class="muted">مهارات تكرر فيها الخطأ عبر جلسات متعددة؛ رتّبت بمعدل الخطأ تنازليًا. ركّز علاجها في الجلسات القادمة.</p><div class="rows">';
      errs.slice(0, 8).forEach(function (e2) {
        h += '<div class="rowline"><span>' + esc(e2.sk.name) + '<br><span class="muted">' + esc(STAGES[e2.g].name) + ' — ' + e2.sessions + ' جلسات</span></span>' +
          '<span class="badge red">خطأ ' + e2.failRate + '%</span>' +
          '<a class="btn small ghost" href="#/train/' + s.id + '/' + e2.g + '/' + e2.i + '">تدريب</a></div>';
      });
      h += '</div>';
    }
    h += '</div>';

    /* المهارات التي أتقنها */
    h += '<div class="card"><h3>المهارات التي أتقنها <span class="badge green">' + masteredList.length + '</span></h3>';
    if (!masteredList.length) h += '<p class="muted">لم يتقن مهارة بعد.</p>';
    else {
      h += '<div class="rows">';
      masteredList.forEach(function (d) {
        h += '<div class="rowline"><span>' + esc(d.sk.name) + '<br><span class="muted">' + esc(STAGES[d.g].name) + '</span></span>' +
          '<span>' + (function () { var p = skillPct(d.k); return p !== null ? '<span class="badge">' + p + '%</span> ' : ''; })() + '<span class="badge green">أتقن ' + esc(d.k.mastered || '') + '</span></span></div>';
      });
      h += '</div>';
    }
    h += '</div>';

    /* نتائج الاختبارات السابقة */
    h += '<div class="card"><h3>نتائج الاختبارات والجلسات السابقة <span class="badge">' + s.tests.length + '</span></h3>';
    if (!s.tests.length) h += '<p class="muted">لا نتائج مسجلة بعد.</p>';
    else {
      h += '<div class="rows">';
      s.tests.slice().reverse().slice(0, 20).forEach(function (t) {
        h += '<div class="rowline"><span><span class="badge">' + esc(t.date) + '</span> ' + esc(t.kind) + ': ' + esc(t.skill) +
          '<br><span class="muted">' + esc(t.stage) + '</span></span>' +
          (t.score === null ? '' : '<span class="badge ' + (t.score >= 90 ? 'green' : (t.score >= 60 ? 'gold' : 'red')) + '">' + t.score + '% (' + t.passed + '/' + t.trials + ')</span>') + '</div>';
      });
      h += '</div>';
    }
    h += '</div>';

    /* التوصيات العلاجية */
    h += '<div class="card"><h3>التوصيات العلاجية</h3>';
    if (!developing.length) h += '<p class="muted">لا توصيات حالية؛ واصل التقدم في خارطة المهارات.</p>';
    else {
      h += '<ol style="margin:4px 18px">';
      developing.slice(0, 6).forEach(function (d) {
        h += '<li style="margin-bottom:8px"><b>' + esc(d.sk.name) + '</b> (' + esc(STAGES[d.g].name) + ')' +
          (d.k.state === 3 ? ' <span class="badge gold">مراجعة</span>' : '') +
          '<br><span class="muted">' + esc(d.sk.exercises[0]) + '</span>' +
          ' <a href="#/skill/' + esc(d.sk.id) + '" style="color:var(--blue)">بقية التدريبات والاختبار</a></li>';
      });
      h += '</ol><a class="btn block" href="#/program/' + s.id + '">عرض البرنامج العلاجي جاهزًا للطباعة</a>';
    }
    h += '</div>';

    /* ملف المهارات الفردي — كل مرحلة بمهاراتها وحالاتها */
    h += '<div class="card"><h3>ملف المهارات الفردي</h3>' +
      '<p class="muted">حالة كل مهارة: لم يبدأ · يتعلم · أتقن · يحتاج مراجعة. المهارة تُتقن بتحقيق المعيار في جلستين متتاليتين (قابل للضبط من الإعدادات).</p>';
    STAGES.forEach(function (st, g) {
      var x = stageStats(s, g);
      h += '<details' + (g === g0 ? ' open' : '') + '><summary><b>' + (g + 1) + '. ' + esc(st.name) + '</b> ' +
        '<span class="badge">' + x.mastered + '/' + x.total + '</span>' +
        (x.mastered === x.total ? ' <a class="badge gold" href="#/certificate/' + s.id + '/' + g + '">شهادة إتمام</a>' : '') +
        ' <a class="badge" href="#/stage-test/' + s.id + '/' + g + '">اختبار المرحلة</a>' +
        '</summary><div class="rows" style="margin-top:6px">';
        st.skills.forEach(function (sk, i) {
          var k = skillOf(s, g, i);
          h += '<div class="rowline"><span><a href="#/skill/' + sk.id + '" style="color:inherit;text-decoration:none;border-bottom:1px dotted var(--blue)">' + esc(sk.name) + '</a></span>' + stateBadge(k.state) +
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
      (ghToken() ? 'لأن المزامنة مفعّلة.' : 'بعد تفعيل المزامنة فقط؛ ولن يعمل الرابط قبلها على أي جهاز.') + '</p>' +
      '<div class="linkbox">' + esc(link) + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
      '<button class="btn small" id="copyBtn">نسخ الرابط</button>' +
      '<a class="btn small green" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('سلامًا عليكم، هذا رابط متابعة ' + s.name + ' في تطبيق خطوة: ' + link) + '">إرساله عبر واتساب</a>' +
      '<button class="btn small ghost" id="revokeBtn">إلغاء هذا الرابط</button>' +
      '</div></div>';

    /* ملاحظات المعلم */
    h += '<div class="card"><h3>ملاحظات المعلم</h3>' +
      '<div style="display:flex;gap:8px;margin-bottom:8px">' +
      '<input id="noteTxt" placeholder="اكتب ملاحظة عن الطالب..." style="flex:1;padding:10px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' +
      '<button class="btn small" id="addNote">إضافة</button></div><ul class="clean">';
    s.notes.slice().reverse().forEach(function (nt, ri) {
      var idx = s.notes.length - 1 - ri;
      h += '<li><span class="badge">' + esc(nt.date) + '</span> ' + esc(nt.text) +
        ' <button class="btn small ghost" data-ndel="' + idx + '" style="color:var(--red);padding:2px 8px">حذف</button></li>';
    });
    h += '</ul></div>';

    /* السجل */
    h += '<div class="card"><h3>سجل المتابعة</h3><ul class="clean">';
    s.log.slice().reverse().slice(0, 15).forEach(function (e) {
      h += '<li><span class="badge">' + esc(e.date) + '</span> <b>' + esc(e.type) + '</b> — ' + esc(e.note) + '</li>';
    });
    app.innerHTML = h + '</ul></div>' + credit();

    var pa = app.querySelector('#planApply');
    if (pa) pa.onclick = function () {
      var chosen = parseInt(app.querySelector('#planStage').value, 10);
      applyStart(s, chosen);
      s.diag.startStage = chosen; s.diag.edited = true; s.diag.reviewed = true;
      if (s.baseline && s.baseline.auto) { s.baseline.stage = chosen; s.baseline.stageName = STAGES[chosen].name; s.baseline.pct = overallPct(s); }
      s.log.push({ date: today(), type: 'تشخيص', note: 'عدّل المعلم مرحلة البدء إلى «' + STAGES[chosen].name + '» واعتمد الخطة.' });
      save(data); schedulePublish(data);
      flashMsg = 'عُدّلت مرحلة البدء إلى «' + STAGES[chosen].name + '» واعتُمدت الخطة.'; route();
    };
    var po = app.querySelector('#planOk');
    if (po) po.onclick = function () {
      s.diag.reviewed = true;
      s.log.push({ date: today(), type: 'تشخيص', note: 'اعتمد المعلم الخطة المبنية من الاختبار التشخيصي الآلي.' });
      save(data); schedulePublish(data);
      flashMsg = 'اعتُمدت الخطة.'; route();
    };
    var pr = app.querySelector('#planRedo');
    if (pr) pr.onclick = function () {
      if (!confirm('إعادة التشخيص الآلي: تُلغى المهارات التي اعتُبرت متقنة تلقائيًا، ويُعاد اختبار الطالب عند دخوله. تأكيد؟')) return;
      clearAutoMarks(s); delete s.diag; s.redoDiag = true;
      if (s.baseline && s.baseline.auto) delete s.baseline;
      s.log.push({ date: today(), type: 'تشخيص', note: 'طُلبت إعادة الاختبار التشخيصي الآلي.' });
      save(data); schedulePublish(data);
      flashMsg = 'سيُعاد اختبار الطالب عند دخوله لرحلته.'; route();
    };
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
    app.querySelector('#addNote').onclick = function () {
      var t = app.querySelector('#noteTxt').value.trim();
      if (!t) return;
      s.notes.push({ date: today(), text: t });
      save(data);
      schedulePublish(data);
      route();
    };
    app.querySelectorAll('[data-ndel]').forEach(function (b) {
      b.onclick = function () {
        s.notes.splice(+b.getAttribute('data-ndel'), 1);
        save(data);
        route();
      };
    });
  }

  /* جلسة تدريب أو اختبار قصير بقيادة المعلم: ٥ محاولات سريعة ✓/✗ */
  function pageTrain(app, stId, g, i, mode) {
    var isTest = mode === 'test';
    var data = load();
    var s = findStudent(data, stId);
    if (!s) { route(); return; }
    g = +g; i = +i;
    var set = data.settings.mastery;
    var k = skillOf(s, g, i);
    var results = [];

    function render() {
      var h = topbar('') +
        '<div class="card"><h2>' + (isTest ? 'اختبار قصير' : 'جلسة تدريب') + ': ' + esc(s.name) + '</h2>' +
        '<p><b>' + esc(skillName(g, i)) + '</b> <span class="muted">(' + esc(STAGES[g].name) + ')</span> ' + stateBadge(k.state) + '</p>' +
        (isTest ? '<p class="muted">اختبر الطالب في المهارة بدون تدريب، وسجّل نتيجة كل محاولة. تُحفظ النتيجة اختبارًا في ملف الطالب وتدخل في نسبة الإتقان والتقارير.</p>' :
        '<p class="muted">درّب الطالب على المهارة، وسجّل نتيجة كل محاولة بلمسة. معيار الإتقان الحالي: ' + set.pct + '% في ' + set.consecutive + ' جلستين متتاليتين.</p>') +
        '<div class="diag-item" style="font-size:20px">' + esc(skillName(g, i)) + '</div>' +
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
        '<button class="btn green block" id="saveSession"' + (results.filter(function (x) { return x !== undefined; }).length < set.trials ? ' disabled' : '') + '>' + (isTest ? 'حفظ نتيجة الاختبار' : 'حفظ الجلسة وتحديث الحالة') + '</button>' +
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
        var st = recordSession(data, s, g, i, results.slice(0, set.trials), isTest ? 'اختبار قصير' : undefined);
        save(data);
        schedulePublish(data);
        flashMsg = (isTest ? 'حُفظت نتيجة الاختبار القصير. ' : '') + (st === 2 ? 'أتقن المهارة وفق المعيار — أحسنتما معًا!' : (st === 3 ? 'سُجلت النتيجة؛ المهارة تحتاج مراجعة لاحقًا.' : 'سُجلت النتيجة؛ الطالب يتعلم المهارة.'));
        location.hash = '#/student/' + s.id;
      };
    }
    render();
  }

  /* إعدادات معيار الإتقان */
  function pageSettings(app) {
    var data = load();
    var m = data.settings.mastery;
    app.innerHTML = topbar('') + flashHtml() +
      '<div class="card"><h2>بيانات المعلم والمدرسة</h2>' +
      '<p class="muted">تظهر في التقارير والشهادات.</p>' +
      '<label class="muted" style="display:block;margin:8px 0 2px">اسم المعلم</label>' +
      '<input id="tname" value="' + esc(data.settings.teacher || '') + '" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' +
      '<label class="muted" style="display:block;margin:8px 0 2px">المدرسة</label>' +
      '<input id="tchool" value="' + esc(data.settings.school || '') + '" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' +
      '<button class="btn block" id="saveId" style="margin-top:10px">حفظ البيانات</button></div>' +
      '<div class="card"><h2>النسخ الاحتياطي والبيانات</h2>' +
      '<p class="muted">صدّر نسخة احتياطية كاملة (طلاب + نتائج + تعديلات المهارات) بصيغة JSON، أو استعدها، أو أعد البيانات التجريبية.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn small" id="expBtn">تصدير نسخة احتياطية</button>' +
      '<button class="btn small ghost" id="impBtn">استيراد نسخة</button>' +
      '<input type="file" id="impFile" accept=".json,application/json" style="display:none">' +
      '<button class="btn small ghost" id="resetBtn" style="color:var(--red)">إعادة البيانات التجريبية</button>' +
      '</div></div>' +
      '<div class="card"><h2>معيار الإتقان</h2>' +
      '<p class="muted">لا تُتقن المهارة بإجابة صحيحة واحدة. اضبط المعيار بما يناسب طلابك؛ ينطبق على الجلسات القادمة.</p>' +
      '<div class="rows">' +
      '<div class="rowline"><span>نسبة النجاح المطلوبة في الجلسة</span><input id="pct" type="number" min="50" max="100" value="' + m.pct + '" style="width:70px;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit"></div>' +
      '<div class="rowline"><span>عدد الجلسات المتتالية بالنسبة المطلوبة</span><input id="cons" type="number" min="1" max="5" value="' + m.consecutive + '" style="width:70px;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit"></div>' +
      '<div class="rowline"><span>عدد المحاولات في الجلسة</span><input id="trials" type="number" min="3" max="10" value="' + m.trials + '" style="width:70px;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit"></div>' +
      '<div class="rowline"><span>تذكير المراجعة بعد (يوم)</span><input id="rd" type="number" min="7" max="60" value="' + m.reviewDays + '" style="width:70px;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit"></div>' +
      '</div>' +
      '<button class="btn block" id="saveSet" style="margin-top:10px">حفظ المعيار</button></div>' + credit();
    app.querySelector('#saveId').onclick = function () {
      data.settings.teacher = app.querySelector('#tname').value.trim();
      data.settings.school = app.querySelector('#tchool').value.trim();
      save(data);
      flashMsg = 'حُفظت بيانات المعلم والمدرسة.';
      route();
    };
    app.querySelector('#expBtn').onclick = function () {
      var payload = { app: 'khutwa', version: 2, exported: today(), data: data, skillMods: skillMods() };
      var blob = new Blob([JSON.stringify(payload, null, 1)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'khutwa-backup-' + today() + '.json';
      a.click();
    };
    app.querySelector('#impBtn').onclick = function () { app.querySelector('#impFile').click(); };
    app.querySelector('#impFile').onchange = function (ev) {
      var f = ev.target.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var p = JSON.parse(r.result);
          if (!p || p.app !== 'khutwa' || !p.data || !p.data.classes) throw 0;
          save(p.data);
          if (p.skillMods) saveSkillMods(p.skillMods);
          applySkillMods();
          flashMsg = 'استُعيدت النسخة الاحتياطية بنجاح.';
        } catch (e) { flashMsg = 'الملف غير صالح؛ اختر نسخة احتياطية صادرة من التطبيق.'; }
        route();
      };
      r.readAsText(f);
    };
    app.querySelector('#resetBtn').onclick = function () {
      if (!confirm('إعادة كل البيانات إلى الوضع التجريبي الأول؟ تفقد الطلاب والنتائج وتعديلات المهارات على هذا الجهاز.')) return;
      localStorage.removeItem(LS_KEY);
      localStorage.removeItem(LS_SKILLS);
      applySkillMods();
      flashMsg = 'أُعيدت البيانات التجريبية.';
      location.hash = '#/dashboard';
    };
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
    var h = topbar('#/diagnose') + flashHtml() +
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
      var k = s.skills[STAGES[g].skills[i].id];
      if (!k || k.state !== 2) { probe = i; break; }
      probe = i;
    }
    app.innerHTML = topbar('') +
      '<div class="card"><h2>تشخيص: ' + esc(s.name) + '</h2>' +
      '<p class="muted">المرحلة ' + (g + 1) + ' من ' + STAGES.length + ' — «' + esc(st.name) + '». اختبر الطالب في هذه المهارة:</p>' +
      '<div class="diag-item">' + esc(st.skills[probe].name) + '</div>' +
      '<div class="diag-actions">' +
      '<button class="btn green" id="okBtn">أتقنها</button>' +
      '<button class="btn" id="noBtn" style="background:var(--red)">يحتاج دعمًا فيها</button>' +
      '</div></div>' + credit();
    app.querySelector('#okBtn').onclick = function () {
      var k = skillOf(s, g, probe);
      k.state = 2; k.mastered = today();
      s.log.push({ date: today(), type: 'تشخيص', note: 'تشخيص: أتقن «' + st.skills[probe].name + '» (' + st.name + ').' });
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
      if (!s.baseline) s.baseline = { date: today(), stage: chosen, stageName: STAGES[chosen].name, pct: overallPct(s) };
      s.tests.push({ date: today(), kind: 'اختبار تشخيصي', skillId: '', skill: 'تشخيص متدرج شامل', stage: STAGES[chosen].name, score: null, passed: null, trials: null });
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
      (data.settings.teacher || data.settings.school ? '<p class="muted">' + esc(data.settings.teacher || '') + (data.settings.school ? ' — ' + esc(data.settings.school) : '') + '</p>' : '') +
      '<p class="muted">ملخص الجهد والنتيجة، يصلح للعرض أمام الإدارة أو في مجلس الآباء. بيانات تجريبية.</p>' +
      '<p>منذ ' + esc(data.created) + ': يتابع التطبيق ' + students.length + ' طلابًا في ' + data.classes.length + ' فصلًا، بخارطة ' + STAGES.length + ' مرحلة و' +
      STAGES.reduce(function (n, st) { return n + st.skills.length; }, 0) + ' مهارة.</p></div>' +
      '<div class="card"><h3>تقارير التحسن — تقدم الطلاب (قبل / الآن / آخر ٣٠ يومًا)</h3><div class="rows">';
    students.forEach(function (s) {
      normStudent(s);
      var m = Object.keys(s.skills).filter(function (k) { return s.skills[k].state === 2; }).length;
      var first = s.log.length ? s.log[0].date : today();
      var monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
      var m30 = Object.keys(s.skills).filter(function (k) { var kk = s.skills[k]; return kk.state === 2 && kk.mastered && kk.mastered >= monthAgo; }).length;
      var t30 = s.tests.filter(function (t) { return t.kind === 'جلسة تدريب' && t.date >= monthAgo; }).length;
      var d30 = s.tests.filter(function (t) { return t.kind === 'اختبار تشخيصي'; }).length;
      h += '<div class="rowline"><span>' + esc(s.name) + '<br><span class="muted">بدأ: ' + esc(first) + ' · أتقن آخر ٣٠ يومًا: ' + m30 + ' · جلسات: ' + t30 + ' · تشخيصات: ' + d30 + '</span></span>' +
        '<span class="badge green">' + overallPct(s) + '% إتقان</span>' +
        '<span class="badge">' + m + ' مهارة</span>' +
        '<a class="btn small ghost" href="#/student/' + s.id + '">ملفه</a></div>';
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
      '<p class="muted" style="margin-top:14px">' + (data.settings.teacher ? 'المعلم: ' + esc(data.settings.teacher) + (data.settings.school ? ' — ' + esc(data.settings.school) : '') + '<br>' : '') +
      'التاريخ: ' + esc(today()) + ' — معًا نحو التميز</p>' +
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
      '<div class="slogan" style="margin-top:6px">' + (p.overall > 0 ? 'ما أتقنه ابنك حتى الآن: ' + p.overall + '%' : 'بداية رحلة جميلة نحو التميز') + '</div>' +
      '</div>' +
      '<div class="card"><h2>خريطة رحلة ابنك</h2><div class="ladder">';
    (p.stages || []).forEach(function (st, g) {
      var done = st.mastered === st.total;
      var current = g === p.currentStage;
      var cls = done ? 'step done' : (current ? 'step current' : 'step');
      h += '<div class="' + cls + '"><span class="n">' + (done ? '✓' : (g + 1)) + '</span><div><b>' + esc(st.name) + '</b>' +
        (st.pct > 0 ? ' <span class="badge">' + st.pct + '%</span>' : (current ? '' : ' <span class="badge">محطة قادمة</span>')) +
        (current ? ' <span class="badge gold">يعمل عليها الآن</span>' : '') +
        '</div></div>';
    });
    h += '</div></div>' +
      '<div class="card"><h2>إنجازات هذا الأسبوع</h2>';
    if (wins.length) {
      wins.forEach(function (w) { h += '<div class="win">🏆 ' + esc(w.note) + ' <span class="muted">(' + esc(w.date) + ')</span></div>'; });
    } else {
      h += '<p class="muted">ابنك مستمر في رحلته بخطوات ثابتة، وإنجازه القادم قريب بإذن الله.</p>';
    }
    h += '</div>' +
      '<div class="card"><h2>يعمل ابنك حاليًا على تطوير</h2>' +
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


/* خطوة v2 — قاعدة المهارات: استعراض وإدارة (إضافة/تعديل/ترتيب) من لوحة المعلم */

  var FIELD_LABELS = [
    ['name', 'اسم المهارة'], ['desc', 'وصف المهارة'], ['objective', 'الهدف التعليمي'],
    ['level', 'المستوى المستهدف'], ['test', 'الاختبار الخاص بها'], ['mastery', 'معيار الإتقان']
  ];

  function pageSkills(app) {
    applySkillMods();
    var h = topbar('#/skills') +
      '<div class="card"><h2>قاعدة بيانات المهارات</h2>' +
      '<p class="muted">13 مرحلة · 164 مهارة أساسية + ما تضيفه. كل مهارة وحدة مستقلة بمعرف ثابت ووصف وهدف وتدريبات واختبار ومعيار إتقان ومهارات سابقة. تعديلاتك تُحفظ على هذا الجهاز وتسري على كل الطلاب.</p></div>';
    STAGES.forEach(function (st, g) {
      h += '<details class="card stagebox"' + (g === 0 ? ' open' : '') + '><summary><b>المرحلة ' + (g + 1) + ': ' + esc(st.name) + '</b> ' +
        '<span class="badge">' + st.skills.length + ' مهارة</span> ' +
        '<a class="btn small ghost" href="#/skill-new/' + st.id + '" style="margin-right:8px">+ إضافة مهارة</a></summary><div class="rows" style="margin-top:8px">';
      st.skills.forEach(function (sk, i) {
        h += '<div class="rowline"><span class="muted" style="min-width:34px">' + (i + 1) + '.</span>' +
          '<span style="flex:1"><a href="#/skill/' + sk.id + '" style="color:inherit;text-decoration:none;border-bottom:1px dotted var(--blue)">' + esc(sk.name) + '</a>' +
          (sk.id.charAt(0) === 'c' ? ' <span class="badge green">مضافة</span>' : '') + '</span>' +
          '<button class="btn small ghost" data-mv="' + st.id + '|' + sk.id + '|-1"' + (i === 0 ? ' disabled' : '') + '>▲</button>' +
          '<button class="btn small ghost" data-mv="' + st.id + '|' + sk.id + '|1"' + (i === st.skills.length - 1 ? ' disabled' : '') + '>▼</button></div>';
      });
      h += '</div></details>';
    });
    app.innerHTML = h + credit();
    app.querySelectorAll('[data-mv]').forEach(function (b) {
      b.onclick = function () {
        var p = b.getAttribute('data-mv').split('|');
        moveSkill(p[0], p[1], +p[2]);
        pageSkills(app);
      };
    });
  }

  function moveSkill(stageId, skillId, delta) {
    var mods = skillMods();
    var st = null;
    STAGES.forEach(function (x) { if (x.id === stageId) st = x; });
    if (!st) return;
    var ord = st.skills.map(function (sk) { return sk.id; });
    var idx = ord.indexOf(skillId);
    var j = idx + delta;
    if (idx < 0 || j < 0 || j >= ord.length) return;
    var t = ord[idx]; ord[idx] = ord[j]; ord[j] = t;
    if (!mods.order) mods.order = {};
    mods.order[stageId] = ord;
    saveSkillMods(mods);
    applySkillMods();
  }

  function prereqNames(sk) {
    if (!sk.prereq || !sk.prereq.length) return 'لا شيء — مهارة انطلاق.';
    return sk.prereq.map(function (id) {
      var r = skillById(id);
      return r ? '«' + r.skill.name + '» (' + r.stage.name + ')' : id;
    }).join('، ');
  }

  function pageSkillDetail(app, id) {
    applySkillMods();
    var r = skillById(id);
    if (!r) { location.hash = '#/skills'; return; }
    var sk = r.skill;
    var h = topbar('#/skills') + flashHtml() +
      '<div class="card"><p class="muted"><a href="#/skills" style="color:var(--blue)">قاعدة المهارات</a> ← المرحلة ' + (r.g + 1) + ': ' + esc(r.stage.name) + '</p>' +
      '<h2>' + esc(sk.name) + ' <span class="badge">' + esc(sk.id) + '</span></h2>' +
      '<div class="rows">' +
      '<div class="rowline"><span><b>وصف المهارة</b></span></div><p style="margin:2px 0 8px">' + esc(sk.desc) + '</p>' +
      '<div class="rowline"><span><b>الهدف التعليمي</b></span></div><p style="margin:2px 0 8px">' + esc(sk.objective) + '</p>' +
      '<div class="rowline"><span><b>المستوى المستهدف</b><span class="badge green" style="margin-right:8px">' + esc(sk.level) + '</span></span></div>' +
      '<div class="rowline"><span><b>التدريبات المرتبطة</b></span></div><ol style="margin:2px 18px 8px">' +
      sk.exercises.map(function (e) { return '<li style="margin-bottom:4px">' + esc(e) + '</li>'; }).join('') + '</ol>' +
      '<div class="rowline"><span><b>الاختبار الخاص بها</b></span></div><p style="margin:2px 0 8px">' + esc(sk.test) + '</p>' +
      '<div class="rowline"><span><b>معيار الإتقان</b></span></div><p style="margin:2px 0 8px">' + esc(sk.mastery) + '</p>' +
      '<div class="rowline"><span><b>المهارات السابقة اللازمة</b></span></div><p style="margin:2px 0 8px">' + esc(prereqNames(sk)) + '</p>' +
      '</div>' +
      '<button class="btn block" id="editBtn" style="margin-top:8px">تعديل المهارة</button></div>' +

      '<div class="card" id="editCard" style="display:none"><h3>تعديل «' + esc(sk.name) + '»</h3>' +
      FIELD_LABELS.map(function (f) {
        return '<label class="muted" style="display:block;margin:8px 0 2px">' + f[1] + '</label>' +
          '<textarea id="f_' + f[0] + '" rows="' + (f[0] === 'name' || f[0] === 'level' ? 1 : 2) + '" style="width:100%;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' + esc(sk[f[0]]) + '</textarea>';
      }).join('') +
      '<label class="muted" style="display:block;margin:8px 0 2px">التدريبات (كل تدريب في سطر)</label>' +
      '<textarea id="f_exercises" rows="4" style="width:100%;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' + esc(sk.exercises.join('\n')) + '</textarea>' +
      '<label class="muted" style="display:block;margin:8px 0 2px">المهارات السابقة اللازمة</label>' +
      '<select id="f_prereq" multiple size="6" style="width:100%;padding:6px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' +
      STAGES.map(function (st) {
        return '<optgroup label="' + esc(st.name) + '">' + st.skills.map(function (x) {
          if (x.id === sk.id) return '';
          var sel = (sk.prereq || []).indexOf(x.id) >= 0 ? ' selected' : '';
          return '<option value="' + x.id + '"' + sel + '>' + esc(x.name) + '</option>';
        }).join('') + '</optgroup>';
      }).join('') + '</select>' +
      '<button class="btn block green" id="saveBtn" style="margin-top:10px">حفظ التعديلات</button></div>' + credit();

    app.innerHTML = h;
    app.querySelector('#editBtn').onclick = function () {
      var c = app.querySelector('#editCard');
      c.style.display = c.style.display === 'none' ? '' : 'none';
    };
    app.querySelector('#saveBtn').onclick = function () {
      var vals = {};
      FIELD_LABELS.forEach(function (f) { vals[f[0]] = app.querySelector('#f_' + f[0]).value.trim(); });
      vals.exercises = app.querySelector('#f_exercises').value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
      vals.prereq = Array.prototype.slice.call(app.querySelector('#f_prereq').selectedOptions).map(function (o) { return o.value; });
      if (!vals.name) { flashMsg = 'اسم المهارة مطلوب.'; pageSkillDetail(app, id); return; }
      if (vals.prereq.indexOf(id) >= 0) vals.prereq.splice(vals.prereq.indexOf(id), 1);
      var mods = skillMods();
      if (id.charAt(0) === 'c') {
        Object.keys(mods.adds || {}).forEach(function (sid) {
          mods.adds[sid].forEach(function (x) { if (x.id === id) Object.keys(vals).forEach(function (f) { x[f] = vals[f]; }); });
        });
      } else {
        if (!mods.edits) mods.edits = {};
        mods.edits[id] = vals;
      }
      saveSkillMods(mods);
      applySkillMods();
      flashMsg = 'حُفظت تعديلات المهارة.';
      pageSkillDetail(app, id);
    };
  }

  function pageSkillNew(app, stageId) {
    applySkillMods();
    var st = null, g = 0;
    STAGES.forEach(function (x, i) { if (x.id === stageId) { st = x; g = i; } });
    if (!st) { location.hash = '#/skills'; return; }
    var last = st.skills[st.skills.length - 1];
    app.innerHTML = topbar('#/skills') +
      '<div class="card"><p class="muted"><a href="#/skills" style="color:var(--blue)">قاعدة المهارات</a> ← إضافة مهارة جديدة</p>' +
      '<h2>مهارة جديدة — المرحلة ' + (g + 1) + ': ' + esc(st.name) + '</h2>' +
      '<label class="muted" style="display:block;margin:8px 0 2px">اسم المهارة *</label>' +
      '<textarea id="n_name" rows="1" style="width:100%;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit"></textarea>' +
      '<label class="muted" style="display:block;margin:8px 0 2px">وصف المهارة</label>' +
      '<textarea id="n_desc" rows="2" style="width:100%;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit"></textarea>' +
      '<label class="muted" style="display:block;margin:8px 0 2px">الهدف التعليمي</label>' +
      '<textarea id="n_objective" rows="2" style="width:100%;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit"></textarea>' +
      '<label class="muted" style="display:block;margin:8px 0 2px">المستوى المستهدف</label>' +
      '<textarea id="n_level" rows="1" style="width:100%;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' + esc(last.level) + '</textarea>' +
      '<label class="muted" style="display:block;margin:8px 0 2px">التدريبات (كل تدريب في سطر)</label>' +
      '<textarea id="n_exercises" rows="3" style="width:100%;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit"></textarea>' +
      '<label class="muted" style="display:block;margin:8px 0 2px">الاختبار الخاص بها</label>' +
      '<textarea id="n_test" rows="2" style="width:100%;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit"></textarea>' +
      '<label class="muted" style="display:block;margin:8px 0 2px">معيار الإتقان</label>' +
      '<textarea id="n_mastery" rows="1" style="width:100%;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit">٩٠٪ فأكثر في جلستين متتاليتين، مع مراجعة لاحقة (يضبطها المعلم).</textarea>' +
      '<label class="muted" style="display:block;margin:8px 0 2px">المهارات السابقة اللازمة</label>' +
      '<select id="n_prereq" multiple size="6" style="width:100%;padding:6px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' +
      STAGES.map(function (st2) {
        return '<optgroup label="' + esc(st2.name) + '">' + st2.skills.map(function (x) {
          var sel = (st2.id === stageId && x.id === last.id) ? ' selected' : '';
          return '<option value="' + x.id + '"' + sel + '>' + esc(x.name) + '</option>';
        }).join('') + '</optgroup>';
      }).join('') + '</select>' +
      '<button class="btn block green" id="addSkillBtn" style="margin-top:10px">إضافة المهارة</button></div>' + credit();
    app.querySelector('#addSkillBtn').onclick = function () {
      var name = app.querySelector('#n_name').value.trim();
      if (!name) { flashMsg = 'اكتب اسم المهارة أولًا.'; pageSkillNew(app, stageId); return; }
      var sk = {
        id: 'c' + Date.now(),
        name: name,
        desc: app.querySelector('#n_desc').value.trim() || name,
        objective: app.querySelector('#n_objective').value.trim() || ('أن يتقن الطالب «' + name + '».'),
        level: app.querySelector('#n_level').value.trim() || last.level,
        exercises: app.querySelector('#n_exercises').value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean),
        test: app.querySelector('#n_test').value.trim() || ('مقياس قصير من ٥ مواقف على «' + name + '».'),
        mastery: app.querySelector('#n_mastery').value.trim(),
        prereq: Array.prototype.slice.call(app.querySelector('#n_prereq').selectedOptions).map(function (o) { return o.value; })
      };
      if (!sk.exercises.length) sk.exercises = ['تدريب متكرر على «' + name + '» بأمثلة متدرجة مع تغذية راجعة فورية.'];
      var mods = skillMods();
      if (!mods.adds) mods.adds = {};
      if (!mods.adds[stageId]) mods.adds[stageId] = [];
      mods.adds[stageId].push(sk);
      saveSkillMods(mods);
      applySkillMods();
      flashMsg = 'أُضيفت المهارة «' + name + '» إلى ' + st.name + '.';
      location.hash = '#/skill/' + sk.id;
    };
  }


/* خطوة v2 — البرامج العلاجية + إدارة التدريبات */

  function planSkills(s) {
    /* المهارات المستهدفة في البرنامج: قيد التعلم/المراجعة أولًا ثم التالية في الخارطة، حتى ٨ مهارات */
    var out = [];
    STAGES.forEach(function (st, g) {
      st.skills.forEach(function (sk, i) {
        var k = s.skills[sk.id];
        if (k && (k.state === 1 || k.state === 3)) out.push({ g: g, i: i, sk: sk, prio: k.state === 3 ? 0 : 1 });
      });
    });
    out.sort(function (a, b) { return a.prio - b.prio || a.g - b.g || a.i - b.i; });
    var inPlan = {};
    out.forEach(function (o) { inPlan[o.sk.id] = 1; });
    for (var g = 0; g < STAGES.length && out.length < 8; g++) {
      for (var i = 0; i < STAGES[g].skills.length && out.length < 8; i++) {
        var sk = STAGES[g].skills[i];
        var k = s.skills[sk.id];
        if ((!k || k.state !== 2) && !inPlan[sk.id]) { out.push({ g: g, i: i, sk: sk, prio: 2 }); inPlan[sk.id] = 1; }
      }
    }
    return out;
  }

  function pagePrograms(app) {
    var data = load();
    var h = topbar('') + '<div class="card"><h2>البرامج العلاجية</h2>' +
      '<p class="muted">برنامج علاجي فردي لكل طالب، يُولَّد تلقائيًا من فجواته الحالية: المهارات قيد العلاج أولًا ثم المهارات التالية في الخارطة، بتدريباتها من قاعدة المهارات، جاهزًا للطباعة.</p><div class="rows">';
    allStudents(data).forEach(function (s) {
      var n = planSkills(s).filter(function (p) { return p.prio < 2; }).length;
      h += '<div class="rowline"><span>' + esc(s.name) + '<br><span class="muted">' + esc(s._class.name) + '</span></span>' +
        '<span class="badge ' + (n ? 'red' : 'green') + '">' + (n ? n + ' مهارة قيد العلاج' : 'لا فجوات علاجية') + '</span>' +
        '<a class="btn small ghost" href="#/program/' + s.id + '">البرنامج</a></div>';
    });
    app.innerHTML = h + '</div></div>' + credit();
  }

  function pageProgram(app, id) {
    var data = load();
    var s = findStudent(data, id);
    if (!s) { route(); return; }
    var plan = planSkills(s);
    var set = data.settings.mastery;
    var g0 = currentStage(s);
    var h = topbar('') +
      '<div class="card"><h2>البرنامج العلاجي الفردي</h2>' +
      '<p><b>' + esc(s.name) + '</b> — ' + esc(s._class.name) + '<br>' +
      '<span class="muted">المرحلة الحالية: ' + esc(STAGES[g0].name) + ' · الإتقان العام: ' + overallPct(s) + '% · تاريخ الإصدار: ' + today() + '</span></p>' +
      '<p class="muted">معيار إتمام كل مهارة: ' + set.pct + '% في ' + set.consecutive + ' جلسات متتالية، ثم مراجعة بعد ' + set.reviewDays + ' يومًا.</p></div>';
    if (!plan.length) {
      h += '<div class="card"><p>لا مهارات مستهدفة حاليًا — أتقن الخارطة كاملة. أجرِ تشخيصًا جديدًا أو راجع الإعدادات.</p></div>';
    }
    plan.forEach(function (p, idx) {
      h += '<div class="card"><h3>' + (idx + 1) + '. ' + esc(p.sk.name) + ' <span class="badge">' + esc(p.sk.id) + '</span> ' +
        (p.prio === 0 ? '<span class="badge gold">مراجعة</span>' : (p.prio === 1 ? '<span class="badge red">قيد العلاج</span>' : '<span class="badge">تالية</span>')) + '</h3>' +
        '<p class="muted">' + esc(STAGES[p.g].name) + ' — ' + esc(p.sk.level) + '</p>' +
        '<p><b>الهدف:</b> ' + esc(p.sk.objective) + '</p>' +
        '<p><b>التدريبات:</b></p><ol style="margin:2px 18px">' +
        p.sk.exercises.map(function (e) { return '<li style="margin-bottom:3px">' + esc(e) + '</li>'; }).join('') + '</ol>' +
        '<p><b>الاختبار:</b> ' + esc(p.sk.test) + '</p>' +
        '<div style="display:flex;gap:8px;margin-top:6px">' +
        '<a class="btn small green" href="#/train/' + s.id + '/' + p.g + '/' + p.i + '">جلسة تدريب</a>' +
        '<a class="btn small ghost" href="#/skill/' + p.sk.id + '">بطاقة المهارة</a></div></div>';
    });
    h += '<div style="display:flex;gap:8px"><button class="btn gold" id="printBtn">طباعة البرنامج</button>' +
      '<a class="btn ghost" href="#/student/' + s.id + '">عودة لملف الطالب</a></div>';
    app.innerHTML = h + credit();
    app.querySelector('#printBtn').onclick = function () { window.print(); };
  }

  /* إدارة التدريبات: بنك التدريبات لكل مهارة مع إضافة سريعة */
  function pageExercises(app, stageIdx) {
    applySkillMods();
    stageIdx = stageIdx || 0;
    var h = topbar('#/exercises') +
      '<div class="card"><h2>إدارة التدريبات</h2>' +
      '<p class="muted">بنك التدريبات المرتبطة بكل مهارة. أضف تدريباتك الخاصة هنا — تُحفظ وتظهر في بطاقة المهارة والبرامج العلاجية فورًا.</p>' +
      '<select id="stSel" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' +
      STAGES.map(function (st, g) { return '<option value="' + g + '"' + (g === stageIdx ? ' selected' : '') + '>المرحلة ' + (g + 1) + ': ' + esc(st.name) + ' (' + st.skills.length + ')</option>'; }).join('') +
      '</select></div>';
    var st = STAGES[stageIdx];
    st.skills.forEach(function (sk) {
      h += '<details class="card"><summary><b>' + esc(sk.name) + '</b> <span class="badge">' + sk.exercises.length + ' تدريبات</span></summary>' +
        '<ol style="margin:8px 18px">' + sk.exercises.map(function (e) { return '<li style="margin-bottom:4px">' + esc(e) + '</li>'; }).join('') + '</ol>' +
        '<div style="display:flex;gap:8px">' +
        '<input id="ex_' + sk.id + '" placeholder="تدريب جديد لهذه المهارة..." style="flex:1;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit">' +
        '<button class="btn small" data-addex="' + sk.id + '">إضافة</button>' +
        '<a class="btn small ghost" href="#/skill/' + sk.id + '">تحرير كامل</a></div></details>';
    });
    app.innerHTML = h + credit();
    app.querySelector('#stSel').onchange = function () { pageExercises(app, +app.querySelector('#stSel').value); };
    app.querySelectorAll('[data-addex]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-addex');
        var txt = app.querySelector('#ex_' + id).value.trim();
        if (!txt) return;
        var r = skillById(id);
        if (!r) return;
        var sk = r.skill;
        var vals = { name: sk.name, desc: sk.desc, objective: sk.objective, level: sk.level, test: sk.test, mastery: sk.mastery, exercises: sk.exercises.concat([txt]), prereq: sk.prereq };
        var mods = skillMods();
        if (id.charAt(0) === 'c') {
          Object.keys(mods.adds || {}).forEach(function (sid) {
            mods.adds[sid].forEach(function (x) { if (x.id === id) x.exercises = vals.exercises; });
          });
        } else {
          if (!mods.edits) mods.edits = {};
          mods.edits[id] = vals;
        }
        saveSkillMods(mods);
        applySkillMods();
        flashMsg = 'أُضيف التدريب إلى «' + sk.name + '».';
        pageExercises(app, stageIdx);
      };
    });
  }


/* خطوة v2 — اختبارات المراحل والاحتفاظ الدوري */

  /* اختبار نهاية مرحلة: عينة من مهاراتها بتحقق سريع للمعلم */
  function pageStageTest(app, stId, g) {
    var data = load();
    var s = findStudent(data, stId);
    if (!s) { route(); return; }
    g = +g;
    var st = STAGES[g];
    var n = Math.min(5, st.skills.length);
    var idxs = st.skills.map(function (x, i) { return i; });
    for (var i = idxs.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = idxs[i]; idxs[i] = idxs[j]; idxs[j] = t; }
    var picks = idxs.slice(0, n);
    var marks = {};
    function render() {
      var h = topbar('') +
        '<div class="card"><h2>اختبار نهاية مرحلة: ' + esc(st.name) + '</h2>' +
        '<p class="muted">' + esc(s.name) + ' — اختبر الطالب في ' + n + ' مهارات من هذه المرحلة وسجّل نجاح كل منها. يُحتسب معدل المرحلة من النتيجة الكلية.</p><div class="rows">';
      picks.forEach(function (i2) {
        var sk = st.skills[i2];
        var mk = marks[i2];
        h += '<div class="rowline"><span>' + esc(sk.name) + '</span>' +
          (mk === undefined ? '<span><button class="btn small green" data-m="' + i2 + '|1">أجاد ✓</button> <button class="btn small" style="background:var(--red)" data-m="' + i2 + '|0">لم يُجِد ✗</button></span>'
            : '<span class="badge ' + (mk ? 'green' : 'red') + '">' + (mk ? 'أجاد' : 'لم يُجِد') + '</span>') + '</div>';
      });
      var done = Object.keys(marks).length === n;
      h += '</div>' + (done ? '<button class="btn block green" id="finBtn" style="margin-top:10px">حفظ نتيجة المرحلة</button>' : '') + '</div>' + credit();
      app.innerHTML = h;
      app.querySelectorAll('[data-m]').forEach(function (b) {
        b.onclick = function () { var p = b.getAttribute('data-m').split('|'); marks[+p[0]] = p[1] === '1'; render(); };
      });
      var fb = app.querySelector('#finBtn');
      if (fb) fb.onclick = function () {
        var passed = picks.filter(function (x) { return marks[x]; }).length;
        var score = Math.round(100 * passed / n);
        picks.forEach(function (i2) {
          var k = skillOf(s, g, i2);
          k.hits.push([marks[i2]]);
          if (marks[i2] && k.state !== 2) { k.state = 1; }
          if (!marks[i2] && k.state === 2) { k.state = 3; }
        });
        s.tests.push({ date: today(), kind: 'اختبار مرحلة', skillId: '', skill: 'اختبار مرحلة «' + st.name + '»', stage: st.name, score: score, passed: passed, trials: n });
        s.log.push({ date: today(), type: 'اختبار', note: 'اختبار مرحلة «' + st.name + '»: ' + score + '% (' + passed + ' من ' + n + ').' });
        s.lastActive = today();
        save(data);
        schedulePublish(data);
        var x = stageStats(s, g);
        var h2 = topbar('') + '<div class="card"><h2>نتيجة اختبار المرحلة</h2>' +
          '<div style="text-align:center;font-size:44px;font-weight:700;color:var(--blue-dark)">' + score + '%</div>' +
          '<p style="text-align:center">' + esc(s.name) + ' — ' + esc(st.name) + ' (' + passed + ' من ' + n + ')</p>' +
          (x.mastered === x.total ? '<p style="text-align:center"><a class="btn gold" href="#/certificate/' + s.id + '/' + g + '">🎓 إصدار شهادة إتمام المرحلة</a></p>' : '<p class="muted" style="text-align:center">تبقى مهارات في هذه المرحلة قبل الشهادة (' + x.mastered + '/' + x.total + ').</p>') +
          '<a class="btn block" href="#/student/' + s.id + '" style="margin-top:8px">عودة لملف الطالب</a></div>' + credit();
        app.innerHTML = h2;
      };
    }
    render();
  }

  /* اختبار دوري للاحتفاظ: المهارات المتقنة المستحقة للمراجعة */
  function pageRetention(app, stId) {
    var data = load();
    var s = findStudent(data, stId);
    if (!s) { route(); return; }
    var due = needsReview(s, data.settings).map(function (id) {
      var r = skillById(id);
      return r ? { id: id, r: r } : null;
    }).filter(Boolean);
    if (!due.length) {
      app.innerHTML = topbar('') + '<div class="card"><h2>اختبار الاحتفاظ الدوري</h2>' +
        '<p>لا مهارات مستحقة للمراجعة حاليًا لـ«' + esc(s.name) + '». المهارة تُستحق بعد ' + data.settings.mastery.reviewDays + ' يومًا من إتقانها أو عند تراجعها.</p>' +
        '<a class="btn block" href="#/student/' + s.id + '">عودة لملف الطالب</a></div>' + credit();
      return;
    }
    var marks = {};
    function render() {
      var h = topbar('') +
        '<div class="card"><h2>اختبار الاحتفاظ الدوري: ' + esc(s.name) + '</h2>' +
        '<p class="muted">أعد اختبار المهارات المتقنة سابقًا للتأكد من الاحتفاظ بها. من نجح يُجدَّد إتقانه، ومن يحتاج مزيدًا من التدريب يعود لقائمة المراجعة.</p><div class="rows">';
      due.forEach(function (d, x) {
        var mk = marks[x];
        h += '<div class="rowline"><span>' + esc(d.r.skill.name) + '<br><span class="muted">' + esc(d.r.stage.name) + '</span></span>' +
          (mk === undefined ? '<span><button class="btn small green" data-m="' + x + '|1">محتفظ بها ✓</button> <button class="btn small" style="background:var(--red)" data-m="' + x + '|0">تراجع ✗</button></span>'
            : '<span class="badge ' + (mk ? 'green' : 'red') + '">' + (mk ? 'محتفظ' : 'تراجع') + '</span>') + '</div>';
      });
      var done = Object.keys(marks).length === due.length;
      h += '</div>' + (done ? '<button class="btn block green" id="finBtn" style="margin-top:10px">حفظ نتيجة الاحتفاظ</button>' : '') + '</div>' + credit();
      app.innerHTML = h;
      app.querySelectorAll('[data-m]').forEach(function (b) {
        b.onclick = function () { var p = b.getAttribute('data-m').split('|'); marks[+p[0]] = p[1] === '1'; render(); };
      });
      var fb = app.querySelector('#finBtn');
      if (fb) fb.onclick = function () {
        var kept = 0;
        due.forEach(function (d, x) {
          var k = skillOf(s, d.r.g, d.r.i);
          k.hits.push([marks[x]]);
          if (marks[x]) { k.state = 2; k.mastered = today(); kept++; }
          else k.state = 3;
        });
        var score = Math.round(100 * kept / due.length);
        s.tests.push({ date: today(), kind: 'اختبار احتفاظ', skillId: '', skill: 'اختبار احتفاظ دوري', stage: 'مراجعة ' + due.length + ' مهارة', score: score, passed: kept, trials: due.length });
        s.log.push({ date: today(), type: 'اختبار', note: 'اختبار احتفاظ: محتفظ بـ' + kept + ' من ' + due.length + ' مهارة (' + score + '%).' });
        s.lastActive = today();
        save(data);
        schedulePublish(data);
        flashMsg = 'حُفظ اختبار الاحتفاظ: ' + score + '% محتفظ.';
        location.hash = '#/student/' + s.id;
      };
    }
    render();
  }


/* خطوة v2 — تقرير الطالب الشامل (قابل للطباعة/حفظ PDF) */

  function pageStudentReportTeacher(app, stId) {
    var data = load();
    var s = findStudent(data, stId);
    if (!s) { app.innerHTML = topbar('') + '<div class="card"><p>الطالب غير موجود.</p></div>'; return; }
    var g0 = currentStage(s);
    var nx = nextSkill(s);

    /* تجميع البيانات */
    var masteredList = [], developing = [];
    var sessions = 0, trialsTotal = 0, trialsOk = 0;
    STAGES.forEach(function (st, g) {
      st.skills.forEach(function (sk, i) {
        var k = s.skills[sk.id];
        if (!k) return;
        sessions += k.hits.length;
        k.hits.forEach(function (hh) { hh.forEach(function (x) { trialsTotal++; if (x) trialsOk++; }); });
        if (k.state === 2) masteredList.push({ sk: sk, st: st, k: k });
        else if (k.state === 1 || k.state === 3) developing.push({ sk: sk, st: st, k: k, g: g, i: i });
      });
    });
    var errs = errorPatterns(s);
    var trialsPct = trialsTotal ? Math.round(100 * trialsOk / trialsTotal) : null;

    /* مقارنة عبر الزمن: تجميع شهري من الاختبارات والإتقانات */
    var months = {};
    function monthKey(d) { return (d || '').slice(0, 7); }
    s.tests.forEach(function (t) {
      var mk = monthKey(t.date);
      if (!mk) return;
      if (!months[mk]) months[mk] = { tests: 0, scoreSum: 0, scored: 0, mastered: 0 };
      months[mk].tests++;
      if (t.score !== null && t.score !== undefined) { months[mk].scoreSum += t.score; months[mk].scored++; }
    });
    masteredList.forEach(function (d) {
      var mk = monthKey(d.k.mastered);
      if (!mk) return;
      if (!months[mk]) months[mk] = { tests: 0, scoreSum: 0, scored: 0, mastered: 0 };
      months[mk].mastered++;
    });
    var monthKeys = Object.keys(months).sort();
    var cum = 0;

    var h = topbar('') + flashHtml();
    h += '<div class="card no-print"><h2>تقرير تفصيلي للمعلم</h2>' +
      '<p class="muted">تقرير جاهز للطباعة أو الحفظ ملف PDF من نافذة الطباعة (اختر «حفظ بتنسيق PDF» في وجهة الطابعة).</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn green" id="printBtn">طباعة / حفظ PDF</button>' +
      '<a class="btn ghost" href="#/student/' + s.id + '">عودة لملف الطالب</a></div></div>';

    h += '<div class="printable">';

    /* ١) بيانات الطالب */
    h += '<div class="card"><h2 style="text-align:center">تقرير تفصيلي للمعلم — تطبيق خطوة (للاستخدام الداخلي، لا يُرسل لولي الأمر)</h2>' +
      '<p class="muted" style="text-align:center">«معًا نحو التميز» — تاريخ إصدار التقرير: ' + today() + '</p>' +
      '<div class="rows">' +
      '<div class="rowline"><span>اسم الطالب</span><b>' + esc(s.name) + '</b></div>' +
      '<div class="rowline"><span>الفصل</span><b>' + esc(s._class.name) + '</b></div>' +
      '<div class="rowline"><span>ولي الأمر</span><b>' + esc(s.parentName) + '</b></div>' +
      (data.settings.teacher ? '<div class="rowline"><span>المعلم</span><b>' + esc(data.settings.teacher) + '</b></div>' : '') +
      (data.settings.school ? '<div class="rowline"><span>المدرسة</span><b>' + esc(data.settings.school) + '</b></div>' : '') +
      '</div></div>';

    /* ٢) المستوى الأولي + ٦) مستوى التحسن */
    h += '<div class="card"><h3>المستوى الأولي ومستوى التحسن</h3><div class="rows">';
    if (s.baseline) {
      h += '<div class="rowline"><span>المستوى الأولي (' + esc(s.baseline.date) + ')</span><b>' + esc(s.baseline.stageName) + '</b></div>';
    } else {
      h += '<div class="rowline"><span>المستوى الأولي</span><b>لم يُجرَ الاختبار التشخيصي بعد</b></div>';
    }
    h += '<div class="rowline"><span>المرحلة الحالية</span><b>' + esc(STAGES[g0].name) + '</b></div>' +
      '<div class="rowline"><span>نسبة الإتقان العامة</span><b>' + overallPct(s) + '%</b></div>' +
      '<div class="rowline"><span>المهارات المتقنة</span><b>' + masteredList.length + ' من ' + STAGES.reduce(function (n2, st) { return n2 + st.skills.length; }, 0) + '</b></div>' +
      (s.baseline ? '<div class="rowline"><span>مستوى التحسن</span><b>تقدم من «' + esc(s.baseline.stageName) + '» إلى «' + esc(STAGES[g0].name) + '» (' + masteredList.length + ' مهارة متقنة)</b></div>' : '') +
      (trialsPct !== null ? '<div class="rowline"><span>دقة الإجابات عبر كل المحاولات</span><b>' + trialsPct + '% (' + trialsOk + ' من ' + trialsTotal + ')</b></div>' : '') +
      '</div></div>';

    /* ٣) المهارات المتقنة */
    h += '<div class="card"><h3>المهارات المتقنة <span class="badge green">' + masteredList.length + '</span></h3>';
    if (!masteredList.length) h += '<p class="muted">لم يتقن مهارة بعد.</p>';
    else {
      h += '<div class="rows">';
      masteredList.forEach(function (d) {
        var p = skillPct(d.k);
        h += '<div class="rowline"><span>' + esc(d.sk.name) + '<br><span class="muted">' + esc(d.st.name) + '</span></span>' +
          '<span>' + (p !== null ? '<span class="badge">' + p + '%</span> ' : '') + '<span class="badge green">' + esc(d.k.mastered || '') + '</span></span></div>';
      });
      h += '</div>';
    }
    h += '</div>';

    /* ٤) المهارات التي تحتاج علاجًا */
    h += '<div class="card"><h3>المهارات التي تحتاج علاجًا <span class="badge red">' + developing.length + '</span></h3>';
    if (!developing.length) h += '<p class="muted">لا مهارات قيد العلاج حاليًا.</p>';
    else {
      h += '<div class="rows">';
      developing.forEach(function (d) {
        var p = skillPct(d.k);
        h += '<div class="rowline"><span>' + esc(d.sk.name) + '<br><span class="muted">' + esc(d.st.name) + (p !== null ? ' — نسبة الإتقان الحالية: ' + p + '%' : '') + '</span></span>' + stateBadge(d.k.state) + '</div>';
      });
      h += '</div>';
    }
    h += '</div>';

    /* ٥) عدد التدريبات + الأخطاء المتكررة */
    var kinds = {};
    s.tests.forEach(function (t) { kinds[t.kind] = (kinds[t.kind] || 0) + 1; });
    h += '<div class="card"><h3>النشاط والتدريبات</h3><div class="rows">' +
      '<div class="rowline"><span>إجمالي جلسات التدريب على المهارات</span><b>' + sessions + '</b></div>';
    Object.keys(kinds).forEach(function (k2) {
      h += '<div class="rowline"><span>' + esc(k2) + '</span><b>' + kinds[k2] + '</b></div>';
    });
    h += '<div class="rowline"><span>آخر نشاط</span><b>' + esc(s.lastActive || '—') + '</b></div></div>';
    h += '<h3 style="margin-top:10px">الأخطاء المتكررة <span class="badge red">' + errs.length + '</span></h3>';
    if (!errs.length) h += '<p class="muted">لا أنماط خطأ متكررة.</p>';
    else {
      h += '<div class="rows">';
      errs.forEach(function (e2) {
        h += '<div class="rowline"><span>' + esc(e2.sk.name) + '<br><span class="muted">' + esc(STAGES[e2.g].name) + '</span></span><span class="badge red">خطأ ' + e2.failRate + '% عبر ' + e2.sessions + ' جلسات</span></div>';
      });
      h += '</div>';
    }
    h += '</div>';

    /* ٧) التوصيات */
    h += '<div class="card"><h3>التوصيات</h3><ol style="margin:4px 18px">';
    h += '<li style="margin-bottom:8px">المهارة التالية الموصى بها: <b>' + esc(skillName(nx.g, nx.i)) + '</b> (' + esc(STAGES[nx.g].name) + ').</li>';
    developing.slice(0, 4).forEach(function (d) {
      h += '<li style="margin-bottom:8px">علاج «' + esc(d.sk.name) + '»: ' + esc(d.sk.exercises[0]) + '</li>';
    });
    errs.slice(0, 3).forEach(function (e2) {
      h += '<li style="margin-bottom:8px">تركيز على تكرار الخطأ في «' + esc(e2.sk.name) + '» بجلسات قصيرة متتابعة.</li>';
    });
    if (!developing.length && !errs.length) h += '<li>واصل التقدم في خارطة المهارات؛ لا معوقات مسجلة.</li>';
    h += '</ol></div>';

    /* ٨) مقارنة النتائج عبر الزمن */
    h += '<div class="card"><h3>مقارنة النتائج عبر الزمن</h3>';
    if (!monthKeys.length) h += '<p class="muted">لا نتائج مسجلة بعد لمقارنتها زمنيًا.</p>';
    else {
      h += '<div class="rows"><div class="rowline" style="font-weight:700"><span>الشهر</span><span>اختبارات وجلسات · متوسط الدرجة · إتقانات الشهر (التراكمي)</span></div>';
      monthKeys.forEach(function (mk) {
        var mm = months[mk];
        cum += mm.mastered;
        h += '<div class="rowline"><span>' + esc(mk) + '</span><span>' + mm.tests + ' · ' +
          (mm.scored ? Math.round(mm.scoreSum / mm.scored) + '%' : '—') + ' · ' + mm.mastered + ' (' + cum + ')</span></div>';
      });
      h += '</div>';
    }
    h += '</div>';

    h += '<p class="muted" style="text-align:center;margin-top:8px">فكرة وتنفيذ الأستاذ سويلم أحمد — تطبيق خطوة</p>';
    h += '</div>'; /* printable */

    app.innerHTML = h + credit();
    app.querySelector('#printBtn').onclick = function () { window.print(); };
  }

  function pageStudentReport(app, stId) {
    var data = load();
    var s = findStudent(data, stId);
    if (!s) { app.innerHTML = topbar('') + '<div class="card"><p>الطالب غير موجود.</p></div>'; return; }
    var g0 = currentStage(s);
    var nx = nextSkill(s);

    /* تجميع البيانات */
    var masteredList = [], developing = [];
    var sessions = 0, trialsTotal = 0, trialsOk = 0;
    STAGES.forEach(function (st, g) {
      st.skills.forEach(function (sk, i) {
        var k = s.skills[sk.id];
        if (!k) return;
        sessions += k.hits.length;
        k.hits.forEach(function (hh) { hh.forEach(function (x) { trialsTotal++; if (x) trialsOk++; }); });
        if (k.state === 2) masteredList.push({ sk: sk, st: st, k: k });
        else if (k.state === 1 || k.state === 3) developing.push({ sk: sk, st: st, k: k, g: g, i: i });
      });
    });
    var errs = errorPatterns(s);
    var trialsPct = trialsTotal ? Math.round(100 * trialsOk / trialsTotal) : null;

    /* مقارنة عبر الزمن: تجميع شهري من الاختبارات والإتقانات */
    var months = {};
    function monthKey(d) { return (d || '').slice(0, 7); }
    s.tests.forEach(function (t) {
      var mk = monthKey(t.date);
      if (!mk) return;
      if (!months[mk]) months[mk] = { tests: 0, scoreSum: 0, scored: 0, mastered: 0 };
      months[mk].tests++;
      if (t.score !== null && t.score !== undefined) { months[mk].scoreSum += t.score; months[mk].scored++; }
    });
    masteredList.forEach(function (d) {
      var mk = monthKey(d.k.mastered);
      if (!mk) return;
      if (!months[mk]) months[mk] = { tests: 0, scoreSum: 0, scored: 0, mastered: 0 };
      months[mk].mastered++;
    });
    var monthKeys = Object.keys(months).sort();
    var cum = 0;

    var h = topbar('') + flashHtml();
    h += '<div class="card no-print"><h2>تقرير الطالب الشامل</h2>' +
      '<p class="muted">تقرير جاهز للطباعة أو الحفظ ملف PDF من نافذة الطباعة (اختر «حفظ بتنسيق PDF» في وجهة الطابعة).</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn green" id="printBtn">طباعة / حفظ PDF</button>' +
      '<a class="btn ghost" href="#/student/' + s.id + '">عودة لملف الطالب</a></div></div>';

    h += '<div class="printable">';

    /* ١) بيانات الطالب */
    h += '<div class="card"><h2 style="text-align:center">تقرير متابعة الطالب — تطبيق خطوة</h2>' +
      '<p class="muted" style="text-align:center">«معًا نحو التميز» — تاريخ إصدار التقرير: ' + today() + '</p>' +
      '<div class="rows">' +
      '<div class="rowline"><span>اسم الطالب</span><b>' + esc(s.name) + '</b></div>' +
      '<div class="rowline"><span>الفصل</span><b>' + esc(s._class.name) + '</b></div>' +
      '<div class="rowline"><span>ولي الأمر</span><b>' + esc(s.parentName) + '</b></div>' +
      (data.settings.teacher ? '<div class="rowline"><span>المعلم</span><b>' + esc(data.settings.teacher) + '</b></div>' : '') +
      (data.settings.school ? '<div class="rowline"><span>المدرسة</span><b>' + esc(data.settings.school) + '</b></div>' : '') +
      '</div></div>';

    /* ٢) المستوى الأولي + ٦) مستوى التحسن */
    h += '<div class="card"><h3>نقطة البداية والتقدم</h3><div class="rows">';
    if (s.baseline) {
      h += '<div class="rowline"><span>نقطة البداية (' + esc(s.baseline.date) + ')</span><b>' + esc(s.baseline.stageName) + '</b></div>';
    } else {
      h += '<div class="rowline"><span>نقطة البداية</span><b>تبدأ الرحلة باختبار البداية</b></div>';
    }
    h += '<div class="rowline"><span>المرحلة الحالية</span><b>' + esc(STAGES[g0].name) + '</b></div>' +
      '<div class="rowline"><span>ما أتقنه حتى الآن</span><b>' + overallPct(s) + '%</b></div>' +
      '<div class="rowline"><span>المهارات المتقنة</span><b>' + masteredList.length + ' من ' + STAGES.reduce(function (n2, st) { return n2 + st.skills.length; }, 0) + '</b></div>' +
      (s.baseline ? '<div class="rowline"><span>مسار التقدم</span><b>انطلق من «' + esc(s.baseline.stageName) + '» إلى «' + esc(STAGES[g0].name) + '» (' + masteredList.length + ' مهارة متقنة)</b></div>' : '') +
      '' +
      '</div></div>';

    /* ٣) المهارات المتقنة */
    h += '<div class="card"><h3>المهارات المتقنة <span class="badge green">' + masteredList.length + '</span></h3>';
    if (!masteredList.length) h += '<p class="muted">رحلة ابنك بدأت، وأولى الإتقانات قادمة بإذن الله.</p>';
    else {
      h += '<div class="rows">';
      masteredList.forEach(function (d) {
        var p = skillPct(d.k);
        h += '<div class="rowline"><span>' + esc(d.sk.name) + '<br><span class="muted">' + esc(d.st.name) + '</span></span>' +
          '<span>' + '<span class="badge green">' + esc(d.k.mastered || '') + '</span></span></div>';
      });
      h += '</div>';
    }
    h += '</div>';

    /* ٤) المهارات التي تحتاج علاجًا */
    h += '<div class="card"><h3>مهارات يعمل على تطويرها <span class="badge gold">' + developing.length + '</span></h3>';
    if (!developing.length) h += '<p class="muted">لا مهارات قيد العلاج حاليًا.</p>';
    else {
      h += '<div class="rows">';
      developing.forEach(function (d) {
        var p = skillPct(d.k);
        h += '<div class="rowline"><span>' + esc(d.sk.name) + '<br><span class="muted">' + esc(d.st.name) + '</span></span><span class="badge gold">يعمل عليها</span></div>';
      });
      h += '</div>';
    }
    h += '</div>';

    /* ٥) عدد التدريبات + الأخطاء المتكررة */
    var kinds = {};
    s.tests.forEach(function (t) { kinds[t.kind] = (kinds[t.kind] || 0) + 1; });
    h += '<div class="card"><h3>النشاط والتدريبات</h3><div class="rows">' +
      '<div class="rowline"><span>إجمالي جلسات التدريب على المهارات</span><b>' + sessions + '</b></div>';
    Object.keys(kinds).forEach(function (k2) {
      h += '<div class="rowline"><span>' + esc(k2) + '</span><b>' + kinds[k2] + '</b></div>';
    });
    h += '<div class="rowline"><span>آخر نشاط</span><b>' + esc(s.lastActive || '—') + '</b></div></div>';
    h += '</div>';

    /* ٧) التوصيات */
    h += '<div class="card"><h3>الخطوات القادمة</h3><ol style="margin:4px 18px">';
    h += '<li style="margin-bottom:8px">المهارة التالية في رحلته: <b>' + esc(skillName(nx.g, nx.i)) + '</b> (' + esc(STAGES[nx.g].name) + ').</li>';
    developing.slice(0, 4).forEach(function (d) {
      h += '<li style="margin-bottom:8px">للتدرب على «' + esc(d.sk.name) + '»: ' + esc(d.sk.exercises[0]) + '</li>';
    });
    if (!developing.length) h += '<li>واصل التقدم في خارطة المهارات، وشجّعه على كل خطوة.</li>';
    h += '</ol></div>';

    /* ٨) مقارنة النتائج عبر الزمن */
    h += '<div class="card"><h3>تقدمه عبر الزمن</h3>';
    if (!monthKeys.length) h += '<p class="muted">ستظهر هنا إنجازاته مع مرور الأسابيع.</p>';
    else {
      h += '<div class="rows"><div class="rowline" style="font-weight:700"><span>الشهر</span><span>جلسات وأنشطة · إتقانات الشهر (التراكمي)</span></div>';
      monthKeys.forEach(function (mk) {
        var mm = months[mk];
        cum += mm.mastered;
        h += '<div class="rowline"><span>' + esc(mk) + '</span><span>' + mm.tests + ' · ' + mm.mastered + ' (' + cum + ')</span></div>';
      });
      h += '</div>';
    }
    h += '</div>';

    h += '<p class="muted" style="text-align:center;margin-top:8px">فكرة وتنفيذ الأستاذ سويلم أحمد — تطبيق خطوة</p>';
    h += '</div>'; /* printable */

    app.innerHTML = h + credit();
    app.querySelector('#printBtn').onclick = function () { window.print(); };
  }


/* خطوة v2 — حول التطبيق وحقوق الملكية الفكرية */

  function pageAbout(app) {
    app.innerHTML = topbar('') +
      '<div class="card" style="text-align:center">' +
      '<img src="icons/icon-192.png" alt="شعار خطوة" style="width:84px;height:84px;border-radius:20px;margin:6px auto 10px;display:block">' +
      '<h2 style="margin:0">خُطوة</h2>' +
      '<p class="muted" style="margin:2px 0 10px">«معًا نحو التميز»</p>' +
      '<p style="color:var(--gold);font-weight:700;margin:0">فكرة وإشراف تربوي: الأستاذ سويلم أحمد سويلم</p>' +
      '</div>' +
      '<div class="card"><h3>عن التطبيق</h3>' +
      '<p>«خُطوة» تطبيق تربوي يعاون المعلم على متابعة طلابه في مهارات القراءة العربية خطوة بخطوة: خارطة مهارات متدرجة من الوعي الصوتي إلى الطلاقة والفهم، اختبار تشخيصي يحدد موضع البدء، جلسات تدريب واختبارات قصيرة ومرحلية ودورية، وتقارير دقيقة للمعلم وولي الأمر، في رحلة تحفيزية عنوانها التقدم والتميز.</p></div>' +
      '<div class="card"><h3>حقوق الملكية الفكرية</h3>' +
      '<p>فكرة وإشراف تربوي: الأستاذ سويلم أحمد سويلم.</p>' +
      '<p class="muted">اسم التطبيق «خُطوة» وهويته البصرية ومحتواه التربوي وقاعدة مهاراته ملك لصاحب الفكرة، وتُستخدم بإذنه. أُنجز التطوير التقني لصالحه وفق وثيقته المعتمدة.</p></div>' +
      credit();
  }

  /* ---------- التوجيه ---------- */
  function route() {
    var app = document.getElementById('app');
    var h = location.hash || '#/';
    var m;
    document.body.classList.toggle('report-mode', /^#\/report\//.test(h));
    if (h === '#/' || h === '#') pageHome(app);
    else if (h === '#/about') pageAbout(app);
    else if (h === '#/dashboard') pageDashboard(app);
    else if (h === '#/students') pageStudents(app);
    else if ((m = h.match(/^#\/student\/(.+)$/))) pageStudent(app, m[1]);
    else if ((m = h.match(/^#\/student-edit\/(.+)$/))) pageStudentEdit(app, m[1]);
    else if (h === '#/classes') pageClasses(app);
    else if (h === '#/programs') pagePrograms(app);
    else if ((m = h.match(/^#\/program\/(.+)$/))) pageProgram(app, m[1]);
    else if (h === '#/exercises') pageExercises(app);
    else if ((m = h.match(/^#\/stage-test\/(.+)\/(\d+)$/))) pageStageTest(app, m[1], m[2]);
    else if ((m = h.match(/^#\/retention\/(.+)$/))) pageRetention(app, m[1]);
    else if (h === '#/play') { if (window.pagePlayHome) window.pagePlayHome(app); }
    else if ((m = h.match(/^#\/play\/([^/]+)$/))) { if (window.pagePlayMap) window.pagePlayMap(app, m[1]); }
    else if ((m = h.match(/^#\/play\/([^/]+)\/diag$/))) { if (window.pagePlayDiag) window.pagePlayDiag(app, m[1]); }
    else if ((m = h.match(/^#\/play\/(.+)\/act\/(\d+)\/(\d+)$/))) { if (window.pagePlayAct) window.pagePlayAct(app, m[1], m[2], m[3]); }
    else if ((m = h.match(/^#\/train\/(.+)\/(\d+)\/(\d+)$/))) pageTrain(app, m[1], m[2], m[3]);
    else if ((m = h.match(/^#\/test\/(.+)\/(\d+)\/(\d+)$/))) pageTrain(app, m[1], m[2], m[3], 'test');
    else if ((m = h.match(/^#\/report\/([^\/]+)\/teacher$/))) pageStudentReportTeacher(app, m[1]);
    else if ((m = h.match(/^#\/report\/([^\/]+)$/))) pageStudentReport(app, m[1]);
    else if ((m = h.match(/^#\/certificate\/(.+)\/(\d+)$/))) pageCertificate(app, m[1], m[2]);
    else if (h === '#/diagnose') pageDiagnose(app);
    else if (h === '#/report') pageReport(app);
    else if (h === '#/skills') pageSkills(app);
    else if ((m = h.match(/^#\/skill\/(.+)$/))) pageSkillDetail(app, m[1]);
    else if ((m = h.match(/^#\/skill-new\/(.+)$/))) pageSkillNew(app, m[1]);
    else if (h === '#/settings') pageSettings(app);
    else if ((m = h.match(/^#\/p\/(.+)$/))) pageParentCloud(app, m[1]);
    else if ((m = h.match(/^#\/setup\/(.+)$/))) pageSetup(app, m[1]);
    else pageHome(app);
  }

  /* واجهة برمجية لوضع الطالب (play.js) */
  window.KHUTWA = {
    load: load, save: save, findStudent: findStudent, allStudents: allStudents,
    recordSession: recordSession, skillOf: skillOf, stageStats: stageStats,
    overallPct: overallPct, currentStage: currentStage, nextSkill: nextSkill,
    getStages: function () { return STAGES; }, esc: esc, today: today,
    schedulePublish: schedulePublish, normStudent: normStudent, renderParentPreview: function (app, s) { renderParentCloud(app, projection(s)); }, applyStart: applyStart, planSkills: planSkills, autoMarkRange: autoMarkRange, clearAutoMarks: clearAutoMarks,
    syncMsg: function () { return syncState.msg; }, publishAll: publishAll
  };

  window.addEventListener('hashchange', route);
  route();
})();
