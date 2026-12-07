:root {
  --bg: #070b14;
  --panel: #0c1321;
  --panel2: #101a2b;
  --panel3: #152238;
  --border: rgba(120, 160, 220, .13);
  --text: #edf4ff;
  --muted: #8b9bb4;
  --blue: #168cff;
  --blue2: #00c8ff;
  --danger: #ed4560;
  --shadow: 0 15px 50px rgba(0,0,0,.3);
  --chat-font-size: 16px;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html, body {
  width: 100%;
  min-height: 100%;
}

body {
  background: var(--bg);
  color: var(--text);
  font-family: Inter, Arial, sans-serif;
  overflow: hidden;
  font-size: var(--chat-font-size);
  transition: background .25s, color .25s;
}

button, input, textarea, select {
  font: inherit;
}

button {
  cursor: pointer;
}

button:focus-visible,
input:focus-visible,
textarea:focus-visible,
select:focus-visible {
  outline: 2px solid var(--blue);
  outline-offset: 2px;
}

/* STRUCTURE */

.app-container {
  display: flex;
  width: 100%;
  height: 100dvh;
  min-height: 0;
  overflow: hidden;
}

/* SIDEBAR */

.sidebar {
  width: 275px;
  min-width: 275px;
  height: 100%;
  background: #090f1b;
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  padding: 19px 14px;
  z-index: 20;
  transition: transform .25s, width .25s;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
  padding: 0 5px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
}

.logo,
.small-logo,
.welcome-logo {
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #0879ff, #00d4ff);
  color: white;
  font-weight: 900;
  box-shadow: 0 0 25px rgba(0,145,255,.3);
}

.logo {
  width: 42px;
  height: 42px;
  border-radius: 13px;
  font-size: 22px;
}

.brand-text h2 {
  font-size: 17px;
  letter-spacing: 2px;
}

.brand-text span {
  display: block;
  color: var(--muted);
  font-size: 10px;
  margin-top: 3px;
}

.icon-button {
  border: 0;
  color: var(--muted);
  background: transparent;
  border-radius: 9px;
  padding: 9px;
  font-size: 18px;
  transition: .2s;
}

.icon-button:hover {
  color: var(--blue2);
  background: rgba(22,140,255,.1);
}

.new-chat-button {
  width: 100%;
  min-height: 45px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: white;
  background: linear-gradient(100deg, #0879ff, #00a9e8);
  border: 0;
  border-radius: 11px;
  font-weight: 700;
  box-shadow: 0 5px 20px rgba(0,125,255,.2);
  transition: .2s;
}

.new-chat-button:hover {
  filter: brightness(1.15);
  transform: translateY(-1px);
}

.new-chat-button span {
  font-size: 22px;
}

.sidebar-action {
  width: 100%;
  padding: 12px 10px;
  margin-top: 10px;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--muted);
  background: transparent;
  border: 0;
  border-radius: 9px;
  transition: .2s;
}

.sidebar-action:hover {
  color: var(--text);
  background: var(--panel2);
}

.sidebar-action span {
  font-size: 19px;
}

.history-title {
  color: #64758f;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.7px;
  margin: 27px 9px 12px;
}

.history-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.history-item {
  width: 100%;
  padding: 11px 12px;
  margin-bottom: 5px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--muted);
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
}

.history-item:hover,
.history-item.active {
  color: white;
  background: var(--panel2);
}

.sidebar-footer {
  border-top: 1px solid var(--border);
  padding-top: 13px;
}

.creator {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
}

.creator-avatar {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #126dce, #00c5ff);
  font-weight: 800;
}

.creator strong,
.creator span {
  display: block;
}

.creator strong {
  font-size: 13px;
}

.creator span {
  font-size: 10px;
  color: var(--muted);
  margin-top: 3px;
}

/* MAIN */

.main-area {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(0,105,255,.06), transparent 50%),
    var(--bg);
}

.topbar {
  height: 65px;
  min-height: 65px;
  padding: 0 25px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--border);
  background: rgba(8,14,25,.82);
  backdrop-filter: blur(12px);
  z-index: 5;
}

