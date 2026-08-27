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
      if (tab === 'clientes')     renderClientes();
      if (tab === 'mensagens')    renderMensagens();
      if (tab === 'calendario')   renderCalendar();
    });
  });

  // Atualiza badge de mensagens globalmente
  updateAdminUnreadBadge();
  window.addEventListener('chatUpdated', () => {
    updateAdminUnreadBadge();
    const activeTab = document.querySelector('.admin-nav__item.active');
    if (activeTab && activeTab.dataset.tab === 'mensagens') {
      renderMensagens();
    }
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
            ${p.image ? `<img src="${e(p.image)}" style="width:36px;height:36px;object-fit:cover;border:1px solid var(--divider);">` : '<div style="width:36px;height:36px;background:var(--bg-elevated);border:1px solid var(--divider);"></div>'}
            <span class="product-name">${e(p.name)}</span>
          </div>
        </td>
        <td><span class="badge">${e(col?.name || p.collectionId)}</span></td>
        <td>${e(p.olfactiveFamily)}</td>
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
          <label class="form-label">Preço Promocional (R$)</label>
          <input type="number" class="admin-input" id="pPromoPrice" step="0.01" value="${p?.promoPrice || ''}">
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
      
      <div class="admin-header" style="margin:2rem 0 1rem; border-top:1px solid var(--divider); padding-top:1.5rem;">
        <h3 style="font-family:var(--font-serif); font-size:1.3rem;">Configurações de Destaque (Carrossel)</h3>
      </div>
      <div class="admin-form-grid">
        <div class="form-group">
          <label class="form-label">Ordem do Destaque (Ex: 1, 2, 3)</label>
          <input type="number" class="admin-input" id="pFeaturedOrder" value="${p?.featuredOrder !== undefined ? p.featuredOrder : ''}">
        </div>
        <div class="form-group">
          <label class="form-label">Texto de Destaque (Subtítulo)</label>
          <input type="text" class="admin-input" id="pFeaturedText" value="${p?.featuredText || ''}" placeholder="Ex: Edição Limitada de Inverno">
        </div>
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

async function handleProductImageUpload(e, type) {
  const file = e.target.files[0];
  if (!file) return;
  
  const fallbackToBase64 = () => {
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
  };

  try {
    toast('Enviando imagem...');
    const { storage, ref, uploadBytes, getDownloadURL } = await import('../js/firebase-config.js');
    const fileRef = ref(storage, 'products/' + Date.now() + '_' + file.name);
    const snapshot = await uploadBytes(fileRef, file);
    const url = await getDownloadURL(snapshot.ref);
    
    if (type === 'main') {
      window._editImgMain = url;
      document.getElementById('imgMainPreview').innerHTML = `<img class="upload-preview" src="${url}">`;
    } else {
      window._editImgSec = url;
      document.getElementById('imgSecPreview').innerHTML = `<img class="upload-preview" src="${url}">`;
    }
    toast('Imagem enviada com sucesso!');
  } catch (err) {
    console.warn('Firebase Storage falhou ou não configurado. Usando fallback local (Base64).', err);
    fallbackToBase64();
  }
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
    promoPrice:      document.getElementById('pPromoPrice').value ? parseFloat(document.getElementById('pPromoPrice').value) : null,
    featuredOrder:   document.getElementById('pFeaturedOrder').value ? parseInt(document.getElementById('pFeaturedOrder').value, 10) : 0,
    featuredText:    document.getElementById('pFeaturedText').value.trim(),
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

async function handleCollectionImageUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  
  const fallbackToBase64 = () => {
    const reader = new FileReader();
    reader.onload = ev => {
      window._editColImage = ev.target.result;
      document.getElementById('colImgPreview').innerHTML =
        `<img class="upload-preview" src="${ev.target.result}">`;
    };
    reader.readAsDataURL(file);
  };

  try {
    toast('Enviando imagem...');
    const { storage, ref, uploadBytes, getDownloadURL } = await import('../js/firebase-config.js');
    const fileRef = ref(storage, 'collections/' + Date.now() + '_' + file.name);
    const snapshot = await uploadBytes(fileRef, file);
    const url = await getDownloadURL(snapshot.ref);
    
    window._editColImage = url;
    document.getElementById('colImgPreview').innerHTML = `<img class="upload-preview" src="${url}">`;
    toast('Imagem enviada com sucesso!');
  } catch (err) {
    console.warn('Firebase Storage falhou. Usando fallback Base64.', err);
    fallbackToBase64();
  }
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
  const mainMatch = key.match(/^prod_main_(.+)$/);
  const secMatch  = key.match(/^prod_sec_(.+)$/);
  if (mainMatch) { const p = DB.products.byId(mainMatch[1]); return p?.image    || null; }
  if (secMatch)  { const p = DB.products.byId(secMatch[1]);  return p?.imageSec || null; }
  return null;
}

async function handleMediaUpload(e, slotKey) {
  const file = e.target.files[0];
  if (!file) return;
  
  const finalizeUpload = (src) => {
    DB.media.set(slotKey, src);
    const mainMatch = slotKey.match(/^prod_main_(.+)$/);
    const secMatch  = slotKey.match(/^prod_sec_(.+)$/);
    if (mainMatch) { const p = DB.products.byId(mainMatch[1]); if (p) { p.image = src; DB.products.save(p); } }
    if (secMatch) { const p = DB.products.byId(secMatch[1]); if (p) { p.imageSec = src; DB.products.save(p); } }
    const colMatch = slotKey.match(/^col_(.+)$/);
    if (colMatch) { const c = DB.collections.byId(colMatch[1]); if (c) { c.image = src; DB.collections.save(c); } }
    renderMedia();
    toast('Imagem atualizada com sucesso!');
  };

  const fallbackToBase64 = () => {
    const reader = new FileReader();
    reader.onload = ev => finalizeUpload(ev.target.result);
    reader.readAsDataURL(file);
  };

  try {
    toast('Enviando imagem...');
    const { storage, ref, uploadBytes, getDownloadURL } = await import('../js/firebase-config.js');
    const fileRef = ref(storage, 'media/' + slotKey + '_' + Date.now() + '_' + file.name);
    const snapshot = await uploadBytes(fileRef, file);
    const url = await getDownloadURL(snapshot.ref);
    finalizeUpload(url);
  } catch (err) {
    console.warn('Firebase Storage falhou. Usando fallback Base64.', err);
    fallbackToBase64();
  }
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

// ══════════════════════════════════════════════════════════
// CRM (CLIENTES E PEDIDOS)
// ══════════════════════════════════════════════════════════

function renderClientes() {
  const body = document.getElementById('clientesTableBody');
  if (!body) return;
  const clientes = DB.crm.clientes.all();
  if (!clientes.length) {
    body.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text-faint)">Nenhum cliente cadastrado</td></tr>';
    return;
  }
  let html = '';
  const pedidosCache = DB.crm.pedidos.all();
  clientes.forEach(c => {
    const pedidosCount = pedidosCache.filter(p => p.clientId === c.id).length;
    html += `
      <tr>
        <td><span class="product-name">${c.name}</span></td>
        <td>
          <span class="badge ${c.nivel && c.nivel !== 'basico' ? 'margin-good' : ''}">
            ${c.nivel === 'nivel1' ? 'Nível 1' : c.nivel === 'nivel2' ? 'Nível 2' : c.nivel === 'nivel3' ? 'Nível 3' : 'Básico'}
          </span>
        </td>
        <td>${c.phone || '—'}</td>
        <td>${c.email || '—'}</td>
        <td>${pedidosCount}</td>
        <td>
          <div class="admin-actions">
            <button class="admin-btn admin-btn-edit" onclick="openClientModal('${c.id}')">Ver / Editar</button>
            <button class="admin-btn admin-btn-del"  onclick="deleteCliente('${c.id}')">Excluir</button>
          </div>
        </td>
      </tr>`;
  });
  body.innerHTML = html;
}

function deleteCliente(id) {
  if (!confirm('Excluir cliente e todo o seu histórico de pedidos?')) return;
  DB.crm.clientes.remove(id);
  renderClientes();
  toast('Cliente excluído.');
}

function openClientModal(id = null) {
  const c = id ? DB.crm.clientes.byId(id) : null;
  const title = c ? 'Ficha do Cliente' : 'Novo Cliente';
  const isEdit = !!c;

  let html = `
    <h2 class="admin-modal__title">${title}</h2>
    <div style="display:flex; gap:2rem; flex-wrap: wrap;">
      <div style="flex:1; min-width: 250px;">
        <h3 class="admin-section-title">Dados Cadastrais</h3>
        <form onsubmit="saveCliente(event, '${id || ''}')">
          <div class="form-group">
            <label class="form-label">Nome Completo *</label>
            <input type="text" class="admin-input" id="cNome" value="${c?.name || ''}" required>
          </div>
          <div class="form-group">
            <label class="form-label">WhatsApp / Telefone</label>
            <input type="text" class="admin-input" id="cPhone" value="${c?.phone || ''}">
          </div>
          <div class="form-group">
            <label class="form-label">E-mail</label>
            <input type="email" class="admin-input" id="cEmail" value="${c?.email || ''}">
          </div>
          <div class="form-group">
            <label class="form-label">Endereço Completo</label>
            <textarea class="admin-input admin-textarea" id="cAddress" rows="2">${c?.address || ''}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Nível de Fidelidade (Desconto)</label>
            <select class="admin-input admin-select" id="cNivel">
              <option value="basico" ${(!c || c.nivel === 'basico') ? 'selected' : ''}>Básico (Sem Desconto)</option>
              <option value="nivel1" ${c?.nivel === 'nivel1' ? 'selected' : ''}>Nível 1 (5% Off)</option>
              <option value="nivel2" ${c?.nivel === 'nivel2' ? 'selected' : ''}>Nível 2 (10% Off)</option>
              <option value="nivel3" ${c?.nivel === 'nivel3' ? 'selected' : ''}>Nível 3 (15% Off)</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Observações (Preferências)</label>
            <textarea class="admin-input admin-textarea" id="cNotes" rows="2">${c?.notes || ''}</textarea>
          </div>
          <div style="margin-top:1.5rem;">
            <button type="submit" class="btn btn-gold-fill">Salvar Cliente</button>
            <button type="button" class="btn btn-ghost" onclick="closeModal()">Sair</button>
          </div>
        </form>
      </div>`;

  if (isEdit) {
    html += `
      <div style="flex:1; min-width: 250px; border-left: 1px solid var(--divider); padding-left: 2rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
          <h3 class="admin-section-title" style="margin:0;">Histórico de Pedidos</h3>
          <button class="btn btn-gold" style="padding:0.3rem 0.6rem; font-size:0.7rem;" onclick="openPedidoModal('${c.id}')">+ Lançar Pedido</button>
        </div>
        <div class="crm-order-list" id="clientOrdersList"></div>
      </div>`;
  }
  html += `</div>`;
  openModal(html);
  if (isEdit) renderClientOrders(c.id);
}

function saveCliente(e, id) {
  e.preventDefault();
  DB.crm.clientes.save({
    id: id || null,
    name: document.getElementById('cNome').value.trim(),
    phone: document.getElementById('cPhone').value.trim(),
    email: document.getElementById('cEmail').value.trim(),
    address: document.getElementById('cAddress').value.trim(),
    nivel: document.getElementById('cNivel').value,
    notes: document.getElementById('cNotes').value.trim()
  });
  renderClientes();
  if (!id) closeModal();
  toast('Cliente salvo!');
}

function renderClientOrders(clientId) {
  const container = document.getElementById('clientOrdersList');
  if (!container) return;
  const pedidos = DB.crm.pedidos.byClient(clientId).sort((a,b) => new Date(b.deliveryDate||0) - new Date(a.deliveryDate||0));
  if (!pedidos.length) {
    container.innerHTML = '<p style="color:var(--text-faint);font-size:0.8rem;">Nenhum pedido registrado.</p>';
    return;
  }
  container.innerHTML = pedidos.map(p => {
    let dateStr = p.deliveryDate ? `Entrega: ${p.deliveryDate.split('-').reverse().join('/')}` : 'Sem data definida';
    let discountInfo = '';
    if (p.discount && p.discount > 0) {
      discountInfo = p.discountType === 'percent' ? `Desconto Manual: ${p.discount}%` : `Desconto Manual: -R$ ${p.discount.toFixed(2)}`;
    }
    return `
      <div class="crm-order-item priority-${p.priority}">
        <div>
          <div class="crm-order-desc">${p.description}</div>
          <div class="crm-order-date">${dateStr} ${discountInfo ? `<span style="color:var(--gold);margin-left:8px;">(${discountInfo})</span>` : ''}</div>
        </div>
        <div style="display:flex; flex-direction:column; align-items:flex-end; gap:0.4rem;">
          <span class="priority-badge ${p.priority}">${p.priority}</span>
          <button class="admin-btn admin-btn-del" style="padding:0.2rem 0.4rem; font-size:0.6rem;" onclick="deletePedido('${p.id}', '${clientId}')">Excluir</button>
        </div>
      </div>`;
  }).join('');
}

function openPedidoModal(clientId) {
  openModal(`
    <h2 class="admin-modal__title">Novo Pedido</h2>
    <form onsubmit="savePedido(event, '${clientId}')">
      <div class="form-group">
        <label class="form-label">Descrição (Ex: 50 mini-velas Florzinha)</label>
        <textarea class="admin-input admin-textarea" id="pDesc" rows="2" required></textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Data de Entrega (Opcional - Cria no Calendário)</label>
        <input type="date" class="admin-input" id="pDate">
      </div>
      <div class="form-group">
        <label class="form-label">Prioridade</label>
        <select class="admin-input admin-select" id="pPriority">
          <option value="baixa">Baixa</option>
          <option value="media" selected>Média</option>
          <option value="alta">Alta / Urgente</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Desconto Manual Extra (Opcional)</label>
        <div style="display:flex; gap:0.5rem;">
          <select class="admin-input admin-select" id="pDiscountType" style="flex:1;">
            <option value="percent">% (Porcentagem)</option>
            <option value="fixed">R$ (Valor Fixo)</option>
          </select>
          <input type="number" class="admin-input" id="pDiscountVal" step="0.01" style="flex:2;" placeholder="Valor do desconto">
        </div>
      </div>
      <div style="margin-top:1.5rem; display:flex; gap:1rem;">
        <button type="submit" class="btn btn-gold-fill">Registrar</button>
        <button type="button" class="btn btn-ghost" onclick="openClientModal('${clientId}')">Voltar</button>
      </div>
    </form>
  `);
}

function savePedido(e, clientId) {
  e.preventDefault();
  const desc = document.getElementById('pDesc').value.trim();
  const date = document.getElementById('pDate').value;
  const prio = document.getElementById('pPriority').value;
  const discountType = document.getElementById('pDiscountType').value;
  const discountVal = parseFloat(document.getElementById('pDiscountVal').value) || 0;

  const pedido = DB.crm.pedidos.save({ clientId, description: desc, deliveryDate: date, priority: prio, status: 'novo', discountType: discountType, discount: discountVal });

  if (date) {
    const c = DB.crm.clientes.byId(clientId);
    DB.calendar.events.save({ id: 'ped_' + pedido.id, title: `${c.name} - ${desc}`, date: date, priority: prio, isAuto: true, refId: pedido.id });
  }
  toast('Pedido registrado!');
  openClientModal(clientId);
}

function deletePedido(id, clientId) {
  if (!confirm('Remover este pedido?')) return;
  DB.crm.pedidos.remove(id);
  DB.calendar.events.removeByRefId(id);
  renderClientOrders(clientId);
  toast('Pedido removido.');
}

// ══════════════════════════════════════════════════════════
// CALENDÁRIO
// ══════════════════════════════════════════════════════════

let currentDate = new Date();

function changeMonth(dir) {
  currentDate.setMonth(currentDate.getMonth() + dir);
  renderCalendar();
}

function getCommercialDates(year) {
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100;
    const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3), h = (19*a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4;
    const l = (32 + 2*e + 2*i - h - k) % 7;
    const m = Math.floor((a + 11*h + 22*l) / 451);
    const month = Math.floor((h + l - 7*m + 114) / 31);
    const day   = ((h + l - 7*m + 114) % 31) + 1;
    return { month: month - 1, day };
  }

  const { month: eMo, day: eDa } = easter(year);
  const easterDate = new Date(year, eMo, eDa);

  function nthWeekday(nth, weekday, mo, yr) {
    const d = new Date(yr, mo, 1);
    const diff = (weekday - d.getDay() + 7) % 7;
    d.setDate(1 + diff + (nth - 1) * 7);
    return d.getDate();
  }
  const diasDasMaes = nthWeekday(2, 0, 4, year);
  const diasDasPais = nthWeekday(2, 0, 7, year);

  function fmtDate(mo, da) {
    return `${year}-${String(mo+1).padStart(2,'0')}-${String(da).padStart(2,'0')}`;
  }

  const offset = (days) => {
    const d = new Date(easterDate);
    d.setDate(d.getDate() + days);
    return fmtDate(d.getMonth(), d.getDate());
  };

  return [
    { date: fmtDate(0,  1),  emoji: '🎉', label: 'Ano Novo',            type: 'feriado'   },
    { date: offset(-48), emoji: '🎭', label: 'Carnaval',            type: 'comercial'  },
    { date: offset(-47), emoji: '🎭', label: 'Carnaval',            type: 'comercial'  },
    { date: offset(-2),  emoji: '✝️',  label: 'Sexta-feira Santa',   type: 'feriado'   },
    { date: offset(0),   emoji: '🐣', label: 'Páscoa',              type: 'comercial'  },
    { date: fmtDate(3,  21), emoji: '⚔️',  label: 'Tiradentes',         type: 'feriado'   },
    { date: fmtDate(4,   1), emoji: '👷', label: 'Dia do Trabalho',     type: 'feriado'   },
    { date: fmtDate(4, diasDasMaes), emoji: '💐', label: 'Dia das Mães ❤️',   type: 'comercial'  },
    { date: fmtDate(5,  12), emoji: '💕', label: 'Dia dos Namorados',   type: 'comercial'  },
    { date: fmtDate(5,  13), emoji: '🎪', label: 'Santo Antônio',       type: 'feriado'   },
    { date: fmtDate(5,  24), emoji: '🎆', label: 'São João',            type: 'feriado'   },
    { date: fmtDate(6,  26), emoji: '👴', label: 'Dia dos Avós',        type: 'comercial'  },
    { date: fmtDate(7, diasDasPais), emoji: '👔', label: 'Dia dos Pais ❤️', type: 'comercial' },
    { date: fmtDate(8,   7), emoji: '🇧🇷', label: 'Independência',      type: 'feriado'   },
    { date: fmtDate(8,  15), emoji: '🌸', label: 'Dia do Cliente',      type: 'comercial'  },
    { date: fmtDate(9,  12), emoji: '👶', label: 'Dia das Crianças',    type: 'comercial'  },
    { date: fmtDate(9,  15), emoji: '📚', label: 'Dia dos Professores', type: 'comercial'  },
    { date: fmtDate(10,  2), emoji: '🕯️', label: 'Finados',             type: 'feriado'   },
    { date: fmtDate(10, 15), emoji: '🗳️', label: 'Proclamação da Rep.', type: 'feriado'   },
    { date: fmtDate(10, 20), emoji: '✊', label: 'Consciência Negra',   type: 'feriado'   },
    { date: fmtDate(11, 20), emoji: '🎄', label: 'Semana do Natal',     type: 'comercial'  },
    { date: fmtDate(11, 24), emoji: '🌟', label: 'Véspera de Natal',    type: 'comercial'  },
    { date: fmtDate(11, 25), emoji: '🎅', label: 'Natal',               type: 'comercial'  },
    { date: fmtDate(11, 31), emoji: '🥂', label: 'Réveillon',           type: 'comercial'  },
  ];
}

function renderCalendar() {
  const grid = document.getElementById('calendarBody');
  const monthYearEl = document.getElementById('calendarMonthYear');
  if (!grid || !monthYearEl) return;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  monthYearEl.textContent = `${monthNames[month]} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;

  let html = '';
  for (let i = 0; i < firstDay; i++) {
    html += `<div class="calendar-day inactive"></div>`;
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const dStr = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const isToday = dStr === todayStr ? 'today' : '';
    html += `
      <div class="calendar-day ${isToday}" id="calday-${dStr}" onclick="openEventModal(null, '${dStr}')" style="cursor:pointer;">
        <div class="calendar-day-num">${day}</div>
        <div class="cal-events-container" id="calev-${dStr}"></div>
      </div>
    `;
  }
  const totalDays = firstDay + daysInMonth;
  const remaining = totalDays % 7 === 0 ? 0 : 7 - (totalDays % 7);
  for (let i = 0; i < remaining; i++) {
    html += `<div class="calendar-day inactive"></div>`;
  }
  grid.innerHTML = html;

  const commercialDates = getCommercialDates(year);
  commercialDates.forEach(cd => {
    const cont = document.getElementById(`calev-${cd.date}`);
    if (cont) {
      const typeClass = cd.type === 'feriado' ? 'holiday holiday--feriado' : 'holiday holiday--comercial';
      cont.insertAdjacentHTML('afterbegin', `
        <div class="cal-event ${typeClass}" title="${cd.label}" style="pointer-events:none;">
          ${cd.emoji} ${cd.label}
        </div>`);
    }
  });

  const events = DB.calendar.events.all();
  events.forEach(ev => {
    const cont = document.getElementById(`calev-${ev.date}`);
    if (cont) {
      const pClass = `priority-${ev.priority || 'media'}`;
      let clientName = '';
      if (ev.clientId) {
        const c = DB.crm.clientes.byId(ev.clientId);
        if (c) clientName = `[${c.name}] `;
      }
      cont.innerHTML += `
        <div class="cal-event ${pClass}" title="${clientName}${ev.title}${ev.description ? ' - ' + ev.description : ''}" onclick="event.stopPropagation(); openEventModal('${ev.id}')">
          ${ev.isAuto ? '📦 ' : ''}${clientName}${ev.title}
        </div>`;
    }
  });
}

function openEventModal(id = null, defaultDate = '') {
  const ev = id ? DB.calendar.events.all().find(e => e.id === id) : null;
  if (ev?.isAuto) {
    toast('Eventos automáticos devem ser editados direto no Pedido do Cliente.');
    return;
  }

  const clientes = DB.crm.clientes.all();
  let clientOptions = '<option value="">Nenhum (Tarefa Avulsa)</option>';
  clientes.forEach(c => {
    clientOptions += `<option value="${c.id}" ${ev?.clientId === c.id ? 'selected' : ''}>${c.name}</option>`;
  });

  const title = ev ? 'Editar Tarefa' : 'Nova Tarefa / Evento';
  const initialDate = ev?.date || defaultDate || '';

  openModal(`
    <h2 class="admin-modal__title">${title}</h2>
    <form onsubmit="saveEvent(event, '${id || ''}')">
      <div class="form-group">
        <label class="form-label">Título da Tarefa</label>
        <input type="text" class="admin-input" id="evTitle" value="${ev?.title || ''}" required>
      </div>
      <div class="form-group">
        <label class="form-label">Vincular a um Cliente (Opcional)</label>
        <select class="admin-input admin-select" id="evClient">
          ${clientOptions}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Descrição / Observações</label>
        <textarea class="admin-input admin-textarea" id="evDesc" rows="3">${ev?.description || ''}</textarea>
      </div>
      <div style="display:flex; gap:1.5rem;">
        <div class="form-group" style="flex:1;">
          <label class="form-label">Data</label>
          <input type="date" class="admin-input" id="evDate" value="${initialDate}" required>
        </div>
        <div class="form-group" style="flex:1;">
          <label class="form-label">Prioridade</label>
          <select class="admin-input admin-select" id="evPrio">
            <option value="baixa" ${ev?.priority==='baixa'?'selected':''}>Baixa</option>
            <option value="media" ${(!ev || ev?.priority==='media')?'selected':''}>Média</option>
            <option value="alta" ${ev?.priority==='alta'?'selected':''}>Alta / Urgente</option>
          </select>
        </div>
      </div>
      <div style="margin-top:1.5rem; display:flex; gap:1rem;">
        <button type="submit" class="btn btn-gold-fill">Salvar</button>
        ${id ? `<button type="button" class="btn admin-btn-del" onclick="deleteEvent('${id}')">Excluir</button>` : ''}
        <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancelar</button>
      </div>
    </form>
  `);
}

function saveEvent(e, id) {
  e.preventDefault();
  DB.calendar.events.save({
    id: id || null,
    title: document.getElementById('evTitle').value.trim(),
    clientId: document.getElementById('evClient').value || null,
    description: document.getElementById('evDesc').value.trim(),
    date: document.getElementById('evDate').value,
    priority: document.getElementById('evPrio').value,
    isAuto: false
  });
  closeModal();
  renderCalendar();
  toast('Tarefa salva no calendário!');
}

function deleteEvent(id) {
  if (!confirm('Remover esta tarefa?')) return;
  DB.calendar.events.remove(id);
  closeModal();
  renderCalendar();
  toast('Tarefa removida.');
}

// ══════════════════════════════════════════════════════════
// MENSAGENS (CHAT)
// ══════════════════════════════════════════════════════════

let activeChatId = null;

function updateAdminUnreadBadge() {
  const allChats = DB.chat.getAll();
  const unreadCount = Object.values(allChats).filter(c => c.unreadAdmin).length;
  const badge = document.getElementById('adminGlobalUnreadBadge');
  if (badge) {
    if (unreadCount > 0) {
      badge.textContent = unreadCount;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }
}

function renderMensagens() {
  const allChats = DB.chat.getAll();
  const listContainer = document.getElementById('adminChatList');
  if (!listContainer) return;

  const chatsArr = Object.values(allChats).sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated));

  if (chatsArr.length === 0) {
    listContainer.innerHTML = '<div style="padding:1rem; color:var(--text-muted); text-align:center;">Nenhuma conversa iniciada.</div>';
    document.getElementById('adminChatEmpty').classList.remove('hidden');
    document.getElementById('adminChatActive').classList.add('hidden');
    return;
  }

  let html = '';
  chatsArr.forEach(c => {
    let clientName = 'Visitante';
    const crmClient = DB.crm.clientes.byId(c.clientId);
    if (crmClient) clientName = crmClient.name;

    const isActive = activeChatId === c.clientId ? 'background:rgba(200, 146, 42, 0.1); border-left:3px solid var(--gold);' : '';
    const isUnread = c.unreadAdmin ? '<span style="background:var(--gold);width:8px;height:8px;border-radius:50%;display:inline-block;margin-right:8px;"></span>' : '';
    const lastMsg = c.messages[c.messages.length - 1];

    html += `
      <div style="padding:1rem; border-bottom:1px solid rgba(255,255,255,0.05); cursor:pointer; ${isActive}" data-client-id="${c.clientId}" onclick="openAdminChat('${c.clientId}')">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.25rem;">
          <strong style="color:var(--white);">${isUnread}${clientName}</strong>
        </div>
        <div style="color:var(--text-muted); font-size:0.8rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
          ${lastMsg.sender === 'admin' ? 'Você: ' : ''}${lastMsg.text}
        </div>
      </div>
    `;
  });

  listContainer.innerHTML = html;

  if (activeChatId) {
    const conv = DB.chat.getAll()[activeChatId];
    if (conv) {
      openAdminChat(activeChatId);
    } else {
      activeChatId = null;
      document.getElementById('adminChatEmpty').classList.remove('hidden');
      document.getElementById('adminChatActive').classList.add('hidden');
    }
  } else {
    document.getElementById('adminChatEmpty').classList.remove('hidden');
    document.getElementById('adminChatActive').classList.add('hidden');
  }
}

function openAdminChat(clientId) {
  activeChatId = clientId;
  DB.chat.markAsRead(clientId, 'admin');
  updateAdminUnreadBadge();

  // Re-renderiza a lista para atualizar estado ativo/lido usando dataset
  const listContainer = document.getElementById('adminChatList');
  const items = listContainer.children;
  for (let i = 0; i < items.length; i++) {
    items[i].style.background = '';
    items[i].style.borderLeft = '';
    if (items[i].dataset.clientId === clientId) {
      items[i].style.background = 'rgba(200, 146, 42, 0.1)';
      items[i].style.borderLeft = '3px solid var(--gold)';
      const dot = items[i].querySelector('span[style*="width:8px"]');
      if (dot) dot.remove();
    }
  }

  document.getElementById('adminChatEmpty').classList.add('hidden');
  document.getElementById('adminChatActive').classList.remove('hidden');

  let clientName = 'Visitante';
  const crmClient = DB.crm.clientes.byId(clientId);
  if (crmClient) clientName = crmClient.name;
  document.getElementById('adminChatClientName').textContent = clientName;

  const conv = DB.chat.getConversation(clientId);
  const body = document.getElementById('adminChatBody');

  body.innerHTML = conv.messages.map(m => {
    const time = new Date(m.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    let align = 'flex-start';
    let bg = '#1f1d1a';
    let color = 'var(--white)';

    if (m.sender === 'admin') {
      align = 'flex-end';
      bg = 'rgba(200, 146, 42, 0.15)';
      color = 'var(--gold)';
    }

    return `
      <div style="align-self:${align}; background:${bg}; color:${color}; padding:0.8rem 1rem; border-radius:8px; max-width:80%;">
        <div style="font-size:0.9rem; line-height:1.4;">${m.text.replace(/\n/g, '<br>')}</div>
        <div style="font-size:0.65rem; color:var(--text-muted); margin-top:4px; text-align:right;">${time}</div>
      </div>
    `;
  }).join('');

  body.scrollTop = body.scrollHeight;

  const form = document.getElementById('adminChatForm');
  form.onsubmit = (e) => {
    e.preventDefault();
    const input = document.getElementById('adminChatInput');
    const text = input.value.trim();
    if (!text) return;

    DB.chat.sendMessage(clientId, 'admin', text);
    input.value = '';
    renderMensagens();
  };
}
