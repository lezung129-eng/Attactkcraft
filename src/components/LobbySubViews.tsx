import {
  ArrowLeft,
  Award,
  Check,
  Cloud,
  Lock,
  LogIn,
  LogOut,
  Sliders,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getEffectiveDistanceLevel, getEffectiveUnitStats, loadBalanceConfig } from '../data/balanceStore';
import {
  ALL_UNIT_IDS,
  DAILY_QUESTS,
  encodeUnitStarAndLevel,
  ENEMY_DEFINITIONS,
  getCardEffectiveMaxLevel,
  getCardStorageLimit,
  getDistanceLabel,
  getLevelMilestoneReward,
  getMapClearQuestReward,
  getMapClearedSubStage,
  getMsUntilNextDay,
  getMsUntilNextMonday,
  getStandardUpgradeCost,
  getStorageUpgradeCost,
  getSummonRepeatCost,
  isDailyFreeSummonAvailable,
  isSubStageUnlocked,
  normalizeQuestState,
  STAGES,
  SUMMON_BANNERS,
  SummonPackDef,
  UNIT_DEFINITIONS,
  WEEKLY_QUESTS,
} from '../data/gameData';
import {
  BiomeId,
  LobbyView,
  OwnedCard,
  PeriodQuestDefinition,
  PlayerProgress,
  QuestTab,
  SummonBatchResult,
  SummonTier,
  UnitId,
} from '../types/game';
import { ChibiPortrait } from './ChibiPortrait';
import {
  LobbySquadIcon,
  LobbySummonIcon,
  MinecraftDiamondIcon,
  MinecraftGoldIcon,
  MinecraftNetheriteIcon,
  QuestDailyCalendarIcon,
  QuestLevelBadgeIcon,
  QuestMapFlagIcon,
  QuestPvpSwordsIcon,
  UpgradeBaseHpIcon,
  UpgradeLightningCountIcon,
  UpgradeLightningDmgIcon,
  UpgradeMineralCapIcon,
  UpgradeMineralRateIcon,
  UpgradeStorageIcon,
  UpgradeTntCooldownIcon,
  UpgradeTntDamageIcon,
  VoxelBackIcon,
  VoxelChevronIcon,
  VoxelCloseIcon,
  VoxelCrossedSwordsIcon,
  VoxelDeployIcon,
  VoxelLockIcon,
  VoxelRecallIcon,
  VoxelSummonStarIcon,
  VoxelUnlockIcon,
  VoxelUpgradeArrowIcon,
} from './LobbyIcons';
import { getCardTierMeta, getHeroArchetypeLabel, StarDisplay, UnitCard } from './UnitCard';

/* ==================== SHARED SWIPE HELPER REMOVED (DIRECT SWIPE RAILS) ==================== */

/* ==================== BLOCKY MINECRAFT BIOME BACKDROP ==================== */
function MinecraftForestBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-[#0C3559] via-[#134E6F] to-[#0B2239]">
      {/* Sunbeam glow */}
      <div
        className="absolute -top-20 left-1/3 w-96 h-96 opacity-25"
        style={{
          background: 'radial-gradient(circle, #7DD3FC 0%, rgba(125,211,252,0) 70%)',
        }}
      />
      {/* Blocky Distant Clouds */}
      <div className="absolute top-10 left-[12%] w-24 h-4 bg-sky-200/15" />
      <div className="absolute top-7 left-[15%] w-12 h-3 bg-sky-200/15" />
      <div className="absolute top-14 right-[18%] w-28 h-4 bg-sky-200/15" />

      {/* Blocky Minecraft Forest Silhouette */}
      <svg
        viewBox="0 0 1200 400"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 w-full h-[65%] opacity-45"
      >
        {/* Distant hills */}
        <rect x="0" y="250" width="1200" height="150" fill="#0A2E36" />
        <rect x="80" y="210" width="240" height="60" fill="#0D3B44" />
        <rect x="780" y="195" width="320" height="75" fill="#0D3B44" />

        {/* Blocky Left Oak Trees */}
        <rect x="45" y="160" width="26" height="180" fill="#3E2723" />
        <rect x="10" y="75" width="96" height="90" fill="#14532D" />
        <rect x="26" y="55" width="64" height="30" fill="#166534" />

        <rect x="175" y="200" width="22" height="140" fill="#3E2723" />
        <rect x="145" y="130" width="84" height="76" fill="#15803D" />

        {/* Blocky Right Oak & Spruce Trees */}
        <rect x="1095" y="145" width="28" height="200" fill="#3E2723" />
        <rect x="1055" y="65" width="108" height="88" fill="#14532D" />
        <rect x="1075" y="45" width="68" height="25" fill="#166534" />

        <rect x="960" y="190" width="22" height="150" fill="#3E2723" />
        <rect x="928" y="120" width="88" height="74" fill="#15803D" />

        {/* Foreground grass strip */}
        <rect x="0" y="340" width="1200" height="60" fill="#166534" />
        <rect x="0" y="330" width="1200" height="14" fill="#22C55E" />
      </svg>
    </div>
  );
}

/* ==================== SHARED SUB-VIEW SHELL ==================== */
interface SubViewShellProps {
  title: string;
  gold: number;
  diamonds: number;
  netheriteIngots?: number;
  rightExtra?: React.ReactNode;
  onBack: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

function SubViewShell({
  title,
  gold,
  diamonds,
  netheriteIngots = 0,
  rightExtra,
  onBack,
  footer,
  children,
}: SubViewShellProps) {
  return (
    <div className="relative w-full h-full flex flex-col text-white overflow-hidden">
      <MinecraftForestBackdrop />

      {/* Top Header — clean title + 3 synced Minecraft currency tiles */}
      <header className="relative z-10 shrink-0 flex items-center justify-between gap-2 px-3 sm:px-5 pt-2.5 pb-1.5">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <button
            onClick={onBack}
            className="voxel-btn w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-800/90 flex items-center justify-center text-white cursor-pointer shrink-0"
            title="Quay lại"
          >
            <VoxelBackIcon className="w-5 h-5" />
          </button>
          <h2 className="font-display text-lg sm:text-xl font-bold text-white text-stroke-dark truncate">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {rightExtra}
          <div className="voxel-panel flex items-center gap-1.5 bg-amber-950/90 border-amber-400/80 rounded-xl px-2 sm:px-3 py-1">
            <MinecraftGoldIcon className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
            <span className="font-mono-num text-[11px] sm:text-sm font-bold text-white text-stroke-dark">
              {gold.toLocaleString()}
            </span>
          </div>
          <div className="voxel-panel flex items-center gap-1.5 bg-cyan-950/90 border-cyan-400/80 rounded-xl px-2 sm:px-3 py-1">
            <MinecraftDiamondIcon className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
            <span className="font-mono-num text-[11px] sm:text-sm font-bold text-white text-stroke-dark">
              {diamonds.toLocaleString()}
            </span>
          </div>
          <div className="voxel-panel flex items-center gap-1.5 bg-stone-900/92 border-stone-500/90 rounded-xl px-2 sm:px-3 py-1">
            <MinecraftNetheriteIcon className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
            <span className="font-mono-num text-[11px] sm:text-sm font-bold text-white text-stroke-dark">
              {Math.max(0, Math.floor(netheriteIngots)).toLocaleString()}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col">{children}</main>

      {/* Optional Footer Bar */}
      {footer && (
        <footer className="relative z-10 shrink-0 px-3 sm:px-5 pb-2.5 pt-1">{footer}</footer>
      )}
    </div>
  );
}

/* ==================== 1. ĐỘI HÌNH (COMPACT MOBILE DOCK + SWIPE RAIL + DOCKED MENU) ==================== */
interface AnchorRect {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

interface AnchorMenuState {
  cardUid: string;
  source: 'rail' | 'slot';
  rect: AnchorRect;
}

export function SquadView({
  progress,
  onEquipCard,
  onUnequipCard,
  onToggleLockCard,
  onOpenUpgradeModal,
  onSellCard: _onSellCard,
  onNavigate,
  onQuickBattle,
  onBack,
}: {
  progress: PlayerProgress;
  onEquipCard: (cardUid: string) => void;
  onUnequipCard: (cardUid: string) => void;
  onToggleLockCard: (cardUid: string) => void;
  onOpenUpgradeModal: (cardUid: string) => void;
  onSellCard: (cardUid: string) => void;
  onNavigate: (view: LobbyView) => void;
  onQuickBattle: () => void;
  onBack: () => void;
}) {
  void _onSellCard;
  const [anchorMenu, setAnchorMenu] = useState<AnchorMenuState | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);

  const storageLimit = getCardStorageLimit(progress.storageLevel);
  const ownedCards = progress.ownedCards ?? [];
  const squadCardIds = progress.squadCardIds ?? [];

  // Sort equipped cards FIRST (slot 0..4), then unequipped cards by star desc, level desc, uid asc
  const sortedCards = useMemo(() => {
    const squadIndex = new Map<string, number>();
    squadCardIds.forEach((uid, idx) => squadIndex.set(uid, idx));
    return [...ownedCards].sort((a, b) => {
      const aSlot = squadIndex.has(a.uid) ? squadIndex.get(a.uid)! : Number.POSITIVE_INFINITY;
      const bSlot = squadIndex.has(b.uid) ? squadIndex.get(b.uid)! : Number.POSITIVE_INFINITY;
      if (aSlot !== bSlot) return aSlot - bSlot;
      if (b.star !== a.star) return b.star - a.star;
      if (b.level !== a.level) return b.level - a.level;
      return a.uid.localeCompare(b.uid);
    });
  }, [ownedCards, squadCardIds]);

  const cardByUid = useMemo(() => {
    const map = new Map<string, OwnedCard>();
    for (const c of ownedCards) map.set(c.uid, c);
    return map;
  }, [ownedCards]);

  useEffect(() => {
    if (!anchorMenu) return;
    const handleDismiss = () => setAnchorMenu(null);
    window.addEventListener('resize', handleDismiss);
    return () => window.removeEventListener('resize', handleDismiss);
  }, [anchorMenu]);

  const closeMenu = () => setAnchorMenu(null);

  const openAnchoredMenu = (
    cardUid: string,
    source: 'rail' | 'slot',
    target: HTMLButtonElement
  ) => {
    if (anchorMenu && anchorMenu.cardUid === cardUid && anchorMenu.source === source) {
      setAnchorMenu(null);
      return;
    }
    const r = target.getBoundingClientRect();
    setAnchorMenu({
      cardUid,
      source,
      rect: {
        top: r.top,
        left: r.left,
        right: r.right,
        bottom: r.bottom,
        width: r.width,
        height: r.height,
      },
    });
  };

  const scrollRail = (dir: -1 | 1) => {
    setAnchorMenu(null);
    railRef.current?.scrollBy({ left: dir * 240, behavior: 'smooth' });
  };

  const activeCard = anchorMenu ? cardByUid.get(anchorMenu.cardUid) ?? null : null;
  const activeEquippedSlot = activeCard ? squadCardIds.indexOf(activeCard.uid) : -1;
  const activeIsEquipped = activeEquippedSlot !== -1;
  const activeIsLocked = Boolean(activeCard?.locked);
  const activeMaxLv = activeCard ? getCardEffectiveMaxLevel(activeCard) : 20;
  const activeCanEvolve = Boolean(
    activeCard && activeCard.star < 7 && activeCard.level >= activeMaxLv
  );
  const squadFull = squadCardIds.length >= 5;

  // Compute overlaid anchored panel placement with pointer arrow aimed straight at the tapped card/slot
  let menuStyle: React.CSSProperties | undefined;
  let arrowSide: 'left' | 'right' | 'top' = 'left';
  let arrowOffset = 32;
  if (anchorMenu && activeCard && typeof window !== 'undefined') {
    const PANEL_W = 128;
    const PANEL_EST_H = 166;
    const GAP = 10;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const r = anchorMenu.rect;

    if (anchorMenu.source === 'rail') {
      const fitsRight = r.right + GAP + PANEL_W <= vw - 8;
      const left = fitsRight
        ? Math.min(vw - PANEL_W - 8, Math.round(r.right + GAP))
        : Math.max(8, Math.round(r.left - GAP - PANEL_W));
      const top = Math.max(8, Math.min(Math.round(r.top + 6), vh - PANEL_EST_H - 8));
      menuStyle = { top, left, width: PANEL_W };
      arrowSide = fitsRight ? 'left' : 'right';
      const targetCenterY = r.top + r.height * 0.4;
      arrowOffset = Math.max(16, Math.min(PANEL_EST_H - 24, Math.round(targetCenterY - top)));
    } else {
      const centeredLeft = Math.round(r.left + r.width / 2 - PANEL_W / 2);
      const left = Math.max(8, Math.min(centeredLeft, vw - PANEL_W - 8));
      const top = Math.max(8, Math.min(Math.round(r.bottom + GAP), vh - PANEL_EST_H - 8));
      menuStyle = { top, left, width: PANEL_W };
      arrowSide = 'top';
      const targetCenterX = r.left + r.width / 2;
      arrowOffset = Math.max(18, Math.min(PANEL_W - 22, Math.round(targetCenterX - left)));
    }
  }

