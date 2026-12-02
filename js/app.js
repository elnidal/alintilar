import { ALINTILAR, KATEGORILER } from "./metinler.js";
import {
  girisTamamIsaretle,
  girisTamamMi,
  kaydedilenleriGetir,
  kaydetDegistir,
  seciliKategorileriGetir,
  seciliKategorileriKaydet,
  temaGetir,
  temaKaydet,
} from "./depo.js";
import { karakalemKartiCiz, tuvaldenBlob } from "./kart-paylasim.js";

// --- Uygulama Durumu ---
const durum = {
  gorunum: "akis", // "akis" | "kaydedilenler"
  seciliKategoriler: new Set(seciliKategorileriGetir()),
  girisSecimleri: new Set(seciliKategorileriGetir()),
  arama: "",
  karisikMi: false,
  siraliListe: [...ALINTILAR],
  kaydedilenler: kaydedilenleriGetir(),
  odakIndeks: -1,
  aktifPaylasimAlinti: null,
  kartOran: "dikey",
  kartTon: "kagit",
  bildirimZamanlayici: null,
};

// --- DOM Elemanları ---
const el = {
  html: document.documentElement,
  logoBtn: document.getElementById("logo-btn"),
  sekmeAkis: document.getElementById("sekme-akis"),
  sekmeKaydedilenler: document.getElementById("sekme-kaydedilenler"),
  kayitSayaci: document.getElementById("kayit-sayaci"),
  temaBtn: document.getElementById("tema-btn"),
  temaIkon: document.getElementById("tema-ikon"),

  girisPaneli: document.getElementById("giris-paneli"),
  girisKategoriler: document.getElementById("giris-kategoriler"),
  girisBaslatBtn: document.getElementById("giris-baslat-btn"),
  girisSasirtBtn: document.getElementById("giris-sasirt-btn"),

  kontrolAlani: document.getElementById("kontrol-alani"),
  kategoriCubugu: document.getElementById("kategori-cubugu"),
  aramaGirdisi: document.getElementById("arama-girdisi"),
  sasirtBtn: document.getElementById("sasirt-btn"),
  tercihAcBtn: document.getElementById("tercih-ac-btn"),
  akisDurum: document.getElementById("akis-durum"),

  kayitBaslikBandi: document.getElementById("kayit-baslik-bandi"),
  disaAktarBtn: document.getElementById("disa-aktar-btn"),

  akisListesi: document.getElementById("akis-listesi"),
  bosDurum: document.getElementById("bos-durum"),
  bosBaslik: document.getElementById("bos-baslik"),
  bosAciklama: document.getElementById("bos-aciklama"),
  bosSifirlaBtn: document.getElementById("bos-sifirla-btn"),

  paylasModal: document.getElementById("paylas-modal"),
  modalKapatBtn: document.getElementById("modal-kapat-btn"),
  paylasTuval: document.getElementById("paylas-tuval"),
  kartIndirBtn: document.getElementById("kart-indir-btn"),
  kartPaylasBtn: document.getElementById("kart-paylas-btn"),
  kartMetinKopyalaBtn: document.getElementById("kart-metin-kopyala-btn"),

  bildirim: document.getElementById("bildirim"),
};

// --- Yardımcılar ---
function karistir(dizi) {
  const kopya = [...dizi];
  for (let i = kopya.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopya[i], kopya[j]] = [kopya[j], kopya[i]];
  }
  return kopya;
}

function bildirimGoster(mesaj) {
  clearTimeout(durum.bildirimZamanlayici);
  el.bildirim.textContent = mesaj;
  el.bildirim.hidden = false;
  durum.bildirimZamanlayici = setTimeout(() => {
    el.bildirim.hidden = true;
  }, 2400);
}

function kategoriSayisi(kategori) {
  return ALINTILAR.filter((a) => a.kategori === kategori).length;
}

function metniBicimle(alinti) {
  const kaynak = alinti.eser ? `${alinti.yazar}, ${alinti.eser}` : alinti.yazar;
  return `“${alinti.metin}”\n— ${kaynak}`;
}

async function panoyaKopyala(metin) {
  try {
    await navigator.clipboard.writeText(metin);
    bildirimGoster("Alıntı panoya kopyalandı.");
  } catch {
    const gecici = document.createElement("textarea");
    gecici.value = metin;
    document.body.appendChild(gecici);
    gecici.select();
    document.execCommand("copy");
    gecici.remove();
    bildirimGoster("Alıntı panoya kopyalandı.");
  }
}

