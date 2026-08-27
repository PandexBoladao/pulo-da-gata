/* =====================================================
   PULO DA GATA — produto.js
   ===================================================== */

const COLLECTION_NAMES = {
  classica:      'Clássica',
  lembrancinhas: 'Lembrancinhas',
  potes:         'Potes',
  natal:         'Natal',
};

function initProductPage() {
  document.getElementById('navbarMount').innerHTML = navbarHTML('catalogo');
  document.getElementById('footerMount').innerHTML = footerHTML();

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  if (!id) { window.location.href = 'catalogo.html'; return; }

  const product = DB.products.byId(id);
  if (!product) { window.location.href = 'catalogo.html'; return; }

  document.title = `${product.name} — Pulo da Gata`;
  
  if (product.collectionId === 'natal') {
    window.applyNatalTheme();
  }

  renderHero(product);
  renderSpecs(product);
  renderPyramid(product);
  renderReviews(product);
  renderRelated(product);
}

// ── HERO ───────────────────────────────────────────────
function renderHero(p) {
  const left  = document.getElementById('produtoLeft');
  const right = document.getElementById('produtoRight');
  const col   = COLLECTION_NAMES[p.collectionId] || '';
  const imgSrc = p.image || `assets/images/${p.id}.jpg`;
  const dp = window.getDisplayPrice(p);

  left.innerHTML = `
    <div class="animate-fade-up">
      <button class="btn-back" onclick="history.back()">← Voltar</button>
      <div class="produto-collection-badge" style="margin-top:1.5rem;">
        <a href="catalogo.html?col=${p.collectionId}">${col}</a>
        <span>/</span>
        <span style="color:var(--text-muted)">${p.name}</span>
      </div>
      <h1 class="produto-name">${p.name}</h1>
      <p class="produto-desc">${p.description}</p>

      <div class="produto-specs-inline">
        <div class="produto-spec-row">
          <span class="produto-spec-row__label">Notas</span>
          <span class="produto-spec-row__value">${p.notes}</span>
        </div>
        <div class="produto-spec-row">
          <span class="produto-spec-row__label">Burn Time</span>
          <span class="produto-spec-row__value">${p.burnTime}</span>
        </div>
        <div class="produto-spec-row">
          <span class="produto-spec-row__label">Recipiente</span>
          <span class="produto-spec-row__value">${p.vessel}</span>
        </div>
      </div>

      <p class="produto-price" style="display:flex;align-items:center;gap:1rem;">
        ${dp.hasDiscount ? `<span style="text-decoration:line-through;color:var(--text-muted);font-size:0.6em;">${fmt.currency(dp.original)}</span><span class="badge margin-good" style="font-size:0.5em;padding:0.2rem 0.6rem;">${dp.nivelName} (-${dp.discountPercent*100}%)</span>` : ''}
        ${fmt.currency(dp.finalPrice)}
      </p>

      <div class="produto-actions">
        <button class="btn-add-cart" id="addToCartBtn" onclick="addToCartFromPage('${p.id}')">
          <svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
          Adicionar ao Orçamento — ${fmt.currency(dp.finalPrice)}
        </button>
      </div>
    </div>`;

  // Image right
  right.innerHTML = `
    <img class="produto-hero__img" src="${imgSrc}" alt="${p.name}"
      onerror="this.outerHTML='<div class=produto-hero__img-placeholder>🕯️</div>'">`;

  // Quote section
  const quoteSection = document.getElementById('produtoQuote');
  if (quoteSection) {
    quoteSection.style.display = 'block';
    const quoteImg  = document.getElementById('produtoQuoteImg');
    const quoteText = document.getElementById('produtoQuoteText');
    const quoteBody = document.getElementById('produtoQuoteBody');
    const tags      = document.getElementById('produtoTags');

    if (quoteImg)  { quoteImg.src = imgSrc; quoteImg.alt = p.name; }
    if (quoteText) quoteText.textContent = `"${p.description}"`;
    if (quoteBody) quoteBody.textContent = `A fragrância ${p.name} foi criada para transportar você a um lugar único — onde cada nota olfativa conta uma história e cada momento se torna memória.`;
    if (tags) {
      tags.innerHTML = p.notes.split(',').slice(0, 4).map(n =>
        `<span class="produto-tag">${n.trim()}</span>`
      ).join('');
    }
  }
}

// ── SPECS ──────────────────────────────────────────────
function renderSpecs(p) {
  const el = document.getElementById('produtoSpecs');
  if (!el) return;

  const specs = [
    ['Família Olfativa', p.olfactiveFamily],
    ['Notas', p.notes],
    ['Tempo de Queima', p.burnTime],
    ['Recipiente', p.vessel],
    ['Peso', p.weight || '—'],
    ['Coleção', COLLECTION_NAMES[p.collectionId] || '—'],
    ['Origem', 'Feito à Mão no Brasil'],
  ];

  el.innerHTML = specs.map(([k, v]) => `
    <div class="produto-specs__row">
      <span class="produto-specs__key">${k}</span>
      <span class="produto-specs__val">${v}</span>
    </div>`).join('');
}

