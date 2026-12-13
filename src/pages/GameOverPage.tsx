import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Game, Word } from '../types';
import { getWords } from '../services/firebase';
import {
  RotateCcw,
  BookOpen,
  Home,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Award,
  Timer,
  Search,
  Sparkles,
  MessageSquare
} from 'lucide-react';

interface GameOverPageProps {
  game: Game;
  onPlayAgain: () => void;
  onGoToMuseum: (wordId?: string) => void;
  onGoHome: () => void;
}

export const GameOverPage: React.FC<GameOverPageProps> = ({
  game,
  onPlayAgain,
  onGoToMuseum,
  onGoHome,
}) => {
  const [allWordsMap, setAllWordsMap] = useState<Record<string, Word>>({});

  useEffect(() => {
    // Fire festive celebration confetti!
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#c59b4e', '#deb86d', '#8fd49d', '#edd7a6'],
      });
    } catch {
      // Ignore if canvas is unavailable
    }

    // Load words to get full definitions for review
    getWords().then((words) => {
      const map: Record<string, Word> = {};
      words.forEach((w) => {
        map[w.id] = w;
        map[w.word.toLowerCase()] = w;
      });
      setAllWordsMap(map);
    });
  }, []);

  // Filter wrong & passed words for review list
  const missedAnswers = game.answers.filter(
    (a) => a.result === 'wrong' || a.result === 'pass'
  );

  const totalAnswered = game.correct + game.wrong;
  const accuracyPercentage = totalAnswered > 0
    ? Math.round((game.correct / (game.correct + game.wrong + game.pass)) * 100)
    : 0;

  const minutes = Math.floor(game.durationSec / 60);
  const seconds = game.durationSec % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const bonusPoints = game.correct >= 15 ? 50 : 0;
  const displayScore = game.score + bonusPoints;

  return (
    <div className="flex flex-col w-full pb-16 items-center">
      {/* Background Atmosphere */}
      <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-[600px] h-[340px] bg-[#c59b4e]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-20 left-1/3 -translate-x-1/2 w-72 h-72 bg-[#947137]/15 rounded-full blur-2xl pointer-events-none" />

      {/* Celebration Header */}
      <div className="relative z-10 text-center max-w-2xl px-4 pt-4 mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#241e17] border border-[#c59b4e]/30 text-[#deb86d] backdrop-blur-md shadow-md mb-3">
          <Sparkles className="w-4 h-4 text-[#c59b4e]" />
          <span className="text-xs font-bold uppercase tracking-wider">
            {game.testType === 'pre'
              ? 'Ön Test Tamamlandı'
              : game.testType === 'post'
              ? 'Son Test Tamamlandı'
              : 'Keşif Turu Tamamlandı'}
          </span>
          <Sparkles className="w-4 h-4 text-[#c59b4e]" />
        </div>

        <h1 className="font-serif text-3xl md:text-4xl font-bold text-[#deb86d] tracking-tight mb-2 drop-shadow-sm">
          Tebrikler {game.studentName}! Müze Turunu Tamamladın 🎉
        </h1>
        <p className="text-xs sm:text-sm text-[#d5c7b3] max-w-xl mx-auto leading-relaxed">
          Zamanın taş kitabelerinden 29 kadim kelimenin izini sürdün. Zihnindeki antik hazine bir kat daha zenginleşti!
        </p>
      </div>

      {/* Central Gold Score Hero Reliquary */}
      <div className="relative z-10 w-full max-w-4xl bg-[#1c1712]/92 border border-[#c59b4e]/35 backdrop-blur-xl rounded-2xl p-6 md:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.8)] mb-10 overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#c59b4e] to-transparent opacity-80" />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Big Hero Score Plaque with Official Museum Medallion */}
          <div className="md:col-span-5 flex flex-col items-center justify-center p-6 bg-[#241e17] rounded-2xl border border-[#4a3c2e] text-center relative overflow-hidden shadow-md">
            <div className="absolute -right-10 -bottom-10 w-36 h-36 bg-[#c59b4e]/10 rounded-full blur-xl pointer-events-none" />

            <div className="w-20 h-20 rounded-full p-1 bg-gradient-to-tr from-[#947137] via-[#c59b4e] to-[#edd7a6] shadow-[0_0_20px_rgba(197,155,78,0.3)] mb-3 shrink-0 overflow-hidden">
              <img
                src="/museum-logo.jpg"
                alt="Müze Amblemi"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-full"
              />
            </div>

            <span className="text-xs font-bold uppercase text-[#bcaea0] tracking-widest mt-1">
              Kazanılan Puan
            </span>

            <div className="font-serif text-5xl sm:text-6xl font-bold text-[#deb86d] tracking-tight leading-none my-2 drop-shadow-md">
              {displayScore}
            </div>

            {bonusPoints > 0 && (
              <span className="text-xs font-bold text-[#deb86d] bg-[#362716] border border-[#c59b4e]/40 px-3 py-1 rounded-full">
                +50 Müze Muhafızı Bonusu
              </span>
            )}

            <div className="mt-4 pt-3 w-full border-t border-[#3d3227] flex items-center justify-center gap-1.5 text-xs text-[#bcaea0]">
              <Timer className="w-4 h-4 text-[#8fd49d]" />
              <span>{timeFormatted} içinde tamamlandı</span>
            </div>
          </div>

          {/* Metric Cards & Visual Mastery Ring */}
          <div className="md:col-span-7 flex flex-col justify-between h-full gap-4">
            {/* 3 Summary Badges */}
            <div className="grid grid-cols-3 gap-3">
              {/* Doğru */}
              <div className="bg-[#243328]/80 border border-[#8fd49d]/30 rounded-xl p-3 flex flex-col items-center justify-center text-center shadow-sm">
                <div className="w-8 h-8 rounded-full bg-[#3e6b48]/30 flex items-center justify-center mb-1 text-[#8fd49d]">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span className="text-[11px] text-[#bcaea0]">Doğru</span>
                <span className="font-serif text-xl font-bold text-[#8fd49d]">{game.correct}</span>
                <span className="text-[10px] text-[#8fd49d]/80">+{game.correct * 10} Puan</span>
              </div>

              {/* Yanlış */}
              <div className="bg-[#381d18]/80 border border-[#b85340]/30 rounded-xl p-3 flex flex-col items-center justify-center text-center shadow-sm">
                <div className="w-8 h-8 rounded-full bg-[#8a3324]/30 flex items-center justify-center mb-1 text-[#f4a99b]">
                  <XCircle className="w-4 h-4" />
                </div>
                <span className="text-[11px] text-[#bcaea0]">Yanlış</span>
                <span className="font-serif text-xl font-bold text-[#f4a99b]">{game.wrong}</span>
                <span className="text-[10px] text-[#f4a99b]/80">Tekrar Bekliyor</span>
              </div>

              {/* Pas */}
              <div className="bg-[#362716]/80 border border-[#e0a653]/30 rounded-xl p-3 flex flex-col items-center justify-center text-center shadow-sm">
                <div className="w-8 h-8 rounded-full bg-[#b3792b]/30 flex items-center justify-center mb-1 text-[#deb86d]">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <span className="text-[11px] text-[#bcaea0]">Pas</span>
                <span className="font-serif text-xl font-bold text-[#deb86d]">{game.pass}</span>
                <span className="text-[10px] text-[#deb86d]/80">Keşfedilebilir</span>
              </div>
            </div>

            {/* Circular Accuracy Breakdown */}
            <div className="bg-[#241e17] border border-[#4a3c2e] rounded-xl p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-[#3d3227]"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                    />
                    <path
                      className="text-[#c59b4e]"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeDasharray={`${accuracyPercentage}, 100`}
                      strokeLinecap="round"
                      strokeWidth="3.5"
                    />
                  </svg>
                  <span className="absolute font-bold text-xs text-[#deb86d]">
                    %{accuracyPercentage}
                  </span>
                </div>

                <div className="flex flex-col">
                  <span className="text-sm font-bold text-[#f3ece0]">Başarı Oranı</span>
                  <span className="text-xs text-[#d5c7b3]">
                    {accuracyPercentage >= 70
                      ? 'Harika bir hafıza! Kelimeleri ustalıkla hatırladın.'
                      : 'İlk turda güzel gayret! Müzede pekiştirerek ustalığa ulaşabilirsin.'}
                  </span>
                </div>
              </div>

              <div className="hidden sm:flex flex-col items-end shrink-0">
                <span className="text-[10px] text-[#deb86d] uppercase tracking-wider font-semibold">
                  Müze Seviyesi
                </span>
                <span className="font-serif text-sm font-bold text-[#deb86d]">Kademe VII</span>
              </div>
            </div>

            {/* Motivational Banner */}
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#241e17] border border-[#4a3c2e] text-[#d5c7b3] text-xs">
              <Sparkles className="w-4 h-4 text-[#c59b4e] shrink-0" />
              <span>
                Pas geçtiğin ve karıştırdığın kelimeler arşivlendi; inceleyerek puanını katlayabilirsin!
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Review Section: Tekrar Pekiştirilmesi Gereken Kelimeler */}
      <div className="w-full max-w-4xl flex flex-col mb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1 mb-4 px-1">
          <div>
            <div className="flex items-center gap-1.5 text-[#deb86d] text-xs font-bold uppercase tracking-wider">
              <BookOpen className="w-4 h-4" />
              <span>Öğrenme Günlüğü</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#deb86d]">
              Tekrar Pekiştirilmesi Gereken Kelimeler
            </h2>
          </div>
          <span className="text-xs text-[#bcaea0]">
            {missedAnswers.length} Kelime İncelenmeyi Bekliyor
          </span>
        </div>

        {missedAnswers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {missedAnswers.map((ans) => {
              const fullWord = allWordsMap[ans.wordId] || allWordsMap[ans.word.toLowerCase()];
              const isWrong = ans.result === 'wrong';

              return (
                <div
                  key={ans.wordId}
                  className="group relative bg-[#1c1712]/90 border border-[#4a3c2e] hover:border-[#c59b4e]/50 rounded-2xl p-4 shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start gap-3 mb-2">
                      {/* Letter Glyph */}
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-serif text-base font-bold shrink-0 ${
                          isWrong
                            ? 'bg-[#381d18] text-[#f4a99b] border border-[#b85340]/50'
                            : 'bg-[#362716] text-[#deb86d] border border-[#e0a653]/50'
                        }`}
                      >
                        {ans.letter}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif text-lg font-bold text-[#deb86d] tracking-wide uppercase truncate">
                            {ans.word}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              isWrong
                                ? 'bg-[#381d18] text-[#f4a99b] border border-[#b85340]/50'
                                : 'bg-[#362716] text-[#deb86d] border border-[#e0a653]/50'
                            }`}
                          >
                            {isWrong ? 'Yanlış Yapıldı' : 'Pas Geçildi'}
                          </span>
                        </div>

                        {fullWord && (
                          <span className="text-xs text-[#bcaea0] block mt-0.5">
                            {fullWord.origin || 'Eski Türkçe'}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-[#f3ece0] bg-[#241e17] p-2.5 rounded-xl border border-[#3d3227] my-2 leading-relaxed">
                      "{fullWord?.meaning || 'Sözlük kaydı yükleniyor...'}"
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#3d3227]">
                    <span className="text-[11px] text-[#bcaea0] italic truncate max-w-[200px]">
                      {fullWord?.exampleSentence ? `Örn: "${fullWord.exampleSentence}"` : ''}
                    </span>

                    <button
                      onClick={() => onGoToMuseum(ans.wordId)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#241e17] hover:bg-[#c59b4e] hover:text-[#1a140d] text-[#deb86d] text-xs font-semibold transition-all cursor-pointer shadow-sm border border-[#c59b4e]/30"
                    >
                      <span>Müzede İncele</span>
                      <Search className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-[#1c1712] border border-[#8fd49d]/30 text-center text-[#8fd49d]">
            <CheckCircle2 className="w-12 h-12 mx-auto mb-2" />
            <h3 className="font-serif text-lg font-bold">Kusursuz Bir Tur!</h3>
            <p className="text-xs text-[#d5c7b3] mt-1">
              Hiçbir kelimede takılmadın, bütün soruları doğru yanıtladın.
            </p>
          </div>
        )}
      </div>

      {/* Teacher Note Plaque */}
      <div className="w-full max-w-4xl bg-[#1c1712]/90 border border-[#4a3c2e] rounded-2xl p-5 mb-10 flex flex-col sm:flex-row items-center gap-4 shadow-md">
        <div className="w-16 h-16 rounded-xl bg-[#241e17] border border-[#c59b4e]/30 flex items-center justify-center text-[#deb86d] shrink-0 shadow-inner">
          <MessageSquare className="w-8 h-8 text-[#deb86d]" />
        </div>
        <div className="flex-1 flex flex-col text-center sm:text-left">
          <span className="text-[10px] font-bold text-[#deb86d] uppercase tracking-wide">
            Öğretmeninden Not Var:
          </span>
          <h3 className="text-sm font-semibold text-[#f3ece0] mt-0.5">
            "Harika bir gayret {game.studentName}! Pas geçtiğin kelimeleri kütüphanede inceleyip bir sonraki turda rekorunu tazelemeye ne dersin?"
          </h3>
          <p className="text-xs text-[#bcaea0] mt-0.5">
            Sonuçların başarıyla kaydedildi ve sınıf istatistik raporuna aktarıldı.
          </p>
        </div>
      </div>

      {/* Action Navigation Buttons */}
      <div className="w-full max-w-4xl flex flex-col sm:flex-row items-center justify-center gap-4">
        {/* Play Again */}
        <button
          onClick={onPlayAgain}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-[#947137] via-[#c59b4e] to-[#deb86d] text-[#1a140d] font-bold text-sm shadow-[0_0_24px_rgba(197,155,78,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Tekrar Oyna</span>
        </button>

        {/* Go to Museum */}
        <button
          onClick={() => onGoToMuseum()}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#241e17] hover:bg-[#2e261f] text-[#deb86d] border border-[#c59b4e]/40 font-bold text-sm shadow-md transition-all cursor-pointer"
        >
          <BookOpen className="w-4 h-4" />
          <span>Kelime Müzesine Git</span>
        </button>

        {/* Go Home */}
        <button
          onClick={onGoHome}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1c1712] hover:bg-[#241e17] text-[#d5c7b3] border border-[#4a3c2e] font-medium text-sm transition-all cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span>Ana Sayfa</span>
        </button>
      </div>
    </div>
  );
};
