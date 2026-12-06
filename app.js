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
  saveSettings: $("saveSettings"),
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
let isListening = false;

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

function loadChats() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveChats() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  } catch {
    showNotice("Historique plein : certaines images ne seront pas conservées.");
  }
}

function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function createId() {
  return Date.now().toString() + Math.random().toString(16).slice(2);
}

function getCurrentChat() {
  return chats.find(chat => chat.id === currentChatId);
}

function createChat() {
  const chat = {
    id: createId(),
    title: "Nouvelle conversation",
    messages: [],
    updatedAt: Date.now()
  };

  chats.unshift(chat);
  currentChatId = chat.id;
  saveChats();
  renderHistory();
  renderMessages();
  elements.messageInput?.focus();
  closeSidebar();
}

function openChat(id) {
  if (!chats.some(chat => chat.id === id)) return;
  currentChatId = id;
  renderMessages();
  renderHistory();
  closeSidebar();
}

function renderHistory() {
  if (!elements.history) return;

  elements.history.replaceChildren();

  chats.forEach(chat => {
    const button = document.createElement("button");
    button.className = "history-item";
    button.textContent = chat.title || "Conversation";
    button.type = "button";

    if (chat.id === currentChatId) {
      button.classList.add("active");
    }

    button.addEventListener("click", () => openChat(chat.id));
    elements.history.appendChild(button);
  });
}

function renderMessages() {
  if (!elements.messages) return;

  const chat = getCurrentChat();
  elements.messages.replaceChildren();

  if (!chat || !chat.messages.length) {
    if (elements.welcome) elements.welcome.style.display = "block";
    return;
  }

  if (elements.welcome) elements.welcome.style.display = "none";

  chat.messages.forEach(message => {
    const item = document.createElement("div");
    item.className = `message ${message.role === "user" ? "user-message" : "assistant-message"}`;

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
      img.alt = "Image de la conversation";
      img.className = "message-image";
      img.loading = "lazy";
      item.appendChild(img);
    }

    elements.messages.appendChild(item);
  });

  elements.messages.scrollTop = elements.messages.scrollHeight;
}

function addMessage(role, content, image = null) {
  const chat = getCurrentChat();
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

  setTimeout(() => {
    notice.style.display = "none";
  }, 3500);
}

function showTyping(show) {
  let typing = $("typingIndicator");

  if (show) {
    if (!typing) {
      typing = document.createElement("div");
      typing.id = "typingIndicator";
      typing.className = "typing-indicator";
      typing.textContent = "SOPHIA réfléchit...";
      elements.messages?.appendChild(typing);
    }
  } else {
    typing?.remove();
  }

  if (elements.messages) {
    elements.messages.scrollTop = elements.messages.scrollHeight;
  }
}

function extractReply(data) {
  if (typeof data === "string") return data;

  return data?.response ||
    data?.result?.response ||
    data?.output?.[0]?.content?.[0]?.text ||
    data?.choices?.[0]?.message?.content ||
    "Je n'ai pas reçu de réponse. Réessaie.";
}

function setWaiting(value) {
  isWaiting = value;
  if (elements.sendButton) elements.sendButton.disabled = value;
  if (elements.createImageButton) elements.createImageButton.disabled = value;
  if (elements.imageButton) elements.imageButton.disabled = value;
}

async function postJSON(path, body) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.details || data.error || `Erreur serveur (${response.status})`);
  }

  return data;
}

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
    // Une image jointe avec une consigne est envoyée en modification.
    if (image) {
      const prompt = message ||
        "Améliore cette image tout en conservant son sujet principal.";

      const data = await postJSON("/api/images/edit", {
        prompt,
        image
      });

      if (!data.image) {
        throw new Error("Aucune image modifiée reçue.");
      }

      addMessage("assistant", "Voici ton image modifiée par SOPHIA.", data.image);
      return;
    }

    const chat = getCurrentChat();

    const messages = chat.messages
      .filter(item =>
        (item.role === "user" || item.role === "assistant") &&
        !item.image
      )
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
    addMessage("assistant", "Je rencontre un problème pendant le traitement. Réessaie.");
    showNotice(error.message || "Erreur de connexion.");
  } finally {
    setWaiting(false);
    showTyping(false);
    elements.messageInput?.focus();
  }
}

elements.chatForm?.addEventListener("submit", event => {
  event.preventDefault();

  const text = elements.messageInput?.value || "";
  if (!text.trim() && !selectedImage) return;

  if (elements.messageInput) elements.messageInput.value = "";

  sendMessage(text);
});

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

