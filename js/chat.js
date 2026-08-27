/* =====================================================
   PULO DA GATA — chat.js
   Lógica do Módulo de Chat Assíncrono (Visão Cliente)
   ===================================================== */

const ChatWidget = (() => {
  let isInit = false;
  let clientId = null;
  let isOpen = false;

  const getHtml = () => `
    <div class="chat-widget" id="chatWidget">
      <div class="chat-window" id="chatWindow">
        <div class="chat-window__header">
          <div class="chat-window__title">
            <svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            Atendimento
          </div>
          <button class="chat-window__close" id="chatCloseBtn">✕</button>
        </div>
        
        <div class="chat-window__body" id="chatBody">
          <!-- Mensagens renderizadas via JS -->
        </div>

        <div class="chat-window__footer">
          <form class="chat-form" id="chatForm">
            <input type="text" class="chat-input" id="chatInput" placeholder="Digite sua mensagem..." autocomplete="off" required>
            <button type="submit" class="chat-send" aria-label="Enviar">
              <svg viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
          </form>
        </div>

        <div class="chat-overlay hidden" id="chatOverlay">
          <p>Para conversar com a nossa equipe, por favor, faça o login na sua conta.</p>
          <a href="minha-conta.html" class="btn btn-gold-fill" style="padding:0.6rem 1.5rem">Fazer Login</a>
        </div>
      </div>

      <button class="chat-widget__btn" id="chatToggleBtn" aria-label="Abrir Chat">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
        </svg>
        <span class="chat-widget__badge" id="chatUnreadBadge">0</span>
      </button>
    </div>
  `;

  function renderMessages() {
    const body = document.getElementById('chatBody');
    if (!body || !clientId) return;

    const conv = DB.chat.getConversation(clientId);
    body.innerHTML = conv.messages.map(m => {
      const time = new Date(m.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      return `
        <div class="chat-bubble ${m.sender}">
          ${m.text.replace(/\n/g, '<br>')}
          <span class="chat-timestamp">${time}</span>
        </div>
      `;
    }).join('');

    body.scrollTop = body.scrollHeight;

    // Atualiza badge
    const badge = document.getElementById('chatUnreadBadge');
    if (conv.unreadClient && !isOpen) {
      badge.classList.add('visible');
      badge.textContent = '!';
    } else {
      badge.classList.remove('visible');
    }
  }

  function toggleChat() {
    isOpen = !isOpen;
    document.getElementById('chatWindow').classList.toggle('open', isOpen);
    
    if (isOpen && clientId) {
      DB.chat.markAsRead(clientId, 'client');
      renderMessages(); // para limpar a badge
    }
  }

  function init() {
    if (isInit) return;
    
    // Inject HTML
    const container = document.createElement('div');
    container.innerHTML = getHtml();
    document.body.appendChild(container.firstElementChild);

    // Setup Auth
    const logged = DB.crm.getLoggedClient();
    const overlay = document.getElementById('chatOverlay');
    
    if (logged) {
      clientId = logged.id;
      overlay.classList.add('hidden');
    } else {
      // Cria ID anônimo se a regra for permitir anônimos, 
      // MAS a instrução do plano (não respondida) foi seguir a recomendação de pedir login.
      // Então mostramos o overlay.
      overlay.classList.remove('hidden');
      document.getElementById('chatInput').disabled = true;
    }

    // Bind Events
    document.getElementById('chatToggleBtn').addEventListener('click', toggleChat);
    document.getElementById('chatCloseBtn').addEventListener('click', toggleChat);
    
    document.getElementById('chatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('chatInput');
      const text = input.value.trim();
      if (!text || !clientId) return;

      DB.chat.sendMessage(clientId, 'client', text);
      input.value = '';
    });

    // Escuta atualizações do DB
    window.addEventListener('chatUpdated', (e) => {
      if (e.detail.clientId === clientId || e.detail.sync) {
        if (isOpen && clientId) {
          DB.chat.markAsRead(clientId, 'client');
        }
        renderMessages();
      }
    });

    if (clientId) renderMessages();
    isInit = true;
  }

  return { init };
})();

// Auto-inicializa se o DOM já estiver carregado ou no evento DOMContentLoaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', ChatWidget.init);
} else {
  ChatWidget.init();
}
