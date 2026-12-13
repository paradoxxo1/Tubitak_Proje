export type TurkishLetter =
  | 'A' | 'B' | 'C' | 'Ç' | 'D' | 'E' | 'F' | 'G' | 'Ğ' | 'H'
  | 'I' | 'İ' | 'J' | 'K' | 'L' | 'M' | 'N' | 'O' | 'Ö' | 'P'
  | 'R' | 'S' | 'Ş' | 'T' | 'U' | 'Ü' | 'V' | 'Y' | 'Z';

export const TURKISH_ALPHABET: TurkishLetter[] = [
  'A', 'B', 'C', 'Ç', 'D', 'E', 'F', 'G', 'Ğ', 'H',
  'I', 'İ', 'J', 'K', 'L', 'M', 'N', 'O', 'Ö', 'P',
  'R', 'S', 'Ş', 'T', 'U', 'Ü', 'V', 'Y', 'Z'
];

export type MatchType = 'starts' | 'contains';
export type TestType = 'pre' | 'normal' | 'post';
export type AnswerResult = 'correct' | 'wrong' | 'pass' | 'unanswered';

export interface Word {
  id: string;
  word: string;
  letter: TurkishLetter;
  matchType: MatchType;
  meaning: string;
  exampleSentence: string;
  region: string;
  regionalUsage: string;
  culturalInfo: string;
  wrongOptions: string[]; // 3 options
  audioUrl?: string;
  timesAsked: number;
  timesCorrect: number;
  origin?: string; // e.g. "Farsça • İsim"
  wordType?: string; // "İsim", "Sıfat", etc.
  createdAt?: string;
  isSample?: boolean;
}

export interface Student {
  username: string; // Document ID: normalized (lowercase, trimmed)
  displayName: string; // e.g. "Ali 7A"
  grade?: string; // "5", "6", "7", "8"
  createdAt: string;
  preTestDone: boolean;
  score?: number;
}

export interface GameAnswer {
  wordId: string;
  word: string;
  letter: TurkishLetter;
  result: AnswerResult;
  userAnswer?: string;
  correctAnswer: string;
}

export interface Game {
  id: string;
  studentId: string;
  studentName: string;
  testType: TestType;
  score: number;
  correct: number;
  wrong: number;
  pass: number;
  unanswered: number;
  durationSec: number;
  answers: GameAnswer[];
  createdAt: string;
}

export interface StudentWordStat {
  id: string; // studentId_wordId
  studentId: string;
  wordId: string;
  correctCount: number;
  wrongCount: number;
  passCount: number;
  lastSeenAt: string;
}

export interface AppSettings {
  postTestActive: boolean;
  gameDurationSec: number;
  updatedAt?: string;
}

export interface TeacherSession {
  isTeacher: boolean;
  loggedInAt: string;
}
