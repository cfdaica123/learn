import React from 'react';
import { StudyMode } from '../types';
import { Sparkles, Trophy, BookOpen, BookMarked, TableProperties, FolderOpen, Columns2 } from 'lucide-react';

interface MobileBottomNavProps {
  currentMode: StudyMode;
  onSelectMode: (mode: StudyMode) => void;
  filteredCount: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentMode,
  onSelectMode,
}) => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-gray-200/90 dark:border-slate-800 shadow-lg px-1 py-1 pb-[max(0.375rem,env(safe-area-inset-bottom))] transition-colors">
      <div className="flex items-center overflow-x-auto no-scrollbar gap-0.5">
        {/* Flashcard Tab */}
        <button
          onClick={() => onSelectMode('flashcard')}
          className={`flex flex-col items-center justify-center py-1.5 px-1.5 min-w-[58px] flex-1 shrink-0 rounded-xl transition-all active:scale-95 cursor-pointer ${
            currentMode === 'flashcard'
              ? 'text-rose-600 dark:text-rose-400 bg-rose-50/80 dark:bg-rose-950/60 font-bold'
              : 'text-gray-500 dark:text-slate-400 font-medium hover:text-gray-900 dark:hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4 mb-0.5" />
          <span className="text-[10px] whitespace-nowrap">Flashcard</span>
        </button>

        {/* Quiz Tab */}
        <button
          onClick={() => onSelectMode('quiz')}
          className={`flex flex-col items-center justify-center py-1.5 px-1.5 min-w-[62px] flex-1 shrink-0 rounded-xl transition-all active:scale-95 cursor-pointer ${
            currentMode === 'quiz'
              ? 'text-rose-600 dark:text-rose-400 bg-rose-50/80 dark:bg-rose-950/60 font-bold'
              : 'text-gray-500 dark:text-slate-400 font-medium hover:text-gray-900 dark:hover:text-slate-200'
          }`}
        >
          <Trophy className="w-4 h-4 mb-0.5" />
          <span className="text-[10px] whitespace-nowrap">Trắc nghiệm</span>
        </button>

        {/* Grammar Tab */}
        <button
          onClick={() => onSelectMode('grammar')}
          className={`flex flex-col items-center justify-center py-1.5 px-1.5 min-w-[56px] flex-1 shrink-0 rounded-xl transition-all active:scale-95 cursor-pointer ${
            currentMode === 'grammar'
              ? 'text-rose-600 dark:text-rose-400 bg-rose-50/80 dark:bg-rose-950/60 font-bold'
              : 'text-gray-500 dark:text-slate-400 font-medium hover:text-gray-900 dark:hover:text-slate-200'
          }`}
        >
          <BookMarked className="w-4 h-4 mb-0.5" />
          <span className="text-[10px] whitespace-nowrap">Ngữ pháp</span>
        </button>

        {/* Conjugation Tab */}
        <button
          onClick={() => onSelectMode('conjugation')}
          className={`flex flex-col items-center justify-center py-1.5 px-1.5 min-w-[54px] flex-1 shrink-0 rounded-xl transition-all active:scale-95 cursor-pointer ${
            currentMode === 'conjugation'
              ? 'text-rose-600 dark:text-rose-400 bg-rose-50/80 dark:bg-rose-950/60 font-bold'
              : 'text-gray-500 dark:text-slate-400 font-medium hover:text-gray-900 dark:hover:text-slate-200'
          }`}
        >
          <TableProperties className="w-4 h-4 mb-0.5" />
          <span className="text-[10px] whitespace-nowrap">Động từ</span>
        </button>

        {/* Transitive / Intransitive Tab */}
        <button
          onClick={() => onSelectMode('transitive')}
          className={`flex flex-col items-center justify-center py-1.5 px-1.5 min-w-[54px] flex-1 shrink-0 rounded-xl transition-all active:scale-95 cursor-pointer ${
            currentMode === 'transitive'
              ? 'text-rose-600 dark:text-rose-400 bg-rose-50/80 dark:bg-rose-950/60 font-bold'
              : 'text-gray-500 dark:text-slate-400 font-medium hover:text-gray-900 dark:hover:text-slate-200'
          }`}
        >
          <Columns2 className="w-4 h-4 mb-0.5" />
          <span className="text-[10px] whitespace-nowrap">Tự / Tha</span>
        </button>

        {/* Topics Tab */}
        <button
          onClick={() => onSelectMode('topics')}
          className={`flex flex-col items-center justify-center py-1.5 px-1.5 min-w-[52px] flex-1 shrink-0 rounded-xl transition-all active:scale-95 cursor-pointer ${
            currentMode === 'topics'
              ? 'text-rose-600 dark:text-rose-400 bg-rose-50/80 dark:bg-rose-950/60 font-bold'
              : 'text-gray-500 dark:text-slate-400 font-medium hover:text-gray-900 dark:hover:text-slate-200'
          }`}
        >
          <FolderOpen className="w-4 h-4 mb-0.5" />
          <span className="text-[10px] whitespace-nowrap">Chủ đề</span>
        </button>

        {/* List Tab */}
        <button
          onClick={() => onSelectMode('list')}
          className={`flex flex-col items-center justify-center py-1.5 px-1.5 min-w-[52px] flex-1 shrink-0 rounded-xl transition-all active:scale-95 relative cursor-pointer ${
            currentMode === 'list'
              ? 'text-rose-600 dark:text-rose-400 bg-rose-50/80 dark:bg-rose-950/60 font-bold'
              : 'text-gray-500 dark:text-slate-400 font-medium hover:text-gray-900 dark:hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4 mb-0.5" />
          <span className="text-[10px] whitespace-nowrap">Tra cứu</span>
        </button>
      </div>
    </nav>
  );
};
