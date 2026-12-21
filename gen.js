/* ติวไว ก.พ. — ตัวสร้างโจทย์เชิงปริมาณและเงื่อนไขสัญลักษณ์
   ทุกข้อคำนวณคำตอบจากตัวเลขที่สุ่มได้ จึงไม่มีเฉลยผิดจากการพิมพ์ */
(function (root) {
  'use strict';
  let rnd = Math.random;
  const R = (a, b) => Math.floor(rnd() * (b - a + 1)) + a;
  const pick = a => a[R(0, a.length - 1)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = n => (Math.round(n * 100) / 100).toLocaleString('en-US');

  // ตัวเลือกเชิงตัวเลข: คำตอบจริง + ตัวลวง 3 ตัวที่ไม่ซ้ำกัน
  function numChoices(ans, wrongs, unit) {
    unit = unit || '';
    const key = x => Math.round(x * 100);
    const out = [];
    for (const w of wrongs) {
      if (!Number.isFinite(w) || w <= 0 || key(w) === key(ans)) continue;
      if (out.some(o => key(o) === key(w))) continue;
      out.push(w);
      if (out.length === 3) break;
    }
    const step = Math.max(1, Math.round(Math.abs(ans) * 0.1));
    let k = 1;
    while (out.length < 3 && k < 50) {
      const w = ans + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * step;
      if (w > 0 && key(w) !== key(ans) && !out.some(o => key(o) === key(w))) out.push(w);
      k++;
    }
    const all = shuffle([ans].concat(out));
    return { choices: all.map(x => fmt(x) + unit), answer: all.findIndex(x => key(x) === key(ans)) };
  }

  /* ---------- อนุกรม ---------- */
  function series() {
    const type = R(0, 5);
    let seq, next, why;
    if (type === 0) {
      const a = R(2, 30), d = R(3, 12);
      seq = [0, 1, 2, 3, 4].map(i => a + d * i); next = a + d * 5;
      why = `แต่ละพจน์เพิ่มขึ้นทีละ ${d} พจน์ถัดไปคือ ${seq[4]} + ${d} = ${next}`;
    } else if (type === 1) {
      const a = R(1, 6), r = pick([2, 3]);
      seq = [0, 1, 2, 3, 4].map(i => a * Math.pow(r, i)); next = a * Math.pow(r, 5);
      why = `แต่ละพจน์คูณด้วย ${r} พจน์ถัดไปคือ ${seq[4]} × ${r} = ${next}`;
    } else if (type === 2) {
      const a = R(1, 12), d = R(1, 5), k = R(1, 4);
      seq = [a]; for (let i = 0; i < 4; i++) seq.push(seq[i] + d + k * i);
      next = seq[4] + d + k * 4;
      why = `ผลต่างของพจน์เพิ่มขึ้นทีละ ${k} คือ ${[0, 1, 2, 3].map(i => d + k * i).join(', ')} ผลต่างถัดไปคือ ${d + k * 4} จึงได้ ${seq[4]} + ${d + k * 4} = ${next}`;
    } else if (type === 3) {
      const a = R(2, 15), b = R(20, 40), da = R(2, 6), db = R(2, 7);
      seq = [a, b, a + da, b - db, a + 2 * da, b - 2 * db]; next = a + 3 * da;
      why = `เป็นอนุกรมสองชุดสลับกัน ชุดตำแหน่งคี่ (${a}, ${a + da}, ${a + 2 * da}) เพิ่มทีละ ${da} ชุดตำแหน่งคู่ลดทีละ ${db} พจน์ถัดไปอยู่ตำแหน่งคี่ จึงได้ ${a + 2 * da} + ${da} = ${next}`;
    } else if (type === 4) {
      const a = R(1, 5), m = pick([2, 3]), c = R(1, 4);
      seq = [a]; for (let i = 0; i < 4; i++) seq.push(seq[i] * m + c);
      next = seq[4] * m + c;
      why = `แต่ละพจน์ได้จากพจน์ก่อนหน้าคูณ ${m} แล้วบวก ${c} พจน์ถัดไปคือ ${seq[4]} × ${m} + ${c} = ${next}`;
    } else {
      const s = R(1, 5), c = R(0, 6);
      seq = [0, 1, 2, 3, 4].map(i => (s + i) * (s + i) + c); next = (s + 5) * (s + 5) + c;
      why = `แต่ละพจน์คือกำลังสองของ ${s}, ${s + 1}, ${s + 2}, … ${c ? 'บวก ' + c : ''} พจน์ถัดไปคือ ${s + 5}² ${c ? '+ ' + c : ''} = ${next}`;
    }
    const last = seq[seq.length - 1], prev = seq[seq.length - 2];
    const ch = numChoices(next, shuffle([last + (last - prev), next + (last - prev), next - 1, next + 2, next + R(3, 9), Math.abs(next - R(2, 6))]));
    return { topic: 'q-series', q: `อนุกรม  ${seq.map(fmt).join('   ')}   …   จำนวนถัดไปคือข้อใด`, choices: ch.choices, answer: ch.answer, explain: why };
  }

  /* ---------- ร้อยละ ---------- */
  function percent() {
    const type = R(0, 3);
    if (type === 0) {
      const p = R(4, 40) * 50, x = pick([10, 15, 20, 25, 30, 40]);
      const ans = p * (100 - x) / 100;
      const ch = numChoices(ans, shuffle([p * x / 100, p - x, p * (100 + x) / 100, ans + 50, ans - 50]), ' บาท');
      return { topic: 'q-percent', q: `เสื้อตัวหนึ่งติดราคา ${fmt(p)} บาท ร้านลดราคาให้ ${x}% ลูกค้าต้องจ่ายเงินกี่บาท`, choices: ch.choices, answer: ch.answer, explain: `ส่วนลด = ${x}% ของ ${fmt(p)} = ${fmt(p * x / 100)} บาท จึงจ่าย ${fmt(p)} − ${fmt(p * x / 100)} = ${fmt(ans)} บาท` };
    }
    if (type === 1) {
      const n = R(4, 30) * 20, x = pick([15, 20, 25, 30, 35, 40, 45, 55, 60]);
      const women = n * x / 100, ans = n - women;
      const ch = numChoices(ans, shuffle([women, ans + 10, ans - 10, n * (100 - x) / 100 + 20, n - x]), ' คน');
      return { topic: 'q-percent', q: `หน่วยงานแห่งหนึ่งมีเจ้าหน้าที่ ${fmt(n)} คน เป็นผู้หญิง ${x}% หน่วยงานนี้มีเจ้าหน้าที่ผู้ชายกี่คน`, choices: ch.choices, answer: ch.answer, explain: `ผู้ชายคิดเป็น ${100 - x}% ของ ${fmt(n)} = ${fmt(n)} × ${100 - x} ÷ 100 = ${fmt(ans)} คน` };
    }
    if (type === 2) {
      const a = R(10, 40) * 1000, p = pick([5, 10, 12, 15, 20, 25]);
      const b = a * (100 + p) / 100;
      const ch = numChoices(p, shuffle([p + 5, p - 2, Math.round((b - a) / b * 1000) / 10, p * 2, p + 3]), '%');
      return { topic: 'q-percent', q: `เงินเดือนของสมหญิงปรับจาก ${fmt(a)} บาท เป็น ${fmt(b)} บาท เงินเดือนเพิ่มขึ้นร้อยละเท่าใด`, choices: ch.choices, answer: ch.answer, explain: `เพิ่มขึ้น ${fmt(b - a)} บาท เทียบกับเงินเดือนเดิม ${fmt(a)} บาท = ${fmt(b - a)} ÷ ${fmt(a)} × 100 = ${p}%` };
    }
    const base = R(2, 20) * 500, up = pick([10, 20, 25, 50]), down = pick([10, 20, 40, 50]);
    const mid = base * (100 + up) / 100, ans = mid * (100 - down) / 100;
    const ch = numChoices(ans, shuffle([base * (100 + up - down) / 100, base, mid, base * (100 - down) / 100, ans + 100]), ' บาท');
    return { topic: 'q-percent', q: `สินค้าราคา ${fmt(base)} บาท ถูกปรับราคาขึ้น ${up}% ต่อมาลดราคาลง ${down}% จากราคาที่ปรับแล้ว ราคาสุดท้ายเป็นกี่บาท`, choices: ch.choices, answer: ch.answer, explain: `ขึ้น ${up}%: ${fmt(base)} × ${(100 + up) / 100} = ${fmt(mid)} บาท แล้วลด ${down}% ของราคาใหม่: ${fmt(mid)} × ${(100 - down) / 100} = ${fmt(ans)} บาท (ห้ามนำ ${up}% กับ ${down}% มาหักกันตรงๆ เพราะฐานต่างกัน)` };
  }

  /* ---------- อัตราส่วน ---------- */
  function ratio() {
    if (R(0, 1) === 0) {
      let a = R(1, 5), b = R(1, 6), c = R(1, 6);
      if (a === b && b === c) c += 1;
      const k = R(2, 12) * 100, total = (a + b + c) * k, who = R(0, 2);
      const names = ['ก', 'ข', 'ค'], parts = [a, b, c], ans = parts[who] * k;
      const ch = numChoices(ans, shuffle([parts[(who + 1) % 3] * k, parts[(who + 2) % 3] * k, total / 3, ans + k, total - ans]), ' บาท');
      return { topic: 'q-ratio', q: `แบ่งเงิน ${fmt(total)} บาท ให้ ก ข และ ค ตามอัตราส่วน ${a} : ${b} : ${c} ตามลำดับ ${names[who]} จะได้รับเงินกี่บาท`, choices: ch.choices, answer: ch.answer, explain: `รวม ${a} + ${b} + ${c} = ${a + b + c} ส่วน ส่วนละ ${fmt(total)} ÷ ${a + b + c} = ${fmt(k)} บาท ${names[who]} ได้ ${parts[who]} ส่วน = ${fmt(ans)} บาท` };
    }
    const a = R(2, 6), b = a + R(1, 4), k = R(3, 15), diff = (b - a) * k, ans = (a + b) * k;
    const ch = numChoices(ans, shuffle([b * k, a * k, diff * (a + b), ans + k, ans - k]), ' คน');
    return { topic: 'q-ratio', q: `ห้องอบรมห้องหนึ่งมีอัตราส่วนผู้ชายต่อผู้หญิงเป็น ${a} : ${b} ถ้ามีผู้หญิงมากกว่าผู้ชาย ${diff} คน ห้องนี้มีผู้เข้าอบรมทั้งหมดกี่คน`, choices: ch.choices, answer: ch.answer, explain: `ผู้หญิงมากกว่าผู้ชาย ${b} − ${a} = ${b - a} ส่วน ซึ่งเท่ากับ ${diff} คน จึงได้ส่วนละ ${k} คน รวม ${a + b} ส่วน = ${ans} คน` };
  }

  /* ---------- ความเร็ว ระยะทาง เวลา ---------- */
  function speed() {
    const type = R(0, 2);
    if (type === 0) {
      const v1 = pick([40, 50, 60, 70, 80]), v2 = pick([40, 50, 60, 70, 80, 90]);
      const t = pick([1, 1.5, 2, 2.5, 3, 4]), d = (v1 + v2) * t;
      const ch = numChoices(t, shuffle([t + 0.5, t + 1, d / v1, d / v2, t * 2, Math.max(0.5, t - 0.5)]), ' ชั่วโมง');
      return { topic: 'q-speed', q: `เมือง ก และเมือง ข อยู่ห่างกัน ${fmt(d)} กิโลเมตร รถคันแรกออกจากเมือง ก ด้วยความเร็ว ${v1} กม./ชม. พร้อมกับรถคันที่สองออกจากเมือง ข ด้วยความเร็ว ${v2} กม./ชม. วิ่งเข้าหากัน รถทั้งสองจะพบกันเมื่อเวลาผ่านไปกี่ชั่วโมง`, choices: ch.choices, answer: ch.answer, explain: `วิ่งเข้าหากัน ระยะห่างลดลงชั่วโมงละ ${v1} + ${v2} = ${v1 + v2} กม. จึงใช้เวลา ${fmt(d)} ÷ ${v1 + v2} = ${fmt(t)} ชั่วโมง` };
    }
    if (type === 1) {
      const [a, b, avg] = pick([[40, 60, 48], [30, 60, 40], [60, 90, 72], [20, 30, 24], [60, 120, 80], [45, 90, 60], [40, 120, 60]]);
      const ch = numChoices(avg, shuffle([(a + b) / 2, a, b, avg + 4, avg - 4]), ' กม./ชม.');
      return { topic: 'q-speed', q: `ขับรถจากบ้านไปที่ทำงานด้วยความเร็ว ${a} กม./ชม. และขับกลับทางเดิมด้วยความเร็ว ${b} กม./ชม. ความเร็วเฉลี่ยตลอดการเดินทางไปกลับเป็นเท่าใด`, choices: ch.choices, answer: ch.answer, explain: `ระยะทางไปและกลับเท่ากัน ความเร็วเฉลี่ย = 2ab ÷ (a + b) = 2 × ${a} × ${b} ÷ ${a + b} = ${avg} กม./ชม. (ไม่ใช่นำความเร็วมาบวกกันแล้วหารสอง เพราะใช้เวลาไม่เท่ากัน)` };
    }
    const v = pick([40, 50, 60, 80]), t = pick([3, 4, 5, 6]), d = v * t;
    const cut = pick([1, 2].filter(x => Number.isInteger(d / (t - x)) && t - x > 0));
    if (!cut) return speed();
    const ans = d / (t - cut);
    const ch = numChoices(ans, shuffle([v + cut * 10, v + 10, d / (t + cut), ans + 10, ans - 5]), ' กม./ชม.');
    return { topic: 'q-speed', q: `ขับรถด้วยความเร็ว ${v} กม./ชม. ใช้เวลาเดินทาง ${t} ชั่วโมงจึงถึงจุดหมาย ถ้าต้องการถึงเร็วขึ้น ${cut} ชั่วโมง ต้องขับด้วยความเร็วเท่าใด`, choices: ch.choices, answer: ch.answer, explain: `ระยะทาง = ${v} × ${t} = ${d} กม. ต้องใช้เวลาเหลือ ${t - cut} ชั่วโมง ความเร็ว = ${d} ÷ ${t - cut} = ${fmt(ans)} กม./ชม.` };
  }

  /* ---------- งานและเวลา ---------- */
  function work() {
    if (R(0, 1) === 0) {
      const [x, y, t] = pick([[6, 3, 2], [10, 15, 6], [12, 4, 3], [20, 30, 12], [12, 6, 4], [24, 8, 6], [30, 6, 5], [18, 9, 6], [20, 5, 4], [12, 24, 8], [40, 10, 8], [15, 30, 10], [9, 18, 6], [36, 12, 9]]);
      const ch = numChoices(t, shuffle([(x + y) / 2, x + y, Math.abs(x - y), t + 1, t + 2, Math.max(1, t - 1)]), ' วัน');
      return { topic: 'q-work', q: `สมชายทำงานชิ้นหนึ่งคนเดียวเสร็จใน ${x} วัน สมศรีทำงานชิ้นเดียวกันคนเดียวเสร็จใน ${y} วัน ถ้าทั้งสองคนช่วยกันทำ งานจะเสร็จในกี่วัน`, choices: ch.choices, answer: ch.answer, explain: `หนึ่งวันสมชายทำได้ 1/${x} สมศรีทำได้ 1/${y} ของงาน รวมกัน 1/${x} + 1/${y} = 1/${t} ของงานต่อวัน จึงเสร็จใน ${t} วัน` };
    }
    const m = R(3, 10), d = R(4, 12);
    const opts = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15].filter(n => n !== m && Number.isInteger(m * d / n));
    if (!opts.length) return work();
    const n = pick(opts), ans = m * d / n;
    const ch = numChoices(ans, shuffle([d * n / m, d + (m - n), d - (n - m), ans + 2, ans + 1, Math.max(1, ans - 1)]), ' วัน');
    return { topic: 'q-work', q: `คนงาน ${m} คน ทาสีอาคารหลังหนึ่งเสร็จใน ${d} วัน ถ้าใช้คนงาน ${n} คนที่ทำงานเร็วเท่ากัน จะทาสีอาคารหลังเดียวกันเสร็จในกี่วัน`, choices: ch.choices, answer: ch.answer, explain: `งานทั้งหมด = ${m} คน × ${d} วัน = ${m * d} แรงงาน-วัน ใช้ ${n} คน จึงใช้เวลา ${m * d} ÷ ${n} = ${fmt(ans)} วัน (คนมากขึ้น เวลาน้อยลง)` };
  }

  /* ---------- ค่าเฉลี่ย ---------- */
  function avg() {
    if (R(0, 1) === 0) {
      const n = R(4, 9), m = R(55, 80), m2 = m + pick([-2, -1, 1, 2, 3]);
      const ans = m2 * (n + 1) - m * n;
      if (ans <= 0 || ans > 100) return avg();
      const ch = numChoices(ans, shuffle([m2, m, (m + m2) / 2, ans - (n + 1), ans + n, m2 + n]), ' คะแนน');
      return { topic: 'q-avg', q: `คะแนนสอบเฉลี่ยของผู้เข้าสอบ ${n} คน เท่ากับ ${m} คะแนน เมื่อนำคะแนนของผู้เข้าสอบอีก 1 คนมารวมด้วย ค่าเฉลี่ยเปลี่ยนเป็น ${m2} คะแนน ผู้เข้าสอบคนสุดท้ายได้กี่คะแนน`, choices: ch.choices, answer: ch.answer, explain: `คะแนนรวมเดิม = ${n} × ${m} = ${n * m} คะแนนรวมใหม่ = ${n + 1} × ${m2} = ${(n + 1) * m2} คนสุดท้ายได้ ${(n + 1) * m2} − ${n * m} = ${ans} คะแนน` };
    }
    const n = 5, base = R(20, 60), vals = [0, 1, 2, 3].map(() => base + R(-8, 12)), target = base + R(0, 5);
    const ans = target * n - vals.reduce((s, v) => s + v, 0);
    if (ans <= 0) return avg();
    const ch = numChoices(ans, shuffle([target, ans + 5, ans - 5, Math.round(vals.reduce((s, v) => s + v, 0) / 4), ans + 2]));
    return { topic: 'q-avg', q: `จำนวน 5 จำนวนมีค่าเฉลี่ยเท่ากับ ${target} ถ้าสี่จำนวนแรกคือ ${vals.join(', ')} จำนวนที่ห้าคือข้อใด`, choices: ch.choices, answer: ch.answer, explain: `ผลรวมทั้งห้าจำนวน = 5 × ${target} = ${target * 5} ผลรวมสี่จำนวนแรก = ${vals.reduce((s, v) => s + v, 0)} จำนวนที่ห้า = ${target * 5} − ${vals.reduce((s, v) => s + v, 0)} = ${ans}` };
  }

  /* ---------- สมการและโจทย์ปัญหา ---------- */
  function eq() {
    const type = R(0, 2);
    if (type === 0) {
      for (let i = 0; i < 200; i++) {
        const c = R(4, 14), y = R(2, 12), m = R(2, 4), kk = (m * (c + y) - y) / c;
        if (Number.isInteger(kk) && kk > m && kk <= 7) {
          const ch = numChoices(c, shuffle([c + y, c * kk / m, c + 2, c - 2, c + 4, y]), ' ปี');
          return { topic: 'q-eq', q: `ปัจจุบันพ่อมีอายุเป็น ${kk} เท่าของลูก อีก ${y} ปีข้างหน้าพ่อจะมีอายุเป็น ${m} เท่าของลูก ปัจจุบันลูกอายุกี่ปี`, choices: ch.choices, answer: ch.answer, explain: `ให้ลูกอายุ x ปี พ่ออายุ ${kk}x ปี อีก ${y} ปี: ${kk}x + ${y} = ${m}(x + ${y}) → ${kk - m}x = ${m * y - y} → x = ${c} ปี` };
        }
      }
    }
    if (type === 1) {
      const pigs = R(3, 20), hens = R(3, 25), heads = pigs + hens, legs = pigs * 4 + hens * 2;
      const ch = numChoices(pigs, shuffle([hens, heads / 2, pigs + 2, pigs - 1, legs / 4, pigs + 3]), ' ตัว');
      return { topic: 'q-eq', q: `ฟาร์มแห่งหนึ่งเลี้ยงไก่และหมู นับหัวรวมกันได้ ${heads} หัว นับขารวมกันได้ ${legs} ขา ฟาร์มนี้มีหมูกี่ตัว`, choices: ch.choices, answer: ch.answer, explain: `ถ้าทุกตัวเป็นไก่จะมี ${heads} × 2 = ${heads * 2} ขา ขาที่เกินมา ${legs} − ${heads * 2} = ${legs - heads * 2} ขา มาจากหมูที่มีขามากกว่าไก่ตัวละ 2 ขา หมูจึงมี ${legs - heads * 2} ÷ 2 = ${pigs} ตัว` };
    }
    const small = R(8, 40), diff = R(3, 20), sum = small * 2 + diff;
    const ch = numChoices(small + diff, shuffle([small, sum / 2, small + diff + 2, small + diff - 3, sum - diff]));
    return { topic: 'q-eq', q: `จำนวนสองจำนวนรวมกันได้ ${sum} และต่างกันอยู่ ${diff} จำนวนที่มากกว่าคือข้อใด`, choices: ch.choices, answer: ch.answer, explain: `จำนวนที่มากกว่า = (ผลบวก + ผลต่าง) ÷ 2 = (${sum} + ${diff}) ÷ 2 = ${small + diff}` };
  }

  /* ---------- กำไร ขาดทุน ---------- */
  function profit() {
    const type = R(0, 2);
    if (type === 0) {
      const c = R(4, 60) * 50, p = pick([10, 15, 20, 25, 30, 40]), ans = c * (100 + p) / 100;
      const ch = numChoices(ans, shuffle([c + p, c * p / 100, c * (100 - p) / 100, ans + 50, ans - 25]), ' บาท');
      return { topic: 'q-profit', q: `แม่ค้าซื้อกระเป๋ามาใบละ ${fmt(c)} บาท ต้องการกำไร ${p}% ของต้นทุน ต้องขายใบละกี่บาท`, choices: ch.choices, answer: ch.answer, explain: `กำไร = ${p}% ของ ${fmt(c)} = ${fmt(c * p / 100)} บาท ราคาขาย = ${fmt(c)} + ${fmt(c * p / 100)} = ${fmt(ans)} บาท` };
    }
    if (type === 1) {
      const c = R(4, 40) * 100, p = pick([5, 10, 12, 15, 20, 25, 30]), s = c * (100 + p) / 100;
      const ch = numChoices(p, shuffle([Math.round((s - c) / s * 1000) / 10, p + 5, p - 2, p * 2, p + 2]), '%');
      return { topic: 'q-profit', q: `ซื้อพัดลมมา ${fmt(c)} บาท ขายไป ${fmt(s)} บาท ได้กำไรร้อยละเท่าใดของต้นทุน`, choices: ch.choices, answer: ch.answer, explain: `กำไร ${fmt(s - c)} บาท เทียบกับต้นทุน ${fmt(c)} บาท = ${fmt(s - c)} ÷ ${fmt(c)} × 100 = ${p}%` };
    }
    const [mk, dc] = pick([[40, 25], [50, 20], [25, 10], [60, 25], [50, 30], [20, 10], [100, 40]]);
    const net = Math.round(((100 + mk) * (100 - dc) / 100 - 100) * 100) / 100;
    const ch = numChoices(net, shuffle([mk - dc, mk, dc, net + 5, net + 2, Math.abs(net - 3)]), '%');
    return { topic: 'q-profit', q: `ร้านค้าตั้งราคาขายสูงกว่าต้นทุน ${mk}% แล้วติดป้ายลดราคา ${dc}% จากราคาที่ตั้งไว้ ร้านค้าได้กำไรร้อยละเท่าใดของต้นทุน`, choices: ch.choices, answer: ch.answer, explain: `สมมุติต้นทุน 100 บาท ตั้งราคา ${100 + mk} บาท ลด ${dc}% เหลือ ${100 + mk} × ${(100 - dc) / 100} = ${fmt((100 + mk) * (100 - dc) / 100)} บาท กำไร ${fmt(net)} บาท จากต้นทุน 100 บาท = ${fmt(net)}%` };
  }

  /* ---------- ตารางข้อมูล ---------- */
  function table() {
    const years = [2566, 2567, 2568];
    const names = shuffle(['เชียงใหม่', 'ขอนแก่น', 'สงขลา', 'ชลบุรี', 'นครราชสีมา', 'พิษณุโลก']).slice(0, 3);
    const pcts = shuffle([10, 20, 25, 50, -10, -20, 5, 15]);
    const rows = names.map((nm, i) => {
      const y1 = R(2, 12) * 100, y2 = y1 * (100 + pcts[i]) / 100, y3 = y2 + R(-3, 6) * 10;
      return [nm, y1, y2, y3];
    });
    const tbl = { caption: 'จำนวนผู้มาใช้บริการ (คน) ของสำนักงาน 3 สาขา', head: ['สาขา'].concat(years.map(y => 'ปี ' + y)), rows: rows.map(r => [r[0]].concat(r.slice(1).map(fmt))) };
    const type = R(0, 2);
    if (type === 0) {
      const i = R(0, 2), p = pcts[i], word = p > 0 ? 'เพิ่มขึ้น' : 'ลดลง';
      const all = shuffle([`เพิ่มขึ้น ${Math.abs(p)}%`, `ลดลง ${Math.abs(p)}%`, `${word} ${Math.abs(p) + 5}%`, `${word} ${Math.round(Math.abs(rows[i][2] - rows[i][1]) / rows[i][2] * 1000) / 10}%`]);
      const right = `${word} ${Math.abs(p)}%`;
      if (new Set(all).size < 4) return table();
      return { topic: 'q-table', table: tbl, q: `จากตาราง จำนวนผู้มาใช้บริการของสาขา${rows[i][0]}ในปี 2567 เปลี่ยนแปลงจากปี 2566 อย่างไร`, choices: all, answer: all.indexOf(right), explain: `ปี 2566 มี ${fmt(rows[i][1])} คน ปี 2567 มี ${fmt(rows[i][2])} คน ต่างกัน ${fmt(Math.abs(rows[i][2] - rows[i][1]))} คน เทียบกับปีฐาน 2566 = ${fmt(Math.abs(rows[i][2] - rows[i][1]))} ÷ ${fmt(rows[i][1])} × 100 = ${Math.abs(p)}% (${word})` };
    }
    if (type === 1) {
      const yi = R(1, 3), tot = rows.reduce((s, r) => s + r[yi], 0);
      const ch = numChoices(tot, shuffle([tot - rows[0][yi], tot + 100, tot - 50, rows.reduce((s, r) => s + r[yi === 1 ? 2 : 1], 0), tot + 30]), ' คน');
      return { topic: 'q-table', table: tbl, q: `จากตาราง ในปี ${years[yi - 1]} ทั้งสามสาขามีผู้มาใช้บริการรวมกันกี่คน`, choices: ch.choices, answer: ch.answer, explain: `นำตัวเลขปี ${years[yi - 1]} ของทั้งสามสาขามาบวกกัน: ${rows.map(r => fmt(r[yi])).join(' + ')} = ${fmt(tot)} คน` };
    }
    const sums = rows.map(r => r[1] + r[2] + r[3]);
    const max = Math.max.apply(null, sums);
    if (sums.filter(s => s === max).length > 1) return table();
    const win = sums.indexOf(max);
    const all = shuffle(rows.map(r => 'สาขา' + r[0]).concat(['ทุกสาขามีผู้ใช้บริการรวมเท่ากัน']));
    return { topic: 'q-table', table: tbl, q: 'จากตาราง สาขาใดมีผู้มาใช้บริการรวมสามปีมากที่สุด', choices: all, answer: all.indexOf('สาขา' + rows[win][0]), explain: `ผลรวมสามปี: ${rows.map((r, i) => r[0] + ' ' + fmt(sums[i])).join(', ')} คน สาขา${rows[win][0]}มากที่สุด` };
  }

  /* ---------- เงื่อนไขสัญลักษณ์ ---------- */
  const SYM_CHOICES = [
    'ข้อสรุปทั้งสองถูกต้องตามเงื่อนไข',
    'ข้อสรุปทั้งสองไม่ถูกต้องตามเงื่อนไข',
    'ข้อสรุปทั้งสองไม่สามารถสรุปได้แน่ชัดว่าถูกต้องหรือไม่',
    'ข้อสรุปทั้งสองมีผลสรุปแตกต่างกัน'
  ];
  const holds = (x, op, y) => op === '>' ? x > y : op === '<' ? x < y : op === '≥' ? x >= y : op === '≤' ? x <= y : op === '=' ? x === y : x !== y;

  function symbolOnce() {
    const letters = shuffle(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K', 'M', 'N', 'P']).slice(0, 6);
    const c1 = letters.slice(0, 4), shared = pick(c1), c2 = shuffle([letters[4], shared, letters[5]]);
    const ops1 = c1.slice(1).map(() => pick(['>', '>', '≥', '=', '≥']));
    const ops2 = c2.slice(1).map(() => pick(['<', '<', '≤', '=', '≤']));
    const conds = [];
    c1.slice(1).forEach((v, i) => conds.push([c1[i], ops1[i], v]));
    c2.slice(1).forEach((v, i) => conds.push([c2[i], ops2[i], v]));
    // ไล่ทุกกรณีของค่าที่เป็นไปได้ (ลำดับ 1..6 ครอบคลุมทุกการจัดอันดับของ 6 ตัวแปร)
    const idx = {}; letters.forEach((l, i) => idx[l] = i);
    const models = [];
    const val = [0, 0, 0, 0, 0, 0];
    (function rec(i) {
      if (i === 6) { if (conds.every(c => holds(val[idx[c[0]]], c[1], val[idx[c[2]]]))) models.push(val.slice()); return; }
      for (let v = 1; v <= 6; v++) { val[i] = v; rec(i + 1); }
    })(0);
    const status = (x, op, y) => {
      let t = 0; for (const m of models) if (holds(m[idx[x]], op, m[idx[y]])) t++;
      return t === models.length ? 'T' : t === 0 ? 'F' : 'U';
    };
    const strongest = (x, y) => {
      let gt = false, lt = false, eq = false;
      for (const m of models) { const a = m[idx[x]], b = m[idx[y]]; if (a > b) gt = true; else if (a < b) lt = true; else eq = true; }
      if (gt && !lt && !eq) return `${x} > ${y} เสมอ`;
      if (lt && !gt && !eq) return `${x} < ${y} เสมอ`;
      if (eq && !gt && !lt) return `${x} = ${y} เสมอ`;
      if (gt && eq && !lt) return `${x} ≥ ${y} (มากกว่าหรือเท่ากันก็ได้)`;
      if (lt && eq && !gt) return `${x} ≤ ${y} (น้อยกว่าหรือเท่ากันก็ได้)`;
      return `${x} กับ ${y} เทียบกันไม่ได้แน่ชัด`;
    };
    const mk = () => { const [x, y] = shuffle(letters).slice(0, 2); return [x, pick(['>', '<', '≥', '≤', '>', '<']), y]; };
    const k1 = mk(); let k2 = mk(), guard = 0;
    while ((k2[0] === k1[0] && k2[2] === k1[2]) || (k2[0] === k1[2] && k2[2] === k1[0])) { k2 = mk(); if (++guard > 20) break; }
    const s1 = status.apply(null, k1), s2 = status.apply(null, k2);
    const answer = s1 !== s2 ? 3 : s1 === 'T' ? 0 : s1 === 'F' ? 1 : 2;
    const word = { T: 'ถูกต้อง', F: 'ไม่ถูกต้อง', U: 'สรุปไม่ได้แน่ชัด' };
    const cond1 = c1[0] + ' ' + ops1.map((o, i) => o + ' ' + c1[i + 1]).join(' ');
    const cond2 = c2[0] + ' ' + ops2.map((o, i) => o + ' ' + c2[i + 1]).join(' ');
    return {
      topic: 'ab-symbol', fixed: true,
      q: `เงื่อนไข\n${cond1}\n${cond2}\n\nข้อสรุปที่ 1   ${k1.join(' ')}\nข้อสรุปที่ 2   ${k2.join(' ')}`,
      choices: SYM_CHOICES, answer: answer,
      explain: `จากเงื่อนไขได้ว่า ${strongest(k1[0], k1[2])} ข้อสรุปที่ 1 จึง${word[s1]} และ ${strongest(k2[0], k2[2])} ข้อสรุปที่ 2 จึง${word[s2]}`
    };
  }
  function symbol() {
    const want = R(0, 3);
    let q;
    for (let i = 0; i < 60; i++) { q = symbolOnce(); if (q.answer === want) return q; }
    return q;
  }

  /* ---------- เงื่อนไขภาษา (จัดลำดับ) ---------- */
  function langOnce() {
    const people = shuffle(['ก้อง', 'ขวัญ', 'คิม', 'จอย', 'ต้น', 'นิด', 'บอส', 'ฝน', 'มด', 'โอ๊ต']).slice(0, 5);
    const truth = shuffle([0, 1, 2, 3, 4]);            // truth[i] = ลำดับ (0-4) ของคนที่ i
    const posWord = k => k === 0 ? 'ลำดับแรก' : k === 4 ? 'ลำดับสุดท้าย' : 'ลำดับที่ ' + (k + 1);
    const facts = {
      before: (a, b) => ({ t: `${people[a]}อยู่ก่อน${people[b]}`, f: p => p[a] < p[b] }),
      adj: (a, b) => ({ t: `${people[a]}กับ${people[b]}อยู่ติดกัน`, f: p => Math.abs(p[a] - p[b]) === 1 }),
      next: (a, b) => ({ t: `${people[a]}อยู่ถัดจาก${people[b]}ทันที`, f: p => p[a] === p[b] + 1 }),
      at: (a, k) => ({ t: `${people[a]}อยู่${posWord(k)}`, f: p => p[a] === k }),
      notAt: (a, k) => ({ t: `${people[a]}ไม่ได้อยู่${posWord(k)}`, f: p => p[a] !== k })
    };
    const randFact = () => {
      const [a, b] = shuffle([0, 1, 2, 3, 4]); const k = R(0, 4);
      return pick([() => facts.before(a, b), () => facts.before(a, b), () => facts.adj(a, b), () => facts.next(a, b), () => facts.at(a, k), () => facts.notAt(a, pick([0, 4]))])();
    };
    const perms = [];
    (function rec(cur, left) { if (!left.length) { perms.push(cur); return; } left.forEach((v, i) => rec(cur.concat(v), left.slice(0, i).concat(left.slice(i + 1)))); })([], [0, 1, 2, 3, 4]);
    const conds = [];
    let models = perms, tries = 0;
    while (models.length > 4 && tries++ < 80) {
      const c = randFact();
      if (!c.f(truth) || conds.some(x => x.t === c.t)) continue;
      const m2 = models.filter(c.f);
      if (m2.length === models.length || m2.length < 2) continue;
      conds.push(c); models = m2;
    }
    if (models.length < 2 || models.length > 4 || conds.length < 3 || conds.length > 5) return null;
    const status = c => { const t = models.filter(c.f).length; return t === models.length ? 'T' : t === 0 ? 'F' : 'U'; };
    const mkConcl = () => { let c, g = 0; do { c = randFact(); } while (conds.some(x => x.t === c.t) && ++g < 20); return c; };
    const k1 = mkConcl(); let k2 = mkConcl(), g = 0; while (k2.t === k1.t && ++g < 20) k2 = mkConcl();
    const s1 = status(k1), s2 = status(k2);
    const answer = s1 !== s2 ? 3 : s1 === 'T' ? 0 : s1 === 'F' ? 1 : 2;
    const word = { T: 'เป็นจริงทุกกรณี จึงถูกต้อง', F: 'ไม่เป็นจริงในทุกกรณี จึงไม่ถูกต้อง', U: 'เป็นจริงเพียงบางกรณี จึงสรุปไม่ได้แน่ชัด' };
    const show = p => { const o = []; p.forEach((pos, i) => o[pos] = people[i]); return o.join(' → '); };
    return {
      topic: 'ab-lang', fixed: true,
      q: `เงื่อนไข\nคนห้าคน คือ ${people.join(' ')} เข้าคิวรับบริการแถวเดียว ไม่มีใครอยู่ลำดับเดียวกัน\n${conds.map(c => '• ' + c.t).join('\n')}\n\nข้อสรุปที่ 1   ${k1.t}\nข้อสรุปที่ 2   ${k2.t}`,
      choices: SYM_CHOICES, answer: answer,
      explain: `ลำดับที่เป็นไปได้ตามเงื่อนไขมี ${models.length} แบบ คือ ${models.map(show).join('  หรือ  ')}\nข้อสรุปที่ 1 ${word[s1]} ข้อสรุปที่ 2 ${word[s2]}`
    };
  }
  function lang() {
    const want = R(0, 3);
    let q = null, last = null;
    for (let i = 0; i < 400; i++) { q = langOnce(); if (q) { last = q; if (q.answer === want) return q; } }
    return last || lang();
  }

  const GEN = { 'ab-lang': lang, 'q-series': series, 'q-percent': percent, 'q-ratio': ratio, 'q-speed': speed, 'q-work': work, 'q-avg': avg, 'q-eq': eq, 'q-profit': profit, 'q-table': table, 'ab-symbol': symbol };
  root.TWGen = {
    topics: Object.keys(GEN),
    make: function (topic) { const q = GEN[topic](); q.id = 'g:' + topic + ':' + Date.now().toString(36) + R(0, 1e6).toString(36); q.gen = true; return q; },
    _setRandom: function (f) { rnd = f; },
    _holds: holds
  };
})(typeof window !== 'undefined' ? window : globalThis);
