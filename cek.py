#!/usr/bin/env python3
"""
Alıntılarla Yaşıyorum — Sıfır bağımlılık Türkçe Vikisöz (tr.wikiquote.org) alıntı çekici.

Kullanım:
    python3 cek.py "Sabahattin Ali" --kategori Edebiyat --adet 5
    python3 cek.py --liste --limit 50
    python3 cek.py --liste --limit 50 --onizle

Yalnızca Python standart kütüphanesini kullanır (urllib, json, re, pathlib).
Çekilen alıntılar CC BY-SA 4.0 lisanslı tr.wikiquote.org sayfalarından alınır,
wikitext temizlenir, 1 dakikanın altındaki en temiz pasajlar `metinler/` klasörüne yazılır.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

KOK_DIZIN = Path(__file__).resolve().parent
METINLER_DIZINI = KOK_DIZIN / "metinler"
API_URL = "https://tr.wikiquote.org/w/api.php"
USER_AGENT = "AlintilarlaYasiyorum/1.0 (https://github.com/elnidal/alintilar; acik-kaynak-derleyici)"

# Varsayılan seçkin yazar listesi: (Vikisöz sayfa başlığı, kategori, varsayılan ruh hâli)
VARSAYILAN_LISTE: list[tuple[str, str, str]] = [
    ("Fyodor Dostoyevski", "Edebiyat", "Melankoli"),
    ("Lev Tolstoy", "Edebiyat", "Sükûnet"),
    ("Albert Camus", "Felsefe", "Cesaret"),
    ("Franz Kafka", "Aforizma", "Hayret"),
    ("Friedrich Nietzsche", "Felsefe", "Cesaret"),
    ("Seneca", "Felsefe", "Sükûnet"),
    ("Marcus Aurelius", "Felsefe", "Sükûnet"),
    ("Michel de Montaigne", "Felsefe", "Sükûnet"),
    ("Oscar Wilde", "Aforizma", "Hayret"),
    ("Virginia Woolf", "Edebiyat", "Cesaret"),
    ("Albert Einstein", "Bilim / Tarih", "Hayret"),
    ("Carl Sagan", "Bilim / Tarih", "Hayret"),
    ("Marie Curie", "Bilim / Tarih", "Cesaret"),
    ("Sabahattin Ali", "Edebiyat", "Melankoli"),
    ("Ahmet Hamdi Tanpınar", "Edebiyat", "Hayret"),
    ("Sait Faik Abasıyanık", "Edebiyat", "Melankoli"),
    ("Mevlânâ Celâleddîn-i Rûmî", "Kutsal Metinler", "Sükûnet"),
    ("Yunus Emre", "Şiir", "Sükûnet"),
    ("Nâzım Hikmet", "Şiir", "Cesaret"),
    ("Cemal Süreya", "Şiir", "Melankoli"),
    ("Jorge Luis Borges", "Edebiyat", "Hayret"),
    ("Stefan Zweig", "Edebiyat", "Melankoli"),
    ("Sokrates", "Felsefe", "Hayret"),
    ("Aristoteles", "Felsefe", "Sükûnet"),
    ("Platon", "Felsefe", "Hayret"),
]

ATLANACAK_BASLIKLAR = (
    "hakkında",
    "dış bağlantı",
    "kaynak",
    "ayrıca bak",
    "notlar",
    "biyografi",
    "yaşamı",
    "eserleri",
    "yanlış",
    "atfedilen",
)


def turkce_slug(metin: str) -> str:
    donusum = str.maketrans("çğıöşüÇĞİÖŞÜâîûÂÎÛ", "cgiosucgiosuaiuaiu")
    s = metin.translate(donusum).lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:48] or "alinti"


def wikitext_temizle(metin: str) -> str:
    # <ref>...</ref> ve HTML yorumlarını temizle
    metin = re.sub(r"<!--.*?-->", "", metin, flags=re.S)
    metin = re.sub(r"<ref[^>]*>.*?</ref>", "", metin, flags=re.S | re.I)
    metin = re.sub(r"<ref[^/>]*/>", "", metin, flags=re.I)
    metin = re.sub(r"<br\s*/?>", "\n", metin, flags=re.I)
    metin = re.sub(r"<[^>]+>", "", metin)

    # Şablonlar {{...}} — iç içe olmayanları temizle
    for _ in range(3):
        metin = re.sub(r"\{\{[^{}]*\}\}", "", metin)

    # [[Bağlantı|Görünen]] → Görünen, [[Bağlantı]] → Bağlantı
    metin = re.sub(r"\[\[[^|\]]+\|([^\]]+)\]\]", r"\1", metin)
    metin = re.sub(r"\[\[([^\]]+)\]\]", r"\1", metin)

    # Dış bağlantılar [https://... metin] → metin
    metin = re.sub(r"\[https?://\S+\s+([^\]]+)\]", r"\1", metin)
    metin = re.sub(r"\[https?://\S+\]", "", metin)

    # Kalın / italik tırnak işaretleri
    metin = metin.replace("'''", "").replace("''", "")

    # Baş/son tırnak ve fazla boşluk temizliği
    satirlar = [re.sub(r"\s+", " ", s).strip() for s in metin.splitlines()]
    satirlar = [s for s in satirlar if s]
    sonuc = "\n".join(satirlar).strip()

    # Çift dış tırnak varsa sadeleştir
    for ac, kapa in [('"', '"'), ("“", "”"), ("«", "»")]:
        if sonuc.startswith(ac) and sonuc.endswith(kapa) and len(sonuc) > 10:
            sonuc = sonuc[1:-1].strip()

    return sonuc


def sayfa_wikitext_cek(baslik: str) -> str | None:
    params = urllib.parse.urlencode(
        {
            "action": "parse",
            "page": baslik,
            "prop": "wikitext",
            "redirects": "1",
            "format": "json",
            "formatversion": "2",
        }
    )
    req = urllib.request.Request(f"{API_URL}?{params}", headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            veri = json.loads(resp.read().decode("utf-8"))
    except Exception as exc:
        print(f"  ! Ağ hatası ({baslik}): {exc}")
        return None

    if "error" in veri or "parse" not in veri:
        return None
    return veri["parse"].get("wikitext", "")


def alintilari_ayikla(wikitext: str, yazar: str) -> list[tuple[str, str]]:
    """(alinti_metni, eser_bilgisi) çiftleri döndürür."""
    sonuclar: list[tuple[str, str]] = []
    atla_bolumu = False
    aktif_eser = ""

    satirlar = wikitext.splitlines()
    i = 0
    while i < len(satirlar):
        satir = satirlar[i].strip()

        # Bölüm başlığı (== Başlık ==)
        baslik_eslesme = re.match(r"^(={2,4})\s*(.+?)\s*\1$", satir)
        if baslik_eslesme:
            seviye = len(baslik_eslesme.group(1))
            baslik_metni = wikitext_temizle(baslik_eslesme.group(2))
            kucuk = baslik_metni.lower()
            if any(k in kucuk for k in ATLANACAK_BASLIKLAR):
                atla_bolumu = True
            else:
                atla_bolumu = False
                if seviye >= 3 and len(baslik_metni) <= 60:
                    aktif_eser = baslik_metni
                elif seviye == 2:
                    aktif_eser = ""
            i += 1
            continue

        if atla_bolumu:
            i += 1
            continue

        # Tek yıldızlı alıntı satırı (* ...)
        if re.match(r"^\*\s+[^*]", satir):
            ham_alinti = satir[1:].strip()
            eser = aktif_eser

            # Alt satırda ** kaynak/eser bilgisi var mı?
            if i + 1 < len(satirlar) and re.match(r"^\*{2,}\s+", satirlar[i + 1].strip()):
                ham_kaynak = re.sub(r"^\*+\s*", "", satirlar[i + 1].strip())
                temiz_kaynak = wikitext_temizle(ham_kaynak)
                if temiz_kaynak and len(temiz_kaynak) <= 90 and "http" not in temiz_kaynak.lower():
                    eser = temiz_kaynak
                i += 1

            temiz = wikitext_temizle(ham_alinti)

            # Kalite filtresi: 40–360 karakter, en fazla ~55 kelime (< 20 sn), link/url yok, soru/çöp yok
            kelime_sayisi = len(temiz.split())
            if (
                40 <= len(temiz) <= 360
                and 6 <= kelime_sayisi <= 55
                and "http" not in temiz.lower()
                and not temiz.startswith(("Kategori:", "Dosya:", "Resim:", "|", "{"))
                and not temiz.endswith(":")
            ):
                # Eser adı yazarın kendisiyle aynıysa boş bırak
                if eser.lower() == yazar.lower():
                    eser = ""
                sonuclar.append((temiz, eser))

        i += 1

    return sonuclar


def mevcut_ozetleri_yukle() -> tuple[set[str], int]:
    """Tekrarları önlemek için mevcut metinlerin kısa parmak izlerini ve en büyük dosya numarasını bulur."""
    izler: set[str] = set()
    en_buyuk_no = 0

    for dosya in METINLER_DIZINI.glob("*.md"):
        m = re.match(r"^(\d+)-", dosya.name)
        if m:
            en_buyuk_no = max(en_buyuk_no, int(m.group(1)))
        icerik = dosya.read_text(encoding="utf-8")
        if "\n---\n" in icerik:
            govde = icerik.split("\n---\n", 1)[1].strip()
            norm = re.sub(r"\W+", "", govde.lower())[:64]
            if norm:
                izler.add(norm)
    return izler, en_buyuk_no


def md_yaz(
    sira: int,
    yazar: str,
    eser: str,
    kategori: str,
    ruh_hali: str,
    metin: str,
) -> Path:
    kisa_ozet = hashlib.sha1(metin.encode("utf-8")).hexdigest()[:6]
    yazar_slug = turkce_slug(yazar)
    alinti_id = f"vk-{yazar_slug}-{kisa_ozet}"
    dosya_adi = f"{sira:02d}-{turkce_slug(kategori)}-{yazar_slug}-{kisa_ozet}.md"
    siir_satiri = "siir: true\n" if kategori == "Şiir" and "\n" in metin else ""

    # YAML güvenliği için iki nokta içeren eser/yazarları temizle
    eser_temiz = eser.replace("\n", " ").strip()
    icerik = (
        "---\n"
        f"id: {alinti_id}\n"
        f"yazar: {yazar}\n"
        f"eser: {eser_temiz}\n"
        f"kategori: {kategori}\n"
        f"ruh_hali: {ruh_hali}\n"
        f"{siir_satiri}"
        "yil:\n"
        "hikayecisin_url:\n"
        "kaynak: tr.wikiquote.org\n"
        "---\n\n"
        f"{metin}\n"
    )
    hedef = METINLER_DIZINI / dosya_adi
    hedef.write_text(icerik, encoding="utf-8")
    return hedef


def main() -> None:
    parser = argparse.ArgumentParser(description="Türkçe Vikisöz'den doğrulanmış alıntılar çeker.")
    parser.add_argument("yazar", nargs="?", help="Tek bir yazarın Vikisöz sayfa adı (ör. 'Sabahattin Ali')")
    parser.add_argument("--kategori", default="Edebiyat", help="Tek yazar için kategori")
    parser.add_argument("--ruh-hali", default="Sükûnet", help="Tek yazar için ruh hâli")
    parser.add_argument("--adet", type=int, default=4, help="Yazar başına en fazla kaç alıntı çekilsin")
    parser.add_argument("--liste", action="store_true", help="Yerleşik seçkin yazar listesinden toplu çek")
    parser.add_argument("--limit", type=int, default=50, help="Toplam eklenecek en fazla alıntı sayısı")
    parser.add_argument("--onizle", action="store_true", help="Dosya yazmadan sadece ekrana yazdır")
    args = parser.parse_args()

    if not args.liste and not args.yazar:
        parser.error("Bir yazar adı verin ya da --liste kullanın.")

    METINLER_DIZINI.mkdir(parents=True, exist_ok=True)
    mevcut_izler, en_buyuk_no = mevcut_ozetleri_yukle()

    hedefler = VARSAYILAN_LISTE if args.liste else [(args.yazar, args.kategori, args.ruh_hali)]
    yazar_basi = max(2, (args.limit // max(1, len(hedefler))) + 1) if args.liste else args.adet

    eklenen = 0
    sira = en_buyuk_no + 1

    for yazar, kategori, ruh_hali in hedefler:
        if eklenen >= args.limit:
            break
        wikitext = sayfa_wikitext_cek(yazar)
        if not wikitext:
            print(f"- Atlandı (sayfa yok): {yazar}")
            continue

        adaylar = alintilari_ayikla(wikitext, yazar)
        # Eser bilgisi olanları öne al
        adaylar.sort(key=lambda x: (0 if x[1] else 1, abs(len(x[0]) - 130)))

        bu_yazardan = 0
        for metin, eser in adaylar:
            if eklenen >= args.limit or bu_yazardan >= yazar_basi:
                break
            norm = re.sub(r"\W+", "", metin.lower())[:64]
            if norm in mevcut_izler:
                continue
            mevcut_izler.add(norm)

            if args.onizle:
                print(f"[{kategori} | {yazar}] ({eser or '-'}) {metin}\n")
            else:
                md_yaz(sira, yazar, eser, kategori, ruh_hali, metin)
                sira += 1

            bu_yazardan += 1
            eklenen += 1

        print(f"+ {yazar}: {bu_yazardan} alıntı")
        time.sleep(0.25)

    if args.onizle:
        print(f"\nÖnizleme tamamlandı: {eklenen} aday alıntı bulundu (dosya yazılmadı).")
    else:
        print(f"\nToplam {eklenen} yeni alıntı metinler/ klasörüne eklendi.")
        print("Şimdi `python3 derle.py` çalıştırarak js/metinler.js dosyasını güncelleyebilirsiniz.")


if __name__ == "__main__":
    main()
