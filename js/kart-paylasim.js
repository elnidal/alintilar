// HTML5 Canvas ile tek tıkla yüksek çözünürlüklü karakalem alıntı kartı üreteci.
// Sıfır dış bağımlılık — tamamen istemci tarafında PNG üretir.

const SERIF_FONT = 'Georgia, "Charter", "Iowan Old Style", serif';
const SANS_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif';

const TONLAR = {
  kagit: {
    zemin: "#F5EFE3",
    zeminIc: "#FAF6EC",
    kalem: "#1E1C19",
    kalemOrta: "#57524A",
    kalemSoluk: "#8A8277",
    sepya: "#7A5A3A",
    cizgi: "rgba(30, 28, 25, 0.24)",
    cizgiInce: "rgba(30, 28, 25, 0.11)",
    noktaKoyu: "rgba(30, 28, 25, 0.032)",
    noktaAcik: "rgba(255, 255, 255, 0.28)",
  },
  sepya: {
    zemin: "#E8DCC5",
    zeminIc: "#EFE5D1",
    kalem: "#2B2118",
    kalemOrta: "#5D4B3B",
    kalemSoluk: "#88735F",
    sepya: "#6E4726",
    cizgi: "rgba(43, 33, 24, 0.28)",
    cizgiInce: "rgba(43, 33, 24, 0.13)",
    noktaKoyu: "rgba(65, 45, 25, 0.045)",
    noktaAcik: "rgba(255, 248, 232, 0.24)",
  },
  komur: {
    zemin: "#191816",
    zeminIc: "#211F1C",
    kalem: "#EFE9DD",
    kalemOrta: "#B7AFA2",
    kalemSoluk: "#888073",
    sepya: "#CFA97E",
    cizgi: "rgba(239, 233, 221, 0.25)",
    cizgiInce: "rgba(239, 233, 221, 0.11)",
    noktaKoyu: "rgba(0, 0, 0, 0.16)",
    noktaAcik: "rgba(255, 255, 255, 0.03)",
  },
};

