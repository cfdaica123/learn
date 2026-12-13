import React, { useState, useMemo } from 'react';
import {
  PAIR_CATEGORIES,
  TRANSITIVE_PAIRS,
  THEORY_ENDING_RULES,
  THEORY_N1_PATTERNS,
  THEORY_DEEP_DIVE_PAIRS,
  THEORY_COMMON_MISTAKES,
  QUIZ_TYPE1_ITEMS,
  QUIZ_TYPE2_ITEMS,
  QUIZ_TYPE3_ITEMS,
  QUIZ_TYPE4_ITEMS,
  VerbPairCategory,
  TransitivePairItem,
} from '../data/transitiveData';
import { TransitiveIllustration } from './TransitiveIllustration';
import { speakJapanese } from '../utils/speech';
import {
  Camera,
  Hand,
  Search,
  Volume2,
  BookOpen,
  Sparkles,
  Columns2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Compass,
  HelpCircle,
} from 'lucide-react';

type SubMode = 'compare' | 'theory' | 'practice';
type PracticeTypeTab = 'type1' | 'type2' | 'type3' | 'type4';
type MaskMode = 'none' | 'hide-self' | 'hide-other';

function highlightParticle(sentence: string, particle: 'が' | 'を') {
  const idx = sentence.indexOf(particle);
  if (idx === -1) return <span>{sentence}</span>;
  const before = sentence.slice(0, idx);
  const after = sentence.slice(idx + 1);
  return (
    <span>
      {before}
      <span
        className={`inline-block px-1 mx-0.5 rounded font-black ${
          particle === 'が'
            ? 'bg-emerald-200/80 dark:bg-emerald-900/70 text-emerald-950 dark:text-emerald-200'
            : 'bg-rose-200/80 dark:bg-rose-900/70 text-rose-950 dark:text-rose-200'
        }`}
      >
        {particle}
      </span>
      {after}
    </span>
  );
}

function buildType3Options(item: (typeof QUIZ_TYPE3_ITEMS)[number]): string[] {
  const arr = [item.correctSentence, ...item.distractors];
  // Deterministic shuffle based on item id so options stay stable across renders
  const shift = item.id % arr.length;
  return [...arr.slice(shift), ...arr.slice(0, shift)];
}

