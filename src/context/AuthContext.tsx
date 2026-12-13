import React, { createContext, useContext, useState, useEffect } from 'react';
import { Student } from '../types';
import { getStudent, saveStudent } from '../services/firebase';

interface AuthContextType {
  student: Student | null;
  isTeacher: boolean;
  soundEnabled: boolean;
  isLoading: boolean;
  toggleSound: () => void;
  loginStudent: (username: string, grade?: string) => Promise<Student>;
  logoutStudent: () => void;
  loginTeacher: (password: string) => boolean;
  logoutTeacher: () => void;
  refreshStudent: () => Promise<void>;
  updateStudentGrade: (grade: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_STUDENT_KEY = 'ukm_session_student';
const LOCAL_STORAGE_TEACHER_KEY = 'ukm_session_teacher';
const LOCAL_STORAGE_SOUND_KEY = 'ukm_sound_enabled';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [student, setStudent] = useState<Student | null>(null);
  const [isTeacher, setIsTeacher] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Restore sound preference
    const savedSound = localStorage.getItem(LOCAL_STORAGE_SOUND_KEY);
    if (savedSound !== null) {
      setSoundEnabled(savedSound === 'true');
    }

    // Restore teacher session
    const savedTeacher = sessionStorage.getItem(LOCAL_STORAGE_TEACHER_KEY);
    if (savedTeacher === 'true') {
      setIsTeacher(true);
    }

    // Restore student session
    const savedStudentUser = localStorage.getItem(LOCAL_STORAGE_STUDENT_KEY);
    if (savedStudentUser) {
      getStudent(savedStudentUser)
        .then((s) => {
          if (s) {
            setStudent(s);
          }
        })
        .catch(console.error)
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      localStorage.setItem(LOCAL_STORAGE_SOUND_KEY, String(next));
      return next;
    });
  };

  const loginStudent = async (username: string, grade = '7'): Promise<Student> => {
    const trimmed = username.trim();
    if (!trimmed) throw new Error('Kullanıcı adı boş olamaz');

    const normalized = trimmed.toLowerCase();
    let current = await getStudent(normalized);

    if (!current) {
      current = {
        username: normalized,
        displayName: trimmed,
        grade,
        createdAt: new Date().toISOString(),
        preTestDone: false,
        score: 0,
      };
      await saveStudent(current);
    }

    setStudent(current);
    localStorage.setItem(LOCAL_STORAGE_STUDENT_KEY, normalized);
    return current;
  };

  const logoutStudent = () => {
    setStudent(null);
    localStorage.removeItem(LOCAL_STORAGE_STUDENT_KEY);
  };

  const loginTeacher = (password: string): boolean => {
    const expectedPassword = import.meta.env.VITE_TEACHER_PASSWORD || 'ogretmen123';
    if (password === expectedPassword) {
      setIsTeacher(true);
      sessionStorage.setItem(LOCAL_STORAGE_TEACHER_KEY, 'true');
      return true;
    }
    return false;
  };

  const logoutTeacher = () => {
    setIsTeacher(false);
    sessionStorage.removeItem(LOCAL_STORAGE_TEACHER_KEY);
  };

  const refreshStudent = async () => {
    if (!student) return;
    const fresh = await getStudent(student.username);
    if (fresh) {
      setStudent(fresh);
    }
  };

  const updateStudentGrade = async (grade: string) => {
    if (!student) return;
    const updated = { ...student, grade };
    await saveStudent(updated);
    setStudent(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        student,
        isTeacher,
        soundEnabled,
        isLoading,
        toggleSound,
        loginStudent,
        logoutStudent,
        loginTeacher,
        logoutTeacher,
        refreshStudent,
        updateStudentGrade,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
