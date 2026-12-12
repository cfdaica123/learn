import React from 'react';
import { VisualMotif } from '../data/transitiveData';

interface TransitiveIllustrationProps {
  motif: VisualMotif;
  variant: 'intransitive' | 'transitive';
  pairId?: string;
  className?: string;
}

const HandActor: React.FC<{ x: number; y: number; flip?: boolean; angle?: number }> = ({
  x,
  y,
  flip = false,
  angle = 0,
}) => (
  <g
    transform={`translate(${x}, ${y}) rotate(${angle}) scale(${flip ? -1 : 1}, 1)`}
    aria-hidden="true"
  >
    {/* Sleeve & forearm */}
    <rect x="-26" y="-8" width="14" height="16" rx="4" fill="#FB7185" />
    {/* Palm */}
    <rect x="-14" y="-7" width="14" height="14" rx="5" fill="#FFE4E6" stroke="#E11D48" strokeWidth="1.8" />
    {/* Fingers */}
    <rect x="-2" y="-6" width="12" height="4.2" rx="2" fill="#FFE4E6" stroke="#E11D48" strokeWidth="1.6" />
    <rect x="-2" y="-1" width="10" height="4" rx="2" fill="#FFE4E6" stroke="#E11D48" strokeWidth="1.6" />
    <rect x="-4" y="3.5" width="8" height="3.8" rx="1.8" fill="#FFE4E6" stroke="#E11D48" strokeWidth="1.5" />
    {/* Thumb */}
    <rect x="-10" y="-12" width="5" height="8" rx="2.5" transform="rotate(-20 -8 -8)" fill="#FFE4E6" stroke="#E11D48" strokeWidth="1.6" />
  </g>
);

const CameraFrameOverlay: React.FC = () => (
  <g stroke="#10B981" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.65" aria-hidden="true">
    {/* 4 viewfinder corners */}
    <path d="M12 20 V12 H20" />
    <path d="M200 12 H208 V20" />
    <path d="M12 100 V108 H20" />
    <path d="M200 108 H208 V100" />
    {/* Mini camera glyph top-left */}
    <rect x="18" y="16" width="16" height="11" rx="2.5" strokeWidth="1.5" fill="#D1FAE5" />
    <circle cx="26" cy="21.5" r="2.6" strokeWidth="1.4" fill="#FFFFFF" />
  </g>
);

const ForceArrow: React.FC<{
  x1: number | string;
  y1: number | string;
  x2: number | string;
  y2: number | string;
}> = ({ x1, y1, x2, y2 }) => {
  const nx1 = Number(x1);
  const ny1 = Number(y1);
  const nx2 = Number(x2);
  const ny2 = Number(y2);
  const angle = (Math.atan2(ny2 - ny1, nx2 - nx1) * 180) / Math.PI;
  return (
    <g aria-hidden="true">
      <line
        x1={nx1}
        y1={ny1}
        x2={nx2}
        y2={ny2}
        stroke="#E11D48"
        strokeWidth="2.2"
        strokeDasharray="3 2"
        strokeLinecap="round"
      />
      <polygon
        points="0,-4 7,0 0,4"
        fill="#E11D48"
        transform={`translate(${nx2}, ${ny2}) rotate(${angle})`}
      />
    </g>
  );
};

