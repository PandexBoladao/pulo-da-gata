/* =====================================================
   PULO DA GATA — catalog.js
   ===================================================== */

let COLLECTION_NAMES = {};
let COLLECTION_DESCS = {};

let activeCollection = 'todos';
let activeFamily     = 'todos';

function buildCollectionMaps() {
  DB.collections.all().forEach(c => {
    COLLECTION_NAMES[c.id] = c.name;
    COLLECTION_DESCS[c.id] = c.description || '';
  });
}

function initCatalogPage() {
  DB.init();
  buildCollectionMaps();

  document.getElementById('navbarMount').innerHTML = navbarHTML('catalogo');
  document.getElementById('footerMount').innerHTML = footerHTML();

  // Read URL params
  const params = new URLSearchParams(window.location.search);
  const col    = params.get('col');
  if (col && COLLECTION_NAMES[col]) {
    activeCollection = col;
    if (col === 'natal') {
      window.applyNatalTheme();
    }
  }

  initTabs();
  initFilters();
  updateHero();
  renderProducts();
}

// ── TABS ───────────────────────────────────────────────
function initTabs() {
  const tabs = document.querySelectorAll('.collection-tab');
  tabs.forEach(tab => {
    const col = tab.dataset.col;
    if (col === activeCollection) tab.classList.add('active');
    else tab.classList.remove('active');

    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeCollection = col;
      activeFamily = 'todos';
      document.querySelectorAll('.filter-chip').forEach(c => {
        c.classList.toggle('active', c.dataset.family === 'todos');
      });
      updateHero();
      renderProducts();
    });
  });
}

// ── FILTERS ────────────────────────────────────────────
function initFilters() {
  const chips = document.querySelectorAll('.filter-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeFamily = chip.dataset.family;
      renderProducts();
    });
  });
}

// ── UPDATE HERO ────────────────────────────────────────
function updateHero() {
  const labelEl = document.getElementById('heroLabel');
  const titleEl = document.getElementById('heroTitle');
  const descEl  = document.getElementById('heroDesc');

  if (activeCollection === 'todos') {
    if (labelEl) labelEl.textContent = 'Catálogo Completo';
    if (titleEl) titleEl.textContent = 'Todas as Coleções';
    if (descEl)  descEl.textContent  = 'Explore nossa curadoria completa de fragrâncias artesanais de luxo.';
  } else {
    if (labelEl) labelEl.textContent = 'Coleção';
    if (titleEl) titleEl.textContent = COLLECTION_NAMES[activeCollection];
    if (descEl)  descEl.textContent  = COLLECTION_DESCS[activeCollection];
  }

  // Update URL without reload
  const url = new URL(window.location.href);
  if (activeCollection === 'todos') url.searchParams.delete('col');
  else url.searchParams.set('col', activeCollection);
  history.replaceState(null, '', url);
}

// ── RENDER PRODUCTS ────────────────────────────────────
function renderProducts() {
  const grid = document.getElementById('productGrid');
  const empty = document.getElementById('emptyState');
  if (!grid) return;

  // Usa só produtos ativos
  let products = activeCollection === 'todos'
    ? DB.products.active()
    : DB.products.byCollection(activeCollection);

  if (activeFamily !== 'todos') {
    products = products.filter(p => p.olfactiveFamily === activeFamily);
  }

  if (!products.length) {
    grid.innerHTML = '';
    if (empty) empty.style.display = 'block';
    return;
  }

  if (empty) empty.style.display = 'none';

  grid.innerHTML = products.map((p, i) => {
    const imgSrc = p.image || `assets/images/${p.id}.jpg`;
    const col    = COLLECTION_NAMES[p.collectionId] || '';
    const dp     = window.getDisplayPrice(p);
    return `
      <div class="product-card" style="animation-delay:${i * 0.06}s"
           onclick="window.location.href='produto.html?id=${p.id}'">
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
            <span class="product-card__price">
              ${dp.hasDiscount ? `<span style="text-decoration:line-through;color:var(--text-muted);font-size:0.7em;display:block;">${fmt.currency(dp.original)}</span>` : ''}
              ${fmt.currency(dp.finalPrice)}
            </span>
            <button class="product-card__btn"
              onclick="event.stopPropagation(); window.location.href='produto.html?id=${p.id}'">
              Ver Detalhes
            </button>
          </div>
        </div>
      </div>`;
  }).join('');
}

document.addEventListener('DOMContentLoaded', initCatalogPage);
