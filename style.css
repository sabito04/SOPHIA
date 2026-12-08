"use strict";

/* =========================================
   SOPHIA AI — APPLICATION PRINCIPALE
   Version : 2.0
========================================= */

const API_URL = "https://sophia-ai.jnyvenermacenat.workers.dev/api/chat";

const STORAGE_KEY = "sophia_chats";
const SETTINGS_KEY = "sophia_settings";

const $ = id => document.getElementById(id);

/* =========================================
   ÉLÉMENTS HTML
========================================= */

const el = {
  sidebar: $("sidebar"),
  menuButton: $("menuButton"),
  closeSidebar: $("closeSidebar"),
  newChat: $("newChat"),
  history: $("history"),
  searchChats: $("searchChats"),
  settingsButton: $("settingsButton"),

  conversation: $("conversation"),
  welcome: $("welcome"),
  messages: $("messages"),
  typingIndicator: $("typingIndicator"),

  chatForm: $("chatForm"),
  messageInput: $("messageInput"),
  sendButton: $("sendButton"),

  fileInput: $("fileInput"),
  cameraInput: $("cameraInput"),
  galleryButton: $("galleryButton"),
  cameraButton: $("cameraButton"),
  imagePreview: $("imagePreview"),
  previewImage: $("previewImage"),
  removeImage: $("removeImage"),

  voiceButton: $("voiceButton"),
  soundButton: $("soundButton"),
  voiceStatus: $("voiceStatus"),
  voiceStatusText: $("voiceStatusText"),

  settingsModal: $("settingsModal"),
  closeSettings: $("closeSettings"),
  themeSelect: $("themeSelect"),
  fontSizeSelect: $("fontSizeSelect"),
  languageSelect: $("languageSelect"),
  voiceSelect: $("voiceSelect"),
  voiceRate: $("voiceRate"),
  testVoice: $("testVoice"),
  speechToggle: $("speechToggle"),
  enterToSend: $("enterToSend"),
  deleteHistory: $("deleteHistory"),
  resetSettings: $("resetSettings"),
  saveSettings: $("saveSettings"),

  searchModal: $("searchModal"),
  closeSearch: $("closeSearch"),
  searchInput: $("searchInput"),
  searchResults: $("searchResults"),

  toast: $("toast")
};

/* =========================================
   DONNÉES
========================================= */

let chats = [];
let currentChatId = null;
let selectedImage = null;
let isWaiting = false;
let recognition = null;
let isListening = false;
let toastTimer = null;

const DEFAULT_SETTINGS = {
  theme: "dark",
  fontSize: "medium",
  language: "fr",
  voice: "",
  voiceRate: 1,
  speech: true,
  enterToSend: true
};

let settings = { ...DEFAULT_SETTINGS };

/* =========================================
   OUTILS
========================================= */

function createId() {
  return Date.now().toString(36) +
    Math.random().toString(36).slice(2, 8);
}

function safeParse(value, fallback) {
  try {
    return JSON.parse(value) ?? fallback;
  } catch {
    return fallback;
  }
}

function saveChats() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  } catch (error) {
    console.error("Erreur sauvegarde conversations :", error);
  }
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error("Erreur sauvegarde paramètres :", error);
  }
}

function loadData() {
  chats = safeParse(
    localStorage.getItem(STORAGE_KEY),
    []
  );

  settings = {
    ...DEFAULT_SETTINGS,
    ...safeParse(
      localStorage.getItem(SETTINGS_KEY),
      {}
    )
  };

  if (!Array.isArray(chats)) chats = [];
}

/* =========================================
   NOTIFICATIONS
========================================= */

function showToast(message) {
  if (!el.toast) return;

  el.toast.textContent = message;
  el.toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    el.toast.classList.remove("show");
  }, 3000);
}

/* =========================================
   TEXTE
========================================= */

