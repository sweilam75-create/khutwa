/* فحص سلامة قاعدة بيانات المهارات: يشغَّل بـ node validate-skills.js */
var fs = require('fs');
eval(fs.readFileSync(__dirname + '/skills.js', 'utf8'));

var errors = [], warnings = [];
var ids = {}, byName = {}, total = 0;
var FIELDS = ['id', 'name', 'desc', 'objective', 'level', 'exercises', 'test', 'mastery', 'prereq'];

if (STAGES.length !== 13) errors.push('عدد المراحل ' + STAGES.length + ' بدل 13');

STAGES.forEach(function (st) {
  if (!st.id || !st.name) errors.push('مرحلة بلا معرف أو اسم');
  st.skills.forEach(function (sk) {
    total++;
    FIELDS.forEach(function (f) {
      if (sk[f] === undefined || sk[f] === null || sk[f] === '') errors.push(sk.id + ' حقل ناقص: ' + f);
    });
    if (!Array.isArray(sk.exercises) || sk.exercises.length < 2) errors.push(sk.id + ' تدريبات أقل من 2');
    if (!Array.isArray(sk.prereq)) errors.push(sk.id + ' prereq ليست مصفوفة');
    if (ids[sk.id]) errors.push('معرف مكرر: ' + sk.id);
    ids[sk.id] = sk;
    if (byName[sk.name]) errors.push('اسم مهارة مكرر: ' + sk.name);
    byName[sk.name] = sk;
  });
});
if (total !== 164) errors.push('عدد المهارات ' + total + ' بدل 164');

/* مراجع المهارات السابقة */
STAGES.forEach(function (st) {
  st.skills.forEach(function (sk) {
    sk.prereq.forEach(function (p) {
      if (!ids[p]) errors.push(sk.id + ' يشير إلى مهارة سابقة غير موجودة: ' + p);
    });
  });
});

/* عدم وجود دورات في العلاقات (DFS) */
var state = {};
function visit(id, stack) {
  if (state[id] === 2) return;
  if (state[id] === 1) { errors.push('دورة في المهارات السابقة: ' + stack.concat([id]).join(' <- ')); return; }
  state[id] = 1;
  ids[id].prereq.forEach(function (p) { if (ids[p]) visit(p, stack.concat([id])); });
  state[id] = 2;
}
Object.keys(ids).forEach(function (id) { visit(id, []); });

/* أول مهارة بلا سابق، وكل ما بعدها له سابق */
STAGES.forEach(function (st, gi) {
  st.skills.forEach(function (sk, i) {
    if (gi === 0 && i === 0) { if (sk.prereq.length) warnings.push(sk.id + ' الأولى ولها سابق'); }
    else if (!sk.prereq.length) warnings.push(sk.id + ' ليست الأولى وبلا مهارة سابقة');
  });
});

console.log('المراحل: ' + STAGES.length + ' | المهارات: ' + total);
console.log('أخطاء: ' + errors.length);
errors.slice(0, 20).forEach(function (e) { console.log('  ✗ ' + e); });
console.log('تنبيهات: ' + warnings.length);
warnings.slice(0, 20).forEach(function (w) { console.log('  ! ' + w); });
process.exit(errors.length ? 1 : 0);
