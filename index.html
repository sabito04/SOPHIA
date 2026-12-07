"use strict";

/* SOPHIA AI - APPLICATION */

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

  settingsButton: $("settingsButton"),
  settingsModal: $("settingsModal"),
  closeSettings: $("closeSettings"),
  saveSettings: $("saveSettings"),

  themeSelect: $("themeSelect"),
  languageSelect: $("languageSelect"),
  fontSizeSelect: $("fontSizeSelect"),
  voiceSelect: $("voiceSelect"),
  speechToggle: $("speechToggle"),
  enterToSend: $("enterToSend"),

  voiceButton: $("voiceButton"),
  soundButton: $("soundButton"),

  fileInput: $("fileInput"),
  attachButton: $("attachButton"),
  imageButton: $("imageButton"),
  imagePreview: $("imagePreview"),
  previewImage: $("previewImage"),
  removeImageButton: $("removeImageButton"),

  webButton: $("webButton"),
  helpButton: $("helpButton"),
  profileButton: $("profileButton"),
  profileTop: $("profileTop"),
  modelButton: $("modelButton"),
  darkModeButton: $("darkModeButton"),

  searchChats: $("searchChats"),
  searchModal: $("searchModal"),
  searchInput: $("searchInput"),
  searchResults: $("searchResults"),
  closeSearch: $("closeSearch"),

  sophiaVisual: $("sophiaVisual")
};

/* VÉRIFICATION DES ÉLÉMENTS */

if (!elements.chatForm || !elements.messageInput || !elements.messages) {
  console.error("SOPHIA : éléments HTML manquants.");
}

/* DONNÉES */

function loadJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

let chats = loadJSON(STORAGE_KEY, []);
let settings = {
  theme: "dark",
  language: "fr",
  fontSize: "medium",
  voice: "",
  speech: true,
  enterToSend: true,
  ...loadJSON(SETTINGS_KEY, {})
};

let currentChat = null;
let selectedFile = null;
let recognition = null;
let waiting = false;

function saveChats() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
}

function saveSettingsData() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

/* CONVERSATIONS */

function createChat() {
  currentChat = {
    id: Date.now(),
    title: "Nouvelle conversation",
    messages: [],
    date: new Date().toISOString()
  };

  chats.unshift(currentChat);
  saveChats();
  renderMessages();
  renderHistory();
}

function selectChat(id) {
  currentChat = chats.find(chat => chat.id === id);

  if (currentChat) {
    renderMessages();
    renderHistory();
  }
}

function renderHistory() {
  if (!elements.history) return;

  elements.history.innerHTML = "";

  chats.forEach(chat => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = chat.title;
    button.style.cssText =
      "display:block;width:100%;padding:12px;margin-top:8px;" +
      "background:transparent;color:inherit;border:0;text-align:left;" +
      "border-radius:8px;cursor:pointer;overflow-wrap:anywhere;";

    if (currentChat && currentChat.id === chat.id) {
      button.style.background = "#303030";
    }

    button.addEventListener("click", () => selectChat(chat.id));
    elements.history.appendChild(button);
  });
}

function renderMessages() {
  if (!elements.messages) return;

  elements.messages.innerHTML = "";

  const messages = currentChat?.messages || [];

  if (elements.welcome) {
    elements.welcome.hidden = messages.length > 0;
  }

  messages.forEach(message => {
    addMessageToScreen(message.role, message.content);
  });

  elements.conversation.scrollTop =
    elements.conversation.scrollHeight;
}

function addMessageToScreen(role, content) {
  const bubble = document.createElement("div");
  bubble.className = `message ${role}`;
  bubble.textContent = content;
  elements.messages.appendChild(bubble);
  elements.conversation.scrollTop =
    elements.conversation.scrollHeight;
}

function addMessage(role, content) {
  if (!currentChat) createChat();

  currentChat.messages.push({
    role,
    content,
    date: new Date().toISOString()
  });

  if (role === "user" && currentChat.title === "Nouvelle conversation") {
    currentChat.title = content.slice(0, 35);
  }

  saveChats();
  addMessageToScreen(role, content);
  renderHistory();
}

/* INDICATEUR DE RÉPONSE */

