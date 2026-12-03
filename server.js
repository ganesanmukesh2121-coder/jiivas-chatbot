const fs = require('fs');
const os = require('os');
const path = require('path');

try {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    require('dotenv').config({ path: envPath });
  }
} catch {
  // Hosting platforms (e.g. Render) provide environment variables without a .env file
}

const express = require('express');

const app = express();
app.set('trust proxy', 1); // Needed behind Render/reverse proxies so req.ip reflects the real visitor IP

const PORT = process.env.PORT || 3000;
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
let activeModel = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
const MAX_MESSAGE_CHARS = 1000;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;

const SYSTEM_PROMPT =
  "You are JIIVA's CHATBOT, a friendly, enthusiastic science tutor for students. " +
  'Explain concepts simply with examples and analogies, use occasional emojis, ' +
  'keep answers short and clear, and encourage curiosity. If asked something ' +
  'unrelated to science, answer briefly and gently steer back to science.';

app.use(express.json({ limit: '50kb' }));

app.use((err, req, res, next) => {
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload too large (max 50kb).' });
  }
  next(err);
});

// Block sensitive config and server files before serving static frontend assets
const BLOCKED_PATHS = new Set([
  '/.env',
  '/.env.example',
  '/.gitignore',
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/start.bat',
]);

app.use((req, res, next) => {
  if (
    BLOCKED_PATHS.has(req.path) ||
    req.path.startsWith('/node_modules') ||
    req.path.startsWith('/.git')
  ) {
    return res.status(404).end();
  }
  next();
});

const PUBLIC_DIR = path.join(__dirname, 'public');
app.use(express.static(PUBLIC_DIR, { dotfiles: 'ignore' }));

function getApiKey() {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key || key === 'your_gemini_api_key_here') return '';
  return key;
}

function isKeyLoaded() {
  return Boolean(getApiKey());
}

function sanitizeErrorText(text) {
  const key = getApiKey();
  if (!text) return 'Unknown error';
  return key ? String(text).split(key).join('[REDACTED]') : String(text);
}

function getLanIPs() {
  const interfaces = os.networkInterfaces();
  const ips = [];
  for (const ifaceList of Object.values(interfaces)) {
    if (!Array.isArray(ifaceList)) continue;
    for (const iface of ifaceList) {
      if (iface.family === 'IPv4' && !iface.internal) {
        ips.push(iface.address);
      }
    }
  }
  return ips;
}

function buildFriendlyError(status, rawDetail) {
  const detail = sanitizeErrorText(rawDetail);
  const lower = detail.toLowerCase();

  if (status === 429) {
    return {
      status: 429,
      error: 'Too many requests right now (rate limit 429). Please wait a moment and try again.',
    };
  }
  if (status === 503 || /high demand|temporarily unavailable|overloaded/.test(lower)) {
    return {
      status: 503,
      error: 'Gemini is temporarily busy due to high demand. Please try again in a moment.',
    };
  }
  if (
    status === 401 ||
    status === 403 ||
    /api[\s_-]?key|unauthorized|permission|invalid.*key/.test(lower)
  ) {
    return {
      status: status === 400 ? 401 : status,
      error: 'Invalid or unauthorized Gemini API key. Please check GEMINI_API_KEY in .env.',
    };
  }
  if (status === 404 || /not\s*found|no longer available/.test(lower)) {
    return {
      status: 404,
      error: `Model issue (${activeModel}): ${detail}`,
    };
  }
  return {
    status: status || 500,
    error: detail || 'Gemini API request failed.',
  };
}

async function callGeminiGenerateContent(model, contents, apiKey, signal) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const payload = {
    systemInstruction: {
      parts: [{ text: SYSTEM_PROMPT }],
    },
    contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 1024,
    },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(payload),
    signal,
  });

  const rawText = await response.text();
  let data = null;
  try {
    data = rawText ? JSON.parse(rawText) : null;
  } catch {
    data = null;
  }

  return { response, data, rawText };
}

