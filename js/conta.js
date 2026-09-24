/* =====================================================
   PULO DA GATA — conta.js
   Lógica da página Minha Conta (Login, Cadastro e Painel)
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {
  checkLoginState();
});

function checkLoginState() {
  const loggedClient = DB.crm.getLoggedClient();
  const unloggedBox = document.getElementById('unloggedBox');
  const loggedBox = document.getElementById('loggedBox');

  if (loggedClient) {
    // Esconder formulários, mostrar painel
    unloggedBox.classList.add('hidden');
    loggedBox.classList.remove('hidden');

    // Preencher dados do painel
    document.getElementById('clientNameTitle').textContent = `Olá, ${loggedClient.name.split(' ')[0]}`;
    
    // Configurar Badge e Desconto
    const nivelMap = {
      'basico': 'Básico',
      'nivel1': 'Nível 1',
      'nivel2': 'Nível 2',
      'nivel3': 'Nível 3'
    };
    const discount = DB.crm.getDiscountForNivel(loggedClient.nivel || 'basico') * 100;
    
    document.getElementById('clientLevelBadge').textContent = nivelMap[loggedClient.nivel || 'basico'];
    document.getElementById('clientDiscountText').textContent = `${discount}% de Desconto Automático`;
  } else {
    // Mostrar formulários, esconder painel
    unloggedBox.classList.remove('hidden');
    loggedBox.classList.add('hidden');
    switchTab('login');
  }
}

function switchTab(tab) {
  const formLogin = document.getElementById('formLogin');
  const formRegister = document.getElementById('formRegister');
  const formAdmin = document.getElementById('formAdmin');
  
  const tabLogin = document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabRegister');
  const tabAdmin = document.getElementById('tabAdmin');

  // Hide all
  if(formLogin) formLogin.classList.add('hidden');
  if(formRegister) formRegister.classList.add('hidden');
  if(formAdmin) formAdmin.classList.add('hidden');
  
  if(tabLogin) tabLogin.classList.remove('active');
  if(tabRegister) tabRegister.classList.remove('active');
  if(tabAdmin) tabAdmin.classList.remove('active');

  // Show selected
  if (tab === 'login') {
    if(formLogin) formLogin.classList.remove('hidden');
    if(tabLogin) tabLogin.classList.add('active');
  } else if (tab === 'register') {
    if(formRegister) formRegister.classList.remove('hidden');
    if(tabRegister) tabRegister.classList.add('active');
  } else if (tab === 'admin') {
    if(formAdmin) formAdmin.classList.remove('hidden');
    if(tabAdmin) tabAdmin.classList.add('active');
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  const originalText = btn.textContent;
  btn.textContent = 'Aguarde...';
  btn.disabled = true;

  const email = document.getElementById('loginEmail').value;
  const pass = document.getElementById('loginPassword').value;

  const res = await DB.crm.auth.login(email, pass);
  if (res.success) {
    showToast('Login realizado com sucesso!');
    // Recarrega a página para atualizar a navbar e mostrar o painel
    setTimeout(() => location.reload(), 800);
  } else {
    btn.textContent = originalText;
    btn.disabled = false;
    showToast(res.message || 'Erro ao fazer login.');
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const phone = document.getElementById('regPhone').value;
  const password = document.getElementById('regPassword').value;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    showToast('Por favor, informe um e-mail válido (ex: seu@email.com).');
    return;
  }

  if (password.length < 6) {
    showToast('A senha deve ter pelo menos 6 caracteres.');
    return;
  }

  const btn = e.target.querySelector('button[type="submit"]');
  const originalText = btn.textContent;
  btn.textContent = 'Aguarde...';
  btn.disabled = true;

  const res = await DB.crm.auth.register({ name, email, phone, password });
  if (res.success) {
    showToast('Conta criada com sucesso!');
    setTimeout(() => location.reload(), 800);
  } else {
    btn.textContent = originalText;
    btn.disabled = false;
    showToast(res.message || 'Erro ao criar conta.');
  }
}

async function handleLogout() {
  await DB.crm.auth.logout();
  showToast('Desconectado com sucesso.');
  setTimeout(() => location.reload(), 800);
}

async function handleAdminLogin(e) {
  e.preventDefault();
  const user = document.getElementById('adminUser').value.trim();
  const pass = document.getElementById('adminPassword').value;

  const btn = e.target.querySelector('button[type="submit"]');
  const originalText = btn.textContent;
  if(btn) { btn.textContent = 'Aguarde...'; btn.disabled = true; }

  const res = await DB.admin.login(user, pass);
  if (res.success) {
    window.location.href = 'admin/dashboard.html';
  } else {
    showToast(res.message || 'Usuário ou senha de administrador incorretos.');
    document.getElementById('adminPassword').value = '';
    document.getElementById('adminPassword').focus();
    if(btn) { btn.textContent = originalText; btn.disabled = false; }
  }
}
