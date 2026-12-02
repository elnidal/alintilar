// Bu dosya derle.py tarafından metinler/*.md kaynaklarından otomatik üretilmiştir.
// Doğrudan düzenlemek yerine metinler/ klasörünü güncelleyip `python3 derle.py` çalıştırın.

export const KATEGORILER = [
  "Edebiyat",
  "Felsefe",
  "Şiir",
  "Aforizma",
  "Kutsal Metinler",
  "Bilim / Tarih",
  "Hikayecisin"
];

export const ALINTILAR = [
  {
    "id": "sabahattin-ali-kurk-mantolu",
    "metin": "Dünyada hiçbir şey, bir insanın ruhunu başka bir insanın ruhuna yaklaştırmak kadar zor ve aynı zamanda o kadar güzel değildir. İnsanlar birbirlerine yaklaşırken hep bir şeylerinden korkarlar; oysa yaklaştıkça insan olurlar.",
    "yazar": "Sabahattin Ali",
    "eser": "Kürk Mantolu Madonna",
    "kategori": "Edebiyat",
    "yil": "1943",
    "sure": 11,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "oguz-atay-tutunamayanlar",
    "metin": "İnsan, kendisini dinleyen birini bulduğunda değil; sustuğunda bile ne demek istediğini anlayan birini bulduğunda iyileşir. Kelimeler çoğu zaman sadece aradaki sessizliği örtmek için vardır.",
    "yazar": "Oğuz Atay",
    "eser": "Tutunamayanlar",
    "kategori": "Edebiyat",
    "yil": "1972",
    "sure": 8,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "tanpinar-saatleri-ayarlama",
    "metin": "Saatin kendisi mekân, yürüyüşü zaman, ayarı insandır. Bu da gösterir ki zaman ve mekân, insanla mevcuttur.",
    "yazar": "Ahmet Hamdi Tanpınar",
    "eser": "Saatleri Ayarlama Enstitüsü",
    "kategori": "Edebiyat",
    "yil": "1961",
    "sure": 6,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "dostoyevski-karamazov",
    "metin": "Her şeyden önce kendinize yalan söylemeyin. Kendine yalan söyleyen ve kendi yalanını dinleyen insan, ne kendi içinde ne de çevresinde gerçeği ayırt edebilir hâle gelir.",
    "yazar": "Fyodor Dostoyevski",
    "eser": "Karamazov Kardeşler",
    "kategori": "Edebiyat",
    "yil": "1880",
    "sure": 9,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "virginia-woolf-oda",
    "metin": "Kütüphanelerinize kilit vurabilirsiniz; ama zihnimin özgürlüğüne ne bir kapı, ne bir kilit, ne de bir sürgü takabilirsiniz.",
    "yazar": "Virginia Woolf",
    "eser": "Kendine Ait Bir Oda",
    "kategori": "Edebiyat",
    "yil": "1929",
    "sure": 6,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "sait-faik-alemdag",
    "metin": "Yalnızlık dünyayı doldurmuş. Sevmek, bir insanı sevmekle başlar her şey. Burada her şey bir insanı sevmekle bitiyor.",
    "yazar": "Sait Faik Abasıyanık",
    "eser": "Alemdağ'da Var Bir Yılan",
    "kategori": "Edebiyat",
    "yil": "1954",
    "sure": 6,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "marcus-aurelius-dusunceler",
    "metin": "Ruhun rengi, düşüncelerinin rengidir. Zihnini hangi imgelerle boyarsan, hayatın da o tona bürünür.",
    "yazar": "Marcus Aurelius",
    "eser": "Kendime Düşünceler, IV. Kitap",
    "kategori": "Felsefe",
    "yil": "MS 175",
    "sure": 5,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "seneca-lucilius",
    "metin": "Gerçeklerden çok hayal gücümüz yüzünden acı çekeriz. Henüz kapıyı çalmamış felaketler için bugünün huzurunu feda etmek, iki kez yenilmektir.",
    "yazar": "Seneca",
    "eser": "Lucilius'a Mektuplar, 13. Mektup",
    "kategori": "Felsefe",
    "yil": "MS 65",
    "sure": 7,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "montaigne-denemeler",
    "metin": "İnsan kendine ait bir arka dükkân ayırmalıdır; tamamen özgür, tamamen kendine ait bir sığınak. Orada kendi kendisiyle konuşmalı, dışarıdaki gürültüye kapıyı kapatabilmelidir.",
    "yazar": "Michel de Montaigne",
    "eser": "Denemeler, I. Kitap",
    "kategori": "Felsefe",
    "yil": "1580",
    "sure": 8,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "kierkegaard-gunlukler",
    "metin": "Hayat yalnızca geriye bakarak anlaşılabilir; fakat ileriye bakarak yaşanmak zorundadır.",
    "yazar": "Søren Kierkegaard",
    "eser": "Günlükler",
    "kategori": "Felsefe",
    "yil": "1843",
    "sure": 5,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "simone-weil-yercekimi",
    "metin": "Dikkat, cömertliğin en nadir ve en saf biçimidir. Bir insana ya da bir metne gerçekten kulak vermek, ona var olma hakkını yeniden teslim etmektir.",
    "yazar": "Simone Weil",
    "eser": "Yerçekimi ve İnayet",
    "kategori": "Felsefe",
    "yil": "1947",
    "sure": 8,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "turgut-uyar-goge-bakma",
    "metin": "İkimiz birden sevinebiliriz göğe bakalım\nŞu kaçamak ışıklardan şu şeker kamışlarından\nBebe dişlerinden güneşlerden yaban otlarından\nDurmadan harcadığım şu gözlerimi al kurtar.",
    "yazar": "Turgut Uyar",
    "eser": "Göğe Bakma Durağı",
    "kategori": "Şiir",
    "yil": "1959",
    "sure": 8,
    "siir": true,
    "hikayecisinUrl": null
  },
  {
    "id": "edip-cansever-mendilimde",
    "metin": "İnsan yaşadığı yere benzer\nO yerin suyuna, o yerin toprağına benzer\nSuyunda yüzen balığa\nToprağını iten çiçeğe.",
    "yazar": "Edip Cansever",
    "eser": "Mendilimde Kan Sesleri",
    "kategori": "Şiir",
    "yil": "1976",
    "sure": 6,
    "siir": true,
    "hikayecisinUrl": null
  },
  {
    "id": "orhan-veli-anlatamiyorum",
    "metin": "Ağlasam sesimi duyar mısınız,\nMısralarımda;\nDokunabilir misiniz,\nGözyaşlarıma, ellerinizle?",
    "yazar": "Orhan Veli Kanık",
    "eser": "Anlatamıyorum",
    "kategori": "Şiir",
    "yil": "1941",
    "sure": 5,
    "siir": true,
    "hikayecisinUrl": null
  },
  {
    "id": "yunus-emre-divan",
    "metin": "İlim ilim bilmektir\nİlim kendin bilmektir\nSen kendini bilmezsin\nYa nice okumaktır.",
    "yazar": "Yunus Emre",
    "eser": "Divan",
    "kategori": "Şiir",
    "yil": "14. yy",
    "sure": 5,
    "siir": true,
    "hikayecisinUrl": null
  },
  {
    "id": "cemal-sureya-sevda-sozleri",
    "metin": "Hayat kısa,\nKuşlar uçuyor.",
    "yazar": "Cemal Süreya",
    "eser": "Sevda Sözleri",
    "kategori": "Şiir",
    "yil": "1990",
    "sure": 5,
    "siir": true,
    "hikayecisinUrl": null
  },
  {
    "id": "kafka-zurau",
    "metin": "Bir kafes, bir kuş aramaya çıktı.",
    "yazar": "Franz Kafka",
    "eser": "Zürau Aforizmaları",
    "kategori": "Aforizma",
    "yil": "1918",
    "sure": 5,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "lichtenberg-musvedde",
    "metin": "Bir kitap aynadır: Ona bir maymun bakarsa, elbette bir havari yansımaz.",
    "yazar": "Georg Christoph Lichtenberg",
    "eser": "Müsvedde Defterleri",
    "kategori": "Aforizma",
    "yil": "1775",
    "sure": 5,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "pascal-dusunceler",
    "metin": "İnsanlığın bütün mutsuzluğu tek bir şeyden gelir: Bir odada tek başına sakin sakin oturamamaktan.",
    "yazar": "Blaise Pascal",
    "eser": "Düşünceler",
    "kategori": "Aforizma",
    "yil": "1670",
    "sure": 5,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "cemil-meric-bu-ulke",
    "metin": "Kitap, zekânın kibarlaştırdığı bir dosttur; ne zaman kapısını çalsan seni aynı sükûnetle karşılar.",
    "yazar": "Cemil Meriç",
    "eser": "Bu Ülke",
    "kategori": "Aforizma",
    "yil": "1974",
    "sure": 5,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "kuran-insirah-5-6",
    "metin": "Şüphesiz güçlükle beraber bir kolaylık vardır. Gerçekten, güçlükle beraber bir kolaylık vardır.",
    "yazar": "Kur'an-ı Kerim",
    "eser": "İnşirah Suresi, 5–6",
    "kategori": "Kutsal Metinler",
    "yil": "",
    "sure": 5,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "vaiz-3-1",
    "metin": "Her şeyin bir mevsimi, göklerin altında her işin bir zamanı vardır. Doğmanın zamanı var, ölmenin zamanı var; dikmenin zamanı var, sökmenin zamanı var.",
    "yazar": "Eski Ahit",
    "eser": "Vaiz (Kohelet), 3:1–2",
    "kategori": "Kutsal Metinler",
    "yil": "",
    "sure": 8,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "lao-tzu-tao-33",
    "metin": "Başkalarını tanıyan bilgindir; kendini tanıyan bilgedir. Başkalarına üstün gelen güçlüdür; kendine üstün gelen gerçekten kudretlidir.",
    "yazar": "Lao Tzu",
    "eser": "Tao Te Ching, 33. Bölüm",
    "kategori": "Kutsal Metinler",
    "yil": "MÖ 4. yy",
    "sure": 5,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "carl-sagan-kozmos",
    "metin": "Bir yerlerde, inanılmaz bir şey keşfedilmeyi bekliyor. Bizler, evrenin kendi kendini tanıma biçimiyiz.",
    "yazar": "Carl Sagan",
    "eser": "Kozmos",
    "kategori": "Bilim / Tarih",
    "yil": "1980",
    "sure": 5,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "marie-curie-notlar",
    "metin": "Hayatta korkulacak hiçbir şey yoktur, yalnızca anlaşılacak şeyler vardır. Şimdi daha çok anlama zamanı; böylece daha az korkabiliriz.",
    "yazar": "Marie Curie",
    "eser": "Notlar ve Konuşmalar",
    "kategori": "Bilim / Tarih",
    "yil": "1921",
    "sure": 6,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "ibn-haldun-mukaddime",
    "metin": "Geçmiş, geleceğe suyun suya benzemesinden daha çok benzer. Tarih yalnızca olayları saymak değil, onların ardındaki nedeni sezme sanatıdır.",
    "yazar": "İbn Haldun",
    "eser": "Mukaddime",
    "kategori": "Bilim / Tarih",
    "yil": "1377",
    "sure": 6,
    "siir": false,
    "hikayecisinUrl": null
  },
  {
    "id": "hikayecisin-eski-pencere",
    "metin": "Bazı evler insanı kapısından değil, mutfak camına vuran sarı ışığından tanır. İçeri girdiğinde kimse bir şey sormaz; çaydanlığın buharı zaten her şeyi konuşmuştur.",
    "yazar": "Hikayecisin",
    "eser": "Akşamüstü Penceresi",
    "kategori": "Hikayecisin",
    "yil": "2026",
    "sure": 8,
    "siir": false,
    "hikayecisinUrl": "https://hikayecisin.com"
  },
  {
    "id": "hikayecisin-son-vapur",
    "metin": "Kıyıdan uzaklaştıkça şehrin gürültüsü tek bir uğultuya dönüşür; işte o an insan, gün boyu ertelediği kendi sesini ilk kez duyar.",
    "yazar": "Hikayecisin",
    "eser": "Son Vapurun Güvertesi",
    "kategori": "Hikayecisin",
    "yil": "2026",
    "sure": 7,
    "siir": false,
    "hikayecisinUrl": "https://hikayecisin.com"
  },
  {
    "id": "hikayecisin-saatcinin-defteri",
    "metin": "Bozulan saatler zamanı durdurmaz; yalnızca sahibinin hangi anda kalmak istediğini ele verir.",
    "yazar": "Hikayecisin",
    "eser": "Saatçinin Defteri",
    "kategori": "Hikayecisin",
    "yil": "2026",
    "sure": 5,
    "siir": false,
    "hikayecisinUrl": "https://hikayecisin.com"
  },
  {
    "id": "hikayecisin-kursun-kalem",
    "metin": "Tükenmez kalem kararlıdır ama kurşun kalem insana benzer: İz bırakır, silinir, yine de kâğıtta hafif bir çukur kalır.",
    "yazar": "Hikayecisin",
    "eser": "Kâğıdın Hafızası",
    "kategori": "Hikayecisin",
    "yil": "2026",
    "sure": 6,
    "siir": false,
    "hikayecisinUrl": "https://hikayecisin.com"
  }
];
