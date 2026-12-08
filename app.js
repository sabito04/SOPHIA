"use strict";

/* =====================================
   SOPHIA AI — APPLICATION PRINCIPALE
===================================== */

const API_URL = "https://sophia-ai.jnyvenermacenat.workers.dev/api/chat";

const STORAGE_KEY = "sophia_chats";
const SETTINGS_KEY = "sophia_settings";

const $ = id => document.getElementById(id);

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

const DEFAULT_SETTINGS = {
  theme: "dark",
  fontSize: "medium",
  language: "fr",
  voice: "",
  voiceRate: 1,
  speech: true,
  enterToSend: true
};

let chats = loadData(STORAGE_KEY, []);
let settings = {
  ...DEFAULT_SETTINGS,
  ...loadData(SETTINGS_KEY, {})
};

let currentChatId = null;
let selectedImage = null;
let isSending = false;
let recognition = null;
let isListening = false;
let availableVoices = [];

/* =====================================
   STORAGE
===================================== */

function loadData(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error("Erreur de stockage :", error);
    return fallback;
  }
}

function saveChats() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  } catch (error) {
    showToast("Impossible de sauvegarder les conversations.");
  }
}

function saveSettingsData() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function createId() {
  return Date.now().toString(36) +
    Math.random().toString(36).slice(2, 8);
}

/* =====================================
   NOTIFICATIONS
===================================== */

let toastTimer;

function showToast(message) {
  if (!el.toast) return;

  el.toast.textContent = message;
  el.toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    el.toast.classList.remove("show");
  }, 2800);
}

/* =====================================
   TEXT CLEANING
===================================== */

