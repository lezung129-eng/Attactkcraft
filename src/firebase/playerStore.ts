import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ALL_UNIT_IDS,
  calculateSquadPower,
  DEFAULT_PROGRESS,
  DEV_TEST_MODE,
  ensureAllHeroCards,
  normalizeQuestState,
} from '../data/gameData';
import { OwnedCard, PlayerProgress, UnitId } from '../types/game';
import { db, handleFirestoreError, OperationType } from './firebase';

const LOCAL_STORAGE_KEY = 'blockdorado_chibi_progress_v6';

export function loadLocalProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return sanitizeProgress({ ...DEFAULT_PROGRESS, ...parsed });
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveLocalProgress(progress: PlayerProgress) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota
  }
}

export function sanitizeProgress(p: PlayerProgress): PlayerProgress {
  const safeName = (p.displayName || 'Chỉ Huy Khối Vuông').trim().slice(0, 40) || 'Chỉ Huy';
  const validSet = new Set<string>(ALL_UNIT_IDS);
  const unlocked = Array.from(new Set(p.unlockedUnits ?? []))
    .filter((id) => validSet.has(id))
    .slice(0, 16) as UnitId[];

  const rawCards = Array.isArray(p.ownedCards) ? p.ownedCards : [];
  const parsedCards: OwnedCard[] = [];
  const seenUids = new Set<string>();
  for (const c of rawCards) {
    if (!c || typeof c.uid !== 'string' || typeof c.unitId !== 'string') continue;
    if (!validSet.has(c.unitId)) continue;
    if (seenUids.has(c.uid)) continue;
    seenUids.add(c.uid);
    parsedCards.push({
      uid: c.uid.slice(0, 64),
      unitId: c.unitId,
      star: Math.max(1, Math.min(7, Math.floor(Number(c.star) || 1))),
      level: Math.max(1, Math.min(80, Math.floor(Number(c.level) || 1))),
      exp: Math.max(0, Math.min(1000000, Math.floor(Number(c.exp) || 0))),
      bonusMaxLevel: Math.max(0, Math.min(20, Math.floor(Number(c.bonusMaxLevel) || 0))),
      locked: Boolean(c.locked),
    });
    if (parsedCards.length >= 120) break;
  }

  const ownedCards: OwnedCard[] = DEV_TEST_MODE
    ? ensureAllHeroCards(parsedCards)
    : parsedCards;

  const finalUnlocked = DEV_TEST_MODE
    ? (Array.from(new Set([...unlocked, ...ALL_UNIT_IDS])) as UnitId[])
    : unlocked;

  const cardUidSet = new Set(ownedCards.map((c) => c.uid));
  const squadCardIds = Array.from(new Set(Array.isArray(p.squadCardIds) ? p.squadCardIds : []))
    .filter((uid) => cardUidSet.has(uid))
    .slice(0, 5);

  const squad = (Array.isArray(p.squad) ? p.squad : [])
    .filter((id) => finalUnlocked.includes(id))
    .slice(0, 5) as UnitId[];

  const cleanUnitLevels: Record<UnitId, number> = {};
  for (const id of ALL_UNIT_IDS) {
    if (p.unitLevels && typeof p.unitLevels[id] === 'number' && p.unitLevels[id] > 0) {
      cleanUnitLevels[id] = p.unitLevels[id];
    }
  }

  return {
    ...p,
    displayName: safeName,
    gold: Math.max(0, Math.min(99999999, Math.floor(p.gold))),
    diamonds: Math.max(0, Math.min(99999999, Math.floor(p.diamonds))),
    netheriteIngots: Math.max(0, Math.min(99999999, Math.floor(Number(p.netheriteIngots) || 0))),
    accountLevel: Math.max(1, Math.min(200, Math.floor(Number(p.accountLevel) || 1))),
    accountExp: Math.max(0, Math.min(1000000, Math.floor(Number(p.accountExp) || 0))),
    unlockedStage: Math.max(1, Math.min(20, Math.floor(p.unlockedStage))),
    clearedStages: Array.from(new Set(p.clearedStages ?? [])).slice(0, 20),
    squad,
    squadCardIds,
    unlockedUnits: finalUnlocked,
    ownedCards,
    storageLevel: Math.max(1, Math.min(71, Math.floor(Number(p.storageLevel) || 1))),
    unitLevels: cleanUnitLevels,
    baseLevel: Math.max(1, Math.min(100, Math.floor(Number(p.baseLevel) || 1))),
    mineralLevel: Math.max(1, Math.min(100, Math.floor(Number(p.mineralLevel) || 1))),
    mineralCapLevel: Math.max(1, Math.min(100, Math.floor(Number(p.mineralCapLevel) || 1))),
    tntCooldownLevel: Math.max(1, Math.min(100, Math.floor(Number(p.tntCooldownLevel) || 1))),
    tntDamageLevel: Math.max(1, Math.min(100, Math.floor(Number(p.tntDamageLevel) || 1))),
    lightningDamageLevel: Math.max(1, Math.min(100, Math.floor(Number(p.lightningDamageLevel) || 1))),
    lightningCountLevel: Math.max(1, Math.min(100, Math.floor(Number(p.lightningCountLevel) || 1))),
    skillLevel: Math.max(1, Math.min(100, Math.floor(Number(p.skillLevel) || 1))),
    claimedQuests: Array.from(new Set(p.claimedQuests ?? [])).slice(0, 30),
    stats: {
      totalKills: Math.max(0, Math.min(100000000, Math.floor(p.stats?.totalKills ?? 0))),
      totalWins: Math.max(0, Math.min(10000000, Math.floor(p.stats?.totalWins ?? 0))),
      totalSummons: Math.max(0, Math.min(10000000, Math.floor(p.stats?.totalSummons ?? 0))),
      totalUpgrades: Math.max(0, Math.min(10000000, Math.floor(p.stats?.totalUpgrades ?? 0))),
    },
    settings: {
      soundEnabled: Boolean(p.settings?.soundEnabled ?? true),
      shakeEnabled: Boolean(p.settings?.shakeEnabled ?? true),
      highParticles: Boolean(p.settings?.highParticles ?? true),
    },
    lastFreeSummonDate:
      typeof p.lastFreeSummonDate === 'string' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(p.lastFreeSummonDate)
        ? p.lastFreeSummonDate
        : '',
    questState: normalizeQuestState(p.questState),
  };
}

