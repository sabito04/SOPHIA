"use strict";

/* ==================================
   SOPHIA AI - APPLICATION PRINCIPALE
================================== */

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
  saveSettingsButton: $("saveSettings"),
  sound: $("soundButton"),
  help: $("helpButton"),
  searchModal: $("searchModal"),
  searchInput: $("searchInput"),
  searchResults: $("searchResults"),
  closeSearch: $("closeSearch")
};

/* ==================================
   STOCKAGE
================================== */

function loadJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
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

function saveSettingsData() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

/* ==================================
   LANGUES ET PERSONNALITÉ
================================== */

function getLanguageName() {
  const languages = {
    fr: "français",
    en: "anglais",
    ht: "créole haïtien"
  };

  return languages[settings.language] || "français";
}

const SOPHIA_INSTRUCTIONS = `
Tu es SOPHIA, une assistante intelligente et conversationnelle.

Ta manière de communiquer :
- Parle naturellement, comme dans une conversation humaine.
- Utilise des phrases grammaticalement correctes.
- Réponds avec clarté, douceur et intelligence.
- Évite les répétitions et les formulations robotiques.
- Ne lis pas les emojis ni les symboles à voix haute.
- Adapte la longueur de tes réponses à la question.
- Ne prétends pas avoir des sentiments humains réels.
- Si tu ne connais pas une réponse, dis-le honnêtement.
- Ne prétends jamais avoir effectué une action que tu n'as pas faite.

Langue de réponse souhaitée : ${getLanguageName()}.
`;

/* ==================================
   CONVERSATIONS
================================== */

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
      currentChat?.id === chat.id ? "#142b48" : "transparent";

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

  if (
    role === "user" &&
    currentChat.title === "Nouvelle conversation"
  ) {
    currentChat.title = content.slice(0, 35);
  }

  saveChats();
  addMessageToScreen(role, content);
  renderHistory();
}

/* ==================================
   INDICATEUR DE RÉPONSE
================================== */

function showTyping() {
  const typing = document.createElement("div");

  typing.id = "sophiaTyping";
  typing.className = "message assistant";
  typing.textContent = "SOPHIA réfléchit...";

  el.messages.appendChild(typing);
}

function hideTyping() {
  const typing = $("sophiaTyping");
  if (typing) typing.remove();
}