function cleanText(text) {
  return String(text || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/~~(.*?)~~/g, "$1")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/[>#*_~`]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/* =====================================
   CHAT MANAGEMENT
===================================== */

function getCurrentChat() {
  return chats.find(chat => chat.id === currentChatId);
}

function createChat() {
  const chat = {
    id: createId(),
    title: "Nouvelle conversation",
    messages: [],
    createdAt: Date.now()
  };

  chats.unshift(chat);
  currentChatId = chat.id;

  saveChats();
  renderHistory();
  renderMessages();

  if (el.messageInput) {
    el.messageInput.focus();
  }

  closeSidebarMobile();
}

function selectChat(id) {
  const chat = chats.find(item => item.id === id);
  if (!chat) return;

  currentChatId = id;

  renderHistory();
  renderMessages();
  closeSidebarMobile();
}

function deleteChat(id) {
  chats = chats.filter(chat => chat.id !== id);

  if (currentChatId === id) {
    currentChatId = chats.length ? chats[0].id : null;
  }

  saveChats();

  if (!currentChatId) {
    createChat();
  } else {
    renderHistory();
    renderMessages();
  }
}

function updateChatTitle(chat) {
  const firstUserMessage = chat.messages.find(
    message => message.role === "user"
  );

  if (firstUserMessage) {
    chat.title = firstUserMessage.content
      .replace(/\s+/g, " ")
      .slice(0, 35);

    if (firstUserMessage.content.length > 35) {
      chat.title += "...";
    }
  }
}

/* =====================================
   DISPLAY HISTORY
===================================== */

function renderHistory() {
  if (!el.history) return;

  el.history.innerHTML = "";

  chats.forEach(chat => {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = chat.title || "Conversation";
    button.classList.toggle(
      "active",
      chat.id === currentChatId
    );

    button.addEventListener("click", () => {
      selectChat(chat.id);
    });

    el.history.appendChild(button);
  });
}

/* =====================================
   DISPLAY MESSAGES
===================================== */

function renderMessages() {
  const chat = getCurrentChat();

  if (!el.messages) return;

  el.messages.innerHTML = "";

  const hasMessages = chat && chat.messages.length > 0;

  if (el.welcome) {
    el.welcome.style.display = hasMessages ? "none" : "flex";
  }

  if (!chat) return;

  chat.messages.forEach(message => {
    addMessageToScreen(message.role, message.content);
  });

  scrollToBottom();
}

function addMessageToScreen(role, content) {
  const message = document.createElement("div");

  message.className = `message ${role}`;

  if (role === "assistant") {
    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = "S";

    const bubble = document.createElement("div");
    bubble.className = "message-content";
    bubble.textContent = cleanText(content);

    message.append(avatar, bubble);
  } else {
    const bubble = document.createElement("div");
    bubble.className = "message-content";
    bubble.textContent = content;

    message.appendChild(bubble);
  }

  el.messages.appendChild(message);
}

function scrollToBottom() {
  if (!el.conversation) return;

  requestAnimationFrame(() => {
    el.conversation.scrollTop =
      el.conversation.scrollHeight;
  });
}

/* =====================================
   SOPHIA THINKING ANIMATION
===================================== */

function setThinking(active) {
  if (el.typingIndicator) {
    el.typingIndicator.hidden = !active;
  }

  scrollToBottom();
}

/* =====================================
   VOICE ANIMATION
===================================== */

function setSpeaking(active) {
  if (el.voiceStatus) {
    el.voiceStatus.hidden = !active;
  }

  if (el.voiceStatusText) {
    el.voiceStatusText.textContent = active
      ? "SOPHIA parle..."
      : "";
  }

  if (el.soundButton) {
    el.soundButton.classList.toggle("speaking", active);
  }
}

/* =====================================
   VOICE OUTPUT
===================================== */

function loadVoices() {
  if (!("speechSynthesis" in window)) return;

  availableVoices = speechSynthesis.getVoices();

  if (!el.voiceSelect) return;

  const previousVoice = settings.voice;

  el.voiceSelect.innerHTML =
    '<option value="">Voix par défaut</option>';

  availableVoices.forEach((voice, index) => {
    const option = document.createElement("option");

    option.value = voice.name;
    option.textContent =
      `${voice.name} (${voice.lang})`;

    el.voiceSelect.appendChild(option);
  });

  el.voiceSelect.value = previousVoice;
}

function getLanguageCode() {
  const languages = {
    fr: "fr-FR",
    en: "en-US",
    ht: "ht-HT",
    es: "es-ES"
  };

  return languages[settings.language] || "fr-FR";
}

function speak(text) {
  if (!settings.speech) return;

  if (!("speechSynthesis" in window)) {
    showToast("La synthèse vocale n'est pas disponible.");
    return;
  }

  speechSynthesis.cancel();

  const readableText = cleanText(text);
  if (!readableText) return;

  const utterance = new SpeechSynthesisUtterance(
    readableText
  );

  utterance.lang = getLanguageCode();
  utterance.rate = Number(settings.voiceRate) || 1;
  utterance.pitch = 1.05;

  const chosenVoice = availableVoices.find(
    voice => voice.name === settings.voice
  );

  if (chosenVoice) {
    utterance.voice = chosenVoice;
  }

  utterance.onstart = () => {
    setSpeaking(true);
  };

  utterance.onend = () => {
    setSpeaking(false);
  };

  utterance.onerror = () => {
    setSpeaking(false);
  };

  speechSynthesis.speak(utterance);
}

function stopSpeaking() {
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }

  setSpeaking(false);
}

/* =====================================
   VOICE INPUT
===================================== */

function setupRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    recognition = null;
    return;
  }

  recognition = new SpeechRecognition();
  recognition.lang = getLanguageCode();
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    isListening = true;

    if (el.voiceButton) {
      el.voiceButton.textContent = "●";
      el.voiceButton.classList.add("listening");
    }

    showToast("Je vous écoute...");
  };

  recognition.onresult = event => {
    const result = event.results[0][0].transcript;

    if (el.messageInput) {
      el.messageInput.value = result;
      el.messageInput.focus();
      resizeInput();
    }
  };

  recognition.onerror = () => {
    showToast("La reconnaissance vocale a rencontré un problème.");
  };

  recognition.onend = () => {
    isListening = false;

    if (el.voiceButton) {
      el.voiceButton.textContent = "🎙";
      el.voiceButton.classList.remove("listening");
    }
  };
}

