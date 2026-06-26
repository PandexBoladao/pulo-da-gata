/* =====================================================
   PULO DA GATA — home.js
   ===================================================== */

const COLLECTION_NAMES = {
  classica:      'Clássica',
  lembrancinhas: 'Lembrancinhas',
  potes:         'Potes',
  natal:         'Natal',
};

const COLLECTION_DESCS = {
  classica:      'Elegância atemporal em cada chama',
  lembrancinhas: 'Pequenas obras de arte para presentear',
  potes:         'O maior formato, a maior experiência',
  natal:         'A magia da época mais especial do ano',
};

// Cores de gradiente fallback por coleção
const COLLECTION_GRADIENTS = {
  classica:      'linear-gradient(135deg, #1a1000 0%, #0d0900 100%)',
  lembrancinhas: 'linear-gradient(135deg, #0d1a10 0%, #080d09 100%)',
  potes:         'linear-gradient(135deg, #1a0d00 0%, #0d0800 100%)',
  natal:         'linear-gradient(135deg, #0d1a0a 0%, #07100a 100%)',
};

function initPage() {
  // Reset seed para garantir imagens atualizadas
  DB.resetSeed();

  // Inject navbar and footer
  document.getElementById('navbarMount').innerHTML = navbarHTML('home');
  document.getElementById('footerMount').innerHTML = footerHTML();

  applyMediaImages();
  renderCollections();
  renderFeatured();
  initParticles();
  updateStoryText();
  
  // Inicia animações para elementos criados dinamicamente
  initReveal();
}

// ── APPLY MEDIA MANAGER IMAGES ───────────────────────
// Sobrescreve imagens de fundo com o que foi enviado pelo admin
function applyMediaImages() {
  const heroBg   = DB.media.get('hero_bg');
  const storyBg  = DB.media.get('story_bg');
  const newsrBg  = DB.media.get('newsletter_bg');

  if (heroBg) {
    const hero = document.querySelector('.hero__bg');
    if (hero) hero.style.backgroundImage = `linear-gradient(to bottom, rgba(8,8,8,0) 0%, rgba(8,8,8,0.95) 100%), url('${heroBg}')`;
  }
  if (storyBg) {
    const img = document.querySelector('.story__image img');
    if (img) img.src = storyBg;
  }
  if (newsrBg) {
    const img = document.querySelector('.newsletter__image img');
    if (img) img.src = newsrBg;
  }
}

// ── COLLECTIONS ──────────────────────────────────
function renderCollections() {
  const grid = document.getElementById('collectionsGrid');
  if (!grid) return;

  const collections = DB.collections.active();

  grid.innerHTML = collections.map(col => `
    <a href="catalogo.html?col=${col.id}" class="collection-card reveal">
      <img src="${col.image || ''}" alt="${col.name}"
        onerror="this.parentElement.style.background='${COLLECTION_GRADIENTS[col.id] || '#111'}'; this.style.display='none'">
      <div class="collection-card__overlay"></div>
      <div class="collection-card__content">
        <h3 class="collection-card__name">${col.name}</h3>
        <p class="collection-card__count">${col.description}</p>
      </div>
    </a>`).join('');
}

// ── FEATURED PRODUCTS ──────────────────────────────────
function renderFeatured() {
  const grid = document.getElementById('featuredGrid');
  if (!grid) return;

  const featured = DB.products.featured().slice(0, 3);

  if (!featured.length) {
    grid.innerHTML = '<p class="t-body" style="grid-column:1/-1;text-align:center;padding:3rem 0">Produtos em breve...</p>';
    return;
  }

  grid.innerHTML = featured.map(p => productCardHTML(p)).join('');
}

// ── PRODUCT CARD ───────────────────────────────────────
function productCardHTML(p) {
  const imgSrc = p.image || `assets/images/${p.id}.jpg`;
  const col    = COLLECTION_NAMES[p.collectionId] || '';
  return `
    <div class="product-card reveal" onclick="window.location.href='produto.html?id=${p.id}'">
      <div class="product-card__image">
        <img src="${imgSrc}" alt="${p.name}"
          onerror="this.parentElement.style.background='#111'; this.style.display='none'">
        <div class="product-card__overlay"></div>
        <span class="product-card__badge">${col}</span>
      </div>
      <div class="product-card__body">
        <p class="product-card__family">${p.olfactiveFamily}</p>
        <h3 class="product-card__name">${p.name}</h3>
        <p class="product-card__notes">${p.notes}</p>
        <div class="product-card__footer">
          <span class="product-card__price">${fmt.currency(p.price)}</span>
          <button class="product-card__btn" onclick="event.stopPropagation(); window.location.href='produto.html?id=${p.id}'">
            Ver Detalhes
          </button>
        </div>
      </div>
    </div>`;
}

// ── PARTICLES ──────────────────────────────────────────
function initParticles() {
  const container = document.getElementById('heroParticles');
  if (!container) return;

  for (let i = 0; i < 18; i++) {
    const el = document.createElement('span');
    el.className = 'hero__particle';
    el.style.cssText = `
      left: ${Math.random() * 100}%;
      top: ${20 + Math.random() * 70}%;
      width: ${Math.random() < 0.3 ? 2 : 1}px;
      height: ${Math.random() < 0.3 ? 2 : 1}px;
      --dur: ${4 + Math.random() * 6}s;
      animation-delay: ${Math.random() * 6}s;
    `;
    container.appendChild(el);
  }
}

// ── STORY TEXT ─────────────────────────────────────────
function updateStoryText() {
  const co = DB.company.get();
  const storyEl = document.getElementById('storyText');
  if (storyEl && co.story) storyEl.textContent = co.story;
}

// ── NEWSLETTER ─────────────────────────────────────────
function handleNewsletter(e) {
  e.preventDefault();
  showToast('Inscrição realizada! Em breve você receberá nossas novidades.');
  e.target.reset();
}

// ── INIT ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', initPage);