/* ==================================
   COMMUNICATION AVEC LE WORKER
================================== */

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
    const messages = [
      {
        role: "system",
        content: SOPHIA_INSTRUCTIONS
      },
      ...currentChat.messages.map(message => ({
        role: message.role,
        content: message.content
      }))
    ];

    const response = await fetch(API_URL + "/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ messages })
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
      "Je rencontre un problème de connexion. Vérifie Internet et ton Worker Cloudflare. Détail : " +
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

/* ==================================
   NOUVELLE CONVERSATION
================================== */

function newConversation() {
  createChat();
}

el.newChat.addEventListener("click", newConversation);
el.newChatButton.addEventListener("click", newConversation);

/* ==================================
   MENU LATÉRAL
================================== */

el.menu.addEventListener("click", () => {
  const hidden = getComputedStyle(el.sidebar).display === "none";

  el.sidebar.style.display = hidden ? "flex" : "none";
});

/* ==================================
   RECHERCHE HISTORIQUE
================================== */

el.searchChats.addEventListener("input", () => {
  const query = el.searchChats.value.toLowerCase();

  [...el.history.children].forEach((button, index) => {
    button.hidden = !chats[index]?.title
      .toLowerCase()
      .includes(query);
  });
});

/* ==================================
   PARAMÈTRES
================================== */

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

el.saveSettingsButton.addEventListener("click", () => {
  settings.theme = el.theme.value;
  settings.language = el.language.value;
  settings.fontSize = el.fontSize.value;
  settings.speech = el.speech.checked;
  settings.enterToSend = el.enter.checked;
  settings.voice = el.voiceSelect.value;

  saveSettingsData();
  applySettings();
  closeSettings();

  alert("Paramètres enregistrés !");
});

el.dark.addEventListener("click", () => {
  settings.theme =
    settings.theme === "dark" ? "light" : "dark";

  saveSettingsData();
  applySettings();
});

/* ==================================
   ZONE DE SAISIE
================================== */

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

el.input.addEventListener("input", () => {
  el.input.style.height = "auto";

  el.input.style.height =
    Math.min(el.input.scrollHeight, 150) + "px";
});

/* ==================================
   VOIX FÉMININE ET PRONONCIATION
================================== */

function loadVoices() {
  if (!("speechSynthesis" in window)) return;

  const voices = speechSynthesis.getVoices();

  el.voiceSelect.innerHTML = "";

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Voix automatique";
  el.voiceSelect.appendChild(defaultOption);

  voices.forEach(voice => {
    const option = document.createElement("option");

    option.value = voice.name;
    option.textContent = voice.name + " (" + voice.lang + ")";

    el.voiceSelect.appendChild(option);
  });

  el.voiceSelect.value = settings.voice || "";
}

function cleanSpeechText(text) {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/https?:\/\/\S+/g, " lien Internet ")
    .replace(/[*_#`~>|]/g, " ")
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const cleanText = cleanSpeechText(text);
  if (!cleanText) return;

  const utterance = new SpeechSynthesisUtterance(cleanText);

  const language = {
    fr: "fr-FR",
    en: "en-US",
    ht: "fr-FR"
  };

  const lang = language[settings.language] || "fr-FR";

  utterance.lang = lang;
  utterance.rate = 0.94;
  utterance.pitch = 1.08;
  utterance.volume = 1;

  const voices = speechSynthesis.getVoices();

  let selectedVoice = voices.find(
    voice => voice.name === settings.voice
  );

  if (!selectedVoice) {
    const preferredNames =
      /female|woman|samantha|victoria|amelie|audrey|zira|susan|google français/i;

    selectedVoice = voices.find(
      voice =>
        voice.lang.toLowerCase().startsWith(
          settings.language === "en" ? "en" : "fr"
        ) &&
        preferredNames.test(voice.name)
    );
  }

  if (!selectedVoice) {
    selectedVoice = voices.find(
      voice => voice.lang.toLowerCase().startsWith(
        settings.language === "en" ? "en" : "fr"
      )
    );
  }

  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  speechSynthesis.speak(utterance);
}

if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

/* ==================================
   MICROPHONE
================================== */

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
    alert("Le microphone n'est pas disponible dans ce navigateur.");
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

  try {
    recognition.start();
  } catch {
    el.voice.textContent = "🎤";
  }
});

/* ==================================
   FICHIERS ET APERÇU IMAGE
================================== */

function previewFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    alert("Choisis une image.");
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

el.attach.addEventListener("click", () => el.file.click());
el.image.addEventListener("click", () => el.file.click());

el.file.addEventListener("change", () => {
  previewFile(el.file.files[0]);
});

el.removeImage.addEventListener("click", () => {
  selectedImage = null;
  el.file.value = "";
  el.previewImage.src = "";
  el.imagePreview.hidden = true;
});

/* ==================================
   AUTRES BOUTONS
================================== */

function showProfile() {
  alert("SOPHIA AI\nAssistant intelligent personnel.");
}

el.profile.addEventListener("click", showProfile);
el.profileTop.addEventListener("click", showProfile);

el.model.addEventListener("click", () => {
  alert("SOPHIA AI\nModèle connecté à ton Worker Cloudflare.");
});

el.web.addEventListener("click", () => {
  alert("La recherche Internet en direct n'est pas encore configurée.");
});

el.help.addEventListener("click", () => {
  alert("Écris un message pour discuter avec SOPHIA.");
});

el.sound.addEventListener("click", () => {
  settings.speech = !settings.speech;
  saveSettingsData();

  alert(
    settings.speech
      ? "Lecture vocale activée."
      : "Lecture vocale désactivée."
  );
});

/* ==================================
   INITIALISATION
================================== */

applySettings();
renderHistory();

if (chats.length > 0) {
  selectChat(chats[0].id);
} else {
  createChat();
}

console.log("SOPHIA AI est prête.");