.topbar-left,
.topbar-right,
.mobile-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.online-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #20d995;
  box-shadow: 0 0 10px #20d995;
}

.online-text {
  color: var(--muted);
  font-size: 12px;
}

.mobile-menu,
.mobile-brand {
  display: none;
}

.small-logo {
  width: 28px;
  height: 28px;
  border-radius: 8px;
}

/* CONVERSATION */

.conversation {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 30px 20px 45px;
  scroll-behavior: smooth;
}

.welcome {
  max-width: 760px;
  margin: 7vh auto 30px;
  text-align: center;
}

.welcome-logo {
  width: 75px;
  height: 75px;
  margin: 0 auto 24px;
  border-radius: 24px;
  font-size: 39px;
  animation: glow 3s infinite alternate;
}

@keyframes glow {
  from { box-shadow: 0 0 20px rgba(0,130,255,.25); }
  to { box-shadow: 0 0 45px rgba(0,190,255,.45); }
}

.welcome-label {
  color: var(--blue2);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 3px;
  margin-bottom: 15px;
}

.welcome h1 {
  font-size: clamp(28px, 5vw, 43px);
  line-height: 1.2;
  margin-bottom: 16px;
}

.welcome h1 span {
  color: var(--blue2);
  text-shadow: 0 0 25px rgba(0,180,255,.25);
}

.welcome p {
  max-width: 520px;
  margin: 0 auto;
  color: var(--muted);
  line-height: 1.7;
  font-size: 14px;
}

.suggestion-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0,1fr));
  gap: 12px;
  margin-top: 36px;
}

.suggestion-card {
  min-height: 105px;
  padding: 17px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: linear-gradient(145deg, var(--panel), rgba(13,27,47,.7));
  color: var(--text);
  text-align: left;
  transition: .2s;
}

.suggestion-card:hover {
  border-color: rgba(0,155,255,.6);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0,100,255,.1);
}

.suggestion-icon {
  display: block;
  color: var(--blue2);
  font-size: 20px;
  margin-bottom: 10px;
}

.suggestion-card strong,
.suggestion-card small {
  display: block;
}

.suggestion-card strong {
  font-size: 13px;
}

.suggestion-card small {
  color: var(--muted);
  font-size: 11px;
  margin-top: 5px;
}

/* MESSAGES */

.messages {
  max-width: 850px;
  margin: 0 auto;
  width: 100%;
}

.message {
  display: flex;
  gap: 13px;
  margin: 23px 0;
  align-items: flex-start;
  animation: messageIn .2s ease;
}

@keyframes messageIn {
  from { opacity: 0; transform: translateY(7px); }
  to { opacity: 1; transform: translateY(0); }
}

.message-avatar {
  width: 34px;
  height: 34px;
  min-width: 34px;
  display: grid;
  place-items: center;
  border-radius: 11px;
  background: var(--panel3);
  color: var(--blue2);
  font-weight: 800;
  font-size: 13px;
}

.message.user .message-avatar {
  background: #174e8a;
  color: white;
}

.message-content {
  min-width: 0;
  flex: 1;
  line-height: 1.75;
  font-size: var(--chat-font-size);
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.message-content img {
  max-width: min(100%, 430px);
  display: block;
  border-radius: 12px;
  margin-top: 12px;
}

.message-role {
  display: block;
  color: var(--muted);
  font-size: 11px;
  font-weight: 700;
  margin-bottom: 5px;
}

.message-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.message-actions button {
  border: 0;
  color: var(--muted);
  background: transparent;
  padding: 5px;
  border-radius: 6px;
}

.message-actions button:hover {
  color: var(--blue2);
  background: var(--panel2);
}

.typing-indicator {
  color: var(--blue2);
  letter-spacing: 4px;
}

/* COMPOSER */

.composer-area {
  width: 100%;
  padding: 10px 20px 13px;
  background: linear-gradient(transparent, var(--bg) 22%);
  z-index: 4;
}

.chat-form {
  max-width: 850px;
  margin: 0 auto;
  padding: 12px 14px 10px;
  border: 1px solid rgba(90,150,220,.25);
  border-radius: 17px;
  background: #0e1727;
  box-shadow: 0 10px 40px rgba(0,0,0,.22);
  transition: border .2s, box-shadow .2s;
}

.chat-form:focus-within {
  border-color: rgba(0,150,255,.7);
  box-shadow: 0 0 0 3px rgba(0,130,255,.08);
}

.composer-tools {
  display: flex;
  gap: 7px;
  align-items: center;
  margin-bottom: 8px;
}

.tool-button {
  display: grid;
  place-items: center;
  min-width: 32px;
  height: 30px;
  border: 0;
  border-radius: 8px;
  color: var(--muted);
  background: transparent;
  font-size: 19px;
  cursor: pointer;
  transition: .2s;
}

.tool-button:hover {
  color: var(--blue2);
  background: rgba(0,145,255,.12);
}

.chat-form textarea {
  width: 100%;
  min-height: 35px;
  max-height: 180px;
  resize: none;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--text);
  font-size: 15px;
  line-height: 1.6;
  padding: 7px 2px;
}

