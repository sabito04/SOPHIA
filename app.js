

const input = document.getElementById("messageInput");
const form = document.getElementById("chatForm");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const historyBox = document.getElementById("history");

let chats = JSON.parse(localStorage.getItem("sophia_chats") || "[]");
let currentChat = null;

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
    author.textContent = message.role === "user" ? "Toi" : "SOPHIA";

    const content = document.createElement("span");
    content.textContent = message.content;

    line.append(author, content);
    messages.appendChild(line);
  });

  messages.scrollTop = messages.scrollHeight;
}

function addMessage(role, content) {
  currentChat.messages.push({ role, content });

  if (role === "user" && currentChat.messages.length === 1) {
    currentChat.title = content.slice(0, 35);
  }

  save();
  render();
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  if (!currentChat) newChat();

  addMessage("user", text);
  input.value = "";

  addMessage(
    "assistant",
    "Je suis prête à te répondre. Mon interface est installée, mais mon moteur d'intelligence artificielle doit encore être connecté."
  );
});

document.getElementById("newChat").onclick = newChat;

document.getElementById("themeBtn").onclick = () => {
  document.body.classList.toggle("light");
  localStorage.setItem(
    "sophia_theme",
    document.body.classList.contains("light") ? "light" : "dark"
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
  input.style.height = Math.min(input.scrollHeight, 150) + "px";
});

document.getElementById("micBtn").onclick = () => {
  const Recognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!Recognition) {
    alert("La dictée vocale n'est pas disponible dans ce navigateur.");
    return;
  }

  const recognition = new Recognition();
  recognition.lang = "fr-FR";
  recognition.onresult = event => {
    input.value += event.results[0][0].transcript;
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
