/* ציוני השאלות, לתעודת הסיום. נשמרים רק בדפדפן של הלומדים: { s: { מספר השיעור: ציון }, day: היום שבו הושג 80 } */
window.CERT = {
  PASS: 80,
  load(key) { try { return Object.assign({ s: {} }, JSON.parse(localStorage.getItem(key))); } catch { return { s: {} }; } },
  save(key, d) { try { localStorage.setItem(key, JSON.stringify(d)); } catch {} },
  /* תשובה נכונה בניסיון ראשון: ניקוד מלא. בניסיון שני: חצי */
  points: tries => tries <= 1 ? 1 : tries === 2 ? .5 : 0,
  percent: pts => Math.round(pts.reduce((a, b) => a + b, 0) / pts.length * 100),
  grade(d, ids) { return ids.every(n => n in d.s) ? Math.round(ids.reduce((a, n) => a + d.s[n], 0) / ids.length) : null; },
  /* עד ציון 80 קובע הציון החדש. מציון 80, או אחרי סיום הקורס, קובע הציון הגבוה */
  put(key, ids, n, v) {
    const d = this.load(key), old = d.s[n];
    d.s[n] = old !== undefined && (old >= this.PASS || this.grade(d, ids) !== null) ? Math.max(old, v) : v;
    if (!d.day && this.grade(d, ids) >= this.PASS) d.day = Date.now();
    this.save(key, d); return d.s[n];
  }
};
