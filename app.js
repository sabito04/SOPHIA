"use strict";

/* SOPHIA AI */

const API_URL = "https://sophia-ai.jnyvenermacenat.workers.dev";

const STORAGE_KEY = "sophia_chats";
const SETTINGS_KEY = "sophia_settings";

const $ = id => document.getElementById(id);

const el = {
  sidebar: $("sidebar"),
  menu: $("menuButton"),
  newChat: $("newChat"),
  newChatButton: $("newChatButton"),
  history: $("history"),
  searchChats: $("searchChats"),
  profile: $("profileButton"),
  profileTop: $("profileTop"),
  model: $("modelButton"),
  web: $("webButton"),
  dark: $("darkModeButton"),
  settings: $("settingsButton"),
  conversation: $("conversation"),
  welcome: $("welcome"),
  messages: $("messages"),
  form: $("chatForm"),
  input: $("messageInput"),
  send: $("sendButton"),
  voice: $("voiceButton"),
  file: $("fileInput"),
  attach: $("attachButton"),
  image: $("imageButton"),
  imagePreview: $("imagePreview"),
  previewImage: $("previewImage"),
  removeImage: $("removeImageButton"),
  settingsModal: $("settingsModal"),
  closeSettings: $("closeSettings"),
  theme: $("themeSelect"),
  language: $("languageSelect"),
  fontSize: $("fontSizeSelect"),
  voiceSelect: $("voiceSelect"),
  speech: $("speechToggle"),
  enter: $("enterToSend"),
  saveSettings: $("saveSettings"),
  sound: $("soundButton"),
  help: $("helpButton"),
  searchModal: $("searchModal"),
  searchInput: $("searchInput"),
  searchResults: $("searchResults"),
  closeSearch: $("closeSearch")
};

function loadJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

let chats = loadJSON(STORAGE_KEY, []);
let settings = loadJSON(SETTINGS_KEY, {
  theme: "dark",
  language: "fr",
  fontSize: "medium",
  speech: true,
  enterToSend: true,
  voice: ""
});

if (!Array.isArray(chats)) chats = [];

let currentChat = null;
let waiting = false;
let selectedImage = null;
let recognition = null;

function saveChats() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
}

function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

/* CONVERSATIONS */

function createChat() {
  const chat = {
    id: Date.now(),
    title: "Nouvelle conversation",
    messages: [],
    date: new Date().toISOString()
  };

  chats.unshift(chat);
  currentChat = chat;

  saveChats();
  renderHistory();
  renderMessages();

  el.input.focus();
}

function selectChat(id) {
  currentChat = chats.find(chat => chat.id === id) || null;
  renderHistory();
  renderMessages();
}

function renderHistory() {
  el.history.innerHTML = "";

  chats.forEach(chat => {
    const button = document.createElement("button");

    button.className = "history-item";
    button.textContent = chat.title;
    button.style.background =
      currentChat && currentChat.id === chat.id
        ? "#142b48"
        : "transparent";

    button.addEventListener("click", () => {
      selectChat(chat.id);
      if (window.innerWidth <= 700) {
        el.sidebar.style.display = "none";
      }
    });

    el.history.appendChild(button);
  });
}

function renderMessages() {
  el.messages.innerHTML = "";

  const hasMessages =
    currentChat && currentChat.messages.length > 0;

  el.welcome.hidden = Boolean(hasMessages);

  if (!currentChat) return;

  currentChat.messages.forEach(message => {
    addMessageToScreen(message.role, message.content);
  });

  el.conversation.scrollTop = el.conversation.scrollHeight;
}

function addMessageToScreen(role, content) {
  const bubble = document.createElement("div");

  bubble.className = "message " + role;
  bubble.textContent = content;

  el.messages.appendChild(bubble);
  el.conversation.scrollTop = el.conversation.scrollHeight;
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

  el.messages.appendChild(typing);
  el.conversation.scrollTop = el.conversation.scrollHeight;
}

function hideTyping() {
  const typing = $("sophiaTyping");
  if (typing) typing.remove();
}

/* ENVOYER UN MESSAGE */

async function sendMessage() {
  if (waiting) return;

  const text = el.input.value.trim();

  if (!text) return;

  if (!currentChat) createChat();

  addMessage("user", text);

  el.input.value = "";
  el.input.style.height = "auto";

  waiting = true;
  el.send.disabled = true;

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
      data.message ||
      data.choices?.[0]?.message?.content;

    if (!reply || typeof reply !== "string") {
      throw new Error("Le serveur n'a pas envoyé de réponse.");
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
      "Je n'arrive pas à répondre pour le moment. Vérifie ta connexion Internet et ton Worker Cloudflare. Détail : " +
      error.message
    );

  } finally {
    waiting = false;
    el.send.disabled = false;
    el.input.focus();
  }
}

el.form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage();
});

/* NOUVELLE CONVERSATION */

function newConversation() {
  createChat();
}

el.newChat.addEventListener("click", newConversation);
el.newChatButton.addEventListener("click", newConversation);

/* MENU */

el.menu.addEventListener("click", () => {
  if (window.innerWidth <= 700) {
    el.sidebar.style.display =
      getComputedStyle(el.sidebar).display === "none"
        ? "flex"
        : "none";
  } else {
    el.sidebar.style.display =
      getComputedStyle(el.sidebar).display === "none"
        ? "flex"
        : "none";
  }
});

/* RECHERCHE DANS L'HISTORIQUE */

