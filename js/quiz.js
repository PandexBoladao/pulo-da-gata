/* =====================================================
   PULO DA GATA — quiz.js
   ===================================================== */

const QUIZ_DATA = [
  {
    question: "O que você busca em uma fragrância?",
    options: [
      { text: "Relaxamento profundo e conforto", value: "amadeirado", icon: "🪵" },
      { text: "Energia, frescor e vitalidade", value: "citrico", icon: "🍋" },
      { text: "Romance, leveza e elegância", value: "floral", icon: "🌸" },
      { text: "Mistério, intensidade e sofisticação", value: "oriental", icon: "✨" }
    ]
  },
  {
    question: "Qual o seu momento ideal do dia?",
    options: [
      { text: "Uma manhã ensolarada de domingo", value: "citrico", icon: "☀️" },
      { text: "Um final de tarde tranquilo", value: "floral", icon: "🌅" },
      { text: "Uma noite elegante e aconchegante", value: "oriental", icon: "🌙" },
      { text: "Uma madrugada chuvosa com um bom livro", value: "amadeirado", icon: "🌧️" }
    ]
  },
  {
    question: "Escolha uma textura ou elemento:",
    options: [
      { text: "Veludo escuro ou couro", value: "oriental", icon: "🧥" },
      { text: "Seda suave ou pétalas", value: "floral", icon: "🎀" },
      { text: "Linho fresco ou água", value: "citrico", icon: "💧" },
      { text: "Madeira rústica ou terra", value: "amadeirado", icon: "🍂" }
    ]
  }
];

let currentStep = 0;
let answers = { amadeirado: 0, citrico: 0, floral: 0, oriental: 0 };

function initQuiz() {
  renderStep();
}

function renderStep() {
  const app = document.getElementById('quizApp');
  if (!app) return;

  if (currentStep < QUIZ_DATA.length) {
    const data = QUIZ_DATA[currentStep];
    app.innerHTML = `
      <div class="animate-fade-up">
        <p class="quiz-progress">Pergunta ${currentStep + 1} de ${QUIZ_DATA.length}</p>
        <h2 class="quiz-question">${data.question}</h2>
        <div class="quiz-options">
          ${data.options.map((opt, i) => `
            <button class="quiz-btn" onclick="selectOption('${opt.value}')">
              <span>${opt.icon}</span> ${opt.text}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  } else {
    showResult();
  }
}

function selectOption(value) {
  answers[value]++;
  currentStep++;
  renderStep();
}

function showResult() {
  const app = document.getElementById('quizApp');
  
  // Encontrar o perfil vencedor
  let max = 0;
  let winnerProfile = 'amadeirado';
  for (const [key, val] of Object.entries(answers)) {
    if (val > max) {
      max = val;
      winnerProfile = key;
    }
  }

  // Filtrar produtos ativos por família olfativa
  const recommended = DB.products.byFamily(winnerProfile);
  let product = recommended.length > 0 ? recommended[0] : DB.products.active()[0];

  const imgSrc = product.image || `assets/images/${product.id}.jpg`;

  app.innerHTML = `
    <div class="animate-fade-up">
      <p class="quiz-progress">O seu resultado</p>
      <img src="${imgSrc}" alt="${product.name}" class="quiz-result-img" onerror="this.src='assets/images/placeholder.jpg'">
      <h2 class="quiz-result-title">${product.name}</h2>
      <p class="quiz-result-desc">Com base nas suas escolhas, descobrimos que a sua essência pertence à família <strong>${winnerProfile.toUpperCase()}</strong>. A ${product.name} é a escolha perfeita para criar o clima que você deseja.</p>
      
      <div style="display:flex; gap:1rem; justify-content:center;">
        <button class="btn btn-gold-fill" onclick="window.location.href='produto.html?id=${product.id}'" style="padding:1rem 2rem;">Ver Detalhes</button>
        <button class="btn btn-gold" onclick="window.location.href='catalogo.html'" style="padding:1rem 2rem;">Ver Catálogo</button>
      </div>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', initQuiz);
