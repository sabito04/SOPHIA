"use strict";

/* =================================
   SOPHIA AI - APPLICATION PRINCIPALE
================================= */

const API_URL = "https://sophia-ai.jnyvenermacenat.workers.dev";
const STORAGE_KEY = "sophia_chats";
const SETTINGS_KEY = "sophia_settings";

const $ = id => document.getElementById(id);

const el = {
  sidebar: $("sidebar"),
  menuButton: $("menuButton"),
  welcome: $("welcome"),
  messages: $("messages"),
  chatForm: $("chatForm"),
  messageInput: $("messageInput"),
  sendButton: $("sendButton"),
  newChat: $("newChat"),
  newChatButton: $("newChatButton"),
  history: $("history"),
  attachButton: $("attachButton"),
  imageButton: $("imageButton"),
  voiceButton: $("voiceButton"),
  fileInput: $("fileInput"),
  imagePreview: $("imagePreview"),
  previewImage: $("previewImage"),
  removeImageButton: $("removeImageButton"),
  soundButton: $("soundButton"),
  languageSelect: $("languageSelect"),
  settingsButton: $("settingsButton"),
  settingsModal: $("settingsModal"),
  closeSettings: $("closeSettings"),
  saveSettingsButton: $("saveSettings"),
  themeSelect: $("themeSelect"),
  fontSizeSelect: $("fontSizeSelect"),
  voiceSelect: $("voiceSelect"),
  speechToggle: $("speechToggle"),
  enterToSend: $("enterToSend"),
  darkModeButton: $("darkModeButton"),
  searchChats: $("searchChats"),
  searchModal: $("searchModal"),
  closeSearch: $("closeSearch"),
  searchInput: $("searchInput"),
  searchResults: $("searchResults"),
  webButton: $("webButton"),
  createImageButton: $("createImageButton"),
  libraryButton: $("libraryButton"),
  discoverButton: $("discoverButton"),
  helpButton: $("helpButton"),
  profileButton: $("profileButton"),
  profileTop: $("profileTop")
};

let chats = loadChats();
let currentChatId = null;
let selectedImage = null;
let isWaiting = false;
let recognition = null;

let settings = {
  theme: "dark",
  fontSize: "medium",
  voice: "auto",
  speech: true,
  enterToSend: true
};

try {
  settings = {
    ...settings,
    ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}")
  };
} catch {}

/* =================================
   STOCKAGE
================================= */

function loadChats() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveChats() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  } catch {
    showNotice("Stockage insuffisant pour sauvegarder l'historique.");
  }
}

function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function currentChat() {
  return chats.find(chat => chat.id === currentChatId);
}

/* =================================
   IMAGE D'ACCUEIL
================================= */

function setupSophiaVisual() {
  if (!el.welcome || $("sophiaVisual")) return;

  const visual = document.createElement("div");
  visual.id = "sophiaVisual";
  visual.className = "sophia-visual";

  const img = document.createElement("img");
  img.src = "assets/sophia-home.png";
  img.alt = "Univers holographique de SOPHIA";

  img.onerror = () => {
    visual.style.display = "none";
    console.warn("Image assets/sophia-home.png introuvable.");
  };

  visual.appendChild(img);
  el.welcome.prepend(visual);
}

function setSophiaSpeaking(active) {
  $("sophiaVisual")?.classList.toggle("sophia-speaking", active);
}

/* =================================
   CONVERSATIONS
================================= */

function createChat() {
  const chat = {
    id: makeId(),
    title: "Nouvelle conversation",
    messages: [],
    updatedAt: Date.now()
  };

  chats.unshift(chat);
  currentChatId = chat.id;

  saveChats();
  renderHistory();
  renderMessages();
  closeSidebar();

  el.messageInput?.focus();
}

function openChat(id) {
  if (!chats.some(chat => chat.id === id)) return;

  window.speechSynthesis?.cancel();
  setSophiaSpeaking(false);

  currentChatId = id;

  renderHistory();
  renderMessages();
  closeSidebar();
}

