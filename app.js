/* =========================================
   SOPHIA AI — APPLICATION COMPLETE
   Chat • Microphone • Voix • Images • Historique
========================================= */

const API_URL =
  "https://sophia-ai.jnyvenermacenat.workers.dev";

const HISTORY_KEY = "sophia_chats";

const $ = (id) => document.getElementById(id);

const form = $("chatForm");
const input = $("messageInput");
const messages = $("messages");
const sendButton = $("sendButton");
const voiceButton = $("voiceButton");
const imageButton = $("imageButton");
const attachButton = $("attachButton");
const newChatButton = $("newChat");
const historyElement = $("history");

let chats = loadChats();
let currentChatId = null;
let selectedImage = null;
let busy = false;

function loadChats() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  } catch {
    return [];
  }
}

function saveChats() {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(chats));
}

function currentChat() {
  return chats.find(chat => chat.id === currentChatId);
}

function createChat() {
  const chat = {
    id: Date.now().toString(),
    title: "Nouvelle conversation",
    messages: []
  };

  chats.unshift(chat);
  currentChatId = chat.id;

  saveChats();
  renderMessages();
  renderHistory();
}

function renderMessages() {
  if (!messages) return;

  messages.innerHTML = "";

  const chat = currentChat();

  if (!chat || chat.messages.length === 0) {
    const welcome = document.createElement("div");
    welcome.className = "sophia-welcome";
    welcome.textContent = "Bonjour ! Je suis SOPHIA. Comment puis-je t'aider ?";
    messages.appendChild(welcome);
    return;
  }

  chat.messages.forEach(message => {
    const item = document.createElement("div");
    item.className = "message " + message.role;

    const content = document.createElement("div");
    content.textContent = message.content;
    item.appendChild(content);

    if (message.image) {
      const img = document.createElement("img");
      img.src = message.image;
      img.alt = "Image de la conversation";
      img.style.maxWidth = "220px";
      item.appendChild(img);
    }

    messages.appendChild(item);
  });

  messages.scrollTop = messages.scrollHeight;
}

function renderHistory() {
  if (!historyElement) return;

  historyElement.innerHTML = "";

  chats.forEach(chat => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = chat.title;
    button.className =
      chat.id === currentChatId ? "active" : "";

    button.addEventListener("click", () => {
      currentChatId = chat.id;
      renderMessages();
      renderHistory();
    });

    historyElement.appendChild(button);
  });
}

function addMessage(role, content, image = null) {
  const chat = currentChat();

  if (!chat) return;

  chat.messages.push({
    role,
    content,
    image
  });

  if (chat.messages.length === 1 && role === "user") {
    chat.title = content.slice(0, 35) || "Image";
  }

  saveChats();
  renderMessages();
  renderHistory();
}

async function sendMessage(text) {
  if (busy) return;

  const prompt = text.trim();

  if (!prompt && !selectedImage) return;

  if (!currentChat()) createChat();

  const image = selectedImage;
  selectedImage = null;

  addMessage("user", prompt || "Analyse cette image.", image);

  if (input) input.value = "";

  busy = true;
  if (sendButton) sendButton.disabled = true;

  const chat = currentChat();

  try {
    const response = await fetch(API_URL + "/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: chat.messages
          .filter(m => m.role === "user" || m.role === "assistant")
          .map(m => ({
            role: m.role,
            content: m.content
          })),
        image: image
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Erreur du serveur.");
    }

    const answer = data.answer || data.response || data.reply;

    if (!answer) {
      throw new Error("Le modèle n'a pas renvoyé de texte.");
    }

    addMessage("assistant", answer);

  } catch (error) {
    addMessage(
      "assistant",
      "Je rencontre un problème : " + error.message
    );
  } finally {
    busy = false;
    if (sendButton) sendButton.disabled = false;
    if (input) input.focus();
  }
}

/* ENVOI DU FORMULAIRE */

if (form) {
  form.addEventListener("submit", event => {
    event.preventDefault();
    sendMessage(input ? input.value : "");
  });
}

/* NOUVELLE CONVERSATION */

if (newChatButton) {
  newChatButton.addEventListener("click", createChat);
}

/* MICROPHONE */

const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

let recognition = null;
let listening = false;

if (voiceButton && SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = "fr-FR";
  recognition.continuous = false;
  recognition.interimResults = false;

  voiceButton.addEventListener("click", () => {
    if (listening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  });

  recognition.onstart = () => {
    listening = true;
    voiceButton.textContent = "🔵 Écoute...";
  };

  recognition.onresult = event => {
    const transcript = event.results[0][0].transcript;

    if (input) {
      input.value = transcript;
      input.focus();
    }
  };

  recognition.onerror = event => {
    console.error("Microphone :", event.error);
  };

  recognition.onend = () => {
    listening = false;
    voiceButton.textContent = "🎙️";
  };
}

/* REPONSE VOCALE */

function speak(text) {
  if (!("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "fr-FR";
  speech.rate = 1;
  speech.pitch = 1;

  speechSynthesis.speak(speech);
}

/* GENERATION D'IMAGES */

async function generateImage(prompt) {
  if (!prompt.trim()) return;

  if (!currentChat()) createChat();

  addMessage("user", "Crée une image : " + prompt);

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

    if (!response.ok) {
      throw new Error(data.error || "Génération impossible.");
    }

    if (!data.image) {
      throw new Error("Aucune image reçue.");
    }

    const chat = currentChat();
    chat.messages.push({
      role: "assistant",
      content: "Voici ton image.",
      image: data.image
    });

    saveChats();
    renderMessages();

  } catch (error) {
    addMessage("assistant", error.message);
  }
}

/* BOUTON IMAGE */

if (imageButton) {
  imageButton.addEventListener("click", async () => {
    const prompt = window.prompt(
      "Décris l'image que SOPHIA doit créer :"
    );

    if (prompt) await generateImage(prompt);
  });
}

/* AJOUT D'IMAGE POUR ANALYSE */

if (attachButton) {
  attachButton.addEventListener("click", () => {
    const picker = document.createElement("input");
    picker.type = "file";
    picker.accept = "image/png,image/jpeg,image/webp";

    picker.onchange = () => {
      const file = picker.files[0];
      if (!file) return;

      if (file.size > 3 * 1024 * 1024) {
        alert("Image trop volumineuse. Maximum 3 Mo.");
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        selectedImage = reader.result;

        if (input) {
          input.focus();
          input.placeholder = "Image prête. Écris ta question...";
        }
      };

      reader.readAsDataURL(file);
    };

    picker.click();
  });
}

/* RACCOURCI ENTREE */

if (input) {
  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();

      if (form && form.requestSubmit) {
        form.requestSubmit();
      } else {
        sendMessage(input.value);
      }
    }
  });
}

/* INITIALISATION */

if (!currentChat()) {
  createChat();
} else {
  renderMessages();
  renderHistory();
}

console.log("SOPHIA AI est initialisée.");
