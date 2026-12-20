import { onAuthStateChanged, User } from 'firebase/auth';
import { Smartphone } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BalanceEditorModal } from './components/BalanceEditorModal';
import { BattleView2D } from './components/BattleView2D';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HeroUpgradeModal } from './components/HeroUpgradeModal';
import {
  QuestsView,
  SettingsView,
  SquadView,
  StagesView,
  SummonView,
  UpgradesView,
} from './components/LobbySubViews';
import { MainLobby } from './components/MainLobby';
import { buildEffectiveStageConfig } from './data/balanceStore';
import {
  ALL_UNIT_IDS,
  applyAccountExpGain,
  applyStageVictoryProgress,
  decodeUnitStarAndLevel,
  DEFAULT_PROGRESS,
  encodeUnitStarAndLevel,
  getCardEffectiveMaxLevel,
  getCardEvolutionCost,
  getCardSellValue,
  getCardStorageLimit,
  getGlobalStageNumber,
  getHeroTotalExpToLevel,
  getHeroUpgradePreview,
  DAILY_QUESTS,
  getLevelMilestoneReward,
  getMapClearQuestReward,
  getMapClearedSubStage,
  getStageAccountExp,
  getStageHeroExp,
  getStandardUpgradeCost,
  getStorageUpgradeCost,
  getSummonRepeatCost,
  getTodayDateKey,
  isDailyFreeSummonAvailable,
  normalizeQuestState,
  resolveHeroLevelFromExp,
  rollSummonStar,
  STAGES,
  SUMMON_BANNERS,
  UNIT_DEFINITIONS,
  WEEKLY_QUESTS,
} from './data/gameData';
import { soundEngine } from './engine/audio';
import {
  auth,
  signInWithGoogle,
  signOutPlayer,
  testFirestoreConnection,
} from './firebase/firebase';
import {
  loadLocalProgress,
  loadOrCreateCloudProfile,
  saveCloudProfile,
  saveLocalProgress,
} from './firebase/playerStore';
import {
  LobbyView,
  PlayerProgress,
  SummonBatchResult,
  SummonResultCard,
  SummonTier,
  UnitId,
} from './types/game';