function cleanText(text) {
  return String(text || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/~~(.*?)~~/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

/* =========================================
   CONVERSATIONS
========================================= */

function createChat() {
  const chat = {
    id: createId(),
    title: "Nouvelle conversation",
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  chats.unshift(chat);
  currentChatId = chat.id;

  saveChats();
  renderHistory();
  renderMessages();

  if (el.welcome) el.welcome.hidden = false;
  if (el.messages) el.messages.innerHTML = "";

  closeSidebar();
  el.messageInput?.focus();
}

function getCurrentChat() {
  return chats.find(chat => chat.id === currentChatId);
}

function updateChatTitle(chat) {
  if (chat.title !== "Nouvelle conversation") return;

  const firstMessage = chat.messages.find(
    message => message.role === "user"
  );

  if (firstMessage) {
    chat.title = firstMessage.content
      .slice(0, 40) || "Nouvelle conversation";
  }
}

function deleteChat(id) {
  chats = chats.filter(chat => chat.id !== id);

  if (currentChatId === id) {
    currentChatId = chats[0]?.id || null;
  }

  if (!currentChatId) {
    createChat();
    return;
  }

  saveChats();
  renderHistory();
  renderMessages();
}

function renderHistory(filter = "") {
  if (!el.history) return;

  el.history.innerHTML = "";

  const filtered = chats.filter(chat =>
    chat.title.toLowerCase().includes(filter.toLowerCase())
  );

  filtered.forEach(chat => {
    const item = document.createElement("div");
    item.className = "history-item";

    if (chat.id === currentChatId) {
      item.classList.add("active");
    }

    const title = document.createElement("span");
    title.textContent = chat.title;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.title = "Supprimer";

    remove.addEventListener("click", event => {
      event.stopPropagation();

      if (confirm("Supprimer cette conversation ?")) {
        deleteChat(chat.id);
      }
    });

    item.append(title, remove);

    item.addEventListener("click", () => {
      currentChatId = chat.id;
      renderHistory();
      renderMessages();
      closeSidebar();
    });

    el.history.appendChild(item);
  });
}

/* =========================================
   AFFICHAGE DES MESSAGES
========================================= */

function renderMessages() {
  if (!el.messages) return;

  const chat = getCurrentChat();

  el.messages.innerHTML = "";

  const hasMessages = !!chat?.messages.length;

  if (el.welcome) {
    el.welcome.hidden = hasMessages;
  }

  if (!chat) return;

  chat.messages.forEach(message => {
    addMessageToDOM(message.role, message.content, false);
  });
}

function addMessageToDOM(role, content, animate = true) {
  if (!el.messages) return;

  const wrapper = document.createElement("div");
  wrapper.className = `message ${role}`;

  if (animate) wrapper.classList.add("message-animate");

  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.textContent = role === "assistant" ? "S" : "Y";

  const body = document.createElement("div");
  body.className = "message-content";

  const text = document.createElement("div");
  text.className = "message-text";
  text.textContent = content;

  body.appendChild(text);
  wrapper.append(avatar, body);

  el.messages.appendChild(wrapper);

  el.messages.scrollTop = el.messages.scrollHeight;
}

/* =========================================
   INDICATEUR DE RÉPONSE
========================================= */

function showTyping(show) {
  if (el.typingIndicator) {
    el.typingIndicator.hidden = !show;
  }

  if (el.sendButton) {
    el.sendButton.disabled = show;
  }
}

/* =========================================
   LANGUES
========================================= */

function getLanguageName(language) {
  const languages = {
    fr: "français",
    en: "anglais",
    ht: "créole haïtien",
    es: "espagnol"
  };

  return languages[language] || "français";
}

/* =========================================
   MÉTÉO
========================================= */

function isWeatherQuestion(text) {
  return /\b(météo|temps qu'il fait|temperature|température|pluie|pleut|orage|vent|weather|forecast|clima|lapli|tanperati)\b/i
    .test(text);
}

function getPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Géolocalisation non disponible."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      position => resolve(position.coords),
      error => reject(error),
      {
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 300000
      }
    );
  });
}

function describeWeather(code) {
  const descriptions = {
    0: "ciel dégagé",
    1: "principalement dégagé",
    2: "partiellement nuageux",
    3: "couvert",
    45: "brouillard",
    48: "brouillard givrant",
    51: "bruine légère",
    53: "bruine modérée",
    55: "bruine forte",
    61: "pluie légère",
    63: "pluie modérée",
    65: "pluie forte",
    71: "neige légère",
    73: "neige modérée",
    75: "neige forte",
    80: "averses légères",
    81: "averses modérées",
    82: "averses fortes",
    95: "orage",
    96: "orage avec grêle légère",
    99: "orage avec grêle forte"
  };

  return descriptions[code] || "conditions météorologiques variables";
}

