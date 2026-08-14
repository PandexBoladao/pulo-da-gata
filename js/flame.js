/* =====================================================
   PULO DA GATA — flame.js
   Background animado de chama de vela
   Canvas fixo atrás de todo o conteúdo (z-index: -1)
   ===================================================== */

(function () {
  'use strict';

  // ── CONFIG ────────────────────────────────────────────
  const CFG = {
    particleCount:  90,    // Número de partículas de chama
    smokeCount:     18,    // Partículas de fumaça
    fps:            60,
    // Cores da chama (de dentro para fora)
    innerCore:   'rgba(255, 255, 220, ',  // branco-amarelado (núcleo)
    midFlame:    'rgba(255, 180, 30,  ',  // âmbar dourado
    outerFlame:  'rgba(200, 80,  10,  ',  // laranja-vermelho
    tipFlame:    'rgba(120, 20,  5,   ',  // vermelho escuro
    smokeColor:  'rgba(80,  60,  40,  ',  // fumaça marrom-escura
    // Opacidade geral da sobreposição (0 = invisível, 1 = total)
    globalAlpha: 0.55,
  };

  // ── PARTÍCULA ─────────────────────────────────────────
  class Particle {
    constructor(cx, baseY, isSmoke = false) {
      this.cx     = cx;
      this.baseY  = baseY;
      this.isSmoke = isSmoke;
      this.reset(true);
    }

    reset(initial = false) {
      const { cx, baseY, isSmoke } = this;

      // Posição inicial — nasce na base da chama
      this.x  = cx + (Math.random() - 0.5) * 12;
      this.y  = initial ? baseY - Math.random() * 160 : baseY;

      if (isSmoke) {
        this.size   = 6 + Math.random() * 18;
        this.vx     = (Math.random() - 0.5) * 0.6;
        this.vy     = -(0.5 + Math.random() * 0.8);
        this.alpha  = 0.0;
        this.alphaTarget = 0.06 + Math.random() * 0.12;
        this.life   = 0;
        this.maxLife = 140 + Math.random() * 80;
      } else {
        // Camada da chama baseada em posição aleatória
        const tier = Math.random();
        if (tier < 0.12) {
          // Núcleo branco — pequeno e rápido
          this.size   = 2 + Math.random() * 4;
          this.vx     = (Math.random() - 0.5) * 0.5;
          this.vy     = -(2.2 + Math.random() * 1.5);
          this.color  = CFG.innerCore;
          this.alpha  = 0.9;
        } else if (tier < 0.4) {
          // Âmbar dourado — médio
          this.size   = 4 + Math.random() * 8;
          this.vx     = (Math.random() - 0.5) * 0.9;
          this.vy     = -(1.5 + Math.random() * 1.2);
          this.color  = CFG.midFlame;
          this.alpha  = 0.75 + Math.random() * 0.2;
        } else if (tier < 0.75) {
          // Laranja externo
          this.size   = 8 + Math.random() * 14;
          this.vx     = (Math.random() - 0.5) * 1.2;
          this.vy     = -(0.9 + Math.random() * 1.0);
          this.color  = CFG.outerFlame;
          this.alpha  = 0.55 + Math.random() * 0.25;
        } else {
          // Ponta vermelha-escura
          this.size   = 14 + Math.random() * 22;
          this.vx     = (Math.random() - 0.5) * 1.5;
          this.vy     = -(0.4 + Math.random() * 0.7);
          this.color  = CFG.tipFlame;
          this.alpha  = 0.35 + Math.random() * 0.2;
        }
        this.life   = 0;
        this.maxLife = 40 + Math.random() * 60;
      }
    }

    update(time) {
      this.life++;
      const progress = this.life / this.maxLife;

      if (this.isSmoke) {
        // Fumaça: sobe e se expande
        this.x    += this.vx + Math.sin(time * 0.008 + this.y * 0.02) * 0.3;
        this.y    += this.vy;
        this.size += 0.12;
        this.vx   *= 0.998;

        // Fade in/out suave
        if (progress < 0.25) {
          this.alpha = this.alphaTarget * (progress / 0.25);
        } else {
          this.alpha = this.alphaTarget * (1 - (progress - 0.25) / 0.75);
        }
      } else {
        // Chama: sobe com turbulência lateral
        const flicker = Math.sin(time * 0.05 + this.y * 0.03) * 0.8
                      + Math.sin(time * 0.03 + this.y * 0.05) * 0.5;

        this.x  += this.vx + flicker * 0.2;
        this.y  += this.vy;
        // Diminui tamanho e alpha conforme sobe
        this.size  *= 0.993;
        this.alpha *= 0.985;
      }

      // Reinicia quando morta
      if (this.life >= this.maxLife || this.size < 0.3 || this.alpha < 0.01) {
        this.reset();
      }
    }

    draw(ctx) {
      if (this.alpha <= 0.005) return;

      if (this.isSmoke) {
        const grd = ctx.createRadialGradient(
          this.x, this.y, 0,
          this.x, this.y, this.size
        );
        grd.addColorStop(0,   CFG.smokeColor + this.alpha + ')');
        grd.addColorStop(1,   CFG.smokeColor + '0)');
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const grd = ctx.createRadialGradient(
          this.x, this.y, 0,
          this.x, this.y, this.size
        );
        grd.addColorStop(0,   this.color + Math.min(this.alpha, 1) + ')');
        grd.addColorStop(0.5, this.color + Math.min(this.alpha * 0.5, 1) + ')');
        grd.addColorStop(1,   this.color + '0)');
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // ── SISTEMA DE CHAMA ──────────────────────────────────
  class FlameSystem {
    constructor(canvas) {
      this.canvas  = canvas;
      this.ctx     = canvas.getContext('2d');
      this.time    = 0;
      this.raf     = null;
      this.visible = true;

      this.particles = [];
      this.smoke     = [];

      this._buildParticles();
      this._bindVisibility();
    }

    get cx()    { return this.canvas.width  / 2; }
    get baseY() { return this.canvas.height * 0.72; }

    _buildParticles() {
      this.particles = [];
      this.smoke     = [];
      for (let i = 0; i < CFG.particleCount; i++) {
        this.particles.push(new Particle(this.cx, this.baseY, false));
      }
      for (let i = 0; i < CFG.smokeCount; i++) {
        const p = new Particle(this.cx, this.baseY, true);
        // Escalonar posições iniciais
        p.y -= Math.random() * 120;
        this.smoke.push(p);
      }
    }

    _bindVisibility() {
      document.addEventListener('visibilitychange', () => {
        this.visible = !document.hidden;
        if (this.visible) this._tick();
      });
    }

    resize(w, h) {
      this.canvas.width  = w;
      this.canvas.height = h;
      // Reposiciona partículas em relação ao novo centro
      const cx    = this.cx;
      const baseY = this.baseY;
      [...this.particles, ...this.smoke].forEach(p => {
        p.cx    = cx;
        p.baseY = baseY;
      });
    }

    _tick() {
      if (!this.visible) return;
      this.time++;
      this._draw();
      this.raf = requestAnimationFrame(() => this._tick());
    }

    _draw() {
      const { ctx, canvas, time } = this;
      const { width: W, height: H } = canvas;

      // Limpa com fundo transparente
      ctx.clearRect(0, 0, W, H);

      // Modo de mistura aditivo para brilho realista
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = CFG.globalAlpha;

      // Brilho ambiente dourado na base
      this._drawGlow();

      // Fumaça (atrás da chama)
      ctx.globalCompositeOperation = 'source-over';
      this.smoke.forEach(p => { p.update(time); p.draw(ctx); });

      // Partículas de chama (acima)
      ctx.globalCompositeOperation = 'lighter';
      this.particles.forEach(p => { p.update(time); p.draw(ctx); });

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }

    _drawGlow() {
      const { ctx, cx, baseY } = this;
      // Halo suave pulsante na base
      const pulse = 1 + Math.sin(this.time * 0.04) * 0.08;
      const radius = 70 * pulse;

      const grd = ctx.createRadialGradient(cx, baseY, 0, cx, baseY, radius);
      grd.addColorStop(0,   'rgba(200, 120, 10, 0.22)');
      grd.addColorStop(0.5, 'rgba(180, 80,  5,  0.10)');
      grd.addColorStop(1,   'rgba(150, 50,  0,  0)');

      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(cx, baseY, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    start() {
      if (this.raf) cancelAnimationFrame(this.raf);
      this._tick();
    }

    stop() {
      if (this.raf) {
        cancelAnimationFrame(this.raf);
        this.raf = null;
      }
    }
  }

  // ── INIT ──────────────────────────────────────────────
  function initFlame() {
    // Cria o canvas
    const canvas = document.createElement('canvas');
    canvas.id = 'flameCanvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = [
      'position:fixed',
      'inset:0',
      'width:100%',
      'height:100%',
      'pointer-events:none',
      'z-index:0',
      'opacity:1',
    ].join(';');

    // Insere ANTES de qualquer outro filho do body
    document.body.insertBefore(canvas, document.body.firstChild);

    const system = new FlameSystem(canvas);

    // Dimensiona o canvas
    function onResize() {
      system.resize(window.innerWidth, window.innerHeight);
    }
    onResize();

    window.addEventListener('resize', onResize, { passive: true });

    system.start();

    // Expõe no global para debug
    window._flameSystem = system;
  }

  // Executa quando o DOM estiver pronto
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFlame);
  } else {
    initFlame();
  }
})();