function toggleListening() {
  if (!recognition) {
    showToast("La reconnaissance vocale n'est pas disponible sur ce navigateur.");
    return;
  }

  if (isListening) {
    recognition.stop();
    return;
  }

  recognition.lang = getLanguageCode();

  try {
    recognition.start();
  } catch (error) {
    showToast("Impossible de démarrer le microphone.");
  }
}

/* =====================================
   API SOPHIA
===================================== */

function getSystemPrompt() {
  const languageNames = {
    fr: "français",
    en: "anglais",
    ht: "créole haïtien",
    es: "espagnol"
  };

  return `
Tu es SOPHIA, une assistante IA intelligente, naturelle,
respectueuse, chaleureuse et utile.

Tu réponds principalement en ${languageNames[settings.language]}.
Tu peux comprendre les autres langues.

Tu dois :
- Répondre clairement et naturellement.
- Expliquer les sujets difficiles simplement.
- Être honnête lorsque tu ne connais pas une réponse.
- Ne jamais inventer des informations.
- Éviter les symboles Markdown inutiles.
- Ne pas annoncer que tu as des sentiments humains réels.
- Adapter la longueur de tes réponses à la question.
- Ne pas lire à voix haute les symboles de mise en forme.
`;
}

async function askSophia() {
  const chat = getCurrentChat();

  if (!chat) {
    showToast("Crée une conversation avant de commencer.");
    return;
  }

  const messages = [
    {
      role: "system",
      content: getSystemPrompt()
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
    throw new Error(`Erreur serveur : ${response.status}`);
  }

  const data = await response.json();

  const reply =
    data.reply ||
    data.response ||
    data.message ||
    data.choices?.[0]?.message?.content ||
    data.result?.response ||
    data.result?.reply;

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error("SOPHIA n'a pas reçu de réponse valide.");
  }

  return reply.trim();
}

/* =====================================
   SEND MESSAGE
===================================== */

async function sendMessage(text = null) {
  if (isSending) return;

  const content = (
    text !== null
      ? text
      : el.messageInput?.value || ""
  ).trim();

  if (!content && !selectedImage) return;

  if (!getCurrentChat()) {
    createChat();
  }

  const chat = getCurrentChat();
  if (!chat) return;

  let userContent = content;

  if (selectedImage) {
    userContent += content
      ? "\n[Une image a été jointe à ce message.]"
      : "[Une image a été jointe.]";
  }

  chat.messages.push({
    role: "user",
    content: userContent
  });

  updateChatTitle(chat);
  saveChats();
  renderMessages();
  renderHistory();

  if (el.messageInput) {
    el.messageInput.value = "";
    resizeInput();
  }

  clearSelectedImage();

  isSending = true;

  if (el.sendButton) {
    el.sendButton.disabled = true;
  }

  setThinking(true);

  try {
    const reply = await askSophia();

    chat.messages.push({
      role: "assistant",
      content: reply
    });

    saveChats();
    renderMessages();
    renderHistory();

    speak(reply);

  } catch (error) {
    console.error("Erreur SOPHIA :", error);

    const errorMessage =
      "Je rencontre actuellement un problème de connexion. Vérifie ta connexion Internet ou réessaie dans quelques instants.";

    chat.messages.push({
      role: "assistant",
      content: errorMessage
    });

    saveChats();
    renderMessages();

    showToast("Impossible de contacter SOPHIA.");
  } finally {
    isSending = false;

    if (el.sendButton) {
      el.sendButton.disabled = false;
    }

    setThinking(false);

    if (el.messageInput) {
      el.messageInput.focus();
    }
  }
}

/* =====================================
   IMAGE PREVIEW
===================================== */

