/* תעודת הסיום: ציור התעודה, יצירת ה-PDF, ודף התעודה של הקורס (certificate.html).
   הרקע, הלוגו והחתימה נמצאים יחד בתמונה אחת ב-sheet.js. לא להוסיף לכאן קובץ חתימה נפרד: המאגר ציבורי */
{
const here = document.currentScript.src.replace(/[^/]*$/, '');
let ready;
CERT.art = () => ready ??= (async () => {
  for (const [set, w] of [['hebrew', 400], ['hebrew', 700], ['latin', 400], ['latin', 700]])
    document.fonts.add(new FontFace('CertHeebo', `url(${here}heebo-${set}-${w}-normal.woff2)`, { weight: String(w), unicodeRange: set === 'hebrew' ? 'U+590-5FF,U+20AA' : 'U+0-24F,U+2000-206F' }));
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = here + 'sheet.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  const img = new Image(); img.src = window.CERT_SHEET;
  await Promise.all([img.decode(), document.fonts.load('400 40px CertHeebo', 'אב 12 Ab'), document.fonts.load('700 40px CertHeebo', 'אב 12 Ab')]);
  return img;
})().catch(e => { ready = null; throw e; });
CERT.draw = (c, { name, course, sub, grade, day }, sheet) => {
  c.width = 2339; c.height = 1654;
  const g = c.getContext('2d'), mid = c.width / 2, ink = '#1c1829';
  const say = (t, x, y, size, bold, fill, max) => {
    const font = s => { g.font = `${bold ? 700 : 400} ${s}px CertHeebo, Arial, sans-serif`; };
    font(size); while (max && size > 30 && g.measureText(t).width > max) font(size -= 2);
    g.fillStyle = fill || ink; g.fillText(t, x, y);
  };
  g.drawImage(sheet, 0, 0, c.width, c.height); g.direction = 'rtl'; g.textAlign = 'center';
  say(name || 'השם שלכם', mid, 818, 128, true, name ? '#31449c' : '#8d97c9', 1750);
  say('על השלמת הקורס ' + course, mid, 966, 66, true, ink, 1950);
  say(sub, mid, 1040, 44, false, ink, 1750);
  say(String(grade), mid + 640, 1326, String(grade).length > 3 ? 64 : 112, true, ink, 400);
  say([day.getDate(), day.getMonth() + 1, day.getFullYear()].map(n => String(n).padStart(2, '0')).join('.'), mid, 1326, 66, true);
};
/* קובץ PDF של עמוד A4 לרוחב, עם התעודה כתמונה */
CERT.pdf = async c => {
  const jpg = new Uint8Array(await (await new Promise(ok => c.toBlob(ok, 'image/jpeg', .92))).arrayBuffer());
  const draw = 'q 841.89 0 0 595.28 0 0 cm /I Do Q', parts = [], at = []; let size = 0;
  const put = x => { const b = typeof x === 'string' ? new TextEncoder().encode(x) : x; parts.push(b); size += b.length; };
  const obj = (n, head, body) => { at[n] = size; put(`${n} 0 obj\n${head}\n`); if (body) { put('stream\n'); put(body); put('\nendstream\n'); } put('endobj\n'); };
  put('%PDF-1.4\n');
  obj(1, '<</Type/Catalog/Pages 2 0 R/Lang(he-IL)>>'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
  obj(3, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 841.89 595.28]/Resources<</XObject<</I 5 0 R>>>>/Contents 4 0 R>>');
  obj(4, `<</Length ${draw.length}>>`, draw);
  obj(5, `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>`, jpg);
  const x = size; put(`xref\n0 6\n0000000000 65535 f \n${at.slice(1).map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
};
CERT.download = (blob, filename) => {
  const a = document.createElement('a'), url = URL.createObjectURL(blob);
  a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
};
/* שם, תצוגה והורדה. נכנס לתוך box */
CERT.form = (box, { nameKey, file, ...data }) => {
  box.innerHTML = `<div class="cert-form"><label for="certName">השם שיופיע בתעודה</label><input id="certName" type="text" maxlength="40" autocomplete="name" placeholder="שם פרטי ושם משפחה"><button type="button">הורדת התעודה (PDF)</button><p role="status"></p></div><canvas width="2339" height="1654" role="img" aria-label="תעודת סיום" style="display:block;width:100%;height:auto"></canvas>`;
  const who = box.querySelector('input'), sheet = box.querySelector('canvas'), said = box.querySelector('[role=status]');
  try { who.value = localStorage.getItem(nameKey) || ''; } catch {}
  const paint = async () => { const art = await CERT.art(); CERT.draw(sheet, { ...data, name: who.value.trim() }, art); };
  const failed = () => { said.textContent = 'התעודה לא נטענה. בדקו את החיבור לאינטרנט ולחצו שוב על ההורדה.'; };
  who.oninput = () => { try { localStorage.setItem(nameKey, who.value); } catch {} said.textContent = ''; paint().catch(failed); };
  paint().catch(failed);
  box.querySelector('button').onclick = async () => {
    if (!who.value.trim()) { said.textContent = 'כתבו קודם את השם שלכם.'; who.focus(); return; }
    said.textContent = 'מכינים את הקובץ...';
    try { await paint(); CERT.download(await CERT.pdf(sheet), file); said.textContent = 'התעודה מוכנה, וההורדה התחילה.'; } catch { failed(); }
  };
};
/* הדף certificate.html */
CERT.page = ({ key, course, sub, unit = 'שיעור', lessons }) => {
  const main = document.querySelector('main'), ids = lessons.map((_, i) => i + 1), d = CERT.load(key), grade = CERT.grade(d, ids);
  const left = ids.filter(n => !(n in d.s)), low = ids.filter(n => d.s[n] < CERT.PASS);
  const list = `<ul class="list">${lessons.map(([t, href], i) => { const v = d.s[i + 1]; return `<li><div><b>${unit} ${i + 1}: ${t}</b></div><strong class="${v < CERT.PASS ? 'low' : ''}">${v ?? 'טרם'}</strong><a class="b" href="${href}" aria-label="${v === undefined ? 'לשאלות' : 'לענות שוב'}, ${unit} ${i + 1}">${v === undefined ? 'לשאלות' : 'לענות שוב'}</a></li>`; }).join('')}</ul>`;
  const rule = '<p>בכל שאלה, תשובה נכונה בניסיון הראשון מזכה בניקוד מלא, ובניסיון השני בחצי ניקוד.</p>';
  if (grade === null) main.innerHTML = `<h1>תעודת סיום</h1><p class="lead">התעודה נפתחת אחרי שעונים על השאלות בכל ה${unit === 'שיעור' ? 'שיעורים' : 'מודולים'}, בציון 80 ומעלה. ${left.length === 1 ? 'נשאר עוד אחד.' : `נשארו עוד ${left.length}.`}</p>${rule}<p class="tip"><b>סיימתם שיעורים לפני שהוספנו את התעודה?</b> הציונים לא נשמרו אז. ענו שוב על השאלות, והן ייחשבו לתעודה.</p>${list}`;
  else if (grade < CERT.PASS) main.innerHTML = `<h1>הציון בקורס: ${grade}</h1><p class="lead">עניתם על כל השאלות. התעודה ניתנת מציון 80, ואפשר להגיע אליו בעזרת חזרה, כמה פעמים שתרצו.</p><p>כדאי להתחיל ב${unit} ${low.join(', ')}. הציון הגבוה ביותר הוא שנחשב.</p>${list}`;
  else {
    main.innerHTML = `<h1>סיימתם את הקורס!</h1><p class="lead">הציון שלכם: <b class="big">${grade}</b></p><div id="cert"></div><h2>רוצים לשפר את הציון?</h2><p>אפשר לענות שוב על השאלות. הציון הגבוה ביותר הוא שנחשב.</p>${list}`;
    if (!d.day) { d.day = Date.now(); CERT.save(key, d); }
    CERT.form(document.querySelector('#cert'), { nameKey: key + '.name', course, sub, grade, day: new Date(d.day), file: `תעודת סיום - ${course.replace(/[:/]/g, '')}.pdf` });
  }
};
}
