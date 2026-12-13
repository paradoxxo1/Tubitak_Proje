# Unutulan Kelimeler Müzesi 🏛️
**TÜBİTAK 2204-B Ortaokul Öğrencileri Araştırma Projeleri - Türkçe Alanı**

Ortaokul öğrencilerinin (10–14 yaş / 5, 6, 7 ve 8. sınıf) unutulmaya yüz tutmuş, nadide Türkçe sözcükleri Pasaparola çember oyunu ve açık kitap formatındaki etkileşimli sözlük ile eğlenerek öğrenmelerini sağlayan, başarı artışını ön-test ve son-test ile bilimsel olarak ölçümleyen web uygulamasıdır.

---

## 🚀 Temel Özellikler

1. **Pasaparola Çark Oyunu:**
   - 29 Türk alfabesi harfini kapsayan geometrik dairesel çark.
   - Doğru (+10 puan / yeşil), Yanlış (kırmızı) ve Pas (sarı) durumları.
   - Pas geçilen harfler tur sonunda sırayla tekrar sorulur.
   - Ön Test (ilk oyun) ve Son Test (öğretmen tarafından başlatılan) modları.

2. **Açık Kitap Formatında İnteraktif Sözlük:**
   - Antik el yazması cilt görünümünde iki sayfalı açık kitap tasarımı.
   - Sol sayfa: Kelime başlığı, sesli telaffuz düğmesi, TDK uyumlu tanım ve edebi alıntı.
   - Sağ sayfa: Coğrafi bölge, yöresel kullanım geleneği, kültürel müze notu ve "Pasaparola'da Test Et" butonu.

3. **Öğretmen Komuta Merkezi:**
   - Sınıf başarı analizi ve en çok zorlanılan kritik kelimeler tablosu.
   - Tek tuşla **"Sınıf İçin Son Testi Başlat / Durdur"** özelliği.
   - **Örnek Verileri Yükle** butonu (29 harfin tamamı için zengin tohum veriler).
   - Yeni kelime ekleme/düzenleme: Mikrofonla tarayıcıdan ses kaydı (MediaRecorder) veya ses dosyası yükleme.
   - Toplu kelime içe aktarma (JSON ve CSV formatı).
   - Excel / CSV olarak bilimsel araştırma raporunu tek tıkla indirme.

4. **Çocuk Gizliliği & Kolay Giriş:**
   - Öğrenciler için yalnızca kullanıcı adı (ör. "Ali 7A") yeterlidir; e-posta veya parola istenmez.
   - Öğretmen girişi tek bir parola ile korunur (`VITE_TEACHER_PASSWORD`).

5. **PWA (Progressive Web App):**
   - Masaüstü, tablet ve telefonlarda tam uyumlu ve kurulabilir (Add to Home Screen).

---

## 🛠️ Kurulum ve Ortam Değişkenleri (.env)

Proje hem çevrimdışı/yerel (LocalStorage) modunda hem de Firebase Firestore & Storage ile çalışacak şekilde hibrit tasarlanmıştır.

`.env` dosyanıza aşağıdaki değişkenleri ekleyebilirsiniz:

```env
# Öğretmen Paneli Şifresi
VITE_TEACHER_PASSWORD="ogretmen123"

# Firebase Yapılandırması (İsteğe bağlı)
VITE_FIREBASE_API_KEY="AIzaSy..."
VITE_FIREBASE_AUTH_DOMAIN="proje-id.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="proje-id"
VITE_FIREBASE_STORAGE_BUCKET="proje-id.appspot.com"
VITE_FIREBASE_MESSAGING_SENDER_ID="123456789"
VITE_FIREBASE_APP_ID="1:123456789:web:abcdef"
```

> **Not:** Firebase değişkenleri tanımlanmadığında uygulama hiçbir hata vermez; otomatik olarak tarayıcı yerel hafızasını (LocalStorage) kullanarak çalışmaya devam eder.

---

## 📥 Kelime Ekleme ve Toplu İçe Aktarma

### 1. Hazır Örnek Verileri Yükleme
Öğretmen Paneli'nde yer alan **"Örnekleri Yükle"** butonuna basarak 29 harfin tamamı için hazırlanmış zengin etimolojik veriyi tek tıkla yükleyebilirsiniz.

### 2. Toplu İçe Aktarma (CSV Formatı)
Öğretmen Paneli'ndeki **"Toplu Yükle"** penceresine aşağıdaki gibi satırlar yapıştırabilirsiniz:

```csv
Peşkir, P, El ve yüz kurulamak için kullanılan dokuma örtü, Büyükannem bayram sabahı sandıktan çıkardı, Ege ve İç Anadolu, Pazen, Pirüpak, Poyraz
Gümrah, G, Gür ve bol dalga dalga büyüyen, Saçları omuzlarına dökülüyordu, Doğu Karadeniz, Gülfam, Gülistan, Gerdanlık
```

---

## 📊 TÜBİTAK Proje Raporu Çıktısı

Öğretmen Paneli'nde **"CSV İndir"** butonuna tıklandığında:
1. Müzedeki her kelimenin kaç kez sorulduğu ve doğru bilinme oranı,
2. Her öğrencinin Ön Test ve Son Test puanları ile başarı artış yüzdesi
otomatik olarak Excel uyumlu CSV formatında indirilir.
