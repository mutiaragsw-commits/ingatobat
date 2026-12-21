# IngatObat

Prototipe aplikasi pengingat minum obat yang terhubung dengan apoteker.
Tugas Prototype Development and Feasibility Pitch, tema 2: Sistem pengingat penggunaan obat.

**Seluruh data adalah dummy.** Prototipe tidak untuk keputusan klinis dan tidak menggantikan kewenangan tenaga kefarmasian.

## Fitur
- Jadwal dan pengingat obat (tampilan Pasien dan menu Jadwal obat di tampilan Apoteker)
- Pencatatan kepatuhan: sudah minum, tunda 15 menit, atau lewati beserta alasan
- Kotak obat mingguan dan persentase kepatuhan
- Dashboard pemantauan apoteker dengan penanda risiko
- Tindak lanjut dan konseling, dengan pesan balik ke pasien
- Informasi obat singkat

## Cara menjalankan
Buka `index.html` di browser. Tidak perlu instalasi atau server.

## Skenario demo
1. Tampilan Pasien: tekan **07:00** pada kontrol demo, pengingat muncul.
2. Pilih **Lewati**, alasan **Efek samping**, lalu simpan.
3. Ganti ke Tampilan Apoteker: Bu Sari naik ke prioritas dengan dua penanda.
4. Buat tindak lanjut, lalu di tab Tindak lanjut tandai selesai dan tulis pesan untuk pasien.
5. Kembali ke Tampilan Pasien: pesan tampil. Tekan **19:00**, pilih **Sudah minum**, lihat tab Riwayat.

## Struktur folder
```
css/        gaya tampilan (style.css)
fonts/      font lokal (belum dipakai)
images/     logo dan tangkapan layar
js/         logika aplikasi (app.js)
index.html  halaman utama
README.md
```

## Publikasi
Unggah seluruh isi folder ini ke GitHub Pages atau Netlify Drop agar mendapat link yang dapat dibuka siapa saja.
