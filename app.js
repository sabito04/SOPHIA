const API_URL = "https://sophia-ai.jnyvenermacenat.workers.dev";

const STORAGE_KEY = "sophia_chats";
const SETTINGS_KEY = "sophia_settings";

const $ = id => document.getElementById(id);

const elements = {
  sidebar: $("sidebar"),
  menuButton: $("menuButton"),
  conversation: $("conversation"),
  welcome: $("welcome"),
  messages: $("messages"),
  history: $("history"),
  chatForm: $("chatForm"),
  messageInput: $("messageInput"),
  sendButton: $("sendButton"),
  newChat: $("newChat"),
  newChatButton: $("newChatButton"),
  voiceButton: $("voiceButton"),
  soundButton: $("soundButton"),
  languageSelect: $("languageSelect"),
  fileInput: $("fileInput"),
  attachButton: $("attachButton"),
  imageButton: $("imageButton"),
  imagePreview: $("imagePreview"),
  previewImage: $("previewImage"),
  removeImageButton: $("removeImageButton"),
  createImageButton: $("createImageButton"),
  webButton: $("webButton"),
  settingsButton: $("settingsButton"),
  settingsModal: $("settingsModal"),
  closeSettings: $("closeSettings"),
  saveSettings: $("saveSettings"),
  themeSelect: $("themeSelect"),
  fontSizeSelect: $("fontSizeSelect"),
  voiceSelect: $("voiceSelect"),
  speechToggle: $("speechToggle"),
  enterToSend: $("enterToSend"),
  searchChats: $("searchChats"),
  searchModal: $("searchModal"),
  searchInput: $("searchInput"),
  searchResults: $("searchResults"),
  closeSearch: $("closeSearch"),
  darkModeButton: $("darkModeButton"),
  helpButton: $("helpButton"),
  profileButton: $("profileButton"),
  profileTop: $("profileTop"),
  modelButton: $("modelButton"),
  sophiaVisual: $("sophiaVisual")
};

let chats = loadJSON(STORAGE_KEY, []);
let settings = loadJSON(SETTINGS_KEY, {
  theme: "dark",
  fontSize: "16",
  voice: "",
  speech: true,
  enterToSend: true
});

let currentChatId = null;
let selectedImage = null;
let recognition = null;
let isWaiting = false;

// -----------------------------
// STOCKAGE
// -----------------------------

function loadJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function saveChats() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
}

function saveSettingsData() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function createId() {
  return Date.now().toString(36) +
    Math.random().toString(36).slice(2);
}

function getCurrentChat() {
  return chats.find(chat => chat.id === currentChatId);
}

// -----------------------------
// NOTIFICATIONS
// -----------------------------

function notify(message) {
  let notice = $("sophiaNotice");

  if (!notice) {
    notice = document.createElement("div");
    notice.id = "sophiaNotice";
    document.body.appendChild(notice);
  }

  notice.textContent = message;
  notice.classList.add("show");

  setTimeout(() => notice.classList.remove("show"), 3500);
}

// -----------------------------
// CONVERSATIONS
// -----------------------------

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

  return chat;
}

function newChat() {
  selectedImage = null;
  if (elements.imagePreview) {
    elements.imagePreview.hidden = true;
  }

  createChat();
  showWelcome();
}

function showWelcome() {
  if (elements.welcome) elements.welcome.hidden = false;
  if (elements.messages) elements.messages.innerHTML = "";
}

function openChat(id) {
  currentChatId = id;
  renderMessages();
  renderHistory();

  if (elements.sidebar) {
    elements.sidebar.classList.remove("open");
  }
}

function renderHistory() {
  if (!elements.history) return;

  elements.history.innerHTML = "";

  chats.forEach(chat => {
    const button = document.createElement("button");
    button.className = "history-item";
    button.textContent = chat.title;
    button.type = "button";

    if (chat.id === currentChatId) {
      button.classList.add("active");
    }

    button.addEventListener("click", () => openChat(chat.id));
    elements.history.appendChild(button);
  });
}

// -----------------------------
// AFFICHAGE DES MESSAGES
// -----------------------------

