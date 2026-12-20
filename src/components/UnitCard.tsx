import type { MouseEvent } from 'react';
import { getEffectiveUnitStats } from '../data/balanceStore';
import {
  encodeUnitStarAndLevel,
  getCardEffectiveMaxLevel,
  getHeroExpToNext,
  UNIT_DEFINITIONS,
} from '../data/gameData';
import { OwnedCard } from '../types/game';
import { ChibiPortrait } from './ChibiPortrait';
import { VoxelCrossedSwordsIcon, VoxelLockIcon } from './LobbyIcons';

export function getHeroArchetypeLabel(
  unitId: string,
  attackType: string | undefined,
  hp: number,
  damage: number,
  speed: number
): string {
  const def = UNIT_DEFINITIONS[unitId];
  const atk = (attackType || '').toLowerCase();
  if (atk.includes('lan') || atk.includes('aoe') || atk.includes('phạm vi')) return 'Phạm vi';
  if (def?.isHealer) return 'Hỗ trợ';
  if (def?.isBuffer) return 'Tăng sức';
  if (def?.isRanged) return 'Tầm xa';
  if (speed >= 70) return 'Tốc độ';
  if (damage > 0 && hp / damage >= 6) return 'Đỡ đòn';
  return 'Tấn công';
}

export interface CardTierMeta {
  star: number;
  label: string;
  outerClass: string;
  innerStyle: string;
  headerBg: string;
  titleColor: string;
  subTextColor: string;
  statBoxClass: string;
  frameShadow: string;
  isRainbowBorder: boolean;
  isDiamond: boolean;
  isNether: boolean;
  isRainbow: boolean;
}

export function getCardTierMeta(star: number): CardTierMeta {
  const s = Math.max(1, Math.min(7, Math.floor(star || 1)));
  switch (s) {
    case 1:
      return {
        star: 1,
        label: 'Gỗ',
        outerClass: 'bg-[#8C6248] border-[#8C6248]',
        innerStyle: 'bg-[#5C4030]',
        headerBg: 'bg-slate-950/90 border-white/15',
        titleColor: 'text-white',
        subTextColor: 'text-white/80',
        statBoxClass: 'bg-slate-950/40 border-white/15 text-white',
        frameShadow: 'shadow-[0_3px_0_#0F172A]',
        isRainbowBorder: false,
        isDiamond: false,
        isNether: false,
        isRainbow: false,
      };
    case 2:
      return {
        star: 2,
        label: 'Đá',
        outerClass: 'bg-[#768394] border-[#768394]',
        innerStyle: 'bg-[#47515E]',
        headerBg: 'bg-slate-950/90 border-white/15',
        titleColor: 'text-white',
        subTextColor: 'text-white/80',
        statBoxClass: 'bg-slate-950/40 border-white/15 text-white',
        frameShadow: 'shadow-[0_3px_0_#0F172A]',
        isRainbowBorder: false,
        isDiamond: false,
        isNether: false,
        isRainbow: false,
      };
    case 3:
      return {
        star: 3,
        label: 'Sắt',
        outerClass: 'bg-[#94A3B8] border-[#94A3B8]',
        innerStyle: 'bg-[#4A586B]',
        headerBg: 'bg-slate-950/90 border-white/15',
        titleColor: 'text-white',
        subTextColor: 'text-white/80',
        statBoxClass: 'bg-slate-950/40 border-white/15 text-white',
        frameShadow: 'shadow-[0_3px_0_#0F172A]',
        isRainbowBorder: false,
        isDiamond: false,
        isNether: false,
        isRainbow: false,
      };
    case 4:
      return {
        star: 4,
        label: 'Vàng',
        outerClass: 'bg-[#D9A441] border-[#D9A441]',
        innerStyle: 'bg-[#5E471B]',
        headerBg: 'bg-slate-950/90 border-white/15',
        titleColor: 'text-white',
        subTextColor: 'text-white/80',
        statBoxClass: 'bg-slate-950/40 border-white/15 text-white',
        frameShadow: 'shadow-[0_3px_0_#0F172A]',
        isRainbowBorder: false,
        isDiamond: false,
        isNether: false,
        isRainbow: false,
      };
    case 5:
      return {
        star: 5,
        label: 'Kim cương',
        outerClass: 'bg-[#38BDF8] border-[#38BDF8]',
        innerStyle: 'bg-[#1F5466]',
        headerBg: 'bg-slate-950/90 border-white/15',
        titleColor: 'text-white',
        subTextColor: 'text-white/80',
        statBoxClass: 'bg-slate-950/40 border-white/15 text-white',
        frameShadow: 'shadow-[0_3px_0_#0F172A]',
        isRainbowBorder: false,
        isDiamond: false,
        isNether: false,
        isRainbow: false,
      };
    case 6:
      return {
        star: 6,
        label: 'Netherite',
        outerClass: 'bg-[#A78BFA] border-[#A78BFA]',
        innerStyle: 'bg-[#3B2D47]',
        headerBg: 'bg-slate-950/90 border-white/15',
        titleColor: 'text-white',
        subTextColor: 'text-white/80',
        statBoxClass: 'bg-slate-950/40 border-white/15 text-white',
        frameShadow: 'shadow-[0_3px_0_#0F172A]',
        isRainbowBorder: false,
        isDiamond: false,
        isNether: false,
        isRainbow: false,
      };
    default:
      return {
        star: 7,
        label: '7 Sao',
        outerClass: 'bg-[#FBBF24] border-[#FBBF24]',
        innerStyle: 'bg-[#2E3354]',
        headerBg: 'bg-slate-950/90 border-white/15',
        titleColor: 'text-white',
        subTextColor: 'text-white/80',
        statBoxClass: 'bg-slate-950/40 border-white/15 text-white',
        frameShadow: 'shadow-[0_3px_0_#0F172A]',
        isRainbowBorder: false,
        isDiamond: false,
        isNether: false,
        isRainbow: false,
      };
  }
}

