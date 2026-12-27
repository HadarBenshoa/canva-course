// Animated demonstrations drawn over the real screenshots. A step asks for one with "demo": "photo" or "title".
window.DEMO = (() => {
const card = (x, w) => `<rect x="447" y="108" width="833" height="592" fill="#f3f4f8"/><rect x="${x}" y="146" width="${w}" height="535" fill="#fff" filter="url(#sh)"/>`;
const rad = Math.PI / 180;
// Each part: start state + steps [caption, ms, target state]. "at" is where the mouse is, "down" = button held.
const DEMOS = {
  photo: { back: 'img/lesson-04/06-size.png', page: card(643, 428), alt: 'הדמיה: העכבר גורר את העיגול שבפינת תמונת השקיעה, והתמונה גדלה וקטנה. אחר כך העכבר גורר את עיגול הסיבוב והתמונה מסתובבת, ובסוף הכפתור Flip הופך אותה.', parts: [
    { name: 'מגדילים ומקטינים', from: { x: 643, y: 146, w: 290, rot: 0, fx: 1, fy: 1, at: 'rest' }, steps: [
      ['מניחים את העכבר על העיגול שבפינה', 1500, { at: 'corner' }], ['לוחצים, ולא עוזבים', 900, { down: 1 }],
      ['גוררים החוצה: התמונה גדלה', 2300, { w: 428 }], ['גוררים חזרה פנימה: התמונה קטנה', 2300, { w: 200 }],
      ['שוב החוצה, עד שהתמונה ממלאת את הרוחב', 2300, { w: 428 }], ['עוזבים את העכבר. זה הגודל החדש', 1500, { down: 0 }]] },
    { name: 'מסובבים', from: { x: 712, y: 305, w: 290, rot: 0, fx: 1, fy: 1, at: 'rest' }, steps: [
      ['מניחים את העכבר על העיגול עם החצים המעוגלים', 1700, { at: 'turn' }], ['לוחצים, ולא עוזבים', 900, { down: 1 }],
      ['גוררים קצת: התמונה נוטה', 1600, { rot: 25 }], ['ממשיכים לגרור: התמונה שוכבת על הצד', 2000, { rot: 90 }], ['', 700, {}],
      ['עוד קצת: התמונה הפוכה', 2000, { rot: 180 }], ['', 700, {}], ['גוררים חזרה: התמונה שוב ישרה', 2400, { rot: 0 }], ['עוזבים את העכבר', 1200, { down: 0 }]] },
    { name: 'הופכים', from: { x: 712, y: 305, w: 290, rot: 0, fx: 1, fy: 1, at: 'rest' }, steps: [
      ['לוחצים למעלה על Flip', 1600, { at: 'flip' }], ['', 400, { down: 1 }], ['נפתחות שתי אפשרויות', 900, { down: 0, menu: 1 }],
      ['הראשונה הופכת ימין ושמאל', 1300, { at: 'fh' }], ['הראשונה הופכת ימין ושמאל', 300, { down: 1 }], ['הסירה עברה לצד השני', 1800, { down: 0, fx: -1 }],
      ['השנייה הופכת למעלה ולמטה', 1300, { at: 'fv' }], ['השנייה הופכת למעלה ולמטה', 300, { down: 1 }], ['עכשיו הים למעלה', 1800, { down: 0, fy: -1 }],
      ['לחיצה נוספת מחזירה את התמונה', 700, { down: 1 }], ['לחיצה נוספת מחזירה את התמונה', 1600, { down: 0, fy: 1 }], ['', 900, { menu: 0 }]] }] },
  title: { back: 'img/lesson-03/07-size.png', page: card(667, 379), alt: 'הדמיה: העכבר גורר את העיגול שבפינת הכותרת החוצה והכתב גדל, ואז גורר אותו חזרה פנימה והכתב קטן.', parts: [
    { name: '', from: { k: .732, at: 'rest' }, steps: [
      ['מניחים את העכבר על העיגול שבפינה', 1500, { at: 'corner' }], ['לוחצים, ולא עוזבים', 900, { down: 1 }],
      ['גוררים החוצה: הכתב גדל', 2600, { k: 1 }], ['', 900, {}], ['גוררים חזרה פנימה: הכתב קטן', 2600, { k: .5 }], ['', 900, {}],
      ['שוב החוצה, עד לגודל שמתאים לשלט', 2600, { k: 1 }], ['עוזבים את העכבר. זה הגודל החדש', 1500, { down: 0 }]] }] }
};
const knob = (x, y, on) => `<circle cx="${x}" cy="${y}" r="${on ? 10 : 7}" fill="${on ? '#8b3dff' : '#fff'}" stroke="${on ? '#fff' : '#8f93a3'}" stroke-width="${on ? 2.5 : 1.3}"/>`;
const pill = (x, y, w, h) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3.5" fill="#fff" stroke="#8f93a3" stroke-width="1.3"/>`;
const round = (x, y, on, icon) => `<circle cx="${x}" cy="${y}" r="14" fill="${on ? '#8b3dff' : '#fff'}" stroke="#c3c6d1"/><g transform="translate(${x} ${y})" fill="none" stroke="${on ? '#fff' : '#111'}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icon}</g>`;
const TURN = '<path d="M-2 5.5A5.8 5.8 0 0 1-2-5.5M-5-6l3.2.3-.6 3.2M2-5.5A5.8 5.8 0 0 1 2 5.5M5 6l-3.2-.3.6-3.2"/>', MOVE = '<path d="M-7 0H7M0-7V7M-5-2l-2 2 2 2M5-2l2 2-2 2M-2-5l2-2 2 2M-2 5l2 2 2-2"/>';
const draw = {
  photo(s, hot) {
    const w = s.w, h = w * .75, cx = s.x + w / 2, cy = s.y + h / 2, ups = Math.cos(s.rot * rad), r = w / 2 + 34;
    const pos = { rest: [1130, 560], corner: [s.x + w, s.y + h], turn: [cx + r * ups, cy + r * Math.sin(s.rot * rad)], flip: [1050, 88], fh: [1090, 137], fv: [1090, 175] };
    const row = (y, t, on) => `<rect x="1028" y="${y}" width="168" height="34" rx="7" fill="${on ? '#ece5ff' : '#fff'}"/><text x="1042" y="${y + 23}">${t}</text>`;
    return { pos, svg: `<g transform="rotate(${s.rot} ${cx} ${cy})"><g transform="translate(${cx} ${cy}) scale(${s.fx} ${s.fy})"><image href="img/lesson-04/sunset.jpg" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}"/></g><rect x="${s.x}" y="${s.y}" width="${w}" height="${h}" fill="none" stroke="#8b3dff" stroke-width="2.5"/>${pill(cx, s.y, 19, 7) + pill(cx, s.y + h, 19, 7) + pill(s.x, cy, 7, 19) + pill(s.x + w, cy, 7, 19) + knob(s.x, s.y) + knob(s.x + w, s.y) + knob(s.x, s.y + h) + knob(s.x + w, s.y + h, hot === 'corner')}${round(cx + r, cy, hot === 'turn', TURN)}</g>` +
      (hot === 'flip' ? '<rect x="1030" y="71" width="41" height="28" rx="7" fill="none" stroke="#8b3dff" stroke-width="2.5"/>' : '') +
      (s.menu > .5 ? `<rect x="1022" y="112" width="180" height="86" rx="10" fill="#fff" filter="url(#sh)"/><g font-size="15" font-weight="500" fill="#111">${row(119, 'Flip horizontal', hot === 'fh')}${row(157, 'Flip vertical', hot === 'fv')}</g>` : '') };
  },
  title(s, hot) {
    const k = s.k, R = 960, T = 392, w = 285 * k, h = 59 * k, L = R - w, B = T + h, m = R - w / 2;
    return { pos: { rest: [860, 600], corner: [L, B] }, svg: `<rect x="612" y="74" width="42" height="22" fill="#fff"/><text x="633" y="90.5" font-size="15" font-weight="700" fill="#111" text-anchor="middle">${Math.round(79.2 * k)}</text>
      <image href="img/lesson-03/title.png" x="${R - 296 * k}" y="${T + 8 * k}" width="${306 * k}" height="${56 * k}"/><rect x="${L}" y="${T}" width="${w}" height="${h}" fill="none" stroke="#8b3dff" stroke-width="2.5"/>
      ${pill(L, T + h / 2, 7, 17) + pill(R, T + h / 2, 7, 17) + knob(L, T) + knob(R, T) + knob(R, B) + knob(L, B, hot === 'corner') + round(m - 18, B + 46, 0, TURN) + round(m + 18, B + 46, 0, MOVE)}` };
  }
};
const ease = p => p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2, mix = (a, b, p) => a + (b - a) * p;

function html(name) {
  const d = DEMOS[name];
  return `${d.parts.length > 1 ? `<div class="parts" role="group" aria-label="בחירת הדמיה">${d.parts.map((p, i) => `<button class="btn" data-part="${i}">${i + 1}. ${p.name}</button>`).join('')}</div>` : ''}<div class="frame demo" data-ratio="${834 / 600}"><p class="cap" dir="rtl" aria-hidden="true"></p><svg viewBox="446 57 834 600" role="img" aria-label="${d.alt}"><defs><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="6" flood-color="#16323a" flood-opacity=".18"/></filter></defs><image href="${d.back}" width="1280" height="700"/>${d.page}<g class="live" font-family="Heebo,Arial,sans-serif"></g></svg></div><button class="btn" data-run></button>`;
}
function start(fig, name) {
  const d = DEMOS[name], live = fig.querySelector('.live'), cap = fig.querySelector('.cap'), run = fig.querySelector('[data-run]'), tabs = [...fig.querySelectorAll('[data-part]')];
  let part = 0, t = 0, on = false, last = 0;
  const len = () => d.parts[part].steps.reduce((a, s) => a + s[1], 0);
  function paint() {
    const P = d.parts[part]; let a = { down: 0, menu: 0, ...P.from }, left = t, text = P.steps[0][0], from = a.at, p = 0;
    for (const [c, ms, to] of P.steps) {
      if (c) text = c;
      from = a.at; p = ease(Math.min(1, left / ms));
      const b = { ...a };
      for (const k in to) b[k] = k === 'at' ? to[k] : k === 'down' ? to[k] : mix(a[k], to[k], p);
      a = b; if (left < ms) break; left -= ms;
    }
    const near = p > .6 || from === a.at, r = draw[name](a, near ? a.at : ''), [x, y] = [0, 1].map(i => mix(r.pos[from][i], r.pos[a.at][i], p));
    live.innerHTML = r.svg + (a.down ? `<circle cx="${x}" cy="${y}" r="21" fill="#d6300f33" stroke="#d6300f" stroke-width="3.5"/>` : '') +
      `<path transform="translate(${x} ${y}) scale(1.75)" d="M0 0V17.5L4.2 13.8 7 20.2 10 18.9 7.2 12.6H12.8Z" fill="#111" stroke="#fff" stroke-width="1.5"/>`;
    cap.textContent = text;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === part));
    run.textContent = on ? '❚❚ עצירת ההדמיה' : t >= len() ? '↻ להראות שוב' : '▶ הפעלת ההדמיה';
  }
  function tick(now) {
    if (!on) return;
    if (!fig.isConnected) { on = false; return; }
    t += Math.min(100, now - last); last = now;
    if (t >= len()) { if (part < d.parts.length - 1) { if (t > len() + 900) { part++; t = 0; } } else { t = len(); on = false; } }
    paint(); if (on) requestAnimationFrame(tick);
  }
  const go = () => { if (on) return; on = true; last = performance.now(); requestAnimationFrame(tick); };
  run.onclick = () => { if (on) on = false; else { if (t >= len()) { t = 0; if (part === d.parts.length - 1) part = 0; } go(); } paint(); };
  tabs.forEach((b, i) => b.onclick = () => { part = i; t = 0; go(); paint(); });
  fig.seek = (i, ms) => { on = false; part = i; t = ms; paint(); };
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) go();
  paint();
}
return { html, start };
})();