function showImagePreview(file) {
  if (!file || !file.type.startsWith("image/")) {
    showToast("Sélectionne une image valide.");
    return;
  }

  if (selectedImage?.url) {
    URL.revokeObjectURL(selectedImage.url);
  }

  selectedImage = {
    file,
    url: URL.createObjectURL(file)
  };

  if (el.previewImage) {
    el.previewImage.src = selectedImage.url;
  }

  if (el.imagePreview) {
    el.imagePreview.hidden = false;
  }
}

function clearSelectedImage() {
  if (selectedImage?.url) {
    URL.revokeObjectURL(selectedImage.url);
  }

  selectedImage = null;

  if (el.previewImage) {
    el.previewImage.removeAttribute("src");
  }

  if (el.imagePreview) {
    el.imagePreview.hidden = true;
  }

  if (el.fileInput) el.fileInput.value = "";
  if (el.cameraInput) el.cameraInput.value = "";
}

/* =====================================
   INPUT SIZE
===================================== */

function resizeInput() {
  if (!el.messageInput) return;

  el.messageInput.style.height = "auto";

  el.messageInput.style.height =
    Math.min(el.messageInput.scrollHeight, 150) + "px";
}

/* =====================================
   SETTINGS
===================================== */

function applySettings() {
  document.body.classList.toggle(
    "light",
    settings.theme === "light"
  );

  document.body.classList.remove(
    "font-small",
    "font-medium",
    "font-large"
  );

  document.body.classList.add(
    `font-${settings.fontSize}`
  );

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

  if (el.voiceSelect) {
    el.voiceSelect.value = settings.voice;
  }
}

function readSettings() {
  settings.theme = el.themeSelect?.value || "dark";
  settings.fontSize = el.fontSizeSelect?.value || "medium";
  settings.language = el.languageSelect?.value || "fr";
  settings.voice = el.voiceSelect?.value || "";

  settings.voiceRate = Number(
    el.voiceRate?.value || 1
  );

  settings.speech = el.speechToggle
    ? el.speechToggle.checked
    : true;

  settings.enterToSend = el.enterToSend
    ? el.enterToSend.checked
    : true;

  saveSettingsData();
  applySettings();
  setupRecognition();

  showToast("Paramètres enregistrés.");
}

function openSettings() {
  if (el.settingsModal) {
    el.settingsModal.classList.add("active");
  }
}

function closeSettings() {
  if (el.settingsModal) {
    el.settingsModal.classList.remove("active");
  }
}

/* =====================================
   SEARCH
===================================== */

function openSearch() {
  if (!el.searchModal) return;

  el.searchModal.classList.add("active");

  if (el.searchInput) {
    el.searchInput.value = "";
    el.searchInput.focus();
  }

  renderSearchResults("");
}

function closeSearch() {
  el.searchModal?.classList.remove("active");
}

function renderSearchResults(query) {
  if (!el.searchResults) return;

  el.searchResults.innerHTML = "";

  const term = query.toLowerCase().trim();

  const results = chats.filter(chat => {
    return (
      chat.title.toLowerCase().includes(term) ||
      chat.messages.some(message =>
        message.content.toLowerCase().includes(term)
      )
    );
  });

  if (!results.length) {
    el.searchResults.textContent =
      "Aucune conversation trouvée.";
    return;
  }

  results.forEach(chat => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "history button";
    button.textContent = chat.title;

    button.style.width = "100%";
    button.style.padding = "12px";
    button.style.marginTop = "7px";
    button.style.textAlign = "left";
    button.style.background = "#101e32";
    button.style.border = "1px solid #182944";
    button.style.borderRadius = "9px";

    button.addEventListener("click", () => {
      selectChat(chat.id);
      closeSearch();
    });

    el.searchResults.appendChild(button);
  });
}

/* =====================================
   MOBILE SIDEBAR
===================================== */

function closeSidebarMobile() {
  el.sidebar?.classList.remove("open");
}

function toggleSidebar() {
  el.sidebar?.classList.toggle("open");
}

/* =====================================
   EVENT LISTENERS
===================================== */

