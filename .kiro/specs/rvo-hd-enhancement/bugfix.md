# Bugfix Requirements Document

## Introduction

Fitur `.rvo` (read view once) saat ini dapat mendownload pesan view once dan status WhatsApp, namun memiliki kekurangan dalam kualitas media yang dihasilkan. Media yang didownload tidak menggunakan kualitas HD/4K meskipun konten aslinya tersedia dalam kualitas tinggi. Bug ini menyebabkan pengguna menerima media berkualitas rendah ketika menggunakan perintah `.rvo` untuk mengakses view once messages atau status WhatsApp.

Perbaikan ini bertujuan untuk meningkatkan kualitas download media view once menjadi HD/4K ketika tersedia, sambil mempertahankan semua fungsionalitas existing untuk berbagai tipe media (gambar, video, audio, dokumen).

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN user menggunakan `.rvo` untuk download view once image THEN the system mendownload gambar dengan kualitas standar/rendah, bukan kualitas HD/4K yang tersedia

1.2 WHEN user menggunakan `.rvo` untuk download view once video THEN the system mendownload video dengan kualitas standar/rendah, bukan kualitas HD/4K yang tersedia

1.3 WHEN user menggunakan `.rvo` untuk download status WhatsApp yang berisi media HD THEN the system mendownload media dengan kualitas standar/rendah, bukan kualitas HD/4K original

1.4 WHEN fungsi `downloadContentFromMessage` dipanggil untuk view once media THEN the system tidak menyertakan opsi/parameter untuk request kualitas HD/4K dari server WhatsApp

### Expected Behavior (Correct)

2.1 WHEN user menggunakan `.rvo` untuk download view once image THEN the system SHALL mendownload gambar dalam kualitas HD/4K jika tersedia dari server WhatsApp

2.2 WHEN user menggunakan `.rvo` untuk download view once video THEN the system SHALL mendownload video dalam kualitas HD/4K jika tersedia dari server WhatsApp

2.3 WHEN user menggunakan `.rvo` untuk download status WhatsApp yang berisi media HD THEN the system SHALL mendownload media dalam kualitas HD/4K original dari server WhatsApp

2.4 WHEN fungsi `downloadContentFromMessage` dipanggil untuk view once media THEN the system SHALL menyertakan opsi/parameter yang sesuai untuk request kualitas HD/4K dari server WhatsApp (misalnya menggunakan opsi seperti `{ highQuality: true }` atau parameter serupa yang didukung Baileys)

2.5 WHEN kualitas HD/4K tidak tersedia untuk media tertentu THEN the system SHALL fallback ke kualitas terbaik yang tersedia tanpa error

### Unchanged Behavior (Regression Prevention)

3.1 WHEN user reply pesan yang bukan view once dengan `.rvo` THEN the system SHALL CONTINUE TO menampilkan error message "❌ Reply pesan view once (sekali lihat) untuk membukanya"

3.2 WHEN user menggunakan `.rvo` tanpa reply message THEN the system SHALL CONTINUE TO menampilkan usage instruction dengan contoh penggunaan

3.3 WHEN download view once media gagal (kadaluarsa/dihapus) THEN the system SHALL CONTINUE TO menampilkan error message yang informatif tentang media kadaluarsa

3.4 WHEN view once message berisi caption THEN the system SHALL CONTINUE TO menyertakan caption original dalam response

3.5 WHEN view once message adalah audio THEN the system SHALL CONTINUE TO mengirim sebagai audio dengan mimetype yang benar

3.6 WHEN view once message adalah document/tipe lain THEN the system SHALL CONTINUE TO mengirim sebagai document dengan filename dan mimetype yang sesuai

3.7 WHEN proses download berhasil THEN the system SHALL CONTINUE TO mengirim reaction "✅" kepada user

3.8 WHEN proses download gagal THEN the system SHALL CONTINUE TO mengirim reaction "☢" dan error message yang sesuai

3.9 WHEN fitur `.rvo` dijalankan untuk media non-view-once yang di-reply THEN the system SHALL CONTINUE TO dapat mendownload media tersebut (backward compatibility dengan `quoted.isMedia`)