// Préparation des images pour le modèle de modification.
function resizeImage(dataUrl, maxSize = 512) {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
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

function showImagePreview(dataUrl) {
  selectedImage = dataUrl;

  if (elements.previewImage) elements.previewImage.src = dataUrl;
  if (elements.imagePreview) elements.imagePreview.style.display = "flex";

  showNotice("Image sélectionnée. Écris les modifications souhaitées.");
}

function clearImagePreview() {
  selectedImage = null;

  if (elements.previewImage) elements.previewImage.src = "";
  if (elements.imagePreview) elements.imagePreview.style.display = "none";
  if (elements.fileInput) elements.fileInput.value = "";
}

function selectImage() {
  elements.fileInput?.click();
}

elements.attachButton?.addEventListener("click", selectImage);
elements.imageButton?.addEventListener("click", selectImage);

elements.fileInput?.addEventListener("change", async event => {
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
    const reader = new FileReader();

    const dataUrl = await new Promise((resolve, reject) => {
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Impossible de lire cette image."));
      reader.readAsDataURL(file);
    });

    const resized = await resizeImage(dataUrl, 512);
    showImagePreview(resized);

  } catch (error) {
    showNotice(error.message);
  }
});

elements.removeImageButton?.addEventListener("click", clearImagePreview);

function getSpeechLanguage() {
  const selected = elements.languageSelect?.value || "fr";

  return {
    fr: "fr-FR",
    en: "en-US",
    ht: "fr-FR"
  }[selected] || selected;
}

function speak(text) {
  if (!("speechSynthesis" in window) || !settings.speech) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = getSpeechLanguage();

  const voices = window.speechSynthesis.getVoices();
  const preferred = settings.voice;

  if (preferred !== "auto") {
    const voice = voices.find(item => item.name === preferred);
    if (voice) utterance.voice = voice;
  } else {
    const prefix = (elements.languageSelect?.value || "fr").toLowerCase();

    const voice = voices.find(item =>
      item.lang.toLowerCase().startsWith(prefix) &&
      /female|femme|zira|samantha|google français/i.test(item.name)
    );

    if (voice) utterance.voice = voice;
  }

  window.speechSynthesis.speak(utterance);
}

elements.soundButton?.addEventListener("click", () => {
  settings.speech = !settings.speech;
  saveSettings();

  if (!settings.speech) window.speechSynthesis?.cancel();

  showNotice(settings.speech ? "Voix activée." : "Voix désactivée.");
});

function setupVoiceRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    elements.voiceButton?.addEventListener("click", () => {
      showNotice("La reconnaissance vocale n'est pas disponible dans ce navigateur.");
    });
    return;
  }

  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    isListening = true;
    elements.voiceButton?.classList.add("listening");
    showNotice("Je vous écoute...");
  };

  recognition.onresult = event => {
    const transcript = event.results[0][0].transcript;

    if (elements.messageInput) {
      elements.messageInput.value =
        `${elements.messageInput.value} ${transcript}`.trim();
    }
  };

  recognition.onerror = () => {
    showNotice("Micro indisponible ou autorisation refusée.");
  };

  recognition.onend = () => {
    isListening = false;
    elements.voiceButton?.classList.remove("listening");
  };

  elements.voiceButton?.addEventListener("click", () => {
    if (isListening) {
      recognition.stop();
      return;
    }

    recognition.lang = getSpeechLanguage();

    try {
      recognition.start();
    } catch {
      showNotice("Le microphone est déjà en cours d'utilisation.");
    }
  });
}

setupVoiceRecognition();

function openModal(modal) {
  if (modal) modal.style.display = "flex";
}

function closeModal(modal) {
  if (modal) modal.style.display = "none";
}

elements.settingsButton?.addEventListener("click", () => {
  openModal(elements.settingsModal);
});

elements.closeSettings?.addEventListener("click", () => {
  closeModal(elements.settingsModal);
});

elements.saveSettings?.addEventListener("click", () => {
  settings.theme = elements.themeSelect?.value || "dark";
  settings.fontSize = elements.fontSizeSelect?.value || "medium";
  settings.voice = elements.voiceSelect?.value || "auto";
  settings.speech = elements.speechToggle?.checked ?? true;
  settings.enterToSend = elements.enterToSend?.checked ?? true;

  applySettings();
  saveSettings();
  closeModal(elements.settingsModal);
  showNotice("Paramètres enregistrés.");
});

