(() => {
  'use strict';

  const DEFAULT_BACKEND_URL = 'http://127.0.0.1:8000';
  const LS_BACKEND = 'agentStudio.backendUrl';
  const LS_THEME = 'agentStudio.theme';
  const LS_TASKS = 'agentStudio.tasks';
  const MAX_TASKS = 8;

  const TOOL_LABELS = {
    get_stock_news: 'Retrieved stock news',
    get_historical_stock_prices: 'Retrieved historical prices',
    calculate_stock_movement: 'Calculated price movement',
  };

  const SUGGESTIONS = [
    'Research a stock',
    'Analyze historical price movements',
    'Find news and correlate it with stock prices',
    'Calculate a mathematical expression',
  ];

  const ICONS = {
    logo: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l9 4.9v9.8L12 22l-9-5.3V6.9L12 2z"/><path d="M12 22V12"/><path d="M3 6.9l9 5.1 9-5.1"/></svg>',
    plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
    home: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
    clock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    bookmark: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/></svg>',
    settings: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h0a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    sun: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    external: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14L21 3"/></svg>',
    copy: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    refresh: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/></svg>',
    trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    chevron: '<svg class="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    alert: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
    info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
  };

  const state = {
    mode: document.body.dataset.mode === 'sidepanel' ? 'sidepanel' : 'workspace',
    theme: 'light',
    backendUrl: DEFAULT_BACKEND_URL,
    tasks: [],
    current: null,
    running: false,
    view: 'workspace',
  };

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[char]));
  }

  function prettyJson(value) {
    if (value === undefined) return '';
    try {
      const text = JSON.stringify(value, null, 2);
      return text === undefined ? String(value) : text;
    } catch (_e) {
      return String(value);
    }
  }

  function fmtDate(value) {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function fmtDateTime(value) {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  }

  function fmtMoney(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return '—';
    return '$' + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtPct(value, digits = 2) {
    const n = Number(value);
    if (!Number.isFinite(n)) return '—';
    return `${n >= 0 ? '+' : ''}${n.toFixed(digits)}%`;
  }

  function fmtNum(value, digits = 2) {
    const n = Number(value);
    if (!Number.isFinite(n)) return '—';
    return n.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  function humanizeTool(name) {
    return TOOL_LABELS[name] || `Used ${String(name || 'tool').replace(/_/g, ' ')}`;
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_e) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_e) {
      // Storage is best-effort.
    }
  }

  function loadTasks() {
    const tasks = loadJSON(LS_TASKS, []);
    return Array.isArray(tasks) ? tasks : [];
  }

  function saveTasks() {
    saveJSON(LS_TASKS, state.tasks.slice(0, MAX_TASKS));
  }

  function taskTitle(prompt) {
    const firstLine = String(prompt || '').split('\n')[0].trim();
    return firstLine.length > 64 ? `${firstLine.slice(0, 61)}…` : firstLine || 'Untitled task';
  }

  function inlineMarkdown(text) {
    let s = esc(text);
    s = s.replace(/`([^`\n]+)`/g, '<code>$1</code>');
    s = s.replace(/\$\$([^$\n]+)\$\$/g, '<span class="math-block">$1</span>');
    s = s.replace(/\$([^$\n]+)\$/g, '<span class="math">$1</span>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    return s;
  }

  function renderMarkdown(source) {
    if (!source) return '';
    const lines = String(source).replace(/\r\n/g, '\n').split('\n');
    let html = '';
    let i = 0;
    let inCode = false;
    let codeBuf = [];
    let para = [];

    const flushPara = () => {
      if (para.length) {
        html += `<p>${para.map(inlineMarkdown).join('<br>')}</p>`;
        para = [];
      }
    };

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (/^```/.test(trimmed)) {
        flushPara();
        if (!inCode) {
          inCode = true;
          codeBuf = [];
        } else {
          html += `<pre><code>${esc(codeBuf.join('\n'))}</code></pre>`;
          inCode = false;
          codeBuf = [];
        }
        i += 1;
        continue;
      }
      if (inCode) {
        codeBuf.push(line);
        i += 1;
        continue;
      }
      if (!trimmed) {
        flushPara();
        i += 1;
        continue;
      }

      const heading = trimmed.match(/^(#{1,4})\s+(.*)$/);
      if (heading) {
        flushPara();
        const level = heading[1].length;
        html += `<h${level}>${inlineMarkdown(heading[2])}</h${level}>`;
        i += 1;
        continue;
      }

      if (/^\|.*\|\s*$/.test(trimmed) && i + 1 < lines.length) {
        const next = lines[i + 1].trim();
        if (/^\|?[\s:|-]+\|?\s*$/.test(next) && next.includes('-')) {
          flushPara();
          const rows = [];
          let j = i;
          while (j < lines.length && /^\s*\|.*\|\s*$/.test(lines[j].trim())) {
            rows.push(lines[j].trim());
            j += 1;
          }
          const parseRow = (row) => row.replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());
          const header = rows.length ? parseRow(rows[0]) : [];
          const body = rows.slice(2).map(parseRow);
          html += '<table><thead><tr>' + header.map((cell) => `<th>${inlineMarkdown(cell)}</th>`).join('') + '</tr></thead><tbody>';
          html += body.map((row) => '<tr>' + row.map((cell) => `<td>${inlineMarkdown(cell)}</td>`).join('') + '</tr>').join('');
          html += '</tbody></table>';
          i = j;
          continue;
        }
      }

      if (/^\s*(?:[-*]|\d+\.)\s+/.test(line)) {
        flushPara();
        const ordered = /^\s*\d+\.\s+/.test(line);
        const tag = ordered ? 'ol' : 'ul';
        html += `<${tag}>`;
        while (i < lines.length && /^\s*(?:[-*]|\d+\.)\s+/.test(lines[i])) {
          const item = lines[i].match(/^\s*(?:[-*]|\d+\.)\s+(.*)$/);
          if (item) html += `<li>${inlineMarkdown(item[1])}</li>`;
          i += 1;
        }
        html += `</${tag}>`;
        continue;
      }

      if (/^>\s?/.test(trimmed)) {
        flushPara();
        const quote = [];
        while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
          quote.push(lines[i].trim().replace(/^>\s?/, ''));
          i += 1;
        }
        html += `<blockquote>${quote.map(inlineMarkdown).join('<br>')}</blockquote>`;
        continue;
      }

      if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(trimmed)) {
        flushPara();
        html += '<hr>';
        i += 1;
        continue;
      }

      para.push(line);
      i += 1;
    }

    flushPara();
    if (inCode) html += `<pre><code>${esc(codeBuf.join('\n'))}</code></pre>`;
    return html;
  }

  function navButton(view, icon, label, count) {
    const active = state.view === view ? ' active' : '';
    const countHtml = count !== undefined ? `<span class="nav-count">${count}</span>` : '';
    return `<button class="nav-btn${active}" data-view="${view}" type="button">${icon}<span>${label}</span>${countHtml}</button>`;
  }

  function topbarNav() {
    return [
      navButton('workspace', ICONS.home, 'Workspace'),
      navButton('recent', ICONS.clock, 'Recent', state.tasks.length),
      navButton('saved', ICONS.bookmark, 'Saved'),
      navButton('settings', ICONS.settings, 'Settings'),
    ].join('');
  }

  function shellHTML() {
    const isSide = state.mode === 'sidepanel';
    const themeIcon = state.theme === 'dark' ? ICONS.sun : ICONS.moon;
    const themeLabel = state.theme === 'dark' ? 'Light' : 'Dark';
    const recentPreview = state.tasks.slice(0, 5).map((task) => `
      <button class="nav-btn" data-open-task="${esc(task.id)}" type="button" title="${esc(task.prompt)}">
        ${ICONS.clock}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(task.title)}</span>
      </button>`).join('');

    const sidebar = `
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-mark">${ICONS.logo}</div>
          <div>
            <div class="brand-name">AlphaScout</div>
            <div class="brand-sub">AI stock research agent</div>
          </div>
        </div>
        <div class="nav">
          <button class="nav-btn primary-nav" data-action="new-task" type="button" style="background:var(--accent);color:#fff">${ICONS.plus}<span>New task</span></button>
          <div class="nav-label">Workspace</div>
          ${navButton('workspace', ICONS.home, 'Home')}
          ${navButton('recent', ICONS.clock, 'Recent tasks', state.tasks.length)}
          ${navButton('saved', ICONS.bookmark, 'Saved reports')}
          ${navButton('settings', ICONS.settings, 'Settings')}
          <div class="nav-label">Recent</div>
          ${recentPreview || '<div style="padding:4px 10px;font-size:12px;color:var(--muted)">No tasks yet</div>'}
        </div>
        <div class="sidebar-foot">
          <div class="backend-status"><span class="status-dot" id="backendDot"></span><span id="backendText">Checking backend…</span></div>
        </div>
      </aside>`;

    const sideTopbar = `
      <header class="topbar">
        <div class="brand-mark" style="width:26px;height:26px">${ICONS.logo}</div>
        <div class="topbar-title">AlphaScout</div>
        <div class="topbar-spacer"></div>
        <button class="icon-btn" data-action="new-task" type="button">${ICONS.plus} New</button>
        <button class="icon-btn" data-action="toggle-theme" type="button">${themeIcon} ${themeLabel}</button>
        <button class="icon-btn" data-action="open-app" type="button">${ICONS.external} Workspace</button>
      </header>
      <nav class="topbar" style="border-top:0;padding-top:0;gap:6px;flex-wrap:wrap">${topbarNav()}</nav>`;

    const workspaceTopbar = `
      <header class="topbar">
        <div class="topbar-title" id="topbarTitle">AlphaScout</div>
        <div class="topbar-spacer"></div>
        <button class="icon-btn" data-action="open-side-panel" type="button" ${isSide ? 'hidden' : ''}>${ICONS.external} Side panel</button>
        <button class="icon-btn" data-action="toggle-theme" type="button">${themeIcon} ${themeLabel}</button>
        <button class="icon-btn primary" data-action="new-task" type="button">${ICONS.plus} New task</button>
      </header>`;

    return `
      <div class="app-shell">
        ${isSide ? '' : sidebar}
        <div class="main">
          ${isSide ? sideTopbar : workspaceTopbar}
          <main class="view" id="view"></main>
        </div>
      </div>`;
  }

  function composerHTML() {
    const suggestions = SUGGESTIONS.map((s) => `<button class="suggestion" type="button" data-prompt="${esc(s)}">${esc(s)}</button>`).join('');
    return `
      <div class="empty-state">
        <h1>What should I work on?</h1>
        <p>Give your agent a goal. It will plan, use tools and deliver results.</p>
        <div class="composer">
          <textarea id="promptInput" rows="3" placeholder="e.g. Research NVIDIA stock over the last 30 days and correlate news with price movement"></textarea>
          <div class="composer-foot">
            <button class="icon-btn primary" id="runButton" type="button">Run Agent</button>
            <button class="icon-btn" id="clearButton" type="button">Clear</button>
            <span class="composer-hint"><kbd>Enter</kbd> to run · <kbd>Shift</kbd>+<kbd>Enter</kbd> for new line</span>
          </div>
        </div>
        <div class="suggestions">${suggestions}</div>
      </div>`;
  }

  function badgeFor(status) {
    const map = {
      completed: ['completed', 'Completed'],
      max_iterations: ['max_iterations', 'Partial'],
      partial: ['partial', 'Partial'],
      error: ['error', 'Failed'],
      failed: ['failed', 'Failed'],
      running: ['running', 'Running'],
    };
    const [cls, label] = map[status] || ['running', status || 'Running'];
    return `<span class="badge ${cls}"><span class="dot"></span>${label}</span>`;
  }

  function collectToolOutputs(result) {
    const map = {};
    const trace = result && Array.isArray(result.trace) ? result.trace : [];
    trace.forEach((entry) => {
      (entry.tool_results || []).forEach((tr) => {
        if (tr && tr.name) map[tr.name] = tr.output;
      });
    });
    return map;
  }

  function statCard(label, value, sub, tone) {
    const toneClass = tone === 'positive' ? ' positive' : tone === 'negative' ? ' negative' : '';
    return `<div class="stat-card"><div class="stat-label">${esc(label)}</div><div class="stat-value${toneClass}">${value}</div>${sub ? `<div class="stat-sub">${esc(sub)}</div>` : ''}</div>`;
  }

  function buildInsightsHTML(result) {
    const out = collectToolOutputs(result);
    let html = '';

    const movement = out.calculate_stock_movement;
    if (movement && typeof movement === 'object') {
      const pct = Number(movement.percent_change);
      const tone = pct > 0 ? 'positive' : pct < 0 ? 'negative' : '';
      const cards = [
        statCard('Price change', fmtPct(movement.percent_change), `${fmtMoney(movement.first_close)} → ${fmtMoney(movement.last_close)}`, tone),
        statCard('Absolute change', fmtMoney(movement.absolute_change), `${movement.start_date || ''} → ${movement.end_date || ''}`),
        statCard('Trading days', fmtNum(movement.trading_days, 0), 'in selected range'),
        statCard('Period high', fmtMoney(movement.high), movement.high_date ? `on ${fmtDate(movement.high_date)}` : ''),
        statCard('Period low', fmtMoney(movement.low), movement.low_date ? `on ${fmtDate(movement.low_date)}` : ''),
        statCard('Avg daily return', fmtPct(movement.average_daily_return_percent), 'per trading day'),
        statCard('Up / down days', `${fmtNum(movement.positive_days, 0)} / ${fmtNum(movement.negative_days, 0)}`, 'positive / negative'),
        statCard('Best / worst day', `${fmtPct(movement.max_daily_gain_percent)} / ${fmtPct(movement.max_daily_loss_percent)}`, 'daily return extremes'),
      ];
      html += `<div class="section"><div class="section-title">Movement summary</div><div class="insights-grid">${cards.join('')}</div></div>`;
    }

    const prices = out.get_historical_stock_prices;
    if (prices && Array.isArray(prices.prices) && prices.prices.length) {
      const rows = prices.prices.slice(-5).map((p) => `
        <tr><td>${esc(fmtDate(p.date || p.datetime))}</td><td>${fmtMoney(p.close)}</td><td>${fmtMoney(p.high)}</td><td>${fmtMoney(p.low)}</td></tr>`).join('');
      html += `<div class="section"><div class="section-title">Recent prices</div><div class="panel"><div class="panel-body" style="padding:0"><table class="price-mini"><thead><tr><th>Date</th><th>Close</th><th>High</th><th>Low</th></tr></thead><tbody>${rows}</tbody></table></div></div></div>`;
    }

    const news = out.get_stock_news;
    if (news && Array.isArray(news.news) && news.news.length) {
      const items = news.news.slice(0, 6).map((item) => {
        const title = item.title || item.headline || '(untitled)';
        const url = item.url || item.link || '';
        const source = item.source || item.publisher || item.site || '';
        const date = item.published || item.published_at || item.date || '';
        const summary = item.summary || item.description || '';
        const headline = url ? `<a class="news-headline" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a>` : `<div class="news-headline">${esc(title)}</div>`;
        const meta = [source, fmtDateTime(date)].filter(Boolean).map(esc).join(' • ');
        return `<div class="news-item">${headline}<div class="news-meta">${meta}</div>${summary ? `<div class="news-summary">${esc(summary)}</div>` : ''}</div>`;
      }).join('');
      html += `<div class="section"><div class="section-title">News highlights</div><div class="panel"><div class="panel-body news-list">${items}</div></div></div>`;
    }

    return html;
  }

  function buildTimelineHTML(result) {
    const trace = result && Array.isArray(result.trace) ? result.trace : [];
    if (!trace.length) {
      return '<div class="empty-list">No execution trace returned.</div>';
    }

    const steps = [];
    trace.forEach((entry, index) => {
      const iteration = entry.iteration ?? index + 1;
      const llm = entry.llm_response || {};
      const calls = Array.isArray(llm.tool_calls) ? llm.tool_calls : [];
      const results = Array.isArray(entry.tool_results) ? entry.tool_results : [];
      const content = typeof llm.content === 'string' ? llm.content.trim() : '';

      if (calls.length) {
        const names = calls.map((c) => c && c.name ? c.name : 'unknown').join(', ');
        steps.push({
          title: `Iteration ${iteration}: selected ${calls.length} tool${calls.length > 1 ? 's' : ''}`,
          meta: esc(llm.finish_reason || 'tool_calls'),
          status: 'completed',
          body: `
            <div class="step-row"><div class="step-row-label">Decision</div><div>${esc(names)}</div></div>
            ${content ? `<div class="step-row"><div class="step-row-label">LLM notes</div><div class="markdown" style="font-size:13px">${renderMarkdown(content)}</div></div>` : ''}
            <div class="step-row"><div class="step-row-label">Tool calls</div><pre class="json">${esc(prettyJson(calls.map((c) => ({ name: c && c.name, arguments: c && c.arguments }))))}</pre></div>`,
        });
      } else if (content) {
        steps.push({
          title: `Iteration ${iteration}: generated response`,
          meta: esc(llm.finish_reason || 'stop'),
          status: 'completed',
          body: `<div class="step-row"><div class="step-row-label">LLM response</div><div class="markdown" style="font-size:13px">${renderMarkdown(content)}</div></div>`,
        });
      } else {
        steps.push({
          title: `Iteration ${iteration}: LLM turn`,
          meta: esc(llm.finish_reason || 'unknown'),
          status: 'completed',
          body: `<div class="step-row"><div class="step-row-label">Raw response</div><pre class="json">${esc(prettyJson(llm))}</pre></div>`,
        });
      }

      calls.forEach((call) => {
        const callId = call && call.id;
        const result = results.find((r) => r && (r.tool_call_id === callId || (!callId && r.name === call.name)));
        const name = call && call.name ? call.name : 'unknown';
        const failed = Boolean(result && result.is_error);
        steps.push({
          title: humanizeTool(name),
          meta: failed ? 'failed' : 'completed',
          status: failed ? 'failed' : 'completed',
          body: `
            <div class="step-row"><div class="step-row-label">Tool</div><div>${esc(name)}</div></div>
            <div class="step-row"><div class="step-row-label">Input</div><pre class="json">${esc(prettyJson(call && call.arguments))}</pre></div>
            ${result && result.error ? `<div class="step-row"><div class="step-row-label">Error</div><div class="error-text">${esc(result.error)}</div></div>` : ''}
            <div class="step-row"><div class="step-row-label">Output</div><pre class="json">${esc(prettyJson(result ? result.output : null))}</pre></div>`,
        });
      });

      results.forEach((result) => {
        const already = calls.some((call) => call && result && (call.id === result.tool_call_id || call.name === result.name));
        if (already) return;
        const failed = Boolean(result && result.is_error);
        steps.push({
          title: humanizeTool(result && result.name),
          meta: failed ? 'failed' : 'completed',
          status: failed ? 'failed' : 'completed',
          body: `
            <div class="step-row"><div class="step-row-label">Input</div><pre class="json">${esc(prettyJson(result && result.input))}</pre></div>
            ${result && result.error ? `<div class="step-row"><div class="step-row-label">Error</div><div class="error-text">${esc(result.error)}</div></div>` : ''}
            <div class="step-row"><div class="step-row-label">Output</div><pre class="json">${esc(prettyJson(result && result.output))}</pre></div>`,
        });
      });
    });

    if (result && result.final_answer) {
      steps.push({ title: 'Generated final report', meta: 'completed', status: 'completed', body: '<div class="step-row"><div class="step-row-label">Summary</div><div>Final answer produced from gathered tool results.</div></div>' });
    }
    if (result && result.status === 'max_iterations') {
      steps.push({ title: 'Stopped at iteration limit', meta: 'partial', status: 'failed', body: '<div class="step-row"><div class="error-text">Agent reached the maximum iteration count before producing a final answer.</div></div>' });
    }

    const iconFor = (status) => (status === 'completed' ? '✓' : status === 'failed' ? '✕' : '●');
    const clsFor = (status) => (status === 'completed' ? 'completed' : status === 'failed' ? 'failed' : 'running');
    return `<div class="timeline">${steps.map((step) => `
      <div class="step">
        <div class="step-head">
          <div class="step-icon ${clsFor(step.status)}">${iconFor(step.status)}</div>
          <div class="step-title">${esc(step.title)}</div>
          <div class="step-meta">${step.meta}</div>
        </div>
        <div class="step-body" hidden>${step.body}</div>
      </div>`).join('')}</div>`;
  }

  function chatHTML(task) {
    const messages = ensureMessages(task);
    if (!messages.length) return '';
    const bubbles = messages.map((m) => {
      if (m.role === 'user') {
        return `<div class="msg user">${esc(m.content)}</div>`;
      }
      const content = typeof m.content === 'string' ? m.content : '';
      return `<div class="msg assistant"><div class="markdown">${content ? renderMarkdown(content) : '<p class="muted">(empty)</p>'}</div></div>`;
    }).join('');
    return `<div class="section" style="margin-top:0"><div class="section-title">Conversation</div><div class="chat-thread">${bubbles}</div></div>`;
  }

  function executionHTML() {
    const current = state.current;
    if (!current) return '';
    const prompt = current.prompt || '';
    const running = state.running || current.status === 'running';
    const result = current.result || null;
    const status = running ? 'running' : (current.status || (result && result.status) || 'error');
    const title = current.title || taskTitle(prompt);
    const metaBits = [];
    if (result && result.iterations !== undefined) metaBits.push(`${result.iterations}/${result.max_iterations || '?'} iterations`);
    if (current.created_at) metaBits.push(fmtDateTime(current.created_at));
    if (current.error) metaBits.push(current.error);

    let body = '';
    if (running) {
      body = `
        <div class="section"><div class="section-title">Agent activity</div>
          <div class="panel"><div class="panel-body"><div class="skeleton">
            <div class="skeleton-line" style="width:60%"></div>
            <div class="skeleton-line" style="width:90%"></div>
            <div class="skeleton-line" style="width:80%"></div>
            <div class="skeleton-line" style="width:70%"></div>
          </div><p class="muted" style="margin:14px 0 0;font-size:12.5px;color:var(--muted)">Contacting the agent. Tool calls and results will appear here.</p></div></div>
        </div>`;
    } else if (current.error && !result) {
      const isQuota = /quota|credit_balance|rate.?limit|429/i.test(current.error);
      const isBackend = /fetch|network|failed to fetch|ECONNREFUSED|backend/i.test(current.error);
      const icon = isBackend ? ICONS.info : ICONS.alert;
      const cls = isBackend ? 'info' : 'error';
      body = `
        <div class="state-card">
          <div class="state-icon ${cls}">${icon}</div>
          <h2>${isBackend ? 'Backend unavailable' : isQuota ? 'LLM quota exhausted' : 'Agent run failed'}</h2>
          <p>${esc(current.error)}</p>
          ${isBackend ? '<p style="font-size:12.5px">Check that the FastAPI backend is running and the backend URL in Settings is correct.</p>' : ''}
          <div class="exec-actions" style="justify-content:center">
            <button class="icon-btn primary" data-action="retry" type="button">${ICONS.refresh} Retry</button>
            <button class="icon-btn" data-action="new-task" type="button">New task</button>
          </div>
        </div>`;
    } else if (result) {
      body = `
        ${chatHTML(current)}
        ${buildInsightsHTML(result)}
        <div class="section"><div class="section-title">Execution trace (latest run)</div>${buildTimelineHTML(result)}</div>
        <div class="section">
          <button class="details-toggle" data-action="toggle-details" type="button">${ICONS.chevron} Technical details</button>
          <div class="raw-trace" hidden><pre class="json" style="margin-top:10px">${esc(prettyJson(result))}</pre></div>
        </div>
        <div class="composer followup-composer">
          <textarea id="followupInput" rows="2" placeholder="Ask a follow-up…"></textarea>
          <div class="composer-foot">
            <button class="icon-btn primary" id="followupButton" type="button">Ask</button>
            <span class="composer-hint"><kbd>Enter</kbd> to send · <kbd>Shift</kbd>+<kbd>Enter</kbd> for new line</span>
          </div>
        </div>`;
    }

    return `
      <div class="view-inner" style="max-width:920px">
        <div class="exec-head">
          <div class="exec-title">${esc(title)}</div>
          <div class="exec-meta">${badgeFor(status)}<span>${esc(metaBits.join(' · '))}</span></div>
          <div class="exec-actions">
            ${result && result.final_answer ? `<button class="icon-btn" data-action="copy-answer" type="button">${ICONS.copy} Copy answer</button>` : ''}
            ${!running ? `<button class="icon-btn" data-action="rerun" type="button">${ICONS.refresh} Rerun</button>` : ''}
            <button class="icon-btn" data-action="new-task" type="button">New task</button>
          </div>
        </div>
        ${body}
      </div>`;
  }

  function renderWorkspace() {
    const view = document.getElementById('view');
    if (!view) return;
    const titleEl = document.getElementById('topbarTitle');
    if (titleEl) titleEl.textContent = state.current ? (state.current.title || taskTitle(state.current.prompt || '')) : 'AlphaScout';
    view.innerHTML = state.current ? executionHTML() : composerHTML();
    if (!state.current) bindComposer();
    else bindFollowUp();
  }

  function bindFollowUp() {
    const input = document.getElementById('followupInput');
    const btn = document.getElementById('followupButton');
    if (!input) return;
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = `${Math.min(input.scrollHeight, 160)}px`;
    });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        sendFollowUp(input.value);
      }
    });
    if (btn) btn.addEventListener('click', () => sendFollowUp(input.value));
  }

  function renderTaskList(kind) {
    const view = document.getElementById('view');
    if (!view) return;
    const tasks = state.tasks;
    const isSaved = kind === 'saved';
    const list = isSaved ? tasks.filter((t) => t.status === 'completed' || t.status === 'max_iterations') : tasks;
    const title = isSaved ? 'Saved reports' : 'Recent tasks';
    const subtitle = isSaved ? 'Completed and partial reports from this browser session.' : 'Tasks run during this browser session.';

    if (!list.length) {
      view.innerHTML = `<div class="view-inner"><div class="empty-list">${isSaved ? 'No saved reports yet. Completed tasks will appear here.' : 'No recent tasks yet. Run your first research query.'}</div></div>`;
      return;
    }

    view.innerHTML = `<div class="view-inner">
      <div class="section" style="margin-top:0"><div class="section-title">${title}</div>
      <p style="color:var(--muted);font-size:13px;margin:0 0 14px">${subtitle}</p>
      <div class="task-list">${list.map((task) => `
        <div class="task-row" data-open-task="${esc(task.id)}" role="button" tabindex="0">
          <div class="task-row-main">
            <div class="task-row-title">${esc(task.title || taskTitle(task.prompt))}</div>
            <div class="task-row-meta">${badgeFor(task.status)}<span>${esc(fmtDateTime(task.created_at))}</span><span>${task.result && task.result.iterations !== undefined ? `${task.result.iterations} iterations` : ''}</span></div>
          </div>
          <div class="task-row-actions">
            <button class="icon-btn" data-action="delete-task" data-task-id="${esc(task.id)}" type="button" title="Delete">${ICONS.trash}</button>
          </div>
        </div>`).join('')}</div></div></div>`;
  }

  function renderSettings() {
    const view = document.getElementById('view');
    if (!view) return;
    view.innerHTML = `<div class="view-inner">
      <div class="section" style="margin-top:0"><div class="section-title">Settings</div>
      <div class="settings-card">
        <label class="field"><span class="field-label">Backend URL</span>
          <input id="backendUrlInput" type="url" value="${esc(state.backendUrl)}" spellcheck="false" />
          <div class="field-help">FastAPI base URL. Default: ${DEFAULT_BACKEND_URL}</div>
        </label>
        <label class="field"><span class="field-label">Theme</span>
          <select id="themeSelect">
            <option value="light" ${state.theme === 'light' ? 'selected' : ''}>Light</option>
            <option value="dark" ${state.theme === 'dark' ? 'selected' : ''}>Dark</option>
          </select>
        </label>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="icon-btn primary" id="saveSettings" type="button">Save settings</button>
          <button class="icon-btn" id="checkBackend" type="button">Check backend</button>
          <span id="settingsStatus" style="font-size:12px;color:var(--muted)"></span>
        </div>
      </div></div></div>`;
  }

  function renderView() {
    if (state.view === 'workspace') renderWorkspace();
    else if (state.view === 'recent') renderTaskList('recent');
    else if (state.view === 'saved') renderTaskList('saved');
    else if (state.view === 'settings') renderSettings();
  }

  function showView(view) {
    state.view = view;
    document.querySelectorAll('.nav-btn[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });
    renderView();
  }

  function applyTheme() {
    document.documentElement.dataset.theme = state.theme;
    saveJSON(LS_THEME, state.theme);
    const btn = document.querySelector('[data-action="toggle-theme"]');
    if (btn) {
      const icon = state.theme === 'dark' ? ICONS.sun : ICONS.moon;
      const label = state.theme === 'dark' ? 'Light' : 'Dark';
      btn.innerHTML = `${icon} ${label}`;
    }
  }

  function setBackendStatus(kind, text) {
    const dot = document.getElementById('backendDot');
    const label = document.getElementById('backendText');
    if (dot) dot.className = `status-dot ${kind}`;
    if (label) label.textContent = text;
  }

  async function checkBackend() {
    setBackendStatus('checking', 'Checking backend…');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    try {
      const res = await fetch(`${state.backendUrl}/health`, { signal: controller.signal });
      if (res.ok) {
        setBackendStatus('ok', 'Backend connected');
        return true;
      }
      setBackendStatus('error', `Backend HTTP ${res.status}`);
      return false;
    } catch (_e) {
      setBackendStatus('error', 'Backend unreachable');
      return false;
    } finally {
      clearTimeout(timeout);
    }
  }

  function bindComposer() {
    const input = document.getElementById('promptInput');
    const run = document.getElementById('runButton');
    const clear = document.getElementById('clearButton');
    if (!input || !run) return;

    const autoResize = () => {
      input.style.height = 'auto';
      input.style.height = `${Math.min(input.scrollHeight, 220)}px`;
    };
    input.addEventListener('input', autoResize);
    autoResize();

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        submitPrompt(input.value);
      }
    });

    run.addEventListener('click', () => submitPrompt(input.value));
    if (clear) clear.addEventListener('click', () => { input.value = ''; autoResize(); input.focus(); });
  }

  function bindSettings() {
    const save = document.getElementById('saveSettings');
    const check = document.getElementById('checkBackend');
    const status = document.getElementById('settingsStatus');
    const backendInput = document.getElementById('backendUrlInput');
    const themeSelect = document.getElementById('themeSelect');
    if (!save) return;

    save.addEventListener('click', () => {
      if (backendInput) {
        state.backendUrl = (backendInput.value.trim() || DEFAULT_BACKEND_URL).replace(/\/+$/, '');
        saveJSON(LS_BACKEND, state.backendUrl);
      }
      if (themeSelect) {
        state.theme = themeSelect.value === 'dark' ? 'dark' : 'light';
        applyTheme();
      }
      if (status) status.textContent = 'Saved.';
      checkBackend();
    });

    if (check) check.addEventListener('click', async () => {
      if (status) status.textContent = 'Checking…';
      const ok = await checkBackend();
      if (status) status.textContent = ok ? 'Backend OK.' : 'Backend unreachable.';
    });
  }

  async function callAgent(text, history) {
    const body = { prompt: text };
    if (Array.isArray(history) && history.length) body.history = history;
    const response = await fetch(`${state.backendUrl}/agent/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    let data = null;
    try { data = await response.json(); } catch (_e) { data = null; }
    if (!response.ok) {
      const detail = data && data.detail ? String(data.detail) : `HTTP ${response.status}`;
      throw new Error(detail);
    }
    if (!data) throw new Error('Backend returned an invalid response.');
    return data;
  }

  function friendlyError(error) {
    const message = error && error.name === 'AbortError' ? 'Request timed out.' : (error && error.message ? error.message : String(error));
    return /failed to fetch|network|ECONNREFUSED|fetch/i.test(message) ? `Cannot reach backend at ${state.backendUrl}. Is FastAPI running?` : message;
  }

  function ensureMessages(task) {
    if (Array.isArray(task.messages) && task.messages.length) return task.messages;
    const msgs = [];
    if (task.prompt) msgs.push({ role: 'user', content: task.prompt });
    const answer = task.result && typeof task.result.final_answer === 'string' ? task.result.final_answer : '';
    if (answer) msgs.push({ role: 'assistant', content: answer });
    task.messages = msgs;
    return msgs;
  }

  async function submitPrompt(prompt) {
    const text = String(prompt || '').trim();
    if (!text) return;
    if (state.running) return;

    const created = new Date().toISOString();
    state.running = true;
    state.current = {
      id: `task_${Date.now()}`, prompt: text, title: taskTitle(text), status: 'running',
      created_at: created, result: null, error: null,
      messages: [{ role: 'user', content: text }],
    };
    showView('workspace');

    try {
      const data = await callAgent(text, null);
      const status = data.status === 'completed' ? 'completed' : data.status === 'max_iterations' ? 'max_iterations' : 'error';
      state.current.status = status;
      state.current.result = data;
      state.current.error = null;
      state.current.messages.push({ role: 'assistant', content: typeof data.final_answer === 'string' ? data.final_answer : '(no final answer)' });
      upsertTask(state.current);
    } catch (error) {
      state.current.status = 'error';
      state.current.error = friendlyError(error);
      state.current.messages.push({ role: 'assistant', content: `Error: ${state.current.error}` });
      upsertTask(state.current);
    } finally {
      state.running = false;
      renderView();
      renderNavCounts();
    }
  }

  async function sendFollowUp(text) {
    const prompt = String(text || '').trim();
    const task = state.current;
    if (!prompt || !task || state.running || !task.result) return;

    const messages = ensureMessages(task);
    const history = messages
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
      .slice(-12)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));

    task.messages = [...messages, { role: 'user', content: prompt }];
    state.running = true;
    renderView();

    try {
      const data = await callAgent(prompt, history);
      const status = data.status === 'completed' ? 'completed' : data.status === 'max_iterations' ? 'max_iterations' : 'error';
      task.status = status;
      task.result = data;
      task.error = null;
      task.messages.push({ role: 'assistant', content: typeof data.final_answer === 'string' ? data.final_answer : '(no final answer)' });
      upsertTask(task);
    } catch (error) {
      task.status = 'error';
      task.error = friendlyError(error);
      task.messages.push({ role: 'assistant', content: `Error: ${task.error}` });
      upsertTask(task);
    } finally {
      state.running = false;
      renderView();
      renderNavCounts();
    }
  }

  function upsertTask(task) {
    const idx = state.tasks.findIndex((t) => t.id === task.id);
    const saved = { ...task, title: task.title || taskTitle(task.prompt) };
    if (idx >= 0) state.tasks[idx] = saved; else state.tasks.unshift(saved);
    state.tasks = state.tasks.slice(0, MAX_TASKS);
    saveTasks();
  }

  function openTask(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    state.current = task;
    state.running = false;
    showView('workspace');
  }

  function deleteTask(id) {
    state.tasks = state.tasks.filter((t) => t.id !== id);
    saveTasks();
    if (state.current && state.current.id === id) {
      state.current = null;
      state.running = false;
    }
    renderView();
    renderNavCounts();
  }

  function renderNavCounts() {
    document.querySelectorAll('.nav-count').forEach(() => {});
    showView(state.view);
  }

  function flashButton(btn, text) {
    if (!btn) return;
    const original = btn.innerHTML;
    btn.innerHTML = text;
    setTimeout(() => { btn.innerHTML = original; }, 1200);
  }

  function openSidePanel() {
    try {
      if (typeof chrome !== 'undefined' && chrome.sidePanel && chrome.sidePanel.open) {
        chrome.windows.getCurrent((win) => {
          try {
            const opened = chrome.sidePanel.open({ windowId: win.id });
            if (opened && typeof opened.catch === 'function') {
              opened.catch(() => chrome.runtime.sendMessage({ type: 'openSidePanel' }));
            }
          } catch (_e) {
            chrome.runtime.sendMessage({ type: 'openSidePanel' });
          }
        });
        return;
      }
      if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
        chrome.runtime.sendMessage({ type: 'openSidePanel' });
      }
    } catch (_e) { /* ignore */ }
  }

  function openApp() {
    try {
      if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
        chrome.runtime.sendMessage({ type: 'openApp' });
        return;
      }
    } catch (_e) { /* ignore */ }
    window.open('app.html', '_blank');
  }

  function handleAction(action, el) {
    switch (action) {
      case 'new-task':
        state.current = null;
        state.running = false;
        showView('workspace');
        break;
      case 'retry':
        if (state.current && state.current.prompt) submitPrompt(state.current.prompt);
        break;
      case 'rerun':
        if (state.current && state.current.prompt) submitPrompt(state.current.prompt);
        break;
      case 'copy-answer': {
        const text = state.current && state.current.result ? state.current.result.final_answer : '';
        if (text && navigator.clipboard) {
          navigator.clipboard.writeText(text).then(() => flashButton(el, 'Copied')).catch(() => {});
        }
        break;
      }
      case 'toggle-theme':
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        applyTheme();
        break;
      case 'toggle-details': {
        const wrap = el.parentElement ? el.parentElement.querySelector('.raw-trace') : null;
        if (wrap) wrap.hidden = !wrap.hidden;
        el.classList.toggle('open', !wrap || !wrap.hidden);
        break;
      }
      case 'delete-task': {
        const id = el.dataset.taskId;
        if (id) deleteTask(id);
        break;
      }
      case 'open-side-panel':
        openSidePanel();
        break;
      case 'open-app':
        openApp();
        break;
      default:
        break;
    }
  }

  function bindGlobal() {
    document.addEventListener('click', (event) => {
      const actionEl = event.target.closest('[data-action]');
      if (actionEl) {
        const action = actionEl.dataset.action;
        if (action === 'delete-task') event.stopPropagation();
        handleAction(action, actionEl);
        return;
      }

      const openTaskEl = event.target.closest('[data-open-task]');
      if (openTaskEl) {
        openTask(openTaskEl.dataset.openTask);
        return;
      }

      const viewEl = event.target.closest('[data-view]');
      if (viewEl) {
        showView(viewEl.dataset.view);
        return;
      }

      const suggestion = event.target.closest('.suggestion');
      if (suggestion) {
        const input = document.getElementById('promptInput');
        if (input) {
          input.value = suggestion.dataset.prompt || '';
          input.dispatchEvent(new Event('input'));
        }
        submitPrompt(suggestion.dataset.prompt || '');
        return;
      }

      const stepHead = event.target.closest('.step-head');
      if (stepHead) {
        const body = stepHead.parentElement ? stepHead.parentElement.querySelector('.step-body') : null;
        if (body) body.hidden = !body.hidden;
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        const row = event.target.closest('.task-row');
        if (row && event.target === row) {
          event.preventDefault();
          openTask(row.dataset.openTask);
        }
      }
    });
  }

  function init() {
    state.theme = loadJSON(LS_THEME, 'light') === 'dark' ? 'dark' : 'light';
    state.backendUrl = (loadJSON(LS_BACKEND, DEFAULT_BACKEND_URL) || DEFAULT_BACKEND_URL).replace(/\/+$/, '');
    state.tasks = loadTasks();

    const app = document.getElementById('app');
    if (app) app.innerHTML = shellHTML();
    applyTheme();
    bindGlobal();
    showView('workspace');
    bindSettings();
    checkBackend();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