// --- Tema ---
function temaUygula(tema) {
  el.html.setAttribute("data-tema", tema);
  const metaTema = document.querySelector('meta[name="theme-color"]');
  if (metaTema) {
    metaTema.setAttribute("content", tema === "koyu" ? "#171614" : "#F5F0E6");
  }
  if (tema === "koyu") {
    el.temaBtn.title = "Gündüz kâğıdına geç";
    el.temaIkon.innerHTML =
      '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
  } else {
    el.temaBtn.title = "Gece kâğıdına geç";
    el.temaIkon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
  }
}

// --- Giriş Paneli (Onboarding) ---
function girisKategorileriniCiz() {
  el.girisKategoriler.innerHTML = "";
  for (const kat of KATEGORILER) {
    const btn = document.createElement("button");
    btn.type = "button";
    const secili = durum.girisSecimleri.has(kat);
    btn.className = `kategori-hap${secili ? " secili" : ""}`;
    btn.setAttribute("aria-pressed", String(secili));
    btn.innerHTML = `<span>${kat}</span><span class="hap-sayi">${kategoriSayisi(kat)}</span>`;
    btn.addEventListener("click", () => {
      if (durum.girisSecimleri.has(kat)) {
        durum.girisSecimleri.delete(kat);
      } else {
        durum.girisSecimleri.add(kat);
      }
      girisKategorileriniCiz();
    });
    el.girisKategoriler.appendChild(btn);
  }
}

function girisPaneliniAc(acik) {
  el.girisPaneli.hidden = !acik;
  if (acik) {
    durum.girisSecimleri = new Set(durum.seciliKategoriler);
    girisKategorileriniCiz();
  }
}

// --- Kategori Filtre Çubuğu ---
function kategoriCubugunuCiz() {
  el.kategoriCubugu.innerHTML = "";

  const tumuSecili = durum.seciliKategoriler.size === 0;
  const tumuBtn = document.createElement("button");
  tumuBtn.type = "button";
  tumuBtn.className = `kategori-hap${tumuSecili ? " secili" : ""}`;
  tumuBtn.setAttribute("aria-pressed", String(tumuSecili));
  tumuBtn.innerHTML = `<span>Tümü</span><span class="hap-sayi">${ALINTILAR.length}</span>`;
  tumuBtn.addEventListener("click", () => {
    durum.seciliKategoriler.clear();
    seciliKategorileriKaydet([]);
    guncelle();
  });
  el.kategoriCubugu.appendChild(tumuBtn);

  for (const kat of KATEGORILER) {
    const secili = durum.seciliKategoriler.has(kat);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `kategori-hap${secili ? " secili" : ""}`;
    btn.setAttribute("aria-pressed", String(secili));
    btn.innerHTML = `<span>${kat}</span><span class="hap-sayi">${kategoriSayisi(kat)}</span>`;
    btn.addEventListener("click", () => {
      if (durum.seciliKategoriler.has(kat)) {
        durum.seciliKategoriler.delete(kat);
      } else {
        durum.seciliKategoriler.add(kat);
      }
      seciliKategorileriKaydet([...durum.seciliKategoriler]);
      guncelle();
    });
    el.kategoriCubugu.appendChild(btn);
  }
}

// --- Süzülmüş Liste ---
function gorunurAlintilariGetir() {
  if (durum.gorunum === "kaydedilenler") {
    const harita = new Map(ALINTILAR.map((a) => [a.id, a]));
    return durum.kaydedilenler.map((id) => harita.get(id)).filter(Boolean);
  }

  const sorgu = durum.arama.trim().toLocaleLowerCase("tr-TR");
  return durum.siraliListe.filter((alinti) => {
    if (durum.seciliKategoriler.size > 0 && !durum.seciliKategoriler.has(alinti.kategori)) {
      return false;
    }
    if (!sorgu) return true;
    const alan = `${alinti.metin} ${alinti.yazar} ${alinti.eser} ${alinti.kategori}`.toLocaleLowerCase("tr-TR");
    return alan.includes(sorgu);
  });
}

