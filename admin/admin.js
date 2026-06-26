/* =====================================================
   PULO DA GATA — admin.js
   Dashboard: Produtos, Coleções, Mídia, Fornecedores,
   Materiais, Financeiro, Empresa
   ===================================================== */

const fmt = {
  currency: v => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0),
};

// ── AUTH ────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  DB.init();
  if (!DB.admin.isLoggedIn()) { window.location.href = 'login.html'; return; }
  initTabs();
  renderProducts();
  loadEmpresaForm();
});

// ── TABS ────────────────────────────────────────────────
function initTabs() {
  const items = document.querySelectorAll('.admin-nav__item');
  items.forEach(item => {
    item.addEventListener('click', () => {
      items.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      const tab = item.dataset.tab;
      document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
      document.getElementById(`tab-${tab}`).classList.add('active');
      if (tab === 'produtos')     renderProducts();
      if (tab === 'colecoes')     renderCollections();
      if (tab === 'midia')        renderMedia();
      if (tab === 'fornecedores') renderSuppliers();
      if (tab === 'materiais')    renderMaterials();
      if (tab === 'financeiro')   renderFinanceiro();
      if (tab === 'empresa')      loadEmpresaForm();
    });
  });
}

function handleLogout() { DB.admin.logout(); window.location.href = 'login.html'; }

// ── MODAL ───────────────────────────────────────────────
function openModal(html) {
  document.getElementById('modalContent').innerHTML = html;
  document.getElementById('adminModal').classList.add('open');
  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  document.getElementById('adminModal').classList.remove('open');
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

// ── TOAST ───────────────────────────────────────────────
function toast(msg) {
  let el = document.querySelector('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<span class="toast__icon">✦</span><span class="toast__msg"></span>';
    document.body.appendChild(el);
  }
  el.querySelector('.toast__msg').textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2600);
}

// ── HELPER: Upload de imagem genérico ───────────────────
function readImageFile(inputEl, onLoad) {
  const file = inputEl.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => onLoad(e.target.result);
  reader.readAsDataURL(file);
}

// ══════════════════════════════════════════════════════════
// PRODUTOS
// ══════════════════════════════════════════════════════════

function collectionSelectOptions(selected = '') {
  return DB.collections.all()
    .map(c => `<option value="${c.id}" ${selected === c.id ? 'selected' : ''}>${c.name}</option>`)
    .join('');
}

