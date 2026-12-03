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

exports.handler = async () => {
  const rawKey = (process.env.GEMINI_API_KEY || '').trim();
  const keyLoaded = Boolean(rawKey && rawKey !== 'your_gemini_api_key_here');
  const model = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
    body: JSON.stringify({
      status: 'ok',
      keyLoaded,
      model,
    }),
  };
};