async function getWeatherContext() {
  try {
    const coords = await getPosition();

    const url = new URL(
      "https://api.open-meteo.com/v1/forecast"
    );

    url.search = new URLSearchParams({
      latitude: coords.latitude,
      longitude: coords.longitude,
      current: [
        "temperature_2m",
        "relative_humidity_2m",
        "apparent_temperature",
        "precipitation",
        "weather_code",
        "wind_speed_10m"
      ].join(","),
      daily: [
        "weather_code",
        "temperature_2m_max",
        "temperature_2m_min",
        "precipitation_probability_max"
      ].join(","),
      forecast_days: "3",
      timezone: "auto"
    });

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Impossible de récupérer la météo.");
    }

    const data = await response.json();
    const current = data.current;
    const daily = data.daily;

    return `
INFORMATIONS MÉTÉOROLOGIQUES ACTUELLES :
Température : ${current.temperature_2m} °C.
Ressenti : ${current.apparent_temperature} °C.
Conditions : ${describeWeather(current.weather_code)}.
Humidité : ${current.relative_humidity_2m} %.
Vent : ${current.wind_speed_10m} km/h.
Précipitations : ${current.precipitation} mm.

PRÉVISIONS :
${daily.time.map((date, index) =>
  `${date} : ${describeWeather(daily.weather_code[index])},
minimum ${daily.temperature_2m_min[index]} °C,
maximum ${daily.temperature_2m_max[index]} °C,
probabilité de pluie ${daily.precipitation_probability_max[index]} %.`
).join("\n")}

Utilise ces données pour répondre clairement.
Ne prétends pas connaître une donnée absente.
    `.trim();

  } catch (error) {
    console.error("Météo :", error);

    return `
La météo n'a pas pu être récupérée.
Explique à l'utilisateur qu'il doit autoriser
la localisation et vérifier sa connexion Internet.
    `.trim();
  }
}

/* =========================================
   PROMPT SOPHIA
========================================= */

function getSystemPrompt(weatherContext = "") {
  return `
Tu es SOPHIA AI, une assistante intelligente, naturelle,
utile, respectueuse et multilingue.

IDENTITÉ :
- Ton nom est SOPHIA.
- Tu es une intelligence artificielle.
- Tu communiques naturellement.
- Tu aides dans les études, les sciences,
  la technologie et la vie quotidienne.

LANGUE :
Réponds en ${getLanguageName(settings.language)}.
Adapte-toi si l'utilisateur demande une autre langue.

COMPORTEMENT :
- Donne des réponses claires et précises.
- Explique les sujets difficiles simplement.
- Ne répète pas inutilement les questions.
- Ne prétends jamais avoir effectué une action
  que tu n'as pas réellement effectuée.
- Si tu ne connais pas une information,
  dis-le honnêtement.
- N'invente pas de sources ni de faits.
- N'utilise pas excessivement les emojis.
- Ne lis pas à voix haute les symboles Markdown.
- N'annonce pas les titres avec des caractères spéciaux.

MÉTÉO :
${weatherContext || "Aucune donnée météo supplémentaire."}

IMPORTANT :
Tu n'as pas automatiquement accès à Internet,
aux fichiers du téléphone ou à ses applications.
Ne prétends pas pouvoir les contrôler.
  `.trim();
}

/* =========================================
   APPEL DE L'IA
========================================= */

async function askSophia(weatherContext = "") {
  const chat = getCurrentChat();

  if (!chat) {
    throw new Error("Aucune conversation active.");
  }

  const messages = [
    {
      role: "system",
      content: getSystemPrompt(weatherContext)
    },
    ...chat.messages.slice(-30).map(message => ({
      role: message.role,
      content: message.content
    }))
  ];

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ messages })
  });

  if (!response.ok) {
    throw new Error(
      `Erreur du serveur : ${response.status}`
    );
  }

  const data = await response.json();

  const reply =
    data.reply ||
    data.response ||
    data.message ||
    data.choices?.[0]?.message?.content;

  if (!reply || typeof reply !== "string") {
    throw new Error("La réponse de SOPHIA est vide.");
  }

  return reply.trim();
}

