"use strict";

/* =================================
   SOPHIA AI - CONFIGURATION
================================= */

const API_URL = "https://sophia-ai.jnyvenermacenat.workers.dev";

const STORAGE_KEY = "sophia_chats";
const SETTINGS_KEY = "sophia_settings";

const $ = id => document.getElementById(id);

const state = {
  chats: loadJSON(STORAGE_KEY, []),
  settings: loadJSON(SETTINGS_KEY, {
    language: "fr",
    theme: "dark",
    speech: true,
    voice: "",
    enterToSend: true
  }),
  currentChat: null,
  selectedImage: null,
  cameraStream: null,
  busy: false
};

function loadJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function saveChats() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.chats));
}

function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings));
}

/* =================================
   INITIALISATION
================================= */

document.addEventListener("DOMContentLoaded", () => {
  initializeChat();
  initializeSettings();
  initializeButtons();
  initializePhotos();
  initializeVoice();
  renderHistory();
});

/* =================================
   CHAT
================================= */

function initializeChat() {
  const form = $("chatForm");
  const input = $("messageInput");

  if (!form || !input) return;

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const message = input.value.trim();

    if (!message || state.busy) return;

    input.value = "";
    input.style.height = "auto";

    await sendMessage(message);
  });

  input.addEventListener("keydown", event => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      state.settings.enterToSend
    ) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 180) + "px";
  });

  createNewChat();
}

function createNewChat() {
  state.currentChat = {
    id: Date.now().toString(),
    title: "Nouvelle conversation",
    messages: [],
    date: Date.now()
  };

  state.chats.unshift(state.currentChat);
  saveChats();

  const messages = $("messages");
  if (messages) messages.innerHTML = "";

  showWelcome(true);
  renderHistory();
}

function showWelcome(show) {
  const welcome = $("welcome");
  if (welcome) welcome.style.display = show ? "" : "none";
}

function addMessage(role, content, image = null) {
  const container = $("messages");
  if (!container) return null;

  showWelcome(false);

  const message = document.createElement("div");
  message.className = "message " + role;

  const bubble = document.createElement("div");
  bubble.className = "message-content";

  const text = document.createElement("div");
  text.textContent = content || "";
  bubble.appendChild(text);

  if (image) {
    const img = document.createElement("img");
    img.src = image;
    img.alt = "Image de SOPHIA";
    img.style.maxWidth = "100%";
    img.style.borderRadius = "12px";
    img.style.marginTop = "10px";
    bubble.appendChild(img);
  }

  message.appendChild(bubble);
  container.appendChild(message);

  container.scrollTop = container.scrollHeight;

  return message;
}

function setLoading(loading) {
  state.busy = loading;

  const button = $("sendButton");
  if (button) button.disabled = loading;
}

async function sendMessage(message) {
  setLoading(true);

  addMessage("user", message);

  state.currentChat.messages.push({
    role: "user",
    content: message
  });

  if (state.currentChat.messages.length === 1) {
    state.currentChat.title = message.slice(0, 35);
  }

  const loading = addMessage("assistant", "SOPHIA réfléchit...");

  try {
    const response = await fetch(API_URL + "/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: state.currentChat.messages
      })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Erreur de connexion.");
    }

    const reply =
      data.reply ||
      data.response ||
      data.choices?.[0]?.message?.content;

    if (!reply) {
      throw new Error("SOPHIA n'a pas envoyé de réponse.");
    }

    if (loading) loading.remove();

    addMessage("assistant", reply);

    state.currentChat.messages.push({
      role: "assistant",
      content: reply
    });

    saveChats();
    renderHistory();

    speak(reply);

  } catch (error) {
    if (loading) loading.remove();

    addMessage(
      "assistant",
      "Je rencontre un problème : " + error.message
    );

  } finally {
    setLoading(false);
  }
}

/* =================================
   HISTORIQUE
================================= */

function renderHistory() {
  const history = $("history");
  if (!history) return;

  history.innerHTML = "";

  state.chats.forEach(chat => {
    const item = document.createElement("button");

    item.type = "button";
    item.className = "history-item";
    item.textContent = chat.title || "Conversation";

    item.addEventListener("click", () => {
      openChat(chat.id);
    });

    history.appendChild(item);
  });
}

function openChat(id) {
  const chat = state.chats.find(item => item.id === id);
  if (!chat) return;

  state.currentChat = chat;

  const container = $("messages");
  if (!container) return;

  container.innerHTML = "";
  showWelcome(chat.messages.length === 0);

  chat.messages.forEach(message => {
    addMessage(message.role, message.content);
  });
}