.chat-form textarea::placeholder {
  color: #71829b;
}

.composer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 5px;
}

.composer-hint {
  color: #687a93;
  font-size: 10px;
}

.composer-buttons {
  display: flex;
  gap: 8px;
}

.voice-button,
.send-button {
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 11px;
  display: grid;
  place-items: center;
  font-size: 16px;
}

.voice-button {
  background: var(--panel3);
  color: var(--blue2);
}

.voice-button.listening {
  background: #7d1f35;
  color: white;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  50% { box-shadow: 0 0 0 6px rgba(237,69,96,.12); }
}

.send-button {
  background: linear-gradient(135deg, #087bff, #00bce9);
  color: white;
  font-size: 20px;
  box-shadow: 0 3px 15px rgba(0,130,255,.25);
}

.send-button:hover {
  filter: brightness(1.15);
}

.footer-credit {
  text-align: center;
  color: #53647c;
  font-size: 10px;
  margin-top: 10px;
}

/* IMAGE PREVIEW */

.image-preview-area {
  display: none;
  max-width: 850px;
  width: calc(100% - 40px);
  margin: 0 auto 10px;
}

.image-preview-area.visible {
  display: block;
}

.image-preview-content {
  position: relative;
  display: inline-block;
}

.image-preview-content img {
  width: 90px;
  height: 90px;
  object-fit: cover;
  border-radius: 12px;
  border: 1px solid var(--border);
}

.remove-image {
  position: absolute;
  top: -7px;
  right: -7px;
  border: 0;
  border-radius: 50%;
  width: 23px;
  height: 23px;
  background: var(--danger);
  color: white;
}

/* MODALS */

.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: rgba(0,0,0,.72);
  backdrop-filter: blur(8px);
}

.modal-overlay.active {
  display: flex;
}

.modal-content {
  width: min(100%, 490px);
  max-height: 90dvh;
  overflow-y: auto;
  padding: 23px;
  border: 1px solid var(--border);
  border-radius: 17px;
  background: var(--panel);
  box-shadow: var(--shadow);
  animation: modalIn .2s ease;
}

