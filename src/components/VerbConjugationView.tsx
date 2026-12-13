import React, { useState, useMemo, useCallback } from 'react';
import { VERB_CONJUGATIONS, KEIGO_VERBS } from '../data/verbConjugations';
import {
  GODAN_VOWEL_SHIFT,
  TWELVE_FORM_RULES,
  KAKU_12_SUMMARY,
  MUST_KNOW_EXCEPTIONS,
  GROUP1_IRU_ERU_EXCEPTIONS,
  CONFUSING_FORMS_GUIDE,
  DRILL_CHAIN_EXAMPLES,
  DRILL_PRACTICE_VERBS,
} from '../data/verbHandbookData';
import { VerbConjugationItem, VerbGroup, VerbSubgroup } from '../types';
import { speakJapanese } from '../utils/speech';
import {
  Search,
  Volume2,
  Eye,
  EyeOff,
  BookOpen,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  HelpCircle,
} from 'lucide-react';

type SubMode = 'table' | 'practice';
type GroupFilter = 'all' | VerbGroup | 'keigo';
type SubgroupFilter = 'all' | VerbSubgroup;
type ColumnTier = 'all' | 'basic' | 'advanced';
type HandbookTab = 'groups' | 'rules' | 'summary' | 'confusing';

type ConjugationFormKey =
  | 'masu'
  | 'te'
  | 'ta'
  | 'nai'
  | 'potential'
  | 'volitional'
  | 'passive'
  | 'causative'
  | 'causativePassive'
  | 'conditional'
  | 'imperative';

type TargetForm = 'random-all' | 'random-basic' | ConjugationFormKey;

const FORM_COLUMNS: { key: ConjugationFormKey; label: string; shortLabel: string; tier: 'basic' | 'advanced' }[] = [
  { key: 'masu', label: 'Thể 〜ます', shortLabel: 'ます', tier: 'basic' },
  { key: 'te', label: 'Thể 〜て', shortLabel: '〜て', tier: 'basic' },
  { key: 'ta', label: 'Thể 〜た', shortLabel: '〜た', tier: 'basic' },
  { key: 'nai', label: 'Thể 〜ない', shortLabel: '〜ない', tier: 'basic' },
  { key: 'potential', label: 'Khả năng', shortLabel: 'Khả năng', tier: 'advanced' },
  { key: 'volitional', label: 'Ý chí', shortLabel: 'Ý chí', tier: 'advanced' },
  { key: 'passive', label: 'Bị động', shortLabel: 'Bị động', tier: 'advanced' },
  { key: 'causative', label: 'Sai khiến', shortLabel: 'Sai khiến', tier: 'advanced' },
  { key: 'causativePassive', label: 'Sai khiến bị động', shortLabel: 'SK bị động', tier: 'advanced' },
  { key: 'conditional', label: 'Điều kiện 〜ば', shortLabel: '〜ば', tier: 'advanced' },
  { key: 'imperative', label: 'Mệnh lệnh', shortLabel: 'Mệnh lệnh', tier: 'advanced' },
];

const FORM_LABEL_MAP: Record<ConjugationFormKey, string> = FORM_COLUMNS.reduce(
  (acc, col) => ({ ...acc, [col.key]: col.label }),
  {} as Record<ConjugationFormKey, string>
);

const GROUP_STYLES: Record<VerbGroup, { label: string; textClass: string; rowTint: string }> = {
  III: {
    label: 'III',
    textClass: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800',
    rowTint: 'bg-amber-50/25 dark:bg-amber-950/20',
  },
  II: {
    label: 'II',
    textClass: 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800',
    rowTint: '',
  },
  I: {
    label: 'I',
    textClass: 'text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700',
    rowTint: '',
  },
};

const SUBGROUP_LABELS: Record<VerbSubgroup, string> = {
  'u-tsu-ru': '〜う / 〜つ / 〜る',
  'mu-bu-nu': '〜む / 〜ぶ / 〜ぬ',
  'ku-gu': '〜く / 〜ぐ',
  su: '〜す',
};

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function toSpeakableJapanese(text: string): string {
  return text.split('/')[0].trim();
}

function generateConjugationOptions(
  verb: VerbConjugationItem,
  formKey: ConjugationFormKey,
  pool: VerbConjugationItem[]
): string[] {
  const correct = verb[formKey];
  const candidates = new Set<string>();
  const dict = verb.dict;
  const isSuruCompound = dict.endsWith('する');
  const stem = isSuruCompound ? dict.slice(0, -2) : dict.slice(0, -1);
  const lastChar = dict.slice(-1);

  // Pull other forms of the SAME verb as natural confusion traps (especially potential vs passive vs causative)
  const sameVerbOtherForms: ConjugationFormKey[] = [
    'masu',
    'te',
    'ta',
    'nai',
    'potential',
    'volitional',
    'passive',
    'causative',
    'causativePassive',
    'conditional',
    'imperative',
  ];
  for (const fk of sameVerbOtherForms) {
    if (fk !== formKey && verb[fk] !== correct) {
      candidates.add(verb[fk]);
    }
  }

  if (isSuruCompound) {
    candidates.add(stem + 'します');
    candidates.add(stem + 'して');
    candidates.add(stem + 'した');
    candidates.add(stem + 'しない');
    candidates.add(stem + 'できる');
    candidates.add(stem + 'しよう');
    candidates.add(stem + 'される');
    candidates.add(stem + 'させる');
    candidates.add(stem + 'させられる');
    candidates.add(stem + 'すれば');
    candidates.add(stem + 'しろ');
    candidates.add(stem + 'すれ');
    candidates.add(stem + 'さられる');
  } else if (dict === 'くる') {
    candidates.add('きます');
    candidates.add('きて');
    candidates.add('きた');
    candidates.add('こない');
    candidates.add('きない');
    candidates.add('くない');
    candidates.add('こられる');
    candidates.add('こよう');
    candidates.add('きよう');
    candidates.add('こさせる');
    candidates.add('こさせられる');
    candidates.add('くれば');
    candidates.add('これば');
    candidates.add('こい');
    candidates.add('きろ');
  } else {
    const iRowMap: Record<string, string> = {
      う: 'い', く: 'き', ぐ: 'ぎ', す: 'し', つ: 'ち', ぬ: 'に', ぶ: 'び', む: 'み', る: 'り',
    };
    const eRowMap: Record<string, string> = {
      う: 'え', く: 'け', ぐ: 'げ', す: 'せ', つ: 'て', ぬ: 'ね', ぶ: 'べ', む: 'め', る: 'れ',
    };
    const aRowMap: Record<string, string> = {
      う: 'わ', く: 'か', ぐ: 'が', す: 'さ', つ: 'た', ぬ: 'な', ぶ: 'ば', む: 'ま', る: 'ら',
    };
    const oRowMap: Record<string, string> = {
      う: 'お', く: 'こ', ぐ: 'ご', す: 'そ', つ: 'と', ぬ: 'の', ぶ: 'ぼ', む: 'も', る: 'ろ',
    };

    const iChar = iRowMap[lastChar] || '';
    const eChar = eRowMap[lastChar] || '';
    const aChar = aRowMap[lastChar] || '';
    const oChar = oRowMap[lastChar] || '';

    if (formKey === 'masu') {
      candidates.add(stem + 'ます');
      candidates.add(stem + 'ります');
      if (iChar) candidates.add(stem + iChar + 'ます');
      if (eChar) candidates.add(stem + eChar + 'ます');
    } else if (formKey === 'te' || formKey === 'ta') {
      const s = formKey === 'te' ? 'て' : 'た';
      const d = formKey === 'te' ? 'で' : 'だ';
      candidates.add(stem + s);
      candidates.add(stem + 'っ' + s);
      candidates.add(stem + 'ん' + d);
      candidates.add(stem + 'い' + s);
      candidates.add(stem + 'い' + d);
      candidates.add(stem + 'し' + s);
      if (iChar) candidates.add(stem + iChar + s);
    } else if (formKey === 'nai') {
      candidates.add(stem + 'ない');
      if (aChar) candidates.add(stem + aChar + 'ない');
      if (iChar) candidates.add(stem + iChar + 'ない');
      if (oChar) candidates.add(stem + oChar + 'ない');
    } else if (formKey === 'potential') {
      if (eChar) candidates.add(stem + eChar + 'る');
      candidates.add(stem + 'られる');
      candidates.add(stem + 'れる');
      if (aChar) candidates.add(stem + aChar + 'れる');
    } else if (formKey === 'volitional') {
      candidates.add(stem + 'よう');
      if (oChar) candidates.add(stem + oChar + 'う');
      if (aChar) candidates.add(stem + aChar + 'う');
      candidates.add(stem + 'ろう');
    } else if (formKey === 'passive') {
      candidates.add(stem + 'られる');
      if (aChar) candidates.add(stem + aChar + 'れる');
      if (eChar) candidates.add(stem + eChar + 'る');
      candidates.add(stem + 'させる');
    } else if (formKey === 'causative') {
      candidates.add(stem + 'させる');
      if (aChar) candidates.add(stem + aChar + 'せる');
      candidates.add(stem + 'られる');
      if (aChar) candidates.add(stem + aChar + 'れる');
    } else if (formKey === 'causativePassive') {
      candidates.add(stem + 'させられる');
      if (aChar) candidates.add(stem + aChar + 'せられる');
      if (aChar) candidates.add(stem + aChar + 'される');
      candidates.add(stem + 'られる');
    } else if (formKey === 'conditional') {
      candidates.add(stem + 'れば');
      if (eChar) candidates.add(stem + eChar + 'ば');
      if (aChar) candidates.add(stem + aChar + 'ば');
      candidates.add(dict + 'ば');
    } else if (formKey === 'imperative') {
      candidates.add(stem + 'ろ');
      if (eChar) candidates.add(stem + eChar);
      if (iChar) candidates.add(stem + iChar);
      candidates.add(stem + 'れ');
    }
  }

  // Keep only candidates of comparable style/pattern (avoid obviously trivial mismatches when possible)
  candidates.delete(correct);
  const distractors: string[] = [];

  for (const c of candidates) {
    if (c && c !== correct && !c.includes('undefined') && c.length >= 2) {
      distractors.push(c);
    }
    if (distractors.length >= 6) break;
  }

  const fallbackVerbs = shuffleArray(pool.filter((v) => v[formKey] !== correct));
  for (const fv of fallbackVerbs) {
    if (distractors.length >= 6) break;
    if (!distractors.includes(fv[formKey])) {
      distractors.push(fv[formKey]);
    }
  }

  const chosen = shuffleArray(distractors).slice(0, 3);
  return shuffleArray([correct, ...chosen]);
}