/* =================================
   PARAMÈTRES
================================= */

function initializeSettings() {
  const language = $("languageSelect");
  const theme = $("themeSelect");
  const speech = $("speechToggle");
  const enter = $("enterToSend");
  const voice = $("voiceSelect");

  if (language) language.value = state.settings.language;
  if (theme) theme.value = state.settings.theme;
  if (speech) speech.checked = state.settings.speech;
  if (enter) enter.checked = state.settings.enterToSend;
  if (voice) voice.value = state.settings.voice || "";

  applyTheme();
  populateVoices();
}

function applyTheme() {
  document.documentElement.dataset.theme =
    state.settings.theme || "dark";
}

function initializeButtons() {
  onClick("newChatButton", createNewChat);
  onClick("newChat", createNewChat);

  onClick("settingsButton", () => {
    const modal = $("settingsModal");
    if (modal) modal.style.display = "flex";
  });

  onClick("closeSettings", () => {
    const modal = $("settingsModal");
    if (modal) modal.style.display = "none";
  });

  onClick("saveSettings", saveSettingsFromUI);

  onClick("menuButton", () => {
    $("sidebar")?.classList.toggle("open");
  });

  onClick("darkModeButton", () => {
    state.settings.theme =
      state.settings.theme === "dark" ? "light" : "dark";

    applyTheme();
    saveSettings();
  });

  onClick("searchChats", () => {
    const modal = $("searchModal");
    if (modal) modal.style.display = "flex";
  });

  onClick("closeSearch", () => {
    const modal = $("searchModal");
    if (modal) modal.style.display = "none";
  });

  onClick("removeImageButton", clearSelectedImage);
  onClick("attachButton", () => $("fileInput")?.click());
  onClick("imageButton", openImageMenu);
  onClick("voiceButton", startRecognition);

  const search = $("searchInput");

  if (search) {
    search.addEventListener("input", () => {
      const term = search.value.toLowerCase();

      document.querySelectorAll(".history-item").forEach(item => {
        item.style.display =
          item.textContent.toLowerCase().includes(term)
            ? ""
            : "none";
      });
    });
  }
}

function onClick(id, callback) {
  const element = $(id);
  if (element) element.addEventListener("click", callback);
}

function saveSettingsFromUI() {
  state.settings.language = $("languageSelect")?.value || "fr";
  state.settings.theme = $("themeSelect")?.value || "dark";
  state.settings.speech = $("speechToggle")?.checked ?? true;
  state.settings.enterToSend = $("enterToSend")?.checked ?? true;
  state.settings.voice = $("voiceSelect")?.value || "";

  saveSettings();
  applyTheme();

  const modal = $("settingsModal");
  if (modal) modal.style.display = "none";
}

/* =================================
   VOIX SOPHIA
================================= */

function populateVoices() {
  if (!("speechSynthesis" in window)) return;

  const select = $("voiceSelect");
  if (!select) return;

  const voices = speechSynthesis.getVoices();

  select.innerHTML = '<option value="">Voix automatique</option>';

  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = voice.name;
    option.textContent = voice.name + " (" + voice.lang + ")";
    select.appendChild(option);
  });

  select.value = state.settings.voice || "";
}

function initializeVoice() {
  if ("speechSynthesis" in window) {
    speechSynthesis.onvoiceschanged = populateVoices;
    populateVoices();
  }
}