// ── PYRAMID ────────────────────────────────────────────
function renderPyramid(p) {
  const section = document.getElementById('produtoPyramid');
  if (!section) return;

  if (p.topNotes && p.middleNotes && p.baseNotes && p.topNotes !== '-') {
    section.style.display = 'block';
    document.getElementById('topNotesText').textContent = p.topNotes;
    document.getElementById('middleNotesText').textContent = p.middleNotes;
    document.getElementById('baseNotesText').textContent = p.baseNotes;
  } else {
    section.style.display = 'none';
  }
}

// ── REVIEWS ────────────────────────────────────────────
function renderReviews(p) {
  const grid = document.getElementById('reviewsGrid');
  if (!grid) return;
  
  if (p.collectionId === 'acessorios') {
    document.getElementById('produtoReviews').style.display = 'none';
    return;
  }

  // Dados fictícios simulando avaliações baseadas no produto
  const reviews = [
    {
      author: 'Camila Silva',
      city: 'São Paulo, SP',
      text: `A ${p.name} superou todas as minhas expectativas. O perfume exala pela casa toda mesmo apagada. Impressionante o cuidado com a embalagem!`,
      img: 'assets/images/placeholder.jpg'
    },
    {
      author: 'Juliana Costa',
      city: 'Rio de Janeiro, RJ',
      text: 'Experiência de luxo do início ao fim. Comprei para presentear e acabei ficando para mim. Queima super limpa e as notas de fundo são deliciosas.',
      img: 'assets/images/placeholder.jpg'
    }
  ];

  grid.innerHTML = reviews.map(r => `
    <div class="review-card reveal">
      <img src="${r.img}" alt="Review ${r.author}" class="review-image">
      <div class="review-stars">★★★★★</div>
      <p class="review-text">"${r.text}"</p>
      <div class="review-author">
        ${r.author}
        <span>${r.city}</span>
      </div>
    </div>
  `).join('');
}

// ── RELATED ────────────────────────────────────────────
function renderRelated(p) {
  const grid = document.getElementById('relatedGrid');
  if (!grid) return;

  const related = DB.products.all()
    .filter(x => x.id !== p.id && (x.collectionId === p.collectionId || x.olfactiveFamily === p.olfactiveFamily))
    .slice(0, 3);

  if (!related.length) { grid.parentElement.parentElement.style.display = 'none'; return; }

  grid.innerHTML = related.map(rp => {
    const imgSrc = rp.image || `assets/images/${rp.id}.jpg`;
    const col = COLLECTION_NAMES[rp.collectionId] || '';
    const dp = window.getDisplayPrice(rp);
    return `
      <div class="product-card reveal" onclick="window.location.href='produto.html?id=${rp.id}'">
        <div class="product-card__image">
          <img src="${imgSrc}" alt="${rp.name}"
            onerror="this.parentElement.style.background='#111'; this.style.display='none'">
          <div class="product-card__overlay"></div>
          <span class="product-card__badge">${col}</span>
        </div>
        <div class="product-card__body">
          <p class="product-card__family">${rp.olfactiveFamily}</p>
          <h3 class="product-card__name">${rp.name}</h3>
          <p class="product-card__notes">${rp.notes}</p>
          <div class="product-card__footer">
            <span class="product-card__price">
              ${dp.hasDiscount ? `<span style="text-decoration:line-through;color:var(--text-muted);font-size:0.7em;display:block;">${fmt.currency(dp.original)}</span>` : ''}
              ${fmt.currency(dp.finalPrice)}
            </span>
            <button class="product-card__btn">Ver Detalhes</button>
          </div>
        </div>
      </div>`;
  }).join('');
}

// ── ADD TO CART ────────────────────────────────────────
function addToCartFromPage(productId) {
  DB.cart.add(productId);
  showToast('Adicionado ao orçamento!');

  // Abrir o carrinho automaticamente
  const sidebar = document.querySelector('.cart-sidebar');
  const overlay = document.querySelector('.cart-sidebar__overlay');
  if (sidebar) {
    sidebar.classList.add('open');
    if (overlay) overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    // renderCart já foi chamado pelo evento cartUpdated se o sidebar estivesse aberto,
    // mas como acabamos de abrir, chamamos manualmente para garantir.
    if (typeof renderCart === 'function') renderCart();
  }

  const btn = document.getElementById('addToCartBtn');
  if (btn) {
    btn.textContent = '✓ Adicionado!';
    btn.style.background = 'var(--gold-light)';
    setTimeout(() => {
      const p = DB.products.byId(productId);
      const dp = p ? window.getDisplayPrice(p) : null;
      btn.innerHTML = `<svg viewBox="0 0 24 24" style="width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.5"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg> Adicionar ao Orçamento — ${fmt.currency(dp?.finalPrice || 0)}`;
      btn.style.background = 'var(--gold)';
    }, 2000);
  }
}

document.addEventListener('DOMContentLoaded', initProductPage);
