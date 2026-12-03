# 🚀 Deploying JIIVA's CHATBOT on Render (Free Tier)

Follow these step-by-step instructions to publish **JIIVA's CHATBOT** live on the internet using **GitHub** and **Render** so anyone can open it from a phone, tablet, or school projector!

---

## Step 1: Verify Secret Files Are Protected
Before pushing to GitHub, make sure you never upload your secret `.env` file:
- `.gitignore` already excludes `.env` and `node_modules/`.
- `.env.example` contains placeholder values only.

---

## Step 2: Push Your Project to GitHub
1. Go to [https://github.com/new](https://github.com/new) and create a new repository (for example: `jiivas-chatbot`).
   - Do **not** initialize it with a README, `.gitignore`, or license (this project already has them).
2. Open a terminal inside `c:\Users\ganes\Downloads\chatbot` and run (replace `YOUR_USERNAME` with your GitHub username):
   ```bash
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/jiivas-chatbot.git
   git push -u origin main
   ```
3. Refresh your GitHub repository page and confirm that `.env` and `node_modules` are **NOT** listed there.

---

## Step 3: Deploy on Render (Free Tier)
1. Sign up or log in at [https://dashboard.render.com](https://dashboard.render.com).
2. Click **New +** → **Web Service**.
3. Connect your GitHub account and select your `jiivas-chatbot` repository.
4. Fill in these exact settings:
   - **Name:** `jiivas-chatbot` (or any name you like)
   - **Language / Runtime:** `Node`
   - **Branch:** `main`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** **Free**
5. Scroll down to **Environment Variables** and click **Add Environment Variable** for each of these:

   | Key | Value |
   | :--- | :--- |
   | `GEMINI_API_KEY` | Your real Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey) |
   | `GEMINI_MODEL` | `gemini-3.5-flash-lite` |

   *(Do **not** set `PORT`—Render automatically assigns `PORT` for you, and `server.js` reads `process.env.PORT`.)*

6. Click **Create Web Service**.

---

## Step 4: Verify Your Live App
1. Wait 1–2 minutes for Render to run `npm install` and `npm start`.
2. Once the deploy log says **Your service is live**, click the `.onrender.com` URL at the top of the dashboard!
3. Check the health endpoint at `https://your-app-name.onrender.com/api/health` — it should return:
   ```json
   { "status": "ok", "keyLoaded": true, "model": "gemini-3.5-flash-lite" }
   ```
4. Send a test question like **"Why is the sky blue?"** and confirm you see the **🟢 Connected** badge and a live Gemini reply.

---

## 💡 Expo Tips for Render Free Tier
- **Cold starts:** Render's free tier puts idle services to sleep after 15 minutes of inactivity. Open your `.onrender.com` URL 1–2 minutes before judges visit your booth so it wakes up (~30–50 seconds).
- **Rate limiting built in:** `server.js` limits `/api/chat` to **20 requests per minute per IP**, caps request bodies at **50kb**, and caps user messages at **1000 characters** so your public Gemini key stays protected.
- **Offline fallback:** If your API quota runs out or internet drops at the expo, JIIVA's CHATBOT automatically switches to **Offline demo mode** with 20+ built-in science Q&As.
