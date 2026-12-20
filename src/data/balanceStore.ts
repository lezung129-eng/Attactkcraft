import {
  DistanceLevel,
  EnemyDefinition,
  EnemyId,
  StageDefinition,
  UnitDefinition,
  UnitId,
} from '../types/game';
import {
  ENEMY_DEFINITIONS,
  generateDefaultSubStageWaves,
  getDefaultDistanceLevel,
  getEnemyBaseHpByGlobal,
  getGlobalStageNumber,
  getScaledUnitStats,
  getStageGoldRewardByGlobal,
  STAGES,
  DEV_TEST_DEPLOY_COST,
  DEV_TEST_MODE,
  UNIT_DEFINITIONS,
} from './gameData';

const BALANCE_STORAGE_KEY = 'blockdorado_balance_config_v1';

export type EnemyBalanceOverride = Partial<
  Pick<
    EnemyDefinition,
    'hp' | 'damage' | 'speed' | 'range' | 'attackRate' | 'aoeRadius' | 'knockback' | 'goldReward' | 'rewardEnergy'
  >
>;

export type UnitBalanceOverride = Partial<
  Pick<UnitDefinition, 'hp' | 'damage' | 'cost' | 'cooldown' | 'speed' | 'range'>
>;

export interface MapBalanceOverride {
  enemyBaseHp?: number;
  hpMult?: number;
  atkMult?: number;
  hpGrowthPerSubStage?: number; // e.g. 0.085 -> +8.5% enemy base HP per substage
  enemyStatGrowthPerSubStage?: number; // e.g. 0.045 -> +4.5% enemy HP/ATK per substage
  spawnIntervalScale?: number; // <1 faster waves, >1 slower waves
  rewardGold?: number;
  rewardDiamonds?: number;
}

export interface SubStageOverride {
  distanceLevel?: DistanceLevel;
  enemyBaseHp?: number;
  enemyStatScale?: number;
  spawnIntervalScale?: number;
  rewardGold?: number;
  rewardDiamonds?: number;
}

export interface BalanceConfig {
  unlockAllTestMode: boolean;
  enemies: Partial<Record<EnemyId, EnemyBalanceOverride>>;
  units: Partial<Record<UnitId, UnitBalanceOverride>>;
  maps: Record<number, MapBalanceOverride>;
  subStages: Record<string, SubStageOverride>; // key: `${mapId}-${subStage}`
}

export const DEFAULT_BALANCE_CONFIG: BalanceConfig = {
  unlockAllTestMode: true,
  enemies: {},
  units: {},
  maps: {},
  subStages: {},
};

let cachedConfig: BalanceConfig | null = null;

export function loadBalanceConfig(): BalanceConfig {
  if (cachedConfig) return cachedConfig;
  try {
    const raw = localStorage.getItem(BALANCE_STORAGE_KEY);
    if (!raw) {
      cachedConfig = structuredClone(DEFAULT_BALANCE_CONFIG);
      return cachedConfig;
    }
    const parsed = JSON.parse(raw) as Partial<BalanceConfig>;
    cachedConfig = {
      unlockAllTestMode: Boolean(parsed.unlockAllTestMode),
      enemies: parsed.enemies ?? {},
      units: parsed.units ?? {},
      maps: parsed.maps ?? {},
      subStages: parsed.subStages ?? {},
    };
    return cachedConfig;
  } catch {
    cachedConfig = structuredClone(DEFAULT_BALANCE_CONFIG);
    return cachedConfig;
  }
}

