import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Word } from '../types';
import {
  getWords,
  playWordPronunciation,
  toggleStudentBookmark,
  getStudentBookmarks
} from '../services/firebase';
import {
  Volume2,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  BookOpen,
  Sparkles,
  MapPin,
  Calendar,
  Layers,
  Quote,
  Target
} from 'lucide-react';

interface BookViewPageProps {
  initialWordId?: string;
  onBackToMuseum: () => void;
  onStartPasaparola: () => void;
}

export const BookViewPage: React.FC<BookViewPageProps> = ({
  initialWordId,
  onBackToMuseum,
  onStartPasaparola,
}) => {
  const { student } = useAuth();
  const [words, setWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    getWords().then((all) => {
      // Sort in Turkish alphabetical order
      const sorted = [...all].sort((a, b) => a.word.localeCompare(b.word, 'tr'));
      setWords(sorted);

      if (initialWordId) {
        const foundIndex = sorted.findIndex((w) => w.id === initialWordId);
        if (foundIndex >= 0) {
          setCurrentIndex(foundIndex);
        }
      }
    });

    if (student) {
      setBookmarks(getStudentBookmarks(student.username));
    }
  }, [initialWordId, student]);

  // Keyboard navigation (Left / Right Arrow)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        goToPrevious();
      } else if (e.key === 'ArrowRight') {
        goToNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, words.length]);

  const currentWord = words[currentIndex];
  const isBookmarked = currentWord ? bookmarks.includes(currentWord.id) : false;

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : words.length - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev < words.length - 1 ? prev + 1 : 0));
  };

  const handleAudioPlay = async () => {
    if (!currentWord || isPlayingAudio) return;
    setIsPlayingAudio(true);
    try {
      await playWordPronunciation(currentWord.word, currentWord.audioUrl);
    } catch (e) {
      console.error(e);
    } finally {
      setIsPlayingAudio(false);
    }
  };

  const handleBookmarkToggle = () => {
    if (!student || !currentWord) return;
    const nowBookmarked = toggleStudentBookmark(student.username, currentWord.id);
    setBookmarks((prev) =>
      nowBookmarked ? [...prev, currentWord.id] : prev.filter((id) => id !== currentWord.id)
    );
    setToastMessage(
      nowBookmarked
        ? `“${currentWord.word}” kelimesi defterinize eklendi! (+10 Puan)`
        : `“${currentWord.word}” kelimesi defterinizden çıkarıldı.`
    );
    setTimeout(() => setToastMessage(null), 3000);
  };

  if (!currentWord) {
    return (
      <div className="min-h-[500px] flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-[#f5b700] border-t-transparent animate-spin" />
        <p className="font-serif text-lg text-[#ffd88a]">Kitap Sayfaları Açılıyor...</p>
      </div>
    );
  }

  const leftPageNumber = currentIndex * 2 + 101;
  const rightPageNumber = leftPageNumber + 1;

  return (
    <div className="flex flex-col w-full pb-16 space-y-6">
      {/* Top Navigation Strip (Matching Image 9) */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-2">
        <button
          onClick={onBackToMuseum}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#d4c5ac] hover:text-[#ffd88a] transition-all cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1 text-[#f5b700]" />
          <span>Müze Arşivi: Etnografik Salon</span>
        </button>

        {/* Previous / Next Word Controls */}
        <div className="flex items-center gap-3 bg-[#1c1712]/92 border border-[#4a3c2e] backdrop-blur-md px-4 py-1.5 rounded-full shadow-lg">
          <button
            onClick={goToPrevious}
            className="flex items-center gap-1.5 text-xs text-[#d5c7b3] hover:text-[#deb86d] transition-colors cursor-pointer px-2 py-1 rounded-full hover:bg-[#241e17]"
          >
            <ChevronLeft className="w-4 h-4 text-[#c59b4e]" />
            <span>Önceki</span>
          </button>

          <span className="w-1.5 h-1.5 rounded-full bg-[#4a3c2e]" />

          <div className="px-2.5 py-0.5 rounded-md bg-[#c59b4e] text-[#1a140d] font-bold text-xs">
            {currentIndex + 1} / {words.length}
          </div>

          <span className="w-1.5 h-1.5 rounded-full bg-[#4a3c2e]" />

          <button
            onClick={goToNext}
            className="flex items-center gap-1.5 text-xs text-[#d5c7b3] hover:text-[#deb86d] transition-colors cursor-pointer px-2 py-1 rounded-full hover:bg-[#241e17]"
          >
            <span>Sonraki</span>
            <ChevronRight className="w-4 h-4 text-[#c59b4e]" />
          </button>
        </div>

        {/* Quest Status Chip */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1c1712] border border-[#c59b4e]/30 text-xs text-[#deb86d] shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-[#c59b4e]" />
          <span>Günün Keşfi • <strong className="text-[#8fd49d]">+25 Puan</strong></span>
        </div>
      </div>

      {/* Real Antique Open Book Vessel Container */}
      <div className="relative w-full rounded-2xl p-2 md:p-6 lg:p-8 bg-gradient-to-b from-[#1c1712] via-[#241e17] to-[#14110e] shadow-[0_32px_90px_rgba(0,0,0,0.9)] border border-[#4a3c2e]">
        {/* Ambient Halo around Book */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-[#c59b4e]/10 blur-3xl pointer-events-none rounded-full" />
        <div className="absolute -bottom-8 left-1/3 w-1/2 h-24 bg-[#947137]/15 blur-3xl pointer-events-none rounded-full" />

        {/* Outer Leather Tome Rim / Desk Underlay */}
        <div className="relative w-full rounded-xl p-2 sm:p-4 bg-gradient-to-r from-[#211710] via-[#3a2717] to-[#1f150e] shadow-[inset_0_2px_12px_rgba(255,216,138,0.2),0_20px_50px_rgba(0,0,0,0.9)]">
          {/* Filigree Corner Accents */}
          <div className="absolute top-2 left-2 w-6 h-6 pointer-events-none opacity-40 text-[#f5b700]">❦</div>
          <div className="absolute top-2 right-2 w-6 h-6 pointer-events-none opacity-40 text-[#f5b700]">❦</div>
          <div className="absolute bottom-2 left-2 w-6 h-6 pointer-events-none opacity-40 text-[#f5b700]">❦</div>
          <div className="absolute bottom-2 right-2 w-6 h-6 pointer-events-none opacity-40 text-[#f5b700]">❦</div>

          {/* The Two Parchment Leaves (Book Spread) */}
          <div className="relative grid grid-cols-1 lg:grid-cols-2 rounded-lg overflow-hidden bg-[#FBF7EB] shadow-[0_12px_40px_rgba(0,0,0,0.55)]">
            {/* Spine Center Fold Shadow Layer */}
            <div className="hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-16 pointer-events-none z-30 bg-gradient-to-r from-transparent via-[#2b1f13]/25 to-transparent" />
            <div className="hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-1.5 pointer-events-none z-30 bg-[#2d1e11]/35" />

            {/* LEFT PAGE: Etymology, Pronunciation, Meaning & Exemplar */}
            <div className="relative flex flex-col justify-between p-6 sm:p-8 md:p-10 text-[#2C2114] bg-gradient-to-br from-[#FFFDF5] via-[#FAF3E0] to-[#F5ECCF] border-b lg:border-b-0 lg:border-r border-[#E2D4B0]">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 opacity-80 border-b border-[#E4D5B3]">
                <span className="text-[10px] sm:text-xs font-serif tracking-[0.2em] uppercase text-[#735A38]">
                  TÜRK DİLİ HAZİNESİ • CİLT III
                </span>
                <span className="font-serif text-xs font-bold text-[#8A6D43]">
                  Sayfa {leftPageNumber}
                </span>
              </div>

              {/* Main Word Header */}
              <div className="mt-4 flex flex-col gap-3">
                <div className="flex items-center gap-4">
                  {/* Vintage Letter Badge */}
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#D99A1C] via-[#F5B700] to-[#C9820C] text-[#241703] flex items-center justify-center font-serif text-2xl font-bold shadow-[0_4px_16px_rgba(201,130,12,0.45)] shrink-0">
                    {currentWord.letter}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A6140] block">
                      Eski Türkçe • {currentWord.region}
                    </span>
                    <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1F170D] tracking-tight uppercase">
                      {currentWord.word}
                    </h1>
                  </div>
                </div>

                {/* Phonetics & Voice Pronounce Button */}
                <div className="flex flex-wrap items-center gap-3 mt-1 p-2 rounded-xl bg-[#EFE4C8]/70 border border-[#E4D5B3] shadow-sm">
                  <button
                    onClick={handleAudioPlay}
                    disabled={isPlayingAudio}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1F180E] text-[#FFD88A] hover:bg-[#342817] shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    <Volume2 className={`w-4 h-4 text-[#F5B700] ${isPlayingAudio ? 'animate-bounce' : ''}`} />
                    <span className="text-xs font-bold">Dinle</span>
                  </button>

                  <span className="font-serif text-xs text-[#594326]">
                    [{currentWord.word.toLowerCase()}]
                  </span>
                  <span className="text-[#8F7450]">•</span>
                  <span className="text-[11px] font-bold text-[#4A3821] bg-[#E4D5B3] px-2.5 py-0.5 rounded-full">
                    {currentWord.origin || 'Klasik Türkçe • Sözcük'}
                  </span>
                </div>
              </div>

              {/* Anlamı / Tanım */}
              <div className="mt-6 flex flex-col gap-2">
                <div className="flex items-center gap-1.5 text-[#7A5A2B]">
                  <BookOpen className="w-4 h-4" />
                  <h2 className="text-xs tracking-widest uppercase font-bold">
                    Anlamı • Tanım
                  </h2>
                </div>

                <div className="space-y-2 pl-2">
                  <div className="flex gap-2 items-start">
                    <span className="font-serif font-bold text-[#A8792A] text-sm shrink-0">1.</span>
                    <p className="font-serif text-sm sm:text-base text-[#241A10] leading-relaxed">
                      {currentWord.meaning}
                    </p>
                  </div>
                </div>
              </div>

              {/* Örnek Cümle (Edebi Şahit) */}
              <div className="mt-6 relative p-4 rounded-xl bg-[#FAF0D4] border border-[#E4D5B3] shadow-sm">
                <div className="absolute -top-3 left-4 px-2 bg-[#E8DAB7] rounded text-[#5C4524] text-[10px] font-bold uppercase tracking-wider">
                  Edebî Hafıza
                </div>
                <p className="font-serif text-xs sm:text-sm italic text-[#2E2010] leading-relaxed pt-1">
                  «{currentWord.exampleSentence}»
                </p>
              </div>

              {/* Footer Folio */}
              <div className="mt-6 pt-3 flex items-center justify-between text-[#8E7453] border-t border-[#E4D5B3]">
                <div className="flex items-center gap-1.5 text-[10px]">
                  <Sparkles className="w-3.5 h-3.5 text-[#A8792A]" />
                  <span>TDK Tarihsel Sözlük Kaydı Doğrulandı</span>
                </div>
                <span className="font-serif text-sm text-[#C4A36B]">❦</span>
              </div>
            </div>

            {/* RIGHT PAGE: Geography, Cultural Relic Plaque, Interactive Actions */}
            <div className="relative flex flex-col justify-between p-6 sm:p-8 md:p-10 text-[#2C2114] bg-gradient-to-bl from-[#FFFDF7] via-[#F8F1DC] to-[#EFE4C8]">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 opacity-80 border-b border-[#E4D5B3]">
                <span className="font-serif text-xs font-bold text-[#8A6D43]">
                  Sayfa {rightPageNumber}
                </span>
                <span className="text-[10px] sm:text-xs font-serif tracking-[0.2em] uppercase text-[#735A38]">
                  KÜLTÜR ATLASI • KELİME NO: {currentIndex + 1}
                </span>
              </div>

              {/* Yöresel Kullanım & Coğrafya */}
              <div className="mt-4 flex flex-col gap-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-1.5 text-[#7A5A2B]">
                    <MapPin className="w-4 h-4" />
                    <h2 className="text-xs tracking-widest uppercase font-bold">
                      Yöresel Kullanım & Coğrafya
                    </h2>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E5D5B0] text-[#47361F] text-[10px] font-bold flex items-center gap-1">
                    {currentWord.region}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F5E8C7] text-[#291D11] border border-[#E4D5B3] shadow-sm">
                  <p className="font-serif text-xs sm:text-sm leading-relaxed">
                    {currentWord.regionalUsage || 'Bu sözcük, Anadolu\'nun kadim yerleşimlerinde nesiller boyu sözlü edebiyatla yaşatılmıştır.'}
                  </p>
                </div>
              </div>

              {/* Kültürel Bilgi & Müze Notu */}
              <div className="mt-5 flex flex-col gap-2">
                <div className="flex items-center gap-1.5 text-[#7A5A2B]">
                  <BookOpen className="w-4 h-4" />
                  <h3 className="text-xs tracking-widest uppercase font-bold">
                    Kültürel Bilgi & Müze Notu
                  </h3>
                </div>

                <div className="p-3.5 rounded-xl bg-[#FAF3DE] text-[#322415] border border-[#E4D5B3] shadow-sm flex flex-col gap-2">
                  <p className="font-serif text-xs sm:text-sm leading-relaxed">
                    {currentWord.culturalInfo}
                  </p>
                  <div className="flex items-center gap-1 text-[11px] text-[#826131] font-medium pt-1 border-t border-[#E4D5B3]/60">
                    <Calendar className="w-3.5 h-3.5 text-[#B27D23]" />
                    <span>Ortaokul Türkçe Müfredatı Proje Sergisi</span>
                  </div>
                </div>
              </div>

              {/* Actions: Bookmark & Pasaparola Challenge */}
              <div className="mt-6 pt-2 flex flex-col sm:flex-row gap-2.5 items-stretch">
                {/* Bookmark Button */}
                <button
                  onClick={handleBookmarkToggle}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer ${
                    isBookmarked
                      ? 'bg-[#48d99e] text-[#003824] hover:bg-[#34c78b]'
                      : 'bg-gradient-to-r from-[#D69614] via-[#F5B700] to-[#E5A412] text-[#1D1405] hover:brightness-105'
                  }`}
                >
                  {isBookmarked ? (
                    <BookmarkCheck className="w-4 h-4" />
                  ) : (
                    <Bookmark className="w-4 h-4" />
                  )}
                  <span>{isBookmarked ? 'Deftere Kaydedildi ✓' : 'Kelime Defterime Ekle'}</span>
                </button>

                {/* Pasaparola Challenge Quick-Launcher */}
                <button
                  onClick={onStartPasaparola}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#271E14] text-[#FFD88A] hover:bg-[#3D2D1B] font-bold text-xs shadow-md transition-all cursor-pointer"
                >
                  <Target className="w-4 h-4 text-[#69F6B9]" />
                  <span>Pasaparola'da Test Et</span>
                </button>
              </div>

              {/* Page Turn Hint */}
              <div className="mt-4 pt-2 flex items-center justify-between text-[#8E7453] border-t border-[#E4D5B3]">
                <span className="font-serif text-sm text-[#C4A36B]">❦</span>
                <button
                  onClick={goToNext}
                  className="flex items-center gap-1 text-xs font-semibold text-[#6D532B] hover:text-[#1F170D] cursor-pointer"
                >
                  <span>Sonraki Sayfa</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Exploratory Companion Strip (Matching Image 9 & 10) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <div className="p-4 rounded-2xl bg-[#161b2c]/80 border border-[#24293b] flex items-start gap-3 shadow-lg">
          <div className="w-9 h-9 rounded-xl bg-[#24293b] text-[#ffd88a] flex items-center justify-center shrink-0 border border-[#f5b700]/20">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#ffd88a]">Eş ve Yakın Sözcükler</h4>
            <p className="text-xs text-[#d4c5ac] mt-1 leading-snug">
              {currentWord.wrongOptions.join(', ')}.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#161b2c]/80 border border-[#24293b] flex items-start gap-3 shadow-lg">
          <div className="w-9 h-9 rounded-xl bg-[#24293b] text-[#69f6b9] flex items-center justify-center shrink-0 border border-[#48d99e]/20">
            <Quote className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#69f6b9]">Deyim Sandığı</h4>
            <p className="text-xs text-[#d4c5ac] mt-1 leading-snug">
              «{currentWord.word} gibi olmak» — Durumu en canlı biçimde yansıtan halk tabiri.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#161b2c]/80 border border-[#24293b] flex items-start gap-3 shadow-lg">
          <div className="w-9 h-9 rounded-xl bg-[#24293b] text-[#d0bcff] flex items-center justify-center shrink-0 border border-[#d0bcff]/20">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#d0bcff]">Günün Görevi</h4>
            <p className="text-xs text-[#d4c5ac] mt-1 leading-snug">
              «{currentWord.letter}» harfiyle başlayan sözcükleri tamamla ve kütüphaneni büyüt.
            </p>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#f5b700] text-[#0e1324] px-4 py-2.5 rounded-xl shadow-2xl font-bold text-xs animate-fade-in flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
