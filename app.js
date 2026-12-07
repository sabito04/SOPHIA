"use strict";

/* ==========================================
   SOPHIA AI
   Application principale
   Créateur du projet : Macenat Jean Yvener
========================================== */

const API_URL = "https://sophia-ai.jnyvenermacenat.workers.dev";

const STORAGE_KEY = "sophia_chats";
const SETTINGS_KEY = "sophia_settings";

const $ = id => document.getElementById(id);

const el = {
  sidebar: $("sidebar"),
  menuButton: $("menuButton"),
  mobileMenuButton: $("mobileMenuButton"),
  newChat: $("newChat"),
  searchChats: $("searchChats"),
  history: $("history"),
  settingsButton: $("settingsButton"),

  conversation: $("conversation"),
  welcome: $("welcome"),
  messages: $("messages"),

  chatForm: $("chatForm"),
  messageInput: $("messageInput"),
  sendButton: $("sendButton"),
  voiceButton: $("voiceButton"),
  soundButton: $("soundButton"),

  fileInput: $("fileInput"),
  cameraInput: $("cameraInput"),
  galleryButton: $("galleryButton"),
  cameraButton: $("cameraButton"),
  imageButton: $("imageButton"),
  editImageButton: $("editImageButton"),

  imagePreview: $("imagePreview"),
  previewImage: $("previewImage"),
  removeImage: $("removeImage"),
  photoActions: $("photoActions"),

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
  searchResults: $("searchResults")
};

/* ==========================================
   STOCKAGE
========================================== */

function loadJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function makeId() {
  return Date.now().toString(36) +
    Math.random().toString(36).slice(2, 8);
}

let chats = loadJSON(STORAGE_KEY, []);

let settings = {
  theme: "dark",
  fontSize: "medium",
  language: "fr",
  speech: true,
  enterToSend: true,
  voice: "",
  voiceRate: 1,
  ...loadJSON(SETTINGS_KEY, {})
};

let currentChatId = null;
let selectedImage = null;
let waiting = false;
let recognition = null;
let isListening = false;
let generatedImageMode = false;

/* ==========================================
   NOTIFICATIONS
========================================== */

function notify(message) {
  let toast = $("sophiaToast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "sophiaToast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(notify.timer);

  notify.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

/* ==========================================
   SAUVEGARDE
========================================== */

function saveChats() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  } catch {
    notify("Stockage plein. Supprime quelques conversations.");
  }
}

function saveSettingsData() {
  try {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify(settings)
    );
  } catch {
    notify("Impossible d'enregistrer les paramètres.");
  }
}

/* ==========================================
   GESTION DES CONVERSATIONS
========================================== */

function getCurrentChat() {
  return chats.find(chat => chat.id === currentChatId);
}

