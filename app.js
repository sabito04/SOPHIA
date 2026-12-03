
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#10111a">
  <title>SOPHIA AI</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>

<div class="app">

  <aside class="sidebar" id="sidebar">
    <div class="brand">
      <div class="logo">S</div>
      <span>SOPHIA</span>
      <button id="closeSidebar" class="mobile-close">×</button>
    </div>

    <button id="newChat" class="new-chat">
      <span>＋</span> Nouveau chat
    </button>

    <p class="history-title">HISTORIQUE</p>
    <div id="history" class="history"></div>

    <div class="sidebar-bottom">
      <button id="themeBtn">◐ Changer le thème</button>
      <div class="profile">
        <div class="avatar">S</div>
        <div>
          <strong>SOPHIA AI</strong>
          <small>Assistante intelligente</small>
        </div>
      </div>
    </div>
  </aside>

  <main class="main">
    <header class="topbar">
      <button id="menuBtn" class="menu-btn">☰</button>
      <strong>SOPHIA AI</strong>
      <span class="status">● Prête à discuter</span>
    </header>

    <section id="welcome" class="welcome">
      <div class="welcome-logo">S</div>
      <h1>Bonjour, je suis SOPHIA.</h1>
      <p>Comment puis-je t'aider aujourd'hui ?</p>

      <div class="suggestions">
        <button data-prompt="Explique-moi un sujet scientifique.">
          📚 Apprendre quelque chose
        </button>
        <button data-prompt="Aide-moi à écrire un programme informatique.">
          💻 Programmer
        </button>
        <button data-prompt="Aide-moi à apprendre l'anglais.">
          🌍 Apprendre l'anglais
        </button>
        <button data-prompt="Aide-moi à trouver des idées créatives.">
          💡 Trouver des idées
        </button>
      </div>
    </section>

    <section id="messages" class="messages"></section>

    <div class="composer-area">
      <form id="chatForm" class="composer">
        <textarea id="messageInput"
          placeholder="Écris ton message à SOPHIA..."
          rows="1"></textarea>

        <button type="button" id="micBtn" title="Dictée vocale">🎙</button>
        <button type="submit" id="sendBtn" title="Envoyer">↑</button>
      </form>
      <p class="disclaimer">
        SOPHIA peut faire des erreurs. Vérifie les informations importantes.
      </p>
    </div>
  </main>

</div>

<script src="app.js"></script>
</body>
</html>
