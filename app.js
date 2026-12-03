
const API_URL = "https://sophia-ai.jnyvenermacenat.workers.dev/api/chat";

const input = document.getElementById("messageInput");
const form = document.getElementById("chatForm");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const historyBox = document.getElementById("history");

const micBtn = document.getElementById("micBtn");
const newChatBtn = document.getElementById("newChat");
const themeBtn = document.getElementById("themeBtn");
const menuBtn = document.getElementById("menuBtn");
const closeSidebarBtn = document.getElementById("closeSidebar");

let chats = [];

try {
  chats = JSON.parse(localStorage.getItem("sophia_chats") || "[]");
  if (!Array.isArray(chats)) chats = [];
} catch {
  chats = [];
}

let currentChat = chats[0] || null;
let isWaiting = false;

function save() {
  localStorage.setItem("sophia_chats", JSON.stringify(chats));
}

function newChat() {
  currentChat = {
    id: Date.now(),
    title: "Nouvelle conversation",
    messages: []
  };

  chats.unshift(currentChat);
  save();
  render();

  input.focus();
}

function render() {
  historyBox.innerHTML = "";

  chats.forEach(chat => {
    const button = document.createElement("button");

    button.textContent = chat.title;
    button.classList.toggle("active", currentChat?.id === chat.id);

    button.onclick = () => {
      if (isWaiting) return;

      currentChat = chat;
      render();

      document.getElementById("sidebar")?.classList.remove("open");
    };

    historyBox.appendChild(button);
  });

  messages.innerHTML = "";

  const hasMessages =
    currentChat && currentChat.messages.length > 0;

  welcome.style.display = hasMessages ? "none" : "block";
  messages.classList.toggle("visible", !!hasMessages);

  if (!currentChat) return;

  currentChat.messages.forEach(message => {
    const line = document.createElement("div");
    line.className = "message " + message.role;

    const author = document.createElement("strong");
    author.textContent =
      message.role === "user" ? "Toi" : "SOPHIA";

    const content = document.createElement("span");
    content.textContent = message.content;

    line.append(author, content);
    messages.appendChild(line);
  });

  messages.scrollTop = messages.scrollHeight;
}

function addMessage(role, content) {
  if (!currentChat) newChat();

  currentChat.messages.push({
    role,
    content
  });

  if (role === "user" && currentChat.messages.length === 1) {
    currentChat.title = content.slice(0, 35);
  }

  save();
  render();
}

async function sendMessage(text) {
  if (!text || isWaiting) return;

  if (!currentChat) newChat();

  addMessage("user", text);

  input.value = "";
  input.style.height = "auto";

  isWaiting = true;

  const sendButton = form.querySelector(
    'button[type="submit"], button:not([type])'
  );

  if (sendButton) sendButton.disabled = true;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: currentChat.messages
      })
    });

    let data;

    try {
      data = await response.json();
    } catch {
      throw new Error("Le serveur a envoyé une réponse invalide.");
    }

    if (!response.ok) {
      throw new Error(
        data.error || "Erreur du serveur : " + response.status
      );
    }

    if (!data.success || typeof data.answer !== "string") {
      throw new Error(
        data.error || "SOPHIA n'a pas reçu de réponse."
      );
    }

    addMessage("assistant", data.answer);

  } catch (error) {
    console.error("Erreur SOPHIA :", error);

    addMessage(
      "assistant",
      "Je rencontre un problème de connexion : " +
      error.message +
      "\nVérifie ta connexion Internet et réessaie."
    );

  } finally {
    isWaiting = false;

    if (sendButton) sendButton.disabled = false;

    input.focus();
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const text = input.value.trim();

  if (!text) return;

  sendMessage(text);
});

if (newChatBtn) {
  newChatBtn.onclick = () => {
    if (!isWaiting) newChat();
  };
}

if (themeBtn) {
  themeBtn.onclick = () => {
    document.body.classList.toggle("light");

    localStorage.setItem(
      "sophia_theme",
      document.body.classList.contains("light")
        ? "light"
        : "dark"
    );
  };
}

if (menuBtn) {
  menuBtn.onclick = () => {
    document.getElementById("sidebar")?.classList.add("open");
  };
}

if (closeSidebarBtn) {
  closeSidebarBtn.onclick = () => {
    document.getElementById("sidebar")?.classList.remove("open");
  };
}

document.querySelectorAll("[data-prompt]").forEach(button => {
  button.onclick = () => {
    input.value = button.dataset.prompt;
    input.focus();
  };
});

input.addEventListener("input", () => {
  input.style.height = "auto";

  input.style.height =
    Math.min(input.scrollHeight, 150) + "px";
});

if (micBtn) {
  micBtn.onclick = () => {
    const Recognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!Recognition) {
      alert(
        "La dictée vocale n'est pas disponible dans ce navigateur."
      );
      return;
    }

    const recognition = new Recognition();

    recognition.lang = "fr-FR";
    recognition.interimResults = false;

    recognition.onresult = event => {
      const spokenText =
        event.results[0][0].transcript;

      input.value =
        (input.value + " " + spokenText).trim();

      input.focus();
    };

    recognition.onerror = event => {
      console.error("Erreur microphone :", event.error);
      alert("La reconnaissance vocale n'a pas fonctionné.");
    };

    recognition.start();
  };
}

if (localStorage.getItem("sophia_theme") === "light") {
  document.body.classList.add("light");
}

render();