function createChat() {
  const chat = {
    id: makeId(),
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
  closeSidebar();

  el.messageInput?.focus();
}

function ensureChat() {
  if (!getCurrentChat()) {
    createChat();
  }

  return getCurrentChat();
}

function openChat(id) {
  if (!chats.some(chat => chat.id === id)) return;

  currentChatId = id;

  renderHistory();
  renderMessages();
  closeSidebar();
}

function deleteChat(id) {
  if (!confirm("Supprimer cette conversation ?")) return;

  chats = chats.filter(chat => chat.id !== id);

  if (currentChatId === id) {
    currentChatId = chats[0]?.id || null;
  }

  saveChats();

  if (!currentChatId) {
    createChat();
  } else {
    renderHistory();
    renderMessages();
  }
}

function renderHistory() {
  if (!el.history) return;

  el.history.replaceChildren();

  chats.forEach(chat => {
    const item = document.createElement("div");
    item.className = "history-item";

    if (chat.id === currentChatId) {
      item.classList.add("active");
    }

    const title = document.createElement("button");
    title.type = "button";
    title.className = "history-chat-title";
    title.textContent = chat.title || "Nouvelle conversation";

    title.addEventListener("click", () => {
      openChat(chat.id);
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "history-delete";
    remove.textContent = "×";
    remove.title = "Supprimer";

    remove.addEventListener("click", () => {
      deleteChat(chat.id);
    });

    item.append(title, remove);
    el.history.appendChild(item);
  });
}

/* ==========================================
   AFFICHAGE DES MESSAGES
========================================== */

function addMessage(role, content, image = null) {
  const chat = ensureChat();

  chat.messages.push({
    role,
    content,
    image,
    timestamp: Date.now()
  });

  if (
    role === "user" &&
    chat.title === "Nouvelle conversation"
  ) {
    chat.title = content.slice(0, 38) || "Image";
  }

  chat.updatedAt = Date.now();

  saveChats();
  renderHistory();
  renderMessages();
}

function renderMessages() {
  if (!el.messages) return;

  const chat = getCurrentChat();
  const messages = chat?.messages || [];

  el.messages.replaceChildren();

  if (el.welcome) {
    el.welcome.hidden = messages.length > 0;
  }

  messages.forEach(message => {
    const article = document.createElement("article");

    article.className =
      "message " +
      (message.role === "user"
        ? "user-message"
        : "assistant-message");

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent =
      message.role === "user" ? "U" : "S";

    const content = document.createElement("div");
    content.className = "message-content";

    const name = document.createElement("div");
    name.className = "message-name";
    name.textContent =
      message.role === "user" ? "Vous" : "SOPHIA";

    const body = document.createElement("div");
    body.className = "message-text";
    body.textContent = message.content || "";

    content.append(name, body);

    if (message.image) {
      const image = document.createElement("img");

      image.className = "message-image";
      image.src = message.image;
      image.alt = "Image jointe";
      image.loading = "lazy";

      content.appendChild(image);
    }

    if (message.role === "assistant") {
      const actions = document.createElement("div");
      actions.className = "message-actions";

      const copy = document.createElement("button");
      copy.type = "button";
      copy.textContent = "Copier";

      copy.addEventListener("click", () => {
        copyText(message.content || "");
      });

      const read = document.createElement("button");
      read.type = "button";
      read.textContent = "Lire";

      read.addEventListener("click", () => {
        speakText(message.content || "");
      });

      actions.append(copy, read);
      content.appendChild(actions);
    }

    article.append(avatar, content);
    el.messages.appendChild(article);
  });

  requestAnimationFrame(() => {
    if (el.conversation) {
      el.conversation.scrollTop =
        el.conversation.scrollHeight;
    }
  });
}

/* ==========================================
   COPIER DU TEXTE
========================================== */

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    notify("Texte copié.");
  } catch {
    notify("La copie n'est pas disponible.");
  }
}

/* ==========================================
   CONNEXION À CLOUDFLARE
========================================== */

function getSystemMessage() {
  const languages = {
    fr: "Réponds en français.",
    en: "Answer in English.",
    ht: "Reponn an kreyòl ayisyen.",
    es: "Responde en español."
  };

  return {
    role: "system",
    content: `
Tu es SOPHIA AI, une assistante intelligente, naturelle,
respectueuse, chaleureuse et utile.

Ton créateur pour ce projet est Macenat Jean Yvener.
Le projet est associé à Haïti.

Tu aides à apprendre, expliquer, traduire, écrire,
programmer et résoudre des problèmes.

Tu réponds clairement et naturellement.
Tu n'inventes pas des informations.
Tu ne prétends pas avoir effectué des actions que tu n'as pas faites.
Tu peux exprimer de l'empathie sans prétendre ressentir
réellement des émotions humaines.

Évite les emojis et les symboles décoratifs inutiles.
N'écris pas des suites de symboles que tu devrais lire à voix haute.

${languages[settings.language] || languages.fr}
`
  };
}

async function callChatAPI(messages) {
  const response = await fetch(`${API_URL}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ messages })
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.error ||
      data.message ||
      `Erreur serveur : ${response.status}`
    );
  }

  const reply =
    data.reply ??
    data.response ??
    data.choices?.[0]?.message?.content;

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error("Le serveur n'a pas renvoyé de réponse.");
  }

  return reply.trim();
}

/* ==========================================
   INDICATEUR DE CHARGEMENT
========================================== */

function setLoading(value) {
  waiting = value;

  if (el.sendButton) {
    el.sendButton.disabled = value;
    el.sendButton.textContent = value ? "…" : "➤";
  }

  if (el.messageInput) {
    el.messageInput.disabled = value;
  }
}

function showTyping() {
  hideTyping();

  const typing = document.createElement("div");
  typing.id = "typingIndicator";
  typing.className = "typing-indicator";
  typing.textContent = "SOPHIA réfléchit...";

  el.messages.appendChild(typing);

  el.conversation.scrollTop =
    el.conversation.scrollHeight;
}

function hideTyping() {
  $("typingIndicator")?.remove();
}

/* ==========================================
   ENVOI DES MESSAGES
========================================== */

async function sendMessage(text = null) {
  if (waiting) return;

  const content = (
    text !== null ? text : el.messageInput.value
  ).trim();

  if (!content && !selectedImage) return;

  if (generatedImageMode) {
    generatedImageMode = false;
    await generateImage(content);
    return;
  }

  const image = selectedImage;

  if (el.messageInput) {
    el.messageInput.value = "";
  }

  clearImagePreview();

  addMessage(
    "user",
    content || "Regarde cette image.",
    image
  );

  setLoading(true);
  showTyping();

  try {
    const chat = getCurrentChat();

    const history = chat.messages
      .slice(-30)
      .map(message => ({
        role: message.role,
        content: message.image
          ? `${message.content}\n[Image jointe : le serveur doit prendre en charge l'analyse des images pour la comprendre.]`
          : message.content
      }));

    const reply = await callChatAPI([
      getSystemMessage(),
      ...history
    ]);

    hideTyping();
    addMessage("assistant", reply);

    if (settings.speech) {
      speakText(reply);
    }

  } catch (error) {
    hideTyping();

    addMessage(
      "assistant",
      `Je rencontre un problème de connexion. ${error.message}`
    );

  } finally {
    setLoading(false);
    el.messageInput?.focus();
  }
}