function renderHistory() {
  if (!el.history) return;

  el.history.replaceChildren();

  chats.forEach(chat => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "history-item";
    button.textContent = chat.title || "Conversation";

    if (chat.id === currentChatId) {
      button.classList.add("active");
    }

    button.addEventListener("click", () => openChat(chat.id));
    el.history.appendChild(button);
  });
}

function renderMessages() {
  if (!el.messages) return;

  el.messages.replaceChildren();

  const chat = currentChat();

  if (!chat || !chat.messages.length) {
    if (el.welcome) el.welcome.style.display = "block";
    return;
  }

  if (el.welcome) el.welcome.style.display = "none";

  chat.messages.forEach(message => {
    const item = document.createElement("div");

    item.className = message.role === "user"
      ? "message user-message"
      : "message assistant-message";

    const label = document.createElement("div");
    label.className = "message-label";
    label.textContent = message.role === "user" ? "Vous" : "SOPHIA";

    item.appendChild(label);

    if (message.content) {
      const content = document.createElement("div");
      content.className = "message-content";
      content.textContent = message.content;
      item.appendChild(content);
    }

    if (message.image) {
      const img = document.createElement("img");
      img.src = message.image;
      img.alt = "Image de conversation";
      img.className = "message-image";
      item.appendChild(img);
    }

    el.messages.appendChild(item);
  });

  el.messages.scrollTop = el.messages.scrollHeight;
}

function addMessage(role, content, image = null) {
  const chat = currentChat();
  if (!chat) return;

  chat.messages.push({ role, content, image });
  chat.updatedAt = Date.now();

  if (chat.messages.length === 1 && role === "user") {
    chat.title = content.slice(0, 38) || "Image";
  }

  chats.sort((a, b) => b.updatedAt - a.updatedAt);

  saveChats();
  renderHistory();
  renderMessages();
}

/* =================================
   NOTIFICATIONS
================================= */

function showNotice(message) {
  let notice = $("sophiaNotice");

  if (!notice) {
    notice = document.createElement("div");
    notice.id = "sophiaNotice";
    notice.className = "sophia-notice";
    document.body.appendChild(notice);
  }

  notice.textContent = message;
  notice.style.display = "block";

  clearTimeout(notice.timer);

  notice.timer = setTimeout(() => {
    notice.style.display = "none";
  }, 3500);
}

function showTyping(active) {
  let typing = $("typingIndicator");

  if (active && !typing) {
    typing = document.createElement("div");
    typing.id = "typingIndicator";
    typing.className = "typing-indicator";
    typing.textContent = "SOPHIA réfléchit...";
    el.messages?.appendChild(typing);
  }

  if (!active) typing?.remove();

  if (el.messages) {
    el.messages.scrollTop = el.messages.scrollHeight;
  }
}

/* =================================
   API
================================= */

async function postJSON(path, body) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Réponse du serveur invalide.");
  }

  if (!response.ok) {
    throw new Error(
      data.details || data.error || `Erreur serveur : ${response.status}`
    );
  }

  return data;
}

function extractReply(data) {
  if (typeof data === "string") return data;

  return data?.response ||
    data?.result?.response ||
    data?.output?.[0]?.content?.[0]?.text ||
    data?.choices?.[0]?.message?.content ||
    "Je n'ai pas reçu de réponse.";
}

function setWaiting(active) {
  isWaiting = active;

  if (el.sendButton) el.sendButton.disabled = active;
  if (el.createImageButton) el.createImageButton.disabled = active;
}

/* =================================
   ENVOI DE MESSAGE
================================= */