function renderMessages() {
  const chat = getCurrentChat();

  if (!chat || !elements.messages) return;

  elements.messages.innerHTML = "";

  if (elements.welcome) {
    elements.welcome.hidden = chat.messages.length > 0;
  }

  chat.messages.forEach(message => {
    addMessageToScreen(message.role, message.content);
  });

  scrollToBottom();
}

function addMessageToScreen(role, content) {
  const wrapper = document.createElement("div");
  wrapper.className = `message ${role}`;

  const text = document.createElement("div");
  text.className = "message-content";

  // Texte affiché comme texte brut pour éviter l'exécution HTML.
  text.textContent = content;

  wrapper.appendChild(text);

  elements.messages.appendChild(wrapper);
}

function scrollToBottom() {
  if (!elements.conversation) return;

  elements.conversation.scrollTop =
    elements.conversation.scrollHeight;
}

function addMessage(role, content) {
  const chat = getCurrentChat() || createChat();

  chat.messages.push({
    role,
    content,
    time: Date.now()
  });

  if (chat.messages.length === 1 && role === "user") {
    chat.title = content.slice(0, 40);
  }

  saveChats();
  renderMessages();
  renderHistory();
}

// -----------------------------
// NETTOYAGE DU TEXTE POUR LA VOIX
// -----------------------------

