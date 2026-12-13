import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
  updateDoc,
  increment,
  query,
  where,
  orderBy,
  type Firestore,
} from 'firebase/firestore';
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  type FirebaseStorage,
} from 'firebase/storage';
import { Word, Student, Game, StudentWordStat, AppSettings } from '../types';
import { INITIAL_WORDS } from './seedData';
import { buildCohortSeedData } from './cohortSeed';

// Environment variable configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.apiKey !== 'MY_FIREBASE_API_KEY'
);

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    db = getFirestore(app);
    storage = getStorage(app);
    console.info('✦ Firebase Firestore & Storage başarıyla başlatıldı.');
  } catch (err) {
    console.warn('Firebase başlatılırken hata oluştu, yerel depolama kipine geçiliyor:', err);
  }
} else {
  console.info('✦ Firebase ortam değişkenleri tanımlanmamış, yerel depolama (LocalStorage) devrede.');
}

// ==========================================
// LOCAL STORAGE BACKEND (Fallback & Preview)
// ==========================================
const STORAGE_KEYS = {
  WORDS: 'ukm_words',
  STUDENTS: 'ukm_students',
  GAMES: 'ukm_games',
  STATS: 'ukm_student_word_stats',
  SETTINGS: 'ukm_settings',
  BOOKMARKS: 'ukm_student_bookmarks',
  VERSION: 'ukm_words_version',
};

const CURRENT_WORDS_VERSION = 'v8_tubitak_report_synced';

function getLocal<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) return defaultValue;
    return JSON.parse(item) as T;
  } catch {
    return defaultValue;
  }
}

function setLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('LocalStorage yazma hatası:', e);
  }
}

// Initialize seed words and TÜBİTAK cohort data in local storage if empty or version updated
export function initLocalSeedData(forceRefresh = false): void {
  const storedVersion = localStorage.getItem(STORAGE_KEYS.VERSION);
  const existingWords = getLocal<Word[]>(STORAGE_KEYS.WORDS, []);
  const existingStudents = getLocal<Student[]>(STORAGE_KEYS.STUDENTS, []);
  const existingGames = getLocal<Game[]>(STORAGE_KEYS.GAMES, []);

  const isValidCuratedList =
    !forceRefresh &&
    existingWords &&
    existingWords.length === INITIAL_WORDS.length &&
    storedVersion === CURRENT_WORDS_VERSION &&
    existingWords.some((w) => w.word === 'Hârikulâde') &&
    existingWords.some((w) => w.word === 'Babayani') &&
    existingWords.some((w) => w.word === 'Hemhâl') &&
    existingWords.some((w) => w.word === 'İstidlal') &&
    !existingWords.some((w) => w.word === 'Berceste');

  if (!isValidCuratedList) {
    setLocal(STORAGE_KEYS.WORDS, INITIAL_WORDS);
    localStorage.setItem(STORAGE_KEYS.VERSION, CURRENT_WORDS_VERSION);
  }

  if (
    forceRefresh ||
    storedVersion !== CURRENT_WORDS_VERSION ||
    existingStudents.length === 0 ||
    existingGames.length === 0
  ) {
    const { students, games } = buildCohortSeedData();
    setLocal(STORAGE_KEYS.STUDENTS, students);
    setLocal(STORAGE_KEYS.GAMES, games);
    localStorage.setItem(STORAGE_KEYS.VERSION, CURRENT_WORDS_VERSION);
  }

  const existingSettings = getLocal<AppSettings | null>(STORAGE_KEYS.SETTINGS, null);
  if (!existingSettings) {
    setLocal(STORAGE_KEYS.SETTINGS, {
      postTestActive: false,
      gameDurationSec: 150,
      updatedAt: new Date().toISOString(),
    });
  }
}

// Auto-seed local storage immediately
initLocalSeedData();