function cleanSpeechText(text) {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[*_#`~]/g, " ")
    .replace(/[{}\[\]<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function speak(text) {
  if (!state.settings.speech) return;
  if (!("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(
    cleanSpeechText(text)
  );

  const voices = speechSynthesis.getVoices();

  const selected = voices.find(
    voice => voice.name === state.settings.voice
  );

  if (selected) {
    utterance.voice = selected;
  } else {
    utterance.lang =
      state.settings.language === "en"
        ? "en-US"
        : "fr-FR";
  }

  utterance.rate = 0.95;
  utterance.pitch = 1.05;

  speechSynthesis.speak(utterance);
}

/* =================================
   RECONNAISSANCE VOCALE
================================= */

function startRecognition() {
  const Recognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!Recognition) {
    alert("La reconnaissance vocale n'est pas disponible.");
    return;
  }

  const recognition = new Recognition();

  recognition.lang =
    state.settings.language === "en"
      ? "en-US"
      : "fr-FR";

  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onresult = event => {
    const text = event.results[0][0].transcript;
    const input = $("messageInput");

    if (input) {
      input.value = text;
      input.focus();
    }
  };

  recognition.onerror = () => {
    alert("Impossible de reconnaître la voix.");
  };

  recognition.start();
}

/* =================================
   PHOTOS ET CAMÉRA
================================= */

function initializePhotos() {
  const fileInput = $("fileInput");

  if (fileInput) {
    fileInput.accept = "image/*";
    fileInput.addEventListener("change", event => {
      const file = event.target.files?.[0];
      if (file) selectImage(file);
    });
  }

  const cameraInput = $("cameraInput");

  if (cameraInput) {
    cameraInput.addEventListener("change", event => {
      const file = event.target.files?.[0];
      if (file) selectImage(file);
    });
  }

  createPhotoControls();
}

function createPhotoControls() {
  const form = $("chatForm");
  if (!form || $("sophiaPhotoControls")) return;

  const controls = document.createElement("div");
  controls.id = "sophiaPhotoControls";
  controls.style.display = "flex";
  controls.style.flexWrap = "wrap";
  controls.style.gap = "8px";
  controls.style.margin = "10px 0";

  const gallery = makeButton("Galerie", () => {
    $("fileInput")?.click();
  });

  const camera = makeButton("Caméra", openCamera);

  const generate = makeButton("Créer une image", generateImage);

  const edit = makeButton("Modifier la photo", editImage);

  controls.append(gallery, camera, generate, edit);

  form.parentNode.insertBefore(controls, form);

  if (!$("cameraInput")) {
    const input = document.createElement("input");
    input.type = "file";
    input.id = "cameraInput";
    input.accept = "image/*";
    input.capture = "environment";
    input.hidden = true;
    document.body.appendChild(input);

    input.addEventListener("change", event => {
      const file = event.target.files?.[0];
      if (file) selectImage(file);
    });
  }
}

function makeButton(label, callback) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", callback);
  return button;
}

function selectImage(file) {
  if (!file.type.startsWith("image/")) {
    alert("Choisis un fichier image.");
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    alert("La photo doit faire moins de 10 Mo.");
    return;
  }

  state.selectedImage = file;

  const preview = $("imagePreview");
  const previewImage = $("previewImage");

  const url = URL.createObjectURL(file);

  if (previewImage) previewImage.src = url;
  if (preview) preview.style.display = "block";
}

function clearSelectedImage() {
  state.selectedImage = null;

  const preview = $("imagePreview");
  const previewImage = $("previewImage");
  const fileInput = $("fileInput");

  if (previewImage) previewImage.removeAttribute("src");
  if (preview) preview.style.display = "none";
  if (fileInput) fileInput.value = "";
}

/* =================================
   CAMÉRA EN DIRECT
================================= */

async function openCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    $("cameraInput")?.click();
    return;
  }

  try {
    state.cameraStream =
      await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment"
        },
        audio: false
      });

    showCameraWindow();

  } catch (error) {
    alert(
      "Accès caméra impossible. Vérifie les autorisations du navigateur."
    );
  }
}

function showCameraWindow() {
  const modal = document.createElement("div");

  modal.id = "sophiaCameraModal";
  modal.style.cssText = `
    position:fixed;
    inset:0;
    z-index:99999;
    background:#050914;
    display:flex;
    flex-direction:column;
    align-items:center;
    justify-content:center;
    padding:20px;
    gap:15px;
  `;

  const video = document.createElement("video");
  video.autoplay = true;
  video.playsInline = true;
  video.style.cssText =
    "width:100%;max-width:500px;border-radius:16px;";

  video.srcObject = state.cameraStream;

  const capture = makeButton("Prendre la photo", captureCamera);

  const close = makeButton("Fermer", closeCamera);

  modal.append(video, capture, close);
  document.body.appendChild(modal);

  modal.video = video;
}

async function captureCamera() {
  const modal = $("sophiaCameraModal");
  const video = modal?.querySelector("video");

  if (!video || !video.videoWidth) return;

  const canvas = document.createElement("canvas");

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const context = canvas.getContext("2d");
  context.drawImage(video, 0, 0);

  const blob = await new Promise(resolve => {
    canvas.toBlob(resolve, "image/jpeg", 0.88);
  });

  if (!blob) {
    alert("Impossible de capturer la photo.");
    return;
  }

  const file = new File(
    [blob],
    "sophia-camera.jpg",
    { type: "image/jpeg" }
  );

  selectImage(file);
  closeCamera();
}