function showTyping() {
  const typing = document.createElement("div");
  typing.id = "sophiaTyping";
  typing.className = "message assistant";
  typing.textContent = "SOPHIA réfléchit...";
  elements.messages.appendChild(typing);
  elements.conversation.scrollTop =
    elements.conversation.scrollHeight;
}

function hideTyping() {
  $("sophiaTyping")?.remove();
}

/* ENVOYER UN MESSAGE */

async function sendMessage() {
  if (waiting) return;

  const text = elements.messageInput.value.trim();

  if (!text) return;

  if (!currentChat) createChat();

  elements.messageInput.value = "";
  elements.messageInput.style.height = "auto";

  addMessage("user", text);

  waiting = true;
  elements.sendButton.disabled = true;
  showTyping();

  try {
    const response = await fetch(API_URL + "/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: currentChat.messages.map(message => ({
          role: message.role,
          content: message.content
        }))
      })
    });

    const data = await response.json();

    if (!response.ok || data.success === false) {
      throw new Error(data.error || "Erreur du serveur.");
    }

    const reply =
      data.reply ||
      data.response ||
      data.choices?.[0]?.message?.content;

    if (!reply) {
      throw new Error("SOPHIA n'a pas reçu de réponse.");
    }

    hideTyping();
    addMessage("assistant", reply);

    if (settings.speech) {
      speak(reply);
    }

  } catch (error) {
    hideTyping();
    addMessage(
      "assistant",
      "Je n'arrive pas à répondre pour le moment. Vérifie ta connexion Internet et réessaie. Détail : " +
      error.message
    );
    console.error("Erreur SOPHIA :", error);

  } finally {
    waiting = false;
    elements.sendButton.disabled = false;
    elements.messageInput.focus();
  }
}

elements.chatForm?.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage();
});

/* NOUVELLE CONVERSATION */

function startNewChat() {
  createChat();
  elements.messageInput.focus();
}

elements.newChat?.addEventListener("click", startNewChat);
elements.newChatButton?.addEventListener("click", startNewChat);

/* PARAMÈTRES */

function applySettings() {
  document.body.dataset.theme = settings.theme;

  if (settings.theme === "light") {
    document.documentElement.style.setProperty("--bg", "#f5f5f5");
    document.documentElement.style.setProperty("--sidebar", "#e9e9e9");
    document.documentElement.style.setProperty("--panel", "#ffffff");
    document.documentElement.style.setProperty("--text", "#202020");
    document.documentElement.style.setProperty("--muted", "#666666");
    document.documentElement.style.setProperty("--border", "#cccccc");
  } else {
    document.documentElement.style.setProperty("--bg", "#212121");
    document.documentElement.style.setProperty("--sidebar", "#171717");
    document.documentElement.style.setProperty("--panel", "#303030");
    document.documentElement.style.setProperty("--text", "#f5f5f5");
    document.documentElement.style.setProperty("--muted", "#a0a0a0");
    document.documentElement.style.setProperty("--border", "#424242");
  }

  const sizes = {
    small: "14px",
    medium: "16px",
    large: "19px"
  };

  document.documentElement.style.setProperty(
    "--chat-font-size",
    sizes[settings.fontSize] || "16px"
  );

  document.querySelectorAll(".message").forEach(message => {
    message.style.fontSize = "var(--chat-font-size)";
  });

  if (elements.themeSelect) {
    elements.themeSelect.value = settings.theme;
  }

  if (elements.languageSelect) {
    elements.languageSelect.value = settings.language;
  }

  if (elements.fontSizeSelect) {
    elements.fontSizeSelect.value = settings.fontSize;
  }

  if (elements.speechToggle) {
    elements.speechToggle.checked = settings.speech;
  }

  if (elements.enterToSend) {
    elements.enterToSend.checked = settings.enterToSend;
  }

  if (elements.voiceSelect) {
    elements.voiceSelect.value = settings.voice;
  }
}

