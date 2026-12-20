export type LobbyView =
  | 'LOBBY'
  | 'STAGES'
  | 'SQUAD'
  | 'UPGRADES'
  | 'SUMMON'
  | 'QUESTS'
  | 'SETTINGS'
  | 'BATTLE';

export type BattleState = 'PLAYING' | 'PAUSED' | 'VICTORY' | 'DEFEAT';

export type UnitId = string;

export type EnemyId =
  // 1. Đồng bằng
  | 'zombie'
  | 'skeleton'
  | 'spider'
  | 'creeper'
  // 2. Hang
  | 'silverfish'
  | 'slime_medium'
  | 'cave_spider'
  | 'enderman'
  // 3. Đầm lầy
  | 'baby_zombie'
  | 'bogged'
  | 'vex'
  | 'creaking'
  // 4. Đảo nấm
  | 'phantom'
  | 'iron_zombie'
  | 'iron_vex'
  | 'pillager'
  // 5. Rừng
  | 'evoker'
  | 'iron_baby_zombie'
  | 'vindicator'
  | 'ravager'
  // 6. Sa mạc
  | 'husk'
  | 'baby_husk'
  | 'witch'
  | 'diamond_zombie'
  // 7. Đất màu
  | 'invis_spider'
  | 'gold_skeleton'
  | 'diamond_baby_zombie'
  | 'slime_giant'
  // 8. Tuyết
  | 'frostbite'
  | 'stray'
  | 'diamond_skeleton'
  | 'netherite_zombie'
  // 9. Hang băng
  | 'enderman_block'
  | 'charged_creeper'
  | 'netherite_baby_zombie'
  | 'guardian'
  // 10. Biển
  | 'drowned'
  | 'drowned_archer'
  | 'drowned_trident'
  | 'elder_guardian';

export type SkillId = 'lightning' | 'meteor' | 'heal' | 'tempest';

export type Rarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

export type SummonTier =
  | 'FREE_DAILY'
  | 'KC_10'
  | 'KC_20'
  | 'KC_30'
  | 'KC_150_COMBO'
  | 'NETHER_6STAR';

export type SummonCurrency = 'FREE' | 'DIAMOND' | 'NETHERITE';

export interface SummonResultCard {
  uid: string;
  unitId: UnitId;
  star: number;
  isNew: boolean;
}

export interface SummonBatchResult {
  batchId: string;
  tier: SummonTier;
  cards: SummonResultCard[];
  wasRepeat: boolean;
}

export type QuestTab = 'DAILY' | 'WEEKLY' | 'LIFETIME';
export type QuestDifficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type QuestPeriodStatKey =
  | 'tntShots'
  | 'lightningShots'
  | 'pvpMatches'
  | 'dailyQuestsDone'
  | 'diamondsSpent'
  | 'goldSpent';

export interface QuestPeriodStats {
  tntShots: number;
  lightningShots: number;
  pvpMatches: number;
  dailyQuestsDone: number;
  diamondsSpent: number;
  goldSpent: number;
}

export interface PlayerQuestState {
  dailyDate: string; // YYYY-MM-DD
  weeklyKey: string; // Monday YYYY-MM-DD
  daily: QuestPeriodStats;
  weekly: QuestPeriodStats;
  claimedDaily: string[];
  claimedWeekly: string[];
  totalMatches: number;
  claimedMatchStep: number; // kept for backward compatibility
  claimedAccountLevel?: number; // starts at 1; next claimable level = claimedAccountLevel + 1
}

export interface PeriodQuestDefinition {
  id: string;
  difficulty: QuestDifficulty;
  title: string;
  description: string;
  target: number;
  statKey: QuestPeriodStatKey;
  rewardGold: number;
  rewardDiamonds: number;
  comingSoon?: boolean;
}

export interface QuestDefinition {
  id: string;
  category: QuestTab;
  title: string;
  description: string;
  target: number;
  statKey: 'totalWins' | 'totalKills' | 'totalSummons' | 'totalUpgrades' | 'highestStage';
  rewardGold: number;
  rewardDiamonds: number;
}

