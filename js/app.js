import { ALINTILAR, KATEGORILER, RUH_HALLERI } from "./metinler.js";
import {
  cizilenEkle,
  cizilenSil,
  cizilenleriGetir,
  girisTamamIsaretle,
  girisTamamMi,
  gorulenEkle,
  gorulenleriGetir,
  gorulenleriTemizle,
  kaydedilenleriGetir,
  kaydetDegistir,
  notKaydet,
  notlariGetir,
  satirAraligiGetir,
  satirAraligiKaydet,
  seciliKategorileriGetir,
  seciliKategorileriKaydet,
  temaGetir,
  temaKaydet,
  yaziBoyutuGetir,
  yaziBoyutuKaydet,
  yaziFontuGetir,
  yaziFontuKaydet,
} from "./depo.js";
import { karakalemKartiCiz, tuvaldenBlob } from "./kart-paylasim.js";

const DESTE_BOYUTU = 5;

// --- Uygulama Durumu ---
const durum = {
  gorunum: "akis", // "akis" | "kaydedilenler"
  seciliKategoriler: new Set(seciliKategorileriGetir()),
  seciliRuhHali: null, // null | "Sükûnet" | "Cesaret" | "Hayret" | "Melankoli"
  girisSecimleri: new Set(seciliKategorileriGetir()),
  arama: "",
  karisikMi: false,
  siraliListe: [...ALINTILAR],
  desteBaslangic: 0,
  tumunuGoster: false,
  kaydedilenler: kaydedilenleriGetir(),
  cizilenler: cizilenleriGetir(),
  aktifSecim: null, // { alintiId, metin }
  gorulenler: gorulenleriGetir(),
  vurguluId: null,
  notlar: notlariGetir(),
  odakIndeks: -1,
  odakModuListe: [],
  odakModuIndeks: 0,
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
  aaBtn: document.getElementById("aa-btn"),
  aaPanel: document.getElementById("aa-panel"),
  cizilenlerBolumu: document.getElementById("cizilenler-bolumu"),
  cizilenlerListesi: document.getElementById("cizilenler-listesi"),
  secimCubugu: document.getElementById("secim-cubugu"),
  secimCizBtn: document.getElementById("secim-ciz-btn"),
  secimKartBtn: document.getElementById("secim-kart-btn"),

  girisPaneli: document.getElementById("giris-paneli"),
  girisKategoriler: document.getElementById("giris-kategoriler"),
  girisBaslatBtn: document.getElementById("giris-baslat-btn"),
  girisSasirtBtn: document.getElementById("giris-sasirt-btn"),

  kontrolAlani: document.getElementById("kontrol-alani"),
  kategoriCubugu: document.getElementById("kategori-cubugu"),
  ruhHaliCubugu: document.getElementById("ruh-hali-cubugu"),
  aramaGirdisi: document.getElementById("arama-girdisi"),
  odakModuBtn: document.getElementById("odak-modu-btn"),
  mobilSuzBtn: document.getElementById("mobil-suz-btn"),
  suzCekmece: document.getElementById("suz-cekmece"),
  sasirtBtn: document.getElementById("sasirt-btn"),
  tercihAcBtn: document.getElementById("tercih-ac-btn"),
  akisDurum: document.getElementById("akis-durum"),
  gununSozuAlani: document.getElementById("gunun-sozu-alani"),

  odakModal: document.getElementById("odak-modal"),
  odakSayac: document.getElementById("odak-sayac"),
  odakKapatBtn: document.getElementById("odak-kapat-btn"),
  odakGovde: document.getElementById("odak-govde"),
  odakKategori: document.getElementById("odak-kategori"),
  odakRuh: document.getElementById("odak-ruh"),
  odakMetin: document.getElementById("odak-metin"),
  odakYazar: document.getElementById("odak-yazar"),
  odakEser: document.getElementById("odak-eser"),
  odakHikayecisin: document.getElementById("odak-hikayecisin"),
  odakOncekiBtn: document.getElementById("odak-onceki-btn"),
  odakRastgeleBtn: document.getElementById("odak-rastgele-btn"),
  odakSonrakiBtn: document.getElementById("odak-sonraki-btn"),
  odakKaydetBtn: document.getElementById("odak-kaydet-btn"),
  odakPaylasBtn: document.getElementById("odak-paylas-btn"),
  odakKopyalaBtn: document.getElementById("odak-kopyala-btn"),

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
  kartLinkKopyalaBtn: document.getElementById("kart-link-kopyala-btn"),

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

// --- Kindle Okuma Ayarları (Kâğıt / Yazı Tipi / Boyut / Satır Aralığı) ---
function aaDugmeleriniGuncelle() {
  const tema = el.html.getAttribute("data-tema") || "sepya";
  const font = el.html.getAttribute("data-font") || "klasik";
  const boyut = el.html.getAttribute("data-yazi") || "normal";
  const aralik = el.html.getAttribute("data-aralik") || "rahat";

  document.querySelectorAll("[data-aa-tema]").forEach((b) => b.classList.toggle("aktif", b.dataset.aaTema === tema));
  document.querySelectorAll("[data-aa-font]").forEach((b) => b.classList.toggle("aktif", b.dataset.aaFont === font));
  document.querySelectorAll("[data-aa-boyut]").forEach((b) => b.classList.toggle("aktif", b.dataset.aaBoyut === boyut));
  document.querySelectorAll("[data-aa-aralik]").forEach((b) => b.classList.toggle("aktif", b.dataset.aaAralik === aralik));
}

function temaUygula(tema) {
  el.html.setAttribute("data-tema", tema);
  const metaTema = document.querySelector('meta[name="theme-color"]');
  if (metaTema) {
    const renkler = { acik: "#FAF9F6", sepya: "#EFE6D5", koyu: "#1A1916" };
    metaTema.setAttribute("content", renkler[tema] || "#EFE6D5");
  }
  aaDugmeleriniGuncelle();
}

function yaziFontuUygula(font) {
  el.html.setAttribute("data-font", font);
  aaDugmeleriniGuncelle();
}

function yaziBoyutuUygula(boyut) {
  el.html.setAttribute("data-yazi", boyut);
  aaDugmeleriniGuncelle();
}

function satirAraligiUygula(aralik) {
  el.html.setAttribute("data-aralik", aralik);
  aaDugmeleriniGuncelle();
}

// --- Alıntı Metnini Altı Çizili Vurgularla Güvenli Çiz ---
function vurguluMetinCiz(hedefEl, alinti) {
  hedefEl.innerHTML = "";
  const metin = alinti.metin;
  const cizimler = durum.cizilenler.filter((c) => c.alintiId === alinti.id);

  if (!cizimler.length) {
    hedefEl.textContent = metin;
    return;
  }

  // Eşleşen aralıkları bul (çakışmayan ilk eşleşmeler)
  const araliklar = [];
  for (const c of cizimler) {
    const idx = metin.indexOf(c.metin);
    if (idx !== -1) {
      araliklar.push({ bas: idx, bit: idx + c.metin.length, id: c.id });
    }
  }
  araliklar.sort((a, b) => a.bas - b.bas);

  let imlec = 0;
  for (const ar of araliklar) {
    if (ar.bas < imlec) continue;
    if (ar.bas > imlec) {
      hedefEl.appendChild(document.createTextNode(metin.slice(imlec, ar.bas)));
    }
    const mark = document.createElement("mark");
    mark.className = "alti-cizili";
    mark.title = "Altını çizmeyi kaldırmak için tıkla";
    mark.textContent = metin.slice(ar.bas, ar.bit);
    mark.addEventListener("click", (e) => {
      e.stopPropagation();
      durum.cizilenler = cizilenSil(ar.id);
      vurguluMetinCiz(hedefEl, alinti);
      bildirimGoster("Altını çizme kaldırıldı.");
      if (durum.gorunum === "kaydedilenler") guncelle();
    });
    hedefEl.appendChild(mark);
    imlec = ar.bit;
  }
  if (imlec < metin.length) {
    hedefEl.appendChild(document.createTextNode(metin.slice(imlec)));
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
    durum.desteBaslangic = 0;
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
      durum.desteBaslangic = 0;
      seciliKategorileriKaydet([...durum.seciliKategoriler]);
      guncelle();
    });
    el.kategoriCubugu.appendChild(btn);
  }
}

