import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  TURKISH_ALPHABET,
  TurkishLetter,
  Word,
  Game,
  GameAnswer,
  TestType,
  AnswerResult,
  AppSettings
} from '../types';
import {
  getWords,
  getGames,
  saveGame,
  saveStudent,
  updateStudentWordStat,
  incrementWordStats,
  getAppSettings,
  playWordPronunciation
} from '../services/firebase';
import {
  Timer,
  CheckCircle,
  XCircle,
  HelpCircle,
  LogOut,
  Volume2,
  SkipForward,
  Check,
  Star,
  Sparkles,
  BookOpen,
  ArrowRight,
  FileText
} from 'lucide-react';

interface PasaparolaGamePageProps {
  onGameOver: (game: Game) => void;
  onExit: () => void;
}

interface LetterQuestion {
  letter: TurkishLetter;
  word: Word;
  options: string[]; // 4 shuffled options
}

export const PasaparolaGamePage: React.FC<PasaparolaGamePageProps> = ({ onGameOver, onExit }) => {
  const { student, soundEnabled, refreshStudent } = useAuth();
  const [loading, setLoading] = useState(true);
  const [testType, setTestType] = useState<TestType>('normal');
  const [questions, setQuestions] = useState<LetterQuestion[]>([]);
  const [activeQueue, setActiveQueue] = useState<number[]>([]); // indexes of questions in queue
  const [currentQueueIndex, setCurrentQueueIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // Results map by letter
  const [results, setResults] = useState<Record<string, AnswerResult>>({});
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});

  // Chronometer & Counters
  const [timeLeft, setTimeLeft] = useState(150);
  const [initialDuration, setInitialDuration] = useState(150);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [passCount, setPassCount] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const hasFinishedRef = useRef(false);

  // Simple Web Audio API sound synthesizer
  const playSoundEffect = useCallback((type: 'correct' | 'wrong' | 'pass' | 'finish') => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();

      if (type === 'correct') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.15); // G5
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.25);
      } else if (type === 'wrong') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.setValueAtTime(164.81, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === 'pass') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.setValueAtTime(493.88, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.2);
      }
    } catch {
      // AudioContext not allowed or unsupported
    }
  }, [soundEnabled]);

  // Load and prepare game
  useEffect(() => {
    async function initGame() {
      setLoading(true);
      const settings: AppSettings = await getAppSettings();
      const duration = settings.gameDurationSec || 150;
      setTimeLeft(duration);
      setInitialDuration(duration);

      // Determine testType
      let assignedTest: TestType = 'normal';
      if (student) {
        if (!student.preTestDone) {
          assignedTest = 'pre';
        } else if (settings.postTestActive) {
          const studentGames = await getGames(student.username);
          const hasPost = studentGames.some((g) => g.testType === 'post');
          if (!hasPost) {
            assignedTest = 'post';
          }
        }
      }
      setTestType(assignedTest);

      // Fetch all words and pick one per letter
      const allWords = await getWords();
      const preparedQuestions: LetterQuestion[] = [];
      const queueIndices: number[] = [];

      for (const letter of TURKISH_ALPHABET) {
        // Find matching words assigned to this letter
        const matching = allWords.filter((w) => w.letter === letter);

        if (matching.length > 0) {
          // Pick one random word
          const picked = matching[Math.floor(Math.random() * matching.length)];
          // Shuffle 4 options: picked.word + picked.wrongOptions
          const rawOptions = [picked.word, ...(picked.wrongOptions || [])];
          // Ensure 4 items
          while (rawOptions.length < 4) {
            rawOptions.push(`Seçenek ${rawOptions.length + 1}`);
          }
          const shuffled = [...rawOptions].sort(() => Math.random() - 0.5);

          const qIdx = preparedQuestions.length;
          preparedQuestions.push({
            letter,
            word: picked,
            options: shuffled.slice(0, 4),
          });
          queueIndices.push(qIdx);
        }
      }

      setQuestions(preparedQuestions);
      setActiveQueue(queueIndices);
      setCurrentQueueIndex(0);
      setLoading(false);
    }

    initGame();
  }, [student]);

  // Timer countdown
  useEffect(() => {
    if (loading || activeQueue.length === 0) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [loading, activeQueue.length]);

  // Finish Game Helper
  const finishGame = useCallback(async () => {
    if (hasFinishedRef.current) return;
    hasFinishedRef.current = true;
    if (timerRef.current) clearInterval(timerRef.current);

    playSoundEffect('finish');

    // Build answer log
    const answers: GameAnswer[] = questions.map((q) => {
      const res = results[q.letter] || 'unanswered';
      return {
        wordId: q.word.id,
        word: q.word.word,
        letter: q.letter,
        result: res,
        userAnswer: userAnswers[q.letter],
        correctAnswer: q.word.word,
      };
    });

    const unansweredCount = answers.filter((a) => a.result === 'unanswered').length;
    const durationSpent = Math.max(1, initialDuration - timeLeft);

    const gameRecord: Game = {
      id: `game_${Date.now()}`,
      studentId: student ? student.username : 'misafir',
      studentName: student ? student.displayName : 'Misafir Kaşif',
      testType,
      score,
      correct: correctCount,
      wrong: wrongCount,
      pass: passCount,
      unanswered: unansweredCount,
      durationSec: durationSpent,
      answers,
      createdAt: new Date().toISOString(),
    };

    // Save game record
    try {
      await saveGame(gameRecord);

      // If student logged in, update stats and preTest status
      if (student) {
        if (testType === 'pre' && !student.preTestDone) {
          await saveStudent({
            ...student,
            preTestDone: true,
            score: (student.score || 0) + score,
          });
        } else {
          await saveStudent({
            ...student,
            score: (student.score || 0) + score,
          });
        }

        // Update word stats and student stats
        for (const ans of answers) {
          if (ans.result === 'correct' || ans.result === 'wrong' || ans.result === 'pass') {
            await updateStudentWordStat(student.username, ans.wordId, ans.result);
            await incrementWordStats(ans.wordId, ans.result === 'correct');
          }
        }

        await refreshStudent();
      }
    } catch (e) {
      console.error('Oyun kaydedilirken hata:', e);
    }

    onGameOver(gameRecord);
  }, [
    correctCount,
    wrongCount,
    passCount,
    initialDuration,
    timeLeft,
    score,
    testType,
    questions,
    results,
    userAnswers,
    student,
    refreshStudent,
    onGameOver,
    playSoundEffect,
  ]);

  // Check if time ran out
  useEffect(() => {
    if (!loading && timeLeft === 0 && !hasFinishedRef.current) {
      finishGame();
    }
  }, [timeLeft, loading, finishGame]);

  // Current Question
  const currentQIndex = activeQueue[currentQueueIndex];
  const currentQuestion = currentQIndex !== undefined ? questions[currentQIndex] : null;

  // Next Turn or Finish
  const advanceTurn = (newQueue: number[], nextIdx: number) => {
    setSelectedOption(null);
    if (newQueue.length === 0) {
      finishGame();
      return;
    }

    const safeNext = nextIdx >= newQueue.length ? 0 : nextIdx;
    setActiveQueue(newQueue);
    setCurrentQueueIndex(safeNext);
  };

  // Submit Answer
  const handleConfirmAnswer = () => {
    if (!currentQuestion) return;
    if (!selectedOption) {
      setNotification({
        message: 'Lütfen bir seçenek işaretleyin veya Pas Geç butonuna tıklayın.',
        type: 'warning',
      });
      return;
    }

    const isCorrect = selectedOption.trim().toLowerCase() === currentQuestion.word.word.trim().toLowerCase();
    const result: AnswerResult = isCorrect ? 'correct' : 'wrong';

    setResults((prev) => ({ ...prev, [currentQuestion.letter]: result }));
    setUserAnswers((prev) => ({ ...prev, [currentQuestion.letter]: selectedOption }));

    if (isCorrect) {
      playSoundEffect('correct');
      setScore((prev) => prev + 10);
      setCorrectCount((prev) => prev + 1);
      setNotification({
        message: `✦ Tebrikler! Doğru cevap: ${currentQuestion.word.word} (+10 Puan)`,
        type: 'success',
      });
    } else {
      playSoundEffect('wrong');
      setWrongCount((prev) => prev + 1);
      setNotification({
        message: `Maalesef yanlış! Doğru cevap: ${currentQuestion.word.word}`,
        type: 'error',
      });
    }

    // Remove current from queue
    const nextQueue = activeQueue.filter((_, idx) => idx !== currentQueueIndex);
    advanceTurn(nextQueue, currentQueueIndex);
  };

  // Pass Action
  const handlePass = () => {
    if (!currentQuestion) return;
    playSoundEffect('pass');

    setResults((prev) => ({ ...prev, [currentQuestion.letter]: 'pass' }));
    setPassCount((prev) => prev + 1);
    setNotification({
      message: `${currentQuestion.letter} harfi pas geçildi. Çark sonunda tekrar gelecektir.`,
      type: 'warning',
    });

    // Move current question index to the back of the queue!
    const currentItem = activeQueue[currentQueueIndex];
    const rest = activeQueue.filter((_, idx) => idx !== currentQueueIndex);
    const reorderedQueue = [...rest, currentItem];

    advanceTurn(reorderedQueue, currentQueueIndex);
  };

  // Keyboard shortcut 'P' for pass
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'p' || e.key === 'P') && !loading) {
        handlePass();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [loading, currentQuestion]);

  // Audio Clue Play
  const handlePlayClue = async () => {
    if (!currentQuestion || isPlayingAudio) return;
    setIsPlayingAudio(true);
    try {
      await playWordPronunciation(currentQuestion.word.word, currentQuestion.word.audioUrl);
    } catch (e) {
      console.error(e);
    } finally {
      setIsPlayingAudio(false);
    }
  };

  // Format timer string MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-[500px] flex flex-col items-center justify-center gap-4">
        <div className="w-16 h-16 rounded-full border-4 border-[#f5b700] border-t-transparent animate-spin" />
        <p className="font-serif text-lg text-[#ffd88a]">Pasaparola Çemberi Hazırlanıyor...</p>
      </div>
    );
  }

  // Clue Prompt formatting
  const clueLabel = currentQuestion?.word.matchType === 'contains'
    ? `${currentQuestion.letter} harfini içerir:`
    : `${currentQuestion?.letter} ile başlar:`;

  return (
    <div className="w-full flex flex-col gap-6 pb-16">
      {/* TOP HUD BAR: Tactical Antique Stone Reliquary */}
      <header className="w-full rounded-2xl bg-[#1c1712]/92 border border-[#c59b4e]/30 backdrop-blur-xl p-4 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left HUD: Level & Score */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#241e17] text-[#deb86d] border border-[#c59b4e]/30 shadow-sm">
            <Sparkles className="w-4 h-4 text-[#c59b4e]" />
            <span className="text-xs font-bold tracking-wider">
              {testType === 'pre' ? 'ÖN TEST (BAŞLANGIÇ)' : testType === 'post' ? 'SON TEST (DEĞERLENDİRME)' : '7. SINIF DİL KEŞFİ'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#241e17] text-[#deb86d] border border-[#c59b4e]/30 shadow-sm">
            <Star className="w-4 h-4 text-[#c59b4e] fill-[#c59b4e]" />
            <span className="text-xs font-bold text-[#deb86d]">{score} Puan</span>
          </div>
        </div>

        {/* Center HUD: Chronometer */}
        <div className="flex items-center gap-2 bg-[#14110e] px-5 py-2 rounded-full border border-[#c59b4e]/40 shadow-[0_0_16px_rgba(197,155,78,0.2)]">
          <Timer className="w-5 h-5 text-[#c59b4e] animate-pulse" />
          <span className="text-xs text-[#bcaea0] uppercase tracking-widest hidden sm:inline">Kalan Süre:</span>
          <span className={`font-mono text-xl font-bold tracking-wider tabular-nums ${timeLeft < 30 ? 'text-amber-400 animate-pulse' : 'text-[#deb86d]'}`}>
            {formatTime(timeLeft)}
          </span>
        </div>

        {/* Right HUD: Counters & Surrender */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          <div className="flex items-center gap-2 text-xs font-bold">
            {/* Doğru */}
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#243328] text-[#8fd49d] border border-[#8fd49d]/40">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Doğru: {correctCount}</span>
            </div>

            {/* Yanlış */}
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#381d18] text-[#f4a99b] border border-[#b85340]/40">
              <XCircle className="w-3.5 h-3.5" />
              <span>Yanlış: {wrongCount}</span>
            </div>

            {/* Pas */}
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#362716] text-[#fcd385] border border-[#e0a653]/40">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Pas: {passCount}</span>
            </div>
          </div>

          <a
            href="/pasaparola_sorulari_20.md"
            download="pasaparola_sorulari_20.md"
            target="_blank"
            rel="noopener noreferrer"
            title="Hazırlanan 20 Pasaparola Sorusunu ve Cevap Anahtarını .md Olarak İndir"
            className="px-3 py-1.5 rounded-lg bg-[#241e17] hover:bg-[#c59b4e]/20 text-[#deb86d] hover:text-[#ffd88a] transition-all text-xs font-semibold flex items-center gap-1.5 border border-[#c59b4e]/40 cursor-pointer shadow-sm"
          >
            <FileText className="w-3.5 h-3.5 text-[#c59b4e]" />
            <span className="hidden sm:inline">20 Soru (.md)</span>
          </a>

          <button
            onClick={() => {
              if (window.confirm('Pasaparola oyununu sonlandırıp sonuç raporuna gitmek istiyor musunuz?')) {
                finishGame();
              }
            }}
            className="px-3 py-1.5 rounded-lg bg-[#241e17] hover:bg-stone-800 text-[#bcaea0] hover:text-[#f3ece0] transition-all text-xs font-semibold flex items-center gap-1.5 border border-[#4a3c2e] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Oyunu Bitir</span>
          </button>
        </div>
      </header>

      {/* Notification Toast */}
      {notification && (
        <div
          className={`w-full py-2 px-4 rounded-xl text-center text-xs font-bold animate-fade-in border ${
            notification.type === 'success'
              ? 'bg-[#48d99e]/20 text-[#69f6b9] border-[#48d99e]/40'
              : notification.type === 'error'
              ? 'bg-red-950/50 text-[#ffb4ab] border-red-800/50'
              : 'bg-[#f5b700]/20 text-[#ffd88a] border-[#f5b700]/40'
          }`}
        >
          {notification.message}
        </div>
      )}

      {/* MAIN CENTRAL ARENA: 29-Letter Halo + Central Oracle Reliquary */}
      <div className="w-full relative flex flex-col items-center justify-center py-4 my-auto">
        {/* Ambient Warm Golden Aura behind ring */}
        <div className="absolute w-[450px] h-[450px] rounded-full bg-[#c59b4e]/10 blur-3xl pointer-events-none -z-10" />
        <div className="absolute w-[360px] h-[360px] rounded-full bg-[#deb86d]/5 blur-2xl pointer-events-none -z-10" />

        {/* Halo Container - Perfectly sized square for circle geometry */}
        <div className="relative w-[340px] h-[340px] sm:w-[500px] sm:h-[500px] md:w-[650px] md:h-[650px] lg:w-[700px] lg:h-[700px] flex items-center justify-center mx-auto">
          {/* Guide Rings */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-25" viewBox="0 0 680 680">
            <circle cx="340" cy="340" r="308" fill="none" stroke="#c59b4e" strokeWidth="1.5" strokeDasharray="6 8" />
            <circle cx="340" cy="340" r="235" fill="none" stroke="#deb86d" strokeWidth="1" strokeDasharray="3 6" opacity="0.4" />
            <circle cx="340" cy="340" r="160" fill="none" stroke="#8c6f3d" strokeWidth="1" opacity="0.3" />
          </svg>

          {/* 29 Letter Badges on Circle Geometry - ALWAYS on top with z-30 */}
          <div className="absolute inset-0 w-full h-full pointer-events-none z-30">
            {TURKISH_ALPHABET.map((letter, idx) => {
              // 29 points on a circle, starting at -90 degrees (top: Harf A)
              const angleDeg = -90 + (idx * 360) / 29;
              const angleRad = (angleDeg * Math.PI) / 180;
              // Radius 44.5% from center (50%)
              const leftPercent = 50 + 44.5 * Math.cos(angleRad);
              const topPercent = 50 + 44.5 * Math.sin(angleRad);

              const isCurrent = currentQuestion?.letter === letter;
              const result = results[letter];

              let badgeStyle = 'bg-[#251e17] text-[#bcaea0] border-[#4a3c2e] hover:border-[#c59b4e]'; // Default upcoming
              if (result === 'correct') {
                badgeStyle = 'bg-[#3e6b48] text-[#f0fbf2] border-[#5f9a6c] shadow-[0_0_12px_rgba(62,107,72,0.8)] font-bold';
              } else if (result === 'wrong') {
                badgeStyle = 'bg-[#8a3324] text-[#fbeee8] border-[#b85340] shadow-[0_0_12px_rgba(138,51,36,0.8)] font-bold';
              } else if (result === 'pass') {
                badgeStyle = 'bg-[#b3792b] text-[#1c140a] border-[#e0a653] shadow-[0_0_12px_rgba(179,121,43,0.8)] font-bold';
              }

              if (isCurrent) {
                badgeStyle = 'bg-[#deb86d] text-[#1a140d] ring-4 ring-[#c59b4e] shadow-[0_0_24px_rgba(197,155,78,0.95)] scale-125 z-40 font-extrabold animate-pulse border-2 border-[#fff6df]';
              }

              return (
                <div
                  key={letter}
                  style={{
                    position: 'absolute',
                    left: `${leftPercent}%`,
                    top: `${topPercent}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`pointer-events-auto w-7 h-7 sm:w-9 sm:h-9 md:w-11 md:h-11 rounded-full flex items-center justify-center font-serif text-xs sm:text-sm md:text-base border transition-all duration-300 shadow-md ${badgeStyle}`}
                >
                  {letter}
                </div>
              );
            })}
          </div>

          {/* INSIDE THE EXACT CENTER OF THE RING: The Question Reliquary Chamber */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[275px] sm:w-[340px] md:w-[395px] max-h-[360px] sm:max-h-[400px] rounded-3xl bg-[#1c1712]/96 border-2 border-[#c59b4e]/45 backdrop-blur-2xl p-3 sm:p-4 md:p-5 shadow-[0_16px_50px_rgba(0,0,0,0.92)] flex flex-col items-center text-center overflow-hidden">
            {currentQuestion ? (
              <>
                {/* Header row: Illuminated Letter Medallion + Clue type + Audio button */}
                <div className="flex items-center justify-between w-full pb-1.5 border-b border-[#4a3c2e]/70">
                  <div className="flex items-center gap-2 text-left">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-[#deb86d] via-[#c59b4e] to-[#947137] text-[#1a140d] font-serif font-black text-base sm:text-lg flex items-center justify-center shadow-[0_2px_10px_rgba(197,155,78,0.5)] border border-[#fff2cc] shrink-0">
                      {currentQuestion.letter}
                    </div>
                    <div>
                      <span className="text-[10px] sm:text-xs font-bold text-[#deb86d] tracking-wider uppercase block truncate max-w-[150px] sm:max-w-[200px]">
                        {clueLabel}
                      </span>
                      <span className="text-[9px] text-[#bcaea0]">
                        {currentQuestion.word.matchType === 'contains' ? 'İçerir' : 'Başlar'} • +10 Puan
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handlePlayClue}
                    disabled={isPlayingAudio}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#251e17] text-[#deb86d] hover:bg-[#c59b4e] hover:text-[#1a140d] transition-all text-[11px] font-semibold border border-[#c59b4e]/30 cursor-pointer disabled:opacity-50 shrink-0"
                    title="Sesli İpucu Dinle"
                  >
                    <Volume2 className={`w-3.5 h-3.5 ${isPlayingAudio ? 'animate-bounce text-[#deb86d]' : ''}`} />
                    <span className="hidden sm:inline">Dinle</span>
                  </button>
                </div>

                {/* Clue Parchment Container */}
                <div className="w-full rounded-xl bg-[#241e17]/95 border border-[#4a3c2e] p-2.5 sm:p-3 text-left shadow-inner relative overflow-hidden my-1.5 sm:my-2">
                  <p className="font-serif text-xs sm:text-sm text-[#f3ece0] leading-snug sm:leading-relaxed italic line-clamp-3">
                    “{currentQuestion.word.meaning}”
                  </p>
                  <div className="mt-1 sm:mt-1.5 flex items-center justify-between text-[10px] text-[#bcaea0] pt-1 border-t border-[#4a3c2e]/40">
                    <span className="truncate max-w-[160px] text-[#deb86d]">Yöre: {currentQuestion.word.region}</span>
                    <span className="text-[#8fd49d] font-medium">Ortaokul Seviyesi</span>
                  </div>
                </div>

                {/* 4 Answer Option Buttons in 2x2 Grid */}
                <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 my-1">
                  {currentQuestion.options.map((opt, i) => {
                    const optionLabel = ['A', 'B', 'C', 'D'][i];
                    const isSelected = selectedOption === opt;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSelectedOption(opt)}
                        className={`text-left p-2 sm:p-2.5 rounded-xl border transition-all flex items-center gap-2 cursor-pointer shadow-sm group ${
                          isSelected
                            ? 'bg-[#c59b4e] text-[#1a140d] border-[#deb86d] font-bold shadow-[0_0_14px_rgba(197,155,78,0.45)] scale-[1.02]'
                            : 'bg-[#251e17] hover:bg-[#32271d] text-[#f3ece0] border-[#4a3c2e]'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-md text-[11px] font-bold flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#1a140d] text-[#deb86d]'
                              : 'bg-[#1c1712] text-[#deb86d] group-hover:bg-[#c59b4e] group-hover:text-[#1a140d]'
                          }`}
                        >
                          {optionLabel}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold truncate flex-1">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Bottom Action Controls: Pas & Onayla */}
                <div className="w-full flex items-center gap-2 pt-1 mt-auto">
                  {/* Amber PAS BUTTON */}
                  <button
                    type="button"
                    onClick={handlePass}
                    className="flex-1 py-2 sm:py-2.5 px-3 rounded-xl bg-[#251e17] hover:bg-[#32271d] text-[#deb86d] border border-[#c59b4e]/35 text-xs font-bold shadow-md flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                  >
                    <SkipForward className="w-3.5 h-3.5 text-[#c59b4e]" />
                    <span>Pas Geç (P)</span>
                  </button>

                  {/* Confirm Answer Button */}
                  <button
                    type="button"
                    onClick={handleConfirmAnswer}
                    disabled={!selectedOption}
                    className="flex-1 py-2 sm:py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#947137] via-[#c59b4e] to-[#deb86d] text-[#1a140d] text-xs font-bold shadow-md hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <span>Cevabı Onayla</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="py-10 flex flex-col items-center gap-3">
                <span className="font-serif text-lg text-[#deb86d]">Tüm Harfler Tamamlandı!</span>
                <p className="text-xs text-[#bcaea0]">Sonuçlarınız hazırlanıyor...</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* LOWER SECTION: Word Explorer Log & Visual Curiosity Bento in Museum Stone Aesthetic */}
      {currentQuestion && (
        <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Bento 1: Current Word Mini Reliquary Showcase */}
          <div className="rounded-2xl bg-[#1c1712]/92 border border-[#4a3c2e] p-5 flex flex-col justify-between shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#deb86d] uppercase tracking-wider">
                Aktif İpucu Kartı
              </span>
              <span className="text-[11px] font-bold text-[#8fd49d] bg-[#3e6b48]/30 px-2 py-0.5 rounded border border-[#5f9a6c]/40">
                +10 Puan Değeri
              </span>
            </div>

            <div className="flex items-start gap-4 my-2">
              <div className="w-12 h-12 rounded-xl bg-[#251e17] flex items-center justify-center text-[#deb86d] shrink-0 border border-[#c59b4e]/30 font-serif text-xl font-bold shadow-inner">
                {currentQuestion.letter}
              </div>
              <div>
                <h4 className="font-serif text-base font-bold text-[#deb86d]">{currentQuestion.letter} Harfi Sorusu</h4>
                <p className="text-xs text-[#d4c5ac] line-clamp-2 mt-0.5">
                  {currentQuestion.word.regionalUsage || currentQuestion.word.culturalInfo}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-[#4a3c2e]/50 flex items-center justify-between text-xs text-[#d4c5ac]">
              <span>Yöre:</span>
              <span className="font-semibold text-[#deb86d]">{currentQuestion.word.region}</span>
            </div>
          </div>

          {/* Bento 2: Pasaparola Harita İlerlemesi */}
          <div className="rounded-2xl bg-[#1c1712]/92 border border-[#4a3c2e] p-5 flex flex-col justify-between shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#deb86d] uppercase tracking-wider">
                Müze Turu Tamamlanma
              </span>
              <span className="text-xs font-bold text-[#deb86d] tabular-nums">
                {correctCount + wrongCount} / {questions.length} Sözcük
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <div className="w-full h-3 rounded-full bg-[#14110e] overflow-hidden flex shadow-inner border border-[#4a3c2e]/50">
                <div
                  className="h-full bg-[#3e6b48] shadow-[0_0_8px_rgba(62,107,72,0.8)]"
                  style={{ width: `${(correctCount / (questions.length || 1)) * 100}%` }}
                  title={`Doğru: ${correctCount}`}
                />
                <div
                  className="h-full bg-[#8a3324] shadow-[0_0_8px_rgba(138,51,36,0.8)]"
                  style={{ width: `${(wrongCount / (questions.length || 1)) * 100}%` }}
                  title={`Yanlış: ${wrongCount}`}
                />
                <div
                  className="h-full bg-[#b3792b] shadow-[0_0_8px_rgba(179,121,43,0.8)]"
                  style={{ width: `${(passCount / (questions.length || 1)) * 100}%` }}
                  title={`Pas: ${passCount}`}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#d4c5ac] mt-1">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#3e6b48]" /> {correctCount} Doğru
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#8a3324]" /> {wrongCount} Yanlış
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#b3792b]" /> {activeQueue.length} Kalan
                </span>
              </div>
            </div>

            <p className="text-[11px] text-[#d4c5ac]/70 mt-2">
              Pas geçtiğiniz harfler tur bitiminde yeniden önünüze sunulacaktır.
            </p>
          </div>

          {/* Bento 3: Aktif Müze Görevi */}
          <div className="rounded-2xl bg-[#1c1712]/92 border border-[#4a3c2e] p-5 flex flex-col justify-between shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#deb86d] uppercase tracking-wider">
                Müze Hedefi
              </span>
              <Sparkles className="w-4 h-4 text-[#c59b4e]" />
            </div>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#251e17] border border-[#c59b4e]/30 flex items-center justify-center text-[#deb86d] shrink-0">
                <Star className="w-6 h-6 fill-[#deb86d]" />
              </div>
              <div>
                <h5 className="text-sm font-bold text-[#f3ece0]">Sözcük Arkeoloğu</h5>
                <p className="text-xs text-[#d4c5ac]">
                  20 doğru cevaba ulaşarak "Müze Muhafızı" unvanına ve +50 bonus puana hak kazan.
                </p>
              </div>
            </div>

            <div className="w-full bg-[#14110e] rounded-full h-2 overflow-hidden mt-3 border border-[#4a3c2e]/40">
              <div
                className="bg-gradient-to-r from-[#947137] to-[#deb86d] h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (correctCount / 20) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
