/* =====================================================
   PULO DA GATA — main.js
   Utilitários globais, navbar, cart sidebar, toast
   ===================================================== */

// ── FORMATAÇÃO ────────────────────────────────────────
const fmt = {
  currency: (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val),
  date: (d = new Date()) => d.toLocaleDateString('pt-BR'),
};

// ── PREÇO COM DESCONTO (CRM) ──────────────────────────
window.getDisplayPrice = (product) => {
  const client = DB.crm.getLoggedClient();
  let discountPercent = client ? DB.crm.getDiscountForNivel(client.nivel) : 0;
  let finalPrice = product.price * (1 - discountPercent);
  return {
    original: product.price,
    discountPercent,
    finalPrice,
    hasDiscount: discountPercent > 0,
    nivelName: client ? (client.nivel === 'nivel1' ? 'Nível 1' : client.nivel === 'nivel2' ? 'Nível 2' : client.nivel === 'nivel3' ? 'Nível 3' : '') : ''
  };
};

// ── NAVBAR ────────────────────────────────────────────
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  // Scroll effect
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  // Active link
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar__menu a').forEach(a => {
    const href = a.getAttribute('href');
    if (href && (href === path || (path === '' && href === 'index.html'))) {
      a.classList.add('active');
    }
  });

  // Mobile menu
  const hamburger = document.querySelector('.navbar__hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const overlay    = document.querySelector('.mobile-menu__overlay');
  const closeBtn   = document.querySelector('.mobile-menu__close');

  const openMenu  = () => { mobileMenu?.classList.add('open'); overlay?.classList.add('open'); document.body.style.overflow = 'hidden'; };
  const closeMenu = () => { mobileMenu?.classList.remove('open'); overlay?.classList.remove('open'); document.body.style.overflow = ''; };

  hamburger?.addEventListener('click', openMenu);
  closeBtn?.addEventListener('click', closeMenu);
  overlay?.addEventListener('click', closeMenu);

  // Client Selector (Modo Cliente)
  const clientMenu = document.getElementById('clientSelectorMenu');
  // Atualiza o menu de usuário com base no estado do login
  const userBtn = document.getElementById('userBtn');
  if (userBtn) {
    const logged = DB.crm.getLoggedClient();
    if (logged) {
      userBtn.innerHTML = `<svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
      userBtn.setAttribute('title', `Minha Conta (${logged.name})`);
    } else {
      userBtn.innerHTML = `<svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
      userBtn.setAttribute('title', 'Entrar');
    }
  }
}

// ── CART SIDEBAR ──────────────────────────────────────
function initCartSidebar() {
  const sidebar  = document.querySelector('.cart-sidebar');
  const overlay  = document.querySelector('.cart-sidebar__overlay');
  const closeBtn = document.querySelector('.cart-sidebar__close');
  const cartBtn  = document.querySelector('#cartBtn');
  const badge    = document.querySelector('.cart-badge');

  if (!sidebar) return;

  const openCart  = () => { sidebar.classList.add('open'); overlay?.classList.add('open'); document.body.style.overflow = 'hidden'; renderCart(); };
  const closeCart = () => { sidebar.classList.remove('open'); overlay?.classList.remove('open'); document.body.style.overflow = ''; };

  cartBtn?.addEventListener('click', openCart);
  closeBtn?.addEventListener('click', closeCart);
  overlay?.addEventListener('click', closeCart);

  // Update badge
  const updateBadge = () => {
    const count = DB.cart.count();
    if (badge) {
      badge.textContent = count;
      badge.classList.toggle('visible', count > 0);
    }
  };

  window.addEventListener('cartUpdated', () => {
    updateBadge();
    if (sidebar.classList.contains('open')) renderCart();
  });

  updateBadge();
}