/* =========================================
   ENVOI DES MESSAGES
========================================= */

async function sendMessage(text) {
  const content = String(text || "").trim();

  if (!content || isWaiting) return;

  if (!currentChatId) createChat();

  const chat = getCurrentChat();

  if (!chat) return;

  chat.messages.push({
    role: "user",
    content,
    timestamp: Date.now()
  });

  chat.updatedAt = Date.now();

  updateChatTitle(chat);
  saveChats();
  renderHistory();

  addMessageToDOM("user", content);

  if (el.messageInput) {
    el.messageInput.value = "";
    el.messageInput.style.height = "auto";
  }

  clearSelectedImage();

  isWaiting = true;
  showTyping(true);

  try {
    let weatherContext = "";

    if (isWeatherQuestion(content)) {
      weatherContext = await getWeatherContext();
    }

    const reply = await askSophia(weatherContext);

    chat.messages.push({
      role: "assistant",
      content: reply,
      timestamp: Date.now()
    });

    chat.updatedAt = Date.now();

    saveChats();

    addMessageToDOM("assistant", reply);

    if (settings.speech) {
      speak(reply);
    }

  } catch (error) {
    console.error(error);

    const errorMessage =
      "Je rencontre un problème de connexion. Vérifie Internet et réessaie.";

    addMessageToDOM("assistant", errorMessage);

    showToast(error.message || "Erreur de connexion.");

  } finally {
    isWaiting = false;
    showTyping(false);
    el.messageInput?.focus();
  }
}

/* =========================================
   VOIX DE SOPHIA
========================================= */

function getAvailableVoices() {
  return window.speechSynthesis
    ? speechSynthesis.getVoices()
    : [];
}

function loadVoices() {
  if (!el.voiceSelect) return;

  const voices = getAvailableVoices();

  el.voiceSelect.innerHTML = "";

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Voix automatique";

  el.voiceSelect.appendChild(defaultOption);

  voices.forEach(voice => {
    const option = document.createElement("option");

    option.value = voice.name;
    option.textContent = `${voice.name} (${voice.lang})`;

    el.voiceSelect.appendChild(option);
  });

  el.voiceSelect.value = settings.voice || "";
}

function speak(text) {
  if (!window.speechSynthesis || !settings.speech) return;

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(
    cleanText(text)
  );

  const voices = getAvailableVoices();

  const selectedVoice = voices.find(
    voice => voice.name === settings.voice
  );

  if (selectedVoice) {
    utterance.voice = selectedVoice;
  } else {
    utterance.lang =
      settings.language === "ht"
        ? "fr-HT"
        : settings.language === "en"
          ? "en-US"
          : settings.language === "es"
            ? "es-ES"
            : "fr-FR";
  }

  utterance.rate = Number(settings.voiceRate) || 1;

  utterance.onstart = () => {
    document.body.classList.add("sophia-speaking");
  };

  utterance.onend = () => {
    document.body.classList.remove("sophia-speaking");
  };

  utterance.onerror = () => {
    document.body.classList.remove("sophia-speaking");
  };

  speechSynthesis.speak(utterance);
}

/* =========================================
   RECONNAISSANCE VOCALE
========================================= */

function initializeRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    if (el.voiceButton) {
      el.voiceButton.disabled = true;
      el.voiceButton.title = "Reconnaissance vocale non disponible";
    }

    return;
  }

  recognition = new SpeechRecognition();

  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.lang =
    settings.language === "en"
      ? "en-US"
      : settings.language === "ht"
        ? "fr-FR"
        : settings.language === "es"
          ? "es-ES"
          : "fr-FR";

  recognition.onstart = () => {
    isListening = true;
    el.voiceStatus?.classList.add("active");

    if (el.voiceStatusText) {
      el.voiceStatusText.textContent = "Je vous écoute...";
    }
  };

  recognition.onresult = event => {
    const transcript =
      event.results[0][0].transcript;

    if (el.messageInput) {
      el.messageInput.value = transcript;
      el.messageInput.focus();
    }
  };

  recognition.onerror = event => {
    console.error("Reconnaissance vocale :", event.error);
    showToast("La reconnaissance vocale a échoué.");
  };

  recognition.onend = () => {
    isListening = false;
    el.voiceStatus?.classList.remove("active");

    if (el.voiceStatusText) {
      el.voiceStatusText.textContent = "";
    }
  };
}

