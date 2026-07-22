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
  const tabLogin = document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabRegister');

  if (tab === 'login') {
    formLogin.classList.remove('hidden');
    formRegister.classList.add('hidden');
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
  } else {
    formLogin.classList.add('hidden');
    formRegister.classList.remove('hidden');
    tabLogin.classList.remove('active');
    tabRegister.classList.add('active');
  }
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const pass = document.getElementById('loginPassword').value;

  const res = DB.crm.auth.login(email, pass);
  if (res.success) {
    showToast('Login realizado com sucesso!');
    // Recarrega a página para atualizar a navbar e mostrar o painel
    setTimeout(() => location.reload(), 800);
  } else {
    showToast(res.message || 'Erro ao fazer login.');
  }
}

function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const phone = document.getElementById('regPhone').value;
  const password = document.getElementById('regPassword').value;

  if (password.length < 4) {
    showToast('A senha deve ter pelo menos 4 caracteres.');
    return;
  }

  const res = DB.crm.auth.register({ name, email, phone, password });
  if (res.success) {
    showToast('Conta criada com sucesso!');
    setTimeout(() => location.reload(), 800);
  } else {
    showToast(res.message || 'Erro ao criar conta.');
  }
}

function handleLogout() {
  DB.crm.auth.logout();
  showToast('Desconectado com sucesso.');
  setTimeout(() => location.reload(), 800);
}
