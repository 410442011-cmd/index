/* 靈感方塊｜成績紀錄：讀取在「遊戲區」玩出來的真實成績（存在這台瀏覽器的 localStorage：linganResults）。
   尚未連接資料庫，所以成績是跟著「這台裝置的瀏覽器」，不是跟著會員帳號。 */
(function () {
  'use strict';
  const cards = document.getElementById('game-cards'), trend = document.getElementById('trend-grid');
  if (!cards || !trend) return;
  const KEY = 'linganResults', LAST = 'linganLastResult';
  const GAMES = [
    { k: 'lv1', icon: '🔢', name: '數字方塊' }, { k: 'lv2', icon: '🔍', name: '數字尋寶' }, { k: 'lv3', icon: '🎨', name: '色彩挑戰' },
    { k: 'lv4', icon: '⚡', name: '數字反應' }, { k: 'lv5', icon: '🔤', name: '色字挑戰' }
  ];
  const pad = (n) => String(n).padStart(2, '0');
  const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  const $ = (id) => document.getElementById(id);

  function load() {
    try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter((r) => r && r.level && isFinite(r.avg) && r.at) : []; }
    catch (e) { return []; }
  }

  // ---------- 折線圖（最近 7 次；不足 7 次就畫現有的） ----------
  function chart(id, vals, times) {
    const n = vals.length, W = 560, H = 210, top = 46, bot = 150;
    let lo = Math.min(...vals) - 15, hi = Math.max(...vals) + 15; if (hi - lo < 40) { lo -= 20; hi += 20; }
    const X = (i) => (i + 0.5) / n * W, Y = (v) => bot - (v - lo) / (hi - lo) * (bot - top);
    const pts = vals.map((v, i) => [X(i), Y(v)]);
    const grid = [top, (top + bot) / 2, bot, bot + 30].map((y) => '<line x1="0" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="#f1e6ee" stroke-width="2"/>').join('');
    const area = n > 1 ? '<path d="M' + pts[0][0].toFixed(1) + ' ' + (bot + 30) + ' ' + pts.map((p) => 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ') + ' L' + pts[n - 1][0].toFixed(1) + ' ' + (bot + 30) + ' Z" fill="url(#rtFill-' + id + ')"/>' : '';
    const line = n > 1 ? '<polyline points="' + pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '" fill="none" stroke="#df83ad" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' : '';
    const dots = pts.map((p, i) => '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (i === n - 1 ? 8 : 6) + '" fill="' + (i === n - 1 ? '#df83ad' : '#fff') + '" stroke="#df83ad" stroke-width="4"/>').join('');
    const nums = pts.map((p, i) => '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] - 16).toFixed(1) + '" text-anchor="middle" font-size="15" font-weight="800" fill="' + (i === n - 1 ? '#c2467f' : '#7a6485') + '">' + Math.round(vals[i]) + '</text>').join('');
    const svg = '<svg class="rt-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="最近 ' + n + ' 次反應時間，最近一次 ' + Math.round(vals[n - 1]) + ' 毫秒">'
      + '<defs><linearGradient id="rtFill-' + id + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#e88ab2" stop-opacity=".25"/><stop offset="100%" stop-color="#e88ab2" stop-opacity="0"/></linearGradient></defs>'
      + grid + area + line + dots + nums + '</svg>';
    const labels = '<div class="rt-labels" style="grid-template-columns:repeat(' + n + ',1fr)" aria-label="挑戰時間">'
      + times.map((d) => '<span><b>' + pad(d.getMonth() + 1) + '/' + pad(d.getDate()) + '</b>' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + '</span>').join('') + '</div>';
    return svg + labels;
  }

  function foot(runs) {
    if (!runs.length) return '還沒挑戰過，去玩玩看吧 🌱';
    if (runs.length === 1) return '第一次挑戰完成！評級：' + (runs[0].rating || '—') + ' ✨';
    return runs[runs.length - 1].avg < runs[runs.length - 2].avg ? '比上一次更快了！✨' : '再接再厲，繼續加油！🌷';
  }

  function render() {
    const all = load();
    // 上方三個數字
    $('stat-best').innerHTML = all.length ? Math.round(Math.min(...all.map((r) => r.best || r.avg))) + '<em>ms</em>' : '—';
    $('stat-count').innerHTML = all.length + '<em>次</em>';

    cards.replaceChildren(); trend.replaceChildren();
    GAMES.forEach((g) => {
      const runs = all.filter((r) => r.level === g.k);
      const avg = runs.length ? Math.round(mean(runs.map((r) => r.avg))) + ' ms' : '—';
      const best = runs.length ? Math.round(Math.min(...runs.map((r) => r.best || r.avg))) + ' ms' : '—';
      const card = document.createElement('article'); card.className = 'game-record-card';
      card.innerHTML = '<div class="game-record-top"><span class="game-record-icon">' + g.icon + '</span><div><h3>' + g.name + '</h3><small>已挑戰 ' + runs.length + ' 次</small></div></div>'
        + '<div class="game-record-metric"><span>平均反應時間</span><strong>' + avg + '</strong></div>'
        + '<div class="game-record-metric"><span>最快反應時間</span><strong>' + best + '</strong></div>'
        + '<div class="game-record-foot">' + foot(runs) + '</div>';
      cards.append(card);

      const last = runs.slice(-7);
      const panel = document.createElement('article'); panel.className = 'records-panel rt-card';
      const head = '<div class="rt-head"><span class="rt-icon" aria-hidden="true">' + g.icon + '</span><div class="rt-title"><b>' + g.name + '</b><small>最近 ' + (last.length || 7) + ' 次反應時間</small></div></div>';
      if (!last.length) panel.innerHTML = head + '<p class="rt-empty">還沒有成績。去<a href="games.html">遊戲區</a>玩一場，這裡就會畫出你的進步曲線。</p>';
      else panel.innerHTML = head + chart(g.k, last.map((r) => r.avg), last.map((r) => new Date(r.at))) + '<div class="rt-legend"><i></i> 反應時間（毫秒，每次挑戰的平均）　<span>下方為挑戰時間</span></div>';
      trend.append(panel);
    });
  }

  // ---------- 測試工具：載入示範成績／清除 ----------
  const FAST = { lv1: 1144, lv2: 1100, lv3: 725, lv4: 2150, lv5: 1100 };
  const rate = (k, v) => v <= FAST[k] ? '超快' : v <= FAST[k] * 1.4 ? '很快' : v <= FAST[k] * 2 ? '穩定' : '持續進步';
  function demo() {
    const base = { lv1: [1180, 1120, 1090, 1010, 960, 900, 870, 820], lv2: [1500, 1420, 1380, 1290, 1240, 1170, 1120, 1060], lv3: [880, 850, 820, 790, 740, 700, 680, 640], lv4: [2500, 2380, 2300, 2200, 2120, 2040, 1960, 1900], lv5: [1480, 1420, 1360, 1290, 1210, 1150, 1090, 1030] };
    const count = { lv1: 54, lv2: 24, lv3: 20, lv4: 20, lv5: 20 };
    const out = []; const now = Date.now();
    GAMES.forEach((g, gi) => base[g.k].forEach((avg, i, a) => {
      const d = new Date(now - (a.length - i) * 3 * 86400000 - gi * 3600000); d.setHours(9 + ((i * 3 + gi * 2) % 11), (i * 17 + gi * 9) % 60);
      out.push({ level: g.k, name: g.name, stages: null, count: count[g.k], avg, best: Math.round(avg * (0.55 + 0.03 * ((i + gi) % 4))), total: avg * count[g.k], rating: rate(g.k, avg), at: d.toISOString() });
    }));
    out.sort((x, y) => x.at < y.at ? -1 : 1);
    const last = {}; out.forEach((r) => { last[r.level] = r; });
    try { localStorage.setItem(KEY, JSON.stringify(out)); localStorage.setItem(LAST, JSON.stringify(last)); } catch (e) { alert('這個瀏覽器不允許儲存成績。'); }
    render();
  }
  $('demo-load')?.addEventListener('click', () => { if (!load().length || confirm('這會覆蓋目前已經玩出來的成績，確定嗎？')) demo(); });
  $('demo-clear')?.addEventListener('click', () => { if (confirm('要清除這台裝置上的所有成績嗎？')) { try { localStorage.removeItem(KEY); localStorage.removeItem(LAST); } catch (e) {} render(); } });
  render();
})();