function AppInner() {
  const [progress, setProgress] = useState<PlayerProgress>(loadLocalProgress);
  const [view, setView] = useState<LobbyView>('LOBBY');
  const [selectedStageId, setSelectedStageId] = useState<number>(1);
  const [selectedSubStage, setSelectedSubStage] = useState<number>(1);
  const [showBalanceModal, setShowBalanceModal] = useState<boolean>(false);
  const [, setBalanceVersion] = useState<number>(0);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [dismissRotateHint, setDismissRotateHint] = useState(false);
  const [upgradeFocusCardUid, setUpgradeFocusCardUid] = useState<string | null>(null);
  const [lastSummon, setLastSummon] = useState<SummonBatchResult | null>(null);

  const progressRef = useRef(progress);
  progressRef.current = progress;
  const saveTimeoutRef = useRef<number | null>(null);

  // Startup Firestore connection check
  useEffect(() => {
    testFirestoreConnection();
  }, []);

  // Auth listener & Cloud Profile load
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        setAuthLoading(true);
        try {
          const cloudData = await loadOrCreateCloudProfile(
            nextUser.uid,
            nextUser.displayName || 'Chỉ Huy Khối Vuông',
            progressRef.current
          );
          setProgress(cloudData);
          saveLocalProgress(cloudData);
        } finally {
          setAuthLoading(false);
        }
      }
    });
    return unsub;
  }, []);

  // Sync audio mute setting
  useEffect(() => {
    soundEngine.muted = !progress.settings.soundEnabled;
  }, [progress.settings.soundEnabled]);

  // Persist local + debounced Firestore save
  const commitProgress = useCallback(
    (updater: (prev: PlayerProgress) => PlayerProgress) => {
      setProgress((prev) => {
        const next = updater(prev);
        saveLocalProgress(next);

        if (user && next.uid === user.uid) {
          if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
          saveTimeoutRef.current = window.setTimeout(() => {
            saveCloudProfile(next).catch((err) => console.error(err));
          }, 900);
        }
        return next;
      });
    },
    [user]
  );

  const requestLandscapeFullscreen = () => {
    const el = document.documentElement;
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
    const orientation = (screen as unknown as { orientation?: { lock?: (m: string) => Promise<void> } })
      .orientation;
    if (orientation?.lock) {
      orientation.lock('landscape').catch(() => {});
    }
  };

  const rebuildSquadUnitLists = (
    ownedCards: PlayerProgress['ownedCards'],
    squadCardIds: string[]
  ) => {
    const byUid = new Map(ownedCards.map((c) => [c.uid, c]));
    const cleanSquadCardIds = squadCardIds.filter((uid) => byUid.has(uid)).slice(0, 5);
    const squad: UnitId[] = [];
    const unitLevels: Record<UnitId, number> = {};
    for (const c of ownedCards) {
      const enc = encodeUnitStarAndLevel(c.star, c.level);
      if (!unitLevels[c.unitId] || enc > unitLevels[c.unitId]) {
        unitLevels[c.unitId] = enc;
      }
    }
    for (const uid of cleanSquadCardIds) {
      const card = byUid.get(uid);
      if (card) squad.push(card.unitId);
    }
    const unlockedUnits = Array.from(new Set(ownedCards.map((c) => c.unitId)));
    return { cleanSquadCardIds, squad, unlockedUnits, unitLevels };
  };

  const handleEquipCard = (cardUid: string) => {
    commitProgress((prev) => {
      if (prev.squadCardIds.includes(cardUid)) return prev;
      if (prev.squadCardIds.length >= 5) return prev;
      if (!prev.ownedCards.some((c) => c.uid === cardUid)) return prev;
      const nextIds = [...prev.squadCardIds, cardUid];
      const synced = rebuildSquadUnitLists(prev.ownedCards, nextIds);
      return {
        ...prev,
        squadCardIds: synced.cleanSquadCardIds,
        squad: synced.squad,
        unlockedUnits: synced.unlockedUnits,
        unitLevels: synced.unitLevels,
      };
    });
  };

  const handleUnequipCard = (cardUid: string) => {
    commitProgress((prev) => {
      if (!prev.squadCardIds.includes(cardUid)) return prev;
      const nextIds = prev.squadCardIds.filter((uid) => uid !== cardUid);
      const synced = rebuildSquadUnitLists(prev.ownedCards, nextIds);
      return {
        ...prev,
        squadCardIds: synced.cleanSquadCardIds,
        squad: synced.squad,
        unlockedUnits: synced.unlockedUnits,
        unitLevels: synced.unitLevels,
      };
    });
  };

  const handleToggleLockCard = (cardUid: string) => {
    commitProgress((prev) => {
      const idx = prev.ownedCards.findIndex((c) => c.uid === cardUid);
      if (idx === -1) return prev;
      const nextCards = prev.ownedCards.map((c, i) =>
        i === idx ? { ...c, locked: !c.locked } : c
      );
      return {
        ...prev,
        ownedCards: nextCards,
      };
    });
  };

  const handleUpgradeCardWithFodder = (targetUid: string, fodderUids: string[]) => {
    commitProgress((prev) => {
      const targetIdx = prev.ownedCards.findIndex((c) => c.uid === targetUid);
      if (targetIdx === -1) return prev;
      const targetCard = prev.ownedCards[targetIdx];

      const uniqueFodderUids = Array.from(new Set(fodderUids))
        .filter((uid) => uid !== targetUid)
        .slice(0, 4);
      if (uniqueFodderUids.length === 0) return prev;

      const byUid = new Map(prev.ownedCards.map((c) => [c.uid, c]));
      const fodderCards = uniqueFodderUids
        .map((uid) => byUid.get(uid))
        .filter(
          (c): c is PlayerProgress['ownedCards'][number] =>
            c !== undefined && !c.locked && !prev.squadCardIds.includes(c.uid)
        );
      if (fodderCards.length === 0) return prev;

      const preview = getHeroUpgradePreview(targetCard, fodderCards);
      if (prev.gold < preview.goldCost) return prev;

      const consumedSet = new Set(fodderCards.map((c) => c.uid));
      const nextCards = prev.ownedCards
        .filter((c) => !consumedSet.has(c.uid))
        .map((c) =>
          c.uid === targetUid
            ? {
                ...c,
                level: preview.newLevel,
                exp: preview.newExp,
                bonusMaxLevel: preview.newBonusMaxLevel,
              }
            : c
        );
      const synced = rebuildSquadUnitLists(nextCards, prev.squadCardIds);
      const qs = normalizeQuestState(prev.questState);
      soundEngine.playHeal();
      return {
        ...prev,
        gold: prev.gold - preview.goldCost,
        ownedCards: nextCards,
        squadCardIds: synced.cleanSquadCardIds,
        squad: synced.squad,
        unlockedUnits: synced.unlockedUnits,
        unitLevels: synced.unitLevels,
        questState: {
          ...qs,
          weekly: { ...qs.weekly, goldSpent: qs.weekly.goldSpent + preview.goldCost },
        },
        stats: { ...prev.stats, totalUpgrades: prev.stats.totalUpgrades + 1 },
      };
    });
  };

  const handleEvolveCard = (cardUid: string) => {
    commitProgress((prev) => {
      const idx = prev.ownedCards.findIndex((c) => c.uid === cardUid);
      if (idx === -1) return prev;
      const card = prev.ownedCards[idx];
      if (card.star >= 7) return prev;
      const effectiveMax = getCardEffectiveMaxLevel(card);
      if (card.level < effectiveMax) return prev;
      const cost = getCardEvolutionCost(card.star);
      if (prev.gold < cost) return prev;

      const nextCards = prev.ownedCards.map((c, i) =>
        i === idx
          ? {
              ...c,
              star: c.star + 1,
              level: 1,
              exp: 0,
              bonusMaxLevel: 0,
            }
          : c
      );
      const synced = rebuildSquadUnitLists(nextCards, prev.squadCardIds);
      const qs = normalizeQuestState(prev.questState);
      soundEngine.playVictory();
      return {
        ...prev,
        gold: prev.gold - cost,
        ownedCards: nextCards,
        squadCardIds: synced.cleanSquadCardIds,
        squad: synced.squad,
        unlockedUnits: synced.unlockedUnits,
        unitLevels: synced.unitLevels,
        questState: {
          ...qs,
          weekly: { ...qs.weekly, goldSpent: qs.weekly.goldSpent + cost },
        },
        stats: { ...prev.stats, totalUpgrades: prev.stats.totalUpgrades + 1 },
      };
    });
  };

  const handleSellCard = (cardUid: string) => {
    commitProgress((prev) => {
      const card = prev.ownedCards.find((c) => c.uid === cardUid);
      if (!card) return prev;
      // Strict guard: never sell locked or squad-equipped cards
      if (card.locked || prev.squadCardIds.includes(cardUid)) return prev;
      const gain = getCardSellValue(card.star, card.level);
      const nextCards = prev.ownedCards.filter((c) => c.uid !== cardUid);
      const nextIds = prev.squadCardIds.filter((uid) => uid !== cardUid);
      const synced = rebuildSquadUnitLists(nextCards, nextIds);
      soundEngine.playDeploy();
      return {
        ...prev,
        gold: prev.gold + gain,
        ownedCards: nextCards,
        squadCardIds: synced.cleanSquadCardIds,
        squad: synced.squad,
        unlockedUnits: synced.unlockedUnits,
        unitLevels: synced.unitLevels,
      };
    });
  };

  const handleUpgradeGlobal = (
    kind:
      | 'mineral'
      | 'mineralCap'
      | 'tntCooldown'
      | 'tntDamage'
      | 'base'
      | 'storage'
      | 'lightningDamage'
      | 'lightningCount'
      | 'skill'
  ) => {
    commitProgress((prev) => {
      if (kind === 'storage') {
        const curLv = prev.storageLevel || 1;
        const cost = getStorageUpgradeCost(curLv);
        if (curLv >= 71 || prev.diamonds < cost) return prev;
        const qs = normalizeQuestState(prev.questState);
        soundEngine.playHeal();
        return {
          ...prev,
          diamonds: prev.diamonds - cost,
          storageLevel: curLv + 1,
          questState: {
            ...qs,
            weekly: { ...qs.weekly, diamondsSpent: qs.weekly.diamondsSpent + cost },
          },
          stats: { ...prev.stats, totalUpgrades: prev.stats.totalUpgrades + 1 },
        };
      }
      const fieldMap: Record<
        Exclude<typeof kind, 'storage'>,
        | 'mineralLevel'
        | 'mineralCapLevel'
        | 'tntCooldownLevel'
        | 'tntDamageLevel'
        | 'baseLevel'
        | 'lightningDamageLevel'
        | 'lightningCountLevel'
        | 'skillLevel'
      > = {
        mineral: 'mineralLevel',
        mineralCap: 'mineralCapLevel',
        tntCooldown: 'tntCooldownLevel',
        tntDamage: 'tntDamageLevel',
        base: 'baseLevel',
        lightningDamage: 'lightningDamageLevel',
        lightningCount: 'lightningCountLevel',
        skill: 'skillLevel',
      };
      const field = fieldMap[kind];
      const curLv = Number(prev[field] ?? 1);
      const cost = getStandardUpgradeCost(curLv);
      if (curLv >= 100 || prev.gold < cost) return prev;
      const qs = normalizeQuestState(prev.questState);
      soundEngine.playHeal();
      return {
        ...prev,
        gold: prev.gold - cost,
        [field]: curLv + 1,
        questState: {
          ...qs,
          weekly: { ...qs.weekly, goldSpent: qs.weekly.goldSpent + cost },
        },
        stats: { ...prev.stats, totalUpgrades: prev.stats.totalUpgrades + 1 },
      };
    });
  };

  const handleSummon = (tier: SummonTier, isRepeat = false) => {
    const pack = SUMMON_BANNERS.find((b) => b.tier === tier);
    if (!pack) return;
    const cur = progressRef.current;

    if (pack.currency === 'FREE') {
      if (!isDailyFreeSummonAvailable(cur.lastFreeSummonDate)) return;
    }

    const storageLimit = getCardStorageLimit(cur.storageLevel);
    if (cur.ownedCards.length + pack.cardCount > storageLimit) return;

    const effectiveCost =
      pack.currency === 'FREE'
        ? 0
        : isRepeat
          ? getSummonRepeatCost(pack)
          : pack.cost;

    if (pack.currency === 'DIAMOND' && cur.diamonds < effectiveCost) return;
    if (pack.currency === 'NETHERITE' && (cur.netheriteIngots ?? 0) < effectiveCost) return;

    const rolledCards: SummonResultCard[] = [];
    const seenUnitIds = new Set(cur.ownedCards.map((c) => c.unitId));
    const batchId = `batch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    for (let i = 0; i < pack.cardCount; i++) {
      const rolledStar = rollSummonStar(pack);
      const eligiblePool = ALL_UNIT_IDS.filter(
        (id) => (UNIT_DEFINITIONS[id]?.maxStar ?? 1) >= rolledStar
      );
      const finalPool = eligiblePool.length > 0 ? eligiblePool : ALL_UNIT_IDS;
      const picked = finalPool[Math.floor(Math.random() * finalPool.length)];
      if (!picked || !UNIT_DEFINITIONS[picked]) continue;

      const isNew = !seenUnitIds.has(picked);
      seenUnitIds.add(picked);
      const uid = `card_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 7)}`;
      rolledCards.push({ uid, unitId: picked, star: rolledStar, isNew });
    }

    if (rolledCards.length === 0) return;

    const todayKey = getTodayDateKey();
    soundEngine.playVictory();

    commitProgress((prev) => {
      const addedOwned = rolledCards.map((c) => ({
        uid: c.uid,
        unitId: c.unitId,
        star: c.star,
        level: 1,
        exp: 0,
        bonusMaxLevel: 0,
        locked: false,
      }));
      const nextCards = [...prev.ownedCards, ...addedOwned];
      let nextSquadIds = [...prev.squadCardIds];
      for (const c of rolledCards) {
        if (nextSquadIds.length < 5) nextSquadIds.push(c.uid);
      }
      const synced = rebuildSquadUnitLists(nextCards, nextSquadIds);
      const qs = normalizeQuestState(prev.questState);
      const kcSpent = pack.currency === 'DIAMOND' ? effectiveCost : 0;
      return {
        ...prev,
        diamonds:
          pack.currency === 'DIAMOND' ? Math.max(0, prev.diamonds - effectiveCost) : prev.diamonds,
        netheriteIngots:
          pack.currency === 'NETHERITE'
            ? Math.max(0, (prev.netheriteIngots ?? 0) - effectiveCost)
            : prev.netheriteIngots ?? 0,
        lastFreeSummonDate:
          pack.currency === 'FREE' ? todayKey : prev.lastFreeSummonDate ?? '',
        ownedCards: nextCards,
        squadCardIds: synced.cleanSquadCardIds,
        squad: synced.squad,
        unlockedUnits: synced.unlockedUnits,
        unitLevels: synced.unitLevels,
        questState:
          kcSpent > 0
            ? {
                ...qs,
                weekly: { ...qs.weekly, diamondsSpent: qs.weekly.diamondsSpent + kcSpent },
              }
            : qs,
        stats: {
          ...prev.stats,
          totalSummons: prev.stats.totalSummons + rolledCards.length,
        },
      };
    });

    setLastSummon({
      batchId,
      tier,
      cards: rolledCards,
      wasRepeat: isRepeat,
    });
  };
  void decodeUnitStarAndLevel;

  const handleClaimQuest = (questId: string) => {
    commitProgress((prev) => {
      const qs = normalizeQuestState(prev.questState);
      const accountLv = Math.max(1, Math.floor(prev.accountLevel ?? 1));
      const claimedLv = Math.max(1, Math.floor(qs.claimedAccountLevel ?? 1));

      // 1. Daily quest (also increments weekly.dailyQuestsDone!)
      const dailyQ = DAILY_QUESTS.find((item) => item.id === questId);
      if (dailyQ) {
        if (qs.claimedDaily.includes(dailyQ.id)) return prev;
        if (qs.daily[dailyQ.statKey] < dailyQ.target) return prev;
        soundEngine.playVictory();
        return {
          ...prev,
          gold: prev.gold + dailyQ.rewardGold,
          diamonds: prev.diamonds + dailyQ.rewardDiamonds,
          questState: {
            ...qs,
            claimedDaily: [...qs.claimedDaily, dailyQ.id],
            weekly: {
              ...qs.weekly,
              dailyQuestsDone: qs.weekly.dailyQuestsDone + 1,
            },
          },
        };
      }

      // 2. Weekly quest
      const weeklyQ = WEEKLY_QUESTS.find((item) => item.id === questId);
      if (weeklyQ) {
        if (qs.claimedWeekly.includes(weeklyQ.id)) return prev;
        if (qs.weekly[weeklyQ.statKey] < weeklyQ.target) return prev;
        soundEngine.playVictory();
        return {
          ...prev,
          gold: prev.gold + weeklyQ.rewardGold,
          diamonds: prev.diamonds + weeklyQ.rewardDiamonds,
          questState: { ...qs, claimedWeekly: [...qs.claimedWeekly, weeklyQ.id] },
        };
      }

      // 3. Lifetime Map Clear quest (Map m: 10,000*m Gold + 10*m KC)
      if (questId.startsWith('q_map_')) {
        const mapId = Number(questId.replace('q_map_', ''));
        if (!Number.isInteger(mapId) || mapId < 1 || mapId > 10) return prev;
        if (prev.claimedQuests.includes(questId)) return prev;
        if (getMapClearedSubStage(prev.clearedStages, mapId) < 20) return prev;
        const reward = getMapClearQuestReward(mapId);
        soundEngine.playVictory();
        return {
          ...prev,
          gold: prev.gold + reward.gold,
          diamonds: prev.diamonds + reward.diamonds,
          claimedQuests: [...prev.claimedQuests, questId],
          questState: qs,
        };
      }

      // 4. Lifetime Account Level Up milestone (next level: +2 KC, multiples of 5: +5 KC)
      if (questId === 'q_level_milestone') {
        const nextLv = claimedLv + 1;
        if (accountLv < nextLv) return prev;
        const reward = getLevelMilestoneReward(nextLv);
        soundEngine.playVictory();
        return {
          ...prev,
          diamonds: prev.diamonds + reward.diamonds,
          questState: { ...qs, claimedAccountLevel: nextLv },
        };
      }

      return prev;
    });
  };

  const handleClaimAllQuests = () => {
    commitProgress((prev) => {
      const qs = normalizeQuestState(prev.questState);
      const accountLv = Math.max(1, Math.floor(prev.accountLevel ?? 1));
      let addedGold = 0;
      let addedDiamonds = 0;

      // Daily claims (each claimed daily quest counts toward weekly dailyQuestsDone)
      const nextClaimedDaily = [...qs.claimedDaily];
      let nextDailyQuestsDone = qs.weekly.dailyQuestsDone;
      for (const q of DAILY_QUESTS) {
        if (nextClaimedDaily.includes(q.id)) continue;
        if (qs.daily[q.statKey] >= q.target) {
          addedGold += q.rewardGold;
          addedDiamonds += q.rewardDiamonds;
          nextClaimedDaily.push(q.id);
          nextDailyQuestsDone += 1;
        }
      }

      // Weekly claims (uses updated nextDailyQuestsDone so completing 7th daily unlocks weekly right away)
      const nextClaimedWeekly = [...qs.claimedWeekly];
      const nextWeeklyStats = { ...qs.weekly, dailyQuestsDone: nextDailyQuestsDone };
      for (const q of WEEKLY_QUESTS) {
        if (nextClaimedWeekly.includes(q.id)) continue;
        if (nextWeeklyStats[q.statKey] >= q.target) {
          addedGold += q.rewardGold;
          addedDiamonds += q.rewardDiamonds;
          nextClaimedWeekly.push(q.id);
        }
      }

      // Lifetime Map clear claims
      const nextClaimedMaps = [...prev.claimedQuests];
      for (let m = 1; m <= STAGES.length; m++) {
        const id = `q_map_${m}`;
        if (nextClaimedMaps.includes(id)) continue;
        if (getMapClearedSubStage(prev.clearedStages, m) >= 20) {
          const r = getMapClearQuestReward(m);
          addedGold += r.gold;
          addedDiamonds += r.diamonds;
          nextClaimedMaps.push(id);
        }
      }

      // Lifetime Account Level milestones (claim every unlocked level up to accountLv)
      const prevClaimedLv = Math.max(1, Math.floor(qs.claimedAccountLevel ?? 1));
      let nextClaimedLv = prevClaimedLv;
      while (accountLv >= nextClaimedLv + 1) {
        nextClaimedLv += 1;
        addedDiamonds += getLevelMilestoneReward(nextClaimedLv).diamonds;
      }

      const changed =
        nextClaimedDaily.length !== qs.claimedDaily.length ||
        nextClaimedWeekly.length !== qs.claimedWeekly.length ||
        nextClaimedMaps.length !== prev.claimedQuests.length ||
        nextClaimedLv !== prevClaimedLv;

      if (!changed) return prev;
      soundEngine.playVictory();
      return {
        ...prev,
        gold: prev.gold + addedGold,
        diamonds: prev.diamonds + addedDiamonds,
        claimedQuests: nextClaimedMaps,
        questState: {
          ...qs,
          weekly: nextWeeklyStats,
          claimedDaily: nextClaimedDaily,
          claimedWeekly: nextClaimedWeekly,
          claimedAccountLevel: nextClaimedLv,
        },
      };
    });
  };

  const handleMatchFinish = useCallback(
    (
      victory: boolean,
      battleGold: number,
      kills: number,
      skillStats?: { tntCasts: number; lightningCasts: number }
    ) => {
      const effectiveStage = buildEffectiveStageConfig(selectedStageId, selectedSubStage);
      const globalStage = getGlobalStageNumber(selectedStageId, selectedSubStage);
      const tntDelta = Math.max(0, Math.floor(skillStats?.tntCasts ?? 0));
      const lightningDelta = Math.max(0, Math.floor(skillStats?.lightningCasts ?? 0));
      commitProgress((prev) => {
        const qs = normalizeQuestState(prev.questState);
        const nextQuestState = {
          ...qs,
          daily: {
            ...qs.daily,
            tntShots: qs.daily.tntShots + tntDelta,
            lightningShots: qs.daily.lightningShots + lightningDelta,
          },
          weekly: {
            ...qs.weekly,
            tntShots: qs.weekly.tntShots + tntDelta,
            lightningShots: qs.weekly.lightningShots + lightningDelta,
          },
          totalMatches: qs.totalMatches + 1,
        };

        if (!victory) {
          return {
            ...prev,
            gold: prev.gold + battleGold,
            questState: nextQuestState,
            stats: {
              ...prev.stats,
              totalKills: prev.stats.totalKills + kills,
            },
          };
        }

        const progressed = applyStageVictoryProgress(prev, selectedStageId, selectedSubStage);
        const accGain = getStageAccountExp(globalStage);
        const nextAcc = applyAccountExpGain(
          prev.accountLevel ?? 1,
          prev.accountExp ?? 0,
          accGain
        );

        const heroExpGain = getStageHeroExp(globalStage);
        const squadSet = new Set(prev.squadCardIds);
        const nextCards = prev.ownedCards.map((c) => {
          if (!squadSet.has(c.uid)) return c;
          const maxLv = getCardEffectiveMaxLevel(c);
          if (c.level >= maxLv) return c;
          const totalExp =
            getHeroTotalExpToLevel(c.level) + Math.max(0, Math.floor(c.exp ?? 0)) + heroExpGain;
          const resolved = resolveHeroLevelFromExp(totalExp, maxLv);
          return {
            ...c,
            level: resolved.level,
            exp: resolved.expIntoLevel,
          };
        });
        const synced = rebuildSquadUnitLists(nextCards, prev.squadCardIds);

        return {
          ...prev,
          ...progressed,
          accountLevel: nextAcc.accountLevel,
          accountExp: nextAcc.accountExp,
          gold: prev.gold + battleGold + effectiveStage.rewardGold,
          diamonds: prev.diamonds + effectiveStage.rewardDiamonds,
          ownedCards: nextCards,
          squadCardIds: synced.cleanSquadCardIds,
          squad: synced.squad,
          unlockedUnits: synced.unlockedUnits,
          unitLevels: synced.unitLevels,
          questState: nextQuestState,
          stats: {
            ...prev.stats,
            totalKills: prev.stats.totalKills + kills,
            totalWins: prev.stats.totalWins + 1,
          },
        };
      });
    },
    [selectedStageId, selectedSubStage, commitProgress]
  );

  const handleNextStage = useCallback(() => {
    if (selectedSubStage < 20) {
      setSelectedSubStage((s) => s + 1);
    } else if (selectedStageId < STAGES.length) {
      setSelectedStageId((m) => m + 1);
      setSelectedSubStage(1);
    }
  }, [selectedStageId, selectedSubStage]);

  // Keep reference to ALL_UNIT_IDS / UNIT_DEFINITIONS clean
  void ALL_UNIT_IDS;
  void UNIT_DEFINITIONS;

  return (
    <div className="relative w-screen h-dvh overflow-hidden bg-slate-950">
      {view === 'LOBBY' && (
        <MainLobby
          progress={progress}
          onNavigate={setView}
          onQuickBattle={() => setView('STAGES')}
        />
      )}

      {view === 'SQUAD' && (
        <SquadView
          progress={progress}
          onEquipCard={handleEquipCard}
          onUnequipCard={handleUnequipCard}
          onToggleLockCard={handleToggleLockCard}
          onOpenUpgradeModal={(uid) => setUpgradeFocusCardUid(uid)}
          onSellCard={handleSellCard}
          onNavigate={setView}
          onQuickBattle={() => setView('STAGES')}
          onBack={() => setView('LOBBY')}
        />
      )}

      {view === 'UPGRADES' && (
        <UpgradesView
          progress={progress}
          onUpgradeGlobal={handleUpgradeGlobal}
          onQuickBattle={() => setView('STAGES')}
          onBack={() => setView('LOBBY')}
        />
      )}

      {view === 'SUMMON' && (
        <SummonView
          progress={progress}
          lastSummonResult={lastSummon}
          onSummon={handleSummon}
          onClearSummonResult={() => setLastSummon(null)}
          onNavigate={setView}
          onBack={() => setView('LOBBY')}
        />
      )}

      {view === 'QUESTS' && (
        <QuestsView
          progress={progress}
          onClaimQuest={handleClaimQuest}
          onClaimAllQuests={handleClaimAllQuests}
          onBack={() => setView('LOBBY')}
        />
      )}

      {view === 'STAGES' && (
        <StagesView
          progress={progress}
          selectedStageId={selectedStageId}
          onSelectStage={setSelectedStageId}
          onStartBattle={(id, subStage = 1) => {
            setSelectedStageId(id);
            setSelectedSubStage(subStage);
            requestLandscapeFullscreen();
            setView('BATTLE');
          }}
          onNavigate={setView}
          onOpenBalancePanel={() => setShowBalanceModal(true)}
          onBack={() => setView('LOBBY')}
        />
      )}

      {view === 'SETTINGS' && (
        <SettingsView
          progress={progress}
          isCloudSynced={Boolean(user)}
          userEmail={user?.email ?? null}
          onUpdateSettings={(patch) =>
            commitProgress((prev) => ({
              ...prev,
              settings: { ...prev.settings, ...patch },
            }))
          }
          onUpdateName={(name) =>
            commitProgress((prev) => ({
              ...prev,
              displayName: name.trim().slice(0, 32) || prev.displayName,
            }))
          }
          onGoogleLogin={() => signInWithGoogle().catch((e) => console.error(e))}
          onLogout={() => signOutPlayer().catch((e) => console.error(e))}
          onResetLocal={() => {
            const fresh = { ...DEFAULT_PROGRESS, uid: user?.uid || 'guest' };
            setProgress(fresh);
            saveLocalProgress(fresh);
            if (user) saveCloudProfile(fresh).catch(() => {});
          }}
          onRequestFullscreen={requestLandscapeFullscreen}
          onOpenBalancePanel={() => setShowBalanceModal(true)}
          onBack={() => setView('LOBBY')}
        />
      )}

      {view === 'BATTLE' && (
        <BattleView2D
          key={`${selectedStageId}-${selectedSubStage}`}
          stageId={selectedStageId}
          subStage={selectedSubStage}
          progress={progress}
          onMatchFinish={handleMatchFinish}
          onNextStage={
            selectedStageId < STAGES.length || selectedSubStage < 20
              ? handleNextStage
              : undefined
          }
          onExitToStages={() => setView('STAGES')}
          onExitToLobby={() => setView('LOBBY')}
        />
      )}

      {showBalanceModal && (
        <BalanceEditorModal
          onClose={() => setShowBalanceModal(false)}
          onGrantTestResources={() =>
            commitProgress((prev) => ({
              ...prev,
              gold: prev.gold + 50000,
              diamonds: prev.diamonds + 1000,
            }))
          }
          onConfigChanged={() => setBalanceVersion((v) => v + 1)}
        />
      )}

      {upgradeFocusCardUid &&
        (() => {
          const target = progress.ownedCards.find((c) => c.uid === upgradeFocusCardUid);
          if (!target) return null;
          return (
            <HeroUpgradeModal
              targetCard={target}
              allCards={progress.ownedCards}
              squadCardIds={progress.squadCardIds}
              gold={progress.gold}
              onToggleLock={handleToggleLockCard}
              onConfirmUpgrade={handleUpgradeCardWithFodder}
              onConfirmEvolve={handleEvolveCard}
              onClose={() => setUpgradeFocusCardUid(null)}
            />
          );
        })()}

      {/* Portrait Mobile Orientation Prompt */}
      {!dismissRotateHint && (
        <div className="portrait-rotate-hint fixed inset-0 z-50 bg-slate-950/95 flex-col items-center justify-center p-6 text-center gap-4">
          <Smartphone className="w-12 h-12 text-emerald-400 rotate-90" />
          <h3 className="font-display text-xl font-bold text-white">
            Xoay Ngang Màn Hình Để Chơi Tốt Nhất
          </h3>
          <p className="text-xs text-slate-300 max-w-xs">
            Game được thiết kế theo khung màn hình ngang chuẩn mobile. Hãy xoay ngang điện thoại hoặc bật toàn màn hình.
          </p>
          <div className="flex gap-2.5">
            <button
              onClick={() => {
                requestLandscapeFullscreen();
                setDismissRotateHint(true);
              }}
              className="voxel-btn px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
            >
              Bật Màn Hình Ngang
            </button>
            <button
              onClick={() => setDismissRotateHint(true)}
              className="voxel-btn px-4 py-2 rounded-xl bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
            >
              Vẫn Chơi
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppInner />
    </ErrorBoundary>
  );
}