export function StarDisplay({
  star,
  size = 'sm',
}: {
  star: number;
  size?: 'xxs' | 'xs' | 'sm' | 'md';
}) {
  const s = Math.max(1, Math.min(7, Math.floor(star || 1)));
  const basePx = size === 'xxs' ? 8 : size === 'xs' ? 11 : size === 'md' ? 16 : 13;

  // 6★ = 1 bright blue star · 7★ = 2 bright blue stars
  if (s >= 6) {
    const count = s === 7 ? 2 : 1;
    const bluePx = size === 'xxs' ? 10 : basePx + 2;
    return (
      <span className="inline-flex items-center justify-center gap-0.5 max-w-full" aria-label={`${s} sao`}>
        {Array.from({ length: count }).map((_, idx) => (
          <svg
            key={idx}
            width={bluePx}
            height={bluePx}
            viewBox="0 0 24 24"
            className="shrink-0"
          >
            <path
              d="M12 2.2L14.95 8.18L21.55 9.14L16.77 13.79L17.9 20.36L12 17.26L6.1 20.36L7.23 13.79L2.45 9.14L9.05 8.18L12 2.2Z"
              fill="#38BDF8"
              stroke="#0F172A"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M12 4.6L13.7 8.4L17.8 9L14.8 11.9L12 10.2V4.6Z"
              fill="#E0F2FE"
            />
          </svg>
        ))}
      </span>
    );
  }

  const px = s === 5 ? Math.max(8, basePx - 1) : basePx;

  return (
    <span className="inline-flex items-center justify-center gap-[0.5px] max-w-full" aria-label={`${s} sao`}>
      {Array.from({ length: s }).map((_, idx) => (
        <svg
          key={idx}
          width={px}
          height={px}
          viewBox="0 0 24 24"
          className="shrink-0"
        >
          <path
            d="M12 2.2L14.95 8.18L21.55 9.14L16.77 13.79L17.9 20.36L12 17.26L6.1 20.36L7.23 13.79L2.45 9.14L9.05 8.18L12 2.2Z"
            fill="#FFE14D"
            stroke="#0F172A"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M12 4.6L13.7 8.4L17.8 9L14.8 11.9L12 10.2V4.6Z"
            fill="#FFF7B2"
          />
        </svg>
      ))}
    </span>
  );
}

function CardSilhouette() {
  return (
    <svg viewBox="0 0 64 64" className="w-14 h-14 sm:w-16 sm:h-16" aria-hidden="true">
      <rect x="20" y="10" width="24" height="22" rx="2" fill="rgba(15,23,42,0.28)" stroke="#E2E8F0" strokeWidth="2.5" />
      <rect x="24" y="34" width="16" height="18" rx="1.5" fill="rgba(15,23,42,0.28)" stroke="#E2E8F0" strokeWidth="2.5" />
      <rect x="16" y="35" width="7" height="14" rx="1" fill="rgba(15,23,42,0.28)" stroke="#E2E8F0" strokeWidth="2" />
      <rect x="41" y="35" width="7" height="14" rx="1" fill="rgba(15,23,42,0.28)" stroke="#E2E8F0" strokeWidth="2" />
      <text
        x="32"
        y="26"
        textAnchor="middle"
        fontSize="13"
        fontWeight="900"
        fill="#FFFFFF"
        fontFamily="monospace"
      >
        ?
      </text>
    </svg>
  );
}