/* ==========================================
   IMAGES : SÉLECTION
========================================== */

function showImagePreview(file) {
  if (!file || !file.type.startsWith("image/")) {
    notify("Sélectionne une image valide.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    notify("L'image doit faire moins de 5 Mo.");
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    selectedImage = reader.result;

    el.previewImage.src = selectedImage;
    el.imagePreview.hidden = false;
  };

  reader.onerror = () => {
    notify("Impossible de lire cette image.");
  };

  reader.readAsDataURL(file);
}

function clearImagePreview() {
  selectedImage = null;

  if (el.previewImage) {
    el.previewImage.src = "";
  }

  if (el.imagePreview) {
    el.imagePreview.hidden = true;
  }

  if (el.fileInput) el.fileInput.value = "";
  if (el.cameraInput) el.cameraInput.value = "";
}

/* ==========================================
   GÉNÉRATION D'IMAGES
========================================== */

async function generateImage(prompt) {
  if (!prompt.trim()) {
    notify("Décris l'image que tu souhaites créer.");
    return;
  }

  setLoading(true);

  addMessage("user", `Génère une image : ${prompt}`);
  showTyping();

  try {
    const response = await fetch(
      `${API_URL}/api/images/generate`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ prompt })
      }
    );

    if (!response.ok) {
      throw new Error("La génération d'image a échoué.");
    }

    const contentType =
      response.headers.get("content-type") || "";

    let imageUrl;

    if (contentType.startsWith("image/")) {
      const blob = await response.blob();
      imageUrl = URL.createObjectURL(blob);
    } else {
      const data = await response.json();

      imageUrl =
        data.image ||
        data.url ||
        data.result?.image;
    }

    if (!imageUrl) {
      throw new Error("Aucune image reçue du serveur.");
    }

    hideTyping();
    addImageResult(imageUrl);

  } catch (error) {
    hideTyping();

    addMessage(
      "assistant",
      `Impossible de générer l'image : ${error.message}`
    );

  } finally {
    setLoading(false);
  }
}