// ── RENDER CART ───────────────────────────────────────
function renderCart() {
  const body  = document.querySelector('.cart-sidebar__body');
  const total = document.querySelector('.cart-total__value');
  if (!body) return;

  const items = DB.cart.items();

  if (items.length === 0) {
    body.innerHTML = `
      <div class="cart-sidebar__empty">
        <svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
        <p class="t-body">Seu orçamento está vazio</p>
        <p class="t-caption" style="margin-top:.5rem">Explore nossas coleções</p>
      </div>`;
    if (total) total.textContent = 'R$ 0,00';
    return;
  }

  const COLLECTION_NAMES = { classica: 'Clássica', lembrancinhas: 'Lembrancinhas', potes: 'Potes', natal: 'Natal' };

  body.innerHTML = items.map(item => {
    const p = DB.products.byId(item.productId);
    if (!p) return '';
    const dp = window.getDisplayPrice(p);
    const imgSrc = p.image || `assets/images/placeholder.jpg`;
    return `
      <div class="cart-item" data-id="${p.id}">
        <img class="cart-item__img" src="${imgSrc}" alt="${p.name}" onerror="this.src='assets/images/placeholder.jpg'">
        <div class="cart-item__info">
          <p class="cart-item__collection">${COLLECTION_NAMES[p.collectionId] || ''}</p>
          <p class="cart-item__name">${p.name}</p>
          <div class="cart-item__qty">
            <button onclick="DB.cart.updateQty('${p.id}', ${item.quantity - 1})">−</button>
            <span>${item.quantity}</span>
            <button onclick="DB.cart.updateQty('${p.id}', ${item.quantity + 1})">+</button>
          </div>
          <p class="cart-item__remove" onclick="DB.cart.remove('${p.id}')">Remover</p>
        </div>
        <p class="cart-item__price">
          ${dp.hasDiscount ? `<span style="text-decoration:line-through;color:var(--text-muted);font-size:0.8em;display:block;">${fmt.currency(dp.original * item.quantity)}</span>` : ''}
          ${fmt.currency(dp.finalPrice * item.quantity)}
        </p>
      </div>`;
  }).join('');

  // Upsell Inteligente
  const hasMatches = items.some(i => i.productId === 'a001');
  const hasTrimmer = items.some(i => i.productId === 'a002');
  
  if (!hasMatches || !hasTrimmer) {
    let upsellHTML = `<div class="cart-upsell">
      <p class="cart-upsell__title">Complete seu Ritual</p>
      <div class="cart-upsell__list">`;
      
    if (!hasMatches) {
      const match = DB.products.byId('a001');
      if (match) {
        upsellHTML += `
          <div class="cart-upsell__item">
            <div class="cart-upsell__info">
              <span>${match.name}</span>
              <span class="cart-upsell__price">+ ${fmt.currency(match.price)}</span>
            </div>
            <button onclick="DB.cart.add('a001')" class="cart-upsell__add">Adicionar</button>
          </div>`;
      }
    }
    
    if (!hasTrimmer) {
      const trimmer = DB.products.byId('a002');
      if (trimmer) {
        upsellHTML += `
          <div class="cart-upsell__item">
            <div class="cart-upsell__info">
              <span>${trimmer.name}</span>
              <span class="cart-upsell__price">+ ${fmt.currency(trimmer.price)}</span>
            </div>
            <button onclick="DB.cart.add('a002')" class="cart-upsell__add">Adicionar</button>
          </div>`;
      }
    }
    
    upsellHTML += `</div></div>`;
    body.innerHTML += upsellHTML;
  }

  if (total) total.textContent = fmt.currency(DB.cart.total());
}

// ── TOAST ─────────────────────────────────────────────
function showToast(msg, duration = 2800) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast__icon">✦</span><span class="toast__msg"></span>`;
    document.body.appendChild(toast);
  }
  toast.querySelector('.toast__msg').textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), duration);
}

// ── WHATSAPP (REMOVED) ──────────────────────────────

// ── REVEAL ON SCROLL ──────────────────────────────────
function initReveal() {
  const els = document.querySelectorAll('.reveal:not(.observing)');
  if (!els.length) return;
  const observer = new IntersectionObserver((entries) => {
    let delayIndex = 0;
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.style.transitionDelay = `${delayIndex * 0.08}s`;
        e.target.classList.add('visible');
        observer.unobserve(e.target);
        delayIndex++;
      }
    });
  }, { threshold: 0.1 });
  els.forEach(el => {
    el.classList.add('observing');
    observer.observe(el);
  });
}

// ── IMAGE PLACEHOLDER ─────────────────────────────────
function createPlaceholder() {
  // Create a simple SVG placeholder canvas for missing product images
  const canvas = document.createElement('canvas');
  canvas.width = 400; canvas.height = 530;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#111111';
  ctx.fillRect(0, 0, 400, 530);
  ctx.fillStyle = 'rgba(200,146,42,0.1)';
  ctx.fillRect(0, 0, 400, 530);
  ctx.strokeStyle = 'rgba(200,146,42,0.2)';
  ctx.lineWidth = 1;
  ctx.strokeRect(20, 20, 360, 490);
  ctx.fillStyle = 'rgba(200,146,42,0.4)';
  ctx.font = '14px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PULO DA GATA', 200, 265);
  return canvas.toDataURL();
}

