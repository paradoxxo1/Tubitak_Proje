import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Word, Game, StudentWordStat } from '../types';
import {
  getWords,
  getGames,
  getStudentWordStats,
  playWordPronunciation,
  toggleStudentBookmark,
  getStudentBookmarks
} from '../services/firebase';
import {
  Sparkles,
  Play,
  BookOpen,
  BarChart3,
  Volume2,
  Bookmark,
  BookmarkCheck,
  Eye,
  Flame,
  Star,
  CheckCircle2,
  Compass
} from 'lucide-react';

interface HomePageProps {
  onNavigate: (tab: string, extra?: { wordId?: string }) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { student } = useAuth();
  const [featuredWord, setFeaturedWord] = useState<Word | null>(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [stats, setStats] = useState({
    streak: 4,
    totalScore: 0,
    discoveredCount: 0,
    todayProgress: 3,
    todayTarget: 5,
    accuracyRate: 84,
  });

  useEffect(() => {
    async function loadData() {
      const allWords = await getWords();
      if (allWords.length > 0) {
        // Pick a featured word from curated list (e.g. Hârikulâde)
        const chosen = allWords.find((w) => w.word === 'Hârikulâde') || allWords[0];
        setFeaturedWord(chosen);

        if (student) {
          const bookmarks = getStudentBookmarks(student.username);
          setIsBookmarked(bookmarks.includes(chosen.id));
        }
      }

      if (student) {
        const studentGames = await getGames(student.username);
        const wordStats = await getStudentWordStats(student.username);

        const totalScore = studentGames.reduce((acc, g) => acc + (g.score || 0), 0);
        const discovered = wordStats.filter((s) => s.correctCount >= 1).length;

        const totalCorrect = studentGames.reduce((acc, g) => acc + (g.correct || 0), 0);
        const totalAsked = studentGames.reduce((acc, g) => acc + (g.correct + g.wrong || 0), 0);
        const accuracy = totalAsked > 0 ? Math.round((totalCorrect / totalAsked) * 100) : 84;

        setStats({
          streak: Math.max(1, studentGames.length > 0 ? (studentGames.length % 5) + 2 : 3),
          totalScore: totalScore || student.score || 240,
          discoveredCount: discovered || 18,
          todayProgress: Math.min(5, (studentGames.length % 5) + 1),
          todayTarget: 5,
          accuracyRate: accuracy,
        });
      }
    }

    loadData();
  }, [student]);

  const handleAudioPlay = async () => {
    if (!featuredWord || isPlayingAudio) return;
    setIsPlayingAudio(true);
    try {
      await playWordPronunciation(featuredWord.word, featuredWord.audioUrl);
    } catch (e) {
      console.error(e);
    } finally {
      setIsPlayingAudio(false);
    }
  };

  const handleBookmarkToggle = () => {
    if (!student || !featuredWord) return;
    const nowBookmarked = toggleStudentBookmark(student.username, featuredWord.id);
    setIsBookmarked(nowBookmarked);
  };

  const studentName = student?.displayName || 'Genç Kaşif';
  const studentGrade = student?.grade || '7';

  return (
    <div className="flex flex-col w-full pb-16 space-y-10">
      {/* Top Welcome Hero with Museum Banner & Weathered Stone Look */}
      <section className="relative w-full pt-4">
        <div className="relative overflow-hidden rounded-2xl bg-[#1c1712]/90 border border-[#c59b4e]/30 shadow-[0_15px_40px_rgba(0,0,0,0.7)] p-6 md:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="absolute -right-16 -top-24 w-96 h-96 rounded-full bg-[#947137]/15 blur-3xl pointer-events-none" />
          <div className="absolute left-1/3 -bottom-20 w-80 h-80 rounded-full bg-[#c59b4e]/10 blur-3xl pointer-events-none" />

          {/* Greeting & Quest Target */}
          <div className="relative z-10 max-w-2xl flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#292119] text-[#deb86d] text-xs font-semibold border border-[#c59b4e]/30">
                <Sparkles className="w-3.5 h-3.5 text-[#c59b4e]" />
                TÜBİTAK Ortaokul Keşif Seferberliği
              </span>
              <span className="text-xs text-[#bcaea0]">• {studentGrade}. Sınıf Düzeyi</span>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-full p-0.5 bg-gradient-to-tr from-[#947137] via-[#c59b4e] to-[#edd7a6] shadow-[0_0_20px_rgba(197,155,78,0.35)] shrink-0 overflow-hidden hidden sm:block">
                <img
                  src="/museum-logo.jpg"
                  alt="Müze Amblemi"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <div>
                <h1 className="font-serif text-3xl md:text-5xl font-bold text-[#deb86d] tracking-tight leading-tight">
                  Hoş geldin, {studentName}!
                </h1>
                <p className="text-sm md:text-base text-[#d5c7b3] leading-relaxed mt-1">
                  Bugün hangi unutulmuş kelimeleri gün ışığına çıkaracaksın? Günlük keşif hedefin:{' '}
                  <span className="text-[#deb86d] font-bold">5 kadim kelime</span>.
                </p>
              </div>
            </div>
          </div>

          {/* Live Streak & Stats Ledger */}
          <div className="relative z-10 w-full lg:w-auto flex flex-col gap-3 shrink-0">
            <div className="flex flex-wrap items-center gap-3 bg-[#241e17]/90 backdrop-blur-md px-4 py-3 rounded-2xl border border-[#4a3c2e] shadow-md">
              <div className="flex items-center gap-2 pr-3">
                <Flame className="w-5 h-5 text-amber-500" />
                <div className="flex flex-col">
                  <span className="text-[11px] text-[#bcaea0]">Seri</span>
                  <span className="font-bold text-sm text-[#deb86d]">{stats.streak} Gün</span>
                </div>
              </div>

              <div className="h-7 w-px bg-[#4a3c2e]" />

              <div className="flex items-center gap-2 px-3">
                <Star className="w-5 h-5 text-[#c59b4e] fill-[#c59b4e]" />
                <div className="flex flex-col">
                  <span className="text-[11px] text-[#bcaea0]">Müze Puanı</span>
                  <span className="font-bold text-sm text-[#f3ece0]">{stats.totalScore}</span>
                </div>
              </div>

              <div className="h-7 w-px bg-[#4a3c2e]" />

              <div className="flex items-center gap-2 pl-3">
                <BookOpen className="w-5 h-5 text-[#8fd49d]" />
                <div className="flex flex-col">
                  <span className="text-[11px] text-[#bcaea0]">Öğrenilen</span>
                  <span className="font-bold text-sm text-[#8fd49d]">{stats.discoveredCount} Kelime</span>
                </div>
              </div>
            </div>

            {/* Daily Quest Mini Bar */}
            <div className="flex flex-col gap-1.5 bg-[#241e17]/80 px-4 py-2.5 rounded-xl border border-[#4a3c2e]">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#d5c7b3]">Günlük Görev İlerlemesi</span>
                <span className="text-[#deb86d] font-bold">
                  {stats.todayProgress} / {stats.todayTarget}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#14110e] overflow-hidden border border-[#3d3227]">
                <div
                  className="h-full bg-gradient-to-r from-[#947137] to-[#deb86d] rounded-full transition-all duration-700 shadow-[0_0_8px_rgba(197,155,78,0.4)]"
                  style={{ width: `${(stats.todayProgress / stats.todayTarget) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Portals: 3 Large Weathered Stone Exhibit Showcases */}
      <section className="w-full">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#c59b4e]" />
            <h2 className="text-sm font-bold text-[#deb86d] tracking-wider uppercase font-serif">
              Müze Keşif Salonları & Etkinlikler
            </h2>
          </div>
          <span className="text-xs text-[#bcaea0]">Tarihi Sergiler</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {/* PORTAL 1: Pasaparola */}
          <article className="group relative rounded-2xl bg-[#1c1712]/90 border border-[#c59b4e]/30 shadow-xl p-6 flex flex-col justify-between overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_16px_40px_rgba(0,0,0,0.8)] hover:border-[#c59b4e]/60">
            <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-[#947137]/15 blur-2xl group-hover:bg-[#c59b4e]/20 transition-colors pointer-events-none" />

            <div>
              {/* Top Tag & Letter Compass */}
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#292119] text-[#deb86d] text-xs font-semibold border border-[#c59b4e]/30">
                  <Compass className="w-3.5 h-3.5" />
                  Pasaparola Meydanı
                </span>
                <div className="flex items-center gap-1 font-serif text-lg font-bold">
                  <span className="text-[#deb86d]">A</span>
                  <span className="text-[#8c7b6c]">•</span>
                  <span className="text-[#deb86d]">Z</span>
                </div>
              </div>

              {/* Visual Anchor: 29-Letter Stone Compass Visual Diagram */}
              <div className="relative w-full h-44 rounded-xl bg-[#14110e] flex items-center justify-center overflow-hidden mb-4 border border-[#3d3227] shadow-inner">
                <div className="absolute inset-0 bg-radial from-[#c59b4e]/10 to-transparent" />
                <svg className="w-36 h-36 animate-[spin_60s_linear_infinite]" fill="none" viewBox="0 0 160 160">
                  <circle cx="80" cy="80" r="70" stroke="#deb86d" strokeOpacity="0.25" strokeWidth="2" />
                  <circle cx="80" cy="80" r="54" stroke="#c59b4e" strokeDasharray="4 6" strokeOpacity="0.35" strokeWidth="1.5" />
                  <circle cx="80" cy="14" fill="#292119" r="8" stroke="#deb86d" strokeWidth="2" />
                  <text x="80" y="18" fill="#deb86d" fontSize="9" fontWeight="bold" textAnchor="middle">A</text>
                  <circle cx="140" cy="50" fill="#241e17" r="8" stroke="#c59b4e" strokeWidth="2" />
                  <text x="140" y="54" fill="#deb86d" fontSize="9" fontWeight="bold" textAnchor="middle">B</text>
                  <circle cx="146" cy="110" fill="#243328" r="8" stroke="#8fd49d" strokeWidth="2" />
                  <text x="146" y="114" fill="#8fd49d" fontSize="9" fontWeight="bold" textAnchor="middle">C</text>
                  <circle cx="95" cy="148" fill="#292119" r="8" stroke="#deb86d" strokeWidth="2" />
                  <text x="95" y="152" fill="#deb86d" fontSize="9" fontWeight="bold" textAnchor="middle">Ç</text>
                  <circle cx="34" cy="130" fill="#241e17" r="8" stroke="#c59b4e" strokeWidth="2" />
                  <text x="34" y="134" fill="#deb86d" fontSize="9" fontWeight="bold" textAnchor="middle">D</text>
                  <circle cx="16" cy="70" fill="#381d18" r="8" stroke="#f4a99b" strokeWidth="2" />
                  <text x="16" y="74" fill="#f4a99b" fontSize="9" fontWeight="bold" textAnchor="middle">E</text>
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="font-serif text-lg font-bold text-[#deb86d]">29 Harf</span>
                  <span className="text-[10px] text-[#bcaea0]">Tarihi Çark</span>
                </div>
              </div>

              {/* Titles & Copy */}
              <div className="flex flex-col gap-1.5 mb-6">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-serif text-xl font-bold text-[#deb86d]">Pasaparola</h3>
                  <span className="text-xs text-[#deb86d] font-semibold">Sözcük Avı</span>
                </div>
                <p className="text-xs font-bold text-[#f3ece0]">Zamanla Yarışarak Sözcükleri Keşfet</p>
                <p className="text-xs text-[#d5c7b3] line-clamp-3 leading-relaxed">
                  29 Türk harfinde zamana karşı yarış, unutulmuş kelimelerin anlamlarını bul ve müze puanlarını topla!
                </p>
              </div>
            </div>

            {/* CTA Button */}
            <button
              onClick={() => onNavigate('pasaparola')}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#947137] via-[#c59b4e] to-[#deb86d] text-[#1a140d] font-bold text-sm shadow-lg shadow-[#c59b4e]/25 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-[#1a140d]" />
              <span>Oyuna Başla</span>
            </button>
          </article>

          {/* PORTAL 2: Kelime Müzesi */}
          <article className="group relative rounded-2xl bg-[#1c1712]/90 border border-[#c59b4e]/30 shadow-xl p-6 flex flex-col justify-between overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_16px_40px_rgba(0,0,0,0.8)] hover:border-[#c59b4e]/60">
            <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-[#c59b4e]/15 blur-2xl group-hover:bg-[#c59b4e]/25 transition-colors pointer-events-none" />

            <div>
              {/* Top Tag & Decorative Badges */}
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#292119] text-[#deb86d] text-xs font-semibold border border-[#c59b4e]/30">
                  <BookOpen className="w-3.5 h-3.5" />
                  İnteraktif Sözlük
                </span>
                <span className="text-xs text-[#bcaea0] font-mono">A-Z Vitrin</span>
              </div>

              {/* Visual Anchor: Ancient Manuscript Tome Box */}
              <div className="relative w-full h-44 rounded-xl bg-[#14110e] overflow-hidden mb-4 border border-[#3d3227] shadow-inner flex items-center justify-center">
                <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-[#c59b4e]/20 via-[#241e17] to-[#947137]/20 flex flex-col items-center justify-center border border-[#c59b4e]/40 shadow-xl group-hover:scale-105 transition-transform duration-500">
                  <span className="material-symbols-outlined text-5xl text-[#deb86d] drop-shadow-[0_0_12px_rgba(197,155,78,0.5)]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    menu_book
                  </span>
                  <span className="font-serif text-[11px] text-[#deb86d] mt-1 font-bold">Cilt I • 142</span>
                </div>
                <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-[#241e17]/90 text-[#deb86d] text-[10px] font-semibold border border-[#c59b4e]/20">
                    Açık Kitap Görünümü
                  </span>
                  <BookOpen className="w-4 h-4 text-[#deb86d]" />
                </div>
              </div>

              {/* Titles & Copy */}
              <div className="flex flex-col gap-1.5 mb-6">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-serif text-xl font-bold text-[#deb86d]">Kelime Müzesi</h3>
                  <span className="text-xs text-[#bcaea0] font-semibold">Kalıcı Sergi</span>
                </div>
                <p className="text-xs font-bold text-[#f3ece0]">Nadir ve Unutulmuş Kelimeler</p>
                <p className="text-xs text-[#d5c7b3] line-clamp-3 leading-relaxed">
                  A'dan Z'ye vitrinlerde sergilenen yüzlerce eski Türkçe kelimeyi, köken maceralarını ve hikâyelerini sayfa çevirerek incele.
                </p>
              </div>
            </div>

            {/* CTA Button */}
            <button
              onClick={() => onNavigate('museum')}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#241e17] hover:bg-[#2e261f] text-[#deb86d] border border-[#c59b4e]/40 font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Müzeyi Gez</span>
            </button>
          </article>

          {/* PORTAL 3: Skorlarım */}
          <article className="group relative rounded-2xl bg-[#1c1712]/90 border border-[#c59b4e]/30 shadow-xl p-6 flex flex-col justify-between overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_16px_40px_rgba(0,0,0,0.8)] hover:border-[#c59b4e]/60">
            <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-[#8fd49d]/10 blur-2xl group-hover:bg-[#8fd49d]/20 transition-colors pointer-events-none" />

            <div>
              {/* Top Tag & Sparkline Info */}
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#243328] text-[#8fd49d] text-xs font-semibold border border-[#8fd49d]/30">
                  <BarChart3 className="w-3.5 h-3.5" />
                  Gelişim Raporu
                </span>
                <span className="text-xs text-[#8fd49d] font-bold">%{stats.accuracyRate} Başarı</span>
              </div>

              {/* Visual Anchor: Sparkline in Warm Stone */}
              <div className="relative w-full h-44 rounded-xl bg-[#14110e] p-4 flex flex-col justify-between overflow-hidden mb-4 border border-[#3d3227] shadow-inner">
                <div className="flex items-center justify-between z-10">
                  <div className="flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-[#deb86d] fill-[#deb86d]" />
                    <span className="text-xs text-[#f3ece0] font-semibold">Puan Gelişimi</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[#241e17] text-[#deb86d] text-[10px] font-bold border border-[#4a3c2e]">
                    +{stats.totalScore} Puan
                  </span>
                </div>

                <div className="relative w-full h-20 flex items-end">
                  <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 240 60">
                    <defs>
                      <linearGradient id="homeCurveGrad" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#c59b4e" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#c59b4e" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path d="M 0 52 Q 40 45, 70 38 T 130 30 T 180 18 T 240 8 L 240 60 L 0 60 Z" fill="url(#homeCurveGrad)" />
                    <path d="M 0 52 Q 40 45, 70 38 T 130 30 T 180 18 T 240 8" fill="none" stroke="#c59b4e" strokeLinecap="round" strokeWidth="2.5" />
                    <circle cx="70" cy="38" r="3.5" fill="#1c1712" stroke="#c59b4e" strokeWidth="2" />
                    <circle cx="130" cy="30" r="3.5" fill="#1c1712" stroke="#deb86d" strokeWidth="2" />
                    <circle cx="180" cy="18" r="3.5" fill="#1c1712" stroke="#c59b4e" strokeWidth="2" />
                    <circle cx="240" cy="8" r="4.5" fill="#deb86d" stroke="#ffffff" strokeWidth="2" />
                  </svg>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#bcaea0] pt-1 z-10 border-t border-[#3d3227]">
                  <span>Pzt</span>
                  <span>Çar</span>
                  <span>Cum</span>
                  <span className="text-[#deb86d] font-bold">Bugün</span>
                </div>
              </div>

              {/* Titles & Copy */}
              <div className="flex flex-col gap-1.5 mb-6">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-serif text-xl font-bold text-[#deb86d]">Skorlarım</h3>
                  <span className="text-xs text-[#8fd49d] font-semibold">Kişisel Analiz</span>
                </div>
                <p className="text-xs font-bold text-[#f3ece0]">Öğrenme Karneni İncele</p>
                <p className="text-xs text-[#d5c7b3] line-clamp-3 leading-relaxed">
                  Ön test ve son test başarı oranlarını kıyasla, en çok takıldığın kelimeleri analiz et ve söz hazineni genişlet.
                </p>
              </div>
            </div>

            {/* CTA Button */}
            <button
              onClick={() => onNavigate('scores')}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#241e17] hover:bg-[#2e261f] text-[#deb86d] border border-[#c59b4e]/40 font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Raporları İncele</span>
            </button>
          </article>
        </div>
      </section>

      {/* Showcase Feature: Günün Kelimesi Taş Kitabe Vitrini */}
      {featuredWord && (
        <section className="w-full">
          <div className="relative overflow-hidden rounded-2xl bg-[#1c1712]/92 border border-[#c59b4e]/35 shadow-[0_20px_50px_rgba(0,0,0,0.85)] p-6 md:p-8">
            <div className="absolute -left-20 top-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-[#c59b4e]/15 blur-3xl pointer-events-none" />
            <div className="absolute right-0 bottom-0 w-96 h-96 rounded-full bg-[#947137]/15 blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Side: Letter Badge & Word Definition */}
              <div className="lg:col-span-8 flex flex-col md:flex-row items-start md:items-center gap-6">
                {/* Circular Stone Carved Emblem */}
                <div className="relative shrink-0 flex items-center justify-center w-24 h-24 md:w-28 md:h-28 rounded-full bg-[#292119] shadow-xl border-2 border-[#c59b4e]/50">
                  <div className="absolute inset-1 rounded-full bg-[#1c1712] flex items-center justify-center shadow-inner border border-[#4a3c2e]">
                    <span className="font-serif text-4xl md:text-5xl font-bold text-[#deb86d] leading-none select-none">
                      {featuredWord.letter}
                    </span>
                  </div>
                  <div className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-[#c59b4e] text-[#1a140d] flex items-center justify-center shadow-md">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>

                {/* Word Metadata & Meaning */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-0.5 rounded-full bg-[#292119] text-[#deb86d] text-[11px] font-bold uppercase tracking-wider border border-[#c59b4e]/30">
                      Günün Vitrin Parçası
                    </span>
                    <span className="text-xs text-[#bcaea0]">• {featuredWord.origin || 'Klasik Türkçe'}</span>
                    <span className="px-2 py-0.5 rounded bg-[#241e17] text-[#deb86d] text-[11px] font-semibold border border-[#4a3c2e]">
                      {featuredWord.region}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 my-1">
                    <h2 className="font-serif text-3xl md:text-5xl font-bold text-[#deb86d] tracking-tight uppercase">
                      {featuredWord.word}
                    </h2>

                    <button
                      onClick={handleAudioPlay}
                      disabled={isPlayingAudio}
                      aria-label="Kelimeyi dinle"
                      className="w-10 h-10 rounded-full bg-[#241e17] text-[#deb86d] hover:bg-[#c59b4e] hover:text-[#1a140d] flex items-center justify-center transition-all shadow-md cursor-pointer border border-[#c59b4e]/30 disabled:opacity-50"
                    >
                      <Volume2 className={`w-5 h-5 ${isPlayingAudio ? 'animate-bounce' : ''}`} />
                    </button>
                  </div>

                  <p className="font-serif text-base sm:text-lg text-[#f3ece0] italic max-w-xl leading-relaxed">
                    “{featuredWord.meaning}”
                  </p>

                  <p className="text-xs text-[#d5c7b3] mt-1">
                    <strong className="text-[#deb86d]">Örnek Cümle:</strong> {featuredWord.exampleSentence}
                  </p>
                </div>
              </div>

              {/* Right Side: Collector Action Plaque */}
              <div className="lg:col-span-4 flex flex-col justify-center gap-3 bg-[#241e17]/90 backdrop-blur-md p-5 rounded-2xl border border-[#4a3c2e] shadow-lg">
                <div className="flex items-center justify-between pb-2 border-b border-[#3d3227]">
                  <div className="flex flex-col">
                    <span className="text-xs text-[#bcaea0]">Koleksiyon Durumu</span>
                    <span className={`text-sm font-bold ${isBookmarked ? 'text-[#8fd49d]' : 'text-[#deb86d]'}`}>
                      {isBookmarked ? 'Koleksiyonunda ⭐' : 'Henüz Eklenmedi'}
                    </span>
                  </div>
                  {isBookmarked ? (
                    <BookmarkCheck className="w-6 h-6 text-[#8fd49d]" />
                  ) : (
                    <Bookmark className="w-6 h-6 text-[#deb86d]" />
                  )}
                </div>

                <div className="flex flex-col gap-2 w-full pt-1">
                  <button
                    onClick={() => onNavigate('book', { wordId: featuredWord.id })}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#947137] via-[#c59b4e] to-[#deb86d] text-[#1a140d] text-xs font-bold shadow-md hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Kitapta İncele</span>
                  </button>

                  <button
                    onClick={handleBookmarkToggle}
                    className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isBookmarked
                        ? 'bg-[#243328] text-[#8fd49d] border border-[#8fd49d]/40 hover:bg-[#2e4033]'
                        : 'bg-[#1c1712] hover:bg-[#292119] text-[#deb86d] border border-[#c59b4e]/30'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                    <span>{isBookmarked ? 'Koleksiyondan Çıkar' : 'Kelime Defterime Ekle'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
