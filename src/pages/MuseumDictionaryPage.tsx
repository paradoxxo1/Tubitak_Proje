import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { Word, TURKISH_ALPHABET, TurkishLetter, StudentWordStat } from '../types';
import {
  getWords,
  getStudentWordStats,
  playWordPronunciation,
  toggleStudentBookmark,
  getStudentBookmarks
} from '../services/firebase';
import {
  Search,
  BookOpen,
  Volume2,
  Bookmark,
  BookmarkCheck,
  ArrowRight,
  Sparkles,
  SlidersHorizontal,
  Compass,
  Hourglass,
  Layers,
  RefreshCw,
  FileText
} from 'lucide-react';

interface MuseumDictionaryPageProps {
  onOpenBookView: (wordId?: string) => void;
  initialSelectedWordId?: string;
}

export const MuseumDictionaryPage: React.FC<MuseumDictionaryPageProps> = ({
  onOpenBookView,
}) => {
  const { student } = useAuth();
  const [words, setWords] = useState<Word[]>([]);
  const [studentStats, setStudentStats] = useState<StudentWordStat[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLetter, setSelectedLetter] = useState<TurkishLetter | 'ALL'>('ALL');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [playingWordId, setPlayingWordId] = useState<string | null>(null);

  useEffect(() => {
    getWords().then((all) => {
      // If words are not exact 100 or from old cache, trigger fresh reload with getWords(true)
      if (
        all.length !== 100 ||
        !all.some((w) => w.word === 'Babayani') ||
        !all.some((w) => w.word === 'Hârikulâde') ||
        !all.some((w) => w.word === 'Hemhâl') ||
        all.some((w) => w.word === 'Berceste')
      ) {
        getWords(true).then((fresh) => {
          const sorted = [...fresh].sort((a, b) => a.word.localeCompare(b.word, 'tr'));
          setWords(sorted);
        });
      } else {
        const sorted = [...all].sort((a, b) => a.word.localeCompare(b.word, 'tr'));
        setWords(sorted);
      }
    });

    if (student) {
      getStudentWordStats(student.username).then(setStudentStats);
      setBookmarks(getStudentBookmarks(student.username));
    }
  }, [student]);

  // Words that this student needs to reinforce: wrongCount > correctCount or wrongCount >= 1
  const wordsToReinforce = useMemo(() => {
    if (!student || studentStats.length === 0) return [];
    const missedWordIds = studentStats
      .filter((s) => s.wrongCount > s.correctCount || (s.wrongCount >= 1 && s.correctCount === 0))
      .map((s) => s.wordId);

    return words.filter((w) => missedWordIds.includes(w.id)).slice(0, 3);
  }, [student, studentStats, words]);

  // Filtered words for showcase grid
  const filteredWords = useMemo(() => {
    return words.filter((w) => {
      // Letter filter
      if (selectedLetter !== 'ALL' && w.letter !== selectedLetter) {
        return false;
      }
      // Word Type filter
      if (selectedType !== 'all') {
        const typeNormalized = (w.wordType || w.origin || '').toLowerCase();
        if (!typeNormalized.includes(selectedType.toLowerCase())) {
          return false;
        }
      }
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesWord = w.word.toLowerCase().includes(query);
        const matchesMeaning = w.meaning.toLowerCase().includes(query);
        const matchesRegion = (w.region || '').toLowerCase().includes(query);
        if (!matchesWord && !matchesMeaning && !matchesRegion) {
          return false;
        }
      }
      return true;
    });
  }, [words, selectedLetter, selectedType, searchQuery]);

  const handleAudioPlay = async (word: Word) => {
    if (playingWordId) return;
    setPlayingWordId(word.id);
    try {
      await playWordPronunciation(word.word, word.audioUrl);
    } catch (e) {
      console.error(e);
    } finally {
      setPlayingWordId(null);
    }
  };

  const handleToggleBookmark = (wordId: string) => {
    if (!student) return;
    const nowBookmarked = toggleStudentBookmark(student.username, wordId);
    setBookmarks((prev) =>
      nowBookmarked ? [...prev, wordId] : prev.filter((id) => id !== wordId)
    );
  };

  // Letter color helper in warm antique mineral tones
  const getBadgeBg = (letter: string) => {
    const code = letter.charCodeAt(0) % 5;
    if (code === 0) return 'bg-[#3e6b48]/30 text-[#8fd49d] border-[#5f9a6c]/40';
    if (code === 1) return 'bg-[#c59b4e]/30 text-[#deb86d] border-[#c59b4e]/40';
    if (code === 2) return 'bg-[#947137]/30 text-[#f3ece0] border-[#947137]/40';
    if (code === 3) return 'bg-[#8a3324]/30 text-[#f4a99b] border-[#b85340]/40';
    return 'bg-[#b3792b]/30 text-[#fcd385] border-[#e0a653]/40';
  };

  return (
    <div className="flex flex-col w-full pb-16 space-y-8">
      {/* Hero Header & Search Sanctuary (Matching Image 13 & 14) */}
      <section className="w-full pt-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="flex flex-col gap-1 max-w-2xl">
            <div className="flex items-center gap-1.5 text-[#deb86d] text-xs font-bold uppercase tracking-widest">
              <BookOpen className="w-4 h-4 text-[#c59b4e]" />
              <span>Büyük Lûgat ve Tarih Koleksiyonu</span>
            </div>
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-[#deb86d] tracking-tight">
              Nadir Sözcükler Vitrini
            </h1>
            <p className="text-xs sm:text-sm text-[#d5c7b3] leading-relaxed">
              Yüzyıllar öncesinden günümüze süzülen, unutulmaya yüz tutmuş kadim Türkçe sözcükleri cam fanuslar ardında keşfet.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto bg-[#1c1712] border border-[#c59b4e]/30 px-4 py-2.5 rounded-2xl shadow-md">
            <Sparkles className="w-5 h-5 text-[#c59b4e]" />
            <div className="flex flex-col">
              <span className="text-[10px] text-[#bcaea0] uppercase">Koleksiyon Durumu</span>
              <span className="font-serif text-base font-bold text-[#deb86d]">
                {words.length} Nadir Sözcük
              </span>
            </div>
            <button
              onClick={() => {
                getWords(true).then((all) => {
                  const sorted = [...all].sort((a, b) => a.word.localeCompare(b.word, 'tr'));
                  setWords(sorted);
                });
              }}
              title="59 Kelime + Fikriyat Listesini Yeniden Yükle"
              className="ml-2 px-2.5 py-1 rounded-lg bg-[#241e17] hover:bg-[#c59b4e] hover:text-[#1a140d] text-[#deb86d] text-[11px] font-bold border border-[#c59b4e]/30 transition-all cursor-pointer flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Yenile</span>
            </button>
            <a
              href="/pasaparola_sorulari_20.md"
              download="pasaparola_sorulari_20.md"
              title="20 Pasaparola Sorusunu .md Dosyası Olarak İndir"
              className="px-2.5 py-1 rounded-lg bg-[#241e17] hover:bg-[#c59b4e]/20 text-[#deb86d] text-[11px] font-bold border border-[#c59b4e]/30 transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              <FileText className="w-3 h-3 text-[#c59b4e]" />
              <span>20 Soru (.md)</span>
            </a>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-[#1c1712]/92 border border-[#4a3c2e] backdrop-blur-xl p-4 rounded-2xl shadow-xl flex flex-col lg:flex-row items-center gap-4">
          {/* Search Bar */}
          <div className="relative flex-1 w-full flex items-center bg-[#14110e] rounded-xl px-4 py-2.5 border border-[#4a3c2e] focus-within:border-[#c59b4e] transition-all">
            <Search className="w-5 h-5 text-[#c59b4e] mr-3 shrink-0" />
            <input
              type="text"
              id="searchInput"
              placeholder="Kelime ara... (ör. Hârikulâde, Babayani, Çul Çürüten, Fevkalâde, Mahşer Midillisi, Vuslat)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-[#f3ece0] text-xs sm:text-sm placeholder:text-[#8c7b6c] outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-[#8c7b6c] hover:text-white px-2 py-0.5 rounded bg-[#241e17]"
              >
                ESC
              </button>
            )}
          </div>

          {/* Quick Filter Dropdowns */}
          <div className="flex items-center gap-3 w-full lg:w-auto">
            <div className="relative w-1/2 lg:w-48">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full appearance-none bg-[#241e17] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#f3ece0] border border-[#4a3c2e] focus:border-[#c59b4e] cursor-pointer pr-8 outline-none"
              >
                <option value="all">Kelime Türü: Tümü</option>
                <option value="isim">İsim (Ad)</option>
                <option value="sıfat">Sıfat (Ön Ad)</option>
                <option value="zarf">Zarf (Belirteç)</option>
                <option value="fiil">Fiil (Eylem)</option>
                <option value="bağlaç">Bağlaç</option>
                <option value="ünlem">Ünlem</option>
              </select>
              <SlidersHorizontal className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#c59b4e] w-4 h-4" />
            </div>

            {/* Quick Open Book View Button */}
            <button
              onClick={() => onOpenBookView()}
              className="w-1/2 lg:w-auto flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#c59b4e] text-[#1a140d] font-bold text-xs shadow-md hover:bg-[#deb86d] transition-all cursor-pointer shrink-0"
            >
              <BookOpen className="w-4 h-4" />
              <span>Kitap Görünümü</span>
            </button>
          </div>
        </div>

        {/* 29-Letter Antique Alphabet Ribbon */}
        <div className="mt-4 pt-1">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs text-[#bcaea0] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#c59b4e]" />
              Alfabetik Fihrist (Seçili Harf:{' '}
              <strong className="text-[#deb86d] font-bold">
                {selectedLetter === 'ALL' ? 'Tümü' : selectedLetter}
              </strong>
              )
            </span>
            {selectedLetter !== 'ALL' && (
              <button
                onClick={() => setSelectedLetter('ALL')}
                className="text-xs text-[#deb86d] hover:underline cursor-pointer"
              >
                Tüm Harfleri Göster
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none py-1 px-1">
            <button
              onClick={() => setSelectedLetter('ALL')}
              className={`shrink-0 h-9 px-3 rounded-xl font-serif text-xs font-bold transition-all cursor-pointer ${
                selectedLetter === 'ALL'
                  ? 'bg-[#c59b4e] text-[#1a140d] shadow-[0_0_16px_rgba(197,155,78,0.4)]'
                  : 'bg-[#1c1712] text-[#d5c7b3] hover:text-[#deb86d] hover:bg-[#241e17] border border-[#4a3c2e]'
              }`}
            >
              Tümü
            </button>
            {TURKISH_ALPHABET.map((letter) => {
              const isSelected = selectedLetter === letter;
              return (
                <button
                  key={letter}
                  onClick={() => setSelectedLetter(letter)}
                  className={`shrink-0 w-8 sm:w-9 h-9 rounded-xl font-serif text-xs sm:text-sm font-bold flex items-center justify-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#c59b4e] text-[#1a140d] shadow-[0_0_16px_rgba(197,155,78,0.5)] scale-110 ring-2 ring-[#deb86d]'
                      : 'bg-[#1c1712] text-[#d5c7b3] hover:text-[#deb86d] hover:bg-[#241e17] border border-[#4a3c2e]'
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ÖNE ÇIKAN VİTRİN: Bilmediğin ve Pas Geçtiğin Kelimeler */}
      {wordsToReinforce.length > 0 && (
        <section className="w-full">
          <div className="relative bg-[#1c1712]/92 border border-[#c59b4e]/30 rounded-2xl p-6 shadow-2xl overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#947137] via-[#c59b4e] to-[#deb86d]" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#241e17] flex items-center justify-center text-[#deb86d] border border-[#c59b4e]/40">
                  <Hourglass className="w-5 h-5 text-[#c59b4e]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#381d18] text-[#f4a99b] border border-[#b85340]/40 text-[10px] font-bold">
                      Kişiselleştirilmiş Raf
                    </span>
                    <span className="text-xs text-[#bcaea0]">Son Pasaparola Oyunu</span>
                  </div>
                  <h2 className="font-serif text-lg font-bold text-[#deb86d]">
                    Bilmediğin ve Pas Geçtiğin Kelimeler
                  </h2>
                </div>
              </div>

              <div className="text-xs text-[#deb86d] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#c59b4e] animate-ping" />
                <span>{wordsToReinforce.length} kelime pekiştirme bekliyor</span>
              </div>
            </div>

            {/* Missed Words Shelf Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {wordsToReinforce.map((w) => (
                <div
                  key={w.id}
                  className="bg-[#241e17] border border-[#4a3c2e] hover:border-[#c59b4e]/50 rounded-xl p-4 flex flex-col justify-between hover:bg-[#2e261f] transition-all shadow-md group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#362716] text-[#deb86d] border border-[#c59b4e]/30 text-[10px] font-bold">
                        Pekiştirme Bekliyor
                      </span>
                      <span className="text-[11px] text-[#f4a99b]">Yanlış / Pas</span>
                    </div>

                    <div className="mb-3">
                      <div className="flex items-baseline gap-2 mb-1">
                        <h3 className="font-serif text-lg font-bold text-[#deb86d] uppercase">
                          {w.word}
                        </h3>
                        <span className="text-[11px] text-[#bcaea0] italic">{w.wordType || 'Sözcük'}</span>
                      </div>
                      <p className="text-xs text-[#d5c7b3] line-clamp-2 leading-relaxed">
                        {w.meaning}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#3d3227]">
                    <button
                      onClick={() => onOpenBookView(w.id)}
                      className="flex items-center gap-1 text-xs font-bold text-[#deb86d] hover:text-white transition-colors group-hover:translate-x-1 duration-200 cursor-pointer"
                    >
                      <span>Hemen Pekiştir</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[10px] text-[#bcaea0] bg-[#14110e] px-2 py-0.5 rounded border border-[#3d3227]">
                      +25 Puan
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* MUSEUM SHOWCASE GRID (Müze Vitrini) */}
      <section className="w-full">
        <div className="flex items-end justify-between mb-6">
          <div className="flex flex-col">
            <span className="text-[#deb86d] text-xs font-bold uppercase tracking-wider">
              Küratör Seçkisi
            </span>
            <h2 className="font-serif text-2xl font-bold text-[#deb86d]">Müze Vitrini</h2>
          </div>
          <span className="text-xs text-[#bcaea0]">
            Gösterilen: {filteredWords.length} Kelime
          </span>
        </div>

        {filteredWords.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWords.map((word) => {
              const bookmarked = bookmarks.includes(word.id);
              const isPlaying = playingWordId === word.id;

              return (
                <article
                  key={word.id}
                  className="relative group rounded-2xl bg-[#1c1712]/92 border border-[#4a3c2e] hover:border-[#c59b4e]/60 backdrop-blur-md p-5 flex flex-col justify-between shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(0,0,0,0.8)] overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-[#c59b4e]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                  <div>
                    {/* Top Row: Letter Badge & Audio */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-11 h-11 rounded-full flex items-center justify-center font-serif text-lg font-bold border shadow-sm ${getBadgeBg(
                            word.letter
                          )}`}
                        >
                          {word.letter}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-[#deb86d] uppercase tracking-wider truncate max-w-[150px]">
                            {word.origin || 'Klasik Türkçe'}
                          </span>
                          <span className="text-[11px] text-[#bcaea0]">{word.region}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleAudioPlay(word)}
                        disabled={isPlaying}
                        className="w-9 h-9 rounded-full bg-[#241e17] hover:bg-[#c59b4e] hover:text-[#1a140d] text-[#deb86d] flex items-center justify-center transition-all cursor-pointer border border-[#c59b4e]/30 disabled:opacity-50"
                        title="Telaffuzu Dinle"
                      >
                        <Volume2 className={`w-4 h-4 ${isPlaying ? 'animate-bounce' : ''}`} />
                      </button>
                    </div>

                    {/* Word Title & Meaning */}
                    <div className="mb-4">
                      <h3 className="font-serif text-2xl font-bold text-[#deb86d] tracking-wide mb-1 uppercase">
                        {word.word}
                      </h3>
                      <p className="text-xs text-[#d5c7b3] leading-relaxed line-clamp-3">
                        {word.meaning}
                      </p>
                    </div>

                    {/* Museum Tag Plaque */}
                    <div className="bg-[#14110e] border border-[#3d3227] rounded-xl p-3 mb-4 flex items-center gap-2.5">
                      <Layers className="w-4 h-4 text-[#c59b4e] shrink-0" />
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs text-[#f3ece0] truncate font-medium">
                          {word.regionalUsage || 'Geleneksel Kullanım Kaydı'}
                        </span>
                        <span className="text-[10px] text-[#8c7b6c] truncate">
                          TDK Tarihsel Sözlük Arşivi
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="pt-2 border-t border-[#3d3227] flex items-center justify-between">
                    <button
                      onClick={() => onOpenBookView(word.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#deb86d] hover:text-[#f7f2e4] transition-colors cursor-pointer group-hover:translate-x-1"
                    >
                      <span>Kitapta İncele</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleToggleBookmark(word.id)}
                      className="p-2 rounded-lg text-[#8c7b6c] hover:text-[#deb86d] hover:bg-[#241e17] transition-colors cursor-pointer"
                      title={bookmarked ? 'Koleksiyondan Çıkar' : 'Koleksiyona Ekle'}
                    >
                      {bookmarked ? (
                        <BookmarkCheck className="w-4 h-4 text-[#8fd49d]" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="p-12 rounded-2xl bg-[#161b2c]/85 border border-[#24293b] text-center">
            <BookOpen className="w-12 h-12 text-[#9c8f78] mx-auto mb-3" />
            <h3 className="font-serif text-lg font-bold text-[#ffd88a]">
              Aramanıza Uygun Kelime Bulunamadı
            </h3>
            <p className="text-xs text-[#d4c5ac] mt-1 max-w-sm mx-auto">
              Farklı bir harf seçmeyi veya arama filtrenizi sıfırlamayı deneyebilirsiniz.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedLetter('ALL');
                setSelectedType('all');
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-[#f5b700] text-[#0e1324] text-xs font-bold hover:bg-[#ffd88a] transition-all cursor-pointer"
            >
              Filtreleri Sıfırla
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
