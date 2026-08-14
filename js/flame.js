/* =====================================================
   PULO DA GATA — flame.js  v2
   Atmosfera de chama que cobre toda a tela.
   Quase imperceptível: apenas o calor e a luz.
   ===================================================== */

(function () {
  'use strict';

  // ── CONFIGURAÇÃO ──────────────────────────────────────
  // Ajuste OPACITY_MAX para tornar mais ou menos visível (0.0 – 1.0)
  const CFG = {
    BLOB_COUNT:   28,     // Número de bolhas de luz (cobre a tela toda)
    OPACITY_MAX:  0.055,  // Opacidade máxima de cada bolha — bem sutil
    SPEED_Y:      0.18,   // Velocidade de subida (px/frame)
    SPEED_X:      0.10,   // Deriva lateral máxima
    WOBBLE_FREQ:  0.0025, // Frequência da ondulação lateral
    MIN_RADIUS:   120,    // Raio mínimo das bolhas (px)
    MAX_RADIUS:   320,    // Raio máximo das bolhas (px)

    // Paleta — tons quentes âmbar/laranja bem tênues
    COLORS: [
      [210, 120,  18],   // âmbar dourado
      [200,  80,  10],   // laranja
      [180,  50,   5],   // laranja-vermelho
      [220, 160,  40],   // ouro claro
      [190,  90,  20],   // caramelo
    ],
  };

  // ── BOLHA DE LUZ ─────────────────────────────────────
  class Blob {
    constructor(W, H, initial = false) {
      this.W = W;
      this.H = H;
      this.init(initial);
    }

    init(initial = false) {
      const { W, H, } = this;

      // Posição X aleatória por toda a largura
      this.x = Math.random() * W;

      // Se inicial, distribui pela tela inteira; senão começa na base
      this.y = initial
        ? Math.random() * H
        : H + Math.random() * 80;

      // Tamanho aleatório
      this.r = CFG.MIN_RADIUS + Math.random() * (CFG.MAX_RADIUS - CFG.MIN_RADIUS);

      // Velocidades
      this.vy = CFG.SPEED_Y * (0.6 + Math.random() * 0.8);
      this.vx = (Math.random() - 0.5) * CFG.SPEED_X;

      // Fase da oscilação horizontal (cada bolha tem a sua)
      this.phase = Math.random() * Math.PI * 2;

      // Cor escolhida aleatoriamente da paleta
      const c = CFG.COLORS[Math.floor(Math.random() * CFG.COLORS.length)];
      this.r_col = c[0];
      this.g_col = c[1];
      this.b_col = c[2];

      // Opacidade: pulsa suavemente (sera calculada no draw)
      this.opacityPhase = Math.random() * Math.PI * 2;
      this.opacitySpeed = 0.008 + Math.random() * 0.012;
    }

    update(tick) {
      // Sobe
      this.y -= this.vy;

      // Oscilação lateral suave
      this.x += Math.sin(tick * CFG.WOBBLE_FREQ + this.phase) * 0.5 + this.vx;

      // Reinicia na base quando sai pelo topo
      if (this.y + this.r < 0) {
        this.init(false);
      }
    }

    draw(ctx, tick) {
      // Opacidade pulsante bem suave
      const pulse = 0.6 + 0.4 * Math.sin(tick * this.opacitySpeed + this.opacityPhase);
      const alpha = CFG.OPACITY_MAX * pulse;

      const grd = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, this.r
      );

      const { r_col: r, g_col: g, b_col: b } = this;
      grd.addColorStop(0,   `rgba(${r},${g},${b},${alpha})`);
      grd.addColorStop(0.4, `rgba(${r},${g},${b},${alpha * 0.5})`);
      grd.addColorStop(1,   `rgba(${r},${g},${b},0)`);

      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ── SISTEMA PRINCIPAL ─────────────────────────────────
  class FlameBackground {
    constructor() {
      this.canvas  = this._createCanvas();
      this.ctx     = this.canvas.getContext('2d');
      this.blobs   = [];
      this.tick    = 0;
      this.raf     = null;
      this.visible = true;

      this._resize();
      this._buildBlobs(true);
      this._bindEvents();
      this._start();
    }

    _createCanvas() {
      const c = document.createElement('canvas');
      c.id = 'flameCanvas';
      c.setAttribute('aria-hidden', 'true');
      Object.assign(c.style, {
        position:      'fixed',
        inset:         '0',
        width:         '100%',
        height:        '100%',
        pointerEvents: 'none',
        zIndex:        '0',
        display:       'block',
      });
      // Inserir como primeiro filho do body
      document.body.insertBefore(c, document.body.firstChild);
      return c;
    }

    _resize() {
      this.W = this.canvas.width  = window.innerWidth;
      this.H = this.canvas.height = window.innerHeight;
      // Reposiciona bolhas existentes dentro da nova janela
      this.blobs.forEach(b => { b.W = this.W; b.H = this.H; });
    }

    _buildBlobs(initial = false) {
      this.blobs = [];
      for (let i = 0; i < CFG.BLOB_COUNT; i++) {
        this.blobs.push(new Blob(this.W, this.H, initial));
      }
    }

    _bindEvents() {
      window.addEventListener('resize', () => this._resize(), { passive: true });
      document.addEventListener('visibilitychange', () => {
        this.visible = !document.hidden;
        if (this.visible) this._start();
      });
    }

    _start() {
      if (this.raf) cancelAnimationFrame(this.raf);
      const loop = () => {
        if (!this.visible) return;
        this._frame();
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    }

    _frame() {
      const { ctx, W, H } = this;
      this.tick++;

      ctx.clearRect(0, 0, W, H);

      // Modo de mistura: lighter faz as bolhas brilharem onde se sobrepõem
      ctx.globalCompositeOperation = 'lighter';

      this.blobs.forEach(b => {
        b.update(this.tick);
        b.draw(ctx, this.tick);
      });

      ctx.globalCompositeOperation = 'source-over';
    }
  }

  // ── INIT ──────────────────────────────────────────────
  function init() {
    window._flame = new FlameBackground();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
