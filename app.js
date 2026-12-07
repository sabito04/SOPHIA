const API_URL = "https://sophia-ai.jnyvenermacenat.workers.dev";
const STORAGE_KEY = "sophia_chats";
const SETTINGS_KEY = "sophia_settings";

const $ = id => document.getElementById(id);

const el = {
  sidebar:$("sidebar"), history:$("history"), messages:$("messages"),
  welcome:$("welcome"), form:$("chatForm"), input:$("messageInput"),
  file:$("fileInput"), camera:$("cameraInput"), preview:$("imagePreview"),
  settings:$("settingsModal"), search:$("searchModal")
};

let chats = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let currentChat = null;
let selectedImage = null;
let busy = false;
let settings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
let voices = [];

function saveChats() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
}

function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function newChat() {
  currentChat = {
    id:Date.now(),
    title:"Nouvelle conversation",
    messages:[]
  };
  chats.unshift(currentChat);
  saveChats();
  renderHistory();
  renderMessages();
}

function openChat(id) {
  currentChat = chats.find(c => c.id === id);
  renderMessages();
  renderHistory();
}

function renderHistory() {
  el.history.innerHTML = "";
  chats.forEach(chat => {
    const item = document.createElement("div");
    item.className = "history-item" + (currentChat?.id === chat.id ? " active" : "");
    item.textContent = chat.title;
    item.addEventListener("click", () => openChat(chat.id));
    el.history.appendChild(item);
  });
}

function renderMessages() {
  el.messages.innerHTML = "";
  el.welcome.style.display = currentChat?.messages.length ? "none" : "block";

  if (!currentChat) return;

  currentChat.messages.forEach(message => {
    addMessageToScreen(message.role, message.content, message.image, false);
  });
}

function addMessageToScreen(role, content, image = null, addActions = true) {
  const wrapper = document.createElement("div");
  wrapper.className = "message " + role;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "Y" : "S";

  const body = document.createElement("div");
  body.className = "message-content";
  body.textContent = content || "";

  if (image) {
    const img = document.createElement("img");
    img.src = image;
    img.alt = "Image jointe";
    body.appendChild(img);
  }

  if (role === "assistant" && addActions) {
    const actions = document.createElement("div");
    actions.className = "message-actions";

    const copy = document.createElement("button");
    copy.textContent = "Copier";
    copy.addEventListener("click", () => {
      navigator.clipboard?.writeText(content || "");
      copy.textContent = "Copié";
    });

    const speak = document.createElement("button");
    speak.textContent = "Lire";
    speak.addEventListener("click", () => speakText(content || ""));

    actions.append(copy, speak);
    body.appendChild(actions);
  }

  wrapper.append(avatar, body);
  el.messages.appendChild(wrapper);
  el.messages.scrollTop = el.messages.scrollHeight;
  el.messages.parentElement.scrollTop = el.messages.parentElement.scrollHeight;
}

function addMessage(role, content, image = null) {
  const message = {role, content, image};
  currentChat.messages.push(message);

  if (currentChat.messages.length === 1) {
    currentChat.title = (content || "Image").slice(0, 35);
  }

  saveChats();
  renderHistory();
  el.welcome.style.display = "none";
  addMessageToScreen(role, content, image);
}

function showTyping() {
  const node = document.createElement("div");
  node.className = "message";
  node.id = "typing";
  node.innerHTML = '<div class="avatar">S</div><div class="message-content">SOPHIA réfléchit...</div>';
  el.messages.appendChild(node);
  el.messages.parentElement.scrollTop = el.messages.parentElement.scrollHeight;
}

function removeTyping() {
  $("typing")?.remove();
}

