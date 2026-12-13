import React from 'react';
import { StudyMode, JLPTLevel } from '../types';
import { BookOpen, Sparkles, CheckCircle2, RotateCw, Trophy, BookMarked, HardDrive, TableProperties, FolderOpen, Columns2, Volume2, VolumeX } from 'lucide-react';
import mountainLogoImg from '../assets/images/mountain_logo_1792384187876.jpg';

interface HeaderProps {
  currentMode: StudyMode;
  onSelectMode: (mode: StudyMode) => void;
  currentLevel: JLPTLevel;
  onSelectLevel: (level: JLPTLevel) => void;
  totalFilteredCount: number;
  masteredCount: number;
  totalVocabularyCount: number;
  onResetProgress: () => void;
  onOpenBackupModal?: () => void;
  isSoundMuted: boolean;
  onToggleSound: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentMode,
  onSelectMode,
  currentLevel,
  onSelectLevel,
  totalFilteredCount,
  masteredCount,
  totalVocabularyCount,
  onResetProgress,
  onOpenBackupModal,
  isSoundMuted,
  onToggleSound,
}) => {
  const percentMastered = totalVocabularyCount > 0 
    ? Math.round((masteredCount / totalVocabularyCount) * 100) 
    : 0;

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-rose-100 sticky top-0 z-30 shadow-xs">
      <div className="max-w-6xl mx-auto px-2.5 sm:px-4 py-2 sm:py-2.5 space-y-2">
        {/* Top Row: Brand & Level Selector (Left) + Progress & Actions (Right) */}
        <div className="flex items-center justify-between gap-2">
          {/* Logo & Brand & Level Selector */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {/* Mountain Themed Logo */}
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl overflow-hidden border-2 border-rose-200/90 shadow-sm shrink-0 bg-white ring-2 ring-rose-100">
              <img
                src={mountainLogoImg}
                alt="Yama Nihongo Mountain Logo"
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h1 className="text-[15px] sm:text-xl font-black text-gray-900 tracking-tight whitespace-nowrap flex items-center gap-1">
                  <span>Yama Nihongo</span>
                  <span className="text-xs sm:text-sm font-bold text-rose-600 font-japanese">
                    山
                  </span>
                </h1>

                {/* Switchable JLPT Level Selector (N5 / N4) */}
                <div className="flex items-center p-0.5 bg-gray-100/90 rounded-lg border border-gray-200 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectLevel('N5')}
                    title="Minna no Nihongo N5 (Bài 1 - 25)"
                    className={`px-2 py-0.5 text-[11px] font-black rounded-md transition-all cursor-pointer ${
                      currentLevel === 'N5'
                        ? 'bg-rose-600 text-white shadow-2xs'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    N5
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectLevel('N4')}
                    title="Minna no Nihongo N4 (Bài 26 - 50)"
                    className={`px-2 py-0.5 text-[11px] font-black rounded-md transition-all cursor-pointer ${
                      currentLevel === 'N4'
                        ? 'bg-rose-600 text-white shadow-2xs'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    N4
                  </button>
                </div>
              </div>

              {/* Stylized iBeos - 山 - cps - 🥕 Capsule */}
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-md bg-rose-50/90 border border-rose-200/60 text-[9px] sm:text-[10px] font-bold text-rose-700 shadow-2xs whitespace-nowrap">
                  <span>iBeos</span>
                  <span className="text-rose-300">•</span>
                  <span className="font-black text-rose-900">山</span>
                  <span className="text-rose-300">•</span>
                  <span>cps</span>
                  <span className="text-rose-300">•</span>
                  <span>🥕</span>
                </div>
                <span className="text-[10px] text-gray-400 hidden sm:inline">•</span>
                <span className="text-[10px] text-gray-500 font-medium hidden sm:inline whitespace-nowrap">
                  {currentLevel === 'N5' ? 'Bài 1 - 25' : 'Bài 26 - 50'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Header Section: Mastered Progress Tracker + Backup + Reset */}
          <div className="flex items-center gap-1 sm:gap-2 bg-gray-50/90 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl border border-gray-200/80 shrink-0">
            <div className="flex flex-col">
              <div className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-semibold text-gray-700 tabular-nums">
                <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600 shrink-0" />
                <span className="hidden sm:inline">Thuộc:</span>
                <span className="text-emerald-700 font-bold">{masteredCount}</span>
                <span className="text-gray-400">/{totalVocabularyCount}</span>
                <span className="text-rose-600 font-bold hidden sm:inline">({percentMastered}%)</span>
              </div>
              <div className="w-14 sm:w-28 h-1 sm:h-1.5 bg-gray-200 rounded-full mt-0.5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-300"
                  style={{ width: `${percentMastered}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={isSoundMuted}
              aria-label={isSoundMuted ? 'Bật lại âm thanh web' : 'Tắt âm thanh web'}
              title={
                isSoundMuted
                  ? 'Âm thanh web đang TẮT — bấm để bật lại phát âm'
                  : 'Đang bật phát âm — bấm để TẮT toàn bộ âm thanh web (tiện khi nghe nhạc trên iPhone)'
              }
              className={`flex items-center gap-1 p-1 sm:px-2 sm:py-1 rounded-lg transition-colors active:scale-95 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                isSoundMuted
                  ? 'bg-rose-100 text-rose-700 hover:bg-rose-200/80'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {isSoundMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-gray-600 shrink-0" />
              )}
              <span className="hidden md:inline text-[11px]">
                {isSoundMuted ? 'Đã tắt âm' : 'Âm thanh'}
              </span>
            </button>

            {onOpenBackupModal && (
              <button
                type="button"
                onClick={onOpenBackupModal}
                title="Xuất hoặc nhập file sao lưu (backup cache) để đổi máy không mất từ vựng đã học"
                className="flex items-center gap-1 text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 p-1 sm:px-2 sm:py-1 rounded-lg transition-colors active:scale-95 text-xs font-bold cursor-pointer"
              >
                <HardDrive className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="hidden md:inline text-[11px] whitespace-nowrap">Đổi máy (Backup)</span>
              </button>
            )}

            <button
              type="button"
              onClick={onResetProgress}
              title="Xóa toàn bộ cache, đưa ứng dụng về trạng thái ban đầu"
              className="flex items-center gap-1 text-gray-500 hover:text-rose-600 hover:bg-rose-50 p-1 sm:px-2 sm:py-1 rounded-lg transition-colors active:scale-95 text-xs font-semibold cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <span className="hidden md:inline text-[11px] whitespace-nowrap">Về ban đầu</span>
            </button>
          </div>
        </div>

        {/* Desktop Navigation Modes Row (md and up) */}
        <nav
          aria-label="Chế độ học tập"
          className="hidden md:flex items-center justify-center pt-1.5 border-t border-rose-100/80"
        >
          <div className="flex items-center flex-wrap justify-center gap-1 bg-gray-100/90 p-1 rounded-xl border border-gray-200/70">
            <button
              type="button"
              onClick={() => onSelectMode('flashcard')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs lg:text-[13px] font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                currentMode === 'flashcard'
                  ? 'bg-white text-rose-700 shadow-xs font-bold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-rose-500 shrink-0" />
              <span>Flashcard</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectMode('quiz')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs lg:text-[13px] font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                currentMode === 'quiz'
                  ? 'bg-white text-rose-700 shadow-xs font-bold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-amber-500 shrink-0" />
              <span>Trắc nghiệm</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectMode('grammar')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs lg:text-[13px] font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                currentMode === 'grammar'
                  ? 'bg-white text-rose-700 shadow-xs font-bold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <BookMarked className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-rose-500 shrink-0" />
              <span>Ngữ pháp</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectMode('conjugation')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs lg:text-[13px] font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                currentMode === 'conjugation'
                  ? 'bg-white text-rose-700 shadow-xs font-bold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <TableProperties className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-rose-500 shrink-0" />
              <span>Chia động từ</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectMode('transitive')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs lg:text-[13px] font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                currentMode === 'transitive'
                  ? 'bg-white text-rose-700 shadow-xs font-bold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-rose-500 shrink-0" />
              <span>Tự / Tha</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectMode('topics')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs lg:text-[13px] font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                currentMode === 'topics'
                  ? 'bg-white text-rose-700 shadow-xs font-bold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FolderOpen className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-rose-500 shrink-0" />
              <span>Chủ đề</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs lg:text-[13px] font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                currentMode === 'list'
                  ? 'bg-white text-rose-700 shadow-xs font-bold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-rose-500 shrink-0" />
              <span>Tra cứu ({totalFilteredCount})</span>
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
};
