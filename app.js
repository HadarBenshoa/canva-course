(() => {
const L = window.LESSON, id = 'lesson-' + String(L.number).padStart(2, '0'), KEY = 'canvaCourse.v1';
let store = {}; try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const mine = store[id] = Object.assign({ at: 0, tasks: {}, done: false }, store[id]);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
const screens = [{ type: 'intro', ...L.intro, audio: '00' },
  ...L.steps.map((s, i) => ({ type: 'step', ...s, audio: String(i + 1).padStart(2, '0') })),
  { type: 'plan', ...L.plan, audio: 'plan' }, { type: 'practice', ...L.practice, audio: 'practice' },
  { type: 'quiz', title: 'בודקים מה זכרנו' }];
const $ = s => document.querySelector(s), main = $('main'), audio = new Audio();
let at = Math.min(mine.at, screens.length - 1);
const li = a => a.map(t => `<li>${t}</li>`).join('');
const pct = (v, t) => (v / t * 100).toFixed(2) + '%';

function shot(s) {
  const seen = new Set();
  const marks = s.marks.map(m => `<span class="mark ${m.kind || ''} ${m.above ? 'above' : m.right ? '' : m.left ? 'left' : m.w / s.w > .9 || m.h / s.h > .4 ? 'in' : m.below || m.y / s.h < .1 ? 'below' : ''}" style="left:${pct(m.x, s.w)};top:${pct(m.y, s.h)};width:${pct(m.w, s.w)};height:${pct(m.h, s.h)}">${m.label ? `<b>${m.n}</b>` : ''}</span>`).join('');
  const legend = s.marks.filter(m => m.label && !seen.has(m.n) && seen.add(m.n)).map(m => `<li><span class="dot ${m.kind || ''}">${m.n}</span>${m.label}</li>`).join('');
  return `<figure class="shot"><div class="scroll" dir="ltr"><div class="frame ${s.h > s.w ? 'tall' : ''}"><img src="img/${id}/${s.img}.png" width="${s.w}" height="${s.h}" alt="${s.alt.replace(/"/g, '&quot;')}">${marks}</div></div>${s.h > s.w ? '' : '<button class="btn zoom">הגדלת התמונה</button>'}<ul class="legend">${legend}</ul></figure>`;
}
const body = {
  intro: s => `<div class="text">${s.html}</div>`,
  step: s => s.html + (s.tip ? `<p class="box"><b>טיפ:</b> ${s.tip}</p>` : '') + (s.free ? `<p class="box free"><b>חינם או בתשלום?</b> ${s.free}</p>` : ''),
  plan: s => `<div class="cols"><section><h2>✓ בחינם</h2><ul>${li(s.free)}</ul></section><section><h2>♛ בתשלום (Pro)</h2><ul>${li(s.paid)}</ul></section></div><p class="note">${s.note}</p>`,
  practice: s => s.tasks.map((t, i) => `<label class="task"><input type="checkbox" data-t="${i}" ${mine.tasks[i] ? 'checked' : ''}><span>${t}</span></label>`).join('') + `<h2 style="margin-top:28px">נתקעתם?</h2>` + s.stuck.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join(''),
  quiz: () => L.quiz.map((q, i) => `<fieldset data-q="${i}"><legend>${i + 1}. ${q.q}</legend>${q.o.map((o, j) => `<button class="opt" data-o="${j}">${o}</button>`).join('')}<p class="fb" role="status"></p></fieldset>`).join('') + '<div id="end" role="status"></div>'
};
function show(n, focus = true) {
  audio.pause(); at = n; mine.at = n; save();
  const s = screens[n];
  const play = s.audio ? '<button class="btn play" id="play">▶ השמעה</button>' : '';
  const head = `<h1 tabindex="-1">${s.title}</h1>${n ? '' : `<p>${L.goal}</p>`}${play}`;
  main.innerHTML = `<p class="count">מסך ${n + 1} מתוך ${screens.length}</p><div class="bar"><i style="width:${(n + 1) / screens.length * 100}%"></i></div>` +
    (s.type === 'step' ? `<div class="step"><div class="text">${head}${body.step(s)}</div>${shot(s)}</div>` : `<div class="step plain"><div class="text">${head}${body[s.type](s)}</div></div>`) + (L.number === 8 && n === screens.length - 1 ? '<footer class="credit">פותח על ידי הדר בן שוע, למידה במרחב הדיגיטלי</footer>' : '');
  $('#prev').disabled = !n; $('#next').hidden = n === screens.length - 1;
  if (s.audio) audio.src = `audio/${id}/${s.audio}.mp3`;
  scrollTo(0, 0); if (focus) $('h1').focus({ preventScroll: true });
}
const label = () => { const b = $('#play'); if (b) b.textContent = audio.paused ? '▶ השמעה' : '❚❚ עצירה'; };
['play', 'pause', 'ended'].forEach(e => audio.addEventListener(e, label));
main.addEventListener('click', e => {
  if (e.target.id === 'play') return audio.paused ? audio.play().catch(() => { e.target.textContent = 'ההקלטה לא נטענה'; }) : audio.pause();
  if (e.target.matches('.zoom')) {
    const f = e.target.closest('.shot'), big = f.classList.toggle('big'), sc = f.querySelector('.scroll'), m = f.querySelector('.mark');
    e.target.textContent = big ? 'הקטנת התמונה' : 'הגדלת התמונה';
    sc.scrollLeft = big ? m.offsetLeft + m.offsetWidth / 2 - sc.clientWidth / 2 : 0;
    return;
  }
  const o = e.target.closest('.opt'); if (!o) return;
  const f = o.closest('fieldset'), q = L.quiz[f.dataset.q], ok = +o.dataset.o === q.a;
  f.querySelectorAll('.opt').forEach(b => b.classList.remove('no'));
  o.classList.add(ok ? 'ok' : 'no');
  f.querySelector('.fb').innerHTML = ok ? `<b>נכון!</b> ${q.why}` : '<b>עוד לא.</b> נסו תשובה אחרת.';
  if (ok) { f.dataset.ok = 1; f.querySelectorAll('.opt').forEach(b => b.disabled = true); }
  if (main.querySelectorAll('[data-ok]').length === L.quiz.length) {
    mine.done = true; save();
    $('#end').innerHTML = '<h2>כל הכבוד, סיימתם את השיעור!</h2><p>' + L.done + '</p><a class="btn main" href="lessons.html">חזרה לתפריט הקורס</a>';
  }
});
main.addEventListener('change', e => { if (e.target.dataset.t) { mine.tasks[e.target.dataset.t] = e.target.checked; save(); } });
$('#prev').onclick = () => show(at - 1); $('#next').onclick = () => show(at + 1);
const menu = $('dialog');
$('#menu').onclick = () => {
  $('#screens').innerHTML = screens.map((s, i) => `<button class="opt" data-go="${i}" ${i === at ? 'aria-current="true"' : ''}>${i + 1}. ${s.title}</button>`).join('');
  menu.showModal();
};
menu.addEventListener('click', e => { if (e.target.dataset.go) { menu.close(); show(+e.target.dataset.go); } });
$('#lesson').textContent = `שיעור ${L.number}: ${L.title}`;
show(at, false);
})();