async function sendMessage(text = null) {
  if (busy) return;

  const content = (text ?? el.input.value).trim();
  if (!content && !selectedImage) return;

  if (!currentChat) newChat();

  const image = selectedImage;
  const imageForAPI = image;

  addMessage("user", content, image);
  el.input.value = "";
  selectedImage = null;
  el.preview.innerHTML = "";

  busy = true;
  $("sendButton").disabled = true;
  showTyping();

  try {
    const history = currentChat.messages
      .filter(m => m.role === "user" || m.role === "assistant")
      .slice(-20)
      .map(m => ({
        role:m.role,
        content:m.content || (m.image ? "L'utilisateur a envoyé une image." : "")
      }));

    if (imageForAPI) {
      history[history.length - 1].content +=
        "\nL'utilisateur a également envoyé une image. Décris-la si tu peux.";
    }

    const response = await fetch(API_URL + "/api/chat", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({messages:history})
    });

    if (!response.ok) throw new Error("Erreur serveur : " + response.status);

    const data = await response.json();
    const reply = data.reply || data.response ||
      data.choices?.[0]?.message?.content;

    if (!reply) throw new Error(data.error || "Le serveur n'a pas renvoyé de réponse.");

    removeTyping();
    addMessage("assistant", reply);

    if (settings.speech !== false) speakText(reply);
  } catch (error) {
    removeTyping();
    addMessage("assistant", "Je n'ai pas pu recevoir de réponse. Vérifie ta connexion et ton Worker Cloudflare. Détail : " + error.message);
  } finally {
    busy = false;
    $("sendButton").disabled = false;
    el.input.focus();
  }
}

el.form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage();
});

el.input.addEventListener("input", () => {
  el.input.style.height = "auto";
  el.input.style.height = Math.min(el.input.scrollHeight, 160) + "px";
});

el.input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey && settings.enterToSend !== false) {
    event.preventDefault();
    sendMessage();
  }
});

$("newChat").addEventListener("click", newChat);
$("menuButton").addEventListener("click", () => el.sidebar.classList.toggle("open"));
$("closeSidebar").addEventListener("click", () => el.sidebar.classList.remove("open"));

document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => sendMessage(button.textContent));
});

// IMAGES

function selectFile(file) {
  if (!file || !file.type.startsWith("image/")) return;

  if (file.size > 8 * 1024 * 1024) {
    alert("Choisis une image de moins de 8 Mo.");
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    selectedImage = reader.result;
    el.preview.innerHTML = "";
    const img = document.createElement("img");
    img.src = selectedImage;
    const remove = document.createElement("button");
    remove.textContent = "×";
    remove.onclick = () => {
      selectedImage = null;
      el.preview.innerHTML = "";
    };
    el.preview.append(img, remove);
  };
  reader.readAsDataURL(file);
}

el.file.addEventListener("change", () => selectFile(el.file.files[0]));
el.camera.addEventListener("change", () => selectFile(el.camera.files[0]));

$("attachButton").addEventListener("click", () => el.file.click());
$("galleryButton").addEventListener("click", () => el.file.click());
$("cameraButton").addEventListener("click", () => el.camera.click());

