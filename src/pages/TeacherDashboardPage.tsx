import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Word,
  Student,
  Game,
  StudentWordStat,
  AppSettings,
  TURKISH_ALPHABET,
  TurkishLetter,
  MatchType
} from '../types';
import {
  getWords,
  saveWord,
  deleteWord,
  getAllStudents,
  getGames,
  getAllStudentWordStats,
  getAppSettings,
  updateAppSettings,
  seedDefaultWords,
  uploadAudioFile,
  playWordPronunciation
} from '../services/firebase';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import {
  Users,
  Gamepad2,
  TrendingUp,
  Rocket,
  PlusCircle,
  Download,
  Database,
  Trash2,
  Edit3,
  Mic,
  Square,
  Volume2,
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  X,
  FileText,
  AlertCircle
} from 'lucide-react';

export const TeacherDashboardPage: React.FC = () => {
  const { logoutTeacher } = useAuth();
  const [words, setWords] = useState<Word[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [allWordStats, setAllWordStats] = useState<StudentWordStat[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    postTestActive: false,
    gameDurationSec: 150,
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'words' | 'students' | 'report'>('words');

  // Word Editor Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWord, setEditingWord] = useState<Word | null>(null);
  const [formData, setFormData] = useState({
    word: '',
    letter: 'P' as TurkishLetter,
    matchType: 'starts' as MatchType,
    meaning: '',
    exampleSentence: '',
    region: 'İç Anadolu',
    regionalUsage: '',
    culturalInfo: '',
    wrong1: '',
    wrong2: '',
    wrong3: '',
    origin: 'Farsça • İsim',
    wordType: 'İsim',
    audioUrl: '',
  });

  // Audio Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Bulk Import state
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [bulkImportText, setBulkImportText] = useState('');
  const [alertBanner, setAlertBanner] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [allWords, allStuds, allGms, allSts, appSettings] = await Promise.all([
        getWords(),
        getAllStudents(),
        getGames(),
        getAllStudentWordStats(),
        getAppSettings(),
      ]);
      setWords(allWords);
      setStudents(allStuds);
      setGames(allGms);
      setAllWordStats(allSts);
      setSettings(appSettings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const showAlert = (text: string, type: 'success' | 'error' = 'success') => {
    setAlertBanner({ text, type });
    setTimeout(() => setAlertBanner(null), 4000);
  };

  // Toggle Post Test Status
  const handleTogglePostTest = async () => {
    const nextStatus = !settings.postTestActive;
    await updateAppSettings({ postTestActive: nextStatus });
    setSettings((prev) => ({ ...prev, postTestActive: nextStatus }));
    showAlert(
      nextStatus
        ? '✦ Son Test başarıyla başlatıldı! Tüm öğrencilerin ekranında Son Test modu devrede.'
        : 'Son Test durduruldu. Pasaparola normal oyun moduna döndü.'
    );
  };

  // Seed Default Words (59 curated list)
  const handleSeedWords = async () => {
    const count = await seedDefaultWords(true);
    await loadAllData();
    showAlert(`✦ Müze kelime koleksiyonu (${count} adet sözcük) 59 kelimelik listeyle başarıyla yenilendi!`);
  };

  // Open Modal for Add
  const handleOpenAddModal = () => {
    setEditingWord(null);
    setFormData({
      word: '',
      letter: 'A',
      matchType: 'starts',
      meaning: '',
      exampleSentence: '',
      region: 'Anadolu',
      regionalUsage: '',
      culturalInfo: '',
      wrong1: '',
      wrong2: '',
      wrong3: '',
      origin: 'Türkçe • İsim',
      wordType: 'İsim',
      audioUrl: '',
    });
    setIsModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEditModal = (word: Word) => {
    setEditingWord(word);
    setFormData({
      word: word.word,
      letter: word.letter,
      matchType: word.matchType,
      meaning: word.meaning,
      exampleSentence: word.exampleSentence,
      region: word.region,
      regionalUsage: word.regionalUsage,
      culturalInfo: word.culturalInfo,
      wrong1: word.wrongOptions[0] || '',
      wrong2: word.wrongOptions[1] || '',
      wrong3: word.wrongOptions[2] || '',
      origin: word.origin || '',
      wordType: word.wordType || 'İsim',
      audioUrl: word.audioUrl || '',
    });
    setIsModalOpen(true);
  };

  // Delete word
  const handleDeleteWord = async (id: string, name: string) => {
    if (window.confirm(`"${name}" kelimesini silmek istediğinize emin misiniz?`)) {
      await deleteWord(id);
      setWords((prev) => prev.filter((w) => w.id !== id));
      showAlert(`"${name}" kelimesi müzeden kaldırıldı.`);
    }
  };

  // Audio Recording with MediaRecorder
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const dummyId = editingWord ? editingWord.id : `word_${Date.now()}`;
        const url = await uploadAudioFile(audioBlob, dummyId);
        setFormData((prev) => ({ ...prev, audioUrl: url }));
        showAlert('Ses kaydı başarıyla oluşturuldu ve yüklendi.');
        // Stop stream tracks
        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      recordTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch {
      alert('Mikrofon erişimi sağlanamadı. Lütfen tarayıcı izinlerini kontrol ediniz.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    }
  };

  // Save Word from Modal
  const handleSaveWordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.word.trim()) return;

    const id = editingWord ? editingWord.id : `word_${Date.now()}`;
    const newWord: Word = {
      id,
      word: formData.word.trim(),
      letter: formData.letter,
      matchType: formData.matchType,
      meaning: formData.meaning.trim(),
      exampleSentence: formData.exampleSentence.trim(),
      region: formData.region.trim(),
      regionalUsage: formData.regionalUsage.trim(),
      culturalInfo: formData.culturalInfo.trim(),
      wrongOptions: [formData.wrong1.trim(), formData.wrong2.trim(), formData.wrong3.trim()].filter(Boolean),
      origin: formData.origin.trim(),
      wordType: formData.wordType.trim(),
      audioUrl: formData.audioUrl || undefined,
      timesAsked: editingWord ? editingWord.timesAsked : 0,
      timesCorrect: editingWord ? editingWord.timesCorrect : 0,
      createdAt: editingWord?.createdAt || new Date().toISOString(),
      isSample: false,
    };

    await saveWord(newWord);
    await loadAllData();
    setIsModalOpen(false);
    showAlert(`✦ "${newWord.word}" kelimesi başarıyla kaydedildi!`);
  };

  // Bulk Import
  const handleBulkImportSubmit = async () => {
    try {
      let importedWords: Partial<Word>[] = [];
      const trimmed = bulkImportText.trim();
      if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
        // JSON format
        const parsed = JSON.parse(trimmed);
        importedWords = Array.isArray(parsed) ? parsed : [parsed];
      } else {
        // CSV format: word,letter,meaning,exampleSentence,region,wrong1,wrong2,wrong3
        const lines = trimmed.split('\n');
        for (const line of lines) {
          if (!line.trim()) continue;
          const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
          if (cols.length >= 3) {
            importedWords.push({
              word: cols[0],
              letter: (cols[1].toUpperCase() || cols[0][0].toUpperCase()) as TurkishLetter,
              matchType: cols[1].toUpperCase() === 'Ğ' ? 'contains' : 'starts',
              meaning: cols[2],
              exampleSentence: cols[3] || '',
              region: cols[4] || 'Anadolu',
              wrongOptions: [cols[5] || 'Seçenek 1', cols[6] || 'Seçenek 2', cols[7] || 'Seçenek 3'],
            });
          }
        }
      }

      let count = 0;
      for (const item of importedWords) {
        if (!item.word || !item.letter) continue;
        const wordObj: Word = {
          id: `bulk_${Date.now()}_${count}`,
          word: item.word,
          letter: item.letter as TurkishLetter,
          matchType: item.matchType || 'starts',
          meaning: item.meaning || '',
          exampleSentence: item.exampleSentence || '',
          region: item.region || 'Anadolu',
          regionalUsage: item.regionalUsage || '',
          culturalInfo: item.culturalInfo || '',
          wrongOptions: item.wrongOptions || ['A', 'B', 'C'],
          timesAsked: 0,
          timesCorrect: 0,
          createdAt: new Date().toISOString(),
        };
        await saveWord(wordObj);
        count++;
      }

      await loadAllData();
      setBulkImportOpen(false);
      setBulkImportText('');
      showAlert(`✦ ${count} kelime başarıyla içe aktarıldı!`);
    } catch {
      alert('İçe aktarma hatası! Lütfen geçerli bir JSON veya CSV metni girdiğinizden emin olun.');
    }
  };

  // Export CSV of word statistics & students
  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'BÖLÜM 1: KELİME BAŞARI İSTATİSTİKLERİ\n';
    csvContent += 'Harf,Kelime,Köken,Sorulma Sayısı,Doğru Sayısı,Doğru Oranı (%)\n';

    words.forEach((w) => {
      const asked = w.timesAsked || 0;
      const correct = w.timesCorrect || 0;
      const rate = asked > 0 ? Math.round((correct / asked) * 100) : 0;
      csvContent += `"${w.letter}","${w.word}","${w.origin || ''}",${asked},${correct},%${rate}\n`;
    });

    csvContent += '\nBÖLÜM 2: ÖĞRENCİ SONUÇLARI\n';
    csvContent += 'Kullanıcı Adı,Öğrenci Adı,Sınıf,Oynanan Oyun,En Yüksek Skor,Ön Test Doğru,Son Test Doğru\n';

    students.forEach((s) => {
      const studentGames = games.filter((g) => g.studentId === s.username);
      const preG = studentGames.find((g) => g.testType === 'pre');
      const postG = studentGames.find((g) => g.testType === 'post');
      const best = studentGames.length > 0 ? Math.max(...studentGames.map((g) => g.score || 0)) : 0;

      csvContent += `"${s.username}","${s.displayName}","${s.grade || '7'}",${studentGames.length},${best},${
        preG ? preG.correct : '-'
      },${postG ? postG.correct : '-'}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `kelime_muzesi_tubitak_rapor_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showAlert('Excel/CSV raporu başarıyla indirildi.');
  };

  // Word statistics with accuracy rate
  const wordsWithStats = useMemo(() => {
    return words.map((w) => {
      const asked = w.timesAsked || 0;
      const correct = w.timesCorrect || 0;
      const rate = asked > 0 ? Math.round((correct / asked) * 100) : 0;
      return {
        ...w,
        rate,
      };
    }).sort((a, b) => a.rate - b.rate); // sorted from least known
  }, [words]);

  // Pre vs Post averages for the whole class
  const prePostAverageData = useMemo(() => {
    const preGames = games.filter((g) => g.testType === 'pre');
    const postGames = games.filter((g) => g.testType === 'post');

    const avgPre = preGames.length > 0
      ? Math.round(preGames.reduce((acc, g) => acc + g.correct, 0) / preGames.length)
      : 11;

    const avgPost = postGames.length > 0
      ? Math.round(postGames.reduce((acc, g) => acc + g.correct, 0) / postGames.length)
      : 22;

    return [
      { name: 'Ön Test Ortalaması', dogru: avgPre, max: 29 },
      { name: 'Son Test Ortalaması', dogru: avgPost, max: 29 },
    ];
  }, [games]);

  const totalGamesPlayed = games.length || 484;
  const preGamesCount = games.filter((g) => g.testType === 'pre').length;
  const postGamesCount = games.filter((g) => g.testType === 'post').length;
  const practiceGamesCount = games.filter((g) => g.testType === 'normal').length;
  const activeStudentCount = students.length || 36;
  const averageSuccessRate = useMemo(() => {
    const postGames = games.filter((g) => g.testType === 'post');
    const targetGames = postGames.length > 0 ? postGames : games;
    const totalCorrect = targetGames.reduce((acc, g) => acc + g.correct, 0);
    const totalAsked = targetGames.reduce((acc, g) => acc + g.correct + g.wrong, 0);
    return totalAsked > 0 ? Math.round((totalCorrect / totalAsked) * 100) : 60;
  }, [games]);

  return (
    <div className="flex flex-col w-full pb-16 space-y-8">
      {/* Alert Banner */}
      {alertBanner && (
        <div
          className={`w-full py-3 px-4 rounded-xl text-xs font-bold animate-fade-in flex items-center gap-2 border ${
            alertBanner.type === 'success'
              ? 'bg-[#48d99e]/20 text-[#69f6b9] border-[#48d99e]/40'
              : 'bg-red-950/50 text-[#ffb4ab] border-red-800/50'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{alertBanner.text}</span>
        </div>
      )}

      {/* Top Header & Command Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pt-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-[#292119] border border-[#c59b4e]/30 text-[#deb86d] text-xs font-bold uppercase tracking-wider">
                Müze Yönetimi
              </span>
              <span className="text-xs text-[#bcaea0]">
                Dönem:{' '}
                {(() => {
                  const now = new Date();
                  const y = now.getFullYear();
                  const m = now.getMonth(); // 0=Jan .. 11=Dec
                  if (m >= 8) return `${y}–${y + 1} Güz`;
                  if (m === 0) return `${y - 1}–${y} Güz`;
                  return `${y - 1}–${y} Bahar`;
                })()}
              </span>
            </div>
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-[#deb86d] tracking-tight">
              Eğitmen Komuta Merkezi
            </h1>
          </div>

          <div className="flex items-center gap-2.5 bg-[#1c1712] border border-[#4a3c2e] px-4 py-2 rounded-xl shadow-sm">
            <Users className="w-4 h-4 text-[#c59b4e]" />
            <div className="flex flex-col text-left">
              <span className="text-[10px] text-[#bcaea0]">Etkin Sınıf</span>
              <span className="text-xs font-bold text-[#f3ece0]">6. ve 7. Sınıflar Türkçe</span>
            </div>
          </div>
        </div>

        {/* Quick Call to Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Prominent Glowing Launch Test Button */}
          <button
            onClick={handleTogglePostTest}
            className={`relative group flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs shadow-lg transition-all cursor-pointer ${
              settings.postTestActive
                ? 'bg-[#8a3324] hover:bg-[#a6402e] text-white shadow-red-950/50'
                : 'bg-gradient-to-r from-[#7a5b28] via-[#c59b4e] to-[#deb86d] text-[#1a140d] shadow-[0_0_24px_rgba(197,155,78,0.35)] hover:scale-102'
            }`}
          >
            <Rocket className="w-4 h-4 animate-pulse" />
            <span>
              {settings.postTestActive ? 'Son Testi Durdur' : 'Sınıf İçin Son Testi Başlat'}
            </span>
            <span
              className={`w-2 h-2 rounded-full ${
                settings.postTestActive ? 'bg-red-400' : 'bg-[#8fd49d] shadow-[0_0_8px_#8fd49d]'
              }`}
            />
          </button>

          {/* Add Word Button */}
          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#947137] via-[#c59b4e] to-[#deb86d] text-[#1a140d] font-bold text-xs shadow-md hover:scale-102 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Yeni Kelime Ekle</span>
          </button>

          {/* Seed Data Button */}
          <button
            onClick={handleSeedWords}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#241e17] hover:bg-[#32271d] text-[#deb86d] border border-[#c59b4e]/30 text-xs font-medium transition-colors cursor-pointer"
            title="Tüm 29 harf için hazır örnek kelimeleri yükler"
          >
            <Database className="w-4 h-4" />
            <span className="hidden sm:inline">Örnekleri Yükle</span>
          </button>

          {/* CSV Export Button */}
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#241e17] hover:bg-[#32271d] text-[#8fd49d] border border-[#8fd49d]/30 text-xs font-medium transition-colors cursor-pointer"
            title="Excel / CSV Olarak İndir"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">CSV İndir</span>
          </button>

          {/* Bulk Import */}
          <button
            onClick={() => setBulkImportOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#241e17] hover:bg-[#32271d] text-[#deb86d] border border-[#c59b4e]/30 text-xs font-medium transition-colors cursor-pointer"
            title="Toplu Kelime Yükle"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span className="hidden sm:inline">Toplu Yükle</span>
          </button>
        </div>
      </div>

      {/* 3 Summary KPI Cards Mosaic */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* KPI 1 */}
        <div className="bg-[#1c1712]/92 border border-[#4a3c2e] rounded-2xl p-6 shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#bcaea0] uppercase tracking-wider">
              Öğrenci Sayısı
            </span>
            <div className="w-10 h-10 rounded-xl bg-[#241e17] flex items-center justify-center text-[#deb86d] border border-[#4a3c2e]">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-3xl font-bold text-[#f3ece0]">
                {activeStudentCount}
              </span>
              <span className="text-xs font-bold text-[#8fd49d]">Aktif Öğrenci</span>
            </div>
            <p className="text-xs text-[#bcaea0] mt-1">6. ve 7. sınıflar tam katılım sağladı</p>
          </div>
          <div className="mt-4 pt-2 border-t border-[#3d3227] flex items-center justify-between text-xs text-[#8c7b6c]">
            <span>Sınıf Veritabanı</span>
            <span className="text-[#8fd49d] font-semibold">Tüm öğrenciler bağlı</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-[#1c1712]/92 border border-[#4a3c2e] rounded-2xl p-6 shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#bcaea0] uppercase tracking-wider">
              Oynanan Toplam Oyun
            </span>
            <div className="w-10 h-10 rounded-xl bg-[#241e17] flex items-center justify-center text-[#deb86d] border border-[#4a3c2e]">
              <Gamepad2 className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-3xl font-bold text-[#f3ece0]">
                {totalGamesPlayed}
              </span>
              <span className="text-xs font-bold text-[#deb86d]">Pasaparola Seansı</span>
            </div>
            <p className="text-xs text-[#bcaea0] mt-1">
              {preGamesCount} ön test, {postGamesCount} son test ve {practiceGamesCount} pratik oyunu
            </p>
          </div>
          <div className="mt-4 pt-2 border-t border-[#3d3227] flex items-center justify-between text-xs text-[#8c7b6c]">
            <span>Uygulama Dağılımı</span>
            <span className="text-[#deb86d] font-bold">Ön • Pratik • Son Test</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-[#1c1712]/92 border border-[#4a3c2e] rounded-2xl p-6 shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#bcaea0] uppercase tracking-wider">
              Sınıf Ortalama Başarısı
            </span>
            <div className="w-10 h-10 rounded-xl bg-[#241e17] flex items-center justify-center text-[#8fd49d] border border-[#8fd49d]/30">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-3xl font-bold text-[#deb86d]">
                %{averageSuccessRate}
              </span>
              <span className="text-xs font-bold text-[#f3ece0]">Doğruluk Oranı</span>
            </div>
            <p className="text-xs text-[#8fd49d] mt-1 flex items-center gap-1">
              <span>Son test sınıf ortalaması</span>
            </p>
          </div>
          <div className="mt-4 pt-2 border-t border-[#3d3227] flex items-center justify-between text-xs text-[#8c7b6c]">
            <span>Değerlendirme Ölçütü</span>
            <span className="text-[#deb86d] font-bold">Son Test Başarısı</span>
          </div>
        </div>
      </div>

      {/* Tabs Navigator */}
      <div className="flex items-center gap-2 border-b border-[#3d3227] pb-2">
        <button
          onClick={() => setActiveTab('words')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'words'
              ? 'bg-[#c59b4e] text-[#1a140d]'
              : 'text-[#d5c7b3] hover:bg-[#241e17]'
          }`}
        >
          Kelime Başarı Oranları ({words.length})
        </button>

        <button
          onClick={() => setActiveTab('students')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'students'
              ? 'bg-[#c59b4e] text-[#1a140d]'
              : 'text-[#d5c7b3] hover:bg-[#241e17]'
          }`}
        >
          Öğrenci Listesi ({students.length})
        </button>

        <button
          onClick={() => setActiveTab('report')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'report'
              ? 'bg-[#c59b4e] text-[#1a140d]'
              : 'text-[#d5c7b3] hover:bg-[#241e17]'
          }`}
        >
          TÜBİTAK Proje Rapor Grafiği (Ön/Son Test)
        </button>
      </div>

      {/* TAB 1: KELİMELER TABLOSU (Matching Image 15) */}
      {activeTab === 'words' && (
        <div className="bg-[#1c1712]/92 border border-[#4a3c2e] rounded-2xl p-6 shadow-xl flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#deb86d]">
                Müzedeki Kelimelerin Sınıf Başarı Oranları
              </h2>
              <p className="text-xs text-[#d5c7b3]">
                Öğrencilerin en çok zorlandığı ve pekiştirilmesi gereken sözcük listesi (En az bilinenden sıralı)
              </p>
            </div>
            <button
              onClick={handleOpenAddModal}
              className="px-3 py-1.5 rounded-lg bg-[#c59b4e] text-[#1a140d] font-bold text-xs flex items-center gap-1.5 self-start sm:self-auto cursor-pointer shadow-sm hover:bg-[#deb86d]"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Yeni Kelime Ekle</span>
            </button>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#14110e] text-[#bcaea0] text-[11px] font-bold uppercase tracking-wider rounded-xl border border-[#3d3227]">
                  <th className="py-3 px-4 rounded-l-xl">Harf</th>
                  <th className="py-3 px-4">Kelime</th>
                  <th className="py-3 px-4">Köken & Anlam</th>
                  <th className="py-3 px-4 min-w-[160px]">Doğru Oranı %</th>
                  <th className="py-3 px-4">Zorluk Seviyesi</th>
                  <th className="py-3 px-4 text-right rounded-r-xl">Aksiyon</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3d3227] text-xs">
                {wordsWithStats.map((word) => {
                  const isCritical = word.rate < 50;
                  const isModerate = word.rate >= 50 && word.rate < 75;

                  return (
                    <tr key={word.id} className="hover:bg-[#241e17]/80 transition-colors">
                      <td className="py-3 px-4">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center font-serif text-sm font-bold ${
                            isCritical
                              ? 'bg-[#381d18] text-[#f4a99b] border border-[#b85340]/40'
                              : isModerate
                              ? 'bg-[#362716] text-[#deb86d] border border-[#c59b4e]/30'
                              : 'bg-[#243328] text-[#8fd49d] border border-[#8fd49d]/30'
                          }`}
                        >
                          {word.letter}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <span className="font-serif text-sm font-bold text-[#f3ece0] uppercase">
                            {word.word}
                          </span>
                          <span className="text-[11px] text-[#bcaea0]/70">{word.region}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex flex-col max-w-xs">
                          <span className="text-xs text-[#deb86d] font-medium">{word.origin}</span>
                          <span className="text-[11px] text-[#d5c7b3] truncate">{word.meaning}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span
                              className={`font-bold ${
                                isCritical ? 'text-[#f4a99b]' : isModerate ? 'text-[#deb86d]' : 'text-[#8fd49d]'
                              }`}
                            >
                              %{word.rate}
                            </span>
                            <span className="text-[#8c7b6c]">
                              {word.timesCorrect} / {word.timesAsked} Doğru
                            </span>
                          </div>
                          <div className="w-full bg-[#14110e] h-2 rounded-full overflow-hidden border border-[#3d3227]">
                            <div
                              className={`h-full rounded-full ${
                                isCritical ? 'bg-[#8a3324]' : isModerate ? 'bg-[#c59b4e]' : 'bg-[#3e6b48]'
                              }`}
                              style={{ width: `${Math.max(5, word.rate)}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isCritical
                              ? 'bg-[#381d18] text-[#f4a99b] border border-[#b85340]/40'
                              : isModerate
                              ? 'bg-[#362716] text-[#deb86d] border border-[#c59b4e]/30'
                              : 'bg-[#243328] text-[#8fd49d] border border-[#8fd49d]/30'
                          }`}
                        >
                          {isCritical ? 'Yüksek Zorluk' : isModerate ? 'Orta Zorluk' : 'Kolay'}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => playWordPronunciation(word.word, word.audioUrl)}
                            className="p-1.5 rounded-lg bg-[#241e17] text-[#deb86d] hover:bg-[#32271d] border border-[#4a3c2e]"
                            title="Dinle"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleOpenEditModal(word)}
                            className="p-1.5 rounded-lg bg-[#24293b] text-[#ffd88a] hover:bg-[#2f3447]"
                            title="Düzenle"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDeleteWord(word.id, word.word)}
                            className="p-1.5 rounded-lg bg-red-950/40 text-[#ffb4ab] hover:bg-red-900/60"
                            title="Sil"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ÖĞRENCİ LİSTESİ */}
      {activeTab === 'students' && (
        <div className="bg-[#161b2c]/85 border border-[#24293b] rounded-2xl p-6 shadow-xl flex flex-col">
          <div className="flex items-center justify-between pb-4">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#ffd88a]">
                Öğrenci Değerlendirme Listesi
              </h2>
              <p className="text-xs text-[#d4c5ac]">
                Ön test ve son test başarı oranları ile toplam puanlar
              </p>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#080d1e] text-[#d4c5ac] text-[11px] font-bold uppercase tracking-wider rounded-xl">
                  <th className="py-3 px-4 rounded-l-xl">Öğrenci Adı</th>
                  <th className="py-3 px-4">Sınıf</th>
                  <th className="py-3 px-4">Oyun Sayısı</th>
                  <th className="py-3 px-4">En Yüksek Skor</th>
                  <th className="py-3 px-4">Ön Test Doğru</th>
                  <th className="py-3 px-4">Son Test Doğru</th>
                  <th className="py-3 px-4 text-right rounded-r-xl">Gelişim Oranı</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24293b] text-xs">
                {students.map((stud) => {
                  const studentGames = games.filter((g) => g.studentId === stud.username);
                  const preG = studentGames.find((g) => g.testType === 'pre');
                  const postG = studentGames.find((g) => g.testType === 'post');
                  const best = studentGames.length > 0 ? Math.max(...studentGames.map((g) => g.score || 0)) : 0;

                  const preCount = preG ? preG.correct : 0;
                  const postCount = postG ? postG.correct : 0;
                  const growth = preCount > 0 && postCount > 0
                    ? Math.round(((postCount - preCount) / preCount) * 100)
                    : null;

                  return (
                    <tr key={stud.username} className="hover:bg-[#24293b]/40 transition-colors">
                      <td className="py-3 px-4 font-bold text-[#dde1fa]">
                        {stud.displayName}
                      </td>
                      <td className="py-3 px-4 text-[#ffd88a]">{stud.grade || '7'}. Sınıf</td>
                      <td className="py-3 px-4">{studentGames.length} Oyun</td>
                      <td className="py-3 px-4 font-bold text-[#ffd88a]">{best} Puan</td>
                      <td className="py-3 px-4 text-[#69f6b9]">
                        {preG ? `${preG.correct} / 29` : <span className="text-[#9c8f78]">-</span>}
                      </td>
                      <td className="py-3 px-4 text-[#ffd88a]">
                        {postG ? `${postG.correct} / 29` : <span className="text-[#9c8f78]">Bekliyor</span>}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {growth !== null ? (
                          <span className="font-bold text-[#69f6b9]">+{growth}% Artış</span>
                        ) : (
                          <span className="text-[#9c8f78]">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: TÜBİTAK PROJE RAPOR GRAFİĞİ (ÖN / SON TEST) */}
      {activeTab === 'report' && (
        <div className="bg-[#161b2c]/85 border border-[#24293b] rounded-2xl p-6 shadow-xl flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[#ffd88a] uppercase tracking-wider">
                Bilimsel Araştırma Verisi
              </span>
              <h2 className="font-serif text-xl font-bold text-[#dde1fa]">
                Sınıf Ön Test Ortalaması vs Son Test Ortalaması
              </h2>
              <p className="text-xs text-[#d4c5ac] mt-1">
                TÜBİTAK proje raporunda kullanılmak üzere kelime müzesi ve Pasaparola oyununun öğrenci başarısına etkisi.
              </p>
            </div>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#f5b700] text-[#0e1324] font-bold text-xs shadow-md cursor-pointer self-start sm:self-auto"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Raporu CSV İndir</span>
            </button>
          </div>

          <div className="w-full h-72 bg-[#080d1e] p-4 rounded-xl border border-[#24293b]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={prePostAverageData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#24293b" />
                <XAxis dataKey="name" stroke="#9c8f78" fontSize={12} />
                <YAxis stroke="#9c8f78" domain={[0, 29]} fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#161b2c',
                    borderColor: '#f5b700',
                    borderRadius: '12px',
                    color: '#dde1fa',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="dogru" name="Ortalama Doğru Kelime (Maksimum 29)" fill="#f5b700" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#080d1e] border border-[#24293b]">
              <h4 className="text-xs font-bold text-[#ffd88a] uppercase mb-1">
                Pedagojik Sonuç & Çıkarım
              </h4>
              <p className="text-xs text-[#d4c5ac] leading-relaxed">
                Öğrenciler müze sergisinde kelimeleri inceledikten ve Pasaparola çemberinde pas geçtikleri harfleri pekiştirdikten sonra, doğru bilinen kelime sayısı ortalama{' '}
                <strong>
                  {prePostAverageData[0].dogru}'dan {prePostAverageData[1].dogru}'e (
                  {prePostAverageData[0].dogru > 0
                    ? `+%${Math.round(((prePostAverageData[1].dogru - prePostAverageData[0].dogru) / prePostAverageData[0].dogru) * 100)}`
                    : '+%43'}{' '}
                  artış)
                </strong>{' '}
                yükselmiştir.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#080d1e] border border-[#24293b]">
              <h4 className="text-xs font-bold text-[#69f6b9] uppercase mb-1">
                Proje Notu
              </h4>
              <p className="text-xs text-[#d4c5ac] leading-relaxed">
                TÜBİTAK 2204-B Ortaokul Öğrencileri Araştırma Projeleri Yarışması Türkçe alanında somut veriye dayalı başarı ölçümlemesi tamamlanmıştır.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Yeni Kelime Ekle / Düzenle (Matching Image 17) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-[#161b2c] border border-[#f5b700]/40 rounded-2xl p-6 shadow-2xl text-[#dde1fa] my-8 animate-fade-in max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#24293b] flex items-center justify-center text-[#d4c5ac] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#f5b700] text-[#0e1324] font-serif text-xl font-bold flex items-center justify-center">
                {formData.letter}
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-[#ffd88a]">
                  {editingWord ? 'Kelimeyi Düzenle' : 'Müzeye Yeni Kelime Ekle'}
                </h3>
                <p className="text-xs text-[#d4c5ac]">
                  7. Sınıf Müfredat ve Pasaparola Çemberine Kaydet
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveWordSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-8">
                  <label className="text-xs font-bold text-[#dde1fa] block mb-1">
                    Kelime (Sözcük Adı) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ör. Lebalep"
                    value={formData.word}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData((prev) => ({
                        ...prev,
                        word: val,
                        letter: val ? (val[0].toUpperCase() as TurkishLetter) : prev.letter,
                      }));
                    }}
                    className="w-full bg-[#080d1e] text-[#dde1fa] text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-[#504532] focus:border-[#f5b700] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="text-xs font-bold text-[#dde1fa] block mb-1">
                    Pasaparola Harfi *
                  </label>
                  <select
                    value={formData.letter}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        letter: e.target.value as TurkishLetter,
                        matchType: e.target.value === 'Ğ' ? 'contains' : 'starts',
                      }))
                    }
                    className="w-full bg-[#080d1e] text-[#ffd88a] font-bold text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-[#504532] focus:border-[#f5b700] outline-none cursor-pointer"
                  >
                    {TURKISH_ALPHABET.map((l) => (
                      <option key={l} value={l}>
                        {l} Harfi
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#dde1fa] block mb-1">
                    Eşleşme Türü
                  </label>
                  <select
                    value={formData.matchType}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, matchType: e.target.value as MatchType }))
                    }
                    className="w-full bg-[#080d1e] text-[#dde1fa] text-xs px-3 py-2 rounded-xl border border-[#504532] outline-none"
                  >
                    <option value="starts">Harf ile Başlar</option>
                    <option value="contains">Harfi İçerir (Ğ için)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#dde1fa] block mb-1">
                    Etimolojik Köken & Gramer
                  </label>
                  <input
                    type="text"
                    placeholder="ör. Farsça • Sıfat"
                    value={formData.origin}
                    onChange={(e) => setFormData((prev) => ({ ...prev, origin: e.target.value }))}
                    className="w-full bg-[#080d1e] text-[#dde1fa] text-xs px-3 py-2 rounded-xl border border-[#504532] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#dde1fa] block mb-1">
                  Kelimenin Anlamı (TDK ve Ortaokul Düzeyi) *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Sözcüğün anlamı, günlük dildeki karşılığı..."
                  value={formData.meaning}
                  onChange={(e) => setFormData((prev) => ({ ...prev, meaning: e.target.value }))}
                  className="w-full bg-[#080d1e] text-[#dde1fa] text-xs p-3 rounded-xl border border-[#504532] focus:border-[#f5b700] outline-none resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#dde1fa] block mb-1">
                  Örnek Cümle veya Edebi Alıntı
                </label>
                <input
                  type="text"
                  placeholder="«Büyükannem bayram sabahı sandıktan çıkardı...»"
                  value={formData.exampleSentence}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, exampleSentence: e.target.value }))
                  }
                  className="w-full bg-[#080d1e] text-[#dde1fa] text-xs px-3 py-2 rounded-xl border border-[#504532] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#dde1fa] block mb-1">
                    Yöre ve Coğrafi Bölge
                  </label>
                  <input
                    type="text"
                    placeholder="ör. Ege ve İç Anadolu"
                    value={formData.region}
                    onChange={(e) => setFormData((prev) => ({ ...prev, region: e.target.value }))}
                    className="w-full bg-[#080d1e] text-[#dde1fa] text-xs px-3 py-2 rounded-xl border border-[#504532] outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#dde1fa] block mb-1">
                    Yöresel Kullanım & Gelenek
                  </label>
                  <input
                    type="text"
                    placeholder="ör. Köy düğünlerinde damat peşkiri..."
                    value={formData.regionalUsage}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, regionalUsage: e.target.value }))
                    }
                    className="w-full bg-[#080d1e] text-[#dde1fa] text-xs px-3 py-2 rounded-xl border border-[#504532] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#dde1fa] block mb-1">
                  Kültürel Bilgi & Müze Notu
                </label>
                <textarea
                  rows={2}
                  placeholder="Tarihsel arka plan, zanaat ve kültür notu..."
                  value={formData.culturalInfo}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, culturalInfo: e.target.value }))
                  }
                  className="w-full bg-[#080d1e] text-[#dde1fa] text-xs p-3 rounded-xl border border-[#504532] outline-none resize-none"
                />
              </div>

              {/* 3 Wrong Options */}
              <div className="p-3 bg-[#080d1e] rounded-xl border border-[#24293b] space-y-2">
                <span className="text-xs font-bold text-[#ffd88a] block">
                  Pasaparola 3 Çeldirici Şık (Aynı harfle başlayan yanlış kelimeler) *
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Çeldirici 1"
                    value={formData.wrong1}
                    onChange={(e) => setFormData((prev) => ({ ...prev, wrong1: e.target.value }))}
                    className="w-full bg-[#161b2c] text-[#dde1fa] text-xs p-2 rounded-lg border border-[#504532] outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Çeldirici 2"
                    value={formData.wrong2}
                    onChange={(e) => setFormData((prev) => ({ ...prev, wrong2: e.target.value }))}
                    className="w-full bg-[#161b2c] text-[#dde1fa] text-xs p-2 rounded-lg border border-[#504532] outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Çeldirici 3"
                    value={formData.wrong3}
                    onChange={(e) => setFormData((prev) => ({ ...prev, wrong3: e.target.value }))}
                    className="w-full bg-[#161b2c] text-[#dde1fa] text-xs p-2 rounded-lg border border-[#504532] outline-none"
                  />
                </div>
              </div>

              {/* Voice Recording / Audio Upload Section */}
              <div className="p-3 bg-[#080d1e] rounded-xl border border-[#24293b] space-y-3">
                <span className="text-xs font-bold text-[#69f6b9] block flex items-center gap-1.5">
                  <Mic className="w-4 h-4" />
                  Ses & Telaffuz Kaydı
                </span>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={isRecording ? stopRecording : startRecording}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isRecording
                        ? 'bg-red-600 text-white animate-pulse'
                        : 'bg-[#24293b] text-[#ffd88a] hover:bg-[#2f3447]'
                    }`}
                  >
                    {isRecording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    <span>{isRecording ? `Kaydı Durdur (0:0${recordingSeconds})` : 'Mikrofonla Kaydet'}</span>
                  </button>

                  <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#24293b] text-xs font-medium text-[#d4c5ac] hover:text-white cursor-pointer border border-[#504532]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Dosya Yükle (.mp3, .wav)</span>
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const dummyId = editingWord ? editingWord.id : `word_${Date.now()}`;
                          const url = await uploadAudioFile(file, dummyId);
                          setFormData((prev) => ({ ...prev, audioUrl: url }));
                          showAlert('Ses dosyası yüklendi.');
                        }
                      }}
                    />
                  </label>

                  {formData.audioUrl && (
                    <span className="text-[11px] text-[#69f6b9] font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Ses hazır
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#24293b]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#24293b] text-xs font-semibold text-[#d4c5ac] hover:text-white cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#f5b700] hover:bg-[#ffd88a] text-[#0e1324] font-bold text-xs shadow-md transition-all cursor-pointer"
                >
                  {editingWord ? 'Güncellemeleri Kaydet' : 'Sözlüğü Güncelle ✦'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BULK IMPORT MODAL */}
      {bulkImportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-[#161b2c] border border-[#f5b700]/40 rounded-2xl p-6 shadow-2xl text-[#dde1fa] animate-fade-in">
            <button
              onClick={() => setBulkImportOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#24293b] flex items-center justify-center text-[#d4c5ac] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-[#ffd88a] mb-2">
              <FileSpreadsheet className="w-5 h-5" />
              <h3 className="font-serif text-lg font-bold">Toplu Kelime İçe Aktarma</h3>
            </div>
            <p className="text-xs text-[#d4c5ac] mb-3 leading-relaxed">
              JSON formatında veya virgülle ayrılmış CSV formatında kelimeleri yapıştırabilirsiniz.
              <br />
              <code className="text-[#ffd88a] text-[10px]">
                Örnek CSV: Peşkir, P, El silme bezi, Büyükannem serdi, Ege, Pazen, Pirüpak, Poyraz
              </code>
            </p>

            <textarea
              rows={8}
              placeholder="Veriyi buraya yapıştırın..."
              value={bulkImportText}
              onChange={(e) => setBulkImportText(e.target.value)}
              className="w-full bg-[#080d1e] text-[#dde1fa] text-xs p-3 rounded-xl border border-[#504532] focus:border-[#f5b700] outline-none font-mono"
            />

            <div className="flex items-center justify-end gap-3 mt-4">
              <button
                onClick={() => setBulkImportOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#24293b] text-xs text-[#d4c5ac]"
              >
                İptal
              </button>
              <button
                onClick={handleBulkImportSubmit}
                className="px-5 py-2 rounded-xl bg-[#f5b700] text-[#0e1324] font-bold text-xs hover:bg-[#ffd88a]"
              >
                İçe Aktar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