function openSettings() {
  if (!elements.settingsModal) return;

  applySettings();
  elements.settingsModal.hidden = false;

  Object.assign(elements.settingsModal.style, {
    position: "fixed",
    inset: "0",
    zIndex: "1000",
    background: "rgba(0,0,0,.75)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "15px",
    overflowY: "auto"
  });

  const content = elements.settingsModal.querySelector(".settings-content");

  if (content) {
    Object.assign(content.style, {
      background: settings.theme === "light" ? "#fff" : "#202020",
      color: settings.theme === "light" ? "#222" : "#fff",
      padding: "25px",
      borderRadius: "16px",
      width: "min(450px, 100%)",
      maxHeight: "90vh",
      overflowY: "auto",
      display: "flex",
      flexDirection: "column",
      gap: "13px"
    });
  }
}

function closeSettings() {
  if (elements.settingsModal) {
    elements.settingsModal.hidden = true;
    elements.settingsModal.style.display = "none";
  }
}

elements.settingsButton?.addEventListener("click", openSettings);
elements.closeSettings?.addEventListener("click", closeSettings);

elements.saveSettings?.addEventListener("click", () => {
  settings.theme = elements.themeSelect.value;
  settings.language = elements.languageSelect.value;
  settings.fontSize = elements.fontSizeSelect.value;
  settings.voice = elements.voiceSelect.value;
  settings.speech = elements.speechToggle.checked;
  settings.enterToSend = elements.enterToSend.checked;

  saveSettingsData();
  applySettings();
  closeSettings();

  alert("Les paramètres de SOPHIA ont été enregistrés.");
});

/* THÈME RAPIDE */

elements.darkModeButton?.addEventListener("click", () => {
  settings.theme = settings.theme === "dark" ? "light" : "dark";
  saveSettingsData();
  applySettings();
});

elements.modelButton?.addEventListener("click", () => {
  alert("SOPHIA AI - Assistant intelligent");
});

/* VOIX */

function getSpeechVoices() {
  if (!("speechSynthesis" in window) || !elements.voiceSelect) return;

  const voices = speechSynthesis.getVoices();
  const previous = settings.voice;

  elements.voiceSelect.innerHTML =
    '<option value="">Voix par défaut</option>';

  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = voice.name;
    option.textContent = `${voice.name} (${voice.lang})`;
    elements.voiceSelect.appendChild(option);
  });

  elements.voiceSelect.value = previous;
}

if ("speechSynthesis" in window) {
  getSpeechVoices();
  speechSynthesis.onvoiceschanged = getSpeechVoices;
}