export const TransitiveIllustration: React.FC<TransitiveIllustrationProps> = ({
  motif,
  variant,
  pairId = '',
  className = '',
}) => {
  const isSelf = variant === 'intransitive';
  const strokeMain = isSelf ? '#065F46' : '#881337';
  const fillSoft = isSelf ? '#A7F3D0' : '#FECDD3';
  const accent = isSelf ? '#059669' : '#E11D48';

  const isClosing = pairId === 'core-02';
  const isLightOff = pairId === 'core-04';
  const isGoingOut = pairId === 'core-06';
  const isDown =
    pairId === 'core-13' ||
    pairId === 'garu-02' ||
    pairId === 'n2n1-04' ||
    pairId === 'kango-10' ||
    pairId === 'maru-06';
  const isCold = pairId === 'core-23';

  const renderScene = () => {
    switch (motif) {
      case 'door':
        return (
          <g>
            {/* Floor */}
            <line x1="42" y1="96" x2="178" y2="96" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
            {/* Door frame */}
            <rect x="80" y="24" width="54" height="72" rx="2" fill="#FFFFFF" stroke={strokeMain} strokeWidth="2.2" />
            {isClosing ? (
              <>
                <rect x="82" y="26" width="50" height="68" fill={fillSoft} stroke={strokeMain} strokeWidth="1.6" />
                <circle cx="123" cy="62" r="2.8" fill={accent} />
                {isSelf ? (
                  <path d="M142 46 Q152 58 142 70" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="3 2" />
                ) : (
                  <>
                    <ForceArrow x1="156" y1="62" x2="136" y2="62" />
                    <HandActor x={170} y={64} flip />
                  </>
                )}
              </>
            ) : (
              <>
                {/* Inner room dark/bright */}
                <rect x="83" y="27" width="48" height="68" fill={isSelf ? '#D1FAE5' : '#FFE4E6'} opacity="0.65" />
                {/* Swinging door leaf */}
                <polygon
                  points="82,26 118,34 118,88 82,94"
                  fill={fillSoft}
                  stroke={strokeMain}
                  strokeWidth="2"
                />
                <circle cx="111" cy="61" r="2.6" fill={accent} />
                {isSelf ? (
                  <path d="M56 54 Q66 48 74 54 M52 64 Q64 58 72 64" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" />
                ) : (
                  <>
                    <ForceArrow x1="138" y1="61" x2="120" y2="61" />
                    <HandActor x={156} y={63} flip />
                  </>
                )}
              </>
            )}
          </g>
        );

      case 'light':
        return (
          <g>
            {/* Bulb */}
            <path
              d="M95 54 A20 20 0 1 1 125 54 C125 63 118 67 118 74 H102 C102 67 95 63 95 54 Z"
              fill={isLightOff ? '#F1F5F9' : '#FEF08A'}
              stroke={strokeMain}
              strokeWidth="2.2"
            />
            <rect x="103" y="74" width="14" height="9" rx="2" fill="#CBD5E1" stroke={strokeMain} strokeWidth="1.8" />
            <line x1="106" y1="86" x2="114" y2="86" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
            {!isLightOff ? (
              <g stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round">
                <line x1="110" y1="12" x2="110" y2="20" />
                <line x1="78" y1="24" x2="84" y2="30" />
                <line x1="142" y1="24" x2="136" y2="30" />
                <line x1="70" y1="48" x2="78" y2="48" />
                <line x1="142" y1="48" x2="150" y2="48" />
              </g>
            ) : (
              <g stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="3 3" strokeLinecap="round">
                <line x1="88" y1="24" x2="94" y2="30" />
                <line x1="132" y1="24" x2="126" y2="30" />
              </g>
            )}
            {!isSelf && (
              <>
                <rect x="148" y="64" width="16" height="24" rx="3" fill="#FFFFFF" stroke={strokeMain} strokeWidth="1.8" />
                <rect x="153" y={isLightOff ? '76' : '69'} width="6" height="8" rx="1.5" fill={accent} />
                <HandActor x={182} y={76} flip />
              </>
            )}
          </g>
        );

      case 'box_in_out':
        return (
          <g>
            {/* Box */}
            <polygon points="74,56 138,56 146,94 66,94" fill={fillSoft} stroke={strokeMain} strokeWidth="2" />
            <path d="M74 56 L62 44 H98 M138 56 L150 44 H114" fill="none" stroke={strokeMain} strokeWidth="2" strokeLinejoin="round" />
            {/* Item */}
            <rect
              x="96"
              y={isGoingOut ? '26' : '40'}
              width="20"
              height="18"
              rx="3"
              fill="#FFFFFF"
              stroke={accent}
              strokeWidth="2.2"
            />
            {isSelf ? (
              <path
                d={isGoingOut ? 'M106 60 V22 M100 28 L106 20 L112 28' : 'M106 20 V48 M100 42 L106 50 L112 42'}
                fill="none"
                stroke={accent}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <>
                <ForceArrow
                  x1={isGoingOut ? 118 : 138}
                  y1={isGoingOut ? 42 : 28}
                  x2={isGoingOut ? 138 : 118}
                  y2={isGoingOut ? 24 : 44}
                />
                <HandActor x={156} y={32} flip />
              </>
            )}
          </g>
        );

      case 'clock_start_end':
        return (
          <g>
            <circle cx="96" cy="60" r="30" fill="#FFFFFF" stroke={strokeMain} strokeWidth="2.2" />
            <circle cx="96" cy="60" r="24" fill={fillSoft} opacity="0.45" />
            <line x1="96" y1="60" x2="96" y2="42" stroke={strokeMain} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="96" y1="60" x2="112" y2="66" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="96" cy="60" r="3.2" fill={strokeMain} />
            {isSelf ? (
              <path d="M134 42 A28 28 0 0 1 134 78" fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeDasharray="4 3" />
            ) : (
              <>
                <rect x="90" y="22" width="12" height="6" rx="2" fill={accent} />
                <ForceArrow x1="146" y1="30" x2="110" y2="25" />
                <HandActor x={166} y={34} flip />
              </>
            )}
          </g>
        );

      case 'vehicle_stop_move':
        return (
          <g>
            <line x1="32" y1="90" x2="188" y2="90" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
            {/* Car / Wheel */}
            <rect x="64" y="54" width="66" height="24" rx="6" fill={fillSoft} stroke={strokeMain} strokeWidth="2" />
            <path d="M74 54 L84 38 H114 L124 54 Z" fill="#FFFFFF" stroke={strokeMain} strokeWidth="2" />
            <circle cx="80" cy="80" r="9" fill="#FFFFFF" stroke={strokeMain} strokeWidth="2.2" />
            <circle cx="114" cy="80" r="9" fill="#FFFFFF" stroke={strokeMain} strokeWidth="2.2" />
            {isSelf ? (
              <path d="M44 62 H56 M40 70 H54" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            ) : (
              <>
                <ForceArrow x1="156" y1="62" x2="136" y2="62" />
                <HandActor x={174} y={62} flip />
              </>
            )}
          </g>
        );

      case 'align_books':
        return (
          <g>
            <line x1="46" y1="92" x2="174" y2="92" stroke={strokeMain} strokeWidth="2.2" strokeLinecap="round" />
            {[0, 1, 2, 3].map((i) => (
              <rect
                key={i}
                x={62 + i * 20}
                y={40 + (i % 2) * 4}
                width="14"
                height={50 - (i % 2) * 4}
                rx="2"
                fill={i === 2 ? accent : fillSoft}
                stroke={strokeMain}
                strokeWidth="1.8"
              />
            ))}
            {isSelf ? (
              <path d="M62 30 H136" stroke={accent} strokeWidth="1.8" strokeDasharray="3 3" strokeLinecap="round" />
            ) : (
              <>
                <ForceArrow x1="158" y1="46" x2="140" y2="52" />
                <HandActor x={174} y={48} flip />
              </>
            )}
          </g>
        );

      case 'search_key':
        return (
          <g>
            {/* Key */}
            <circle cx="88" cy="62" r="10" fill={fillSoft} stroke={strokeMain} strokeWidth="2.2" />
            <path d="M98 62 H126 V70 M116 62 V68" fill="none" stroke={strokeMain} strokeWidth="2.4" strokeLinecap="round" />
            {isSelf ? (
              <g stroke={accent} strokeWidth="2" strokeLinecap="round">
                <line x1="88" y1="38" x2="88" y2="44" />
                <line x1="68" y1="46" x2="73" y2="51" />
                <line x1="108" y1="46" x2="103" y2="51" />
              </g>
            ) : (
              <>
                <circle cx="138" cy="48" r="14" fill="#FFFFFF" fillOpacity="0.6" stroke={accent} strokeWidth="2.2" />
                <line x1="148" y1="58" x2="160" y2="70" stroke={accent} strokeWidth="3" strokeLinecap="round" />
                <HandActor x={176} y={76} flip />
              </>
            )}
          </g>
        );

      case 'drop_rise':
        return (
          <g>
            <line x1="46" y1="96" x2="174" y2="96" stroke={strokeMain} strokeWidth="1.8" strokeDasharray="4 3" />
            {/* Ball/Level */}
            <circle cx="96" cy={isDown ? '74' : '40'} r="13" fill={fillSoft} stroke={strokeMain} strokeWidth="2.2" />
            <path
              d={isDown ? 'M96 26 V54 M90 48 L96 56 L102 48' : 'M96 86 V58 M90 64 L96 56 L102 64'}
              fill="none"
              stroke={accent}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {!isSelf && (
              <>
                <ForceArrow x1="138" y1={isDown ? 44 : 74} x2="114" y2={isDown ? 64 : 48} />
                <HandActor x={158} y={isDown ? 42 : 76} flip />
              </>
            )}
          </g>
        );

      case 'wake_stand':
        return (
          <g>
            <line x1="48" y1="94" x2="172" y2="94" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
            {/* Stylized standing figure or building */}
            <rect x="84" y="42" width="28" height="52" rx="4" fill={fillSoft} stroke={strokeMain} strokeWidth="2" />
            <rect x="90" y="50" width="6" height="8" rx="1" fill="#FFFFFF" />
            <rect x="100" y="50" width="6" height="8" rx="1" fill="#FFFFFF" />
            <rect x="90" y="64" width="6" height="8" rx="1" fill="#FFFFFF" />
            <rect x="100" y="64" width="6" height="8" rx="1" fill="#FFFFFF" />
            {isSelf ? (
              <path d="M98 20 V34 M92 26 L98 18 L104 26" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <>
                <ForceArrow x1="146" y1="54" x2="118" y2="54" />
                <HandActor x={166} y={54} flip />
              </>
            )}
          </g>
        );

      case 'break_crack':
        return (
          <g>
            {/* Left & Right broken halves */}
            <path d="M62 60 A26 26 0 0 1 94 34 L88 54 L96 68 L84 88 A26 26 0 0 1 62 60 Z" fill={fillSoft} stroke={strokeMain} strokeWidth="2" />
            <path d="M104 34 A26 26 0 0 1 132 60 A26 26 0 0 1 94 88 L106 68 L98 54 Z" fill={fillSoft} stroke={strokeMain} strokeWidth="2" />
            {isSelf ? (
              <path d="M98 22 L95 30 M106 24 L102 32" stroke={accent} strokeWidth="2" strokeLinecap="round" />
            ) : (
              <>
                <ForceArrow x1="152" y1="42" x2="128" y2="52" />
                <HandActor x={168} y={38} flip />
              </>
            )}
          </g>
        );

      case 'fire_heat':
        return (
          <g>
            {/* Pot / Cup */}
            <rect x="74" y="48" width="52" height="36" rx="6" fill={fillSoft} stroke={strokeMain} strokeWidth="2.2" />
            <line x1="68" y1="48" x2="132" y2="48" stroke={strokeMain} strokeWidth="2.4" strokeLinecap="round" />
            {isCold ? (
              <g stroke="#0284C7" strokeWidth="2" strokeLinecap="round">
                <line x1="100" y1="22" x2="100" y2="40" />
                <line x1="92" y1="31" x2="108" y2="31" />
                <line x1="94" y1="25" x2="106" y2="37" />
                <line x1="106" y1="25" x2="94" y2="37" />
              </g>
            ) : (
              <>
                <path d="M88 38 Q92 30 88 22 M100 38 Q104 28 100 20 M112 38 Q116 30 112 22" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" />
                <path d="M88 94 Q94 84 100 94 Q106 84 112 94" fill="none" stroke="#F97316" strokeWidth="2.4" strokeLinecap="round" />
              </>
            )}
            {!isSelf && (
              <>
                <ForceArrow x1="156" y1="68" x2="132" y2="68" />
                <HandActor x={174} y={68} flip />
              </>
            )}
          </g>
        );

      case 'clean_stain':
        return (
          <g>
            <rect x="68" y="34" width="60" height="54" rx="8" fill="#FFFFFF" stroke={strokeMain} strokeWidth="2.2" />
            <circle cx="88" cy="54" r="7" fill={fillSoft} stroke={accent} strokeWidth="1.6" />
            <circle cx="108" cy="68" r="9" fill={fillSoft} stroke={accent} strokeWidth="1.6" />
            <circle cx="110" cy="48" r="4" fill={accent} opacity="0.6" />
            {!isSelf && (
              <>
                <ForceArrow x1="154" y1="54" x2="130" y2="54" />
                <HandActor x={172} y={54} flip />
              </>
            )}
          </g>
        );

      case 'spread_wave':
        return (
          <g>
            <circle cx="86" cy="60" r="8" fill={accent} />
            <path d="M102 46 A20 20 0 0 1 102 74" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M112 36 A32 32 0 0 1 112 84" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeDasharray="4 3" />
            <path d="M70 46 A20 20 0 0 0 70 74" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            {!isSelf && (
              <>
                <ForceArrow x1="150" y1="60" x2="126" y2="60" />
                <HandActor x={170} y={60} flip />
              </>
            )}
          </g>
        );

      case 'tree_tilt':
        return (
          <g>
            <line x1="42" y1="94" x2="178" y2="94" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
            <g transform="rotate(24 96 92)">
              <rect x="91" y="46" width="10" height="48" rx="3" fill="#D6D3D1" stroke={strokeMain} strokeWidth="1.8" />
              <circle cx="96" cy="40" r="18" fill={fillSoft} stroke={strokeMain} strokeWidth="2" />
            </g>
            {isSelf ? (
              <path d="M52 40 H74 M48 50 H70" stroke={accent} strokeWidth="2" strokeLinecap="round" />
            ) : (
              <>
                <ForceArrow x1="66" y1="46" x2="90" y2="50" />
                <HandActor x={50} y={46} />
              </>
            )}
          </g>
        );

      case 'water_flow':
        return (
          <g>
            <path
              d="M52 54 Q76 42 98 54 T144 54"
              fill="none"
              stroke={accent}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M56 70 Q80 58 102 70 T148 70"
              fill="none"
              stroke={fillSoft}
              strokeWidth="4"
              strokeLinecap="round"
            />
            {!isSelf && (
              <>
                <rect x="148" y="34" width="20" height="24" rx="4" transform="rotate(-25 158 46)" fill="#FFFFFF" stroke={strokeMain} strokeWidth="2" />
                <HandActor x={182} y={40} flip />
              </>
            )}
          </g>
        );

      case 'chart_trend':
        return (
          <g>
            <path d="M54 30 V88 H144" fill="none" stroke={strokeMain} strokeWidth="2.2" strokeLinecap="round" />
            <rect x="66" y={isDown ? '46' : '68'} width="14" height={isDown ? '42' : '20'} rx="2" fill={fillSoft} stroke={strokeMain} strokeWidth="1.6" />
            <rect x="90" y="56" width="14" height="32" rx="2" fill={fillSoft} stroke={strokeMain} strokeWidth="1.6" />
            <rect x="114" y={isDown ? '70' : '38'} width="14" height={isDown ? '18' : '50'} rx="2" fill={accent} stroke={strokeMain} strokeWidth="1.6" />
            {!isSelf && (
              <>
                <ForceArrow x1="158" y1={isDown ? 46 : 70} x2="132" y2={isDown ? 64 : 44} />
                <HandActor x={174} y={isDown ? 44 : 72} flip />
              </>
            )}
          </g>
        );

      case 'decision_stamp':
        return (
          <g>
            <rect x="64" y="28" width="56" height="68" rx="5" fill="#FFFFFF" stroke={strokeMain} strokeWidth="2" />
            <line x1="76" y1="44" x2="108" y2="44" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="76" y1="56" x2="104" y2="56" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="96" cy="76" r="10" fill={fillSoft} stroke={accent} strokeWidth="2.2" />
            <path d="M91 76 L95 80 L102 72" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            {!isSelf && (
              <>
                <ForceArrow x1="150" y1="72" x2="124" y2="75" />
                <HandActor x={170} y={72} flip />
              </>
            )}
          </g>
        );

      case 'transform_flip':
        return (
          <g>
            <rect x="54" y="42" width="32" height="32" rx="6" fill={fillSoft} stroke={strokeMain} strokeWidth="2" />
            <path d="M94 58 H114 M108 52 L116 58 L108 64" fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <polygon points="136,40 156,74 116,74" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2.2" strokeLinejoin="round" />
            {!isSelf && <HandActor x={176} y={56} flip />}
          </g>
        );

      case 'connect_split':
        return (
          <g>
            <rect x="56" y="48" width="38" height="22" rx="11" fill="none" stroke={strokeMain} strokeWidth="4" />
            <rect x="86" y="48" width="38" height="22" rx="11" fill="none" stroke={accent} strokeWidth="4" />
            {!isSelf && (
              <>
                <ForceArrow x1="154" y1="59" x2="128" y2="59" />
                <HandActor x={172} y={59} flip />
              </>
            )}
          </g>
        );

      case 'remain_pass':
      case 'crowd_stage':
      default:
        return (
          <g>
            <circle cx="80" cy="60" r="16" fill={fillSoft} stroke={strokeMain} strokeWidth="2" />
            <circle cx="110" cy="60" r="16" fill="#FFFFFF" stroke={accent} strokeWidth="2.2" strokeDasharray={isSelf ? 'none' : '4 2'} />
            <path d="M74 60 H86 M104 60 H116 M110 54 V66" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
            {!isSelf && (
              <>
                <ForceArrow x1="152" y1="60" x2="130" y2="60" />
                <HandActor x={172} y={60} flip />
              </>
            )}
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 220 120"
      className={`w-full h-auto select-none ${className}`}
      role="img"
      aria-label={
        isSelf
          ? 'Minh họa góc nhìn Máy ảnh — Tự động từ (trạng thái tự xảy ra)'
          : 'Minh họa góc nhìn Bàn tay — Tha động từ (có tác động lên đối tượng)'
      }
    >
      <rect
        x="4"
        y="4"
        width="212"
        height="112"
        rx="14"
        fill={isSelf ? '#ECFDF5' : '#FFF1F2'}
        stroke={isSelf ? '#A7F3D0' : '#FECDD3'}
        strokeWidth="1.5"
      />
      {isSelf && <CameraFrameOverlay />}
      {!isSelf && (
        <text
          x="18"
          y="24"
          fontSize="10"
          fontWeight="700"
          fill="#BE123C"
          opacity="0.85"
        >
          を · BÀN TAY
        </text>
      )}
      {isSelf && (
        <text
          x="40"
          y="25"
          fontSize="10"
          fontWeight="700"
          fill="#047857"
          opacity="0.85"
        >
          が · MÁY ẢNH
        </text>
      )}
      {renderScene()}
    </svg>
  );
};
