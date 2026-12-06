/* ==========================================
   SOPHIA AI — VERSION COMPLÈTE
   Chat • Micro • Voix • Historique • Images
========================================== */

const API_URL = "https://sophia-ai.jnyvenermacenat.workers.dev";
const STORAGE_KEY = "sophia_chats";

const $ = id => document.getElementById(id);

const form = $("chatForm");
const input = $("messageInput");
const messages = $("messages");
const sendButton = $("sendButton");
const voiceButton = $("voiceButton");
const attachButton = $("attachButton");
const imageButton = $("imageButton");
const newChatButton = $("newChat");
const historyElement = $("history");

let chats = loadChats();
let currentChatId = null;
let selectedImage = null;
let busy = false;

/* HISTORIQUE */

function loadChats() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveChats() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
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

function addMessage(role, content, image = null) {
  const chat = currentChat();
  if (!chat) return;

  chat.messages.push({ role, content, image });

  if (role === "user" && chat.messages.length === 1) {
    chat.title = content.slice(0, 35) || "Image";
  }

  saveChats();
  renderMessages();
  renderHistory();
}

/* AFFICHAGE */

function renderMessages() {
  if (!messages) return;

  messages.innerHTML = "";

  const chat = currentChat();

  if (!chat || chat.messages.length === 0) {
    const welcome = document.createElement("p");
    welcome.className = "welcome-text";
    welcome.textContent =
      "Bonjour ! Je suis SOPHIA. Comment puis-je t'aider ?";
    messages.appendChild(welcome);
    return;
  }

  chat.messages.forEach(message => {
    const element = document.createElement("div");
    element.className = "message " + message.role;

    const text = document.createElement("div");
    text.textContent = message.content;
    element.appendChild(text);

    if (message.image) {
      const image = document.createElement("img");
      image.src = message.image;
      image.alt = "Image de conversation";
      element.appendChild(image);
    }

    if (message.role === "assistant") {
      const readButton = document.createElement("button");
      readButton.type = "button";
      readButton.textContent = "🔊 Écouter";
      readButton.addEventListener("click", () => speak(message.content));
      element.appendChild(readButton);
    }

    messages.appendChild(element);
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

/* NETTOYAGE DU TEXTE POUR LA VOIX */

function cleanTextForSpeech(text) {
  return String(text)
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/_(.*?)_/g, "$1")
    .replace(/~~(.*?)~~/g, "$1")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/[*_~`#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/* VOIX NATURELLE */

function chooseVoice(language = "fr") {
  if (!("speechSynthesis" in window)) return null;

  const voices = speechSynthesis.getVoices();

  const matching = voices.filter(voice =>
    voice.lang.toLowerCase().startsWith(language.toLowerCase())
  );

  return matching.find(voice =>
    /female|femme|amelie|audrey|denise|marie|samantha/i.test(voice.name)
  ) || matching[0] || null;
}

function detectLanguage(text) {
  const value = text.toLowerCase();

  if (/\b(hello|good morning|thank you|how are you)\b/.test(value)) {
    return "en";
  }

  if (/\b(bonjou|mèsi|kijan|mwen|oubyen)\b/.test(value)) {
    return "ht";
  }

  return "fr";
}

function speak(text) {
  if (!("speechSynthesis" in window)) {
    alert("La lecture vocale n'est pas disponible dans ce navigateur.");
    return;
  }

  const cleanText = cleanTextForSpeech(text);

  if (!cleanText) return;

  speechSynthesis.cancel();

  const language = detectLanguage(cleanText);
  const utterance = new SpeechSynthesisUtterance(cleanText);

  utterance.lang =
    language === "en" ? "en-US" : "fr-FR";

  utterance.rate = 0.95;
  utterance.pitch = 1.08;
  utterance.volume = 1;

  const voice = chooseVoice(
    language === "en" ? "en" : "fr"
  );

  if (voice) utterance.voice = voice;

  speechSynthesis.speak(utterance);
}

if ("speechSynthesis" in window) {
  speechSynthesis.onvoiceschanged = () => {
    speechSynthesis.getVoices();
  };
}

/* ENVOI DES MESSAGES */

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

  try {
    const chat = currentChat();

    const response = await fetch(API_URL + "/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: chat.messages
          .filter(message =>
            message.role === "user" ||
            message.role === "assistant"
          )
          .map(message => ({
            role: message.role,
            content: message.content
          })),
        image: image
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Erreur du serveur.");
    }

    const answer =
      data.answer || data.response || data.reply;

    if (!answer) {
      throw new Error("SOPHIA n'a reçu aucune réponse.");
    }

    addMessage("assistant", answer);
    speak(answer);

  } catch (error) {
    addMessage("assistant", "Erreur : " + error.message);

  } finally {
    busy = false;

    if (sendButton) sendButton.disabled = false;
    if (input) input.focus();
  }
}

/* FORMULAIRE */

if (form) {
  form.addEventListener("submit", event => {
    event.preventDefault();
    sendMessage(input ? input.value : "");
  });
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
      return;
    }

    try {
      recognition.start();
    } catch (error) {
      console.error("Microphone :", error);
    }
  });

  recognition.onstart = () => {
    listening = true;
    voiceButton.textContent = "🔵";
  };

  recognition.onresult = event => {
    const transcript =
      event.results[0][0].transcript;

    if (input) {
      input.value = transcript;
      input.focus();
    }
  };

  recognition.onerror = event => {
    console.error("Erreur microphone :", event.error);
  };

  recognition.onend = () => {
    listening = false;
    voiceButton.textContent = "🎙️";
  };

} else if (voiceButton) {
  voiceButton.disabled = true;
  voiceButton.title = "Reconnaissance vocale non disponible";
}

/* NOUVELLE CONVERSATION */

if (newChatButton) {
  newChatButton.addEventListener("click", createChat);
}

/* AJOUT D'IMAGE */

if (attachButton) {
  attachButton.addEventListener("click", () => {
    const picker = document.createElement("input");

    picker.type = "file";
    picker.accept = "image/png,image/jpeg,image/webp";

    picker.onchange = () => {
      const file = picker.files[0];

      if (!file) return;

      if (file.size > 3 * 1024 * 1024) {
        alert("Image trop volumineuse : maximum 3 Mo.");
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        selectedImage = reader.result;

        if (input) {
          input.placeholder =
            "Image prête. Pose ta question...";
          input.focus();
        }
      };

      reader.readAsDataURL(file);
    };

    picker.click();
  });
}

/* CRÉATION D'IMAGE */

if (imageButton) {
  imageButton.addEventListener("click", async () => {
    const prompt = window.prompt(
      "Décris l'image que SOPHIA doit créer :"
    );

    if (!prompt || !prompt.trim()) return;

    if (!currentChat()) createChat();

    addMessage("user", "Crée une image : " + prompt);

    imageButton.disabled = true;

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
        throw new Error(data.error || "Création impossible.");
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
      addMessage("assistant", "Erreur : " + error.message);

    } finally {
      imageButton.disabled = false;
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

console.log("SOPHIA AI prête.");
