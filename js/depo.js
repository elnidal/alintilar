// Cihaz içi depolama — hesap yok, çerez yok, izleme yok.
// Tüm veriler yalnızca kullanıcının kendi tarayıcısında (localStorage) saklanır.

const ANAHTARLAR = {
  KAYDEDILENLER: "alintila_kaydedilenler_v1",
  NOTLAR: "alintila_notlar_v1",
  SECILI_KATEGORILER: "alintila_kategoriler_v1",
  GIRIS_TAMAM: "alintila_giris_tamam_v1",
  TEMA: "alintila_tema_v1",
  YAZI_BOYUTU: "alintila_yazi_boyutu_v1",
  GORULENLER: "alintila_gorulenler_v1",
};

function guvenliOku(anahtar, varsayilan) {
  try {
    const ham = localStorage.getItem(anahtar);
    if (ham === null) return varsayilan;
    return JSON.parse(ham);
  } catch {
    return varsayilan;
  }
}

function guvenliYaz(anahtar, deger) {
  try {
    localStorage.setItem(anahtar, JSON.stringify(deger));
  } catch {
    // Depolama kotası doluysa veya gizli mod engelliyorsa sessizce geç.
  }
}

export function kaydedilenleriGetir() {
  const liste = guvenliOku(ANAHTARLAR.KAYDEDILENLER, []);
  return Array.isArray(liste) ? liste : [];
}

export function kaydetDegistir(id) {
  const mevcut = kaydedilenleriGetir();
  const varMi = mevcut.includes(id);
  const yeni = varMi ? mevcut.filter((x) => x !== id) : [id, ...mevcut];
  guvenliYaz(ANAHTARLAR.KAYDEDILENLER, yeni);
  return { kaydedildi: !varMi, liste: yeni };
}

export function seciliKategorileriGetir() {
  const liste = guvenliOku(ANAHTARLAR.SECILI_KATEGORILER, []);
  return Array.isArray(liste) ? liste : [];
}

export function seciliKategorileriKaydet(kategoriler) {
  guvenliYaz(ANAHTARLAR.SECILI_KATEGORILER, kategoriler);
}

export function girisTamamMi() {
  return guvenliOku(ANAHTARLAR.GIRIS_TAMAM, false) === true;
}

export function girisTamamIsaretle() {
  guvenliYaz(ANAHTARLAR.GIRIS_TAMAM, true);
}

export function temaGetir() {
  const kayitli = guvenliOku(ANAHTARLAR.TEMA, null);
  if (kayitli === "koyu" || kayitli === "acik") return kayitli;
  return "acik";
}

export function temaKaydet(tema) {
  guvenliYaz(ANAHTARLAR.TEMA, tema);
}

export function notlariGetir() {
  const obj = guvenliOku(ANAHTARLAR.NOTLAR, {});
  return obj && typeof obj === "object" && !Array.isArray(obj) ? obj : {};
}

export function notKaydet(id, metin) {
  const notlar = notlariGetir();
  const temiz = (metin || "").trim();
  if (temiz) {
    notlar[id] = temiz;
  } else {
    delete notlar[id];
  }
  guvenliYaz(ANAHTARLAR.NOTLAR, notlar);
  return notlar;
}

export function yaziBoyutuGetir() {
  const b = guvenliOku(ANAHTARLAR.YAZI_BOYUTU, "normal");
  return b === "kucuk" || b === "buyuk" ? b : "normal";
}

export function yaziBoyutuKaydet(boyut) {
  guvenliYaz(ANAHTARLAR.YAZI_BOYUTU, boyut);
}

export function gorulenleriGetir() {
  const liste = guvenliOku(ANAHTARLAR.GORULENLER, []);
  return Array.isArray(liste) ? liste : [];
}

export function gorulenEkle(id, maxKayit = 250) {
  const mevcut = gorulenleriGetir().filter((x) => x !== id);
  const yeni = [id, ...mevcut].slice(0, maxKayit);
  guvenliYaz(ANAHTARLAR.GORULENLER, yeni);
  return yeni;
}

export function gorulenleriTemizle() {
  guvenliYaz(ANAHTARLAR.GORULENLER, []);
}