function addImageResult(url) {
  const chat = ensureChat();

  chat.messages.push({
    role: "assistant",
    content: "Voici l'image générée par SOPHIA.",
    image: url,
    timestamp: Date.now()
  });

  chat.updatedAt = Date.now();

  saveChats();
  renderHistory();
  renderMessages();
}

/* ==========================================
   MODIFICATION D'IMAGES
========================================== */

async function editImage(prompt) {
  if (!selectedImage) {
    notify("Sélectionne d'abord une image.");
    return;
  }

  if (!prompt.trim()) {
    notify("Décris les modifications souhaitées.");
    return;
  }

  const image = selectedImage;

  setLoading(true);
  addMessage("user", `Modifie cette image : ${prompt}`, image);
  clearImagePreview();
  showTyping();

  try {
    const blob = await fetch(image).then(response => {
      if (!response.ok) {
        throw new Error("Image inaccessible.");
      }
      return response.blob();
    });

    const formData = new FormData();

    formData.append("prompt", prompt);
    formData.append(
      "input_image_0",
      blob,
      "image.png"
    );

    const response = await fetch(
      `${API_URL}/api/images/edit`,
      {
        method: "POST",
        body: formData
      }
    );

    if (!response.ok) {
      throw new Error("La modification a échoué.");
    }

    const contentType =
      response.headers.get("content-type") || "";

    let imageUrl;

    if (contentType.startsWith("image/")) {
      imageUrl = URL.createObjectURL(
        await response.blob()
      );
    } else {
      const data = await response.json();

      imageUrl =
        data.image ||
        data.url ||
        data.result?.image;
    }

    if (!imageUrl) {
      throw new Error("Aucune image modifiée reçue.");
    }

    hideTyping();
    addImageResult(imageUrl);

  } catch (error) {
    hideTyping();

    addMessage(
      "assistant",
      `Erreur de modification : ${error.message}`
    );

  } finally {
    setLoading(false);
  }
}

/* ==========================================
   RECHERCHE
========================================== */

function openSearch() {
  el.searchModal.classList.add("active");
  el.searchInput.value = "";
  el.searchResults.replaceChildren();
  el.searchInput.focus();
}

function searchHistory(query) {
  el.searchResults.replaceChildren();

  const term = query.toLowerCase().trim();

  if (!term) return;

  const results = chats.filter(chat =>
    (chat.title || "").toLowerCase().includes(term) ||
    chat.messages.some(message =>
      (message.content || "").toLowerCase().includes(term)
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
    button.textContent = chat.title;

    button.addEventListener("click", () => {
      openChat(chat.id);
      closeModal(el.searchModal);
    });

    el.searchResults.appendChild(button);
  });
}

/* ==========================================
   PARAMÈTRES
========================================== */

