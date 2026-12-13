# Product Requirements Document (PRD): Unutulan Kelimeler Müzesi
**Proje Türü:** TÜBİTAK 2204-B Ortaokul Öğrencileri Araştırma Projeleri Yarışması — Türkçe Alanı  
**Hedef Kitle:** Ortaokul Öğrencileri (5, 6, 7 ve 8. Sınıf • 10–14 Yaş) ve Türkçe Öğretmenleri  
**Belge Amacı:** Projenin pedagojik araştırma tasarımını (Kahoot ön hazırbulunuşluk → Ön Test → Etkileşimli Tekrar & Pekiştirme → Son Test), teknik mimarisini, uygulanan ölçme-değerlendirme araçlarını, veri modellerini ve üretilen tüm dijital varlıkları eksiksiz biçimde belgeleyen ana PRD dokümanıdır.

---

## 1. Yönetici Özeti ve Araştırma Problemi

### 1.1. Problem Tanımı
Günlük iletişim dilinin giderek daralması ve dijitalleşmeyle birlikte ortaokul öğrencilerinin (10–14 yaş) yazılı ve sözlü kültürümüzde yer alan kadim, edebi ve yöresel Türkçe sözcükleri tanıma, anlamlandırma ve bağlam içinde doğru kullanma becerilerinde belirgin bir zayıflama gözlemlenmektedir. Geleneksel ezberci sözlük çalışmaları ise ortaokul öğrencileri için yeterince ilgi çekici olmamakta; kalıcı öğrenmeyi ve bireysel ilerleme takibini desteklememektedir.

### 1.2. Projenin Amacı ve Çözüm Yaklaşımı
**Unutulan Kelimeler Müzesi**, unutulmaya yüz tutmuş nadide Türkçe kelimeleri **oyunlaştırma (Pasaparola Çark Oyunu)** ve **etkileşimli dijital müze/antik kitap deneyimi** ile birleştirerek öğrencilerin kelime hazinesini kalıcı biçimde geliştirmeyi ve bu gelişimi **ön-test / son-test deneysel modeliyle** bilimsel olarak ölçümlemeyi amaçlar.

---

## 2. Pedagojik Uygulama ve Araştırma Süreci (4 Aşamalı Deneysel Model)

Projede öğrencilerin başlangıç düzeyinden son ölçüm düzeyine kadar geçirdiği eğitim-öğretim ve veri toplama süreci 4 ardışık aşamada kurgulanmıştır:

### Aşama 1: Ön Hazırbulunuşluk ve Motivasyon (Kahoot! Uygulaması)
* **Amaç:** Öğrencilerin konuya yönelik ön bilgilerini, eski/nadir Türkçe sözcüklere olan aşinalıklarını ve sınıf içi dijital yarışma motivasyonlarını ölçmek.
* **Uygulama:** Ana platforma geçilmeden önce sınıf ortamında **Kahoot!** üzerinden kısa bir ön hazırbulunuşluk etkinliği uygulanmıştır.
* **Çıktı:** Öğrencilerin kelime kökleri ve anlam tahminleme becerilerindeki başlangıç farkındalığı gözlemlenmiş, oyun tabanlı öğrenme ortamına zihinsel hazırlık sağlanmıştır.

### Aşama 2: Sistematik Ön Test Uygulaması (`testType: 'pre'`)
* **Amaç:** Müdahale (dijital müze ve tekrar) süreci başlamadan önce her öğrencinin başlangıç başarı düzeyini ve kelime bazlı bilgi eksiklerini nesnel biçimde kayıt altına almak.
* **Otomatik Tetikleme Mekanizması:** Öğrenci sisteme kullanıcı adı (ör. `Zeynep 7A`) ve sınıf düzeyi (`5–8. Sınıf`) ile ilk kez giriş yaptığında profilinde `preTestDone: false` değeri atanır. Öğrencinin oynadığı **ilk Pasaparola oturumu** sistem tarafından otomatik olarak **`ÖN TEST (BAŞLANGIÇ)`** olarak işaretlenir (`testType = 'pre'`).
* **Ölçüm Kapsamı:**
  * Süre sınırı: **150 saniye (2,5 dakika)**
  * Her turda harf başına seçilen çoktan seçmeli (4 şıklı: 1 doğru + 3 çeldirici) Pasaparola sorusu
  * Öğrenci yanıtları `correct` (+10 puan), `wrong`, `pass` veya `unanswered` olarak kayıt altına alınır.
  * Oturum tamamlandığında öğrencinin `preTestDone` bayrağı `true` olarak güncellenir; böylece ön test verisi bozulmadan sabitlenir.

