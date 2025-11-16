## Realtime Sensor Monitor (Firebase + Firestore)

Aplikasi web sederhana untuk memantau sensor suhu dan kelembapan secara realtime, dengan halaman login (Email/Password) dan integrasi Firebase.

### Struktur
- `login.html`: Halaman login/daftar/reset password
- `index.html`: Dashboard realtime
- `scripts/config.example.js`: Contoh konfigurasi Firebase (salin menjadi `config.js`)
- `scripts/firebase.js`: Inisialisasi Firebase
- `scripts/auth.js`: Logika autentikasi
- `scripts/app.js`: Listener realtime dan UI
- `scripts/app_rtdb.js`: Listener realtime menggunakan Realtime Database
- `styles.css`: Gaya tampilan

### Cara Menjalankan (Lokal)
1. Buka folder `web-monitor`.
2. Salin `scripts/config.example.js` menjadi `scripts/config.js`, lalu isi `firebaseConfig` dengan konfigurasi proyek Anda.
3. Buka `login.html` dengan Live Server (disarankan) atau langsung `index.html`/`login.html` di browser. Untuk Auth, gunakan `login.html`.
   - Untuk Google Sign-In, aktifkan provider Google di Firebase Console (Authentication → Sign-in method).
   - Pastikan Authorized domains memuat `localhost` dan `127.0.0.1`.
   - Jalankan server di `127.0.0.1` (opsional):
```powershell
cd web-monitor
python -m http.server 5500 --bind 127.0.0.1
```

### Setup Firebase
1. Buat project di Firebase Console.
2. Tambahkan aplikasi web (</>), salin config SDK ke `scripts/config.js` (lihat `config.example.js`).
3. Authentication:
   - Aktifkan Sign-in method: Email/Password.
   - Aktifkan juga Google (Sign-in providers → Google → Enable).
   - Authorized domains: tambahkan `127.0.0.1` bila belum ada.
4. Firestore (opsi 1):
   - Buat Firestore database (mode pengujian saat awal).
   - Buat koleksi `sensors` dengan dokumen misalnya `room1`.
   - Isi minimal field: `temperature` (number), `humidity` (number), `timestamp` (timestamp).

Contoh Rules (awal pengembangan):
```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /sensors/{deviceId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```
Perketat sesuai kebutuhan produksi (pembatasan user/device).

### Struktur Dokumen
Dokumen: `sensors/room1`
```json
{
  "temperature": 26.4,
  "humidity": 58.2,
  "timestamp": "serverTimestamp()"
}
```

### Realtime Database (opsi 2)
Jika Anda ingin memakai Realtime Database:
1. Aktifkan Realtime Database → Start in test mode (untuk awal).
2. Pastikan `databaseURL` terisi di `scripts/config.js`.
3. Buat path data: `sensors/room1` dengan struktur:
```json
{
  "temperature": 26.4,
  "humidity": 58.2,
  "timestamp": 1731700000000 // epoch millis
}
```
4. Ganti script di `index.html` untuk memakai RTDB:
```html
<script type="module" src="./scripts/app_rtdb.js"></script>
```
5. Rules awal (pengembangan):
```json
{
  "rules": {
    "sensors": {
      "$deviceId": {
        ".read": "auth != null",
        ".write": "auth != null"
      }
    }
  }
}
```
Perketat untuk produksi (batasi ke device/user tertentu).

Kirim data dari perangkat (RTDB) contoh payload:
```json
{
  "temperature": 25.7,
  "humidity": 60.1,
  "timestamp": 1731700000000
}
```
Dengan REST:
`PUT https://<PROJECT_ID>-default-rtdb.firebaseio.com/sensors/room1.json?auth=<ID_TOKEN>`

### Mengirim Data dari Perangkat (Contoh)
- Opsi 1: Gunakan Cloud Functions HTTP endpoint (disarankan untuk produksi).
- Opsi 2: Gunakan REST API Firestore (perlu OAuth2).
- Opsi 3: Tulis manual dari dashboard untuk uji (buka DevTools lalu jalankan `pushDummy()`).

Contoh menggunakan Admin SDK (Node.js, di server/perangkat tepercaya):
```js
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: cert(serviceAccountJson) });
const db = getFirestore();
await db.doc('sensors/room1').set({
  temperature: 25.7,
  humidity: 60.1,
  timestamp: new Date()
}, { merge: true });
```

### Catatan
- `config.js` diabaikan oleh git (jangan commit).
- Untuk menguji tanpa perangkat, login, buka `index.html`, lalu di DevTools jalankan `pushDummy()` berkali-kali.
- Untuk mengubah target dokumen, set `sensorDocPath` di `scripts/config.js`.


