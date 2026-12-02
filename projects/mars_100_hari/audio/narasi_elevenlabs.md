# Narasi ElevenLabs — 100 Hari di Mars (mars_100_hari v1)

## Pengaturan wajib (supaya suara konsisten)

| Item | Nilai |
|---|---|
| Suara | **Zephlyn — Calm, Neutral and Measured** (`voice_id: 3mAVBNEqop5UbHtD8oxQ`, pria muda Indonesia) |
| Model | **Eleven v3** (tag `[...]` hanya bekerja di v3; di Multilingual v2 tag akan ikut dibacakan) |
| Stability | **Natural** (jangan Creative, supaya karakter suara tidak berubah antar-beat) |
| Bahasa | Indonesia |
| Target total narasi | ±75 detik dari video 100 detik (sisanya untuk dialog Raka & PIKO) |

Ada versi kedua bernama "Zephlyn" (`4h05pJAlcSqTMs5KRd8X`, remaja, suara lebih berat). Pakai salah satu saja untuk seluruh video.

**Cara paling konsisten:** generate **Versi A (satu blok)** sekaligus dalam satu kali generate, lalu unggah MP3-nya ke saya. Saya potong per beat sesuai jeda (`...`) dan sinkronkan ke timeline. Kalau Anda generate per beat (Versi B), gunakan suara, model, dan setelan yang sama persis untuk setiap beat.

Angka desimal sudah ditulis dengan kata supaya dibaca benar dalam Bahasa Indonesia.

---

## Versi A — satu blok (salin semua isi di dalam kotak)

```text
[playful] Hari pertama di Mars, badan terasa enteng. [matter-of-fact] Gravitasinya cuma sekitar tiga puluh delapan persen Bumi.

...

[amused] Berat tujuh puluh kilo, di sini timbangan menunjuk sekitar dua puluh tujuh. [curious] Lalu, seratus hari di Mars... tubuhmu jadi apa?

...

[informative] Satu hari Mars, namanya sol, lamanya dua puluh empat jam tiga puluh tujuh menit. [cheerful] Seratus sol, bonus lebih dari enam puluh jam.

...

[calm] Udara di luar hampir semuanya karbon dioksida, tekanannya kurang dari satu persen Bumi, [serious] suhunya rata-rata minus enam puluh lima derajat.

...

[serious] [lower voice] Bahaya yang tak terlihat: radiasi. Robot Curiosity mencatat sekitar nol koma enam puluh empat milisievert per hari. Seratus hari, kira-kira enam puluh empat milisievert.

...

[informative] Di luar angkasa, tulang astronot menipis satu sampai satu koma lima persen per bulan. [thoughtful] Efek gravitasi Mars belum pernah diukur, [firm] jadi olahraga wajib.

...

[cautious] Wahana Phoenix menemukan perklorat, senyawa sangat reaktif, di tanah Mars. [matter-of-fact] Tanahnya tidak bisa langsung dipakai bertani.

...

[relieved] Kabar baiknya, alat MOXIE membuat seratus dua puluh dua gram oksigen dari udara Mars. [light chuckle] Itu kira-kira napas anjing kecil selama sepuluh jam.

...

[softly] [wistful] Yang paling berat: rindu. Pesan ke Bumi butuh tiga sampai dua puluh dua menit sekali jalan. [sighs] Balasan bisa datang hampir empat puluh lima menit kemudian.

...

[warm] Relawan NASA pernah tinggal tiga ratus tujuh puluh delapan hari di habitat tiruan Mars. [playful] Seratus hari? [short pause] Baru pemanasan.
```

---

## Versi B — per beat (untuk generate terpisah)

