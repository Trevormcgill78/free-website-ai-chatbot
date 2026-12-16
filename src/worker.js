// The Worker. It answers three addresses:
//   /            a test page with the chat bubble on it
//   /widget.js   the chat bubble, with your settings from config.js built in
//   /api/chat    the chat itself (src/chat.js)
import config from '../config.js';
import knowledge from '../knowledge.md';
import { chatWidget } from './browser/widget.js';
import widgetStyles from './browser/widget.css';
import { makeChat, DEFAULT_LIMITS } from './chat.js';

export { ChatLimits } from './limits.js';

const chat = makeChat({ config, knowledge });

// Only what the browser needs. The model, limits on the server and your knowledge stay here.
const publicSettings = {
  businessName: config.businessName,
  panelTitle: config.panelTitle || config.businessName,
  welcome: config.welcome || '',
  starters: (config.starters || []).slice(0, 3),
  button: config.button?.text ? { text: config.button.text, link: config.button.link || '#' } : null,
  busyMessage: chat.lines.busy,
  color: config.color || '#2563eb',
  icon: config.icon || '',
  position: config.position === 'left' ? 'left' : 'right',
  size: Math.min(96, Math.max(40, Number(config.size) || 60)),
  maxMessageLength: chat.limits.maxMessageLength ?? DEFAULT_LIMITS.maxMessageLength,
  messagesPerChat: chat.limits.messagesPerChat ?? DEFAULT_LIMITS.messagesPerChat,
  turnsLine: chat.lines.turns,
};
// The bundler may wrap functions in __name(fn, 'name') to keep their names. The browser has no
// __name, so the served code brings a stand-in that returns the function unchanged.
const widget = `(() => {
const __name = (fn) => fn;
(${chatWidget.toString()})(${JSON.stringify(publicSettings)}, ${JSON.stringify(widgetStyles)});
})();\n`;

const escapeHtml = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function testPage(url) {
  const snippet = `<script src="${url.origin}/widget.js" defer></script>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${escapeHtml(config.businessName)} chat test page</title>
<style>
  body { font: 16px/1.6 system-ui, sans-serif; max-width: 640px; margin: 48px auto; padding: 0 20px; color: #1f2937; }
  code { display: block; padding: 12px 14px; background: #f3f4f6; border-radius: 8px; overflow-wrap: anywhere; }
</style>
</head>
<body>
<h1>Your chat bubble is working</h1>
<p>Click the bubble in the bottom ${publicSettings.position} corner and ask a question.</p>
<p>To add it to your website, paste this line into your site, just before <strong>&lt;/body&gt;</strong>:</p>
<code>${escapeHtml(snippet)}</code>
${snippet}
</body>
</html>`;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/chat') return chat.handle(request, env, ctx);
    if (url.pathname === '/widget.js') {
      return new Response(widget, { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'Access-Control-Allow-Origin': '*' } });
    }
    if (url.pathname === '/') {
      return new Response(testPage(url), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
    }
    return new Response('Not found', { status: 404 });
  },
};