function toggleRecognition() {
  if (!recognition) {
    showToast("Microphone non disponible.");
    return;
  }

  if (isListening) {
    recognition.stop();
  } else {
    recognition.lang =
      settings.language === "en"
        ? "en-US"
        : settings.language === "ht"
          ? "fr-FR"
          : settings.language === "es"
            ? "es-ES"
            : "fr-FR";

    recognition.start();
  }
}

/* =========================================
   IMAGES — APERÇU LOCAL
========================================= */

function previewImage(file) {
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    showToast("Choisis un fichier image.");
    return;
  }

  selectedImage = file;

  const reader = new FileReader();

  reader.onload = () => {
    if (el.previewImage) {
      el.previewImage.src = reader.result;
    }

    if (el.imagePreview) {
      el.imagePreview.hidden = false;
    }
  };

  reader.readAsDataURL(file);

  showToast(
    "Image sélectionnée. L'analyse d'image doit encore être ajoutée au Worker."
  );
}

function clearSelectedImage() {
  selectedImage = null;

  if (el.fileInput) el.fileInput.value = "";
  if (el.cameraInput) el.cameraInput.value = "";

  if (el.previewImage) {
    el.previewImage.removeAttribute("src");
  }

  if (el.imagePreview) {
    el.imagePreview.hidden = true;
  }
}

/* =========================================
   PARAMÈTRES
========================================= */

function applySettings() {
  document.body.dataset.theme = settings.theme;
  document.body.dataset.fontSize = settings.fontSize;

  if (el.themeSelect) {
    el.themeSelect.value = settings.theme;
  }

  if (el.fontSizeSelect) {
    el.fontSizeSelect.value = settings.fontSize;
  }

  if (el.languageSelect) {
    el.languageSelect.value = settings.language;
  }

  if (el.voiceRate) {
    el.voiceRate.value = settings.voiceRate;
  }

  if (el.speechToggle) {
    el.speechToggle.checked = settings.speech;
  }

  if (el.enterToSend) {
    el.enterToSend.checked = settings.enterToSend;
  }

  loadVoices();
}

function readSettings() {
  settings.theme = el.themeSelect?.value || "dark";
  settings.fontSize = el.fontSizeSelect?.value || "medium";
  settings.language = el.languageSelect?.value || "fr";
  settings.voice = el.voiceSelect?.value || "";
  settings.voiceRate = Number(el.voiceRate?.value || 1);
  settings.speech = el.speechToggle?.checked ?? true;
  settings.enterToSend = el.enterToSend?.checked ?? true;

  saveSettings();
  applySettings();

  if (recognition) {
    recognition.lang =
      settings.language === "en"
        ? "en-US"
        : settings.language === "ht"
          ? "fr-FR"
          : settings.language === "es"
            ? "es-ES"
            : "fr-FR";
  }

  showToast("Paramètres enregistrés.");
}

function resetSettings() {
  if (!confirm("Réinitialiser les paramètres ?")) return;

  settings = { ...DEFAULT_SETTINGS };

  saveSettings();
  applySettings();

  showToast("Paramètres réinitialisés.");
}

function clearAllHistory() {
  if (!confirm("Supprimer toutes les conversations ?")) return;

  chats = [];
  currentChatId = null;

  saveChats();
  createChat();

  showToast("Historique supprimé.");
}

/* =========================================
   MODALES
========================================= */

function openSettings() {
  if (el.settingsModal) {
    el.settingsModal.hidden = false;
  }

  applySettings();
}

function closeSettings() {
  if (el.settingsModal) {
    el.settingsModal.hidden = true;
  }
}

function openSearch() {
  if (el.searchModal) {
    el.searchModal.hidden = false;
  }

  el.searchInput?.focus();
}