export type ActorAnimState = 'WALK' | 'WINDUP' | 'STRIKE' | 'RECOIL' | 'IDLE' | 'DYING';

/** 1 = Bình thường (thấy 2 nhà chính), 2 = Gần nhau (<1/2 đường), 3 = Xa (x2 + phóng rộng) */
export type DistanceLevel = 1 | 2 | 3;

export type EnemyProjectileKind =
  | 'arrow'
  | 'poison_arrow'
  | 'frost_arrow'
  | 'tidal_arrow'
  | 'crossbow'
  | 'potion'
  | 'fang'
  | 'ice_block'
  | 'trident'
  | 'laser';

export type EnemySpecialEffect =
  | 'NONE'
  | 'POISON'
  | 'FREEZE'
  | 'BURN'
  | 'EXPLODE'
  | 'INVIS'
  | 'SONIC_BEAM'
  | 'HEAVY_SLAM';

export interface GrowthStat {
  base: number;
  growth: number;
}

export type AllyProjectileKind =
  | 'dragon_fire'
  | 'bullet_cute'
  | 'shuriken'
  | 'stick'
  | 'arrow'
  | 'crossbow_bolt'
  | 'golden_axe'
  | 'air_kiss'
  | 'minigun_bullet'
  | 'angel_wave';

export interface UnitStarDef {
  star: number;
  starName?: string;
  appearance: string;
  deployCost: GrowthStat;
  atk: GrowthStat;
  hp: GrowthStat;
  special: string;
  skillDesc: string;
  attackType: string;
  cooldownSec: number;
  speed: number;
  range: number;
  atkSpeed: number;
  maxLevel: number;
  /** Exact spreadsheet AoE radius in map units (10 = full standard map length; 0 = single target) */
  aoeUnits?: number;
  /** Exact spreadsheet unit size (standard Bom/Kanh = 2, Ravager/6-barrel = 6, Dragon/Angel = 8) */
  sizeUnits?: number;
  /** Rendered canvas scale multiplier for balanced screen proportions */
  visualScale?: number;
  /** Optional combat range/projectile override per star */
  isRanged?: boolean;
  projectileKind?: AllyProjectileKind;
  aoeRadiusPx?: number;
  knockback?: number;
  /** Heal percentage of maxHP granted to all living allies per attack (e.g. Kanh 7★ = 0.05) */
  healAlliesPctOnAttack?: number;
  /** Direct attack interval override in seconds (spreadsheet: 10 => 1.0s, 1 => 10.0s) */
  attackIntervalSec?: number;
}

export interface UnitDefinition {
  id: UnitId;
  name: string;
  role: string;
  rarity: Rarity;
  maxStar: number;
  isAnimal?: boolean;
  isFlying?: boolean;
  isRanged?: boolean;
  isHealer?: boolean;
  isBuffer?: boolean;
  cost: number;
  cooldown: number;
  hp: number;
  damage: number;
  range: number;
  speed: number;
  attackRate: number;
  aoeRadius?: number;
  knockback?: number;
  critChance?: number;
  accentColor: string;
  description: string;
  stars: UnitStarDef[];
}

export interface EnemyDefinition {
  id: EnemyId;
  name: string;
  role: string;
  mapId: number;
  slot: 1 | 2 | 3 | 4;
  hp: number;
  damage: number;
  rawSpeed: number;
  rawRange: number;
  atkIntervalSec: number;
  speed: number;
  range: number;
  attackRate: number;
  aoeRadius?: number;
  knockback?: number;
  goldReward: number;
  rewardEnergy: number;
  special: string;
  tactic: string;
  scale?: number;
  isBoss?: boolean;
  isRanged?: boolean;
  isExploder?: boolean;
  isFlying?: boolean;
  projectileKind?: EnemyProjectileKind;
  specialEffect?: EnemySpecialEffect;
  skillLabel?: string;
  armorReduction?: number;
  armorType?: 'ALL' | 'PHYSICAL';
  teleportOnHit?: boolean;
  swarmCount?: number;
  splitInto?: { kind: 'slime_medium' | 'slime_small'; count: number; hpRatio: number };
  dodgeRangedChance?: number;
  regenPctPerSec?: number;
  poisonPctPerSec?: number;
  burnPctPerSec?: number;
  slowOnHitPct?: number;
  weakenAtkSpeedPct?: number;
  drainEnergyOnHit?: number;
  pierceTargets?: number;
  critChance?: number;
  immuneSlow?: boolean;
}

