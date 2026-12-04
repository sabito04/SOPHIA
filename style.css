* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --bg: #050812;
  --sidebar: #080e1c;
  --panel: #0d1628;
  --blue: #168cff;
  --cyan: #54c8ff;
  --text: #f3f7ff;
  --muted: #8795ac;
  --border: rgba(110, 170, 255, .13);
}

body {
  background: var(--bg);
  color: var(--text);
  font-family: Inter, Arial, sans-serif;
  min-height: 100vh;
}

button, textarea {
  font: inherit;
}

button {
  cursor: pointer;
  color: inherit;
}

.app {
  display: flex;
  min-height: 100vh;
}

/* SIDEBAR */

.sidebar {
  width: 270px;
  min-width: 270px;
  background: var(--sidebar);
  border-right: 1px solid var(--border);
  padding: 22px 16px;
  display: flex;
  flex-direction: column;
  z-index: 10;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 21px;
  font-weight: 800;
  letter-spacing: 3px;
  margin-bottom: 32px;
}

.brand-logo {
  width: 39px;
  height: 39px;
  display: grid;
  place-items: center;
  border-radius: 13px;
  background: linear-gradient(135deg, #0875ff, #48d6ff);
  box-shadow: 0 0 24px #0875ff70;
  color: white;
  font-size: 24px;
}

.new-chat {
  width: 100%;
  padding: 14px;
  border: 1px solid #168cff70;
  border-radius: 13px;
  background: linear-gradient(110deg, #0875ff30, #168cff08);
  text-align: left;
  margin-bottom: 24px;
}

.new-chat span {
  margin-right: 9px;
  color: var(--cyan);
  font-size: 20px;
}

.menu {
  display: grid;
  gap: 8px;
}

.menu button,
.sidebar-bottom button {
  background: transparent;
  border: 0;
  padding: 12px;
  border-radius: 10px;
  color: #a9b8cf;
  text-align: left;
}

.menu button:hover,
.sidebar-bottom button:hover {
  background: #14213a;
  color: white;
}

.history-title {
  margin: 30px 10px 12px;
  color: var(--muted);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 2px;
}

.history {
  display: grid;
  gap: 5px;
  overflow-y: auto;
}

.history button {
  padding: 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #aab8ce;
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.history button:hover {
  background: #14213a;
}

.sidebar-bottom {
  margin-top: auto;
  display: grid;
  gap: 5px;
}

.profile {
  border-top: 1px solid var(--border);
  margin-top: 12px;
  padding: 17px 5px 0;
  display: flex;
  gap: 12px;
  align-items: center;
}

.avatar {
  width: 39px;
  height: 39px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #143b70;
  color: #75caff;
  font-weight: bold;
}

.profile strong,
.profile small {
  display: block;
}

.profile small {
  color: var(--muted);
  margin-top: 4px;
}

.mobile-close,
.menu-button {
  display: none;
}

/* MAIN */

.main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  position: relative;
  background:
    radial-gradient(ellipse at 50% 42%, #103b7130, transparent 43%),
    radial-gradient(ellipse at 50% 0%, #0875ff12, transparent 55%),
    var(--bg);
}

.topbar {
  height: 72px;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 30px;
}

.top-title {
  font-weight: 800;
  letter-spacing: 2px;
}

.top-title span {
  color: var(--cyan);
}

.model-button {
  border: 1px solid var(--border);
  background: #101b30;
  border-radius: 10px;
  padding: 10px 15px;
  color: #c9dcf6;
}

.conversation {
  flex: 1;
  width: 100%;
  max-width: 1000px;
  margin: auto;
  padding: 35px 30px 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 400px;
}

.welcome {
  text-align: center;
  margin: auto 0;
}

.orb {
  width: 170px;
  height: 170px;
  margin: 0 auto 32px;
  border-radius: 50%;
  position: relative;
  display: grid;
  place-items: center;
  background:
    radial-gradient(circle, #1b9aff40 0%, #086aff18 45%, transparent 70%);
  box-shadow:
    0 0 45px #0875ff50,
    inset 0 0 35px #0875ff35;
  border: 1px solid #36aaff50;
}

.orb::before,
.orb::after {
  content: "";
  position: absolute;
  inset: -13px;
  border: 1px solid #36aaff40;
  border-radius: 50%;
  animation: orbit 12s linear infinite;
}

.orb::after {
  inset: 12px;
  border-style: dashed;
  animation-direction: reverse;
  animation-duration: 20s;
}

.orb-inner {
  width: 85px;
  height: 85px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #a9e8ff, #168cff 45%, #061d50 80%);
  box-shadow: 0 0 45px #168cff;
}

@keyframes orbit {
  to { transform: rotate(360deg); }
}

.welcome h1 {
  font-size: clamp(28px, 4vw, 43px);
  margin-bottom: 12px;
}

.welcome h1 span {
  color: var(--cyan);
  text-shadow: 0 0 25px #168cff80;
}

.welcome h2 {
  font-size: clamp(20px, 3vw, 28px);
  color: #d5e7ff;
  font-weight: 500;
}

.welcome p {
  margin: 15px 0 30px;
  color: var(--muted);
}

.suggestions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.suggestions button {
  background: #0e1b30;
  border: 1px solid var(--border);
  padding: 13px 17px;
  border-radius: 12px;
  color: #c5ddfa;
}

.suggestions button:hover {
  border-color: var(--blue);
  box-shadow: 0 0 20px #168cff25;
}

/* MESSAGES */

.messages {
  display: grid;
  gap: 22px;
  width: 100%;
}

.message {
  max-width: 85%;
  padding: 15px 18px;
  border-radius: 16px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.message.user {
  justify-self: end;
  background: #123d70;
  border: 1px solid #278eff50;
}

.message.assistant {
  justify-self: start;
  background: #0d1728;
  border: 1px solid var(--border);
}

/* COMPOSER */

.composer {
  width: calc(100% - 60px);
  max-width: 850px;
  margin: 0 auto 12px;
  padding: 14px 16px;
  border: 1px solid #31577c;
  border-radius: 20px;
  background: #0c1525;
  box-shadow: 0 0 35px #0875ff18;
}

.composer textarea {
  width: 100%;
  resize: none;
  border: 0;
  outline: none;
  background: transparent;
  color: white;
  min-height: 45px;
  max-height: 160px;
  padding: 8px;
  font-size: 15px;
}

.composer textarea::placeholder {
  color: #71829c;
}

.composer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.composer-tools {
  display: flex;
  gap: 8px;
}

.composer-tools button {
  border: 0;
  background: transparent;
  color: #91a9c8;
  font-size: 19px;
  width: 35px;
  height: 35px;
  border-radius: 9px;
}

.composer-tools button:hover {
  background: #18375c;
  color: var(--cyan);
}

.send-button {
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 13px;
  color: white;
  background: linear-gradient(135deg, #0875ff, #24b9ff);
  font-size: 23px;
  box-shadow: 0 0 18px #168cff55;
}

.footer {
  text-align: center;
  color: #66758c;
  font-size: 11px;
  padding: 8px 15px 16px;
}

/* MOBILE */

@media (max-width: 760px) {
  .sidebar {
    position: fixed;
    top: 0;
    bottom: 0;
    left: -290px;
    transition: left .25s ease;
    box-shadow: 15px 0 45px #0008;
  }

  .sidebar.open {
    left: 0;
  }

  .mobile-close,
  .menu-button {
    display: block;
    background: transparent;
    border: 0;
    color: white;
    font-size: 24px;
  }

  .mobile-close {
    margin-left: auto;
  }

  .topbar {
    padding: 0 15px;
    gap: 12px;
  }

  .top-title {
    margin-right: auto;
  }

  .conversation {
    padding: 25px 16px;
  }

  .orb {
    width: 125px;
    height: 125px;
  }

  .orb-inner {
    width: 65px;
    height: 65px;
  }

  .composer {
    width: calc(100% - 24px);
  }

  .message {
    max-width: 95%;
  }
}