function applySettings() {
  document.body.classList.toggle(
    "light-theme",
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

  loadVoices();
}

function openSettings() {
  applySettings();
  el.settingsModal.classList.add("active");
}

function closeModal(modal) {
  modal?.classList.remove("active");
}

function saveSettings() {
  settings.theme = el.themeSelect.value;
  settings.fontSize = el.fontSizeSelect.value;
  settings.language = el.languageSelect.value;
  settings.voice = el.voiceSelect.value;
  settings.voiceRate = Number(el.voiceRate.value);
  settings.speech = el.speechToggle.checked;
  settings.enterToSend = el.enterToSend.checked;

  saveSettingsData();
  applySettings();
  closeModal(el.settingsModal);

  notify("Paramètres enregistrés.");
}

function resetSettings() {
  if (!confirm("Réinitialiser les paramètres ?")) return;

  settings = {
    theme: "dark",
    fontSize: "medium",
    language: "fr",
    speech: true,
    enterToSend: true,
    voice: "",
    voiceRate: 1
  };

  saveSettingsData();
  applySettings();

  notify("Paramètres réinitialisés.");
}

function deleteAllHistory() {
  if (!confirm("Supprimer toutes les conversations ?")) return;

  chats = [];
  currentChatId = null;

  saveChats();
  createChat();

  notify("Historique supprimé.");
}

/* ==========================================
   SYNTHÈSE VOCALE
========================================== */

function cleanTextForSpeech(text) {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[#*_~>|]/g, " ")
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getSpeechLanguage() {
  const languages = {
    fr: "fr-FR",
    en: "en-US",
    ht: "fr-FR",
    es: "es-ES"
  };

  return languages[settings.language] || "fr-FR";
}

function loadVoices() {
  if (!("speechSynthesis" in window)) return;

  const voices = speechSynthesis.getVoices();

  if (!el.voiceSelect) return;

  const previous = settings.voice;

  el.voiceSelect.replaceChildren();

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Voix par défaut";
  el.voiceSelect.appendChild(defaultOption);

  voices.forEach(voice => {
    const option = document.createElement("option");

    option.value = voice.name;
    option.textContent =
      `${voice.name} (${voice.lang})`;

    el.voiceSelect.appendChild(option);
  });

  el.voiceSelect.value = previous;
}

function speakText(text) {
  if (!("speechSynthesis" in window)) {
    notify("La lecture vocale n'est pas disponible.");
    return;
  }

  const cleanText = cleanTextForSpeech(text);

  if (!cleanText) return;

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(
    cleanText
  );

  utterance.lang = getSpeechLanguage();
  utterance.rate = Number(settings.voiceRate) || 1;

  const voices = speechSynthesis.getVoices();

  if (settings.voice) {
    const selected = voices.find(
      voice => voice.name === settings.voice
    );

    if (selected) {
      utterance.voice = selected;
    }
  }

  utterance.onstart = () => {
    speaking = true;
  };

  utterance.onend = () => {
    speaking = false;
  };

  utterance.onerror = () => {
    speaking = false;
  };

  speechSynthesis.speak(utterance);
}

function stopSpeaking() {
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }

  speaking = false;
}

/* ==========================================
   RECONNAISSANCE VOCALE
========================================== */

function setupRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    recognition = null;
    return;
  }

  recognition = new SpeechRecognition();

  recognition.lang = getSpeechLanguage();
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    isListening = true;
    el.voiceButton?.classList.add("listening");
    notify("Je vous écoute...");
  };

  recognition.onresult = event => {
    const transcript =
      event.results[0][0].transcript;

    el.messageInput.value =
      `${el.messageInput.value} ${transcript}`.trim();

    el.messageInput.focus();
  };

  recognition.onerror = event => {
    notify("Erreur vocale : " + event.error);
  };

  recognition.onend = () => {
    isListening = false;
    el.voiceButton?.classList.remove("listening");
  };
}

function toggleRecognition() {
  if (!recognition) {
    notify("La reconnaissance vocale n'est pas disponible dans ce navigateur.");
    return;
  }

  if (isListening) {
    recognition.stop();
  } else {
    recognition.lang = getSpeechLanguage();

    try {
      recognition.start();
    } catch {
      notify("La reconnaissance vocale est déjà active.");
    }
  }
}

/* ==========================================
   MENU LATÉRAL
========================================== */

function closeSidebar() {
  el.sidebar?.classList.remove("open");
}

function toggleSidebar() {
  el.sidebar?.classList.toggle("open");
}

/* ==========================================
   ÉVÉNEMENTS
========================================== */

