import {
  ArrowRight,
  Coins,
  FastForward,
  Flame,
  Gem,
  Pause,
  Pickaxe,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Trophy,
  XCircle,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildEffectiveStageConfig,
  getEffectiveUnitStats,
} from '../data/balanceStore';
import {
  getAccountExpToNext,
  getBaseMaxHp,
  getDistanceLabel,
  getGlobalStageNumber,
  getStageAccountExp,
  getStageHeroExp,
  SKILL_DEFINITIONS,
} from '../data/gameData';
import { BattleEngine2D } from '../engine2d/BattleEngine2D';
import {
  BattleHudSnapshot,
  BattleState,
  PlayerProgress,
  SkillId,
  UnitId,
} from '../types/game';
import { ChibiPortrait } from './ChibiPortrait';

interface BattleView2DProps {
  stageId: number;
  subStage?: number;
  progress: PlayerProgress;
  onMatchFinish: (
    victory: boolean,
    battleGold: number,
    kills: number,
    skillStats?: { tntCasts: number; lightningCasts: number }
  ) => void;
  onNextStage?: () => void;
  onExitToStages: () => void;
  onExitToLobby: () => void;
}

export function BattleView2D({
  stageId,
  subStage = 1,
  progress,
  onMatchFinish,
  onNextStage,
  onExitToStages,
  onExitToLobby,
}: BattleView2DProps) {
  const stage = useMemo(
    () => buildEffectiveStageConfig(stageId, subStage),
    [stageId, subStage]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<BattleEngine2D | null>(null);

  const [battleState, setBattleState] = useState<BattleState>('PLAYING');
  const [matchKey, setMatchKey] = useState(0);
  const [summary, setSummary] = useState<{
    victory: boolean;
    battleGold: number;
    kills: number;
  } | null>(null);

  const [hud, setHud] = useState<BattleHudSnapshot>({
    elapsed: 0,
    mineral: 95,
    maxMineral: 150,
    mineralTier: 1,
    mineralUpgradeCost: 70,
    maxMineralTier: 7,
    allyBaseHp: getBaseMaxHp(progress.baseLevel),
    allyBaseMaxHp: getBaseMaxHp(progress.baseLevel),
    enemyBaseHp: stage.enemyBaseHp,
    enemyBaseMaxHp: stage.enemyBaseHp,
    unitCooldowns: {},
    skillCooldowns: { lightning: 0, meteor: 0, heal: 0, tempest: 0 },
    kills: 0,
    goldEarned: 0,
    speedMultiplier: 1,
    allyCount: 0,
    enemyCount: 0,
    distanceLevel: stage.distanceLevel ?? 1,
    zoomedOut: false,
    bossActive: false,
  });

  const handleEnd = useCallback(
    (
      victory: boolean,
      battleGold: number,
      kills: number,
      skillStats?: { tntCasts: number; lightningCasts: number }
    ) => {
      setSummary({ victory, battleGold, kills });
      setBattleState(victory ? 'VICTORY' : 'DEFEAT');
      onMatchFinish(victory, battleGold, kills, skillStats);
    },
    [onMatchFinish]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setBattleState('PLAYING');
    setSummary(null);

    const freshStage = buildEffectiveStageConfig(stageId, subStage);
    const engine = new BattleEngine2D(canvas, freshStage, progress, {
      onHudUpdate: (snap) => setHud(snap),
      onMatchEnd: handleEnd,
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [stageId, subStage, matchKey]);

  useEffect(() => {
    engineRef.current?.setPaused(battleState === 'PAUSED');
  }, [battleState]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        setBattleState((p) => (p === 'PLAYING' ? 'PAUSED' : p === 'PAUSED' ? 'PLAYING' : p));
        return;
      }
      if (battleState !== 'PLAYING' || !engineRef.current) return;
      if (k >= '1' && k <= '5') {
        const slotIdx = Number(k) - 1;
        const cardUid = progress.squadCardIds[slotIdx];
        const fallbackUnit = progress.squad[slotIdx];
        const keyToDeploy = cardUid || fallbackUnit;
        if (keyToDeploy) engineRef.current.deployUnit(keyToDeploy);
      } else if (k === 'q') engineRef.current.castSkill('lightning');
      else if (k === 'w') engineRef.current.castSkill('meteor');
      else if (k === 'e') engineRef.current.castSkill('heal');
      else if (k === 'r') engineRef.current.castSkill('tempest');
      else if (k === 'z') engineRef.current.toggleZoomOut();
      else if (k === ' ') {
        e.preventDefault();
        engineRef.current.upgradeMineralTier();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [battleState, progress.squad, progress.squadCardIds]);

  const mineralPct = Math.max(0, Math.min(100, (hud.mineral / hud.maxMineral) * 100));
  const leadCardUid = progress.squadCardIds[0];
  const leadCard = leadCardUid
    ? progress.ownedCards.find((c) => c.uid === leadCardUid)
    : undefined;
  const leadUnit = leadCard?.unitId ?? progress.squad[0];
  const leadTierLevel = leadCard
    ? leadCard.star * 1000 + leadCard.level
    : leadUnit
      ? progress.unitLevels[leadUnit] || 1001
      : 1001;
  const distLevel = hud.distanceLevel;
  const accountLv = Math.max(1, Math.floor(progress.accountLevel ?? 1));
  const accountExp = Math.max(0, Math.floor(progress.accountExp ?? 0));
  const accountExpNeed = getAccountExpToNext(accountLv);
  const accountExpPct = Math.min(99, Math.round((accountExp / accountExpNeed) * 100));
  const globalStageNum = getGlobalStageNumber(stage.id, subStage);
  const victoryAccountExp = getStageAccountExp(globalStageNum);
  const victoryHeroExp = getStageHeroExp(globalStageNum);

  const mins = Math.floor(hud.elapsed / 60);
  const secs = Math.floor(hud.elapsed % 60);
  const timeText = `${mins}:${secs.toString().padStart(2, '0')}`;

  const meteorDef = SKILL_DEFINITIONS.find((s) => s.id === 'meteor')!;
  const meteorCd = hud.skillCooldowns.meteor || 0;
  const meteorReady = meteorCd <= 0 && hud.mineral >= meteorDef.manaCost;

  const skillIcons: Record<SkillId, React.ReactNode> = {
    lightning: <Zap className="w-3.5 h-3.5 text-sky-300" />,
    meteor: <Flame className="w-4 h-4 text-orange-300" />,
    heal: <Shield className="w-3.5 h-3.5 text-emerald-300" />,
    tempest: <Sparkles className="w-3.5 h-3.5 text-purple-300" />,
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 select-none">
      {/* Fullscreen 2D Minecraft Battlefield Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* FLOATING TOP HUD (Styled cleanly after El Dorado reference screenshot!) */}
      <header className="pointer-events-none fixed top-0 inset-x-0 z-10 flex items-start justify-between gap-2 px-3 sm:px-5 pt-2">
        {/* TOP-LEFT: Player Card + Meteor Quick Orb + Zoom Out Magnifier */}
        <div className="pointer-events-auto flex items-start gap-2">
          <div className="flex flex-col gap-1">
            <div className="voxel-panel flex items-center gap-2 bg-slate-950/90 rounded-xl px-2 py-1">
              <div className="w-8 h-8 rounded-lg bg-sky-950 border-2 border-[#0F172A] overflow-hidden flex items-center justify-center shrink-0">
                {leadUnit ? (
                  <ChibiPortrait
                    kind={leadUnit}
                    size={34}
                    scale={leadUnit === 'bom' && Math.floor(leadTierLevel / 1000) >= 6 ? 0.24 : 0.36}
                    animate={false}
                    tierLevel={leadTierLevel}
                  />
                ) : (
                  <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
                    <rect x="6" y="4" width="20" height="16" fill="#38BDF8" stroke="#0F172A" strokeWidth="2.5" />
                    <rect x="9" y="7" width="14" height="5" fill="#FDE047" stroke="#0F172A" strokeWidth="1.5" />
                    <rect x="10" y="13" width="3" height="3" fill="#0F172A" />
                    <rect x="19" y="13" width="3" height="3" fill="#0F172A" />
                    <rect x="8" y="20" width="16" height="8" fill="#10B981" stroke="#0F172A" strokeWidth="2.5" />
                  </svg>
                )}
              </div>
              <div className="flex flex-col leading-tight pr-1">
                <div className="flex items-center gap-1">
                  <span className="px-1 rounded bg-amber-400 border border-[#0F172A] font-mono-num text-[9px] font-bold text-slate-950">
                    Lv.{accountLv}
                  </span>
                  <span className="font-display font-bold text-[11px] text-white max-w-[95px] truncate">
                    {progress.displayName}
                  </span>
                </div>
                <div className="flex items-center gap-1 my-0.5">
                  <div className="w-16 h-1 rounded-full bg-slate-950 border border-slate-700 overflow-hidden">
                    <div
                      style={{ width: `${accountExpPct}%` }}
                      className="h-full bg-gradient-to-r from-amber-400 to-cyan-300"
                    />
                  </div>
                  <span className="font-mono-num text-[8px] font-bold text-cyan-300">
                    {accountExpPct}%
                  </span>
                </div>
                <span className="text-[10px] font-mono-num font-bold text-amber-300">
                  Màn {globalStageNum} ({stage.id}-{subStage}) · {getDistanceLabel(distLevel)}
                </span>
              </div>
            </div>
          </div>

          {/* Circular Meteor Quick Button */}
          <button
            type="button"
            disabled={!meteorReady}
            onClick={() => engineRef.current?.castSkill('meteor')}
            title="Mưa TNT [W]"
            className={`voxel-btn relative w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center ${
              meteorReady
                ? 'bg-gradient-to-b from-orange-400 to-red-600 cursor-pointer'
                : 'bg-slate-800 opacity-65 cursor-not-allowed'
            }`}
          >
            <Flame className="w-5 h-5 text-yellow-200 drop-shadow" />
            <span className="absolute -bottom-1 -right-1 px-1 rounded bg-slate-950 border border-[#0F172A] text-[9px] font-mono-num font-bold text-amber-300">
              {meteorCd > 0 ? `${Math.ceil(meteorCd)}s` : meteorDef.manaCost}
            </span>
          </button>

          {/* Circular Magnifying Glass Zoom Out Button (highlighted on Distance 3 = Xa!) */}
          <button
            type="button"
            onClick={() => engineRef.current?.toggleZoomOut()}
            title={hud.zoomedOut ? 'Thu gần chiến trường' : 'Phóng rộng toàn bản đồ [Z]'}
            className={`voxel-btn relative w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center cursor-pointer ${
              hud.zoomedOut
                ? 'bg-amber-400 text-slate-950 ring-2 ring-white'
                : distLevel === 3
                  ? 'bg-[#8B6A3E] text-amber-200 ring-2 ring-amber-300'
                  : 'bg-[#6E5330] text-amber-100'
            }`}
          >
            {hud.zoomedOut ? <ZoomIn className="w-5 h-5" /> : <ZoomOut className="w-5 h-5" />}
            {distLevel === 3 && (
              <span className="absolute -bottom-1.5 px-1.5 rounded bg-slate-950 border border-[#0F172A] text-[8px] font-bold text-amber-300 whitespace-nowrap">
                {hud.zoomedOut ? 'Gần' : 'Rộng'}
              </span>
            )}
          </button>
        </div>

        {/* TOP-CENTER: Golden Timer + Biome Info Banner + Boss HP */}
        <div className="pointer-events-auto flex flex-col items-center">
          <div className="flex items-center gap-1.5 bg-[#4B3118]/90 border-2 border-[#0F172A] rounded-full px-3 py-0.5 shadow-[0_2px_0_#0F172A]">
            <span className="w-5 h-5 rounded-full bg-amber-400 border border-[#0F172A] flex items-center justify-center font-mono-num text-[10px] font-bold text-slate-950">
              ⏱
            </span>
            <span className="font-mono-num text-xs font-bold text-amber-200">{timeText}</span>
            <span className="hidden sm:inline text-[11px] font-display font-bold text-white pl-1 border-l border-amber-200/30">
              {stage.id}. {stage.name}
            </span>
          </div>

          {hud.bossActive && hud.bossName && (
            <div className="voxel-panel mt-1 w-56 px-2.5 py-1 rounded-xl bg-slate-900/95">
              <div className="flex justify-between text-[10px] font-bold text-cyan-300">
                <span className="truncate">{hud.bossName}</span>
                <span className="font-mono-num">{Math.round((hud.bossHpRatio ?? 0) * 100)}%</span>
              </div>
              <div className="h-1.5 rounded bg-slate-950 overflow-hidden mt-0.5">
                <div
                  style={{ width: `${Math.max(0, (hud.bossHpRatio ?? 0) * 100)}%` }}
                  className="h-full bg-cyan-400"
                />
              </div>
            </div>
          )}
        </div>

        {/* TOP-RIGHT: Gold, Diamonds, Speed Multiplier */}
        <div className="pointer-events-auto flex items-center gap-1.5 text-[11px] font-mono-num">
          <div className="hidden sm:flex voxel-panel items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-950/90 text-amber-300 font-bold">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            {(progress.gold + hud.goldEarned).toLocaleString()}
          </div>
          <div className="hidden sm:flex voxel-panel items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-950/90 text-cyan-300 font-bold">
            <Gem className="w-3.5 h-3.5 text-cyan-400" />
            {progress.diamonds.toLocaleString()}
          </div>
          <button
            type="button"
            onClick={() => {
              const next = hud.speedMultiplier === 1 ? 1.5 : hud.speedMultiplier === 1.5 ? 2 : 1;
              engineRef.current?.setSpeedMultiplier(next);
            }}
            className="voxel-btn flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-800 text-white font-bold cursor-pointer"
          >
            <FastForward className="w-3 h-3 text-amber-400" />
            {hud.speedMultiplier}x
          </button>
        </div>
      </header>

      {/* BOTTOM WOODEN EL DORADO COMMAND CONSOLE (Mirrors Reference Battle Screenshot!) */}
      <footer className="pointer-events-auto fixed bottom-0 inset-x-0 z-10 bg-gradient-to-b from-[#927042] to-[#6B4E2A] border-t-[3px] border-[#0F172A] px-2 sm:px-4 pt-1 pb-1.5">
        {/* Top Console Strip: Mineral Meter Left + Army Count Right */}
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3 px-1 pb-1">
          <div className="flex items-center gap-2 flex-1 max-w-xs">
            <div className="flex-1 h-3 rounded-md bg-slate-950 border-2 border-[#0F172A] overflow-hidden relative">
              <div
                style={{ width: `${mineralPct}%` }}
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-100"
              />
            </div>
            <span className="font-mono-num text-[11px] font-bold text-white text-stroke-dark whitespace-nowrap">
              {hud.mineral}/{hud.maxMineral}
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-mono-num font-bold text-amber-100">
            <span>Tiêu diệt: {hud.kills}</span>
            <span>Quân: {hud.allyCount} · Địch: {hud.enemyCount}</span>
          </div>
        </div>

        {/* Bottom Deck Row: 4 Skills Cluster + Mineral Crystal Upgrade + 5 Squad Cards + Pause Button */}
        <div className="max-w-5xl mx-auto grid grid-cols-12 gap-1.5 items-stretch">
          {/* Skills Cluster (4 quick buttons Q/W/E/R) */}
          <div className="col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-1">
            {SKILL_DEFINITIONS.map((sk) => {
              const cd = hud.skillCooldowns[sk.id] || 0;
              const ready = cd <= 0 && hud.mineral >= sk.manaCost;
              return (
                <button
                  key={sk.id}
                  type="button"
                  disabled={!ready}
                  onClick={() => engineRef.current?.castSkill(sk.id as SkillId)}
                  title={`${sk.name} [${sk.hotkey}]`}
                  className={`voxel-btn relative overflow-hidden flex flex-col items-center justify-between py-1 px-0.5 rounded-lg ${
                    ready
                      ? 'bg-gradient-to-b from-amber-500 to-orange-700 cursor-pointer'
                      : 'bg-slate-800 opacity-60 cursor-not-allowed'
                  }`}
                >
                  {cd > 0 && (
                    <div
                      style={{ height: `${Math.min(100, (cd / sk.cooldown) * 100)}%` }}
                      className="absolute bottom-0 inset-x-0 bg-slate-950/80 pointer-events-none"
                    />
                  )}
                  <div className="relative z-10 flex items-center gap-0.5">
                    {skillIcons[sk.id]}
                  </div>
                  <span className="relative z-10 text-[9px] font-display font-bold text-white truncate max-w-full">
                    {sk.name.split(' ')[0]}
                  </span>
                  <span className="relative z-10 text-[9px] font-mono-num font-bold text-cyan-200">
                    {cd > 0 ? `${Math.ceil(cd)}s` : sk.manaCost}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mineral Crystal Upgrade Card */}
          <button
            type="button"
            disabled={
              hud.mineralTier >= hud.maxMineralTier || hud.mineral < hud.mineralUpgradeCost
            }
            onClick={() => engineRef.current?.upgradeMineralTier()}
            className="voxel-btn col-span-2 flex flex-col items-center justify-between py-1 rounded-lg bg-gradient-to-b from-sky-400 to-sky-700 disabled:from-slate-700 disabled:to-slate-800 disabled:opacity-65 cursor-pointer"
          >
            <div className="flex items-center gap-1 text-[10px] font-display font-bold text-white text-stroke-dark">
              <Pickaxe className="w-3.5 h-3.5 text-amber-300" />
              Mỏ Lv.{hud.mineralTier}
            </div>
            <div className="w-full border-t border-[#0F172A]/40 pt-0.5 text-[10px] font-mono-num font-bold text-cyan-100">
              {hud.mineralTier >= hud.maxMineralTier ? 'MAX' : hud.mineralUpgradeCost}
            </div>
          </button>

          {/* 5 Squad Character Summon Cards */}
          <div className="col-span-6 grid grid-cols-5 gap-1">
            {[0, 1, 2, 3, 4].map((idx) => {
              const cardUid = progress.squadCardIds[idx];
              const card = cardUid
                ? progress.ownedCards.find((c) => c.uid === cardUid)
                : undefined;
              const id: UnitId | undefined = card?.unitId ?? progress.squad[idx];
              if (!id) {
                return (
                  <div
                    key={idx}
                    className="rounded-lg border-2 border-[#0F172A] bg-[#3E2A14]/70 flex items-center justify-center text-[10px] text-amber-200/40"
                  >
                    --
                  </div>
                );
              }
              const deployKey = card ? card.uid : id;
              const rawLv = card
                ? card.star * 1000 + card.level
                : progress.unitLevels[id] || 1001;
              const stats = getEffectiveUnitStats(id, rawLv);
              const cd = hud.unitCooldowns[deployKey] || 0;
              const ready = cd <= 0 && hud.mineral >= stats.cost;
              const portraitScale =
                (id === 'bom' || id === 'kanh') && stats.star >= 7
                  ? 0.22
                  : (id === 'bom' || id === 'kanh') && stats.star === 6
                    ? 0.26
                    : 0.34;
              const slotBg =
                stats.star >= 7
                  ? 'from-fuchsia-300 via-amber-200 to-cyan-200'
                  : stats.star === 6
                    ? 'from-purple-300 to-violet-500'
                    : stats.star === 5
                      ? 'from-cyan-200 to-sky-400'
                      : stats.star === 4
                        ? 'from-amber-200 to-yellow-400'
                        : 'from-[#F5E6C8] to-[#D6B784]';

              return (
                <button
                  key={deployKey}
                  type="button"
                  disabled={!ready}
                  onClick={() => engineRef.current?.deployUnit(deployKey)}
                  className={`voxel-btn relative overflow-hidden flex flex-col items-center justify-between pt-0.5 pb-1 px-1 rounded-lg ${
                    ready
                      ? `bg-gradient-to-b ${slotBg} cursor-pointer`
                      : 'bg-slate-800 opacity-60 cursor-not-allowed'
                  }`}
                >
                  {cd > 0 && (
                    <div
                      style={{ height: `${Math.min(100, (cd / stats.cooldown) * 100)}%` }}
                      className="absolute bottom-0 inset-x-0 bg-slate-950/80 pointer-events-none"
                    />
                  )}
                  <span
                    className={`absolute top-0.5 left-1 text-[8px] font-mono-num font-bold ${
                      stats.star >= 6 ? 'text-slate-950' : 'text-amber-900'
                    }`}
                  >
                    {stats.star}★
                  </span>
                  <ChibiPortrait
                    kind={id}
                    size={32}
                    scale={portraitScale}
                    animate={false}
                    tierLevel={rawLv}
                  />
                  <div className="relative z-10 w-full flex flex-col items-center gap-0.5">
                    <span
                      className={`text-[10px] font-mono-num font-bold ${
                        ready ? 'text-slate-950' : 'text-amber-300'
                      }`}
                    >
                      {cd > 0 ? `${cd.toFixed(1)}s` : stats.cost}
                    </span>
                    <div className="w-full h-1 rounded-full bg-slate-950/40 overflow-hidden">
                      <div
                        style={{
                          width: cd > 0 ? `${Math.max(0, 100 - (cd / stats.cooldown) * 100)}%` : '100%',
                        }}
                        className={`h-full ${ready ? 'bg-amber-400' : 'bg-slate-500'}`}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Rightmost Wooden Pause Button */}
          <button
            type="button"
            onClick={() =>
              setBattleState((p) => (p === 'PLAYING' ? 'PAUSED' : p === 'PAUSED' ? 'PLAYING' : p))
            }
            className="voxel-btn col-span-1 rounded-lg bg-[#7A5D36] text-amber-200 flex items-center justify-center cursor-pointer"
            title="Tạm dừng"
          >
            {battleState === 'PAUSED' ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
          </button>
        </div>
      </footer>

      {/* Pause Modal */}
      {battleState === 'PAUSED' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80">
          <div className="voxel-panel w-72 p-5 rounded-2xl bg-slate-900 flex flex-col gap-3 text-center">
            <h3 className="font-display text-xl font-bold text-white">Tạm Dừng</h3>
            <button
              onClick={() => setBattleState('PLAYING')}
              className="voxel-btn py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
            >
              Tiếp Tục
            </button>
            <button
              onClick={() => setMatchKey((k) => k + 1)}
              className="voxel-btn py-2.5 rounded-xl bg-sky-600 text-white text-xs font-bold cursor-pointer"
            >
              Chơi Lại
            </button>
            <button
              onClick={onExitToStages}
              className="voxel-btn py-2.5 rounded-xl bg-amber-600 text-white text-xs font-bold cursor-pointer"
            >
              Chọn Bàn Khác
            </button>
            <button
              onClick={onExitToLobby}
              className="voxel-btn py-2.5 rounded-xl bg-slate-700 text-slate-100 text-xs font-bold cursor-pointer"
            >
              Về Sảnh Chính
            </button>
          </div>
        </div>
      )}

      {/* Victory / Defeat Modal */}
      {(battleState === 'VICTORY' || battleState === 'DEFEAT') && summary && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/85 p-4">
          <div className="voxel-panel w-80 p-5 rounded-2xl bg-slate-900 flex flex-col items-center gap-3 text-center">
            {summary.victory ? (
              <Trophy className="w-10 h-10 text-amber-400" />
            ) : (
              <XCircle className="w-10 h-10 text-rose-500" />
            )}
            <h3 className="font-display text-2xl font-bold text-white">
              {summary.victory ? `Thắng Màn ${stage.id}-${subStage}!` : 'Thất Bại'}
            </h3>
            <div className="voxel-panel w-full grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-950 font-mono-num text-xs">
              <div>
                <div className="text-slate-400 text-[10px]">Tiêu diệt</div>
                <div className="font-bold text-white">{summary.kills}</div>
              </div>
              <div>
                <div className="text-slate-400 text-[10px]">Vàng</div>
                <div className="font-bold text-amber-400">
                  +{summary.battleGold + (summary.victory ? stage.rewardGold : 0)}
                </div>
              </div>
              <div>
                <div className="text-slate-400 text-[10px]">Kim Cương</div>
                <div className="font-bold text-cyan-400">
                  +{summary.victory ? stage.rewardDiamonds : 0}
                </div>
              </div>
              {summary.victory && (
                <div className="col-span-3 pt-1.5 border-t border-slate-800 flex items-center justify-around text-[10px]">
                  <span className="text-amber-300 font-bold">
                    +{victoryAccountExp} EXP Tài khoản
                  </span>
                  <span className="text-emerald-300 font-bold">
                    +{victoryHeroExp} EXP Tướng ra trận
                  </span>
                </div>
              )}
            </div>
            <div className="w-full flex flex-col gap-2">
              {summary.victory && onNextStage && (
                <button
                  onClick={onNextStage}
                  className="voxel-btn w-full py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  Màn Tiếp Theo
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <div className="w-full flex gap-2">
                <button
                  onClick={() => setMatchKey((k) => k + 1)}
                  className="voxel-btn flex-1 py-2.5 rounded-xl bg-sky-600 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Đánh Lại
                </button>
                <button
                  onClick={onExitToStages}
                  className="voxel-btn flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                >
                  Chọn Bàn
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
