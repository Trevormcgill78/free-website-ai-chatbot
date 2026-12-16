// The chat bubble and panel that visitors see. Plain JavaScript, no framework. The Worker serves
// this function at /widget.js, called with your settings from config.js and the styles from
// widget.css. It runs in the visitor's browser, so it uses nothing from outside itself.
// The bubble lives in its own shadow root, so your site's styles cannot change it.
export function chatWidget(SETTINGS, STYLES) {
  const script = document.currentScript;
  const BASE = script && script.src ? new URL(script.src).origin : location.origin;
  const STORE = 'website-chat-v1:' + BASE;
  if (window.__websiteChatLoaded) return;
  window.__websiteChatLoaded = true;

  const ICON_CHAT = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" fill="currentColor"/></svg>';
  const ICON_DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_CLOSE = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const ICON_SEND = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const add = (parent, ...children) => { for (const child of children) parent.appendChild(child); };

  // The icon in the bubble: the built-in chat icon, your own SVG, or your own image.
  function iconMarkup() {
    const icon = (SETTINGS.icon || '').trim();
    if (!icon) return ICON_CHAT;
    if (icon.startsWith('<svg')) return icon;
    const image = el('img');
    image.src = icon;
    image.alt = '';
    return image.outerHTML;
  }

  // Web addresses and email addresses in answers become links.
  const LINKS = /(https?:\/\/[^\s<>"')]+|\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b)/g;
  function linkify(text) {
    const nodes = [];
    let last = 0;
    for (const match of text.matchAll(LINKS)) {
      let value = match[0];
      const trailing = /[.,?!]+$/.exec(value)?.[0] ?? '';
      value = value.slice(0, value.length - trailing.length);
      if (match.index > last) nodes.push(document.createTextNode(text.slice(last, match.index)));
      const link = el('a', 'link', value);
      link.href = value.includes('@') && !value.startsWith('http') ? 'mailto:' + value : value;
      link.target = '_blank';
      link.rel = 'noopener';
      nodes.push(link);
      last = match.index + value.length;
    }
    if (last < text.length) nodes.push(document.createTextNode(text.slice(last)));
    return nodes;
  }

  function load() {
    try {
      const value = JSON.parse(sessionStorage.getItem(STORE) || '[]');
      return Array.isArray(value) ? value.filter(entry => entry && typeof entry.text === 'string' && ['user', 'model', 'note'].includes(entry.role)) : [];
    } catch { return []; }
  }
  function save(entries) { try { sessionStorage.setItem(STORE, JSON.stringify(entries.slice(-60))); } catch { /* storage off: the chat still works */ } }

  // What the server sees: answered questions with their signed answers, then the new question.
  function payload(entries, question) {
    const messages = [];
    entries.forEach((entry, index) => {
      const next = entries[index + 1];
      if (entry.role === 'user' && next?.role === 'model' && next.sig) messages.push({ role: 'user', text: entry.text }, { role: 'model', text: next.text, sig: next.sig });
    });
    messages.push({ role: 'user', text: question });
    return { messages, page: location.pathname };
  }

  async function ask(entries, question) {
    const busy = { kind: 'busy', text: SETTINGS.busyMessage };
    try {
      const response = await fetch(BASE + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload(entries, question)), signal: AbortSignal.timeout(25000) });
      if (!response.ok) return busy;
      const answer = await response.json();
      return answer && typeof answer.text === 'string' && ['reply', 'limit', 'busy'].includes(answer.kind) ? answer : busy;
    } catch { return busy; }
  }

  function mount() {
    const host = el('div');
    host.setAttribute('data-website-chat', '');
    const shadow = host.attachShadow({ mode: 'open' });
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(STYLES);
      shadow.adoptedStyleSheets = [sheet];
    } catch {
      add(shadow, el('style', '', STYLES));
    }

    let entries = load(), open = false, waiting = false;
    const root = el('div', 'chat');
    root.dataset.position = SETTINGS.position;
    root.style.setProperty('--chat-color', SETTINGS.color);
    root.style.setProperty('--chat-size', SETTINGS.size + 'px');

    const launcher = el('button', 'launcher');
    launcher.type = 'button';
    launcher.setAttribute('aria-label', 'Open chat');
    launcher.setAttribute('aria-expanded', 'false');
    launcher.innerHTML = `<span class="icon icon-main">${iconMarkup()}</span><span class="icon icon-down">${ICON_DOWN}</span>`;

    const panel = el('section', 'panel');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', SETTINGS.panelTitle);
    panel.hidden = true;

    const header = el('header', 'header');
    const title = el('h2', 'title', SETTINGS.panelTitle);
    add(header, title);
    const actionButton = () => {
      const link = el('a', 'action', SETTINGS.button.text);
      link.href = SETTINGS.button.link;
      return link;
    };
    if (SETTINGS.button) add(header, actionButton());
    const close = el('button', 'close');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close chat');
    close.innerHTML = ICON_CLOSE;
    add(header, close);

    const log = el('div', 'log');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-live', 'polite');

    const form = el('form', 'form');
    const input = el('textarea', 'input');
    input.rows = 1;
    input.maxLength = SETTINGS.maxMessageLength;
    input.placeholder = 'Ask a question';
    input.setAttribute('aria-label', 'Your question');
    input.enterKeyHint = 'send';
    const send = el('button', 'send');
    send.type = 'submit';
    send.setAttribute('aria-label', 'Send');
    send.innerHTML = ICON_SEND;
    add(form, input, send);

    add(panel, header, log, form);
    add(root, panel, launcher);
    add(shadow, root);
    document.body.appendChild(host);

    const turnsUsed = () => entries.filter(entry => entry.role === 'user').length;
    function message(entry) {
      const row = el('div', 'row ' + entry.role);
      const bubble = el('p', 'bubble');
      add(bubble, ...(entry.role === 'user' ? [document.createTextNode(entry.text)] : linkify(entry.text)));
      add(row, bubble);
      if (entry.button && SETTINGS.button) add(row, actionButton());
      return row;
    }
    function render() {
      log.replaceChildren();
      if (SETTINGS.welcome) add(log, message({ role: 'model', text: SETTINGS.welcome }));
      if (!entries.length && SETTINGS.starters.length) {
        const starters = el('div', 'starters');
        for (const text of SETTINGS.starters) {
          const button = el('button', 'starter', text);
          button.type = 'button';
          button.addEventListener('click', () => submit(text));
          add(starters, button);
        }
        add(log, starters);
      }
      for (const entry of entries) add(log, message(entry));
      if (waiting) {
        const row = el('div', 'row model typing');
        row.setAttribute('aria-label', 'Typing');
        const dots = el('p', 'bubble');
        add(dots, el('span'), el('span'), el('span'));
        add(row, dots);
        add(log, row);
      }
      input.disabled = turnsUsed() >= SETTINGS.messagesPerChat;
      updateSend();
      log.scrollTop = log.scrollHeight;
    }
    function updateSend() { send.disabled = waiting || input.disabled || !input.value.trim(); }
    function resize() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 120) + 'px'; }

    async function submit(text) {
      const question = text.trim().slice(0, SETTINGS.maxMessageLength);
      if (!question || waiting || turnsUsed() >= SETTINGS.messagesPerChat) return;
      const before = entries;
      entries = [...entries, { role: 'user', text: question }];
      waiting = true;
      input.value = '';
      resize();
      render();
      const answer = await ask(before, question);
      waiting = false;
      entries = [...entries, answer.kind === 'reply' ? { role: 'model', text: answer.text, sig: answer.sig, button: answer.button } : { role: 'note', text: answer.text }];
      if (turnsUsed() >= SETTINGS.messagesPerChat && answer.kind === 'reply') entries.push({ role: 'note', text: SETTINGS.turnsLine });
      save(entries);
      render();
      if (open && !input.disabled) input.focus({ preventScroll: true });
    }

    // On phones the panel fills the visible screen, and follows it when the keyboard opens.
    const phone = matchMedia('(max-width: 640px)');
    function fitToScreen() {
      const view = window.visualViewport;
      const full = open && phone.matches;
      document.documentElement.style.overflow = full ? 'hidden' : '';
      if (!full || !view) { panel.style.removeProperty('top'); panel.style.removeProperty('height'); return; }
      panel.style.top = Math.round(view.offsetTop) + 'px';
      panel.style.height = Math.round(view.height) + 'px';
    }
    window.visualViewport?.addEventListener('resize', fitToScreen);
    window.visualViewport?.addEventListener('scroll', fitToScreen);

    function setOpen(next) {
      open = next;
      panel.hidden = !next;
      root.dataset.open = String(next);
      launcher.setAttribute('aria-expanded', String(next));
      launcher.setAttribute('aria-label', next ? 'Close chat' : 'Open chat');
      fitToScreen();
      if (next) {
        render();
        requestAnimationFrame(() => { panel.dataset.shown = 'true'; if (!matchMedia('(pointer: coarse)').matches) input.focus({ preventScroll: true }); });
      } else {
        panel.dataset.shown = 'false';
        launcher.focus({ preventScroll: true });
      }
    }

    launcher.addEventListener('click', () => setOpen(!open));
    close.addEventListener('click', () => setOpen(false));
    panel.addEventListener('keydown', event => { if (event.key === 'Escape') setOpen(false); });
    input.addEventListener('input', () => { resize(); updateSend(); });
    input.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); submit(input.value); } });
    form.addEventListener('submit', event => { event.preventDefault(); submit(input.value); });
    requestAnimationFrame(() => { root.dataset.ready = 'true'; });
  }

  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount, { once: true });
}