async function sendMessage(text) {
  if (isWaiting) return;

  const message = text.trim();

  if (!message && !selectedImage) return;

  if (!currentChatId) createChat();

  const image = selectedImage;

  selectedImage = null;
  clearImagePreview();

  addMessage("user", message || "Image envoyée.", image);

  setWaiting(true);
  showTyping(true);

  try {
    if (image) {
      const data = await postJSON("/api/images/edit", {
        prompt: message || "Améliore cette image.",
        image
      });

      if (!data.image) {
        throw new Error("Aucune image modifiée reçue.");
      }

      addMessage("assistant", "Voici ton image modifiée.", data.image);
      return;
    }

    const chat = currentChat();

    const messages = chat.messages
      .filter(item => !item.image)
      .map(item => ({
        role: item.role,
        content: item.content || ""
      }));

    const data = await postJSON("/api/chat", { messages });
    const reply = extractReply(data);

    addMessage("assistant", reply);

    if (settings.speech) speak(reply);

  } catch (error) {
    console.error(error);

    addMessage(
      "assistant",
      "Je rencontre un problème de connexion. Réessaie dans quelques instants."
    );

    showNotice(error.message);

  } finally {
    setWaiting(false);
    showTyping(false);
    el.messageInput?.focus();
  }
}

el.chatForm?.addEventListener("submit", event => {
  event.preventDefault();

  const message = el.messageInput?.value || "";

  if (!message.trim() && !selectedImage) return;

  if (el.messageInput) el.messageInput.value = "";

  sendMessage(message);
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

/* =================================
   GESTION DES IMAGES
================================= */

function resizeImage(dataUrl, maxSize = 512) {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      const scale = Math.min(
        1,
        maxSize / Math.max(img.width, img.height)
      );

      const canvas = document.createElement("canvas");

      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));

      const context = canvas.getContext("2d");

      if (!context) {
        reject(new Error("Impossible de préparer l'image."));
        return;
      }

      context.drawImage(img, 0, 0, canvas.width, canvas.height);

      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };

    img.onerror = () => reject(new Error("Image impossible à lire."));
    img.src = dataUrl;
  });
}

function clearImagePreview() {
  selectedImage = null;

  if (el.previewImage) el.previewImage.src = "";
  if (el.imagePreview) el.imagePreview.style.display = "none";
  if (el.fileInput) el.fileInput.value = "";
}

function selectImage() {
  el.fileInput?.click();
}

el.attachButton?.addEventListener("click", selectImage);
el.imageButton?.addEventListener("click", selectImage);

el.removeImageButton?.addEventListener("click", clearImagePreview);

el.fileInput?.addEventListener("change", async event => {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    showNotice("Choisis une image PNG, JPG ou WEBP.");
    return;
  }

  if (file.size > 3 * 1024 * 1024) {
    showNotice("L'image doit faire moins de 3 Mo.");
    return;
  }

  try {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Lecture impossible."));

      reader.readAsDataURL(file);
    });

    selectedImage = await resizeImage(dataUrl);

    if (el.previewImage) el.previewImage.src = selectedImage;
    if (el.imagePreview) el.imagePreview.style.display = "flex";

  } catch (error) {
    showNotice(error.message);
  }
});

/* =================================
   VOIX DE SOPHIA
================================= */

function getSpeechLanguage() {
  const language = el.languageSelect?.value || "fr";

  return {
    fr: "fr-FR",
    en: "en-US",
    ht: "fr-FR"
  }[language] || language;
}