export function UnitCard({
  card,
  equippedSlot,
  onClick,
  compact = false,
  rail = false,
  previewName,
}: {
  card: OwnedCard;
  equippedSlot?: number | null;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  compact?: boolean;
  rail?: boolean;
  previewName?: string;
}) {
  const meta = getCardTierMeta(card.star);
  const rawEncoded = encodeUnitStarAndLevel(card.star, card.level);
  const def = UNIT_DEFINITIONS[card.unitId];
  const stats = def ? getEffectiveUnitStats(card.unitId, rawEncoded) : null;
  const displayName = previewName ?? stats?.name ?? card.unitId;
  const archetype = stats
    ? getHeroArchetypeLabel(card.unitId, stats.attackType, stats.hp, stats.damage, stats.speed)
    : 'Khác';
  const maxLevel = getCardEffectiveMaxLevel(card);
  const expPct =
    card.level >= maxLevel
      ? 100
      : Math.min(99, Math.round(((card.exp ?? 0) / getHeroExpToNext(card.level)) * 100));

  // Enlarged crisp portrait scaling filling the card cleanly without clipping head or feet
  const isBomOrKanh = card.unitId === 'bom' || card.unitId === 'kanh';
  const portraitScale = rail
    ? isBomOrKanh && card.star === 7
      ? 0.58
      : isBomOrKanh && card.star === 6
        ? 0.64
        : 0.86
    : compact
      ? isBomOrKanh && card.star === 7
        ? 0.46
        : isBomOrKanh && card.star === 6
          ? 0.52
          : 0.72
      : isBomOrKanh && card.star === 7
        ? 0.62
        : isBomOrKanh && card.star === 6
          ? 0.68
          : 0.9;

  const portraitAnchorY =
    card.unitId === 'kanh' && card.star >= 7
      ? 0.9
      : 0.96;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative rounded-xl p-[2px] border text-left transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer select-none ${
        meta.outerClass
      } ${meta.frameShadow} ${
        rail
          ? 'w-full h-full'
          : compact
            ? 'w-full h-[142px]'
            : 'w-full aspect-[3/4] max-h-[232px]'
      }`}
    >
      {/* Clean Flat Inner Card Surface */}
      <div
        className={`relative w-full h-full rounded-[10px] overflow-hidden flex flex-col justify-between ${meta.innerStyle}`}
      >
        {/* Equipped Battle Emblem (handcrafted voxel crossed-swords corner badge) */}
        {equippedSlot != null && (
          <span
            title={`Đang xuất trận (Ô ${equippedSlot + 1})`}
            className="absolute top-0 left-0 z-20 flex items-center justify-center pl-1 pr-1.5 py-0.5 rounded-br-lg bg-amber-600 border-r-2 border-b-2 border-[#0F172A]"
          >
            <VoxelCrossedSwordsIcon className="w-3.5 h-3.5" />
          </span>
        )}

        {/* TOP: Compact floating bright gold stars */}
        <div className="relative z-[5] flex items-center justify-center pt-1 px-1 min-h-[15px]">
          <StarDisplay star={card.star} size={rail ? 'xs' : compact ? 'xs' : 'sm'} />
        </div>

        {/* CENTER: Enlarged full-character portrait */}
        <div className="relative z-[4] flex-1 min-h-0 flex items-end justify-center px-0.5 pb-0.5">
          {def ? (
            <ChibiPortrait
              kind={card.unitId}
              width={rail ? 102 : compact ? 78 : 108}
              height={rail ? 88 : compact ? 66 : 92}
              anchorXRatio={0.5}
              anchorYRatio={portraitAnchorY}
              scale={portraitScale}
              animate={false}
              tierLevel={rawEncoded}
            />
          ) : (
            <CardSilhouette />
          )}
        </div>

        {/* BOTTOM: Crisp Dark Scrim Info Panel — Name, Archetype, Lv + EXP, AP/DMG, HP */}
        <div className="relative z-[5] shrink-0 bg-slate-950/90 border-t border-white/15 px-1.5 pt-1 pb-1 flex flex-col gap-[2px]">
          {/* Row 1: Name + compact voxel lock inline */}
          <div className="flex items-center justify-between gap-1 leading-none">
            <span className="font-display font-bold text-[10px] sm:text-[11px] text-white truncate">
              {displayName}
            </span>
            {card.locked && (
              <span title="Thẻ đang khóa" className="shrink-0">
                <VoxelLockIcon className="w-3 h-3" />
              </span>
            )}
          </div>

          {/* Row 2: Role Type + Lv */}
          <div className="flex items-center justify-between gap-1 text-[8px] sm:text-[9px] leading-none">
            <span className="font-sans font-semibold text-white/80 truncate">{archetype}</span>
            <span className="font-mono-num font-bold text-white shrink-0">
              Lv.{card.level}
            </span>
          </div>

          {/* EXP Bar */}
          <div className="w-full h-[3px] rounded-full bg-white/18 overflow-hidden">
            <div
              style={{ width: `${Math.max(4, expPct)}%` }}
              className="h-full bg-gradient-to-r from-amber-300 via-yellow-200 to-cyan-300"
            />
          </div>

          {/* Row 3: AP left · Damage right / Row 4: HP left · HP right */}
          {stats ? (
            <div className="flex flex-col pt-[1px] font-mono-num text-[9px] sm:text-[10px] leading-[1.2] text-white">
              <div className="flex items-center justify-between">
                <span className="text-white/70 font-semibold text-[8px]">AP</span>
                <span className="font-bold text-white">{stats.damage.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/70 font-semibold text-[8px]">HP</span>
                <span className="font-bold text-white">{stats.hp.toLocaleString()}</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between pt-[1px] font-mono-num text-[8px] text-white/80">
              <span>{card.star}★</span>
              <span>{equippedSlot != null ? 'Đang dùng' : 'Kho'}</span>
            </div>
          )}
        </div>
      </div>
    </button>
  );
}