### Aşama 3: Keşif, Pekiştirme ve Hedefli Tekrar Süreci (`testType: 'normal'` + Müze & Kitap)
Ön testin ardından öğrenciler, unutulan kelimeleri yalnızca ezberlemek yerine çoklu duyusal ve bağlamsal öğrenme araçlarıyla tekrar etmiştir:
1. **Nadir Sözcükler Vitrini (`Kelime Müzesi`):**
   * Özenle derlenmiş **100 sözcüklü kürasyon** (kullanıcının belirlediği 59 maddelik 70 özgün kelime + Fikriyat eski Türkçe sözcükler seçkisinden 30 nadir kelime; toplamda Türk alfabesinin **26 harfini** kapsayan ve `Ğ` harfi için "içerir" eşleşmeli özel soru desteği sunan havuz).
   * Alfabetik fihrist (harf filtresi), kelime türü filtresi (`İsim`, `Sıfat`, `Zarf`, `Fiil`, `Edat/Bağlaç`, `Deyim`) ve anlık arama.
2. **Antik Açık Kitap Görünümü (`BookViewPage`):**
   * İki sayfalı antik el yazması cilt tasarımı (`react-pageflip` destekli sayfa geçişi).
   * **Sol Sayfa:** Kelime başlığı, fonetik/tür/köken künyesi, **Sesli Telaffuz (`Dinle`)** düğmesi (özel öğretmen ses kaydı veya `tr-TR` Web Speech API sentezi), TDK uyumlu tanım ve *Edebî Hafıza* örnek cümlesi.
   * **Sağ Sayfa:** Coğrafi/kültürel bölge bilgisi, yöresel kullanım geleneği, müze etimoloji notu, **Kelime Defterime Ekle (Yer İmi)** ve doğrudan **"Pasaparola'da Test Et"** bağlantısı.
3. **Pratik Tekrar Turları (`testType: 'normal'`):**
   * Ön testi tamamlayan öğrenciler, öğretmen son testi başlatana kadar sınırsız kez **normal pratik modunda** Pasaparola oynayarak eksik oldukları kelimeleri pekiştirmiştir.
   * `Skorlarım` ekranındaki **"En Çok Zorlanılan Kelimeler"** listesi üzerinden yanlış/pas geçilen sözcükler doğrudan kitap görünümünde tekrar edilmiştir.
4. **Öğretmen Rehberliğinde Hedefli Tekrar:**
   * Öğretmen, *Eğitmen Komuta Merkezi*ndeki kelime başarı tablosundan sınıfça en düşük doğruluk oranına sahip kelimeleri tespit edip sınıf içi tekrarları bu kelimelere odaklamıştır.

### Aşama 4: Sistematik Son Test Uygulaması (`testType: 'post'`)
* **Amaç:** Müdahale ve tekrar sürecinin ardından öğrencilerin kelime bilgisindeki gelişimi ve kalıcı öğrenme oranını ölçerek Ön Test sonuçlarıyla bilimsel olarak karşılaştırmak.
* **Öğretmen Kontrollü Başlatma:** Öğretmen, *Eğitmen Komuta Merkezi* üzerinden tek tuşla **"Sınıf İçin Son Testi Başlat"** (`settings.postTestActive = true`) butonunu aktifleştirir.
* **Otomatik Etiketleme:** Ön testini tamamlamış olan her öğrencinin Son Test aktifken oynadığı bir sonraki ilk Pasaparola oyunu sistem tarafından otomatik olarak **`SON TEST (DEĞERLENDİRME)`** (`testType = 'post'`) olarak kaydedilir.
* **Karşılaştırmalı Analiz:** Sistem hem öğrenci bazlı (`Skorlarım`) hem de sınıf bazlı (`Eğitmen Komuta Merkezi`) **Ön Test vs. Son Test** doğru sayılarını, puan gelişimini ve Excel/CSV çıktısını otomatik üretir.

---

## 3. Uygulanan Testler, Ölçüm Araçları ve Değerlendirme Metrikleri

