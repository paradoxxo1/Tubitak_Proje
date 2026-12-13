import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { PWAInstallButton } from './PWAInstallButton';
import {
  Volume2,
  VolumeX,
  Star,
  LogOut,
  Menu,
  X,
  BookOpen,
  Award,
  Compass,
  School,
  Home
} from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
  studentScore?: number;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, onNavigate, studentScore = 0 }) => {
  const { student, isTeacher, logoutStudent, logoutTeacher, soundEnabled, toggleSound } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'Ana Sayfa', icon: Home },
    { id: 'pasaparola', label: 'Pasaparola', icon: Compass },
    { id: 'museum', label: 'Kelime Müzesi', icon: BookOpen },
    { id: 'scores', label: 'Skorlarım', icon: Award },
    { id: 'teacher', label: 'Öğretmen Paneli', icon: School },
  ];

  const handleNavClick = (tabId: string) => {
    onNavigate(tabId);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    if (isTeacher) logoutTeacher();
    if (student) logoutStudent();
    onNavigate('login');
    setMobileMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#16120e]/90 backdrop-blur-xl border-b border-[#3d3227] shadow-[0_4px_24px_rgba(0,0,0,0.6)]">
      <div className="h-20 max-w-[1280px] mx-auto px-4 md:px-8 flex items-center justify-between gap-4">
        {/* Brand Logo & Title with Official Museum Emblem */}
        <button
          onClick={() => handleNavClick(student ? 'home' : 'login')}
          className="flex items-center gap-3 shrink-0 text-left cursor-pointer group"
        >
          <div className="relative w-11 h-11 rounded-full p-0.5 bg-gradient-to-tr from-[#947137] via-[#c59b4e] to-[#edd7a6] shadow-[0_0_16px_rgba(197,155,78,0.35)] group-hover:scale-105 transition-transform overflow-hidden shrink-0">
            <img
              src="/museum-logo.jpg"
              alt="Unutulan Kelimeler Müzesi Logo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-lg font-bold text-[#deb86d] tracking-wide leading-tight group-hover:text-[#f7f2e4] transition-colors">
              Unutulan Kelimeler Müzesi
            </span>
            <span className="text-[11px] text-[#bcaea0] tracking-wider font-medium">
              TÜBİTAK Ortaokul Keşif Alanı
            </span>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1.5">
          {navLinks.map((link) => {
            const isActive = currentTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-[#c59b4e] text-[#1a140d] shadow-[0_0_16px_rgba(197,155,78,0.35)] font-bold'
                    : 'text-[#d5c7b3] hover:text-[#f3ece0] hover:bg-[#2b231b]/80 border border-transparent hover:border-[#4a3c2e]'
                }`}
              >
                <span>{link.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right HUD: Sounds, Score, Profile & PWA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* PWA Install Button */}
          <PWAInstallButton />

          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            aria-label="Ses Efektleri"
            className="w-9 h-9 rounded-full bg-[#241e18] hover:bg-[#322a22] flex items-center justify-center text-[#d5c7b3] hover:text-[#deb86d] transition-colors border border-[#4a3c2e]"
            title={soundEnabled ? 'Sesleri Kapat' : 'Sesleri Aç'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-stone-500" />}
          </button>

          {/* Score Counter Badge */}
          {student && (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#28211a] border border-[#c59b4e]/40 text-[#deb86d] text-xs font-bold shadow-[0_0_12px_rgba(197,155,78,0.15)]">
              <Star className="w-3.5 h-3.5 text-[#c59b4e] fill-[#c59b4e]" />
              <span>{studentScore} Puan</span>
            </div>
          )}

          {/* Student Profile Chip */}
          {student && (
            <div className="flex items-center gap-2 pl-1">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#947137] to-[#c59b4e] p-0.5 shadow-sm">
                <div className="w-full h-full rounded-full bg-[#1e1914] flex items-center justify-center text-xs font-bold text-[#deb86d]">
                  {student.displayName.slice(0, 2).toUpperCase()}
                </div>
              </div>
              <span className="hidden md:inline text-xs font-semibold text-[#f3ece0]">
                {student.displayName} {student.grade ? `(${student.grade}-A)` : ''}
              </span>
            </div>
          )}

          {/* Teacher Badge if active */}
          {isTeacher && !student && (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3d3023] border border-[#c59b4e]/40 text-[#deb86d] text-xs font-semibold">
              <School className="w-3.5 h-3.5" />
              <span>Öğretmen Modu</span>
            </div>
          )}

          {/* Logout Button */}
          {(student || isTeacher) && (
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg bg-[#241e18] hover:bg-stone-800 text-[#d5c7b3] hover:text-amber-200 transition-colors border border-[#4a3c2e]"
              title="Çıkış Yap"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg bg-[#241e18] text-[#f3ece0] hover:bg-[#322a22] border border-[#4a3c2e]"
            aria-label="Menü"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#16120e] border-b border-[#3d3227] px-4 py-4 space-y-2">
          {student && (
            <div className="p-3 mb-2 rounded-xl bg-[#241e18] border border-[#4a3c2e] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#c59b4e] text-[#1a140d] font-bold text-xs flex items-center justify-center">
                  {student.displayName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-xs font-bold text-[#deb86d]">{student.displayName}</div>
                  <div className="text-[10px] text-[#bcaea0]">Ortaokul Keşif Alanı</div>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-[#deb86d]">
                <Star className="w-3.5 h-3.5 fill-[#c59b4e] text-[#c59b4e]" />
                <span>{studentScore} Puan</span>
              </div>
            </div>
          )}

          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = currentTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-[#c59b4e] text-[#1a140d] font-bold'
                    : 'text-[#d5c7b3] hover:bg-[#241e18] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </button>
            );
          })}

          {(student || isTeacher) && (
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-stone-400 hover:bg-stone-900 transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span>Güvenli Çıkış Yap</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
};