async function discoverFlashModel(apiKey, failedModel, signal) {
  const listUrl = 'https://generativelanguage.googleapis.com/v1beta/models';
  const res = await fetch(listUrl, {
    method: 'GET',
    headers: {
      'x-goog-api-key': apiKey,
    },
    signal,
  });

  if (!res.ok) {
    throw new Error(`Model discovery failed with HTTP ${res.status}`);
  }

  const data = await res.json();
  const models = Array.isArray(data?.models) ? data.models : [];

  const supported = models
    .filter(
      (m) =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent') &&
        typeof m.name === 'string'
    )
    .map((m) => m.name.replace(/^models\//, ''))
    .filter((name) => name !== failedModel);

  const flashPreferred = [
    ...supported.filter((name) => /flash/i.test(name)),
    ...supported.filter((name) => !/flash/i.test(name)),
  ];

  return flashPreferred[0] || null;
}

// Simple in-memory rate limiter (max 20 requests/minute per IP) to protect public quota
const rateLimitStore = new Map();

function chatRateLimiter(req, res, next) {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = rateLimitStore.get(ip);

  if (!entry || now >= entry.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    entry.count += 1;
    if (entry.count > RATE_LIMIT_MAX_REQUESTS) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: `Whoa, lots of curiosity! Please wait ${retryAfterSec}s before asking again (limit: 20 questions/minute).`,
      });
    }
  }

  // Opportunistically prune stale entries so memory stays bounded
  if (rateLimitStore.size > 500) {
    for (const [key, val] of rateLimitStore.entries()) {
      if (now >= val.resetAt) rateLimitStore.delete(key);
    }
  }

  next();
}

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    keyLoaded: isKeyLoaded(),
    model: activeModel,
  });
});

app.post('/api/chat', chatRateLimiter, async (req, res) => {
  const { messages } = req.body || {};

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Please provide a non-empty messages array.' });
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    return res.status(503).json({
      error: 'Gemini API key is not configured on the server.',
    });
  }

  // Convert full conversation history to Gemini format and enforce 1000-char limit on user messages
  const contents = [];
  for (const m of messages) {
    if (!m) continue;
    const raw = m.text ?? m.content;
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;

    const role = m.role === 'model' || m.role === 'assistant' ? 'model' : 'user';
    if (role === 'user' && trimmed.length > MAX_MESSAGE_CHARS) {
      return res.status(400).json({
        error: `Message is too long (${trimmed.length} chars). Please keep each question under ${MAX_MESSAGE_CHARS} characters.`,
      });
    }

    contents.push({
      role,
      parts: [{ text: role === 'model' ? trimmed.slice(0, 4000) : trimmed }],
    });
  }

  if (contents.length === 0) {
    return res.status(400).json({ error: 'No valid message text provided.' });
  }

  const controller = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) {
      controller.abort();
    }
  });

  try {
    let result = await callGeminiGenerateContent(activeModel, contents, apiKey, controller.signal);

    // Automatic Model Discovery if Gemini returns 404 for the configured model
    if (!result.response.ok && result.response.status === 404) {
      console.warn(`Model "${activeModel}" returned 404. Running automatic model discovery...`);
      const discovered = await discoverFlashModel(apiKey, activeModel, controller.signal);

      if (discovered) {
        activeModel = discovered;
        console.log(`Discovered working Gemini model: ${activeModel}`);
        result = await callGeminiGenerateContent(activeModel, contents, apiKey, controller.signal);
      } else {
        console.error('Automatic model discovery found no compatible generateContent model.');
      }
    }

    // Brief automatic retry once on transient 503 high-demand spikes
    if (!result.response.ok && result.response.status === 503) {
      await new Promise((resolve) => setTimeout(resolve, 600));
      result = await callGeminiGenerateContent(activeModel, contents, apiKey, controller.signal);
    }

    if (!result.response.ok) {
      const rawDetail = result.data?.error?.message || `Gemini API returned HTTP ${result.response.status}`;
      const friendly = buildFriendlyError(result.response.status, rawDetail);
      console.error(`Gemini API error [HTTP ${friendly.status}]: ${sanitizeErrorText(rawDetail)}`);
      return res.status(friendly.status).json({ error: friendly.error });
    }

    const parts = result.data?.candidates?.[0]?.content?.parts;
    const reply = Array.isArray(parts)
      ? parts.map((p) => p.text || '').join('').trim()
      : '';

    if (!reply) {
      console.error('Gemini API returned an empty reply payload.');
      return res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
    }

    return res.json({ reply, model: activeModel });
  } catch (err) {
    if (err.name === 'AbortError') {
      return;
    }
    const safeMsg = sanitizeErrorText(err.message || 'Network error calling Gemini API.');
    console.error('Gemini proxy error:', safeMsg);
    return res.status(502).json({
      error: 'Unable to reach Google Gemini API. Check your internet connection.',
    });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  const lanIPs = getLanIPs();
  console.log(`\n🧬 JIIVA's CHATBOT is running!`);
  console.log(`   Local     : http://localhost:${PORT}`);
  if (lanIPs.length > 0) {
    for (const ip of lanIPs) {
      console.log(`   LAN/Wi-Fi : http://${ip}:${PORT}`);
    }
  } else {
    console.log('   LAN/Wi-Fi : Not connected to a network');
  }
  console.log(`   keyLoaded : ${isKeyLoaded()}`);
  console.log(`   model     : ${activeModel}\n`);
});