async function generateImage() {
  const description = window.prompt("Décris l'image que tu veux créer :");
  if (!description?.trim()) return;

  try {
    $("imageButton").disabled = true;
    const response = await fetch(API_URL + "/api/images/generate", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({prompt:description})
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Génération impossible.");

    const imageData = data.image || data.url || data.result?.image;
    if (!imageData) throw new Error("Aucune image reçue du serveur.");

    const src = imageData.startsWith("data:") || imageData.startsWith("http")
      ? imageData : "data:image/png;base64," + imageData;

    addMessage("assistant", "Voici l'image créée par SOPHIA :");
    const img = document.createElement("img");
    img.src = src;
    img.alt = "Image créée par SOPHIA";
    el.messages.lastElementChild.querySelector(".message-content").appendChild(img);
  } catch (error) {
    alert("Erreur : " + error.message);
  } finally {
    $("imageButton").disabled = false;
  }
}

async function editImage() {
  if (!selectedImage) {
    alert("Choisis d'abord une photo dans la galerie ou avec la caméra.");
    return;
  }

  const description = window.prompt("Comment veux-tu modifier cette photo ?");
  if (!description?.trim()) return;

  try {
    $("editImageButton").disabled = true;

    const blob = await (await fetch(selectedImage)).blob();
    const form = new FormData();
    form.append("prompt", description);
    form.append("input_image_0", blob, "photo.png");

    const response = await fetch(API_URL + "/api/images/edit", {
      method:"POST",
      body:form
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Modification impossible.");

    const imageData = data.image || data.url;
    if (!imageData) throw new Error("Aucune image reçue.");

    const src = imageData.startsWith("data:") || imageData.startsWith("http")
      ? imageData : "data:image/png;base64," + imageData;

    addMessage("assistant", "Voici la photo modifiée :");
    const img = document.createElement("img");
    img.src = src;
    img.alt = "Photo modifiée";
    el.messages.lastElementChild.querySelector(".message-content").appendChild(img);
    selectedImage = null;
    el.preview.innerHTML = "";
  } catch (error) {
    alert("Erreur : " + error.message);
  } finally {
    $("editImageButton").disabled = false;
  }
}

$("imageButton").addEventListener("click", generateImage);
$("editImageButton").addEventListener("click", editImage);

// VOIX

function loadVoices() {
  voices = speechSynthesis.getVoices();
  const select = $("voiceSelect");
  select.innerHTML = "";

  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = voice.name;
    option.textContent = voice.name + " (" + voice.lang + ")";
    select.appendChild(option);
  });

  if (settings.voice) select.value = settings.voice;
}

if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

function speakText(text) {
  if (!("speechSynthesis" in window) || settings.speech === false) return;
  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = settings.language === "en" ? "en-US" :
    settings.language === "ht" ? "fr-FR" : "fr-FR";

  const voice = voices.find(v => v.name === settings.voice);
  if (voice) utterance.voice = voice;

  utterance.rate = 1;
  utterance.pitch = 1.05;
  speechSynthesis.speak(utterance);
}

$("soundButton").addEventListener("click", () => {
  settings.speech = settings.speech === false;
  saveSettings();
  if (!settings.speech) speechSynthesis.cancel();
  $("soundButton").textContent = settings.speech ? "🔊" : "🔇";
});

$("voiceButton").addEventListener("click", () => {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!Recognition) {
    alert("La reconnaissance vocale n'est pas disponible dans ce navigateur.");
    return;
  }

  const recognition = new Recognition();
  recognition.lang = settings.language === "en" ? "en-US" :
    settings.language === "ht" ? "fr-FR" : "fr-FR";
  recognition.interimResults = false;

  recognition.onresult = event => {
    el.input.value = event.results[0][0].transcript;
    el.input.focus();
  };

  recognition.onerror = () => alert("La reconnaissance vocale n'a pas fonctionné.");
  recognition.start();
});

// PARAMÈTRES

function openModal(modal) {
  modal.classList.add("open");
}

function closeModal(modal) {
  modal.classList.remove("open");
}

$("settingsButton").addEventListener("click", () => {
  $("themeSelect").value = settings.theme || "dark";
  $("languageSelect").value = settings.language || "fr";
  $("speechToggle").checked = settings.speech !== false;
  $("enterToSend").checked = settings.enterToSend !== false;
  $("voiceSelect").value = settings.voice || "";
  openModal(el.settings);
});

$("closeSettings").addEventListener("click", () => closeModal(el.settings));

$("saveSettings").addEventListener("click", () => {
  settings = {
    theme:$("themeSelect").value,
    language:$("languageSelect").value,
    speech:$("speechToggle").checked,
    enterToSend:$("enterToSend").checked,
    voice:$("voiceSelect").value
  };

  document.body.classList.toggle("light", settings.theme === "light");
  saveSettings();
  closeModal(el.settings);
});

if (settings.theme === "light") document.body.classList.add("light");
$("soundButton").textContent = settings.speech === false ? "🔇" : "🔊";

// RECHERCHE

$("searchChats").addEventListener("click", () => {
  openModal(el.search);
  $("searchInput").focus();
});

$("closeSearch").addEventListener("click", () => closeModal(el.search));

$("searchInput").addEventListener("input", event => {
  const query = event.target.value.toLowerCase();
  const results = $("searchResults");
  results.innerHTML = "";

  chats.filter(chat => chat.title.toLowerCase().includes(query))
    .forEach(chat => {
      const button = document.createElement("button");
      button.className = "history-item";
      button.textContent = chat.title;
      button.addEventListener("click", () => {
        openChat(chat.id);
        closeModal(el.search);
      });
      results.appendChild(button);
    });
});

// DÉMARRAGE

if (chats.length) {
  currentChat = chats[0];
  renderHistory();
  renderMessages();
} else {
  newChat();
}

if ("speechSynthesis" in window) loadVoices();
