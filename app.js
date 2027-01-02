(function () {
  'use strict';

  const DATA = window.IELTS_DATA || [];
  const PREFIX = 'ielts:';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s ?? '').toLowerCase().replace(/[‐-―−]/g, '-').replace(/’/g, "'")
    .replace(/\s+/g, ' ').replace(/ ?- ?/g, '-').replace(/ (?=[%°])/g, '')
    .trim().replace(/^["'“”]+|["'“”.,;:!?]+$/g, '').trim();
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
  let current = 1;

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
  const freshState = (mode) => ({ mode, answers: {}, graded: {}, peeked: {}, closed: {}, seen: {}, highlights: [], submitted: false, remaining: duration() });
  const memory = {};
  const save = () => {
    if (!activity || !state) return;
    memory[activity.id] = state;
    const started = !state.submitted && (Object.values(state.answers).some(Boolean) || Object.keys(state.peeked).length || state.highlights.length);
    store.set('draft:' + activity.id, started ? state : null);
    if (started) store.set('last-draft', { unit: DATA.find((u) => (u.activities || []).includes(activity)).id, activity: activity.id });
  };
  const isAnswered = (n) => norm(state.answers[n]) !== '';
  const isCorrect = (n) => !state.peeked[n] && questions.get(n).answer.some((a) => norm(a) === norm(state.answers[n]));
  const isRevealed = (n) => state.submitted || (state.mode === 'practice' && !!(state.graded[n] || state.peeked[n]));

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
      el['questions-container'].innerHTML = '';
      return;
    }
    el['activity-select'].value = activity.id;
    (activity.questionGroups || []).forEach((g) => g.questions.forEach((q) => questions.set(Number(q.num), { ...q, group: g, kind: g.type })));

    const saved = memory[activity.id] || store.get('draft:' + activity.id);
    state = { ...freshState(store.get('mode') || 'practice'), ...(saved || {}) };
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
          <button type="button" class="btn-flag" data-action="answer" data-n="${n}">Đáp án</button>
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

    $$('[data-n]', el['questions-container']).forEach((input) => {
      const value = state.answers[input.dataset.n];
      if (value === undefined) return;
      if (input.type === 'radio') input.checked = input.value === value;
      else if (input.matches('input, select')) input.value = value;
    });

    refresh();
    focusQ(Array.from(questions.keys())[0]);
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
    const peeked = !state.submitted && !!state.peeked[n];
    card.classList.toggle('is-wrong', revealed && !ok && !peeked);
    const answerBtn = $('[data-action="answer"]', card);
    answerBtn.hidden = state.mode === 'exam' && !state.submitted;
    answerBtn.textContent = revealed && !state.closed[n] ? 'Ẩn đáp án' : 'Đáp án';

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
    box.hidden = !revealed || !!state.closed[n];
    box.className = `q-feedback ${ok ? 'feedback-correct' : peeked ? 'feedback-peek' : 'feedback-wrong'}`;
    box.innerHTML = revealed ? `<div class="feedback-top">
        <span class="feedback-badge">${ok ? '✓ Chính xác' : state.peeked[n] ? 'Đã xem, không tính điểm' : isAnswered(n) ? '✕ Chưa chính xác' : '✕ Chưa trả lời'} • Đáp án: ${esc(q.answer.join(' / ').toUpperCase())}</span>
        <button type="button" class="btn-locate-ev" data-action="locate" data-n="${n}">🔍 Xem dẫn chứng</button>
      </div><p class="feedback-explain">${esc(q.explanation)}</p>` : '';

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
      if (correct < nums.length) {
        box.insertAdjacentHTML('beforeend', ' <button type="button" class="btn-ghost" data-redo>Làm lại câu sai</button>');
        $('[data-redo]', box).addEventListener('click', redoWrong);
      }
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

  function toggleAnswer(n) {
    if (isRevealed(n)) state.closed[n] = !state.closed[n];
    else state.peeked[n] = true;
    paint(n);
    refreshStats();
    if (!state.closed[n]) showEvidence(n, false);
    save();
  }

  function redoWrong() {
    const wrong = Array.from(questions.keys()).filter((n) => !isCorrect(n));
    questions.forEach((q, n) => { state.graded[n] = true; });
    wrong.forEach((n) => { delete state.answers[n]; delete state.graded[n]; delete state.peeked[n]; delete state.closed[n]; });
    Object.assign(state, { mode: 'practice', submitted: false, remaining: duration() });
    save();
    render();
    jumpTo(wrong[0]);
  }

  function focusQ(n) {
    if (!questions.has(n)) return;
    current = n;
    const rich = questions.get(n).kind === 'rich_fill';
    $$('.q-group', el['questions-container']).forEach((group) => {
      const cards = $$('.q-card', group);
      const mine = cards.some((c) => Number(c.dataset.qid) === n);
      group.hidden = phone.matches && !mine;
      cards.forEach((c) => { c.hidden = phone.matches && !rich && Number(c.dataset.qid) !== n; });
    });
    $('.qnav [data-grid]').textContent = `Câu ${n}/${questions.size}`;
  }

  function jumpTo(n) {
    focusQ(n);
    $(`.q-card[data-qid="${n}"]`).scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // Trước/Sau: dạng điền tóm tắt đi qua cả đoạn một lần
  function step(dir) {
    const q = questions.get(current);
    let n = current + dir;
    while (questions.has(n) && q.kind === 'rich_fill' && questions.get(n).group === q.group) n += dir;
    if (!questions.has(n)) return;
    el['questions-pane'].scrollTop = 0;
    focusQ(n);
  }

  function showGrid() {
    const tiles = Array.from(questions.keys()).map((n) => {
      const kind = isRevealed(n) ? (isCorrect(n) ? 'feedback-correct' : 'feedback-wrong') : isAnswered(n) ? 'feedback-peek' : '';
      return `<button type="button" class="tile ${kind}" data-jump="${n}">${n}</button>`;
    }).join('');
    openBox('Chọn câu', `<div class="tiles">${tiles}</div>`);
    $$('[data-jump]', overlay).forEach((b) => b.addEventListener('click', () => { closeBox(); jumpTo(Number(b.dataset.jump)); }));
  }

  /* ---------- Sổ từ vựng ---------- */
  const wordButton = Object.assign(document.createElement('button'), { type: 'button', className: 'btn-primary hl-pop', textContent: 'Lưu từ', hidden: true });
  document.body.appendChild(wordButton);

  function saveWord() {
    const word = pendingRange && pendingRange.toString().trim();
    if (!word) return;
    const block = pendingRange.startContainer.parentElement.closest('p');
    const sentences = block ? block.textContent.match(/[^.!?]+[.!?]*/g) || [] : [];
    const context = (sentences.find((x) => x.includes(word)) || '').trim();
    const list = store.get('words') || [];
    if (!list.some((x) => norm(x.word) === norm(word))) list.unshift({ word, context, meaning: '' });
    store.set('words', list);
    window.getSelection().removeAllRanges();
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

  function showEvidence(n, jump) {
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
    if (!state || !home.hidden || !overlay.hidden || paused || state.submitted || state.remaining <= 0) return;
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
      if (phone.matches) el.workspace.style.setProperty('--split-h', Math.min(75, Math.max(20, ((e.clientY - box.top) / box.height) * 100)) + '%');
      else setSplit(((e.clientX - box.left) / box.width) * 100);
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
      if (action === 'locate') showEvidence(n, true);
      if (action === 'hint') {
        const hint = $('.q-hint-box', button.closest('.q-card'));
        hint.hidden = !hint.hidden;
        button.classList.toggle('active', !hint.hidden);
      }
      if (action === 'answer') toggleAnswer(n);
    });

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
      wordButton.hidden = hlButton.hidden || range.toString().trim().length > 60;
      if (hlButton.hidden) return;
      pendingRange = range.cloneRange();
      const rect = range.getBoundingClientRect();
      hlButton.style.top = `${Math.min(rect.bottom + 8, window.innerHeight - 44)}px`;
      hlButton.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - 210))}px`;
      wordButton.style.top = hlButton.style.top;
      wordButton.style.left = `${parseFloat(hlButton.style.left) + 108}px`;
    });
    hlButton.addEventListener('pointerdown', (e) => e.preventDefault()); // giữ vùng bôi đen
    hlButton.addEventListener('click', () => highlight(pendingRange));
    wordButton.addEventListener('pointerdown', (e) => e.preventDefault());
    wordButton.addEventListener('click', saveWord);
    el['passage-pane'].addEventListener('scroll', () => { hlButton.hidden = wordButton.hidden = true; });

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

  /* ---------- Bố cục gọn: 1 thanh trên + menu 3 gạch ---------- */
  const phone = window.matchMedia('(max-width: 900px)');
  function buildLayout() {
    const make = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text || '' });
    const bar = make('div', 'topbar');
    const drawer = make('nav', 'drawer');
    const menu = make('button', 'btn-ghost', '☰');
    const tools = make('div', 'tools');
    menu.type = 'button';
    menu.setAttribute('aria-label', 'Mở menu');

    tools.append($('#stat-done').parentElement, $('#stat-correct').parentElement, $('.font-controls'), el['btn-clear-hl'], el['btn-reset']);
    const back = make('button', 'btn-ghost', 'Trang chủ');
    back.type = 'button';
    back.addEventListener('click', () => { open(false); goHome(); });
    drawer.append(back, el['activity-select'], $('.mode-toggle'));
    bar.append(menu, $('.timer-group'), tools, make('span', 'spacer'), el['btn-submit']);
    $('.app-shell').prepend(bar);
    document.body.append(drawer);
    $$('.app-header, .control-bar, .filter-bar, .palette-bar').forEach((x) => x.remove());

    const open = (value) => {
      drawer.classList.toggle('open', value);
      menu.setAttribute('aria-expanded', value);
    };
    const place = () => (phone.matches ? drawer : bar).insertBefore(tools, phone.matches ? null : $('.spacer', bar));
    phone.addEventListener('change', place);
    place();

    menu.addEventListener('click', () => open(window.matchMedia('(hover: hover)').matches || !drawer.classList.contains('open')));
    menu.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(true); });
    document.addEventListener('pointerdown', (e) => { if (!drawer.contains(e.target) && !menu.contains(e.target)) open(false); });
    drawer.addEventListener('pointerleave', (e) => {
      // không đóng khi đang chọn trong danh sách xổ xuống
      if (e.pointerType === 'mouse' && !drawer.contains(document.activeElement)) open(false);
    });
    drawer.addEventListener('change', () => { document.activeElement.blur(); open(false); });
    el['btn-theory'].addEventListener('click', () => open(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false); });
    const nav = make('div', 'qnav');
    nav.innerHTML = '<button type="button" class="btn-ghost" data-step="-1">Trước</button><button type="button" class="btn-ghost" data-grid></button><button type="button" class="btn-ghost" data-step="1">Sau</button>';
    el.workspace.after(nav);
    $$('[data-step]', nav).forEach((b) => b.addEventListener('click', () => step(Number(b.dataset.step))));
    $('[data-grid]', nav).addEventListener('click', showGrid);
    const done = el['stat-done'].parentElement;
    done.style.cursor = 'pointer';
    done.title = 'Xem bảng số câu';
    done.addEventListener('click', () => { open(false); showGrid(); });
    phone.addEventListener('change', () => focusQ(current));

    // điện thoại: bàn phím hiện ra thì khung câu hỏi nở thêm
    const viewport = $('meta[name=viewport]');
    if (viewport) viewport.content += ', interactive-widget=resizes-content';
    el['questions-container'].addEventListener('focusin', (e) => { if (e.target.matches('input.q-input')) el.workspace.classList.add('typing'); });
    el['questions-container'].addEventListener('focusout', () => setTimeout(() => {
      if (!document.activeElement.matches('input.q-input')) el.workspace.classList.remove('typing');
    }, 100));
  }

  document.head.insertAdjacentHTML('beforeend', `<style>
    .app-shell{height:100vh;height:100dvh}
    .topbar{display:flex;align-items:center;gap:8px;padding:6px 12px;background:var(--bg-card);border-bottom:1px solid var(--border);flex-shrink:0}
    .topbar .btn-ghost{height:32px;white-space:nowrap}
    .tools{display:flex;align-items:center;gap:8px}
    .spacer{flex:1}
    .qnav{display:none;justify-content:space-between;gap:8px;padding:6px 8px;background:var(--bg-card);border-top:1px solid var(--border)}
    .qnav .btn-ghost{flex:1;height:36px}
    .word-row{display:grid;grid-template-columns:1fr auto;gap:6px;padding:12px 0;border-bottom:1px solid var(--border)}
    .word-row p{grid-column:1/-1;margin:0;color:var(--text-muted)}
    .word-row input{grid-column:1/-1;max-width:none}
    .drawer{position:fixed;z-index:60;left:0;top:45px;width:min(300px,85vw);max-height:calc(100dvh - 45px);overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:12px;background:var(--primary);box-shadow:var(--shadow-md);transform:translateX(-110%);visibility:hidden;transition:transform .18s,visibility .18s}
    .drawer.open{transform:none;visibility:visible}
    .drawer .header-select{max-width:none;width:100%;flex:none}
    .drawer>*{flex-shrink:0}
    .drawer .tools{flex-wrap:wrap}
    .workspace{padding:8px}
    .q-card{padding:10px 12px}
    .q-card-header{margin-bottom:8px}
    .q-group{gap:8px}
    .q-group-banner{position:sticky;top:0;z-index:5;padding:8px 12px}
    .feedback-peek{background:var(--primary-soft);border:1px solid var(--border-strong)}
    @media (max-width:900px){
      .app-shell{height:100vh;height:100dvh;min-height:0;overflow:hidden}
      .topbar{gap:6px;padding:6px 8px}
      .workspace{flex:1;min-height:0;overflow:hidden;padding:4px;gap:0}
      .workspace .pane{width:100%;min-height:0;overflow-y:auto}
      .workspace .passage-pane{flex:0 0 var(--split-h,55%)!important}
      .workspace.typing .passage-pane{flex-basis:25%!important}
      .workspace .questions-pane{flex:1 1 0}
      .workspace .resizer{display:flex;width:100%;height:18px;cursor:row-resize}
      .workspace .resizer-handle,.workspace .resizer:hover .resizer-handle,.workspace .resizer.dragging .resizer-handle{width:56px;height:5px}
      .qnav{display:flex}
      .q-group-banner{position:static}
      .btn-icon-text{padding:0 6px}
    }
  </style>`);

  /* ---------- Trang chủ ---------- */
  // LỜI CHÚC VÀ HƯỚNG DẪN: sửa trực tiếp ở đây
  const GUIDE_HTML = `
    <h3>Cách dùng</h3>
    <ul>
      <li>Bấm <strong>Start</strong>, chọn unit rồi làm bài. Mỗi bài có đồng hồ đếm ngược.</li>
      <li>Bấm <strong>Đáp án</strong> để xem giải thích. Bôi đen chữ trong bài rồi bấm <strong>H</strong> để highlight.</li>
      <li><strong>Trick lỏ</strong> là nơi đọc lại lý thuyết và mẹo.</li>
      <li>Bài đang làm dở được lưu nháp, nộp xong thì xóa. Từ đã lưu nằm trong <strong>Sổ từ vựng</strong>.</li>
    </ul>
    <h3>Lời chúc</h3>
    <p>Mỗi ngày đọc một chút, hiểu thêm một chút. Chúc bạn làm bài bình tĩnh, đọc đâu trúng đó và sớm đạt band mong muốn!</p>`;

  let home, overlay;
  const unitNumber = (u) => Number((String(u.id).match(/\d+/) || [])[0]);

  function openBox(title, html, onBack) {
    overlay.innerHTML = `<div class="box" role="dialog" aria-modal="true">
      <div class="box-head">${onBack ? '<button type="button" class="btn-ghost" data-back aria-label="Quay lại">←</button>' : ''}<h2>${esc(title)}</h2></div>
      <div class="box-body">${html}</div></div>`;
    overlay.hidden = false;
    if (onBack) $('[data-back]', overlay).addEventListener('click', onBack);
  }
  const closeBox = () => { overlay.hidden = true; lastTick = Date.now(); };

  function showUnits(mode) {
    let tiles = '';
    for (let i = 1; i <= 20; i++) {
      const u = DATA.find((x) => unitNumber(x) === i);
      tiles += `<button type="button" class="tile" data-unit="${i}" ${u ? `title="${esc(u.title)}"` : 'disabled'}>${i}</button>`;
    }
    openBox(mode === 'tips' ? 'Trick lỏ: chọn unit' : 'Chọn unit', `<div class="tiles">${tiles}</div>`);
    $$('.tile:not(:disabled)', overlay).forEach((tile) => tile.addEventListener('click', () => {
      const u = DATA.find((x) => unitNumber(x) === Number(tile.dataset.unit));
      if (mode === 'tips') openBox(u.title, `<div class="theory">${u.theoryHtml || 'Chưa có lý thuyết.'}</div>`, () => showUnits('tips'));
      else pickActivity(u);
    }));
  }

  function pickActivity(u) {
    const list = u.activities || [];
    if (list.length < 2) return enter(u, list[0]);
    openBox(u.title, `<div class="choices">${list.map((a, i) => `<button type="button" class="btn-ghost" data-i="${i}">${esc(a.title)}</button>`).join('')}</div>`, () => showUnits('start'));
    $$('[data-i]', overlay).forEach((b) => b.addEventListener('click', () => enter(u, list[b.dataset.i])));
  }

  function enter(u, a) {
    closeBox();
    home.hidden = true;
    paused = false;
    loadUnit(u.id, a && a.id);
    history.pushState({ lesson: true }, '');
    const seen = store.get('tips-seen') || {};
    if (!seen[u.id] && u.theoryHtml) {
      openBox('Nhắc nhẹ trước khi làm', `<div class="theory">${u.theoryHtml}</div>`);
      store.set('tips-seen', { ...seen, [u.id]: true });
    }
  }

  function goHome() {
    save();
    closeBox();
    hlButton.hidden = wordButton.hidden = true;
    home.hidden = false;
    showResume();
    if (vocabPage) vocabPage.hidden = true;
  }

  function showResume() {
    const last = store.get('last-draft');
    const u = last && DATA.find((x) => x.id === last.unit);
    const found = u && (u.activities || []).find((a) => a.id === last.activity);
    const button = $('[data-resume]', home);
    button.hidden = !found || !store.get('draft:' + found.id);
    if (!button.hidden) button.textContent = `Làm tiếp: Unit ${unitNumber(u)}`;
  }

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $('.theme-btn', home).textContent = theme === 'dark' ? 'Sáng' : 'Tối';
    store.set('theme', theme);
  }

  function buildHome() {
    home = Object.assign(document.createElement('main'), { className: 'home' });
    home.innerHTML = `<button type="button" class="theme-btn"></button>
      <h1>READING</h1>
      <button type="button" class="home-btn primary" data-go="start">Start</button>
      <button type="button" class="home-btn" data-go="tips">Trick lỏ</button>
      <button type="button" class="home-btn" data-go="words">Sổ từ vựng</button>
      <button type="button" class="home-btn" data-go="guide">Hướng dẫn</button>
      <button type="button" class="home-btn" data-resume hidden></button>`;
    overlay = Object.assign(document.createElement('div'), { className: 'overlay', hidden: true });
    document.body.append(home, overlay);
    home.addEventListener('click', (e) => {
      const go = e.target.dataset.go;
      if (go === 'guide') openBox('Hướng dẫn', `<div class="theory">${GUIDE_HTML}</div>`);
      else if (go === 'words') showWords();
      else if (go) showUnits(go);
      else if (e.target.matches('[data-resume]')) {
        const last = store.get('last-draft');
        const u = DATA.find((x) => x.id === last.unit);
        enter(u, u.activities.find((a) => a.id === last.activity));
      }
    });
    $('.theme-btn', home).addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeBox(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeBox(); });
    window.addEventListener('popstate', goHome);
    showResume();
    setTheme(store.get('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  }

  document.head.insertAdjacentHTML('beforeend', `<style>
    .home{position:fixed;inset:0;z-index:70;background:var(--bg-page);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:20px;overflow:auto}
    .home h1{margin:0 0 20px;font-size:clamp(36px,9vw,64px);letter-spacing:.12em;color:var(--primary);border-bottom:4px solid var(--primary)}
    .home-btn,.theme-btn,.tile{border:1px solid var(--border-strong);background:var(--bg-card);color:var(--text-main);border-radius:12px;cursor:pointer;font-weight:600}
    .home-btn{width:min(260px,80vw);height:52px;font-size:17px;flex-shrink:0}
    .home-btn.primary{background:var(--primary);border-color:var(--primary);color:var(--bg-card)}
    .home-btn:hover,.tile:not(:disabled):hover{border-color:var(--primary);box-shadow:0 0 0 2px var(--primary)}
    .theme-btn{position:absolute;top:16px;right:16px;width:52px;height:52px}
    .overlay{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:28px}
    .box{width:min(760px,100%);max-height:100%;display:flex;flex-direction:column;background:var(--bg-card);border-radius:16px;box-shadow:var(--shadow-md)}
    .box-head{display:flex;align-items:center;gap:12px;padding:14px 20px;border-bottom:1px solid var(--border)}
    .box-head h2{margin:0;font-size:18px}
    .box-head .btn-ghost{font-size:18px}
    .box-body{padding:20px;overflow:auto}
    .tiles{display:grid;grid-template-columns:repeat(5,1fr);gap:12px}
    .tile{aspect-ratio:1.4;font-size:20px}
    .tile:disabled{opacity:.35;cursor:default}
    .choices{display:flex;flex-direction:column;gap:10px}
    .choices .btn-ghost{height:auto;padding:14px;text-align:left}
    .theory{font-size:15px;line-height:1.7;max-width:68ch}
    .theory h3{margin:22px 0 8px;font-size:16px;color:var(--primary)}
    .theory h3:first-child{margin-top:0}
    .theory ul{margin:0;padding-left:20px}
    .theory li{margin-bottom:8px}

    :root[data-theme=dark]{color-scheme:dark;--primary:#5FC0CC;--primary-hover:#7DD0DA;--primary-soft:#17343A;--bg-page:#0F171B;--bg-card:#172228;--border:#29383F;--border-strong:#3D5058;--text-main:#DCE7EA;--text-muted:#93A7AE;--success:#4ADE80;--success-bg:#123524;--danger:#F87171;--danger-bg:#3B1C1F;--warning-bg:#3A2C10;--ev-bg:#5C4A0E;--user-hl-bg:#2F4A1C}
    [data-theme=dark] :is(.btn-ghost,.btn-danger-outline,.btn-hint,.btn-flag,.btn-icon-text,.btn-locate-ev,.q-input,.q-select,.q-option,.font-controls,.timer-group,.stat-pill,.mode-toggle,.wb-chip,.q-hint-box){background:var(--bg-card);color:var(--text-main);border-color:var(--border-strong)}
    [data-theme=dark] :is(.q-option.selected,.mode-btn.active,.btn-hint.active){background:var(--primary-soft);color:var(--primary)}
    [data-theme=dark] :is(.btn-primary){color:#08171A}
    [data-theme=dark] .q-group-banner{border-color:var(--border-strong);border-left-color:var(--primary)}
    [data-theme=dark] :is(.feedback-correct,.feedback-wrong){color:var(--text-main);border-color:var(--border-strong)}
    [data-theme=dark] .q-num{color:#08171A}
    [data-theme=dark] .passage-content :is(.ev.active-evidence){color:#FFF}
    [data-theme=dark] .passage-content .ev.ev-seen:not(.active-evidence){background:#3A3214}
    [data-theme=dark] .drawer{background:var(--bg-card)}
    @keyframes evidencePulse{50%{box-shadow:0 0 0 6px rgba(251,146,60,0)}}
  </style>`);

  /* ---------- Sổ từ vựng (trang riêng) ---------- */
  const GROQ_MODEL = 'openai/gpt-oss-20b'; // Groq đổi model thì sửa dòng này
  const FIELDS = [['word', 'Từ'], ['pos', 'Loại từ'], ['level', 'Cấp độ'], ['ipa', 'Phiên âm'], ['meaning', 'Nghĩa']];
  let vocabPage;
  const getWords = () => store.get('words') || [];
  const setWords = (list) => store.set('words', list);
  const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const button = (act, text, extra = '') => `<button type="button" class="btn-ghost" data-act="${act}" ${extra}>${text}</button>`;

  const AI_FIELDS = ['pos', 'level', 'ipa', 'meaning', 'example', 'example2'];
  let editing = -1;
  const openRows = new Set();
  // chỉ cần tra khi còn ô trống hoặc từ đã bị sửa khác với lần tra trước
  const needsLookup = (x) => AI_FIELDS.some((f) => !x[f]) || (!!x.looked && x.looked !== norm(x.word));
  const mark = (text, word) => esc(text).split(esc(word)).join(`<b>${esc(word)}</b>`);

  function showWords(note) {
    if (!vocabPage) {
      vocabPage = Object.assign(document.createElement('main'), { className: 'vocab' });
      document.body.appendChild(vocabPage);
      vocabPage.addEventListener('click', onVocabClick);
      vocabPage.addEventListener('input', (e) => {
        const row = e.target.closest('[data-word]');
        if (!row) return;
        const list = getWords();
        const item = list[row.dataset.word];
        if (e.target.type === 'checkbox') item.picked = e.target.checked;
        else item[e.target.dataset.field] = e.target.value;
        setWords(list);
        const count = $('[data-picked]', vocabPage);
        if (count) count.textContent = list.filter((x) => x.picked).length;
      });
    }
    vocabPage.hidden = false;
    const list = getWords();
    const rows = list.map((x, i) => {
      const labels = [...FIELDS, ['context', 'Câu trong bài đọc'], ['example', 'Ví dụ 1'], ['example2', 'Ví dụ 2']];
      const body = editing === i
        ? `<div class="v-form">${labels.map(([f, label]) => `<label>${label}<input class="q-input" data-field="${f}" value="${esc(x[f] || '')}"></label>`).join('')}</div>`
        : `<div class="v-text"><div><strong>${esc(x.word)}</strong> <span class="v-ipa">${esc(x.ipa || '')}</span>
              ${x.pos ? `<span class="v-tag">${esc(x.pos)}</span>` : ''}${x.level ? `<span class="v-tag solid">${esc(x.level)}</span>` : ''}</div>
            <div>${esc(x.meaning || 'Chưa tra nghĩa')}</div></div>`;
      const examples = [x.context, x.example, x.example2].filter(Boolean);
      return `<div class="v-item" data-word="${i}">
        <input type="checkbox" aria-label="Chọn ${esc(x.word)}" ${x.picked ? 'checked' : ''}>
        ${body}
        <div class="v-actions">${button('say', 'Nghe')}${needsLookup(x) ? button('lookup', 'Tra') : ''}${examples.length ? button('more', 'Ví dụ') : ''}${button('edit', editing === i ? 'Xong' : 'Sửa')}${button('delete', 'Xóa')}</div>
        <ul class="v-more" ${openRows.has(x.word) ? '' : 'hidden'}>${examples.map((t) => `<li>${mark(t, x.word)}</li>`).join('')}</ul></div>`;
    }).join('');
    vocabPage.innerHTML = `<div class="v-head">${button('home', 'Trang chủ')}<h2>Sổ từ vựng</h2>
        ${button('add', 'Thêm từ')}${button('all', 'Tra từ còn trống')}${button('key', 'Khóa Groq')}</div>
      <div class="v-head v-pick">${button('pickall', 'Chọn tất cả')}${button('picknone', 'Bỏ chọn')}<span class="v-note">Đã chọn <b data-picked>${list.filter((x) => x.picked).length}</b>/${list.length}</span>
        <span class="spacer"></span><button type="button" class="btn-primary" data-act="practice">Luyện tập</button></div>
      <p class="v-note" role="status">${esc(note || '')}</p>
      ${rows || '<p>Chưa có từ nào. Bôi đen chữ trong bài đọc rồi bấm "Lưu từ", hoặc bấm "Thêm từ".</p>'}`;
  }

  function askKey() {
    openBox('Khóa Groq', `<p>${store.get('groq-key') ? 'Đã lưu khóa. Dán khóa mới để thay.' : 'Dán khóa API Groq.'} Khóa chỉ lưu trên trình duyệt này.</p>
      <input class="q-input" type="password" autocomplete="off"><p><button type="button" class="btn-primary">Lưu</button></p>`);
    $('.box-body button', overlay).addEventListener('click', () => {
      const key = $('.box-body input', overlay).value.trim();
      if (key) store.set('groq-key', key);
      closeBox();
    });
  }

  // Một lần gọi tra nhiều từ; chỉ điền vào ô còn trống
  async function lookup(words) {
    const key = store.get('groq-key');
    words = words.filter(needsLookup);
    if (!words.length) return showWords('Các từ này đã tra rồi, không gọi thêm.');
    if (!key) return askKey();
    showWords('Đang tra...');
    const payload = words.map((x) => ({ word: x.word, context: x.context || '' }));
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: GROQ_MODEL,
          reasoning_effort: 'low',
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: 'You are an English-Vietnamese learner dictionary. Reply with JSON {"items":[{"word","pos","level","ipa","meaning","example","example2"}]}, one item per input word, same order. pos: part of speech. level: CEFR A1-C2. ipa: British IPA. meaning: short Vietnamese meaning matching the context if given. example and example2: two different short English sentences, each containing the word in exactly the same form as given.' },
            { role: 'user', content: JSON.stringify(payload) }
          ]
        })
      });
      if (!response.ok) {
        throw new Error(response.status === 401 ? 'Khóa Groq không đúng, bấm "Khóa Groq" để nhập lại.' : response.status === 429 ? 'Đã chạm giới hạn lượt gọi, thử lại sau.' : 'Groq báo lỗi ' + response.status);
      }
      const items = JSON.parse((await response.json()).choices[0].message.content).items || [];
      const list = getWords(); // đọc lại để không đè chỗ vừa sửa
      words.forEach((w, i) => {
        const item = items.find((x) => norm(x.word) === norm(w.word)) || items[i];
        const target = list.find((x) => x.word === w.word);
        if (!item || !target) return;
        const changed = target.looked && target.looked !== norm(target.word);
        AI_FIELDS.forEach((f) => { if (changed || !target[f]) target[f] = String(item[f] || ''); });
        target.looked = norm(target.word);
      });
      setWords(list);
      showWords('Đã tra xong.');
    } catch (error) {
      showWords('Không tra được. ' + error.message);
    }
  }

  function onVocabClick(e) {
    const act = e.target.dataset.act;
    if (!act) return;
    const row = e.target.closest('[data-word]');
    const list = getWords();
    const item = row && list[row.dataset.word];
    if (act === 'home') vocabPage.hidden = true;
    if (act === 'back') showWords();
    if (act === 'key') askKey();
    if (act === 'add') {
      const word = (window.prompt('Từ mới:') || '').trim();
      if (word && !list.some((x) => norm(x.word) === norm(word))) setWords([{ word }, ...list]);
      editing = -1;
      showWords();
    }
    if (act === 'delete' && window.confirm(`Xóa "${item.word}"?`)) {
      list.splice(Number(row.dataset.word), 1);
      editing = -1;
      setWords(list);
      showWords();
    }
    if (act === 'more') {
      const more = $('.v-more', row);
      more.hidden = !more.hidden;
      openRows[more.hidden ? 'delete' : 'add'](item.word);
    }
    if (act === 'edit') {
      editing = editing === Number(row.dataset.word) ? -1 : Number(row.dataset.word);
      showWords();
    }
    if (act === 'pickall' || act === 'picknone') {
      list.forEach((x) => { x.picked = act === 'pickall'; });
      setWords(list);
      showWords();
    }
    if (act === 'say' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(item.word), { lang: 'en-GB', rate: 0.9 }));
    }
    if (act === 'lookup') lookup([item]);
    if (act === 'all') lookup(list.filter(needsLookup).slice(0, 15));
    if (act === 'practice') startPractice();
  }

  // Mỗi từ: 1 trắc nghiệm + tối đa 2 đục lỗ; trộn ngẫu nhiên nhưng trắc nghiệm của từ luôn ra trước
  function buildQuiz(list) {
    const usable = list.filter((x) => x.word && x.meaning);
    const pos = (x) => norm(x.pos);
    const queues = usable.filter((x) => x.picked).map((x) => {
      const rest = shuffle(list.filter((o) => o.word && norm(o.word) !== norm(x.word)));
      const near = [...rest.filter((o) => pos(o) === pos(x)), ...rest.filter((o) => pos(o) !== pos(x))].slice(0, 3);
      const bank = shuffle([x.word, ...near.map((o) => o.word)]);
      const pattern = new RegExp(`(^|[^A-Za-z])${x.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z])`, 'gi');
      const blanks = [x.context, x.example, x.example2].filter((s) => s && s.search(pattern) >= 0).slice(0, 2)
        .map((s) => ({ type: 'blank', item: x, bank, text: s.replace(pattern, '$1_____') }));
      const others = shuffle(usable.filter((o) => o !== x && o.meaning !== x.meaning).map((o) => o.meaning)).slice(0, 3);
      return [{ type: 'mcq', item: x, options: shuffle([x.meaning, ...others]) }, ...blanks];
    });
    const quiz = [];
    let left;
    while ((left = queues.filter((q) => q.length)).length) quiz.push(left[Math.floor(Math.random() * left.length)].shift());
    return quiz;
  }

  function speak(word) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(word), { lang: 'en-GB', rate: 0.9 }));
  }

  function startPractice() {
    const list = getWords();
    if (list.filter((x) => x.meaning).length < 4) return showWords('Sổ cần ít nhất 4 từ đã có nghĩa để luyện tập.');
    if (!list.some((x) => x.picked && x.meaning)) return showWords('Hãy tích ít nhất một từ đã có nghĩa.');
    const quiz = buildQuiz(list);
    let index = 0;
    let score = 0;
    const next = () => {
      const q = quiz[index];
      if (!q) {
        vocabPage.innerHTML = `<div class="quiz done"><p class="q-kind">Hoàn thành</p><div class="q-score">${score}/${quiz.length}</div>
          <p class="v-note">câu đúng</p><div class="q-foot">${button('back', 'Về sổ từ')}<button type="button" class="btn-primary" data-act="practice">Luyện lại</button></div></div>`;
        return;
      }
      const mcq = q.type === 'mcq';
      const listen = '<button type="button" class="btn-ghost q-say">Nghe</button>';
      vocabPage.innerHTML = `<div class="quiz">
        <div class="q-top"><span>Câu ${index + 1}/${quiz.length}</span><span>Đúng ${score}</span></div>
        <div class="q-progress"><i style="width:${(index / quiz.length) * 100}%"></i></div>
        <p class="q-kind">${mcq ? 'Chọn nghĩa đúng' : 'Điền từ còn thiếu'}</p>
        ${mcq ? `<div class="q-word"><h2>${esc(q.item.word)}</h2>${listen}</div><p class="v-ipa">${esc(q.item.ipa || '')}</p>
            <div class="q-choices">${q.options.map((o, i) => `<button type="button" data-answer="${esc(o)}"><b>${'ABCD'[i]}</b>${esc(o)}</button>`).join('')}</div>`
          : `<p class="q-sentence">${esc(q.text).replace(/_____/g, '<span class="q-gap"></span>')}</p>
            <div class="v-bank">${q.bank.map((w) => `<span class="wb-chip">${esc(w)}</span>`).join('')}</div>
            <div class="q-type"><input class="q-input" placeholder="Gõ từ vào đây" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="btn-primary" data-check>Kiểm tra</button></div>`}
        <div class="quiz-result"></div>
        <div class="q-foot">${button('back', 'Dừng')}<button type="button" class="btn-primary" data-next hidden>Tiếp</button></div></div>`;

      // câu đục lỗ chỉ cho nghe sau khi trả lời, để không lộ đáp án
      const bindSay = () => $('.q-say', vocabPage).addEventListener('click', () => speak(q.item.word));
      if (mcq) { bindSay(); speak(q.item.word); }

      let done = false;
      const finish = (ok, chosen) => {
        if (done) return;
        done = true;
        if (ok) score++;
        $$('[data-answer], [data-check], .quiz input', vocabPage).forEach((x) => { x.disabled = true; });
        $$('[data-answer]', vocabPage).forEach((b) => {
          if (b.dataset.answer === q.item.meaning) b.classList.add('right');
          else if (b === chosen) b.classList.add('wrong');
        });
        $('.quiz-result', vocabPage).innerHTML = `<div class="q-feedback ${ok ? 'feedback-correct' : 'feedback-wrong'}">
          <strong>${ok ? 'Chính xác' : 'Chưa đúng'}</strong>
          ${mcq ? '' : `<div class="q-word"><span><b>${esc(q.item.word)}</b> ${esc(q.item.ipa || '')}<br>${esc(q.item.meaning)}</span>${listen}</div>`}</div>`;
        if (!mcq) { bindSay(); speak(q.item.word); }
        const go = $('[data-next]', vocabPage);
        go.hidden = false;
        go.focus();
      };
      $('[data-next]', vocabPage).addEventListener('click', () => { index++; next(); });
      $$('[data-answer]', vocabPage).forEach((b) => b.addEventListener('click', () => finish(b.dataset.answer === q.item.meaning, b)));
      const input = $('.quiz input', vocabPage);
      if (!input) return;
      const check = () => { if (norm(input.value)) finish(norm(input.value) === norm(q.item.word)); };
      $('[data-check]', vocabPage).addEventListener('click', check);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); check(); } });
      input.focus();
    };
    next();
  }

  document.head.insertAdjacentHTML('beforeend', `<style>
    .v-pick .btn-primary{height:auto;min-height:46px;padding:10px 40px;font-size:16px;border-radius:999px}
    .vocab .quiz{max-width:720px;margin-top:4vh;padding:32px;border-radius:24px}
    .q-top{display:flex;justify-content:space-between;color:var(--text-muted);font-weight:600}
    .q-progress{height:8px;margin:10px 0 24px;border-radius:99px;background:var(--primary-soft);overflow:hidden}
    .q-progress i{display:block;height:100%;background:var(--primary)}
    .q-kind{margin:0 0 8px;text-align:center;color:var(--text-muted);font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.08em}
    .q-word{display:flex;align-items:center;justify-content:center;gap:14px}
    .q-word h2{margin:0;font-size:clamp(30px,7vw,42px);color:var(--primary)}
    .quiz>.v-ipa{text-align:center;margin:4px 0 22px}
    .vocab .q-say{border-radius:999px;padding:6px 18px}
    .q-choices{display:grid;grid-template-columns:1fr 1fr;gap:12px}
    .q-choices button{display:flex;align-items:center;gap:12px;min-height:68px;padding:12px 16px;text-align:left;font-size:16px;color:var(--text-main);background:var(--bg-card);border:2px solid var(--border);border-radius:16px;cursor:pointer}
    .q-choices button:not(:disabled):hover{border-color:var(--primary);background:var(--primary-soft)}
    .q-choices b{flex-shrink:0;width:30px;height:30px;display:grid;place-items:center;border-radius:50%;background:var(--primary-soft);color:var(--primary)}
    .q-choices .right{border-color:var(--success);background:var(--success-bg)}
    .q-choices .wrong{border-color:var(--danger);background:var(--danger-bg)}
    .q-sentence{font-size:20px;line-height:1.9;text-align:center}
    .q-gap{display:inline-block;width:110px;border-bottom:3px solid var(--primary)}
    .quiz .v-bank{justify-content:center;margin:18px 0}
    .quiz .wb-chip{font-size:16px;padding:8px 16px;border-radius:999px}
    .q-type{display:flex;gap:10px}
    .vocab .q-type .q-input{flex:1;max-width:none;min-width:0;height:50px;font-size:18px;text-align:center}
    .quiz .q-feedback{font-size:16px;text-align:center}
    .q-foot{display:flex;justify-content:space-between;gap:12px;margin-top:22px}
    .vocab .q-foot button{min-height:46px;padding:8px 30px}
    .quiz.done{text-align:center}
    .q-score{font-size:64px;font-weight:700;color:var(--primary)}
    @media (max-width:600px){.vocab .quiz{padding:18px;margin-top:0}.q-choices{grid-template-columns:1fr}}
  </style>`);

  document.head.insertAdjacentHTML('beforeend', `<style>
    .vocab{position:fixed;inset:0;z-index:75;overflow:auto;background:var(--bg-page);padding:16px}
    .vocab>*{max-width:1100px;margin-left:auto;margin-right:auto}
    .vocab .btn-ghost,.vocab .btn-primary{min-height:34px;height:auto;padding:6px 12px}
    .v-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
    .v-head h2{margin:0;flex:1;font-size:20px}
    .v-note{color:var(--text-muted)}
    .v-item{background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius);padding:8px;margin-bottom:8px}
    .v-row{display:grid;grid-template-columns:1.3fr .7fr .5fr 1fr 2fr auto;gap:6px;align-items:center}
    .vocab .v-item .q-input{max-width:none;min-width:0}
    .v-actions{display:flex;gap:4px}
    .v-more{display:grid;gap:4px;margin-top:8px}
    .quiz{max-width:560px;margin-top:8vh}
    .quiz .choices{margin-bottom:12px}
    @media (max-width:900px){.v-row{grid-template-columns:1fr 1fr}.v-row input:nth-child(5),.v-actions{grid-column:1/-1}}
  </style>`);

  document.head.insertAdjacentHTML('beforeend', `<style>
    :root:not([data-theme=dark]){--primary:#1D7A4C;--primary-hover:#145C38;--primary-soft:#E6F5EC;--bg-page:#F2F8F3;--border:#DAE9DF;--border-strong:#BDD8C7;--text-main:#162A1F;--text-muted:#587063}
    :root[data-theme=dark]{--primary:#5FD08F;--primary-hover:#82DDA9;--primary-soft:#173527;--bg-page:#0D1610;--bg-card:#152119;--border:#25382C;--border-strong:#375042;--text-main:#DDECE2;--text-muted:#91AC9B}
    .q-group-banner{border-color:var(--border)}
    .q-input:focus,.q-select:focus{box-shadow:0 0 0 3px rgba(45,158,99,.25)}
    .home{background:radial-gradient(circle at 50% 0,var(--primary-soft),var(--bg-page) 70%)}
    .home h1{border:0}
    .home-btn{border-radius:999px;box-shadow:var(--shadow-sm)}
    .box-head{background:var(--primary-soft);border-radius:16px 16px 0 0}
    .vocab>*{max-width:920px}
    .v-pick{margin-top:14px;padding:8px 12px;background:var(--primary-soft);border-radius:12px}
    .v-pick .v-note{margin:0}
    .v-item{display:grid;grid-template-columns:auto 1fr auto;gap:10px 14px;align-items:center;padding:14px 16px;border-radius:14px;box-shadow:var(--shadow-sm)}
    .v-item>input{width:18px;height:18px;accent-color:var(--primary)}
    .v-item:has(>input:checked){border-color:var(--primary)}
    .v-text{line-height:1.7;min-width:0}
    .v-text strong{font-size:18px;color:var(--primary);margin-right:6px}
    .v-ipa{color:var(--text-muted);margin-right:8px}
    .v-tag{display:inline-block;font-size:12px;padding:0 8px;margin-right:4px;border-radius:999px;background:var(--primary-soft);color:var(--primary)}
    .v-tag.solid{background:var(--primary);color:var(--bg-card);font-weight:700}
    .v-actions{flex-wrap:wrap;justify-content:flex-end}
    .vocab .v-actions .btn-ghost{font-size:12px;min-height:30px;padding:4px 9px;border-radius:999px}
    .v-more{grid-column:2/-1;margin:0;padding:10px 12px 10px 28px;background:var(--bg-page);border-radius:10px;line-height:1.6}
    .v-more b{color:var(--primary)}
    .v-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;font-size:12px;color:var(--text-muted)}
    .v-form label:nth-child(n+5){grid-column:1/-1}
    .v-bank{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
    .quiz{background:var(--bg-card);border:1px solid var(--border);border-radius:16px;padding:24px;box-shadow:var(--shadow-sm);line-height:1.6}
    .quiz>.btn-ghost{display:inline-block}
    @media (max-width:900px){.v-item{grid-template-columns:auto 1fr}.v-actions{grid-column:1/-1}}
  </style>`);

  /* ---------- Khởi động ---------- */
  function init() {
    if (!DATA.length) {
      el['passage-title'].textContent = 'Không tìm thấy dữ liệu';
      el['passage-content'].innerHTML = '<p>Hãy kiểm tra file <code>units.js</code> nằm cùng thư mục với <code>index.html</code>.</p>';
      el['questions-container'].innerHTML = '';
      return;
    }
    buildLayout();
    fillUnitSelect();
    bindEvents();
    initResizer();
    setFont(fontSize);
    setSplit(split);
    buildHome();
    loadUnit(DATA[0].id);
    setInterval(tick, 1000);
  }

  init();
})();
