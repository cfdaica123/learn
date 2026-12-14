import React from 'react';
import { MotionSceneId } from '../data/verbActionData';

interface VerbActionSceneProps {
  scene: MotionSceneId;
  sceneCue: string;
  isPlaying: boolean;
  speed: 'normal' | 'slow';
  replayKey?: number;
  compact?: boolean;
  className?: string;
}

type PersonMood =
  | 'happy'
  | 'focused'
  | 'sad'
  | 'surprised'
  | 'sleepy'
  | 'laugh'
  | 'effort'
  | 'neutral';

interface PersonProps {
  x?: number;
  y?: number;
  scale?: number;
  shirt?: string;
  hair?: string;
  mood?: PersonMood;
  facing?: 'front' | 'right' | 'left';
  pose?: 'stand' | 'wave' | 'pointUp' | 'chin' | 'reachRight' | 'sit';
}

/**
 * Reusable textbook-style human character (head, expressive eyes/mouth, hair, torso, arms).
 */
const ChibiPerson: React.FC<PersonProps> = ({
  x = 150,
  y = 95,
  scale = 1,
  shirt = '#3B82F6',
  hair = '#1E293B',
  mood = 'happy',
  facing = 'front',
  pose = 'stand',
}) => {
  const flip = facing === 'left' ? -1 : 1;

  const renderEyes = () => {
    if (mood === 'sleepy') {
      return (
        <>
          <path d="M-9 -2 Q-5 2 -1 -2" fill="none" stroke="#0F172A" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M1 -2 Q5 2 9 -2" fill="none" stroke="#0F172A" strokeWidth="2.1" strokeLinecap="round" />
        </>
      );
    }
    if (mood === 'laugh') {
      return (
        <>
          <path d="M-9 -1 Q-5 -6 -1 -1" fill="none" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M1 -1 Q5 -6 9 -1" fill="none" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    }
    if (mood === 'sad') {
      return (
        <>
          <line x1="-10" y1="-6" x2="-3" y2="-4" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="10" y1="-6" x2="3" y2="-4" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="-6" cy="-1" r="2.2" fill="#0F172A" />
          <circle cx="6" cy="-1" r="2.2" fill="#0F172A" />
        </>
      );
    }
    if (mood === 'effort') {
      return (
        <>
          <path d="M-9 -4 L-3 -1 L-9 2" fill="none" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 -4 L3 -1 L9 2" fill="none" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    }
    if (facing !== 'front') {
      return (
        <>
          <circle cx="4" cy="-2" r="2.4" fill="#0F172A" />
          <circle cx="11" cy="-2" r="2.4" fill="#0F172A" />
        </>
      );
    }
    return (
      <>
        <circle cx="-6.5" cy="-2" r="2.4" fill="#0F172A" />
        <circle cx="6.5" cy="-2" r="2.4" fill="#0F172A" />
        <circle cx="-7.3" cy="-2.8" r="0.8" fill="#FFFFFF" />
        <circle cx="5.7" cy="-2.8" r="0.8" fill="#FFFFFF" />
      </>
    );
  };

  const renderMouth = () => {
    const mx = facing === 'front' ? 0 : 7;
    switch (mood) {
      case 'laugh':
        return (
          <path
            d={`M${mx - 6} 5 Q${mx} 14 ${mx + 6} 5 Z`}
            fill="#F43F5E"
            stroke="#9F1239"
            strokeWidth="1.5"
          />
        );
      case 'happy':
        return (
          <path
            d={`M${mx - 5} 6 Q${mx} 11 ${mx + 5} 6`}
            fill="none"
            stroke="#9F1239"
            strokeWidth="2"
            strokeLinecap="round"
          />
        );
      case 'surprised':
        return <ellipse cx={mx} cy="8" rx="3.4" ry="4.2" fill="#F43F5E" stroke="#9F1239" strokeWidth="1.4" />;
      case 'sad':
        return (
          <path
            d={`M${mx - 4.5} 10 Q${mx} 5 ${mx + 4.5} 10`}
            fill="none"
            stroke="#0F172A"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        );
      case 'sleepy':
        return <ellipse cx={mx} cy="8" rx="2.5" ry="2.2" fill="#FB7185" />;
      case 'effort':
        return (
          <path
            d={`M${mx - 5} 8 L${mx + 5} 8`}
            stroke="#0F172A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        );
      default:
        return (
          <path
            d={`M${mx - 4} 7 L${mx + 4} 7`}
            stroke="#334155"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        );
    }
  };

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * flip}, ${scale})`}>
      {/* Torso */}
      <path
        d="M-15 17 Q-15 11 -7 11 L7 11 Q15 11 15 17 L17 42 L-17 42 Z"
        fill={shirt}
        stroke="#1E293B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Collar */}
      <path d="M-6 11 L0 16 L6 11" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />

      {/* Arms by pose */}
      {pose === 'stand' && (
        <>
          <path d="M-15 16 L-22 33" stroke={shirt} strokeWidth="7" strokeLinecap="round" />
          <circle cx="-22" cy="35" r="4" fill="#FDE68A" stroke="#1E293B" strokeWidth="1.6" />
          <path d="M15 16 L22 33" stroke={shirt} strokeWidth="7" strokeLinecap="round" />
          <circle cx="22" cy="35" r="4" fill="#FDE68A" stroke="#1E293B" strokeWidth="1.6" />
        </>
      )}
      {pose === 'wave' && (
        <>
          <path d="M-15 16 L-22 33" stroke={shirt} strokeWidth="7" strokeLinecap="round" />
          <circle cx="-22" cy="35" r="4" fill="#FDE68A" stroke="#1E293B" strokeWidth="1.6" />
          <path d="M14 16 L27 -2" stroke={shirt} strokeWidth="7" strokeLinecap="round" />
          <circle cx="28" cy="-4" r="4.5" fill="#FDE68A" stroke="#1E293B" strokeWidth="1.6" />
        </>
      )}
      {pose === 'pointUp' && (
        <>
          <path d="M-15 16 L-22 33" stroke={shirt} strokeWidth="7" strokeLinecap="round" />
          <circle cx="-22" cy="35" r="4" fill="#FDE68A" stroke="#1E293B" strokeWidth="1.6" />
          <path d="M14 15 L22 -10" stroke={shirt} strokeWidth="7" strokeLinecap="round" />
          <circle cx="22" cy="-13" r="4.2" fill="#FDE68A" stroke="#1E293B" strokeWidth="1.6" />
        </>
      )}
      {pose === 'chin' && (
        <>
          <path d="M-15 16 L-20 34" stroke={shirt} strokeWidth="7" strokeLinecap="round" />
          <circle cx="-20" cy="35" r="4" fill="#FDE68A" stroke="#1E293B" strokeWidth="1.6" />
          <path d="M14 17 L18 28 L6 14" fill="none" stroke={shirt} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="6" cy="13" r="4.2" fill="#FDE68A" stroke="#1E293B" strokeWidth="1.6" />
        </>
      )}
      {pose === 'reachRight' && (
        <>
          <path d="M14 16 L30 22" stroke={shirt} strokeWidth="7" strokeLinecap="round" />
          <circle cx="32" cy="22" r="4.3" fill="#FDE68A" stroke="#1E293B" strokeWidth="1.6" />
        </>
      )}

      {/* Legs (unless sitting behind desk/bed) */}
      {pose !== 'sit' && (
        <>
          <rect x="-11" y="42" width="8" height="16" rx="3" fill="#334155" stroke="#1E293B" strokeWidth="1.6" />
          <rect x="3" y="42" width="8" height="16" rx="3" fill="#334155" stroke="#1E293B" strokeWidth="1.6" />
          <ellipse cx="-7" cy="59" rx="5.5" ry="3" fill="#0F172A" />
          <ellipse cx="7" cy="59" rx="5.5" ry="3" fill="#0F172A" />
        </>
      )}

      {/* Head */}
      <circle cx="0" cy="-4" r="18" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2.1" />
      {/* Hair crown */}
      <path
        d="M-18 -6 Q-18 -24 0 -24 Q18 -24 18 -6 Q12 -14 0 -13 Q-12 -14 -18 -6 Z"
        fill={hair}
        stroke="#1E293B"
        strokeWidth="1.6"
      />
      {/* Rosy cheeks */}
      {mood !== 'sad' && (
        <>
          <ellipse cx="-10" cy="4" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="10" cy="4" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.65" />
        </>
      )}
      {renderEyes()}
      {renderMouth()}
    </g>
  );
};

/**
 * Simple clear comic hand + sleeve for close-up hand verbs (write, wipe, pick, putIn, etc.)
 */
const ChibiHand: React.FC<{ x: number; y: number; rotate?: number; sleeve?: string }> = ({
  x,
  y,
  rotate = 0,
  sleeve = '#3B82F6',
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotate})`}>
    <rect x="6" y="-8" width="24" height="16" rx="5" fill={sleeve} stroke="#1E293B" strokeWidth="2" />
    <ellipse cx="0" cy="0" rx="10" ry="8" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2" />
    <ellipse cx="-9" cy="-3" rx="5" ry="3" fill="#FEF3C7" stroke="#1E293B" strokeWidth="1.6" />
    <ellipse cx="-9" cy="3" rx="5" ry="3" fill="#FEF3C7" stroke="#1E293B" strokeWidth="1.6" />
  </g>
);

export const VerbActionScene: React.FC<VerbActionSceneProps> = ({
  scene,
  sceneCue,
  isPlaying,
  speed,
  replayKey = 0,
  compact = false,
  className = '',
}) => {
  const duration = speed === 'slow' ? '3.8s' : '2.2s';
  const styleVars = {
    '--action-dur': duration,
    '--action-play': isPlaying ? 'running' : 'paused',
  } as React.CSSProperties;

  const renderArtwork = () => {
    switch (scene) {
      /* ==================== DAILY ROUTINE & FOOD ==================== */
      case 'eat':
        return (
          <g>
            <ChibiPerson x={112} y={76} scale={0.95} shirt="#F43F5E" mood="happy" pose="sit" />
            {/* Table */}
            <rect x="44" y="118" width="212" height="10" rx="4" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
            {/* Steaming Rice Bowl */}
            <path d="M150 98 Q150 118 175 118 L195 118 Q220 118 220 98 Z" fill="#FB7185" stroke="#9F1239" strokeWidth="2" />
            <ellipse cx="185" cy="98" rx="35" ry="7" fill="#FFFFFF" stroke="#9F1239" strokeWidth="1.8" />
            <path d="M160 97 Q185 81 210 97" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.5" />
            {/* Animated chopsticks lifting food toward person */}
            <g className="action-anim action-bob">
              <line x1="154" y1="84" x2="210" y2="62" stroke="#92400E" strokeWidth="3.2" strokeLinecap="round" />
              <line x1="156" y1="91" x2="214" y2="72" stroke="#B45309" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="152" cy="87" r="6.5" fill="#FBBF24" stroke="#92400E" strokeWidth="1.6" />
            </g>
            <path d="M178 72 Q173 61 180 51" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" className="action-anim action-float-up" />
            <path d="M198 70 Q204 59 197 49" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" className="action-anim action-float-up" />
          </g>
        );

      case 'drink':
        return (
          <g>
            <ChibiPerson x={118} y={82} scale={1} shirt="#0EA5E9" mood="happy" facing="right" pose="sit" />
            <rect x="48" y="124" width="204" height="10" rx="4" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.8" />
            {/* Animated tilting glass */}
            <g className="action-anim action-tilt-drink">
              <rect x="158" y="82" width="32" height="40" rx="5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.4" />
              <rect x="161" y="96" width="26" height="23" rx="3" fill="#38BDF8" />
              <path d="M190 92 Q201 92 201 102 Q201 112 190 112" fill="none" stroke="#0284C7" strokeWidth="2.5" />
            </g>
            <circle cx="144" cy="76" r="3" fill="#0EA5E9" className="action-anim action-pulse-glow" />
          </g>
        );

      case 'bite':
        return (
          <g>
            <ChibiPerson x={115} y={84} scale={1} shirt="#F97316" mood="happy" facing="right" pose="sit" />
            {/* Crunchy red apple moving to mouth */}
            <g className="action-anim action-bob">
              <circle cx="174" cy="88" r="20" fill="#EF4444" stroke="#991B1B" strokeWidth="2.2" />
              {/* White bite cutout */}
              <circle cx="157" cy="87" r="9" className="fill-[#FFFDF9] dark:fill-slate-800" />
              <path d="M174 68 Q177 58 183 56" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
              <ellipse cx="182" cy="61" rx="7" ry="4" fill="#22C55E" />
            </g>
            <text x="198" y="68" className="fill-rose-600 dark:fill-rose-400 font-bold text-[12px]">ガブリ!</text>
          </g>
        );

      case 'grillFood':
        return (
          <g>
            {/* Grill Pan / Charcoal stove */}
            <rect x="68" y="106" width="164" height="32" rx="8" fill="#334155" stroke="#0F172A" strokeWidth="2.2" />
            <line x1="78" y1="106" x2="222" y2="106" stroke="#94A3B8" strokeWidth="3.5" strokeDasharray="8 5" />
            {/* Glowing coals */}
            <g className="action-anim action-pulse-glow">
              <circle cx="105" cy="124" r="9" fill="#F97316" />
              <circle cx="150" cy="124" r="10" fill="#EF4444" />
              <circle cx="195" cy="124" r="9" fill="#F97316" />
            </g>
            {/* Grilled Fish / Yakitori */}
            <g className="action-anim action-bob">
              <ellipse cx="150" cy="95" rx="44" ry="13" fill="#FDBA74" stroke="#9A3412" strokeWidth="2.2" />
              <path d="M194 95 L208 86 L208 104 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
              <line x1="125" y1="88" x2="132" y2="102" stroke="#7C2D12" strokeWidth="2" />
              <line x1="145" y1="86" x2="152" y2="103" stroke="#7C2D12" strokeWidth="2" />
              <line x1="165" y1="88" x2="172" y2="102" stroke="#7C2D12" strokeWidth="2" />
            </g>
            {/* Sizzle aroma */}
            <path d="M122 72 Q117 60 124 48" fill="none" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" className="action-anim action-float-up" />
            <path d="M174 72 Q180 60 172 48" fill="none" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" className="action-anim action-float-up" />
          </g>
        );

      case 'boil':
        return (
          <g>
            {/* Stove flame */}
            <rect x="85" y="132" width="130" height="8" rx="3" fill="#475569" />
            <g className="action-anim action-pulse-glow">
              <path d="M115 130 Q125 112 135 130 Z" fill="#38BDF8" />
              <path d="M140 130 Q150 108 160 130 Z" fill="#0EA5E9" />
              <path d="M165 130 Q175 112 185 130 Z" fill="#38BDF8" />
            </g>
            {/* Pot */}
            <rect x="96" y="76" width="108" height="44" rx="8" fill="#E2E8F0" stroke="#475569" strokeWidth="2.2" />
            <rect x="82" y="84" width="14" height="8" rx="3" fill="#64748B" />
            <rect x="204" y="84" width="14" height="8" rx="3" fill="#64748B" />
            {/* Lid rattling */}
            <g className="action-anim action-shake">
              <path d="M92 76 Q150 56 208 76 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
              <circle cx="150" cy="60" r="6" fill="#EF4444" stroke="#991B1B" strokeWidth="1.8" />
            </g>
            {/* Bubbles & steam */}
            <g className="action-anim action-float-up">
              <circle cx="122" cy="52" r="5" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
              <circle cx="178" cy="48" r="6" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
              <path d="M150 48 Q144 36 152 24" fill="none" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          </g>
        );

      case 'wake':
        return (
          <g>
            {/* Rising sun */}
            <g className="action-anim action-pulse-glow">
              <circle cx="240" cy="46" r="18" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
              <line x1="240" y1="18" x2="240" y2="24" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="264" y1="46" x2="270" y2="46" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="210" y1="46" x2="216" y2="46" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
            </g>
            {/* Bed */}
            <rect x="44" y="106" width="150" height="32" rx="6" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
            <rect x="44" y="88" width="10" height="54" rx="3" fill="#94A3B8" />
            <rect x="56" y="100" width="28" height="10" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.6" />
            {/* Person sitting up stretching happily */}
            <g className="action-anim action-bob">
              <ChibiPerson x={114} y={76} scale={0.9} shirt="#FB7185" mood="happy" pose="wave" />
            </g>
            {/* Blanket */}
            <path d="M96 104 L194 104 L194 134 L96 134 Z" fill="#93C5FD" stroke="#2563EB" strokeWidth="2" />
            {/* Alarm clock ringing */}
            <g transform="translate(226, 114)" className="action-anim action-shake">
              <circle cx="0" cy="0" r="14" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2" />
              <line x1="0" y1="0" x2="0" y2="-8" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
              <line x1="0" y1="0" x2="6" y2="3" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
              <text x="-16" y="-18" className="fill-rose-600 dark:fill-rose-400 font-black text-[10px]">ジリリ!</text>
            </g>
          </g>
        );

      case 'sleep':
        return (
          <g>
            {/* Crescent Moon & Stars */}
            <path d="M236 28 A14 14 0 1 0 250 48 A11 11 0 1 1 236 28 Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.5" />
            {/* Bed frame */}
            <rect x="44" y="108" width="212" height="30" rx="6" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
            <rect x="52" y="96" width="38" height="16" rx="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.8" />
            {/* Sleeping head on pillow */}
            <circle cx="76" cy="88" r="18" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2" />
            <path d="M58 88 Q58 70 76 70 Q94 70 94 88 Q84 79 70 81 Z" fill="#1E293B" />
            <path d="M67 89 Q71 93 75 89" fill="none" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
            <path d="M79 89 Q83 93 87 89" fill="none" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
            {/* Cozy blanket */}
            <path d="M94 94 Q175 86 248 104 L248 134 L94 134 Z" fill="#818CF8" stroke="#4338CA" strokeWidth="2" />
            {/* Floating Zzz */}
            <g className="action-anim action-float-up">
              <text x="108" y="64" className="fill-indigo-600 dark:fill-indigo-300 font-black text-[15px]">Z</text>
              <text x="124" y="52" className="fill-indigo-500 dark:fill-indigo-300 font-black text-[18px]">Z</text>
              <text x="142" y="40" className="fill-indigo-400 dark:fill-indigo-200 font-black text-[13px]">z</text>
            </g>
          </g>
        );

      case 'restBench':
        return (
          <g>
            {/* Park tree behind bench */}
            <rect x="224" y="72" width="14" height="68" fill="#92400E" />
            <circle cx="231" cy="54" r="32" fill="#86EFAC" stroke="#16A34A" strokeWidth="2" />
            {/* Park bench */}
            <rect x="64" y="96" width="142" height="10" rx="3" fill="#D97706" stroke="#78350F" strokeWidth="1.8" />
            <rect x="60" y="114" width="150" height="8" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="1.8" />
            <line x1="74" y1="122" x2="74" y2="140" stroke="#78350F" strokeWidth="4" />
            <line x1="196" y1="122" x2="196" y2="140" stroke="#78350F" strokeWidth="4" />
            {/* Relaxed person sitting comfortably */}
            <g className="action-anim action-bob">
              <ChibiPerson x={132} y={84} scale={0.92} shirt="#10B981" mood="sleepy" pose="sit" />
            </g>
            <g className="action-anim action-float-up">
              <rect x="164" y="40" width="54" height="24" rx="10" fill="#FFFFFF" stroke="#10B981" strokeWidth="1.8" />
              <text x="174" y="56" className="fill-emerald-700 font-bold text-[11px]">ふぅ〜</text>
            </g>
          </g>
        );

      case 'wash':
        return (
          <g>
            {/* Faucet */}
            <path d="M126 30 L165 30 Q180 30 180 46 L180 56" fill="none" stroke="#64748B" strokeWidth="10" strokeLinecap="round" />
            <rect x="148" y="20" width="24" height="7" rx="3" fill="#0284C7" />
            {/* Water stream */}
            <g className="action-anim action-drop-down">
              <line x1="176" y1="60" x2="176" y2="96" stroke="#38BDF8" strokeWidth="4" strokeDasharray="6 4" strokeLinecap="round" />
              <line x1="184" y1="62" x2="184" y2="96" stroke="#0EA5E9" strokeWidth="3.5" strokeDasharray="5 5" strokeLinecap="round" />
            </g>
            {/* Two hands washing with soap bubbles */}
            <g className="action-anim action-wipe">
              <ChibiHand x={156} y={108} rotate={-10} sleeve="#3B82F6" />
              <ChibiHand x={198} y={108} rotate={170} sleeve="#3B82F6" />
            </g>
            {/* Soap foam */}
            <g className="action-anim action-pulse-glow">
              <circle cx="166" cy="96" r="8" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="1.8" />
              <circle cx="180" cy="92" r="10" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="1.8" />
              <circle cx="192" cy="98" r="7" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="1.8" />
            </g>
          </g>
        );

      case 'brushTeeth':
        return (
          <g>
            {/* Smiling wide open teeth */}
            <rect x="78" y="58" width="104" height="58" rx="22" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2.5" />
            <rect x="92" y="72" width="76" height="30" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.8" />
            <line x1="111" y1="72" x2="111" y2="102" stroke="#CBD5E1" strokeWidth="1.5" />
            <line x1="130" y1="72" x2="130" y2="102" stroke="#CBD5E1" strokeWidth="1.5" />
            <line x1="149" y1="72" x2="149" y2="102" stroke="#CBD5E1" strokeWidth="1.5" />
            <line x1="92" y1="87" x2="168" y2="87" stroke="#CBD5E1" strokeWidth="1.5" />
            {/* Animated Toothbrush scrubbing */}
            <g className="action-anim action-wipe">
              <rect x="130" y="96" width="96" height="9" rx="4" fill="#0EA5E9" stroke="#0369A1" strokeWidth="1.8" />
              <rect x="130" y="83" width="32" height="13" rx="3" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.6" />
              <circle cx="122" cy="84" r="6" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.5" />
            </g>
            {/* Clean sparkle */}
            <g className="action-anim action-pulse-glow">
              <path d="M104 42 L107 50 L115 53 L107 56 L104 64 L101 56 L93 53 L101 50 Z" fill="#FACC15" />
              <path d="M198 54 L200 60 L206 62 L200 64 L198 70 L196 64 L190 62 L196 60 Z" fill="#38BDF8" />
            </g>
          </g>
        );

      case 'wear':
        return (
          <g>
            <ChibiPerson x={140} y={84} scale={1} shirt="#2563EB" mood="happy" pose="wave" />
            {/* Jacket sleeve/vest sliding on */}
            <g className="action-anim action-push-right">
              <path
                d="M114 94 L126 90 L132 100 L138 90 L150 94 L156 126 L108 126 Z"
                fill="#F59E0B"
                stroke="#B45309"
                strokeWidth="2"
                opacity="0.9"
              />
            </g>
            <path d="M74 98 L98 98" stroke="#10B981" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M91 92 L99 98 L91 104" fill="none" stroke="#10B981" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        );

      case 'slim':
        return (
          <g>
            {/* Person standing happily next to scale / down arrow */}
            <ChibiPerson x={115} y={82} scale={1} shirt="#10B981" mood="happy" pose="stand" />
            {/* Scale & downward trend */}
            <rect x="176" y="108" width="66" height="32" rx="8" fill="#F1F5F9" stroke="#475569" strokeWidth="2" />
            <rect x="192" y="114" width="34" height="16" rx="4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.4" />
            <text x="197" y="126" className="fill-emerald-600 font-black text-[11px]">-5kg</text>
            <g className="action-anim action-drop-down">
              <line x1="209" y1="42" x2="209" y2="86" stroke="#10B981" strokeWidth="5" strokeLinecap="round" />
              <path d="M198 75 L209 88 L220 75" fill="none" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        );

      case 'dry':
        return (
          <g>
            {/* Bright sun */}
            <circle cx="242" cy="40" r="18" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
            {/* Clothesline */}
            <line x1="36" y1="62" x2="264" y2="62" stroke="#64748B" strokeWidth="2.5" />
            {/* Fresh T-shirt swaying dry in wind */}
            <g className="action-anim action-wipe">
              <path d="M114 64 L132 64 L138 72 L144 64 L162 64 L178 82 L166 94 L158 88 L158 126 L118 126 L118 88 L110 94 L98 82 Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="2.2" />
            </g>
            {/* Breeze & dry sparkle */}
            <path d="M46 95 Q68 88 86 95" fill="none" stroke="#0EA5E9" strokeWidth="2.4" strokeLinecap="round" className="action-anim action-push-right" />
            <path d="M192 98 L195 106 L203 109 L195 112 L192 120 L189 112 L181 109 L189 106 Z" fill="#FACC15" className="action-anim action-pulse-glow" />
          </g>
        );

      case 'hairDryer':
        return (
          <g>
            <ChibiPerson x={110} y={88} scale={1} shirt="#EC4899" mood="happy" facing="right" pose="sit" />
            {/* Hairdryer */}
            <g transform="translate(192, 74)">
              <rect x="-24" y="-12" width="44" height="22" rx="9" fill="#F43F5E" stroke="#9F1239" strokeWidth="2" />
              <rect x="6" y="8" width="12" height="24" rx="4" fill="#FDA4AF" stroke="#9F1239" strokeWidth="2" />
            </g>
            {/* Warm air streams blowing toward hair */}
            <g className="action-anim action-pull-left">
              <line x1="142" y1="68" x2="164" y2="68" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
              <line x1="138" y1="76" x2="162" y2="76" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
              <line x1="142" y1="84" x2="164" y2="84" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
            </g>
          </g>
        );

      /* ==================== MOVEMENT & DIRECTION ==================== */
      case 'walk':
        return (
          <g>
            {/* Sidewalk ground */}
            <line x1="28" y1="144" x2="272" y2="144" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
            <line x1="56" y1="152" x2="244" y2="152" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="10 8" />
            {/* Walking person */}
            <g className="action-anim action-walk">
              <ChibiPerson x={135} y={82} scale={1} shirt="#10B981" mood="happy" facing="right" pose="stand" />
            </g>
          </g>
        );

      case 'run':
        return (
          <g>
            <line x1="28" y1="144" x2="272" y2="144" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
            {/* Speed wind lines */}
            <g className="action-anim action-push-right">
              <line x1="44" y1="68" x2="88" y2="68" stroke="#F97316" strokeWidth="3" strokeLinecap="round" />
              <line x1="34" y1="86" x2="82" y2="86" stroke="#FB923C" strokeWidth="3" strokeLinecap="round" />
              <line x1="52" y1="104" x2="86" y2="104" stroke="#FDBA74" strokeWidth="3" strokeLinecap="round" />
            </g>
            {/* Leaning forward sprinting character */}
            <g transform="rotate(14, 150, 95)" className="action-anim action-walk">
              <ChibiPerson x={150} y={82} scale={1} shirt="#EF4444" mood="effort" facing="right" pose="reachRight" />
            </g>
          </g>
        );

      case 'arrive':
        return (
          <g>
            <line x1="28" y1="144" x2="272" y2="144" stroke="#94A3B8" strokeWidth="3" />
            {/* Station Sign 駅 */}
            <rect x="206" y="48" width="54" height="32" rx="6" fill="#ECFDF5" stroke="#059669" strokeWidth="2.4" />
            <line x1="233" y1="80" x2="233" y2="144" stroke="#059669" strokeWidth="4" />
            <text x="223" y="70" className="fill-emerald-800 font-black text-[18px]">駅</text>
            {/* Person walking up to goal */}
            <g className="action-anim action-push-right">
              <ChibiPerson x={125} y={84} scale={0.95} shirt="#3B82F6" mood="happy" facing="right" pose="wave" />
            </g>
            <circle cx="233" cy="144" r="5" fill="#10B981" className="action-anim action-pulse-glow" />
          </g>
        );

      case 'drive':
        return (
          <g>
            {/* Car dashboard & windshield */}
            <rect x="48" y="34" width="204" height="106" rx="16" fill="#E0F2FE" stroke="#475569" strokeWidth="2.5" />
            {/* Road outside windshield */}
            <polygon points="120,86 180,86 226,118 74,118" fill="#64748B" />
            <line x1="150" y1="88" x2="150" y2="116" stroke="#FDE047" strokeWidth="3" strokeDasharray="5 4" />
            {/* Driver inside */}
            <ChibiPerson x={150} y={84} scale={0.85} shirt="#2563EB" mood="focused" pose="sit" />
            {/* Rotating steering wheel */}
            <g transform="translate(150, 120)" className="action-anim action-shake">
              <circle cx="0" cy="0" r="24" fill="none" stroke="#1E293B" strokeWidth="5.5" />
              <line x1="-22" y1="0" x2="22" y2="0" stroke="#1E293B" strokeWidth="4" />
              <line x1="0" y1="0" x2="0" y2="22" stroke="#1E293B" strokeWidth="4" />
            </g>
          </g>
        );

      case 'enterRoom':
        return (
          <g>
            {/* Open Doorway */}
            <rect x="176" y="36" width="66" height="106" rx="4" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.5" />
            <rect x="176" y="36" width="18" height="106" fill="#B45309" stroke="#78350F" strokeWidth="2" />
            {/* Person stepping IN */}
            <g className="action-anim action-push-right">
              <ChibiPerson x={118} y={84} scale={0.95} shirt="#10B981" mood="happy" facing="right" pose="stand" />
            </g>
            <path d="M52 54 L145 54" stroke="#059669" strokeWidth="4" strokeLinecap="round" />
            <path d="M134 46 L147 54 L134 62" fill="none" stroke="#059669" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <text x="196" y="54" className="fill-amber-900 font-black text-[11px]">IN</text>
          </g>
        );

      case 'exitDoor':
        return (
          <g>
            {/* Room Doorway on left */}
            <rect x="58" y="36" width="66" height="106" rx="4" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" />
            <rect x="58" y="36" width="16" height="106" fill="#64748B" />
            {/* Person walking OUT */}
            <g className="action-anim action-push-right">
              <ChibiPerson x={144} y={84} scale={0.95} shirt="#F97316" mood="happy" facing="right" pose="stand" />
            </g>
            <path d="M168 54 L250 54" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" />
            <path d="M238 46 L251 54 L238 62" fill="none" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <text x="82" y="54" className="fill-slate-700 font-black text-[11px]">OUT</text>
          </g>
        );

      case 'descend':
        return (
          <g>
            {/* Clear staircase going down left-to-right */}
            <path d="M52 58 L98 58 L98 84 L144 84 L144 110 L190 110 L190 136 L246 136" fill="none" stroke="#64748B" strokeWidth="4" strokeLinejoin="round" />
            <g className="action-anim action-drop-down">
              <ChibiPerson x={135} y={56} scale={0.78} shirt="#6366F1" mood="focused" facing="right" pose="stand" />
            </g>
            {/* Diagonal down arrow */}
            <line x1="176" y1="42" x2="230" y2="96" stroke="#E11D48" strokeWidth="4" strokeLinecap="round" />
            <path d="M214 96 L232 98 L230 80" fill="none" stroke="#E11D48" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case 'transfer':
        return (
          <g>
            {/* Train A (Blue) */}
            <rect x="34" y="64" width="76" height="48" rx="8" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.2" />
            <rect x="44" y="74" width="22" height="16" rx="3" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.5" />
            <rect x="74" y="74" width="22" height="16" rx="3" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.5" />
            <text x="58" y="106" className="fill-blue-800 font-black text-[11px]">A線</text>

            {/* Train B (Emerald) */}
            <rect x="190" y="64" width="76" height="48" rx="8" fill="#D1FAE5" stroke="#059669" strokeWidth="2.2" />
            <rect x="200" y="74" width="22" height="16" rx="3" fill="#FFFFFF" stroke="#059669" strokeWidth="1.5" />
            <rect x="230" y="74" width="22" height="16" rx="3" fill="#FFFFFF" stroke="#059669" strokeWidth="1.5" />
            <text x="214" y="106" className="fill-emerald-800 font-black text-[11px]">B線</text>

            {/* Person stepping from A to B */}
            <g className="action-anim action-push-right">
              <ChibiPerson x={135} y={96} scale={0.72} shirt="#F43F5E" mood="focused" facing="right" pose="stand" />
            </g>
            <path d="M118 46 Q150 28 182 46" fill="none" stroke="#E11D48" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M174 37 L184 47 L171 51" fill="none" stroke="#E11D48" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case 'stop':
        return (
          <g>
            {/* Red STOP octagon sign */}
            <polygon points="214,36 238,36 254,52 254,76 238,92 214,92 198,76 198,52" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
            <text x="207" y="70" className="fill-white font-black text-[14px]">STOP</text>
            <line x1="226" y1="92" x2="226" y2="144" stroke="#475569" strokeWidth="4" />
            {/* Person halting sharply with raised palm */}
            <ChibiPerson x={115} y={84} scale={1} shirt="#F59E0B" mood="surprised" facing="right" pose="reachRight" />
            <line x1="168" y1="54" x2="168" y2="144" stroke="#EF4444" strokeWidth="3" strokeDasharray="6 4" />
          </g>
        );

      case 'stand':
        return (
          <g>
            {/* Chair on left */}
            <rect x="66" y="108" width="44" height="8" rx="2" fill="#D97706" />
            <line x1="68" y1="74" x2="68" y2="144" stroke="#92400E" strokeWidth="4" />
            <line x1="106" y1="116" x2="106" y2="144" stroke="#92400E" strokeWidth="4" />
            {/* Standing up character */}
            <g className="action-anim action-bob">
              <ChibiPerson x={150} y={82} scale={1} shirt="#3B82F6" mood="happy" pose="stand" />
            </g>
            {/* Up arrow */}
            <line x1="216" y1="126" x2="216" y2="48" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M204 60 L216 46 L228 60" fill="none" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case 'slip':
        return (
          <g>
            <line x1="36" y1="142" x2="264" y2="142" stroke="#94A3B8" strokeWidth="3" />
            {/* Wet puddle / Banana peel */}
            <ellipse cx="144" cy="142" rx="34" ry="6" fill="#38BDF8" opacity="0.55" />
            <path d="M128 136 Q142 126 156 138 L142 140 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.6" />
            {/* Tilted slipping person */}
            <g transform="rotate(-28, 150, 96)" className="action-anim action-shake">
              <ChibiPerson x={150} y={82} scale={0.95} shirt="#EF4444" mood="surprised" pose="wave" />
            </g>
            <text x="195" y="54" className="fill-amber-600 dark:fill-amber-400 font-black text-[13px]">ツルッ!</text>
          </g>
        );

      case 'step':
        return (
          <g>
            {/* Pedal / floor mat */}
            <rect x="92" y="120" width="116" height="18" rx="6" fill="#CBD5E1" stroke="#475569" strokeWidth="2.2" />
            {/* Shoe / Foot pressing down firmly */}
            <g className="action-anim action-drop-down">
              <rect x="130" y="50" width="24" height="40" rx="4" fill="#334155" />
              <path d="M114 90 L166 90 Q186 90 186 108 L112 108 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.2" />
              <rect x="112" y="106" width="74" height="6" rx="2" fill="#FFFFFF" stroke="#991B1B" strokeWidth="1.5" />
            </g>
            <line x1="80" y1="74" x2="80" y2="108" stroke="#E11D48" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M72 98 L80 110 L88 98" fill="none" stroke="#E11D48" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );

      case 'swim':
        return (
          <g>
            {/* Swimmer horizontal stroke */}
            <g className="action-anim action-push-right">
              <ellipse cx="145" cy="96" rx="34" ry="12" fill="#3B82F6" stroke="#1E40AF" strokeWidth="2" />
              <circle cx="185" cy="90" r="14" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2" />
              <path d="M178 82 Q186 74 196 82" fill="#0EA5E9" stroke="#1E293B" strokeWidth="1.5" />
              <circle cx="192" cy="90" r="2.2" fill="#0F172A" />
              {/* Swimming arm stroke */}
              <path d="M148 92 Q166 64 194 78" fill="none" stroke="#FEF3C7" strokeWidth="8" strokeLinecap="round" />
            </g>
            {/* Pool waves */}
            <path d="M36 108 Q64 96 92 108 T148 108 T204 108 T260 108 L260 144 L36 144 Z" fill="#38BDF8" opacity="0.78" />
            <path d="M36 108 Q64 96 92 108 T148 108 T204 108 T260 108" fill="none" stroke="#0284C7" strokeWidth="3" />
          </g>
        );

      case 'fly':
        return (
          <g>
            {/* Fluffy clouds */}
            <path d="M52 126 Q42 110 62 104 Q72 88 94 98 Q112 96 114 114 Q126 118 116 126 Z" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="1.8" />
            <path d="M196 132 Q186 118 206 112 Q216 98 236 106 Q252 106 252 122 Q262 126 252 132 Z" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="1.8" />
            {/* Flying bird / airplane soaring diagonally */}
            <g className="action-anim action-float-up">
              <ellipse cx="148" cy="78" rx="22" ry="12" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
              <path d="M144 74 Q124 44 108 62 Q126 76 144 74 Z" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2" />
              <path d="M168 78 L180 74 L170 84 Z" fill="#F59E0B" />
              <circle cx="162" cy="76" r="2.2" fill="#0F172A" />
            </g>
          </g>
        );

      case 'gather':
        return (
          <g>
            <circle cx="150" cy="112" r="28" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" strokeDasharray="5 4" />
            <g className="action-anim action-push-right">
              <ChibiPerson x={72} y={84} scale={0.78} shirt="#3B82F6" mood="happy" facing="right" pose="wave" />
            </g>
            <ChibiPerson x={150} y={76} scale={0.82} shirt="#10B981" mood="happy" pose="wave" />
            <g className="action-anim action-pull-left">
              <ChibiPerson x={228} y={84} scale={0.78} shirt="#F43F5E" mood="happy" facing="left" pose="wave" />
            </g>
          </g>
        );

      case 'lineup':
        return (
          <g>
            {/* Bus Stop / Queue Post */}
            <rect x="234" y="54" width="26" height="26" rx="13" fill="#F43F5E" stroke="#9F1239" strokeWidth="2" />
            <text x="240" y="71" className="fill-white font-black text-[12px]">待</text>
            <line x1="247" y1="80" x2="247" y2="144" stroke="#475569" strokeWidth="3.5" />
            {/* 3 people lining up neatly */}
            <ChibiPerson x={78} y={88} scale={0.78} shirt="#6366F1" mood="neutral" facing="right" pose="stand" />
            <ChibiPerson x={136} y={88} scale={0.78} shirt="#10B981" mood="neutral" facing="right" pose="stand" />
            <ChibiPerson x={194} y={88} scale={0.78} shirt="#F59E0B" mood="happy" facing="right" pose="stand" />
            <line x1="42" y1="144" x2="262" y2="144" stroke="#94A3B8" strokeWidth="3" />
          </g>
        );

      case 'crowdTrain':
        return (
          <g>
            {/* Train carriage outer frame */}
            <rect x="44" y="34" width="212" height="110" rx="12" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" />
            <rect x="60" y="50" width="180" height="62" rx="8" fill="#FEF3C7" stroke="#64748B" strokeWidth="2" />
            {/* Packed commuters inside window */}
            <g className="action-anim action-shake">
              <ChibiPerson x={90} y={84} scale={0.76} shirt="#3B82F6" mood="effort" pose="sit" />
              <ChibiPerson x={130} y={84} scale={0.76} shirt="#EF4444" mood="effort" pose="sit" />
              <ChibiPerson x={170} y={84} scale={0.76} shirt="#10B981" mood="effort" pose="sit" />
              <ChibiPerson x={210} y={84} scale={0.76} shirt="#8B5CF6" mood="effort" pose="sit" />
            </g>
            <text x="96" y="136" className="fill-rose-700 font-black text-[12px]">ギュウギュウ (満員)</text>
          </g>
        );

      /* ==================== HANDS & OBJECT ACTIONS ==================== */
      case 'push':
        return (
          <g>
            <line x1="34" y1="142" x2="266" y2="142" stroke="#94A3B8" strokeWidth="3" />
            <g className="action-anim action-push-right">
              <ChibiPerson x={96} y={84} scale={0.92} shirt="#3B82F6" mood="effort" facing="right" pose="reachRight" />
              {/* Heavy Wooden Crate */}
              <rect x="132" y="78" width="56" height="62" rx="6" fill="#FDE68A" stroke="#B45309" strokeWidth="2.4" />
              <line x1="132" y1="78" x2="188" y2="140" stroke="#D97706" strokeWidth="2" />
              <line x1="188" y1="78" x2="132" y2="140" stroke="#D97706" strokeWidth="2" />
            </g>
            <path d="M204 54 L250 54" stroke="#E11D48" strokeWidth="4" strokeLinecap="round" />
            <path d="M238 46 L252 54 L238 62" fill="none" stroke="#E11D48" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case 'pull':
        return (
          <g>
            <line x1="34" y1="142" x2="266" y2="142" stroke="#94A3B8" strokeWidth="3" />
            <g className="action-anim action-pull-left">
              <ChibiPerson x={86} y={84} scale={0.92} shirt="#10B981" mood="effort" facing="right" pose="reachRight" />
              {/* Rope */}
              <line x1="118" y1="106" x2="162" y2="106" stroke="#78350F" strokeWidth="3.5" />
              {/* Crate being pulled left */}
              <rect x="162" y="78" width="54" height="62" rx="6" fill="#FDBA74" stroke="#9A3412" strokeWidth="2.4" />
            </g>
            <path d="M116 48 L64 48" stroke="#059669" strokeWidth="4" strokeLinecap="round" />
            <path d="M76 40 L62 48 L76 56" fill="none" stroke="#059669" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case 'carry':
        return (
          <g>
            <line x1="34" y1="142" x2="266" y2="142" stroke="#94A3B8" strokeWidth="3" />
            <g className="action-anim action-walk">
              <ChibiPerson x={135} y={84} scale={0.92} shirt="#F59E0B" mood="effort" facing="right" pose="reachRight" />
              {/* Box held in front */}
              <rect x="150" y="84" width="44" height="36" rx="5" fill="#FDE68A" stroke="#B45309" strokeWidth="2.2" />
              <line x1="150" y1="98" x2="194" y2="98" stroke="#D97706" strokeWidth="2" />
            </g>
          </g>
        );

      case 'hold':
        return (
          <g>
            <ChibiPerson x={145} y={84} scale={1} shirt="#6366F1" mood="happy" pose="stand" />
            {/* Shopping bag held firmly in hand */}
            <g className="action-anim action-bob">
              <path d="M168 110 Q176 96 184 110" fill="none" stroke="#B45309" strokeWidth="2.6" />
              <rect x="162" y="110" width="30" height="34" rx="4" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
            </g>
          </g>
        );

      case 'place':
        return (
          <g>
            {/* Wooden Table */}
            <rect x="58" y="122" width="184" height="12" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="2" />
            {/* Hand setting cup gently down onto table */}
            <g className="action-anim action-drop-down">
              <ChibiHand x={156} y={76} rotate={-25} sleeve="#3B82F6" />
              <rect x="128" y="80" width="32" height="34" rx="5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.2" />
            </g>
            <line x1="86" y1="64" x2="86" y2="108" stroke="#0EA5E9" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M78 98 L86 110 L94 98" fill="none" stroke="#0EA5E9" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );

      case 'pick':
        return (
          <g>
            <line x1="36" y1="138" x2="264" y2="138" stroke="#94A3B8" strokeWidth="3" />
            {/* Shiny coin/apple on ground */}
            <g className="action-anim action-bob">
              <circle cx="140" cy="126" r="12" fill="#FACC15" stroke="#B45309" strokeWidth="2.2" />
              <text x="135" y="130" className="fill-amber-900 font-black text-[12px]">¥</text>
              <ChibiHand x={162} y={108} rotate={-35} sleeve="#10B981" />
            </g>
            <line x1="86" y1="120" x2="86" y2="74" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M78 84 L86 72 L94 84" fill="none" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );

      case 'drop':
        return (
          <g>
            <ChibiPerson x={106} y={84} scale={0.95} shirt="#F43F5E" mood="surprised" facing="right" pose="reachRight" />
            {/* Apple slipping and falling down */}
            <g className="action-anim action-drop-down">
              <circle cx="166" cy="108" r="13" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
              <line x1="166" y1="90" x2="166" y2="96" stroke="#16A34A" strokeWidth="2.5" />
            </g>
            <line x1="36" y1="142" x2="264" y2="142" stroke="#94A3B8" strokeWidth="3" />
            <text x="196" y="72" className="fill-rose-600 dark:fill-rose-400 font-black text-[14px]">あっ!</text>
          </g>
        );

      case 'throw':
        return (
          <g>
            <ChibiPerson x={86} y={88} scale={0.95} shirt="#2563EB" mood="effort" facing="right" pose="reachRight" />
            {/* Dotted parabolic arc */}
            <path d="M126 78 Q178 28 228 98" fill="none" stroke="#94A3B8" strokeWidth="2.2" strokeDasharray="5 5" />
            {/* Flying ball */}
            <g className="action-anim action-arc-throw">
              <circle cx="128" cy="78" r="10" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2.4" />
            </g>
          </g>
        );

      case 'putIn':
        return (
          <g>
            {/* Open cardboard box */}
            <rect x="104" y="92" width="92" height="50" rx="6" fill="#FDE68A" stroke="#B45309" strokeWidth="2.4" />
            <path d="M104 92 L90 76 L146 76 L150 92" fill="#FCD34D" stroke="#B45309" strokeWidth="2" />
            <path d="M196 92 L210 76 L154 76 L150 92" fill="#FCD34D" stroke="#B45309" strokeWidth="2" />
            {/* Book/object dropping INTO box */}
            <g className="action-anim action-drop-down">
              <rect x="132" y="42" width="36" height="28" rx="4" fill="#3B82F6" stroke="#1E40AF" strokeWidth="2" />
              <line x1="150" y1="22" x2="150" y2="38" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" />
            </g>
            <text x="218" y="106" className="fill-emerald-700 dark:fill-emerald-400 font-black text-[13px]">IN ↓</text>
          </g>
        );

      case 'takeOut':
        return (
          <g>
            {/* School bag */}
            <rect x="98" y="88" width="104" height="54" rx="10" fill="#F97316" stroke="#9A3412" strokeWidth="2.4" />
            <rect x="116" y="78" width="68" height="12" rx="4" fill="#EA580C" stroke="#9A3412" strokeWidth="2" />
            {/* Hand pulling notebook OUT upward */}
            <g className="action-anim action-float-up">
              <rect x="130" y="44" width="40" height="36" rx="4" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
              <ChibiHand x={160} y={38} rotate={-90} sleeve="#3B82F6" />
            </g>
            <text x="214" y="76" className="fill-rose-600 dark:fill-rose-400 font-black text-[13px]">OUT ↑</text>
          </g>
        );

      case 'doorOpen':
        return (
          <g>
            {/* Bright room frame */}
            <rect x="102" y="30" width="96" height="114" rx="4" fill="#FEF9C3" stroke="#92400E" strokeWidth="2.5" />
            {/* Swinging wooden door */}
            <g className="action-anim action-swing-open">
              <rect x="104" y="32" width="92" height="110" fill="#D97706" stroke="#78350F" strokeWidth="2" />
              <circle cx="182" cy="88" r="5" fill="#FDE047" stroke="#78350F" strokeWidth="1.5" />
            </g>
            <text x="212" y="64" className="fill-emerald-600 dark:fill-emerald-400 font-black text-[13px]">OPEN!</text>
          </g>
        );

      case 'doorClose':
        return (
          <g>
            <rect x="102" y="30" width="96" height="114" rx="4" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" />
            <g className="action-anim action-swing-close">
              <rect x="104" y="32" width="92" height="110" fill="#B45309" stroke="#78350F" strokeWidth="2" />
              <circle cx="182" cy="88" r="5" fill="#FDE047" stroke="#78350F" strokeWidth="1.5" />
            </g>
            <text x="208" y="64" className="fill-rose-600 dark:fill-rose-400 font-black text-[13px]">CLOSE</text>
          </g>
        );

      case 'wipe':
        return (
          <g>
            {/* Glass window / table */}
            <rect x="64" y="38" width="172" height="96" rx="8" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
            {/* Wipe motion with cloth & hand */}
            <g className="action-anim action-wipe">
              <rect x="116" y="76" width="54" height="34" rx="8" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
              <ChibiHand x={156} y={82} rotate={-25} sleeve="#3B82F6" />
            </g>
            {/* Clean sparkles */}
            <path d="M88 54 L91 61 L98 64 L91 67 L88 74 L85 67 L78 64 L85 61 Z" fill="#FFFFFF" className="action-anim action-pulse-glow" />
            <path d="M206 54 L209 61 L216 64 L209 67 L206 74 L203 67 L196 64 L203 61 Z" fill="#FFFFFF" className="action-anim action-pulse-glow" />
          </g>
        );

      case 'write':
        return (
          <g>
            {/* Ruled Notebook */}
            <rect x="66" y="36" width="168" height="104" rx="8" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.4" />
            <line x1="90" y1="62" x2="212" y2="62" stroke="#CBD5E1" strokeWidth="1.8" />
            <line x1="90" y1="84" x2="212" y2="84" stroke="#CBD5E1" strokeWidth="1.8" />
            <line x1="90" y1="106" x2="212" y2="106" stroke="#CBD5E1" strokeWidth="1.8" />
            <text x="94" y="57" className="fill-slate-800 font-japanese font-bold text-[15px]">あいう</text>
            {/* Hand with yellow pencil gliding */}
            <g className="action-anim action-write-glide">
              <polygon points="130,84 142,88 136,76" fill="#1E293B" />
              <rect x="138" y="64" width="44" height="11" rx="2" transform="rotate(-35 138 64)" fill="#FBBF24" stroke="#B45309" strokeWidth="1.8" />
              <ChibiHand x={174} y={54} rotate={-35} sleeve="#3B82F6" />
            </g>
          </g>
        );

      case 'break':
        return (
          <g>
            {/* Cracked & splitting Ceramic Cup */}
            <g className="action-anim action-shake">
              <path d="M110 64 L144 64 L138 118 L118 118 Z" fill="#FCA5A5" stroke="#B91C1C" strokeWidth="2.2" transform="translate(-8, 0) rotate(-10 130 90)" />
              <path d="M150 64 L184 64 L174 118 L154 118 Z" fill="#FCA5A5" stroke="#B91C1C" strokeWidth="2.2" transform="translate(8, 0) rotate(12 165 90)" />
              {/* Lightning crack lines */}
              <path d="M148 48 L142 66 L154 84 L144 106" fill="none" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <text x="192" y="66" className="fill-rose-600 dark:fill-rose-400 font-black text-[13px]">パリン!</text>
          </g>
        );

      case 'foldBreak':
        return (
          <g>
            {/* Stick/branch bent sharply in V-shape by hands */}
            <g className="action-anim action-shake">
              <line x1="78" y1="98" x2="148" y2="76" stroke="#92400E" strokeWidth="9" strokeLinecap="round" />
              <line x1="152" y1="76" x2="222" y2="98" stroke="#92400E" strokeWidth="9" strokeLinecap="round" />
              <path d="M142 54 L152 68 L146 82" fill="none" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
            </g>
            <ChibiHand x={88} y={108} rotate={-25} sleeve="#10B981" />
            <ChibiHand x={212} y={108} rotate={205} sleeve="#10B981" />
            <text x="132" y="42" className="fill-rose-600 dark:fill-rose-400 font-black text-[13px]">ポキッ!</text>
          </g>
        );

      case 'fix':
        return (
          <g>
            {/* Chair/Clock being repaired */}
            <circle cx="132" cy="92" r="34" fill="#F1F5F9" stroke="#475569" strokeWidth="2.4" />
            <line x1="132" y1="92" x2="132" y2="72" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="132" y1="92" x2="150" y2="92" stroke="#EF4444" strokeWidth="2.6" strokeLinecap="round" />
            {/* Animated wrench tightening */}
            <g className="action-anim action-shake">
              <path d="M160 72 L198 44" stroke="#64748B" strokeWidth="10" strokeLinecap="round" />
              <circle cx="158" cy="74" r="11" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
              <circle cx="158" cy="74" r="5" fill="#F1F5F9" />
            </g>
            {/* Green repaired check */}
            <circle cx="226" cy="110" r="16" fill="#10B981" className="action-anim action-pulse-glow" />
            <path d="M218 110 L224 116 L235 104" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case 'build':
        return (
          <g>
            {/* House frame / bricks */}
            <rect x="136" y="78" width="96" height="62" fill="#FEE2E2" stroke="#B91C1C" strokeWidth="2.2" />
            <polygon points="124,78 184,38 244,78" fill="#EF4444" stroke="#991B1B" strokeWidth="2.2" />
            <rect x="172" y="102" width="24" height="38" fill="#92400E" />
            {/* Worker with yellow helmet */}
            <g className="action-anim action-bob">
              <ChibiPerson x={86} y={84} scale={0.92} shirt="#F97316" mood="happy" facing="right" pose="reachRight" />
              <path d="M68 62 Q86 44 104 62 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
            </g>
          </g>
        );

      case 'cameraTake':
        return (
          <g>
            <ChibiPerson x={115} y={88} scale={0.95} shirt="#6366F1" mood="happy" pose="sit" />
            {/* Camera held up */}
            <rect x="144" y="66" width="58" height="38" rx="6" fill="#334155" stroke="#0F172A" strokeWidth="2.2" />
            <circle cx="173" cy="85" r="12" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2.2" />
            <rect x="152" y="60" width="12" height="6" rx="2" fill="#EF4444" />
            {/* Shutter Flash */}
            <g className="action-anim action-pulse-glow">
              <path d="M220 42 L226 56 L240 62 L226 68 L220 82 L214 68 L200 62 L214 56 Z" fill="#FACC15" />
            </g>
            <text x="196" y="122" className="fill-amber-600 dark:fill-amber-300 font-black text-[12px]">パシャ!</text>
          </g>
        );

      case 'stealSneak':
        return (
          <g>
            {/* Unaware person on left */}
            <ChibiPerson x={84} y={86} scale={0.88} shirt="#94A3B8" mood="neutral" facing="left" pose="stand" />
            {/* Sneaky thief tiptoeing right with wallet */}
            <g className="action-anim action-push-right">
              <ChibiPerson x={182} y={86} scale={0.9} shirt="#1E293B" hair="#0F172A" mood="effort" facing="right" pose="reachRight" />
              {/* Black mask over eyes */}
              <rect x="174" y="76" width="22" height="7" rx="3" fill="#0F172A" />
              {/* Wallet in hand */}
              <rect x="210" y="96" width="20" height="14" rx="2" fill="#B45309" stroke="#78350F" strokeWidth="1.6" />
              <text x="216" y="107" className="fill-amber-200 font-bold text-[10px]">¥</text>
            </g>
            <text x="128" y="52" className="fill-rose-600 dark:fill-rose-400 font-black text-[15px]">! !</text>
          </g>
        );

      case 'lightOn':
        return (
          <g>
            {/* Warm golden light rays */}
            <g className="action-anim action-pulse-glow">
              <circle cx="150" cy="64" r="34" fill="#FEF08A" opacity="0.65" />
              <line x1="150" y1="106" x2="150" y2="120" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="112" y1="88" x2="98" y2="96" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="188" y1="88" x2="202" y2="96" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
            </g>
            <line x1="150" y1="12" x2="150" y2="40" stroke="#475569" strokeWidth="3" />
            <circle cx="150" cy="64" r="22" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.4" />
            {/* ON switch box */}
            <rect x="220" y="72" width="38" height="48" rx="6" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.2" />
            <text x="229" y="102" className="fill-emerald-700 font-black text-[13px]">ON</text>
          </g>
        );

      case 'lightOff':
        return (
          <g>
            <line x1="150" y1="12" x2="150" y2="40" stroke="#475569" strokeWidth="3" />
            <circle cx="150" cy="64" r="22" fill="#CBD5E1" stroke="#64748B" strokeWidth="2.4" />
            <path d="M142 64 Q150 54 158 64" fill="none" stroke="#64748B" strokeWidth="2" />
            {/* OFF switch box */}
            <rect x="218" y="72" width="42" height="48" rx="6" fill="#F1F5F9" stroke="#64748B" strokeWidth="2.2" />
            <text x="226" y="102" className="fill-slate-700 font-black text-[13px]">OFF</text>
          </g>
        );

      case 'rotate':
        return (
          <g>
            {/* Spinning pinwheel */}
            <g transform="translate(150, 78)" className="action-anim action-spin">
              <path d="M0 0 L-10 -34 L16 -24 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="1.8" />
              <path d="M0 0 L34 -10 L24 16 Z" fill="#3B82F6" stroke="#1E40AF" strokeWidth="1.8" />
              <path d="M0 0 L10 34 L-16 24 Z" fill="#10B981" stroke="#065F46" strokeWidth="1.8" />
              <path d="M0 0 L-34 10 L-24 -16 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.8" />
              <circle cx="0" cy="0" r="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
            </g>
            <line x1="150" y1="84" x2="150" y2="144" stroke="#64748B" strokeWidth="4" />
          </g>
        );

      /* ==================== STUDY, MIND & COMMUNICATION ==================== */
      case 'study':
        return (
          <g>
            <ChibiPerson x={148} y={78} scale={0.95} shirt="#3B82F6" mood="focused" pose="sit" />
            {/* Desk */}
            <rect x="52" y="116" width="196" height="12" rx="4" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
            {/* Open Book */}
            <path d="M110 100 L150 106 L190 100 L190 120 L150 126 L110 120 Z" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2" />
            <line x1="150" y1="106" x2="150" y2="126" stroke="#2563EB" strokeWidth="2" />
            {/* Desk Lamp */}
            <path d="M68 116 L68 72 L86 58" fill="none" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
            <polygon points="82,52 104,64 90,74" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.8" />
          </g>
        );

      case 'teachBoard':
        return (
          <g>
            {/* Green Classroom Blackboard */}
            <rect x="116" y="34" width="150" height="82" rx="6" fill="#065F46" stroke="#B45309" strokeWidth="4" />
            <text x="136" y="70" className="fill-white font-japanese font-bold text-[18px]">あ・い・う</text>
            <line x1="136" y1="88" x2="238" y2="88" stroke="#A7F3D0" strokeWidth="2.5" strokeDasharray="6 4" />
            {/* Teacher with pointer stick */}
            <ChibiPerson x={78} y={84} scale={0.92} shirt="#F43F5E" mood="happy" facing="right" pose="reachRight" />
            <line x1="108" y1="104" x2="146" y2="76" stroke="#FDE047" strokeWidth="3.2" strokeLinecap="round" className="action-anim action-bob" />
          </g>
        );

      case 'examTest':
        return (
          <g>
            {/* Test Paper */}
            <rect x="138" y="38" width="112" height="98" rx="6" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.2" />
            <text x="156" y="62" className="fill-rose-600 font-black text-[14px]">テスト</text>
            <line x1="156" y1="78" x2="232" y2="78" stroke="#CBD5E1" strokeWidth="2.2" />
            <line x1="156" y1="96" x2="232" y2="96" stroke="#CBD5E1" strokeWidth="2.2" />
            <line x1="156" y1="114" x2="210" y2="114" stroke="#CBD5E1" strokeWidth="2.2" />
            <circle cx="222" cy="56" r="11" fill="none" stroke="#EF4444" strokeWidth="2.2" className="action-anim action-pulse-glow" />
            {/* Focused Student */}
            <ChibiPerson x={86} y={88} scale={0.94} shirt="#6366F1" mood="focused" facing="right" pose="sit" />
          </g>
        );

      case 'speak':
        return (
          <g>
            <ChibiPerson x={96} y={86} scale={1} shirt="#F59E0B" mood="happy" facing="right" pose="wave" />
            {/* Speech bubble with clear text */}
            <g className="action-anim action-bob">
              <path d="M148 36 L252 36 Q264 36 264 48 L264 82 Q264 94 252 94 L168 94 L144 108 L152 94 Q138 94 138 82 L138 48 Q138 36 148 36 Z" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="2.2" />
              <text x="156" y="72" className="fill-blue-700 font-japanese font-black text-[17px]">こんにちは!</text>
            </g>
          </g>
        );

      case 'listen':
        return (
          <g>
            <ChibiPerson x={106} y={84} scale={1} shirt="#10B981" mood="happy" facing="right" pose="chin" />
            {/* Incoming sound waves + music notes */}
            <g className="action-anim action-pull-left">
              <path d="M168 64 Q158 80 168 96" fill="none" stroke="#0EA5E9" strokeWidth="3" strokeLinecap="round" />
              <path d="M184 56 Q170 80 184 104" fill="none" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
              <text x="200" y="76" className="fill-sky-600 font-black text-[22px]">♪</text>
              <text x="224" y="96" className="fill-indigo-600 font-black text-[20px]">♫</text>
            </g>
          </g>
        );

      case 'sing':
        return (
          <g>
            <ChibiPerson x={118} y={84} scale={1} shirt="#EC4899" mood="laugh" pose="wave" />
            {/* Microphone */}
            <circle cx="152" cy="78" r="7" fill="#475569" />
            <rect x="149" y="84" width="6" height="22" rx="2" fill="#94A3B8" />
            {/* Floating music notes */}
            <g className="action-anim action-float-up">
              <text x="178" y="64" className="fill-rose-500 font-black text-[24px]">♪</text>
              <text x="210" y="50" className="fill-amber-500 font-black text-[24px]">♫</text>
              <text x="236" y="74" className="fill-indigo-500 font-black text-[20px]">♬</text>
            </g>
          </g>
        );

      case 'noisyShout':
        return (
          <g>
            {/* Shouting megaphone / open mouth */}
            <ChibiPerson x={86} y={86} scale={0.95} shirt="#EF4444" mood="laugh" facing="right" pose="wave" />
            {/* Jagged loud waves */}
            <g className="action-anim action-shake">
              <path d="M132 66 L154 58 L146 76 L168 70" fill="none" stroke="#EF4444" strokeWidth="3.2" strokeLinecap="round" />
              <text x="176" y="66" className="fill-rose-600 dark:fill-rose-400 font-black text-[15px]">ガヤガヤ!</text>
            </g>
            {/* Second person covering ears */}
            <ChibiPerson x={222} y={88} scale={0.88} shirt="#64748B" mood="sad" pose="chin" />
          </g>
        );

      case 'laugh':
        return (
          <g>
            <g className="action-anim action-bob">
              <ChibiPerson x={135} y={82} scale={1.06} shirt="#F59E0B" mood="laugh" pose="wave" />
            </g>
            <text x="188" y="54" className="fill-rose-600 dark:fill-rose-400 font-black text-[16px]">アハハ!</text>
          </g>
        );

      case 'cry':
        return (
          <g>
            <ChibiPerson x={150} y={84} scale={1.06} shirt="#64748B" mood="sad" pose="chin" />
            {/* Animated streaming teardrops */}
            <g className="action-anim action-drop-down">
              <path d="M136 86 Q130 98 136 102 Q142 98 136 86 Z" fill="#38BDF8" />
              <path d="M164 86 Q158 98 164 102 Q170 98 164 86 Z" fill="#38BDF8" />
            </g>
          </g>
        );

      case 'look':
        return (
          <g>
            <ChibiPerson x={94} y={86} scale={0.98} shirt="#0EA5E9" mood="focused" facing="right" pose="stand" />
            {/* Dotted sight lines */}
            <line x1="120" y1="78" x2="176" y2="68" stroke="#0EA5E9" strokeWidth="2.4" strokeDasharray="5 4" />
            <line x1="120" y1="84" x2="176" y2="94" stroke="#0EA5E9" strokeWidth="2.4" strokeDasharray="5 4" />
            {/* Framed artwork target */}
            <rect x="182" y="48" width="68" height="62" rx="6" fill="#FEF3C7" stroke="#B45309" strokeWidth="3" />
            <polygon points="192,98 212,68 230,98" fill="#10B981" />
            <circle cx="232" cy="64" r="7" fill="#F59E0B" />
          </g>
        );

      case 'search':
        return (
          <g>
            <ChibiPerson x={102} y={84} scale={0.94} shirt="#6366F1" mood="focused" facing="right" pose="reachRight" />
            {/* Moving magnifying glass */}
            <g className="action-anim action-wipe">
              <circle cx="192" cy="78" r="24" fill="#E0F2FE" fillOpacity="0.6" stroke="#1E293B" strokeWidth="4" />
              <line x1="209" y1="96" x2="230" y2="118" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
              <text x="185" y="85" className="fill-rose-600 font-black text-[18px]">?</text>
            </g>
          </g>
        );

      case 'think':
        return (
          <g>
            <ChibiPerson x={106} y={88} scale={0.96} shirt="#8B5CF6" mood="focused" pose="chin" />
            {/* Thought cloud */}
            <g className="action-anim action-bob">
              <circle cx="142" cy="64" r="5" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="1.8" />
              <circle cx="156" cy="52" r="8" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="1.8" />
              <path d="M174 58 Q166 42 184 36 Q196 22 218 32 Q238 30 238 48 Q250 56 234 68 L182 68 Q170 68 174 58 Z" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2.2" />
              <text x="198" y="56" className="fill-violet-700 font-black text-[18px]">?</text>
            </g>
          </g>
        );

      case 'ideaBulb':
        return (
          <g>
            <ChibiPerson x={115} y={88} scale={0.96} shirt="#10B981" mood="happy" pose="pointUp" />
            {/* Glowing Lightbulb above head */}
            <g className="action-anim action-pulse-glow">
              <circle cx="196" cy="58" r="22" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2.4" />
              <rect x="187" y="79" width="18" height="10" rx="3" fill="#94A3B8" stroke="#475569" strokeWidth="1.8" />
              <line x1="196" y1="24" x2="196" y2="30" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
              <line x1="226" y1="58" x2="234" y2="58" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
              <line x1="158" y1="58" x2="166" y2="58" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
            </g>
            <text x="148" y="42" className="fill-amber-600 dark:fill-amber-300 font-black text-[14px]">あ!</text>
          </g>
        );

      case 'forgetBlank':
        return (
          <g>
            <ChibiPerson x={106} y={88} scale={0.96} shirt="#64748B" mood="surprised" pose="chin" />
            {/* Empty blank dashed memory cloud */}
            <g className="action-anim action-shake">
              <rect x="162" y="38" width="90" height="54" rx="14" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2.4" strokeDasharray="6 4" />
              <text x="179" y="70" className="fill-slate-400 font-black text-[14px]">・・・?</text>
            </g>
          </g>
        );

      case 'decideCheck':
        return (
          <g>
            {/* Choice Card A / B */}
            <rect x="86" y="34" width="128" height="108" rx="10" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.2" />
            <rect x="102" y="52" width="22" height="22" rx="4" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="2" />
            <line x1="136" y1="63" x2="196" y2="63" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />

            <rect x="102" y="92" width="22" height="22" rx="4" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2.2" />
            <line x1="136" y1="103" x2="196" y2="103" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
            {/* Bold Checkmark */}
            <path d="M105 103 L112 110 L124 94" fill="none" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="action-anim action-pulse-glow" />
          </g>
        );

      case 'habitCheck':
        return (
          <g>
            <ChibiPerson x={96} y={88} scale={0.92} shirt="#10B981" mood="happy" pose="wave" />
            {/* Routine Days Card */}
            <rect x="148" y="42" width="108" height="86" rx="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.2" />
            <text x="164" y="64" className="fill-emerald-800 font-bold text-[11px]">毎日 OK!</text>
            <circle cx="172" cy="94" r="10" fill="#10B981" />
            <circle cx="202" cy="94" r="10" fill="#10B981" />
            <circle cx="232" cy="94" r="10" fill="#10B981" className="action-anim action-pulse-glow" />
            <path d="M168 94 L171 97 L176 91" fill="none" stroke="#FFF" strokeWidth="2" />
            <path d="M198 94 L201 97 L206 91" fill="none" stroke="#FFF" strokeWidth="2" />
            <path d="M228 94 L231 97 L236 91" fill="none" stroke="#FFF" strokeWidth="2" />
          </g>
        );

      case 'differentX':
        return (
          <g>
            {/* Left red Circle ○ */}
            <circle cx="88" cy="86" r="30" fill="#FEE2E2" stroke="#EF4444" strokeWidth="4" />
            {/* Center Not-Equal ≠ */}
            <g className="action-anim action-pulse-glow">
              <line x1="138" y1="80" x2="162" y2="80" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
              <line x1="138" y1="92" x2="162" y2="92" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
              <line x1="158" y1="68" x2="142" y2="104" stroke="#E11D48" strokeWidth="4" strokeLinecap="round" />
            </g>
            {/* Right blue Triangle △ */}
            <polygon points="212,54 246,114 178,114" fill="#DBEAFE" stroke="#2563EB" strokeWidth="4" strokeLinejoin="round" />
          </g>
        );

      case 'call':
        return (
          <g>
            <ChibiPerson x={106} y={86} scale={0.96} shirt="#0EA5E9" mood="happy" facing="right" pose="sit" />
            {/* Smartphone held to ear */}
            <rect x="128" y="64" width="16" height="28" rx="4" fill="#1E293B" stroke="#0F172A" strokeWidth="1.5" />
            <rect x="131" y="68" width="10" height="18" rx="2" fill="#38BDF8" />
            {/* Sound waves to receiver phone */}
            <g className="action-anim action-pulse-glow">
              <path d="M156 68 Q166 78 156 88" fill="none" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
              <path d="M170 60 Q184 78 170 96" fill="none" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
            </g>
            <rect x="204" y="54" width="38" height="64" rx="7" fill="#1E293B" stroke="#0F172A" strokeWidth="2" className="action-anim action-shake" />
            <rect x="210" y="62" width="26" height="44" rx="3" fill="#BAE6FD" />
          </g>
        );

      /* ==================== SOCIAL, WORK & EXCHANGE ==================== */
      case 'doAction':
        return (
          <g>
            <ChibiPerson x={110} y={84} scale={0.96} shirt="#F43F5E" mood="happy" pose="wave" />
            {/* Action Checklist / Star burst */}
            <rect x="160" y="44" width="90" height="84" rx="10" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2.2" />
            <path d="M176 72 L182 78 L194 64" fill="none" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="202" y1="72" x2="234" y2="72" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M176 102 L182 108 L194 94" fill="none" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="202" y1="102" x2="234" y2="102" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );

      case 'work':
        return (
          <g>
            <ChibiPerson x={115} y={82} scale={0.92} shirt="#334155" mood="focused" pose="sit" />
            {/* Office desk */}
            <rect x="44" y="116" width="212" height="12" rx="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
            {/* Laptop */}
            <polygon points="150,116 164,82 212,82 198,116" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
            <rect x="144" y="112" width="54" height="6" rx="2" fill="#475569" />
            {/* Briefcase beside desk */}
            <rect x="214" y="90" width="32" height="26" rx="4" fill="#92400E" stroke="#78350F" strokeWidth="2" />
            <path d="M224 90 L224 84 L236 84 L236 90" fill="none" stroke="#78350F" strokeWidth="2.2" />
          </g>
        );

      case 'meet':
        return (
          <g>
            <line x1="34" y1="142" x2="266" y2="142" stroke="#94A3B8" strokeWidth="3" />
            <g className="action-anim action-push-right">
              <ChibiPerson x={96} y={84} scale={0.92} shirt="#3B82F6" mood="happy" facing="right" pose="wave" />
            </g>
            <g className="action-anim action-pull-left">
              <ChibiPerson x={204} y={84} scale={0.92} shirt="#F43F5E" mood="happy" facing="left" pose="wave" />
            </g>
            <path d="M150 40 L153 47 L160 50 L153 53 L150 60 L147 53 L140 50 L147 47 Z" fill="#FACC15" className="action-anim action-pulse-glow" />
          </g>
        );

      case 'give':
        return (
          <g>
            <ChibiPerson x={84} y={86} scale={0.9} shirt="#3B82F6" mood="happy" facing="right" pose="reachRight" />
            <ChibiPerson x={218} y={86} scale={0.9} shirt="#10B981" mood="happy" facing="left" pose="stand" />
            {/* Ribbon gift sliding right */}
            <g className="action-anim action-push-right">
              <rect x="128" y="86" width="30" height="28" rx="4" fill="#FB7185" stroke="#9F1239" strokeWidth="2" />
              <line x1="143" y1="86" x2="143" y2="114" stroke="#FDE047" strokeWidth="4" />
              <line x1="128" y1="100" x2="158" y2="100" stroke="#FDE047" strokeWidth="4" />
            </g>
            <path d="M126 52 L174 52" stroke="#E11D48" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M164 45 L176 52 L164 59" fill="none" stroke="#E11D48" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );

      case 'receive':
        return (
          <g>
            <ChibiPerson x={82} y={86} scale={0.88} shirt="#94A3B8" mood="happy" facing="right" pose="reachRight" />
            <ChibiPerson x={214} y={86} scale={0.92} shirt="#F59E0B" mood="happy" facing="left" pose="wave" />
            <g className="action-anim action-push-right">
              <rect x="132" y="86" width="30" height="28" rx="4" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
              <line x1="147" y1="86" x2="147" y2="114" stroke="#FDE047" strokeWidth="4" />
            </g>
            <text x="198" y="42" className="fill-emerald-600 dark:fill-emerald-400 font-black text-[12px]">Thank you!</text>
          </g>
        );

      case 'returnBook':
        return (
          <g>
            {/* Library return counter */}
            <rect x="182" y="64" width="76" height="78" rx="6" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.2" />
            <text x="200" y="90" className="fill-amber-900 font-black text-[14px]">返却</text>
            {/* Hand returning book */}
            <ChibiPerson x={86} y={86} scale={0.92} shirt="#3B82F6" mood="happy" facing="right" pose="reachRight" />
            <g className="action-anim action-push-right">
              <rect x="122" y="86" width="34" height="24" rx="3" fill="#10B981" stroke="#065F46" strokeWidth="2" />
            </g>
            <path d="M132 50 L176 50" stroke="#059669" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M166 43 L178 50 L166 57" fill="none" stroke="#059669" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );

      case 'buy':
        return (
          <g>
            {/* Shop counter */}
            <rect x="148" y="96" width="112" height="44" rx="6" fill="#F1F5F9" stroke="#64748B" strokeWidth="2.2" />
            <ChibiPerson x={86} y={86} scale={0.92} shirt="#F43F5E" mood="happy" facing="right" pose="reachRight" />
            {/* Yen coin & shopping bag */}
            <g className="action-anim action-bob">
              <circle cx="144" cy="76" r="14" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
              <text x="139" y="81" className="fill-amber-900 font-black text-[14px]">¥</text>
            </g>
            <rect x="196" y="62" width="36" height="34" rx="4" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
            <path d="M206 62 Q214 48 222 62" fill="none" stroke="#0284C7" strokeWidth="2.5" />
          </g>
        );

      case 'help':
        return (
          <g>
            {/* Helper extending hand to lift friend */}
            <ChibiPerson x={100} y={80} scale={0.94} shirt="#10B981" mood="happy" facing="right" pose="reachRight" />
            <g className="action-anim action-bob">
              <ChibiPerson x={198} y={96} scale={0.9} shirt="#3B82F6" mood="happy" facing="left" pose="reachRight" />
            </g>
            {/* Warm heart above */}
            <path
              d="M150 56 C140 44 128 52 138 64 L150 74 L162 64 C172 52 160 44 150 56 Z"
              fill="#F43F5E"
              className="action-anim action-pulse-glow"
            />
          </g>
        );

      case 'shieldProtect':
        return (
          <g>
            {/* Protective blue shield */}
            <path d="M136 44 L178 44 L178 88 Q178 120 157 134 Q136 120 136 88 Z" fill="#DBEAFE" stroke="#2563EB" strokeWidth="3.2" />
            <path d="M148 84 L156 92 L170 72" fill="none" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            {/* Protected little sprout/person behind shield */}
            <ChibiPerson x={208} y={94} scale={0.82} shirt="#10B981" mood="happy" pose="stand" />
            {/* Bouncing danger arrow blocked on left */}
            <g className="action-anim action-shake">
              <line x1="68" y1="68" x2="122" y2="78" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
              <path d="M110 70 L124 78 L108 84" fill="none" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
            </g>
          </g>
        );

      case 'winTrophy':
        return (
          <g>
            <ChibiPerson x={115} y={86} scale={0.96} shirt="#F59E0B" mood="laugh" pose="wave" />
            {/* Gleaming Gold Trophy */}
            <g className="action-anim action-bob">
              <path d="M174 44 L222 44 L214 82 Q198 96 182 82 Z" fill="#FACC15" stroke="#B45309" strokeWidth="2.4" />
              <rect x="192" y="88" width="12" height="18" fill="#D97706" />
              <rect x="180" y="106" width="36" height="10" rx="3" fill="#92400E" />
              <text x="191" y="68" className="fill-amber-900 font-black text-[16px]">1</text>
            </g>
            <path d="M170 30 L173 36 L179 39 L173 42 L170 48 L167 42 L161 39 L167 36 Z" fill="#F43F5E" className="action-anim action-pulse-glow" />
          </g>
        );

      case 'loseMatch':
        return (
          <g>
            <ChibiPerson x={108} y={92} scale={0.95} shirt="#64748B" mood="sad" pose="stand" />
            {/* Scoreboard 0 - 3 Lose */}
            <rect x="164" y="46" width="92" height="62" rx="8" fill="#1E293B" stroke="#475569" strokeWidth="2.2" />
            <text x="180" y="76" className="fill-rose-400 font-black text-[18px]">0 - 3</text>
            <text x="184" y="98" className="fill-slate-300 font-bold text-[12px]">× LOSE</text>
          </g>
        );

      case 'tired':
        return (
          <g>
            {/* Slumped tired person */}
            <g className="action-anim action-bob">
              <ChibiPerson x={144} y={92} scale={0.96} shirt="#64748B" mood="sad" pose="sit" />
            </g>
            {/* Sweat drop */}
            <path d="M170 68 Q166 78 170 82 Q174 78 170 68 Z" fill="#38BDF8" className="action-anim action-drop-down" />
            <text x="184" y="64" className="fill-slate-500 dark:fill-slate-300 font-bold text-[13px]">はぁ…</text>
          </g>
        );

      case 'liveHouse':
        return (
          <g>
            {/* Cozy Home */}
            <rect x="116" y="72" width="114" height="68" rx="6" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.4" />
            <polygon points="104,74 173,32 242,74" fill="#FB7185" stroke="#9F1239" strokeWidth="2.4" />
            {/* Chimney puff */}
            <rect x="200" y="34" width="14" height="22" fill="#94A3B8" />
            <circle cx="207" cy="24" r="6" fill="#E2E8F0" className="action-anim action-float-up" />
            {/* Warm Window & Person waving by door */}
            <rect x="184" y="92" width="26" height="24" rx="3" fill="#FDE047" stroke="#B45309" strokeWidth="2" />
            <ChibiPerson x={86} y={92} scale={0.85} shirt="#10B981" mood="happy" pose="wave" />
          </g>
        );

      /* ==================== NATURE, TIME & LIFE CYCLES ==================== */
      case 'sunshine':
        return (
          <g>
            {/* Clear bright blue sky & glowing sun */}
            <g className="action-anim action-pulse-glow">
              <circle cx="150" cy="64" r="28" fill="#FACC15" stroke="#D97706" strokeWidth="2.4" />
              <line x1="150" y1="22" x2="150" y2="30" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="150" y1="98" x2="150" y2="106" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="108" y1="64" x2="116" y2="64" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="184" y1="64" x2="192" y2="64" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
            </g>
            {/* Green rolling hills */}
            <path d="M36 144 Q100 112 160 132 Q218 112 264 144 Z" fill="#86EFAC" stroke="#16A34A" strokeWidth="2" />
          </g>
        );

      case 'fall':
        return (
          <g>
            <line x1="36" y1="142" x2="264" y2="142" stroke="#94A3B8" strokeWidth="3" />
            {/* Falling autumn leaves & raindrops */}
            <g className="action-anim action-drop-down">
              <ellipse cx="96" cy="54" rx="10" ry="6" transform="rotate(-25 96 54)" fill="#F97316" stroke="#9A3412" strokeWidth="1.6" />
              <ellipse cx="152" cy="74" rx="11" ry="6" transform="rotate(20 152 74)" fill="#EF4444" stroke="#991B1B" strokeWidth="1.6" />
              <ellipse cx="206" cy="48" rx="10" ry="6" transform="rotate(-15 206 48)" fill="#F59E0B" stroke="#B45309" strokeWidth="1.6" />
            </g>
          </g>
        );

      case 'flow':
        return (
          <g>
            {/* Flowing river stream */}
            <path d="M28 84 Q88 64 150 84 T272 84 L272 132 Q212 112 150 132 T28 132 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.2" />
            {/* Floating boat / leaf gliding downstream */}
            <g className="action-anim action-push-right">
              <ellipse cx="122" cy="96" rx="16" ry="7" fill="#22C55E" stroke="#15803D" strokeWidth="1.8" />
              <path d="M168 96 L206 96" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
              <path d="M198 90 L208 96 L198 102" fill="none" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
            </g>
          </g>
        );

      case 'bloom':
        return (
          <g>
            {/* Stem & leaves */}
            <line x1="150" y1="78" x2="150" y2="140" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="132" cy="116" rx="14" ry="7" transform="rotate(-25 132 116)" fill="#4ADE80" stroke="#15803D" strokeWidth="1.8" />
            <ellipse cx="168" cy="112" rx="14" ry="7" transform="rotate(25 168 112)" fill="#4ADE80" stroke="#15803D" strokeWidth="1.8" />
            {/* Blooming pink sakura petals */}
            <g className="action-anim action-pulse-glow">
              <circle cx="150" cy="50" r="14" fill="#F9A8D4" stroke="#DB2777" strokeWidth="1.8" />
              <circle cx="172" cy="66" r="14" fill="#F9A8D4" stroke="#DB2777" strokeWidth="1.8" />
              <circle cx="164" cy="90" r="14" fill="#F9A8D4" stroke="#DB2777" strokeWidth="1.8" />
              <circle cx="136" cy="90" r="14" fill="#F9A8D4" stroke="#DB2777" strokeWidth="1.8" />
              <circle cx="128" cy="66" r="14" fill="#F9A8D4" stroke="#DB2777" strokeWidth="1.8" />
              <circle cx="150" cy="72" r="10" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.8" />
            </g>
          </g>
        );

      case 'grow':
        return (
          <g>
            {/* Three stages of plant growing taller */}
            <line x1="44" y1="138" x2="256" y2="138" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
            {/* Stage 1 small */}
            <line x1="82" y1="138" x2="82" y2="116" stroke="#22C55E" strokeWidth="3.5" />
            <circle cx="76" cy="114" r="6" fill="#4ADE80" />
            {/* Stage 2 medium */}
            <line x1="146" y1="138" x2="146" y2="92" stroke="#16A34A" strokeWidth="4" />
            <ellipse cx="136" cy="96" rx="10" ry="6" fill="#4ADE80" />
            <ellipse cx="156" cy="92" rx="10" ry="6" fill="#4ADE80" />
            {/* Stage 3 tall */}
            <g className="action-anim action-bob">
              <line x1="212" y1="138" x2="212" y2="58" stroke="#15803D" strokeWidth="5" />
              <ellipse cx="198" cy="76" rx="14" ry="8" fill="#22C55E" />
              <ellipse cx="226" cy="68" rx="14" ry="8" fill="#22C55E" />
              <circle cx="212" cy="52" r="12" fill="#F43F5E" />
            </g>
          </g>
        );

      case 'wiltDead':
        return (
          <g>
            {/* Flower pot */}
            <polygon points="124,106 176,106 168,140 132,140" fill="#D97706" stroke="#78350F" strokeWidth="2.2" />
            {/* Drooping wilted brown flower stem */}
            <path d="M150 106 Q150 62 186 76" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="192" cy="84" rx="11" ry="7" fill="#A8A29E" stroke="#57534E" strokeWidth="1.8" />
            <ellipse cx="134" cy="92" rx="10" ry="5" transform="rotate(30 134 92)" fill="#A8A29E" />
            {/* Fallen dried petal */}
            <ellipse cx="196" cy="132" rx="7" ry="4" fill="#9CA3AF" className="action-anim action-drop-down" />
          </g>
        );

      case 'babyBorn':
        return (
          <g>
            {/* Cozy Baby Cradle */}
            <path d="M84 98 Q150 144 216 98 Z" fill="#FDE68A" stroke="#B45309" strokeWidth="2.5" />
            <rect x="92" y="78" width="116" height="24" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
            {/* Cute swaddled baby */}
            <g className="action-anim action-bob">
              <circle cx="150" cy="72" r="18" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2" />
              <path d="M144 58 Q150 50 156 58" fill="none" stroke="#1E293B" strokeWidth="2" />
              <circle cx="144" cy="70" r="2.2" fill="#0F172A" />
              <circle cx="156" cy="70" r="2.2" fill="#0F172A" />
              <path d="M145 78 Q150 83 155 78" fill="none" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" />
            </g>
            {/* Birth sparkle & heart */}
            <path d="M214 50 C206 42 198 48 205 56 L214 64 L223 56 C230 48 222 42 214 50 Z" fill="#FB7185" className="action-anim action-float-up" />
            <text x="58" y="64" className="fill-rose-600 dark:fill-rose-400 font-bold text-[12px]">誕生!</text>
          </g>
        );

      case 'clock':
        return (
          <g>
            {/* Crisp Wall Clock */}
            <circle cx="116" cy="86" r="40" fill="#FFFFFF" stroke="#334155" strokeWidth="3.2" />
            <circle cx="116" cy="86" r="4" fill="#1E293B" />
            <line x1="116" y1="86" x2="116" y2="58" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" className="action-anim action-spin" />
            <line x1="116" y1="86" x2="140" y2="86" stroke="#EF4444" strokeWidth="2.8" strokeLinecap="round" />
            {/* Calendar page passing */}
            <rect x="182" y="52" width="66" height="68" rx="8" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2.2" />
            <rect x="182" y="52" width="66" height="18" rx="6" fill="#EF4444" />
            <text x="195" y="102" className="fill-slate-800 font-black text-[22px]">1→2</text>
          </g>
        );

      default:
        return <ChibiPerson x={150} y={88} shirt="#3B82F6" mood="happy" pose="wave" />;
    }
  };

  return (
    <div
      key={`${scene}-${replayKey}`}
      style={styleVars}
      className={`relative w-full overflow-hidden rounded-xl border border-gray-200/90 dark:border-slate-700/90 bg-gradient-to-b from-sky-50/70 via-[#FFFDF9] to-amber-50/40 dark:from-slate-800 dark:via-slate-800/95 dark:to-slate-900 select-none ${
        compact ? 'h-36 sm:h-40' : 'h-56 sm:h-64'
      } ${className}`}
    >
      {/* Subtle textbook grid lines */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.06] dark:opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(#475569 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      />

      <svg
        viewBox="0 0 300 175"
        className="relative w-full h-full"
        role="img"
        aria-label={sceneCue}
      >
        {renderArtwork()}
      </svg>

      {/* Bottom scene cue strip */}
      <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
        <span className="text-[11px] font-bold tracking-tight text-slate-700 dark:text-slate-200 bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700 px-2.5 py-0.5 rounded-md shadow-2xs truncate max-w-[82%]">
          {sceneCue}
        </span>
        {!isPlaying && (
          <span className="text-[10px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/90 px-2 py-0.5 rounded-md border border-rose-200 dark:border-rose-800">
            Tạm dừng
          </span>
        )}
      </div>
    </div>
  );
};
