#!/usr/bin/env python3
"""
Alıntılarla Yaşıyorum — Sıfır bağımlılık Markdown → ES Module derleyici.

Kullanım:
    python3 derle.py

`metinler/*.md` dosyalarını okur, üst veriyi (frontmatter) ayrıştırır,
okuma süresini hesaplar (1 dakikayı aşan metinler için uyarı verir) ve
`js/metinler.js` dosyasını üretir.
"""

from __future__ import annotations

import json
import math
import re
from pathlib import Path

KOK_DIZIN = Path(__file__).resolve().parent
METINLER_DIZINI = KOK_DIZIN / "metinler"
CIKTI_DOSYASI = KOK_DIZIN / "js" / "metinler.js"

KATEGORI_SIRASI = [
    "Edebiyat",
    "Felsefe",
    "Şiir",
    "Aforizma",
    "Kutsal Metinler",
    "Bilim / Tarih",
    "Hikayecisin",
]

RUH_HALI_SIRASI = [
    "Sükûnet",
    "Cesaret",
    "Hayret",
    "Melankoli",
]


def frontmatter_ayristir(icerik: str, dosya_adi: str) -> tuple[dict[str, str], str]:
    icerik = icerik.replace("\r\n", "\n").strip()
    if not icerik.startswith("---\n"):
        raise ValueError(f"{dosya_adi}: Geçerli frontmatter bloğu bulunamadı.")

    parcalar = icerik.split("\n---\n", 1)
    if len(parcalar) != 2:
        raise ValueError(f"{dosya_adi}: Frontmatter kapanış çizgisi (---) eksik.")

    ust_blok = parcalar[0][4:]
    govde = parcalar[1].strip()

    meta: dict[str, str] = {}
    for satir in ust_blok.splitlines():
        satir = satir.strip()
        if not satir or satir.startswith("#"):
            continue
        if ":" not in satir:
            continue
        anahtar, deger = satir.split(":", 1)
        anahtar = anahtar.strip()
        deger = deger.strip()
        if len(deger) >= 2 and deger[0] == deger[-1] and deger[0] in ('"', "'"):
            deger = deger[1:-1]
        meta[anahtar] = deger

    return meta, govde


def okuma_suresi_saniye(metin: str) -> int:
    kelimeler = re.findall(r"\S+", metin)
    # Dakikada ortalama 180 kelime okuma hızı, en az 5 saniye
    saniye = math.ceil((len(kelimeler) / 180.0) * 60.0)
    return max(5, saniye)


def derle() -> None:
    if not METINLER_DIZINI.exists():
        raise SystemExit(f"Hata: {METINLER_DIZINI} klasörü bulunamadı.")

    md_dosyalari = sorted(METINLER_DIZINI.glob("*.md"))
    if not md_dosyalari:
        raise SystemExit("Hata: metinler/ klasöründe hiç .md dosyası yok.")

    alintilar = []
    gorulen_idler: set[str] = set()
    uyarilar: list[str] = []

    for dosya in md_dosyalari:
        ham = dosya.read_text(encoding="utf-8")
        meta, govde = frontmatter_ayristir(ham, dosya.name)

        alinti_id = meta.get("id") or dosya.stem
        if alinti_id in gorulen_idler:
            raise ValueError(f"Tekrarlayan alıntı kimliği: {alinti_id} ({dosya.name})")
        gorulen_idler.add(alinti_id)

        yazar = meta.get("yazar", "").strip()
        eser = meta.get("eser", "").strip()
        kategori = meta.get("kategori", "Edebiyat").strip()
        ruh_hali = meta.get("ruh_hali", "Sükûnet").strip() or "Sükûnet"
        yil = meta.get("yil", "").strip()
        hikayecisin_url = meta.get("hikayecisin_url", "").strip()
        siir_mi = meta.get("siir", "").lower() in ("true", "evet", "1") or kategori == "Şiir"

        if not yazar or not govde:
            raise ValueError(f"{dosya.name}: 'yazar' ve alıntı metni zorunludur.")

        sure = okuma_suresi_saniye(govde)
        if sure > 60:
            uyarilar.append(f"Uyarı: {dosya.name} tahmini okuma süresi {sure} sn (> 60 sn).")

        kayit = {
            "id": alinti_id,
            "metin": govde,
            "yazar": yazar,
            "eser": eser,
            "kategori": kategori,
            "ruhHali": ruh_hali,
            "yil": yil,
            "sure": sure,
            "siir": siir_mi,
            "hikayecisinUrl": hikayecisin_url or None,
        }
        alintilar.append(kayit)

    mevcut_kategoriler = list(
        dict.fromkeys(
            [k for k in KATEGORI_SIRASI if any(a["kategori"] == k for a in alintilar)]
            + [a["kategori"] for a in alintilar if a["kategori"] not in KATEGORI_SIRASI]
        )
    )
    mevcut_ruh_halleri = list(
        dict.fromkeys(
            [r for r in RUH_HALI_SIRASI if any(a["ruhHali"] == r for a in alintilar)]
            + [a["ruhHali"] for a in alintilar if a["ruhHali"] not in RUH_HALI_SIRASI]
        )
    )

    CIKTI_DOSYASI.parent.mkdir(parents=True, exist_ok=True)
    js_icerik = (
        "// Bu dosya derle.py tarafından metinler/*.md kaynaklarından otomatik üretilmiştir.\n"
        "// Doğrudan düzenlemek yerine metinler/ klasörünü güncelleyip `python3 derle.py` çalıştırın.\n\n"
        f"export const KATEGORILER = {json.dumps(mevcut_kategoriler, ensure_ascii=False, indent=2)};\n\n"
        f"export const RUH_HALLERI = {json.dumps(mevcut_ruh_halleri, ensure_ascii=False, indent=2)};\n\n"
        f"export const ALINTILAR = {json.dumps(alintilar, ensure_ascii=False, indent=2)};\n"
    )
    CIKTI_DOSYASI.write_text(js_icerik, encoding="utf-8")

    print(
        f"Derlendi: {len(alintilar)} alıntı, {len(mevcut_kategoriler)} kategori, "
        f"{len(mevcut_ruh_halleri)} ruh hâli → {CIKTI_DOSYASI.relative_to(KOK_DIZIN)}"
    )
    for u in uyarilar:
        print(u)


if __name__ == "__main__":
    derle()