function setupEvents() {

  el.chatForm?.addEventListener("submit", event => {
    event.preventDefault();
    sendMessage();
  });

  el.messageInput?.addEventListener("input", resizeInput);

  el.messageInput?.addEventListener("keydown", event => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      settings.enterToSend
    ) {
      event.preventDefault();
      sendMessage();
    }
  });

  el.newChat?.addEventListener("click", createChat);

  el.menuButton?.addEventListener("click", toggleSidebar);
  el.closeSidebar?.addEventListener("click", closeSidebarMobile);

  el.settingsButton?.addEventListener("click", openSettings);
  el.closeSettings?.addEventListener("click", closeSettings);

  el.saveSettings?.addEventListener("click", readSettings);

  el.resetSettings?.addEventListener("click", () => {
    settings = { ...DEFAULT_SETTINGS };
    saveSettingsData();
    applySettings();
    setupRecognition();
    showToast("Paramètres réinitialisés.");
  });

  el.deleteHistory?.addEventListener("click", () => {
    const confirmed = confirm(
      "Voulez-vous vraiment supprimer toutes les conversations ?"
    );

    if (!confirmed) return;

    chats = [];
    currentChatId = null;

    saveChats();
    createChat();

    showToast("Historique supprimé.");
  });

  el.searchChats?.addEventListener("click", openSearch);
  el.closeSearch?.addEventListener("click", closeSearch);

  el.searchInput?.addEventListener("input", event => {
    renderSearchResults(event.target.value);
  });

  el.galleryButton?.addEventListener("click", () => {
    el.fileInput?.click();
  });

  el.cameraButton?.addEventListener("click", () => {
    el.cameraInput?.click();
  });

  el.fileInput?.addEventListener("change", event => {
    showImagePreview(event.target.files[0]);
  });

  el.cameraInput?.addEventListener("change", event => {
    showImagePreview(event.target.files[0]);
  });

  el.removeImage?.addEventListener("click", clearSelectedImage);

  el.voiceButton?.addEventListener("click", toggleListening);

  el.soundButton?.addEventListener("click", () => {
    if (speechSynthesis.speaking) {
      stopSpeaking();
      return;
    }

    settings.speech = !settings.speech;
    saveSettingsData();

    if (el.speechToggle) {
      el.speechToggle.checked = settings.speech;
    }

    showToast(
      settings.speech
        ? "Voix activée."
        : "Voix désactivée."
    );
  });

  el.testVoice?.addEventListener("click", () => {
    speak("Bonjour, je suis SOPHIA. Ma voix est prête.");
  });

  document.querySelectorAll(".suggestion").forEach(button => {
    button.addEventListener("click", () => {
      const prompt = button.dataset.prompt;

      if (prompt) {
        sendMessage(prompt);
      }
    });
  });

  el.settingsModal?.addEventListener("click", event => {
    if (event.target === el.settingsModal) {
      closeSettings();
    }
  });

  el.searchModal?.addEventListener("click", event => {
    if (event.target === el.searchModal) {
      closeSearch();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeSettings();
      closeSearch();
      closeSidebarMobile();
    }
  });
}

/* =====================================
   INITIALIZATION
===================================== */

function initialize() {
  const requiredElements = [
    "chatForm",
    "messageInput",
    "messages",
    "history"
  ];

  const missing = requiredElements.filter(
    id => !$(id)
  );

  if (missing.length) {
    console.error(
      "Éléments HTML manquants :",
      missing
    );

    showToast("Erreur de page : vérifie index.html.");
    return;
  }

  applySettings();
  setupEvents();
  setupRecognition();

  if ("speechSynthesis" in window) {
    loadVoices();

    speechSynthesis.onvoiceschanged = loadVoices;
  }

  if (!chats.length) {
    createChat();
  } else {
    currentChatId = chats[0].id;
    renderHistory();
    renderMessages();
  }

  setThinking(false);
  setSpeaking(false);

  console.log("SOPHIA AI est prête.");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialize);
} else {
  initialize();
}
