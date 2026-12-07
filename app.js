/* =================================
   PARAMÈTRES AVANCÉS DE SOPHIA
================================= */

const DEFAULT_SETTINGS = {
  theme: "dark",
  language: "fr",
  fontSize: "medium",
  speech: true,
  enterToSend: true,
  voice: "",
  voiceRate: 1
};

function applySettings() {
  document.body.classList.toggle(
    "light",
    settings.theme === "light"
  );

  document.body.classList.remove(
    "font-small",
    "font-medium",
    "font-large"
  );

  document.body.classList.add(
    "font-" + settings.fontSize
  );

  $("soundButton").textContent =
    settings.speech ? "🔊" : "🔇";
}

function openSettings() {
  $("themeSelect").value = settings.theme;
  $("languageSelect").value = settings.language;
  $("fontSizeSelect").value = settings.fontSize;
  $("speechToggle").checked = settings.speech;
  $("enterToSend").checked = settings.enterToSend;
  $("voiceRate").value = settings.voiceRate;

  loadVoices();
  $("voiceSelect").value = settings.voice;

  openModal(el.settings);
}

$("settingsButton").addEventListener("click", openSettings);

$("closeSettings").addEventListener("click", () => {
  closeModal(el.settings);
});

$("saveSettings").addEventListener("click", () => {
  settings = {
    theme: $("themeSelect").value,
    language: $("languageSelect").value,
    fontSize: $("fontSizeSelect").value,
    speech: $("speechToggle").checked,
    enterToSend: $("enterToSend").checked,
    voice: $("voiceSelect").value,
    voiceRate: Number($("voiceRate").value)
  };

  saveSettings();
  applySettings();

  if (!settings.speech && "speechSynthesis" in window) {
    speechSynthesis.cancel();
  }

  closeModal(el.settings);
  alert("Les paramètres de SOPHIA ont été enregistrés.");
});

$("testVoice").addEventListener("click", () => {
  const previousSettings = settings;

  settings = {
    ...settings,
    speech: true,
    voice: $("voiceSelect").value,
    voiceRate: Number($("voiceRate").value),
    language: $("languageSelect").value
  };

  speakText("Bonjour, je suis SOPHIA. Ma voix fonctionne correctement.");
  settings = {
    ...previousSettings,
    voice: $("voiceSelect").value,
    voiceRate: Number($("voiceRate").value),
    language: $("languageSelect").value
  };
});

$("deleteHistory").addEventListener("click", () => {
  const confirmed = confirm(
    "Veux-tu vraiment supprimer toutes tes conversations ? Cette action est irréversible."
  );

  if (!confirmed) return;

  chats = [];
  saveChats();
  newChat();
  closeModal(el.settings);

  alert("L'historique a été supprimé.");
});

$("resetSettings").addEventListener("click", () => {
  const confirmed = confirm(
    "Réinitialiser tous les paramètres de SOPHIA ?"
  );

  if (!confirmed) return;

  settings = { ...DEFAULT_SETTINGS };
  saveSettings();
  applySettings();

  openSettings();
});

/* Bouton son */
$("soundButton").addEventListener("click", () => {
  settings.speech = !settings.speech;
  saveSettings();
  applySettings();

  if (!settings.speech && "speechSynthesis" in window) {
    speechSynthesis.cancel();
  }
});

/* Appliquer les réglages au démarrage */
settings = {
  ...DEFAULT_SETTINGS,
  ...settings
};

applySettings();