function cleanTextForSpeech(text) {
  let clean = String(text || "");

  // Supprimer les blocs de code.
  clean = clean.replace(/```[\s\S]*?```/g, " ");
  clean = clean.replace(/`([^`]+)`/g, "$1");

  // Conserver le texte des liens Markdown.
  clean = clean.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

  // Supprimer les images Markdown.
  clean = clean.replace(/!\[[^\]]*\]\([^)]+\)/g, " ");

  // Supprimer les titres Markdown.
  clean = clean.replace(/^\s{0,3}#{1,6}\s*/gm, "");

  // Supprimer les citations Markdown.
  clean = clean.replace(/^\s*>\s?/gm, "");

  // Supprimer les listes et numérotations.
  clean = clean.replace(/^\s*[-*+]\s+/gm, "");
  clean = clean.replace(/^\s*\d+[.)]\s+/gm, "");

  // Supprimer les marqueurs de mise en forme.
  clean = clean.replace(/(\*\*|__|~~|\*|_)/g, "");

  // Supprimer les URL.
  clean = clean.replace(/https?:\/\/\S+/gi, " ");

  // Supprimer les adresses e-mail.
  clean = clean.replace(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi, " ");

  // Supprimer les emojis et symboles décoratifs.
  try {
    clean = clean.replace(
      /[\p{Extended_Pictographic}\p{Emoji_Component}]/gu,
      " "
    );
  } catch {
    clean = clean.replace(/[😀-🙏🌀-🗿🚀-🛿]/g, " ");
  }

  // Retirer les symboles Markdown et caractères décoratifs.
  clean = clean.replace(/[#[\]{}<>|\\^~=+*$%]/g, " ");

  // Retirer les suites de ponctuation inutiles.
  clean = clean.replace(/[!?.,;:]{2,}/g, " ");

  // Nettoyer les espaces et les lignes vides.
  clean = clean.replace(/\s+/g, " ").trim();

  return clean;
}

// -----------------------------
// VOIX DE SOPHIA
// -----------------------------

function setSophiaSpeaking(active) {
  if (!elements.sophiaVisual) return;

  elements.sophiaVisual.classList.toggle(
    "sophia-speaking",
    active
  );
}

function speak(text) {
  if (!settings.speech || !("speechSynthesis" in window)) {
    return;
  }

  const clean = cleanTextForSpeech(text);

  if (!clean) return;

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(clean);

  const language =
    elements.languageSelect?.value || "fr";

  const languages = {
    fr: "fr-FR",
    en: "en-US",
    ht: "fr-FR"
  };

  utterance.lang = languages[language] || "fr-FR";
  utterance.rate = 1;
  utterance.pitch = 1.05;

  const voices = speechSynthesis.getVoices();

  if (settings.voice) {
    const selected = voices.find(
      voice => voice.name === settings.voice
    );

    if (selected) utterance.voice = selected;
  } else {
    const preferred = voices.find(
      voice => voice.lang.toLowerCase().startsWith(
        language === "ht" ? "fr" : language
      )
    );

    if (preferred) utterance.voice = preferred;
  }

  utterance.onstart = () => setSophiaSpeaking(true);
  utterance.onend = () => setSophiaSpeaking(false);
  utterance.onerror = () => setSophiaSpeaking(false);

  speechSynthesis.speak(utterance);
}

// -----------------------------
// INDICATEUR DE RÉPONSE
// -----------------------------

function showTyping() {
  const typing = document.createElement("div");
  typing.id = "sophiaTyping";
  typing.className = "message assistant typing";
  typing.textContent = "SOPHIA réfléchit…";

  elements.messages.appendChild(typing);
  scrollToBottom();
}

function hideTyping() {
  $("sophiaTyping")?.remove();
}

// -----------------------------
// CONNEXION AU WORKER
// -----------------------------

async function postJSON(path, data) {
  const response = await fetch(API_URL + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  const result = await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(
      result.error || "Le serveur n'a pas répondu correctement."
    );
  }

  return result;
}

function extractReply(result) {
  return (
    result.reply ||
    result.response ||
    result.choices?.[0]?.message?.content ||
    ""
  );
}

// -----------------------------
// ENVOYER UN MESSAGE
// -----------------------------

async function sendMessage(text) {
  text = String(text || "").trim();

  if (!text || isWaiting) return;

  if (!currentChatId) createChat();

  const chat = getCurrentChat();

  addMessage("user", text);

  if (elements.messageInput) {
    elements.messageInput.value = "";
  }

  isWaiting = true;

  if (elements.sendButton) {
    elements.sendButton.disabled = true;
  }

  showTyping();

  try {
    const result = await postJSON("/api/chat", {
      messages: chat.messages.map(message => ({
        role: message.role,
        content: message.content
      }))
    });

    const reply = extractReply(result);

    if (!reply.trim()) {
      throw new Error("SOPHIA n'a pas renvoyé de texte.");
    }

    addMessage("assistant", reply);
    speak(reply);

  } catch (error) {
    notify(error.message || "Erreur de connexion avec SOPHIA.");
  } finally {
    hideTyping();
    isWaiting = false;

    if (elements.sendButton) {
      elements.sendButton.disabled = false;
    }
  }
}

// -----------------------------
// GÉNÉRATION D'IMAGES
// -----------------------------

async function generateImage(prompt) {
  if (isWaiting) return;

  isWaiting = true;
  showTyping();

  try {
    const result = await postJSON("/api/images/generate", {
      prompt
    });

    hideTyping();

    const image = document.createElement("img");
    image.src = result.image;
    image.alt = "Image créée par SOPHIA";
    image.className = "generated-image";

    elements.messages.appendChild(image);

    addMessage("assistant", "Image générée avec succès.");

    image.scrollIntoView({ behavior: "smooth" });

  } catch (error) {
    notify(error.message);
  } finally {
    hideTyping();
    isWaiting = false;
  }
}

// -----------------------------
// SÉLECTION D'IMAGE
// -----------------------------

function selectImage(file) {
  if (!file || !file.type.startsWith("image/")) {
    notify("Sélectionne une image valide.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    notify("L'image ne doit pas dépasser 5 Mo.");
    return;
  }

  selectedImage = file;

  if (elements.previewImage) {
    elements.previewImage.src = URL.createObjectURL(file);
  }

  if (elements.imagePreview) {
    elements.imagePreview.hidden = false;
  }
}

function removeImage() {
  selectedImage = null;

  if (elements.previewImage) {
    elements.previewImage.removeAttribute("src");
  }

  if (elements.imagePreview) {
    elements.imagePreview.hidden = true;
  }

  if (elements.fileInput) {
    elements.fileInput.value = "";
  }
}

// -----------------------------
// MODIFICATION D'IMAGE
// -----------------------------

async function editImage(prompt) {
  if (!selectedImage) {
    notify("Choisis d'abord une image.");
    return;
  }

  if (isWaiting) return;

  isWaiting = true;
  showTyping();

  try {
    const form = new FormData();

    form.append("input_image_0", selectedImage);
    form.append("prompt", prompt);

    const response = await fetch(API_URL + "/api/images/edit", {
      method: "POST",
      body: form
    });

    const result = await response.json();

    if (!response.ok || result.success === false) {
      throw new Error(result.error || "Modification impossible.");
    }

    hideTyping();

    const image = document.createElement("img");
    image.src = result.image;
    image.alt = "Image modifiée par SOPHIA";
    image.className = "generated-image";

    elements.messages.appendChild(image);

    addMessage("assistant", "Voici ton image modifiée.");

    removeImage();

  } catch (error) {
    notify(error.message);
  } finally {
    hideTyping();
    isWaiting = false;
  }
}

// -----------------------------
// MICROPHONE
// -----------------------------

function startVoiceRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    notify("La reconnaissance vocale n'est pas disponible.");
    return;
  }

  recognition = new SpeechRecognition();

  const language =
    elements.languageSelect?.value || "fr";

  recognition.lang = {
    fr: "fr-FR",
    en: "en-US",
    ht: "fr-FR"
  }[language] || "fr-FR";

  recognition.interimResults = false;

  recognition.onresult = event => {
    const transcript =
      event.results[0][0].transcript;

    if (elements.messageInput) {
      elements.messageInput.value = transcript;
      elements.messageInput.focus();
    }
  };

  recognition.onerror = () => {
    notify("Impossible de reconnaître la voix.");
  };

  recognition.start();
}

// -----------------------------
// PARAMÈTRES
// -----------------------------

function applySettings() {
  document.documentElement.dataset.theme =
    settings.theme || "dark";

  document.documentElement.style.setProperty(
    "--font-size",
    (settings.fontSize || 16) + "px"
  );

  if (elements.themeSelect) {
    elements.themeSelect.value = settings.theme;
  }

  if (elements.fontSizeSelect) {
    elements.fontSizeSelect.value = settings.fontSize;
  }

  if (elements.voiceSelect) {
    elements.voiceSelect.value = settings.voice;
  }

  if (elements.speechToggle) {
    elements.speechToggle.checked = settings.speech;
  }

  if (elements.enterToSend) {
    elements.enterToSend.checked = settings.enterToSend;
  }
}

function openSettings() {
  if (elements.settingsModal) {
    elements.settingsModal.hidden = false;
  }

  applySettings();
}

function closeSettings() {
  if (elements.settingsModal) {
    elements.settingsModal.hidden = true;
  }
}

function saveSettings() {
  settings.theme =
    elements.themeSelect?.value || "dark";

  settings.fontSize =
    elements.fontSizeSelect?.value || "16";

  settings.voice =
    elements.voiceSelect?.value || "";

  settings.speech =
    elements.speechToggle?.checked ?? true;

  settings.enterToSend =
    elements.enterToSend?.checked ?? true;

  saveSettingsData();
  applySettings();
  closeSettings();

  notify("Paramètres enregistrés.");
}

// -----------------------------
// RECHERCHE DANS L'HISTORIQUE
// -----------------------------

function openSearch() {
  if (elements.searchModal) {
    elements.searchModal.hidden = false;
  }

  if (elements.searchInput) {
    elements.searchInput.focus();
  }
}

function searchChats(query) {
  if (!elements.searchResults) return;

  elements.searchResults.innerHTML = "";

  const term = query.toLowerCase().trim();

  if (!term) return;

  chats.forEach(chat => {
    const found = chat.messages.some(message =>
      message.content.toLowerCase().includes(term)
    );

    if (chat.title.toLowerCase().includes(term) || found) {
      const button = document.createElement("button");
      button.textContent = chat.title;
      button.type = "button";

      button.addEventListener("click", () => {
        openChat(chat.id);

        if (elements.searchModal) {
          elements.searchModal.hidden = true;
        }
      });

      elements.searchResults.appendChild(button);
    }
  });
}

// -----------------------------
// BOUTONS ET ÉVÉNEMENTS
// -----------------------------

elements.chatForm?.addEventListener("submit", event => {
  event.preventDefault();

  const text = elements.messageInput?.value || "";

  if (selectedImage) {
    editImage(text);
  } else {
    sendMessage(text);
  }
});

elements.newChat?.addEventListener("click", newChat);
elements.newChatButton?.addEventListener("click", newChat);

elements.voiceButton?.addEventListener(
  "click",
  startVoiceRecognition
);

elements.soundButton?.addEventListener("click", () => {
  settings.speech = !settings.speech;
  saveSettingsData();

  if (!settings.speech && "speechSynthesis" in window) {
    speechSynthesis.cancel();
  }

  notify(settings.speech ? "Voix activée." : "Voix désactivée.");
});

elements.attachButton?.addEventListener("click", () => {
  elements.fileInput?.click();
});

elements.imageButton?.addEventListener("click", () => {
  elements.fileInput?.click();
});

elements.fileInput?.addEventListener("change", event => {
  selectImage(event.target.files?.[0]);
});

elements.removeImageButton?.addEventListener(
  "click",
  removeImage
);

elements.createImageButton?.addEventListener("click", () => {
  const prompt = window.prompt(
    "Décris l'image que SOPHIA doit créer :"
  );

  if (prompt?.trim()) {
    generateImage(prompt.trim());
  }
});

elements.settingsButton?.addEventListener(
  "click",
  openSettings
);

elements.closeSettings?.addEventListener(
  "click",
  closeSettings
);

elements.saveSettings?.addEventListener(
  "click",
  saveSettings
);

elements.searchChats?.addEventListener("click", openSearch);

elements.closeSearch?.addEventListener("click", () => {
  if (elements.searchModal) {
    elements.searchModal.hidden = true;
  }
});

elements.searchInput?.addEventListener("input", event => {
  searchChats(event.target.value);
});

elements.menuButton?.addEventListener("click", () => {
  elements.sidebar?.classList.toggle("open");
});

elements.darkModeButton?.addEventListener("click", () => {
  settings.theme =
    settings.theme === "dark" ? "light" : "dark";

  saveSettingsData();
  applySettings();
});

elements.webButton?.addEventListener("click", () => {
  notify("La recherche Internet sera activée après sa configuration.");
});

elements.helpButton?.addEventListener("click", () => {
  notify("SOPHIA est ton assistante intelligente.");
});

elements.profileButton?.addEventListener("click", () => {
  notify("La connexion Google sera ajoutée dans une prochaine étape.");
});

elements.profileTop?.addEventListener("click", () => {
  notify("La connexion Google sera ajoutée dans une prochaine étape.");
});

elements.modelButton?.addEventListener("click", () => {
  notify("Modèle actuel : Gemma 4.");
});

// Cartes de suggestions
document.querySelectorAll("[data-prompt]").forEach(button => {
  button.addEventListener("click", () => {
    sendMessage(button.dataset.prompt);
  });
});

// Entrée pour envoyer
elements.messageInput?.addEventListener("keydown", event => {
  if (
    event.key === "Enter" &&
    !event.shiftKey &&
    settings.enterToSend
  ) {
    event.preventDefault();
    elements.chatForm?.requestSubmit();
  }
});

// -----------------------------
// INITIALISATION
// -----------------------------

function init() {
  applySettings();

  if (!chats.length) {
    createChat();
  } else {
    currentChatId = chats[0].id;
    renderHistory();
    renderMessages();
  }

  if ("speechSynthesis" in window) {
    speechSynthesis.onvoiceschanged = () => {
      const voices = speechSynthesis.getVoices();

      if (elements.voiceSelect) {
        elements.voiceSelect.innerHTML =
          '<option value="">Voix automatique</option>';

        voices.forEach(voice => {
          const option = document.createElement("option");
          option.value = voice.name;
          option.textContent =
            `${voice.name} (${voice.lang})`;

          elements.voiceSelect.appendChild(option);
        });

        elements.voiceSelect.value = settings.voice;
      }
    };

    speechSynthesis.getVoices();
  }

  renderHistory();
}

init();