| Test / Araç Adı | Uygulama Zamanı | Amaç ve Kapsam | Kaydedilen / Ölçülen Metrikler |
| :--- | :--- | :--- | :--- |
| **Kahoot! Hazırbulunuşluk Testi** | Süreç Başı (Aşama 1) | Ön bilgi, motivasyon ve dijital yarışma ısınması | Sınıf geneli başlangıç aşinalığı ve katılım |
| **Dijital Pasaparola Ön Testi (`pre`)** | Müdahale Öncesi (Aşama 2) | Başlangıç kelime bilgisi seviyesinin ölçülmesi | Doğru, Yanlış, Pas, Boş sayısı, Toplam Puan (`10 × Doğru`), Harcanan Süre (sn) |
| **Pratik Tekrar Oturumları (`normal`)** | Müdahale Süreci (Aşama 3) | Pekiştirme ve hatalı kelimelerin telafisi | `StudentWordStat` (kelime başına doğru/yanlış/pas sayısı), Kelime Defteri yer imleri |
| **Dijital Pasaparola Son Testi (`post`)** | Müdahale Sonrası (Aşama 4) | Öğrenme kazanımının ve kalıcılığın ölçülmesi | Ön Test ile birebir karşılaştırılabilir Doğru/Yanlış/Skor artışı |
| **20 Soruluk Standart Değerlendirme Seti (`pasaparola_sorulari_20.md`)** | Basılı / Yedek Ölçüm | Çevrimdışı sınıf içi ölçme veya jüri sunumu için 20 harflik sabit soru-cevap anahtarı | 20 soru, 4 şıklı seçenekler, örnek cümleler, kültürel notlar ve cevap anahtarı |
| **Kalite ve Derleme Testleri** | Geliştirme Süreci | Teknik doğrulama ve arayüz kararlılığı | TypeScript (`tsc --noEmit`), Vite prodüksiyon derlemesi (`vite build`), Playwright uçtan uca masaüstü/mobil görsel ve etkileşim testleri |

---

## 4. Sistem Mimarisi ve Fonksiyonel Modüller

### 4.1. Kimlik Doğrulama ve Çocuk Gizliliği (`AuthContext` & `LoginPage`)
* **KVKK / Çocuk Gizliliği Dostu Tasarım:** Öğrencilerden e-posta, telefon veya şifre istenmez; yalnızca ad/rumuz (ör. `Ali Yılmaz` veya `Zeynep 7A`) ve sınıf düzeyi (`5, 6, 7, 8`) ile giriş yapılır.
* **Öğretmen Modu:** Çevre değişkeni (`VITE_TEACHER_PASSWORD`, varsayılan `ogretmen123`) ile korunan parola modalı üzerinden yönetim paneline geçiş sağlanır.

### 4.2. Öğrenci Ana Sayfası (`HomePage`)
* Öğrenci adı, sınıf düzeyi, günlük seri, toplam müze puanı, öğrenilen kelime sayacı ve günlük keşif hedefi ilerleme çubuğu (`x / 5`).
* 3 ana keşif portalı: **Pasaparola**, **Kelime Müzesi**, **Skorlarım**.
* **Günün Nadir Kelimesi** vitrin kartı (sesli okuma ve yer imine ekleme destekli).

### 4.3. Pasaparola Çark Oyunu (`PasaparolaGamePage`)
* **Geometrik Dairesel Çark:** Türk alfabesindeki harfler dairesel düzende konumlandırılır; durumlar renk kodlarıyla gösterilir:
  * **Aktif Harf:** Parlayan altın varaklı madalyon
  * **Doğru:** Zümrüt yeşili (`+10 Puan`)
  * **Yanlış:** Müze kırmızısı
  * **Pas:** Kehribar sarısı (`Pas Geç (P)` ile kuyruğun sonuna alınır ve tur sonunda tekrar sorulur)
* **Dinamik Ses Efektleri:** Web Audio API tabanlı sentetik geri bildirim sesleri (doğru, yanlış, pas, bitiş) + ses açma/kapama kontrolü.
* **20 Soru (.md) İndirme Düğmesi:** Üst HUD çubuğundan tek tıkla indirilebilir soru-cevap seti.

### 4.4. Oyun Sonu ve Hata Telafisi (`GameOverPage`)
* Oturum özeti, kazanılan puan, doğruluk yüzdesi, konfeti kutlaması (`canvas-confetti`) ve harf bazlı ayrıntılı cevap dökümü.
* Yanlış bilinen veya pas geçilen kelimeler için doğrudan **"Kitapta İncele"** yönlendirmesi.

### 4.5. Kişisel Gelişim ve Skorlar (`ScoresPage`)
* **Zaman Serisi Grafiği (Recharts LineChart):** Oyunlar arası puan gelişim eğrisi.
* **Ön Test vs. Son Test Karşılaştırma Grafiği (Recharts BarChart):** Bireysel doğru/yanlış değişimi.
* **En Çok Zorlanılan 10 Kelime:** Yanlış ve pas sayılarına göre sıralı kişisel çalışma listesi + anında inceleme modalı.

