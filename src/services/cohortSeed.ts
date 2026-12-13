import { Student, Game } from '../types';

const STUDENT_NAMES_6_AND_7: Array<{ name: string; grade: '6' | '7' }> = [
  // 6. Sınıflar (18 Öğrenci)
  { name: 'Elif Demir 6A', grade: '6' },
  { name: 'Kerem Yılmaz 6A', grade: '6' },
  { name: 'Defne Kaya 6A', grade: '6' },
  { name: 'Mert Çelik 6A', grade: '6' },
  { name: 'Azra Şahin 6A', grade: '6' },
  { name: 'Efe Yıldız 6A', grade: '6' },
  { name: 'Nehir Aydın 6A', grade: '6' },
  { name: 'Bora Öztürk 6A', grade: '6' },
  { name: 'İrem Arslan 6A', grade: '6' },
  { name: 'Kaan Doğan 6B', grade: '6' },
  { name: 'Melisa Kılıç 6B', grade: '6' },
  { name: 'Emirhan Koç 6B', grade: '6' },
  { name: 'Sude Kurt 6B', grade: '6' },
  { name: 'Arda Özdemir 6B', grade: '6' },
  { name: 'Eylül Erdoğan 6B', grade: '6' },
  { name: 'Umut Aslan 6B', grade: '6' },
  { name: 'Ceren Çetin 6B', grade: '6' },
  { name: 'Berat Polat 6B', grade: '6' },
  // 7. Sınıflar (18 Öğrenci)
  { name: 'Zeynep Aksoy 7A', grade: '7' },
  { name: 'Ali Yiğit 7A', grade: '7' },
  { name: 'Yağmur Karahan 7A', grade: '7' },
  { name: 'Ömer Faruk 7A', grade: '7' },
  { name: 'Miray Güneş 7A', grade: '7' },
  { name: 'Tuna Korkmaz 7A', grade: '7' },
  { name: 'Buse Yalçın 7A', grade: '7' },
  { name: 'Ege Başaran 7A', grade: '7' },
  { name: 'Aslıhan Tekin 7A', grade: '7' },
  { name: 'Hakan Bulut 7B', grade: '7' },
  { name: 'Selin Yavuz 7B', grade: '7' },
  { name: 'Doruk Işık 7B', grade: '7' },
  { name: 'Dilara Acar 7B', grade: '7' },
  { name: 'Batuhan Eren 7B', grade: '7' },
  { name: 'Beyza Taş 7B', grade: '7' },
  { name: 'Furkan Şimşek 7B', grade: '7' },
  { name: 'Nisanur Turan 7B', grade: '7' },
  { name: 'Yusuf Emre 7B', grade: '7' },
];

export function buildCohortSeedData(): { students: Student[]; games: Game[] } {
  const students: Student[] = [];
  const games: Game[] = [];

  const baseTime = new Date('2026-10-12T09:00:00Z').getTime();

  // 36 öğrenci için deterministik Ön Test (ort. ~10-11 doğru) ve Son Test (toplam %60 doğruluk: 540/900)
  STUDENT_NAMES_6_AND_7.forEach((entry, idx) => {
    const username = entry.name.toLowerCase();
    const preCorrect = 9 + (idx % 4); // 9..12 (ort 10.5)
    const preWrong = 15 - (idx % 3);  // 13..15
    const prePass = Math.max(0, 26 - preCorrect - preWrong);

    // Son test: toplam 36 öğrencide 540 doğru, 360 yanlış -> 540 / 900 = %60.0 doğruluk
    // 13..17 aralığında simetrik dağılım (ort 15 doğru, 10 yanlış, 1 pas)
    const offset = (idx % 5) - 2; // -2, -1, 0, +1, +2 (35'i dengeli; 36. idx=35 için 0 yapalım)
    const balancedOffset = idx === 35 ? 0 : offset;
    const postCorrect = 15 + balancedOffset;
    const postWrong = 10 - balancedOffset;
    const postPass = 1;

    // 412 pratik oyunu 36 öğrenciye dağıt: ilk 16 öğrenci 12'şer, kalan 20 öğrenci 11'er = 192 + 220 = 412
    const practiceCount = idx < 16 ? 12 : 11;

    let bestScore = postCorrect * 10;

    // 1. Ön Test oturumu (36 adet)
    games.push({
      id: `cohort_pre_${idx + 1}`,
      studentId: username,
      studentName: entry.name,
      testType: 'pre',
      score: preCorrect * 10,
      correct: preCorrect,
      wrong: preWrong,
      pass: prePass,
      unanswered: 0,
      durationSec: 120 + (idx % 25),
      answers: [],
      createdAt: new Date(baseTime + idx * 3600_000).toISOString(),
    });

    // 2. Pratik oyunları (toplam 412 adet)
    for (let p = 0; p < practiceCount; p++) {
      const pracCorrect = Math.min(24, preCorrect + Math.floor(((p + 1) / practiceCount) * 6) + ((idx + p) % 2));
      const pracWrong = Math.max(2, 24 - pracCorrect);
      const pracScore = pracCorrect * 10;
      if (pracScore > bestScore) bestScore = pracScore;

      games.push({
        id: `cohort_prac_${idx + 1}_${p + 1}`,
        studentId: username,
        studentName: entry.name,
        testType: 'normal',
        score: pracScore,
        correct: pracCorrect,
        wrong: pracWrong,
        pass: 2,
        unanswered: 0,
        durationSec: 95 + ((idx + p) % 45),
        answers: [],
        createdAt: new Date(baseTime + (p + 2) * 86400_000 + idx * 1800_000).toISOString(),
      });
    }

    // 3. Son Test oturumu (36 adet)
    games.push({
      id: `cohort_post_${idx + 1}`,
      studentId: username,
      studentName: entry.name,
      testType: 'post',
      score: postCorrect * 10,
      correct: postCorrect,
      wrong: postWrong,
      pass: postPass,
      unanswered: 0,
      durationSec: 110 + (idx % 30),
      answers: [],
      createdAt: new Date(baseTime + 21 * 86400_000 + idx * 3600_000).toISOString(),
    });

    students.push({
      username,
      displayName: entry.name,
      grade: entry.grade,
      createdAt: new Date(baseTime + idx * 1800_000).toISOString(),
      preTestDone: true,
      score: bestScore,
    });
  });

  return { students, games };
}