function speak(text) {
  if (!("speechSynthesis" in window) || !settings.speech) {
    setSophiaSpeaking(false);
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = getSpeechLanguage();

  const voices = window.speechSynthesis.getVoices();

  if (settings.voice !== "auto") {
    const selected = voices.find(v => v.name === settings.voice);
    if (selected) utterance.voice = selected;
  } else {
    const prefix = getSpeechLanguage().slice(0, 2).toLowerCase();

    const selected = voices.find(v =>
      v.lang.toLowerCase().startsWith(prefix) &&
      /female|femme|zira|samantha/i.test(v.name)
    );

    if (selected) utterance.voice = selected;
  }

  utterance.onstart = () => setSophiaSpeaking(true);
  utterance.onend = () => setSophiaSpeaking(false);
  utterance.onerror = () => setSophiaSpeaking(false);

  window.speechSynthesis.speak(utterance);
}

el.soundButton?.addEventListener("click", () => {
  settings.speech = !settings.speech;
  saveSettings();

  if (!settings.speech) {
    window.speechSynthesis?.cancel();
    setSophiaSpeaking(false);
  }

  showNotice(settings.speech ? "Voix activée." : "Voix désactivée.");
});

/* =================================
   MICROPHONE
================================= */

function setupVoiceRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    if (el.voiceButton) {
      el.voiceButton.addEventListener("click", () => {
        showNotice("Reconnaissance vocale non disponible dans ce navigateur.");
      });
    }
    return;
  }

  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = getSpeechLanguage();

  recognition.onstart = () => {
    el.voiceButton?.classList.add("listening");
    showNotice("Je vous écoute...");
  };

  recognition.onresult = event => {
    const transcript = event.results[0][0].transcript;

    if (el.messageInput) {
      el.messageInput.value =
        `${el.messageInput.value} ${transcript}`.trim();
    }
  };

  recognition.onerror = () => {
    showNotice("Impossible d'utiliser le microphone.");
  };

  recognition.onend = () => {
    el.voiceButton?.classList.remove("listening");
  };
}

el.voiceButton?.addEventListener("click", () => {
  if (!recognition) return;

  try {
    recognition.lang = getSpeechLanguage();
    recognition.start();
  } catch {
    showNotice("Le microphone est déjà activé.");
  }
});

/* =================================
   GÉNÉRATION D'IMAGES
================================= */

async function generateImage(prompt) {
  if (isWaiting) return;

  if (!prompt.trim()) {
    showNotice("Écris une description de l'image.");
    return;
  }

  if (!currentChatId) createChat();

  addMessage("user", "Créer une image : " + prompt);

  setWaiting(true);
  showTyping(true);

  try {
    const data = await postJSON("/api/images/generate", { prompt });

    if (!data.image) {
      throw new Error("Aucune image générée.");
    }

    addMessage("assistant", "Voici l'image créée par SOPHIA.", data.image);

  } catch (error) {
    console.error(error);
    addMessage("assistant", "Je n'ai pas pu créer cette image.");
    showNotice(error.message);

  } finally {
    setWaiting(false);
    showTyping(false);
  }
}

el.createImageButton?.addEventListener("click", () => {
  const prompt = el.messageInput?.value.trim() || "";

  if (!prompt) {
    showNotice("Écris d'abord une description de l'image.");
    el.messageInput?.focus();
    return;
  }

  if (el.messageInput) el.messageInput.value = "";

  generateImage(prompt);
});

/* =================================
   PARAMÈTRES
================================= */

function applySettings() {
  document.body.classList.toggle(
    "light-theme",
    settings.theme === "light"
  );

  document.body.dataset.fontSize = settings.fontSize;

  if (el.themeSelect) el.themeSelect.value = settings.theme;
  if (el.fontSizeSelect) el.fontSizeSelect.value = settings.fontSize;
  if (el.speechToggle) el.speechToggle.checked = settings.speech;
  if (el.enterToSend) el.enterToSend.checked = settings.enterToSend;

  if (el.voiceSelect) {
    el.voiceSelect.value = settings.voice;
  }
}

function openSettings() {
  if (el.settingsModal) el.settingsModal.style.display = "flex";

  if (el.voiceSelect) {
    const voices = window.speechSynthesis?.getVoices() || [];

    el.voiceSelect.replaceChildren();

    const automatic = document.createElement("option");
    automatic.value = "auto";
    automatic.textContent = "Automatique";
    el.voiceSelect.appendChild(automatic);

    voices.forEach(voice => {
      const option = document.createElement("option");
      option.value = voice.name;
      option.textContent = `${voice.name} (${voice.lang})`;
      el.voiceSelect.appendChild(option);
    });

    el.voiceSelect.value = settings.voice;
  }
}

function closeSettings() {
  if (el.settingsModal) el.settingsModal.style.display = "none";
}

el.settingsButton?.addEventListener("click", openSettings);
el.closeSettings?.addEventListener("click", closeSettings);