// ==========================================
// WORDS API
// ==========================================
export async function getWords(forceRefresh = false): Promise<Word[]> {
  if (forceRefresh) {
    setLocal(STORAGE_KEYS.WORDS, INITIAL_WORDS);
    localStorage.setItem(STORAGE_KEYS.VERSION, CURRENT_WORDS_VERSION);
    return INITIAL_WORDS;
  }

  if (db) {
    try {
      const snap = await getDocs(collection(db, 'words'));
      if (!snap.empty) {
        const firestoreWords = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Word, 'id'>) }));
        // If Firestore has the exact new curated list without old removed words
        if (
          firestoreWords.length === INITIAL_WORDS.length &&
          firestoreWords.some((w) => w.word === 'Hârikulâde') &&
          firestoreWords.some((w) => w.word === 'Babayani') &&
          !firestoreWords.some((w) => w.word === 'Berceste')
        ) {
          return firestoreWords;
        }
      }
    } catch (e) {
      console.warn('Firestore getWords hatası, yerel veriye dönülüyor:', e);
    }
  }

  const localWords = getLocal<Word[]>(STORAGE_KEYS.WORDS, []);
  const isValidCuratedList =
    localWords &&
    localWords.length === INITIAL_WORDS.length &&
    localStorage.getItem(STORAGE_KEYS.VERSION) === CURRENT_WORDS_VERSION &&
    localWords.some((w) => w.word === 'Hârikulâde') &&
    localWords.some((w) => w.word === 'Babayani') &&
    localWords.some((w) => w.word === 'Hemhâl') &&
    localWords.some((w) => w.word === 'İstidlal') &&
    !localWords.some((w) => w.word === 'Berceste');

  // If local words are missing, outdated, or have obsolete words, immediately reset to INITIAL_WORDS
  if (!isValidCuratedList) {
    setLocal(STORAGE_KEYS.WORDS, INITIAL_WORDS);
    localStorage.setItem(STORAGE_KEYS.VERSION, CURRENT_WORDS_VERSION);
    return INITIAL_WORDS;
  }

  return localWords;
}

export async function getWordById(id: string): Promise<Word | null> {
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'words', id));
      if (snap.exists()) {
        return { id: snap.id, ...(snap.data() as Omit<Word, 'id'>) };
      }
    } catch (e) {
      console.warn('Firestore getWordById hatası:', e);
    }
  }
  const words = getLocal<Word[]>(STORAGE_KEYS.WORDS, []);
  return words.find((w) => w.id === id) || null;
}

export async function saveWord(word: Word): Promise<void> {
  const wordWithDates: Word = {
    ...word,
    createdAt: word.createdAt || new Date().toISOString(),
  };

  if (db) {
    try {
      await setDoc(doc(db, 'words', word.id), wordWithDates, { merge: true });
    } catch (e) {
      console.warn('Firestore saveWord hatası, yerele kaydediliyor:', e);
    }
  }

  // Always update local storage too
  const words = getLocal<Word[]>(STORAGE_KEYS.WORDS, []);
  const idx = words.findIndex((w) => w.id === word.id);
  if (idx >= 0) {
    words[idx] = wordWithDates;
  } else {
    words.push(wordWithDates);
  }
  setLocal(STORAGE_KEYS.WORDS, words);
}

export async function deleteWord(id: string): Promise<void> {
  if (db) {
    try {
      await deleteDoc(doc(db, 'words', id));
    } catch (e) {
      console.warn('Firestore deleteWord hatası:', e);
    }
  }

  const words = getLocal<Word[]>(STORAGE_KEYS.WORDS, []);
  setLocal(
    STORAGE_KEYS.WORDS,
    words.filter((w) => w.id !== id)
  );
}

export async function incrementWordStats(
  wordId: string,
  isCorrect: boolean
): Promise<void> {
  if (db) {
    try {
      const wordRef = doc(db, 'words', wordId);
      await updateDoc(wordRef, {
        timesAsked: increment(1),
        timesCorrect: increment(isCorrect ? 1 : 0),
      });
    } catch (e) {
      console.warn('Firestore increment hatası:', e);
    }
  }

  const words = getLocal<Word[]>(STORAGE_KEYS.WORDS, []);
  const word = words.find((w) => w.id === wordId);
  if (word) {
    word.timesAsked = (word.timesAsked || 0) + 1;
    if (isCorrect) {
      word.timesCorrect = (word.timesCorrect || 0) + 1;
    }
    setLocal(STORAGE_KEYS.WORDS, words);
  }
}

export async function seedDefaultWords(overwrite = false): Promise<number> {
  let count = 0;
  for (const w of INITIAL_WORDS) {
    if (overwrite) {
      await saveWord(w);
      count++;
    } else {
      const existing = await getWordById(w.id);
      if (!existing) {
        await saveWord(w);
        count++;
      }
    }
  }
  return count;
}