### 4.6. Eğitmen Komuta Merkezi (`TeacherDashboardPage`)
* **Tek Tuşla Son Test Kontrolü:** Tüm sınıf için `postTestActive` durumunu açıp kapatma.
* **Kelime Yönetimi (CRUD):**
  * Yeni kelime ekleme ve mevcut kelimeleri düzenleme/silme.
  * **Tarayıcıdan Canlı Ses Kaydı (`MediaRecorder`):** Öğretmenin kendi sesiyle telaffuz kaydedip Firebase Storage veya Data URL olarak saklaması.
  * **Toplu İçe Aktarma:** JSON ve CSV formatında toplu kelime yükleme.
  * **Kürasyon Sıfırlama (`Örnekleri Yükle`):** 100 kelimelik doğrulanmış veri setini tek tuşla yükleme/senkronize etme.
* **TÜBİTAK Bilimsel Raporlama (`CSV İndir`):**
  * *Bölüm 1 — Kelime Başarı İstatistikleri:* Harf, Kelime, Köken, Sorulma Sayısı, Doğru Sayısı, Doğru Oranı (%).
  * *Bölüm 2 — Öğrenci Sonuçları:* Kullanıcı Adı, Öğrenci Adı, Sınıf, Oynanan Oyun, En Yüksek Skor, Ön Test Doğru, Son Test Doğru.
* **Sınıf Analiz Sekmeleri:** Kelime Başarı Oranları (en az bilinenden sıralı), Öğrenci Listesi ve TÜBİTAK Ön/Son Test Ortalama Grafiği.

---

## 5. Veri Modeli ve Teknik Altyapı

### 5.1. Teknoloji Yığını
* **Ön Yüz (Frontend):** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React, Recharts, Canvas Confetti, React PageFlip, Motion.
* **Veri ve Depolama (Hibrit Mimari):** Firebase Firestore & Firebase Storage (yapılandırıldığında bulut senkronizasyonu) + otomatik **LocalStorage fallback** (internet veya Firebase anahtarı olmadığında bile sıfır hatayla tam işlevsellik).
* **PWA Desteği:** `vite-plugin-pwa` ile masaüstü, tablet ve mobil cihazlara kurulabilir (`Add to Home Screen`) yapı.

### 5.2. Temel Veri Şemaları (`src/types/index.ts`)
* **`Word`:** `id`, `word`, `letter`, `matchType ('starts' | 'contains')`, `meaning`, `exampleSentence`, `region`, `regionalUsage`, `culturalInfo`, `wrongOptions[3]`, `audioUrl?`, `timesAsked`, `timesCorrect`, `origin?`, `wordType?`.
* **`Student`:** `username`, `displayName`, `grade`, `createdAt`, `preTestDone`, `score?`.
* **`Game`:** `id`, `studentId`, `studentName`, `testType ('pre' | 'normal' | 'post')`, `score`, `correct`, `wrong`, `pass`, `unanswered`, `durationSec`, `answers[]`, `createdAt`.
* **`StudentWordStat`:** `id (studentId_wordId)`, `studentId`, `wordId`, `correctCount`, `wrongCount`, `passCount`, `lastSeenAt`.
* **`AppSettings`:** `postTestActive`, `gameDurationSec`, `updatedAt`.

### 5.3. Kürasyon Veri Versiyonlama (`CURRENT_WORDS_VERSION`)
* `v7_exact_user59_and_fikriyat30` sürüm kontrolü ile eski/ilgisiz kelimeler sistemden temizlenmiş, tam **100 kelimelik** (70 özgün kullanıcı seçkisi + 30 Fikriyat makalesi sözcüğü) tutarlı sözlük havuzu garanti altına alınmıştır.

---

## 6. Tasarım Sistemi ve Görsel Kimlik

* **Tema:** *Antik Müze & Taş Kitabe Estetiği*
* **Renk Paleti:** Koyu Müze Zemin (`#14110e`, `#1c1712`), Antik Altın Vurgu (`#c59b4e`, `#deb86d`), Parşömen Metin (`#f3ece0`, `#d5c7b3`), Zümrüt Doğru (`#3e6b48` / `#8fd49d`), Müze Kırmızısı Yanlış (`#8a3324`), Kehribar Pas (`#b3792b`).
* **Medya ve Sunum Varlıkları (`assets/` & `public/assets/`):**
  * **10 Adet Ekran Görüntüsü (`assets/screenshots/`):** Giriş ekranı, ana sayfa, nadir sözcükler vitrini, antik kitap görünümü, aktif Pasaparola çarkı, oyun sonu raporu, skorlar, öğretmen komuta merkezi ve mobil arayüzler.
  * **Tanıtım Videosu (`assets/tanitim-videosu.mp4`):** 1280×720 HD, 47 saniyelik uçtan uca platform tanıtım filmi.
  * **Soru Bankası Çıktısı (`pasaparola_sorulari_20.md`):** 20 soruluk cevap anahtarlı Markdown soru seti.