@keyframes modalIn {
  from { opacity: 0; transform: translateY(10px) scale(.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 22px;
}

.modal-header h2 {
  font-size: 19px;
}

.modal-subtitle {
  display: block;
  color: var(--blue2);
  font-size: 9px;
  letter-spacing: 2px;
  font-weight: 800;
  margin-bottom: 6px;
}

.close-button {
  border: 0;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: var(--panel3);
  color: var(--muted);
  font-size: 21px;
}

.settings-section {
  padding: 16px 0;
  border-top: 1px solid var(--border);
}

.settings-section h3 {
  font-size: 13px;
  margin-bottom: 13px;
  color: var(--blue2);
}

.modal-content label:not(.toggle-label) {
  display: block;
  color: var(--muted);
  font-size: 12px;
  margin: 12px 0 7px;
}

.modal-content select,
.modal-content input[type="search"] {
  width: 100%;
  min-height: 42px;
  padding: 9px 11px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: var(--panel2);
  color: var(--text);
  outline: 0;
}

.modal-content input[type="range"] {
  width: 100%;
  accent-color: var(--blue);
  margin: 9px 0;
}

.toggle-label {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--muted);
  font-size: 12px;
  margin-top: 14px;
  cursor: pointer;
}

.toggle-label input {
  accent-color: var(--blue);
  width: 16px;
  height: 16px;
}

.save-button,
.secondary-button,
.danger-button {
  width: 100%;
  min-height: 42px;
  padding: 10px 13px;
  margin-top: 10px;
  border: 0;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 700;
  transition: .2s;
}

.save-button {
  background: linear-gradient(100deg, #087bff, #00bce9);
  color: white;
}

.secondary-button {
  background: var(--panel3);
  color: var(--text);
  border: 1px solid var(--border);
}

.danger-button {
  background: rgba(237,69,96,.14);
  color: #ff7188;
  border: 1px solid rgba(237,69,96,.3);
}

.save-button:hover,
.secondary-button:hover,
.danger-button:hover {
  filter: brightness(1.15);
}

.search-results {
  max-height: 300px;
  overflow-y: auto;
  margin-top: 14px;
}

.search-result {
  width: 100%;
  display: block;
  text-align: left;
  color: var(--text);
  background: var(--panel2);
  border: 1px solid var(--border);
  padding: 12px;
  border-radius: 9px;
  margin-top: 7px;
}

/* SCROLLBAR */

* {
  scrollbar-width: thin;
  scrollbar-color: #263b58 transparent;
}

::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-thumb {
  background: #263b58;
  border-radius: 10px;
}

/* LIGHT THEME */

body.light {
  --bg: #f2f6fc;
  --panel: #ffffff;
  --panel2: #eaf0f8;
  --panel3: #dce8f7;
  --border: rgba(30,65,110,.15);
  --text: #142238;
  --muted: #65758b;
  background: var(--bg);
}

body.light .sidebar {
  background: #ffffff;
}

body.light .main-area {
  background: var(--bg);
}

body.light .topbar {
  background: rgba(255,255,255,.9);
}

body.light .chat-form {
  background: #ffffff;
}

body.light .message-avatar {
  background: #dce8f7;
}

body.light .message.user .message-avatar {
  background: #176bc0;
}

body.light .welcome-logo {
  color: white;
}

body.light .suggestion-card {
  background: white;
}

body.light .modal-content {
  background: white;
}

body.light .modal-content select,
body.light .modal-content input[type="search"] {
  background: #f3f6fb;
  color: #142238;
}

/* FONT SIZES */

body.font-small {
  --chat-font-size: 14px;
}

body.font-medium {
  --chat-font-size: 16px;
}

body.font-large {
  --chat-font-size: 19px;
}

/* RESPONSIVE */

@media (max-width: 800px) {
  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    transform: translateX(-100%);
    box-shadow: var(--shadow);
  }

  .sidebar.open {
    transform: translateX(0);
  }

  .mobile-menu,
  .mobile-brand {
    display: flex;
  }

  .topbar {
    padding: 0 13px;
  }

  .conversation {
    padding: 20px 14px 30px;
  }

  .welcome {
    margin-top: 5vh;
  }

  .welcome h1 {
    font-size: 30px;
  }

  .suggestion-grid {
    gap: 9px;
    margin-top: 25px;
  }

  .suggestion-card {
    min-height: 100px;
    padding: 13px;
  }

  .composer-area {
    padding: 8px 10px 10px;
  }

  .chat-form {
    padding: 10px;
    border-radius: 14px;
  }

  .composer-hint {
    max-width: 200px;
    line-height: 1.4;
  }
}

@media (max-width: 420px) {
  .brand-text span,
  .online-text {
    display: none;
  }

  .suggestion-grid {
    grid-template-columns: 1fr 1fr;
  }

  .welcome p {
    font-size: 12px;
  }

  .composer-tools {
    gap: 3px;
  }

  .tool-button {
    min-width: 29px;
  }

  .modal-content {
    padding: 18px;
  }
}