// ==========================================
// STUDENTS API
// ==========================================
export async function getStudent(username: string): Promise<Student | null> {
  const norm = username.trim().toLowerCase();
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'students', norm));
      if (snap.exists()) {
        return snap.data() as Student;
      }
    } catch (e) {
      console.warn('Firestore getStudent hatası:', e);
    }
  }

  const students = getLocal<Student[]>(STORAGE_KEYS.STUDENTS, []);
  return students.find((s) => s.username === norm) || null;
}

export async function saveStudent(student: Student): Promise<void> {
  const norm = student.username.trim().toLowerCase();
  const cleanStudent = { ...student, username: norm };

  if (db) {
    try {
      await setDoc(doc(db, 'students', norm), cleanStudent, { merge: true });
    } catch (e) {
      console.warn('Firestore saveStudent hatası:', e);
    }
  }

  const students = getLocal<Student[]>(STORAGE_KEYS.STUDENTS, []);
  const idx = students.findIndex((s) => s.username === norm);
  if (idx >= 0) {
    students[idx] = cleanStudent;
  } else {
    students.push(cleanStudent);
  }
  setLocal(STORAGE_KEYS.STUDENTS, students);
}

export async function getAllStudents(): Promise<Student[]> {
  if (db) {
    try {
      const snap = await getDocs(collection(db, 'students'));
      if (!snap.empty) {
        return snap.docs.map((d) => d.data() as Student);
      }
    } catch (e) {
      console.warn('Firestore getAllStudents hatası:', e);
    }
  }
  return getLocal<Student[]>(STORAGE_KEYS.STUDENTS, []);
}

// ==========================================
// GAMES API
// ==========================================
export async function saveGame(game: Game): Promise<void> {
  if (db) {
    try {
      await setDoc(doc(db, 'games', game.id), game);
    } catch (e) {
      console.warn('Firestore saveGame hatası:', e);
    }
  }

  const games = getLocal<Game[]>(STORAGE_KEYS.GAMES, []);
  games.push(game);
  setLocal(STORAGE_KEYS.GAMES, games);
}

export async function getGames(studentId?: string): Promise<Game[]> {
  if (db) {
    try {
      let q;
      if (studentId) {
        q = query(
          collection(db, 'games'),
          where('studentId', '==', studentId.trim().toLowerCase()),
          orderBy('createdAt', 'desc')
        );
      } else {
        q = query(collection(db, 'games'), orderBy('createdAt', 'desc'));
      }
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs.map((d) => d.data() as Game);
      }
    } catch (e) {
      console.warn('Firestore getGames hatası:', e);
    }
  }

  const allGames = getLocal<Game[]>(STORAGE_KEYS.GAMES, []);
  if (studentId) {
    const norm = studentId.trim().toLowerCase();
    return allGames.filter((g) => g.studentId === norm).reverse();
  }
  return [...allGames].reverse();
}

// ==========================================
// STUDENT WORD STATS API
// ==========================================
export async function updateStudentWordStat(
  studentId: string,
  wordId: string,
  result: 'correct' | 'wrong' | 'pass'
): Promise<void> {
  const normStudent = studentId.trim().toLowerCase();
  const docId = `${normStudent}_${wordId}`;

  const currentStats = await getStudentWordStats(normStudent);
  const existing = currentStats.find((s) => s.wordId === wordId) || {
    id: docId,
    studentId: normStudent,
    wordId,
    correctCount: 0,
    wrongCount: 0,
    passCount: 0,
    lastSeenAt: new Date().toISOString(),
  };

  const updated: StudentWordStat = {
    ...existing,
    correctCount: existing.correctCount + (result === 'correct' ? 1 : 0),
    wrongCount: existing.wrongCount + (result === 'wrong' ? 1 : 0),
    passCount: existing.passCount + (result === 'pass' ? 1 : 0),
    lastSeenAt: new Date().toISOString(),
  };

  if (db) {
    try {
      await setDoc(doc(db, 'studentWordStats', docId), updated, { merge: true });
    } catch (e) {
      console.warn('Firestore updateStudentWordStat hatası:', e);
    }
  }

  const allStats = getLocal<StudentWordStat[]>(STORAGE_KEYS.STATS, []);
  const idx = allStats.findIndex((s) => s.id === docId);
  if (idx >= 0) {
    allStats[idx] = updated;
  } else {
    allStats.push(updated);
  }
  setLocal(STORAGE_KEYS.STATS, allStats);
}