// --- Ruh Hâli Çubuğu ---
function ruhHaliCubugunuCiz() {
  el.ruhHaliCubugu.innerHTML = "";
  for (const ruh of RUH_HALLERI) {
    const secili = durum.seciliRuhHali === ruh;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `ruh-hap${secili ? " secili" : ""}`;
    btn.setAttribute("aria-pressed", String(secili));
    btn.textContent = ruh;
    btn.addEventListener("click", () => {
      durum.seciliRuhHali = secili ? null : ruh;
      durum.desteBaslangic = 0;
      guncelle();
    });
    el.ruhHaliCubugu.appendChild(btn);
  }
}

// --- Günün Sözü (Tarihe göre deterministik, sunucusuz) ---
function gununAlintisiniGetir() {
  const simdi = new Date();
  const anahtar = `${simdi.getFullYear()}-${simdi.getMonth() + 1}-${simdi.getDate()}`;
  let ozet = 0;
  for (let i = 0; i < anahtar.length; i++) {
    ozet = (ozet * 31 + anahtar.charCodeAt(i)) % 2147483647;
  }
  return ALINTILAR[ozet % ALINTILAR.length];
}

function gununSozunuCiz() {
  const filtreVar =
    durum.gorunum !== "akis" ||
    durum.seciliKategoriler.size > 0 ||
    durum.seciliRuhHali !== null ||
    durum.arama.trim().length > 0 ||
    durum.karisikMi;

  if (filtreVar || !ALINTILAR.length) {
    el.gununSozuAlani.hidden = true;
    return;
  }

  const gunun = gununAlintisiniGetir();
  const tarih = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long" }).format(new Date());
  const kaydedildi = durum.kaydedilenler.includes(gunun.id);

  el.gununSozuAlani.hidden = false;
  el.gununSozuAlani.innerHTML = "";

  const kart = document.createElement("article");
  kart.className = "gunun-sozu-kart";

  const ust = document.createElement("div");
  ust.className = "gunun-ust";
  ust.innerHTML = `<span class="gunun-rozet">Bugünün Altını Çizdiğimiz Sözü</span><span class="gunun-tarih">${tarih}</span>`;
  kart.appendChild(ust);

  const metin = document.createElement("blockquote");
  metin.className = `kart-metin${gunun.siir ? " siir" : ""}`;
  metin.textContent = gunun.metin;
  kart.appendChild(metin);

  const kaynak = document.createElement("div");
  kaynak.className = "kart-kaynak";
  kaynak.innerHTML = `<span class="kart-yazar">— ${gunun.yazar}</span>${gunun.eser ? `<span class="kart-eser">${gunun.eser}</span>` : ""}`;
  kart.appendChild(kaynak);

  const eylemler = document.createElement("div");
  eylemler.className = "kart-eylemler";

  const kaydetBtn = document.createElement("button");
  kaydetBtn.type = "button";
  kaydetBtn.className = `eylem-btn${kaydedildi ? " kaydedildi" : ""}`;
  kaydetBtn.innerHTML =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>' +
    `<span>${kaydedildi ? "Kaydedildi" : "Kaydet"}</span>`;
  kaydetBtn.addEventListener("click", () => {
    const sonuc = kaydetDegistir(gunun.id);
    durum.kaydedilenler = sonuc.liste;
    bildirimGoster(sonuc.kaydedildi ? "Cihazına kaydedildi." : "Kaydettiklerinden çıkarıldı.");
    guncelle();
  });

  const paylasBtn = document.createElement("button");
  paylasBtn.type = "button";
  paylasBtn.className = "eylem-btn";
  paylasBtn.textContent = "Kartı Paylaş";
  paylasBtn.addEventListener("click", () => paylasModaliAc(gunun));

  const odakBtn = document.createElement("button");
  odakBtn.type = "button";
  odakBtn.className = "eylem-btn";
  odakBtn.textContent = "Odakta Oku";
  odakBtn.addEventListener("click", () => odakModunuAc(gunun.id));

  eylemler.append(kaydetBtn, paylasBtn, odakBtn);
  kart.appendChild(eylemler);
  el.gununSozuAlani.appendChild(kart);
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
    if (durum.seciliRuhHali && alinti.ruhHali !== durum.seciliRuhHali) {
      return false;
    }
    if (!sorgu) return true;
    const alan = `${alinti.metin} ${alinti.yazar} ${alinti.eser} ${alinti.kategori} ${alinti.ruhHali || ""}`.toLocaleLowerCase("tr-TR");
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

  // Alıntı metni (varsa altı çizili bölümlerle)
  const blockquote = document.createElement("blockquote");
  blockquote.className = `kart-metin${alinti.siir ? " siir" : ""}`;
  blockquote.dataset.alintiId = alinti.id;
  vurguluMetinCiz(blockquote, alinti);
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

  // Kişisel kalem notu (varsa gösterilir, Not düğmesiyle düzenlenir)
  const notAlani = document.createElement("div");
  const notuCiz = (duzenleModu = false) => {
    notAlani.innerHTML = "";
    const mevcutNot = durum.notlar[alinti.id] || "";
    if (duzenleModu) {
      const form = document.createElement("form");
      form.className = "not-duzenle-form";
      const girdi = document.createElement("input");
      girdi.type = "text";
      girdi.maxLength = 160;
      girdi.value = mevcutNot;
      girdi.placeholder = "Kendine kısa bir kenar notu düş…";
      const kaydet = document.createElement("button");
      kaydet.type = "submit";
      kaydet.className = "kucuk-btn";
      kaydet.textContent = "Kaydet";
      form.append(girdi, kaydet);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        durum.notlar = notKaydet(alinti.id, girdi.value);
        notuCiz(false);
        bildirimGoster(girdi.value.trim() ? "Kenar notun cihazına kaydedildi." : "Kenar notu temizlendi.");
      });
      notAlani.appendChild(form);
      requestAnimationFrame(() => girdi.focus());
    } else if (mevcutNot) {
      const kutu = document.createElement("p");
      kutu.className = "kisisel-not-kutu";
      kutu.textContent = `✎ ${mevcutNot}`;
      notAlani.appendChild(kutu);
    }
  };
  notuCiz(false);
  makale.appendChild(notAlani);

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

  // Karakalem kart paylaşımı (içinde PNG indir, Paylaş, Metin & Bağlantı kopyala var)
  const paylasBtn = document.createElement("button");
  paylasBtn.type = "button";
  paylasBtn.className = "eylem-btn";
  paylasBtn.innerHTML =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 15l4-4 3 3 3-3 2 2"/><circle cx="8.5" cy="8.5" r="1.2"/></svg>' +
    "<span>Paylaş</span>";
  paylasBtn.addEventListener("click", () => paylasModaliAc(alinti));

  // Kenar notu ekle/düzenle
  const notBtn = document.createElement("button");
  notBtn.type = "button";
  notBtn.className = "eylem-btn";
  notBtn.title = "Bu alıntıya yalnızca bu cihazda saklanan kısa bir not ekle";
  notBtn.innerHTML =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>' +
    "<span>Not</span>";
  notBtn.addEventListener("click", () => {
    const acikForm = notAlani.querySelector("form");
    notuCiz(!acikForm);
  });

  eylemler.append(kaydetBtn, paylasBtn, notBtn);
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

  // Kayıt + Altını çizdiklerim sayacı
  const kayitAdet = durum.kaydedilenler.length;
  const cizimAdet = durum.cizilenler.length;
  const toplamKisisel = kayitAdet + cizimAdet;
  el.kayitSayaci.textContent = String(toplamKisisel);
  el.kayitSayaci.hidden = toplamKisisel === 0;

  // Kontrol alanları
  el.kontrolAlani.hidden = kayitModu;
  el.kayitBaslikBandi.hidden = !kayitModu;
  el.disaAktarBtn.hidden = toplamKisisel === 0;

  // Altını çizdiklerim bölümü (yalnızca Kaydettiklerim sekmesinde ve çizim varsa)
  if (kayitModu && cizimAdet > 0) {
    el.cizilenlerBolumu.hidden = false;
    el.cizilenlerListesi.innerHTML = "";
    const harita = new Map(ALINTILAR.map((a) => [a.id, a]));
    for (const c of durum.cizilenler) {
      const kaynakAlinti = harita.get(c.alintiId);
      const oge = document.createElement("div");
      oge.className = "cizilen-oge";

      const p = document.createElement("p");
      p.className = "cizilen-metin";
      p.textContent = `“${c.metin}”`;

      const alt = document.createElement("div");
      alt.className = "cizilen-alt";
      const kim = document.createElement("span");
      kim.textContent = kaynakAlinti
        ? `— ${kaynakAlinti.yazar}${kaynakAlinti.eser ? `, ${kaynakAlinti.eser}` : ""}`
        : "";

      const eylemler = document.createElement("div");
      eylemler.className = "cizilen-eylemler";

      const kartYapBtn = document.createElement("button");
      kartYapBtn.type = "button";
      kartYapBtn.className = "kucuk-btn dis-cizgisiz";
      kartYapBtn.textContent = "Kart yap";
      kartYapBtn.addEventListener("click", () => {
        if (kaynakAlinti) {
          paylasModaliAc({ ...kaynakAlinti, metin: c.metin });
        }
      });

      const silBtn = document.createElement("button");
      silBtn.type = "button";
      silBtn.className = "kucuk-btn dis-cizgisiz";
      silBtn.textContent = "Kaldır";
      silBtn.addEventListener("click", () => {
        durum.cizilenler = cizilenSil(c.id);
        bildirimGoster("Altını çizme kaldırıldı.");
        guncelle();
      });

      eylemler.append(kartYapBtn, silBtn);
      alt.append(kim, eylemler);
      oge.append(p, alt);
      el.cizilenlerListesi.appendChild(oge);
    }
  } else {
    el.cizilenlerBolumu.hidden = true;
  }

  if (!kayitModu) {
    kategoriCubugunuCiz();
    ruhHaliCubugunuCiz();
  }
  gununSozunuCiz();

  // Liste çizimi
  const liste = gorunurAlintilariGetir();
  el.akisListesi.innerHTML = "";
  durum.odakIndeks = -1;

  if (!kayitModu) {
    const karisikNot = durum.karisikMi ? " · Karışık sıra" : "";
    const ruhNot = durum.seciliRuhHali ? ` · ${durum.seciliRuhHali}` : "";
    el.akisDurum.textContent = `${liste.length} alıntı gösteriliyor${ruhNot}${karisikNot}`;
  }

  if (liste.length === 0) {
    if (kayitModu && durum.cizilenler.length > 0) {
      el.bosDurum.hidden = true;
      return;
    }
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

  const desteAktif = !kayitModu && !durum.tumunuGoster && liste.length > DESTE_BOYUTU;
  let gosterilecek = liste;

  if (desteAktif) {
    if (durum.desteBaslangic >= liste.length) {
      durum.desteBaslangic = 0;
    }
    const bitis = Math.min(durum.desteBaslangic + DESTE_BOYUTU, liste.length);
    gosterilecek = liste.slice(durum.desteBaslangic, bitis);

    const baslik = document.createElement("div");
    baslik.className = "deste-baslik";
    baslik.innerHTML =
      `<strong>Senin için ${gosterilecek.length} alıntı</strong>` +
      `<span>${durum.desteBaslangic + 1}–${bitis} / ${liste.length}</span>`;
    parca.appendChild(baslik);
  }

  gosterilecek.forEach((alinti) => {
    const kart = kartOlustur(alinti);
    if (durum.vurguluId && alinti.id === durum.vurguluId) {
      kart.classList.add("vurgulu");
    }
    parca.appendChild(kart);
  });

  if (desteAktif) {
    const bitis = Math.min(durum.desteBaslangic + DESTE_BOYUTU, liste.length);
    const bittiMi = bitis >= liste.length;

    const altKutu = document.createElement("aside");
    altKutu.className = "deste-alt-kutu";
    altKutu.innerHTML =
      `<p class="durak-yazi">${bittiMi ? "Bu seçkideki tüm kartları gezdin." : "Bugünlük birkaç cümle yeter."}</p>` +
      `<p class="durak-alt">${bittiMi ? "İstersen akışı yeniden karıştırıp taze 5 kart çekebilirsin." : "Burada durup biraz düşünebilir ya da yeni bir 5'li deste açabilirsin."}</p>`;

    const eylemGrubu = document.createElement("div");
    eylemGrubu.className = "deste-alt-eylemler";

    const yeniDesteBtn = document.createElement("button");
    yeniDesteBtn.type = "button";
    yeniDesteBtn.className = "birincil-btn";
    yeniDesteBtn.textContent = bittiMi ? "Karıştır ve 5 yeni alıntı getir" : "5 yeni alıntı getir";
    yeniDesteBtn.addEventListener("click", () => {
      if (bittiMi) {
        durum.siraliListe = karistir(ALINTILAR);
        durum.karisikMi = true;
        durum.desteBaslangic = 0;
      } else {
        durum.desteBaslangic += DESTE_BOYUTU;
      }
      guncelle();
      el.akisListesi.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    const tumuBtn = document.createElement("button");
    tumuBtn.type = "button";
    tumuBtn.className = "kucuk-btn dis-cizgisiz";
    tumuBtn.textContent = `Tümünü göster (${liste.length})`;
    tumuBtn.addEventListener("click", () => {
      durum.tumunuGoster = true;
      guncelle();
    });

    eylemGrubu.append(yeniDesteBtn, tumuBtn);
    altKutu.appendChild(eylemGrubu);
    parca.appendChild(altKutu);
  } else if (!kayitModu && liste.length > DESTE_BOYUTU && durum.tumunuGoster) {
    const sonDurak = document.createElement("aside");
    sonDurak.className = "deste-alt-kutu";
    sonDurak.innerHTML =
      '<p class="durak-yazi">Bütün sözlerin sonuna geldin.</p>' +
      '<p class="durak-alt">Tekrar 5\'li kart destesine dönebilir ya da akışı karıştırabilirsin.</p>';
    const eylemGrubu = document.createElement("div");
    eylemGrubu.className = "deste-alt-eylemler";

    const desteyeDonBtn = document.createElement("button");
    desteyeDonBtn.type = "button";
    desteyeDonBtn.className = "ikincil-btn";
    desteyeDonBtn.textContent = "5'li desteye dön";
    desteyeDonBtn.addEventListener("click", () => {
      durum.tumunuGoster = false;
      durum.desteBaslangic = 0;
      guncelle();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    const tekrarBtn = document.createElement("button");
    tekrarBtn.type = "button";
    tekrarBtn.className = "birincil-btn";
    tekrarBtn.textContent = "Beni yeniden şaşırt";
    tekrarBtn.addEventListener("click", beniSasirt);

    eylemGrubu.append(desteyeDonBtn, tekrarBtn);
    sonDurak.appendChild(eylemGrubu);
    parca.appendChild(sonDurak);
  }

  el.akisListesi.appendChild(parca);
}

// --- "Bana bir alıntı ver" (Seçili filtrelerden daha önce görülmemiş taze alıntı) ---
function banaAlintiVer() {
  durum.gorunum = "akis";
  girisTamamIsaretle();
  girisPaneliniAc(false);

  const adaylar = gorunurAlintilariGetir();
  const havuz = adaylar.length ? adaylar : ALINTILAR;
  const gorulenSet = new Set(durum.gorulenler);
  let taze = havuz.filter((a) => !gorulenSet.has(a.id));

  if (!taze.length) {
    gorulenleriTemizle();
    durum.gorulenler = [];
    taze = havuz;
  }

  const secilen = taze[Math.floor(Math.random() * taze.length)];
  durum.gorulenler = gorulenEkle(secilen.id);
  durum.vurguluId = secilen.id;

  const digerleri = karistir(ALINTILAR.filter((a) => a.id !== secilen.id));
  durum.siraliListe = [secilen, ...digerleri];
  durum.karisikMi = true;
  durum.desteBaslangic = 0;
  durum.tumunuGoster = false;
  guncelle();

  const ilkKart = el.akisListesi.querySelector(`.alinti-kart[data-id="${CSS.escape(secilen.id)}"]`);
  if (ilkKart) {
    ilkKart.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  bildirimGoster("Senin için yeni bir alıntı getirildi.");
}

// --- "Beni şaşırt" (Giriş panelinden tüm havuzu karıştır) ---
function beniSasirt() {
  durum.gorunum = "akis";
  durum.seciliKategoriler.clear();
  durum.seciliRuhHali = null;
  durum.vurguluId = null;
  seciliKategorileriKaydet([]);
  durum.arama = "";
  el.aramaGirdisi.value = "";
  durum.siraliListe = karistir(ALINTILAR);
  durum.karisikMi = true;
  durum.desteBaslangic = 0;
  durum.tumunuGoster = false;
  girisTamamIsaretle();
  girisPaneliniAc(false);
  guncelle();
  window.scrollTo({ top: 0, behavior: "smooth" });
  bildirimGoster("Senin için 5 yeni alıntı karıştırıldı.");
}

// --- Odak Modu (Tek Kart Kitap Sayfası) ---
function odakModunuCiz() {
  const alinti = durum.odakModuListe[durum.odakModuIndeks];
  if (!alinti) return;

  el.odakSayac.textContent = `${durum.odakModuIndeks + 1} / ${durum.odakModuListe.length}`;
  el.odakKategori.textContent = alinti.kategori;
  el.odakRuh.textContent = alinti.ruhHali ? `· ${alinti.ruhHali}` : "";
  el.odakMetin.textContent = alinti.metin;
  el.odakMetin.classList.toggle("siir", Boolean(alinti.siir));
  el.odakYazar.textContent = `— ${alinti.yazar}`;
  el.odakEser.textContent = alinti.eser ? (alinti.yil ? `${alinti.eser} (${alinti.yil})` : alinti.eser) : "";

  if (alinti.hikayecisinUrl) {
    el.odakHikayecisin.href = alinti.hikayecisinUrl;
    el.odakHikayecisin.hidden = false;
  } else {
    el.odakHikayecisin.hidden = true;
  }

  const kaydedildi = durum.kaydedilenler.includes(alinti.id);
  el.odakKaydetBtn.classList.toggle("kaydedildi", kaydedildi);
  el.odakKaydetBtn.textContent = kaydedildi ? "Kaydedildi" : "Kaydet";
}

function odakModunuAc(baslangicId = null) {
  const gorunur = gorunurAlintilariGetir();
  durum.odakModuListe = gorunur.length ? gorunur : [...ALINTILAR];
  if (baslangicId) {
    const idx = durum.odakModuListe.findIndex((a) => a.id === baslangicId);
    durum.odakModuIndeks = idx >= 0 ? idx : 0;
  } else {
    durum.odakModuIndeks = 0;
  }
  odakModunuCiz();
  el.odakModal.hidden = false;
  document.body.style.overflow = "hidden";
}

function odakModunuKapat() {
  el.odakModal.hidden = true;
  document.body.style.overflow = "";
}

function odakAdim(fark) {
  const n = durum.odakModuListe.length;
  if (!n) return;
  durum.odakModuIndeks = (durum.odakModuIndeks + fark + n) % n;
  odakModunuCiz();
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
  if (el.odakModal.hidden) {
    document.body.style.overflow = "";
  }
}

// --- Kaydettiklerimi .txt olarak dışa aktar ---
function kaydedilenleriDisaAktar() {
  const harita = new Map(ALINTILAR.map((a) => [a.id, a]));
  const liste = durum.kaydedilenler.map((id) => harita.get(id)).filter(Boolean);
  if (!liste.length) return;

  const icerik =
    "ALINTILARLA YAŞIYORUM — Kaydettiklerim\n" +
    "======================================\n\n" +
    liste
      .map((a) => {
        const not = durum.notlar[a.id] ? `\nNotum: ${durum.notlar[a.id]}` : "";
        return `${metniBicimle(a)}\n[${a.kategori}]${not}`;
      })
      .join("\n\n---\n\n") +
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

  // Aa okuma paneli aç/kapa & seçenekler
  if (el.aaBtn && el.aaPanel) {
    el.aaBtn.addEventListener("click", () => {
      const acik = el.aaPanel.hidden;
      el.aaPanel.hidden = !acik;
      el.aaBtn.setAttribute("aria-expanded", String(acik));
    });
  }

  document.querySelectorAll("[data-aa-tema]").forEach((btn) => {
    btn.addEventListener("click", () => {
      temaUygula(btn.dataset.aaTema);
      temaKaydet(btn.dataset.aaTema);
    });
  });

  document.querySelectorAll("[data-aa-font]").forEach((btn) => {
    btn.addEventListener("click", () => {
      yaziFontuUygula(btn.dataset.aaFont);
      yaziFontuKaydet(btn.dataset.aaFont);
    });
  });

  document.querySelectorAll("[data-aa-boyut]").forEach((btn) => {
    btn.addEventListener("click", () => {
      yaziBoyutuUygula(btn.dataset.aaBoyut);
      yaziBoyutuKaydet(btn.dataset.aaBoyut);
    });
  });

  document.querySelectorAll("[data-aa-aralik]").forEach((btn) => {
    btn.addEventListener("click", () => {
      satirAraligiUygula(btn.dataset.aaAralik);
      satirAraligiKaydet(btn.dataset.aaAralik);
    });
  });

  // Metin seçimi → yüzen "Altını çiz / Kart yap" çubuğu
  const secimiKontrolEt = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      el.secimCubugu.hidden = true;
      durum.aktifSecim = null;
      return;
    }
    const metin = sel.toString().trim();
    if (metin.length < 4) {
      el.secimCubugu.hidden = true;
      durum.aktifSecim = null;
      return;
    }
    const dugum = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
    const blok = dugum && dugum.closest && dugum.closest(".kart-metin[data-alinti-id]");
    if (!blok) {
      el.secimCubugu.hidden = true;
      durum.aktifSecim = null;
      return;
    }

    const aralik = sel.getRangeAt(0).getBoundingClientRect();
    durum.aktifSecim = { alintiId: blok.dataset.alintiId, metin };
    el.secimCubugu.style.left = `${Math.max(80, Math.min(window.innerWidth - 80, aralik.left + aralik.width / 2))}px`;
    el.secimCubugu.style.top = `${Math.max(54, aralik.top - 10)}px`;
    el.secimCubugu.hidden = false;
  };

  document.addEventListener("mouseup", () => setTimeout(secimiKontrolEt, 10));
  document.addEventListener("touchend", () => setTimeout(secimiKontrolEt, 40));

  el.secimCizBtn.addEventListener("click", () => {
    if (!durum.aktifSecim) return;
    const { alintiId, metin } = durum.aktifSecim;
    durum.cizilenler = cizilenEkle(alintiId, metin);
    window.getSelection()?.removeAllRanges();
    el.secimCubugu.hidden = true;
    durum.aktifSecim = null;
    bildirimGoster("Altı çizildi · Kaydettiklerim'e eklendi.");
    guncelle();
  });

  el.secimKartBtn.addEventListener("click", () => {
    if (!durum.aktifSecim) return;
    const { alintiId, metin } = durum.aktifSecim;
    const alinti = ALINTILAR.find((a) => a.id === alintiId);
    window.getSelection()?.removeAllRanges();
    el.secimCubugu.hidden = true;
    durum.aktifSecim = null;
    if (alinti) {
      paylasModaliAc({ ...alinti, metin });
    }
  });

  if (el.mobilSuzBtn && el.suzCekmece) {
    el.mobilSuzBtn.addEventListener("click", () => {
      const acik = el.suzCekmece.classList.toggle("acik");
      el.mobilSuzBtn.setAttribute("aria-expanded", String(acik));
    });
  }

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
  el.sasirtBtn.addEventListener("click", banaAlintiVer);
  el.odakModuBtn.addEventListener("click", () => odakModunuAc());

  // Odak modu kontrolleri + dokunmatik kaydırma (swipe)
  el.odakKapatBtn.addEventListener("click", odakModunuKapat);
  el.odakOncekiBtn.addEventListener("click", () => odakAdim(-1));
  el.odakSonrakiBtn.addEventListener("click", () => odakAdim(1));
  el.odakRastgeleBtn.addEventListener("click", () => {
    const n = durum.odakModuListe.length;
    if (n <= 1) return;
    let yeni = durum.odakModuIndeks;
    while (yeni === durum.odakModuIndeks) {
      yeni = Math.floor(Math.random() * n);
    }
    durum.odakModuIndeks = yeni;
    odakModunuCiz();
  });
  el.odakKaydetBtn.addEventListener("click", () => {
    const alinti = durum.odakModuListe[durum.odakModuIndeks];
    if (!alinti) return;
    const sonuc = kaydetDegistir(alinti.id);
    durum.kaydedilenler = sonuc.liste;
    bildirimGoster(sonuc.kaydedildi ? "Cihazına kaydedildi." : "Kaydettiklerinden çıkarıldı.");
    odakModunuCiz();
    guncelle();
  });
  el.odakPaylasBtn.addEventListener("click", () => {
    const alinti = durum.odakModuListe[durum.odakModuIndeks];
    if (alinti) paylasModaliAc(alinti);
  });
  el.odakKopyalaBtn.addEventListener("click", () => {
    const alinti = durum.odakModuListe[durum.odakModuIndeks];
    if (alinti) panoyaKopyala(metniBicimle(alinti));
  });

  let dokunBaslangicX = 0;
  el.odakGovde.addEventListener(
    "touchstart",
    (e) => {
      dokunBaslangicX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );
  el.odakGovde.addEventListener(
    "touchend",
    (e) => {
      const fark = e.changedTouches[0].clientX - dokunBaslangicX;
      if (Math.abs(fark) > 50) {
        odakAdim(fark < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  el.tercihAcBtn.addEventListener("click", () => {
    const suAnAcik = !el.girisPaneli.hidden;
    girisPaneliniAc(!suAnAcik);
  });

  el.aramaGirdisi.addEventListener("input", (e) => {
    durum.arama = e.target.value;
    durum.desteBaslangic = 0;
    guncelle();
  });

  el.bosSifirlaBtn.addEventListener("click", () => {
    durum.gorunum = "akis";
    durum.seciliKategoriler.clear();
    durum.seciliRuhHali = null;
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

  // Modal içinden metin & bağlantı kopyala
  el.kartMetinKopyalaBtn.addEventListener("click", () => {
    if (!durum.aktifPaylasimAlinti) return;
    panoyaKopyala(metniBicimle(durum.aktifPaylasimAlinti));
  });

  if (el.kartLinkKopyalaBtn) {
    el.kartLinkKopyalaBtn.addEventListener("click", async () => {
      if (!durum.aktifPaylasimAlinti) return;
      const url = `${window.location.origin}${window.location.pathname}#${durum.aktifPaylasimAlinti.id}`;
      history.replaceState(null, "", `#${durum.aktifPaylasimAlinti.id}`);
      await panoyaKopyala(url);
      bildirimGoster("Alıntı bağlantısı kopyalandı.");
    });
  }

  // Klavye kısayolları
  document.addEventListener("keydown", (e) => {
    const hedef = e.target;
    const girdiMi = hedef && (hedef.tagName === "INPUT" || hedef.tagName === "TEXTAREA");

    if (e.key === "Escape" && !el.paylasModal.hidden) {
      paylasModaliKapat();
      return;
    }

    if (e.key === "Escape" && !el.odakModal.hidden) {
      odakModunuKapat();
      return;
    }

    if (!el.odakModal.hidden && el.paylasModal.hidden) {
      if (e.key === "ArrowRight") odakAdim(1);
      else if (e.key === "ArrowLeft") odakAdim(-1);
      return;
    }

    if (girdiMi || !el.paylasModal.hidden) return;

    if (e.key === "o") {
      odakModunuAc();
    } else if (e.key === "r") {
      banaAlintiVer();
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
  durum.seciliRuhHali = null;
  durum.arama = "";
  el.aramaGirdisi.value = "";
  durum.tumunuGoster = true;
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
  yaziFontuUygula(yaziFontuGetir());
  yaziBoyutuUygula(yaziBoyutuGetir());
  satirAraligiUygula(satirAraligiGetir());
  const duyuru = document.getElementById("cuneyt-duyuru");
  const duyuruKapat = document.getElementById("cuneyt-duyuru-kapat");
  if (duyuru && duyuruKapat) {
    try {
      if (localStorage.getItem("dd.duyuru.cuneyt") === "1") duyuru.hidden = true;
    } catch {}
    duyuruKapat.addEventListener("click", () => {
      duyuru.hidden = true;
      try { localStorage.setItem("dd.duyuru.cuneyt", "1"); } catch {}
    });
  }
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

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
