# 🧬 JIIVA's CHATBOT

**Ask. Explore. Discover.**  
A futuristic ChatGPT-style AI science tutor built for **Science Expo 2026**!

---

## ✨ Features

- **Futuristic Glassmorphism UI** — Deep space navy theme with neon cyan, electric purple, and emerald accents, plus floating animated molecules and a Dark/Light mode toggle.
- **Powered by Google Gemini (`gemini-3.5-flash-lite`)** — Delivers live, student-friendly science answers with analogies, examples, and emojis while keeping your API key safely hidden in `.env`.
- **Offline Expo Demo Mode (20+ Science Q&As)** — Even if there is no internet or no API key at the expo booth, JIIVA's CHATBOT automatically switches to its built-in science knowledge base so the demo never breaks!
- **Rich Chat Controls** — Saved chat history (`localStorage`), `+ New Chat`, `Clear chat`, Stop-generating button, Markdown tables/code/lists, Copy button, Voice Input (Web Speech API), and Read Aloud (`speechSynthesis`).

---

## 🚀 Step-by-Step Setup for Beginners

### 1. Install Node.js (if you don't have it yet)
Download and install **Node.js (LTS version)** from [https://nodejs.org](https://nodejs.org).  
To check if it is installed, open a terminal/Command Prompt and run:
```bash
node -v
npm -v
```

### 2. Get a Free Google Gemini API Key
1. Go to **Google AI Studio**: [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Sign in with your Google account.
3. Click **"Create API key"**.
4. Copy the generated key (keep it secret—do not share it publicly!).

### 3. Create Your `.env` File
In this project folder, make a copy of `.env.example` and name it `.env`:

- **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
- **Mac / Linux:**
  ```bash
  cp .env.example .env
  ```

Open `.env` in Notepad or VS Code and paste your Gemini API key:
```env
GEMINI_API_KEY=paste_your_actual_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
PORT=3000
```

> **Tip:** Even if you skip adding an API key right now, the app will still start and run smoothly in **Offline Expo Demo Mode**!

### 4. Install Dependencies & Start the Server
- **Windows Easy Launch:** Double-click **`start.bat`**! It automatically runs `npm install` on first run, opens `http://localhost:3000` in your browser, and starts the server.
- **Or run manually in terminal:**
  ```bash
  npm install
  npm start
  ```

You will see both your local URL (`http://localhost:3000`) and your laptop's Wi-Fi LAN URL (e.g. `http://192.168.x.x:3000`) so tablets/phones on the same expo Wi-Fi can open it too!

### 5. Open in Your Browser
Visit **[http://localhost:3000](http://localhost:3000)** in Google Chrome or Microsoft Edge (recommended for voice input and text-to-speech).

---

## 📁 Project Structure

```text
chatbot/
├── index.html      # Main webpage & welcome screen
├── style.css       # Futuristic science theme, glassmorphism & animations
├── script.js       # Chat logic, streaming, voice input, & offline demo mode
├── server.js       # Node.js + Express backend proxy for Google Gemini API
├── package.json    # Project metadata & dependencies
├── .env.example    # Template for your secret API key
└── README.md       # Beginner setup guide
```

---

Made by **JIIVA** | **Science Expo 2026**
