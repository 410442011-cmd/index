/* 靈感方塊｜遊戲區：五個關卡的實際玩法
   規則：每一題都要按「正確」的答案才會進入下一題；成績一律以「反應時間（毫秒）」計算。
   結果會存在這台瀏覽器的 localStorage（linganResults、linganLastResult），尚未連接資料庫。 */
(function () {
  'use strict';
  const screenEl = document.getElementById('game-screen');
  if (!screenEl) return;

  // ===== 可以自行調整的設定 =====
  const CONFIG = {
    questions: 20,              // 色彩挑戰、數字反應、色字挑戰的題數（第 1–10 題一般題，第 11–20 題加難）
    countdownStepMs: 700,       // 開始前倒數 3、2、1 每一步的長度
    nextQuestionDelayMs: 280,   // 答對後，到下一題出現之間的停頓
    // 「超快」的平均反應時間門檻（毫秒）。很快 = ×1.4，穩定 = ×2，更慢 = 持續進步。
    fast: { lv1: { 2: 500, 3: 800, 4: 1100, 5: 1400 }, lv2: 1100, lv3: [600, 850], lv4: [1500, 2800], lv5: [900, 1300] }   // 有兩個數字的，分別是前 10 題與後 10 題
  };
  const NAMES = { lv1: '數字方塊', lv2: '數字尋寶', lv3: '色彩挑戰', lv4: '數字反應', lv5: '色字挑戰' };

  const $ = (id) => document.getElementById(id);
  const actions = $('screen-actions');
  const stage = $('game-stage'), hudProgress = $('hud-progress'), hudLast = $('hud-last'), hudAvg = $('hud-avg');
  let run = null;
  const timers = [];

  // ===== 小工具 =====
  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  const clearTimers = () => timers.splice(0).forEach(clearTimeout);
  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const activeLevel = () => document.querySelector('.level-card.is-active')?.dataset.level || 'lv1';
  const isMember = () => { try { return sessionStorage.getItem('linganRole') === 'member'; } catch (e) { return false; } };
  const fmt = (ms) => Math.round(ms) + ' ms';

  // ===== 狀態列 =====
  function updateHud(lastMs) {
    const done = run ? run.times.length : 0, total = run ? run.total : 0;
    hudProgress.textContent = done + ' / ' + total;
    if (lastMs !== undefined) hudLast.textContent = fmt(lastMs);
    if (!done) { hudLast.textContent = '—'; hudAvg.textContent = '—'; return; }
    hudAvg.textContent = fmt(run.times.reduce((s, t) => s + t, 0) / done);
  }

  // ===== 流程：倒數 → 開始 → 結束 =====
  // 開始遊戲後，把遊戲畫面捲到視窗正中間（扣掉固定在上方的導覽列）。
  // 遊戲內容是倒數後才長出來，所以開始後 8 秒內盤面變高時會再校正置中；使用者自己滑動時就不再干擾。
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let recenterUntil = 0;
  function centerOnGame(behavior) {
    const header = document.querySelector('.site-header');
    const hh = header ? header.getBoundingClientRect().height : 0;
    const avail = window.innerHeight - hh;
    const sec = screenEl.getBoundingClientRect();
    const st = stage.getBoundingClientRect();
    const target = (sec.height <= avail - 16 || !st.height) ? sec : st;   // 整區放得下就置中整區，否則置中遊戲盤面
    const top = target.height <= avail - 16
      ? target.top + window.scrollY - hh - (avail - target.height) / 2
      : target.top + window.scrollY - hh - 12;
    window.scrollTo({ top: Math.max(0, top), behavior: behavior || (reduceMotion ? 'auto' : 'smooth') });
  }
  if (window.ResizeObserver) new ResizeObserver(() => { if (Date.now() < recenterUntil) centerOnGame('auto'); }).observe(stage);
  ['wheel', 'touchstart', 'keydown'].forEach((ev) => window.addEventListener(ev, () => { recenterUntil = 0; }, { passive: true }));
  function showScreen() { screenEl.hidden = false; recenterUntil = Date.now() + 8000; centerOnGame(); }
  function hideScreen() { screenEl.hidden = true; }
  function cancelRun() { clearTimers(); run = null; stage.replaceChildren(); }

  const STAGES = [2, 3, 4, 5];   // 數字方塊：依序挑戰 2×2 → 3×3 → 4×4 → 5×5
  const TOTALS = { lv1: STAGES.reduce((s, n) => s + n * n, 0), lv2: 24 };

  function startRun(level) {
    cancelRun();
    const total = TOTALS[level] || CONFIG.questions;
    if (actions) actions.hidden = true;          // 「再玩一次／返回關卡」只在結果畫面才顯示
    run = { level, total, times: [], errors: 0, t0: 0, finished: false, stage: 0, stageTimes: STAGES.map(() => []) };
    $('screen-title').textContent = NAMES[level] + '｜遊戲中';
    $('screen-level').textContent = 'LV.' + level.slice(2);
    updateHud();
    showScreen();
    const count = el('div', 'g-count', '3'); count.setAttribute('role', 'status');
    stage.replaceChildren(count);
    [2, 1].forEach((n, i) => later(() => { count.textContent = String(n); }, CONFIG.countdownStepMs * (i + 1)));
    later(() => { count.textContent = '開始！'; }, CONFIG.countdownStepMs * 3);
    later(begin, CONFIG.countdownStepMs * 3 + 450);
  }

  function begin() {
    if (!run) return;
    ({ lv1: buildGrid, lv2: buildRing, lv3: buildColor, lv4: buildMath, lv5: buildStroop })[run.level]();
  }

  // 答對一次：記下反應時間。sequential = true 代表「依序點擊」類型，下一次從這一刻重新計時。
  function correct(sequential) {
    const now = performance.now(), ms = now - run.t0;
    run.times.push(ms);
    if (sequential) run.t0 = now;
    updateHud(ms);
    return ms;
  }
  function wrong(node) {
    run.errors++;
    node.classList.remove('shake'); void node.offsetWidth; node.classList.add('shake');
  }

  // ===== LV1 數字方塊：2×2 → 3×3 → 4×4 → 5×5，每個尺寸都從 1 依序點到最後 =====
  function buildGrid() { run.stage = 0; showStage(); }
  function showStage() {
    const n = STAGES[run.stage], total = n * n;
    const widths = { 2: 300, 3: 390, 4: 450, 5: 510 };
    const grid = el('div', 'g-grid g-grid-' + n); grid.style.setProperty('--n', n); grid.style.setProperty('--w', widths[n] + 'px');
    const hint = el('p', 'g-hint'); let next = 1;
    const label = () => '第 ' + (run.stage + 1) + ' / ' + STAGES.length + ' 階段（' + n + '×' + n + '）　下一個：' + next;
    hint.textContent = label();
    shuffle(Array.from({ length: total }, (_, i) => i + 1)).forEach((v) => {
      const b = el('button', 'g-tile', String(v)); b.type = 'button'; b.dataset.c = String((v - 1) % 8); b.setAttribute('aria-label', '數字 ' + v);
      b.addEventListener('click', () => {
        if (!run || b.disabled) return;
        if (v !== next) return wrong(b);
        run.stageTimes[run.stage].push(correct(true)); b.disabled = true; b.classList.add('is-done'); next++;
        if (next <= total) { hint.textContent = label(); return; }
        if (run.stage < STAGES.length - 1) {          // 這個尺寸完成 → 短暫提示後換下一個尺寸
          const m = STAGES[run.stage + 1];
          const msg = el('div', 'g-stage-clear'); msg.append(el('b', '', '✅ ' + n + '×' + n + ' 完成！'), el('span', '', '接下來是 ' + m + '×' + m));
          stage.replaceChildren(msg); run.stage++;
          later(showStage, 1500);
        } else finish();
      });
      grid.append(b);
    });
    stage.replaceChildren(hint, grid);
    run.t0 = performance.now();
  }

  // ===== LV2 數字尋寶：內圈 1～8 → 全部按完後外面多一圈 9～24，按到 24 即過關 =====
  function buildRing() {
    const ring = el('div', 'g-ring');
    ring.append(el('i', 'g-track g-track-out'), el('i', 'g-track g-track-in'));
    const center = el('div', 'g-ring-hint');
    const setHint = (n) => center.replaceChildren(el('small', '', '請找'), el('b', '', String(n)));
    setHint(1); ring.append(center);
    let next = 1;
    const place = (v, k, count, radius, cls) => {
      const ang = (k / count) * Math.PI * 2 - Math.PI / 2;
      const b = el('button', 'g-ball ' + cls, String(v)); b.type = 'button'; b.dataset.c = String((v - 1) % 8); b.setAttribute('aria-label', '數字 ' + v);
      b.style.left = (50 + radius * Math.cos(ang)) + '%'; b.style.top = (50 + radius * Math.sin(ang)) + '%';
      b.addEventListener('click', () => {
        if (!run || b.disabled) return;
        if (v !== next) return wrong(b);
        correct(true); b.disabled = true; b.classList.add('is-done'); next++;
        if (next > 24) return finish();
        if (next === 9) {                              // 1～8 按完：外面多出一圈 9～24
          ring.classList.add('has-outer');
          shuffle(Array.from({ length: 16 }, (_, i) => i + 9)).forEach((n, i) => ring.append(place(n, i, 16, 40, 'out')));
          setHint(9);
          run.t0 = performance.now();
        } else setHint(next);
      });
      return b;
    };
    shuffle([1, 2, 3, 4, 5, 6, 7, 8]).forEach((v, i) => ring.append(place(v, i, 8, 22, 'in')));
    stage.replaceChildren(ring);
    run.t0 = performance.now();
  }

  // ===== 共用：一題一題出現，要按對才會下一題 =====
  function askNext(makeQuestion, introText) {
    if (!run) return;
    if (run.times.length >= run.total) return finish();
    if (introText && run.times.length === 10 && !run.introShown) {   // 第 11 題前，先說明新規則（這段時間不計分）
      run.introShown = true;
      const msg = el('div', 'g-stage-clear'); msg.append(el('b', '', '第 11 題起，規則改變了！'), el('span', '', introText));
      stage.replaceChildren(msg);
      later(() => askNext(makeQuestion, introText), 2400);
      return;
    }
    const q = makeQuestion(run.times.length >= 10 ? 2 : 1);   // 回傳 { nodes:[...], buttons:[...], isCorrect(btn) }
    stage.replaceChildren(...q.nodes);
    run.t0 = performance.now();
    q.buttons.forEach((b) => b.addEventListener('click', () => {
      if (!run || run.locked) return;
      if (!q.isCorrect(b)) return wrong(b);
      run.locked = true; correct(false); b.classList.add('is-right');
      later(() => { run.locked = false; askNext(makeQuestion, introText); }, CONFIG.nextQuestionDelayMs);
    }));
  }

  // ===== LV3 色彩挑戰：1–10 題選相同顏色；11–20 題「反向題」，選出「不是」該顏色的按鈕 =====
  const COLORS = [{ name: '紅', css: '#f0525f' }, { name: '綠', css: '#4fd3a0' }, { name: '黃', css: '#f7c640' }, { name: '藍', css: '#5aaaf5' }];
  function buildColor() {
    let last = null;
    askNext((phase) => {
      const target = pick(COLORS.filter((c) => c !== last)); last = target;
      const prompt = el('div', 'g-prompt tan'); prompt.append(el('i', 'g-drop'));      // 小水滴固定是灰色，不透露答案
      let opts, correctName;
      if (phase === 1) {
        prompt.append(target.name + '色');
        opts = shuffle([target, ...shuffle(COLORS.filter((c) => c !== target)).slice(0, 2)]);
        correctName = target.name;
      } else {                                                                          // 反向題：兩顆是題目的顏色，只有一顆不一樣，要選那一顆
        prompt.classList.add('long'); prompt.append('請選出', el('em', 'g-not', '不是'), target.name + '色的按鈕');
        const other = pick(COLORS.filter((c) => c !== target));
        opts = shuffle([target, target, other]); correctName = other.name;
      }
      const row = el('div', 'g-choices');
      const buttons = opts.map((c) => { const b = el('button', 'g-choice color'); b.type = 'button'; b.style.setProperty('--c', c.css); b.setAttribute('aria-label', c.name + '色'); b.dataset.name = c.name; row.append(b); return b; });
      return { nodes: [prompt, row], buttons, isCorrect: (b) => b.dataset.name === correctName };
    }, '請選出「不是」題目顏色的按鈕！（兩顆顏色一樣，選那顆不一樣的）');
  }

  // ===== LV4 數字反應：1–10 題一步加減；11–20 題連續加減（例如 3 + 4 − 2） =====
  function buildMath() {
    let lastText = '';
    askNext((phase) => {
      let ans, text;
      do {
        if (phase === 1) {
          if (Math.random() < 0.6) { const a = rnd(1, 9), b = rnd(1, 9); ans = a + b; text = a + ' + ' + b + ' = ?'; }
          else { const a = rnd(5, 18), b = rnd(1, Math.min(9, a - 1)); ans = a - b; text = a + ' − ' + b + ' = ?'; }
        } else {
          const a = rnd(4, 15), b = rnd(1, 9), c = rnd(1, 9), o1 = pick(['+', '−']), o2 = pick(['+', '−']);
          const r1 = o1 === '+' ? a + b : a - b; ans = o2 === '+' ? r1 + c : r1 - c;
          text = a + ' ' + o1 + ' ' + b + ' ' + o2 + ' ' + c + ' = ?';
          if (r1 < 0 || ans < 0 || ans > 25) ans = -1;                 // 中間或答案不要出現負數／太大，重抽
        }
      } while (ans < 0 || text === lastText);
      lastText = text;
      const set = new Set([ans]); while (set.size < 3) { const v = ans + pick([-3, -2, -1, 1, 2, 3]); if (v >= 0) set.add(v); }
      const prompt = el('div', 'g-prompt tan' + (phase === 2 ? ' long' : ''), text); const row = el('div', 'g-choices');
      const buttons = shuffle([...set]).map((v) => { const x = el('button', 'g-choice num', String(v)); x.type = 'button'; x.dataset.v = String(v); row.append(x); return x; });
      return { nodes: [prompt, row], buttons, isCorrect: (x) => Number(x.dataset.v) === ans };
    }, '變成連續加減，要連算兩步，例如 3 + 4 − 2 = ?');
  }

  // ===== LV5 色字挑戰（史楚普效應）：1–10 題選「字體顏色」相符；11–20 題字義與顏色不同，要選「字的顏色」 =====
  const INKS = [{ name: '紅', css: '#d93642' }, { name: '綠', css: '#2f9e57' }, { name: '藍', css: '#2f7fd6' }, { name: '橘', css: '#e5821c' }];
  function buildStroop() {
    let last = null;
    askNext((phase) => {
      const T = pick(INKS.filter((c) => c !== last)); last = T;
      const row = el('div', 'g-choices');
      if (phase === 1) {
        const [x, y, z] = shuffle(INKS.filter((c) => c !== T));
        const options = shuffle([
          { word: x.name, ink: T, ok: true },        // 正確：字體是題目的顏色，但字義是別的顏色
          { word: T.name, ink: y, ok: false },       // 干擾：字義和題目一樣，但字體不是那個顏色
          { word: z.name, ink: x, ok: false }
        ]);
        const prompt = el('div', 'g-prompt lav', T.name + '色');
        const buttons = options.map((o) => { const b = el('button', 'g-choice stroop', o.word); b.type = 'button'; b.style.color = o.ink.css; b.dataset.ok = o.ok ? '1' : '0'; b.setAttribute('aria-label', o.word + '字，' + o.ink.name + '色字體'); row.append(b); return b; });
        return { nodes: [prompt, row, el('p', 'g-hint', '看「字的顏色」，不要被字的意思騙了喔！')], buttons, isCorrect: (b) => b.dataset.ok === '1' };
      }
      // 第 11–20 題：題目是一個字，例如「紅」字印成綠色；要選「字的顏色」（綠），不是字義（紅）
      const W = pick(INKS.filter((c) => c !== T));                          // 字義
      const third = pick(INKS.filter((c) => c !== T && c !== W));
      const prompt = el('div', 'g-prompt lav word'); const ch = el('span', 'g-word', W.name); ch.style.color = T.css; ch.setAttribute('aria-label', W.name + '字，' + T.name + '色字體'); prompt.append(ch);
      const buttons = shuffle([{ c: T, ok: true }, { c: W, ok: false }, { c: third, ok: false }]).map((o) => {
        const b = el('button', 'g-choice stroop2', o.c.name + '色'); b.type = 'button'; b.dataset.ok = o.ok ? '1' : '0'; row.append(b); return b; });
      return { nodes: [prompt, row, el('p', 'g-hint', '請選出「字的顏色」，不是字的意思喔！')], buttons, isCorrect: (b) => b.dataset.ok === '1' };
    }, '字的意思和顏色會不一樣（例如「紅」字印成綠色），請選出「字的顏色」！');
  }

  // ===== 結果 =====
  function rating(level, size, avg) {
    const f = level === 'lv1'
      ? STAGES.reduce((s, n) => s + CONFIG.fast.lv1[n] * n * n, 0) / TOTALS.lv1     // 依各尺寸點擊數加權
      : [].concat(CONFIG.fast[level]).reduce((s, x, _, a) => s + x / a.length, 0);   // 兩段門檻取平均
    if (avg <= f) return ['超快', '太厲害了！反應非常敏捷。'];
    if (avg <= f * 1.4) return ['很快', '反應很棒，繼續保持！'];
    if (avg <= f * 2) return ['穩定', '表現很穩定，多練幾次會更快。'];
    return ['持續進步', '慢慢來，每天進步一點點就很棒！'];
  }
  function saveResult(r) {
    try {
      const all = JSON.parse(localStorage.getItem('linganResults') || '[]'); all.push(r);
      localStorage.setItem('linganResults', JSON.stringify(all.slice(-100)));
      const last = JSON.parse(localStorage.getItem('linganLastResult') || '{}'); last[r.level] = r;
      localStorage.setItem('linganLastResult', JSON.stringify(last));
    } catch (e) { /* 瀏覽器不允許儲存時，只是不保存成績，不影響遊玩 */ }
  }
  function finish() {
    if (!run || run.finished) return;
    run.finished = true;
    const t = run.times, avg = t.reduce((s, x) => s + x, 0) / t.length, best = Math.min(...t), total = t.reduce((s, x) => s + x, 0);
    const [label, msg] = rating(run.level, null, avg);
    const mean = (a) => Math.round(a.reduce((s, x) => s + x, 0) / a.length);
    const stages = run.level === 'lv1' ? run.stageTimes.map(mean) : (t.length > 10 ? [mean(t.slice(0, 10)), mean(t.slice(10))] : null);
    saveResult({ level: run.level, name: NAMES[run.level], stages, count: t.length, avg: Math.round(avg), best: Math.round(best), total: Math.round(total), rating: label, at: new Date().toISOString() });
    const box = el('div', 'g-result');
    box.innerHTML = '<h3>挑戰完成！🎉</h3><div class="g-result-main"><small>平均反應時間</small><strong></strong></div><div class="g-result-row"><div><small>最快一次</small><b class="r-best"></b></div><div><small>全部用時</small><b class="r-total"></b></div><div><small>評級</small><b class="g-rate"></b></div></div><p class="r-msg"></p><div class="g-result-links"></div>';
    box.querySelector('strong').textContent = Math.round(avg) + ' ms';
    box.querySelector('.r-best').textContent = fmt(best);
    box.querySelector('.r-total').textContent = (total / 1000).toFixed(1) + ' 秒';
    box.querySelector('.g-rate').textContent = label;
    box.querySelector('.r-msg').textContent = msg;
    if (stages) {
      const names = run.level === 'lv1' ? STAGES.map((n) => n + '×' + n) : ['第 1–10 題', '第 11–20 題'];
      const row = el('div', 'g-stage-row');
      names.forEach((n, i) => { const c = el('div'); c.append(el('small', '', n), el('b', '', stages[i] + ' ms')); row.append(c); });
      box.insertBefore(row, box.querySelector('.r-msg'));
    }
    const links = box.querySelector('.g-result-links');
    window.linganPaintRanking?.(run.level);       // 先把這次成績放進下方排行
    const rank = el('a', 'btn btn-outline', '看這一關的排行'); rank.href = '#game-ranking';
    rank.addEventListener('click', (e) => {
      const box = $('game-ranking'); if (!box) return;
      e.preventDefault(); box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      box.classList.remove('is-flash'); void box.offsetWidth; box.classList.add('is-flash'); setTimeout(() => box.classList.remove('is-flash'), 2600);
    });
    links.append(rank);
    if (isMember()) { const rec = el('a', 'btn btn-outline', '看成績紀錄'); rec.href = 'records.html'; links.append(rec); }
    else links.append(el('small', 'g-login-hint', '登入會員後，就能查看自己的成績紀錄'));
    stage.replaceChildren(box);
    if (actions) actions.hidden = false;
  }

  // ===== 按鈕與關卡切換 =====
  document.querySelectorAll('.level-card[data-level]').forEach((b) => b.addEventListener('click', () => { cancelRun(); hideScreen(); window.linganPaintRanking?.(activeLevel()); }));
  $('start-game')?.addEventListener('click', () => startRun(activeLevel()));
  $('replay-game')?.addEventListener('click', () => startRun(run ? run.level : activeLevel()));
  $('back-to-level')?.addEventListener('click', () => { cancelRun(); hideScreen(); document.querySelector('.games-heading')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
})();