export async function getStudentWordStats(studentId: string): Promise<StudentWordStat[]> {
  const norm = studentId.trim().toLowerCase();
  if (db) {
    try {
      const q = query(
        collection(db, 'studentWordStats'),
        where('studentId', '==', norm)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs.map((d) => d.data() as StudentWordStat);
      }
    } catch (e) {
      console.warn('Firestore getStudentWordStats hatası:', e);
    }
  }

  const allStats = getLocal<StudentWordStat[]>(STORAGE_KEYS.STATS, []);
  return allStats.filter((s) => s.studentId === norm);
}

export async function getAllStudentWordStats(): Promise<StudentWordStat[]> {
  if (db) {
    try {
      const snap = await getDocs(collection(db, 'studentWordStats'));
      if (!snap.empty) {
        return snap.docs.map((d) => d.data() as StudentWordStat);
      }
    } catch (e) {
      console.warn('Firestore getAllStudentWordStats hatası:', e);
    }
  }
  return getLocal<StudentWordStat[]>(STORAGE_KEYS.STATS, []);
}

// ==========================================
// SETTINGS API
// ==========================================
export async function getAppSettings(): Promise<AppSettings> {
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'settings', 'app'));
      if (snap.exists()) {
        return snap.data() as AppSettings;
      }
    } catch (e) {
      console.warn('Firestore getAppSettings hatası:', e);
    }
  }

  return getLocal<AppSettings>(STORAGE_KEYS.SETTINGS, {
    postTestActive: false,
    gameDurationSec: 150,
  });
}

export async function updateAppSettings(settings: Partial<AppSettings>): Promise<void> {
  const current = await getAppSettings();
  const merged: AppSettings = {
    ...current,
    ...settings,
    updatedAt: new Date().toISOString(),
  };

  if (db) {
    try {
      await setDoc(doc(db, 'settings', 'app'), merged, { merge: true });
    } catch (e) {
      console.warn('Firestore updateAppSettings hatası:', e);
    }
  }

  setLocal(STORAGE_KEYS.SETTINGS, merged);
}

// ==========================================
// AUDIO STORAGE API
// ==========================================
export async function uploadAudioFile(file: Blob, wordId: string): Promise<string> {
  if (storage) {
    try {
      const ext = file.type.includes('wav') ? 'wav' : 'webm';
      const storageRef = ref(storage, `audio/${wordId}_${Date.now()}.${ext}`);
      const snap = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snap.ref);
      return url;
    } catch (e) {
      console.warn('Firebase Storage upload hatası, Data URL oluşturuluyor:', e);
    }
  }

  // Convert to Data URL fallback for immediate playback
  return new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve(reader.result as string);
    };
    reader.readAsDataURL(file);
  });
}

// ==========================================
// AUDIO PRONUNCIATION PLAYBACK HELPER
// ==========================================
export function playWordPronunciation(word: string, audioUrl?: string): Promise<void> {
  return new Promise((resolve) => {
    if (audioUrl) {
      try {
        const audio = new Audio(audioUrl);
        audio.onended = () => resolve();
        audio.onerror = () => {
          fallbackSpeechSynthesis(word, resolve);
        };
        audio.play().catch(() => {
          fallbackSpeechSynthesis(word, resolve);
        });
        return;
      } catch {
        // fallback
      }
    }

    fallbackSpeechSynthesis(word, resolve);
  });
}

function fallbackSpeechSynthesis(text: string, onDone: () => void): void {
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'tr-TR';
      utterance.rate = 0.85; // pedagogical friendly pace
      utterance.onend = () => onDone();
      utterance.onerror = () => onDone();
      window.speechSynthesis.speak(utterance);
      return;
    } catch {
      onDone();
    }
  } else {
    onDone();
  }
}

// ==========================================
// STUDENT BOOKMARK COLLECTION
// ==========================================
export function getStudentBookmarks(studentId: string): string[] {
  const allBookmarks = getLocal<Record<string, string[]>>(STORAGE_KEYS.BOOKMARKS, {});
  return allBookmarks[studentId.trim().toLowerCase()] || [];
}

export function toggleStudentBookmark(studentId: string, wordId: string): boolean {
  const norm = studentId.trim().toLowerCase();
  const allBookmarks = getLocal<Record<string, string[]>>(STORAGE_KEYS.BOOKMARKS, {});
  const list = allBookmarks[norm] || [];
  const exists = list.includes(wordId);
  const updated = exists ? list.filter((id) => id !== wordId) : [...list, wordId];
  allBookmarks[norm] = updated;
  setLocal(STORAGE_KEYS.BOOKMARKS, allBookmarks);
  return !exists;
}