// ── NAVBAR HTML (template) ────────────────────────────
function navbarHTML(activePage = '') {
  return `
<nav class="navbar" id="navbar">
  <div class="navbar__inner">
    <a href="index.html" class="navbar__logo">
      <img src="assets/logo/logo_transparente.png" alt="Pulo da Gata" onerror="this.style.display='none'">
    </a>
    <div class="navbar__menu">
      <a href="index.html" ${activePage==='home'?'class="active"':''}>Home</a>
      <div class="navbar__dropdown">
        <a href="catalogo.html" ${activePage==='catalogo'?'class="active"':''}>Catálogo ▾</a>
        <div class="navbar__dropdown-menu">
          <a href="catalogo.html?col=classica">Clássica</a>
          <a href="catalogo.html?col=lembrancinhas">Lembrancinhas</a>
          <a href="catalogo.html?col=potes">Potes</a>
          <a href="catalogo.html?col=natal">Natal</a>
        </div>
      </div>
      <a href="index.html#historia" ${activePage==='historia'?'class="active"':''}>Nossa História</a>
      <a href="contato.html" ${activePage==='contato'?'class="active"':''}>Contato</a>
    </div>
    <div class="navbar__actions">
      <a href="minha-conta.html" class="navbar__btn" id="userBtn" aria-label="Minha Conta">
        <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
      </a>
      <button class="navbar__btn" id="cartBtn" aria-label="Carrinho">
        <svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
        <span class="cart-badge" id="cartBadge">0</span>
      </button>
      <button class="navbar__hamburger" id="hamburger" aria-label="Menu">
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>
</nav>

<!-- Mobile Menu -->
<div class="mobile-menu" id="mobileMenu">
  <button class="mobile-menu__close" id="mobileClose">✕</button>
  <a href="index.html">Home</a>
  <a href="catalogo.html?col=classica">Clássica</a>
  <a href="catalogo.html?col=lembrancinhas">Lembrancinhas</a>
  <a href="catalogo.html?col=potes">Potes</a>
  <a href="catalogo.html?col=natal">Natal</a>
  <a href="index.html#historia">Nossa História</a>
  <a href="contato.html">Contato</a>
</div>
<div class="mobile-menu__overlay" id="mobileOverlay"></div>

<!-- Cart Sidebar -->
<div class="cart-sidebar" id="cartSidebar">
  <div class="cart-sidebar__header">
    <h2 class="cart-sidebar__title">Seu Orçamento</h2>
    <button class="cart-sidebar__close" id="cartClose">✕</button>
  </div>
  <div class="cart-sidebar__body" id="cartBody"></div>
  <div class="cart-sidebar__footer">
    <div class="cart-total">
      <span class="cart-total__label">Total Estimado</span>
      <span class="cart-total__value" id="cartTotal">R$ 0,00</span>
    </div>
    <button class="btn btn-gold-fill" style="width:100%;justify-content:center;" onclick="PDFGen.generate()">
      Gerar Orçamento PDF
    </button>
    <button class="btn btn-ghost" style="width:100%;justify-content:center;margin-top:.5rem;" onclick="DB.cart.clear()">
      Limpar Orçamento
    </button>
  </div>
</div>
<div class="cart-sidebar__overlay" id="cartOverlay"></div>
`;
}

// ── THEME HELPER ──────────────────────────────────────
window.applyNatalTheme = function() {
  const logoImg = document.querySelector('.navbar__logo img');
  if (logoImg) {
    logoImg.src = 'assets/logo/logo_natal.png';
  }
}

// ── FOOTER HTML (template) ────────────────────────────
function footerHTML() {
  const co = DB.company.get();
  return `
<footer class="footer">
  <div class="container">
    <div class="footer__grid">
      <div class="footer__brand">
        <img src="assets/logo/logo_transparente.png" alt="Pulo da Gata" onerror="this.style.display='none'">
        <p>${co.tagline}</p>
        <div class="footer__social">
          <a href="#" aria-label="Instagram">
            <svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
          </a>
          <a href="#" aria-label="WhatsApp">
            <svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>
          </a>
        </div>
      </div>
      <div class="footer__col">
        <h4>Coleções</h4>
        <a href="catalogo.html?col=classica">Clássica</a>
        <a href="catalogo.html?col=lembrancinhas">Lembrancinhas</a>
        <a href="catalogo.html?col=potes">Potes</a>
        <a href="catalogo.html?col=natal">Natal</a>
      </div>
      <div class="footer__col">
        <h4>Empresa</h4>
        <a href="index.html#historia">Nossa História</a>
        <a href="contato.html">Contato</a>
        <a href="contato.html">Atendimento</a>
      </div>
      <div class="footer__col">
        <h4>Contato</h4>
        <a href="mailto:${co.email}">${co.email}</a>
        <a href="tel:${co.phone}">${co.phone}</a>
        <a href="#">${co.instagram}</a>
      </div>
    </div>
    <div class="footer__bottom">
      <p>© ${new Date().getFullYear()} ${co.name}. Todos os direitos reservados.</p>
      <div class="footer__bottom-links">
        <a href="#">Privacidade</a>
        <a href="#">Termos</a>
      </div>
    </div>
  </div>
</footer>`;
}

// ── INIT ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  DB.init();

  // Injeta navbar e footer nos pontos de montagem, se ainda estiverem vazios
  // (algumas páginas como contato.html injetam com parâmetros próprios)
  const navMount = document.getElementById('navbarMount');
  if (navMount && !navMount.innerHTML.trim()) {
    navMount.innerHTML = navbarHTML();
  }

  const footMount = document.getElementById('footerMount');
  if (footMount && !footMount.innerHTML.trim()) {
    footMount.innerHTML = footerHTML();
  }

  initNavbar();
  initCartSidebar();

  initReveal();
});
