(() => {
const L = window.LESSON, id = 'lesson-' + String(L.number).padStart(2, '0'), KEY = 'canvaCourse.v1';
let store = {}; try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const mine = store[id] = Object.assign({ at: 0, tasks: {}, done: false }, store[id]);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
const screens = [{ type: 'intro', ...L.intro, audio: '00' },
  ...L.steps.map((s, i) => ({ type: 'step', ...s, audio: String(i + 1).padStart(2, '0') })),
  { type: 'plan', ...L.plan, audio: 'plan' }, { type: 'practice', ...L.practice, audio: 'practice' },
  { type: 'quiz', title: 'בודקים מה זכרנו' }];
const NAMES = ['היכרות עם קנבה', 'ברכת יום הולדת מתבנית', 'טקסט: שלט לדלת', 'תמונות: כרטיס עם תמונה שלכם', 'ציורים, צבעים ורקע: הזמנה לאירוע', 'סידור הדף: מודעה מסודרת', 'כמה עמודים: מצגת קצרה', 'הורדה, שיתוף והדפסה'];
const page = n => `lesson-0${n}.html`, nextName = NAMES[L.number];
const onward = nextName ? `<a class="btn main" href="${page(L.number + 1)}">מעבר לשיעור הבא: ${nextName}</a>` : '<a class="btn main" href="certificate.html">לתעודת הסיום</a>';
const $ = s => document.querySelector(s), main = $('main'), audio = new Audio();
let at = location.hash === '#quiz' ? screens.length - 1 : Math.min(mine.at, screens.length - 1);
const SCORES = 'canvaCourse.scores', IDS = NAMES.map((_, i) => i + 1);
const GLASS = '<svg class="glass" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6M10 7v6M7 10h6"/></svg>';
const li = a => a.map(t => `<li>${t}</li>`).join('');
const pct = (v, t) => (v / t * 100).toFixed(2) + '%';

function shot(s) {
  if (s.pic) return `<figure class="shot pic"><div class="frame" data-w="${s.pic.w}" data-ratio="${s.pic.w / s.pic.h}"><img src="img/${id}/${s.pic.src}" width="${s.pic.w}" height="${s.pic.h}" alt="${s.pic.alt}"></div><button class="btn zoom">${GLASS} הגדלת התמונה</button></figure>`;
  if (s.demo) return `<figure class="shot">${DEMO.html(s.demo)}<button class="btn zoom">${GLASS} הגדלת ההדמיה</button></figure>`;
  const seen = new Set();
  const marks = s.marks.map(m => `<span class="mark ${m.kind || ''} ${m.above ? 'above' : m.right ? '' : m.left ? 'left' : m.w / s.w > .9 || m.h / s.h > .4 ? 'in' : m.below || m.y / s.h < .1 ? 'below' : ''}" style="left:${pct(m.x, s.w)};top:${pct(m.y, s.h)};width:${pct(m.w, s.w)};height:${pct(m.h, s.h)}">${m.label ? `<b>${m.n}</b>` : ''}</span>`).join('');
  const legend = s.marks.filter(m => m.label && !seen.has(m.n) && seen.add(m.n)).map(m => `<li><button class="obj" data-obj="${s.marks.indexOf(m)}" aria-label="הגדלה: ${m.label.replace(/"/g, '&quot;')}"><span class="dot ${m.kind || ''}">${m.n}</span>${m.label} ${GLASS}</button></li>`).join('');
  return `<figure class="shot"><div class="frame ${s.h > s.w ? 'tall' : ''}" data-w="${s.w}" data-ratio="${s.w / s.h}"><img src="img/${id}/${s.img}.png" width="${s.w}" height="${s.h}" alt="${s.alt.replace(/"/g, '&quot;')}">${marks}</div><button class="btn zoom">${GLASS} הגדלת התמונה</button><p class="hint">אפשר ללחוץ גם על כל פריט, ולראות אותו מקרוב:</p><ul class="legend">${legend}</ul></figure>`;
}
const body = {
  intro: s => s.html,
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
    (s.type === 'step' || s.pic ? `<div class="step"><div class="text">${head}${body[s.type](s)}</div>${shot(s)}</div>` : `<div class="step plain"><div class="text">${head}${body[s.type](s)}</div></div>`) + (L.number === 8 && n === screens.length - 1 ? '<footer class="credit">פותח על ידי הדר בן שוע, למידה במרחב הדיגיטלי</footer>' : '');
  $('#prev').disabled = !n; const end = n === screens.length - 1; $('#next').hidden = end; $('#onward').hidden = !end;
  if (s.demo) DEMO.start($('.shot'), s.demo);
  if (s.audio) audio.src = `audio/${id}/${s.audio}.mp3`;
  scrollTo(0, 0); if (focus) $('h1').focus({ preventScroll: true });
}
const label = () => { const b = $('#play'); if (b) b.textContent = audio.paused ? '▶ השמעה' : '❚❚ עצירה'; };
['play', 'pause', 'ended'].forEach(e => audio.addEventListener(e, label));
main.addEventListener('click', e => {
  if (e.target.id === 'play') return audio.paused ? audio.play().catch(() => { e.target.textContent = 'ההקלטה לא נטענה'; }) : audio.pause();
  if (e.target.closest('.zoom')) return look(e.target.closest('.shot'));
  const obj = e.target.closest('.obj'); if (obj) return look(obj.closest('.shot'), +obj.dataset.obj);
  if (e.target.closest('.shot .frame:not(.demo)')) return look(e.target.closest('.shot'));
  if (e.target.id === 'redo') return show(at);
  const o = e.target.closest('.opt'); if (!o) return;
  const f = o.closest('fieldset'), q = L.quiz[f.dataset.q], ok = +o.dataset.o === q.a;
  f.querySelectorAll('.opt').forEach(b => b.classList.remove('no'));
  o.classList.add(ok ? 'ok' : 'no');
  f.querySelector('.fb').innerHTML = ok ? `<b>נכון!</b> ${q.why}` : '<b>עוד לא.</b> נסו תשובה אחרת.';
  f.dataset.tries = +(f.dataset.tries || 0) + 1;
  if (ok) { f.dataset.ok = 1; f.querySelectorAll('.opt').forEach(b => b.disabled = true); }
  if (main.querySelectorAll('[data-ok]').length === L.quiz.length) {
    mine.done = true; save();
    const now = CERT.percent([...main.querySelectorAll('[data-ok]')].map(x => CERT.points(+x.dataset.tries))), best = CERT.put(SCORES, IDS, L.number, now);
    $('#end').innerHTML = '<h2>כל הכבוד, סיימתם את השיעור!</h2><p>' + L.done + '</p>' + `<p><b>הציון בשאלות: ${now}.</b> ${now < CERT.PASS ? 'אפשר לענות שוב מיד, כמה פעמים שתרצו.' : 'הציון נשמר לתעודת הסיום.'}${best > now ? ` לתעודה נחשב הציון הגבוה שלכם, ${best}.` : ''}</p>${now < CERT.PASS ? '<p><button class="btn" id="redo">לענות שוב על השאלות</button></p>' : ''}` + onward;
  }
});
main.addEventListener('change', e => { if (e.target.dataset.t) { mine.tasks[e.target.dataset.t] = e.target.checked; save(); } });
$('#prev').onclick = () => show(at - 1); $('#next').onclick = () => show(at + 1);

// Enlarged view: the picture itself moves into a full-screen window, and goes back when it closes.
document.body.insertAdjacentHTML('beforeend', '<dialog id="look" aria-label="תמונה מוגדלת"><div class="tools"><button class="btn main" data-z="close">סגירה ✕</button><button class="btn" data-z="in">הגדלה +</button><button class="btn" data-z="out">הקטנה −</button><button class="btn" data-z="all">כל התמונה</button></div><div class="pan" dir="ltr" tabindex="0" aria-label="אפשר לגרור את התמונה, או לזוז עם החצים"></div></dialog>');
const box = $('#look'), pan = $('#look .pan');
let held = null, home = null, run = null, width = 0, opener = null;
const fit = () => Math.min(pan.clientWidth - 24, (pan.clientHeight - 24 - (held.matches('.demo') ? 60 : 0)) * held.dataset.ratio);
function size(w, cx = .5, cy = .5) {
  width = Math.max(fit(), Math.min(w, (held.dataset.w || 834) * 4));
  held.style.width = width + 'px';
  pan.scrollLeft = held.offsetLeft + cx * held.offsetWidth - pan.clientWidth / 2;
  pan.scrollTop = held.offsetTop + cy * held.offsetHeight - pan.clientHeight / 2;
  box.querySelector('[data-z=out]').disabled = box.querySelector('[data-z=all]').disabled = width <= fit() + 1;
  box.querySelector('[data-z=in]').disabled = width >= (held.dataset.w || 834) * 4 - 1;
}
const middle = () => [(pan.scrollLeft + pan.clientWidth / 2 - held.offsetLeft) / held.offsetWidth, (pan.scrollTop + pan.clientHeight / 2 - held.offsetTop) / held.offsetHeight];
function look(fig, i) {
  opener = document.activeElement; held = fig.querySelector('.frame');
  home = document.createElement('div'); home.style.height = held.offsetHeight + 'px';
  held.replaceWith(home); run = fig.querySelector('.run'); if (run) box.querySelector('.tools').append(run);
  box.showModal(); pan.append(held);
  const m = i === undefined ? null : screens[at].marks[i]; if (!m) return size(0);
  const s = screens[at], w = s.w, k = Math.max(2, Math.min(pan.clientWidth * .6 / m.w, pan.clientHeight * .6 / m.h, 4)), vw = pan.clientWidth / k / 2, vh = pan.clientHeight / k / 2;
  // An object longer than the window is shown from its start (top, or left).
  size(w * k, (m.w / 2 > vw ? m.x + vw - 14 : m.x + m.w / 2) / w, (m.h / 2 > vh ? m.y + vh - 14 : m.y + m.h / 2) / s.h);
}
box.addEventListener('close', () => { held.style.width = ''; home.replaceWith(held); if (run) held.after(run); held = null; if (opener) opener.focus({ preventScroll: true }); });
box.addEventListener('click', e => {
  const z = e.target.dataset.z; if (!z) return;
  if (z === 'close') box.close(); else if (z === 'all') size(0); else size(width * (z === 'in' ? 1.5 : 1 / 1.5), ...middle());
});
addEventListener('resize', () => { if (held) size(width, ...middle()); });
let grab = null;
pan.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0 && e.target !== pan && !e.target.closest('.zones')) { grab = [e.clientX + pan.scrollLeft, e.clientY + pan.scrollTop]; pan.setPointerCapture(e.pointerId); e.preventDefault(); pan.focus(); } });
pan.addEventListener('pointermove', e => { if (grab) { pan.scrollLeft = grab[0] - e.clientX; pan.scrollTop = grab[1] - e.clientY; } });
['pointerup', 'pointercancel'].forEach(t => pan.addEventListener(t, () => { grab = null; }));

const menu = $('dialog');
$('#next').insertAdjacentHTML('afterend', onward.replace('<a ', '<a id="onward" hidden '));
$('#screens').insertAdjacentHTML('afterend', '<h2>כל השיעורים</h2><p>אפשר לפתוח כל שיעור, גם בלי לסיים את הקודם.</p><div id="all"></div><p><a class="btn" href="certificate.html">תעודת סיום</a></p>');
$('#menu').onclick = () => {
  $('#screens').innerHTML = screens.map((s, i) => `<button class="opt" data-go="${i}" ${i === at ? 'aria-current="true"' : ''}>${i + 1}. ${s.title}</button>`).join('');
  $('#all').innerHTML = NAMES.map((t, i) => { const m = store['lesson-0' + (i + 1)]; return `<a class="opt" href="${page(i + 1)}" ${i + 1 === L.number ? 'aria-current="page"' : ''}>${i + 1}. ${t}${m && m.done ? ' <small>✓ הושלם</small>' : ''}</a>`; }).join('');
  menu.showModal();
};
menu.addEventListener('click', e => { if (e.target.dataset.go) { menu.close(); show(+e.target.dataset.go); } });
$('#lesson').textContent = `שיעור ${L.number}: ${L.title}`;
show(at, false);
})();