export async function loadOrCreateCloudProfile(
  uid: string,
  fallbackName: string,
  localGuestData: PlayerProgress
): Promise<PlayerProgress> {
  const path = `players/${uid}`;
  const docRef = doc(db, 'players', uid);

  let snap;
  try {
    snap = await getDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  if (snap.exists()) {
    const raw = snap.data() as Partial<PlayerProgress>;
    return sanitizeProgress({
      ...DEFAULT_PROGRESS,
      ...raw,
      uid,
    });
  }

  // First-time cloud login: migrate guest local progress cleanly
  const initial = sanitizeProgress({
    ...localGuestData,
    uid,
    displayName: fallbackName || localGuestData.displayName,
  });

  try {
    await setDoc(docRef, {
      uid: initial.uid,
      displayName: initial.displayName,
      gold: initial.gold,
      diamonds: initial.diamonds,
      netheriteIngots: initial.netheriteIngots ?? 0,
      accountLevel: initial.accountLevel ?? 1,
      accountExp: initial.accountExp ?? 0,
      unlockedStage: initial.unlockedStage,
      clearedStages: initial.clearedStages,
      squad: initial.squad,
      squadCardIds: initial.squadCardIds,
      unlockedUnits: initial.unlockedUnits,
      ownedCards: initial.ownedCards,
      storageLevel: initial.storageLevel,
      unitLevels: initial.unitLevels,
      baseLevel: initial.baseLevel,
      mineralLevel: initial.mineralLevel,
      mineralCapLevel: initial.mineralCapLevel ?? 1,
      tntCooldownLevel: initial.tntCooldownLevel ?? 1,
      tntDamageLevel: initial.tntDamageLevel ?? 1,
      lightningDamageLevel: initial.lightningDamageLevel ?? 1,
      lightningCountLevel: initial.lightningCountLevel ?? 1,
      skillLevel: initial.skillLevel,
      stats: initial.stats,
      claimedQuests: initial.claimedQuests,
      settings: initial.settings,
      lastFreeSummonDate: initial.lastFreeSummonDate ?? '',
      questState: normalizeQuestState(initial.questState),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }

  await syncLeaderboardEntry(initial);
  return initial;
}

export async function saveCloudProfile(progress: PlayerProgress): Promise<void> {
  const clean = sanitizeProgress(progress);
  const path = `players/${clean.uid}`;
  const docRef = doc(db, 'players', clean.uid);

  try {
    await updateDoc(docRef, {
      displayName: clean.displayName,
      gold: clean.gold,
      diamonds: clean.diamonds,
      netheriteIngots: clean.netheriteIngots ?? 0,
      accountLevel: clean.accountLevel ?? 1,
      accountExp: clean.accountExp ?? 0,
      unlockedStage: clean.unlockedStage,
      clearedStages: clean.clearedStages,
      squad: clean.squad,
      squadCardIds: clean.squadCardIds,
      unlockedUnits: clean.unlockedUnits,
      ownedCards: clean.ownedCards,
      storageLevel: clean.storageLevel,
      unitLevels: clean.unitLevels,
      baseLevel: clean.baseLevel,
      mineralLevel: clean.mineralLevel,
      mineralCapLevel: clean.mineralCapLevel ?? 1,
      tntCooldownLevel: clean.tntCooldownLevel ?? 1,
      tntDamageLevel: clean.tntDamageLevel ?? 1,
      lightningDamageLevel: clean.lightningDamageLevel ?? 1,
      lightningCountLevel: clean.lightningCountLevel ?? 1,
      skillLevel: clean.skillLevel,
      stats: clean.stats,
      claimedQuests: clean.claimedQuests,
      settings: clean.settings,
      lastFreeSummonDate: clean.lastFreeSummonDate ?? '',
      questState: normalizeQuestState(clean.questState),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }

  await syncLeaderboardEntry(clean);
}

async function syncLeaderboardEntry(progress: PlayerProgress) {
  const path = `leaderboard/${progress.uid}`;
  const ref = doc(db, 'leaderboard', progress.uid);
  try {
    await setDoc(ref, {
      uid: progress.uid,
      displayName: progress.displayName,
      highestStage: progress.unlockedStage,
      totalWins: progress.stats.totalWins,
      powerScore: calculateSquadPower(progress),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}