function renderProducts() {
  const body = document.getElementById('produtosTableBody');
  if (!body) return;
  const products = DB.products.all();

  if (!products.length) {
    body.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:2rem;color:var(--text-faint)">Nenhum produto cadastrado</td></tr>';
    return;
  }

  body.innerHTML = products.map(p => {
    const cost   = DB.financial.costs.totalForProduct(p.id);
    const margin = DB.financial.costs.marginForProduct(p.id);
    const mClass = margin === null ? '' : margin > 50 ? 'margin-good' : margin > 30 ? 'margin-warn' : 'margin-bad';
    const col    = DB.collections.byId(p.collectionId);
    const isActive = p.active !== false;
    return `
      <tr style="${!isActive ? 'opacity:.45;' : ''}">
        <td>
          <div style="display:flex;align-items:center;gap:.7rem;">
            ${p.image ? `<img src="${p.image}" style="width:36px;height:36px;object-fit:cover;border:1px solid var(--divider);">` : '<div style="width:36px;height:36px;background:var(--bg-elevated);border:1px solid var(--divider);"></div>'}
            <span class="product-name">${p.name}</span>
          </div>
        </td>
        <td><span class="badge">${col?.name || p.collectionId}</span></td>
        <td>${p.olfactiveFamily}</td>
        <td>${fmt.currency(p.price)}</td>
        <td>${cost > 0 ? fmt.currency(cost) : '—'}</td>
        <td class="${mClass}">${margin !== null ? margin + '%' : '—'}</td>
        <td>
          <label class="toggle">
            <input type="checkbox" ${p.featured ? 'checked' : ''}
              onchange="toggleFeatured('${p.id}', this.checked)">
            <span class="toggle-slider"></span>
          </label>
        </td>
        <td>
          <label class="toggle">
            <input type="checkbox" ${isActive ? 'checked' : ''}
              onchange="toggleProductActive('${p.id}', this.checked)">
            <span class="toggle-slider"></span>
          </label>
        </td>
        <td>
          <div class="admin-actions">
            <button class="admin-btn admin-btn-edit" onclick="openProductModal('${p.id}')">Editar</button>
            <button class="admin-btn admin-btn-del"  onclick="deleteProduct('${p.id}')">Excluir</button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

function toggleFeatured(id, val) {
  const p = DB.products.byId(id);
  if (p) { p.featured = val; DB.products.save(p); }
}

function toggleProductActive(id, val) {
  const p = DB.products.byId(id);
  if (p) { p.active = val; DB.products.save(p); renderProducts(); }
}

function deleteProduct(id) {
  if (!confirm('Tem certeza? Esta ação não pode ser desfeita.')) return;
  DB.products.remove(id); renderProducts(); toast('Produto excluído.');
}

function openProductModal(id = null) {
  const p = id ? DB.products.byId(id) : null;
  const title = p ? 'Editar Produto' : 'Novo Produto';

  openModal(`
    <h2 class="admin-modal__title">${title}</h2>
    <form onsubmit="saveProduct(event, '${id || ''}')">
      <div class="admin-form-grid">
        <div class="form-group">
          <label class="form-label">Nome *</label>
          <input type="text" class="admin-input" id="pNome" value="${p?.name || ''}" required>
        </div>
        <div class="form-group">
          <label class="form-label">Coleção *</label>
          <select class="admin-input admin-select" id="pColecao" required>
            <option value="">Selecione...</option>
            ${collectionSelectOptions(p?.collectionId)}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Preço (R$) *</label>
          <input type="number" class="admin-input" id="pPreco" step="0.01" value="${p?.price || ''}" required>
        </div>
        <div class="form-group">
          <label class="form-label">Família Olfativa</label>
          <select class="admin-input admin-select" id="pFamilia">
            ${['citrico','floral','amadeirado','oriental','couro'].map(f =>
              `<option value="${f}" ${p?.olfactiveFamily===f?'selected':''}>${f}</option>`
            ).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Notas Olfativas</label>
          <input type="text" class="admin-input" id="pNotas" value="${p?.notes || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">Tempo de Queima</label>
          <input type="text" class="admin-input" id="pBurnTime" value="${p?.burnTime || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">Recipiente</label>
          <input type="text" class="admin-input" id="pVessel" value="${p?.vessel || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">Peso (ex: 300g)</label>
          <input type="text" class="admin-input" id="pWeight" value="${p?.weight || ''}">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Descrição / Storytelling</label>
        <textarea class="admin-input admin-textarea" id="pDesc" rows="4">${p?.description || ''}</textarea>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
        <div class="form-group">
          <label class="form-label">Foto Principal</label>
          <div class="upload-area">
            <input type="file" accept="image/*" onchange="handleProductImageUpload(event, 'main')">
            <div class="upload-area__icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
            </div>
            <p class="upload-area__text">Clique para selecionar</p>
          </div>
          <div id="imgMainPreview">${p?.image ? `<img class="upload-preview" src="${p.image}">` : ''}</div>
        </div>
        <div class="form-group">
          <label class="form-label">Foto Secundária (detalhe)</label>
          <div class="upload-area">
            <input type="file" accept="image/*" onchange="handleProductImageUpload(event, 'sec')">
            <div class="upload-area__icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
            </div>
            <p class="upload-area__text">Clique para selecionar</p>
          </div>
          <div id="imgSecPreview">${p?.imageSec ? `<img class="upload-preview" src="${p.imageSec}">` : ''}</div>
        </div>
      </div>
      <div style="display:flex;gap:1rem;margin-top:1.5rem;">
        <button type="submit" class="btn btn-gold-fill">Salvar Produto</button>
        <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancelar</button>
      </div>
    </form>`);

  window._editImgMain = p?.image    || null;
  window._editImgSec  = p?.imageSec || null;
}

function handleProductImageUpload(e, type) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    const src = ev.target.result;
    if (type === 'main') {
      window._editImgMain = src;
      document.getElementById('imgMainPreview').innerHTML = `<img class="upload-preview" src="${src}">`;
    } else {
      window._editImgSec = src;
      document.getElementById('imgSecPreview').innerHTML = `<img class="upload-preview" src="${src}">`;
    }
  };
  reader.readAsDataURL(file);
}

function saveProduct(e, id) {
  e.preventDefault();
  const existing = DB.products.byId(id);
  const product = {
    id:              id || null,
    name:            document.getElementById('pNome').value.trim(),
    collectionId:    document.getElementById('pColecao').value,
    price:           parseFloat(document.getElementById('pPreco').value),
    olfactiveFamily: document.getElementById('pFamilia').value,
    notes:           document.getElementById('pNotas').value.trim(),
    burnTime:        document.getElementById('pBurnTime').value.trim(),
    vessel:          document.getElementById('pVessel').value.trim(),
    weight:          document.getElementById('pWeight').value.trim(),
    description:     document.getElementById('pDesc').value.trim(),
    image:           window._editImgMain || null,
    imageSec:        window._editImgSec  || null,
    featured:        existing?.featured  || false,
    active:          existing?.active    !== false,
  };
  DB.products.save(product);
  closeModal(); renderProducts(); toast('Produto salvo com sucesso!');
}

// ══════════════════════════════════════════════════════════
// COLEÇÕES
// ══════════════════════════════════════════════════════════

function renderCollections() {
  const grid = document.getElementById('colecoesGrid');
  if (!grid) return;
  const cols = DB.collections.all();

  if (!cols.length) {
    grid.innerHTML = '<p style="color:var(--text-faint);padding:2rem 0;">Nenhuma coleção cadastrada.</p>';
    return;
  }

  grid.innerHTML = cols.map(c => {
    const prodCount = DB.products.byCollectionAll(c.id).length;
    const isActive  = c.active !== false;
    return `
      <div class="colecao-card ${!isActive ? 'colecao-card--inactive' : ''}">
        <div class="colecao-card__thumb">
          <img src="${c.image || ''}" alt="${c.name}"
            onerror="this.style.display='none'">
          ${!isActive ? '<div class="colecao-card__inactive-badge">Inativa</div>' : ''}
        </div>
        <div class="colecao-card__body">
          <h3 class="colecao-card__name">${c.name}</h3>
          <p class="colecao-card__desc">${c.description || ''}</p>
          <p class="colecao-card__meta">${prodCount} produto${prodCount !== 1 ? 's' : ''}</p>
          <div class="colecao-card__actions">
            <button class="admin-btn admin-btn-edit" onclick="openCollectionModal('${c.id}')">Editar</button>
            <button class="admin-btn ${isActive ? 'admin-btn-warn' : 'admin-btn-edit'}"
              onclick="toggleCollectionActive('${c.id}')">
              ${isActive ? 'Desativar' : 'Ativar'}
            </button>
            <button class="admin-btn admin-btn-del" onclick="deleteCollection('${c.id}')">Excluir</button>
          </div>
        </div>
      </div>`;
  }).join('');
}

function toggleCollectionActive(id) {
  DB.collections.toggleActive(id); renderCollections(); toast('Coleção atualizada.');
}

function deleteCollection(id) {
  const count = DB.products.byCollectionAll(id).length;
  if (count > 0 && !confirm(`Esta coleção tem ${count} produto(s). Excluir mesmo assim?`)) return;
  if (count === 0 && !confirm('Excluir esta coleção?')) return;
  DB.collections.remove(id); renderCollections(); toast('Coleção excluída.');
}

function openCollectionModal(id = null) {
  const c = id ? DB.collections.byId(id) : null;
  const title = c ? 'Editar Coleção' : 'Nova Coleção';

  openModal(`
    <h2 class="admin-modal__title">${title}</h2>
    <form onsubmit="saveCollection(event, '${id || ''}')">
      <div class="form-group">
        <label class="form-label">Nome da Coleção *</label>
        <input type="text" class="admin-input" id="cNome" value="${c?.name || ''}" required>
      </div>
      <div class="form-group">
        <label class="form-label">Descrição (subtítulo no card)</label>
        <input type="text" class="admin-input" id="cDesc" value="${c?.description || ''}">
      </div>
      <div class="form-group">
        <label class="form-label">Imagem de Capa</label>
        <div class="upload-area">
          <input type="file" accept="image/*" onchange="handleCollectionImageUpload(event)">
          <div class="upload-area__icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
          </div>
          <p class="upload-area__text">Clique para selecionar — qualquer tamanho é aceito</p>
        </div>
        <div id="colImgPreview">${c?.image ? `<img class="upload-preview" src="${c.image}">` : ''}</div>
      </div>
      <div style="display:flex;align-items:center;gap:.8rem;margin-top:.5rem;">
        <label class="toggle">
          <input type="checkbox" id="cActive" ${c?.active !== false ? 'checked' : ''}>
          <span class="toggle-slider"></span>
        </label>
        <span class="form-label" style="margin:0;">Coleção ativa (visível no catálogo)</span>
      </div>
      <div style="display:flex;gap:1rem;margin-top:1.5rem;">
        <button type="submit" class="btn btn-gold-fill">Salvar Coleção</button>
        <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancelar</button>
      </div>
    </form>`);

  window._editColImage = c?.image || null;
}

function handleCollectionImageUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    window._editColImage = ev.target.result;
    document.getElementById('colImgPreview').innerHTML =
      `<img class="upload-preview" src="${ev.target.result}">`;
  };
  reader.readAsDataURL(file);
}

function saveCollection(e, id) {
  e.preventDefault();
  const col = {
    id:          id || null,
    name:        document.getElementById('cNome').value.trim(),
    description: document.getElementById('cDesc').value.trim(),
    image:       window._editColImage || null,
    active:      document.getElementById('cActive').checked,
  };
  DB.collections.save(col);
  closeModal(); renderCollections(); toast('Coleção salva!');
}

// ══════════════════════════════════════════════════════════
// MÍDIA MANAGER
// ══════════════════════════════════════════════════════════

const MEDIA_FALLBACKS = {
  hero_bg:           'assets/images/hero.jpg',
  story_bg:          'assets/images/story.jpg',
  newsletter_bg:     'assets/images/newsletter.jpg',
  col_classica:      'assets/images/col_classica.jpg',
  col_lembrancinhas: 'assets/images/col_lembrancinhas.jpg',
  col_potes:         'assets/images/col_potes.jpg',
  col_natal:         'assets/images/col_natal.jpg',
};

function renderMedia() {
  renderMediaSlots('mediaGridPages', ['hero_bg', 'story_bg', 'newsletter_bg']);

  const collectionSlots = DB.collections.all().map(c => ({
    key: `col_${c.id}`, label: `Capa — ${c.name}`, ratio: '3:4'
  }));
  renderMediaSlots('mediaGridCollections', collectionSlots.map(s => s.key), collectionSlots);

  const productSlots = [];
  DB.products.all().forEach(p => {
    const col = DB.collections.byId(p.collectionId);
    productSlots.push({ key: `prod_main_${p.id}`, label: `${p.name} — Principal`,   ratio: '3:4', colName: col?.name });
    productSlots.push({ key: `prod_sec_${p.id}`,  label: `${p.name} — Secundária`,  ratio: '3:4', colName: col?.name });
  });
  renderMediaSlots('mediaGridProducts', productSlots.map(s => s.key), productSlots);
}

function renderMediaSlots(containerId, keys, customSlots = null) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const slots = customSlots || DB.media.slots().filter(s => keys.includes(s.key));

  container.innerHTML = slots.map(slot => {
    const currentSrc = DB.media.get(slot.key)
      || MEDIA_FALLBACKS[slot.key]
      || getProductFallbackImage(slot.key);
    const hasCustom = !!DB.media.get(slot.key);

    return `
      <div class="media-card" id="mc_${slot.key.replace(/[^a-z0-9]/gi,'_')}">
        <div class="media-card__preview">
          <img src="${currentSrc || ''}" alt="${slot.label}"
            onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
          <div class="media-card__empty" style="display:none;">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text-faint)" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
          </div>
          ${hasCustom ? '<div class="media-card__badge">Personalizada</div>' : ''}
        </div>
        <div class="media-card__info">
          <p class="media-card__label">${slot.label}</p>
          ${slot.colName ? `<p class="media-card__sub">${slot.colName}</p>` : ''}
          <p class="media-card__ratio">Proporção: ${slot.ratio || 'livre'}</p>
        </div>
        <div class="media-card__actions">
          <label class="media-card__upload-btn">
            <input type="file" accept="image/*" style="display:none"
              onchange="handleMediaUpload(event, '${slot.key}')">
            Trocar Imagem
          </label>
          ${hasCustom ? `<button class="admin-btn admin-btn-del" onclick="resetMedia('${slot.key}')">Restaurar</button>` : ''}
        </div>
      </div>`;
  }).join('');
}

function getProductFallbackImage(key) {
  // Tenta resolver imagem de produto a partir da chave prod_main_ID ou prod_sec_ID
  const mainMatch = key.match(/^prod_main_(.+)$/);
  const secMatch  = key.match(/^prod_sec_(.+)$/);
  if (mainMatch) { const p = DB.products.byId(mainMatch[1]); return p?.image    || null; }
  if (secMatch)  { const p = DB.products.byId(secMatch[1]);  return p?.imageSec || null; }
  return null;
}

function handleMediaUpload(e, slotKey) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    DB.media.set(slotKey, ev.target.result);

    // Se for imagem de produto, sincroniza também no produto
    const mainMatch = slotKey.match(/^prod_main_(.+)$/);
    const secMatch  = slotKey.match(/^prod_sec_(.+)$/);
    if (mainMatch) {
      const p = DB.products.byId(mainMatch[1]);
      if (p) { p.image    = ev.target.result; DB.products.save(p); }
    }
    if (secMatch) {
      const p = DB.products.byId(secMatch[1]);
      if (p) { p.imageSec = ev.target.result; DB.products.save(p); }
    }

    // Se for capa de coleção, sincroniza no DB de coleções
    const colMatch = slotKey.match(/^col_(.+)$/);
    if (colMatch) {
      const c = DB.collections.byId(colMatch[1]);
      if (c) { c.image = ev.target.result; DB.collections.save(c); }
    }

    renderMedia();
    toast('Imagem atualizada com sucesso!');
  };
  reader.readAsDataURL(file);
}

function resetMedia(slotKey) {
  if (!confirm('Restaurar imagem padrão?')) return;
  DB.media.remove(slotKey);

  const mainMatch = slotKey.match(/^prod_main_(.+)$/);
  const secMatch  = slotKey.match(/^prod_sec_(.+)$/);
  const colMatch  = slotKey.match(/^col_(.+)$/);

  if (mainMatch) { const p = DB.products.byId(mainMatch[1]); if (p) { p.image    = null; DB.products.save(p); } }
  if (secMatch)  { const p = DB.products.byId(secMatch[1]);  if (p) { p.imageSec = null; DB.products.save(p); } }
  if (colMatch)  { const c = DB.collections.byId(colMatch[1]); if (c) { c.image = null; DB.collections.save(c); } }

  renderMedia();
  toast('Imagem restaurada para o padrão.');
}

// ══════════════════════════════════════════════════════════
// FORNECEDORES
// ══════════════════════════════════════════════════════════

function renderSuppliers() {
  const body = document.getElementById('fornecedoresBody');
  if (!body) return;
  const suppliers = DB.financial.suppliers.all();
  if (!suppliers.length) {
    body.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:2rem;color:var(--text-faint)">Nenhum fornecedor cadastrado</td></tr>';
    return;
  }
  body.innerHTML = suppliers.map(s => `
    <tr>
      <td><span class="product-name">${s.name}</span></td>
      <td>${s.contact || '—'}</td>
      <td>${s.email || '—'}</td>
      <td>${s.category || '—'}</td>
      <td>
        <div class="admin-actions">
          <button class="admin-btn admin-btn-edit" onclick="openSupplierModal('${s.id}')">Editar</button>
          <button class="admin-btn admin-btn-del"  onclick="deleteSupplier('${s.id}')">Excluir</button>
        </div>
      </td>
    </tr>`).join('');
}

function openSupplierModal(id = null) {
  const s = id ? DB.financial.suppliers.all().find(x => x.id === id) : null;
  openModal(`
    <h2 class="admin-modal__title">${s ? 'Editar' : 'Novo'} Fornecedor</h2>
    <form onsubmit="saveSupplier(event, '${id || ''}')">
      <div class="admin-form-grid">
        <div class="form-group">
          <label class="form-label">Nome</label>
          <input class="admin-input" id="sNome" value="${s?.name||''}" required>
        </div>
        <div class="form-group">
          <label class="form-label">Categoria</label>
          <input class="admin-input" id="sCategory" value="${s?.category||''}">
        </div>
        <div class="form-group">
          <label class="form-label">Contato</label>
          <input class="admin-input" id="sContact" value="${s?.contact||''}">
        </div>
        <div class="form-group">
          <label class="form-label">E-mail</label>
          <input class="admin-input" id="sEmail" value="${s?.email||''}">
        </div>
      </div>
      <div style="display:flex;gap:1rem;margin-top:1.5rem;">
        <button type="submit" class="btn btn-gold-fill">Salvar</button>
        <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancelar</button>
      </div>
    </form>`);
}

function saveSupplier(e, id) {
  e.preventDefault();
  DB.financial.suppliers.save({
    id, name: document.getElementById('sNome').value.trim(),
    category: document.getElementById('sCategory').value.trim(),
    contact:  document.getElementById('sContact').value.trim(),
    email:    document.getElementById('sEmail').value.trim(),
  });
  closeModal(); renderSuppliers(); toast('Fornecedor salvo!');
}

function deleteSupplier(id) {
  if (!confirm('Excluir fornecedor?')) return;
  DB.financial.suppliers.remove(id); renderSuppliers(); toast('Fornecedor excluído.');
}

// ══════════════════════════════════════════════════════════
// MATERIAIS
// ══════════════════════════════════════════════════════════

function renderMaterials() {
  const body = document.getElementById('materiaisBody');
  if (!body) return;
  const materials = DB.financial.materials.all();
  const suppliers = DB.financial.suppliers.all();
  if (!materials.length) {
    body.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:2rem;color:var(--text-faint)">Nenhum material cadastrado</td></tr>';
    return;
  }
  body.innerHTML = materials.map(m => {
    const sup = suppliers.find(s => s.id === m.supplierId);
    return `
      <tr>
        <td><span class="product-name">${m.name}</span></td>
        <td>${m.unit || '—'}</td>
        <td>${fmt.currency(m.cost)}</td>
        <td>${sup?.name || '—'}</td>
        <td>
          <div class="admin-actions">
            <button class="admin-btn admin-btn-edit" onclick="openMaterialModal('${m.id}')">Editar</button>
            <button class="admin-btn admin-btn-del"  onclick="deleteMaterial('${m.id}')">Excluir</button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

function openMaterialModal(id = null) {
  const m = id ? DB.financial.materials.all().find(x => x.id === id) : null;
  const suppliers = DB.financial.suppliers.all();
  openModal(`
    <h2 class="admin-modal__title">${m ? 'Editar' : 'Novo'} Material</h2>
    <form onsubmit="saveMaterial(event, '${id || ''}')">
      <div class="admin-form-grid">
        <div class="form-group">
          <label class="form-label">Nome do Material</label>
          <input class="admin-input" id="mNome" value="${m?.name||''}" required>
        </div>
        <div class="form-group">
          <label class="form-label">Unidade (kg, ml, un...)</label>
          <input class="admin-input" id="mUnit" value="${m?.unit||''}">
        </div>
        <div class="form-group">
          <label class="form-label">Custo Unitário (R$)</label>
          <input type="number" class="admin-input" id="mCost" step="0.01" value="${m?.cost||''}">
        </div>
        <div class="form-group">
          <label class="form-label">Fornecedor</label>
          <select class="admin-input admin-select" id="mSupplier">
            <option value="">—</option>
            ${suppliers.map(s => `<option value="${s.id}" ${m?.supplierId===s.id?'selected':''}>${s.name}</option>`).join('')}
          </select>
        </div>
      </div>
      <div style="display:flex;gap:1rem;margin-top:1.5rem;">
        <button type="submit" class="btn btn-gold-fill">Salvar</button>
        <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancelar</button>
      </div>
    </form>`);
}

function saveMaterial(e, id) {
  e.preventDefault();
  DB.financial.materials.save({
    id, name: document.getElementById('mNome').value.trim(),
    unit: document.getElementById('mUnit').value.trim(),
    cost: parseFloat(document.getElementById('mCost').value) || 0,
    supplierId: document.getElementById('mSupplier').value,
  });
  closeModal(); renderMaterials(); toast('Material salvo!');
}

function deleteMaterial(id) {
  if (!confirm('Excluir material?')) return;
  DB.financial.materials.remove(id); renderMaterials(); toast('Material excluído.');
}

// ══════════════════════════════════════════════════════════
// FINANCEIRO
// ══════════════════════════════════════════════════════════

function renderFinanceiro() {
  const products = DB.products.all();
  let totalRevenue = 0, totalCost = 0;

  const rows = products.map(p => {
    const cost   = DB.financial.costs.totalForProduct(p.id);
    const profit = p.price - cost;
    const margin = cost > 0 ? ((profit / p.price) * 100).toFixed(1) : null;
    totalRevenue += p.price; totalCost += cost;
    const mClass = margin === null ? '' : margin > 50 ? 'margin-good' : margin > 30 ? 'margin-warn' : 'margin-bad';
    return `
      <tr>
        <td><span class="product-name">${p.name}</span></td>
        <td>${fmt.currency(p.price)}</td>
        <td>${cost > 0 ? fmt.currency(cost) : '—'}</td>
        <td>${cost > 0 ? fmt.currency(profit) : '—'}</td>
        <td class="${mClass}">${margin !== null ? margin + '%' : '—'}</td>
      </tr>`;
  });

  const body = document.getElementById('financeiroBody');
  if (body) body.innerHTML = rows.join('');

  const totalProfit = totalRevenue - totalCost;
  const avgMargin   = totalCost > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '—';
  const cards = document.getElementById('financeiroCards');
  if (cards) cards.innerHTML = `
    <div class="financeiro-card">
      <p class="financeiro-card__label">Produtos Cadastrados</p>
      <p class="financeiro-card__value">${products.length}</p>
    </div>
    <div class="financeiro-card">
      <p class="financeiro-card__label">Preço Médio</p>
      <p class="financeiro-card__value">${fmt.currency(products.length ? totalRevenue / products.length : 0)}</p>
    </div>
    <div class="financeiro-card">
      <p class="financeiro-card__label">Custo Médio</p>
      <p class="financeiro-card__value">${totalCost > 0 ? fmt.currency(totalCost / products.length) : '—'}</p>
    </div>
    <div class="financeiro-card">
      <p class="financeiro-card__label">Margem Média</p>
      <p class="financeiro-card__value">${avgMargin !== '—' ? avgMargin + '%' : '—'}</p>
    </div>`;
}

// ══════════════════════════════════════════════════════════
// EMPRESA
// ══════════════════════════════════════════════════════════

function loadEmpresaForm() {
  const co = DB.company.get();
  const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
  setVal('eNome', co.name); setVal('eTagline', co.tagline); setVal('eEmail', co.email);
  setVal('ePhone', co.phone); setVal('eInstagram', co.instagram); setVal('eStory', co.story);
}

function saveEmpresa(e) {
  e.preventDefault();
  DB.company.save({
    name:      document.getElementById('eNome').value.trim(),
    tagline:   document.getElementById('eTagline').value.trim(),
    email:     document.getElementById('eEmail').value.trim(),
    phone:     document.getElementById('ePhone').value.trim(),
    instagram: document.getElementById('eInstagram').value.trim(),
    story:     document.getElementById('eStory').value.trim(),
  });
  toast('Informações da empresa salvas!');
}