function closeCamera() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach(track => track.stop());
    state.cameraStream = null;
  }

  $("sophiaCameraModal")?.remove();
}

/* =================================
   REDIMENSIONNER LES PHOTOS
================================= */

async function prepareImage(file) {
  const bitmap = await createImageBitmap(file);

  const maxSize = 512;

  const ratio = Math.min(
    1,
    maxSize / bitmap.width,
    maxSize / bitmap.height
  );

  const canvas = document.createElement("canvas");

  canvas.width = Math.round(bitmap.width * ratio);
  canvas.height = Math.round(bitmap.height * ratio);

  const context = canvas.getContext("2d");

  context.drawImage(
    bitmap,
    0,
    0,
    canvas.width,
    canvas.height
  );

  bitmap.close();

  return await new Promise(resolve => {
    canvas.toBlob(resolve, "image/jpeg", 0.88);
  });
}

/* =================================
   GÉNÉRATION D'IMAGES
================================= */

async function generateImage() {
  if (state.busy) return;

  const prompt = prompt(
    "Décris l'image que SOPHIA doit créer :"
  );

  if (!prompt?.trim()) return;

  setLoading(true);

  addMessage("user", "Créer une image : " + prompt);

  const loading = addMessage(
    "assistant",
    "SOPHIA crée ton image..."
  );

  try {
    const response = await fetch(
      API_URL + "/api/images/generate",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ prompt })
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success || !data.image) {
      throw new Error(data.error || "Génération impossible.");
    }

    loading.remove();

    addImageResult(data.image);

  } catch (error) {
    loading.remove();
    addMessage("assistant", "Erreur : " + error.message);

  } finally {
    setLoading(false);
  }
}

/* =================================
   MODIFICATION D'IMAGES
================================= */

async function editImage() {
  if (!state.selectedImage) {
    alert("Choisis une photo dans la galerie ou avec la caméra.");
    return;
  }

  if (state.busy) return;

  const prompt = prompt(
    "Comment veux-tu modifier cette photo ?"
  );

  if (!prompt?.trim()) return;

  setLoading(true);

  const loading = addMessage(
    "assistant",
    "SOPHIA modifie ta photo..."
  );

  try {
    const prepared = await prepareImage(state.selectedImage);

    if (!prepared) {
      throw new Error("Impossible de préparer la photo.");
    }

    const form = new FormData();

    form.append("prompt", prompt);

    form.append(
      "input_image_0",
      prepared,
      "photo.jpg"
    );

    const response = await fetch(
      API_URL + "/api/images/edit",
      {
        method: "POST",
        body: form
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success || !data.image) {
      throw new Error(data.error || "Modification impossible.");
    }

    loading.remove();

    addImageResult(data.image);

  } catch (error) {
    loading.remove();
    addMessage("assistant", "Erreur : " + error.message);

  } finally {
    setLoading(false);
  }
}

/* =================================
   AFFICHAGE ET TÉLÉCHARGEMENT
================================= */

function addImageResult(src) {
  const container = $("messages");
  if (!container) return;

  showWelcome(false);

  const message = document.createElement("div");
  message.className = "message assistant";

  const image = document.createElement("img");

  image.src = src;
  image.alt = "Image créée par SOPHIA";

  image.style.cssText = `
    max-width:100%;
    width:100%;
    border-radius:14px;
    display:block;
  `;

  const download = makeButton(
    "Télécharger l'image",
    () => {
      const link = document.createElement("a");
      link.href = src;
      link.download = "sophia-image.png";
      link.click();
    }
  );

  const content = document.createElement("div");
  content.className = "message-content";

  content.append(
    image,
    document.createElement("br"),
    download
  );

  message.appendChild(content);
  container.appendChild(message);

  container.scrollTop = container.scrollHeight;
}

/* =================================
   MENU IMAGE
================================= */

function openImageMenu() {
  const choice = prompt(
    "Choisis une fonction :\n" +
    "1 - Générer une image\n" +
    "2 - Modifier une photo\n" +
    "3 - Ouvrir la caméra\n" +
    "4 - Choisir dans la galerie"
  );

  switch (choice) {
    case "1":
      generateImage();
      break;

    case "2":
      editImage();
      break;

    case "3":
      openCamera();
      break;

    case "4":
      $("fileInput")?.click();
      break;
  }
}
