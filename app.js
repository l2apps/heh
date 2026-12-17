/* =========================================================================
   LOGIC ỨNG DỤNG - Teaching English Language Skills
   Dữ liệu đề: de-thi.js → window.EXAM_SETS
   Thêm loại câu hỏi mới: thêm một mục vào TYPES (done, grade, show, render, bind).
   ========================================================================= */
(function () {
'use strict';

const L = 'ABCD', EXAMS = window.EXAM_SETS || [], TYPES = {};
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* So khớp linh hoạt: không phân biệt hoa thường, bỏ dấu câu, gộp khoảng trắng */
/* Hai chữ cái cùng nhóm q.equiv (vd. hai từ giống nhau trong khung) được coi là như nhau */
const eq = (q, a, b) => a === b || (q.equiv || []).some(g => g.includes(a) && g.includes(b));
const nz = s => String(s || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[.,;:!?"“”]/g, ' ').replace(/\s+/g, ' ').trim();
const svg = (d, extra) => `<svg class="ic" width="16" height="16" viewBox="0 0 24 24" fill="${extra || 'none'}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  ok: svg('<path d="M5 12l5 5 9-10"/>'), no: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  star: on => svg('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', on ? 'currentColor' : 'none')
};

let cur = 0, qs = [], ans = {}, checked = {}, marks = {}, ui = {};
let mode = 'practice', filter = 'all', submitted = false, shuffled = false, sheet = false;
let secs = 0, finalSecs = 0, timer = null;

/* ---------------- CÁC LOẠI CÂU HỎI ---------------- */
TYPES.mcq = {
  done: (q, a) => !!a,
  grade: (q, a) => a === q.answer ? 1 : 0,
  show: q => `${q.answer}. ${esc(q.options[L.indexOf(q.answer)])}`,
  render(q, a, c) {
    return '<div class="mcq-options">' + q.options.map((t, i) => {
      const l = L[i]; let cls = a === l ? 'selected' : '';
      if (c.rev) { if (l === q.answer) cls += ' correct-ans'; else if (a === l) cls += ' wrong-ans'; }
      if (c.locked || c.readonly) cls += ' locked';
      return `<button type="button" class="mcq-option ${cls}" ${c.readonly ? 'tabindex="-1"' : `data-l="${l}"`}><span class="opt-letter">${l}</span><span>${esc(t)}</span></button>`;
    }).join('') + '</div>';
  },
  bind(el, q, set) { el.querySelectorAll('[data-l]').forEach(o => o.onclick = () => set(o.dataset.l, { check: true })); }
};

TYPES.order = {
  needsCheck: true,
  done: (q, a) => (a || []).length === q.steps.length,
  grade(q, a) {
    a = a || []; const hit = q.answer.filter((s, i) => a[i] === s).length;
    return q.exact ? (hit === q.answer.length ? 1 : 0) : hit / q.answer.length;
  },
  show: q => '<ol class="ans-list">' + q.answer.map(i => `<li>${esc(q.steps[i])}</li>`).join('') + '</ol>',
  render(q, a, c) {
    a = a || [];
    const rows = q.steps.map((_, i) => {
      const s = a[i], has = s !== undefined;
      const cls = c.rev ? (s === q.answer[i] ? 'ok' : 'bad') : (has ? '' : 'empty');
      return `<li class="${cls}"><span class="ord-n">${i + 1}</span>${has ? esc(q.steps[s]) : 'Chưa chọn'}</li>`;
    }).join('');
    const pool = q.steps.map((t, i) => `<button type="button" class="step-btn" data-s="${i}" ${a.includes(i) || c.locked ? 'disabled' : ''}>${esc(t)}</button>`).join('');
    return `<ol class="ord-chosen">${rows}</ol><div class="ord-pool">${pool}</div>
      <div class="ord-tools"><button type="button" class="btn btn-outline" data-act="undo" ${c.locked ? 'disabled' : ''}>Hoàn tác</button>
      <button type="button" class="btn btn-outline" data-act="clear" ${c.locked ? 'disabled' : ''}>Xóa hết</button></div>`;
  },
  bind(el, q, set) {
    const cur = () => ans[q.id] || [];
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const n = [...cur(), +b.dataset.s]; set(n, { check: n.length === q.steps.length }); });
    el.querySelector('[data-act=undo]').onclick = () => set(cur().slice(0, -1), {});
    el.querySelector('[data-act=clear]').onclick = () => set([], {});
  }
};

TYPES.cloze = {
  needsCheck: true,
  done: (q, a) => (a || []).filter(Boolean).length === q.answer.length,
  grade(q, a) { a = a || []; return q.answer.filter((x, i) => eq(q, a[i], x)).length / q.answer.length; },
  show: q => q.answer.map((l, i) => `(${i + 1}) ${esc(q.bank[l])}`).join(' &nbsp; '),
  render(q, a, c) {
    a = a || [];
    const act = ui[q.id] !== undefined ? ui[q.id] : a.findIndex(x => !x);
    const text = esc(q.text).replace(/\{(\d+)\}/g, (m, n) => {
      const i = n - 1, l = a[i];
      const cls = c.rev ? (eq(q, l, q.answer[i]) ? 'ok' : 'bad') : (i === act ? 'act' : '');
      return `<button type="button" class="blank ${l ? 'filled' : ''} ${cls}" data-b="${i}" ${c.locked ? 'disabled' : ''}>${l ? `(${n}) ${esc(q.bank[l])}` : `(${n})`}</button>`;
    });
    const bank = Object.keys(q.bank).map(l => `<button type="button" class="bank-word" data-w="${l}" ${a.includes(l) || c.locked ? 'disabled' : ''}><b>${l}</b>${esc(q.bank[l])}</button>`).join('');
    return `<div class="cz-hint">Bấm một chỗ trống, rồi bấm từ trong khung. Bấm lại chỗ trống đã điền để xóa. Từ đã dùng sẽ bị làm mờ.</div>
      <div class="cz-text">${text}</div><div class="bank">${bank}</div>`;
  },
  bind(el, q, set) {
    const cur = () => (ans[q.id] || q.answer.map(() => '')).slice();
    el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
      const i = +b.dataset.b, a = cur(); if (a[i]) a[i] = ''; ui[q.id] = i; set(a, {});
    });
    el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
      const a = cur(); let t = ui[q.id]; if (t === undefined) t = a.findIndex(x => !x);
      if (t < 0) return;
      a[t] = b.dataset.w;
      const nx = a.findIndex((x, i) => !x && i > t); ui[q.id] = nx >= 0 ? nx : a.findIndex(x => !x);
      if (ui[q.id] < 0) delete ui[q.id];
      set(a, { check: a.every(Boolean) });
    });
  }
};


/* Nối: mỗi dòng 1-n chọn một lựa chọn A-F trong khung (dùng lại cách chấm và thao tác của cloze) */
TYPES.match = Object.assign({}, TYPES.cloze, {
  show: q => '<ol class="ans-list">' + q.answer.map((l, i) => `<li>${esc(q.items[i])} → <b>${l}. ${esc(q.bank[l])}</b></li>`).join('') + '</ol>',
  render(q, a, c) {
    a = a || [];
    const act = ui[q.id] !== undefined ? ui[q.id] : a.findIndex(x => !x);
    const rows = q.items.map((t, i) => {
      const l = a[i], cls = c.rev ? (eq(q, l, q.answer[i]) ? 'ok' : 'bad') : (i === act ? 'act' : '');
      return `<div class="mt-row"><span class="mt-n">${i + 1}</span><span class="mt-t">${esc(t)}</span><button type="button" class="blank ${l ? 'filled' : ''} ${cls}" data-b="${i}" ${c.locked ? 'disabled' : ''}>${l ? `${l}. ${esc(q.bank[l])}` : 'Chọn...'}</button></div>`;
    }).join('');
    const bank = Object.keys(q.bank).map(l => `<button type="button" class="bank-word" data-w="${l}" ${a.includes(l) || c.locked ? 'disabled' : ''}><b>${l}</b>${esc(q.bank[l])}</button>`).join('');
    return `<div class="cz-hint">Bấm một dòng, rồi bấm lựa chọn trong khung. Bấm lại dòng đã chọn để xóa. Mỗi lựa chọn chỉ dùng một lần.</div><div class="mt-list">${rows}</div><div class="bank">${bank}</div>`;
  }
});

TYPES.rewrite = {
  needsCheck: true,
  done: (q, a) => !!(a && a.trim()),
  grade(q, a) {
    const u = nz(a); if (!u) return 0;
    return (q.accepted.some(x => nz(x) === u) || (q.rule && q.rule(u))) ? 1 : 0;
  },
  show: q => '<ul class="ans-list">' + q.accepted.slice(0, 4).map(x => `<li>${esc(x)}</li>`).join('') + '</ul>',
  render(q, a, c) {
    const chips = q.chips ? `<div class="quick-chips"><span class="quick-chip-label">Chọn nhanh:</span>${q.chips.map(t => `<button type="button" class="chip-btn" data-chip="${esc(t)}" ${c.locked ? 'disabled' : ''}>${esc(t)}</button>`).join('')}</div>` : '';
    return `<input type="text" class="text-answer-input" value="${esc(a || '')}" placeholder="Nhập câu trả lời của bạn..." autocomplete="off" autocapitalize="off" ${c.locked ? 'disabled' : ''}>${chips}`;
  },
  bind(el, q, set) {
    const inp = el.querySelector('input');
    inp.oninput = () => set(inp.value, { light: true });
    inp.onkeydown = e => { if (e.key === 'Enter') set(inp.value, { check: true }); };
    el.querySelectorAll('[data-chip]').forEach(b => b.onclick = () => {
      inp.value = (inp.value.trim() + ' ' + b.dataset.chip).trim() + ' '; set(inp.value, { light: true }); inp.focus();
    });
  }
};

TYPES.open = {
  needsCheck: true, checkLabel: 'Xem đáp án mẫu', selfCheck: true,
  done: (q, a) => !!(a && ((a.note || '').trim() || (a.ticks || []).length)),
  grade(q, a) {
    if (!q.points || q.scored === false) return null;
    const t = (a && a.ticks) || [], tot = q.points.reduce((s, p) => s + (p.w || 1), 0);
    return q.points.reduce((s, p, i) => s + (t.includes(i) ? (p.w || 1) : 0), 0) / tot;
  },
  show: q => esc(q.sample),
  render(q, a, c) {
    a = a || {};
    const key = c.rev ? `<div class="open-key"><p><strong>Đáp án mẫu:</strong> ${esc(q.sample)}</p>
      <p style="margin-top:8px"><strong>Tự đánh dấu các ý bạn đã nêu:</strong></p>
      ${(q.points || []).map((p, i) => `<label><input type="checkbox" data-t="${i}" ${(a.ticks || []).includes(i) ? 'checked' : ''}><span>${esc(p.t)}</span></label>`).join('')}</div>` : '';
    return `<textarea class="note-area" placeholder="Viết câu trả lời của bạn (không tự chấm)..." ${c.locked ? 'disabled' : ''}>${esc(a.note || '')}</textarea>${key}`;
  },
  bind(el, q, set) {
    const get = () => Object.assign({ note: '', ticks: [] }, ans[q.id]);
    const ta = el.querySelector('textarea');
    ta.oninput = () => { const v = get(); v.note = ta.value; set(v, { light: true }); };
    el.querySelectorAll('[data-t]').forEach(b => b.onchange = () => {
      const v = get(), i = +b.dataset.t;
      v.ticks = b.checked ? [...new Set([...v.ticks, i])] : v.ticks.filter(x => x !== i);
      set(v, { check: true, force: true });
    });
  }
};

/* ---------------- TIỆN ÍCH ---------------- */
const T = q => TYPES[q.type];
const score = q => T(q).grade(q, ans[q.id]);
const revealed = q => submitted || (mode === 'practice' && !!checked[q.id]);
const fmt = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');

function toast(msg) {
  const el = $('toastMsg'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), 3000);
}

/* ---------------- ĐỒNG HỒ ---------------- */
function showTimer() {
  const ex = EXAMS[cur], lim = (mode === 'exam' && ex && ex.timeLimit) ? ` / ${ex.timeLimit}:00` : '';
  $('timerDisplay').textContent = fmt(secs) + lim;
}
function startTimer() {
  if (timer) return;
  timer = setInterval(() => {
    secs++; showTimer();
    const ex = EXAMS[cur];
    if (mode === 'exam' && !submitted && ex.timeLimit && secs >= ex.timeLimit * 60) { toast('Hết giờ! Bài được nộp tự động.'); submitAll(); }
  }, 1000);
}
function stopTimer() { clearInterval(timer); timer = null; }
function resetTimer() { stopTimer(); secs = 0; showTimer(); startTimer(); }

/* ---------------- KHỞI TẠO ---------------- */
function initExam(i) {
  cur = i; qs = EXAMS[i].questions.map(q => ({ ...q }));
  ans = {}; checked = {}; marks = {}; ui = {};
  submitted = false; shuffled = false; filter = 'all';
  $('resultBanner').classList.remove('visible');
  $('sheetBtn').hidden = !qs.some(q => q.type === 'mcq');
  if ($('sheetBtn').hidden) sheet = false;
  syncTabs(); resetTimer(); renderAll();
}
function syncTabs() { document.querySelectorAll('.filter-tab').forEach(t => t.classList.toggle('active', t.dataset.filter === filter)); }

/* ---------------- RENDER ---------------- */
function renderAll() { showTimer(); renderQuestions(); renderNav(); updateStats(); }

function cardHtml(q, exam) {
  const t = T(q), a = ans[q.id], rev = revealed(q);
  const s = rev ? score(q) : null, j = rev && !t.selfCheck && s !== null;
  const ctx = { rev, locked: submitted, readonly: sheet && q.type === 'mcq' };
  let fb = '';
  if (rev) {
    const ex = q.explain ? `<div class="explain">${esc(q.explain)}</div>` : '';
    const fl = q.flag ? `<div class="explain flag"><strong>Cần kiểm tra:</strong> ${esc(q.flag)}</div>` : '';
    if (j) {
      const full = s === 1;
      const head = full ? `${IC.ok}<strong>Chính xác!</strong>` : `${IC.no}<strong>${s > 0 ? `Đúng một phần (${Math.round(s * 100)}%).` : 'Chưa chính xác.'}</strong>`;
      fb = `<div class="feedback-box ${full ? 'correct' : 'wrong'}"><div class="fb-head">${head}</div><div>${full ? 'Đáp án' : 'Đáp án đúng'}: ${t.show(q)}</div>${ex}${fl}</div>`;
    } else if (ex || fl) fb = `<div class="feedback-box neutral">${ex}${fl}</div>`;
  }
  const chk = t.needsCheck && mode === 'practice' && !submitted && !checked[q.id]
    ? `<div class="card-actions"><button type="button" class="btn btn-primary chk">${t.checkLabel || 'Kiểm tra'}</button></div>` : '';
  const part = exam.parts && exam.parts[q.part];
  return `<article class="q-card ${j ? (s === 1 ? 'is-correct' : 'is-wrong') : ''}" id="question-card-${q.id}">
    <div class="q-header"><div class="q-badge-group"><span class="q-number">Câu ${esc(q.label || q.id)}</span>${part ? `<span class="q-type-tag">${esc(part.short || 'Part ' + q.part)}</span>` : ''}</div>
      <button type="button" class="bookmark-btn ${marks[q.id] ? 'on' : ''}">${IC.star(marks[q.id])}${marks[q.id] ? 'Đã đánh dấu' : 'Đánh dấu'}</button></div>
    ${q.context ? `<div class="q-context">${q.context}</div>` : ''}
    <div class="q-prompt">${q.prompt}</div>${t.render(q, a, ctx)}${chk}${fb}</article>`;
}

function sheetHtml() {
  const rows = qs.filter(q => q.type === 'mcq').map(q => {
    const a = ans[q.id], r = revealed(q);
    return `<div class="sh-row"><span class="sh-n">${esc(q.nav || q.id)}</span>` + L.split('').map(l => {
      let c = a === l ? 'sel' : ''; if (r) { if (l === q.answer) c += ' ok'; else if (a === l) c += ' bad'; }
      return `<button type="button" class="sh-btn ${c}" data-q="${q.id}" data-l="${l}" aria-label="Câu ${esc(q.nav)} đáp án ${l}" ${submitted ? 'disabled' : ''}>${l}</button>`;
    }).join('') + '</div>';
  }).join('');
  return `<article class="q-card" id="answer-sheet"><div class="q-header"><span class="q-number">Bảng đáp án trắc nghiệm</span></div><div class="sh-grid">${rows}</div></article>`;
}

function renderQuestions() {
  const box = $('questionsContainer'), exam = EXAMS[cur];
  let html = '', lastPart = null, shown = 0, sheetDone = false;
  qs.forEach(q => {
    const t = T(q), rev = revealed(q), s = rev ? score(q) : null, j = rev && !t.selfCheck && s !== null;
    if (filter === 'unanswered' && t.done(q, ans[q.id])) return;
    if (filter === 'wrong' && !(j && s < 1)) return;
    if (filter === 'bookmarked' && !marks[q.id]) return;
    shown++;
    if (filter === 'all' && !shuffled && q.part !== lastPart && exam.parts && exam.parts[q.part]) {
      lastPart = q.part;
      html += `<div class="part-banner"><div class="part-title">${esc(exam.parts[q.part].title)}</div><div class="part-desc">${esc(exam.parts[q.part].desc || '')}</div></div>`;
    }
    if (sheet && q.type === 'mcq' && !sheetDone) { html += sheetHtml(); sheetDone = true; }
    html += cardHtml(q, exam);
  });
  box.innerHTML = shown ? html : '<div class="q-card empty-state"><p><strong>Không có câu hỏi nào trong bộ lọc này.</strong></p><p>Chuyển sang tab "Tất cả" để tiếp tục.</p></div>';

  qs.forEach(q => {
    const el = $('question-card-' + q.id); if (!el) return;
    const set = (v, o) => commit(q, v, o || {});
    if (T(q).bind) T(q).bind(el, q, set);
    el.querySelector('.bookmark-btn').onclick = () => { marks[q.id] = !marks[q.id]; renderAll(); };
    const c = el.querySelector('.chk'); if (c) c.onclick = () => set(ans[q.id], { check: true });
  });
  box.querySelectorAll('.sh-btn').forEach(b => b.onclick = () => commit(qs.find(q => q.id == b.dataset.q), b.dataset.l, { check: true }));
}

function renderNav() {
  const g = $('questionNavGrid'); g.innerHTML = '';
  qs.forEach(q => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'q-nav-btn'; b.textContent = q.nav || q.id;
    const rev = revealed(q), s = rev ? score(q) : null;
    if (rev && !T(q).selfCheck && s !== null) b.classList.add(s === 1 ? 'nav-correct' : 'nav-wrong');
    else if (T(q).done(q, ans[q.id])) b.classList.add('answered');
    if (marks[q.id]) b.classList.add('nav-bookmarked');
    b.onclick = () => {
      closeSheet();
      if (!$('question-card-' + q.id)) { filter = 'all'; syncTabs(); renderQuestions(); }
      setTimeout(() => { const el = $('question-card-' + q.id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 30);
    };
    g.appendChild(b);
  });
}

function updateStats() {
  const total = qs.length; let n = 0, ok = 0;
  qs.forEach(q => { if (T(q).done(q, ans[q.id])) n++; if (revealed(q) && score(q) === 1) ok++; });
  $('answeredCount').textContent = `${n}/${total}`;
  $('correctCount').textContent = ok;
  $('progressBar').style.width = (total ? Math.round(n / total * 100) : 0) + '%';
  const all = document.querySelector('.filter-tab[data-filter="all"]'); if (all) all.textContent = `Tất cả (${total})`;
}

/* ---------------- GHI ĐÁP ÁN ---------------- */
function commit(q, v, o) {
  if (submitted && !o.force) return;
  const was = !!checked[q.id];
  ans[q.id] = v;
  if (mode === 'practice') checked[q.id] = !!o.check;
  if (o.light && !was) { renderNav(); updateStats(); return; }
  renderAll();
  if (o.light) {                       /* sửa đáp án đã chấm: dựng lại rồi trả con trỏ về ô nhập */
    const f = document.querySelector(`#question-card-${q.id} input[type=text],#question-card-${q.id} textarea`);
    if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
  }
  if (submitted) renderResult();
}

/* ---------------- NỘP BÀI ---------------- */
function computeResult() {
  const ex = EXAMS[cur], pp = ex.partPoints || null, cnt = {};
  let nScored = 0;
  qs.forEach(q => { if (score(q) !== null) { cnt[q.part] = (cnt[q.part] || 0) + 1; nScored++; } });
  const st = {}; let right = 0, earned = 0, max = 0;
  qs.forEach(q => {
    const s = score(q); if (s === null) return;
    const w = pp ? (pp[q.part] || 0) / cnt[q.part] : 10 / nScored;
    const p = st[q.part] = st[q.part] || { total: 0, right: 0, pts: 0, max: 0 };
    p.total++; p.max += w; p.pts += w * s;
    if (s === 1) { p.right++; right++; }
    earned += w * s; max += w;
  });
  return { st, right, earned, max, nScored, pp };
}

function renderResult() {
  const ex = EXAMS[cur], r = computeResult(), pct = r.max ? Math.round(r.earned / r.max * 100) : 0;
  const parts = !ex.parts ? '' : Object.keys(r.st).sort().map(p => {
    const s = r.st[p], val = r.pp ? `${s.pts.toFixed(2)}/${s.max.toFixed(2)}` : `${s.right}/${s.total}`;
    return `<div class="result-stat-box"><div class="result-stat-val">${val}</div><div class="result-stat-lbl">${esc((ex.parts[p] && ex.parts[p].short) || 'Part ' + p)}${r.pp ? ' (điểm)' : ''}</div></div>`;
  }).join('');
  $('resultGrid').innerHTML = `
    <div class="result-stat-box main"><div class="result-stat-val">${r.earned.toFixed(2)} / ${r.max.toFixed(2)}</div><div class="result-stat-lbl">Tổng điểm (${pct}%)</div></div>
    <div class="result-stat-box"><div class="result-stat-val">${r.right}/${r.nScored}</div><div class="result-stat-lbl">Số câu đúng hoàn toàn</div></div>
    <div class="result-stat-box"><div class="result-stat-val">${fmt(finalSecs)}</div><div class="result-stat-lbl">Thời gian làm bài</div></div>${parts}`;
  return r;
}

function submitAll() {
  if (submitted) return;
  closeSheet(); submitted = true; finalSecs = secs; stopTimer();
  qs.forEach(q => { checked[q.id] = true; });
  const r = renderResult();
  const b = $('resultBanner'); b.classList.add('visible'); b.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  renderAll();
  toast(`Đã chấm xong! Bạn đạt ${r.earned.toFixed(2)}/${r.max.toFixed(2)} điểm.`);
}

function retryWrong() {
  const wrong = qs.filter(q => { const s = score(q); return s !== null && s < 1; });
  if (!wrong.length) { toast('Tuyệt vời! Bạn không có câu nào làm sai.'); return; }
  wrong.forEach(q => { delete ans[q.id]; delete checked[q.id]; delete ui[q.id]; });
  submitted = false; $('resultBanner').classList.remove('visible');
  filter = 'unanswered'; syncTabs(); startTimer(); renderAll();
  toast(`Đã xóa đáp án của ${wrong.length} câu sai để bạn làm lại.`);
}

/* ---------------- SỰ KIỆN CHUNG ---------------- */
function closeSheet() { $('navSheet').classList.remove('open'); $('sheetBackdrop').classList.remove('open'); }

function setMode(m) {
  mode = m;
  $('modePracticeBtn').classList.toggle('active', m === 'practice');
  $('modeExamBtn').classList.toggle('active', m === 'exam');
  if (m === 'exam' || submitted) {            /* vào thi thử: bắt đầu lại bài và đồng hồ */
    const keep = marks; initExam(cur); marks = keep; renderAll();
  } else renderAll();
  toast(m === 'exam' ? 'Thi thử: ẩn đáp án cho đến khi nộp bài.' : 'Luyện tập: chấm ngay từng câu.');
}

function validate() {
  const errs = (window.__loadErrors = window.__loadErrors || []);
  if (!EXAMS.length) errs.push('de-thi.js: chưa có đề nào (file thiếu hoặc lỗi cú pháp)');
  EXAMS.forEach(e => {
    const seen = {};
    e.questions.forEach(q => {
      if (!TYPES[q.type]) errs.push(`de-thi.js: ${e.title}, câu ${q.label || q.id} dùng loại "${q.type}" mà app.js chưa hỗ trợ (sai phiên bản file?)`);
      if (seen[q.id]) errs.push(`de-thi.js: ${e.title} bị trùng id ${q.id}`);
      seen[q.id] = 1;
    });
  });
}

window.addEventListener('DOMContentLoaded', () => {
  validate(); window.__appReady = true;
  const sel = $('examSelector');
  EXAMS.forEach((e, i) => { const o = document.createElement('option'); o.value = i; o.textContent = `${e.title} (${e.questions.length} câu)`; sel.appendChild(o); });
  sel.onchange = () => initExam(+sel.value);
  $('modePracticeBtn').onclick = () => setMode('practice');
  $('modeExamBtn').onclick = () => setMode('exam');
  document.querySelectorAll('.filter-tab').forEach(t => t.onclick = () => { filter = t.dataset.filter; syncTabs(); renderQuestions(); });
  $('sheetBtn').onclick = () => { sheet = !sheet; $('sheetBtn').setAttribute('aria-pressed', sheet); renderQuestions(); };
  $('shuffleBtn').onclick = () => {
    for (let i = qs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [qs[i], qs[j]] = [qs[j], qs[i]]; }
    shuffled = true; renderAll(); toast('Đã xáo trộn thứ tự các câu hỏi.');
  };
  $('resetBtn').onclick = () => { initExam(cur); toast('Đã làm mới toàn bộ bài làm.'); };
  $('submitAllBtn').onclick = submitAll;
  $('retryWrongBtn').onclick = retryWrong;
  $('openNavBtn').onclick = () => { $('navSheet').classList.add('open'); $('sheetBackdrop').classList.add('open'); };
  $('closeNavBtn').onclick = closeSheet; $('sheetBackdrop').onclick = closeSheet;
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  window.__showLoadWarn();
  if (EXAMS.length) initExam(0);
});
})();
