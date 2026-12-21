/* ติวไว ก.พ. — ตัวแอป (ไม่มีเซิร์ฟเวอร์ ข้อมูลทั้งหมดเก็บในเครื่องผู้ใช้) */
(function () {
  'use strict';
  const C = window.TW_CONFIG, BANK = window.TW_BANK || [], CODES = window.TW_CODES || { list: [] }, Gen = window.TWGen;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const LETTER = ['ก', 'ข', 'ค', 'ง'];

  /* ---------- โครงสร้างข้อสอบ ----------
     คะแนนเต็มและเกณฑ์ผ่าน: ประกาศสำนักงาน ก.พ. ปี 2570
     จำนวนข้อต่อหัวข้อ (w): สรุปจากรอบสอบที่ผ่านมา ไม่ใช่ตัวเลขทางการ */
  const SUBJ = [
    { id: 'an', name: 'ความสามารถในการคิดวิเคราะห์', short: 'คิดวิเคราะห์', n: 50, full: 100, pass: { bd: 60, ms: 65 } },
    { id: 'en', name: 'ภาษาอังกฤษ', short: 'ภาษาอังกฤษ', n: 25, full: 50, pass: { bd: 50, ms: 50 } },
    { id: 'gov', name: 'ความรู้และลักษณะการเป็นข้าราชการที่ดี', short: 'ข้าราชการที่ดี', n: 25, full: 50, pass: { bd: 60, ms: 60 } }
  ];
  const TOPICS = [
    { id: 'ab-symbol', s: 'an', name: 'เงื่อนไขสัญลักษณ์', w: 10, mini: 4, hot: 1, src: [{ gen: 'ab-symbol' }] },
    { id: 'th-read', s: 'an', name: 'อ่านจับใจความและสรุปความ', w: 10, mini: 4, hot: 1, src: [{ bank: 'th-read', p: 4 }, { bank: 'th-word', p: 1 }] },
    { id: 'q-table', s: 'an', name: 'วิเคราะห์ข้อมูลจากตาราง', w: 5, mini: 2, src: [{ gen: 'q-table' }] },
    { id: 'q-series', s: 'an', name: 'อนุกรม', w: 5, mini: 2, src: [{ gen: 'q-series' }] },
    { id: 'q-math', s: 'an', name: 'คณิตศาสตร์ทั่วไป', w: 5, mini: 2, src: ['q-percent', 'q-ratio', 'q-speed', 'q-work', 'q-avg', 'q-eq', 'q-profit'].map(g => ({ gen: g })) },
    { id: 'ab-lang', s: 'an', name: 'เงื่อนไขภาษา', w: 5, mini: 2, src: [{ gen: 'ab-lang', p: 3 }, { bank: 'ab-logic', p: 2 }] },
    { id: 'ab-analogy', s: 'an', name: 'อุปมาอุปไมย', w: 5, mini: 2, src: [{ bank: 'ab-analogy' }] },
    { id: 'th-order', s: 'an', name: 'เรียงลำดับข้อความ', w: 5, mini: 2, src: [{ bank: 'th-order' }] },
    { id: 'en-read', s: 'en', name: 'Reading อ่านบทความ', w: 10, mini: 4, hot: 1, src: [{ bank: 'en-read' }] },
    { id: 'en-conv', s: 'en', name: 'Conversation บทสนทนา', w: 5, mini: 2, src: [{ bank: 'en-conv' }] },
    { id: 'en-grammar', s: 'en', name: 'Grammar ไวยากรณ์', w: 5, mini: 2, src: [{ bank: 'en-grammar' }] },
    { id: 'en-vocab', s: 'en', name: 'Vocabulary คำศัพท์', w: 5, mini: 2, src: [{ bank: 'en-vocab' }] },
    { id: 'gov-admin', s: 'gov', name: 'ระเบียบบริหารราชการแผ่นดิน', w: 6, mini: 2, hot: 1, src: [{ bank: 'gov-admin' }] },
    { id: 'gov-good', s: 'gov', name: 'การบริหารกิจการบ้านเมืองที่ดี', w: 6, mini: 2, hot: 1, src: [{ bank: 'gov-good' }] },
    { id: 'gov-proc', s: 'gov', name: 'วิธีปฏิบัติราชการทางปกครอง', w: 6, mini: 2, hot: 1, src: [{ bank: 'gov-proc' }] },
    { id: 'gov-ethics', s: 'gov', name: 'มาตรฐานทางจริยธรรมและเจตคติ', w: 3, mini: 2, src: [{ bank: 'gov-ethics', p: 2 }, { bank: 'gov-attitude', p: 1 }] },
    { id: 'gov-tort', s: 'gov', name: 'ความรับผิดทางละเมิดของเจ้าหน้าที่', w: 2, mini: 1, src: [{ bank: 'gov-tort' }] },
    { id: 'gov-crime', s: 'gov', name: 'ความผิดต่อตำแหน่งหน้าที่ราชการ', w: 2, mini: 1, src: [{ bank: 'gov-crime' }] }
  ];
  const T = {}; TOPICS.forEach(t => T[t.id] = t);
  const byBank = {}, byId = {};
  BANK.forEach(q => { (byBank[q.topic] = byBank[q.topic] || []).push(q); byId[q.id] = q; });
  const appTopicOf = {}; TOPICS.forEach(t => t.src.forEach(s => { appTopicOf[s.bank || s.gen] = t.id; }));

  /* ---------- ข้อมูลผู้ใช้ ---------- */
  const KEY = 'tiwwai.v1';
  const S = Object.assign({ level: 'bd', exam: C.examDates[0].id, day: {}, stat: {}, wrong: [], seen: {}, pro: false, mock: null, last: null, mocks: [] }, load());
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* พื้นที่เต็ม: ใช้งานต่อได้แต่ไม่บันทึก */ } }
  const dkey = d => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const todayCount = () => S.day[dkey()] || 0;
  const FREE = !(C.price > 0);                 // ราคา 0 = ทุกคนใช้ได้ทุกส่วน ไม่มีการปลดล็อก
  const pro = () => FREE || !!S.pro;
  const remainingFree = () => pro() ? Infinity : Math.max(0, C.freeDaily - todayCount());
  function streak() {
    let n = 0; const d = new Date();
    if (!S.day[dkey(d)]) d.setDate(d.getDate() - 1);
    while (S.day[dkey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function daysToExam() {
    const e = C.examDates.find(x => x.id === S.exam) || C.examDates[0];
    const a = new Date(); a.setHours(0, 0, 0, 0);
    const p = e.date.split('-').map(Number), b = new Date(p[0], p[1] - 1, p[2]);
    return { label: e.label, days: Math.round((b - a) / 864e5) };
  }
  const acc = id => { const s = S.stat[id] || { n: 0, c: 0 }; return (s.c + 1) / (s.n + 4); };   // ยังไม่เคยทำ = เดาสุ่ม 25%
  function predict(subj) {
    const ts = TOPICS.filter(t => t.s === subj.id);
    const done = ts.reduce((n, t) => n + ((S.stat[t.id] || {}).n || 0), 0);
    const w = ts.reduce((n, t) => n + t.w, 0);
    return { done: done, pct: Math.round(ts.reduce((n, t) => n + t.w * acc(t.id), 0) / w * 100) };
  }

  /* ---------- เลือกและจัดรูปข้อสอบ ---------- */
  function present(raw, topicId) {
    const keep = raw.fixed || raw.topic === 'th-order';
    const order = keep ? [0, 1, 2, 3] : shuffle([0, 1, 2, 3]);
    return { id: raw.id, t: topicId, q: raw.q, passage: raw.passage, table: raw.table, ref: raw.ref, explain: raw.explain, gen: !!raw.gen, choices: order.map(i => raw.choices[i]), answer: order.indexOf(raw.answer) };
  }
  function fromBank(bankTopic, used) {
    const all = byBank[bankTopic] || [];
    let pool = all.filter(q => !used.has(q.id));
    if (!pool.length) return null;
    const fresh = pool.filter(q => !S.seen[q.id]);
    if (fresh.length) pool = fresh;
    return pool[R(0, pool.length - 1)];
  }
  function makeQ(topicId, used) {
    const t = T[topicId];
    let srcs = t.src.filter(s => s.gen || (byBank[s.bank] || []).some(q => !used.has(q.id)));
    while (srcs.length) {
      const tot = srcs.reduce((n, s) => n + (s.p || 1), 0); let r = Math.random() * tot, s = srcs[0];
      for (const x of srcs) { r -= (x.p || 1); if (r <= 0) { s = x; break; } }
      const raw = s.gen ? Gen.make(s.gen) : fromBank(s.bank, used);
      if (raw) { used.add(raw.id); return present(raw, topicId); }
      srcs = srcs.filter(x => x !== s);
    }
    return null;
  }
  function weighted(topics, weightFn) {
    const tot = topics.reduce((n, t) => n + weightFn(t), 0); let r = Math.random() * tot;
    for (const t of topics) { r -= weightFn(t); if (r <= 0) return t; }
    return topics[topics.length - 1];
  }
  function buildSession(mode, arg, len) {
    const used = new Set(), list = [];
    if (mode === 'review') {
      shuffle(S.wrong).slice(0, len).forEach(id => { const q = byId[id]; if (q) list.push(present(q, appTopicOf[q.topic])); });
      return list;
    }
    let guard = 0;
    while (list.length < len && guard++ < len * 6) {
      let t;
      if (mode === 'topic') t = T[arg];
      else if (mode === 'subject') t = weighted(TOPICS.filter(x => x.s === arg), x => x.w);
      else t = weighted(TOPICS, x => x.w * (1 - acc(x.id)));                // ติวจุดอ่อน: หัวข้อที่ออกเยอะและยังทำได้น้อย ได้ถูกเลือกบ่อยกว่า
      const q = makeQ(t.id, used); if (q) list.push(q);
    }
    return list;
  }
  function buildMock(kind) {
    const used = new Set(), list = [];
    TOPICS.forEach(t => {
      const n = kind === 'full' ? t.w : t.mini;
      if (t.id === 'en-read') {                                            // บทความ: หยิบทั้งชุดจากบทความเดียวกัน
        const groups = {}; (byBank['en-read'] || []).forEach(q => { (groups[q.passage] = groups[q.passage] || []).push(q); });
        let left = n;
        shuffle(Object.keys(groups)).forEach(k => { groups[k].slice(0, left).forEach(q => { list.push(present(q, t.id)); used.add(q.id); left--; }); });
        return;
      }
      for (let i = 0; i < n; i++) { const q = makeQ(t.id, used); if (q) list.push(q); }
    });
    return list;
  }
  function record(q, correct) {
    const s = S.stat[q.t] = S.stat[q.t] || { n: 0, c: 0 }; s.n++; if (correct) s.c++;
    if (!q.gen) {
      S.seen[q.id] = 1;
      const i = S.wrong.indexOf(q.id);
      if (!correct && i < 0) S.wrong.push(q.id);
      if (correct && i >= 0) S.wrong.splice(i, 1);
    }
  }

  /* ---------- ส่วนประกอบหน้าจอ ---------- */
  const bubbles = (n, filled) => { let h = ''; for (let i = 0; i < n; i++) h += `<i class="${i < filled ? 'on' : ''}"></i>`; return h; };
  const icon = { home: '<path d="M4 11.5 12 5l8 6.5V20h-5v-5H9v5H4z"/>', list: '<path d="M5 7h14M5 12h14M5 17h9"/>', clock: '<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.5 2M9.5 3.5h5"/>', chart: '<path d="M5 20V10M12 20V4M19 20v-7"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>', back: '<path d="M14 6l-6 6 6 6"/>', grid: '<path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"/>' };
  const svg = n => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon[n]}</svg>`;
  function qBody(q) {
    let h = '';
    if (q.passage) h += `<div class="passage">${esc(q.passage)}</div>`;
    if (q.table) h += `<div class="tablewrap"><table><caption>${esc(q.table.caption)}</caption><thead><tr>${q.table.head.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${q.table.rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    return h + `<div class="qtext">${esc(q.q)}</div>`;
  }
  const subjHead = (s) => `${esc(s.name)}`;

  /* ---------- หน้าแรก ---------- */
  function vHome() {
    const d = daysToExam(), n = todayCount(), st = streak(), goal = C.dailyGoal;
    const any = TOPICS.some(t => (S.stat[t.id] || {}).n);
    const cd = d.days > 0 ? `อีก <b>${d.days}</b> วันถึงวันสอบ` : d.days === 0 ? 'วันนี้คือวันสอบ ขอให้โชคดี' : 'ผ่านวันสอบที่เลือกไว้แล้ว';
    let h = `<header class="top"><div class="brand"><span class="mark" aria-hidden="true"></span>ติวไว ก.พ.</div><button class="iconbtn" data-a="go" data-to="settings" aria-label="ตั้งค่า">${svg('gear')}</button></header>
    <section class="hero">
      <div class="timing" aria-hidden="true">${'<i></i>'.repeat(9)}</div>
      <div class="herobody">
        <p class="countdown">${cd} <button class="link" data-a="go" data-to="settings">${esc(d.label)}</button></p>
        <h1>${n >= goal ? `วันนี้ฝนครบ ${goal} ข้อแล้ว` : n ? `วันนี้ฝนไปแล้ว ${n} จาก ${goal} ข้อ` : `วันนี้ยังไม่ได้ฝนสักข้อ`}</h1>
        <div class="strip" role="img" aria-label="ทำแล้ว ${n} จาก ${goal} ข้อ">${bubbles(goal, Math.min(n, goal))}</div>
        <p class="streak">${st > 1 ? `ติวต่อเนื่องมา ${st} วัน` : st === 1 ? 'เริ่มนับวันแรกแล้ว พรุ่งนี้มาต่อ' : 'ทำวันละ 15 ข้อ ใช้เวลาราว 20 นาที'}</p>
      </div>
    </section>
    <button class="cta" data-a="start" data-mode="weak"><span>ติวจุดอ่อนของฉัน 10 ข้อ</span><small>${any ? 'แอปเลือกหัวข้อที่คุณยังเสียคะแนนมากที่สุดให้' : 'เริ่มจากหัวข้อที่ออกสอบเยอะที่สุดก่อน'}</small></button>`;
    h += `<section class="block"><h2>ถ้าสอบวันนี้ คุณน่าจะได้เท่าไร</h2>`;
    if (!any) h += `<p class="empty">ลองทำสัก 10 ข้อ แล้วตรงนี้จะบอกว่าแต่ละวิชาคุณห่างจากเกณฑ์ผ่านกี่คะแนน</p>`;
    else {
      SUBJ.forEach(s => {
        const p = predict(s), pass = s.pass[S.level], gap = pass - p.pct;
        h += `<div class="pred"><div class="predhead"><span>${esc(s.short)}</span><span class="${p.done < 5 ? 'muted' : gap > 0 ? 'bad' : 'ok'}">${p.done < 5 ? 'ยังฝึกน้อยเกินไป' : gap > 0 ? `ขาดอีก ${gap}%` : 'ถึงเกณฑ์แล้ว'}</span></div>
        <div class="bar" role="img" aria-label="ประเมิน ${p.pct}% เกณฑ์ผ่าน ${pass}%"><b style="width:${p.pct}%" class="${gap > 0 ? '' : 'ok'}"></b><i style="left:${pass}%"></i></div>
        <div class="predfoot"><span>ประเมิน ${p.pct}%</span><span>เกณฑ์ผ่าน ${pass}%</span></div></div>`;
      });
      h += `<p class="note">คิดจากข้อที่คุณทำในแอป ถ่วงน้ำหนักตามจำนวนข้อที่แต่ละหัวข้อมักออก หัวข้อที่ยังไม่เคยทำนับเท่ากับเดาสุ่ม ตัวเลขนี้เป็นการประมาณ ไม่ใช่ผลสอบจริง</p>`;
    }
    h += `</section>`;
    if (S.mock) h += `<button class="rowbtn" data-a="go" data-to="mockrun"><b>มีข้อสอบจำลองค้างอยู่</b><span>แตะเพื่อทำต่อ</span></button>`;
    if (!pro()) h += `<button class="rowbtn" data-a="go" data-to="unlock"><b>รุ่นฟรี: วันนี้ทำได้อีก ${remainingFree()} ข้อ</b><span>ปลดล็อกรุ่นเต็ม ${C.price} บาท จ่ายครั้งเดียว</span></button>`;
    return h;
  }

  /* ---------- ฝึกรายหัวข้อ ---------- */
  function vPractice() {
    let h = `<header class="top"><h1 class="pagetitle">ฝึกรายหัวข้อ</h1></header><p class="lead">ตัวเลข "มักออก" สรุปจากรอบสอบที่ผ่านมา ประกาศ ก.พ. ไม่ได้ระบุจำนวนข้อ</p>`;
    SUBJ.forEach(s => {
      h += `<section class="block"><div class="subjhead"><h2>${subjHead(s)}</h2><button class="chip" data-a="start" data-mode="subject" data-arg="${s.id}">สุ่มทั้งวิชา</button></div><div class="topics">`;
      TOPICS.filter(t => t.s === s.id).forEach(t => {
        const st = S.stat[t.id];
        h += `<button class="topic" data-a="start" data-mode="topic" data-arg="${t.id}">
          <span class="tname">${esc(t.name)}${t.hot ? ' <em class="hot">ออกบ่อย</em>' : ''}</span>
          <span class="tmeta">มักออกราว ${t.w} จาก ${s.n} ข้อ</span>
          <span class="tacc ${st ? (st.c / st.n >= s.pass[S.level] / 100 ? 'ok' : 'bad') : 'muted'}">${st ? `ถูก ${st.c} จาก ${st.n}` : 'ยังไม่เคยทำ'}</span></button>`;
      });
      h += `</div></section>`;
    });
    return h;
  }

  /* ---------- ทำข้อสอบ (ฝึก) ---------- */
  let sess = null;
  function start(mode, arg) {
    const left = remainingFree();
    if (left <= 0) return go('unlock', 'limit');
    if (mode === 'review' && !pro()) return go('unlock', 'review');
    const len = Math.min(10, left);
    const list = buildSession(mode, arg, len);
    if (!list.length) return toast(mode === 'review' ? 'ยังไม่มีข้อที่เคยทำผิด' : 'หัวข้อนี้ยังไม่มีข้อสอบ');
    sess = { mode: mode, arg: arg, list: list, i: 0, picked: [], title: mode === 'topic' ? T[arg].name : mode === 'subject' ? SUBJ.find(s => s.id === arg).short : mode === 'review' ? 'ทบทวนข้อที่เคยผิด' : 'ติวจุดอ่อน' };
    go('q');
  }
  function vQ() {
    if (!sess) { go('home'); return ''; }
    const q = sess.list[sess.i], pk = sess.picked[sess.i], done = pk != null;
    let h = `<header class="qtop"><button class="iconbtn" data-a="quit" aria-label="ออกจากชุดนี้">${svg('back')}</button><div class="qprog"><b>ข้อ ${sess.i + 1} จาก ${sess.list.length}</b><span>${esc(T[q.t].name)}</span></div></header>
    <div class="strip small" aria-hidden="true">${sess.list.map((x, i) => `<i class="${sess.picked[i] == null ? '' : sess.picked[i] === x.answer ? 'on ok' : 'on bad'}"></i>`).join('')}</div>
    <article class="q">${qBody(q)}<div class="choices">`;
    q.choices.forEach((c, i) => {
      const cls = !done ? '' : i === q.answer ? ' right' : i === pk ? ' wrong' : ' dim';
      h += `<button class="ch${cls}" data-a="ans" data-i="${i}" ${done ? 'disabled' : ''}><span class="bub">${LETTER[i]}</span><span class="ct">${esc(c)}</span></button>`;
    });
    h += `</div>`;
    if (done) {
      const ok = pk === q.answer;
      h += `<div class="explain ${ok ? 'ok' : 'bad'}"><b>${ok ? 'ถูกต้อง' : 'ยังไม่ถูก คำตอบคือ ' + LETTER[q.answer]}</b><p>${esc(q.explain)}</p>${q.ref ? `<p class="ref">อ้างอิง ${esc(q.ref)}</p>` : ''}</div>
      <button class="cta solid" data-a="next">${sess.i + 1 < sess.list.length ? 'ข้อถัดไป' : 'ดูผลชุดนี้'}</button>`;
    }
    return h + `</article>`;
  }
  function answer(i) {
    const q = sess.list[sess.i]; if (sess.picked[sess.i] != null) return;
    sess.picked[sess.i] = i;
    record(q, i === q.answer);
    S.day[dkey()] = todayCount() + 1; save();
    render();
    const ex = $('.explain'); if (ex && ex.scrollIntoView) ex.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function vDone() {
    if (!sess) { go('home'); return ''; }
    const n = sess.list.length, c = sess.list.filter((q, i) => sess.picked[i] === q.answer).length;
    const per = {}; sess.list.forEach((q, i) => { const p = per[q.t] = per[q.t] || { n: 0, c: 0 }; p.n++; if (sess.picked[i] === q.answer) p.c++; });
    const left = remainingFree();
    let h = `<header class="top"><h1 class="pagetitle">ผลชุดนี้</h1></header>
    <section class="hero flat"><div class="herobody"><p class="countdown">${esc(sess.title)}</p><h1>ถูก ${c} จาก ${n} ข้อ</h1>
    <div class="strip">${sess.list.map((q, i) => `<i class="on ${sess.picked[i] === q.answer ? 'ok' : 'bad'}"></i>`).join('')}</div></div></section>
    <section class="block"><h2>แยกตามหัวข้อ</h2><ul class="plain">${Object.keys(per).map(k => `<li><span>${esc(T[k].name)}</span><span class="${per[k].c === per[k].n ? 'ok' : per[k].c / per[k].n < 0.6 ? 'bad' : ''}">${per[k].c} จาก ${per[k].n}</span></li>`).join('')}</ul></section>`;
    if (left > 0) h += `<button class="cta solid" data-a="start" data-mode="${sess.mode}" data-arg="${sess.arg || ''}">ทำต่ออีกชุด</button>`;
    else h += `<button class="cta solid" data-a="go" data-to="unlock">วันนี้ครบ ${C.freeDaily} ข้อของรุ่นฟรีแล้ว ดูรุ่นเต็ม</button>`;
    return h + `<button class="cta ghost" data-a="go" data-to="home">กลับหน้าแรก</button>`;
  }

  /* ---------- จำลองสอบ ---------- */
  const MOCK = { full: { name: 'ชุดเต็ม', n: 100, min: 180 }, mini: { name: 'ชุดย่อ', n: 40, min: 72 } };
  function vMock() {
    let h = `<header class="top"><h1 class="pagetitle">จำลองสอบ</h1></header>
    <p class="lead">จับเวลา ไม่มีเฉลยระหว่างทำ ส่งแล้วแอปตัดสินผ่านหรือไม่ผ่านแยกรายวิชาตามเกณฑ์ ก.พ. เหมือนสอบจริง</p>`;
    if (S.mock) h += `<button class="rowbtn" data-a="go" data-to="mockrun"><b>ทำชุดที่ค้างอยู่ต่อ</b><span>${MOCK[S.mock.kind].name} ตอบแล้ว ${S.mock.ans.filter(a => a != null).length} จาก ${S.mock.qs.length} ข้อ</span></button>`;
    ['full', 'mini'].forEach(k => {
      const m = MOCK[k];
      h += `<section class="mockcard"><h2>${m.name} ${m.n} ข้อ ${m.min >= 60 ? (m.min / 60 % 1 ? m.min + ' นาที' : m.min / 60 + ' ชั่วโมง') : m.min + ' นาที'}</h2>
      <p>${k === 'full' ? 'คิดวิเคราะห์ 50 ข้อ ภาษาอังกฤษ 25 ข้อ ข้าราชการที่ดี 25 ข้อ ข้อละ 2 คะแนน รวม 200 คะแนน' : 'คิดวิเคราะห์ 20 ข้อ ภาษาอังกฤษ 10 ข้อ ข้าราชการที่ดี 10 ข้อ สำหรับวันที่มีเวลาไม่ถึงชั่วโมงครึ่ง'}</p>
      <button class="cta solid" data-a="mockstart" data-kind="${k}">${pro() ? 'เริ่มจับเวลา' : 'รุ่นเต็มเท่านั้น ดูวิธีปลดล็อก'}</button></section>`;
    });
    if (S.last) h += `<button class="rowbtn" data-a="go" data-to="mockresult"><b>ดูผลและเฉลยครั้งล่าสุด</b><span>${esc(S.last.when)}</span></button>`;
    h += `<p class="note">ประกาศ ก.พ. ปี 2570 ระบุคะแนนเต็ม 100, 50 และ 50 คะแนน แต่ไม่ระบุจำนวนข้อ แอปใช้ 50, 25 และ 25 ข้อตามรอบสอบที่ผ่านมา</p>`;
    return h;
  }
  function mockStart(kind) {
    if (!pro()) return go('unlock', 'mock');
    if (S.mock && !confirm('มีชุดที่ทำค้างอยู่ เริ่มชุดใหม่แล้วชุดเดิมจะหายไป ต้องการเริ่มใหม่ใช่ไหม')) return;
    const qs = buildMock(kind);
    S.mock = { kind: kind, start: Date.now(), dur: MOCK[kind].min * 60, qs: qs, ans: qs.map(() => null), i: 0 };
    save(); go('mockrun');
  }
  let tick = null;
  const mockLeft = () => Math.max(0, Math.round(S.mock.dur - (Date.now() - S.mock.start) / 1000));
  const clock = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' : '') + String(m).padStart(h ? 2 : 1, '0') + ':' + String(x).padStart(2, '0'); };
  function vMockRun() {
    const m = S.mock; if (!m) { go('mock'); return ''; }
    const q = m.qs[m.i], pk = m.ans[m.i], s = SUBJ.find(x => x.id === T[q.t].s);
    let h = `<header class="qtop mock"><button class="iconbtn" data-a="grid" aria-label="ดูทุกข้อ">${svg('grid')}</button><div class="qprog"><b>ข้อ ${m.i + 1} จาก ${m.qs.length}</b><span>${esc(s.short)}</span></div><div class="timer" id="timer" aria-label="เวลาที่เหลือ">${clock(mockLeft())}</div></header>
    <article class="q">${qBody(q)}<div class="choices">`;
    q.choices.forEach((c, i) => { h += `<button class="ch${pk === i ? ' picked' : ''}" data-a="mans" data-i="${i}"><span class="bub">${LETTER[i]}</span><span class="ct">${esc(c)}</span></button>`; });
    h += `</div><div class="navrow"><button class="cta ghost" data-a="mnav" data-d="-1" ${m.i ? '' : 'disabled'}>ข้อก่อนหน้า</button>
    ${m.i + 1 < m.qs.length ? `<button class="cta solid" data-a="mnav" data-d="1">ข้อถัดไป</button>` : `<button class="cta solid" data-a="msubmit">ส่งกระดาษคำตอบ</button>`}</div></article>`;
    return h;
  }
  function mockGrid() {
    const m = S.mock; let h = `<div class="sheetbox"><h2>กระดาษคำตอบ</h2>`, k = 0;
    SUBJ.forEach(s => {
      const idx = m.qs.map((q, i) => T[q.t].s === s.id ? i : -1).filter(i => i >= 0);
      h += `<h3>${esc(s.short)}</h3><div class="gridnums">${idx.map(i => `<button data-a="mjump" data-i="${i}" class="${m.ans[i] != null ? 'on' : ''}${i === m.i ? ' cur' : ''}">${++k}</button>`).join('')}</div>`;
    });
    const blank = m.ans.filter(a => a == null).length;
    h += `<p class="note">${blank ? `ยังไม่ได้ตอบ ${blank} ข้อ` : 'ตอบครบทุกข้อแล้ว'}</p><button class="cta solid" data-a="msubmit">ส่งกระดาษคำตอบ</button><button class="cta ghost" data-a="closesheet">กลับไปทำต่อ</button></div>`;
    openSheet(h);
  }
  function mockSubmit(auto) {
    const m = S.mock; if (!m) return;
    const blank = m.ans.filter(a => a == null).length;
    if (!auto && !confirm(blank ? `ยังไม่ได้ตอบ ${blank} ข้อ ส่งเลยใช่ไหม` : 'ส่งกระดาษคำตอบเลยใช่ไหม')) return;
    const res = { kind: m.kind, when: new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }), level: S.level, used: Math.min(m.dur, Math.round((Date.now() - m.start) / 1000)), subj: {}, topic: {}, items: [] };
    SUBJ.forEach(s => { res.subj[s.id] = { n: 0, c: 0 }; });
    m.qs.forEach((q, i) => {
      const s = T[q.t].s, ok = m.ans[i] === q.answer;
      const a = res.subj[s]; a.n++; if (ok) a.c++;
      const b = res.topic[q.t] = res.topic[q.t] || { n: 0, c: 0 }; b.n++; if (ok) b.c++;
      if (m.ans[i] != null) record(q, ok);
      res.items.push({ q: q.q, passage: q.passage, table: q.table, choices: q.choices, answer: q.answer, pick: m.ans[i], explain: q.explain, ref: q.ref, t: q.t });
    });
    const pctOf = a => a.n ? Math.round(a.c / a.n * 100) : 0;
    res.pass = SUBJ.every(s => res.subj[s.id].n > 0 && res.subj[s.id].c / res.subj[s.id].n * 100 >= s.pass[S.level]);
    S.day[dkey()] = todayCount() + m.ans.filter(a => a != null).length;
    S.last = res; S.mock = null;
    S.mocks.unshift({ when: res.when, kind: res.kind, pass: res.pass, pct: SUBJ.map(s => pctOf(res.subj[s.id])) });
    S.mocks = S.mocks.slice(0, 20);
    save(); closeSheet(); go('mockresult');
  }
  function vMockResult() {
    const r = S.last; if (!r) { go('mock'); return ''; }
    let h = `<header class="top"><button class="iconbtn" data-a="go" data-to="mock" aria-label="กลับ">${svg('back')}</button><h1 class="pagetitle">ผลจำลองสอบ</h1></header>
    <section class="hero flat ${r.pass ? 'passed' : ''}"><div class="herobody"><p class="countdown">${esc(MOCK[r.kind].name)} ${esc(r.when)} ใช้เวลา ${Math.round(r.used / 60)} นาที</p>
    <h1>${r.pass ? 'ผ่านเกณฑ์ทั้งสามวิชา' : 'ยังไม่ผ่าน เพราะมีวิชาที่ต่ำกว่าเกณฑ์'}</h1></div></section><section class="block">`;
    SUBJ.forEach(s => {
      const a = r.subj[s.id], pct = a.n ? Math.round(a.c / a.n * 100) : 0, pass = s.pass[r.level], ok = a.n > 0 && a.c / a.n * 100 >= pass;
      h += `<div class="pred"><div class="predhead"><span>${esc(s.short)}</span><span class="${ok ? 'ok' : 'bad'}">${ok ? 'ผ่าน' : 'ไม่ผ่าน'}</span></div>
      <div class="bar"><b style="width:${pct}%" class="${ok ? 'ok' : ''}"></b><i style="left:${pass}%"></i></div>
      <div class="predfoot"><span>ถูก ${a.c} จาก ${a.n} ข้อ (${pct}%)</span><span>เกณฑ์ผ่าน ${pass}%</span></div></div>`;
    });
    const weak = Object.keys(r.topic).map(k => ({ k: k, p: r.topic[k].c / r.topic[k].n, lost: r.topic[k].n - r.topic[k].c })).filter(x => x.lost > 0).sort((a, b) => b.lost - a.lost).slice(0, 4);
    h += `</section>`;
    if (weak.length) h += `<section class="block"><h2>หัวข้อที่เสียคะแนนมากที่สุด</h2><ul class="plain">${weak.map(x => `<li><span>${esc(T[x.k].name)}</span><span class="bad">ผิด ${x.lost} จาก ${r.topic[x.k].n}</span></li>`).join('')}</ul><button class="cta solid" data-a="start" data-mode="weak">ติวจุดอ่อนต่อเลย</button></section>`;
    h += `<section class="block"><h2>เฉลยทุกข้อ</h2>`;
    r.items.forEach((it, i) => {
      const ok = it.pick === it.answer;
      h += `<details class="review ${ok ? 'ok' : 'bad'}"><summary><span class="bub small">${i + 1}</span><span>${esc(T[it.t].name)}</span><span class="${ok ? 'ok' : 'bad'}">${ok ? 'ถูก' : it.pick == null ? 'ไม่ได้ตอบ' : 'ผิด'}</span></summary>
      <div class="q inreview">${qBody(it)}<div class="choices">${it.choices.map((c, j) => `<div class="ch ${j === it.answer ? 'right' : j === it.pick ? 'wrong' : 'dim'}"><span class="bub">${LETTER[j]}</span><span class="ct">${esc(c)}</span></div>`).join('')}</div>
      <div class="explain ${ok ? 'ok' : 'bad'}"><p>${esc(it.explain)}</p>${it.ref ? `<p class="ref">อ้างอิง ${esc(it.ref)}</p>` : ''}</div></div></details>`;
    });
    return h + `</section>`;
  }

  /* ---------- ผลของฉัน ---------- */
  function vStats() {
    const total = TOPICS.reduce((n, t) => n + ((S.stat[t.id] || {}).n || 0), 0), right = TOPICS.reduce((n, t) => n + ((S.stat[t.id] || {}).c || 0), 0);
    let h = `<header class="top"><h1 class="pagetitle">ผลของฉัน</h1></header>`;
    if (!total) return h + `<p class="empty">ยังไม่มีสถิติ เริ่มทำข้อแรกจากหน้าแรกหรือหน้าฝึกรายหัวข้อได้เลย</p><button class="cta solid" data-a="start" data-mode="weak">เริ่มทำ 10 ข้อแรก</button>`;
    h += `<section class="hero flat"><div class="herobody"><p class="countdown">ทำไปแล้วทั้งหมด</p><h1>${total.toLocaleString()} ข้อ ถูก ${Math.round(right / total * 100)}%</h1></div></section>`;
    h += `<button class="rowbtn" data-a="start" data-mode="review"><b>ทบทวนข้อที่เคยทำผิด ${S.wrong.length} ข้อ</b><span>${pro() ? 'ทำถูกแล้วข้อนั้นจะหายจากรายการ' : 'เฉพาะรุ่นเต็ม'}</span></button>`;
    SUBJ.forEach(s => {
      const ts = TOPICS.filter(t => t.s === s.id).map(t => ({ t: t, st: S.stat[t.id] })).sort((a, b) => (a.st ? a.st.c / a.st.n : 2) - (b.st ? b.st.c / b.st.n : 2));
      h += `<section class="block"><h2>${subjHead(s)}</h2>`;
      ts.forEach(x => {
        const p = x.st ? Math.round(x.st.c / x.st.n * 100) : 0, pass = s.pass[S.level];
        h += `<button class="pred asbtn" data-a="start" data-mode="topic" data-arg="${x.t.id}"><div class="predhead"><span>${esc(x.t.name)}</span><span class="${!x.st ? 'muted' : p >= pass ? 'ok' : 'bad'}">${x.st ? `${p}% จาก ${x.st.n} ข้อ` : 'ยังไม่เคยทำ'}</span></div>
        <div class="bar thin"><b style="width:${p}%" class="${p >= pass ? 'ok' : ''}"></b><i style="left:${pass}%"></i></div></button>`;
      });
      h += `</section>`;
    });
    if (S.mocks.length) h += `<section class="block"><h2>ประวัติจำลองสอบ</h2><ul class="plain">${S.mocks.map(m => `<li><span>${esc(m.when)} ${MOCK[m.kind].name}</span><span class="${m.pass ? 'ok' : 'bad'}">${m.pct.join(' / ')}%</span></li>`).join('')}</ul><p class="note">ตัวเลขเรียงตามวิชา คิดวิเคราะห์ ภาษาอังกฤษ ข้าราชการที่ดี</p></section>`;
    return h;
  }

  /* ---------- ปลดล็อกรุ่นเต็ม ---------- */
  let unlockWhy = '';
  function vUnlock() {
    const why = { limit: `วันนี้คุณทำครบ ${C.freeDaily} ข้อของรุ่นฟรีแล้ว พรุ่งนี้ทำต่อได้อีก หรือปลดล็อกเพื่อทำต่อเลย`, mock: 'จำลองสอบจับเวลามีในรุ่นเต็ม', review: 'ทบทวนข้อที่เคยผิดมีในรุ่นเต็ม' }[unlockWhy] || '';
    let h = `<header class="top"><button class="iconbtn" data-a="go" data-to="home" aria-label="กลับ">${svg('back')}</button><h1 class="pagetitle">รุ่นเต็ม</h1></header>`;
    if (S.pro) return h + `<section class="hero flat passed"><div class="herobody"><h1>เครื่องนี้ปลดล็อกรุ่นเต็มแล้ว</h1><p class="streak">ทำได้ไม่จำกัด จำลองสอบได้ทุกชุด</p></div></section><button class="cta solid" data-a="go" data-to="mock">ไปจำลองสอบ</button>`;
    if (why) h += `<p class="lead">${why}</p>`;
    h += `<section class="hero flat"><div class="herobody"><p class="countdown">จ่ายครั้งเดียว ไม่มีรายเดือน</p><h1>${C.price} บาท</h1>
      <ul class="benefits"><li>จำลองสอบ 100 ข้อ 3 ชั่วโมง ตัดสินผ่านหรือไม่ผ่านรายวิชาตามเกณฑ์ ก.พ.</li><li>ฝึกได้ไม่จำกัดจำนวนข้อต่อวัน</li><li>ทบทวนเฉพาะข้อที่คุณเคยทำผิด</li></ul></div></section>`;
    if (C.channel === 'store') {
      h += `<button class="cta solid" data-a="buy">ซื้อรุ่นเต็ม ${C.price} บาท</button><button class="cta ghost" data-a="restore">เคยซื้อแล้ว กู้คืนการซื้อ</button>`;
    } else {
      const ready = C.lineUrl && C.qrImage;
      const shop = C.lineName ? ` ชื่อบัญชี ${esc(C.lineName)} (ผู้จัดทำแอปนี้)` : '';
      h += `<section class="block"><h2>วิธีปลดล็อก</h2>`;
      if (!C.lineUrl) h += `<p class="empty">ยังไม่เปิดรับชำระเงิน ถ้าคุณมีรหัสปลดล็อกอยู่แล้ว กรอกด้านล่างได้เลย</p>`;
      else if (!ready) h += `<ol class="steps"><li>เพิ่มเพื่อน LINE ${esc(C.lineId)}${shop} แล้วพิมพ์คำว่า ติวไว<a class="cta solid" href="${esc(C.lineUrl)}" target="_blank" rel="noopener">เปิด LINE</a></li>
        <li>ร้านจะส่งคิวอาร์พร้อมเพย์ให้ในแชต โอน ${C.price} บาท แล้วส่งสลิปในแชตเดียวกัน</li><li>นำรหัสที่ร้านส่งให้มากรอกด้านล่าง</li></ol>`;
      else h += `<ol class="steps"><li>สแกนจ่าย ${C.price} บาท ด้วยแอปธนาคาร${C.payName ? ` ชื่อบัญชี ${esc(C.payName)}` : ''}<img class="qr" src="${esc(C.qrImage)}" alt="คิวอาร์พร้อมเพย์สำหรับจ่าย ${C.price} บาท"></li>
        <li>ส่งสลิปทาง LINE ${esc(C.lineId)}${shop} แล้วรอรับรหัส<a class="cta solid" href="${esc(C.lineUrl)}" target="_blank" rel="noopener">เปิด LINE ส่งสลิป</a></li><li>นำรหัสที่ได้มากรอกด้านล่าง</li></ol>`;
      h += `<form class="codeform" data-a="code"><label for="code">รหัสปลดล็อก</label><input id="code" name="code" inputmode="latin" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="TW-XXXX-XXXX-XXXX"><button class="cta solid" type="submit">ปลดล็อก</button><p class="formmsg" id="codemsg" role="status"></p></form></section>`;
    }
    return h;
  }
  async function hashCode(code) {
    const norm = code.toUpperCase().replace(/[^A-Z0-9]/g, ''), te = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', te.encode(norm), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: te.encode(CODES.salt), iterations: CODES.iter, hash: 'SHA-256' }, key, 128);
    return Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  async function tryCode(code) {
    const msg = $('#codemsg');
    if (code.replace(/[^A-Za-z0-9]/g, '').length < 10) { msg.textContent = 'รหัสสั้นเกินไป ลองคัดลอกจาก LINE มาวางทั้งบรรทัด'; return; }
    msg.textContent = 'กำลังตรวจรหัส';
    try {
      const h = await hashCode(code);
      if (CODES.list.indexOf(h) >= 0) { S.pro = true; S.code = code.toUpperCase(); save(); toast('ปลดล็อกรุ่นเต็มแล้ว'); render(); }
      else msg.textContent = 'รหัสนี้ไม่ถูกต้อง ตรวจตัวอักษรอีกครั้ง หรือทัก LINE ร้านเพื่อขอรหัสใหม่';
    } catch (e) { msg.textContent = 'เครื่องนี้ตรวจรหัสไม่ได้ ลองเปิดแอปด้วย Chrome หรือ Safari รุ่นล่าสุด'; }
  }

  /* ---------- ตั้งค่า ---------- */
  function vSettings() {
    return `<header class="top"><button class="iconbtn" data-a="go" data-to="home" aria-label="กลับ">${svg('back')}</button><h1 class="pagetitle">ตั้งค่า</h1></header>
    <section class="block"><h2>ระดับวุฒิที่สมัครสอบ</h2><div class="seg">
      <button data-a="level" data-v="bd" class="${S.level === 'bd' ? 'on' : ''}">ปวช. ถึงปริญญาตรี</button><button data-a="level" data-v="ms" class="${S.level === 'ms' ? 'on' : ''}">ปริญญาโท</button></div>
      <p class="note">ปริญญาโทต้องได้วิชาคิดวิเคราะห์ 65% ระดับอื่น 60%</p></section>
    <section class="block"><h2>รอบที่จะสอบ</h2><div class="opts">${C.examDates.map(e => `<button data-a="exam" data-v="${e.id}" class="${S.exam === e.id ? 'on' : ''}">${esc(e.label)}</button>`).join('')}</div>
      <p class="note">วันที่ตามประกาศสำนักงาน ก.พ. ลงวันที่ 27 พ.ย. 2569 กำหนดการอาจเปลี่ยน ตรวจที่ job3.ocsc.go.th</p></section>
    ${FREE ? '' : `<section class="block"><h2>รุ่นที่ใช้อยู่</h2><button class="rowbtn" data-a="go" data-to="unlock"><b>${S.pro ? 'รุ่นเต็ม' : 'รุ่นฟรี วันละ ' + C.freeDaily + ' ข้อ'}</b><span>${S.pro ? 'ปลดล็อกแล้วในเครื่องนี้' : 'ดูวิธีปลดล็อก'}</span></button></section>`}
    <section class="block"><h2>เกี่ยวกับแอป</h2>
      <p class="about">ติวไว ก.พ. เป็นแอปฝึกทำข้อสอบที่จัดทำโดยเอกชน ไม่ได้เป็นของและไม่ได้เกี่ยวข้องกับสำนักงาน ก.พ. หรือหน่วยงานราชการใด ข้อสอบทุกข้อแต่งขึ้นใหม่เพื่อการฝึก ไม่ใช่ข้อสอบจริง และไม่รับรองว่าจะออกสอบ</p>${FREE ? '<p class="about">ใช้ได้ฟรีทุกส่วน ไม่มีค่าใช้จ่าย ไม่ต้องสมัครสมาชิก</p>' : ''}
      <p class="about">ข้อมูลวิชาที่สอบ คะแนนเต็ม เกณฑ์ผ่าน และวันสอบ มาจากประกาศรับสมัครสอบของสำนักงาน ก.พ. ที่ job3.ocsc.go.th</p>
      <p class="about">สถิติการทำข้อสอบเก็บอยู่ในเครื่องของคุณเท่านั้น แอปไม่ส่งข้อมูลออกไปที่ใด <a href="privacy.html">นโยบายความเป็นส่วนตัว</a></p>
      <button class="cta ghost danger" data-a="reset">ล้างสถิติทั้งหมดในเครื่องนี้</button><p class="note">รุ่น ${esc(C.version)} มีข้อสอบในคลัง ${BANK.length} ข้อ และโจทย์คำนวณที่สุ่มตัวเลขใหม่ทุกครั้ง</p></section>`;
  }

  /* ---------- โครงเรนเดอร์ ---------- */
  const VIEWS = { home: vHome, practice: vPractice, q: vQ, done: vDone, mock: vMock, mockrun: vMockRun, mockresult: vMockResult, stats: vStats, unlock: vUnlock, settings: vSettings };
  const TABS = [['home', 'หน้าแรก', 'home'], ['practice', 'ฝึกรายหัวข้อ', 'list'], ['mock', 'จำลองสอบ', 'clock'], ['stats', 'ผลของฉัน', 'chart']];
  let view = 'home';
  function go(to, why) { if (to === 'unlock') { if (FREE) to = 'home'; unlockWhy = why || ''; } if (location.hash !== '#/' + to) location.hash = '#/' + to; else render(); }
  function render() {
    view = (location.hash.replace('#/', '') || 'home'); if (!VIEWS[view]) view = 'home';
    if (FREE && view === 'unlock') { location.replace('#/home'); return; }
    clearInterval(tick);
    const html = VIEWS[view]();
    if ((location.hash.replace('#/', '') || 'home') !== view && VIEWS[location.hash.replace('#/', '')]) return;   // มีการเปลี่ยนหน้าระหว่างเรนเดอร์
    $('#app').innerHTML = html; $('#app').className = 'v-' + view;
    const full = view === 'q' || view === 'mockrun';
    $('#tabs').hidden = full;
    $('#tabs').innerHTML = TABS.map(t => `<button data-a="go" data-to="${t[0]}" class="${view === t[0] || (t[0] === 'mock' && view === 'mockresult') ? 'on' : ''}" ${view === t[0] ? 'aria-current="page"' : ''}>${svg(t[2])}<span>${t[1]}</span></button>`).join('');
    if (view === 'mockrun' && S.mock) tick = setInterval(() => { if (!S.mock) { clearInterval(tick); return; } const l = mockLeft(), el = $('#timer'); if (el) { el.textContent = clock(l); el.classList.toggle('low', l < 300); } if (l <= 0) { clearInterval(tick); mockSubmit(true); } }, 1000);
    if (!render.keep) window.scrollTo(0, 0); render.keep = false;
  }
  function openSheet(h) { const s = $('#sheet'); s.innerHTML = h; s.hidden = false; }
  function closeSheet() { $('#sheet').hidden = true; $('#sheet').innerHTML = ''; }
  let toastT; function toast(m) { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = m; t.className = 'show'; clearTimeout(toastT); toastT = setTimeout(() => t.className = '', 2600); }

  document.addEventListener('click', e => {
    if (e.target.id === 'sheet') return closeSheet();
    const b = e.target.closest('[data-a]'); if (!b || b.tagName === 'FORM') return;
    const a = b.dataset.a;
    if (a === 'go') go(b.dataset.to);
    else if (a === 'start') start(b.dataset.mode, b.dataset.arg || undefined);
    else if (a === 'ans') answer(+b.dataset.i);
    else if (a === 'next') { if (sess.i + 1 < sess.list.length) { sess.i++; render(); } else go('done'); }
    else if (a === 'quit') { if (sess.picked.length === 0 || confirm('ออกจากชุดนี้ใช่ไหม ข้อที่ทำไปแล้วยังนับในสถิติ')) go('home'); }
    else if (a === 'mockstart') mockStart(b.dataset.kind);
    else if (a === 'mans') { S.mock.ans[S.mock.i] = +b.dataset.i; save(); render.keep = true; render(); }
    else if (a === 'mnav') { S.mock.i = Math.max(0, Math.min(S.mock.qs.length - 1, S.mock.i + (+b.dataset.d))); save(); render(); }
    else if (a === 'grid') mockGrid();
    else if (a === 'mjump') { S.mock.i = +b.dataset.i; save(); closeSheet(); render(); }
    else if (a === 'msubmit') mockSubmit(false);
    else if (a === 'closesheet') closeSheet();
    else if (a === 'level') { S.level = b.dataset.v; save(); render.keep = true; render(); }
    else if (a === 'exam') { S.exam = b.dataset.v; save(); render.keep = true; render(); }
    else if (a === 'reset') { if (confirm('ล้างสถิติและประวัติทั้งหมดในเครื่องนี้ใช่ไหม' + (FREE ? '' : ' (รุ่นเต็มที่ปลดล็อกแล้วยังอยู่)'))) { const keep = { pro: S.pro, code: S.code, level: S.level, exam: S.exam }; Object.keys(S).forEach(k => delete S[k]); Object.assign(S, { day: {}, stat: {}, wrong: [], seen: {}, mock: null, last: null, mocks: [] }, keep); save(); toast('ล้างสถิติแล้ว'); go('home'); } }
    else if (a === 'buy' || a === 'restore') { if (window.TWStore) window.TWStore[a]().then(ok => { if (ok) { S.pro = true; save(); toast('ปลดล็อกรุ่นเต็มแล้ว'); render(); } else toast(a === 'buy' ? 'ยังไม่ได้ซื้อ' : 'ไม่พบรายการซื้อเดิม'); }).catch(() => toast('เชื่อมต่อร้านค้าไม่ได้ ลองใหม่อีกครั้ง')); else toast('การซื้อในแอปยังไม่เปิดใช้'); }
  });
  document.addEventListener('submit', e => { if (e.target.dataset.a === 'code') { e.preventDefault(); tryCode(e.target.code.value); } });
  window.addEventListener('hashchange', render);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });
  if (S.mock && mockLeft() <= 0) mockSubmit(true);
  render();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
  window.TWApp = { state: S, topics: TOPICS, buildMock: buildMock, buildSession: buildSession, save: save, render: render };
})();
