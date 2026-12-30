# BunkerWatch FT-01

Prototipe pemantauan pengisian BBM kapal menggunakan Node-RED dan MQTT. Empat halaman menampilkan ringkasan proses, kondisi flowmeter Coriolis, tren, serta riwayat alarm. Aplikasi hanya membaca data instrumen. Node-RED menjalankan analisis di server dan menyediakan halaman web.

## Mencoba tanpa instalasi

Unduh dan buka **Demo_BunkerWatch.html** di browser. Seluruh data pada halaman ini berasal dari simulator lokal. Tidak ada koneksi ke peralatan. Pilih **Kontrol demo** untuk menguji densitas rendah, aliran normal, kehilangan sinyal, penyambungan kembali, hambatan tabung, atau masa kalibrasi. Perubahan hanya berlaku selama halaman terbuka.

## Mengimpor aplikasi Node-RED

1. Jalankan Node-RED pada komputer pengujian. Flow memakai node bawaan tanpa paket dashboard tambahan.
2. Pilih menu **Import**, **Select a file**, lalu buka **FT01_UAS.json** dan impor sebagai flow baru. Gunakan satu salinan saja agar alamat HTTP dan berkas riwayat tidak berbenturan.
3. Pada **FT-01 • Sensor MQTT** periksa broker dan topik. Konfigurasi contoh memakai MQTT 5, host 127.0.0.1, port 1883, topik uas/ft01 dan QoS 0. Untuk data sensor, ganti dengan koneksi baca yang diizinkan dan isi autentikasi lewat pengaturan broker pada editor. Jangan simpan sandi di kode.
4. Klik **Deploy**. Buka [dashboard lokal](http://127.0.0.1:1880/bunkerwatch) atau tambahkan /bunkerwatch pada alamat HTTP Node-RED yang dipakai.
5. Gunakan kode operator `UAS-FT01-Lokal` atau kode pembaca `UAS-FT01-Baca` untuk pengujian pada komputer sendiri. Keduanya merupakan nilai contoh yang diketahui publik. Tanpa broker, halaman Sensor akan menunggu data atau menunjukkan alarm sinyal hilang. Operator tetap dapat membuka **Uji alarm** untuk masuk ke simulator terpisah.
6. Periksa menu **Flowmeter**, pilih jenis fluida, lalu cocokkan **Satuan sumber** dan **Atur pemantauan** dengan peralatan. Batas densitas tiap produk harus dikonfirmasi sebelum alarm proses dinilai. Aktifkan **Transfer diharapkan** hanya saat pemantauan transfer diperlukan.

## Contoh pesan untuk pengujian lokal

Kirim ke topik uji dengan waktu terminal yang selalu bertambah. Contoh ini merupakan data buatan. Jangan menerbitkan pesan uji ke broker operasional.

```json
{"_terminalTime":"2026-12-01 10:15:00","_groupName":"Flowmeter","status":1,"bunkerFlowrate":3600,"bunkerTotalVolume":1000,"bunkerDensity":"0.840","bunkerTemperature":32,"bunkerTotalInventory":1000}
```

Laju menggunakan L/h, totalizer menggunakan L, densitas menggunakan g/cm³ dan suhu menggunakan °C. Jam terminal menentukan urutan pengukuran. Jam penerimaan server dipakai untuk mengukur umur pesan. Nilai status 1 tidak dipakai sebagai bukti kesehatan alat.

## Cara mengecek hasil

- Selama ada pembaruan, aliran nol tetap dapat berstatus daring. Setelah 6 detik tanpa pesan valid muncul peringatan, lalu status luring pada 16 detik. Pesan valid yang baru memulihkan status.
- Ketika aliran aktif dan batas dikonfirmasi, tiga pembacaan berturut-turut pada sisi yang sama di luar rentang memicu alarm densitas. Opsi transfer menggunakan median sepuluh laju normal sebagai acuan. Penurunan minimal 30% bersama densitas abnormal pada tiga sampel aktif meminta pemeriksaan tabung.
- **Akui** menyimpan nama pemeriksa dan waktu konfirmasi. Status aktif baru berakhir ketika syarat pemulihan terpenuhi atau evaluasi dihentikan.
- Batas uji merupakan parameter prototipe. Empat parameter proses tidak dapat membuktikan penyumbatan, udara terikut, kontaminasi atau akurasi absolut.
- Node-RED menyimpan hingga 3.600 sampel dan 250 kejadian terbaru. Riwayat dapat diunduh sebagai CSV. Arsip lokal berada di `bunkerwatch-ft01/riwayat-v2.json` pada direktori kerja server. Periksa izin tulis bila status arsip menunjukkan kegagalan.

## Uji logika tanpa broker

Jalankan `node uji.cjs` pada Node.js 20 atau lebih baru di direktori ini. Skrip memakai kelas analisis dari berkas JSON lokal yang disertakan dan hanya data buatan. Jalankan hanya dengan sumber yang sudah diperiksa.

## Sebelum menggunakan jaringan lain

Ganti kedua kode contoh dalam fungsi **Otorisasi HMI** dan simpan ulang petunjuk privat secara terpisah. Aktifkan pengamanan editor, HTTPS dan koneksi MQTT terlindungi. Jangan membuka server uji ke internet dengan pengaturan contoh. Jangan unggah salinan yang telah diisi kredensial, data riwayat, atau identitas perangkat lapangan.

Kode ini disiapkan untuk demonstrasi pembelajaran dengan bantuan AI. Tidak ada perintah kendali atau fungsi penghentian peralatan.