export interface SkillDefinition {
  id: SkillId;
  name: string;
  hotkey: string;
  cooldown: number;
  manaCost: number;
  color: string;
  description: string;
}

export interface StageWaveEntry {
  time: number;
  enemyId: EnemyId;
  count: number;
  interval: number;
}

export type BiomeId =
  | 'PLAINS'
  | 'CAVE'
  | 'SWAMP'
  | 'MUSHROOM'
  | 'FOREST'
  | 'DESERT'
  | 'BADLANDS'
  | 'SNOW'
  | 'ICE_CAVE'
  | 'OCEAN';

export interface StageDefinition {
  id: number; // Map ID 1..10
  subStage?: number; // Stage within map 1..20
  distanceLevel?: DistanceLevel;
  enemyStatScale?: number;
  hpMult: number;
  atkMult: number;
  themeNote?: string;
  milestoneReward?: string;
  name: string;
  biome: BiomeId;
  subtitle: string;
  enemyBaseHp: number;
  skyTop: string;
  skyBottom: string;
  groundTop: string;
  groundDirt: string;
  pathColor: string;
  rewardGold: number;
  rewardDiamonds: number;
  enemyIds: [EnemyId, EnemyId, EnemyId, EnemyId];
  waves: StageWaveEntry[];
}

export interface QuestLegacyPlaceholder {
  id: string;
}

export interface PlayerStats {
  totalKills: number;
  totalWins: number;
  totalSummons: number;
  totalUpgrades: number;
}

export interface PlayerSettings {
  soundEnabled: boolean;
  shakeEnabled: boolean;
  highParticles: boolean;
}

export interface OwnedCard {
  uid: string;
  unitId: UnitId;
  star: number;
  level: number;
  exp?: number;
  bonusMaxLevel?: number; // +5 per duplicate fodder eaten, max +20 (4 slots)
  locked?: boolean;
}

export interface PlayerProgress {
  uid: string;
  displayName: string;
  gold: number;
  diamonds: number;
  netheriteIngots?: number;
  accountLevel?: number;
  accountExp?: number;
  unlockedStage: number; // Unlocked Map ID 1..10
  clearedStages: number[]; // Stores cleared Map IDs (1..10) + highwater subStage markers (mapId*1000 + clearedSub)
  squad: UnitId[]; // max 5 equipped unitIds
  squadCardIds: string[]; // max 5 equipped card instance uids
  unlockedUnits: UnitId[];
  ownedCards: OwnedCard[];
  storageLevel: number; // 1 => 30 slots, +10 per level
  unitLevels: Record<UnitId, number>;
  baseLevel: number;
  mineralLevel: number;
  mineralCapLevel?: number;
  tntCooldownLevel?: number;
  tntDamageLevel?: number;
  lightningDamageLevel?: number;
  lightningCountLevel?: number;
  skillLevel: number;
  stats: PlayerStats;
  claimedQuests: string[];
  settings: PlayerSettings;
  lastFreeSummonDate?: string;
  questState?: PlayerQuestState;
}

export interface BattleHudSnapshot {
  elapsed: number;
  mineral: number;
  maxMineral: number;
  mineralTier: number;
  mineralUpgradeCost: number;
  maxMineralTier: number;
  allyBaseHp: number;
  allyBaseMaxHp: number;
  enemyBaseHp: number;
  enemyBaseMaxHp: number;
  unitCooldowns: Record<string, number>;
  skillCooldowns: Record<SkillId, number>;
  kills: number;
  goldEarned: number;
  speedMultiplier: number;
  allyCount: number;
  enemyCount: number;
  distanceLevel: DistanceLevel;
  zoomedOut: boolean;
  bossActive: boolean;
  bossName?: string;
  bossHpRatio?: number;
}
