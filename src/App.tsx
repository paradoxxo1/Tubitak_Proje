/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';
import { PasaparolaGamePage } from './pages/PasaparolaGamePage';
import { GameOverPage } from './pages/GameOverPage';
import { MuseumDictionaryPage } from './pages/MuseumDictionaryPage';
import { BookViewPage } from './pages/BookViewPage';
import { ScoresPage } from './pages/ScoresPage';
import { TeacherDashboardPage } from './pages/TeacherDashboardPage';
import { Game } from './types';
import { getGames } from './services/firebase';

const AppContent: React.FC = () => {
  const { student, isTeacher, isLoading } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('login');
  const [lastCompletedGame, setLastCompletedGame] = useState<Game | null>(null);
  const [selectedBookWordId, setSelectedBookWordId] = useState<string | undefined>(undefined);
  const [studentScore, setStudentScore] = useState<number>(0);

  // Sync tab with authentication state
  useEffect(() => {
    if (!isLoading) {
      if (student) {
        if (currentTab === 'login') {
          setCurrentTab('home');
        }
        // Load student cumulative score
        getGames(student.username).then((gms) => {
          const total = gms.reduce((acc, g) => acc + (g.score || 0), 0);
          setStudentScore(total || student.score || 0);
        });
      } else if (isTeacher) {
        if (currentTab === 'login') {
          setCurrentTab('teacher');
        }
      } else {
        setCurrentTab('login');
      }
    }
  }, [student, isTeacher, isLoading]);

  const handleNavigate = (tab: string, extra?: { wordId?: string }) => {
    if (tab === 'book' && extra?.wordId) {
      setSelectedBookWordId(extra.wordId);
    }
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = (isTeacherLoggedIn: boolean) => {
    if (isTeacherLoggedIn) {
      setCurrentTab('teacher');
    } else {
      setCurrentTab('home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGameOver = (game: Game) => {
    setLastCompletedGame(game);
    setStudentScore((prev) => prev + game.score);
    setCurrentTab('gameover');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#14110e] flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-[#c59b4e] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#14110e] text-[#f3ece0] flex flex-col selection:bg-[#c59b4e] selection:text-[#1c140a] relative overflow-x-hidden">
      {/* Authentic Museum Ancient Stone Wall Background & Subtle Warm Gallery Spotlight */}
      <div 
        className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-fixed opacity-20 filter contrast-125"
        style={{ backgroundImage: `url('/museum-stone-bg.jpg')` }}
      />
      {/* Warm Antique Museum Gallery Lighting Vignette */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(197,155,78,0.14),rgba(20,17,14,0.92))]" />
      <div className="fixed inset-0 pointer-events-none z-0 bg-gradient-to-b from-[#14110e]/70 via-transparent to-[#14110e]/95" />

      {/* Global Navbar with Museum Logo */}
      <Navbar
        currentTab={currentTab}
        onNavigate={handleNavigate}
        studentScore={studentScore}
      />

      {/* Main Content Area */}
      <main className="relative z-10 w-full pt-24 max-w-[1280px] mx-auto px-4 md:px-8 flex-1">
        {currentTab === 'login' && (
          <LoginPage onLoginSuccess={handleLoginSuccess} />
        )}

        {currentTab === 'home' && (
          <HomePage onNavigate={handleNavigate} />
        )}

        {currentTab === 'pasaparola' && (
          <PasaparolaGamePage
            onGameOver={handleGameOver}
            onExit={() => setCurrentTab('home')}
          />
        )}

        {currentTab === 'gameover' && lastCompletedGame && (
          <GameOverPage
            game={lastCompletedGame}
            onPlayAgain={() => setCurrentTab('pasaparola')}
            onGoToMuseum={(wordId) => handleNavigate('book', { wordId })}
            onGoHome={() => setCurrentTab('home')}
          />
        )}

        {currentTab === 'museum' && (
          <MuseumDictionaryPage
            onOpenBookView={(wordId) => handleNavigate('book', { wordId })}
          />
        )}

        {currentTab === 'book' && (
          <BookViewPage
            initialWordId={selectedBookWordId}
            onBackToMuseum={() => setCurrentTab('museum')}
            onStartPasaparola={() => setCurrentTab('pasaparola')}
          />
        )}

        {currentTab === 'scores' && (
          <ScoresPage
            onInspectWord={(wordId) => handleNavigate('book', { wordId })}
            onStartGame={() => setCurrentTab('pasaparola')}
          />
        )}

        {currentTab === 'teacher' && (
          <TeacherDashboardPage />
        )}
      </main>

      {/* Global Footer */}
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