interface PracticeQuestion {
  verb: VerbConjugationItem;
  targetForm: ConjugationFormKey;
  options: string[];
}

export const VerbConjugationView: React.FC = () => {
  const [subMode, setSubMode] = useState<SubMode>('table');
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('all');
  const [subgroupFilter, setSubgroupFilter] = useState<SubgroupFilter>('all');
  const [columnTier, setColumnTier] = useState<ColumnTier>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [hideConjugations, setHideConjugations] = useState(false);
  const [revealedCells, setRevealedCells] = useState<Set<string>>(new Set());
  const [showRules, setShowRules] = useState(false);
  const [handbookTab, setHandbookTab] = useState<HandbookTab>('rules');
  const [activeRuleFilter, setActiveRuleFilter] = useState<'all' | number>('all');
  const [activeAudioKey, setActiveAudioKey] = useState<string | null>(null);

  // Practice State
  const [practiceGroup, setPracticeGroup] = useState<'all' | VerbGroup>('all');
  const [practiceForm, setPracticeForm] = useState<TargetForm>('random-all');
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [stats, setStats] = useState({ total: 0, correct: 0, streak: 0, bestStreak: 0 });

  const counts = useMemo(() => {
    const g1 = VERB_CONJUGATIONS.filter((v) => v.group === 'I');
    return {
      all: VERB_CONJUGATIONS.length,
      III: VERB_CONJUGATIONS.filter((v) => v.group === 'III').length,
      II: VERB_CONJUGATIONS.filter((v) => v.group === 'II').length,
      I: g1.length,
      keigo: KEIGO_VERBS.length,
      subgroups: {
        'u-tsu-ru': g1.filter((v) => v.subgroup === 'u-tsu-ru').length,
        'mu-bu-nu': g1.filter((v) => v.subgroup === 'mu-bu-nu').length,
        'ku-gu': g1.filter((v) => v.subgroup === 'ku-gu').length,
        su: g1.filter((v) => v.subgroup === 'su').length,
      },
    };
  }, []);

  const visibleFormColumns = useMemo(() => {
    if (columnTier === 'all') return FORM_COLUMNS;
    return FORM_COLUMNS.filter((c) => c.tier === columnTier);
  }, [columnTier]);

  const filteredVerbs = useMemo(() => {
    if (groupFilter === 'keigo') return [];
    return VERB_CONJUGATIONS.filter((item) => {
      if (groupFilter !== 'all' && item.group !== groupFilter) return false;
      if (groupFilter === 'I' && subgroupFilter !== 'all' && item.subgroup !== subgroupFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return (
          item.dict.toLowerCase().includes(q) ||
          (item.hanViet || '').toLowerCase().includes(q) ||
          item.meaning.toLowerCase().includes(q) ||
          item.masu.toLowerCase().includes(q) ||
          item.te.toLowerCase().includes(q) ||
          item.ta.toLowerCase().includes(q) ||
          item.nai.toLowerCase().includes(q) ||
          item.potential.toLowerCase().includes(q) ||
          item.volitional.toLowerCase().includes(q) ||
          item.passive.toLowerCase().includes(q) ||
          item.causative.toLowerCase().includes(q) ||
          item.causativePassive.toLowerCase().includes(q) ||
          item.conditional.toLowerCase().includes(q) ||
          item.imperative.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [groupFilter, subgroupFilter, searchQuery]);

  const filteredKeigo = useMemo(() => {
    if (groupFilter !== 'keigo') return [];
    const q = searchQuery.toLowerCase().trim();
    if (!q) return KEIGO_VERBS;
    return KEIGO_VERBS.filter(
      (item) =>
        item.verb.toLowerCase().includes(q) ||
        item.keigoType.toLowerCase().includes(q) ||
        item.equivalent.toLowerCase().includes(q) ||
        item.masu.toLowerCase().includes(q) ||
        item.te.toLowerCase().includes(q) ||
        item.ta.toLowerCase().includes(q) ||
        item.nai.toLowerCase().includes(q) ||
        item.conditional.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q)
    );
  }, [groupFilter, searchQuery]);

  const practicePool = useMemo(() => {
    return practiceGroup === 'all'
      ? VERB_CONJUGATIONS
      : VERB_CONJUGATIONS.filter((v) => v.group === practiceGroup);
  }, [practiceGroup]);

  const buildQuestion = useCallback(
    (pool: VerbConjugationItem[], target: TargetForm): PracticeQuestion => {
      const sourcePool = pool.length > 0 ? pool : VERB_CONJUGATIONS;
      const verb = sourcePool[Math.floor(Math.random() * sourcePool.length)];
      const basicKeys: ConjugationFormKey[] = ['masu', 'te', 'ta', 'nai'];
      const allKeys: ConjugationFormKey[] = FORM_COLUMNS.map((c) => c.key);

      let chosenForm: ConjugationFormKey;
      if (target === 'random-all') {
        chosenForm = allKeys[Math.floor(Math.random() * allKeys.length)];
      } else if (target === 'random-basic') {
        chosenForm = basicKeys[Math.floor(Math.random() * basicKeys.length)];
      } else {
        chosenForm = target;
      }

      const options = generateConjugationOptions(verb, chosenForm, VERB_CONJUGATIONS);
      return { verb, targetForm: chosenForm, options };
    },
    []
  );

  const [question, setQuestion] = useState<PracticeQuestion>(() =>
    buildQuestion(VERB_CONJUGATIONS, 'random-all')
  );

  const handlePlayAudio = (text: string, cellKey: string) => {
    speakJapanese(toSpeakableJapanese(text), 0.88);
    setActiveAudioKey(cellKey);
    setTimeout(() => {
      setActiveAudioKey((prev) => (prev === cellKey ? null : prev));
    }, 800);
  };

  const handleToggleHideMode = () => {
    setHideConjugations((prev) => !prev);
    setRevealedCells(new Set());
  };

  const handleCellClick = (cellKey: string, text: string, isConjugatedColumn: boolean) => {
    if (hideConjugations && isConjugatedColumn && !revealedCells.has(cellKey)) {
      setRevealedCells((prev) => {
        const next = new Set(prev);
        next.add(cellKey);
        return next;
      });
    }
    handlePlayAudio(text, cellKey);
  };

  const handleSelectGroup = (g: GroupFilter) => {
    setGroupFilter(g);
    if (g !== 'I') {
      setSubgroupFilter('all');
    }
  };

  const handleStartNewQuestion = (
    nextGroup: 'all' | VerbGroup = practiceGroup,
    nextForm: TargetForm = practiceForm
  ) => {
    const pool =
      nextGroup === 'all'
        ? VERB_CONJUGATIONS
        : VERB_CONJUGATIONS.filter((v) => v.group === nextGroup);
    setSelectedOption(null);
    setQuestion(buildQuestion(pool, nextForm));
  };

  const handleSelectAnswer = (opt: string) => {
    if (selectedOption !== null) return;
    setSelectedOption(opt);
    const isCorrect = opt === question.verb[question.targetForm];
    speakJapanese(toSpeakableJapanese(question.verb[question.targetForm]), 0.9);
    setStats((prev) => {
      const nextStreak = isCorrect ? prev.streak + 1 : 0;
      return {
        total: prev.total + 1,
        correct: prev.correct + (isCorrect ? 1 : 0),
        streak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
      };
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-5 pb-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 dark:from-rose-700 dark:via-rose-800 dark:to-amber-700 rounded-2xl p-4 sm:p-6 text-white shadow-sm relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-rose-100 flex flex-wrap items-center gap-2">
              <span>Từ nền tảng đến cao cấp</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{counts.all} động từ (12 thể)</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{counts.keigo} kính ngữ đặc biệt</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Cẩm Nang Chia Động Từ Tiếng Nhật
            </h2>
            <p className="text-xs sm:text-sm text-rose-50 max-w-2xl">
              Đầy đủ 12 thể chia từ sơ cấp đến cao cấp (〜ます, 〜て, 〜た, 〜ない, Khả năng, Ý chí, Bị động, Sai khiến, Sai khiến bị động, Điều kiện 〜ば, Mệnh lệnh) kèm Hán Việt và bảng Kính ngữ Keigo.
            </p>
          </div>

          {/* Sub-mode switcher */}
          <div className="flex items-center gap-1 p-1 bg-black/15 backdrop-blur-sm rounded-xl self-start md:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setSubMode('table')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                subMode === 'table'
                  ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-300 shadow-xs'
                  : 'text-white/90 hover:text-white hover:bg-white/10'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Bảng tra cứu</span>
            </button>
            <button
              type="button"
              onClick={() => setSubMode('practice')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                subMode === 'practice'
                  ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-300 shadow-xs'
                  : 'text-white/90 hover:text-white hover:bg-white/10'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Luyện chia thể</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================= TABLE VIEW ================= */}
      {subMode === 'table' ? (
        <div className="space-y-4">
          {/* Controls & Quick Handbook Toggle */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-3 sm:p-4 space-y-3 transition-colors">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Group Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1 p-1 bg-gray-100 dark:bg-slate-800 rounded-xl w-full lg:w-auto">
                {(
                  [
                    { key: 'all', label: `Tất cả (${counts.all})` },
                    { key: 'III', label: `Nhóm III (${counts.III})` },
                    { key: 'II', label: `Nhóm II (${counts.II})` },
                    { key: 'I', label: `Nhóm I (${counts.I})` },
                    { key: 'keigo', label: `Kính ngữ Keigo (${counts.keigo})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => handleSelectGroup(tab.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums ${
                      groupFilter === tab.key
                        ? 'bg-white dark:bg-slate-700 text-rose-700 dark:text-rose-300 shadow-2xs'
                        : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Right Utility Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowRules((prev) => !prev)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    showRules
                      ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-200'
                      : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Cẩm nang chia 12 thể</span>
                  {showRules ? (
                    <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleToggleHideMode}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    hideConjugations
                      ? 'bg-rose-600 border-rose-600 text-white shadow-2xs'
                      : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700'
                  }`}
                >
                  {hideConjugations ? (
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>
                    {hideConjugations ? 'Đang che đáp án (Chạm để mở)' : 'Che cột chia để tự ôn'}
                  </span>
                </button>
              </div>
            </div>

            {/* Nhóm I Subgroup Tabs + Column Tier Switcher */}
            {groupFilter !== 'keigo' && (
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-gray-100 dark:border-slate-800">
                {groupFilter === 'I' ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-gray-500 dark:text-slate-400 mr-1">Đuôi Nhóm I:</span>
                    <button
                      type="button"
                      onClick={() => setSubgroupFilter('all')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer tabular-nums ${
                        subgroupFilter === 'all'
                          ? 'bg-rose-600 border-rose-600 text-white'
                          : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      Tất cả ({counts.I})
                    </button>
                    {(Object.keys(SUBGROUP_LABELS) as VerbSubgroup[]).map((sg) => (
                      <button
                        key={sg}
                        type="button"
                        onClick={() => setSubgroupFilter(sg)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold font-japanese border transition-colors cursor-pointer tabular-nums ${
                          subgroupFilter === sg
                            ? 'bg-rose-600 border-rose-600 text-white'
                            : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        {SUBGROUP_LABELS[sg]} ({counts.subgroups[sg]})
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-gray-500 dark:text-slate-400 font-medium">
                    Hiển thị cột chia thể:
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1 p-1 bg-gray-100 dark:bg-slate-800 rounded-xl w-full sm:w-auto max-w-full">
                  {(
                    [
                      { key: 'all', label: 'Đầy đủ 12 thể' },
                      { key: 'basic', label: 'Cơ bản (ます・て・た・ない)' },
                      { key: 'advanced', label: 'Trung / Cao cấp (7 thể)' },
                    ] as const
                  ).map((tier) => (
                    <button
                      key={tier.key}
                      type="button"
                      onClick={() => setColumnTier(tier.key)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                        columnTier === tier.key
                          ? 'bg-white dark:bg-slate-700 text-rose-700 dark:text-rose-300 shadow-2xs'
                          : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      {tier.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  groupFilter === 'keigo'
                    ? 'Tìm kính ngữ (いらっしゃる, いただく), động từ gốc, hoặc ghi chú...'
                    : 'Tìm động từ (食べる, 食べれば, 買わされる), Hán Việt, hoặc nghĩa tiếng Việt...'
                }
                className="w-full pl-9 pr-9 py-2 text-xs sm:text-sm bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-rose-500 focus:bg-white dark:focus:bg-slate-800 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 text-xs font-bold px-1 cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Collapsible Comprehensive Handbook */}
            {showRules && (
              <div className="pt-3 border-t border-gray-100 dark:border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-gray-900 dark:text-slate-100">
                      Cẩm Nang Chia 12 Thể Động Từ Tiếng Nhật
                    </h3>
                    <p className="text-[11px] sm:text-xs text-gray-500 dark:text-slate-400">
                      Hệ thống quy tắc – cách chia – ngoại lệ – ví dụ và phương pháp luyện tập
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1 p-1 bg-gray-100 dark:bg-slate-800 rounded-xl w-full sm:w-auto">
                    {(
                      [
                        { key: 'groups', label: 'I. 3 Nhóm' },
                        { key: 'rules', label: 'II. 12 Thể' },
                        { key: 'summary', label: 'III–IV. Tóm tắt & Ngoại lệ' },
                        { key: 'confusing', label: 'V–VI. Phân biệt & Luyện' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() => setHandbookTab(t.key)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                          handbookTab === t.key
                            ? 'bg-white dark:bg-slate-700 text-rose-700 dark:text-rose-300 shadow-2xs'
                            : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* TAB I: 3 NHÓM ĐỘNG TỪ */}
                {handbookTab === 'groups' && (
                  <div className="space-y-3 text-xs">
                    <p className="text-gray-600 dark:text-slate-400 leading-relaxed">
                      Trước khi học chia 12 thể, phải xác định đúng nhóm động từ. Chia sai nhóm thì các thể phía sau đều sai.
                    </p>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                      {/* Nhóm I */}
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
                        <div>
                          <div className="font-black text-slate-900 dark:text-slate-100">
                            1. Động từ Nhóm I — <span className="font-japanese">五段動詞（ごだんどうし）</span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                            Âm cuối thuộc hàng <strong>う</strong> (う・つ・る・む・ぶ・ぬ・く・ぐ・す). Khi chia, âm cuối thay đổi theo 5 hàng{' '}
                            <strong className="font-japanese">あ・い・う・え・お</strong>.
                          </p>
                        </div>
                        <div className="text-[11px] text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 rounded-lg p-2 border border-slate-200/80 dark:border-slate-700 font-japanese leading-relaxed">
                          書く（かく）viết · 聞く（きく）nghe · 話す（はなす）nói · 待つ（まつ）đợi · 飲む（のむ）uống · 遊ぶ（あそぶ）chơi · 帰る（かえる）về · 買う（かう）mua
                        </div>
                        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                          <table className="w-full text-[11px] text-left border-collapse">
                            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                              <tr>
                                <th className="px-2.5 py-1.5">Hàng</th>
                                <th className="px-2.5 py-1.5">Biến đổi (書く)</th>
                                <th className="px-2.5 py-1.5">Dùng cho</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                              {GODAN_VOWEL_SHIFT.map((r) => (
                                <tr key={r.row}>
                                  <td className="px-2.5 py-1 font-japanese font-bold text-rose-700 dark:text-rose-400">{r.row}</td>
                                  <td className="px-2.5 py-1 font-japanese font-bold text-gray-900 dark:text-slate-100">{r.form}</td>
                                  <td className="px-2.5 py-1 text-gray-600 dark:text-slate-400">{r.note}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Nhóm II */}
                      <div className="p-3.5 rounded-xl bg-rose-50/60 dark:bg-rose-950/35 border border-rose-200/80 dark:border-rose-900/60 space-y-2.5">
                        <div>
                          <div className="font-black text-rose-900 dark:text-rose-200">
                            2. Động từ Nhóm II — <span className="font-japanese">一段動詞（いちだんどうし）</span>
                          </div>
                          <p className="text-rose-900/90 dark:text-rose-200/90 mt-1 leading-relaxed">
                            Thường kết thúc bằng <strong>いる</strong> hoặc <strong>える</strong>, chỉ cần <strong>bỏ る</strong> để ghép đuôi:
                          </p>
                        </div>
                        <div className="bg-white/80 dark:bg-slate-900/80 rounded-lg p-2.5 border border-rose-100 dark:border-rose-900/50 space-y-1">
                          <div className="font-japanese font-bold text-rose-800 dark:text-rose-300">
                            食べる → 食べ + phần đuôi cần thiết
                          </div>
                          <p className="text-[11px] text-rose-900/85 dark:text-rose-200/80 font-japanese leading-relaxed">
                            食べる（たべる）ăn · 見る（みる）xem · 起きる（おきる）thức dậy · 寝る（ねる）ngủ · 借りる（かりる）mượn · 教える（おしえる）dạy
                          </p>
                        </div>
                        <div className="p-2.5 rounded-lg bg-amber-50/90 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-900/60 text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed">
                          <strong>Cảnh báo:</strong> Một số từ tận cùng いる・える vẫn là <strong>Nhóm I</strong> (帰る, 入る, 走る, 切る, 知る, 要る, 減る, 滑る...). Không thấy いる/える là mặc định xếp Nhóm II!
                        </div>
                      </div>

                      {/* Nhóm III */}
                      <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200/80 dark:border-amber-900/60 space-y-2.5">
                        <div>
                          <div className="font-black text-amber-900 dark:text-amber-200">
                            3. Động từ Nhóm III — <span className="font-japanese">不規則動詞（ふきそくどうし）</span>
                          </div>
                          <p className="text-amber-900/90 dark:text-amber-200/90 mt-1 leading-relaxed">
                            Có 2 động từ bất quy tắc gốc phải nhớ riêng:
                          </p>
                        </div>
                        <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-white dark:bg-slate-900 overflow-hidden">
                          <table className="w-full text-xs text-left border-collapse">
                            <thead className="bg-amber-100/70 dark:bg-amber-950/70 text-amber-950 dark:text-amber-200 font-bold">
                              <tr>
                                <th className="px-3 py-1.5">Từ điển</th>
                                <th className="px-3 py-1.5">Nghĩa</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-amber-100 dark:divide-slate-800">
                              <tr>
                                <td className="px-3 py-1.5 font-japanese font-bold text-gray-900 dark:text-slate-100">する</td>
                                <td className="px-3 py-1.5 text-gray-700 dark:text-slate-300">làm</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-1.5 font-japanese font-bold text-gray-900 dark:text-slate-100">来る（くる）</td>
                                <td className="px-3 py-1.5 text-gray-700 dark:text-slate-300">đến</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                        <div className="bg-white/80 dark:bg-slate-900/80 rounded-lg p-2.5 border border-amber-200/70 dark:border-amber-900/50 text-[11px] text-amber-950 dark:text-amber-200 space-y-1">
                          <div className="font-bold">Danh động từ ghép với する chia giống する:</div>
                          <div className="font-japanese">
                            勉強する → 勉強します / 運動する → 運動します / 掃除する → 掃除します
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB II: QUY TẮC CHIA 12 THỂ */}
                {handbookTab === 'rules' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setActiveRuleFilter('all')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                          activeRuleFilter === 'all'
                            ? 'bg-rose-600 border-rose-600 text-white'
                            : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        Tất cả 12 thể
                      </button>
                      {TWELVE_FORM_RULES.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setActiveRuleFilter(r.num)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                            activeRuleFilter === r.num
                              ? 'bg-rose-600 border-rose-600 text-white'
                              : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                          }`}
                        >
                          {r.num}. {r.title.replace('Thể ', '')}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
                      {TWELVE_FORM_RULES.filter(
                        (r) => activeRuleFilter === 'all' || r.num === activeRuleFilter
                      ).map((rule) => (
                        <div
                          key={rule.id}
                          className="p-3.5 rounded-xl bg-gray-50/80 dark:bg-slate-800/70 border border-gray-200/80 dark:border-slate-700 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2 border-b border-gray-200/70 dark:border-slate-700 pb-2">
                            <div>
                              <div className="font-black text-gray-900 dark:text-slate-100 text-xs sm:text-sm">
                                <span className="text-rose-600 dark:text-rose-400 mr-1">{rule.num}.</span>
                                {rule.title}{' '}
                                <span className="font-japanese font-bold text-gray-500 dark:text-slate-400 text-xs">
                                  — {rule.japaneseName}
                                </span>
                              </div>
                              <p className="text-[11px] text-gray-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                                {rule.usage}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-1.5 text-[11px] sm:text-xs">
                            <div className="bg-white dark:bg-slate-900 rounded-lg p-2 border border-gray-200/70 dark:border-slate-700">
                              <span className="font-bold text-slate-800 dark:text-slate-200">Nhóm I:</span>{' '}
                              <span className="text-gray-700 dark:text-slate-300">{rule.group1Rule}</span>
                              <div className="font-japanese text-gray-900 dark:text-slate-100 font-semibold mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                                {rule.group1Examples.map((ex) => (
                                  <span key={ex}>{ex}</span>
                                ))}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              <div className="bg-white dark:bg-slate-900 rounded-lg p-2 border border-gray-200/70 dark:border-slate-700">
                                <span className="font-bold text-rose-800 dark:text-rose-300">Nhóm II:</span>{' '}
                                <span className="text-gray-700 dark:text-slate-300">{rule.group2Rule}</span>
                                <div className="font-japanese text-gray-900 dark:text-slate-100 font-semibold mt-0.5">
                                  {rule.group2Examples.join(' / ')}
                                </div>
                              </div>
                              <div className="bg-white dark:bg-slate-900 rounded-lg p-2 border border-gray-200/70 dark:border-slate-700">
                                <span className="font-bold text-amber-800 dark:text-amber-300">Nhóm III:</span>
                                <div className="font-japanese text-gray-900 dark:text-slate-100 font-semibold mt-0.5">
                                  {rule.group3Examples.join(' / ')}
                                </div>
                              </div>
                            </div>
                          </div>

                          {rule.extraTable && (
                            <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                              <table className="w-full text-[11px] text-left border-collapse">
                                <thead className="bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 font-bold">
                                  <tr>
                                    {rule.extraTable.headers.map((h) => (
                                      <th key={h} className="px-2.5 py-1.5 whitespace-nowrap">
                                        {h}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                                  {rule.extraTable.rows.map((row, idx) => (
                                    <tr key={idx}>
                                      {row.map((cell, cIdx) => (
                                        <td
                                          key={cIdx}
                                          className="px-2.5 py-1 font-japanese text-gray-800 dark:text-slate-200 whitespace-nowrap"
                                        >
                                          {cell}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}

                          {rule.exceptionNote && (
                            <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-900/60 text-[11px] font-semibold text-amber-900 dark:text-amber-200">
                              {rule.exceptionNote}
                            </div>
                          )}

                          {rule.exampleSentence && (
                            <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-rose-100 dark:border-slate-700 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="font-japanese font-bold text-gray-900 dark:text-slate-100">
                                  {rule.exampleSentence.jp}
                                </div>
                                <div className="text-[11px] text-rose-700 dark:text-rose-400">
                                  {rule.exampleSentence.vi}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => speakJapanese(toSpeakableJapanese(rule.exampleSentence!.jp), 0.9)}
                                className="p-1.5 rounded-lg text-gray-400 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 shrink-0 cursor-pointer"
                                title="Nghe ví dụ"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}

                          {rule.structures && rule.structures.length > 0 && (
                            <div className="text-[11px] text-gray-700 dark:text-slate-300 space-y-0.5">
                              <span className="font-bold text-gray-800 dark:text-slate-200">Cấu trúc hay gặp:</span>
                              <ul className="list-disc list-inside space-y-0.5">
                                {rule.structures.map((st) => (
                                  <li key={st}>{st}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {rule.tip && (
                            <div className="p-2 rounded-lg bg-rose-50/70 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/50 text-[11px] text-rose-900 dark:text-rose-200 leading-relaxed">
                              <strong>Lưu ý:</strong> {rule.tip}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB III & IV: BẢNG TỔNG HỢP NHANH & NGOẠI LỆ */}
                {handbookTab === 'summary' && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-2">
                      <h4 className="font-black text-gray-900 dark:text-slate-100 text-xs sm:text-sm">
                        III. Bảng tổng hợp nhanh 12 thể — Ví dụ: <span className="font-japanese text-rose-700 dark:text-rose-400">書く（かく）</span>
                      </h4>
                      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                        <table className="w-full text-xs text-left border-collapse">
                          <thead className="bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-slate-300 font-bold border-b border-gray-200 dark:border-slate-700">
                            <tr>
                              <th className="px-3 py-2">Thể</th>
                              <th className="px-3 py-2">Dạng chia</th>
                              <th className="px-3 py-2 text-right">Nghe</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                            {KAKU_12_SUMMARY.map((row) => (
                              <tr key={row.num} className="hover:bg-rose-50/30 dark:hover:bg-rose-950/30">
                                <td className="px-3 py-1.5 font-semibold text-gray-700 dark:text-slate-300">
                                  {row.num}. {row.form}
                                </td>
                                <td className="px-3 py-1.5 font-japanese font-bold text-gray-900 dark:text-slate-100">
                                  {row.value}
                                </td>
                                <td className="px-3 py-1.5 text-right">
                                  <button
                                    type="button"
                                    onClick={() => speakJapanese(row.value, 0.88)}
                                    className="p-1 rounded-md text-gray-400 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                                    title={`Nghe ${row.value}`}
                                  >
                                    <Volume2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-black text-gray-900 dark:text-slate-100 text-xs sm:text-sm">
                        IV. Những ngoại lệ phải thuộc lòng
                      </h4>
                      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                        <table className="w-full text-xs text-left border-collapse">
                          <thead className="bg-amber-50 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 font-bold border-b border-amber-200 dark:border-amber-900/60">
                            <tr>
                              <th className="px-3 py-2">Động từ</th>
                              <th className="px-3 py-2">Quy tắc đúng</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                            {MUST_KNOW_EXCEPTIONS.map((item) => (
                              <tr key={item.verb} className="hover:bg-amber-50/30 dark:hover:bg-amber-950/30">
                                <td className="px-3 py-1.5 font-japanese font-bold text-rose-700 dark:text-rose-400 whitespace-nowrap">
                                  {item.verb}
                                </td>
                                <td className="px-3 py-1.5 font-japanese font-semibold text-gray-900 dark:text-slate-100">
                                  {item.rule}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/35 border border-rose-200/80 dark:border-rose-900/60 space-y-1.5">
                        <div className="font-bold text-rose-900 dark:text-rose-200">
                          Đặc biệt: Đuôi いる・える nhưng vẫn thuộc Nhóm I
                        </div>
                        <div className="flex flex-wrap gap-1.5 font-japanese font-bold text-gray-900 dark:text-slate-100">
                          {GROUP1_IRU_ERU_EXCEPTIONS.map((w) => (
                            <span
                              key={w}
                              className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 text-xs"
                            >
                              {w}
                            </span>
                          ))}
                        </div>
                        <p className="text-[11px] text-rose-800 dark:text-rose-300">
                          Không được thấy đuôi いる・える là mặc định xếp vào Nhóm II.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB V & VI: PHÂN BIỆT NHANH & PHƯƠNG PHÁP LUYỆN */}
                {handbookTab === 'confusing' && (
                  <div className="space-y-4 text-xs">
                    <div className="space-y-2">
                      <h4 className="font-black text-gray-900 dark:text-slate-100 text-xs sm:text-sm">
                        V. Cách phân biệt nhanh các thể dễ nhầm
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {CONFUSING_FORMS_GUIDE.map((block) => (
                          <div
                            key={block.title}
                            className="p-3 rounded-xl bg-gray-50 dark:bg-slate-800/70 border border-gray-200/80 dark:border-slate-700 space-y-2"
                          >
                            <div className="font-bold text-gray-900 dark:text-slate-100">{block.title}</div>
                            <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                              <table className="w-full text-xs text-left border-collapse">
                                <thead className="bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 font-bold">
                                  <tr>
                                    {block.headers.map((h) => (
                                      <th key={h} className="px-2.5 py-1.5">
                                        {h}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                                  {block.rows.map((r, rIdx) => (
                                    <tr key={rIdx}>
                                      {r.map((c, cIdx) => (
                                        <td key={cIdx} className="px-2.5 py-1 font-japanese font-bold text-gray-900 dark:text-slate-100">
                                          {c}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                            <p className="text-[11px] text-rose-800 dark:text-rose-300 leading-relaxed">{block.note}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200/80 dark:border-amber-900/60 space-y-2">
                      <h4 className="font-black text-amber-950 dark:text-amber-200 text-xs sm:text-sm">
                        VI. Phương pháp luyện chia động từ hiệu quả
                      </h4>
                      <p className="text-amber-900 dark:text-amber-200/90 leading-relaxed">
                        Không nên học thuộc từng động từ một cách rời rạc. Hãy học theo nhóm và luyện chuyển đổi liên tục theo chuỗi 12 thể:
                      </p>
                      <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/60 font-japanese font-bold text-gray-900 dark:text-slate-100 leading-relaxed flex items-center justify-between gap-2">
                        <span>{DRILL_CHAIN_EXAMPLES[0]}</span>
                        <button
                          type="button"
                          onClick={() => speakJapanese(DRILL_CHAIN_EXAMPLES[0].replace(/→/g, '、'), 0.85)}
                          className="p-1.5 rounded-lg text-gray-400 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 shrink-0 cursor-pointer"
                          title="Nghe chuỗi chia 書く"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-amber-950 dark:text-amber-200">
                        <span className="font-semibold">Sau đó thay bằng các động từ chuẩn:</span>
                        {DRILL_PRACTICE_VERBS.map((v) => (
                          <span
                            key={v}
                            className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/60 font-japanese font-bold"
                          >
                            {v}
                          </span>
                        ))}
                      </div>
                      <p className="text-[11px] text-amber-900/90 dark:text-amber-200/80 leading-relaxed pt-1 border-t border-amber-200/70 dark:border-amber-900/50">
                        <strong>Mở rộng trong bảng 12 thể &amp; Kính ngữ:</strong> Bảng tra cứu phía dưới có thêm cột <strong>Sai khiến bị động</strong> (〜させられる) và tab <strong>Kính ngữ Keigo</strong> (<span className="font-japanese">尊敬語・謙譲語</span>) để luyện toàn diện từ N5 lên N3–N2.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Results Count Bar */}
          <div className="flex items-center justify-between px-1 text-xs text-gray-500 dark:text-slate-400 font-medium">
            <span className="tabular-nums">
              {groupFilter === 'keigo' ? (
                <>
                  Hiển thị <strong className="text-gray-900 dark:text-slate-100">{filteredKeigo.length}</strong> /{' '}
                  {counts.keigo} động từ kính ngữ đặc biệt
                </>
              ) : (
                <>
                  Hiển thị <strong className="text-gray-900 dark:text-slate-100">{filteredVerbs.length}</strong> /{' '}
                  {counts.all} động từ
                </>
              )}
            </span>
            <span className="hidden sm:inline">
              Nhấn vào bất kỳ ô tiếng Nhật nào để nghe phát âm (kéo ngang bảng để xem đủ 12 thể)
            </span>
          </div>

          {/* Table Render: Keigo vs Standard Verbs */}
          {groupFilter === 'keigo' ? (
            filteredKeigo.length > 0 ? (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/90 dark:border-slate-800 shadow-xs overflow-hidden transition-colors">
                <div className="overflow-x-auto max-h-[70vh]">
                  <table className="w-full text-left border-collapse min-w-[980px]">
                    <thead className="sticky top-0 z-20 bg-gray-900 dark:bg-slate-950 text-white text-xs font-bold tracking-wide">
                      <tr>
                        <th className="py-3 px-3.5 sticky left-0 z-30 bg-gray-900 dark:bg-slate-950 border-r border-gray-800">
                          Động từ đặc biệt
                        </th>
                        <th className="py-3 px-3 border-r border-gray-800">Loại</th>
                        <th className="py-3 px-3 border-r border-gray-800">Nghĩa tương đương</th>
                        <th className="py-3 px-3 border-r border-gray-800">Thể 〜ます</th>
                        <th className="py-3 px-3 border-r border-gray-800">Thể 〜て</th>
                        <th className="py-3 px-3 border-r border-gray-800">Thể 〜た</th>
                        <th className="py-3 px-3 border-r border-gray-800">Thể 〜ない</th>
                        <th className="py-3 px-3 border-r border-gray-800">Điều kiện 〜ば</th>
                        <th className="py-3 px-3.5">Ghi chú sử dụng</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-800 text-xs sm:text-sm">
                      {filteredKeigo.map((item) => {
                        const isHonorific = item.keigoType === 'Tôn kính';
                        const keigoForms = [
                          { key: 'masu', value: item.masu },
                          { key: 'te', value: item.te },
                          { key: 'ta', value: item.ta },
                          { key: 'nai', value: item.nai },
                          { key: 'conditional', value: item.conditional },
                        ];

                        return (
                          <tr key={item.id} className="hover:bg-rose-50/35 dark:hover:bg-rose-950/25 transition-colors">
                            <td className="py-2.5 px-3.5 sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-gray-100 dark:border-slate-800 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.05)] sm:shadow-none">
                              <button
                                type="button"
                                onClick={() => handlePlayAudio(item.verb, `${item.id}-root`)}
                                className={`group flex items-center gap-1.5 font-japanese font-bold text-gray-900 dark:text-slate-100 hover:text-rose-700 dark:hover:text-rose-400 transition-colors cursor-pointer whitespace-nowrap ${
                                  activeAudioKey === `${item.id}-root` ? 'text-rose-600 dark:text-rose-400' : ''
                                }`}
                              >
                                <span>{item.verb}</span>
                                <Volume2
                                  className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                                    activeAudioKey === `${item.id}-root`
                                      ? 'opacity-100 text-rose-600 dark:text-rose-400'
                                      : 'opacity-0 group-hover:opacity-70 text-gray-400 dark:text-slate-500'
                                  }`}
                                />
                              </button>
                            </td>

                            <td className="py-2.5 px-3 border-r border-gray-100 dark:border-slate-800 whitespace-nowrap">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                                  isHonorific
                                    ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                                    : 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
                                }`}
                              >
                                {item.keigoType}
                              </span>
                            </td>

                            <td className="py-2.5 px-3 font-japanese font-semibold text-gray-700 dark:text-slate-300 border-r border-gray-100 dark:border-slate-800 whitespace-nowrap">
                              {item.equivalent}
                            </td>

                            {keigoForms.map((f) => {
                              const cellKey = `${item.id}-${f.key}`;
                              const isMasked = hideConjugations && !revealedCells.has(cellKey);
                              const isPlaying = activeAudioKey === cellKey;
                              return (
                                <td key={f.key} className="py-2 px-2.5 border-r border-gray-100 dark:border-slate-800">
                                  <button
                                    type="button"
                                    onClick={() => handleCellClick(cellKey, f.value, true)}
                                    className={`group w-full text-left flex items-center justify-between gap-1.5 px-2 py-1 rounded-lg font-japanese transition-all cursor-pointer whitespace-nowrap ${
                                      isMasked
                                        ? 'bg-gray-100 dark:bg-slate-800 text-transparent hover:bg-rose-50 dark:hover:bg-rose-950/50 select-none'
                                        : isPlaying
                                        ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-bold'
                                        : 'text-gray-800 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-rose-700 dark:hover:text-rose-400 font-medium'
                                    }`}
                                  >
                                    <span className={isMasked ? 'blur-[5px] select-none' : ''}>
                                      {f.value}
                                    </span>
                                    {isMasked ? (
                                      <span className="text-[10px] font-sans font-bold text-gray-400 dark:text-slate-500 shrink-0">
                                        Mở
                                      </span>
                                    ) : (
                                      <Volume2
                                        className={`w-3 h-3 shrink-0 transition-opacity ${
                                          isPlaying
                                            ? 'opacity-100 text-rose-600 dark:text-rose-400'
                                            : 'opacity-0 group-hover:opacity-60 text-gray-400 dark:text-slate-500'
                                        }`}
                                      />
                                    )}
                                  </button>
                                </td>
                              );
                            })}

                            <td className="py-2.5 px-3.5 text-xs text-gray-600 dark:text-slate-400 leading-relaxed min-w-[200px]">
                              {item.note}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-rose-200 dark:border-rose-900/60 p-10 text-center space-y-3">
                <p className="text-sm font-bold text-gray-800 dark:text-slate-200">
                  Không tìm thấy kính ngữ khớp với "{searchQuery}"
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-colors cursor-pointer"
                >
                  Xóa bộ lọc tìm kiếm
                </button>
              </div>
            )
          ) : filteredVerbs.length > 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/90 dark:border-slate-800 shadow-xs overflow-hidden transition-colors">
              <div className="overflow-x-auto max-h-[70vh]">
                <table className="w-full text-left border-collapse min-w-[820px]">
                  <thead className="sticky top-0 z-20 bg-gray-900 dark:bg-slate-950 text-white text-xs font-bold tracking-wide">
                    <tr>
                      <th className="py-3 px-2.5 text-center w-14 border-r border-gray-800">Nhóm</th>
                      <th className="py-3 px-3.5 sticky left-0 z-30 bg-gray-900 dark:bg-slate-950 border-r border-gray-800">
                        Động từ gốc
                      </th>
                      <th className="py-3 px-3 border-r border-gray-800 whitespace-nowrap">Hán Việt</th>
                      <th className="py-3 px-3.5 border-r border-gray-800 whitespace-nowrap">Nghĩa</th>
                      {visibleFormColumns.map((col) => (
                        <th
                          key={col.key}
                          className="py-3 px-3 border-r last:border-r-0 border-gray-800 whitespace-nowrap"
                        >
                          {col.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800 text-xs sm:text-sm">
                    {filteredVerbs.map((item) => {
                      const gStyle = GROUP_STYLES[item.group];

                      return (
                        <tr
                          key={item.id}
                          className={`hover:bg-rose-50/40 dark:hover:bg-rose-950/25 transition-colors ${gStyle.rowTint}`}
                        >
                          {/* Group */}
                          <td className="py-2.5 px-2.5 text-center border-r border-gray-100 dark:border-slate-800">
                            <span
                              className={`inline-block min-w-[28px] py-0.5 px-1.5 text-[11px] font-black rounded-md border tabular-nums ${gStyle.textClass}`}
                            >
                              {gStyle.label}
                            </span>
                          </td>

                          {/* Dictionary Form (Sticky on horizontal scroll) */}
                          <td className="py-2.5 px-3.5 sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-gray-100 dark:border-slate-800 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.05)] sm:shadow-none">
                            <button
                              type="button"
                              onClick={() => handlePlayAudio(item.dict, `${item.id}-dict`)}
                              className={`group flex items-center gap-1.5 font-japanese font-bold text-gray-900 dark:text-slate-100 hover:text-rose-700 dark:hover:text-rose-400 transition-colors cursor-pointer whitespace-nowrap ${
                                activeAudioKey === `${item.id}-dict` ? 'text-rose-600 dark:text-rose-400' : ''
                              }`}
                              title={`Nghe phát âm: ${item.dict}`}
                            >
                              <span>{item.dict}</span>
                              <Volume2
                                className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                                  activeAudioKey === `${item.id}-dict`
                                    ? 'opacity-100 text-rose-600 dark:text-rose-400'
                                    : 'opacity-0 group-hover:opacity-70 text-gray-400 dark:text-slate-500'
                                }`}
                              />
                            </button>
                          </td>

                          {/* Han Viet */}
                          <td className="py-2.5 px-3 text-xs font-bold text-amber-700 dark:text-amber-400 border-r border-gray-100 dark:border-slate-800 whitespace-nowrap">
                            {item.hanViet || <span className="text-gray-300 dark:text-slate-600 font-normal">—</span>}
                          </td>

                          {/* Meaning */}
                          <td className="py-2.5 px-3.5 text-gray-700 dark:text-slate-300 font-semibold border-r border-gray-100 dark:border-slate-800 whitespace-nowrap">
                            {item.meaning}
                          </td>

                          {/* Conjugated Columns */}
                          {visibleFormColumns.map((col) => {
                            const value = item[col.key];
                            const cellKey = `${item.id}-${col.key}`;
                            const isMasked = hideConjugations && !revealedCells.has(cellKey);
                            const isPlaying = activeAudioKey === cellKey;

                            return (
                              <td
                                key={col.key}
                                className="py-2 px-2.5 border-r last:border-r-0 border-gray-100 dark:border-slate-800"
                              >
                                <button
                                  type="button"
                                  onClick={() => handleCellClick(cellKey, value, true)}
                                  className={`group w-full text-left flex items-center justify-between gap-1.5 px-2 py-1 rounded-lg font-japanese transition-all cursor-pointer whitespace-nowrap ${
                                    isMasked
                                      ? 'bg-gray-100 dark:bg-slate-800 text-transparent hover:bg-rose-50 dark:hover:bg-rose-950/50 select-none'
                                      : isPlaying
                                      ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-bold'
                                      : 'text-gray-800 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-rose-700 dark:hover:text-rose-400 font-medium'
                                  }`}
                                  title={isMasked ? 'Chạm để xem & nghe đáp án' : `Nghe: ${value}`}
                                >
                                  <span className={isMasked ? 'blur-[5px] select-none' : ''}>
                                    {value}
                                  </span>
                                  {isMasked ? (
                                    <span className="text-[10px] font-sans font-bold text-gray-400 dark:text-slate-500 shrink-0">
                                      Mở
                                    </span>
                                  ) : (
                                    <Volume2
                                      className={`w-3 h-3 shrink-0 transition-opacity ${
                                        isPlaying
                                          ? 'opacity-100 text-rose-600 dark:text-rose-400'
                                          : 'opacity-0 group-hover:opacity-60 text-gray-400 dark:text-slate-500'
                                      }`}
                                    />
                                  )}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-rose-200 dark:border-rose-900/60 p-10 text-center space-y-3">
              <p className="text-sm font-bold text-gray-800 dark:text-slate-200">
                Không tìm thấy động từ khớp với "{searchQuery}"
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setGroupFilter('all');
                  setSubgroupFilter('all');
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-colors cursor-pointer"
              >
                Hiện lại toàn bộ {counts.all} động từ
              </button>
            </div>
          )}
        </div>
      ) : (
        /* ================= PRACTICE DRILL VIEW ================= */
        <div className="max-w-3xl mx-auto space-y-4">
          {/* Practice Controls & Stats */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs p-3.5 sm:p-4 space-y-3 transition-colors">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-gray-100 dark:border-slate-800">
              <div className="flex items-center gap-3 text-xs font-semibold text-gray-600 dark:text-slate-400 tabular-nums">
                <span>
                  Đúng: <strong className="text-emerald-600 dark:text-emerald-400">{stats.correct}</strong>/{stats.total}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Chuỗi đúng: <strong className="text-rose-600 dark:text-rose-400">{stats.streak}</strong>
                </span>
                {stats.bestStreak > 1 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      Kỷ lục: <strong className="text-amber-600 dark:text-amber-400">{stats.bestStreak}</strong>
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setStats({ total: 0, correct: 0, streak: 0, bestStreak: 0 });
                  handleStartNewQuestion();
                }}
                className="flex items-center gap-1 text-xs font-bold text-gray-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Làm mới điểm</span>
              </button>
            </div>

            {/* Scope & Form Selectors */}
            <div className="space-y-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-500 dark:text-slate-400 block">Phạm vi nhóm:</label>
                <div className="flex flex-wrap items-center gap-1 p-1 bg-gray-100 dark:bg-slate-800 rounded-xl">
                  {(['all', 'III', 'II', 'I'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        setPracticeGroup(g);
                        handleStartNewQuestion(g, practiceForm);
                      }}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                        practiceGroup === g
                          ? 'bg-white dark:bg-slate-700 text-rose-700 dark:text-rose-300 shadow-2xs'
                          : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      {g === 'all' ? 'Tất cả' : `Nhóm ${g}`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-500 dark:text-slate-400 block">Thể cần luyện:</label>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPracticeForm('random-all');
                      handleStartNewQuestion(practiceGroup, 'random-all');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      practiceForm === 'random-all'
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    Ngẫu nhiên (11 thể)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPracticeForm('random-basic');
                      handleStartNewQuestion(practiceGroup, 'random-basic');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      practiceForm === 'random-basic'
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    Ngẫu nhiên (4 thể cơ bản)
                  </button>
                  {FORM_COLUMNS.map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => {
                        setPracticeForm(f.key);
                        handleStartNewQuestion(practiceGroup, f.key);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                        practiceForm === f.key
                          ? 'bg-rose-600 border-rose-600 text-white'
                          : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {f.shortLabel}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-200/90 dark:border-slate-800 shadow-sm p-5 sm:p-7 space-y-6 transition-colors">
            <div className="text-center space-y-2.5">
              <div className="text-xs font-semibold text-gray-500 dark:text-slate-400 flex flex-wrap items-center justify-center gap-2">
                <span>Nhóm {question.verb.group}</span>
                {question.verb.hanViet && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-amber-700 dark:text-amber-400">{question.verb.hanViet}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{practicePool.length} động từ trong bộ</span>
              </div>

              <div className="flex items-center justify-center gap-2.5 pt-1">
                <span className="text-3xl sm:text-4xl font-black font-japanese text-gray-900 dark:text-slate-100">
                  {question.verb.dict}
                </span>
                <button
                  type="button"
                  onClick={() => speakJapanese(question.verb.dict, 0.88)}
                  className="p-2 rounded-xl bg-gray-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-gray-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                  title="Nghe thể từ điển"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              <div className="text-sm sm:text-base font-bold text-gray-600 dark:text-slate-300">
                {question.verb.meaning}
              </div>

              <div className="pt-2">
                <span className="inline-block px-3.5 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs sm:text-sm font-bold">
                  Chuyển sang {FORM_LABEL_MAP[question.targetForm]}:
                </span>
              </div>
            </div>

            {/* 4 Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {question.options.map((option, idx) => {
                const isSelected = selectedOption === option;
                const isCorrectAnswer = option === question.verb[question.targetForm];
                const hasAnswered = selectedOption !== null;

                let btnClass =
                  'bg-gray-50/80 dark:bg-slate-800/80 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-slate-100 hover:border-rose-300 dark:hover:border-rose-600 hover:bg-rose-50/40 dark:hover:bg-rose-950/30';
                if (hasAnswered) {
                  if (isCorrectAnswer) {
                    btnClass = 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold';
                  } else if (isSelected) {
                    btnClass = 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200';
                  } else {
                    btnClass = 'bg-gray-50/50 dark:bg-slate-800/40 border-gray-200/70 dark:border-slate-700/60 text-gray-400 dark:text-slate-500';
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={hasAnswered}
                    onClick={() => handleSelectAnswer(option)}
                    className={`flex items-center justify-between px-4 py-3.5 rounded-2xl border-2 text-base sm:text-lg font-japanese font-bold transition-all cursor-pointer disabled:cursor-default text-left ${btnClass}`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="text-xs font-sans font-bold text-gray-400 dark:text-slate-500 w-5 text-left shrink-0">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span>{option}</span>
                    </span>
                    {hasAnswered && isCorrectAnswer && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    )}
                    {hasAnswered && isSelected && !isCorrectAnswer && (
                      <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Feedback & Full 11-Form Conjugation Review */}
            {selectedOption !== null && (
              <div className="pt-4 border-t border-gray-100 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs sm:text-sm font-bold">
                    {selectedOption === question.verb[question.targetForm] ? (
                      <span className="text-emerald-700 dark:text-emerald-400">
                        Chính xác! {question.verb.dict} → {question.verb[question.targetForm]}
                      </span>
                    ) : (
                      <span className="text-rose-700 dark:text-rose-400">
                        Chưa đúng — Đáp án đúng là{' '}
                        <strong className="font-japanese text-base">
                          {question.verb[question.targetForm]}
                        </strong>
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleStartNewQuestion()}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Câu tiếp theo</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Full Conjugation Summary of This Verb */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 pt-1">
                  {FORM_COLUMNS.map((col) => (
                    <button
                      key={col.key}
                      type="button"
                      onClick={() =>
                        speakJapanese(toSpeakableJapanese(question.verb[col.key]), 0.88)
                      }
                      className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        col.key === question.targetForm
                          ? 'bg-rose-50/80 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800'
                          : 'bg-gray-50 dark:bg-slate-800/80 border-gray-200/80 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 block">
                        {col.label}
                      </span>
                      <span className="text-xs sm:text-sm font-bold font-japanese text-gray-900 dark:text-slate-100 mt-0.5 block">
                        {question.verb[col.key]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