  return (
    <SubViewShell
      title="Đội hình"
      gold={progress.gold}
      diamonds={progress.diamonds}
      netheriteIngots={progress.netheriteIngots}
      onBack={onBack}
      footer={
        <div className="flex items-center justify-center gap-3 sm:gap-4 max-w-[340px] sm:max-w-[380px] mx-auto">
          <button
            type="button"
            onClick={() => onNavigate('SUMMON')}
            className="voxel-btn flex-1 min-h-[38px] sm:min-h-[42px] py-1.5 px-4 rounded-xl bg-gradient-to-b from-violet-500 to-purple-700 text-white font-display font-bold text-sm sm:text-[15px] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <VoxelSummonStarIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0" />
            <span className="text-stroke-dark">Chiêu mộ</span>
          </button>
          <button
            type="button"
            onClick={onQuickBattle}
            className="voxel-btn flex-1 min-h-[38px] sm:min-h-[42px] py-1.5 px-5 rounded-xl bg-gradient-to-b from-amber-500 via-orange-500 to-orange-600 text-white font-display font-bold text-sm sm:text-[15px] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <VoxelCrossedSwordsIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0" />
            <span className="text-stroke-dark">Chiến đấu</span>
          </button>
        </div>
      }
    >
      <div className="flex-1 min-h-0 flex flex-col justify-between gap-1 sm:gap-1.5">
        {/* 1. Compact Framed 5-Slot Lineup Dock (bright gold stars on top, head gap inside dark box, mineral cost only) */}
        <section className="shrink-0 px-4 sm:px-6 pt-0.5">
          <div className="max-w-[390px] sm:max-w-[450px] md:max-w-[510px] mx-auto w-full rounded-xl bg-slate-950/75 border-2 border-slate-600/80 px-1.5 sm:px-2 py-1 shadow-[0_5px_14px_rgba(0,0,0,0.45)]">
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {[0, 1, 2, 3, 4].map((slotIdx) => {
                const cardUid = squadCardIds[slotIdx];
                const card = cardUid ? cardByUid.get(cardUid) : undefined;
                if (!card) {
                  return (
                    <div
                      key={slotIdx}
                      className="h-[58px] sm:h-[66px] md:h-[72px] rounded-lg bg-slate-900/75 border-2 border-dashed border-white/25 flex items-center justify-center text-white/55 font-mono-num text-base font-bold"
                    >
                      +
                    </div>
                  );
                }

                const meta = getCardTierMeta(card.star);
                const raw = encodeUnitStarAndLevel(card.star, card.level);
                const def = UNIT_DEFINITIONS[card.unitId];
                const heroStats = def ? getEffectiveUnitStats(card.unitId, raw) : null;
                const cost = heroStats?.cost ?? def?.cost ?? 0;
                const isBomOrKanh = card.unitId === 'bom' || card.unitId === 'kanh';
                // Exact head-gap calibration on height=44 canvas: leaves ~6px gap above head/crown/halo
                const faceScale =
                  card.unitId === 'kanh' && card.star >= 7
                    ? 0.4
                    : card.unitId === 'bom' && card.star >= 7
                      ? 0.43
                      : isBomOrKanh && card.star === 6
                        ? 0.46
                        : isBomOrKanh
                          ? 0.48
                          : 0.52;
                const faceAnchorY = isBomOrKanh && card.star >= 6 ? 1.0 : 1.01;
                const isSelectedSlot =
                  anchorMenu?.source === 'slot' && anchorMenu.cardUid === card.uid;

                return (
                  <button
                    key={card.uid}
                    type="button"
                    onClick={(e) => openAnchoredMenu(card.uid, 'slot', e.currentTarget)}
                    className={`group relative h-[58px] sm:h-[66px] md:h-[72px] rounded-lg p-[2px] border flex flex-col cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.96] ${
                      meta.outerClass
                    } ${isSelectedSlot ? 'ring-2 ring-amber-300' : ''}`}
                  >
                    {/* Top bright gold stars bar */}
                    <div className="shrink-0 h-[11px] sm:h-[12px] flex items-center justify-center px-0.5 leading-none">
                      <StarDisplay star={card.star} size="xxs" />
                    </div>

                    {/* Dark inner portrait box with breathing room above the head */}
                    <div className="relative flex-1 min-h-0 w-full rounded-[5px] bg-slate-950 overflow-hidden flex items-end justify-center">
                      {def ? (
                        <ChibiPortrait
                          kind={card.unitId}
                          width={78}
                          height={44}
                          anchorXRatio={0.5}
                          anchorYRatio={faceAnchorY}
                          scale={faceScale}
                          animate={false}
                          tierLevel={raw}
                        />
                      ) : (
                        <span className="font-mono-num font-bold text-xs text-white self-center">?</span>
                      )}

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3.5 bg-gradient-to-t from-slate-950/95 via-slate-950/65 to-transparent" />

                      <span className="absolute bottom-[1px] inset-x-0 text-center font-mono-num text-[10px] sm:text-[11px] font-bold text-white text-stroke-dark leading-none">
                        {cost}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 2. Compact Single-Row Horizontal Swipeable Card Rail (Equipped first, then star desc; safe-area left/right offset) */}
        <section className="relative flex-1 min-h-0 flex items-center w-full py-1">
          <button
            type="button"
            onClick={() => scrollRail(-1)}
            aria-label="Lướt trái"
            className="hidden md:flex absolute left-2 z-20 w-9 h-14 rounded-xl bg-slate-950/65 hover:bg-slate-950/90 text-white items-center justify-center cursor-pointer transition-colors"
          >
            <VoxelChevronIcon dir="left" className="w-5 h-5" />
          </button>

          {/* Soft side fade scrims */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-5 sm:w-9 bg-gradient-to-r from-[#0C2F4C]/75 to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-5 sm:w-9 bg-gradient-to-l from-[#0C2F4C]/75 to-transparent z-10" />

          {sortedCards.length === 0 ? (
            <div className="w-full flex flex-col items-center justify-center text-center gap-2 px-6">
              <LobbySummonIcon className="w-11 h-11 opacity-85" />
              <p className="font-display font-bold text-sm text-white">
                Kho thẻ trống ({ownedCards.length}/{storageLimit})
              </p>
            </div>
          ) : (
            <div
              ref={railRef}
              onScroll={() => {
                if (anchorMenu) setAnchorMenu(null);
              }}
              className="w-full h-full flex flex-nowrap items-center gap-2.5 sm:gap-3 overflow-x-auto overflow-y-hidden snap-x snap-mandatory pl-[max(1.75rem,env(safe-area-inset-left))] pr-[max(1.75rem,env(safe-area-inset-right))] sm:px-12 py-1 touch-pan-x"
            >
              {sortedCards.map((card) => {
                const slot = squadCardIds.indexOf(card.uid);
                const isSelectedRail =
                  anchorMenu?.source === 'rail' && anchorMenu.cardUid === card.uid;
                return (
                  <div
                    key={card.uid}
                    className={`shrink-0 snap-start w-[104px] sm:w-[116px] md:w-[126px] h-[168px] sm:h-[186px] md:h-[202px] max-h-full flex items-center rounded-xl transition-shadow ${
                      isSelectedRail ? 'ring-2 ring-amber-300' : ''
                    }`}
                  >
                    <UnitCard
                      card={card}
                      rail
                      equippedSlot={slot !== -1 ? slot : null}
                      onClick={(e) => openAnchoredMenu(card.uid, 'rail', e.currentTarget)}
                    />
                  </div>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label="Lướt phải"
            className="hidden md:flex absolute right-2 z-20 w-9 h-14 rounded-xl bg-slate-950/65 hover:bg-slate-950/90 text-white items-center justify-center cursor-pointer transition-colors"
          >
            <VoxelChevronIcon dir="right" className="w-5 h-5" />
          </button>
        </section>
      </div>

      {/* OVERLAID CARD-ATTACHED ACTION PANEL WITH POINTER ARROW (Nạp/Rút · Nâng cấp · Khóa · Đóng) */}
      {anchorMenu &&
        activeCard &&
        menuStyle &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-[70] bg-slate-950/30"
              onClick={closeMenu}
              aria-hidden="true"
            />
            <div
              style={menuStyle}
              onClick={(e) => e.stopPropagation()}
              className="fixed z-[80] rounded-xl bg-slate-900 border-2 border-amber-300 shadow-[0_12px_32px_rgba(0,0,0,0.75)] p-1.5 flex flex-col gap-1.5"
            >
              {/* Crisp triangular pointer arrow pointing straight at the tapped card or slot */}
              {arrowSide === 'left' && (
                <>
                  <span
                    aria-hidden="true"
                    style={{ top: arrowOffset }}
                    className="pointer-events-none absolute -left-[10px] -translate-y-1/2 w-0 h-0 border-y-[8px] border-y-transparent border-r-[10px] border-r-amber-300"
                  />
                  <span
                    aria-hidden="true"
                    style={{ top: arrowOffset }}
                    className="pointer-events-none absolute -left-[7px] -translate-y-1/2 w-0 h-0 border-y-[6px] border-y-transparent border-r-[8px] border-r-slate-900"
                  />
                </>
              )}
              {arrowSide === 'right' && (
                <>
                  <span
                    aria-hidden="true"
                    style={{ top: arrowOffset }}
                    className="pointer-events-none absolute -right-[10px] -translate-y-1/2 w-0 h-0 border-y-[8px] border-y-transparent border-l-[10px] border-l-amber-300"
                  />
                  <span
                    aria-hidden="true"
                    style={{ top: arrowOffset }}
                    className="pointer-events-none absolute -right-[7px] -translate-y-1/2 w-0 h-0 border-y-[6px] border-y-transparent border-l-[8px] border-l-slate-900"
                  />
                </>
              )}
              {arrowSide === 'top' && (
                <>
                  <span
                    aria-hidden="true"
                    style={{ left: arrowOffset }}
                    className="pointer-events-none absolute -top-[10px] -translate-x-1/2 w-0 h-0 border-x-[8px] border-x-transparent border-b-[10px] border-b-amber-300"
                  />
                  <span
                    aria-hidden="true"
                    style={{ left: arrowOffset }}
                    className="pointer-events-none absolute -top-[7px] -translate-x-1/2 w-0 h-0 border-x-[6px] border-x-transparent border-b-[8px] border-b-slate-900"
                  />
                </>
              )}

              {/* 1. Nạp / Rút — immediately closes panel on click */}
              <button
                type="button"
                disabled={!activeIsEquipped && squadFull}
                onClick={() => {
                  if (activeIsEquipped) onUnequipCard(activeCard.uid);
                  else onEquipCard(activeCard.uid);
                  closeMenu();
                }}
                className={`voxel-btn w-full min-h-[34px] px-2 py-1 rounded-lg font-display font-bold text-[11px] text-white flex items-center gap-1.5 whitespace-nowrap ${
                  !activeIsEquipped && squadFull
                    ? 'bg-slate-700/80 text-white/50 cursor-not-allowed'
                    : activeIsEquipped
                      ? 'bg-orange-600 cursor-pointer'
                      : 'bg-emerald-600 cursor-pointer'
                }`}
              >
                {activeIsEquipped ? (
                  <VoxelRecallIcon className="w-4 h-4 shrink-0" />
                ) : (
                  <VoxelDeployIcon className="w-4 h-4 shrink-0" />
                )}
                <span className="text-stroke-dark">
                  {activeIsEquipped ? 'Rút' : squadFull ? 'Đội đầy' : 'Nạp'}
                </span>
              </button>

              {/* 2. Nâng cấp / Tiến hóa */}
              <button
                type="button"
                onClick={() => {
                  const uid = activeCard.uid;
                  closeMenu();
                  onOpenUpgradeModal(uid);
                }}
                className={`voxel-btn w-full min-h-[34px] px-2 py-1 rounded-lg font-display font-bold text-[11px] text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  activeCanEvolve
                    ? 'bg-gradient-to-b from-rose-500 to-red-700'
                    : 'bg-amber-600'
                }`}
              >
                <VoxelUpgradeArrowIcon className="w-4 h-4 shrink-0" />
                <span className="text-stroke-dark">
                  {activeCanEvolve ? 'Tiến hóa' : 'Nâng cấp'}
                </span>
              </button>

              {/* 3. Khóa / Mở khóa */}
              <button
                type="button"
                onClick={() => onToggleLockCard(activeCard.uid)}
                className={`voxel-btn w-full min-h-[34px] px-2 py-1 rounded-lg font-display font-bold text-[11px] text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  activeIsLocked ? 'bg-sky-600' : 'bg-slate-700'
                }`}
              >
                {activeIsLocked ? (
                  <VoxelLockIcon className="w-4 h-4 shrink-0" />
                ) : (
                  <VoxelUnlockIcon className="w-4 h-4 shrink-0" />
                )}
                <span className="text-stroke-dark">
                  {activeIsLocked ? 'Mở khóa' : 'Khóa'}
                </span>
              </button>

              {/* 4. Đóng */}
              <button
                type="button"
                onClick={closeMenu}
                className="voxel-btn w-full min-h-[32px] px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-display font-bold text-[11px] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <VoxelCloseIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="text-stroke-dark">Đóng</span>
              </button>
            </div>
          </>,
          document.body
        )}
    </SubViewShell>
  );
}

/* ==================== 2. NÂNG CẤP (8 SYSTEM UPGRADE CARDS) ==================== */
type SystemUpgradeKind =
  | 'mineral'
  | 'mineralCap'
  | 'tntCooldown'
  | 'tntDamage'
  | 'base'
  | 'storage'
  | 'lightningDamage'
  | 'lightningCount';

export function UpgradesView({
  progress,
  onUpgradeGlobal,
  onQuickBattle,
  onBack,
}: {
  progress: PlayerProgress;
  onUpgradeGlobal: (kind: SystemUpgradeKind) => void;
  onQuickBattle: () => void;
  onBack: () => void;
}) {
  const storageLv = progress.storageLevel || 1;
  const mineralLv = progress.mineralLevel || 1;
  const mineralCapLv = progress.mineralCapLevel || 1;
  const tntCooldownLv = progress.tntCooldownLevel || 1;
  const tntDamageLv = progress.tntDamageLevel || 1;
  const baseLv = progress.baseLevel || 1;
  const lightningDmgLv = progress.lightningDamageLevel || 1;
  const lightningCountLv = progress.lightningCountLevel || 1;

  const systemCards: {
    key: SystemUpgradeKind;
    title: string;
    level: number;
    displayLevel: number;
    maxLevel: number;
    cost: number;
    currency: 'GOLD' | 'DIAMOND';
    accentBorder: string;
    iconBg: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: 'mineral',
      title: 'Tốc độ sản xuất khoáng',
      level: mineralLv,
      displayLevel: Math.min(100, mineralLv),
      maxLevel: 100,
      cost: getStandardUpgradeCost(mineralLv),
      currency: 'GOLD',
      accentBorder: 'border-cyan-500/80',
      iconBg: 'bg-cyan-950/60',
      icon: <UpgradeMineralRateIcon className="w-[62px] h-[62px] sm:w-[70px] sm:h-[70px]" />,
    },
    {
      key: 'mineralCap',
      title: 'Kho chứa khoáng',
      level: mineralCapLv,
      displayLevel: Math.min(100, mineralCapLv),
      maxLevel: 100,
      cost: getStandardUpgradeCost(mineralCapLv),
      currency: 'GOLD',
      accentBorder: 'border-emerald-500/80',
      iconBg: 'bg-emerald-950/60',
      icon: <UpgradeMineralCapIcon className="w-[62px] h-[62px] sm:w-[70px] sm:h-[70px]" />,
    },
    {
      key: 'tntCooldown',
      title: 'Tốc độ hồi TNT',
      level: tntCooldownLv,
      displayLevel: Math.min(100, tntCooldownLv),
      maxLevel: 100,
      cost: getStandardUpgradeCost(tntCooldownLv),
      currency: 'GOLD',
      accentBorder: 'border-orange-500/80',
      iconBg: 'bg-orange-950/60',
      icon: <UpgradeTntCooldownIcon className="w-[62px] h-[62px] sm:w-[70px] sm:h-[70px]" />,
    },
    {
      key: 'tntDamage',
      title: 'Sát thương TNT',
      level: tntDamageLv,
      displayLevel: Math.min(100, tntDamageLv),
      maxLevel: 100,
      cost: getStandardUpgradeCost(tntDamageLv),
      currency: 'GOLD',
      accentBorder: 'border-rose-500/80',
      iconBg: 'bg-rose-950/60',
      icon: <UpgradeTntDamageIcon className="w-[62px] h-[62px] sm:w-[70px] sm:h-[70px]" />,
    },
    {
      key: 'base',
      title: 'Máu nhà chính',
      level: baseLv,
      displayLevel: Math.min(100, baseLv),
      maxLevel: 100,
      cost: getStandardUpgradeCost(baseLv),
      currency: 'GOLD',
      accentBorder: 'border-sky-500/80',
      iconBg: 'bg-sky-950/60',
      icon: <UpgradeBaseHpIcon className="w-[62px] h-[62px] sm:w-[70px] sm:h-[70px]" />,
    },
    {
      key: 'storage',
      title: 'Giới hạn kho thẻ',
      level: storageLv,
      displayLevel: Math.min(70, storageLv),
      maxLevel: 70,
      cost: getStorageUpgradeCost(storageLv),
      currency: 'DIAMOND',
      accentBorder: 'border-amber-500/80',
      iconBg: 'bg-amber-950/60',
      icon: <UpgradeStorageIcon className="w-[62px] h-[62px] sm:w-[70px] sm:h-[70px]" />,
    },
    {
      key: 'lightningDamage',
      title: 'Sát thương tia sét',
      level: lightningDmgLv,
      displayLevel: Math.min(100, lightningDmgLv),
      maxLevel: 100,
      cost: getStandardUpgradeCost(lightningDmgLv),
      currency: 'GOLD',
      accentBorder: 'border-yellow-400/80',
      iconBg: 'bg-yellow-950/60',
      icon: <UpgradeLightningDmgIcon className="w-[62px] h-[62px] sm:w-[70px] sm:h-[70px]" />,
    },
    {
      key: 'lightningCount',
      title: 'Số lượng tia sét',
      level: lightningCountLv,
      displayLevel: Math.min(100, lightningCountLv),
      maxLevel: 100,
      cost: getStandardUpgradeCost(lightningCountLv),
      currency: 'GOLD',
      accentBorder: 'border-indigo-400/80',
      iconBg: 'bg-indigo-950/60',
      icon: <UpgradeLightningCountIcon className="w-[62px] h-[62px] sm:w-[70px] sm:h-[70px]" />,
    },
  ];

  return (
    <SubViewShell
      title="Nâng cấp"
      gold={progress.gold}
      diamonds={progress.diamonds}
      netheriteIngots={progress.netheriteIngots}
      onBack={onBack}
      footer={
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={onQuickBattle}
            className="voxel-btn min-w-[180px] sm:min-w-[210px] min-h-[38px] sm:min-h-[42px] py-1.5 px-7 rounded-xl bg-gradient-to-b from-amber-400 via-orange-500 to-orange-600 text-white font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap shadow-[0_4px_0_#7C2D12,0_6px_16px_rgba(249,115,22,0.4)] hover:brightness-105 active:translate-y-0.5"
          >
            <VoxelCrossedSwordsIcon className="w-4 h-4 sm:w-[19px] sm:h-[19px] shrink-0" />
            <span className="text-stroke-dark tracking-wide">Chiến đấu</span>
          </button>
        </div>
      }
    >
      <div className="w-full h-full flex flex-nowrap items-center gap-2.5 sm:gap-3.5 overflow-x-auto overflow-y-hidden snap-x snap-mandatory pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] sm:px-8 py-2 touch-pan-x no-scrollbar">
        {systemCards.map((card) => {
          const isStorage = card.key === 'storage';
          const maxed = isStorage ? card.level >= 71 : card.level >= card.maxLevel;
          const balance = card.currency === 'DIAMOND' ? progress.diamonds : progress.gold;
          const canAfford = !maxed && balance >= card.cost;

          return (
            <button
              key={card.key}
              type="button"
              disabled={!canAfford}
              onClick={() => onUpgradeGlobal(card.key)}
              className={`group snap-start shrink-0 w-[136px] sm:w-[152px] md:w-[164px] h-[196px] sm:h-[214px] md:h-[228px] max-h-full rounded-2xl border-2 bg-slate-900/95 shadow-[0_4px_0_#0F172A] flex flex-col overflow-hidden transition-transform duration-150 ${
                card.accentBorder
              } ${
                canAfford
                  ? 'cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5'
                  : 'opacity-75 cursor-not-allowed'
              }`}
            >
              {/* Title + Level */}
              <div className="shrink-0 w-full px-2 pt-2 pb-1.5 flex flex-col items-center gap-1">
                <h3 className="font-display font-bold text-[11px] sm:text-[12px] text-white text-stroke-dark leading-[1.15] text-center min-h-[26px] sm:min-h-[28px] flex items-center justify-center">
                  {card.title}
                </h3>
                <span className="w-full py-[2px] rounded-md bg-slate-950 border border-slate-700/90 font-mono-num text-[10px] sm:text-[11px] font-bold text-white text-center leading-none">
                  LV {card.displayLevel}/{card.maxLevel}
                </span>
              </div>

              {/* Icon Bay */}
              <div className="flex-1 min-h-0 w-full px-2.5 py-1 flex items-center justify-center">
                <div
                  className={`w-full h-full rounded-xl border border-slate-800 ${card.iconBg} flex items-center justify-center p-1.5`}
                >
                  <div className="transition-transform duration-150 group-hover:scale-105">
                    {card.icon}
                  </div>
                </div>
              </div>

              {/* Bottom Cost Strip */}
              <div
                className={`shrink-0 w-full h-[34px] sm:h-[38px] mt-1.5 border-t-2 border-[#0F172A] flex items-center justify-center gap-1.5 font-mono-num text-[12px] sm:text-[13px] font-bold ${
                  maxed
                    ? 'bg-emerald-600 text-white'
                    : canAfford
                      ? card.currency === 'DIAMOND'
                        ? 'bg-sky-600 text-white'
                        : 'bg-amber-500 text-white'
                      : 'bg-slate-800 text-white/75'
                }`}
              >
                {!maxed &&
                  (card.currency === 'DIAMOND' ? (
                    <MinecraftDiamondIcon className="w-4 h-4 shrink-0" />
                  ) : (
                    <MinecraftGoldIcon className="w-4 h-4 shrink-0" />
                  ))}
                <span className="text-stroke-dark leading-none">
                  {maxed ? 'TỐI ĐA' : card.cost.toLocaleString()}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </SubViewShell>
  );
}

/* ==================== 3. CHIÊU MỘ (LUXURY BLIND FOIL PACKS + TEAR ANIMATION) ==================== */
function formatCountdownHMS(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Realistic metallic crimped booster seal with alternating dark/bright foil ridges */
function MetallicCrimpBar({
  flip = false,
  className = '',
}: {
  flip?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`relative w-full h-[9px] sm:h-[10px] shrink-0 overflow-hidden ${flip ? 'border-t' : 'border-b'} border-slate-950/70 ${className}`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(90deg, rgba(255,255,255,0.34) 0px, rgba(255,255,255,0.34) 3px, rgba(15,23,42,0.42) 3px, rgba(15,23,42,0.42) 6px)',
      }}
      aria-hidden="true"
    >
      <div
        className={`absolute inset-0 ${
          flip
            ? 'bg-gradient-to-t from-black/40 to-white/20'
            : 'bg-gradient-to-b from-white/30 to-black/35'
        }`}
      />
    </div>
  );
}

/** Rotating radial sunburst rays behind pack art and revealed cards */
function SunburstRays({ color = '#FACC15', opacity = 0.28 }: { color?: string; opacity?: number }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className="pack-sunburst-spin pointer-events-none w-[170%] h-[170%] max-w-none shrink-0"
      style={{ opacity }}
      aria-hidden="true"
    >
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = i * 30;
        return (
          <path
            key={i}
            d="M100 100 L86 0 L114 0 Z"
            fill={color}
            transform={`rotate(${angle} 100 100)`}
          />
        );
      })}
    </svg>
  );
}

/** Perfectly symmetrical 4-hero pyramid composition inside blind packs */
function BlindPackPreviewArt({
  previewUnits,
  glowColor,
  large = false,
}: {
  previewUnits: { unitId: UnitId; star: number }[];
  glowColor: string;
  large?: boolean;
}) {
  // Exact mirror positions around 50% centerline
  const slots = [
    { left: '19%', bottom: '0px', scale: 0.84, z: 10, opacity: 0.94 },
    { left: '38%', bottom: '2px', scale: 1.02, z: 20, opacity: 1 },
    { left: '62%', bottom: '2px', scale: 1.02, z: 20, opacity: 1 },
    { left: '81%', bottom: '0px', scale: 0.84, z: 10, opacity: 0.94 },
  ];

  return (
    <div className="relative w-full h-full flex items-end justify-center overflow-hidden">
      {/* Radiant spotlight + spinning sunburst */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        style={{
          background: `radial-gradient(circle at 50% 60%, ${glowColor}99 0%, ${glowColor}30 42%, rgba(15,23,42,0.18) 80%)`,
        }}
      >
        <SunburstRays color="#FFFFFF" opacity={0.22} />
      </div>

      {/* Crisp corner sparkle glints */}
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute top-1.5 left-2 w-3.5 h-3.5 text-white/85 drop-shadow-[0_0_4px_rgba(255,255,255,0.9)]"
        aria-hidden="true"
      >
        <path d="M12 1l2.4 8.6L23 12l-8.6 2.4L12 23l-2.4-8.6L1 12l8.6-2.4Z" fill="currentColor" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute top-2 right-2 w-3 h-3 text-yellow-200/90 drop-shadow-[0_0_4px_rgba(254,240,138,0.9)]"
        aria-hidden="true"
      >
        <path d="M12 1l2.4 8.6L23 12l-8.6 2.4L12 23l-2.4-8.6L1 12l8.6-2.4Z" fill="currentColor" />
      </svg>

      {/* Symmetrical 4-character lineup */}
      {previewUnits.slice(0, 4).map((p, idx) => {
        const s = slots[idx] ?? slots[0];
        return (
          <div
            key={`${p.unitId}_${p.star}_${idx}`}
            className="pointer-events-none absolute flex items-end justify-center drop-shadow-[0_3px_4px_rgba(0,0,0,0.65)]"
            style={{
              left: s.left,
              bottom: s.bottom,
              zIndex: s.z,
              opacity: s.opacity,
              transform: `translateX(-50%) scale(${s.scale})`,
              transformOrigin: 'bottom center',
            }}
          >
            <ChibiPortrait
              kind={p.unitId}
              width={large ? 92 : 84}
              height={large ? 104 : 92}
              anchorXRatio={0.5}
              anchorYRatio={1.0}
              scale={large ? 0.8 : 0.72}
              animate={false}
              tierLevel={encodeUnitStarAndLevel(p.star, 1)}
            />
          </div>
        );
      })}
    </div>
  );
}

/** Small crystal mineral cost icon matching UnitCard */
function MineralGemIcon({ className = 'w-3 h-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <polygon points="12,2 21,9 17,22 7,22 3,9" fill="#38BDF8" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
      <polygon points="12,4.5 18,9.5 12,13 6,9.5" fill="#BAE6FD" />
    </svg>
  );
}

/** Full-stat animated revealed card shown after tearing open a blind pack */
function RevealedHeroCard({
  unitId,
  star,
  isNew,
  compact = false,
  delayMs = 0,
}: {
  unitId: UnitId;
  star: number;
  isNew: boolean;
  compact?: boolean;
  delayMs?: number;
}) {
  const meta = getCardTierMeta(star);
  const def = UNIT_DEFINITIONS[unitId];
  const raw = encodeUnitStarAndLevel(star, 1);
  const stats = def ? getEffectiveUnitStats(unitId, raw) : null;
  const starDef = def?.stars.find((s) => s.star === star) ?? def?.stars[0];
  const mineralCost = stats?.cost ?? def?.cost ?? 0;
  const hp = Math.round(stats?.hp ?? def?.hp ?? 0);
  const ap = Math.round(stats?.damage ?? def?.damage ?? 0);
  const speed = stats?.speed ?? def?.speed ?? 0;
  const archetype = getHeroArchetypeLabel(unitId, starDef?.attackType, hp, ap, speed);
  const isHigh = star >= 5;

  return (
    <div
      className={`card-reveal-pop-anim relative flex flex-col rounded-2xl border-[2.5px] ${
        meta.outerClass
      } ${
        compact
          ? 'w-[104px] sm:w-full h-[192px] sm:h-[208px] p-[3px]'
          : 'w-[192px] sm:w-[214px] h-[246px] sm:h-[268px] p-1.5'
      } ${
        star >= 6
          ? 'shadow-[0_0_28px_rgba(56,189,248,0.7),0_5px_0_#0F172A]'
          : isHigh
            ? 'shadow-[0_0_24px_rgba(250,204,21,0.6),0_5px_0_#0F172A]'
            : 'shadow-[0_5px_0_#0F172A]'
      }`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      {isNew && (
        <span
          className={`absolute z-30 rounded border border-[#0F172A] bg-emerald-500 font-display font-bold text-white text-stroke-dark ${
            compact
              ? '-top-2 -right-1 px-1 py-[1px] text-[8px]'
              : '-top-2.5 -right-2 px-2 py-0.5 text-[10px]'
          }`}
        >
          MỚI
        </span>
      )}

      {/* Top Row: Stars + Mineral Cost */}
      <div
        className={`shrink-0 flex items-center justify-between gap-1 ${
          compact ? 'h-[16px] px-0.5 mb-[2px]' : 'h-[22px] px-1 mb-1'
        }`}
      >
        <div className="min-w-0 flex items-center">
          <StarDisplay star={star} size={compact ? 'xxs' : 'sm'} />
        </div>
        <span
          className={`shrink-0 inline-flex items-center gap-0.5 rounded bg-slate-950/90 border border-sky-400/60 font-mono-num font-bold text-white leading-none ${
            compact ? 'px-1 py-[1px] text-[9px]' : 'px-1.5 py-[2px] text-[11px]'
          }`}
        >
          <MineralGemIcon className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
          {mineralCost}
        </span>
      </div>

      {/* Inner Animated Portrait Bay */}
      <div
        className={`relative flex-1 min-h-0 w-full rounded-xl ${meta.innerStyle} border border-black/35 overflow-hidden flex items-end justify-center`}
      >
        {/* Subtle hero spotlight */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              star >= 6
                ? 'radial-gradient(circle at 50% 60%, rgba(56,189,248,0.45), transparent 72%)'
                : isHigh
                  ? 'radial-gradient(circle at 50% 60%, rgba(250,204,21,0.4), transparent 72%)'
                  : 'radial-gradient(circle at 50% 60%, rgba(255,255,255,0.22), transparent 70%)',
          }}
        />
        <ChibiPortrait
          kind={unitId}
          width={compact ? 94 : 178}
          height={compact ? 92 : 136}
          anchorXRatio={0.5}
          anchorYRatio={1.0}
          scale={compact ? 0.72 : 0.96}
          animate
          state={isHigh ? 'STRIKE' : 'IDLE'}
          tierLevel={raw}
        />

        {/* Bottom-left LV badge + Bottom-right Archetype badge */}
        <div className="pointer-events-none absolute inset-x-1 top-1 flex items-center justify-between gap-1">
          <span
            className={`rounded bg-slate-950/85 border border-white/25 font-mono-num font-bold text-white leading-none ${
              compact ? 'px-1 py-[1px] text-[8px]' : 'px-1.5 py-[2px] text-[10px]'
            }`}
          >
            LV.1
          </span>
          <span
            className={`rounded bg-slate-950/85 border border-white/25 font-display font-bold text-amber-200 leading-none truncate ${
              compact ? 'px-1 py-[1px] text-[8px]' : 'px-1.5 py-[2px] text-[10px]'
            }`}
          >
            {archetype}
          </span>
        </div>
      </div>

      {/* Name + AP/HP Stats Box */}
      <div
        className={`shrink-0 flex flex-col ${compact ? 'pt-1 gap-[2px]' : 'pt-1.5 gap-1'}`}
      >
        <div
          className={`text-center font-display font-bold text-white text-stroke-dark truncate leading-none ${
            compact ? 'text-[10px]' : 'text-sm sm:text-base'
          }`}
        >
          {def?.name ?? unitId}
        </div>
        <div
          className={`w-full rounded-lg bg-slate-950/75 border border-white/15 flex flex-col ${
            compact ? 'px-1.5 py-[3px] gap-[2px]' : 'px-2 py-1 gap-0.5'
          }`}
        >
          <div className="flex items-center justify-between font-mono-num leading-none">
            <span className={compact ? 'text-[8px] font-bold text-amber-300' : 'text-[10px] font-bold text-amber-300'}>
              AP
            </span>
            <span className={compact ? 'text-[9px] font-bold text-white' : 'text-xs font-bold text-white'}>
              {ap.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between font-mono-num leading-none">
            <span className={compact ? 'text-[8px] font-bold text-emerald-300' : 'text-[10px] font-bold text-emerald-300'}>
              HP
            </span>
            <span className={compact ? 'text-[9px] font-bold text-white' : 'text-xs font-bold text-white'}>
              {hp.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function PackOpeningModal({
  batch,
  progress,
  onRepeat,
  onGoSquad,
  onClose,
}: {
  batch: SummonBatchResult;
  progress: PlayerProgress;
  onRepeat: (tier: SummonTier) => void;
  onGoSquad: () => void;
  onClose: () => void;
}) {
  const [phase, setPhase] = useState<'SHAKE' | 'RIP' | 'REVEAL'>('SHAKE');
  const pack = SUMMON_BANNERS.find((b) => b.tier === batch.tier) ?? SUMMON_BANNERS[0];
  const highestStar = useMemo(
    () => batch.cards.reduce((mx, c) => Math.max(mx, c.star), 1),
    [batch.cards]
  );

  useEffect(() => {
    setPhase('SHAKE');
    const t1 = window.setTimeout(() => setPhase('RIP'), 780);
    const t2 = window.setTimeout(() => setPhase('REVEAL'), 1280);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [batch.batchId]);

  const storageLimit = getCardStorageLimit(progress.storageLevel);
  const hasSlots = progress.ownedCards.length + pack.cardCount <= storageLimit;
  const repeatCost = getSummonRepeatCost(pack);
  const isFree = pack.currency === 'FREE';
  const canRepeat =
    !isFree &&
    hasSlots &&
    (pack.currency === 'DIAMOND'
      ? progress.diamonds >= repeatCost
      : (progress.netheriteIngots ?? 0) >= repeatCost);

  const isCombo = batch.cards.length > 1;
  const glowColor =
    highestStar >= 6 ? '#38BDF8' : highestStar === 5 ? '#FACC15' : pack.glowColor;

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-slate-950/92 backdrop-blur-sm p-2.5 sm:p-4 overflow-hidden"
      onClick={() => {
        if (phase !== 'REVEAL') setPhase('REVEAL');
      }}
    >
      {/* Dynamic radial glow aura */}
      <div
        className={`pointer-events-none absolute w-[380px] h-[380px] sm:w-[540px] sm:h-[540px] rounded-full flex items-center justify-center transition-opacity duration-500 ${
          phase === 'RIP'
            ? 'pack-flash-burst-anim'
            : phase === 'REVEAL'
              ? 'opacity-45'
              : 'opacity-70 animate-pulse'
        }`}
        style={{
          background: `radial-gradient(circle, ${glowColor} 0%, rgba(15,23,42,0) 70%)`,
        }}
      >
        {phase === 'REVEAL' && highestStar >= 5 && (
          <SunburstRays color={glowColor} opacity={0.28} />
        )}
      </div>

      {/* PHASE 1 & 2: SEALED PACK SHAKE + TEAR */}
      {phase !== 'REVEAL' && (
        <div className="relative z-10 flex flex-col items-center justify-center gap-3">
          <div
            className={`relative w-[196px] sm:w-[224px] h-[238px] sm:h-[268px] flex flex-col ${
              phase === 'SHAKE' ? 'pack-shake-anim' : ''
            }`}
          >
            {/* Top torn foil seam */}
            <div
              className={`relative z-20 flex flex-col overflow-hidden rounded-t-xl border-x-2 border-t-2 ${pack.packBorder} bg-gradient-to-b ${pack.packBg} ${
                phase === 'RIP' ? 'pack-rip-top-anim' : ''
              }`}
            >
              <MetallicCrimpBar />
              <div className="px-2 py-1.5 bg-slate-950/55 border-b-2 border-dashed border-white/75 flex items-center justify-center">
                <span className="font-display font-bold text-xs text-white text-stroke-dark tracking-wider">
                  {pack.title}
                </span>
              </div>
            </div>

            {/* Light burst line across torn seam */}
            {phase === 'RIP' && (
              <div
                className="pointer-events-none absolute top-[36px] -inset-x-14 h-6 z-30 rounded-full blur-md"
                style={{ backgroundColor: glowColor }}
              />
            )}

            {/* Main pack body */}
            <div
              className={`relative flex-1 min-h-0 flex flex-col justify-between overflow-hidden rounded-b-xl border-x-2 border-b-2 ${pack.packBorder} bg-gradient-to-b ${pack.packBg} shadow-[0_10px_32px_rgba(0,0,0,0.75)] ${
                phase === 'RIP' ? 'pack-body-fade-anim' : ''
              }`}
            >
              <div className="pt-2 flex items-center justify-center">
                <span className="px-2.5 py-0.5 rounded-md bg-slate-950/75 border border-white/30 font-mono-num text-xs font-bold text-white">
                  {pack.starsLabel}
                </span>
              </div>
              <div className="flex-1 min-h-0 px-1.5 pb-0.5">
                <BlindPackPreviewArt
                  previewUnits={pack.previewUnits}
                  glowColor={pack.glowColor}
                  large
                />
              </div>
              <div className="py-1.5 bg-slate-950/75 text-center font-display text-[11px] font-bold text-white text-stroke-dark tracking-wide">
                {phase === 'SHAKE' ? 'ĐANG XÉ GÓI...' : 'MỞ THẺ!'}
              </div>
              <MetallicCrimpBar flip />
            </div>
          </div>

          <span className="text-[11px] font-semibold text-white/80">
            Chạm để mở nhanh
          </span>
        </div>
      )}

      {/* PHASE 3: REVEALED CARD(S) + 3 ACTION BUTTONS */}
      {phase === 'REVEAL' && (
        <div
          className="relative z-10 w-full max-w-[820px] flex flex-col items-center justify-center gap-2.5 sm:gap-3.5"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Cards Container */}
          {isCombo ? (
            <div className="w-full flex sm:grid sm:grid-cols-6 items-center justify-start sm:justify-items-center gap-2 sm:gap-2.5 overflow-x-auto sm:overflow-visible px-2 py-2">
              {batch.cards.map((card, idx) => (
                <div key={card.uid} className="shrink-0 sm:shrink sm:w-full flex justify-center">
                  <RevealedHeroCard
                    unitId={card.unitId}
                    star={card.star}
                    isNew={card.isNew}
                    compact
                    delayMs={idx * 75}
                  />
                </div>
              ))}
            </div>
          ) : (
            (() => {
              const card = batch.cards[0];
              if (!card) return null;
              return (
                <div className="flex items-center justify-center py-1">
                  <RevealedHeroCard
                    unitId={card.unitId}
                    star={card.star}
                    isNew={card.isNew}
                  />
                </div>
              );
            })()
          )}

          {/* 3 Action Buttons: Lần nữa (có giá -10%) · Xác nhận · Lập nhóm — locked into 1 horizontal row */}
          <div className="relative z-20 shrink-0 flex flex-nowrap items-center justify-center gap-2 sm:gap-3 pt-1">
            {/* 1. Lần nữa */}
            {isFree ? (
              <div className="min-h-[38px] sm:min-h-[42px] px-3 sm:px-4 py-1.5 rounded-xl bg-slate-900/90 border-2 border-slate-700 text-white/65 font-display font-bold text-[11px] sm:text-xs flex items-center justify-center whitespace-nowrap shrink-0">
                Đã nhận hôm nay
              </div>
            ) : (
              <button
                type="button"
                disabled={!canRepeat}
                onClick={() => {
                  setPhase('SHAKE');
                  onRepeat(pack.tier);
                }}
                className={`voxel-btn relative min-h-[38px] sm:min-h-[42px] px-3 sm:px-4 py-1.5 rounded-xl font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                  canRepeat
                    ? 'bg-gradient-to-b from-amber-400 via-orange-500 to-orange-600 text-white cursor-pointer'
                    : 'bg-slate-800 text-white/50 opacity-70 cursor-not-allowed'
                }`}
              >
                <span className="absolute -top-2 -right-1.5 px-1.5 py-[1px] rounded bg-rose-500 border border-[#0F172A] font-mono-num text-[9px] font-bold text-white text-stroke-dark leading-tight">
                  -10%
                </span>
                <span className="text-stroke-dark">Lần nữa</span>
                <span className="flex items-center gap-0.5 font-mono-num">
                  <span className="line-through text-white/65 text-[10px]">{pack.cost}</span>
                  {pack.currency === 'NETHERITE' ? (
                    <MinecraftNetheriteIcon className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <MinecraftDiamondIcon className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span className="text-stroke-dark text-xs sm:text-sm">{repeatCost}</span>
                </span>
              </button>
            )}

            {/* 2. Xác nhận */}
            <button
              type="button"
              onClick={onClose}
              className="voxel-btn min-h-[38px] sm:min-h-[42px] px-3.5 sm:px-5 py-1.5 rounded-xl bg-gradient-to-b from-emerald-500 to-emerald-700 text-white font-display font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="text-stroke-dark">Xác nhận</span>
            </button>

            {/* 3. Lập nhóm */}
            <button
              type="button"
              onClick={onGoSquad}
              className="voxel-btn min-h-[38px] sm:min-h-[42px] px-3.5 sm:px-4 py-1.5 rounded-xl bg-gradient-to-b from-violet-500 via-purple-600 to-indigo-700 text-white font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <LobbySquadIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span className="text-stroke-dark">Lập nhóm</span>
            </button>
          </div>

          {!hasSlots && !isFree && (
            <span className="text-[11px] font-semibold text-rose-300">
              Kho thẻ đầy (cần trống {pack.cardCount} ô)
            </span>
          )}
        </div>
      )}
    </div>,
    document.body
  );
}

export function SummonView({
  progress,
  lastSummonResult,
  onSummon,
  onClearSummonResult,
  onNavigate,
  onBack,
}: {
  progress: PlayerProgress;
  lastSummonResult: SummonBatchResult | null;
  onSummon: (tier: SummonTier, isRepeat?: boolean) => void;
  onClearSummonResult: () => void;
  onNavigate: (view: LobbyView) => void;
  onBack: () => void;
}) {
  const [nowTick, setNowTick] = useState(() => Date.now());
  const freeAvailable = isDailyFreeSummonAvailable(progress.lastFreeSummonDate);
  const storageLimit = getCardStorageLimit(progress.storageLevel);

  useEffect(() => {
    if (freeAvailable) return;
    const id = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [freeAvailable]);

  const countdownMs = useMemo(
    () => getMsUntilNextDay(new Date(nowTick)),
    [nowTick]
  );

  return (
    <SubViewShell
      title="Chiêu mộ"
      gold={progress.gold}
      diamonds={progress.diamonds}
      netheriteIngots={progress.netheriteIngots}
      onBack={onBack}
      footer={
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => onNavigate('SQUAD')}
            className="voxel-btn min-w-[180px] sm:min-w-[210px] min-h-[38px] sm:min-h-[42px] py-1.5 px-7 rounded-xl bg-gradient-to-b from-violet-500 via-purple-600 to-indigo-700 text-white font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap shadow-[0_4px_0_#1E1B4B,0_6px_16px_rgba(139,92,246,0.45)] hover:brightness-105 active:translate-y-0.5"
          >
            <LobbySquadIcon className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
            <span className="text-stroke-dark tracking-wide">Lập nhóm</span>
          </button>
        </div>
      }
    >
      {/* Horizontal Swipeable Rail sized to show ~3.5 wide square booster packs */}
      <div className="w-full h-full flex flex-nowrap items-center gap-3 sm:gap-3.5 overflow-x-auto overflow-y-hidden snap-x snap-mandatory pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] sm:px-6 py-2 touch-pan-x">
        {SUMMON_BANNERS.map((pack: SummonPackDef) => {
          const isFree = pack.currency === 'FREE';
          const hasSlots = progress.ownedCards.length + pack.cardCount <= storageLimit;
          const canAfford = isFree
            ? freeAvailable && hasSlots
            : hasSlots &&
              (pack.currency === 'DIAMOND'
                ? progress.diamonds >= pack.cost
                : (progress.netheriteIngots ?? 0) >= pack.cost);

          return (
            <button
              key={pack.tier}
              type="button"
              disabled={!canAfford}
              onClick={() => onSummon(pack.tier, false)}
              className={`pack-foil-sweep group snap-start relative shrink-0 w-[calc((100vw-3rem)/3.5)] min-w-[162px] max-w-[238px] h-[206px] sm:h-[224px] md:h-[238px] max-h-full rounded-xl border-[2.5px] bg-gradient-to-b ${
                pack.packBg
              } ${
                pack.packBorder
              } shadow-[0_6px_0_#0F172A,0_10px_22px_rgba(0,0,0,0.45)] flex flex-col overflow-hidden transition-transform duration-150 ${
                canAfford
                  ? 'cursor-pointer hover:-translate-y-1 active:translate-y-0.5'
                  : 'opacity-70 cursor-not-allowed'
              }`}
            >
              {/* Glossy diagonal foil overlay */}
              <div
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${pack.foilStripe}`}
              />

              {/* Top Metallic Crimped Seal */}
              <MetallicCrimpBar />

              {/* Header Plaque: Pack Name + Crisp Star Range */}
              <div className="relative z-10 shrink-0 px-2 pt-1.5 flex flex-col items-center gap-1">
                <div
                  className={`w-full py-[4px] px-2 rounded-lg ${pack.sealBg}/90 border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] flex items-center justify-center`}
                >
                  <span className="font-display font-bold text-[12px] sm:text-[13px] text-white text-stroke-dark tracking-wider leading-none truncate">
                    {pack.title}
                  </span>
                </div>
                <div className="flex items-center justify-center gap-1">
                  <span className="inline-flex items-center gap-1 px-2 py-[2px] rounded-full bg-slate-950/80 border border-white/25 font-mono-num text-[10px] sm:text-[11px] font-bold text-white leading-none shadow-sm">
                    <StarDisplay star={pack.maxStar >= 6 ? 6 : 1} size="xxs" />
                    <span>{pack.starsLabel}</span>
                  </span>
                </div>
              </div>

              {/* Symmetrical 4-Hero Spotlight Window */}
              <div className="relative z-10 flex-1 min-h-0 w-full px-1.5 py-1">
                <div className="w-full h-full rounded-xl border border-white/30 bg-slate-950/35 shadow-[inset_0_2px_10px_rgba(0,0,0,0.45)] overflow-hidden">
                  <BlindPackPreviewArt
                    previewUnits={pack.previewUnits}
                    glowColor={pack.glowColor}
                  />
                </div>
              </div>

              {/* Bottom Integrated Price / Free / Countdown Strip */}
              <div
                className={`relative z-10 shrink-0 w-full h-[32px] sm:h-[36px] border-t-[2px] border-[#0F172A] ${
                  isFree && !freeAvailable ? 'bg-slate-900' : pack.footerBg
                } flex items-center justify-center gap-1.5 font-mono-num text-[13px] sm:text-[14px] font-bold text-white`}
              >
                {isFree ? (
                  freeAvailable ? (
                    <span className="font-display text-stroke-dark tracking-wider">
                      MIỄN PHÍ
                    </span>
                  ) : (
                    <span className="text-[11px] sm:text-xs text-white/85">
                      {formatCountdownHMS(countdownMs)}
                    </span>
                  )
                ) : pack.currency === 'NETHERITE' ? (
                  <>
                    <MinecraftNetheriteIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0" />
                    <span className="text-stroke-dark leading-none">{pack.cost}</span>
                  </>
                ) : (
                  <>
                    <MinecraftDiamondIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0" />
                    <span className="text-stroke-dark leading-none">{pack.cost}</span>
                  </>
                )}
              </div>

              {/* Bottom Metallic Crimped Seal */}
              <MetallicCrimpBar flip />
            </button>
          );
        })}
      </div>

      {/* Blind Pack Tear & Reveal Modal */}
      {lastSummonResult && (
        <PackOpeningModal
          batch={lastSummonResult}
          progress={progress}
          onRepeat={(tier) => onSummon(tier, true)}
          onGoSquad={() => {
            onClearSummonResult();
            onNavigate('SQUAD');
          }}
          onClose={onClearSummonResult}
        />
      )}
    </SubViewShell>
  );
}

/* ==================== 4. NHIỆM VỤ (NGÀY · TUẦN · XUYÊN SUỐT, 0 NETHER) ==================== */
function formatWeekCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  if (days > 0) return `${days}n ${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  return formatCountdownHMS(ms);
}

/** Prominent Reward Showcase — bold, oversized Gold & Diamond voxel tiles */
function RewardShowcase({ gold, diamonds }: { gold: number; diamonds: number }) {
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      {gold > 0 && (
        <div className="min-w-[84px] sm:min-w-[104px] min-h-[44px] sm:min-h-[50px] px-2 sm:px-2.5 py-1 rounded-xl bg-gradient-to-b from-amber-700/95 via-amber-800/95 to-amber-950 border-2 border-amber-300 shadow-[inset_0_2px_0_rgba(255,255,255,0.28),0_3px_0_#0F172A] flex items-center justify-center gap-1.5">
          <MinecraftGoldIcon className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 drop-shadow-[0_2px_2px_rgba(0,0,0,0.55)]" />
          <span className="font-mono-num text-[13px] sm:text-base font-bold text-amber-50 text-stroke-dark leading-none">
            {gold.toLocaleString('vi-VN')}
          </span>
        </div>
      )}
      {diamonds > 0 && (
        <div className="min-w-[54px] sm:min-w-[66px] min-h-[44px] sm:min-h-[50px] px-2 sm:px-2.5 py-1 rounded-xl bg-gradient-to-b from-cyan-600/95 via-sky-700/95 to-blue-950 border-2 border-cyan-200 shadow-[inset_0_2px_0_rgba(255,255,255,0.32),0_3px_0_#0F172A] flex items-center justify-center gap-1">
          <MinecraftDiamondIcon className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 drop-shadow-[0_2px_2px_rgba(0,0,0,0.55)]" />
          <span className="font-mono-num text-[13px] sm:text-base font-bold text-cyan-50 text-stroke-dark leading-none">
            {diamonds.toLocaleString('vi-VN')}
          </span>
        </div>
      )}
    </div>
  );
}

function getQuestIconTile(questId: string) {
  switch (questId) {
    case 'd_tnt_10':
      return {
        bg: 'bg-gradient-to-b from-orange-600 to-red-800 border-orange-300',
        icon: <UpgradeTntDamageIcon className="w-10 h-10 sm:w-11 sm:h-11" />,
      };
    case 'd_lightning_10':
      return {
        bg: 'bg-gradient-to-b from-sky-500 to-indigo-800 border-amber-300',
        icon: <UpgradeLightningDmgIcon className="w-10 h-10 sm:w-11 sm:h-11" />,
      };
    case 'd_pvp_10':
      return {
        bg: 'bg-gradient-to-b from-rose-700 to-slate-900 border-rose-300',
        icon: <QuestPvpSwordsIcon className="w-10 h-10 sm:w-11 sm:h-11" />,
      };
    case 'w_daily_7':
      return {
        bg: 'bg-gradient-to-b from-emerald-500 to-emerald-800 border-emerald-200',
        icon: <QuestDailyCalendarIcon className="w-10 h-10 sm:w-11 sm:h-11" />,
      };
    case 'w_spend_kc_200':
      return {
        bg: 'bg-gradient-to-b from-cyan-500 to-blue-800 border-cyan-200',
        icon: <MinecraftDiamondIcon className="w-9 h-9 sm:w-10 sm:h-10 drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]" />,
      };
    case 'w_spend_gold_200k':
      return {
        bg: 'bg-gradient-to-b from-amber-500 to-amber-800 border-amber-200',
        icon: <MinecraftGoldIcon className="w-9 h-9 sm:w-10 sm:h-10 drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]" />,
      };
    default:
      return {
        bg: 'bg-gradient-to-b from-slate-600 to-slate-800 border-slate-400',
        icon: <QuestDailyCalendarIcon className="w-10 h-10 sm:w-11 sm:h-11" />,
      };
  }
}

function PeriodQuestRow({
  quest,
  current,
  claimed,
  onClaim,
}: {
  quest: PeriodQuestDefinition;
  current: number;
  claimed: boolean;
  onClaim: (id: string) => void;
}) {
  const completed = current >= quest.target;
  const pct = Math.max(0, Math.min(100, Math.round((current / Math.max(1, quest.target)) * 100)));
  const iconTile = getQuestIconTile(quest.id);

  return (
    <div
      className={`rounded-2xl border-2 px-2.5 sm:px-3.5 py-2 sm:py-2.5 flex items-center gap-2 sm:gap-3 bg-gradient-to-r from-slate-900/95 via-slate-900/92 to-slate-950/95 shadow-[0_4px_0_#0F172A] ${
        completed && !claimed
          ? 'border-emerald-400 ring-1 ring-emerald-300/40'
          : quest.comingSoon
            ? 'border-slate-700/80 opacity-90'
            : 'border-slate-700/95'
      }`}
    >
      {/* Left Voxel Icon Tile */}
      <div
        className={`shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-xl border-2 shadow-[inset_0_2px_0_rgba(255,255,255,0.28),0_2px_0_#0F172A] flex items-center justify-center ${iconTile.bg}`}
      >
        {iconTile.icon}
      </div>

      {/* Middle Title & Progress Bar */}
      <div className="min-w-0 flex-1 flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-display font-bold text-xs sm:text-[15px] text-white text-stroke-dark truncate">
            {quest.title}
          </span>
          {quest.comingSoon && (
            <span className="shrink-0 px-1.5 py-[1px] rounded bg-amber-950/90 border border-amber-400/60 font-display text-[9px] font-bold text-amber-200 leading-tight whitespace-nowrap">
              Sắp mở
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2.5 sm:h-3 rounded-full bg-slate-950 border border-slate-700 overflow-hidden shadow-inner">
            <div
              className={`h-full transition-all duration-200 ${
                completed
                  ? 'bg-gradient-to-r from-emerald-400 to-lime-300'
                  : 'bg-gradient-to-r from-sky-500 to-cyan-300'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="shrink-0 font-mono-num text-[10px] sm:text-xs font-bold text-white/95 text-stroke-dark text-right whitespace-nowrap">
            {Math.min(current, quest.target).toLocaleString('vi-VN')}/{quest.target.toLocaleString('vi-VN')}
          </span>
        </div>
      </div>

      {/* Prominent Reward Tiles */}
      <RewardShowcase gold={quest.rewardGold} diamonds={quest.rewardDiamonds} />

      {/* Claim Button */}
      <button
        type="button"
        disabled={claimed || !completed}
        onClick={() => onClaim(quest.id)}
        className={`voxel-btn shrink-0 min-w-[66px] sm:min-w-[80px] min-h-[44px] sm:min-h-[50px] px-2.5 rounded-xl font-display font-bold text-[11px] sm:text-xs whitespace-nowrap ${
          claimed
            ? 'bg-slate-800 text-white/50 cursor-default'
            : completed
              ? 'bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-700 text-white cursor-pointer'
              : 'bg-slate-800 text-white/55 cursor-not-allowed'
        }`}
      >
        <span className="text-stroke-dark">
          {claimed ? 'Đã nhận' : completed ? 'Nhận' : 'Chưa đủ'}
        </span>
      </button>
    </div>
  );
}

export function QuestsView({
  progress,
  onClaimQuest,
  onClaimAllQuests,
  onBack,
}: {
  progress: PlayerProgress;
  onClaimQuest: (questId: string) => void;
  onClaimAllQuests: () => void;
  onBack: () => void;
}) {
  const [activeTab, setActiveTab] = useState<QuestTab>('DAILY');
  const [nowTick, setNowTick] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const qs = useMemo(
    () => normalizeQuestState(progress.questState, new Date(nowTick)),
    [progress.questState, nowTick]
  );
  const dailyCountdown = useMemo(() => getMsUntilNextDay(new Date(nowTick)), [nowTick]);
  const weeklyCountdown = useMemo(() => getMsUntilNextMonday(new Date(nowTick)), [nowTick]);

  const dailyReady = useMemo(
    () =>
      DAILY_QUESTS.filter(
        (q) => !qs.claimedDaily.includes(q.id) && qs.daily[q.statKey] >= q.target
      ).length,
    [qs]
  );
  const weeklyReady = useMemo(
    () =>
      WEEKLY_QUESTS.filter(
        (q) => !qs.claimedWeekly.includes(q.id) && qs.weekly[q.statKey] >= q.target
      ).length,
    [qs]
  );

  const mapReady = useMemo(() => {
    let count = 0;
    for (let m = 1; m <= STAGES.length; m++) {
      if (
        !progress.claimedQuests.includes(`q_map_${m}`) &&
        getMapClearedSubStage(progress.clearedStages, m) >= 20
      ) {
        count++;
      }
    }
    return count;
  }, [progress.claimedQuests, progress.clearedStages]);

  const accountLv = Math.max(1, Math.floor(progress.accountLevel ?? 1));
  const claimedLv = Math.max(1, Math.floor(qs.claimedAccountLevel ?? 1));
  const nextLv = claimedLv + 1;
  const levelReadyCount = Math.max(0, accountLv - claimedLv);
  const levelCompleted = accountLv >= nextLv;
  const isBonusLevel = nextLv % 5 === 0;
  const levelReward = getLevelMilestoneReward(nextLv);
  const levelPct = Math.max(
    0,
    Math.min(100, Math.round((Math.min(accountLv, nextLv) / Math.max(1, nextLv)) * 100))
  );

  const lifetimeReady = mapReady + levelReadyCount;
  const totalReady = dailyReady + weeklyReady + lifetimeReady;

  return (
    <SubViewShell
      title="Nhiệm vụ"
      gold={progress.gold}
      diamonds={progress.diamonds}
      netheriteIngots={progress.netheriteIngots}
      onBack={onBack}
      footer={
        <div className="flex items-center justify-center">
          <button
            type="button"
            disabled={totalReady === 0}
            onClick={onClaimAllQuests}
            className={`voxel-btn min-w-[180px] sm:min-w-[210px] min-h-[38px] sm:min-h-[42px] py-1.5 px-7 rounded-xl font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 whitespace-nowrap ${
              totalReady > 0
                ? 'bg-gradient-to-b from-amber-400 via-orange-500 to-orange-600 text-white cursor-pointer'
                : 'bg-slate-800 text-white/50 opacity-70 cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="text-stroke-dark">
              Nhận hết{totalReady > 0 ? ` (${totalReady})` : ''}
            </span>
          </button>
        </div>
      }
    >
      <div className="w-full h-full max-w-4xl mx-auto flex flex-col gap-2 px-2.5 sm:px-5 py-1 min-h-0">
        {/* Top 3 Tabs + Clean Timer Chip (no Max cap annotations) */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2">
            {(
              [
                { id: 'DAILY', label: 'Ngày', badge: dailyReady },
                { id: 'WEEKLY', label: 'Tuần', badge: weeklyReady },
                { id: 'LIFETIME', label: 'Xuyên suốt', badge: lifetimeReady },
              ] as { id: QuestTab; label: string; badge: number }[]
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`voxel-btn relative px-3.5 sm:px-5 py-1.5 rounded-xl font-display font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-gradient-to-b from-amber-400 to-orange-500 text-white'
                      : 'bg-slate-900/90 text-white/80 hover:bg-slate-800'
                  }`}
                >
                  <span className="text-stroke-dark">{tab.label}</span>
                  {tab.badge > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 border border-[#0F172A] font-mono-num text-[10px] font-bold text-white flex items-center justify-center leading-none">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-950/85 border border-slate-700/80 text-[11px] sm:text-xs font-semibold text-white/95">
            {activeTab === 'DAILY' && (
              <span className="font-mono-num text-sky-300">
                Làm mới: {formatCountdownHMS(dailyCountdown)}
              </span>
            )}
            {activeTab === 'WEEKLY' && (
              <span className="font-mono-num text-sky-300">
                Thứ 2 · {formatWeekCountdown(weeklyCountdown)}
              </span>
            )}
            {activeTab === 'LIFETIME' && (
              <span className="font-mono-num text-amber-300">
                Cấp hiện tại: Lv.{accountLv}
              </span>
            )}
          </div>
        </div>

        {/* Quest Rows List */}
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2.5 pr-0.5 pb-1">
          {activeTab === 'DAILY' &&
            DAILY_QUESTS.map((q) => (
              <PeriodQuestRow
                key={q.id}
                quest={q}
                current={qs.daily[q.statKey]}
                claimed={qs.claimedDaily.includes(q.id)}
                onClaim={onClaimQuest}
              />
            ))}

          {activeTab === 'WEEKLY' &&
            WEEKLY_QUESTS.map((q) => (
              <PeriodQuestRow
                key={q.id}
                quest={q}
                current={qs.weekly[q.statKey]}
                claimed={qs.claimedWeekly.includes(q.id)}
                onClaim={onClaimQuest}
              />
            ))}

          {activeTab === 'LIFETIME' && (
            <>
              {/* Account Level Up Milestone (+2 KC / level, +5 KC on Lv 5, 10, 15, ...) */}
              <div
                className={`rounded-2xl border-2 px-2.5 sm:px-3.5 py-2 sm:py-2.5 flex items-center gap-2 sm:gap-3 bg-gradient-to-r from-violet-950/95 via-slate-900/95 to-slate-950/95 shadow-[0_4px_0_#0F172A] ${
                  levelCompleted
                    ? isBonusLevel
                      ? 'border-amber-300 ring-1 ring-amber-300/60'
                      : 'border-violet-400 ring-1 ring-violet-300/40'
                    : isBonusLevel
                      ? 'border-amber-400/70'
                      : 'border-slate-700/95'
                }`}
              >
                <div
                  className={`relative shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-xl border-2 shadow-[inset_0_2px_0_rgba(255,255,255,0.28),0_2px_0_#0F172A] flex items-center justify-center ${
                    isBonusLevel
                      ? 'bg-gradient-to-b from-amber-500 to-purple-800 border-amber-300'
                      : 'bg-gradient-to-b from-violet-600 to-indigo-900 border-violet-300'
                  }`}
                >
                  <QuestLevelBadgeIcon className="w-10 h-10 sm:w-11 sm:h-11" />
                  <span className="absolute -bottom-1 -right-1 px-1 rounded bg-slate-950 border border-amber-300 font-mono-num text-[9px] font-bold text-amber-200 leading-tight">
                    Lv.{nextLv}
                  </span>
                </div>

                <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-display font-bold text-xs sm:text-[15px] text-white text-stroke-dark truncate">
                      Tăng lên Lv.{nextLv}
                    </span>
                    {isBonusLevel && (
                      <span className="shrink-0 px-1.5 py-[1px] rounded bg-amber-500 border border-[#0F172A] font-display text-[9px] font-bold text-white text-stroke-dark leading-tight whitespace-nowrap">
                        Mốc đặc biệt
                      </span>
                    )}
                    {levelReadyCount > 1 && (
                      <span className="shrink-0 px-1.5 py-[1px] rounded bg-emerald-600 border border-[#0F172A] font-mono-num text-[9px] font-bold text-white leading-tight whitespace-nowrap">
                        +{levelReadyCount - 1} mốc
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2.5 sm:h-3 rounded-full bg-slate-950 border border-slate-700 overflow-hidden shadow-inner">
                      <div
                        className={`h-full transition-all duration-200 ${
                          levelCompleted
                            ? 'bg-gradient-to-r from-amber-300 to-yellow-400'
                            : 'bg-gradient-to-r from-violet-500 to-fuchsia-400'
                        }`}
                        style={{ width: `${levelCompleted ? 100 : levelPct}%` }}
                      />
                    </div>
                    <span className="shrink-0 font-mono-num text-[10px] sm:text-xs font-bold text-white/95 text-stroke-dark text-right whitespace-nowrap">
                      Lv.{Math.min(accountLv, nextLv)}/Lv.{nextLv}
                    </span>
                  </div>
                </div>

                <RewardShowcase gold={0} diamonds={levelReward.diamonds} />

                <button
                  type="button"
                  disabled={!levelCompleted}
                  onClick={() => onClaimQuest('q_level_milestone')}
                  className={`voxel-btn shrink-0 min-w-[66px] sm:min-w-[80px] min-h-[44px] sm:min-h-[50px] px-2.5 rounded-xl font-display font-bold text-[11px] sm:text-xs whitespace-nowrap ${
                    levelCompleted
                      ? 'bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-700 text-white cursor-pointer'
                      : 'bg-slate-800 text-white/55 cursor-not-allowed'
                  }`}
                >
                  <span className="text-stroke-dark">
                    {levelCompleted ? 'Nhận' : 'Chưa đủ'}
                  </span>
                </button>
              </div>

              {/* Map Clear Milestones (Map 1..10: 10k*m Gold + 10*m KC) */}
              {STAGES.map((stage) => {
                const qId = `q_map_${stage.id}`;
                const claimed = progress.claimedQuests.includes(qId);
                const clearedSub = getMapClearedSubStage(progress.clearedStages, stage.id);
                const completed = clearedSub >= 20;
                const reward = getMapClearQuestReward(stage.id);
                const pct = Math.max(0, Math.min(100, Math.round((clearedSub / 20) * 100)));

                return (
                  <div
                    key={qId}
                    className={`rounded-2xl border-2 px-2.5 sm:px-3.5 py-2 sm:py-2.5 flex items-center gap-2 sm:gap-3 bg-gradient-to-r from-slate-900/95 via-slate-900/92 to-slate-950/95 shadow-[0_4px_0_#0F172A] ${
                      completed && !claimed
                        ? 'border-cyan-400 ring-1 ring-cyan-300/40'
                        : 'border-slate-700/95'
                    }`}
                  >
                    <div className="relative shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-xl border-2 border-cyan-300 bg-gradient-to-b from-sky-600 to-teal-900 shadow-[inset_0_2px_0_rgba(255,255,255,0.28),0_2px_0_#0F172A] flex items-center justify-center">
                      <QuestMapFlagIcon className="w-10 h-10 sm:w-11 sm:h-11" />
                      <span className="absolute -bottom-1 -right-1 px-1 rounded bg-slate-950 border border-cyan-300 font-mono-num text-[9px] font-bold text-cyan-200 leading-tight">
                        M{stage.id}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                      <span className="font-display font-bold text-xs sm:text-[15px] text-white text-stroke-dark truncate">
                        Hoàn thành Map {stage.id} · {stage.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2.5 sm:h-3 rounded-full bg-slate-950 border border-slate-700 overflow-hidden shadow-inner">
                          <div
                            className={`h-full transition-all duration-200 ${
                              completed
                                ? 'bg-gradient-to-r from-cyan-300 to-emerald-400'
                                : 'bg-gradient-to-r from-sky-500 to-cyan-300'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="shrink-0 font-mono-num text-[10px] sm:text-xs font-bold text-white/95 text-stroke-dark text-right whitespace-nowrap">
                          {Math.min(20, clearedSub)}/20
                        </span>
                      </div>
                    </div>

                    <RewardShowcase gold={reward.gold} diamonds={reward.diamonds} />

                    <button
                      type="button"
                      disabled={claimed || !completed}
                      onClick={() => onClaimQuest(qId)}
                      className={`voxel-btn shrink-0 min-w-[66px] sm:min-w-[80px] min-h-[44px] sm:min-h-[50px] px-2.5 rounded-xl font-display font-bold text-[11px] sm:text-xs whitespace-nowrap ${
                        claimed
                          ? 'bg-slate-800 text-white/50 cursor-default'
                          : completed
                            ? 'bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-700 text-white cursor-pointer'
                            : 'bg-slate-800 text-white/55 cursor-not-allowed'
                      }`}
                    >
                      <span className="text-stroke-dark">
                        {claimed ? 'Đã nhận' : completed ? 'Nhận' : 'Chưa đủ'}
                      </span>
                    </button>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </SubViewShell>
  );
}

/* ==================== 5. CHỌN BẢN ĐỒ (EL DORADO PARCHMENT 10-BIOME MAP) ==================== */
function BiomeIslandArt({ biome, locked }: { biome: BiomeId; locked: boolean }) {
  const palette: Record<
    BiomeId,
    { top: string; rim: string; dirt: string; accent: string; detail: string }
  > = {
    PLAINS: { top: '#5BB33F', rim: '#74CF55', dirt: '#7C573B', accent: '#16A34A', detail: '#EF4444' },
    CAVE: { top: '#475569', rim: '#64748B', dirt: '#1E293B', accent: '#22D3EE', detail: '#FACC15' },
    SWAMP: { top: '#4D7C0F', rim: '#65A30D', dirt: '#3F2E21', accent: '#14532D', detail: '#2DD4BF' },
    MUSHROOM: { top: '#8B5E83', rim: '#A7799E', dirt: '#583E53', accent: '#DC2626', detail: '#F8FAFC' },
    FOREST: { top: '#2E7D32', rim: '#43A047', dirt: '#5D4037', accent: '#14532D', detail: '#E2E8F0' },
    DESERT: { top: '#E5C67E', rim: '#FDE68A', dirt: '#B88B4A', accent: '#D97706', detail: '#15803D' },
    BADLANDS: { top: '#C25934', rim: '#EA580C', dirt: '#7C2D12', accent: '#F59E0B', detail: '#991B1B' },
    SNOW: { top: '#F1F5F9', rim: '#FFFFFF', dirt: '#64748B', accent: '#0F766E', detail: '#BAE6FD' },
    ICE_CAVE: { top: '#7DD3FC', rim: '#E0F2FE', dirt: '#0369A1', accent: '#0284C7', detail: '#FFFFFF' },
    OCEAN: { top: '#2DD4BF', rim: '#FDE68A', dirt: '#0F766E', accent: '#0D9488', detail: '#FB7185' },
  };
  const p = palette[biome];

  return (
    <svg viewBox="0 0 130 102" className={`w-full h-full ${locked ? 'brightness-50 saturate-50' : ''}`}>
      {/* Island Dirt / Base Rim */}
      <ellipse cx="65" cy="64" rx="56" ry="28" fill={p.dirt} stroke="#0F172A" strokeWidth="3" />
      <ellipse cx="65" cy="54" rx="56" ry="26" fill={p.top} stroke="#0F172A" strokeWidth="3" />
      <ellipse cx="65" cy="50" rx="46" ry="18" fill={p.rim} opacity="0.45" />

      {/* Biome-Specific Minecraft Landmarks */}
      {biome === 'PLAINS' && (
        <>
          <rect x="44" y="34" width="10" height="22" fill="#78350F" stroke="#0F172A" strokeWidth="2" />
          <rect x="33" y="14" width="32" height="22" fill="#22C55E" stroke="#0F172A" strokeWidth="2" />
          <rect x="76" y="42" width="18" height="14" fill="#94A3B8" stroke="#0F172A" strokeWidth="2" />
          <rect x="74" y="36" width="22" height="7" fill="#B45309" stroke="#0F172A" strokeWidth="2" />
          <rect x="24" y="48" width="6" height="6" fill={p.detail} />
        </>
      )}
      {biome === 'CAVE' && (
        <>
          <polygon points="34,54 65,16 96,54" fill="#334155" stroke="#0F172A" strokeWidth="2.5" />
          <ellipse cx="65" cy="52" rx="16" ry="10" fill="#090D16" stroke="#0F172A" strokeWidth="2" />
          <rect x="45" y="36" width="7" height="7" fill="#22D3EE" stroke="#0F172A" strokeWidth="1.5" />
          <rect x="78" y="40" width="7" height="7" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
        </>
      )}
      {biome === 'SWAMP' && (
        <>
          <ellipse cx="72" cy="55" rx="22" ry="9" fill="#0F766E" stroke="#0F172A" strokeWidth="2" />
          <rect x="64" y="51" width="9" height="5" fill="#22C55E" />
          <rect x="34" y="30" width="9" height="24" fill="#3E2723" stroke="#0F172A" strokeWidth="2" />
          <rect x="24" y="16" width="29" height="16" fill="#3F6212" stroke="#0F172A" strokeWidth="2" />
          <rect x="26" y="32" width="4" height="12" fill="#4D7C0F" />
        </>
      )}
      {biome === 'MUSHROOM' && (
        <>
          <rect x="44" y="32" width="12" height="24" fill="#E2E8F0" stroke="#0F172A" strokeWidth="2" />
          <rect x="30" y="15" width="40" height="18" fill="#DC2626" stroke="#0F172A" strokeWidth="2" />
          <rect x="36" y="19" width="7" height="7" fill="#FFFFFF" />
          <rect x="55" y="21" width="6" height="6" fill="#FFFFFF" />
          <rect x="78" y="40" width="9" height="14" fill="#E2E8F0" stroke="#0F172A" strokeWidth="2" />
          <rect x="71" y="31" width="22" height="11" fill="#92400E" stroke="#0F172A" strokeWidth="2" />
        </>
      )}
      {biome === 'FOREST' && (
        <>
          <rect x="36" y="32" width="9" height="22" fill="#78350F" stroke="#0F172A" strokeWidth="2" />
          <rect x="26" y="14" width="28" height="20" fill="#15803D" stroke="#0F172A" strokeWidth="2" />
          <rect x="64" y="28" width="9" height="26" fill="#E2E8F0" stroke="#0F172A" strokeWidth="2" />
          <rect x="53" y="10" width="30" height="20" fill="#22C55E" stroke="#0F172A" strokeWidth="2" />
          <rect x="86" y="38" width="8" height="16" fill="#78350F" stroke="#0F172A" strokeWidth="2" />
          <rect x="78" y="24" width="24" height="16" fill="#166534" stroke="#0F172A" strokeWidth="2" />
        </>
      )}
      {biome === 'DESERT' && (
        <>
          <polygon points="44,54 68,20 92,54" fill="#D97706" stroke="#0F172A" strokeWidth="2.5" />
          <polygon points="44,54 68,20 68,54" fill="#F59E0B" />
          <rect x="28" y="30" width="8" height="24" fill="#15803D" stroke="#0F172A" strokeWidth="2" />
          <rect x="22" y="37" width="6" height="6" fill="#15803D" stroke="#0F172A" strokeWidth="1.5" />
        </>
      )}
      {biome === 'BADLANDS' && (
        <>
          <rect x="34" y="24" width="36" height="32" fill="#C2410C" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="34" y="34" width="36" height="7" fill="#FACC15" />
          <rect x="70" y="36" width="24" height="20" fill="#9A3412" stroke="#0F172A" strokeWidth="2" />
          <rect x="70" y="42" width="24" height="5" fill="#FDBA74" />
        </>
      )}
      {biome === 'SNOW' && (
        <>
          <polygon points="32,54 46,16 60,54" fill="#0F766E" stroke="#0F172A" strokeWidth="2" />
          <polygon points="38,34 46,16 54,34" fill="#FFFFFF" />
          <polygon points="62,54 78,20 94,54" fill="#115E59" stroke="#0F172A" strokeWidth="2" />
          <polygon points="70,36 78,20 86,36" fill="#FFFFFF" />
          <rect x="50" y="44" width="14" height="12" fill="#E2E8F0" stroke="#0F172A" strokeWidth="2" />
        </>
      )}
      {biome === 'ICE_CAVE' && (
        <>
          <polygon points="30,54 48,14 66,54" fill="#38BDF8" stroke="#0F172A" strokeWidth="2.5" />
          <polygon points="56,54 74,10 92,54" fill="#BAE6FD" stroke="#0F172A" strokeWidth="2.5" />
          <polygon points="78,56 92,26 104,56" fill="#0284C7" stroke="#0F172A" strokeWidth="2" />
        </>
      )}
      {biome === 'OCEAN' && (
        <>
          <rect x="40" y="28" width="46" height="26" fill="#0D9488" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="48" y="18" width="30" height="12" fill="#2DD4BF" stroke="#0F172A" strokeWidth="2" />
          <rect x="58" y="34" width="10" height="10" fill="#FDE047" stroke="#0F172A" strokeWidth="1.5" />
          <rect x="24" y="42" width="10" height="12" fill="#FB7185" stroke="#0F172A" strokeWidth="1.5" />
          <rect x="92" y="44" width="10" height="10" fill="#A855F7" stroke="#0F172A" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}

function HexStageButton({
  stageNum,
  unlocked,
  cleared,
  distanceTag,
  onClick,
}: {
  stageNum: number;
  unlocked: boolean;
  cleared: boolean;
  distanceTag?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={!unlocked}
      onClick={onClick}
      className={`group relative w-11 h-12 sm:w-14 sm:h-[60px] flex items-center justify-center transition-transform ${
        unlocked ? 'cursor-pointer hover:scale-105 active:scale-95' : 'cursor-not-allowed'
      }`}
    >
      <svg viewBox="0 0 64 72" className="w-full h-full drop-shadow-[0_3px_0_rgba(15,23,42,0.55)]">
        <defs>
          <linearGradient id={`hex-grad-${stageNum}-${unlocked ? (cleared ? 'clr' : 'on') : 'off'}`} x1="0" y1="0" x2="0" y2="1">
            {unlocked ? (
              cleared ? (
                <>
                  <stop offset="0%" stopColor="#34D399" />
                  <stop offset="100%" stopColor="#059669" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#FBBF24" />
                  <stop offset="55%" stopColor="#F97316" />
                  <stop offset="100%" stopColor="#DC2626" />
                </>
              )
            ) : (
              <>
                <stop offset="0%" stopColor="#847C63" />
                <stop offset="100%" stopColor="#5E5743" />
              </>
            )}
          </linearGradient>
        </defs>
        <polygon
          points="32,3 60,19 60,53 32,69 4,53 4,19"
          fill={`url(#hex-grad-${stageNum}-${unlocked ? (cleared ? 'clr' : 'on') : 'off'})`}
          stroke={unlocked ? '#FEF08A' : '#3E3829'}
          strokeWidth={unlocked ? '3.5' : '2.5'}
        />
        <polygon
          points="32,8 55,21 55,51 32,64 9,51 9,21"
          fill="none"
          stroke="#0F172A"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
      </svg>

      {unlocked ? (
        <div className="relative z-10 flex flex-col items-center leading-none">
          <span className="font-display font-bold text-base sm:text-lg text-white text-stroke-dark">
            {stageNum}
          </span>
          {distanceTag && (
            <span className="text-[8px] font-bold text-amber-200 text-stroke-dark -mt-0.5">
              {distanceTag}
            </span>
          )}
        </div>
      ) : (
        <Lock className="relative z-10 w-4 h-4 sm:w-5 sm:h-5 text-slate-900 fill-amber-200/80" />
      )}
    </button>
  );
}

export function StagesView({
  progress,
  selectedStageId,
  onSelectStage,
  onStartBattle,
  onNavigate,
  onOpenBalancePanel,
  onBack,
}: {
  progress: PlayerProgress;
  selectedStageId: number;
  onSelectStage: (id: number) => void;
  onStartBattle: (id: number, subStage?: number) => void;
  onNavigate: (view: LobbyView) => void;
  onOpenBalancePanel: () => void;
  onBack: () => void;
}) {
  const [activeMapId, setActiveMapId] = useState<number | null>(null);
  const activeMap = STAGES.find((s) => s.id === activeMapId) ?? null;
  const unlockAll = loadBalanceConfig().unlockAllTestMode;

  const clearedSubCount = activeMap
    ? getMapClearedSubStage(progress.clearedStages, activeMap.id)
    : 0;

  return (
    <div className="relative w-full h-full overflow-hidden flex flex-col justify-between bg-[#CEB37E]">
      {/* Vintage Parchment Map Texture */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 52%, #DFC896 0%, #CBB07A 62%, #A68650 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 72%, transparent 40px, #6B4D26 41px, transparent 42px), radial-gradient(circle at 82% 28%, transparent 65px, #6B4D26 66px, transparent 67px)',
        }}
      />

      {/* TOP HEADER BAR: Torn Dark Parchment Left · Map Title Center · Currencies Right */}
      <header className="relative z-20 shrink-0 flex items-start justify-between gap-2 px-3 sm:px-5 pt-2">
        <div className="flex items-center gap-2.5 bg-[#4B361C]/90 border-2 border-[#0F172A] rounded-xl px-2.5 py-1 shadow-[0_3px_0_#0F172A]">
          <button
            onClick={() => {
              if (activeMap) setActiveMapId(null);
              else onBack();
            }}
            className="voxel-btn w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-white cursor-pointer"
            title="Quay lại"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="font-display font-bold text-base sm:text-lg text-white text-stroke-dark pr-1">
            {activeMap ? 'Chọn bàn' : 'Chọn bản đồ'}
          </h2>
        </div>

        {/* Center Map World Title */}
        <div className="hidden sm:flex flex-col items-center pt-1.5 pointer-events-none">
          <span className="font-display italic font-bold text-lg sm:text-xl text-[#5D431E] tracking-wide">
            {activeMap ? `Map ${activeMap.id} · ${activeMap.name}` : 'Thế Giới BlockDorado'}
          </span>
        </div>

        {/* Right Currencies */}
        <div className="flex items-center gap-2 text-xs font-mono-num pt-0.5">
          <div className="voxel-panel flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#2E1D0D] text-amber-300 font-bold">
            <MinecraftGoldIcon className="w-4 h-4 shrink-0" />
            {progress.gold.toLocaleString()}
          </div>
          <div className="voxel-panel flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#2E1D0D] text-cyan-300 font-bold">
            <MinecraftDiamondIcon className="w-4 h-4 shrink-0" />
            {progress.diamonds.toLocaleString()}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT: Either 10-Map Continent View OR 20-Hex Stage Grid View */}
      {!activeMap ? (
        <main className="relative z-10 flex-1 min-h-0 flex flex-col justify-center px-3 sm:px-8 py-1">
          {/* 10 Minecraft Biome Continents in 2 Staggered Rows of 5 */}
          <div className="grid grid-cols-5 gap-x-2 sm:gap-x-4 gap-y-2 sm:gap-y-3 max-w-5xl mx-auto w-full items-center">
            {STAGES.map((stage, idx) => {
              const unlocked = unlockAll || stage.id <= progress.unlockedStage;
              const cleared = getMapClearedSubStage(progress.clearedStages, stage.id) >= 20;
              const isCurrent = stage.id === selectedStageId;
              const subCleared = getMapClearedSubStage(progress.clearedStages, stage.id);
              const stagger =
                idx % 5 === 1 ? 'translate-y-2' : idx % 5 === 2 ? '-translate-y-1.5' : idx % 5 === 3 ? 'translate-y-1.5' : '';

              return (
                <button
                  key={stage.id}
                  disabled={!unlocked}
                  onClick={() => {
                    onSelectStage(stage.id);
                    setActiveMapId(stage.id);
                  }}
                  className={`group relative flex flex-col items-center justify-center ${stagger} transition-transform ${
                    unlocked ? 'cursor-pointer hover:scale-105' : 'cursor-not-allowed'
                  }`}
                >
                  {isCurrent && (
                    <div
                      className="pointer-events-none absolute -inset-1 rounded-full opacity-75"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(254,240,138,0.85) 0%, rgba(254,240,138,0) 70%)',
                      }}
                    />
                  )}

                  {cleared && (
                    <span className="absolute top-0 right-2 z-20 w-5 h-5 rounded-md bg-emerald-500 border-2 border-[#0F172A] flex items-center justify-center text-white">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}

                  <div className="relative w-full max-w-[120px] sm:max-w-[136px] aspect-[130/102]">
                    <BiomeIslandArt biome={stage.biome} locked={!unlocked} />
                    {!unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-100/95 border-2 border-[#0F172A] flex items-center justify-center shadow">
                          <Lock className="w-4 h-4 text-slate-900" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div
                    className={`relative z-10 -mt-2 px-2.5 sm:px-3 py-0.5 rounded-md border-2 border-[#4B3118] shadow-[0_2px_0_#4B3118] text-[10px] sm:text-xs font-display font-bold truncate max-w-full ${
                      unlocked
                        ? 'bg-gradient-to-b from-[#FAF0D7] to-[#E2C896] text-[#3E2411]'
                        : 'bg-[#C4AE84] text-[#4B3118]/80'
                    }`}
                  >
                    {unlocked
                      ? `${stage.id}. ${stage.name} (${subCleared}/20)`
                      : `${stage.id}. ?`}
                  </div>
                </button>
              );
            })}
          </div>
        </main>
      ) : (
        <main className="relative z-10 flex-1 min-h-0 flex items-center justify-center px-3 sm:px-8 gap-3 sm:gap-8">
          {/* LEFT: Selected Map Island + Scroll Nameplate + Multipliers + 4 Native Minecraft Monsters */}
          <div className="w-[37%] max-w-[290px] flex flex-col items-center justify-center text-center gap-1">
            <div className="relative w-full max-w-[165px] aspect-[130/102] drop-shadow-[0_6px_0_rgba(75,49,24,0.3)]">
              <BiomeIslandArt biome={activeMap.biome} locked={false} />
            </div>
            <div className="px-3.5 py-0.5 rounded-md border-2 border-[#4B3118] bg-gradient-to-b from-[#FAF0D7] to-[#E2C896] shadow-[0_3px_0_#4B3118] font-display font-bold text-xs sm:text-sm text-[#3E2411]">
              {activeMap.id}. {activeMap.name} · {clearedSubCount}/20
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1 mt-0.5">
              <span className="px-1.5 py-0.5 rounded bg-[#4B361C] text-amber-200 font-mono-num text-[9px] font-bold border border-[#0F172A]">
                HP x{activeMap.hpMult} · ATK x{activeMap.atkMult}
              </span>
              {activeMap.milestoneReward && (
                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-[#3E2411] text-[9px] font-bold border border-[#0F172A]">
                  {activeMap.milestoneReward === 'mid_relic'
                    ? 'Mốc: Di vật cổ đại'
                    : 'Mốc: Kho báu cổ đại'}
                </span>
              )}
            </div>
            <p className="text-[10px] font-semibold text-[#4B3118] leading-tight line-clamp-1 px-1">
              {activeMap.themeNote}
            </p>

            {/* 4 Biome Monsters Preview */}
            <div className="grid grid-cols-4 gap-1 w-full mt-0.5">
              {activeMap.enemyIds.map((eid) => {
                const d = ENEMY_DEFINITIONS[eid];
                return (
                  <div
                    key={eid}
                    title={`${d.name} (${d.role}): ${d.special} — ${d.tactic}`}
                    className="rounded-lg border border-[#4B3118] bg-[#FAF0D7]/85 px-0.5 py-1 flex flex-col items-center"
                  >
                    <ChibiPortrait kind={eid} size={30} scale={0.32} animate={false} />
                    <span className="text-[8px] font-bold text-[#3E2411] truncate max-w-full leading-tight">
                      {d.name.split(' ')[0]}
                    </span>
                    <span className="text-[7px] font-semibold text-[#7C2D12] truncate max-w-full leading-none">
                      {d.role}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: 20-Hex Staggered Honeycomb Grid (4 rows × 5 columns) */}
          <div className="flex flex-col gap-0.5 sm:gap-1 items-start">
            {[0, 1, 2, 3].map((rowIdx) => {
              const isStaggered = rowIdx % 2 === 1;
              return (
                <div
                  key={rowIdx}
                  className={`flex items-center gap-1.5 sm:gap-2.5 ${
                    isStaggered ? 'ml-5 sm:ml-8' : ''
                  }`}
                >
                  {[0, 1, 2, 3, 4].map((colIdx) => {
                    const num = rowIdx * 5 + colIdx + 1;
                    const hexUnlocked = unlockAll || isSubStageUnlocked(progress, activeMap.id, num);
                    const hexCleared = num <= clearedSubCount;
                    const dist = getEffectiveDistanceLevel(activeMap.id, num);
                    const distanceTag = dist === 1 ? undefined : getDistanceLabel(dist);
                    return (
                      <HexStageButton
                        key={num}
                        stageNum={num}
                        unlocked={hexUnlocked}
                        cleared={hexCleared}
                        distanceTag={distanceTag}
                        onClick={() => onStartBattle(activeMap.id, num)}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
        </main>
      )}

      {/* BOTTOM ACTION BAR */}
      <footer className="relative z-20 shrink-0 flex items-center justify-center gap-3 pb-2.5 pt-1">
        <button
          onClick={() => {
            if (activeMap) setActiveMapId(null);
            else onBack();
          }}
          className="voxel-btn px-7 py-2 rounded-xl bg-gradient-to-b from-amber-400 to-orange-600 text-white font-display font-bold text-xs sm:text-sm text-stroke-dark cursor-pointer"
        >
          Quay lại
        </button>

        <button
          onClick={() => onNavigate('QUESTS')}
          className="voxel-btn px-6 py-2 rounded-xl bg-gradient-to-b from-violet-500 to-purple-700 text-white font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 text-stroke-dark cursor-pointer"
        >
          <Award className="w-4 h-4 text-amber-300" />
          Huy chương
        </button>

        <button
          onClick={onOpenBalancePanel}
          title="Chỉnh thông số Quái & Màn (Test)"
          className="voxel-btn px-4 py-2 rounded-xl bg-slate-800 text-amber-300 font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer"
        >
          <Sliders className="w-4 h-4" />
          <span className="hidden sm:inline">Thông số</span>
        </button>
      </footer>
    </div>
  );
}

/* ==================== 6. CÀI ĐẶT (SETTINGS) ==================== */
export function SettingsView({
  progress,
  isCloudSynced,
  userEmail,
  onUpdateSettings,
  onUpdateName,
  onGoogleLogin,
  onLogout,
  onResetLocal,
  onRequestFullscreen,
  onOpenBalancePanel,
  onBack,
}: {
  progress: PlayerProgress;
  isCloudSynced: boolean;
  userEmail: string | null;
  onUpdateSettings: (patch: Partial<PlayerProgress['settings']>) => void;
  onUpdateName: (name: string) => void;
  onGoogleLogin: () => void;
  onLogout: () => void;
  onResetLocal: () => void;
  onRequestFullscreen: () => void;
  onOpenBalancePanel: () => void;
  onBack: () => void;
}) {
  const [nameInput, setNameInput] = useState(progress.displayName);

  return (
    <SubViewShell
      title="Cài Đặt Hệ Thống & Tài Khoản"
      gold={progress.gold}
      diamonds={progress.diamonds}
      netheriteIngots={progress.netheriteIngots}
      onBack={onBack}
      footer={
        <div className="flex justify-center">
          <button
            onClick={onBack}
            className="voxel-btn px-6 py-2 rounded-xl bg-sky-600 text-white font-display font-bold text-xs sm:text-sm cursor-pointer"
          >
            Quay lại
          </button>
        </div>
      }
    >
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-2">
        <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Account & Firebase */}
          <div className="voxel-panel p-4 rounded-2xl bg-slate-900/95 flex flex-col gap-3">
            <h3 className="font-display font-bold text-sm text-white flex items-center gap-2">
              <Cloud className="w-4 h-4 text-sky-400" />
              Tài Khoản Firebase Cloud
            </h3>
            {isCloudSynced ? (
              <div className="text-xs text-emerald-300">
                Đã đồng bộ: <span className="font-semibold text-white">{userEmail}</span>
              </div>
            ) : (
              <p className="text-xs text-slate-300">
                Đăng nhập Google để lưu Vàng, Kim Cương và Đội hình lên máy chủ Firebase.
              </p>
            )}
            <div className="flex gap-2">
              <input
                value={nameInput}
                maxLength={32}
                onChange={(e) => setNameInput(e.target.value)}
                className="flex-1 px-2.5 py-1.5 rounded-xl bg-slate-950 border-2 border-[#0F172A] text-xs text-white"
                placeholder="Tên chỉ huy"
              />
              <button
                onClick={() => onUpdateName(nameInput)}
                className="voxel-btn px-3 py-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white cursor-pointer"
              >
                Lưu Tên
              </button>
            </div>
            {isCloudSynced ? (
              <button
                onClick={onLogout}
                className="voxel-btn py-2 rounded-xl bg-slate-700 text-xs font-bold text-rose-300 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Đăng Xuất
              </button>
            ) : (
              <button
                onClick={onGoogleLogin}
                className="voxel-btn py-2 rounded-xl bg-sky-600 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Đăng Nhập Google
              </button>
            )}
          </div>

          {/* Audio & Display */}
          <div className="voxel-panel p-4 rounded-2xl bg-slate-900/95 flex flex-col gap-3">
            <h3 className="font-display font-bold text-sm text-white flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-amber-400" />
              Âm Thanh & Màn Hình
            </h3>

            <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer">
              <span>Âm thanh hiệu ứng</span>
              <input
                type="checkbox"
                checked={progress.settings.soundEnabled}
                onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
                className="accent-emerald-500 w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer">
              <span>Rung màn hình khi nổ chiêu</span>
              <input
                type="checkbox"
                checked={progress.settings.shakeEnabled}
                onChange={(e) => onUpdateSettings({ shakeEnabled: e.target.checked })}
                className="accent-emerald-500 w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer">
              <span>Hiệu ứng hạt cao</span>
              <input
                type="checkbox"
                checked={progress.settings.highParticles}
                onChange={(e) => onUpdateSettings({ highParticles: e.target.checked })}
                className="accent-emerald-500 w-4 h-4"
              />
            </label>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={onRequestFullscreen}
                className="voxel-btn py-2 rounded-xl bg-slate-700 text-xs font-bold text-white cursor-pointer"
              >
                Xoay Ngang Toàn Màn
              </button>
              <button
                onClick={onResetLocal}
                className="voxel-btn py-2 rounded-xl bg-rose-800 text-xs font-bold text-rose-100 cursor-pointer"
              >
                Đặt Lại Dữ Liệu
              </button>
            </div>

            <button
              onClick={onOpenBalancePanel}
              className="voxel-btn w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sliders className="w-4 h-4" />
              Bảng Điều Chỉnh Thông Số (Test & Cân Bằng)
            </button>
          </div>
        </div>
      </div>
    </SubViewShell>
  );
}

export type { LobbyView };