| Beat | Posisi di video | Durasi narasi maks. | Teks dengan tag |
|---|---|---:|---|
| B01 | 0,0–7,0 s | 4,5 s | `[playful] Hari pertama di Mars, badan terasa enteng. [matter-of-fact] Gravitasinya cuma sekitar tiga puluh delapan persen Bumi.` |
| B02 | 7,0–16,0 s | 6,0 s | `[amused] Berat tujuh puluh kilo, di sini timbangan menunjuk sekitar dua puluh tujuh. [curious] Lalu, seratus hari di Mars... tubuhmu jadi apa?` |
| B03 | 16,0–25,0 s | 6,0 s | `[informative] Satu hari Mars, namanya sol, lamanya dua puluh empat jam tiga puluh tujuh menit. [cheerful] Seratus sol, bonus lebih dari enam puluh jam.` |
| B04 | 25,0–36,0 s | 8,5 s | `[calm] Udara di luar hampir semuanya karbon dioksida, tekanannya kurang dari satu persen Bumi, [serious] suhunya rata-rata minus enam puluh lima derajat.` |
| B05 | 36,0–47,0 s | 10,0 s | `[serious] [lower voice] Bahaya yang tak terlihat: radiasi. Robot Curiosity mencatat sekitar nol koma enam puluh empat milisievert per hari. Seratus hari, kira-kira enam puluh empat milisievert.` |
| B06 | 47,0–59,0 s | 8,5 s | `[informative] Di luar angkasa, tulang astronot menipis satu sampai satu koma lima persen per bulan. [thoughtful] Efek gravitasi Mars belum pernah diukur, [firm] jadi olahraga wajib.` |
| B07 | 59,0–70,0 s | 7,5 s | `[cautious] Wahana Phoenix menemukan perklorat, senyawa sangat reaktif, di tanah Mars. [matter-of-fact] Tanahnya tidak bisa langsung dipakai bertani.` |
| B08 | 70,0–80,0 s | 7,5 s | `[relieved] Kabar baiknya, alat MOXIE membuat seratus dua puluh dua gram oksigen dari udara Mars. [light chuckle] Itu kira-kira napas anjing kecil selama sepuluh jam.` |
| B09 | 80,0–91,0 s | 8,5 s | `[softly] [wistful] Yang paling berat: rindu. Pesan ke Bumi butuh tiga sampai dua puluh dua menit sekali jalan. [sighs] Balasan bisa datang hampir empat puluh lima menit kemudian.` |
| B10 | 91,0–100,0 s | 6,5 s | `[warm] Relawan NASA pernah tinggal tiga ratus tujuh puluh delapan hari di habitat tiruan Mars. [playful] Seratus hari? [short pause] Baru pemanasan.` |

Nama berfile yang disarankan: `B01_narasi.mp3` … `B10_narasi.mp3`.

---

## Dialog karakter (BUKAN suara Zephlyn)

Dialog diucapkan Raka dan PIKO di layar, jadi sebaiknya memakai suara lain agar penonton bisa membedakan narator dan tokoh. Pilih satu suara tetap untuk Raka (pria dewasa, ekspresif) dan satu untuk PIKO (datar, sedikit robotik), lalu pakai model **Eleven v3** dan stability **Natural** juga.

| Beat | Tokoh | Teks dengan tag | Nama file |
|---|---|---|---|
| B01 | Raka | `[wincing] Aduh! [confused] Pintunya yang pendek, atau aku yang terbang?` | `B01_raka.mp3` |
| B02 | PIKO | `[deadpan] Selamat, diet instan. [flat] Massamu tetap sama.` | `B02_piko.mp3` |
| B03 | PIKO | `[cheerfully] [deadpan] Jam bonusnya sudah kumasukkan ke jadwal piket.` | `B03_piko.mp3` |
| B04 | PIKO | `[firm] [deadpan] Jangan buka helm cuma buat swafoto.` | `B04_piko.mp3` |
| B06 | Raka | `[out of breath] Berapa lama lagi?` | `B06_raka.mp3` |
| B06 | PIKO | `[deadpan] Lima belas menit. [flat] Aku cuma menghitung.` | `B06_piko.mp3` |
| B07 | Raka | `[hopeful] Jadi kentangnya harus menunggu?` | `B07_raka.mp3` |
| B07 | PIKO | `[deadpan] Kentangnya sabar. [short pause] Kamu yang tidak.` | `B07_piko.mp3` |
| B08 | Raka | `[thinking] Berarti buatku, mesinnya harus jauh lebih besar.` | `B08_raka.mp3` |
| B09 | Raka | `[softly] [warm smile] Halo, Bu. Aku baik. [light chuckle] Kentangnya belum.` | `B09_raka.mp3` |
| B10 | PIKO | `[proud] [deadpan] Hari ke-100. Akhirnya kamu belajar menunduk.` | `B10_piko.mp3` |

Kalau Anda ingin **semua** suara (termasuk dialog) memakai Zephlyn, bilang saja. Dialognya bisa tetap jalan, tapi tokoh akan terdengar seperti narator.

---

## Setelah selesai
Unggah file MP3 ke saya (atau taruh di `projects/mars_100_hari/audio/`). Saya ukur durasi aslinya, sesuaikan timing caption dan shot, lalu mixing ke target **−15 LUFS** dan true peak **≤ −1 dBTP**.
