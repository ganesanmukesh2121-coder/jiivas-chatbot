/* ==========================================================================
   JIIVA's CHATBOT — Frontend Logic, Streaming, Voice, & Offline Expo Demo
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEYS = {
    CHATS: 'jiiva_chats_v1',
    ACTIVE_ID: 'jiiva_active_chat_v1',
    THEME: 'jiiva_theme_v1',
  };

  // --------------------------------------------------------------------------
  // Built-in Offline Expo Demo Dictionary (20 Science Q&As)
  // --------------------------------------------------------------------------
  const OFFLINE_SCIENCE_QA = [
    {
      keywords: ['sky', 'blue', 'rayleigh', 'atmosphere', 'sunlight'],
      answer:
        "Great question! 🌤️ The sky looks blue because of something called **Rayleigh scattering**.\n\n" +
        "Sunlight looks white, but it's actually made of all the colors of the rainbow! When sunlight enters Earth's atmosphere, it bumps into tiny gas molecules (mostly nitrogen and oxygen).\n\n" +
        "- **Short waves (blue & violet):** Scatter in every direction like pinballs hitting bumpers.\n" +
        "- **Long waves (red & orange):** Pass mostly straight through.\n\n" +
        "Our eyes are much more sensitive to **blue** than violet, so the whole sky glows a bright, beautiful blue! At sunset, light travels through more air, scattering away the blue and leaving fiery **reds and oranges** behind. 🌅\n\n*Want to ask what makes rainbows appear after rain?*",
    },
    {
      keywords: ['photosynthesis', 'plant', 'chlorophyll', 'leaves', 'leaf', 'oxygen'],
      answer:
        "Think of **photosynthesis** as a plant's solar-powered kitchen! 🌿☀️\n\n" +
        "Plants use sunlight to cook their own food using just three simple ingredients:\n" +
        "1. **Sunlight** (captured by green **chlorophyll** in leaves)\n" +
        "2. **Water** (pulled up through the roots)\n" +
        "3. **Carbon Dioxide (CO₂)** (breathed in through tiny leaf pores)\n\n" +
        "Inside the leaves, sunlight powers a reaction that turns water and CO₂ into **glucose (sugar)** for energy and releases **oxygen** for us to breathe!\n\n" +
        "> **Fun equation:** Water + Carbon Dioxide + Sunlight → Sugar + Oxygen 💨\n\n*Curious why most leaves turn orange or red in autumn?*",
    },
    {
      keywords: ['black hole', 'black holes', 'event horizon', 'singularity', 'gravity space'],
      answer:
        "A **black hole** is a region in space where gravity is so super-strong that not even light can escape! 🕳️✨\n\n" +
        "Imagine stretching a trampoline and placing a bowling ball in the middle—it makes a deep dip. A black hole is like squeezing a giant star into a tiny pinpoint, creating a bottomless pit in space-time!\n\n" +
        "- **Event Horizon:** The invisible 'point of no return' around a black hole.\n" +
        "- **How they form:** Usually when a massive star runs out of fuel and collapses in a supernova.\n" +
        "- **Time slows down:** Near a black hole, gravity is so intense that time ticks slower compared to Earth!\n\n*Would you like to know what would happen if you fell near one?*",
    },
    {
      keywords: ['dna', 'gene', 'genes', 'helix', 'chromosome', 'genetics'],
      answer:
        "**DNA** (Deoxyribonucleic Acid) is the instruction manual inside almost every cell of every living thing! 🧬\n\n" +
        "It looks like a twisted ladder called a **double helix**. The rungs of the ladder are made from 4 chemical 'letters': **A, T, C, and G**.\n\n" +
        "| Letter | Pairs With | Role |\n" +
        "| :--- | :--- | :--- |\n" +
        "| **A** (Adenine) | **T** (Thymine) | Genetic code letter |\n" +
        "| **C** (Cytosine) | **G** (Guanine) | Genetic code letter |\n\n" +
        "Just like letters form words and recipes, **A, T, C, and G** spell out instructions for your eye color, height, and how your body grows. Even cooler: humans share about **99.9%** of their DNA with each other! 🤯",
    },
    {
      keywords: ['fun science fact', 'fun fact', 'science fact', 'interesting fact', 'amazing fact'],
      answer:
        "Here's a mind-blowing science fact! ⚡🍯\n\n" +
        "**Honey never spoils!** Archaeologists have found pots of honey inside ancient Egyptian tombs over **3,000 years old**—and it was still safe to eat!\n\n" +
        "Why? Three scientific superpowers protect honey:\n" +
        "- **Very low water content:** Bacteria can't survive without moisture.\n" +
        "- **Naturally acidic:** Its pH keeps microbes from growing.\n" +
        "- **Hydrogen peroxide:** Bees add a special enzyme that makes tiny amounts of natural antiseptic.\n\n" +
        "Plus, a single bolt of lightning is **5 times hotter than the surface of the Sun**! 🌩️ *Want another weird fact from space or biology?*",
    },
    {
      keywords: ['rocket', 'rockets', 'fly', 'launch', 'newton', 'thruster', 'spacecraft'],
      answer:
        "Rockets fly using **Isaac Newton's Third Law of Motion**: *For every action, there is an equal and opposite reaction!* 🚀🔥\n\n" +
        "Try blowing up a balloon and letting it go without tying it—air shoots out one way, and the balloon zooms the opposite way. A rocket works the exact same way!\n\n" +
        "1. Inside the engine, fuel and an oxidizer burn together, creating super-hot expanding gas.\n" +
        "2. The gas blasts downward out of the nozzle at thousands of miles per hour (**Action**).\n" +
        "3. That pushes the rocket upward into space (**Reaction**).\n\n" +
        "Because rockets carry their own oxygen (oxidizer), they don't need air to push against—so they work even in the vacuum of space! 🌌",
    },
    {
      keywords: ['gravity', 'fall', 'weight', 'orbit', 'moon fall'],
      answer:
        "**Gravity** is the invisible pull that every object with mass has on every other object! 🌍🍎\n\n" +
        "The bigger an object's mass, the stronger its pull. Earth has huge mass, so it pulls you, the oceans, and even the Moon toward it.\n\n" +
        "- **Why doesn't the Moon crash into us?** It's moving sideways super fast—so it keeps 'falling around' Earth in a giant circle called an **orbit**!\n" +
        "- **On the Moon:** Gravity is about 1/6th of Earth's, so you could jump 6 times higher! 🌙",
    },
    {
      keywords: ['atom', 'atoms', 'proton', 'neutron', 'electron', 'molecule'],
      answer:
        "An **atom** is the tiny building block of everything around you—your chair, the air, stars, and even *you*! ⚛️\n\n" +
        "Think of an atom like a miniature solar system:\n" +
        "- **Protons (+):** Positively charged particles in the center (**nucleus**).\n" +
        "- **Neutrons (0):** Neutral particles in the center.\n" +
        "- **Electrons (-):** Tiny negatively charged particles zipping around the outside.\n\n" +
        "Fun fact: An atom is **99.9999999% empty space**! When atoms link together, they form **molecules** like water (H₂O).",
    },
    {
      keywords: ['electricity', 'current', 'voltage', 'circuit', 'battery', 'lightning'],
      answer:
        "**Electricity** is simply the flow of tiny charged particles called **electrons**! ⚡🔋\n\n" +
        "Imagine water flowing through a hose:\n" +
        "- **Voltage** is like the water pressure pushing electrons forward.\n" +
        "- **Current** is how many electrons flow past a point each second.\n" +
        "- **Resistance** is like a narrow pinch in the hose that slows the flow.\n\n" +
        "When you flip a light switch, you complete a loop called a **circuit**, letting electrons race through the bulb and light up your room! 💡",
    },
    {
      keywords: ['climate change', 'global warming', 'greenhouse', 'carbon dioxide'],
      answer:
        "**Climate change** is the long-term shift in Earth's temperatures and weather patterns. 🌍🌡️\n\n" +
        "Think of Earth wearing a blanket of gases (like carbon dioxide and methane). Normally, this **greenhouse effect** keeps our planet warm enough for life. But burning fossil fuels adds extra gases, making the blanket *too thick* and trapping extra heat.\n\n" +
        "**How science helps:** Solar panels, wind turbines, electric vehicles, and planting trees all reduce extra heat-trapping gases! 🌱",
    },
    {
      keywords: ['vaccine', 'vaccines', 'immune', 'virus', 'antibody', 'antibodies'],
      answer:
        "A **vaccine** is like a 'wanted poster' or practice drill for your immune system! 💉🛡️\n\n" +
        "It shows your body a harmless piece (or weakened version) of a germ so your white blood cells learn to recognize it and build **antibodies**.\n\n" +
        "If the real germ ever shows up later, your immune system spots it immediately and defeats it before you get seriously sick. Pretty smart defense! 💪",
    },
    {
      keywords: ['volcano', 'volcanoes', 'lava', 'magma', 'eruption'],
      answer:
        "A **volcano** is an opening in Earth's crust where melted rock, gas, and ash escape from deep underground! 🌋\n\n" +
        "Imagine shaking a fizzy soda bottle—gas bubbles build up pressure until it bursts out. Underground, super-hot melted rock (**magma**) rises through cracks in tectonic plates. Once magma reaches the surface, we call it **lava**!\n\n" +
        "Bonus fact: Volcanic soil is super rich in minerals, helping plants grow lush and green! 🌱",
    },
    {
      keywords: ['sound', 'hear', 'echo', 'decibel', 'vibration'],
      answer:
        "**Sound** is made by **vibrations** traveling in waves through air, water, or solids! 🔊🎵\n\n" +
        "When you pluck a guitar string, it vibrates back and forth, bumping air molecules like dominoes until the wave reaches your eardrum.\n\n" +
        "- **Fast vibrations** = High pitch (like a whistle)\n" +
        "- **Slow vibrations** = Low pitch (like a drum)\n" +
        "- **In space:** No air means no molecules to bump, so space is completely silent! 🤫",
    },
    {
      keywords: ['rainbow', 'light', 'prism', 'refraction', 'color'],
      answer:
        "A **rainbow** is nature's giant light prism! 🌈✨\n\n" +
        "White sunlight is actually a mix of 7 rainbow colors. When sunlight enters a raindrop, it bends (**refraction**), bounces off the back of the drop, and splits into separate colors because each color bends at a slightly different angle!\n\n" +
        "Remember the order with **ROY G. BIV**: Red, Orange, Yellow, Green, Blue, Indigo, Violet!",
    },
    {
      keywords: ['water cycle', 'rain', 'evaporation', 'condensation', 'cloud', 'clouds'],
      answer:
        "The **water cycle** is Earth's giant recycling system for water! 💧☁️\n\n" +
        "1. **Evaporation:** The Sun warms oceans and lakes, turning liquid water into invisible water vapor.\n" +
        "2. **Condensation:** High in the cool sky, vapor turns back into tiny droplets to form **clouds**.\n" +
        "3. **Precipitation:** Droplets grow heavy and fall as rain, snow, or hail.\n" +
        "4. **Collection:** Water flows back to rivers and oceans—and the cycle repeats!\n\n*You might be drinking water that a dinosaur splashed in millions of years ago!* 🦕",
    },
    {
      keywords: ['solar system', 'planet', 'planets', 'mars', 'jupiter', 'saturn', 'sun'],
      answer:
        "Our **Solar System** has 8 planets orbiting one star—the **Sun**! 🪐☀️\n\n" +
        "- **Rocky inner planets:** Mercury, Venus, Earth, Mars\n" +
        "- **Gas & ice giants:** Jupiter, Saturn, Uranus, Neptune\n\n" +
        "Fun highlights: **Jupiter** is so big that over 1,300 Earths could fit inside it, and **Venus** spins backward compared to most planets! 🌟",
    },
    {
      keywords: ['cell', 'cells', 'mitochondria', 'nucleus', 'biology'],
      answer:
        "A **cell** is the tiniest unit of life—like a microscopic city inside your body! 🔬\n\n" +
        "- **Nucleus:** City Hall (holds the DNA instructions)\n" +
        "- **Mitochondria:** The Power Plants (turn food into energy)\n" +
        "- **Cell Membrane:** The Security Gate (controls what enters and leaves)\n\n" +
        "Your body has around **30 to 37 trillion cells** working together right now! 🧬",
    },
    {
      keywords: ['magnet', 'magnets', 'magnetic', 'compass', 'poles'],
      answer:
        "A **magnet** creates an invisible **magnetic field** that attracts metals like iron, nickel, and cobalt! 🧲\n\n" +
        "Every magnet has two ends: a **North pole** and a **South pole**:\n" +
        "- **Opposite poles attract** (North pulls South)\n" +
        "- **Same poles repel** (North pushes North away)\n\n" +
        "Even Earth is a giant magnet with a liquid iron core—which is why a compass needle always points north! 🧭",
    },
    {
      keywords: ['dinosaur', 'dinosaurs', 'fossil', 'fossils', 't-rex', 'asteroid'],
      answer:
        "**Dinosaurs** ruled Earth for over 160 million years during the Mesozoic Era! 🦖🦕\n\n" +
        "About 66 million years ago, a massive **asteroid** struck near today's Mexico, kicking up dust that blocked sunlight and cooled the planet. Non-avian dinosaurs went extinct—but **birds** are actually living descendants of small feathered dinosaurs! 🐦",
    },
    {
      keywords: ['ai', 'artificial intelligence', 'robot', 'computer', 'chatbot', 'machine learning'],
      answer:
        "**Artificial Intelligence (AI)** is when computers learn patterns from data so they can recognize images, translate languages, or chat with you! 🤖✨\n\n" +
        "Just like your brain practices math problems until it gets faster, **machine learning** adjusts millions of tiny math weights inside a **neural network** to make smarter predictions.\n\n*And right here at the expo, you're testing an AI science tutor in action!* 🔬",
    },
  ];

  function getOfflineScienceResponse(userPrompt) {
    const q = userPrompt.toLowerCase().trim();

    // Direct / best keyword overlap score
    let bestMatch = null;
    let bestScore = 0;

    for (const entry of OFFLINE_SCIENCE_QA) {
      let score = 0;
      for (const kw of entry.keywords) {
        if (q.includes(kw)) {
          score += kw.includes(' ') ? 3 : 2;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestMatch = entry;
      }
    }

    if (bestMatch && bestScore > 0) {
      return bestMatch.answer;
    }

    // Friendly greeting check
    if (/^(hi|hello|hey|namaste|greetings|good morning|good afternoon)\b/.test(q)) {
      return (
        "Hello there, young scientist! 👋🧬 I'm **JIIVA's CHATBOT**!\n\n" +
        "I'm currently running in **Offline Expo Demo Mode**, and I'd love to explore science with you! Try asking me about:\n" +
        "- **Space:** black holes, rockets, the solar system, gravity 🚀\n" +
        "- **Biology:** DNA, photosynthesis, cells, vaccines 🌿\n" +
        "- **Physics & Earth:** why the sky is blue, electricity, magnets, rainbows, volcanoes ⚡\n\n" +
        "*What are you curious about today?*"
      );
    }

    // Friendly general fallback that steers back to science
    return (
      "Ooh, interesting question! 🤔🔬\n\n" +
      "I'm currently in **Offline Expo Demo Mode** (no live Gemini API connection right now), so my built-in brain holds 20+ favorite science topics!\n\n" +
      "Try asking me one of these:\n" +
      "- *\"Why is the sky blue?\"*\n" +
      "- *\"How do black holes work?\"*\n" +
      "- *\"What is DNA?\"*\n" +
      "- *\"How does a rocket fly?\"*\n" +
      "- *\"Explain photosynthesis simply\"*\n" +
      "- *\"How do magnets or electricity work?\"*\n\n" +
      "*(Tip: Add a free Google Gemini API key in `.env` to unlock unlimited live answers!)* ✨"
    );
  }

  // --------------------------------------------------------------------------
  // DOM References
  // --------------------------------------------------------------------------
  const els = {
    sidebar: document.getElementById('sidebar'),
    sidebarBackdrop: document.getElementById('sidebar-backdrop'),
    sidebarToggleBtn: document.getElementById('sidebar-toggle-btn'),
    sidebarCloseBtn: document.getElementById('sidebar-close-btn'),
    newChatBtn: document.getElementById('new-chat-btn'),
    historyList: document.getElementById('chat-history-list'),
    themeToggleBtn: document.getElementById('theme-toggle-btn'),
    themeIcon: document.getElementById('theme-icon'),
    themeLabel: document.getElementById('theme-label'),
    currentChatTitle: document.getElementById('current-chat-title'),
    modeBadge: document.getElementById('mode-badge'),
    modeBadgeText: document.getElementById('mode-badge-text'),
    clearChatBtn: document.getElementById('clear-chat-btn'),
    chatViewport: document.getElementById('chat-viewport'),
    welcomeScreen: document.getElementById('welcome-screen'),
    messagesContainer: document.getElementById('messages-container'),
    statusBanner: document.getElementById('status-banner'),
    chatForm: document.getElementById('chat-form'),
    chatInput: document.getElementById('chat-input'),
    charCounter: document.getElementById('char-counter'),
    micBtn: document.getElementById('mic-btn'),
    stopBtn: document.getElementById('stop-btn'),
    sendBtn: document.getElementById('send-btn'),
    suggestionGrid: document.getElementById('suggestion-grid'),
  };

  // --------------------------------------------------------------------------
  // App State
  // --------------------------------------------------------------------------
  const state = {
    chats: [],
    activeChatId: null,
    isGenerating: false,
    abortController: null,
    demoTimer: null,
    liveApiAvailable: null,
    modelName: 'gemini-3.5-flash-lite',
    recognition: null,
    isListening: false,
    activeSpeechBtn: null,
  };

  // --------------------------------------------------------------------------
  // Markdown Renderer (marked.js + DOMPurify, with offline safe fallback)
  // --------------------------------------------------------------------------
  if (window.marked) {
    window.marked.setOptions({
      breaks: true,
      gfm: true,
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fallbackMarkdownToHtml(md) {
    const escaped = escapeHtml(md);

    // Extract code blocks first
    const codeBlocks = [];
    let text = escaped.replace(/```([\s\S]*?)```/g, (_, code) => {
      const idx = codeBlocks.length;
      codeBlocks.push(`<pre><code>${code.trim()}</code></pre>`);
      return `__CODE_BLOCK_${idx}__`;
    });

    // Inline code
    text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
    // Bold & Italic
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/\*([^*]+)\*/g, '<em>$1</em>');

    const lines = text.split('\n');
    const out = [];
    let inUl = false;
    let inOl = false;

    const closeLists = () => {
      if (inUl) {
        out.push('</ul>');
        inUl = false;
      }
      if (inOl) {
        out.push('</ol>');
        inOl = false;
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      if (!line) {
        closeLists();
        continue;
      }

      if (line.startsWith('__CODE_BLOCK_')) {
        closeLists();
        out.push(line);
        continue;
      }

      // Simple Markdown Table support
      if (line.startsWith('|') && i + 1 < lines.length && /^\|[\s:|-]+\|/.test(lines[i + 1].trim())) {
        closeLists();
        const headers = line.split('|').slice(1, -1).map((c) => `<th>${c.trim()}</th>`).join('');
        i += 2; // skip separator
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          const cells = lines[i].trim().split('|').slice(1, -1).map((c) => `<td>${c.trim()}</td>`).join('');
          rows.push(`<tr>${cells}</tr>`);
          i++;
        }
        i--;
        out.push(`<table><thead><tr>${headers}</tr></thead><tbody>${rows.join('')}</tbody></table>`);
        continue;
      }

      if (line.startsWith('&gt; ')) {
        closeLists();
        out.push(`<blockquote>${line.slice(5)}</blockquote>`);
        continue;
      }

      if (/^#{1,3}\s+/.test(line)) {
        closeLists();
        const level = line.match(/^#+/)[0].length;
        out.push(`<h${level}>${line.replace(/^#+\s+/, '')}</h${level}>`);
        continue;
      }

      if (/^[-*]\s+/.test(line)) {
        if (inOl) {
          out.push('</ol>');
          inOl = false;
        }
        if (!inUl) {
          out.push('<ul>');
          inUl = true;
        }
        out.push(`<li>${line.replace(/^[-*]\s+/, '')}</li>`);
        continue;
      }

      if (/^\d+\.\s+/.test(line)) {
        if (inUl) {
          out.push('</ul>');
          inUl = false;
        }
        if (!inOl) {
          out.push('<ol>');
          inOl = true;
        }
        out.push(`<li>${line.replace(/^\d+\.\s+/, '')}</li>`);
        continue;
      }

      closeLists();
      out.push(`<p>${line}</p>`);
    }
    closeLists();

    let html = out.join('\n');
    codeBlocks.forEach((block, idx) => {
      html = html.replace(`__CODE_BLOCK_${idx}__`, block);
    });
    return html;
  }

  function renderMarkdown(md) {
    if (window.marked) {
      const rawHtml = window.marked.parse(md);
      return window.DOMPurify ? window.DOMPurify.sanitize(rawHtml) : rawHtml;
    }
    return fallbackMarkdownToHtml(md);
  }

  // --------------------------------------------------------------------------
  // Persistence & Chat Management
  // --------------------------------------------------------------------------
  function generateId() {
    return 'chat_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(state.chats));
      localStorage.setItem(STORAGE_KEYS.ACTIVE_ID, state.activeChatId || '');
    } catch {
      // Ignore storage quota issues
    }
  }

  function loadState() {
    try {
      const savedChats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CHATS) || '[]');
      if (Array.isArray(savedChats) && savedChats.length > 0) {
        state.chats = savedChats;
        const savedActive = localStorage.getItem(STORAGE_KEYS.ACTIVE_ID);
        state.activeChatId = state.chats.some((c) => c.id === savedActive)
          ? savedActive
          : state.chats[0].id;
        return;
      }
    } catch {
      // Fall back to fresh chat
    }
    createNewChat(false);
  }

  function getActiveChat() {
    return state.chats.find((c) => c.id === state.activeChatId) || state.chats[0];
  }

  function createNewChat(shouldFocus = true) {
    if (state.isGenerating) stopGeneration();
    const newChat = {
      id: generateId(),
      title: 'New Science Chat',
      createdAt: Date.now(),
      messages: [],
    };
    state.chats.unshift(newChat);
    state.activeChatId = newChat.id;
    saveState();
    renderSidebar();
    renderChatMessages();
    closeMobileSidebar();
    if (shouldFocus) els.chatInput.focus();
  }

  function switchChat(chatId) {
    if (state.isGenerating) stopGeneration();
    state.activeChatId = chatId;
    saveState();
    renderSidebar();
    renderChatMessages();
    closeMobileSidebar();
  }

  function deleteChat(chatId, event) {
    event.stopPropagation();
    if (state.isGenerating && state.activeChatId === chatId) {
      stopGeneration();
    }
    state.chats = state.chats.filter((c) => c.id !== chatId);
    if (state.chats.length === 0) {
      createNewChat(false);
      return;
    }
    if (state.activeChatId === chatId) {
      state.activeChatId = state.chats[0].id;
    }
    saveState();
    renderSidebar();
    renderChatMessages();
  }

  function clearCurrentChat() {
    if (state.isGenerating) stopGeneration();
    const chat = getActiveChat();
    if (!chat) return;
    chat.messages = [];
    chat.title = 'New Science Chat';
    saveState();
    renderSidebar();
    renderChatMessages();
    hideStatusBanner();
    els.chatInput.focus();
  }

  // --------------------------------------------------------------------------
  // Rendering UI
  // --------------------------------------------------------------------------
  function renderSidebar() {
    els.historyList.innerHTML = '';
    for (const chat of state.chats) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'history-item' + (chat.id === state.activeChatId ? ' active' : '');
      btn.title = chat.title;
      btn.addEventListener('click', () => switchChat(chat.id));

      const titleSpan = document.createElement('span');
      titleSpan.className = 'history-title';
      titleSpan.textContent = chat.title;

      const delBtn = document.createElement('span');
      delBtn.className = 'history-delete';
      delBtn.setAttribute('role', 'button');
      delBtn.setAttribute('aria-label', `Delete ${chat.title}`);
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', (e) => deleteChat(chat.id, e));

      btn.appendChild(titleSpan);
      btn.appendChild(delBtn);
      els.historyList.appendChild(btn);
    }
  }

  function createBotAvatar() {
    const avatar = document.createElement('div');
    avatar.className = 'bot-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.innerHTML = `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="32" cy="32" rx="24" ry="9" transform="rotate(32 32 32)" stroke="#00f5ff" stroke-width="2.5"/>
        <ellipse cx="32" cy="32" rx="24" ry="9" transform="rotate(-32 32 32)" stroke="#a855f7" stroke-width="2.5"/>
        <circle cx="32" cy="32" r="5" fill="#10b981"/>
      </svg>
    `;
    return avatar;
  }

  function stripMarkdownForSpeech(text) {
    return text
      .replace(/```[\s\S]*?```/g, 'Code block omitted.')
      .replace(/[*_`>#|]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function createMessageActions(getRawText) {
    const actions = document.createElement('div');
    actions.className = 'message-actions';

    // Copy button (Clipboard API with execCommand fallback)
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'msg-action-btn';
    copyBtn.innerHTML = '📋 Copy';
    copyBtn.addEventListener('click', async () => {
      const text = getRawText();
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (!copied) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          copied = document.execCommand('copy');
        } catch {
          copied = false;
        }
        document.body.removeChild(ta);
      }

      if (copied) {
        copyBtn.innerHTML = '✅ Copied!';
        copyBtn.classList.add('active');
        setTimeout(() => {
          copyBtn.innerHTML = '📋 Copy';
          copyBtn.classList.remove('active');
        }, 1800);
      } else {
        copyBtn.innerHTML = '⚠️ Copy failed';
      }
    });

    actions.appendChild(copyBtn);

    // Read aloud button (Web Speech synthesis)
    if ('speechSynthesis' in window) {
      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'msg-action-btn';
      speakBtn.innerHTML = '🔊 Read aloud';

      speakBtn.addEventListener('click', () => {
        if (state.activeSpeechBtn === speakBtn && window.speechSynthesis.speaking) {
          window.speechSynthesis.cancel();
          speakBtn.innerHTML = '🔊 Read aloud';
          speakBtn.classList.remove('active');
          state.activeSpeechBtn = null;
          return;
        }

        window.speechSynthesis.cancel();
        if (state.activeSpeechBtn) {
          state.activeSpeechBtn.innerHTML = '🔊 Read aloud';
          state.activeSpeechBtn.classList.remove('active');
        }

        const utterance = new SpeechSynthesisUtterance(stripMarkdownForSpeech(getRawText()));
        utterance.rate = 1.02;
        utterance.pitch = 1.04;
        utterance.onend = () => {
          speakBtn.innerHTML = '🔊 Read aloud';
          speakBtn.classList.remove('active');
          if (state.activeSpeechBtn === speakBtn) state.activeSpeechBtn = null;
        };
        utterance.onerror = () => {
          speakBtn.innerHTML = '🔊 Read aloud';
          speakBtn.classList.remove('active');
          if (state.activeSpeechBtn === speakBtn) state.activeSpeechBtn = null;
        };

        state.activeSpeechBtn = speakBtn;
        speakBtn.innerHTML = '⏹ Stop audio';
        speakBtn.classList.add('active');
        window.speechSynthesis.speak(utterance);
      });

      actions.appendChild(speakBtn);
    }

    return actions;
  }

  function appendMessageElement(role, content, isTyping = false) {
    const row = document.createElement('div');
    row.className = `message-row ${role === 'user' ? 'user' : 'bot'}`;

    const column = document.createElement('div');
    column.className = 'message-column';

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble' + (role === 'assistant' ? ' bot-markdown' : '');

    let rawText = content || '';

    if (role === 'user') {
      bubble.textContent = rawText;
      column.appendChild(bubble);
      row.appendChild(column);
    } else {
      row.appendChild(createBotAvatar());
      if (isTyping) {
        bubble.innerHTML =
          '<div class="typing-indicator" aria-label="JIIVA\'s CHATBOT is thinking">' +
          '<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>' +
          '</div>';
      } else {
        bubble.innerHTML = renderMarkdown(rawText);
      }
      column.appendChild(bubble);

      const actions = createMessageActions(() => rawText);
      if (isTyping) actions.classList.add('hidden');
      column.appendChild(actions);
      row.appendChild(column);

      row._updateContent = (newText) => {
        rawText = newText;
        bubble.innerHTML = renderMarkdown(rawText);
        actions.classList.remove('hidden');
      };
    }

    els.messagesContainer.appendChild(row);
    scrollToBottom();
    return row;
  }

  function renderChatMessages() {
    const chat = getActiveChat();
    if (!chat) return;

    els.currentChatTitle.textContent =
      chat.messages.length > 0 ? chat.title : "JIIVA's CHATBOT";

    els.messagesContainer.innerHTML = '';

    if (chat.messages.length === 0) {
      els.welcomeScreen.classList.remove('hidden');
    } else {
      els.welcomeScreen.classList.add('hidden');
      for (const msg of chat.messages) {
        appendMessageElement(msg.role, msg.content, false);
      }
    }
    scrollToBottom();
  }

  function scrollToBottom() {
    els.chatViewport.scrollTop = els.chatViewport.scrollHeight;
  }

  // --------------------------------------------------------------------------
  // Status Banner & Mode Badge
  // --------------------------------------------------------------------------
  function updateModeBadge(mode, model = state.modelName) {
    els.modeBadge.classList.remove('demo', 'disconnected');
    if (mode === 'connected') {
      state.liveApiAvailable = true;
      els.modeBadgeText.textContent = '🟢 Connected';
      els.modeBadge.title = `Connected to Gemini (${model || 'gemini-3.5-flash-lite'})`;
    } else if (mode === 'demo') {
      state.liveApiAvailable = false;
      els.modeBadge.classList.add('demo');
      els.modeBadgeText.textContent = 'Offline demo mode';
      els.modeBadge.title = 'Using built-in offline science Q&A dictionary';
    } else if (mode === 'server_down') {
      state.liveApiAvailable = false;
      els.modeBadge.classList.add('disconnected');
      els.modeBadgeText.textContent = '🔴 Server not running - start it with npm start';
      els.modeBadge.title = 'Run npm start and open http://localhost:3000';
    } else {
      state.liveApiAvailable = false;
      els.modeBadge.classList.add('disconnected');
      els.modeBadgeText.textContent = '🔴 Not connected';
      els.modeBadge.title = 'Backend or Gemini API key is not connected';
    }
  }

  function showStatusBanner(message) {
    els.statusBanner.innerHTML = '';
    const span = document.createElement('span');
    span.textContent = message;
    const dismiss = document.createElement('button');
    dismiss.type = 'button';
    dismiss.className = 'msg-action-btn';
    dismiss.textContent = 'Dismiss';
    dismiss.addEventListener('click', hideStatusBanner);
    els.statusBanner.appendChild(span);
    els.statusBanner.appendChild(dismiss);
    els.statusBanner.classList.remove('hidden');
  }

  function hideStatusBanner() {
    els.statusBanner.classList.add('hidden');
  }

  async function checkBackendHealth() {
    if (window.location.protocol === 'file:') {
      updateModeBadge('server_down');
      showStatusBanner(
        '⚠️ Opened via file:// — run "npm start" (or start.bat) and open http://localhost:3000 instead.'
      );
      return;
    }

    try {
      const res = await fetch('/api/health');
      if (!res.ok) throw new Error('Health check failed');
      const data = await res.json();
      if (data.model) state.modelName = data.model;
      if (data.status === 'ok' && data.keyLoaded === true) {
        updateModeBadge('connected', state.modelName);
      } else {
        updateModeBadge('disconnected');
        showStatusBanner('🔑 Server running, but GEMINI_API_KEY is missing in .env.');
      }
    } catch {
      updateModeBadge('server_down');
    }
  }

  // --------------------------------------------------------------------------
  // Sending, Live Gemini SSE Streaming, & Offline Demo Typewriter
  // --------------------------------------------------------------------------
  function setGeneratingUI(active) {
    state.isGenerating = active;
    els.stopBtn.classList.toggle('hidden', !active);
    els.sendBtn.classList.toggle('hidden', active);
    updateSendButtonState();
  }

  function stopGeneration() {
    if (state.abortController) {
      state.abortController.abort();
      state.abortController = null;
    }
    if (state.demoTimer) {
      clearInterval(state.demoTimer);
      state.demoTimer = null;
    }
    setGeneratingUI(false);
  }

  function streamTextTypewriter(fullText, botRow, chat, onComplete) {
    const tokens = fullText.split(/(\s+)/); // preserve spaces & newlines
    let index = 0;
    let accumulated = '';

    state.demoTimer = setInterval(() => {
      if (!state.isGenerating) {
        clearInterval(state.demoTimer);
        state.demoTimer = null;
        if (accumulated) {
          chat.messages.push({ role: 'assistant', content: accumulated });
          saveState();
        }
        onComplete?.();
        return;
      }

      const step = Math.min(index + 3, tokens.length);
      for (; index < step; index++) {
        accumulated += tokens[index];
      }

      botRow._updateContent(accumulated);
      scrollToBottom();

      if (index >= tokens.length) {
        clearInterval(state.demoTimer);
        state.demoTimer = null;
        chat.messages.push({ role: 'assistant', content: accumulated });
        saveState();
        setGeneratingUI(false);
        onComplete?.();
      }
    }, 28);
  }

  async function sendMessage(rawPrompt) {
    const prompt = (rawPrompt ?? els.chatInput.value).trim();
    if (!prompt || state.isGenerating) return;

    const chat = getActiveChat();
    if (!chat) return;

    // Update chat title from first question
    if (chat.messages.length === 0) {
      chat.title = prompt.length > 36 ? prompt.slice(0, 36) + '…' : prompt;
      els.welcomeScreen.classList.add('hidden');
      els.currentChatTitle.textContent = chat.title;
    }

    chat.messages.push({ role: 'user', content: prompt });
    saveState();
    renderSidebar();
    appendMessageElement('user', prompt);

    // Reset input
    els.chatInput.value = '';
    autoResizeTextarea();
    updateCharCounter();

    setGeneratingUI(true);
    const botRow = appendMessageElement('assistant', '', true);

    const controller = new AbortController();
    state.abortController = controller;

    // Build full conversation history in { role: 'user' | 'model', text } format
    const payloadMessages = chat.messages.map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      text: m.content,
    }));

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: payloadMessages }),
        signal: controller.signal,
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        const apiError = new Error(data?.error || `Request failed (${response.status})`);
        apiError.status = response.status;
        throw apiError;
      }

      const replyText = (data?.reply || '').trim();
      if (!replyText) {
        throw new Error('Gemini returned an empty reply.');
      }

      if (data?.model) {
        state.modelName = data.model;
      }
      updateModeBadge('connected', state.modelName);
      hideStatusBanner();

      state.abortController = null;
      streamTextTypewriter(replyText, botRow, chat);
    } catch (err) {
      if (err.name === 'AbortError') {
        botRow._updateContent('*Generation stopped.* ⏹️');
        setGeneratingUI(false);
        state.abortController = null;
        return;
      }

      // Show a friendly error message and fall back to Offline demo mode
      updateModeBadge('demo');

      const status = err.status || 0;
      const errMsgLower = (err.message || '').toLowerCase();
      const isInvalidKey =
        status === 401 ||
        status === 403 ||
        status === 503 ||
        /api[\s_-]?key|unauthorized|permission|invalid.*key|not configured|missing/.test(errMsgLower);

      if (status === 429) {
        showStatusBanner(
          '⏳ Rate limit reached (429): Too many Gemini requests right now. Switched to Offline demo mode!'
        );
      } else if (isInvalidKey) {
        showStatusBanner(
          '🔑 Invalid or missing Gemini API key. Check GEMINI_API_KEY in .env — showing Offline demo mode reply!'
        );
      } else if (status >= 400) {
        showStatusBanner(
          `⚠️ Gemini server notice (${status}): ${err.message}. Switched to Offline demo mode!`
        );
      } else {
        showStatusBanner(
          '⚡ Could not reach the server or internet. Switched to Offline demo mode!'
        );
      }

      state.abortController = null;
      const demoReply = getOfflineScienceResponse(prompt);
      streamTextTypewriter(demoReply, botRow, chat);
    }
  }

  // --------------------------------------------------------------------------
  // Input UX, Theme Toggle, Mobile Drawer, Voice Input
  // --------------------------------------------------------------------------
  function autoResizeTextarea() {
    els.chatInput.style.height = 'auto';
    els.chatInput.style.height = Math.min(els.chatInput.scrollHeight, 160) + 'px';
  }

  function updateCharCounter() {
    const len = els.chatInput.value.length;
    els.charCounter.textContent = `${len} / 1000`;
    els.charCounter.classList.toggle('near-limit', len >= 850);
    updateSendButtonState();
  }

  function updateSendButtonState() {
    const hasText = els.chatInput.value.trim().length > 0;
    els.sendBtn.disabled = !hasText || state.isGenerating;
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
    if (theme === 'light') {
      els.themeIcon.textContent = '☀️';
      els.themeLabel.textContent = 'Light Mode';
    } else {
      els.themeIcon.textContent = '🌙';
      els.themeLabel.textContent = 'Dark Mode';
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  function openMobileSidebar() {
    els.sidebar.classList.add('open');
    els.sidebarBackdrop.classList.add('open');
  }

  function closeMobileSidebar() {
    els.sidebar.classList.remove('open');
    els.sidebarBackdrop.classList.remove('open');
  }

  function initVoiceInput() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      els.micBtn.addEventListener('click', () => {
        showStatusBanner('🎤 Voice input is supported in Chrome or Edge browsers.');
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;
    state.recognition = recognition;

    let baseText = '';

    recognition.onstart = () => {
      state.isListening = true;
      baseText = els.chatInput.value.trim();
      els.micBtn.classList.add('listening');
      els.micBtn.title = 'Listening... Click to stop';
    };

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      els.chatInput.value = (baseText ? baseText + ' ' : '') + transcript.trim();
      autoResizeTextarea();
      updateCharCounter();
    };

    recognition.onerror = (event) => {
      if (event.error !== 'aborted') {
        showStatusBanner(`🎤 Mic notice: ${event.error}. Please check microphone permissions.`);
      }
    };

    recognition.onend = () => {
      state.isListening = false;
      els.micBtn.classList.remove('listening');
      els.micBtn.title = 'Voice input (Web Speech API)';
      els.chatInput.focus();
    };

    els.micBtn.addEventListener('click', () => {
      if (state.isListening) {
        recognition.stop();
      } else {
        try {
          recognition.start();
        } catch {
          // Ignore double-start errors
        }
      }
    });
  }

  // --------------------------------------------------------------------------
  // Subtle Floating Molecule / Particle Canvas Background
  // --------------------------------------------------------------------------
  function initParticles() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = Math.min(48, Math.max(20, Math.floor((width * height) / 30000)));
    const palette = ['#00f5ff', '#a855f7', '#10b981'];

    const particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.38,
      vy: (Math.random() - 0.5) * 0.38,
      r: 1.6 + Math.random() * 2.2,
      color: palette[i % palette.length],
    }));

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const dotAlpha = isLight ? 0.35 : 0.55;
      const lineAlpha = isLight ? 0.08 : 0.12;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = dotAlpha;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = lineAlpha * (1 - dist / 145);
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      if (!prefersReduced) {
        requestAnimationFrame(drawFrame);
      }
    }

    drawFrame();
  }

  // --------------------------------------------------------------------------
  // Event Wiring & Boot
  // --------------------------------------------------------------------------
  function bindEvents() {
    els.newChatBtn.addEventListener('click', () => createNewChat(true));
    els.clearChatBtn.addEventListener('click', clearCurrentChat);
    els.themeToggleBtn.addEventListener('click', toggleTheme);
    els.sidebarToggleBtn.addEventListener('click', openMobileSidebar);
    els.sidebarCloseBtn.addEventListener('click', closeMobileSidebar);
    els.sidebarBackdrop.addEventListener('click', closeMobileSidebar);
    els.stopBtn.addEventListener('click', stopGeneration);

    els.chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      sendMessage();
    });

    els.chatInput.addEventListener('input', () => {
      autoResizeTextarea();
      updateCharCounter();
    });

    els.chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (!els.sendBtn.disabled) {
          sendMessage();
        }
      }
    });

    els.suggestionGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.suggestion-card');
      if (!card) return;
      const prompt = card.getAttribute('data-prompt');
      if (prompt) sendMessage(prompt);
    });
  }

  function init() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
    applyTheme(savedTheme);
    loadState();
    renderSidebar();
    renderChatMessages();
    updateCharCounter();
    bindEvents();
    initVoiceInput();
    initParticles();
    checkBackendHealth();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
