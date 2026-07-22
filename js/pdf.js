/* =====================================================
   PULO DA GATA — pdf.js
   Geração de PDF de Orçamento com logo da empresa
   ===================================================== */

const PDFGen = (() => {

  const GOLD = [200, 146, 42];
  const BLACK = [8, 8, 8];
  const WHITE = [242, 237, 228];
  const MUTED = [122, 117, 108];

  async function getLogoBase64() {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        try {
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imgData.data;
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i], g = data[i+1], b = data[i+2];
            // Se o pixel for quase branco, torna-o transparente
            if (r > 240 && g > 240 && b > 240) {
              data[i+3] = 0;
            }
          }
          ctx.putImageData(imgData, 0, 0);
        } catch (e) {
          // Ignora erro de CORS
        }

        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => resolve(null);
      img.src = 'assets/logo/logo.png';
    });
  }

  async function generate() {
    const items = DB.cart.items();
    if (!items.length) {
      showToast('Adicione produtos ao orçamento primeiro.');
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const W = 210, H = 297;
    const margin = 20;
    const co = DB.company.get();

    // ── BACKGROUND ──────────────────────────────────
    doc.setFillColor(...BLACK);
    doc.rect(0, 0, W, H, 'F');

    // ── GOLD TOP BORDER ─────────────────────────────
    doc.setFillColor(...GOLD);
    doc.rect(0, 0, W, 1.5, 'F');

    // ── LOGO ────────────────────────────────────────
    const logo = await getLogoBase64();
    if (logo) {
      doc.addImage(logo, 'PNG', margin, 12, 65, 26, '', 'FAST');
    } else {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(...GOLD);
      doc.text('PULO DA GATA', margin, 24);
    }

    // ── HEADER RIGHT ────────────────────────────────
    const orcNum = `#${Date.now().toString().slice(-6)}`;
    const today  = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(`ORÇAMENTO ${orcNum}`, W - margin, 20, { align: 'right' });
    doc.text(today, W - margin, 26, { align: 'right' });

    // ── DIVIDER ──────────────────────────────────────
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(0.3);
    doc.line(margin, 46, W - margin, 46);

    // ── TITLE ────────────────────────────────────────
    doc.setFont('times', 'italic');
    doc.setFontSize(22);
    doc.setTextColor(...WHITE);
    doc.text('Orçamento Personalizado', W / 2, 58, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text('VELAS AROMÁTICAS ARTESANAIS DE LUXO', W / 2, 65, { align: 'center' });

    // ── TABLE HEADER ─────────────────────────────────
    let y = 76;
    doc.setFillColor(20, 18, 15);
    doc.rect(margin, y, W - 2 * margin, 9, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...GOLD);
    const cols = { item: margin + 3, col: 75, qty: 130, unit: 152, total: W - margin - 3 };
    doc.text('PRODUTO', cols.item, y + 5.8);
    doc.text('COLEÇÃO', cols.col, y + 5.8);
    doc.text('QTD', cols.qty, y + 5.8, { align: 'center' });
    doc.text('UNIT.', cols.unit, y + 5.8, { align: 'right' });
    doc.text('TOTAL', cols.total, y + 5.8, { align: 'right' });
    y += 9;

    // ── TABLE ROWS ───────────────────────────────────
    const COLLECTION_NAMES = { classica: 'Clássica', lembrancinhas: 'Lembrancinhas', potes: 'Potes', natal: 'Natal' };

    items.forEach((item, i) => {
      const p = DB.products.byId(item.productId);
      if (!p) return;

      const rowH = 12;
      if (i % 2 === 0) {
        doc.setFillColor(14, 14, 12);
        doc.rect(margin, y, W - 2 * margin, rowH, 'F');
      }

      doc.setFont('times', 'italic');
      doc.setFontSize(10);
      doc.setTextColor(...WHITE);
      doc.text(p.name, cols.item, y + 7.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...MUTED);
      doc.text(COLLECTION_NAMES[p.collectionId] || '', cols.col, y + 7.5);

      const dp = window.getDisplayPrice(p);

      doc.setTextColor(...WHITE);
      doc.text(String(item.quantity), cols.qty, y + 7.5, { align: 'center' });
      doc.text(fmt.currency(dp.finalPrice), cols.unit, y + 7.5, { align: 'right' });

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...GOLD);
      doc.text(fmt.currency(dp.finalPrice * item.quantity), cols.total, y + 7.5, { align: 'right' });

      y += rowH;
    });

    // ── TOTAL ────────────────────────────────────────
    y += 4;
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(0.3);
    doc.line(margin, y, W - margin, y);
    y += 8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    const client = DB.crm.getLoggedClient();
    const discountText = client && client.nivel !== 'basico' ? `TOTAL DO ORÇAMENTO (Desconto ${client.nivel} aplicado)` : 'TOTAL DO ORÇAMENTO';
    doc.text(discountText, cols.item, y);

    doc.setFont('times', 'italic');
    doc.setFontSize(16);
    doc.setTextColor(...GOLD);
    doc.text(fmt.currency(DB.cart.total()), cols.total, y, { align: 'right' });

    // ── NOTE ─────────────────────────────────────────
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text('Este orçamento tem validade de 30 dias. Produtos sujeitos à disponibilidade.', W / 2, y, { align: 'center' });

    // ── FOOTER ───────────────────────────────────────
    const footerY = H - 20;
    doc.setDrawColor(30, 28, 26);
    doc.setLineWidth(0.3);
    doc.line(margin, footerY - 6, W - margin, footerY - 6);

    doc.setFontSize(7);
    doc.setTextColor(...MUTED);
    doc.text(co.name, margin, footerY);
    doc.text(co.email, margin, footerY + 5);
    doc.text(co.phone, W / 2, footerY, { align: 'center' });
    doc.text(co.instagram, W - margin, footerY, { align: 'right' });

    doc.setFillColor(...GOLD);
    doc.rect(0, H - 1.5, W, 1.5, 'F');

    // ── SAVE ─────────────────────────────────────────
    doc.save(`orcamento-pulo-da-gata-${orcNum}.pdf`);
    showToast('Orçamento gerado com sucesso!');
  }

  return { generate };
})();
