import React, { useState, useMemo, useEffect } from 'react';
import {
  ACTION_CATEGORIES,
  ActionCategoryId,
  VERB_ACTION_ITEMS,
  VerbActionItem,
} from '../data/verbActionData';
import { VerbActionScene } from './VerbActionScene';
import { VerbGroup } from '../types';
import { speakJapanese } from '../utils/speech';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  CheckCircle2,
  HelpCircle,
  Search,
  Eye,
  Film,
  LayoutGrid,
  Layers,
  Gauge,
} from 'lucide-react';

type ViewTab = 'flashcard' | 'library';
type PromptMode = 'visual-first' | 'word-first';
type StatusFilter = 'all' | 'unseen' | 'review' | 'mastered';

const STORAGE_ACTION_MASTERED = 'yama_action_mastered';
const STORAGE_ACTION_REVIEW = 'yama_action_review';

export const VerbActionView: React.FC = () => {
  const [viewTab, setViewTab] = useState<ViewTab>('flashcard');
  const [promptMode, setPromptMode] = useState<PromptMode>('visual-first');
  const [selectedCategory, setSelectedCategory] = useState<'all' | ActionCategoryId>('all');
  const [selectedGroup, setSelectedGroup] = useState<'all' | VerbGroup>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Flashcard interactive state
  const [activeId, setActiveId] = useState<string>(VERB_ACTION_ITEMS[0].id);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<'normal' | 'slow'>('normal');
  const [replayKey, setReplayKey] = useState<number>(0);

  // Persisted mastery sets
  const [masteredIds, setMasteredIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_ACTION_MASTERED);
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch {
      return new Set();
    }
  });

  const [reviewIds, setReviewIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_ACTION_REVIEW);
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTION_MASTERED, JSON.stringify(Array.from(masteredIds)));
    } catch (e) {
      console.error(e);
    }
  }, [masteredIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTION_REVIEW, JSON.stringify(Array.from(reviewIds)));
    } catch (e) {
      console.error(e);
    }
  }, [reviewIds]);

  const categoryCounts = useMemo(() => {
    const counts: Record<ActionCategoryId, number> = {
      daily: 0,
      move: 0,
      hand: 0,
      comm: 0,
      mind: 0,
      social: 0,
    };
    for (const item of VERB_ACTION_ITEMS) {
      counts[item.category] += 1;
    }
    return counts;
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return VERB_ACTION_ITEMS.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (selectedGroup !== 'all' && item.group !== selectedGroup) return false;
      if (statusFilter === 'mastered' && !masteredIds.has(item.id)) return false;
      if (statusFilter === 'review' && !reviewIds.has(item.id)) return false;
      if (statusFilter === 'unseen' && (masteredIds.has(item.id) || reviewIds.has(item.id))) {
        return false;
      }
      if (!q) return true;
      return (
        item.dict.toLowerCase().includes(q) ||
        item.reading.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        (item.hanViet || '').toLowerCase().includes(q) ||
        item.actionDesc.toLowerCase().includes(q) ||
        item.collocation.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, selectedGroup, statusFilter, searchQuery, masteredIds, reviewIds]);

  const activeItem: VerbActionItem | null = useMemo(() => {
    if (filteredItems.length === 0) return null;
    return filteredItems.find((i) => i.id === activeId) || filteredItems[0];
  }, [filteredItems, activeId]);

  const activeIndex = useMemo(() => {
    if (!activeItem) return -1;
    return filteredItems.findIndex((i) => i.id === activeItem.id);
  }, [filteredItems, activeItem]);

  const selectCard = (item: VerbActionItem) => {
    setActiveId(item.id);
    setIsRevealed(false);
    setReplayKey((k) => k + 1);
  };

  const stepCard = (dir: -1 | 1) => {
    if (filteredItems.length === 0) return;
    const idx = activeIndex >= 0 ? activeIndex : 0;
    const nextIdx = (idx + dir + filteredItems.length) % filteredItems.length;
    selectCard(filteredItems[nextIdx]);
  };

  const handleShuffle = () => {
    if (filteredItems.length <= 1) return;
    const candidates = filteredItems.filter((i) => i.id !== activeItem?.id);
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    if (pick) selectCard(pick);
  };

  const handleMarkStatus = (id: string, target: 'mastered' | 'review') => {
    setMasteredIds((prev) => {
      const next = new Set(prev);
      if (target === 'mastered') next.add(id);
      else next.delete(id);
      return next;
    });
    setReviewIds((prev) => {
      const next = new Set(prev);
      if (target === 'review') next.add(id);
      else next.delete(id);
      return next;
    });
    if (filteredItems.length > 1) {
      stepCard(1);
    }
  };

  const getCategoryLabel = (catId: ActionCategoryId) =>
    ACTION_CATEGORIES.find((c) => c.id === catId)?.shortLabel || catId;

  const isVisualHiddenBeforeReveal = promptMode === 'word-first' && !isRevealed;
  const isWordHiddenBeforeReveal = promptMode === 'visual-first' && !isRevealed;

  return (
    <div className="max-w-6xl mx-auto space-y-4 pb-10">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-gray-500 dark:text-slate-400">
              <span>Flashcard Hành Động</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{VERB_ACTION_ITEMS.length} động từ cốt lõi</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                Đã nhớ {masteredIds.size}/{VERB_ACTION_ITEMS.length}
              </span>
              {reviewIds.size > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-700 dark:text-amber-400 tabular-nums">
                    Cần ôn {reviewIds.size}
                  </span>
                </>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-slate-100 tracking-tight">
              Học Động Từ Qua Hình Ảnh Chuyển Động & Mô Tả
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 max-w-3xl leading-relaxed">
              Quan sát hoạt ảnh mô phỏng trực tiếp động tác kết hợp mô tả chi tiết, cụm từ đi kèm và ví dụ phát âm chuẩn.
            </p>
          </div>

          {/* Sub-mode Switcher */}
          <div className="flex items-center gap-1 p-1 bg-gray-100 dark:bg-slate-800 rounded-xl self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setViewTab('flashcard')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                viewTab === 'flashcard'
                  ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 shadow-xs'
                  : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100'
              }`}
            >
              <Film className="w-4 h-4 shrink-0" />
              <span>Thẻ chuyển động</span>
            </button>

            <button
              type="button"
              onClick={() => setViewTab('library')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                viewTab === 'library'
                  ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 shadow-xs'
                  : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100'
              }`}
            >
              <LayoutGrid className="w-4 h-4 shrink-0" />
              <span>Kho {VERB_ACTION_ITEMS.length} hành động</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category, Group & Search Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
              selectedCategory === 'all'
                ? 'bg-rose-600 border-rose-600 text-white shadow-2xs'
                : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            Tất cả ({VERB_ACTION_ITEMS.length})
          </button>
          {ACTION_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                selectedCategory === cat.id
                  ? 'bg-rose-600 border-rose-600 text-white shadow-2xs'
                  : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700'
              }`}
            >
              {cat.shortLabel} ({categoryCounts[cat.id]})
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {/* Group segmented control */}
            <div className="flex items-center gap-1 p-1 bg-gray-100 dark:bg-slate-800 rounded-xl">
              {(['all', 'I', 'II', 'III'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setSelectedGroup(g)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    selectedGroup === g
                      ? 'bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 shadow-2xs'
                      : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100'
                  }`}
                >
                  {g === 'all' ? 'Mọi nhóm' : `Nhóm ${g}`}
                </button>
              ))}
            </div>

            {/* Status filter */}
            <div className="flex items-center gap-1 p-1 bg-gray-100 dark:bg-slate-800 rounded-xl">
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'unseen', label: 'Chưa nhớ' },
                  { id: 'review', label: 'Cần ôn' },
                  { id: 'mastered', label: 'Đã nhớ' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatusFilter(st.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    statusFilter === st.id
                      ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 shadow-2xs'
                      : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search box */}
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-4 h-4 text-gray-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm động từ, cách đọc, mô tả..."
              className="w-full pl-9 pr-8 py-1.5 text-xs sm:text-sm bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-rose-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-300 text-xs font-bold px-1 cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredItems.length === 0 || !activeItem ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 p-10 text-center space-y-2.5">
          <div className="text-sm font-bold text-gray-900 dark:text-slate-100">
            Không có động từ phù hợp với bộ lọc hiện tại
          </div>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Hãy đặt lại nhóm, chủ đề hoặc từ khóa tìm kiếm để xem đầy đủ {VERB_ACTION_ITEMS.length} hành động.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSelectedGroup('all');
              setStatusFilter('all');
              setSearchQuery('');
            }}
            className="mt-1 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
          >
            Xem lại tất cả động từ
          </button>
        </div>
      ) : viewTab === 'flashcard' ? (
        /* ==================== FLASHCARD WORKSPACE (TWO-ZONE SPLIT) ==================== */
        <div className="space-y-4">
          {/* Mode Bar above Flashcard */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1 p-1 bg-gray-100 dark:bg-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setPromptMode('visual-first');
                  setIsRevealed(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  promptMode === 'visual-first'
                    ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 shadow-2xs'
                    : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                <span>Xem hình đoán từ</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPromptMode('word-first');
                  setIsRevealed(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  promptMode === 'word-first'
                    ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 shadow-2xs'
                    : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Nhìn chữ nhớ hành động</span>
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-gray-500 dark:text-slate-400 tabular-nums">
              <span>
                Thẻ {activeIndex + 1} / {filteredItems.length}
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 text-rose-500" />
                <span>Ngẫu nhiên</span>
              </button>
            </div>
          </div>

          {/* Two-Zone Educational Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-4 sm:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* LEFT ZONE: ANIMATED ACTION STAGE (7 cols) */}
              <div className="lg:col-span-7 flex flex-col justify-between gap-3">
                {isVisualHiddenBeforeReveal ? (
                  <button
                    type="button"
                    onClick={() => setIsRevealed(true)}
                    className="h-full min-h-[240px] rounded-xl border-2 border-dashed border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/60 flex flex-col items-center justify-center gap-2.5 p-6 text-center hover:border-rose-400 dark:hover:border-rose-700 transition-colors cursor-pointer"
                  >
                    <Eye className="w-7 h-7 text-rose-500 dark:text-rose-400" />
                    <div className="text-sm font-black text-gray-900 dark:text-slate-100">
                      Hãy tưởng tượng động tác của「{activeItem.dict}」
                    </div>
                    <div className="text-xs text-gray-500 dark:text-slate-400">
                      Chạm vào đây để phát hoạt ảnh & xem mô tả chi tiết
                    </div>
                  </button>
                ) : (
                  <VerbActionScene
                    scene={activeItem.scene}
                    sceneCue={activeItem.sceneCue}
                    isPlaying={isPlaying}
                    speed={speed}
                    replayKey={replayKey}
                  />
                )}

                {/* Playback & Audio Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-800 dark:text-slate-200 text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                          <span>Tạm dừng</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>Phát tiếp</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsPlaying(true);
                        setReplayKey((k) => k + 1);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-800 dark:text-slate-200 text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Xem lại</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSpeed((s) => (s === 'normal' ? 'slow' : 'normal'))}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                        speed === 'slow'
                          ? 'bg-amber-50 dark:bg-amber-950/45 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                          : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Gauge className="w-3.5 h-3.5" />
                      <span>{speed === 'slow' ? 'Tốc độ 0.6x' : 'Tốc độ 1.0x'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakJapanese(activeItem.reading, 0.9)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/80 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Nghe động từ</span>
                  </button>
                </div>
              </div>

              {/* RIGHT ZONE: VERB & ACTION DESCRIPTION DECK (5 cols) */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-l border-gray-100 dark:border-slate-800 pt-4 lg:pt-0 lg:pl-6">
                <div className="space-y-4">
                  {/* Quiet Metadata Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-gray-500 dark:text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <span>Nhóm {activeItem.group}</span>
                      <span aria-hidden="true">·</span>
                      <span>{getCategoryLabel(activeItem.category)}</span>
                    </div>
                    {masteredIds.has(activeItem.id) ? (
                      <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                        ✓ Đã nhớ
                      </span>
                    ) : reviewIds.has(activeItem.id) ? (
                      <span className="text-amber-700 dark:text-amber-400 font-bold">
                        • Cần ôn lại
                      </span>
                    ) : null}
                  </div>

                  {/* Verb Title or Recall Prompt */}
                  {isWordHiddenBeforeReveal ? (
                    <div className="rounded-xl bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700 p-5 text-center space-y-3">
                      <div className="text-sm font-bold text-gray-800 dark:text-slate-200">
                        Hoạt ảnh trên đang diễn tả hành động nào?
                      </div>
                      <p className="text-xs text-gray-500 dark:text-slate-400">
                        Nhẩm trước từ tiếng Nhật và nghĩa tiếng Việt, rồi bấm để đối chiếu đáp án.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setIsRevealed(true);
                          speakJapanese(activeItem.reading, 0.9);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Lật thẻ xem đáp án</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <div className="flex items-baseline flex-wrap gap-2">
                          <h3 className="text-2xl sm:text-3xl font-black font-japanese text-gray-900 dark:text-slate-100">
                            {activeItem.dict}
                          </h3>
                          {activeItem.reading !== activeItem.dict && (
                            <span className="text-sm font-semibold font-japanese text-rose-700 dark:text-rose-400">
                              （{activeItem.reading}）
                            </span>
                          )}
                          {activeItem.hanViet && (
                            <span className="text-xs font-bold text-amber-700 dark:text-amber-400">
                              · {activeItem.hanViet}
                            </span>
                          )}
                        </div>
                        <div className="text-base sm:text-lg font-black text-rose-700 dark:text-rose-400 mt-1">
                          {activeItem.meaning}
                        </div>
                      </div>

                      {/* Action Description */}
                      <div className="rounded-xl bg-gray-50 dark:bg-slate-800/80 border border-gray-200/80 dark:border-slate-700 p-3.5 space-y-1.5">
                        <div className="text-[11px] font-bold text-gray-500 dark:text-slate-400">
                          Mô tả hành động
                        </div>
                        <p className="text-xs sm:text-sm text-gray-800 dark:text-slate-200 leading-relaxed">
                          {activeItem.actionDesc}
                        </p>
                        <div className="pt-1 text-xs font-japanese font-bold text-emerald-700 dark:text-emerald-400">
                          Cụm hay dùng: {activeItem.collocation}
                        </div>
                      </div>

                      {/* Example Sentence */}
                      <div className="rounded-xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/60 p-3 flex items-start justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                          <div className="text-xs sm:text-sm font-bold font-japanese text-gray-900 dark:text-slate-100">
                            {activeItem.exampleJa}
                          </div>
                          <div className="text-xs text-gray-600 dark:text-slate-300">
                            {activeItem.exampleVi}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakJapanese(activeItem.exampleJa, 0.9)}
                          className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 shrink-0 cursor-pointer"
                          title="Nghe câu ví dụ"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* 4 Quick Forms */}
                      <div className="grid grid-cols-2 gap-1.5 text-xs font-japanese">
                        <div className="px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-slate-300">
                          <span className="font-sans text-[10px] text-gray-400 dark:text-slate-500 mr-1.5">
                            ます
                          </span>
                          <strong className="text-gray-900 dark:text-slate-100">{activeItem.masu}</strong>
                        </div>
                        <div className="px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-slate-300">
                          <span className="font-sans text-[10px] text-gray-400 dark:text-slate-500 mr-1.5">
                            て
                          </span>
                          <strong className="text-gray-900 dark:text-slate-100">{activeItem.te}</strong>
                        </div>
                        <div className="px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-slate-300">
                          <span className="font-sans text-[10px] text-gray-400 dark:text-slate-500 mr-1.5">
                            た
                          </span>
                          <strong className="text-gray-900 dark:text-slate-100">{activeItem.ta}</strong>
                        </div>
                        <div className="px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-slate-300">
                          <span className="font-sans text-[10px] text-gray-400 dark:text-slate-500 mr-1.5">
                            ない
                          </span>
                          <strong className="text-gray-900 dark:text-slate-100">{activeItem.nai}</strong>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Action & Step Navigation */}
                <div className="space-y-2.5 pt-2 border-t border-gray-100 dark:border-slate-800">
                  {isRevealed || promptMode === 'word-first' ? (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleMarkStatus(activeItem.id, 'review')}
                        className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/45 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-xs font-bold cursor-pointer"
                      >
                        <HelpCircle className="w-4 h-4" />
                        <span>Cần ôn lại</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMarkStatus(activeItem.id, 'mastered')}
                        className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Đã nhớ động từ</span>
                      </button>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => stepCard(-1)}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 text-xs font-bold cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Thẻ trước</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => stepCard(1)}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 text-xs font-bold cursor-pointer"
                    >
                      <span>Thẻ tiếp</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== ACTION LIBRARY GALLERY ==================== */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredItems.map((item) => {
            const isMastered = masteredIds.has(item.id);
            const isReview = reviewIds.has(item.id);
            return (
              <div
                key={item.id}
                onClick={() => {
                  selectCard(item);
                  setIsRevealed(true);
                  setViewTab('flashcard');
                }}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-700 shadow-xs p-3.5 flex flex-col justify-between gap-3 cursor-pointer transition-all"
              >
                <div className="space-y-2.5">
                  <VerbActionScene
                    scene={item.scene}
                    sceneCue={item.sceneCue}
                    isPlaying={true}
                    speed="normal"
                    compact
                  />

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-baseline flex-wrap gap-1.5">
                        <span className="text-lg font-black font-japanese text-gray-900 dark:text-slate-100">
                          {item.dict}
                        </span>
                        {item.reading !== item.dict && (
                          <span className="text-xs font-japanese text-gray-500 dark:text-slate-400">
                            ({item.reading})
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-bold text-rose-700 dark:text-rose-400">
                        {item.meaning}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakJapanese(item.reading, 0.9);
                      }}
                      className="p-1.5 rounded-lg text-gray-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 shrink-0 cursor-pointer"
                      title="Nghe phát âm"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-gray-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                    {item.actionDesc}
                  </p>
                </div>

                <div className="pt-2 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-semibold text-gray-500 dark:text-slate-400">
                  <span>
                    Nhóm {item.group} · {getCategoryLabel(item.category)}
                  </span>
                  {isMastered ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓ Đã nhớ</span>
                  ) : isReview ? (
                    <span className="text-amber-600 dark:text-amber-400 font-bold">• Cần ôn</span>
                  ) : (
                    <span className="text-rose-600 dark:text-rose-400 font-bold">Mở thẻ →</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
