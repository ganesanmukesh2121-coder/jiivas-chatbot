# 🚀 Deploying JIIVA's CHATBOT on Netlify

Follow these exact steps to push **JIIVA's CHATBOT** to GitHub and deploy it on **Netlify** using serverless functions (`netlify/functions/chat.js` and `netlify/functions/health.js`).

---

## Step 1: Verify Secrets Are Excluded
Before pushing to GitHub:
- Confirm `.gitignore` contains `.env`, `node_modules/`, and `.netlify/`.
- Confirm `.env.example` contains placeholder values only (no real API key).

---

## Step 2: Push Your Project to GitHub
1. Go to [https://github.com/new](https://github.com/new) and create a new repository (e.g., `jiivas-chatbot`).
   - Do **not** add a README, `.gitignore`, or license when creating it on GitHub.
2. Open a terminal inside `c:\Users\ganes\Downloads\chatbot` and run (replace `YOUR_USERNAME` with your GitHub username):
   ```bash
   git add .
   git commit -m "Prepare JIIVA's CHATBOT for Netlify serverless deployment"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/jiivas-chatbot.git
   git push -u origin main
   ```
3. Refresh your GitHub repository page and make sure `.env`, `node_modules`, and `.netlify` are **not** uploaded.

---

## Step 3: Deploy on Netlify
1. Log in or sign up at [https://app.netlify.com](https://app.netlify.com).
2. Click **Add new site** → **Import an existing project**.
3. Choose **Deploy with GitHub**, authorize Netlify, and select your `jiivas-chatbot` repository.
4. Confirm the build settings (Netlify reads these automatically from `netlify.toml`):
   - **Base directory:** *(leave blank)*
   - **Build command:** *(leave blank — no build step needed)*
   - **Publish directory:** `public`
   - **Functions directory:** `netlify/functions`
5. Before clicking deploy (or right after under **Site configuration → Environment variables**), click **Add environment variables** and add:

   | Key | Value |
   | :--- | :--- |
   | `GEMINI_API_KEY` | Your Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey) |
   | `GEMINI_MODEL` | `gemini-3.5-flash-lite` |

6. Click **Deploy site** (if you added environment variables after the first deploy, click **Deploys → Trigger deploy → Clear cache and deploy site** so the serverless functions pick them up).

---

## Step 4: Verify the Live Netlify Site
1. Open your Netlify URL (e.g., `https://your-site-name.netlify.app`).
2. Visit `https://your-site-name.netlify.app/api/health` and confirm it returns:
   ```json
   { "status": "ok", "keyLoaded": true, "model": "gemini-3.5-flash-lite" }
   ```
3. On the main page, confirm the top badge shows **🟢 Connected**, then test sending **"Why is the sky blue?"** and a follow-up question to confirm conversation memory works!

---

## 💻 Running Locally
You can run the project locally in either mode:
- **Netlify Serverless Mode (recommended):**
  ```bash
  npm run dev
  ```
  Opens via Netlify Dev (usually `http://localhost:8888`) using `netlify/functions/chat.js` and `netlify/functions/health.js`.
- **Express Standalone Mode (or Windows `start.bat`):**
  ```bash
  npm start
  ```
  Serves `public/` and `/api/*` from `server.js` on `http://localhost:3000`.