function setupEvents() {

  el.newChat?.addEventListener("click", createChat);

  el.menuButton?.addEventListener(
    "click",
    toggleSidebar
  );

  el.mobileMenuButton?.addEventListener(
    "click",
    toggleSidebar
  );

  el.searchChats?.addEventListener(
    "click",
    openSearch
  );

  el.settingsButton?.addEventListener(
    "click",
    openSettings
  );

  el.closeSettings?.addEventListener(
    "click",
    () => closeModal(el.settingsModal)
  );

  el.closeSearch?.addEventListener(
    "click",
    () => closeModal(el.searchModal)
  );

  el.saveSettings?.addEventListener(
    "click",
    saveSettings
  );

  el.resetSettings?.addEventListener(
    "click",
    resetSettings
  );

  el.deleteHistory?.addEventListener(
    "click",
    deleteAllHistory
  );

  el.searchInput?.addEventListener(
    "input",
    event => searchHistory(event.target.value)
  );

  el.voiceButton?.addEventListener(
    "click",
    toggleRecognition
  );

  el.soundButton?.addEventListener("click", () => {
    settings.speech = !settings.speech;
    saveSettingsData();

    if (!settings.speech) {
      stopSpeaking();
    }

    if (el.soundButton) {
      el.soundButton.textContent =
        settings.speech ? "🔊" : "🔇";
    }

    if (el.speechToggle) {
      el.speechToggle.checked = settings.speech;
    }

    notify(
      settings.speech
        ? "Voix activée."
        : "Voix désactivée."
    );
  });

  el.chatForm?.addEventListener("submit", event => {
    event.preventDefault();
    sendMessage();
  });

  el.messageInput?.addEventListener(
    "keydown",
    event => {
      if (
        event.key === "Enter" &&
        !event.shiftKey &&
        settings.enterToSend
      ) {
        event.preventDefault();
        sendMessage();
      }
    }
  );

  el.galleryButton?.addEventListener(
    "click",
    () => el.fileInput.click()
  );

  el.cameraButton?.addEventListener(
    "click",
    () => el.cameraInput.click()
  );

  el.fileInput?.addEventListener("change", event => {
    showImagePreview(event.target.files[0]);
  });

  el.cameraInput?.addEventListener("change", event => {
    showImagePreview(event.target.files[0]);
  });

  el.removeImage?.addEventListener(
    "click",
    clearImagePreview
  );

  el.imageButton?.addEventListener("click", () => {
    generatedImageMode = true;

    el.messageInput.placeholder =
      "Décris l'image que SOPHIA doit générer...";

    el.messageInput.focus();
    notify("Mode génération d'image activé.");
  });

  el.editImageButton?.addEventListener("click", async () => {
    if (!selectedImage) {
      el.fileInput.click();
      notify("Choisis une image à modifier.");
      return;
    }

    const prompt = el.messageInput.value.trim();

    if (!prompt) {
      notify("Écris les modifications souhaitées.");
      return;
    }

    el.messageInput.value = "";
    await editImage(prompt);
  });

  el.testVoice?.addEventListener("click", () => {
    speakText("Bonjour, je suis SOPHIA. Comment puis-je vous aider ?");
  });

  document.querySelectorAll(".suggestion").forEach(button => {
    button.addEventListener("click", () => {
      sendMessage(button.dataset.prompt || button.textContent.trim());
    });
  });

  [el.settingsModal, el.searchModal].forEach(modal => {
    modal?.addEventListener("click", event => {
      if (event.target === modal) {
        closeModal(modal);
      }
    });
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeModal(el.settingsModal);
      closeModal(el.searchModal);
      closeSidebar();
    }
  });
}

/* ==========================================
   INITIALISATION
========================================== */

function initialize() {
  if (!el.chatForm || !el.messageInput || !el.messages) {
    console.error(
      "SOPHIA : certains éléments HTML sont introuvables. Vérifie index.html."
    );

    notify("Erreur : vérifie ton fichier index.html.");
    return;
  }

  setupEvents();
  setupRecognition();
  applySettings();

  if ("speechSynthesis" in window) {
    speechSynthesis.onvoiceschanged = loadVoices;
  }

  if (el.soundButton) {
    el.soundButton.textContent =
      settings.speech ? "🔊" : "🔇";
  }

  if (chats.length > 0) {
    currentChatId = chats[0].id;
  } else {
    createChat();
  }

  renderHistory();
  renderMessages();

  console.log("SOPHIA AI est initialisée.");
}

document.addEventListener("DOMContentLoaded", initialize);
