import React, { useState } from 'react';
import { X, BookOpen, Compass, Award } from 'lucide-react';

export const Footer: React.FC = () => {
  const [activeModal, setActiveModal] = useState<string | null>(null);

  return (
    <>
      <footer className="relative z-10 w-full bg-[#16120e]/95 backdrop-blur-md border-t border-[#3d3227] mt-16">
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-tr from-[#947137] via-[#c59b4e] to-[#edd7a6] shadow-[0_0_12px_rgba(197,155,78,0.3)] shrink-0 overflow-hidden">
              <img
                src="/museum-logo.jpg"
                alt="Müze Logosu"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-serif text-lg font-bold text-[#deb86d]">
                Unutulan Kelimeler Müzesi
              </span>
              <span className="text-xs text-[#bcaea0]">
                Tarihin kadim kitabelerinden günümüze bir dil seferberliği. TÜBİTAK Ortaokul Türkçe Projesi.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveModal('guide')}
              className="text-xs text-[#d5c7b3] hover:text-[#deb86d] transition-colors cursor-pointer"
            >
              Kullanım Rehberi
            </button>
            <button
              onClick={() => setActiveModal('map')}
              className="text-xs text-[#d5c7b3] hover:text-[#deb86d] transition-colors cursor-pointer"
            >
              Kelime Haritası
            </button>
            <button
              onClick={() => setActiveModal('rules')}
              className="text-xs text-[#d5c7b3] hover:text-[#deb86d] transition-colors cursor-pointer"
            >
              Müze Kuralları
            </button>
          </div>

          <span className="text-xs text-[#8c7b6c]">
            © {new Date().getFullYear()} Millî Eğitim Uyumlu Ortaokul Dil Keşif Laboratuvarı.
          </span>
        </div>
      </footer>

      {/* Info Modals */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg rounded-2xl bg-[#1c1712] border border-[#c59b4e]/40 p-6 shadow-2xl text-[#f3ece0]">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#241e17] flex items-center justify-center text-[#8c7b6c] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            {activeModal === 'guide' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[#deb86d]">
                  <Compass className="w-5 h-5 text-[#c59b4e]" />
                  <h3 className="text-lg font-serif font-bold">Kullanım Rehberi</h3>
                </div>
                <p className="text-xs text-[#d5c7b3] leading-relaxed">
                  1. <strong>Pasaparola Oyunu:</strong> 29 Türk alfabesi harfini takip ederek kelimeleri tahmin edin. Bilmediğinizde 'Pas' diyebilir, turun sonunda pas geçtiğiniz kelimelere tekrar dönebilirsiniz.
                </p>
                <p className="text-xs text-[#d5c7b3] leading-relaxed">
                  2. <strong>Kelime Müzesi:</strong> A'dan Z'ye vitrinde sergilenen kelimeleri inceleyin, sesli telaffuzlarını dinleyin ve anlamlarını öğrenin.
                </p>
                <p className="text-xs text-[#d5c7b3] leading-relaxed">
                  3. <strong>Kitap Sözlük:</strong> Sayfaları çevirerek eski Türkçe kelimelerin edebi hikâyelerini ve coğrafi kökenlerini keşfedin.
                </p>
              </div>
            )}

            {activeModal === 'map' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[#deb86d]">
                  <BookOpen className="w-5 h-5 text-[#c59b4e]" />
                  <h3 className="text-lg font-serif font-bold">Kelime Haritası</h3>
                </div>
                <p className="text-xs text-[#d5c7b3] leading-relaxed">
                  Müzemiz 29 Türk harfinin her birine ait nadide ve unutulmaya yüz tutmuş Türkçe kökenli ve klasik sözcükleri içerir.
                  Hatay Zeugma mozaiklerinden Orhun Yazıtları'na, Divan edebiyatından Anadolu masallarına uzanan kelime atlasında gezinerek dilimizin kadim zenginliğini keşfedebilirsiniz.
                </p>
              </div>
            )}

            {activeModal === 'rules' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[#deb86d]">
                  <Award className="w-5 h-5 text-[#c59b4e]" />
                  <h3 className="text-lg font-serif font-bold">Müze Kuralları</h3>
                </div>
                <ul className="text-xs text-[#d5c7b3] space-y-2 list-disc list-inside leading-relaxed">
                  <li>Öğrenci girişi için sadece rumuz/kullanıcı adı yeterlidir, şifre ve kişisel bilgi gerekmez (çocuk gizliliği ilkesi).</li>
                  <li>İlk oyun Ön Test olarak değerlendirilir ve başlangıç seviyenizi belirler.</li>
                  <li>Öğretmeniniz 'Son Test' oturumu açtığında performansınızdaki artış ölçülür.</li>
                  <li>Her doğru cevap +10 puan kazandırır; yanlışlar puan kırmaz, sadece tekrar listesine eklenir.</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