export const TransitiveIntransitiveView: React.FC = () => {
  const [subMode, setSubMode] = useState<SubMode>('compare');

  // Compare State
  const [selectedCategory, setSelectedCategory] = useState<'all' | VerbPairCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [spotlightId, setSpotlightId] = useState<string>(TRANSITIVE_PAIRS[0].id);
  const [maskMode, setMaskMode] = useState<MaskMode>('none');
  const [revealedPairIds, setRevealedPairIds] = useState<Set<string>>(new Set());

  // Theory State
  const [activeTheorySection, setActiveTheorySection] = useState<
    'all' | 'core' | 'endings' | 'patterns' | 'deep' | 'mistakes'
  >('all');

  // Practice State (40 items across 4 types)
  const [practiceTab, setPracticeTab] = useState<PracticeTypeTab>('type1');
  const [type1Answers, setType1Answers] = useState<Record<number, 'A' | 'B'>>({});
  const [type2Answers, setType2Answers] = useState<Record<number, 'が' | 'を'>>({});
  const [type3Answers, setType3Answers] = useState<Record<number, string>>({});
  const [type4Hints, setType4Hints] = useState<Set<number>>(new Set());
  const [type4Revealed, setType4Revealed] = useState<Set<number>>(new Set());
  const [type4SelfGraded, setType4SelfGraded] = useState<Record<number, 'ok' | 'review'>>({});

  const categoryCounts = useMemo(() => {
    const map: Record<VerbPairCategory, number> = {
      core: 0,
      maru_meru: 0,
      garu_geru: 0,
      reru_su: 0,
      reru_ru: 0,
      n2_n1: 0,
      kango_suru: 0,
      wago_n1: 0,
    };
    for (const p of TRANSITIVE_PAIRS) {
      map[p.category] += 1;
    }
    return map;
  }, []);

  const filteredPairs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return TRANSITIVE_PAIRS.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.intransitive.word.toLowerCase().includes(q) ||
        item.intransitive.reading.toLowerCase().includes(q) ||
        item.transitive.word.toLowerCase().includes(q) ||
        item.transitive.reading.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.intransitiveExample.toLowerCase().includes(q) ||
        item.transitiveExample.toLowerCase().includes(q) ||
        item.mnemonic.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const activeSpotlightPair: TransitivePairItem = useMemo(() => {
    const found = filteredPairs.find((p) => p.id === spotlightId);
    if (found) return found;
    if (filteredPairs.length > 0) return filteredPairs[0];
    return TRANSITIVE_PAIRS[0];
  }, [filteredPairs, spotlightId]);

  const activeIndexInFiltered = useMemo(() => {
    return filteredPairs.findIndex((p) => p.id === activeSpotlightPair.id);
  }, [filteredPairs, activeSpotlightPair]);

  const activeCategoryMeta = useMemo(() => {
    return PAIR_CATEGORIES.find((c) => c.id === activeSpotlightPair.category);
  }, [activeSpotlightPair]);

  const handleStepSpotlight = (dir: -1 | 1) => {
    if (filteredPairs.length === 0) return;
    const currentIdx = activeIndexInFiltered >= 0 ? activeIndexInFiltered : 0;
    const nextIdx = (currentIdx + dir + filteredPairs.length) % filteredPairs.length;
    setSpotlightId(filteredPairs[nextIdx].id);
  };

  const handleSelectMaskMode = (next: MaskMode) => {
    setMaskMode(next);
    setRevealedPairIds(new Set());
  };

  const toggleRevealPair = (pairId: string) => {
    setRevealedPairIds((prev) => {
      const next = new Set(prev);
      if (next.has(pairId)) next.delete(pairId);
      else next.add(pairId);
      return next;
    });
  };

  const practiceSummary = useMemo(() => {
    let answered = 0;
    let correct = 0;
    QUIZ_TYPE1_ITEMS.forEach((item) => {
      const ans = type1Answers[item.id];
      if (ans) {
        answered += 1;
        if (ans === item.answer) correct += 1;
      }
    });
    QUIZ_TYPE2_ITEMS.forEach((item) => {
      const ans = type2Answers[item.id];
      if (ans) {
        answered += 1;
        if (ans === item.answer) correct += 1;
      }
    });
    QUIZ_TYPE3_ITEMS.forEach((item) => {
      const ans = type3Answers[item.id];
      if (ans) {
        answered += 1;
        if (ans === item.correctSentence) correct += 1;
      }
    });
    QUIZ_TYPE4_ITEMS.forEach((item) => {
      const st = type4SelfGraded[item.id];
      if (st) {
        answered += 1;
        if (st === 'ok') correct += 1;
      }
    });
    return { answered, correct, total: 40 };
  }, [type1Answers, type2Answers, type3Answers, type4SelfGraded]);

  const handleResetPractice = () => {
    setType1Answers({});
    setType2Answers({});
    setType3Answers({});
    setType4Hints(new Set());
    setType4Revealed(new Set());
    setType4SelfGraded({});
  };

  const isSpotlightSelfMasked =
    maskMode === 'hide-self' && !revealedPairIds.has(`spot-${activeSpotlightPair.id}`);
  const isSpotlightOtherMasked =
    maskMode === 'hide-other' && !revealedPairIds.has(`spot-${activeSpotlightPair.id}`);

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-5 pb-10">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-gray-500 dark:text-slate-400">
              <span>JLPT N5 → N1</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{TRANSITIVE_PAIRS.length} cặp đối sánh</span>
              <span aria-hidden="true">·</span>
              <span>Lý thuyết tổng hợp</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">40 bài tập</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-slate-100 tracking-tight">
              Đối Sánh Tự Động Từ & Tha Động Từ (自動詞・他動詞)
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 max-w-3xl leading-relaxed">
              Học theo cặp đối lập trực quan:{' '}
              <span className="font-bold text-emerald-700 dark:text-emerald-400">MÁY ẢNH (自動詞 + が — tự xảy ra)</span>{' '}
              đối sánh trực tiếp với{' '}
              <span className="font-bold text-rose-700 dark:text-rose-400">BÀN TAY (他動詞 + を — có chủ thể tác động)</span>.
            </p>
          </div>

          {/* Sub-mode Switcher */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-gray-100 dark:bg-slate-800 rounded-xl self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setSubMode('compare')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                subMode === 'compare'
                  ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 shadow-xs'
                  : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100'
              }`}
            >
              <Columns2 className="w-4 h-4 shrink-0" />
              <span>Đối sánh trực quan</span>
            </button>

            <button
              type="button"
              onClick={() => setSubMode('theory')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                subMode === 'theory'
                  ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 shadow-xs'
                  : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Lý thuyết tổng hợp</span>
            </button>

            <button
              type="button"
              onClick={() => setSubMode('practice')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                subMode === 'practice'
                  ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 shadow-xs'
                  : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Luyện tập (40 câu)</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================= MODE 1: VISUAL SIDE-BY-SIDE COMPARISON ================= */}
      {subMode === 'compare' && (
        <div className="space-y-4">
          {/* Spotlight Dual-State Visual Comparison Stage */}
          {filteredPairs.length > 0 && (
            <section
              aria-label="Khung đối sánh trực quan cặp động từ"
              className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-3.5 sm:p-5 space-y-4"
            >
              {/* Top Stage Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-gray-100 dark:border-slate-800">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400 font-semibold">
                    <span>{activeCategoryMeta?.shortLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Cặp {activeIndexInFiltered + 1}/{filteredPairs.length}
                    </span>
                    {activeSpotlightPair.kangoBadge && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-700 dark:text-amber-400 font-bold">
                          Loại: {activeSpotlightPair.kangoBadge}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="text-base sm:text-lg font-black text-gray-900 dark:text-slate-100">
                    Nghĩa chung: <span className="text-rose-700 dark:text-rose-400">{activeSpotlightPair.meaning}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {/* Self-Check Mask Selector */}
                  <div className="flex items-center gap-1 p-1 bg-gray-100 dark:bg-slate-800 rounded-xl">
                    <button
                      type="button"
                      onClick={() => handleSelectMaskMode('none')}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                        maskMode === 'none'
                          ? 'bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 shadow-2xs'
                          : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100'
                      }`}
                    >
                      Hiện cả 2 vế
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectMaskMode('hide-self')}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                        maskMode === 'hide-self'
                          ? 'bg-emerald-600 text-white shadow-2xs'
                          : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100'
                      }`}
                    >
                      Che Tự (自)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectMaskMode('hide-other')}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                        maskMode === 'hide-other'
                          ? 'bg-rose-600 text-white shadow-2xs'
                          : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100'
                      }`}
                    >
                      Che Tha (他)
                    </button>
                  </div>

                  {/* Prev / Next Step */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleStepSpotlight(-1)}
                      aria-label="Cặp trước"
                      className="p-2 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 active:scale-95 transition-all cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepSpotlight(1)}
                      aria-label="Cặp tiếp theo"
                      className="p-2 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 active:scale-95 transition-all cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Dual Side-by-Side Comparison Panes */}
              <div className="grid grid-cols-1 lg:grid-cols-11 gap-3 items-stretch">
                {/* LEFT PANE: 自動詞 (CAMERA · が) */}
                <div className="lg:col-span-5 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/35 dark:bg-emerald-950/30 p-3.5 sm:p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-black text-emerald-800 dark:text-emerald-300">
                        <Camera className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>TỰ ĐỘNG TỪ (自動詞) · N が</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakJapanese(
                            `${activeSpotlightPair.intransitive.reading}。${activeSpotlightPair.intransitiveExample}`,
                            0.88
                          )
                        }
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                        title="Nghe Tự động từ và ví dụ"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Nghe</span>
                      </button>
                    </div>

                    {/* Dual-State SVG Scene (Camera View) */}
                    <div className="max-w-[270px] mx-auto">
                      <TransitiveIllustration
                        motif={activeSpotlightPair.motif}
                        variant="intransitive"
                        pairId={activeSpotlightPair.id}
                      />
                    </div>

                    {isSpotlightSelfMasked ? (
                      <button
                        type="button"
                        onClick={() => toggleRevealPair(`spot-${activeSpotlightPair.id}`)}
                        className="w-full py-5 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-dashed border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex flex-col items-center justify-center gap-1 hover:bg-white dark:hover:bg-slate-900 transition-colors cursor-pointer"
                      >
                        <Eye className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>Nhẩm xong? Chạm để mở Tự động từ (が)</span>
                      </button>
                    ) : (
                      <div className="bg-white dark:bg-slate-900 rounded-xl border border-emerald-200/80 dark:border-emerald-900/60 p-3 space-y-1.5 text-center">
                        <div className="text-2xl sm:text-3xl font-black font-japanese text-emerald-900 dark:text-emerald-200">
                          {activeSpotlightPair.intransitive.word}
                        </div>
                        <div className="text-xs sm:text-sm font-semibold font-japanese text-emerald-700 dark:text-emerald-400">
                          （{activeSpotlightPair.intransitive.reading}）
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Example Sentence */}
                  <div className="bg-white/90 dark:bg-slate-900/90 rounded-xl border border-emerald-100 dark:border-emerald-900/50 p-2.5 flex items-center justify-between gap-2">
                    <div className="text-sm sm:text-base font-bold font-japanese text-gray-900 dark:text-slate-100">
                      {highlightParticle(activeSpotlightPair.intransitiveExample, 'が')}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakJapanese(activeSpotlightPair.intransitiveExample, 0.9)}
                      className="p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 cursor-pointer shrink-0"
                      title="Đọc câu ví dụ"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* CENTER BRIDGE: Rule & Mnemonic */}
                <div className="lg:col-span-1 flex lg:flex-col items-center justify-center gap-2 py-1 px-2 text-center">
                  <div className="px-2.5 py-1.5 rounded-xl bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-[11px] font-black text-gray-700 dark:text-slate-200 whitespace-nowrap">
                    自 ↔ 他
                  </div>
                  <div className="text-[11px] font-semibold text-gray-600 dark:text-slate-400 leading-snug max-w-[200px]">
                    {activeSpotlightPair.mnemonic}
                  </div>
                </div>

                {/* RIGHT PANE: 他動詞 (HAND · を) */}
                <div className="lg:col-span-5 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/35 dark:bg-rose-950/30 p-3.5 sm:p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-black text-rose-800 dark:text-rose-300">
                        <Hand className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                        <span>THA ĐỘNG TỪ (他動詞) · N を</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakJapanese(
                            `${activeSpotlightPair.transitive.reading}。${activeSpotlightPair.transitiveExample}`,
                            0.88
                          )
                        }
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                        title="Nghe Tha động từ và ví dụ"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Nghe</span>
                      </button>
                    </div>

                    {/* Dual-State SVG Scene (Hand Action View) */}
                    <div className="max-w-[270px] mx-auto">
                      <TransitiveIllustration
                        motif={activeSpotlightPair.motif}
                        variant="transitive"
                        pairId={activeSpotlightPair.id}
                      />
                    </div>

                    {isSpotlightOtherMasked ? (
                      <button
                        type="button"
                        onClick={() => toggleRevealPair(`spot-${activeSpotlightPair.id}`)}
                        className="w-full py-5 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-dashed border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-300 text-xs font-bold flex flex-col items-center justify-center gap-1 hover:bg-white dark:hover:bg-slate-900 transition-colors cursor-pointer"
                      >
                        <Eye className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                        <span>Nhẩm xong? Chạm để mở Tha động từ (を)</span>
                      </button>
                    ) : (
                      <div className="bg-white dark:bg-slate-900 rounded-xl border border-rose-200/80 dark:border-rose-900/60 p-3 space-y-1.5 text-center">
                        <div className="text-2xl sm:text-3xl font-black font-japanese text-rose-900 dark:text-rose-200">
                          {activeSpotlightPair.transitive.word}
                        </div>
                        <div className="text-xs sm:text-sm font-semibold font-japanese text-rose-700 dark:text-rose-400">
                          （{activeSpotlightPair.transitive.reading}）
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Example Sentence */}
                  <div className="bg-white/90 dark:bg-slate-900/90 rounded-xl border border-rose-100 dark:border-rose-900/50 p-2.5 flex items-center justify-between gap-2">
                    <div className="text-sm sm:text-base font-bold font-japanese text-gray-900 dark:text-slate-100">
                      {highlightParticle(activeSpotlightPair.transitiveExample, 'を')}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakJapanese(activeSpotlightPair.transitiveExample, 0.9)}
                      className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 cursor-pointer shrink-0"
                      title="Đọc câu ví dụ"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Filter & Search Bar for Full Side-by-Side Comparison Matrix */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-3.5 sm:p-4 space-y-3">
            {/* Group Tabs */}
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
                Tất cả ({TRANSITIVE_PAIRS.length})
              </button>
              {PAIR_CATEGORIES.map((cat) => (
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

            {selectedCategory !== 'all' && (
              <div className="text-xs text-gray-600 dark:text-slate-300 bg-gray-50 dark:bg-slate-800 rounded-xl px-3 py-2 border border-gray-200/70 dark:border-slate-700">
                <strong className="text-gray-900 dark:text-slate-100">
                  {PAIR_CATEGORIES.find((c) => c.id === selectedCategory)?.title}:
                </strong>{' '}
                {PAIR_CATEGORIES.find((c) => c.id === selectedCategory)?.subtitle}
              </div>
            )}

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm cặp động từ (開く, 開ける, きまる, giải quyết, させる...) hoặc mẹo nhớ..."
                className="w-full pl-9 pr-9 py-2 text-xs sm:text-sm bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-rose-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 text-xs font-bold px-1 cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Side-by-Side Comparison List / Table */}
          {filteredPairs.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 p-8 text-center space-y-2">
              <div className="text-sm font-bold text-gray-800 dark:text-slate-100">
                Không tìm thấy cặp động từ phù hợp
              </div>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                Thử xóa bộ lọc tìm kiếm hoặc chọn "Tất cả" để xem đầy đủ {TRANSITIVE_PAIRS.length} cặp.
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
              {/* Desktop Column Header */}
              <div className="hidden md:grid md:grid-cols-12 border-b border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-800 text-xs font-black text-gray-700 dark:text-slate-200">
                <div className="col-span-4 px-4 py-3 flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 bg-emerald-50/60 dark:bg-emerald-950/40">
                  <Camera className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Tự động từ (自動詞 · が)</span>
                </div>
                <div className="col-span-4 px-4 py-3 text-center">
                  Nghĩa & Quy luật đối sánh
                </div>
                <div className="col-span-4 px-4 py-3 flex items-center justify-end gap-1.5 text-rose-800 dark:text-rose-300 bg-rose-50/60 dark:bg-rose-950/40">
                  <span>Tha động từ (他動詞 · を)</span>
                  <Hand className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                </div>
              </div>

              <div className="divide-y divide-gray-100 dark:divide-slate-800">
                {filteredPairs.map((pair) => {
                  const isActive = pair.id === activeSpotlightPair.id;
                  const rowRevealed = revealedPairIds.has(pair.id);
                  const hideSelfCell = maskMode === 'hide-self' && !rowRevealed;
                  const hideOtherCell = maskMode === 'hide-other' && !rowRevealed;

                  return (
                    <div
                      key={pair.id}
                      onClick={() => setSpotlightId(pair.id)}
                      className={`grid grid-cols-1 md:grid-cols-12 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-amber-50/45 dark:bg-amber-950/25'
                          : 'hover:bg-gray-50/80 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      {/* Tự động từ Cell */}
                      <div className="md:col-span-4 px-3.5 sm:px-4 py-3 bg-emerald-50/20 dark:bg-emerald-950/15 md:border-r border-gray-100 dark:border-slate-800 flex items-center justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-1.5 md:hidden text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                            <Camera className="w-3 h-3" />
                            <span>自動詞 (が)</span>
                          </div>
                          {hideSelfCell ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleRevealPair(pair.id);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-dashed border-emerald-300 dark:border-emerald-700 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 cursor-pointer"
                            >
                              <EyeOff className="w-3 h-3" />
                              <span>Mở Tự động từ</span>
                            </button>
                          ) : (
                            <>
                              <div className="flex items-baseline flex-wrap gap-1.5">
                                <span className="text-base font-black font-japanese text-emerald-900 dark:text-emerald-200">
                                  {pair.intransitive.word}
                                </span>
                                <span className="text-xs font-japanese text-emerald-700 dark:text-emerald-400">
                                  ({pair.intransitive.reading})
                                </span>
                              </div>
                              <div className="text-xs font-japanese text-gray-700 dark:text-slate-300">
                                {highlightParticle(pair.intransitiveExample, 'が')}
                              </div>
                            </>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakJapanese(pair.intransitiveExample, 0.9);
                          }}
                          className="p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/60 shrink-0 cursor-pointer"
                          title="Nghe Tự động từ"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Center Meaning & Mnemonic */}
                      <div className="md:col-span-4 px-3.5 sm:px-4 py-2.5 md:py-3 flex flex-col justify-center md:items-center md:text-center gap-1 border-y md:border-y-0 border-gray-100 dark:border-slate-800">
                        <div className="text-xs sm:text-sm font-black text-gray-900 dark:text-slate-100">
                          {pair.meaning}
                        </div>
                        <div className="text-[11px] text-gray-500 dark:text-slate-400 leading-snug">
                          {pair.mnemonic}
                        </div>
                        {pair.kangoBadge && (
                          <div className="text-[10px] font-bold text-amber-700 dark:text-amber-400">
                            Nhóm Hán–Nhật · {pair.kangoBadge}
                          </div>
                        )}
                      </div>

                      {/* Tha động từ Cell */}
                      <div className="md:col-span-4 px-3.5 sm:px-4 py-3 bg-rose-50/20 dark:bg-rose-950/15 md:border-l border-gray-100 dark:border-slate-800 flex items-center justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-1.5 md:hidden text-[10px] font-bold text-rose-700 dark:text-rose-400">
                            <Hand className="w-3 h-3" />
                            <span>他動詞 (を)</span>
                          </div>
                          {hideOtherCell ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleRevealPair(pair.id);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-dashed border-rose-300 dark:border-rose-700 text-[11px] font-bold text-rose-700 dark:text-rose-300 cursor-pointer"
                            >
                              <EyeOff className="w-3 h-3" />
                              <span>Mở Tha động từ</span>
                            </button>
                          ) : (
                            <>
                              <div className="flex items-baseline flex-wrap gap-1.5">
                                <span className="text-base font-black font-japanese text-rose-900 dark:text-rose-200">
                                  {pair.transitive.word}
                                </span>
                                <span className="text-xs font-japanese text-rose-700 dark:text-rose-400">
                                  ({pair.transitive.reading})
                                </span>
                              </div>
                              <div className="text-xs font-japanese text-gray-700 dark:text-slate-300">
                                {highlightParticle(pair.transitiveExample, 'を')}
                              </div>
                            </>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakJapanese(pair.transitiveExample, 0.9);
                          }}
                          className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-100/70 dark:hover:bg-rose-950/60 shrink-0 cursor-pointer"
                          title="Nghe Tha động từ"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= MODE 2: SYNTHESIZED THEORY HANDBOOK ================= */}
      {subMode === 'theory' && (
        <div className="space-y-4">
          {/* Theory Section Tabs */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-3 sm:p-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { key: 'all', label: 'Toàn bộ cẩm nang' },
                  { key: 'core', label: '1. Tư duy Máy ảnh / Bàn tay' },
                  { key: 'endings', label: '2. Quy luật đuôi & Bẫy N1' },
                  { key: 'patterns', label: '3. Mẫu câu N1 (〜てある / たまま)' },
                  { key: 'deep', label: '4. Phân tích 8 cặp dễ nhầm' },
                  { key: 'mistakes', label: '5. 12 Lỗi sai & Tự kiểm 3 giây' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTheorySection(tab.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTheorySection === tab.key
                      ? 'bg-rose-600 border-rose-600 text-white shadow-2xs'
                      : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* SECTION 1: BẢN CHẤT MÁY ẢNH VS BÀN TAY + LA BÀN TRỢ TỪ */}
          {(activeTheorySection === 'all' || activeTheorySection === 'core') && (
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-4 sm:p-6 space-y-5">
              <div>
                <h3 className="text-base sm:text-lg font-black text-gray-900 dark:text-slate-100">
                  1. Bản chất cốt lõi: Tư duy Máy Ảnh (が) vs Bàn Tay (を)
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 mt-1">
                  Đừng chỉ học thuộc nghĩa tiếng Việt (vì tiếng Việt dùng chung một chữ “mở / tăng / tắt” cho cả hai vế). Hãy nhìn xem trong câu có ai tác động vào sự vật không.
                </p>
              </div>

              {/* Dual Mental Model Comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-black text-emerald-900 dark:text-emerald-200">
                    <Camera className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>自動詞 (Tự động từ) = MÁY ẢNH</span>
                  </div>
                  <div className="max-w-[240px] mx-auto">
                    <TransitiveIllustration motif="door" variant="intransitive" pairId="core-01" />
                  </div>
                  <div className="bg-white dark:bg-slate-900 rounded-xl border border-emerald-200/80 dark:border-emerald-900/60 p-3 space-y-1.5 text-xs">
                    <div className="font-black text-emerald-800 dark:text-emerald-300">Công thức: N が + 自動詞</div>
                    <p className="text-gray-700 dark:text-slate-300 leading-relaxed">
                      Người nói đứng ngoài, ghi lại <strong>trạng thái / kết quả tự xảy ra</strong>. Không quan tâm ai gây ra. Tiếng Việt thường dịch là <em>“tự nhiên / bị / được / xảy ra”</em>.
                    </p>
                    <div className="font-japanese font-bold text-gray-900 dark:text-slate-100 pt-1">
                      ドアが開く（cửa mở ra）· 電気が消える（đèn tắt）· 計画が進む（kế hoạch tiến triển）
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/30 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-black text-rose-900 dark:text-rose-200">
                    <Hand className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span>他動詞 (Tha động từ) = BÀN TAY</span>
                  </div>
                  <div className="max-w-[240px] mx-auto">
                    <TransitiveIllustration motif="door" variant="transitive" pairId="core-01" />
                  </div>
                  <div className="bg-white dark:bg-slate-900 rounded-xl border border-rose-200/80 dark:border-rose-900/60 p-3 space-y-1.5 text-xs">
                    <div className="font-black text-rose-800 dark:text-rose-300">Công thức: 人が + N を + 他動詞</div>
                    <p className="text-gray-700 dark:text-slate-300 leading-relaxed">
                      Có một <strong>chủ thể chủ động làm</strong> điều gì đó tác động vào đối tượng N. Tiếng Việt thường dịch là <em>“làm cho / khiến / tác động vào…”</em>.
                    </p>
                    <div className="font-japanese font-bold text-gray-900 dark:text-slate-100 pt-1">
                      ドアを開ける（mở cửa）· 電気を消す（tắt đèn）· 計画を進める（thúc đẩy kế hoạch）
                    </div>
                  </div>
                </div>
              </div>

              {/* Compass & Exception */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-black text-gray-900 dark:text-slate-100">
                    <Compass className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span>La bàn nhận diện qua trợ từ が / を</span>
                  </div>
                  <p className="text-gray-700 dark:text-slate-300 leading-relaxed">
                    Thấy <strong>「N を」</strong> → gần như chắc chắn cần tìm động từ có “bàn tay tác động” (<strong>他動詞</strong>). Câu <span className="line-through text-rose-600 dark:text-rose-400 font-japanese">ドアを開いた</span> sai vì 開く là tự động từ, không nhận を.
                  </p>
                </div>

                <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-900/60 p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-black text-amber-900 dark:text-amber-300">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>Ngoại lệ về を chỉ không gian (không phải tân ngữ)</span>
                  </div>
                  <p className="text-amber-950/90 dark:text-amber-200/90 leading-relaxed">
                    Một số <strong>自動詞</strong> chỉ sự di chuyển xuyên qua / rời khỏi không gian vẫn dùng を:
                    <span className="block font-japanese font-bold mt-1">
                      空を飛ぶ (bay trên trời) · 道を歩く (đi trên đường) · 家を出る (rời khỏi nhà)
                    </span>
                  </p>
                </div>
              </div>

              {/* Golden Mantra */}
              <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/60 p-3.5 text-xs sm:text-sm text-amber-950 dark:text-amber-200 leading-relaxed">
                <strong>Câu thần chú xuyên suốt:</strong> “Đừng chỉ học nghĩa tiếng Việt. Hãy nhìn xem trong câu có ai tác động vào sự vật không. Có tác động → thường <strong>他動詞 (を)</strong>. Chỉ tả sự việc xảy ra / trạng thái thay đổi → thường <strong>自動詞 (が)</strong>.”
              </div>
            </section>
          )}

          {/* SECTION 2: 8 QUY LUẬT ĐUÔI & BẪY N1 */}
          {(activeTheorySection === 'all' || activeTheorySection === 'endings') && (
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-4 sm:p-6 space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-black text-gray-900 dark:text-slate-100">
                  2. Mẹo nhận diện qua 8 quy luật âm cuối & Các bẫy N1
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 mt-1">
                  Thuộc 8 cặp biến đổi đuôi dưới đây giúp đoán đúng loại của hàng trăm động từ mà không cần học vẹt từng từ.
                </p>
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-slate-700">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 font-black text-gray-700 dark:text-slate-200">
                    <tr>
                      <th className="px-3.5 py-2.5 text-emerald-800 dark:text-emerald-300 whitespace-nowrap">Đuôi 自動詞</th>
                      <th className="px-3.5 py-2.5 text-rose-800 dark:text-rose-300 whitespace-nowrap">Đuôi 他動詞</th>
                      <th className="px-3.5 py-2.5">Ví dụ cặp tiêu biểu</th>
                      <th className="px-3.5 py-2.5">Mẹo ghi nhớ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                    {THEORY_ENDING_RULES.map((rule, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/70 dark:hover:bg-slate-800/60">
                        <td className="px-3.5 py-2.5 font-japanese font-black text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                          {rule.intransitiveEnding}
                        </td>
                        <td className="px-3.5 py-2.5 font-japanese font-black text-rose-700 dark:text-rose-300 whitespace-nowrap">
                          {rule.transitiveEnding}
                        </td>
                        <td className="px-3.5 py-2.5 font-japanese text-gray-900 dark:text-slate-100">
                          {rule.examples}
                        </td>
                        <td className="px-3.5 py-2.5 text-gray-600 dark:text-slate-400">{rule.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* N1 Trap Callout */}
              <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-900/60 p-4 space-y-2 text-xs">
                <div className="flex items-center gap-1.5 font-black text-rose-900 dark:text-rose-300">
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>Cảnh báo 5 cái bẫy ngoại lệ thường gặp ở N1</span>
                </div>
                <ul className="space-y-1.5 text-rose-950/90 dark:text-rose-200/90 list-disc list-inside leading-relaxed">
                  <li>
                    <strong className="font-japanese">なくなる</strong> (mất đi) là <strong>自動詞</strong>;{' '}
                    <strong className="font-japanese">なくす</strong> (làm mất) là <strong>他動詞</strong>.
                  </li>
                  <li>
                    <strong className="font-japanese">転がる</strong> (lăn – 自) có cặp tha là{' '}
                    <strong className="font-japanese">転がす</strong> — KHÔNG phải 転げる (転げる cũng là 自: ngã lăn ra).
                  </li>
                  <li>
                    <strong className="font-japanese">塞がる / 塞ぐ</strong> (bít / lấp) không theo mẫu 〜げる.
                  </li>
                  <li>
                    Không phải từ nào cũng có cặp âm: <strong className="font-japanese">廃れる</strong> (mai một – 自) ghép với{' '}
                    <strong className="font-japanese">廃止する</strong> (bãi bỏ – 他);{' '}
                    <strong className="font-japanese">至る</strong> (dẫn đến – 自) đứng độc lập.
                  </li>
                  <li>
                    Động từ Hán–Nhật <strong className="font-japanese">〜する</strong> có từ dùng được cả 自・他 (解決する, 実現する, 回復する), có từ thiên 自 phải dùng <strong className="font-japanese">〜させる</strong> để thành tha (発生する → 発生させる, 普及する → 普及させる).
                  </li>
                </ul>
              </div>
            </section>
          )}

          {/* SECTION 3: MẪU CÂU N1 NÂNG CAO */}
          {(activeTheorySection === 'all' || activeTheorySection === 'patterns') && (
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-4 sm:p-6 space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-black text-gray-900 dark:text-slate-100">
                  3. Mẫu câu N1 nâng cao với Tự động từ & Tha động từ
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 mt-1">
                  Chọn đúng Tự/Tha là bước một; ghép vào các cấu trúc sắc thái dưới đây mới tạo khác biệt trong đọc hiểu và viết N1.
                </p>
              </div>

              <div className="space-y-4">
                {THEORY_N1_PATTERNS.map((pat) => (
                  <div key={pat.id} className="rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                    <div className="px-4 py-3 bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
                      <div className="text-xs sm:text-sm font-black text-gray-900 dark:text-slate-100">{pat.title}</div>
                      <div className="text-[11px] sm:text-xs text-gray-600 dark:text-slate-400 mt-0.5">{pat.subtitle}</div>
                    </div>
                    <div className="divide-y divide-gray-100 dark:divide-slate-800">
                      {pat.rows.map((r, rIdx) => (
                        <div
                          key={rIdx}
                          className="grid grid-cols-1 md:grid-cols-12 gap-2 px-4 py-3 text-xs items-center"
                        >
                          <div className="md:col-span-4 font-bold font-japanese">
                            <span
                              className={
                                r.kind === 'self'
                                  ? 'text-emerald-800 dark:text-emerald-300'
                                  : r.kind === 'other'
                                  ? 'text-rose-800 dark:text-rose-300'
                                  : 'text-amber-800 dark:text-amber-300'
                              }
                            >
                              {r.structure}
                            </span>
                          </div>
                          <div className="md:col-span-4 flex items-center justify-between gap-2 font-japanese font-bold text-gray-900 dark:text-slate-100 bg-gray-50/70 dark:bg-slate-800 rounded-lg px-2.5 py-1.5">
                            <span>{r.example}</span>
                            <button
                              type="button"
                              onClick={() => speakJapanese(r.example, 0.9)}
                              className="p-1 rounded text-gray-400 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer shrink-0"
                              title="Nghe ví dụ"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="md:col-span-4 text-gray-700 dark:text-slate-300 leading-relaxed">{r.nuance}</div>
                        </div>
                      ))}
                    </div>
                    {pat.keyWarning && (
                      <div className="px-4 py-2.5 bg-rose-50/70 dark:bg-rose-950/35 border-t border-rose-200 dark:border-rose-900/60 text-[11px] sm:text-xs text-rose-900 dark:text-rose-200 leading-relaxed">
                        <strong>Điểm bẫy cần nhớ:</strong> {pat.keyWarning}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SECTION 4: PHÂN TÍCH SÂU 8 CẶP DỄ NHẦM */}
          {(activeTheorySection === 'all' || activeTheorySection === 'deep') && (
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-4 sm:p-6 space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-black text-gray-900 dark:text-slate-100">
                  4. Phân tích sâu 8 cặp ra thi và viết sai nhiều nhất ở N1
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 mt-1">
                  Đối chiếu nghĩa cốt lõi, sắc thái câu chuẩn N1 và lỗi trộn trợ từ hay gặp.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {THEORY_DEEP_DIVE_PAIRS.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50/40 dark:bg-slate-800/50 p-4 space-y-3"
                  >
                    <div className="text-sm font-black font-japanese text-gray-900 dark:text-slate-100 border-b border-gray-200 dark:border-slate-700 pb-2">
                      {item.title}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="rounded-lg bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 p-2.5 text-emerald-950 dark:text-emerald-200">
                        <div className="font-black text-emerald-800 dark:text-emerald-300 mb-0.5">自 (が)</div>
                        <div className="leading-relaxed">{item.intransitiveCore}</div>
                      </div>
                      <div className="rounded-lg bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 p-2.5 text-rose-950 dark:text-rose-200">
                        <div className="font-black text-rose-800 dark:text-rose-300 mb-0.5">他 (を)</div>
                        <div className="leading-relaxed">{item.transitiveCore}</div>
                      </div>
                    </div>

                    <div className="rounded-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 p-3 flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="text-xs sm:text-sm font-bold font-japanese text-gray-900 dark:text-slate-100">
                          {item.exampleJa}
                        </div>
                        <div className="text-xs text-rose-700 dark:text-rose-400 font-semibold">{item.exampleVi}</div>
                        <div className="text-[11px] text-gray-600 dark:text-slate-400">{item.explanation}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakJapanese(item.exampleJa, 0.9)}
                        className="p-1.5 rounded-lg text-gray-400 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 shrink-0 cursor-pointer"
                        title="Nghe câu ví dụ N1"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="rounded-lg bg-rose-50/60 dark:bg-rose-950/35 border border-rose-200/80 dark:border-rose-900/60 px-3 py-2 text-[11px] text-rose-900 dark:text-rose-200">
                      <strong>Lỗi hay gặp:</strong> {item.commonMistake}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SECTION 5: 12 LỖI SAI THƯỜNG GẶP & QUY TRÌNH 3 GIÂY */}
          {(activeTheorySection === 'all' || activeTheorySection === 'mistakes') && (
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-4 sm:p-6 space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-black text-gray-900 dark:text-slate-100">
                  5. 12 lỗi sai kinh điển & Quy trình tự kiểm 3 giây trước khi viết
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 mt-1">
                  Hầu hết lỗi tự / tha khi làm đề đều rơi vào 12 khuôn câu sai bên dưới.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3">
                  <div className="font-black text-gray-900 dark:text-slate-100">Bước 1 · Soi trợ từ</div>
                  <div className="text-gray-600 dark:text-slate-300 mt-0.5">
                    Câu có <strong>を</strong> không? Có → tìm <strong>他動詞</strong> (trừ ngoại lệ không gian).
                  </div>
                </div>
                <div className="rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3">
                  <div className="font-black text-gray-900 dark:text-slate-100">Bước 2 · Soi chủ thể</div>
                  <div className="text-gray-600 dark:text-slate-300 mt-0.5">
                    Chủ thể là người chủ động tác động (Bàn tay) hay vật tự biến đổi (Máy ảnh)?
                  </div>
                </div>
                <div className="rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3">
                  <div className="font-black text-gray-900 dark:text-slate-100">Bước 3 · Chốt công thức</div>
                  <div className="text-gray-600 dark:text-slate-300 mt-0.5">
                    Tả trạng thái / kết quả → <strong>が + 自動詞</strong>; có tác động → <strong>を + 他動詞</strong>.
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-slate-700">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 font-black text-gray-700 dark:text-slate-200">
                    <tr>
                      <th className="px-3.5 py-2.5 text-rose-700 dark:text-rose-400">Câu SAI</th>
                      <th className="px-3.5 py-2.5 text-emerald-700 dark:text-emerald-400">Câu ĐÚNG</th>
                      <th className="px-3.5 py-2.5">Lý do & Cách nhớ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                    {THEORY_COMMON_MISTAKES.map((m, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/70 dark:hover:bg-slate-800/60">
                        <td className="px-3.5 py-2.5 font-japanese text-rose-600 dark:text-rose-400 line-through">
                          {m.wrong}
                        </td>
                        <td className="px-3.5 py-2.5 font-japanese font-bold text-emerald-800 dark:text-emerald-300">
                          {m.correct}
                        </td>
                        <td className="px-3.5 py-2.5 text-gray-700 dark:text-slate-300">{m.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}

      {/* ================= MODE 3: INTERACTIVE PRACTICE (40 QUESTIONS) ================= */}
      {subMode === 'practice' && (
        <div className="space-y-4">
          {/* Practice Header & Stats */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-gray-100 dark:bg-slate-800 rounded-xl">
              {(
                [
                  { key: 'type1', label: 'Dạng 1 · Chọn 自 / 他 (10)' },
                  { key: 'type2', label: 'Dạng 2 · Điền が / を (10)' },
                  { key: 'type3', label: 'Dạng 3 · Chữa lỗi (10)' },
                  { key: 'type4', label: 'Dạng 4 · Dịch Việt → Nhật (10)' },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setPracticeTab(t.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer tabular-nums ${
                    practiceTab === t.key
                      ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 shadow-2xs'
                      : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs font-bold tabular-nums shrink-0">
              <div className="text-gray-700 dark:text-slate-300">
                Đã làm: <span className="text-gray-900 dark:text-slate-100">{practiceSummary.answered}</span>/40
              </div>
              <div className="text-emerald-700 dark:text-emerald-400">
                Đúng: <span>{practiceSummary.correct}</span>
              </div>
              <button
                type="button"
                onClick={handleResetPractice}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 cursor-pointer transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Làm lại</span>
              </button>
            </div>
          </div>

          {/* DẠNG 1: CHỌN 自 / 他 */}
          {practiceTab === 'type1' && (
            <div className="space-y-3">
              {QUIZ_TYPE1_ITEMS.map((item) => {
                const chosen = type1Answers[item.id];
                const isRight = chosen === item.answer;

                return (
                  <div
                    key={item.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-sm sm:text-base font-bold font-japanese text-gray-900 dark:text-slate-100">
                        <span className="text-rose-600 dark:text-rose-400 font-sans mr-2 tabular-nums">
                          Câu {item.id}.
                        </span>
                        {item.promptPrefix}
                        <span className="text-gray-400 dark:text-slate-500">
                          A. {item.optionA} ・ B. {item.optionB}
                        </span>
                        {item.promptSuffix}
                      </div>
                      {chosen && (
                        <button
                          type="button"
                          onClick={() => speakJapanese(item.fullSentence, 0.9)}
                          className="p-1.5 rounded-lg text-gray-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer shrink-0"
                          title="Nghe câu đúng"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 max-w-md">
                      {(['A', 'B'] as const).map((opt) => {
                        const text = opt === 'A' ? item.optionA : item.optionB;
                        let cls =
                          'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-200 hover:border-rose-300 dark:hover:border-rose-700 hover:bg-rose-50/40 dark:hover:bg-rose-950/30';
                        if (chosen) {
                          if (opt === item.answer) {
                            cls =
                              'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 dark:border-emerald-600 text-emerald-900 dark:text-emerald-200 font-black';
                          } else if (chosen === opt) {
                            cls =
                              'bg-rose-50 dark:bg-rose-950/50 border-rose-500 dark:border-rose-600 text-rose-900 dark:text-rose-200';
                          } else {
                            cls =
                              'bg-gray-50/50 dark:bg-slate-800/50 border-gray-200 dark:border-slate-700/70 text-gray-400 dark:text-slate-500';
                          }
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={!!chosen}
                            onClick={() => {
                              setType1Answers((prev) => ({ ...prev, [item.id]: opt }));
                              speakJapanese(item.fullSentence, 0.9);
                            }}
                            className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-japanese font-bold transition-all cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            <span>
                              {opt}. {text}
                            </span>
                            {chosen && opt === item.answer && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            )}
                            {chosen && chosen === opt && opt !== item.answer && (
                              <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {chosen && (
                      <div
                        className={`rounded-xl px-3 py-2 text-xs ${
                          isRight
                            ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200'
                            : 'bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200'
                        }`}
                      >
                        <strong>{isRight ? 'Chính xác!' : `Đáp án: ${item.answer}.`}</strong>{' '}
                        {item.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* DẠNG 2: ĐIỀN TRỢ TỪ が / を */}
          {practiceTab === 'type2' && (
            <div className="space-y-3">
              {QUIZ_TYPE2_ITEMS.map((item) => {
                const chosen = type2Answers[item.id];
                const isRight = chosen === item.answer;

                return (
                  <div
                    key={item.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-sm sm:text-base font-bold font-japanese text-gray-900 dark:text-slate-100">
                        <span className="text-rose-600 dark:text-rose-400 font-sans mr-2 tabular-nums">
                          Câu {item.id}.
                        </span>
                        {item.before}
                        <span
                          className={`inline-block min-w-[28px] text-center mx-1 px-1.5 rounded font-black ${
                            chosen
                              ? item.answer === 'が'
                                ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200'
                                : 'bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200'
                              : 'bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400'
                          }`}
                        >
                          {chosen ? item.answer : '？'}
                        </span>
                        {item.after}
                      </div>
                      {chosen && (
                        <button
                          type="button"
                          onClick={() => speakJapanese(item.fullSentence, 0.9)}
                          className="p-1.5 rounded-lg text-gray-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer shrink-0"
                          title="Nghe câu đúng"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5">
                      {(['が', 'を'] as const).map((particle) => {
                        let cls =
                          'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-200 hover:border-rose-300 dark:hover:border-rose-700';
                        if (chosen) {
                          if (particle === item.answer) {
                            cls =
                              'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 dark:border-emerald-600 text-emerald-900 dark:text-emerald-200 font-black';
                          } else if (chosen === particle) {
                            cls =
                              'bg-rose-50 dark:bg-rose-950/50 border-rose-500 dark:border-rose-600 text-rose-900 dark:text-rose-200';
                          } else {
                            cls =
                              'bg-gray-50/50 dark:bg-slate-800/50 border-gray-200 dark:border-slate-700/70 text-gray-400 dark:text-slate-500';
                          }
                        }
                        return (
                          <button
                            key={particle}
                            type="button"
                            disabled={!!chosen}
                            onClick={() => {
                              setType2Answers((prev) => ({ ...prev, [item.id]: particle }));
                              speakJapanese(item.fullSentence, 0.9);
                            }}
                            className={`px-5 py-2 rounded-xl border text-sm font-japanese font-bold transition-all cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            {particle} ({particle === 'が' ? 'Tự · 自' : 'Tha · 他'})
                          </button>
                        );
                      })}
                    </div>

                    {chosen && (
                      <div
                        className={`rounded-xl px-3 py-2 text-xs ${
                          isRight
                            ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200'
                            : 'bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200'
                        }`}
                      >
                        <strong>{isRight ? 'Chính xác!' : `Đáp án đúng: ${item.answer}.`}</strong>{' '}
                        {item.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* DẠNG 3: CHỮA LỖI */}
          {practiceTab === 'type3' && (
            <div className="space-y-3">
              {QUIZ_TYPE3_ITEMS.map((item) => {
                const chosen = type3Answers[item.id];
                const isRight = chosen === item.correctSentence;
                const options = buildType3Options(item);

                return (
                  <div
                    key={item.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-sm sm:text-base font-bold text-gray-900 dark:text-slate-100">
                        <span className="text-rose-600 dark:text-rose-400 mr-2 tabular-nums">Câu {item.id}.</span>
                        Câu sai:{' '}
                        <span className="font-japanese text-rose-600 dark:text-rose-400 line-through">
                          {item.wrongSentence}
                        </span>
                      </div>
                      {chosen && (
                        <button
                          type="button"
                          onClick={() => speakJapanese(item.speakTarget, 0.9)}
                          className="p-1.5 rounded-lg text-gray-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer shrink-0"
                          title="Nghe câu sửa đúng"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {options.map((opt) => {
                        let cls =
                          'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-200 hover:border-rose-300 dark:hover:border-rose-700';
                        if (chosen) {
                          if (opt === item.correctSentence) {
                            cls =
                              'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 dark:border-emerald-600 text-emerald-900 dark:text-emerald-200 font-bold';
                          } else if (chosen === opt) {
                            cls =
                              'bg-rose-50 dark:bg-rose-950/50 border-rose-500 dark:border-rose-600 text-rose-900 dark:text-rose-200';
                          } else {
                            cls =
                              'bg-gray-50/50 dark:bg-slate-800/50 border-gray-200 dark:border-slate-700/70 text-gray-400 dark:text-slate-500';
                          }
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={!!chosen}
                            onClick={() => {
                              setType3Answers((prev) => ({ ...prev, [item.id]: opt }));
                              speakJapanese(item.speakTarget, 0.9);
                            }}
                            className={`px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-japanese font-semibold text-left transition-all cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {chosen && (
                      <div
                        className={`rounded-xl px-3 py-2 text-xs ${
                          isRight
                            ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200'
                            : 'bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200'
                        }`}
                      >
                        <strong>{isRight ? 'Chính xác!' : 'Cách sửa đúng:'}</strong>{' '}
                        <span className="font-japanese font-bold">{item.correctSentence}</span> —{' '}
                        {item.reason}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* DẠNG 4: DỊCH VIỆT → NHẬT */}
          {practiceTab === 'type4' && (
            <div className="space-y-3">
              {QUIZ_TYPE4_ITEMS.map((item) => {
                const showHint = type4Hints.has(item.id);
                const isRevealed = type4Revealed.has(item.id);
                const selfGrade = type4SelfGraded[item.id];

                return (
                  <div
                    key={item.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-4 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="text-sm sm:text-base font-bold text-gray-900 dark:text-slate-100">
                        <span className="text-rose-600 dark:text-rose-400 mr-2 tabular-nums">Câu {item.id}.</span>
                        {item.vietnamese}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setType4Hints((prev) => {
                              const next = new Set(prev);
                              if (next.has(item.id)) next.delete(item.id);
                              else next.add(item.id);
                              return next;
                            })
                          }
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/45 text-amber-800 dark:text-amber-300 text-xs font-bold cursor-pointer whitespace-nowrap"
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>{showHint ? 'Ẩn gợi ý' : 'Gợi ý từ vựng'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setType4Revealed((prev) => {
                              const next = new Set(prev);
                              next.add(item.id);
                              return next;
                            });
                            speakJapanese(item.japanese, 0.9);
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Xem đáp án gợi ý</span>
                        </button>
                      </div>
                    </div>

                    {showHint && (
                      <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-900/60 px-3 py-2 text-xs text-amber-900 dark:text-amber-200 font-japanese">
                        <strong>Gợi ý:</strong> {item.hint}
                      </div>
                    )}

                    {isRevealed && (
                      <div className="rounded-xl bg-emerald-50/60 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-900/60 p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-sm sm:text-base font-black font-japanese text-emerald-950 dark:text-emerald-200">
                            {item.japanese}
                          </div>
                          <button
                            type="button"
                            onClick={() => speakJapanese(item.japanese, 0.9)}
                            className="p-1.5 rounded-lg text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 cursor-pointer shrink-0"
                            title="Nghe bản dịch gợi ý"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="text-xs text-emerald-900 dark:text-emerald-200">
                          <strong>Điểm ngữ pháp:</strong> {item.grammarPoint}
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <span className="text-[11px] font-semibold text-gray-600 dark:text-slate-400">
                            Tự đánh giá:
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setType4SelfGraded((prev) => ({ ...prev, [item.id]: 'ok' }))
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                              selfGrade === 'ok'
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-white dark:bg-slate-800 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50'
                            }`}
                          >
                            Dịch đúng ✓
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setType4SelfGraded((prev) => ({ ...prev, [item.id]: 'review' }))
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                              selfGrade === 'review'
                                ? 'bg-rose-600 border-rose-600 text-white'
                                : 'bg-white dark:bg-slate-800 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50'
                            }`}
                          >
                            Cần ôn lại
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