// Tekrarlanabilir kâğıt dokusu için deterministik sözde-rastgele üreteç
function tohumluRastgele(tohum) {
  let s = tohum % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function elCizimiCizgi(ctx, x1, y1, x2, y2, rast, genlik = 1.6) {
  const adim = 18;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i <= adim; i++) {
    const t = i / adim;
    const x = x1 + (x2 - x1) * t + (rast() - 0.5) * genlik;
    const y = y1 + (y2 - y1) * t + (rast() - 0.5) * genlik;
    ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function elCizimiDikdortgen(ctx, x, y, w, h, rast) {
  elCizimiCizgi(ctx, x, y, x + w, y, rast, 1.5);
  elCizimiCizgi(ctx, x + w, y, x + w, y + h, rast, 1.5);
  elCizimiCizgi(ctx, x + w, y + h, x, y + h, rast, 1.5);
  elCizimiCizgi(ctx, x, y + h, x, y, rast, 1.5);
}

function satirlaraBol(ctx, metin, maxGenislik, siirMi) {
  const paragraflar = metin.split("\n");
  const satirlar = [];

  for (const paragraf of paragraflar) {
    if (!paragraf.trim()) {
      satirlar.push("");
      continue;
    }
    const kelimeler = paragraf.trim().split(/\s+/);
    let mevcut = "";

    for (const kelime of kelimeler) {
      const aday = mevcut ? `${mevcut} ${kelime}` : kelime;
      if (ctx.measureText(aday).width <= maxGenislik) {
        mevcut = aday;
      } else {
        if (mevcut) satirlar.push(mevcut);
        mevcut = kelime;
      }
    }
    if (mevcut) satirlar.push(mevcut);
    if (!siirMi && paragraflar.length > 1) {
      satirlar.push("");
    }
  }

  while (satirlar.length && satirlar[satirlar.length - 1] === "") {
    satirlar.pop();
  }
  return satirlar;
}

function imzaVeKalemCiz(ctx, cx, y, ton, rast) {
  ctx.save();
  ctx.font = `italic 500 32px ${SERIF_FONT}`;
  ctx.fillStyle = ton.kalemOrta;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  const yazi = "alıntılarla yaşıyorum";
  const olcum = ctx.measureText(yazi);
  const yaziW = olcum.width;
  ctx.fillText(yazi, cx - 18, y);

  // Altı kurşun kalemle çizilmiş çizgi
  const solX = cx - 18 - yaziW / 2;
  const sagX = cx - 18 + yaziW / 2 + 12;
  const cizgiY = y + 11;

  ctx.strokeStyle = ton.kalem;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  elCizimiCizgi(ctx, solX, cizgiY, sagX, cizgiY - 1, rast, 1.3);

  ctx.strokeStyle = ton.cizgi;
  ctx.lineWidth = 1.2;
  elCizimiCizgi(ctx, solX + 8, cizgiY + 4, sagX - 6, cizgiY + 3, rast, 1.0);

  // Çizginin ucunda küçük karakalem kurşun kalem
  ctx.translate(sagX + 2, cizgiY - 1);
  ctx.rotate(-0.56);
  ctx.strokeStyle = ton.kalem;
  ctx.lineWidth = 1.8;
  ctx.fillStyle = ton.zeminIc;

  // Kalem ucu
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(13, -5);
  ctx.lineTo(13, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Grafit uç
  ctx.fillStyle = ton.kalem;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(6, -2.3);
  ctx.lineTo(6, 2.3);
  ctx.closePath();
  ctx.fill();

  // Gövde
  ctx.fillStyle = ton.zeminIc;
  ctx.beginPath();
  ctx.rect(13, -5, 34, 10);
  ctx.fill();
  ctx.stroke();

  // Gövde içi çizgi
  ctx.beginPath();
  ctx.moveTo(13, 0);
  ctx.lineTo(47, 0);
  ctx.strokeStyle = ton.cizgi;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Silgi
  ctx.fillStyle = ton.cizgi;
  ctx.strokeStyle = ton.kalem;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.rect(47, -5, 8, 10);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  // Alt küçük domain imzası
  ctx.save();
  ctx.font = `500 20px ${SANS_FONT}`;
  ctx.fillStyle = ton.kalemSoluk;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("dediydi.com", cx, y + 40);
  ctx.restore();
}

export function karakalemKartiCiz(canvas, alinti, secenekler = {}) {
  const oran = secenekler.oran || "dikey";
  const tonAdi = secenekler.ton || "kagit";
  const ton = TONLAR[tonAdi] || TONLAR.kagit;

  const W = 1080;
  const H = oran === "kare" ? 1080 : oran === "hikaye" ? 1920 : 1350;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext("2d");
  const tohum = Array.from(alinti.id).reduce((t, c) => t + c.charCodeAt(0) * 31, 17);
  const rast = tohumluRastgele(tohum);

  // 1. Kâğıt zemin
  ctx.fillStyle = ton.zemin;
  ctx.fillRect(0, 0, W, H);

  // Hafif sıcak/soğuk kâğıt geçişi
  const grad = ctx.createRadialGradient(W * 0.5, H * 0.42, 80, W * 0.5, H * 0.5, W * 0.85);
  grad.addColorStop(0, ton.zeminIc);
  grad.addColorStop(1, ton.zemin);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // 2. Kâğıt lifleri ve karakalem tanecikleri
  for (let i = 0; i < 2400; i++) {
    const px = rast() * W;
    const py = rast() * H;
    const r = 0.6 + rast() * 1.4;
    ctx.fillStyle = i % 3 === 0 ? ton.noktaAcik : ton.noktaKoyu;
    ctx.fillRect(px, py, r, r);
  }

  // 3. El çizimi çift çerçeve
  const kenar = 64;
  ctx.strokeStyle = ton.cizgi;
  ctx.lineWidth = 2.2;
  elCizimiDikdortgen(ctx, kenar, kenar, W - kenar * 2, H - kenar * 2, rast);

  ctx.strokeStyle = ton.cizgiInce;
  ctx.lineWidth = 1.2;
  elCizimiDikdortgen(ctx, kenar + 14, kenar + 14, W - (kenar + 14) * 2, H - (kenar + 14) * 2, rast);

  // 4. Üst kategori etiketi
  const ustBosluk = oran === "hikaye" ? 130 : 72;
  ctx.fillStyle = ton.sepya;
  ctx.font = `600 24px ${SANS_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(alinti.kategori.toLocaleUpperCase("tr-TR"), W / 2, kenar + ustBosluk);

  // İnce ayraç çizgisi
  ctx.strokeStyle = ton.cizgi;
  ctx.lineWidth = 1.4;
  elCizimiCizgi(ctx, W / 2 - 44, kenar + ustBosluk + 32, W / 2 + 44, kenar + ustBosluk + 32, rast, 1.0);

  // 5. Büyük açılış tırnak işareti (soluk karakalem)
  ctx.fillStyle = ton.cizgiInce;
  ctx.font = `700 180px ${SERIF_FONT}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText("“", kenar + 52, kenar + ustBosluk + 48);

  // 6. Alıntı metni — uzunluğa göre dinamik punto
  const icGenislik = W - (kenar + 82) * 2;
  const uzunluk = alinti.metin.length;
  let punto = uzunluk < 70 ? 58 : uzunluk < 140 ? 48 : uzunluk < 220 ? 42 : 36;
  if (oran === "kare" && uzunluk > 160) punto -= 4;
  if (oran === "hikaye") punto += 6;

  const stil = alinti.siir ? "italic" : "normal";
  ctx.font = `${stil} 400 ${punto}px ${SERIF_FONT}`;
  const satirlar = satirlaraBol(ctx, alinti.metin, icGenislik, alinti.siir);
  const satirYuksekligi = Math.round(punto * 1.54);
  const toplamMetinH = satirlar.length * satirYuksekligi;

  const metinUstSinir = kenar + (oran === "hikaye" ? 280 : 180);
  const metinAltSinir = H - kenar - (oran === "hikaye" ? 360 : 255);
  const ortaY = (metinUstSinir + metinAltSinir) / 2;
  let y = ortaY - toplamMetinH / 2 + punto * 0.8;

  ctx.fillStyle = ton.kalem;
  ctx.textAlign = alinti.siir ? "left" : "left";
  ctx.textBaseline = "alphabetic";
  const metinX = kenar + 82;

  if (alinti.siir) {
    ctx.strokeStyle = ton.cizgi;
    ctx.lineWidth = 3;
    elCizimiCizgi(ctx, metinX - 24, y - punto * 0.75, metinX - 24, y + toplamMetinH - satirYuksekligi + 10, rast, 1.2);
  }

  for (const satir of satirlar) {
    if (satir) {
      ctx.fillText(satir, metinX, y);
    }
    y += satirYuksekligi;
  }

  // 7. Yazar & Eser
  const kaynakY = Math.max(y + 42, H - kenar - 210);
  ctx.fillStyle = ton.kalem;
  ctx.font = `600 32px ${SANS_FONT}`;
  ctx.textAlign = "left";
  ctx.fillText(`— ${alinti.yazar}`, metinX, kaynakY);

  if (alinti.eser) {
    ctx.fillStyle = ton.kalemOrta;
    ctx.font = `italic 400 28px ${SERIF_FONT}`;
    const eserYazi = alinti.yil ? `${alinti.eser} (${alinti.yil})` : alinti.eser;
    ctx.fillText(eserYazi, metinX + 32, kaynakY + 40);
  }

  // 8. Alt imza: "alıntılarla yaşıyorum" + kurşun kalem çizgisi
  imzaVeKalemCiz(ctx, W / 2, H - kenar - 64, ton, rast);
}

export function tuvaldenBlob(canvas) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png", 1);
  });
}