el.searchChats.addEventListener("input", () => {
  const query = el.searchChats.value.toLowerCase();

  [...el.history.children].forEach((button, index) => {
    button.hidden = !chats[index]?.title
      .toLowerCase()
      .includes(query);
  });
});

/* PARAMÈTRES */

function openSettings() {
  el.settingsModal.hidden = false;
}

function closeSettings() {
  el.settingsModal.hidden = true;
}

el.settings.addEventListener("click", openSettings);
el.closeSettings.addEventListener("click", closeSettings);

function applySettings() {
  document.body.classList.toggle(
    "light",
    settings.theme === "light"
  );

  const sizes = {
    small: "14px",
    medium: "16px",
    large: "19px"
  };

  document.documentElement.style.setProperty(
    "--chat-font-size",
    sizes[settings.fontSize] || "16px"
  );

  el.theme.value = settings.theme;
  el.language.value = settings.language;
  el.fontSize.value = settings.fontSize;
  el.speech.checked = settings.speech;
  el.enter.checked = settings.enterToSend;

  el.voiceSelect.value = settings.voice || "";
}

el.saveSettings.addEventListener("click", () => {
  settings.theme = el.theme.value;
  settings.language = el.language.value;
  settings.fontSize = el.fontSize.value;
  settings.speech = el.speech.checked;
  settings.enterToSend = el.enter.checked;
  settings.voice = el.voiceSelect.value;

  saveSettings();
  applySettings();
  closeSettings();

  alert("Paramètres enregistrés !");
});

el.dark.addEventListener("click", () => {
  settings.theme =
    settings.theme === "dark" ? "light" : "dark";

  saveSettings();
  applySettings();
});

/* ENTRÉE POUR ENVOYER */

el.input.addEventListener("keydown", event => {
  if (
    event.key === "Enter" &&
    !event.shiftKey &&
    settings.enterToSend
  ) {
    event.preventDefault();
    sendMessage();
  }
});

/* ADAPTATION DE LA ZONE DE TEXTE */

el.input.addEventListener("input", () => {
  el.input.style.height = "auto";
  el.input.style.height =
    Math.min(el.input.scrollHeight, 150) + "px";
});

/* VOIX */

function loadVoices() {
  if (!("speechSynthesis" in window)) return;

  const voices = speechSynthesis.getVoices();

  el.voiceSelect.innerHTML = "";

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Voix par défaut";
  el.voiceSelect.appendChild(defaultOption);

  voices.forEach(voice => {
    const option = document.createElement("option");
    option.value = voice.name;
    option.textContent = voice.name + " (" + voice.lang + ")";
    el.voiceSelect.appendChild(option);
  });

  el.voiceSelect.value = settings.voice || "";
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  const languages = {
    fr: "fr-FR",
    en: "en-US",
    ht: "fr-FR"
  };

  utterance.lang = languages[settings.language] || "fr-FR";

  const voice = speechSynthesis.getVoices()
    .find(item => item.name === settings.voice);

  if (voice) utterance.voice = voice;

  speechSynthesis.speak(utterance);
}

if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

/* RECONNAISSANCE VOCALE */

const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onresult = event => {
    el.input.value =
      event.results[0][0].transcript;
  };

  recognition.onerror = () => {
    alert("La reconnaissance vocale n'a pas fonctionné.");
  };

  recognition.onend = () => {
    el.voice.textContent = "🎤";
  };
}

el.voice.addEventListener("click", () => {
  if (!recognition) {
    alert("La reconnaissance vocale n'est pas disponible dans ce navigateur.");
    return;
  }

  const languages = {
    fr: "fr-FR",
    en: "en-US",
    ht: "fr-FR"
  };

  recognition.lang =
    languages[settings.language] || "fr-FR";

  el.voice.textContent = "🔴";
  recognition.start();
});

/* IMAGES : APERÇU LOCAL */

function previewFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    alert("Choisis un fichier image.");
    return;
  }

  selectedImage = file;

  const reader = new FileReader();

  reader.onload = () => {
    el.previewImage.src = reader.result;
    el.imagePreview.hidden = false;
  };

  reader.readAsDataURL(file);
}

el.attach.addEventListener("click", () => {
  el.file.click();
});

el.image.addEventListener("click", () => {
  el.file.click();
});

el.file.addEventListener("change", () => {
  previewFile(el.file.files[0]);
});

el.removeImage.addEventListener("click", () => {
  selectedImage = null;
  el.file.value = "";
  el.previewImage.src = "";
  el.imagePreview.hidden = true;
});

/* PROFIL ET INFORMATIONS */

function showProfile() {
  alert("SOPHIA AI\nAssistant intelligent personnel.");
}

el.profile.addEventListener("click", showProfile);
el.profileTop.addEventListener("click", showProfile);

el.model.addEventListener("click", () => {
  alert("Modèle : SOPHIA AI\nConnectée à ton Worker Cloudflare.");
});

el.web.addEventListener("click", () => {
  alert("La recherche Internet en direct n'est pas encore configurée dans cette version.");
});

el.help.addEventListener("click", () => {
  alert("Écris ton message dans la zone de saisie pour parler à SOPHIA.");
});

el.sound.addEventListener("click", () => {
  settings.speech = !settings.speech;
  saveSettings();
  alert(settings.speech ? "Lecture vocale activée." : "Lecture vocale désactivée.");
});

/* INITIALISATION */

applySettings();
renderHistory();

if (chats.length > 0) {
  selectChat(chats[0].id);
} else {
  createChat();
}

console.log("SOPHIA AI est initialisée.");