// --- Alıntı Kartı Oluşturma ---
function kartOlustur(alinti) {
  const kaydedildi = durum.kaydedilenler.includes(alinti.id);

  const makale = document.createElement("article");
  makale.className = "alinti-kart";
  makale.dataset.id = alinti.id;

  // Üst bilgi: kategori (tıklanabilir) + okuma süresi
  const ust = document.createElement("div");
  ust.className = "kart-ust-bilgi";

  const katEtiket = document.createElement("button");
  katEtiket.type = "button";
  katEtiket.className = "kart-kategori";
  katEtiket.textContent = alinti.kategori;
  katEtiket.title = `${alinti.kategori} kategorisini süz`;
  katEtiket.addEventListener("click", () => {
    durum.gorunum = "akis";
    durum.seciliKategoriler = new Set([alinti.kategori]);
    seciliKategorileriKaydet([alinti.kategori]);
    durum.arama = "";
    el.aramaGirdisi.value = "";
    guncelle();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const sureEtiket = document.createElement("span");
  sureEtiket.className = "kart-sure";
  sureEtiket.textContent = `~${alinti.sure} sn`;

  ust.append(katEtiket, sureEtiket);
  makale.appendChild(ust);

  // Alıntı metni
  const blockquote = document.createElement("blockquote");
  blockquote.className = `kart-metin${alinti.siir ? " siir" : ""}`;
  blockquote.textContent = alinti.metin;
  makale.appendChild(blockquote);

  // Yazar (tıklanabilir) + Eser + Yıl
  const kaynak = document.createElement("div");
  kaynak.className = "kart-kaynak";

  const yazar = document.createElement("button");
  yazar.type = "button";
  yazar.className = "kart-yazar";
  yazar.textContent = `— ${alinti.yazar}`;
  yazar.title = `${alinti.yazar} alıntılarını süz`;
  yazar.addEventListener("click", () => {
    durum.gorunum = "akis";
    durum.seciliKategoriler.clear();
    seciliKategorileriKaydet([]);
    durum.arama = alinti.yazar;
    el.aramaGirdisi.value = alinti.yazar;
    guncelle();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  kaynak.appendChild(yazar);

  if (alinti.eser) {
    const eser = document.createElement("span");
    eser.className = "kart-eser";
    eser.textContent = alinti.eser;
    kaynak.appendChild(eser);
  }

  if (alinti.yil) {
    const yil = document.createElement("span");
    yil.className = "kart-yil";
    yil.textContent = `(${alinti.yil})`;
    kaynak.appendChild(yil);
  }
  makale.appendChild(kaynak);

  // Hikayecisin bağlantısı
  if (alinti.hikayecisinUrl) {
    const baglanti = document.createElement("a");
    baglanti.className = "hikayecisin-baglanti";
    baglanti.href = alinti.hikayecisinUrl;
    baglanti.target = "_blank";
    baglanti.rel = "noopener noreferrer";
    baglanti.innerHTML =
      '<span>Tamamını Hikayecisin\'de oku</span>' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>';
    makale.appendChild(baglanti);
  }

  // Alt eylemler
  const eylemler = document.createElement("div");
  eylemler.className = "kart-eylemler";

  // Kaydet (akışta sayfa zıplaması olmadan yerinde günceller)
  const kaydetBtn = document.createElement("button");
  kaydetBtn.type = "button";
  kaydetBtn.className = `eylem-btn${kaydedildi ? " kaydedildi" : ""}`;
  kaydetBtn.setAttribute("aria-pressed", String(kaydedildi));
  kaydetBtn.innerHTML =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>' +
    `<span>${kaydedildi ? "Kaydedildi" : "Kaydet"}</span>`;
  kaydetBtn.addEventListener("click", () => {
    const sonuc = kaydetDegistir(alinti.id);
    durum.kaydedilenler = sonuc.liste;
    bildirimGoster(sonuc.kaydedildi ? "Cihazına kaydedildi." : "Kaydettiklerinden çıkarıldı.");

    const kayitAdet = durum.kaydedilenler.length;
    el.kayitSayaci.textContent = String(kayitAdet);
    el.kayitSayaci.hidden = kayitAdet === 0;
    el.disaAktarBtn.hidden = kayitAdet === 0;

    if (durum.gorunum === "kaydedilenler") {
      guncelle();
    } else {
      kaydetBtn.classList.toggle("kaydedildi", sonuc.kaydedildi);
      kaydetBtn.setAttribute("aria-pressed", String(sonuc.kaydedildi));
      const etiket = kaydetBtn.querySelector("span");
      if (etiket) etiket.textContent = sonuc.kaydedildi ? "Kaydedildi" : "Kaydet";
    }
  });

  // Karakalem kart paylaşımı
  const paylasBtn = document.createElement("button");
  paylasBtn.type = "button";
  paylasBtn.className = "eylem-btn";
  paylasBtn.innerHTML =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 15l4-4 3 3 3-3 2 2"/><circle cx="8.5" cy="8.5" r="1.2"/></svg>' +
    "<span>Kartı Paylaş</span>";
  paylasBtn.addEventListener("click", () => paylasModaliAc(alinti));

  // Metni kopyala
  const kopyalaBtn = document.createElement("button");
  kopyalaBtn.type = "button";
  kopyalaBtn.className = "eylem-btn";
  kopyalaBtn.innerHTML =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>' +
    "<span>Kopyala</span>";
  kopyalaBtn.addEventListener("click", () => panoyaKopyala(metniBicimle(alinti)));

  // Tek alıntıya doğrudan bağlantı (#id)
  const linkBtn = document.createElement("button");
  linkBtn.type = "button";
  linkBtn.className = "eylem-btn";
  linkBtn.title = "Bu alıntının bağlantısını kopyala";
  linkBtn.innerHTML =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>' +
    "<span>Bağlantı</span>";
  linkBtn.addEventListener("click", async () => {
    const url = `${window.location.origin}${window.location.pathname}#${alinti.id}`;
    history.replaceState(null, "", `#${alinti.id}`);
    await panoyaKopyala(url);
    bildirimGoster("Alıntı bağlantısı kopyalandı.");
  });

  eylemler.append(kaydetBtn, paylasBtn, kopyalaBtn, linkBtn);
  makale.appendChild(eylemler);

  return makale;
}

// --- Ana Ekran Güncelleme ---
function guncelle() {
  // Üst sekmeler
  const kayitModu = durum.gorunum === "kaydedilenler";
  el.sekmeAkis.classList.toggle("aktif", !kayitModu);
  el.sekmeAkis.setAttribute("aria-pressed", String(!kayitModu));
  el.sekmeKaydedilenler.classList.toggle("aktif", kayitModu);
  el.sekmeKaydedilenler.setAttribute("aria-pressed", String(kayitModu));

  // Kayıt sayacı
  const kayitAdet = durum.kaydedilenler.length;
  el.kayitSayaci.textContent = String(kayitAdet);
  el.kayitSayaci.hidden = kayitAdet === 0;

  // Kontrol alanları
  el.kontrolAlani.hidden = kayitModu;
  el.kayitBaslikBandi.hidden = !kayitModu;
  el.disaAktarBtn.hidden = kayitAdet === 0;

  if (!kayitModu) {
    kategoriCubugunuCiz();
  }

  // Liste çizimi
  const liste = gorunurAlintilariGetir();
  el.akisListesi.innerHTML = "";
  durum.odakIndeks = -1;

  if (!kayitModu) {
    const karisikNot = durum.karisikMi ? " · Karışık sıra" : "";
    el.akisDurum.textContent = `${liste.length} alıntı gösteriliyor${karisikNot}`;
  }

  if (liste.length === 0) {
    el.bosDurum.hidden = false;
    if (kayitModu) {
      el.bosBaslik.textContent = "Henüz kaydettiğin bir alıntı yok.";
      el.bosAciklama.textContent =
        "Akışta beğendiğin sözlerin altındaki Kaydet düğmesine dokun; tümü yalnızca bu cihazda biriksin.";
      el.bosSifirlaBtn.textContent = "Akışa dön";
    } else {
      el.bosBaslik.textContent = "Aramanla eşleşen bir alıntı bulunamadı.";
      el.bosAciklama.textContent = "Farklı bir sözcük deneyebilir veya kategori seçimini genişletebilirsin.";
      el.bosSifirlaBtn.textContent = "Tüm alıntıları göster";
    }
    return;
  }

  el.bosDurum.hidden = true;
  const parca = document.createDocumentFragment();
  for (const alinti of liste) {
    parca.appendChild(kartOlustur(alinti));
  }
  el.akisListesi.appendChild(parca);
}

// --- "Beni şaşırt" ---
function beniSasirt() {
  durum.gorunum = "akis";
  durum.seciliKategoriler.clear();
  seciliKategorileriKaydet([]);
  durum.arama = "";
  el.aramaGirdisi.value = "";
  durum.siraliListe = karistir(ALINTILAR);
  durum.karisikMi = true;
  girisTamamIsaretle();
  girisPaneliniAc(false);
  guncelle();
  window.scrollTo({ top: 0, behavior: "smooth" });
  bildirimGoster("Akış senin için yeniden karıştırıldı.");
}

// --- Paylaşım Modalı ---
function paylasTuvaliniGuncelle() {
  if (!durum.aktifPaylasimAlinti) return;
  karakalemKartiCiz(el.paylasTuval, durum.aktifPaylasimAlinti, {
    oran: durum.kartOran,
    ton: durum.kartTon,
  });
}

function paylasModaliAc(alinti) {
  durum.aktifPaylasimAlinti = alinti;
  // Aktif temaya uygun varsayılan kart tonu
  const mevcutTema = el.html.getAttribute("data-tema");
  durum.kartTon = mevcutTema === "koyu" ? "komur" : "kagit";

  document.querySelectorAll("[data-ton]").forEach((btn) => {
    btn.classList.toggle("aktif", btn.dataset.ton === durum.kartTon);
  });

  paylasTuvaliniGuncelle();
  el.paylasModal.hidden = false;
  document.body.style.overflow = "hidden";
}

function paylasModaliKapat() {
  el.paylasModal.hidden = true;
  document.body.style.overflow = "";
}

// --- Kaydettiklerimi .txt olarak dışa aktar ---
function kaydedilenleriDisaAktar() {
  const harita = new Map(ALINTILAR.map((a) => [a.id, a]));
  const liste = durum.kaydedilenler.map((id) => harita.get(id)).filter(Boolean);
  if (!liste.length) return;

  const icerik =
    "ALINTILARLA YAŞIYORUM — Kaydettiklerim\n" +
    "======================================\n\n" +
    liste.map((a) => `${metniBicimle(a)}\n[${a.kategori}]`).join("\n\n---\n\n") +
    "\n";

  const blob = new Blob([icerik], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "alintilarla-yasiyorum-kaydettiklerim.txt";
  a.click();
  URL.revokeObjectURL(url);
  bildirimGoster("Kaydettiklerin .txt olarak indirildi.");
}

// --- Olay Dinleyicileri ---
function olaylariBagla() {
  el.logoBtn.addEventListener("click", (e) => {
    e.preventDefault();
    durum.gorunum = "akis";
    guncelle();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  el.sekmeAkis.addEventListener("click", () => {
    durum.gorunum = "akis";
    guncelle();
  });

  el.sekmeKaydedilenler.addEventListener("click", () => {
    durum.gorunum = "kaydedilenler";
    girisPaneliniAc(false);
    guncelle();
  });

  el.temaBtn.addEventListener("click", () => {
    const yeni = el.html.getAttribute("data-tema") === "koyu" ? "acik" : "koyu";
    temaUygula(yeni);
    temaKaydet(yeni);
  });

  el.girisBaslatBtn.addEventListener("click", () => {
    durum.seciliKategoriler = new Set(durum.girisSecimleri);
    seciliKategorileriKaydet([...durum.seciliKategoriler]);
    durum.karisikMi = false;
    durum.siraliListe = [...ALINTILAR];
    girisTamamIsaretle();
    girisPaneliniAc(false);
    guncelle();
  });

  el.girisSasirtBtn.addEventListener("click", beniSasirt);
  el.sasirtBtn.addEventListener("click", beniSasirt);

  el.tercihAcBtn.addEventListener("click", () => {
    const suAnAcik = !el.girisPaneli.hidden;
    girisPaneliniAc(!suAnAcik);
  });

  el.aramaGirdisi.addEventListener("input", (e) => {
    durum.arama = e.target.value;
    guncelle();
  });

  el.bosSifirlaBtn.addEventListener("click", () => {
    durum.gorunum = "akis";
    durum.seciliKategoriler.clear();
    seciliKategorileriKaydet([]);
    durum.arama = "";
    el.aramaGirdisi.value = "";
    guncelle();
  });

  el.disaAktarBtn.addEventListener("click", kaydedilenleriDisaAktar);

  // Modal kapatma
  el.modalKapatBtn.addEventListener("click", paylasModaliKapat);
  el.paylasModal.addEventListener("click", (e) => {
    if (e.target === el.paylasModal) paylasModaliKapat();
  });

  // Kart oran & ton düğmeleri
  document.querySelectorAll("[data-oran]").forEach((btn) => {
    btn.addEventListener("click", () => {
      durum.kartOran = btn.dataset.oran;
      document.querySelectorAll("[data-oran]").forEach((b) => b.classList.toggle("aktif", b === btn));
      paylasTuvaliniGuncelle();
    });
  });

  document.querySelectorAll("[data-ton]").forEach((btn) => {
    btn.addEventListener("click", () => {
      durum.kartTon = btn.dataset.ton;
      document.querySelectorAll("[data-ton]").forEach((b) => b.classList.toggle("aktif", b === btn));
      paylasTuvaliniGuncelle();
    });
  });

  // PNG indir
  el.kartIndirBtn.addEventListener("click", async () => {
    if (!durum.aktifPaylasimAlinti) return;
    const blob = await tuvaldenBlob(el.paylasTuval);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `alintila-${durum.aktifPaylasimAlinti.id}.png`;
    a.click();
    URL.revokeObjectURL(url);
    bildirimGoster("Karakalem alıntı kartı indirildi.");
  });

  // Web Share API (desteklenmezse indirmeye düşer)
  el.kartPaylasBtn.addEventListener("click", async () => {
    if (!durum.aktifPaylasimAlinti) return;
    const blob = await tuvaldenBlob(el.paylasTuval);
    const dosya = blob
      ? new File([blob], `alintila-${durum.aktifPaylasimAlinti.id}.png`, { type: "image/png" })
      : null;

    if (navigator.share && dosya && navigator.canShare && navigator.canShare({ files: [dosya] })) {
      try {
        await navigator.share({
          title: "Alıntılarla Yaşıyorum",
          text: metniBicimle(durum.aktifPaylasimAlinti),
          files: [dosya],
        });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Alıntılarla Yaşıyorum",
          text: metniBicimle(durum.aktifPaylasimAlinti),
        });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    // Paylaşım API yoksa doğrudan PNG indir
    el.kartIndirBtn.click();
  });

  // Modal içinden metin kopyala
  el.kartMetinKopyalaBtn.addEventListener("click", () => {
    if (!durum.aktifPaylasimAlinti) return;
    panoyaKopyala(metniBicimle(durum.aktifPaylasimAlinti));
  });

  // Klavye kısayolları
  document.addEventListener("keydown", (e) => {
    const hedef = e.target;
    const girdiMi = hedef && (hedef.tagName === "INPUT" || hedef.tagName === "TEXTAREA");

    if (e.key === "Escape" && !el.paylasModal.hidden) {
      paylasModaliKapat();
      return;
    }

    if (girdiMi || !el.paylasModal.hidden) return;

    if (e.key === "r") {
      beniSasirt();
    } else if (e.key === "j" || e.key === "k") {
      const kartlar = [...el.akisListesi.querySelectorAll(".alinti-kart")];
      if (!kartlar.length) return;
      durum.odakIndeks =
        e.key === "j"
          ? Math.min(kartlar.length - 1, durum.odakIndeks + 1)
          : Math.max(0, durum.odakIndeks - 1);
      kartlar.forEach((k, i) => k.classList.toggle("odakli", i === durum.odakIndeks));
      kartlar[durum.odakIndeks].scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
}

// --- Hash Permalink (#id) Odaklama ---
function hashAlintiyaGit() {
  const ham = window.location.hash.replace(/^#/, "").trim();
  if (!ham || ham === "akis") return;
  const varMi = ALINTILAR.some((a) => a.id === ham);
  if (!varMi) return;

  durum.gorunum = "akis";
  durum.seciliKategoriler.clear();
  durum.arama = "";
  el.aramaGirdisi.value = "";
  girisPaneliniAc(false);
  guncelle();

  const kart = el.akisListesi.querySelector(`.alinti-kart[data-id="${CSS.escape(ham)}"]`);
  if (kart) {
    el.akisListesi.querySelectorAll(".alinti-kart.vurgulu").forEach((k) => k.classList.remove("vurgulu"));
    kart.classList.add("vurgulu");
    kart.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

// --- Başlat ---
function baslat() {
  temaUygula(temaGetir());
  olaylariBagla();
  window.addEventListener("hashchange", hashAlintiyaGit);

  const hashVar = window.location.hash.replace(/^#/, "").trim();
  if (hashVar && ALINTILAR.some((a) => a.id === hashVar)) {
    hashAlintiyaGit();
    return;
  }

  if (!girisTamamMi()) {
    girisPaneliniAc(true);
  }
  guncelle();
}

baslat();
