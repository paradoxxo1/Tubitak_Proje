import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { Game, StudentWordStat, Word } from '../types';
import {
  getGames,
  getStudentWordStats,
  getWords,
  playWordPronunciation
} from '../services/firebase';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid
} from 'recharts';
import {
  Award,
  BookOpen,
  TrendingUp,
  Gamepad2,
  AlertTriangle,
  Search,
  CheckCircle2,
  Sparkles,
  Volume2,
  X
} from 'lucide-react';

interface ScoresPageProps {
  onInspectWord: (wordId: string) => void;
  onStartGame: () => void;
}

export const ScoresPage: React.FC<ScoresPageProps> = ({ onInspectWord, onStartGame }) => {
  const { student } = useAuth();
  const [games, setGames] = useState<Game[]>([]);
  const [stats, setStats] = useState<StudentWordStat[]>([]);
  const [words, setWords] = useState<Word[]>([]);
  const [inspectModalWord, setInspectModalWord] = useState<Word | null>(null);

  useEffect(() => {
    async function loadData() {
      if (!student) return;
      const [studentGames, studentStats, allWords] = await Promise.all([
        getGames(student.username),
        getStudentWordStats(student.username),
        getWords(),
      ]);
      setGames(studentGames);
      setStats(studentStats);
      setWords(allWords);
    }
    loadData();
  }, [student]);

  // Aggregate stats
  const totalGames = games.length;
  const bestScore = games.length > 0 ? Math.max(...games.map((g) => g.score || 0)) : 0;
  const learnedWordsCount = stats.filter((s) => s.correctCount >= 1).length;

  // Timeline scores for line chart (earliest to latest)
  const lineChartData = useMemo(() => {
    if (games.length === 0) {
      // Demo mock baseline if no games played yet
      return [
        { name: '1. Oyun', score: 140 },
        { name: '2. Oyun', score: 180 },
        { name: '3. Oyun', score: 210 },
        { name: '4. Oyun', score: 240 },
      ];
    }
    const chronological = [...games].reverse();
    return chronological.map((g, index) => {
      const date = new Date(g.createdAt);
      const dayName = date.toLocaleDateString('tr-TR', { weekday: 'short' });
      return {
        name: `${index + 1}. Oyun (${dayName})`,
        score: g.score,
      };
    });
  }, [games]);

  // Pre-test vs Post-test comparison
  const preGame = games.find((g) => g.testType === 'pre');
  const postGame = games.find((g) => g.testType === 'post');

  const prePostData = useMemo(() => {
    if (!preGame && !postGame) return null;
    return [
      {
        name: 'Ön Test',
        dogru: preGame ? preGame.correct : 0,
        yanlis: preGame ? preGame.wrong : 0,
      },
      {
        name: 'Son Test',
        dogru: postGame ? postGame.correct : 0,
        yanlis: postGame ? postGame.wrong : 0,
      },
    ];
  }, [preGame, postGame]);

  // Top 10 most missed words
  const wordsMap = useMemo(() => {
    const map: Record<string, Word> = {};
    words.forEach((w) => {
      map[w.id] = w;
      map[w.word.toLowerCase()] = w;
    });
    return map;
  }, [words]);

  const topMissedWords = useMemo(() => {
    return [...stats]
      .filter((s) => s.wrongCount > 0 || s.passCount > 0)
      .sort((a, b) => b.wrongCount - a.wrongCount)
      .slice(0, 10)
      .map((s) => {
        const found = wordsMap[s.wordId];
        return {
          stat: s,
          word: found,
        };
      })
      .filter((item) => item.word !== undefined);
  }, [stats, wordsMap]);

  const studentName = student?.displayName || 'Ali Yılmaz';
  const studentGrade = student?.grade || '7';

  return (
    <div className="flex flex-col w-full pb-16 space-y-8">
      {/* Top Profile Reliquary Banner */}
      <section className="relative w-full rounded-2xl bg-[#1c1712]/92 border border-[#c59b4e]/30 backdrop-blur-xl p-6 md:p-8 shadow-xl overflow-hidden">
        <div className="absolute -right-20 -top-20 w-96 h-96 rounded-full bg-[#947137]/15 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-[#c59b4e]/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          {/* User Identification */}
          <div className="flex items-center gap-5">
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#947137] via-[#c59b4e] to-[#edd7a6] p-1 shadow-xl">
                <div className="w-full h-full rounded-full bg-[#1c1712] flex items-center justify-center font-serif text-2xl font-bold text-[#deb86d]">
                  {studentName.slice(0, 2).toUpperCase()}
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#c59b4e] text-[#1a140d] flex items-center justify-center shadow-md">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>

            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-3 py-0.5 rounded-full bg-[#292119] text-[#deb86d] text-xs font-bold uppercase tracking-wider border border-[#c59b4e]/30">
                  Ortaokul Türkçe Keşfi
                </span>
                <span className="px-3 py-0.5 rounded-full bg-[#14110e] text-[#deb86d] text-xs font-semibold border border-[#4a3c2e]">
                  12 Günlük Seri
                </span>
              </div>
              <h1 className="font-serif text-2xl md:text-3xl font-bold text-[#deb86d] tracking-tight">
                {studentName} <span className="text-sm font-normal text-[#bcaea0]">({studentGrade}-A)</span>
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-[#deb86d] font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#c59b4e]" />
                  Kademe VII: Sözcük Kâşifi
                </span>
                <span className="text-xs text-[#8c7b6c]">• Gelişim Raporu</span>
              </div>
            </div>
          </div>

          {/* Weekly Progress Meter */}
          <div className="w-full lg:w-auto min-w-[300px] rounded-2xl bg-[#14110e] border border-[#4a3c2e] p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[#d5c7b3]">Haftalık Keşif Hedefi</span>
              <span className="text-[#deb86d]">{learnedWordsCount} / 30 Kelime</span>
            </div>
            <div className="relative w-full h-3 rounded-full bg-[#241e17] overflow-hidden border border-[#3d3227]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#947137] to-[#deb86d] shadow-[0_0_12px_rgba(197,155,78,0.5)] transition-all duration-700"
                style={{ width: `${Math.min(100, (learnedWordsCount / 30) * 100)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#8c7b6c]">
              <span className="text-[#8fd49d] font-semibold">
                %{Math.min(100, Math.round((learnedWordsCount / 30) * 100))} Tamamlandı
              </span>
              <span>Bitime 2 gün kaldı</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Metric Reliquaries */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Toplam Oyun */}
        <div className="rounded-2xl bg-[#1c1712]/92 border border-[#4a3c2e] p-6 flex flex-col justify-between shadow-xl">
          <div className="flex items-start justify-between">
            <div className="w-12 h-12 rounded-xl bg-[#241e17] text-[#deb86d] flex items-center justify-center border border-[#4a3c2e]">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#243328] text-[#8fd49d] text-[11px] font-bold border border-[#8fd49d]/30">
              +4 bu hafta
            </span>
          </div>
          <div className="mt-4">
            <span className="text-xs font-bold text-[#bcaea0] uppercase tracking-wider block">
              Toplam Oyun
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-serif text-3xl font-bold text-[#f3ece0]">{totalGames}</span>
              <span className="text-xs text-[#bcaea0]">Pasaparola Turu</span>
            </div>
          </div>
          <div className="mt-4 pt-2 border-t border-[#3d3227] flex items-center justify-between text-xs text-[#8c7b6c]">
            <span>Tamamlanma Oranı</span>
            <span className="text-[#deb86d] font-bold">%92.8</span>
          </div>
        </div>

        {/* Card 2: En Yüksek Skor */}
        <div className="rounded-2xl bg-[#1c1712]/92 border border-[#c59b4e]/30 p-6 flex flex-col justify-between shadow-xl">
          <div className="flex items-start justify-between">
            <div className="w-12 h-12 rounded-xl bg-[#241e17] text-[#deb86d] flex items-center justify-center border border-[#c59b4e]/40 shadow-[0_0_16px_rgba(197,155,78,0.2)]">
              <Award className="w-6 h-6 text-[#c59b4e]" />
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#362716] text-[#deb86d] text-[11px] font-bold border border-[#c59b4e]/30">
              Sınıf 3.'sü
            </span>
          </div>
          <div className="mt-4">
            <span className="text-xs font-bold text-[#bcaea0] uppercase tracking-wider block">
              En Yüksek Skor
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-serif text-3xl font-bold text-[#deb86d]">{bestScore}</span>
              <span className="text-xs text-[#bcaea0]">Puan</span>
            </div>
          </div>
          <div className="mt-4 pt-2 border-t border-[#3d3227] flex items-center justify-between text-xs text-[#8c7b6c]">
            <span>Sınıf Ortalaması</span>
            <span className="text-[#f3ece0] font-bold">185 Puan</span>
          </div>
        </div>

        {/* Card 3: Öğrenilen Kelime */}
        <div className="rounded-2xl bg-[#1c1712]/92 border border-[#4a3c2e] p-6 flex flex-col justify-between shadow-xl">
          <div className="flex items-start justify-between">
            <div className="w-12 h-12 rounded-xl bg-[#241e17] text-[#8fd49d] flex items-center justify-center border border-[#8fd49d]/30">
              <BookOpen className="w-6 h-6 text-[#8fd49d]" />
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#241e17] text-[#deb86d] text-[11px] font-semibold border border-[#4a3c2e]">
              Arşiv Kasası
            </span>
          </div>
          <div className="mt-4">
            <span className="text-xs font-bold text-[#bcaea0] uppercase tracking-wider block">
              Öğrenilen Kelime
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-serif text-3xl font-bold text-[#8fd49d]">
                {learnedWordsCount}
              </span>
              <span className="text-xs text-[#bcaea0]">Hafızaya Alındı</span>
            </div>
          </div>
          <div className="mt-4 pt-2 border-t border-[#3d3227] flex items-center justify-between text-xs text-[#8c7b6c]">
            <span>Sözlük Dağarcığı</span>
            <span className="text-[#8fd49d] font-bold">Aktif Kullanımda</span>
          </div>
        </div>
      </section>

      {/* Interactive Analytics Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Zaman İçinde Skor Gelişimi (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl bg-[#1c1712]/92 border border-[#4a3c2e] p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
              <div>
                <span className="text-xs font-bold text-[#deb86d] uppercase tracking-widest block">
                  Gelişim Çizelgesi
                </span>
                <h2 className="font-serif text-xl font-bold text-[#deb86d]">
                  Zaman İçinde Skor Gelişimi
                </h2>
              </div>
              <div className="flex items-center gap-2 bg-[#14110e] px-3 py-1 rounded-lg text-xs text-[#bcaea0] border border-[#4a3c2e]">
                <span className="w-2 h-2 rounded-full bg-[#c59b4e]" />
                <span>Oyun Geçmişi</span>
              </div>
            </div>
            <p className="text-xs text-[#d5c7b3] mb-4">
              Pasaparola oturumlarında istikrarlı artış. Her oyun yeni bir sözcük zenginliği kazandırıyor.
            </p>
          </div>

          <div className="w-full h-64 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3d3227" />
                <XAxis dataKey="name" stroke="#8c7b6c" fontSize={11} />
                <YAxis stroke="#8c7b6c" fontSize={11} domain={[0, 'dataMax + 40']} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1c1712',
                    borderColor: '#c59b4e',
                    borderRadius: '12px',
                    color: '#f3ece0',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  name="Skor"
                  stroke="#c59b4e"
                  strokeWidth={3}
                  dot={{ fill: '#deb86d', stroke: '#1c1712', strokeWidth: 2, r: 5 }}
                  activeDot={{ r: 8, fill: '#8fd49d' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Ön Test vs Son Test Karşılaştırması (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl bg-[#1c1712]/92 border border-[#4a3c2e] p-6 shadow-xl flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-[#8fd49d] uppercase tracking-widest block">
              Öğrenme Kazanımı
            </span>
            <h2 className="font-serif text-xl font-bold text-[#deb86d]">Ön Test vs Son Test</h2>
            <p className="text-xs text-[#d5c7b3] mt-1">
              Dönem başındaki teşhis testi ile müze görevleri sonrası anlık doğruluk oranı.
            </p>
          </div>

          <div className="my-6">
            {prePostData ? (
              <div className="w-full h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={prePostData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#3d3227" />
                    <XAxis dataKey="name" stroke="#8c7b6c" fontSize={11} />
                    <YAxis stroke="#8c7b6c" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1c1712',
                        borderColor: '#c59b4e',
                        borderRadius: '12px',
                        color: '#f3ece0',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="dogru" name="Doğru Sayısı" fill="#3e6b48" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="yanlis" name="Yanlış Sayısı" fill="#8a3324" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-[#14110e] border border-[#4a3c2e] text-center my-4">
                <Sparkles className="w-8 h-8 text-[#deb86d] mx-auto mb-2" />
                <h4 className="font-serif text-base font-bold text-[#deb86d]">
                  Son Test Henüz Yapılmadı
                </h4>
                <p className="text-xs text-[#bcaea0] mt-1">
                  Öğretmeniniz 'Son Test' oturumu açtığında buradaki gelişim çubuğu aktifleşecektir.
                </p>
              </div>
            )}
          </div>

          <div className="rounded-xl bg-[#14110e] border border-[#4a3c2e] p-3.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#243328] text-[#8fd49d] flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-[#f3ece0]">Sözcük Gelişimi</span>
              <span className="text-[11px] text-[#bcaea0]">
                Kadim Türkçe kelime haznenizde önemli bir sıçrama kaydedildi.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Section: En Çok Yanlış Yaptığın Kelimeler */}
      <section className="rounded-2xl bg-[#1c1712]/92 border border-[#4a3c2e] p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-bold text-amber-500 uppercase tracking-widest">
                Özel Tekrar Listesi
              </span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#deb86d]">
              En Çok Yanlış Yaptığın Kelimeler
            </h2>
            <p className="text-xs text-[#d5c7b3] mt-1">
              Bu kelimeleri bir sonraki turda doğru cevaplayarak koleksiyonuna katabilir ve puanını katlayabilirsin.
            </p>
          </div>

          <button
            onClick={onStartGame}
            className="px-4 py-2.5 rounded-xl bg-[#241e17] hover:bg-[#32271d] text-[#deb86d] border border-[#c59b4e]/30 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer self-start md:self-auto"
          >
            <span>Alıştırma Oyunu Başlat</span>
            <Sparkles className="w-4 h-4 text-[#c59b4e]" />
          </button>
        </div>

        {/* Missed Words List */}
        {topMissedWords.length > 0 ? (
          <div className="flex flex-col gap-3">
            {topMissedWords.map(({ stat, word }) => (
              <div
                key={stat.wordId}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#14110e] border border-[#3d3227] hover:border-[#c59b4e]/40 transition-all"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-[#381d18] border border-[#b85340]/40 text-[#f4a99b] flex items-center justify-center font-serif text-lg font-bold shrink-0">
                    {word.letter}
                  </div>

                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-serif text-base font-bold text-[#deb86d] uppercase tracking-wide">
                        {word.word}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#381d18] text-[#f4a99b] text-[10px] font-bold border border-[#b85340]/40">
                        {stat.wrongCount} kez yanlış yapıldı
                      </span>
                    </div>
                    <p className="text-xs text-[#bcaea0] truncate mt-0.5 max-w-md">
                      {word.meaning}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => onInspectWord(word.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#241e17] hover:bg-[#c59b4e] hover:text-[#1a140d] text-[#deb86d] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border border-[#c59b4e]/30"
                  >
                    <span>Müzede İncele</span>
                    <Search className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-[#14110e] border border-[#8fd49d]/30 text-center text-[#8fd49d]">
            <CheckCircle2 className="w-10 h-10 mx-auto mb-2" />
            <h4 className="font-serif text-base font-bold">Harika Hafıza!</h4>
            <p className="text-xs text-[#bcaea0] mt-1">
              Henüz takıldığın veya yanlış yaptığın bir kelime bulunmuyor.
            </p>
          </div>
        )}
      </section>

      {/* Inspect Modal */}
      {inspectModalWord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-2xl bg-[#161b2c] border border-[#f5b700]/40 p-6 shadow-2xl text-[#dde1fa]">
            <button
              onClick={() => setInspectModalWord(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#24293b] flex items-center justify-center text-[#d4c5ac] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-[#f5b700] text-[#0e1324] font-serif text-2xl font-bold flex items-center justify-center">
                {inspectModalWord.letter}
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-[#ffd88a] uppercase">
                  {inspectModalWord.word}
                </h3>
                <span className="text-xs text-[#d4c5ac]">{inspectModalWord.origin}</span>
              </div>
            </div>

            <p className="text-xs text-[#dde1fa] leading-relaxed mb-4 bg-[#080d1e] p-3 rounded-xl border border-[#24293b]">
              "{inspectModalWord.meaning}"
            </p>

            <div className="flex items-center justify-between pt-2 border-t border-[#24293b]">
              <button
                onClick={() => playWordPronunciation(inspectModalWord.word, inspectModalWord.audioUrl)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#24293b] text-[#ffd88a] text-xs font-semibold"
              >
                <Volume2 className="w-4 h-4" />
                <span>Dinle</span>
              </button>

              <button
                onClick={() => {
                  onInspectWord(inspectModalWord.id);
                  setInspectModalWord(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#f5b700] text-[#0e1324] text-xs font-bold hover:bg-[#ffd88a]"
              >
                Kitap Sayfasını Aç
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