el.saveSettingsButton?.addEventListener("click", () => {
  settings.theme = el.themeSelect?.value || settings.theme;
  settings.fontSize = el.fontSizeSelect?.value || settings.fontSize;
  settings.voice = el.voiceSelect?.value || "auto";
  settings.speech = el.speechToggle?.checked ?? settings.speech;
  settings.enterToSend = el.enterToSend?.checked ?? settings.enterToSend;

  saveSettings();
  applySettings();
  closeSettings();

  showNotice("Paramètres enregistrés.");
});

el.darkModeButton?.addEventListener("click", () => {
  settings.theme = settings.theme === "dark" ? "light" : "dark";
  saveSettings();
  applySettings();
});

/* =================================
   RECHERCHE DANS L'HISTORIQUE
================================= */

function searchHistory(query) {
  if (!el.searchResults) return;

  el.searchResults.replaceChildren();

  const value = query.trim().toLowerCase();

  const results = chats.filter(chat =>
    (chat.title || "").toLowerCase().includes(value) ||
    chat.messages.some(message =>
      (message.content || "").toLowerCase().includes(value)
    )
  );

  if (!results.length) {
    const empty = document.createElement("p");
    empty.textContent = "Aucune conversation trouvée.";
    el.searchResults.appendChild(empty);
    return;
  }

  results.forEach(chat => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "search-result";
    button.textContent = chat.title || "Conversation";

    button.addEventListener("click", () => {
      openChat(chat.id);
      if (el.searchModal) el.searchModal.style.display = "none";
    });

    el.searchResults.appendChild(button);
  });
}

function openSearch() {
  if (el.searchModal) el.searchModal.style.display = "flex";
  el.searchInput?.focus();
  searchHistory("");
}

el.searchChats?.addEventListener("click", openSearch);
el.closeSearch?.addEventListener("click", () => {
  if (el.searchModal) el.searchModal.style.display = "none";
});

el.searchInput?.addEventListener("input", event => {
  searchHistory(event.target.value);
});

/* =================================
   NAVIGATION ET BOUTONS
================================= */

function closeSidebar() {
  el.sidebar?.classList.remove("open");
}

el.menuButton?.addEventListener("click", () => {
  el.sidebar?.classList.toggle("open");
});

el.newChat?.addEventListener("click", createChat);
el.newChatButton?.addEventListener("click", createChat);

el.webButton?.addEventListener("click", () => {
  const query = el.messageInput?.value.trim();

  if (!query) {
    showNotice("Écris ce que tu souhaites rechercher.");
    return;
  }

  window.open(
    "https://www.google.com/search?q=" + encodeURIComponent(query),
    "_blank",
    "noopener,noreferrer"
  );
});

el.libraryButton?.addEventListener("click", () => {
  showNotice("Ta bibliothèque sera disponible prochainement.");
});

el.discoverButton?.addEventListener("click", () => {
  showNotice("Découvrir SOPHIA : nouvelles fonctions bientôt disponibles.");
});

el.helpButton?.addEventListener("click", () => {
  showNotice("Écris ta question dans la conversation pour obtenir de l'aide.");
});

el.profileButton?.addEventListener("click", () => {
  showNotice("Profil SOPHIA.");
});

el.profileTop?.addEventListener("click", () => {
  showNotice("Profil SOPHIA.");
});

/* =================================
   CARTES DE SUGGESTION
================================= */

document.querySelectorAll("[data-prompt]").forEach(button => {
  button.addEventListener("click", () => {
    const prompt = button.dataset.prompt || "";

    if (el.messageInput) {
      el.messageInput.value = prompt;
      el.messageInput.focus();
    }
  });
});

/* =================================
   INITIALISATION
================================= */

function initializeSophia() {
  setupSophiaVisual();
  setupVoiceRecognition();
  applySettings();

  if (chats.length) {
    currentChatId = chats[0].id;
    renderHistory();
    renderMessages();
  } else {
    createChat();
  }

  window.speechSynthesis?.getVoices();

  console.log("SOPHIA est prête.");
}

initializeSophia();
