(function () {
  'use strict';

  const DATA = window.IELTS_DATA || [];
  const PREFIX = 'ielts:';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  const words = (s) => (norm(s) ? norm(s).split(' ').length : 0);

  const store = {
    get(key) {
      try { return JSON.parse(localStorage.getItem(PREFIX + key)); } catch (e) { return null; }
    },
    set(key, value) {
      try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) { /* bộ nhớ bị chặn hoặc đầy */ }
    }
  };

  const el = {};
  ['unit-select', 'activity-select', 'passage-pane', 'passage-title', 'passage-content', 'questions-pane',
    'questions-container', 'question-palette', 'theory-modal', 'theory-modal-title', 'theory-content',
    'btn-theory', 'btn-close-theory', 'btn-close-theory-footer', 'stat-done', 'stat-correct', 'timer-display',
    'btn-pause-timer', 'btn-font-dec', 'btn-font-inc', 'mode-practice', 'mode-exam', 'btn-submit',
    'btn-clear-hl', 'btn-reset', 'resizer', 'workspace'
  ].forEach((id) => { el[id] = document.getElementById(id); });

  let unit, activity, state;
  let questions = new Map(); // số câu -> { ...câu hỏi, group, kind }
  let lastTick = Date.now();
  let pendingRange = null;

  /* ---------- Style bổ sung (không sửa style.css) ---------- */
  document.head.insertAdjacentHTML('beforeend', `<style>
    .passage-content .ev.ev-seen:not(.active-evidence){background:#FEF9C3}
    mark.user-highlight{color:inherit}
    .word-warn{color:var(--danger);font-size:12.5px;white-space:nowrap}
    .rich-template{line-height:2.4;background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius);padding:8px 16px}
    .rich-template .q-input,.rich-template .q-select{width:170px;height:32px;margin:0 4px}
    .score-box{padding:12px 16px;border-radius:var(--radius);font-weight:600}
    .hl-pop{position:fixed;z-index:50}
    [hidden]{display:none!important}
  </style>`);

  const hlButton = document.createElement('button');
  hlButton.type = 'button';
  hlButton.className = 'btn-primary hl-pop';
  hlButton.textContent = 'Highlight';
  hlButton.hidden = true;
  document.body.appendChild(hlButton);

  /* ---------- Trạng thái ---------- */
  const duration = () => (Number(activity.suggestedTime) || 20) * 60;
  const freshState = (mode) => ({ mode, answers: {}, graded: {}, flagged: {}, seen: {}, highlights: [], submitted: false, remaining: duration() });
  const save = () => { if (activity) store.set(activity.id, state); };
  const isAnswered = (n) => norm(state.answers[n]) !== '';
  const isCorrect = (n) => questions.get(n).answer.some((a) => norm(a) === norm(state.answers[n]));
  const isRevealed = (n) => state.submitted || (state.mode === 'practice' && !!state.graded[n]);

  /* ---------- Điều hướng ---------- */
  const CATEGORIES = [
    ['Nền tảng', ['foundation']],
    ['11 Dạng bài', ['question-types', 'question-type', 'types', 'type', 'skills', 'skill']],
    ['Phòng thi thử', ['mock', 'mock-test', 'exam', 'test']]
  ];

  function fillUnitSelect() {
    const groups = new Map(CATEGORIES.map(([label]) => [label, []]));
    DATA.forEach((u) => {
      const found = CATEGORIES.find(([, keys]) => keys.includes(u.category));
      const label = found ? found[0] : (u.category || 'Khác');
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label).push(u);
    });
    el['unit-select'].innerHTML = Array.from(groups).filter(([, list]) => list.length).map(([label, list]) =>
      `<optgroup label="${esc(label)}">${list.map((u) => `<option value="${esc(u.id)}">${esc(u.title)}</option>`).join('')}</optgroup>`
    ).join('');
  }

  function loadUnit(unitId, activityId) {
    save();
    unit = DATA.find((u) => u.id === unitId) || DATA[0];
    el['unit-select'].value = unit.id;
    el['activity-select'].innerHTML = (unit.activities || []).map((a) => `<option value="${esc(a.id)}">${esc(a.title)}</option>`).join('');
    loadActivity(activityId);
  }

  function loadActivity(activityId) {
    save();
    const list = unit.activities || [];
    activity = list.find((a) => a.id === activityId) || list[0];
    questions = new Map();
    renderTheory();
    if (!activity) {
      state = null;
      el['passage-title'].textContent = unit.title;
      el['passage-content'].innerHTML = '<p>Unit này chưa có bài đọc.</p>';
      el['questions-container'].innerHTML = el['question-palette'].innerHTML = '';
      return;
    }
    el['activity-select'].value = activity.id;
    (activity.questionGroups || []).forEach((g) => g.questions.forEach((q) => questions.set(Number(q.num), { ...q, group: g, kind: g.type })));

    const saved = store.get(activity.id);
    state = { ...freshState(store.get('mode') || 'practice'), ...(saved || {}) };
    store.set('last', { unit: unit.id, activity: activity.id });
    render();
  }

  /* ---------- Render ---------- */
  function renderTheory() {
    el['theory-modal-title'].textContent = unit.title;
    el['theory-content'].innerHTML = (activity && activity.theoryHtml) || unit.theoryHtml || '<p>Chưa có lý thuyết cho bài này.</p>';
  }

  function controlHtml(q) {
    const n = Number(q.num);
    const g = q.group;
    const label = `aria-label="Đáp án câu ${n}"`;
    let options = null;
    if (q.kind === 'matching') {
      options = (g.options || []).map((o) => ({ value: o.split('.')[0].trim(), label: o }));
    } else if (q.kind === 'rich_fill' && g.wordBank) {
      options = g.wordBank.map((w) => ({ value: w, label: w }));
    }
    if (options) {
      return `<select class="q-select" data-n="${n}" ${label}><option value="">-- ${n} --</option>${options.map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('')}</select>`;
    }
    return `<input type="text" class="q-input" data-n="${n}" ${label} placeholder="(${n}) Nhập đáp án..." autocomplete="off" spellcheck="false">`;
  }

  function choiceHtml(q) {
    let list;
    if (q.kind === 'mcq') list = (q.options || q.group.options).map((o) => [o.split('.')[0].trim(), o]);
    else list = (q.kind === 'ynng' ? ['YES', 'NO', 'NOT GIVEN'] : ['TRUE', 'FALSE', 'NOT GIVEN']).map((v) => [v, v]);
    return `<div class="q-options ${q.kind === 'mcq' ? '' : 'q-options-inline'}">${list.map(([value, text]) =>
      `<label class="q-option"><input type="radio" name="q${q.num}" data-n="${q.num}" value="${esc(value)}"><span>${esc(text)}</span></label>`).join('')}</div>`;
  }

  function cardHtml(q) {
    const n = Number(q.num);
    const rich = q.kind === 'rich_fill';
    const choice = ['mcq', 'tfng', 'ynng'].includes(q.kind);
    const typed = q.kind === 'fill' || (rich && !q.group.wordBank);
    let body = '';
    if (choice) body = choiceHtml(q);
    else if (!rich) body = `<div class="q-input-row">${controlHtml(q)}</div>`;
    if (typed) {
      body += `<div class="q-input-row" style="margin-top:8px"><button type="button" class="btn-ghost" data-action="check" data-n="${n}">Kiểm tra</button>
        <span class="stat-label" data-count="${n}"></span></div>`;
    }
    return `<div class="q-card" data-qid="${n}">
      <div class="q-card-header">
        <div class="q-title-wrap"><span class="q-num">${n}</span><span class="q-statement">${esc(q.prompt)}</span></div>
        <div class="q-actions">
          <button type="button" class="btn-hint" data-action="hint" data-n="${n}">💡 Gợi ý</button>
          <button type="button" class="btn-flag" data-action="flag" data-n="${n}">☆ Đánh dấu</button>
        </div>
      </div>
      <div class="q-hint-box" hidden><strong>Gợi ý:</strong> ${esc(q.hint || 'Chưa có gợi ý.')}</div>
      ${body}
      <div class="q-feedback" hidden></div>
    </div>`;
  }

  function groupHtml(g) {
    let extra = '';
    if (g.type === 'rich_fill') {
      if (g.wordBank) {
        extra += `<div class="word-bank"><div class="word-bank-title">Word Bank</div><div class="word-bank-list">${g.wordBank.map((w) => `<span class="wb-chip">${esc(w)}</span>`).join('')}</div></div>`;
      }
      extra += `<div class="rich-template">${g.templateHtml.replace(/\{\{\s*q(\d+)\s*\}\}/g, (match, num) => {
        const q = questions.get(Number(num));
        return q && q.group === g ? `<strong>(${num})</strong>${controlHtml(q)}` : match;
      })}</div>`;
    } else if (g.type === 'matching') {
      extra += `<div class="word-bank"><div class="word-bank-list">${(g.options || []).map((o) => `<span class="wb-chip">${esc(o)}</span>`).join('')}</div></div>`;
    }
    return `<div class="q-group"><div class="q-group-banner"><h3 class="q-group-title">${esc(g.title)}</h3><p class="q-group-desc">${esc(g.instruction)}</p></div>
      ${extra}${g.questions.map((q) => cardHtml(questions.get(Number(q.num)))).join('')}</div>`;
  }

  function render() {
    el['passage-title'].textContent = activity.passageTitle || activity.title;
    const meta = $('.passage-meta');
    if (meta) meta.textContent = `${unit.title} • ${activity.title}`;
    el['passage-content'].innerHTML = activity.passageHtml || '';
    applyHighlights();
    Object.keys(state.seen).forEach((n) => evidence(n).forEach((s) => s.classList.add('ev-seen')));

    el['questions-container'].innerHTML = '<div class="score-box" hidden></div>' + (activity.questionGroups || []).map(groupHtml).join('');
    el['question-palette'].innerHTML = Array.from(questions.keys()).map((n) => `<button type="button" class="palette-item" data-qid="${n}">${n}</button>`).join('');

    $$('[data-n]', el['questions-container']).forEach((input) => {
      const value = state.answers[input.dataset.n];
      if (value === undefined) return;
      if (input.type === 'radio') input.checked = input.value === value;
      else if (input.matches('input, select')) input.value = value;
    });

    setFilter('all');
    refresh();
    el['passage-pane'].scrollTop = el['questions-pane'].scrollTop = 0;
    lastTick = Date.now();
    renderTimer();
  }

  /* ---------- Cập nhật giao diện ---------- */
  function paint(n) {
    const q = questions.get(n);
    const card = $(`.q-card[data-qid="${n}"]`);
    const revealed = isRevealed(n);
    const ok = revealed && isCorrect(n);
    card.classList.toggle('is-correct', ok);
    card.classList.toggle('is-wrong', revealed && !ok);

    $$(`input[data-n="${n}"], select[data-n="${n}"]`).forEach((c) => {
      c.disabled = revealed;
      if (c.type === 'radio') c.closest('.q-option').classList.toggle('selected', c.checked);
    });
    const check = $(`[data-action="check"][data-n="${n}"]`);
    if (check) check.hidden = revealed || state.mode === 'exam';

    const counter = $(`[data-count="${n}"]`);
    if (counter) {
      const count = words(state.answers[n]);
      const max = q.group.maxWords;
      const over = max && count > max;
      counter.className = over ? 'word-warn' : 'stat-label';
      counter.textContent = `${count}${max ? '/' + max : ''} từ${over ? ' • Vượt giới hạn!' : ''}`;
    }

    const box = $('.q-feedback', card);
    box.hidden = !revealed;
    box.className = `q-feedback ${ok ? 'feedback-correct' : 'feedback-wrong'}`;
    box.innerHTML = revealed ? `<div class="feedback-top">
        <span class="feedback-badge">${ok ? '✓ Chính xác' : isAnswered(n) ? '✕ Chưa chính xác' : '✕ Chưa trả lời'} • Đáp án: ${esc(q.answer.join(' / ').toUpperCase())}</span>
        <button type="button" class="btn-locate-ev" data-action="locate" data-n="${n}">🔍 Xem dẫn chứng</button>
      </div><p class="feedback-explain">${esc(q.explanation)}</p>` : '';

    const flagged = !!state.flagged[n];
    const flag = $('.btn-flag', card);
    flag.classList.toggle('flagged', flagged);
    flag.textContent = flagged ? '★ Đã đánh dấu' : '☆ Đánh dấu';

    const item = $(`.palette-item[data-qid="${n}"]`);
    item.classList.toggle('answered', !revealed && isAnswered(n));
    item.classList.toggle('correct', ok);
    item.classList.toggle('wrong', revealed && !ok);
    item.classList.toggle('flagged', flagged);
  }

  function refreshStats() {
    const nums = Array.from(questions.keys());
    const correct = nums.filter((n) => isRevealed(n) && isCorrect(n)).length;
    el['stat-done'].textContent = `${nums.filter(isAnswered).length}/${nums.length}`;
    el['stat-correct'].textContent = state.mode === 'exam' && !state.submitted ? '—' : correct;
    el['btn-submit'].disabled = state.submitted;
    el['btn-submit'].textContent = state.submitted ? 'Đã nộp' : 'Nộp bài';
    ['practice', 'exam'].forEach((mode) => {
      el['mode-' + mode].classList.toggle('active', state.mode === mode);
      el['mode-' + mode].setAttribute('aria-pressed', state.mode === mode);
    });

    const box = $('.score-box', el['questions-container']);
    box.hidden = !state.submitted || !nums.length;
    if (!box.hidden) {
      const percent = Math.round((correct / nums.length) * 100);
      const passed = correct / nums.length >= 0.7;
      box.className = `score-box ${passed ? 'feedback-correct' : 'feedback-wrong'}`;
      box.textContent = `Kết quả: ${correct}/${nums.length} câu đúng (${percent}%). ${passed ? 'Đạt mục tiêu 70%.' : 'Chưa đạt mục tiêu 70%.'}`;
    }
  }

  function refresh() {
    questions.forEach((q, n) => paint(n));
    refreshStats();
  }

  /* ---------- Trả lời và chấm ---------- */
  function setAnswer(n, value) {
    if (isRevealed(n)) return;
    state.answers[n] = value;
    paint(n);
    refreshStats();
    save();
  }

  function grade(n) {
    if (state.mode !== 'practice' || isRevealed(n) || !isAnswered(n)) return;
    state.graded[n] = true;
    paint(n);
    refreshStats();
    showEvidence(n);
  }

  function submit(auto) {
    if (!state || state.submitted) return;
    const blank = Array.from(questions.keys()).filter((n) => !isAnswered(n)).length;
    if (!auto && !window.confirm(blank ? `Còn ${blank} câu chưa làm. Bạn vẫn muốn nộp bài?` : 'Nộp bài và xem kết quả?')) return;
    state.submitted = true;
    refresh();
    renderTimer();
    save();
    el['questions-pane'].scrollTop = 0;
    $('.score-box').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function setMode(mode) {
    if (!state || state.mode === mode) return;
    const started = state.submitted || Object.keys(state.answers).length;
    if (started && !window.confirm('Đổi chế độ sẽ làm lại bài này từ đầu. Tiếp tục?')) return;
    store.set('mode', mode);
    if (started) reset(mode);
    else {
      state.mode = mode;
      refresh();
      save();
    }
  }

  function reset(mode) {
    const highlights = state.highlights;
    state = { ...freshState(mode), highlights };
    save();
    render();
  }

  /* ---------- Dẫn chứng ---------- */
  const evidence = (n) => $$(`.ev[data-q="${n}"]`, el['passage-content']);

  function showEvidence(n) {
    $$('.ev.active-evidence', el['passage-content']).forEach((s) => s.classList.remove('active-evidence'));
    const spans = evidence(n);
    if (!spans.length) return;
    void el['passage-content'].offsetWidth; // chạy lại hiệu ứng nhấp nháy
    spans.forEach((s) => s.classList.add('active-evidence', 'ev-seen'));
    state.seen[n] = true;
    spans[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    save();
  }

  /* ---------- Highlight thủ công (lưu theo vị trí ký tự) ---------- */
  function textNodes() {
    const walker = document.createTreeWalker(el['passage-content'], NodeFilter.SHOW_TEXT);
    const nodes = [];
    let start = 0;
    while (walker.nextNode()) {
      const node = walker.currentNode;
      nodes.push({ node, start });
      start += node.length;
    }
    return nodes;
  }

  // Bọc từng đoạn text riêng lẻ nên không bao giờ cắt đôi thẻ .ev
  function wrap(start, end) {
    textNodes().forEach(({ node, start: base }) => {
      const from = Math.max(start - base, 0);
      const to = Math.min(end - base, node.length);
      if (from >= to || node.parentElement.closest('mark.user-highlight') || !node.data.slice(from, to).trim()) return;
      const range = document.createRange();
      range.setStart(node, from);
      range.setEnd(node, to);
      const mark = document.createElement('mark');
      mark.className = 'user-highlight';
      range.surroundContents(mark);
    });
  }

  const applyHighlights = () => state.highlights.forEach(([s, e]) => wrap(s, e));

  function selectionInPassage() {
    const sel = window.getSelection();
    if (!sel.rangeCount || sel.isCollapsed) return null;
    const range = sel.getRangeAt(0);
    const root = el['passage-content'];
    return root.contains(range.startContainer) && root.contains(range.endContainer) ? range : null;
  }

  function highlight(range) {
    if (!range || !state) return;
    const offset = (container, position) => {
      const before = document.createRange();
      before.selectNodeContents(el['passage-content']);
      before.setEnd(container, position);
      return before.toString().length;
    };
    const pair = [offset(range.startContainer, range.startOffset), offset(range.endContainer, range.endOffset)];
    state.highlights.push(pair);
    wrap(...pair);
    window.getSelection().removeAllRanges();
    hlButton.hidden = true;
    save();
  }

  function clearHighlights() {
    if (!state) return;
    $$('mark.user-highlight', el['passage-content']).forEach((m) => m.replaceWith(...m.childNodes));
    el['passage-content'].normalize();
    state.highlights = [];
    save();
  }

  /* ---------- Bộ lọc ---------- */
  function setFilter(filter) {
    $$('.filter-btn').forEach((b) => b.classList.toggle('active', b.dataset.filter === filter));
    questions.forEach((q, n) => {
      const show = filter === 'all' ||
        (filter === 'unanswered' && !isAnswered(n)) ||
        (filter === 'wrong' && isRevealed(n) && !isCorrect(n)) ||
        (filter === 'flagged' && !!state.flagged[n]);
      $(`.q-card[data-qid="${n}"]`).hidden = !show;
    });
    $$('.q-group', el['questions-container']).forEach((g) => { g.hidden = !$$('.q-card', g).some((c) => !c.hidden); });
  }

  /* ---------- Đồng hồ ---------- */
  let paused = false;

  function renderTimer() {
    const total = Math.max(0, Math.ceil(state.remaining));
    el['timer-display'].textContent = `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
    el['btn-pause-timer'].textContent = paused ? 'Tiếp tục' : 'Tạm dừng';
    el['btn-pause-timer'].disabled = state.submitted;
  }

  function tick() {
    const now = Date.now();
    const passed = (now - lastTick) / 1000;
    lastTick = now;
    if (!state || paused || state.submitted || state.remaining <= 0) return;
    state.remaining = Math.max(0, state.remaining - passed);
    renderTimer();
    save();
    if (state.remaining === 0) {
      submit(true);
      window.alert('Hết giờ! Bài làm đã được nộp.');
    }
  }

  /* ---------- Cỡ chữ, thanh kéo, modal ---------- */
  let fontSize = Number(store.get('font')) || 16;
  function setFont(size) {
    fontSize = Math.min(24, Math.max(13, size));
    document.documentElement.style.setProperty('--passage-font-size', fontSize + 'px');
    store.set('font', fontSize);
  }

  let split = Number(store.get('split')) || 50;
  function setSplit(percent) {
    split = Math.min(72, Math.max(28, percent));
    el['passage-pane'].style.flexBasis = split + '%';
    el.resizer.setAttribute('aria-valuenow', Math.round(split));
    store.set('split', split);
  }

  function initResizer() {
    const bar = el.resizer;
    bar.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      bar.setPointerCapture(e.pointerId);
      bar.classList.add('dragging');
    });
    bar.addEventListener('pointermove', (e) => {
      if (!bar.classList.contains('dragging')) return;
      const box = el.workspace.getBoundingClientRect();
      setSplit(((e.clientX - box.left) / box.width) * 100);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => bar.addEventListener(type, () => bar.classList.remove('dragging')));
    bar.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      setSplit(split + (e.key === 'ArrowLeft' ? -2 : 2));
    });
  }

  const toggleTheory = (open) => {
    el['theory-modal'].hidden = !open;
    (open ? el['btn-close-theory'] : el['btn-theory']).focus();
  };

  /* ---------- Sự kiện ---------- */
  function bindEvents() {
    el['unit-select'].addEventListener('change', (e) => loadUnit(e.target.value));
    el['activity-select'].addEventListener('change', (e) => loadActivity(e.target.value));

    const box = el['questions-container'];
    box.addEventListener('input', (e) => {
      if (e.target.matches('input.q-input')) setAnswer(Number(e.target.dataset.n), e.target.value);
    });
    box.addEventListener('change', (e) => {
      if (!e.target.matches('input[type="radio"], select.q-select')) return;
      const n = Number(e.target.dataset.n);
      setAnswer(n, e.target.value);
      grade(n);
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.matches('input.q-input')) grade(Number(e.target.dataset.n));
    });
    box.addEventListener('click', (e) => {
      const button = e.target.closest('[data-action]');
      if (!button) return;
      const n = Number(button.dataset.n);
      const action = button.dataset.action;
      if (action === 'check') grade(n);
      if (action === 'locate') showEvidence(n);
      if (action === 'hint') {
        const hint = $('.q-hint-box', button.closest('.q-card'));
        hint.hidden = !hint.hidden;
        button.classList.toggle('active', !hint.hidden);
      }
      if (action === 'flag') {
        state.flagged[n] = !state.flagged[n];
        paint(n);
        save();
      }
    });

    el['question-palette'].addEventListener('click', (e) => {
      const item = e.target.closest('.palette-item');
      if (!item) return;
      const card = $(`.q-card[data-qid="${item.dataset.qid}"]`);
      if (card.hidden) setFilter('all');
      $$('.palette-item').forEach((p) => p.classList.toggle('active', p === item));
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    $$('.filter-btn').forEach((b) => b.addEventListener('click', () => { if (state) setFilter(b.dataset.filter); }));
    el['mode-practice'].addEventListener('click', () => setMode('practice'));
    el['mode-exam'].addEventListener('click', () => setMode('exam'));
    el['btn-submit'].addEventListener('click', () => submit(false));
    el['btn-reset'].addEventListener('click', () => {
      if (!state || !window.confirm('Xóa toàn bộ đáp án của bài này và làm lại?')) return;
      paused = false;
      reset(state.mode);
    });
    el['btn-pause-timer'].addEventListener('click', () => {
      if (!state) return;
      tick();
      paused = !paused;
      renderTimer();
      save();
    });

    el['btn-font-dec'].addEventListener('click', () => setFont(fontSize - 1));
    el['btn-font-inc'].addEventListener('click', () => setFont(fontSize + 1));
    el['btn-clear-hl'].addEventListener('click', clearHighlights);

    document.addEventListener('selectionchange', () => {
      const range = selectionInPassage();
      hlButton.hidden = !range || !range.toString().trim();
      if (hlButton.hidden) return;
      pendingRange = range.cloneRange();
      const rect = range.getBoundingClientRect();
      hlButton.style.top = `${Math.min(rect.bottom + 8, window.innerHeight - 44)}px`;
      hlButton.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - 110))}px`;
    });
    hlButton.addEventListener('pointerdown', (e) => e.preventDefault()); // giữ vùng bôi đen
    hlButton.addEventListener('click', () => highlight(pendingRange));
    el['passage-pane'].addEventListener('scroll', () => { hlButton.hidden = true; });

    el['btn-theory'].addEventListener('click', () => toggleTheory(true));
    el['btn-close-theory'].addEventListener('click', () => toggleTheory(false));
    el['btn-close-theory-footer'].addEventListener('click', () => toggleTheory(false));
    el['theory-modal'].addEventListener('click', (e) => { if (e.target === el['theory-modal']) toggleTheory(false); });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !el['theory-modal'].hidden) toggleTheory(false);
      if (e.key.toLowerCase() === 'h' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.matches('input, select, textarea')) {
        highlight(selectionInPassage());
      }
    });
    window.addEventListener('beforeunload', save);
  }

  /* ---------- Khởi động ---------- */
  function init() {
    if (!DATA.length) {
      el['passage-title'].textContent = 'Không tìm thấy dữ liệu';
      el['passage-content'].innerHTML = '<p>Hãy kiểm tra file <code>units.js</code> nằm cùng thư mục với <code>index.html</code>.</p>';
      el['questions-container'].innerHTML = el['question-palette'].innerHTML = '';
      return;
    }
    fillUnitSelect();
    bindEvents();
    initResizer();
    setFont(fontSize);
    setSplit(split);
    const last = store.get('last') || {};
    loadUnit(last.unit, last.activity);
    setInterval(tick, 1000);
  }

  init();
})();
