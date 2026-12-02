# Alıntılarla Yaşıyorum (Alıntıla)

**Hikayecisin**'in kardeş projesi: algoritmasız, reklamsız, tamamen kullanıcının kontrolünde bir alıntı okuma ve paylaşma uygulaması.

## Özellikler

- **1 dakikayı geçmeyen metinler:** 1–4 cümlelik sözler, aforizmalar, kısa şiir dizeleri, roman kesitleri, felsefe, kutsal metinler, bilim/tarih ve Hikayecisin'den alıntılar.
- **Algoritmasız akış:** Girişte ilgilendiğin kategorileri seç veya *"Beni şaşırt"* ile rastgele keşfet.
- **Karakalem alıntı kartı paylaşımı:** Tek tıkla yüksek çözünürlüklü (kare veya dikey) karakalem/kâğıt PNG kartı oluştur, indir veya paylaş.
- **Cihaz içi "Kaydettiklerim":** Hesap yok, çerez yok, izleme yok. Kaydettiğin alıntılar yalnızca kendi cihazında (`localStorage`) saklanır.
- **Hikayecisin köprüsü:** Hikayecisin metinlerinden gelen alıntıların altında *"Tamamını Hikayecisin'de oku"* bağlantısı yer alır.

## Teknik Mimari

Sıfır dış bağımlılık:
- **Ön yüz:** Saf HTML, CSS ve ES Modules (`index.html`, `css/stil.css`, `js/*.js`)
- **İçerik derleyici:** `derle.py` — `metinler/*.md` dosyalarını okuyup `js/metinler.js` modülüne derler.
- **Yayın:** Cloudflare Workers Static Assets (`wrangler.jsonc`)
- **Mobil:** Capacitor (`mobil/`)

## Kullanım

### 1. Yeni alıntı ekle ve derle

`metinler/` klasörüne yeni bir `.md` dosyası ekleyin:

```markdown
---
id: ornek-alinti
yazar: Yazar Adı
eser: Eser veya Bölüm Adı
kategori: Edebiyat
yil: 1943
hikayecisin_url:
---

Alıntı metni buraya yazılır.
```

Ardından derleyiciyi çalıştırın:

```bash
python3 derle.py
```

### 2. Yerelde çalıştır

```bash
python3 -m http.server 8080
```

Tarayıcıda `http://localhost:8080` adresini açın.

### 3. Cloudflare Workers ile yayınla

```bash
npx wrangler deploy
```
