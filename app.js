


  
const API_URL =
  "https://sophia-ai.jnyvenermacenat.workers.dev/api/chat";

const input = document.getElementById("messageInput");
const form = document.getElementById("chatForm");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const historyBox = document.getElementById("history");

let chats = [];

try {
  chats = JSON.parse(localStorage.getItem("sophia_chats") || "[]");
  if (!Array.isArray(chats)) chats = [];
} catch {
  chats = [];
}

let currentChat = null;
let sending = false;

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
}

function render() {
  historyBox.innerHTML = "";

  chats.forEach(chat => {
    const button = document.createElement("button");
    button.textContent = chat.title;
    button.classList.toggle("active", currentChat?.id === chat.id);

    button.onclick = () => {
      currentChat = chat;
      render();
    };

    historyBox.appendChild(button);
  });

  messages.innerHTML = "";

  const hasMessages = currentChat &&
    currentChat.messages.length > 0;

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
  const message = { role, content };
  currentChat.messages.push(message);

  if (role === "user" && currentChat.messages.length === 1) {
    currentChat.title = content.slice(0, 35);
  }

  save();
  render();

  return message;
}

async function sendMessage(text) {
  if (sending || !text.trim()) return;

  if (!currentChat) newChat();

  const chat = currentChat;

  addMessage("user", text);

  const assistantMessage = addMessage(
    "assistant",
    "SOPHIA réfléchit..."
  );

  sending = true;

  const submitButton = form.querySelector('[type="submit"]');
  if (submitButton) submitButton.disabled = true;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: chat.messages
          .filter(m => m !== assistantMessage)
          .map(m => ({
            role: m.role,
            content: m.content
          }))
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Erreur du serveur.");
    }

    if (!data.success || typeof data.answer !== "string") {
      throw new Error("Réponse IA invalide.");
    }

    assistantMessage.content = data.answer;

  } catch (error) {
    console.error("SOPHIA:", error);

    assistantMessage.content =
      "Je rencontre un problème de connexion : " +
      error.message;
  } finally {
    sending = false;

    if (submitButton) submitButton.disabled = false;

    save();

    if (currentChat?.id === chat.id) {
      render();
    }
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const text = input.value.trim();

  if (!text || sending) return;

  input.value = "";
  input.style.height = "auto";

  sendMessage(text);
});

document.getElementById("newChat").onclick = () => {
  if (!sending) newChat();
};

document.getElementById("themeBtn").onclick = () => {
  document.body.classList.toggle("light");

  localStorage.setItem(
    "sophia_theme",
    document.body.classList.contains("light")
      ? "light"
      : "dark"
  );
};

document.getElementById("menuBtn").onclick = () => {
  document.getElementById("sidebar").classList.add("open");
};

document.getElementById("closeSidebar").onclick = () => {
  document.getElementById("sidebar").classList.remove("open");
};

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

document.getElementById("micBtn").onclick = () => {
  const Recognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!Recognition) {
    alert("La dictée vocale n'est pas disponible dans ce navigateur.");
    return;
  }

  const recognition = new Recognition();

  recognition.lang = "fr-FR";

  recognition.onresult = event => {
    input.value += event.results[0][0].transcript;
  };

  recognition.onerror = () => {
    alert("La reconnaissance vocale a rencontré un problème.");
  };

  recognition.start();
};

if (localStorage.getItem("sophia_theme") === "light") {
  document.body.classList.add("light");
}

if (chats.length) {
  currentChat = chats[0];
}

render();