export function saveBalanceConfig(next: BalanceConfig): void {
  cachedConfig = next;
  try {
    localStorage.setItem(BALANCE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function resetBalanceConfig(): BalanceConfig {
  const fresh = structuredClone(DEFAULT_BALANCE_CONFIG);
  saveBalanceConfig(fresh);
  return fresh;
}

export function getEffectiveEnemyDef(id: EnemyId): EnemyDefinition {
  const base = ENEMY_DEFINITIONS[id];
  const cfg = loadBalanceConfig().enemies[id];
  if (!cfg) return base;
  const effRewardEnergy = cfg.rewardEnergy ?? base.rewardEnergy;
  return {
    ...base,
    hp: cfg.hp ?? base.hp,
    damage: cfg.damage ?? base.damage,
    speed: cfg.speed ?? base.speed,
    range: cfg.range ?? base.range,
    attackRate: cfg.attackRate ?? base.attackRate,
    aoeRadius: cfg.aoeRadius ?? base.aoeRadius,
    knockback: cfg.knockback ?? base.knockback,
    rewardEnergy: effRewardEnergy,
    goldReward: cfg.goldReward ?? effRewardEnergy,
  };
}

export function getEffectiveUnitStats(id: UnitId, rawEncodedLevel: number) {
  const baseScaled = getScaledUnitStats(id, rawEncodedLevel);
  const def = UNIT_DEFINITIONS[id];
  const ov = loadBalanceConfig().units[id];
  if (!ov || !def) return baseScaled;

  const hpRatio = ov.hp !== undefined && def.hp > 0 ? ov.hp / def.hp : 1;
  const dmgRatio = ov.damage !== undefined && def.damage > 0 ? ov.damage / def.damage : 1;

  return {
    ...baseScaled,
    hp: Math.round(baseScaled.hp * hpRatio),
    damage: Math.round(baseScaled.damage * dmgRatio),
    cost: DEV_TEST_MODE
      ? DEV_TEST_DEPLOY_COST
      : ov.cost !== undefined && def.cost > 0
        ? Math.round(baseScaled.cost * (ov.cost / def.cost))
        : baseScaled.cost,
    cooldown: ov.cooldown ?? baseScaled.cooldown,
    speed: ov.speed ?? baseScaled.speed,
    range: ov.range ?? baseScaled.range,
  };
}

export function getEffectiveDistanceLevel(mapId: number, subStage: number): DistanceLevel {
  const key = `${mapId}-${subStage}`;
  const subOv = loadBalanceConfig().subStages[key];
  if (subOv?.distanceLevel) return subOv.distanceLevel;
  return getDefaultDistanceLevel(subStage);
}

export function buildEffectiveStageConfig(mapId: number, subStage = 1): StageDefinition {
  const baseMap = STAGES.find((s) => s.id === mapId) ?? STAGES[0];
  const cfg = loadBalanceConfig();
  const mapOv = cfg.maps[mapId] ?? {};
  const subOv = cfg.subStages[`${mapId}-${subStage}`] ?? {};

  const hpGrowth = mapOv.hpGrowthPerSubStage ?? 0.085;
  const statGrowth = mapOv.enemyStatGrowthPerSubStage ?? 0.045;
  const spawnScale = subOv.spawnIntervalScale ?? mapOv.spawnIntervalScale ?? 1;

  const globalStage = getGlobalStageNumber(mapId, subStage);
  const formulaBaseHp = getEnemyBaseHpByGlobal(globalStage);
  const computedBaseHp =
    mapOv.enemyBaseHp !== undefined
      ? Math.round(mapOv.enemyBaseHp * (1 + (subStage - 1) * hpGrowth))
      : formulaBaseHp;
  const enemyBaseHp = subOv.enemyBaseHp ?? computedBaseHp;
  const enemyStatScale =
    subOv.enemyStatScale ?? Number((1 + (subStage - 1) * statGrowth).toFixed(2));
  const hpMult = mapOv.hpMult ?? baseMap.hpMult;
  const atkMult = mapOv.atkMult ?? baseMap.atkMult;
  const distanceLevel = subOv.distanceLevel ?? getDefaultDistanceLevel(subStage);

  const formulaGold = getStageGoldRewardByGlobal(globalStage);
  const rewardGold =
    subOv.rewardGold ??
    (mapOv.rewardGold !== undefined
      ? Math.round(mapOv.rewardGold * (1 + (subStage - 1) * 0.06))
      : formulaGold);
  const rewardDiamonds =
    subOv.rewardDiamonds ??
    (mapOv.rewardDiamonds ?? baseMap.rewardDiamonds) + (subStage === 20 ? 30 : Math.floor(subStage / 5) * 4);

  return {
    ...baseMap,
    subStage,
    distanceLevel,
    hpMult,
    atkMult,
    enemyBaseHp,
    enemyStatScale,
    rewardGold,
    rewardDiamonds,
    waves: generateDefaultSubStageWaves(baseMap.enemyIds, subStage, spawnScale),
  };
}
