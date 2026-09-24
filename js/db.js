/* =====================================================
   PULO DA GATA — db.js
   Camada de dados — localStorage (preparada para Firebase)
   ===================================================== */

const DB = (() => {
  const KEYS = {
    products:    'pdg_products',
    collections: 'pdg_collections',
    cart:        'pdg_cart',
    admin:       'pdg_admin',
    financial:   'pdg_financial',
    company:     'pdg_company',
    media:       'pdg_media',
    crm:         'pdg_crm',
    calendar:    'pdg_calendar',
    chat:        'pdg_chat',
  };

  // ── UTILS ──────────────────────────────────────────
  const uid = () => `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const get = key => { try { return JSON.parse(localStorage.getItem(key)) || null; } catch { return null; } };
  const set = (key, val) => localStorage.setItem(key, JSON.stringify(val));
  const escapeHTML = (str) => {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  // ── SEED DATA ──────────────────────────────────────
  const SEED_PRODUCTS = [
    // Clássica
    {
      id: 'c001', collectionId: 'classica', name: 'Noir de Minuit',
      price: 189.90, description: 'Uma fragrância que evoca a magia das noites parisienses. Notas profundas e envolventes que permanecem na memória.',
      olfactiveFamily: 'amadeirado', notes: 'Oud, Sândalo, Âmbar Negro, Baunilha',
      topNotes: 'Pimenta Preta, Bergamota', middleNotes: 'Rosa Negra, Oud', baseNotes: 'Sândalo, Âmbar Negro, Baunilha',
      burnTime: '60–70 horas', vessel: 'Pote de Vidro Âmbar', weight: '300g',
      featured: true, featuredOrder: 1, featuredText: 'Lançamento de Inverno', promoPrice: 159.90, active: true, image: 'assets/images/prod_c001.jpg', imageSec: null,
    },
    {
      id: 'c002', collectionId: 'classica', name: 'Rosa Imperiale',
      price: 165.00, description: 'A essência da elegância floral. Uma rosa em plena floração, capturada para sempre.',
      olfactiveFamily: 'floral', notes: 'Rosa Turca, Peônia, Cedro Branco, Almíscar',
      topNotes: 'Folhas Verdes, Lírio do Vale', middleNotes: 'Rosa Turca, Peônia', baseNotes: 'Cedro Branco, Almíscar',
      burnTime: '55–65 horas', vessel: 'Pote de Cerâmica Branca', weight: '280g',
      featured: true, featuredOrder: 2, featuredText: 'Edição Limitada', promoPrice: 140.00, active: true, image: 'assets/images/prod_c002.jpg', imageSec: null,
    },
    {
      id: 'c003', collectionId: 'classica', name: 'Bergamota & Ouro',
      price: 155.00, description: 'Frescor cítrico com profundidade dourada. O equilíbrio perfeito entre leveza e sofisticação.',
      olfactiveFamily: 'citrico', notes: 'Bergamota, Limão Siciliano, Âmbar, Benjoim',
      topNotes: 'Bergamota, Limão Siciliano', middleNotes: 'Flor de Laranjeira, Jasmim', baseNotes: 'Âmbar, Benjoim',
      burnTime: '50–60 horas', vessel: 'Pote de Vidro Transparente', weight: '260g',
      featured: false, active: true, image: 'assets/images/prod_c001.jpg', imageSec: null,
    },
    {
      id: 'c004', collectionId: 'classica', name: 'Velvet Oud',
      price: 210.00, description: 'O lendário Oud transformado em ritual sensorial. Intenso, misterioso e inesquecível.',
      olfactiveFamily: 'oriental', notes: 'Oud, Safran, Rosa, Patchouli, Sândalo',
      topNotes: 'Açafrão, Cravo', middleNotes: 'Rosa Damascena, Oud', baseNotes: 'Patchouli, Sândalo, Couro',
      burnTime: '65–75 horas', vessel: 'Pote de Vidro Escurecido', weight: '320g',
      featured: true, active: true, image: 'assets/images/prod_c004.jpg', imageSec: null,
    },
    // Lembrancinhas
    {
      id: 'l001', collectionId: 'lembrancinhas', name: 'Mini Cítrus',
      price: 45.00, description: 'A fragrância perfeita para presentear. Pequena, mas com toda a essência da Pulo da Gata.',
      olfactiveFamily: 'citrico', notes: 'Laranja Doce, Lima, Cedro',
      topNotes: 'Laranja Doce, Lima', middleNotes: 'Gengibre', baseNotes: 'Cedro, Almíscar',
      burnTime: '20–25 horas', vessel: 'Mini Pote de Vidro', weight: '80g',
      featured: true, active: true, image: 'assets/images/prod_l001.jpg', imageSec: null,
    },
    {
      id: 'l002', collectionId: 'lembrancinhas', name: 'Florzinha',
      price: 48.00, description: 'Uma pequena celebração da natureza. Ideal para casamentos, batizados e momentos especiais.',
      olfactiveFamily: 'floral', notes: 'Jasmim, Peônia, Almíscar Branco',
      topNotes: 'Pera, Maçã Verde', middleNotes: 'Jasmim, Peônia', baseNotes: 'Almíscar Branco',
      burnTime: '22–28 horas', vessel: 'Mini Pote de Cerâmica', weight: '85g',
      featured: true, active: true, image: 'assets/images/prod_c002.jpg', imageSec: null,
    },
    {
      id: 'l003', collectionId: 'lembrancinhas', name: 'Dulce Ambar',
      price: 52.00, description: 'Doce e acolhedor como um abraço. Perfeito para lembranças de momentos únicos.',
      olfactiveFamily: 'oriental', notes: 'Baunilha, Âmbar, Tonka, Caramelo',
      topNotes: 'Amêndoa Doce', middleNotes: 'Caramelo, Fava Tonka', baseNotes: 'Baunilha, Âmbar',
      burnTime: '20–25 horas', vessel: 'Mini Pote Dourado', weight: '90g',
      featured: false, active: true, image: 'assets/images/prod_l001.jpg', imageSec: null,
    },
    // Potes
    {
      id: 'p001', collectionId: 'potes', name: 'Grand Âmbar',
      price: 245.00, description: 'O nosso maior formato, para quem quer que a experiência dure ainda mais. Uma obra de arte para o lar.',
      olfactiveFamily: 'amadeirado', notes: 'Âmbar, Oud, Sândalo, Patchouli Escuro',
      topNotes: 'Especiarias Quentes', middleNotes: 'Oud, Resinas', baseNotes: 'Âmbar, Sândalo, Patchouli',
      burnTime: '90–100 horas', vessel: 'Pote de Cerâmica Preta Artesanal', weight: '500g',
      featured: true, active: true, image: 'assets/images/col_potes.jpg', imageSec: null,
    },
    {
      id: 'p002', collectionId: 'potes', name: 'Terra Cotta',
      price: 195.00, description: 'A rusticidade do barro encontra a sofisticação das notas aromáticas mais nobres.',
      olfactiveFamily: 'amadeirado', notes: 'Vetiver, Patchouli, Cedro, Terra Molhada',
      topNotes: 'Folhas de Figo, Laranja Amarga', middleNotes: 'Terra Molhada, Lírio', baseNotes: 'Vetiver, Patchouli, Cedro',
      burnTime: '75–85 horas', vessel: 'Pote de Cerâmica Terracota', weight: '400g',
      featured: false, active: true, image: 'assets/images/col_potes.jpg', imageSec: null,
    },
    // Natal
    {
      id: 'n001', collectionId: 'natal', name: 'Noite de Neve',
      price: 175.00, description: 'O Natal em estado puro. Canela, cravo e notas aquáticas que evocam noites frias e aconchegantes.',
      olfactiveFamily: 'oriental', notes: 'Canela, Cravo, Pinho, Almíscar Aquático, Baunilha',
      topNotes: 'Pinho Congelado, Acorde Aquático', middleNotes: 'Canela, Cravo', baseNotes: 'Baunilha, Almíscar',
      burnTime: '60–70 horas', vessel: 'Pote de Vidro com Tampa Dourada', weight: '300g',
      featured: true, active: true, image: 'assets/images/col_natal.jpg', imageSec: null,
    },
    {
      id: 'n002', collectionId: 'natal', name: 'Resina de Ouro',
      price: 190.00, description: 'Incenso e mirra reimaginados para o Natal contemporâneo. Um presente de luxo.',
      olfactiveFamily: 'oriental', notes: 'Incenso, Mirra, Âmbar, Ouro Líquido',
      topNotes: 'Pimenta Rosa, Cítricos', middleNotes: 'Incenso, Olíbano', baseNotes: 'Mirra, Âmbar, Mel',
      burnTime: '65–75 horas', vessel: 'Pote de Vidro Dourado Fosco', weight: '320g',
      featured: true, active: true, image: 'assets/images/col_natal.jpg', imageSec: null,
    },
    // Acessórios para Upsell
    {
      id: 'a001', collectionId: 'acessorios', name: 'Fósforos Longos de Luxo',
      price: 35.00, description: 'Caixa elegante com 50 fósforos longos, perfeitos para acender suas velas até o final sem queimar os dedos.',
      olfactiveFamily: 'n/a', notes: 'Acessório',
      topNotes: '-', middleNotes: '-', baseNotes: '-',
      burnTime: '-', vessel: 'Caixa Preta com Detalhes em Ouro', weight: '50g',
      featured: false, active: true, image: 'assets/images/placeholder.jpg', imageSec: null,
    },
    {
      id: 'a002', collectionId: 'acessorios', name: 'Aparador de Pavio',
      price: 85.00, description: 'Ferramenta essencial em aço inoxidável fosco para manter a queima da sua vela limpa e prolongada.',
      olfactiveFamily: 'n/a', notes: 'Acessório',
      topNotes: '-', middleNotes: '-', baseNotes: '-',
      burnTime: '-', vessel: 'Metal Fosco Escuro', weight: '120g',
      featured: false, active: true, image: 'assets/images/placeholder.jpg', imageSec: null,
    }
  ];

  const SEED_COLLECTIONS = [
    { id: 'classica',      name: 'Clássica',      description: 'Fragrâncias atemporais de luxo',        image: 'assets/images/col_classica.jpg',      active: true },
    { id: 'lembrancinhas', name: 'Lembrancinhas', description: 'Pequenos presentes, grandes memórias',   image: 'assets/images/col_lembrancinhas.jpg', active: true },
    { id: 'potes',         name: 'Potes',         description: 'Arte artesanal em cerâmica',             image: 'assets/images/col_potes.jpg',         active: true },
    { id: 'natal',         name: 'Natal',         description: 'Edição especial de fim de ano',          image: 'assets/images/col_natal.jpg',         active: true },
    { id: 'acessorios',    name: 'Acessórios',    description: 'Rituais completos de luz',               image: 'assets/images/placeholder.jpg',       active: true },
  ];

  // Slots de mídia do site — chave → label legível
  const MEDIA_SLOTS = [
    { key: 'hero_bg',       label: 'Hero — Imagem de Fundo',       page: 'Home',          ratio: '16:9' },
    { key: 'story_bg',      label: 'Nossa História — Foto Lateral', page: 'Home',          ratio: '4:5' },
    { key: 'newsletter_bg', label: 'Newsletter — Foto Lateral',     page: 'Home',          ratio: '4:5' },
    { key: 'col_classica',  label: 'Capa — Coleção Clássica',       page: 'Coleções',      ratio: '3:4' },
    { key: 'col_lembrancinhas', label: 'Capa — Lembrancinhas',      page: 'Coleções',      ratio: '3:4' },
    { key: 'col_potes',     label: 'Capa — Coleção Potes',          page: 'Coleções',      ratio: '3:4' },
    { key: 'col_natal',     label: 'Capa — Coleção Natal',          page: 'Coleções',      ratio: '3:4' },
  ];

  const SEED_COMPANY = {
    name: 'Pulo da Gata',
    tagline: 'Onde a Luz encontra o Legado',
    email: 'contato@pulodagata.com.br',
    phone: '(00) 00000-0000',
    instagram: '@pulodagata',
    story: 'Nascida da paixão pelo artesanato e pela arte olfativa, a Pulo da Gata é um ateliê dedicado à criação de velas aromáticas únicas. Cada peça é feita à mão com ingredientes selecionados, combinando técnicas tradicionais com fragrâncias contemporâneas para criar experiências sensoriais inesquecíveis.',
    founded: '2024',
  };

  const SEED_ADMIN = {
    username: 'admin',
    passwordHash: btoa('admin'),
    loggedIn: false,
  };

  // ── INIT ────────────────────────────────────────────
  const init = async () => {
    // Forçando reset temporário
    // resetSeed();
    
    if (!localStorage.getItem(KEYS.products)) {
      set(KEYS.products, SEED_PRODUCTS);
    }
    if (!localStorage.getItem(KEYS.collections)) {
      set(KEYS.collections, SEED_COLLECTIONS);
    }
    if (!localStorage.getItem(KEYS.financial)) {
      set(KEYS.financial, { suppliers: [], materials: [], productCosts: [] });
    }
    
    // Background Sync with Firebase (if active)
    try {
      const { db, collection, getDocs, onSnapshot } = await import('/js/firebase-config.js');
      const snap = await getDocs(collection(db, 'products'));
      if (!snap.empty) {
        const firestoreProducts = [];
        snap.forEach(doc => firestoreProducts.push({ id: doc.id, ...doc.data() }));
        set(KEYS.products, firestoreProducts);
      }
      // Sync de Chat em Tempo Real
      onSnapshot(collection(db, 'chats'), (snapshot) => {
        const data = get(KEYS.chat) || {};
        let updated = false;
        snapshot.forEach(doc => {
          const remoteConv = doc.data();
          const localConv = data[remoteConv.clientId];
          // Atualiza localmente se for mais novo ou não existir
          if (!localConv || new Date(remoteConv.lastUpdated) >= new Date(localConv.lastUpdated)) {
            data[remoteConv.clientId] = remoteConv;
            updated = true;
          }
        });
        if (updated) {
          set(KEYS.chat, data);
          window.dispatchEvent(new CustomEvent('chatUpdated', { detail: { sync: true } }));
        }
      });
      
      // Sync de Collections
      const colSnap = await getDocs(collection(db, 'collections'));
      if (!colSnap.empty) {
        const firestoreCollections = [];
        colSnap.forEach(doc => firestoreCollections.push({ id: doc.id, ...doc.data() }));
        set(KEYS.collections, firestoreCollections);
      }
      
      // Sync de Media
      const mediaSnap = await getDocs(collection(db, 'media'));
      if (!mediaSnap.empty) {
        const mediaLocal = get(KEYS.media) || {};
        mediaSnap.forEach(doc => {
          mediaLocal[doc.id] = doc.data().dataUrl;
        });
        set(KEYS.media, mediaLocal);
      }

      
    } catch (e) {
      console.log('Firebase Sync: Firestore não configurado ou indisponível. Usando fallback local.');
    }

    if (!get(KEYS.company))     set(KEYS.company,     SEED_COMPANY);
    if (!get(KEYS.admin))       set(KEYS.admin,       SEED_ADMIN);
    if (!get(KEYS.cart))        set(KEYS.cart,        []);
    if (!get(KEYS.media))       set(KEYS.media,       {});
    if (!get(KEYS.crm))         set(KEYS.crm,         { clientes: [], pedidos: [] });
    if (!get(KEYS.calendar))    set(KEYS.calendar,    { events: [] });
    if (!get(KEYS.chat))        set(KEYS.chat,        {});
  };

  const resetSeed = () => {
    set(KEYS.products,    SEED_PRODUCTS);
    set(KEYS.collections, SEED_COLLECTIONS);
    set(KEYS.company,     SEED_COMPANY);
    // Não vamos resetar o carrinho para não perder itens do cliente
  };

  // ── PRODUCTS ───────────────────────────────────────
  const products = {
    all:           () => get(KEYS.products) || [],
    active:        () => products.all().filter(p => p.active !== false),
    byCollection:  col => products.active().filter(p => p.collectionId === col),
    byCollectionAll: col => products.all().filter(p => p.collectionId === col),
    byId:          id => products.all().find(p => p.id === id) || null,
    featured:      () => products.active().filter(p => p.featured),
    byFamily:      family => family === 'todos' ? products.active() : products.active().filter(p => p.olfactiveFamily === family),
    save: async product => {
      const all = products.all();
      const idx = all.findIndex(p => p.id === product.id);
      
      if (!product.id) product.id = uid(); // Garantia de ID
      
      if (idx >= 0) all[idx] = product;
      else all.push(product);
      
      set(KEYS.products, all);
      
      // Firebase Sync
      try {
        const { db, doc, setDoc } = await import('/js/firebase-config.js');
        await setDoc(doc(db, 'products', product.id), product);
      } catch (err) {
        console.warn('Firebase Sync falhou no save. Usando apenas localStorage.', err);
      }
    },
    remove: id => set(KEYS.products, products.all().filter(p => p.id !== id)),
    toggleActive: id => {
      const p = products.byId(id);
      if (p) { p.active = !p.active; products.save(p); }
    },
  };

  // ── COLLECTIONS ────────────────────────────────────
  const collections = {
    all:    ()  => get(KEYS.collections) || SEED_COLLECTIONS,
    active: ()  => collections.all().filter(c => c.active !== false),
    byId:   id  => collections.all().find(c => c.id === id) || null,
    mediaSlots: () => MEDIA_SLOTS,
    save: async col => {
      const all = collections.all();
      const idx = all.findIndex(c => c.id === col.id);
      if (idx >= 0) all[idx] = col;
      else {
        // gera slug a partir do nome
        const slug = col.name
          .toLowerCase()
          .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_|_$/g, '');
        col.id = col.id || slug || uid();
        all.push(col);
      }
      set(KEYS.collections, all);
      
      // Firebase Sync
      try {
        const { db, doc, setDoc } = await import('/js/firebase-config.js');
        await setDoc(doc(db, 'collections', col.id), col);
      } catch (err) {
        console.warn('Firebase Sync falhou na collection. Usando local.', err);
      }
    },
    remove: id => set(KEYS.collections, collections.all().filter(c => c.id !== id)),
    toggleActive: id => {
      const c = collections.byId(id);
      if (c) { c.active = !c.active; collections.save(c); }
    },
  };

  // ── MEDIA MANAGER ──────────────────────────────────
  const media = {
    all:      ()    => get(KEYS.media) || {},
    get:      key   => (get(KEYS.media) || {})[key] || null,
    set:      async (key, dataUrl) => {
      const m = media.all();
      m[key] = dataUrl;
      set(KEYS.media, m);
      
      try {
        const { db, doc, setDoc } = await import('/js/firebase-config.js');
        await setDoc(doc(db, 'media', key), { dataUrl });
      } catch (err) {
        console.warn('Firebase Sync falhou no media.', err);
      }
    },
    remove:   async key   => {
      const m = media.all();
      delete m[key];
      set(KEYS.media, m);
      
      try {
        const { db, doc, deleteDoc } = await import('/js/firebase-config.js');
        await deleteDoc(doc(db, 'media', key));
      } catch (err) {
        console.warn('Firebase Sync falhou ao remover media.', err);
      }
    },
    slots:    ()    => MEDIA_SLOTS,
    // Retorna src resolvida: media manager > fallback estático
    resolve:  (key, fallback) => media.get(key) || fallback || null,
  };

  // ── CHAT ─────────────────────────────────────────────
  const chat = {
    getAll: () => get(KEYS.chat) || {},
    getConversation: (clientId) => {
      const data = chat.getAll();
      if (!data[clientId]) {
        data[clientId] = {
          clientId,
          messages: [{
            id: uid(),
            sender: 'system',
            text: 'Seja bem-vindo(a) ao Ateliê!\nNo momento, nossa equipe pode estar imersa no processo de criação artesanal das nossas peças. Por isso, este canal funciona de forma assíncrona: deixe sua dúvida ou solicitação abaixo que responderemos com todo o carinho o mais breve possível.',
            timestamp: new Date().toISOString()
          }],
          lastUpdated: new Date().toISOString(),
          unreadAdmin: false,
          unreadClient: true
        };
        set(KEYS.chat, data);
        chat.syncFirebase(data[clientId]);
      }
      return data[clientId];
    },
    sendMessage: (clientId, sender, text) => {
      const data = chat.getAll();
      const conv = data[clientId] || chat.getConversation(clientId);
      conv.messages.push({
        id: uid(),
        sender,
        text,
        timestamp: new Date().toISOString()
      });
      conv.lastUpdated = new Date().toISOString();
      if (sender === 'client') conv.unreadAdmin = true;
      else if (sender === 'admin') conv.unreadClient = true;
      data[clientId] = conv;
      set(KEYS.chat, data);
      window.dispatchEvent(new CustomEvent('chatUpdated', { detail: { clientId } }));
      chat.syncFirebase(conv);
    },
    markAsRead: (clientId, by) => {
      const data = chat.getAll();
      if (data[clientId]) {
        let changed = false;
        if (by === 'admin' && data[clientId].unreadAdmin) {
          data[clientId].unreadAdmin = false;
          changed = true;
        }
        if (by === 'client' && data[clientId].unreadClient) {
          data[clientId].unreadClient = false;
          changed = true;
        }
        if (changed) {
          set(KEYS.chat, data);
          window.dispatchEvent(new CustomEvent('chatUpdated', { detail: { clientId } }));
          chat.syncFirebase(data[clientId]);
        }
      }
    },
    syncFirebase: async (conv) => {
      try {
        const { db, doc, setDoc } = await import('/js/firebase-config.js');
        await setDoc(doc(db, 'chats', conv.clientId), conv);
      } catch (err) {
        console.warn('Firebase Sync falhou no chat.', err);
      }
    }
  };

  // ── CART ───────────────────────────────────────────
  const cart = {
    items: () => get(KEYS.cart) || [],
    count: () => cart.items().reduce((sum, i) => sum + i.quantity, 0),
    total: () => cart.items().reduce((sum, item) => {
      const product = products.byId(item.productId);
      if (!product) return sum;
      const client = crm.getLoggedClient();
      const discount = client ? crm.getDiscountForNivel(client.nivel) : 0;
      return sum + (product.price * (1 - discount) * item.quantity);
    }, 0),
    add: productId => {
      const items = cart.items();
      const idx = items.findIndex(i => i.productId === productId);
      if (idx >= 0) items[idx].quantity += 1;
      else items.push({ productId, quantity: 1 });
      set(KEYS.cart, items);
      window.dispatchEvent(new CustomEvent('cartUpdated'));
    },
    remove: productId => {
      set(KEYS.cart, cart.items().filter(i => i.productId !== productId));
      window.dispatchEvent(new CustomEvent('cartUpdated'));
    },
    updateQty: (productId, qty) => {
      const items = cart.items();
      const idx = items.findIndex(i => i.productId === productId);
      if (idx >= 0) {
        if (qty <= 0) items.splice(idx, 1);
        else items[idx].quantity = qty;
      }
      set(KEYS.cart, items);
      window.dispatchEvent(new CustomEvent('cartUpdated'));
    },
    clear: () => { set(KEYS.cart, []); window.dispatchEvent(new CustomEvent('cartUpdated')); },
  };

  // ── COMPANY ────────────────────────────────────────
  const company = {
    get:  ()     => get(KEYS.company) || SEED_COMPANY,
    save: data   => set(KEYS.company, { ...company.get(), ...data }),
  };

  // ── ADMIN ──────────────────────────────────────────
  const admin = {
    login: async (email, password) => {
      // Login estático solicitado pelo usuário
      if (email === 'admin' && password === 'admin') {
        sessionStorage.setItem('pdg_admin_session', 'true');
        sessionStorage.setItem('pdg_admin_uid', 'local_admin');
        return { success: true };
      }

      try {
        const { auth, signInWithEmailAndPassword, db, doc, getDoc } = await import('/js/firebase-config.js');
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Verificar se é admin
        const adminDoc = await getDoc(doc(db, 'admins', user.uid));
        if (adminDoc.exists() && adminDoc.data().role === 'admin') {
          sessionStorage.setItem('pdg_admin_session', 'true');
          sessionStorage.setItem('pdg_admin_uid', user.uid);
          return { success: true };
        } else {
          // Deslogar imediatamente se não for admin
          const { signOut } = await import('/js/firebase-config.js');
          await signOut(auth);
          return { success: false, message: 'Usuário não tem privilégios de administrador.' };
        }
      } catch (error) {
        if (email === 'admin@pulodagata.com.br' && password === 'admin') {
          sessionStorage.setItem('pdg_admin_session', 'true');
          sessionStorage.setItem('pdg_admin_uid', 'local_admin');
          return { success: true };
        }
        return { success: false, message: 'Credenciais inválidas.' };
      }
    },
    isLoggedIn: () => sessionStorage.getItem('pdg_admin_session') === 'true',
    logout: async () => {
      try {
        const { auth, signOut } = await import('/js/firebase-config.js');
        await signOut(auth);
      } catch(e) {}
      sessionStorage.removeItem('pdg_admin_session');
      sessionStorage.removeItem('pdg_admin_uid');
    },
  };

  // ── FINANCIAL ──────────────────────────────────────
  const financial = {
    get: () => get(KEYS.financial) || { suppliers: [], materials: [], productCosts: [] },
    suppliers: {
      all: () => financial.get().suppliers,
      save: supplier => {
        const f = financial.get();
        const idx = f.suppliers.findIndex(s => s.id === supplier.id);
        if (idx >= 0) f.suppliers[idx] = supplier;
        else f.suppliers.push({ ...supplier, id: uid() });
        set(KEYS.financial, f);
      },
      remove: id => {
        const f = financial.get();
        f.suppliers = f.suppliers.filter(s => s.id !== id);
        set(KEYS.financial, f);
      },
    },
    materials: {
      all: () => financial.get().materials,
      save: material => {
        const f = financial.get();
        const idx = f.materials.findIndex(m => m.id === material.id);
        if (idx >= 0) f.materials[idx] = material;
        else f.materials.push({ ...material, id: uid() });
        set(KEYS.financial, f);
      },
      remove: id => {
        const f = financial.get();
        f.materials = f.materials.filter(m => m.id !== id);
        set(KEYS.financial, f);
      },
    },
    costs: {
      all:       () => financial.get().productCosts,
      byProduct: productId => financial.get().productCosts.filter(c => c.productId === productId),
      save: cost => {
        const f = financial.get();
        const idx = f.productCosts.findIndex(c => c.id === cost.id);
        if (idx >= 0) f.productCosts[idx] = cost;
        else f.productCosts.push({ ...cost, id: uid() });
        set(KEYS.financial, f);
      },
      remove: id => {
        const f = financial.get();
        f.productCosts = f.productCosts.filter(c => c.id !== id);
        set(KEYS.financial, f);
      },
      totalForProduct: productId =>
        financial.costs.byProduct(productId).reduce((sum, c) => sum + (c.totalCost || 0), 0),
      marginForProduct: productId => {
        const product = products.byId(productId);
        if (!product) return null;
        const cost = financial.costs.totalForProduct(productId);
        return cost > 0 ? ((product.price - cost) / product.price * 100).toFixed(1) : null;
      },
    },
  };

  // ── CRM ──────────────────────────────────────────────
  const NIVEL_DISCOUNT = { basico: 0, nivel1: 0.05, nivel2: 0.10, nivel3: 0.15 };

  const crm = {
    get: () => get(KEYS.crm) || { clientes: [], pedidos: [] },
    getLoggedClient: () => {
      const data = localStorage.getItem('pdg_client_session');
      return data ? JSON.parse(data) : null;
    },
    setLoggedClient: (clientObj) => {
      if (clientObj) localStorage.setItem('pdg_client_session', JSON.stringify(clientObj));
      else localStorage.removeItem('pdg_client_session');
    },
    getDiscountForNivel: (nivel) => NIVEL_DISCOUNT[nivel] || 0,
    auth: {
      login: async (email, password) => {
        try {
          const { auth, signInWithEmailAndPassword, db, doc, getDoc } = await import('/js/firebase-config.js');
          const userCredential = await signInWithEmailAndPassword(auth, email, password);
          const user = userCredential.user;
          const docRef = doc(db, 'clientes', user.uid);
          const docSnap = await getDoc(docRef);
          let clientData = null;
          if (docSnap.exists()) {
             clientData = docSnap.data();
          } else {
             clientData = { id: user.uid, name: email.split('@')[0], email: email, nivel: 'basico' };
          }
          crm.setLoggedClient(clientData);
          return { success: true, client: clientData };
        } catch (error) {
          return { success: false, message: 'Email ou senha incorretos.' };
        }
      },
      register: async (userData) => {
        try {
          const { auth, createUserWithEmailAndPassword, db, doc, setDoc } = await import('/js/firebase-config.js');
          const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
          const user = userCredential.user;
          
          const newClient = {
            id: user.uid,
            name: userData.name,
            email: userData.email,
            phone: userData.phone || '',
            nivel: 'basico'
          };
          
          await setDoc(doc(db, 'clientes', user.uid), newClient);
          crm.setLoggedClient(newClient);
          return { success: true, client: newClient };
        } catch (error) {
          let msg = 'Erro ao criar conta.';
          if (error.code === 'auth/email-already-in-use') msg = 'Email já cadastrado.';
          else if (error.code === 'auth/weak-password') msg = 'Senha muito fraca.';
          return { success: false, message: msg };
        }
      },
      logout: async () => {
        try {
          const { auth, signOut } = await import('/js/firebase-config.js');
          await signOut(auth);
        } catch(e) {}
        crm.setLoggedClient(null);
      }
    },
    clientes: {
      all: () => crm.get().clientes,
      byId: id => crm.get().clientes.find(c => c.id === id) || null,
      save: cliente => {
        if (!cliente.nivel) cliente.nivel = 'basico';
        const d = crm.get();
        const idx = d.clientes.findIndex(c => c.id === cliente.id);
        if (idx >= 0) d.clientes[idx] = cliente;
        else d.clientes.push({ ...cliente, id: uid() });
        set(KEYS.crm, d);
      },
      remove: id => {
        const d = crm.get();
        d.clientes = d.clientes.filter(c => c.id !== id);
        d.pedidos = d.pedidos.filter(p => p.clientId !== id);
        set(KEYS.crm, d);
      }
    },
    pedidos: {
      all: () => crm.get().pedidos,
      byClient: clientId => crm.get().pedidos.filter(p => p.clientId === clientId),
      byId: id => crm.get().pedidos.find(p => p.id === id) || null,
      save: pedido => {
        const d = crm.get();
        const idx = d.pedidos.findIndex(p => p.id === pedido.id);
        const newPedido = { ...pedido };
        if (idx >= 0) {
          d.pedidos[idx] = newPedido;
        } else {
          newPedido.id = uid();
          d.pedidos.push(newPedido);
        }
        set(KEYS.crm, d);
        return newPedido;
      },
      remove: id => {
        const d = crm.get();
        d.pedidos = d.pedidos.filter(p => p.id !== id);
        set(KEYS.crm, d);
      }
    }
  };

  // ── CALENDAR ─────────────────────────────────────────
  const calendar = {
    get: () => get(KEYS.calendar) || { events: [] },
    events: {
      all: () => calendar.get().events,
      save: ev => {
        const d = calendar.get();
        const idx = d.events.findIndex(e => e.id === ev.id);
        if (idx >= 0) d.events[idx] = ev;
        else d.events.push({ ...ev, id: ev.id || uid() });
        set(KEYS.calendar, d);
      },
      remove: id => {
        const d = calendar.get();
        d.events = d.events.filter(e => e.id !== id);
        set(KEYS.calendar, d);
      },
      removeByRefId: refId => {
        const d = calendar.get();
        d.events = d.events.filter(e => e.refId !== refId);
        set(KEYS.calendar, d);
      }
    }
  };

  return { init, resetSeed, products, collections, media, cart, company, admin, financial, crm, calendar, chat, escapeHTML };
})();
