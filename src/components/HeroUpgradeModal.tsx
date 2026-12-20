import { useMemo, useState } from 'react';
import { getEffectiveUnitStats } from '../data/balanceStore';
import {
  encodeUnitStarAndLevel,
  getCardEffectiveMaxLevel,
  getCardEvolutionCost,
  getHeroExpToNext,
  getHeroUpgradePreview,
  UNIT_DEFINITIONS,
} from '../data/gameData';
import { OwnedCard } from '../types/game';
import { ChibiPortrait } from './ChibiPortrait';
import {
  MinecraftGoldIcon,
  VoxelBackIcon,
  VoxelCheckIcon,
  VoxelUpgradeArrowIcon,
} from './LobbyIcons';
import { getCardTierMeta, StarDisplay } from './UnitCard';

interface HeroUpgradeModalProps {
  targetCard: OwnedCard;
  allCards: OwnedCard[];
  squadCardIds: string[];
  gold: number;
  onToggleLock: (cardUid: string) => void;
  onConfirmUpgrade: (targetUid: string, fodderUids: string[]) => void;
  onConfirmEvolve: (targetUid: string) => void;
  onClose: () => void;
}

export function HeroUpgradeModal({
  targetCard,
  allCards,
  squadCardIds,
  gold,
  onConfirmUpgrade,
  onConfirmEvolve,
  onClose,
}: HeroUpgradeModalProps) {
  const [selectedFodderUids, setSelectedFodderUids] = useState<string[]>([]);
  const [confirmingEvolve, setConfirmingEvolve] = useState(false);

  const cardByUid = useMemo(() => {
    const map = new Map<string, OwnedCard>();
    for (const c of allCards) map.set(c.uid, c);
    return map;
  }, [allCards]);

  const selectedFodderCards = useMemo(
    () =>
      selectedFodderUids
        .map((uid) => cardByUid.get(uid))
        .filter(
          (c): c is OwnedCard =>
            c !== undefined &&
            c.uid !== targetCard.uid &&
            !c.locked &&
            !squadCardIds.includes(c.uid)
        )
        .slice(0, 4),
    [selectedFodderUids, cardByUid, targetCard.uid, squadCardIds]
  );

  const preview = useMemo(
    () => getHeroUpgradePreview(targetCard, selectedFodderCards),
    [targetCard, selectedFodderCards]
  );

  const effectiveMaxLv = getCardEffectiveMaxLevel(targetCard);
  const targetRaw = encodeUnitStarAndLevel(targetCard.star, targetCard.level);
  const targetDef = UNIT_DEFINITIONS[targetCard.unitId];
  const curStats = targetDef ? getEffectiveUnitStats(targetCard.unitId, targetRaw) : null;
  const nextStats = targetDef
    ? getEffectiveUnitStats(
        targetCard.unitId,
        encodeUnitStarAndLevel(targetCard.star, preview.newLevel)
      )
    : null;

  const canEvolve = targetCard.star < 7 && targetCard.level >= effectiveMaxLv;
  const evoCost = getCardEvolutionCost(targetCard.star);
  const canAffordEvo = gold >= evoCost;

  const canUpgrade =
    selectedFodderCards.length > 0 &&
    gold >= preview.goldCost &&
    (preview.expGain > 0 || preview.bonusCapAdded > 0);

  // Exclude target, locked, and equipped squad cards; sort highest star -> lowest star
  const candidateCards = useMemo(() => {
    return allCards
      .filter(
        (c) =>
          c.uid !== targetCard.uid &&
          !c.locked &&
          !squadCardIds.includes(c.uid)
      )
      .sort((a, b) => {
        if (b.star !== a.star) return b.star - a.star;
        if (b.level !== a.level) return b.level - a.level;
        return a.uid.localeCompare(b.uid);
      });
  }, [allCards, targetCard.uid, squadCardIds]);

  const toggleFodder = (card: OwnedCard) => {
    if (card.uid === targetCard.uid || card.locked || squadCardIds.includes(card.uid)) return;
    setConfirmingEvolve(false);
    setSelectedFodderUids((prev) => {
      if (prev.includes(card.uid)) return prev.filter((id) => id !== card.uid);
      if (prev.length >= 4) return prev;
      return [...prev, card.uid];
    });
  };

  const handleUpgradeSubmit = () => {
    if (!canUpgrade) return;
    onConfirmUpgrade(
      targetCard.uid,
      selectedFodderCards.map((c) => c.uid)
    );
    setSelectedFodderUids([]);
    onClose();
  };

  const handleEvolveSubmit = () => {
    if (!canEvolve || !canAffordEvo) return;
    onConfirmEvolve(targetCard.uid);
    setSelectedFodderUids([]);
    setConfirmingEvolve(false);
    onClose();
  };

  const isTargetBomOrKanh = targetCard.unitId === 'bom' || targetCard.unitId === 'kanh';
  const heroStageScale =
    isTargetBomOrKanh && targetCard.star >= 7
      ? 0.62
      : isTargetBomOrKanh && targetCard.star === 6
        ? 0.68
        : 0.86;

  const hasSelection = selectedFodderCards.length > 0;
  const lvChanged = hasSelection && preview.newLevel > targetCard.level;
  const apChanged =
    hasSelection && Boolean(curStats && nextStats && nextStats.damage > curStats.damage);
  const hpChanged =
    hasSelection && Boolean(curStats && nextStats && nextStats.hp > curStats.hp);
  const enoughGold = gold >= preview.goldCost;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gradient-to-b from-[#0C3559] via-[#103E5B] to-[#0B2239] text-white overflow-hidden">
      {/* Top Header — Back + "Nâng cấp" on left, synced Gold tile on right */}
      <header className="relative z-10 shrink-0 flex items-center justify-between gap-2 px-3 sm:px-5 pt-2 pb-1">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="voxel-btn w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-800/90 flex items-center justify-center text-white cursor-pointer shrink-0"
            title="Quay lại"
          >
            <VoxelBackIcon className="w-5 h-5" />
          </button>
          <h2 className="font-display text-lg sm:text-xl font-bold text-white text-stroke-dark truncate">
            Nâng cấp
          </h2>
        </div>

        <div className="voxel-panel flex items-center gap-1.5 bg-amber-950/90 border-amber-400/80 rounded-xl px-2.5 sm:px-3 py-1 shrink-0">
          <MinecraftGoldIcon className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
          <span className="font-mono-num text-[11px] sm:text-sm font-bold text-white text-stroke-dark">
            {gold.toLocaleString()}
          </span>
        </div>
      </header>

      {/* Main Content — Equation Dark Tray, Horizontal Card Rail, Bottom Upgrade Button */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col justify-between gap-1.5 px-3 sm:px-5 pb-2 pt-0.5 overflow-hidden">
        {/* 1. BLACK TRAY EQUATION: [Hero] + [2×2 4 Squares] = [LV / AP / HP / Gold Result] */}
        <section className="shrink-0 w-full max-w-[680px] mx-auto">
          <div className="w-full rounded-2xl bg-slate-950/92 border-2 border-slate-700/90 px-2.5 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-2 sm:gap-3 shadow-[0_6px_20px_rgba(0,0,0,0.5)]">
            {/* Term 1: Compact Animated Hero (raised up, NO dark shadow bar) */}
            <div className="shrink-0 flex flex-col items-center justify-center w-[98px] sm:w-[122px]">
              <div className="flex items-center justify-center h-[88px] sm:h-[104px] w-full">
                {targetDef ? (
                  <ChibiPortrait
                    kind={targetCard.unitId}
                    width={116}
                    height={102}
                    anchorXRatio={0.5}
                    anchorYRatio={
                      targetCard.unitId === 'kanh' && targetCard.star >= 7 ? 0.8 : 0.84
                    }
                    scale={heroStageScale}
                    animate={true}
                    tierLevel={targetRaw}
                  />
                ) : (
                  <span className="font-display font-bold text-2xl text-white/70">?</span>
                )}
              </div>
              <div className="-mt-1 flex items-center justify-center">
                <StarDisplay star={targetCard.star} size="xs" />
              </div>
            </div>

            {/* Operator: + */}
            <span className="shrink-0 font-display text-2xl sm:text-3xl font-bold text-white/85 leading-none select-none">
              +
            </span>

            {/* Term 2: Big 2×2 Square (4 clean empty/selected slots, zero text/numbers) */}
            <div className="shrink-0 grid grid-cols-2 gap-1.5 sm:gap-2 p-1.5 rounded-xl bg-slate-900/90 border border-slate-700/80">
              {[0, 1, 2, 3].map((slotIdx) => {
                const fCard = selectedFodderCards[slotIdx];
                if (!fCard) {
                  return (
                    <div
                      key={slotIdx}
                      className="w-[46px] h-[46px] sm:w-[54px] sm:h-[54px] rounded-lg border-2 border-dashed border-white/25 bg-slate-950/75"
                    />
                  );
                }

                const fMeta = getCardTierMeta(fCard.star);
                const fRaw = encodeUnitStarAndLevel(fCard.star, fCard.level);
                const fDef = UNIT_DEFINITIONS[fCard.unitId];
                const isBomOrKanh = fCard.unitId === 'bom' || fCard.unitId === 'kanh';
                const slotScale =
                  isBomOrKanh && fCard.star >= 7
                    ? 0.34
                    : isBomOrKanh && fCard.star === 6
                      ? 0.38
                      : 0.48;

                return (
                  <button
                    key={fCard.uid}
                    type="button"
                    onClick={() => toggleFodder(fCard)}
                    className={`relative w-[46px] h-[46px] sm:w-[54px] sm:h-[54px] rounded-lg p-[2px] border cursor-pointer active:scale-[0.94] transition-transform ${fMeta.outerClass}`}
                    aria-label="Bỏ chọn"
                  >
                    <div
                      className={`w-full h-full rounded-[6px] overflow-hidden flex items-end justify-center pb-0.5 ${fMeta.innerStyle}`}
                    >
                      {fDef ? (
                        <ChibiPortrait
                          kind={fCard.unitId}
                          width={50}
                          height={46}
                          anchorXRatio={0.5}
                          anchorYRatio={0.94}
                          scale={slotScale}
                          animate={false}
                          tierLevel={fRaw}
                        />
                      ) : (
                        <span className="self-center text-xs font-bold text-white">?</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Operator: = */}
            <span className="shrink-0 font-display text-2xl sm:text-3xl font-bold text-white/85 leading-none select-none">
              =
            </span>

            {/* Term 3: Result Table (LV, AP, HP + Prominent Gold Cost Tile) */}
            <div className="flex-1 min-w-[116px] sm:min-w-[148px] max-w-[196px] rounded-xl bg-slate-900/95 border border-slate-700/80 p-2 flex flex-col gap-1 font-mono-num text-[11px] sm:text-xs">
              <div className="flex items-center justify-between gap-1.5 leading-tight">
                <span className="text-white/70 font-bold">LV</span>
                <span className="font-bold text-white flex items-center gap-1">
                  <span>{targetCard.level}</span>
                  {hasSelection && (
                    <>
                      <span className="text-white/45">→</span>
                      <span className={lvChanged ? 'text-emerald-300' : 'text-white'}>
                        {preview.newLevel}
                      </span>
                    </>
                  )}
                </span>
              </div>

              {curStats && nextStats && (
                <>
                  <div className="flex items-center justify-between gap-1.5 border-t border-white/10 pt-1 leading-tight">
                    <span className="text-white/70 font-bold">AP</span>
                    <span className="font-bold text-white flex items-center gap-1">
                      <span>{curStats.damage.toLocaleString()}</span>
                      {hasSelection && (
                        <>
                          <span className="text-white/45">→</span>
                          <span className={apChanged ? 'text-emerald-300' : 'text-white'}>
                            {nextStats.damage.toLocaleString()}
                          </span>
                        </>
                      )}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-1.5 border-t border-white/10 pt-1 leading-tight">
                    <span className="text-white/70 font-bold">HP</span>
                    <span className="font-bold text-white flex items-center gap-1">
                      <span>{curStats.hp.toLocaleString()}</span>
                      {hasSelection && (
                        <>
                          <span className="text-white/45">→</span>
                          <span className={hpChanged ? 'text-emerald-300' : 'text-white'}>
                            {nextStats.hp.toLocaleString()}
                          </span>
                        </>
                      )}
                    </span>
                  </div>
                </>
              )}

              {/* Highlighted Gold Cost Tile */}
              <div
                className={`mt-0.5 rounded-lg px-2 py-1 border flex items-center justify-between gap-1.5 ${
                  hasSelection && !enoughGold
                    ? 'bg-rose-950/90 border-rose-500/80'
                    : 'bg-amber-950/90 border-amber-400/85'
                }`}
              >
                <MinecraftGoldIcon className="w-4 h-4 shrink-0" />
                <span
                  className={`font-bold text-[11px] sm:text-xs text-stroke-dark ${
                    hasSelection && !enoughGold ? 'text-rose-200' : 'text-white'
                  }`}
                >
                  {hasSelection ? preview.goldCost.toLocaleString() : '0'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Single-Row Horizontal Swipeable Fodder Cards (unlocked & unequipped only, star desc, selected badge) */}
        <section className="flex-1 min-h-0 flex items-center w-full overflow-hidden">
          {candidateCards.length === 0 ? (
            <div className="w-full flex items-center justify-center text-xs text-white/65">
              Không có thẻ nguyên liệu khả dụng
            </div>
          ) : (
            <div className="w-full h-full flex flex-nowrap items-center gap-2 sm:gap-2.5 overflow-x-auto overflow-y-hidden snap-x snap-mandatory pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 py-1 touch-pan-x">
              {candidateCards.map((card) => {
                const isSelected = selectedFodderUids.includes(card.uid);
                const isFull = !isSelected && selectedFodderUids.length >= 4;
                const meta = getCardTierMeta(card.star);
                const def = UNIT_DEFINITIONS[card.unitId];
                const raw = encodeUnitStarAndLevel(card.star, card.level);
                const maxLv = getCardEffectiveMaxLevel(card);
                const expPct =
                  card.level >= maxLv
                    ? 100
                    : Math.min(99, Math.round(((card.exp ?? 0) / getHeroExpToNext(card.level)) * 100));
                const isBomOrKanh = card.unitId === 'bom' || card.unitId === 'kanh';
                const pScale =
                  isBomOrKanh && card.star >= 7
                    ? 0.42
                    : isBomOrKanh && card.star === 6
                      ? 0.46
                      : 0.62;

                return (
                  <button
                    key={card.uid}
                    type="button"
                    disabled={isFull}
                    onClick={() => toggleFodder(card)}
                    className={`relative shrink-0 snap-start w-[82px] sm:w-[92px] h-[112px] sm:h-[126px] max-h-full rounded-xl p-[2px] border text-left transition-transform ${
                      meta.outerClass
                    } ${
                      isSelected
                        ? 'ring-2 ring-amber-300 -translate-y-0.5 cursor-pointer'
                        : isFull
                          ? 'opacity-45 cursor-not-allowed'
                          : 'hover:-translate-y-0.5 cursor-pointer'
                    }`}
                  >
                    <div
                      className={`relative w-full h-full rounded-[9px] overflow-hidden flex flex-col justify-between ${meta.innerStyle}`}
                    >
                      {/* Selected check badge */}
                      {isSelected && (
                        <span className="absolute top-0 right-0 z-20 w-5 h-5 rounded-bl-lg bg-amber-400 border-l-2 border-b-2 border-[#0F172A] flex items-center justify-center">
                          <VoxelCheckIcon className="w-3.5 h-3.5" />
                        </span>
                      )}

                      {/* Stars */}
                      <div className="shrink-0 pt-1 px-0.5 flex items-center justify-center min-h-[13px]">
                        <StarDisplay star={card.star} size="xxs" />
                      </div>

                      {/* Portrait */}
                      <div className="relative flex-1 min-h-0 flex items-end justify-center pb-0.5">
                        {def ? (
                          <ChibiPortrait
                            kind={card.unitId}
                            width={74}
                            height={62}
                            anchorXRatio={0.5}
                            anchorYRatio={card.unitId === 'kanh' && card.star >= 7 ? 0.9 : 0.96}
                            scale={pScale}
                            animate={false}
                            tierLevel={raw}
                          />
                        ) : (
                          <span className="self-center text-xs font-bold text-white">?</span>
                        )}
                      </div>

                      {/* Bottom: Lv + thin EXP bar */}
                      <div className="shrink-0 bg-slate-950/88 px-1.5 py-1 flex flex-col gap-[2px]">
                        <span className="font-mono-num text-[9px] font-bold text-white text-center leading-none">
                          Lv.{card.level}
                        </span>
                        <div className="w-full h-[3px] rounded-full bg-white/18 overflow-hidden">
                          <div
                            style={{ width: `${Math.max(4, expPct)}%` }}
                            className="h-full bg-amber-300"
                          />
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. Bottom Upgrade Action Bar */}
        <footer className="shrink-0 flex items-center justify-center gap-2.5 pt-0.5">
          {canEvolve && !hasSelection && confirmingEvolve ? (
            <>
              <button
                type="button"
                onClick={() => setConfirmingEvolve(false)}
                className="voxel-btn min-h-[38px] sm:min-h-[42px] px-5 rounded-xl bg-slate-700 text-white font-display font-bold text-sm cursor-pointer whitespace-nowrap"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={!canAffordEvo}
                onClick={handleEvolveSubmit}
                className={`voxel-btn min-h-[38px] sm:min-h-[42px] px-6 rounded-xl font-display font-bold text-sm text-white whitespace-nowrap ${
                  canAffordEvo
                    ? 'bg-red-600 cursor-pointer'
                    : 'bg-slate-700/80 text-white/50 cursor-not-allowed'
                }`}
              >
                <span className="text-stroke-dark">
                  Tiến hóa ({evoCost.toLocaleString()})
                </span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={!canUpgrade}
                onClick={handleUpgradeSubmit}
                className={`voxel-btn min-h-[38px] sm:min-h-[42px] min-w-[152px] px-6 rounded-xl font-display font-bold text-sm sm:text-[15px] text-white flex items-center justify-center gap-2 whitespace-nowrap ${
                  canUpgrade
                    ? 'bg-gradient-to-b from-amber-500 to-orange-600 cursor-pointer'
                    : 'bg-slate-700/80 text-white/50 cursor-not-allowed'
                }`}
              >
                <VoxelUpgradeArrowIcon className="w-4 h-4 shrink-0" />
                <span className="text-stroke-dark">Nâng cấp</span>
              </button>

              {canEvolve && !hasSelection && (
                <button
                  type="button"
                  disabled={!canAffordEvo}
                  onClick={() => setConfirmingEvolve(true)}
                  className={`voxel-btn min-h-[38px] sm:min-h-[42px] px-5 rounded-xl font-display font-bold text-sm text-white whitespace-nowrap ${
                    canAffordEvo
                      ? 'bg-gradient-to-b from-rose-500 to-red-700 cursor-pointer'
                      : 'bg-slate-700/80 text-white/50 cursor-not-allowed'
                  }`}
                >
                  <span className="text-stroke-dark">
                    Tiến hóa {targetCard.star + 1}★
                  </span>
                </button>
              )}
            </>
          )}
        </footer>
      </main>
    </div>
  );
}
