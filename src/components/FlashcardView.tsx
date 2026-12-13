import React, { useState, useEffect, useCallback, useRef } from 'react';
import { VocabularyItem, WordStatusFilter } from '../types';
import { 
  Volume2, 
  ChevronLeft, 
  ChevronRight, 
  Shuffle, 
  Star, 
  CheckCircle, 
  AlertCircle, 
  Play, 
  Pause,
  Sparkles,
  CheckCircle2,
  CircleDashed,
  LayoutGrid
} from 'lucide-react';
import { speakJapanese } from '../utils/speech';
import confetti from 'canvas-confetti';

interface FlashcardViewProps {
  items: VocabularyItem[];
  masteredIds: Set<string>;
  learningIds: Set<string>;
  starredIds: Set<string>;
  onMarkStatus: (id: string, status: 'mastered' | 'learning' | 'unseen') => void;
  onToggleStar: (id: string) => void;
  statusFilter: WordStatusFilter;
  onSelectStatusFilter: (status: WordStatusFilter) => void;
}

export const FlashcardView: React.FC<FlashcardViewProps> = ({
  items,
  masteredIds,
  learningIds,
  starredIds,
  onMarkStatus,
  onToggleStar,
  statusFilter,
  onSelectStatusFilter,
}) => {
  // USER REQUIREMENT: Shuffle deck so users don't memorize by fixed sequence
  const [isShuffled, setIsShuffled] = useState(false);
  const [deck, setDeck] = useState<VocabularyItem[]>(items);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  // Synchronize deck when input items change (e.g. lesson, part, kanji or status filter change)
  useEffect(() => {
    if (isShuffled) {
      setDeck([...items].sort(() => 0.5 - Math.random()));
    } else {
      setDeck(items);
    }
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [items, isShuffled]);

  // Touch swipe support for mobile
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const minSwipeDistance = 45; // in px

  // Keep index within bounds if list size changes
  useEffect(() => {
    if (currentIndex >= deck.length && deck.length > 0) {
      setCurrentIndex(0);
    }
    setIsFlipped(false);
  }, [deck.length]);

  const currentItem: VocabularyItem | undefined = deck[currentIndex];
  const isMastered = currentItem ? masteredIds.has(currentItem.id) : false;
  const isLearning = currentItem ? learningIds.has(currentItem.id) : false;
  const isStarred = currentItem ? starredIds.has(currentItem.id) : false;

  const handleNext = useCallback(() => {
    if (deck.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % deck.length);
  }, [deck.length]);

  const handlePrev = useCallback(() => {
    if (deck.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + deck.length) % deck.length);
  }, [deck.length]);

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  // USER REQUIREMENT: Dedicated button to shuffle order across single lesson, parts or all
  const handleShuffleDeck = useCallback(() => {
    if (items.length <= 1) return;
    setIsShuffled(true);
    setDeck([...items].sort(() => 0.5 - Math.random()));
    setCurrentIndex(0);
    setIsFlipped(false);
    confetti({ particleCount: 20, spread: 45, origin: { y: 0.8 } });
  }, [items]);

  const handleResetDeckOrder = useCallback(() => {
    setIsShuffled(false);
    setDeck(items);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [items]);

  const handlePlayAudio = useCallback(
    (e?: React.MouseEvent | React.TouchEvent) => {
      e?.stopPropagation();
      if (!currentItem) return;
      speakJapanese(currentItem.hiragana || currentItem.word);
    },
    [currentItem]
  );

  // Swipe handlers for mobile
  const onTouchStart = (e: React.TouchEvent) => {
    touchEndX.current = null;
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const onTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      handleNext();
    } else if (isRightSwipe) {
      handlePrev();
    }
  };

  // Auto-play feature
  useEffect(() => {
    if (!isAutoPlaying || deck.length === 0) return;

    const timer = setTimeout(() => {
      if (!isFlipped) {
        setIsFlipped(true);
      } else {
        handleNext();
      }
    }, 2800);

    return () => clearTimeout(timer);
  }, [isAutoPlaying, isFlipped, handleNext, deck.length]);

  // Pronounce audio when card flips to back to reveal pronunciation
  useEffect(() => {
    if (isFlipped && currentItem) {
      speakJapanese(currentItem.hiragana || currentItem.word);
    }
  }, [isFlipped, currentItem]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        handleFlip();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleShuffleDeck();
      } else if (e.key === '1') {
        if (currentItem) onMarkStatus(currentItem.id, 'learning');
      } else if (e.key === '2') {
        if (currentItem) onMarkStatus(currentItem.id, 'unseen');
      } else if (e.key === '3') {
        if (currentItem) {
          onMarkStatus(currentItem.id, 'mastered');
          confetti({ particleCount: 35, spread: 50, origin: { y: 0.8 } });
          handleNext();
        }
      } else if (e.key === 's' || e.key === 'S') {
        if (currentItem) onToggleStar(currentItem.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleFlip, handleNext, handlePrev, handleShuffleDeck, currentItem, onMarkStatus, onToggleStar]);

  const handleMarkMastered = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentItem) return;
    onMarkStatus(currentItem.id, 'mastered');
    confetti({ particleCount: 35, spread: 60, origin: { y: 0.75 } });
    handleNext();
  };

  if (deck.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-10 text-center shadow-xs border border-gray-100 dark:border-slate-800 max-w-xl mx-auto my-6 sm:my-8 space-y-4">
        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 rounded-2xl flex items-center justify-center mx-auto mb-2">
          <Sparkles className="w-7 h-7 sm:w-8 sm:h-8" />
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-slate-100">
          {statusFilter === 'mastered' 
            ? 'Chưa có từ nào được đánh dấu "Đã nhớ"'
            : statusFilter === 'unmastered'
            ? 'Tuyệt vời! Bạn đã nhớ hết tất cả từ trong mục này!'
            : 'Không tìm thấy từ vựng nào khớp với bộ lọc'}
        </h3>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
          {statusFilter === 'mastered'
            ? 'Hãy học các từ và bấm nút "Đã thuộc" để đưa từ vào danh sách từ đã nhớ nhé!'
            : statusFilter === 'unmastered'
            ? 'Bạn có thể bấm "Từ đã nhớ" để ôn kiểm tra lại hoặc chọn "Tất cả từ".'
            : 'Hãy thử đổi bài học hoặc tắt bớt bộ lọc để tiếp tục học.'}
        </p>

        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            onClick={() => onSelectStatusFilter('all')}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Xem tất cả từ</span>
          </button>
          {statusFilter !== 'mastered' && (
            <button
              onClick={() => onSelectStatusFilter('mastered')}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Xem từ đã nhớ</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-3 sm:space-y-4">
      
      {/* Top progress and controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs font-semibold text-gray-500 dark:text-slate-400 px-1">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg border border-rose-200/60 dark:border-rose-900/60 font-bold text-[11px] sm:text-xs">
            Bài {currentItem.lesson} • Part {currentItem.part}
          </span>
          {currentItem.hasKanji && (
            <span className="bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded-md border border-amber-200/80 dark:border-amber-900/60 font-medium text-[10px] sm:text-[11px]">
              Chữ Hán
            </span>
          )}

          {/* Status Badge Indicator */}
          {statusFilter === 'mastered' && (
            <span className="inline-flex items-center gap-1 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold border border-emerald-300 dark:border-emerald-800">
              <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              Từ đã nhớ
            </span>
          )}
          {statusFilter === 'hesitant' && (
            <span className="inline-flex items-center gap-1 bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold border border-amber-300 dark:border-amber-800">
              <span>🤔</span>
              Kiểm tra từ phân vân
            </span>
          )}
          {statusFilter === 'unmastered' && (
            <span className="inline-flex items-center gap-1 bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold border border-red-300 dark:border-red-800">
              <CircleDashed className="w-3 h-3 text-red-600 dark:text-red-400" />
              Từ chưa nhớ
            </span>
          )}
        </div>

        {/* Action Controls: Shuffle, Auto, and Counter */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="text-gray-600 dark:text-slate-300 font-bold text-xs bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded-lg">
            {currentIndex + 1} / {deck.length}
          </span>

          {/* USER REQUIREMENT: Nút xáo thứ tự dùng chung cho từng bài, part, hoặc all */}
          <button
            onClick={handleShuffleDeck}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95 ${
              isShuffled
                ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-600 shadow-amber-500/20'
                : 'bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 hover:text-rose-600 dark:hover:text-rose-400 border-gray-200 dark:border-slate-700'
            }`}
            title="Xáo trộn ngẫu nhiên thứ tự thẻ từ vựng (tránh nhớ theo form bài)"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span className="text-[11px]">{isShuffled ? 'Đảo lại' : 'Xáo trộn'}</span>
          </button>

          {isShuffled && (
            <button
              onClick={handleResetDeckOrder}
              className="px-2 py-1 rounded-lg text-[10px] font-semibold text-gray-500 dark:text-slate-300 hover:text-gray-800 dark:hover:text-white bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              title="Khôi phục thứ tự chuẩn sách Minna"
            >
              Theo sách
            </button>
          )}

          <button
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg border transition-all text-xs cursor-pointer ${
              isAutoPlaying
                ? 'bg-rose-600 text-white border-rose-600 shadow-xs animate-pulse'
                : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700'
            }`}
            title="Tự động lật và chuyển thẻ"
          >
            {isAutoPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span className="text-[11px]">Auto</span>
          </button>
        </div>
      </div>

      {/* 3D Flip Card Container with Mobile Swipe detection */}
      <div 
        onClick={handleFlip}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className="relative h-[290px] sm:h-96 w-full cursor-pointer select-none perspective-1000 group touch-pan-y"
      >
        <div 
          className={`w-full h-full relative duration-500 transform-style-3d transition-transform ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* ================= CARD FRONT (CHỈ HIỂN THỊ KANJI / TỪ VỰNG TIẾNG NHẬT) ================= */}
          <div className="absolute inset-0 backface-hidden w-full h-full bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-8 flex flex-col justify-between border-2 border-rose-100/90 dark:border-slate-800 shadow-md hover:shadow-xl hover:border-rose-200 dark:hover:border-rose-900/70 transition-all">
            
            {/* Front Header */}
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs uppercase font-extrabold tracking-widest text-rose-500 dark:text-rose-400 flex items-center gap-1">
                <span>🎴</span> Tiếng Nhật
              </span>

              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleStar(currentItem.id);
                  }}
                  className={`p-2 rounded-xl transition-all active:scale-95 cursor-pointer ${
                    isStarred
                      ? 'text-yellow-500 bg-yellow-50 dark:bg-yellow-950/60'
                      : 'text-gray-300 dark:text-slate-600 hover:text-yellow-500 hover:bg-gray-50 dark:hover:bg-slate-800'
                  }`}
                  title="Lưu từ vựng"
                >
                  <Star className={`w-4 h-4 sm:w-5 sm:h-5 ${isStarred ? 'fill-yellow-400' : ''}`} />
                </button>
                
                <button
                  onClick={handlePlayAudio}
                  className="p-2 rounded-xl text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 active:scale-95 transition-all cursor-pointer"
                  title="Phát âm tiếng Nhật"
                >
                  <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>

            {/* Front Center Content: CHỈ HIỂN THỊ KANJI / TỪ TIẾNG NHẬT TINH GỌN */}
            <div className="my-auto text-center py-6 sm:py-8 px-2">
              <h2 className="text-5xl sm:text-7xl font-black text-gray-900 dark:text-slate-50 tracking-wide font-japanese break-words select-none">
                {currentItem.word}
              </h2>
            </div>

            {/* Front Footer */}
            <div className="flex items-center justify-between text-xs text-gray-400 dark:text-slate-500 border-t border-gray-100 dark:border-slate-800 pt-2 sm:pt-2.5">
              <span className="text-[10px] sm:text-[11px] font-medium text-gray-300 dark:text-slate-600 tracking-wider uppercase">
                Minna No Nihongo
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium text-gray-400 dark:text-slate-500">
                # {currentItem.id} {isShuffled && '• 🔀 Đã xáo'}
              </span>
            </div>
          </div>

          {/* ================= CARD BACK (FLIPPED: BUNG ĐẦY ĐỦ HIRAGANA, HÁN-VIỆT, NGHĨA VIỆT) ================= */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 w-full h-full bg-gradient-to-b from-white via-rose-50/20 to-rose-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-rose-950/30 rounded-3xl p-5 sm:p-8 flex flex-col justify-between border-2 border-rose-300 dark:border-rose-900/80 shadow-xl">
            
            {/* Back Header */}
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs uppercase font-extrabold tracking-widest text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <span>✨</span> Đáp án chi tiết
              </span>

              <div className="flex items-center gap-1">
                <button
                  onClick={handlePlayAudio}
                  className="p-2 rounded-xl text-rose-600 dark:text-rose-400 bg-white dark:bg-slate-800 shadow-xs border border-rose-100 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-slate-700 active:scale-95 transition-all cursor-pointer"
                  title="Phát âm tiếng Nhật"
                >
                  <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>

            {/* Back Center Content */}
            <div className="my-auto text-center space-y-2 sm:space-y-3 py-1 sm:py-2 px-2">
              <div className="space-y-0.5 sm:space-y-1">
                <h3 className="text-2xl sm:text-4xl font-black text-gray-900 dark:text-slate-50 tracking-wide font-japanese break-words">
                  {currentItem.word}
                </h3>
                <p className="text-base sm:text-lg text-rose-600 dark:text-rose-400 font-bold tracking-wider">
                  {currentItem.hiragana}
                </p>
              </div>

              {/* HÁN - VIỆT BADGE */}
              {currentItem.hanViet ? (
                <div className="inline-flex items-center gap-1 sm:gap-1.5 px-3 py-0.5 sm:px-3.5 sm:py-1 bg-amber-100/90 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800 rounded-xl shadow-xs">
                  <span className="text-[10px] sm:text-[11px] font-medium text-amber-700 dark:text-amber-400">HÁN VIỆT:</span>
                  <span className="text-xs sm:text-sm font-black tracking-wider uppercase">
                    {currentItem.hanViet}
                  </span>
                </div>
              ) : null}

              {/* Nghĩa Tiếng Việt */}
              <div className="pt-1">
                <p className="text-lg sm:text-2xl font-bold text-gray-800 dark:text-slate-100 leading-snug">
                  {currentItem.meaning}
                </p>
              </div>
            </div>

            {/* Back Footer Quick Indicator */}
            <div className="text-center text-[11px] text-gray-400 dark:text-slate-500 border-t border-rose-100/80 dark:border-slate-800 pt-2">
              <span>Đánh giá ghi nhớ bên dưới</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons: Khi lọc 'Từ phân vân' thì chỉ còn 2 trạng thái (Chưa nhớ / Đã nhớ), xả lọc mới đủ đầy 3 nút */}
      {statusFilter === 'hesitant' ? (
        <div className="grid grid-cols-2 gap-2.5 pt-0.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (currentItem) onMarkStatus(currentItem.id, 'learning');
              handleNext();
            }}
            className="flex flex-col items-center justify-center p-3 rounded-2xl border border-red-200 dark:border-red-900/70 bg-red-50/60 dark:bg-red-950/40 text-red-700 dark:text-red-300 hover:bg-red-100/70 dark:hover:bg-red-900/50 shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-red-600 dark:text-red-400 mb-0.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Chưa nhớ</span>
            </div>
            <span className="text-[10px] text-gray-500 dark:text-slate-400 font-medium">Vẫn chưa thuộc từ này</span>
          </button>

          <button
            onClick={handleMarkMastered}
            className="flex flex-col items-center justify-center p-3 rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/45 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 shadow-xs transition-all active:scale-95 cursor-pointer ring-1 ring-emerald-300 dark:ring-emerald-900"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 mb-0.5">
              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Đã nhớ</span>
            </div>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">Xác nhận đã thuộc</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:gap-2.5 pt-0.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (currentItem) onMarkStatus(currentItem.id, 'unseen');
              handleNext();
            }}
            className="flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 text-gray-700 dark:text-slate-200 hover:border-red-200 dark:hover:border-red-900 hover:bg-red-50/50 dark:hover:bg-red-950/40 shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <div className="flex items-center gap-1 text-[11px] sm:text-xs font-bold text-red-600 dark:text-red-400 mb-0.5">
              <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Chưa nhớ</span>
            </div>
            <span className="text-[9px] sm:text-[10px] text-gray-400 dark:text-slate-500 font-medium">Ôn lại sớm</span>
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              if (currentItem) onMarkStatus(currentItem.id, 'learning');
              handleNext();
            }}
            className={`flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-2xl border transition-all active:scale-95 cursor-pointer ${
              isLearning
                ? 'bg-amber-100 dark:bg-amber-950/70 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 ring-2 ring-amber-300 dark:ring-amber-900 shadow-xs'
                : 'bg-amber-50/70 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/70 text-amber-800 dark:text-amber-300 hover:bg-amber-100/80 dark:hover:bg-amber-900/50 shadow-xs'
            }`}
          >
            <div className="flex items-center gap-1 text-[11px] sm:text-xs font-bold text-amber-700 dark:text-amber-300 mb-0.5">
              <span>🤔</span>
              <span>Phân vân</span>
            </div>
            <span className="text-[9px] sm:text-[10px] text-amber-600 dark:text-amber-400 font-medium">Lưu vào Phân vân</span>
          </button>

          <button
            onClick={handleMarkMastered}
            className={`flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-2xl border transition-all active:scale-95 cursor-pointer ${
              isMastered
                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-400 dark:ring-emerald-800'
                : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 text-gray-700 dark:text-slate-200 hover:border-emerald-200 dark:hover:border-emerald-800 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/40 shadow-xs'
            }`}
          >
            <div className="flex items-center gap-1 text-[11px] sm:text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-0.5">
              <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Đã nhớ</span>
            </div>
            <span className="text-[9px] sm:text-[10px] text-gray-400 dark:text-slate-500 font-medium">
              Thuộc từ này
            </span>
          </button>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-1">
        <button
          onClick={handlePrev}
          disabled={deck.length <= 1}
          className="flex items-center gap-1 px-3 sm:px-4 py-2 bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-200 font-bold text-xs rounded-xl border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 active:scale-95 disabled:opacity-40 transition-all shadow-xs cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Trước</span>
        </button>

        <button
          onClick={handleFlip}
          className="px-3 sm:px-4 py-2 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 font-bold text-xs rounded-xl border border-rose-200 dark:border-rose-900/70 active:scale-95 transition-all cursor-pointer"
        >
          Lật thẻ [Space]
        </button>

        <button
          onClick={handleNext}
          disabled={deck.length <= 1}
          className="flex items-center gap-1 px-3 sm:px-4 py-2 bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-200 font-bold text-xs rounded-xl border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 active:scale-95 disabled:opacity-40 transition-all shadow-xs cursor-pointer"
        >
          <span>Sau</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Mobile touch hint and desktop keyboard hint */}
      <div className="text-center text-[10px] sm:text-[11px] text-gray-400 dark:text-slate-500 pt-1 pb-16 sm:pb-4">
        <span className="sm:hidden">
          💡 Mẹo vuốt: <strong>Vuốt trái / phải</strong> chuyển thẻ • <strong>Chạm</strong> lật thẻ • Bấm <strong>Xáo trộn</strong> để đổi thứ tự
        </span>
        <span className="hidden sm:inline">
          Phím tắt: <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-slate-800 rounded text-gray-600 dark:text-slate-300 font-mono">Space</kbd> Lật • 
          <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-slate-800 rounded text-gray-600 dark:text-slate-300 font-mono ml-1">← / →</kbd> Chuyển thẻ • 
          <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-slate-800 rounded text-gray-600 dark:text-slate-300 font-mono ml-1">R</kbd> Xáo trộn • 
          <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-slate-800 rounded text-gray-600 dark:text-slate-300 font-mono ml-1">1, 2, 3</kbd> Đánh giá
        </span>
      </div>

    </div>
  );
};
