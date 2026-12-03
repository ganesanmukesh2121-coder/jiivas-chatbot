const fs = require('fs');
const path = require('path');

try {
  const envPath = path.resolve(__dirname, '..', '..', '.env');
  if (fs.existsSync(envPath)) {
    require('dotenv').config({ path: envPath });
  }
} catch {
  // Netlify injects environment variables directly in production
}

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const MAX_HISTORY_MESSAGES = 20;
const MAX_TEXT_CHARS = 1000;

const SYSTEM_PROMPT =
  "You are JIIVA's CHATBOT, a friendly, enthusiastic science tutor for students. " +
  'Explain concepts simply with examples and analogies, use occasional emojis, ' +
  'keep answers short and clear, and encourage curiosity. If asked something ' +
  'unrelated to science, answer briefly and gently steer back to science.';

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: JSON_HEADERS,
    body: JSON.stringify(body),
  };
}

function sanitizeErrorText(text, apiKey) {
  if (!text) return 'Unknown error';
  return apiKey ? String(text).split(apiKey).join('[REDACTED]') : String(text);
}

function mapFriendlyError(status, rawDetail, apiKey, model) {
  const detail = sanitizeErrorText(rawDetail, apiKey);
  const lower = detail.toLowerCase();

  if (status === 429) {
    return {
      statusCode: 429,
      error: 'Too many requests right now (rate limit 429). Please wait a moment and try again.',
    };
  }
  if (
    status === 401 ||
    status === 403 ||
    (status === 400 && /api[\s_-]?key|invalid.*key|permission|unauthorized/.test(lower)) ||
    /api[\s_-]?key|unauthorized|permission|invalid.*key/.test(lower)
  ) {
    return {
      statusCode: status === 400 ? 400 : 403,
      error: 'Invalid or unauthorized Gemini API key. Please check GEMINI_API_KEY in your environment variables.',
    };
  }
  if (status === 404 || /not\s*found|no longer available/.test(lower)) {
    return {
      statusCode: 404,
      error: `Gemini model "${model}" was not found or is unavailable. Set GEMINI_MODEL=${DEFAULT_MODEL}.`,
    };
  }
  if (status === 400) {
    return {
      statusCode: 400,
      error: detail || 'Invalid chat request.',
    };
  }
  return {
    statusCode: 500,
    error: 'The AI service encountered a temporary error. Please try again in a moment.',
  };
}

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: JSON_HEADERS, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed. Use POST.' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return jsonResponse(500, {
      error: 'Gemini API key is not configured on the server.',
    });
  }

  let body = null;
  try {
    body = event.body ? JSON.parse(event.body) : {};
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON request body.' });
  }

  const messages = body?.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return jsonResponse(400, { error: 'Please provide a non-empty messages array.' });
  }

  // Use the last 20 messages, capping each text at 1000 characters
  const contents = messages
    .slice(-MAX_HISTORY_MESSAGES)
    .filter((m) => m && typeof (m.text ?? m.content) === 'string' && (m.text ?? m.content).trim())
    .map((m) => ({
      role: m.role === 'model' || m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: (m.text ?? m.content).trim().slice(0, MAX_TEXT_CHARS) }],
    }));

  if (contents.length === 0) {
    return jsonResponse(400, { error: 'No valid message text provided.' });
  }

  const model = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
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

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(payload),
    });

    const rawText = await response.text();
    let data = null;
    try {
      data = rawText ? JSON.parse(rawText) : null;
    } catch {
      data = null;
    }

    if (!response.ok) {
      const rawDetail = data?.error?.message || `Gemini API returned HTTP ${response.status}`;
      const mapped = mapFriendlyError(response.status, rawDetail, apiKey, model);
      console.error(`Gemini API error [HTTP ${response.status}]: ${sanitizeErrorText(rawDetail, apiKey)}`);
      return jsonResponse(mapped.statusCode, { error: mapped.error });
    }

    const parts = data?.candidates?.[0]?.content?.parts;
    const reply = Array.isArray(parts)
      ? parts.map((p) => p.text || '').join('').trim()
      : '';

    if (!reply) {
      console.error('Gemini API returned an empty reply payload.');
      return jsonResponse(500, { error: 'Gemini returned an empty response. Please try again.' });
    }

    return jsonResponse(200, { reply, model });
  } catch (err) {
    console.error('Gemini function error:', sanitizeErrorText(err.message, apiKey));
    return jsonResponse(500, {
      error: 'Unable to reach Google Gemini API. Please try again.',
    });
  }
};