function cleanTextForSpeech(text) {
  return text
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*_#`~]/g, "")
    .replace(/[^\p{L}\p{N}\s.,!?;:'’-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function speak(text) {
  if (!settings.speech || !("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(
    cleanTextForSpeech(text)
  );

  const languageCodes = {
    fr: "fr-FR",
    en: "en-US",
    ht: "fr-FR"
  };

  utterance.lang = languageCodes[settings.language] || "fr-FR";

  const voices = speechSynthesis.getVoices();
  const selectedVoice = voices.find(
    voice => voice.name === settings.voice
  );

  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  speechSynthesis.speak(utterance);
}

elements.soundButton?.addEventListener("click", () => {
  settings.speech = !settings.speech;
  saveSettingsData();

  if (!settings.speech && "speechSynthesis" in window) {
    speechSynthesis.cancel();
  }

  if (elements.speechToggle) {
    elements.speechToggle.checked = settings.speech;
  }

  alert(settings.speech ? "Lecture vocale activée." : "Lecture vocale désactivée.");
});

/* CLAVIER */

elements.messageInput?.addEventListener("input", () => {
  elements.messageInput.style.height = "auto";
  elements.messageInput.style.height =
    Math.min(elements.messageInput.scrollHeight, 150) + "px";
});

elements.messageInput?.addEventListener("keydown", event => {
  if (
    event.key === "Enter" &&
    !event.shiftKey &&
    settings.enterToSend
  ) {
    event.preventDefault();
    elements.chatForm.requestSubmit();
  }
});

/* DICTÉE VOCALE */

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onresult = event => {
    const transcript = event.results[0][0].transcript;
    elements.messageInput.value =
      (elements.messageInput.value + " " + transcript).trim();
    elements.messageInput.focus();
  };

  recognition.onerror = () => {
    alert("La reconnaissance vocale n'a pas fonctionné.");
  };

  recognition.onend = () => {
    elements.voiceButton.textContent = "🎤";
  };
}

elements.voiceButton?.addEventListener("click", () => {
  if (!recognition) {
    alert("La dictée vocale n'est pas disponible dans ce navigateur.");
    return;
  }

  recognition.lang = {
    fr: "fr-FR",
    en: "en-US",
    ht: "fr-FR"
  }[settings.language];

  elements.voiceButton.textContent = "🔴";
  recognition.start();
});

/* FICHIERS ET IMAGES */

elements.attachButton?.addEventListener("click", () => {
  elements.fileInput.click();
});

elements.imageButton?.addEventListener("click", () => {
  elements.fileInput.click();
});

elements.fileInput?.addEventListener("change", event => {
  const file = event.target.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Sélectionne une image.");
    return;
  }

  selectedFile = file;

  elements.previewImage.src = URL.createObjectURL(file);
  elements.imagePreview.hidden = false;
});

elements.removeImageButton?.addEventListener("click", () => {
  selectedFile = null;
  elements.fileInput.value = "";
  elements.previewImage.removeAttribute("src");
  elements.imagePreview.hidden = true;
});

/* MENU */

elements.menuButton?.addEventListener("click", () => {
  if (!elements.sidebar) return;

  const isHidden = getComputedStyle(elements.sidebar).display === "none";

  elements.sidebar.style.display = isHidden ? "block" : "none";

  if (isHidden) {
    Object.assign(elements.sidebar.style, {
      position: "absolute",
      zIndex: "50",
      top: "0",
      bottom: "0",
      left: "0",
      height: "100%",
      boxShadow: "5px 0 20px rgba(0,0,0,.4)"
    });
  }
});

/* RECHERCHE DES CONVERSATIONS */

function openSearch() {
  if (!elements.searchModal) return;

  elements.searchModal.hidden = false;
  elements.searchModal.style.cssText =
    "position:fixed;inset:0;z-index:1000;background:#000b;" +
    "display:flex;align-items:center;justify-content:center;padding:15px;";

  elements.searchInput?.focus();
}

elements.searchChats?.addEventListener("click", openSearch);

elements.closeSearch?.addEventListener("click", () => {
  elements.searchModal.hidden = true;
  elements.searchModal.style.display = "none";
});

elements.searchInput?.addEventListener("input", () => {
  const query = elements.searchInput.value.toLowerCase();

  elements.searchResults.innerHTML = "";

  chats
    .filter(chat =>
      chat.title.toLowerCase().includes(query) ||
      chat.messages.some(message =>
        message.content.toLowerCase().includes(query)
      )
    )
    .forEach(chat => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = chat.title;
      button.style.cssText =
        "display:block;width:100%;padding:12px;margin:5px 0;";

      button.addEventListener("click", () => {
        selectChat(chat.id);
        elements.searchModal.hidden = true;
        elements.searchModal.style.display = "none";
      });

      elements.searchResults.appendChild(button);
    });
});

/* PROFIL ET AIDE */

function showProfile() {
  alert(
    "SOPHIA AI\n\n" +
    "Assistant personnel intelligent\n" +
    "Créateur du projet : Macenat Jean Yvener\n" +
    "Projet créé en Haïti."
  );
}

elements.profileButton?.addEventListener("click", showProfile);
elements.profileTop?.addEventListener("click", showProfile);

elements.helpButton?.addEventListener("click", () => {
  alert(
    "AIDE SOPHIA\n\n" +
    "1. Écris un message pour discuter.\n" +
    "2. Utilise le micro pour dicter.\n" +
    "3. Ouvre les paramètres pour personnaliser SOPHIA.\n" +
    "4. Utilise Nouvelle conversation pour commencer un nouveau chat."
  );
});

elements.webButton?.addEventListener("click", () => {
  alert(
    "La recherche Internet nécessite une fonction dédiée dans le Worker. " +
    "Ce bouton n'effectue pas encore de recherche réelle."
  );
});

/* INITIALISATION */

applySettings();
renderHistory();

if (chats.length > 0) {
  selectChat(chats[0].id);
} else {
  currentChat = null;
  renderMessages();
}

console.log("SOPHIA AI est prête.");