function applySettings() {
  document.body.classList.toggle("light-theme", settings.theme === "light");

  document.body.classList.remove(
    "font-small",
    "font-medium",
    "font-large"
  );

  document.body.classList.add(`font-${settings.fontSize}`);

  if (elements.themeSelect) elements.themeSelect.value = settings.theme;
  if (elements.fontSizeSelect) elements.fontSizeSelect.value = settings.fontSize;
  if (elements.voiceSelect) elements.voiceSelect.value = settings.voice;
  if (elements.speechToggle) elements.speechToggle.checked = settings.speech;
  if (elements.enterToSend) elements.enterToSend.checked = settings.enterToSend;
}

elements.darkModeButton?.addEventListener("click", () => {
  settings.theme = settings.theme === "dark" ? "light" : "dark";
  applySettings();
  saveSettings();
});

applySettings();

elements.searchChats?.addEventListener("click", () => {
  openModal(elements.searchModal);
  elements.searchInput?.focus();
});

elements.closeSearch?.addEventListener("click", () => {
  closeModal(elements.searchModal);
});

elements.searchInput?.addEventListener("input", () => {
  const query = elements.searchInput.value.toLowerCase().trim();
  if (!elements.searchResults) return;

  elements.searchResults.replaceChildren();

  chats
    .filter(chat =>
      chat.title.toLowerCase().includes(query) ||
      chat.messages.some(message =>
        (message.content || "").toLowerCase().includes(query)
      )
    )
    .forEach(chat => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "search-result";
      button.textContent = chat.title;

      button.addEventListener("click", () => {
        openChat(chat.id);
        closeModal(elements.searchModal);
      });

      elements.searchResults.appendChild(button);
    });
});

// CRÉATION D'UNE NOUVELLE IMAGE
async function generateImage() {
  if (isWaiting) return;

  const prompt = window.prompt(
    "Décris l'image que tu souhaites créer :"
  );

  if (!prompt?.trim()) return;

  if (!currentChatId) createChat();

  addMessage("user", `Créer une image : ${prompt}`);

  setWaiting(true);
  showTyping(true);

  try {
    const data = await postJSON("/api/images/generate", { prompt });

    if (!data.image) {
      throw new Error("Le serveur n'a pas retourné d'image.");
    }

    addMessage("assistant", "Voici l'image créée par SOPHIA.", data.image);

  } catch (error) {
    console.error(error);
    addMessage("assistant", "Je n'ai pas pu créer cette image.");
    showNotice(error.message || "Erreur de génération.");
  } finally {
    setWaiting(false);
    showTyping(false);
  }
}

elements.createImageButton?.addEventListener("click", generateImage);

elements.webButton?.addEventListener("click", () => {
  const query = window.prompt("Que souhaites-tu rechercher sur Internet ?");

  if (query?.trim()) {
    window.open(
      "https://www.google.com/search?q=" + encodeURIComponent(query),
      "_blank",
      "noopener"
    );
  }
});

elements.libraryButton?.addEventListener("click", () => {
  showNotice("Ta bibliothèque sera ajoutée dans une prochaine version.");
});

elements.discoverButton?.addEventListener("click", () => {
  showNotice("Découvre les fonctions de SOPHIA avec les boutons de l'écran.");
});

elements.helpButton?.addEventListener("click", () => {
  showNotice("Écris ta question dans la zone de discussion.");
});

elements.profileButton?.addEventListener("click", () => {
  showNotice("Profil SOPHIA : mode personnel.");
});

elements.profileTop?.addEventListener("click", () => {
  showNotice("Tu utilises SOPHIA.");
});

function closeSidebar() {
  elements.sidebar?.classList.remove("open");
}

elements.menuButton?.addEventListener("click", () => {
  elements.sidebar?.classList.toggle("open");
});

elements.newChat?.addEventListener("click", createChat);
elements.newChatButton?.addEventListener("click", createChat);

document.querySelectorAll("[data-prompt]").forEach(button => {
  button.addEventListener("click", () => {
    const prompt = button.dataset.prompt;
    if (prompt) sendMessage(prompt);
  });
});

document.querySelectorAll(".modal").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) closeModal(modal);
  });
});

renderHistory();

if (chats.length > 0) {
  currentChatId = chats[0].id;
  renderMessages();
} else {
  createChat();
}

if ("speechSynthesis" in window) {
  window.speechSynthesis.onvoiceschanged = () => {};
}

console.log("SOPHIA est prête.");
