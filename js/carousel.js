/* =====================================================
   FEATURED CAROUSEL (Slider)
   ===================================================== */

let carouselInterval;
let currentSlide = 0;

function renderFeaturedCarousel() {
  const mount = document.getElementById('featuredCarouselMount');
  if (!mount) return;

  // Obter produtos em destaque ativos
  let featured = DB.products.all().filter(p => p.featured && p.active !== false);
  
  if (featured.length === 0) {
    mount.innerHTML = '';
    return;
  }

  // Ordenar pela posição configurada
  featured.sort((a, b) => {
    const orderA = a.featuredOrder || 0;
    const orderB = b.featuredOrder || 0;
    return orderA - orderB;
  });

  let html = `<div class="container" style="padding-top: calc(var(--navbar-h) + 2rem); margin-bottom: -1rem;"><div class="featured-carousel" id="featuredCarousel" onmouseenter="pauseCarousel()" onmouseleave="resumeCarousel()">`;
  
  // Slides
  featured.forEach((p, index) => {
    const imgSrc = p.image || `assets/images/${p.id}.jpg`;
    
    let priceHtml = '';
    if (p.promoPrice && p.promoPrice < p.price) {
      priceHtml = `
        <span class="carousel-price-old">${fmt.currency(p.price)}</span>
        <span class="carousel-price-new">${fmt.currency(p.promoPrice)}</span>
      `;
    } else {
      priceHtml = `<span class="carousel-price-regular">${fmt.currency(p.price)}</span>`;
    }

    html += `
      <div class="carousel-slide ${index === 0 ? 'active' : ''}" data-index="${index}">
        <div class="carousel-slide__img-wrap">
          <img src="${imgSrc}" class="carousel-slide__img" alt="${p.name}" onerror="this.src=createPlaceholder()">
        </div>
        <div class="carousel-slide__content">
          ${p.featuredText ? `<div class="carousel-tag">${p.featuredText}</div>` : ''}
          <h2 class="carousel-title">${p.name}</h2>
          <div class="carousel-price-wrap">
            ${priceHtml}
          </div>
          <a href="produto.html?id=${p.id}" class="btn btn-gold carousel-btn">Ver Produto</a>
        </div>
      </div>
    `;
  });

  // Controls (dots)
  if (featured.length > 1) {
    html += `<div class="carousel-indicators">`;
    featured.forEach((_, index) => {
      html += `<div class="carousel-dot ${index === 0 ? 'active' : ''}" onclick="goToSlide(${index})"></div>`;
    });
    html += `</div>`;
  }

  html += `</div></div>`; // Close featured-carousel and container
  mount.innerHTML = html;

  // Initialize auto-slide
  currentSlide = 0;
  if (featured.length > 1) {
    resumeCarousel();
  }
}

function nextSlide() {
  const slides = document.querySelectorAll('.carousel-slide');
  const dots = document.querySelectorAll('.carousel-dot');
  if (!slides.length) return;

  slides[currentSlide].classList.remove('active');
  if (dots[currentSlide]) dots[currentSlide].classList.remove('active');

  currentSlide = (currentSlide + 1) % slides.length;

  slides[currentSlide].classList.add('active');
  if (dots[currentSlide]) dots[currentSlide].classList.add('active');
}

function goToSlide(index) {
  const slides = document.querySelectorAll('.carousel-slide');
  const dots = document.querySelectorAll('.carousel-dot');
  if (!slides.length || index < 0 || index >= slides.length) return;

  slides[currentSlide].classList.remove('active');
  if (dots[currentSlide]) dots[currentSlide].classList.remove('active');

  currentSlide = index;

  slides[currentSlide].classList.add('active');
  if (dots[currentSlide]) dots[currentSlide].classList.add('active');
  
  // Reinicia o timer ao clicar
  pauseCarousel();
  resumeCarousel();
}

function pauseCarousel() {
  clearInterval(carouselInterval);
}

function resumeCarousel() {
  clearInterval(carouselInterval);
  carouselInterval = setInterval(nextSlide, 5000);
}

// Injetar chamada quando o script carrega (ou no final do arquivo HTML)
window.addEventListener('DOMContentLoaded', () => {
  renderFeaturedCarousel();
});
