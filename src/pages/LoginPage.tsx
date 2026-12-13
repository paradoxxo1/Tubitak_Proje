import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Key, ArrowRight, School, Sparkles, Star, History, Compass, X } from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: (isTeacher: boolean) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const { loginStudent, loginTeacher } = useAuth();
  const [username, setUsername] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('7');
  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherError, setTeacherError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    setIsSubmitting(true);
    try {
      await loginStudent(username.trim(), selectedGrade);
      onLoginSuccess(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTeacherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTeacherError('');
    const success = loginTeacher(teacherPassword);
    if (success) {
      setTeacherModalOpen(false);
      onLoginSuccess(true);
    } else {
      setTeacherError('Hatalı öğretmen şifresi! Lütfen tekrar deneyiniz.');
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-80px)] flex items-center justify-center p-4 md:p-8">
      {/* Antique Museum Stone Ambient Vignette */}
      <div className="absolute top-1/4 -left-16 w-80 h-80 bg-[#c59b4e]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-20 w-80 h-80 bg-[#947137]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 left-1/3 w-96 h-96 bg-[#4a3c2e]/25 rounded-full blur-3xl pointer-events-none" />

      {/* Weathered Stone Word Tablets (Carved stone floating relics) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none hidden md:block">
        <div className="absolute top-28 left-16 rotate-[-5deg] bg-[#221c16]/85 backdrop-blur-md px-3.5 py-1.5 rounded-lg shadow-xl border border-[#c59b4e]/25 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#c59b4e]" />
          <span className="font-serif text-xs text-[#deb86d] tracking-wide">Hârikulâde</span>
        </div>
        <div className="absolute top-36 right-20 rotate-[6deg] bg-[#221c16]/85 backdrop-blur-md px-3.5 py-1.5 rounded-lg shadow-xl border border-[#8c6f48]/30 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#deb86d]" />
          <span className="font-serif text-xs text-[#f3ece0] tracking-wide">Fevkalâde</span>
        </div>
        <div className="absolute top-20 left-1/2 -translate-x-1/2 rotate-[-2deg] bg-[#1e1913]/90 backdrop-blur-sm px-3 py-1 rounded-lg shadow-lg border border-[#c59b4e]/20 flex items-center gap-1.5 opacity-80">
          <span className="w-1.5 h-1.5 rounded-full bg-[#deb86d]" />
          <span className="font-serif text-xs text-[#d5c7b3] tracking-widest">Akl-ı selim</span>
        </div>
        <div className="absolute bottom-28 left-24 rotate-[4deg] bg-[#221c16]/85 backdrop-blur-sm px-3.5 py-1.5 rounded-lg shadow-lg border border-[#a84432]/30 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#c59b4e]" />
          <span className="font-serif text-xs text-[#deb86d] tracking-wide">Mübalağa</span>
        </div>
        <div className="absolute bottom-24 right-28 rotate-[-4deg] bg-[#221c16]/85 backdrop-blur-sm px-3.5 py-1.5 rounded-lg shadow-lg border border-[#c59b4e]/30 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#deb86d]" />
          <span className="font-serif text-xs text-[#f3ece0] tracking-wide">Bilmukabele</span>
        </div>
        <div className="absolute bottom-12 right-1/3 rotate-[8deg] bg-[#1e1913]/85 backdrop-blur-sm px-3 py-1 rounded-lg shadow-md border border-[#8c6f48]/25 flex items-center gap-1.5 opacity-75">
          <span className="w-1.5 h-1.5 rounded-full bg-[#c59b4e]" />
          <span className="font-serif text-xs text-[#deb86d]">Vefakâr</span>
        </div>
      </div>

      {/* Main Entrance Vault Card (Museum Vitrine & Stone Tablet Style) */}
      <main className="relative z-10 w-full max-w-md my-6">
        <div className="w-full relative bg-[#1c1712]/92 backdrop-blur-2xl rounded-2xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.85)] border border-[#c59b4e]/30 flex flex-col items-center">
          {/* Luminous Top Antique Gold Bar */}
          <div className="w-28 h-1 bg-gradient-to-r from-transparent via-[#c59b4e] to-transparent rounded-full -mt-2 mb-4 opacity-80" />

          {/* Museum Brand Official Medallion Logo */}
          <div className="relative group cursor-pointer mb-5">
            <div className="absolute -inset-2 bg-gradient-to-tr from-[#947137]/40 via-[#c59b4e]/30 to-[#deb86d]/30 rounded-full blur-md opacity-75 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative w-28 h-28 rounded-full p-1 bg-gradient-to-tr from-[#7a5b28] via-[#c59b4e] to-[#edd7a6] shadow-[0_0_24px_rgba(197,155,78,0.4)] overflow-hidden">
              <img
                src="/museum-logo.jpg"
                alt="Unutulan Kelimeler Müzesi Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-full group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            {/* Museum Seal Accent */}
            <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#2a221a] border border-[#c59b4e] text-[#deb86d] flex items-center justify-center shadow-md">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Entrance Titles */}
          <div className="text-center space-y-1.5 mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#292119] text-[#deb86d] text-xs font-semibold mb-1 shadow-sm border border-[#c59b4e]/30">
              <Star className="w-3.5 h-3.5 fill-[#c59b4e] text-[#c59b4e]" />
              <span>TÜBİTAK Ortaokul Türkçe Projesi</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#deb86d] tracking-normal drop-shadow-sm">
              Unutulan Kelimeler Müzesi
            </h1>
            <p className="text-xs sm:text-sm text-[#d5c7b3] max-w-xs mx-auto leading-relaxed">
              Zamanın taş kitabelerinde saklı kalmış eşsiz Türkçe sözcükleri keşfetmeye hazır mısın?
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleStudentSubmit} className="w-full space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="student-name" className="block text-xs font-semibold text-[#deb86d] uppercase tracking-wider">
                Öğrenci Adı ve Soyadı
              </label>
              <div className="relative">
                <input
                  id="student-name"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Örnek: Ali Yılmaz veya Zeynep 7A"
                  required
                  autoFocus
                  className="w-full h-12 bg-[#251e17] border border-[#4a3c2e] focus:border-[#c59b4e] focus:ring-2 focus:ring-[#c59b4e]/20 rounded-xl px-4 text-sm text-[#f3ece0] placeholder-[#8c7b6c] transition-all outline-none"
                />
              </div>
            </div>

            {/* Middle School Grade Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#bcaea0]">
                Sınıf Düzeyi
              </label>
              <div className="grid grid-cols-4 gap-2">
                {['5', '6', '7', '8'].map((grade) => (
                  <button
                    key={grade}
                    type="button"
                    onClick={() => setSelectedGrade(grade)}
                    className={`py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                      selectedGrade === grade
                        ? 'bg-[#c59b4e] text-[#1a140d] border-[#deb86d] shadow-[0_0_12px_rgba(197,155,78,0.3)]'
                        : 'bg-[#251e17] text-[#d5c7b3] border-[#4a3c2e] hover:border-[#8c6f48]'
                    }`}
                  >
                    {grade}. Sınıf
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 space-y-3">
              <button
                type="submit"
                disabled={isSubmitting || !username.trim()}
                className="w-full h-12 bg-gradient-to-r from-[#947137] via-[#c59b4e] to-[#deb86d] hover:brightness-110 active:scale-[0.99] text-[#1a140d] font-bold text-sm rounded-xl shadow-[0_0_20px_rgba(197,155,78,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>Müzeye Gir ve Keşfet</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setTeacherModalOpen(true)}
                className="w-full py-2.5 text-xs text-[#bcaea0] hover:text-[#deb86d] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <School className="w-3.5 h-3.5" />
                <span>Öğretmen Girişi</span>
              </button>
            </div>
          </form>

          {/* Bottom Museum Info Plaque */}
          <div className="mt-6 pt-4 border-t border-[#3d3227] w-full flex items-center justify-around text-center text-[11px] text-[#8c7b6c]">
            <div className="flex items-center gap-1">
              <Compass className="w-3 h-3 text-[#c59b4e]" />
              <span>29 Harf Pasaparola</span>
            </div>
            <span className="text-[#4a3c2e]">•</span>
            <div className="flex items-center gap-1">
              <History className="w-3 h-3 text-[#c59b4e]" />
              <span>Tarihi Ciltler</span>
            </div>
          </div>
        </div>
      </main>

      {/* Teacher Password Modal */}
      {teacherModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-sm bg-[#1c1712] rounded-2xl p-6 border border-[#c59b4e]/40 shadow-2xl">
            <button
              onClick={() => {
                setTeacherModalOpen(false);
                setTeacherError('');
              }}
              className="absolute top-4 right-4 text-[#8c7b6c] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#292119] border border-[#c59b4e]/40 flex items-center justify-center text-[#deb86d]">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-[#deb86d]">Öğretmen Girişi</h3>
                <p className="text-xs text-[#bcaea0]">Yönetim ve istatistik paneli</p>
              </div>
            </div>

            <form onSubmit={handleTeacherSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#deb86d] mb-1">
                  Öğretmen Şifresi
                </label>
                <input
                  type="password"
                  value={teacherPassword}
                  onChange={(e) => setTeacherPassword(e.target.value)}
                  placeholder="Şifreyi giriniz (Varsayılan: tubitak2025)"
                  autoFocus
                  required
                  className="w-full h-11 bg-[#251e17] border border-[#4a3c2e] focus:border-[#c59b4e] rounded-xl px-4 text-sm text-[#f3ece0] outline-none"
                />
                {teacherError && (
                  <p className="text-xs text-rose-400 mt-1.5">{teacherError}</p>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTeacherModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[#4a3c2e] text-xs font-medium text-[#bcaea0] hover:bg-[#251e17]"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#c59b4e] hover:bg-[#deb86d] text-[#1a140d] font-bold text-xs shadow-md"
                >
                  Giriş Yap
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