function closeSearch() {
  if (el.searchModal) {
    el.searchModal.hidden = true;
  }
}

function searchHistory(query) {
  if (!el.searchResults) return;

  el.searchResults.innerHTML = "";

  const q = query.toLowerCase().trim();

  if (!q) return;

  chats.forEach(chat => {
    const matches = chat.messages.filter(message =>
      message.content.toLowerCase().includes(q)
    );

    if (!matches.length) return;

    const item = document.createElement("button");
    item.type = "button";
    item.className = "search-result";

    const title = document.createElement("strong");
    title.textContent = chat.title;

    const preview = document.createElement("span");
    preview.textContent = matches[0].content.slice(0, 100);

    item.append(title, preview);

    item.addEventListener("click", () => {
      currentChatId = chat.id;

      renderMessages();
      renderHistory();

      closeSearch();
      closeSidebar();
    });

    el.searchResults.appendChild(item);
  });
}

/* =========================================
   BARRE LATÉRALE
========================================= */

function openSidebar() {
  el.sidebar?.classList.add("open");
}

function closeSidebar() {
  el.sidebar?.classList.remove("open");
}

/* =========================================
   ÉVÉNEMENTS
========================================= */

function initializeEvents() {

  el.chatForm?.addEventListener("submit", event => {
    event.preventDefault();
    sendMessage(el.messageInput?.value);
  });

  el.messageInput?.addEventListener("keydown", event => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      settings.enterToSend
    ) {
      event.preventDefault();
      el.chatForm?.requestSubmit();
    }
  });

  el.messageInput?.addEventListener("input", () => {
    el.messageInput.style.height = "auto";

    el.messageInput.style.height =
      Math.min(el.messageInput.scrollHeight, 180) + "px";
  });

  el.newChat?.addEventListener("click", createChat);

  el.menuButton?.addEventListener("click", openSidebar);
  el.closeSidebar?.addEventListener("click", closeSidebar);

  el.settingsButton?.addEventListener("click", openSettings);
  el.closeSettings?.addEventListener("click", closeSettings);

  el.saveSettings?.addEventListener("click", () => {
    readSettings();
    closeSettings();
  });

  el.resetSettings?.addEventListener("click", resetSettings);
  el.deleteHistory?.addEventListener("click", clearAllHistory);

  el.searchChats?.addEventListener("click", openSearch);
  el.closeSearch?.addEventListener("click", closeSearch);

  el.searchInput?.addEventListener("input", event => {
    searchHistory(event.target.value);
  });

  el.voiceButton?.addEventListener("click", toggleRecognition);

  el.soundButton?.addEventListener("click", () => {
    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();
      document.body.classList.remove("sophia-speaking");
    } else {
      const chat = getCurrentChat();
      const lastReply = chat?.messages
        .filter(message => message.role === "assistant")
        .at(-1);

      if (lastReply) speak(lastReply.content);
    }
  });

  el.galleryButton?.addEventListener("click", () => {
    el.fileInput?.click();
  });

  el.cameraButton?.addEventListener("click", () => {
    el.cameraInput?.click();
  });

  el.fileInput?.addEventListener("change", event => {
    previewImage(event.target.files[0]);
  });

  el.cameraInput?.addEventListener("change", event => {
    previewImage(event.target.files[0]);
  });

  el.removeImage?.addEventListener("click", clearSelectedImage);

  el.suggestionButtons = document.querySelectorAll(".suggestion");

  el.suggestionButtons.forEach(button => {
    button.addEventListener("click", () => {
      const prompt = button.dataset.prompt;

      if (prompt) sendMessage(prompt);
    });
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeSidebar();
      closeSettings();
      closeSearch();
    }
  });
}

/* =========================================
   INITIALISATION
========================================= */

function initializeSophia() {
  loadData();
  applySettings();
  initializeRecognition();
  initializeEvents();

  if (chats.length === 0) {
    createChat();
  } else {
    currentChatId = chats[0].id;
    renderHistory();
    renderMessages();
  }

  if (window.speechSynthesis) {
    speechSynthesis.onvoiceschanged = loadVoices;
  }

  console.log("SOPHIA AI est initialisée.");
}

document.addEventListener("DOMContentLoaded", initializeSophia);
