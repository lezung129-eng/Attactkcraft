import {
  getEffectiveEnemyDef,
  getEffectiveUnitStats,
} from '../data/balanceStore';
import {
  getBaseMaxHp,
  getLightningBoltCount,
  getLightningBoltDamage,
  getMineralConfig,
  getSkillPowerMultiplier,
  getTntCooldown,
  getTntDamage,
  SKILL_DEFINITIONS,
} from '../data/gameData';
import { soundEngine } from '../engine/audio';
import {
  ActorAnimState,
  AllyProjectileKind,
  BattleHudSnapshot,
  DistanceLevel,
  EnemyId,
  EnemyProjectileKind,
  PlayerProgress,
  SkillId,
  StageDefinition,
  UnitId,
} from '../types/game';
import { ChibiKind, drawChibiCharacter } from './chibiRenderer';

interface Actor2D {
  id: string;
  isAlly: boolean;
  kind: ChibiKind;
  star: number;
  x: number;
  laneYOffset: number;
  hp: number;
  maxHp: number;
  damage: number;
  range: number;
  speed: number;
  attackRate: number;
  aoeRadius: number;
  knockback: number;
  critChance: number;
  goldReward: number;
  rewardEnergy: number;
  isRanged: boolean;
  isHealer?: boolean;
  isBuffer?: boolean;
  isFlying?: boolean;
  isExploder: boolean;
  isBoss: boolean;
  projectileKind?: EnemyProjectileKind | AllyProjectileKind;
  healAlliesPctOnAttack?: number;
  specialEffect?: string;
  armorReduction?: number;
  armorType?: 'ALL' | 'PHYSICAL';
  teleportOnHit?: boolean;
  teleportCooldown?: number;
  splitInto?: { kind: 'slime_medium' | 'slime_small'; count: number; hpRatio: number };
  dodgeRangedChance?: number;
  regenPctPerSec?: number;
  poisonPctPerSec?: number;
  burnPctPerSec?: number;
  slowOnHitPct?: number;
  weakenAtkSpeedPct?: number;
  drainEnergyOnHit?: number;
  pierceTargets?: number;
  immuneSlow?: boolean;
  revealed?: boolean;
  witchHealed?: boolean;
  deathHandled?: boolean;
  actorScale: number;
  name: string;

  animState: ActorAnimState;
  animTime: number;
  attackElapsed: number;
  attackFired: boolean;
  attackCount: number;
  recoil: number;
  flash: number;
  stunTimer: number;
  slowTimer: number;
  slowPct: number;
  weakenTimer: number;
  buffTimer: number;
  poisonTimer: number;
  poisonDps: number;
  burnTimer: number;
  burnDps: number;
  knockbackVx: number;
  deathTimer: number;
  tierLevel: number;
  staggeredAtHalfHp: boolean;
  enlarged?: boolean;
  immortalUsed?: boolean;
  lightningPulseTimer?: number;
}

interface Projectile2D {
  isAlly: boolean;
  kind:
    | 'arrow'
    | 'fireball'
    | AllyProjectileKind
    | 'stinger'
    | 'poison_arrow'
    | 'frost_arrow'
    | 'tidal_arrow'
    | 'crossbow'
    | 'potion'
    | 'fang'
    | 'ice_block'
    | 'trident'
    | 'note';
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  aoeRadius: number;
  knockback: number;
  critChance: number;
  slowDuration?: number;
  slowPct?: number;
  poisonDps?: number;
  weakenDuration?: number;
  drainEnergy?: number;
  pierceLeft?: number;
  hitIds?: Set<string>;
  age: number;
}

interface LaserBeamVfx2D {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  age: number;
  life: number;
}

interface Particle2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  age: number;
  life: number;
  gravity: number;
  spin: number;
  rot: number;
}

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
}

interface SlashVfx2D {
  x: number;
  y: number;
  dir: 1 | -1;
  color: string;
  secondaryColor?: string;
  lineWidth?: number;
  doubleArc?: boolean;
  radius: number;
  age: number;
  life: number;
}

interface RingVfx2D {
  x: number;
  y: number;
  color: string;
  maxR: number;
  age: number;
  life: number;
}

interface LightningVfx2D {
  x: number;
  points: { x: number; y: number }[];
  age: number;
  life: number;
}

interface MeteorTnt2D {
  x: number;
  y: number;
  vy: number;
  rot: number;
  onImpact: (ix: number) => void;
}

interface TempestWave2D {
  x: number;
  speed: number;
  hitIds: Set<string>;
  onHitX: (wx: number, hitIds: Set<string>) => void;
}

interface FloatingPopup2D {
  x: number;
  y: number;
  text: string;
  color: string;
  scale: number;
  age: number;
  life: number;
}

export interface BattleCallbacks2D {
  onHudUpdate: (snap: BattleHudSnapshot) => void;
  onMatchEnd: (
    victory: boolean,
    battleGold: number,
    kills: number,
    skillStats?: { tntCasts: number; lightningCasts: number }
  ) => void;
}

function getWorldDimensions(distanceLevel: DistanceLevel) {
  if (distanceLevel === 2) {
    // Gần nhau: nhỏ hơn một nửa đường đi
    return { worldWidth: 560, allyBaseX: 92, enemyBaseX: 468 };
  }
  if (distanceLevel === 3) {
    // Xa: gấp đôi bình thường
    return { worldWidth: 1960, allyBaseX: 135, enemyBaseX: 1825 };
  }
  // 1: Bình thường - nhìn thấy 2 nhà chính
  return { worldWidth: 1020, allyBaseX: 108, enemyBaseX: 912 };
}

export class BattleEngine2D {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private stage: StageDefinition;
  private progress: PlayerProgress;
  private callbacks: BattleCallbacks2D;

  private distanceLevel: DistanceLevel;
  private worldWidth: number;
  private allyBaseX: number;
  private enemyBaseX: number;

  private actors: Actor2D[] = [];
  private projectiles: Projectile2D[] = [];
  private lasers: LaserBeamVfx2D[] = [];
  private particles: Particle2D[] = [];
  private slashes: SlashVfx2D[] = [];
  private rings: RingVfx2D[] = [];
  private lightnings: LightningVfx2D[] = [];
  private meteors: MeteorTnt2D[] = [];
  private tempests: TempestWave2D[] = [];
  private popups: FloatingPopup2D[] = [];
  private ambientMotes: AmbientMote[] = [];
  private waveQueue: { time: number; enemyId: EnemyId; spawned: boolean }[] = [];

  private rafId = 0;
  private lastTime = performance.now();
  private disposed = false;
  private paused = false;
  private matchEnded = false;

  private elapsed = 0;
  private mineral = 95;
  private mineralTier = 1;
  private allyBaseHp: number;
  private allyBaseMaxHp: number;
  private enemyBaseHp: number;
  private enemyBaseMaxHp: number;
  private kills = 0;
  private goldEarned = 0;
  private tntCasts = 0;
  private lightningCasts = 0;
  private speedMultiplier = 1;

  private unitCooldowns: Record<string, number> = {};
  private skillCooldowns: Record<SkillId, number> = {
    lightning: 0,
    meteor: 0,
    heal: 0,
    tempest: 0,
  };

  private cameraX = 0;
  private zoomedOut = false;
  private zoomFactor = 1; // smoothly lerped
  private shakeIntensity = 0;
  private screenFlash = 0;
  private hudTimer = 0;
  private idSeq = 1;

  constructor(
    canvas: HTMLCanvasElement,
    stage: StageDefinition,
    progress: PlayerProgress,
    callbacks: BattleCallbacks2D
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.stage = stage;
    this.progress = progress;
    this.callbacks = callbacks;

    this.distanceLevel = stage.distanceLevel ?? 1;
    const dims = getWorldDimensions(this.distanceLevel);
    this.worldWidth = dims.worldWidth;
    this.allyBaseX = dims.allyBaseX;
    this.enemyBaseX = dims.enemyBaseX;

    this.allyBaseMaxHp = getBaseMaxHp(progress.baseLevel);
    this.allyBaseHp = this.allyBaseMaxHp;
    this.enemyBaseMaxHp = stage.enemyBaseHp;
    this.enemyBaseHp = stage.enemyBaseHp;

    const initEcon = getMineralConfig(1, progress.mineralLevel, stage.id, progress.mineralCapLevel);
    this.mineral = Math.min(initEcon.maxMineral, Math.max(95, Math.round(initEcon.maxMineral * 0.42)));

    for (const u of progress.squad) {
      this.unitCooldowns[u] = 0;
    }

    for (const w of stage.waves) {
      for (let i = 0; i < w.count; i++) {
        this.waveQueue.push({
          time: w.time + i * w.interval,
          enemyId: w.enemyId,
          spawned: false,
        });
      }
    }
    this.waveQueue.sort((a, b) => a.time - b.time);

    // Seed ambient biome motes (snowflakes, bubbles, fireflies, embers, spores)
    for (let i = 0; i < 34; i++) {
      this.ambientMotes.push({
        x: Math.random() * this.worldWidth,
        y: 45 + Math.random() * 280,
        vx: (Math.random() - 0.5) * 18,
        vy: stage.biome === 'OCEAN' ? -14 - Math.random() * 14 : 10 + Math.random() * 14,
        size: 3 + Math.random() * 4,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.bindInput();
    this.handleResize();
    this.syncHud();
    this.loop();
  }

  private cleanupEvents = () => {};

  private bindInput() {
    const onResize = () => this.handleResize();
    window.addEventListener('resize', onResize);
    this.cleanupEvents = () => {
      window.removeEventListener('resize', onResize);
    };
  }

  private handleResize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    this.canvas.width = Math.max(1, Math.floor(w * dpr));
    this.canvas.height = Math.max(1, Math.floor(h * dpr));
  }

  public setPaused(p: boolean) {
    this.paused = p;
  }

  public setSpeedMultiplier(mult: number) {
    this.speedMultiplier = mult;
    this.syncHud();
  }

  public setZoomedOut(z: boolean) {
    this.zoomedOut = z;
    this.syncHud();
  }

  public toggleZoomOut(): boolean {
    this.zoomedOut = !this.zoomedOut;
    this.syncHud();
    return this.zoomedOut;
  }

  public upgradeMineralTier(): boolean {
    if (this.matchEnded || this.paused) return false;
    const cfg = getMineralConfig(this.mineralTier, this.progress.mineralLevel, this.stage.id, this.progress.mineralCapLevel);
    if (this.mineralTier >= cfg.maxTier || this.mineral < cfg.upgradeCost) return false;
    this.mineral -= cfg.upgradeCost;
    this.mineralTier += 1;
    soundEngine.playHeal();
    this.rings.push({ x: this.allyBaseX + 20, y: 315, color: '#10B981', maxR: 75, age: 0, life: 0.45 });
    this.popups.push({
      x: this.allyBaseX + 20,
      y: 230,
      text: `Mỏ Lv.${this.mineralTier}!`,
      color: '#34D399',
      scale: 1.2,
      age: 0,
      life: 0.9,
    });
    this.syncHud();
    return true;
  }

  public deployUnit(cardUidOrId: string): boolean {
    if (this.matchEnded || this.paused) return false;
    const card = this.progress.ownedCards.find(
      (c) => c.uid === cardUidOrId && this.progress.squadCardIds.includes(c.uid)
    );
    const id: UnitId = card ? card.unitId : cardUidOrId;
    const cooldownKey = card ? card.uid : id;

    if (!card && !this.progress.squad.includes(id)) return false;
    if ((this.unitCooldowns[cooldownKey] || 0) > 0) return false;

    const rawLevel = card ? card.star * 1000 + card.level : this.progress.unitLevels[id] || 1001;
    const stats = getEffectiveUnitStats(id, rawLevel);
    if (this.mineral < stats.cost) return false;

    this.mineral -= stats.cost;
    this.unitCooldowns[cooldownKey] = stats.cooldown;

    const laneY = (Math.random() - 0.5) * 26;
    const isRanged = Boolean(stats.isRanged);
    const visualScale =
      'visualScale' in stats && typeof stats.visualScale === 'number'
        ? stats.visualScale
        : stats.star >= 7
          ? 1.66
          : stats.star === 6
            ? 1.52
            : 1;
    const projKind: AllyProjectileKind | undefined =
      'projectileKind' in stats ? stats.projectileKind : undefined;
    const healAlliesPct =
      'healAlliesPctOnAttack' in stats && typeof stats.healAlliesPctOnAttack === 'number'
        ? stats.healAlliesPctOnAttack
        : 0;

    this.actors.push({
      id: `ally_${this.idSeq++}`,
      isAlly: true,
      kind: id,
      star: stats.star,
      x: this.allyBaseX + 42,
      laneYOffset: laneY,
      hp: stats.hp,
      maxHp: stats.hp,
      damage: stats.damage,
      range: stats.range,
      speed: stats.speed,
      attackRate: stats.attackRate,
      aoeRadius: stats.aoeRadius ?? 0,
      knockback: stats.knockback ?? 20,
      critChance: stats.critChance ?? 0.14,
      goldReward: 0,
      rewardEnergy: 0,
      isRanged,
      isHealer: Boolean(stats.isHealer),
      isBuffer: Boolean(stats.isBuffer),
      isFlying: Boolean(stats.isFlying),
      isExploder: false,
      isBoss: stats.star >= 6,
      projectileKind: projKind,
      healAlliesPctOnAttack: healAlliesPct,
      actorScale: visualScale,
      name: stats.name,
      animState: 'WALK',
      animTime: Math.random() * 5,
      attackElapsed: 0,
      attackFired: false,
      attackCount: 0,
      recoil: 0,
      flash: 0,
      stunTimer: 0,
      slowTimer: 0,
      slowPct: 0.3,
      weakenTimer: 0,
      buffTimer: 0,
      poisonTimer: 0,
      poisonDps: 0,
      burnTimer: 0,
      burnDps: 0,
      knockbackVx: 0,
      deathTimer: 0,
      tierLevel: rawLevel,
      staggeredAtHalfHp: false,
      lightningPulseTimer: 0,
    });

    soundEngine.playDeploy();
    const deployCol =
      stats.star >= 7
        ? '#EF4444'
        : stats.star === 6
          ? '#A855F7'
          : stats.star === 5
            ? '#C084FC'
            : stats.star === 4
              ? '#22D3EE'
              : stats.star === 3
                ? '#FACC15'
                : '#38BDF8';
    this.rings.push({
      x: this.allyBaseX + 42,
      y: 335 + laneY,
      color: deployCol,
      maxR: stats.star >= 6 ? 78 : 44,
      age: 0,
      life: 0.36,
    });
    if (stats.star >= 5) {
      this.spawnParticles(this.allyBaseX + 42, 310 + laneY, deployCol, stats.star >= 7 ? 20 : 12, 1.3, -90);
    }
    this.syncHud();
    return true;
  }

  private spawnEnemy(id: EnemyId, customX?: number, customHp?: number, customScale?: number) {
    const def = getEffectiveEnemyDef(id);
    const statScale = this.stage.enemyStatScale ?? 1;
    const count = customX !== undefined ? 1 : def.swarmCount ?? 1;

    for (let s = 0; s < count; s++) {
      const hp = customHp ?? Math.round(def.hp * this.stage.hpMult * statScale);
      const dmg = Math.round(def.damage * this.stage.atkMult * statScale);
      const laneY = def.isBoss ? 0 : (Math.random() - 0.5) * 28;
      const spawnX = customX !== undefined ? customX : this.enemyBaseX - 38 - s * 22;

      this.actors.push({
        id: `enemy_${this.idSeq++}`,
        isAlly: false,
        kind: id,
        star: 1,
        x: spawnX,
        laneYOffset: laneY,
        hp,
        maxHp: hp,
        damage: dmg,
        range: def.range,
        speed: def.speed,
        attackRate: def.attackRate,
        aoeRadius: def.aoeRadius ?? 0,
        knockback: def.knockback ?? 18,
        critChance: def.critChance ?? 0.08,
        goldReward: def.goldReward,
        rewardEnergy: def.rewardEnergy,
        isRanged: Boolean(def.isRanged),
        isFlying: Boolean(def.isFlying),
        isExploder: Boolean(def.isExploder),
        isBoss: Boolean(def.isBoss) && customX === undefined,
        projectileKind: def.projectileKind,
        specialEffect: def.specialEffect,
        armorReduction: def.armorReduction,
        armorType: def.armorType,
        teleportOnHit: def.teleportOnHit,
        teleportCooldown: 0,
        splitInto: def.splitInto,
        dodgeRangedChance: def.dodgeRangedChance,
        regenPctPerSec: def.regenPctPerSec,
        poisonPctPerSec: def.poisonPctPerSec,
        burnPctPerSec: def.burnPctPerSec,
        slowOnHitPct: def.slowOnHitPct,
        weakenAtkSpeedPct: def.weakenAtkSpeedPct,
        drainEnergyOnHit: def.drainEnergyOnHit,
        pierceTargets: def.pierceTargets,
        immuneSlow: def.immuneSlow,
        revealed: id !== 'invis_spider',
        actorScale: customScale ?? def.scale ?? (def.isBoss ? 1.3 : 1),
        name: def.name,
        animState: 'WALK',
        animTime: Math.random() * 5,
        attackElapsed: 0,
        attackFired: false,
        attackCount: 0,
        recoil: 0,
        flash: 0,
        stunTimer: 0,
        slowTimer: 0,
        slowPct: 0.3,
        weakenTimer: 0,
        buffTimer: 0,
        poisonTimer: 0,
        poisonDps: 0,
        burnTimer: 0,
        burnDps: 0,
        knockbackVx: 0,
        deathTimer: 0,
        tierLevel: 1001,
        staggeredAtHalfHp: false,
      });
    }

    if (def.isBoss && customX === undefined) {
      this.triggerShake(10);
      this.popups.push({
        x: this.enemyBaseX - 70,
        y: 205,
        text: `${def.name}!`,
        color: '#22D3EE',
        scale: 1.35,
        age: 0,
        life: 1.3,
      });
    }
  }

  private spawnSplitSlimeSmall(x: number, hp: number) {
    const baseDef = getEffectiveEnemyDef('slime_medium');
    const statScale = this.stage.enemyStatScale ?? 1;
    const laneY = (Math.random() - 0.5) * 32;
    this.actors.push({
      id: `enemy_${this.idSeq++}`,
      isAlly: false,
      kind: 'slime_small',
      star: 1,
      x,
      laneYOffset: laneY,
      hp,
      maxHp: hp,
      damage: Math.max(8, Math.round(baseDef.damage * 0.55 * this.stage.atkMult * statScale)),
      range: 46,
      speed: Math.round(baseDef.speed * 1.25),
      attackRate: 1.15,
      aoeRadius: 0,
      knockback: 14,
      critChance: 0.05,
      goldReward: 8,
      rewardEnergy: 8,
      isRanged: false,
      isExploder: false,
      isBoss: false,
      actorScale: 0.85,
      name: 'Slime nhỏ',
      animState: 'WALK',
      animTime: Math.random() * 4,
      attackElapsed: 0,
      attackFired: false,
      attackCount: 0,
      recoil: 0,
      flash: 0,
      stunTimer: 0,
      slowTimer: 0,
      slowPct: 0.3,
      weakenTimer: 0,
      buffTimer: 0,
      poisonTimer: 0,
      poisonDps: 0,
      burnTimer: 0,
      burnDps: 0,
      knockbackVx: 0,
      deathTimer: 0,
      tierLevel: 1001,
      staggeredAtHalfHp: false,
      revealed: true,
    });
  }

  public castSkill(skillId: SkillId): boolean {
    if (this.matchEnded || this.paused) return false;
    const def = SKILL_DEFINITIONS.find((s) => s.id === skillId);
    if (!def || this.skillCooldowns[skillId] > 0 || this.mineral < def.manaCost) return false;

    this.mineral -= def.manaCost;
    this.skillCooldowns[skillId] =
      skillId === 'meteor'
        ? getTntCooldown(this.progress.tntCooldownLevel ?? 1)
        : def.cooldown;
    const mult = getSkillPowerMultiplier(this.progress.skillLevel);

    const enemies = this.actors.filter((a) => !a.isAlly && a.hp > 0);
    const frontX =
      enemies.length > 0
        ? Math.min(...enemies.map((e) => e.x))
        : (this.allyBaseX + this.enemyBaseX) * 0.55;

    if (skillId === 'lightning') {
      this.lightningCasts += 1;
      soundEngine.playLightning();
      this.triggerShake(14);
      this.screenFlash = 0.55;
      const boltCount = getLightningBoltCount(this.progress.lightningCountLevel ?? 1);
      const boltDmg = getLightningBoltDamage(this.progress.lightningDamageLevel ?? 1);
      const center = Math.max(this.allyBaseX + 90, Math.min(this.enemyBaseX - 50, frontX + 40));
      for (let i = 0; i < boltCount; i++) {
        const offset = boltCount === 1 ? 0 : (i - (boltCount - 1) / 2) * 48;
        const lx = Math.max(
          this.allyBaseX + 50,
          Math.min(this.enemyBaseX - 30, center + offset + (Math.random() - 0.5) * 16)
        );
        const pts: { x: number; y: number }[] = [];
        let cx = lx;
        for (let s = 0; s <= 6; s++) {
          pts.push({ x: cx, y: (s / 6) * 335 });
          cx = lx + (Math.random() - 0.5) * 38;
        }
        pts[pts.length - 1].x = lx;
        this.lightnings.push({ x: lx, points: pts, age: 0, life: 0.35 });
        this.rings.push({ x: lx, y: 335, color: '#38BDF8', maxR: 65, age: 0, life: 0.4 });
        this.spawnParticles(lx, 320, '#7DD3FC', 10, 1.3);
        this.damageEnemiesInRadius(lx, 75, boltDmg, 22, true, 2.0);
      }
    } else if (skillId === 'meteor') {
      this.tntCasts += 1;
      soundEngine.playExplosion(false);
      const tntDmg = getTntDamage(this.progress.tntDamageLevel ?? 1);
      const center = Math.max(this.allyBaseX + 100, Math.min(this.enemyBaseX - 50, frontX + 50));
      for (let i = 0; i < 4; i++) {
        const mx = center + (i - 1.5) * 78;
        this.meteors.push({
          x: mx,
          y: -40 - i * 45,
          vy: 720,
          rot: Math.random() * 2,
          onImpact: (ix) => {
            soundEngine.playExplosion(true);
            this.triggerShake(16);
            this.rings.push({ x: ix, y: 335, color: '#F97316', maxR: 105, age: 0, life: 0.45 });
            this.spawnParticles(ix, 315, '#F97316', 18, 1.5);
            this.spawnParticles(ix, 315, '#FDE047', 10, 1.2);
            this.damageEnemiesInRadius(ix, 110, tntDmg, 75, true, 0.5);
          },
        });
      }
    } else if (skillId === 'heal') {
      soundEngine.playHeal();
      const healAmt = Math.round(160 * mult);
      for (const a of this.actors) {
        if (!a.isAlly || a.hp <= 0) continue;
        a.hp = Math.min(a.maxHp, a.hp + healAmt);
        a.buffTimer = 6.0;
        a.slowTimer = 0;
        this.rings.push({ x: a.x, y: 335 + a.laneYOffset, color: '#10B981', maxR: 55, age: 0, life: 0.5 });
        this.spawnParticles(a.x, 305 + a.laneYOffset, '#34D399', 8, 0.9, -120);
        this.popups.push({
          x: a.x,
          y: 255 + a.laneYOffset,
          text: `+${healAmt}`,
          color: '#34D399',
          scale: 1.05,
          age: 0,
          life: 0.85,
        });
      }
      this.allyBaseHp = Math.min(this.allyBaseMaxHp, this.allyBaseHp + healAmt);
    } else if (skillId === 'tempest') {
      soundEngine.playTempest();
      this.triggerShake(16);
      this.screenFlash = 0.35;
      const dmg = Math.round(310 * mult);
      this.tempests.push({
        x: this.allyBaseX + 30,
        speed: 940,
        hitIds: new Set(),
        onHitX: (wx, hitIds) => {
          for (const e of this.actors) {
            if (e.isAlly || e.hp <= 0 || hitIds.has(e.id)) continue;
            if (Math.abs(e.x - wx) < 55) {
              hitIds.add(e.id);
              this.applyDamageToActor(e, dmg, true, 65, '#C084FC');
            }
          }
        },
      });
    }

    this.syncHud();
    return true;
  }

  private damageEnemiesInRadius(
    cx: number,
    radius: number,
    dmg: number,
    kb: number,
    crit: boolean,
    stun = 0
  ) {
    for (const e of this.actors) {
      if (e.isAlly || e.hp <= 0) continue;
      if (Math.abs(e.x - cx) <= radius) {
        if (stun > 0) e.stunTimer = Math.max(e.stunTimer, stun);
        this.applyDamageToActor(e, dmg, crit, kb, '#38BDF8');
      }
    }
  }

  private triggerShake(amount: number) {
    if (!this.progress.settings.shakeEnabled) return;
    this.shakeIntensity = Math.max(this.shakeIntensity, amount);
  }

  private spawnParticles(
    x: number,
    y: number,
    color: string,
    count: number,
    power = 1,
    gravity = 560
  ) {
    const actualCount = this.progress.settings.highParticles
      ? count
      : Math.max(2, Math.floor(count * 0.45));
    for (let i = 0; i < actualCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (80 + Math.random() * 190) * power;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: -Math.abs(Math.sin(a)) * spd - 60 * power,
        size: (4 + Math.random() * 5) * Math.min(1.4, power),
        color,
        age: 0,
        life: 0.35 + Math.random() * 0.25,
        gravity,
        spin: (Math.random() - 0.5) * 14,
        rot: Math.random() * 3,
      });
    }
  }

  private loop = () => {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (!this.paused) {
      this.update(rawDt * this.speedMultiplier);
    }
    this.updateCamera(rawDt);
    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private updateCamera(rawDt: number) {
    const parent = this.canvas.parentElement;
    const aspect = parent && parent.clientHeight > 0 ? parent.clientWidth / parent.clientHeight : 2;
    const baseLogicalW = 480 * aspect;

    // Fit whole world when Level 1/2 OR when Zoom Out ('Phóng rộng') is toggled!
    const fitZoom = Math.min(1, (baseLogicalW - 24) / Math.max(480, this.worldWidth));
    const targetZoom =
      this.zoomedOut || this.distanceLevel !== 3 ? fitZoom : Math.max(0.88, Math.min(1.04, fitZoom * 1.95));

    this.zoomFactor += (targetZoom - this.zoomFactor) * (1 - Math.exp(-8 * rawDt));

    const visibleW = baseLogicalW / this.zoomFactor;
    let targetCam = (this.worldWidth - visibleW) * 0.5;

    if (this.distanceLevel === 3 && !this.zoomedOut && visibleW < this.worldWidth) {
      // Auto-follow frontline cleanly (no swipe needed!)
      const allies = this.actors.filter((a) => a.isAlly && a.hp > 0);
      const enemies = this.actors.filter((a) => !a.isAlly && a.hp > 0);
      let focusX = this.allyBaseX + visibleW * 0.35;
      if (allies.length > 0 && enemies.length > 0) {
        const frontAlly = Math.max(...allies.map((a) => a.x));
        const frontEnemy = Math.min(...enemies.map((e) => e.x));
        focusX = (frontAlly + frontEnemy) * 0.5;
      } else if (allies.length > 0) {
        focusX = Math.max(...allies.map((a) => a.x));
      } else if (enemies.length > 0) {
        focusX = Math.min(...enemies.map((e) => e.x));
      }
      const maxCam = Math.max(0, this.worldWidth - visibleW);
      targetCam = Math.max(0, Math.min(maxCam, focusX - visibleW * 0.5));
    }

    this.cameraX += (targetCam - this.cameraX) * (1 - Math.exp(-6 * rawDt));
    this.shakeIntensity = Math.max(0, this.shakeIntensity - rawDt * 34);
    this.screenFlash = Math.max(0, this.screenFlash - rawDt * 2.5);
  }

  private update(dt: number) {
    // Animate ambient motes even on victory
    for (const m of this.ambientMotes) {
      m.phase += dt * 2.5;
      m.x += (m.vx + Math.sin(m.phase) * 8) * dt;
      m.y += m.vy * dt;
      if (m.y > 335) {
        m.y = 40;
        m.x = Math.random() * this.worldWidth;
      } else if (m.y < 30) {
        m.y = 320;
        m.x = Math.random() * this.worldWidth;
      }
    }

    if (this.matchEnded) {
      this.updateVfxOnly(dt);
      return;
    }

    this.elapsed += dt;
    const mineralCfg = getMineralConfig(this.mineralTier, this.progress.mineralLevel, this.stage.id, this.progress.mineralCapLevel);
    this.mineral = Math.min(mineralCfg.maxMineral, this.mineral + mineralCfg.regenPerSec * dt);

    for (const k of Object.keys(this.unitCooldowns)) {
      if (this.unitCooldowns[k] > 0) this.unitCooldowns[k] = Math.max(0, this.unitCooldowns[k] - dt);
    }
    for (const k of Object.keys(this.skillCooldowns) as SkillId[]) {
      if (this.skillCooldowns[k] > 0) this.skillCooldowns[k] = Math.max(0, this.skillCooldowns[k] - dt);
    }

    for (const entry of this.waveQueue) {
      if (!entry.spawned && this.elapsed >= entry.time) {
        entry.spawned = true;
        this.spawnEnemy(entry.enemyId);
      }
    }

    const lastTime = this.waveQueue[this.waveQueue.length - 1]?.time ?? 50;
    if (this.elapsed > lastTime + 7) {
      const cycle = Math.floor((this.elapsed - lastTime) / 7);
      const prevCycle = Math.floor((this.elapsed - dt - lastTime) / 7);
      if (cycle > prevCycle) {
        const pool = this.stage.enemyIds;
        this.spawnEnemy(pool[cycle % pool.length]);
        this.spawnEnemy(pool[(cycle + 2) % pool.length]);
      }
    }

    for (let i = this.actors.length - 1; i >= 0; i--) {
      const a = this.actors[i];
      a.animTime += dt;
      a.recoil = Math.max(0, a.recoil - dt * 4.5);
      a.flash = Math.max(0, a.flash - dt * 6);
      a.stunTimer = Math.max(0, a.stunTimer - dt);
      a.slowTimer = Math.max(0, a.slowTimer - dt);
      a.weakenTimer = Math.max(0, a.weakenTimer - dt);
      a.buffTimer = Math.max(0, a.buffTimer - dt);
      if (a.teleportCooldown && a.teleportCooldown > 0) {
        a.teleportCooldown = Math.max(0, a.teleportCooldown - dt);
      }

      // Creaking / Witch HP regeneration (blocked when poisoned or burning!)
      if (a.hp > 0 && a.hp < a.maxHp && a.regenPctPerSec && a.regenPctPerSec > 0 && a.poisonTimer <= 0 && a.burnTimer <= 0) {
        a.hp = Math.min(a.maxHp, a.hp + a.maxHp * a.regenPctPerSec * dt);
      }

      if (a.poisonTimer > 0 && a.hp > 0) {
        a.poisonTimer = Math.max(0, a.poisonTimer - dt);
        a.hp = Math.max(0, a.hp - a.poisonDps * dt);
        if (Math.random() < 0.14) {
          this.spawnParticles(a.x, 300 + a.laneYOffset, '#4ADE80', 1, 0.4, -40);
        }
      }

      if (a.burnTimer > 0 && a.hp > 0) {
        a.burnTimer = Math.max(0, a.burnTimer - dt);
        a.hp = Math.max(0, a.hp - a.burnDps * dt);
        if (Math.random() < 0.18) {
          this.spawnParticles(a.x, 298 + a.laneYOffset, '#F97316', 1, 0.5, -55);
        }
      }

      if (a.hp <= 0) {
        if (!a.deathHandled) {
          this.handleActorDeath(a);
        }
        a.animState = 'DYING';
        a.deathTimer += dt;
        if (a.deathTimer > 0.35) {
          this.actors.splice(i, 1);
        }
        continue;
      }

      // Stealth reveal check for Nhện tàng hình (reveals within 1.5 tiles = 105px!)
      if (!a.isAlly && a.kind === 'invis_spider' && !a.revealed) {
        const nearestAlly = this.findNearestTarget(a);
        const distToThreat = nearestAlly
          ? Math.min(Math.abs(nearestAlly.x - a.x), Math.abs(this.allyBaseX - a.x))
          : Math.abs(this.allyBaseX - a.x);
        if (distToThreat <= 105) {
          a.revealed = true;
          this.rings.push({ x: a.x, y: 335 + a.laneYOffset, color: '#C084FC', maxR: 48, age: 0, life: 0.3 });
          this.popups.push({
            x: a.x,
            y: 265 + a.laneYOffset,
            text: 'LỘ DIỆN!',
            color: '#E879F9',
            scale: 0.9,
            age: 0,
            life: 0.6,
          });
        }
      }

      if (Math.abs(a.knockbackVx) > 2) {
        a.x = Math.max(this.allyBaseX + 18, Math.min(this.enemyBaseX - 18, a.x + a.knockbackVx * dt));
        a.knockbackVx *= Math.pow(0.03, dt);
      } else {
        a.knockbackVx = 0;
      }

      if (a.stunTimer > 0) {
        a.animState = 'IDLE';
        continue;
      }

      // Healer target scan (Allay prioritizes injured allies in range)
      const healTarget = a.isHealer ? this.findLowestHpAllyInRange(a) : null;
      const target = this.findNearestTarget(a);
      const baseX = a.isAlly ? this.enemyBaseX : this.allyBaseX;
      const distBase = Math.abs(baseX - a.x);
      const distTarget = target ? Math.abs(target.x - a.x) : Infinity;

      const inTarget = target && distTarget <= a.range;
      const inBase = distBase <= a.range + 35;

      const slowMult = a.slowTimer > 0 ? Math.max(0.5, 1 - (a.slowPct || 0.3)) : 1.0;
      const oceanSurgeMult = !a.isAlly && a.kind === 'drowned' && this.stage.biome === 'OCEAN' ? 1.2 : 1.0;

      if (healTarget || inTarget || inBase) {
        const haste = a.buffTimer > 0 ? 1.45 : 1.0;
        const weakenMult = a.weakenTimer > 0 ? 0.8 : 1.0;
        a.attackElapsed += dt * haste * slowMult * weakenMult;
        const prog = Math.min(1, a.attackElapsed / a.attackRate);
        a.animState = prog < 0.42 ? 'WINDUP' : 'STRIKE';

        if (!a.attackFired && prog >= 0.46) {
          a.attackFired = true;
          a.attackCount += 1;
          this.executeAttack(a, healTarget ? healTarget : inTarget ? target : null, !healTarget && !inTarget && inBase);
        }

        if (a.attackElapsed >= a.attackRate) {
          a.attackElapsed = 0;
          a.attackFired = false;
        }
      } else {
        a.attackElapsed = 0;
        a.attackFired = false;
        a.animState = 'WALK';
        a.x += (a.isAlly ? 1 : -1) * a.speed * slowMult * oceanSurgeMult * dt;
      }
    }

    this.updateProjectiles(dt);
    this.updateVfxOnly(dt);

    if (this.enemyBaseHp <= 0) {
      this.finishMatch(true);
    } else if (this.allyBaseHp <= 0) {
      this.finishMatch(false);
    }

    this.hudTimer += dt;
    if (this.hudTimer >= 0.08) {
      this.hudTimer = 0;
      this.syncHud();
    }
  }

  private findLowestHpAllyInRange(actor: Actor2D): Actor2D | null {
    let best: Actor2D | null = null;
    let lowestPct = 0.99;
    for (const o of this.actors) {
      if (!o.isAlly || o.hp <= 0 || o.id === actor.id) continue;
      const d = Math.abs(o.x - actor.x);
      const pct = o.hp / o.maxHp;
      if (d <= actor.range && pct < lowestPct) {
        lowestPct = pct;
        best = o;
      }
    }
    return best;
  }

  private findNearestTarget(actor: Actor2D): Actor2D | null {
    let best: Actor2D | null = null;
    let bestD = Infinity;
    for (const o of this.actors) {
      if (o.isAlly === actor.isAlly || o.hp <= 0) continue;
      // Stealthed invis_spider cannot be locked onto at long range until revealed!
      if (o.kind === 'invis_spider' && !o.revealed) continue;
      const d = Math.abs(o.x - actor.x);
      if (d < bestD) {
        bestD = d;
        best = o;
      }
    }
    return best;
  }

  private executeAttack(actor: Actor2D, target: Actor2D | null, hittingBase: boolean) {
    const dir: 1 | -1 = actor.isAlly ? 1 : -1;
    const baseY = 335 + actor.laneYOffset;

    if (actor.isExploder) {
      const charged = actor.kind === 'charged_creeper';
      const ringCol = charged ? '#38BDF8' : '#4ADE80';
      soundEngine.playExplosion(true);
      this.triggerShake(charged ? 18 : 12);
      this.rings.push({ x: actor.x, y: baseY, color: ringCol, maxR: actor.aoeRadius || 120, age: 0, life: 0.45 });
      this.spawnParticles(actor.x, baseY - 25, ringCol, charged ? 24 : 18, 1.4);
      for (const o of this.actors) {
        if (o.isAlly === actor.isAlly || o.hp <= 0) continue;
        if (Math.abs(o.x - actor.x) <= actor.aoeRadius) {
          if (charged) o.stunTimer = Math.max(o.stunTimer, 1.5);
          this.applyDamageToActor(o, actor.damage, true, actor.knockback, ringCol, true, 'MAGIC');
        }
      }
      if (hittingBase) this.damageBase(actor.isAlly, actor.damage);
      actor.hp = 0;
      return;
    }

    // Guardian / Elder Guardian Laser Beam!
    if (actor.projectileKind === 'laser') {
      const tx = target ? target.x : actor.isAlly ? this.enemyBaseX : this.allyBaseX;
      const ty = target ? 305 + target.laneYOffset : 270;
      const eyeY = baseY - 46 * actor.actorScale;
      const beamCol = actor.kind === 'elder_guardian' ? '#C084FC' : '#F97316';
      soundEngine.playLightning();
      this.lasers.push({ x1: actor.x, y1: eyeY, x2: tx, y2: ty, color: beamCol, age: 0, life: 0.25 });
      this.rings.push({ x: tx, y: 335, color: beamCol, maxR: actor.aoeRadius || 75, age: 0, life: 0.3 });

      // Guardian / Elder Guardian ramping lock-on beam (+10% dmg per lock pulse!)
      const rampMult = 1 + Math.min(1.0, actor.attackCount * 0.1);
      const beamDmg = Math.round(actor.damage * rampMult);
      if (target) {
        this.applyDamageToActor(target, beamDmg, false, actor.knockback, beamCol, false, 'MAGIC');
      } else if (hittingBase) {
        this.damageBase(actor.isAlly, beamDmg);
      }

      // Elder Guardian Tsunami pushback every 3rd beam!
      if (actor.kind === 'elder_guardian' && actor.attackCount % 3 === 0) {
        this.triggerShake(13);
        this.rings.push({ x: actor.x - 160, y: 335, color: '#2DD4BF', maxR: 260, age: 0, life: 0.55 });
        this.spawnParticles(actor.x - 120, 310, '#67E8F9', 20, 1.3, -120);
        this.popups.push({ x: actor.x, y: 215, text: 'SÓNG THẦN!', color: '#2DD4BF', scale: 1.25, age: 0, life: 0.9 });
        for (const ally of this.actors) {
          if (!ally.isAlly || ally.hp <= 0) continue;
          ally.knockbackVx = -240;
          this.applyDamageToActor(ally, Math.round(actor.damage * 0.45), false, 85, '#2DD4BF', false, 'MAGIC');
        }
      }
      return;
    }

    // Evoker summons a Vex every 2nd spell cast!
    if (!actor.isAlly && actor.kind === 'evoker' && actor.attackCount % 2 === 0) {
      this.spawnEnemy('vex', actor.x - 28);
      this.popups.push({ x: actor.x, y: 230, text: 'TRIỆU HỒI VEX!', color: '#38BDF8', scale: 1.0, age: 0, life: 0.85 });
    }

    // Kanh 7★ Angel passive: heal all living allies by 5% max HP on every attack!
    if (actor.healAlliesPctOnAttack && actor.healAlliesPctOnAttack > 0) {
      let healedAny = false;
      for (const o of this.actors) {
        if (o.isAlly !== actor.isAlly || o.hp <= 0) continue;
        const healAmt = Math.max(1, Math.round(o.maxHp * actor.healAlliesPctOnAttack));
        if (o.hp < o.maxHp) {
          const actual = Math.min(o.maxHp - o.hp, healAmt);
          o.hp += actual;
          healedAny = true;
          this.spawnParticles(o.x, 300 + o.laneYOffset, '#4ADE80', 6, 0.9, -70);
          this.popups.push({
            x: o.x,
            y: 252 + o.laneYOffset,
            text: `+${actual}`,
            color: '#4ADE80',
            scale: 0.92,
            age: 0,
            life: 0.65,
          });
        } else {
          this.spawnParticles(o.x, 300 + o.laneYOffset, '#FEF08A', 2, 0.65, -45);
        }
      }
      this.rings.push({
        x: actor.x,
        y: baseY,
        color: healedAny ? '#4ADE80' : '#FEF08A',
        maxR: 120,
        age: 0,
        life: 0.42,
      });
      if (healedAny) {
        soundEngine.playHeal();
      }
    }

    if (actor.isRanged) {
      const tx = target ? target.x : actor.isAlly ? this.enemyBaseX : this.allyBaseX;
      const kind: Projectile2D['kind'] = actor.projectileKind ?? 'arrow';

      if (
        kind === 'arrow' ||
        kind === 'poison_arrow' ||
        kind === 'frost_arrow' ||
        kind === 'tidal_arrow' ||
        kind === 'crossbow' ||
        kind === 'crossbow_bolt'
      ) {
        soundEngine.playBow();
      } else if (kind === 'angel_wave') {
        soundEngine.playHeal();
      } else if (kind === 'minigun_bullet' || kind === 'bullet_cute') {
        soundEngine.playSlash(false);
      } else {
        soundEngine.playSlash(kind === 'shuriken' || kind === 'golden_axe');
      }

      const startX =
        actor.x +
        dir *
          (kind === 'dragon_fire'
            ? 68
            : kind === 'angel_wave'
              ? 46
              : kind === 'minigun_bullet'
                ? 42
                : kind === 'bullet_cute'
                  ? 30
                  : 20);
      const startY =
        kind === 'dragon_fire'
          ? baseY - 76
          : kind === 'angel_wave'
            ? baseY - 58
            : kind === 'minigun_bullet'
              ? baseY - 36
              : kind === 'air_kiss'
                ? baseY - 46
                : actor.isFlying
                  ? baseY - 38
                  : baseY - 28;
      const dx = tx - startX;
      const spd =
        kind === 'dragon_fire'
          ? 520
          : kind === 'angel_wave'
            ? 660
            : kind === 'minigun_bullet'
              ? 940
              : kind === 'bullet_cute'
                ? 820
                : kind === 'shuriken' || kind === 'crossbow_bolt'
                  ? 760
                  : kind === 'air_kiss'
                    ? 540
                    : kind === 'golden_axe'
                      ? 610
                      : kind === 'stick'
                        ? 580
                        : kind === 'potion' || kind === 'ice_block'
                          ? 460
                          : kind === 'trident'
                            ? 640
                            : 590;
      const t = Math.max(0.14, Math.abs(dx) / spd);
      const isFlatShot =
        kind === 'bullet_cute' ||
        kind === 'shuriken' ||
        kind === 'crossbow_bolt' ||
        kind === 'air_kiss' ||
        kind === 'minigun_bullet' ||
        kind === 'angel_wave';
      const vy =
        kind === 'dragon_fire'
          ? (318 - startY) / t
          : kind === 'potion' || kind === 'ice_block'
            ? -155
            : kind === 'golden_axe'
              ? -0.5 * 220 * t
              : isFlatShot
                ? (308 - startY) / t * 0.45
                : -0.5 * 520 * t;

      if (kind === 'dragon_fire') {
        soundEngine.playExplosion(false);
        this.triggerShake(8);
        this.spawnParticles(startX, startY, '#F97316', 14, 1.4, -40);
        this.spawnParticles(startX, startY, '#FEF08A', 8, 1.1, -60);
        this.rings.push({
          x: startX,
          y: startY,
          color: '#FACC15',
          maxR: 46,
          age: 0,
          life: 0.28,
        });
        this.popups.push({
          x: actor.x + 12,
          y: baseY - 155,
          text: 'RỒNG PHUN LỬA!',
          color: '#FDE047',
          scale: 1.32,
          age: 0,
          life: 0.85,
        });
      } else if (kind === 'angel_wave') {
        this.triggerShake(7);
        this.spawnParticles(startX, startY, '#FEF08A', 14, 1.3, -60);
        this.spawnParticles(startX, startY, '#4ADE80', 10, 1.2, -55);
        this.spawnParticles(startX, startY, '#F472B6', 8, 1.1, -50);
        this.rings.push({
          x: startX,
          y: startY,
          color: '#FEF08A',
          maxR: 62,
          age: 0,
          life: 0.34,
        });
        this.popups.push({
          x: actor.x + 10,
          y: baseY - 148,
          text: 'THIÊN THẦN +5% HP!',
          color: '#4ADE80',
          scale: 1.18,
          age: 0,
          life: 0.85,
        });
      } else if (kind === 'bullet_cute') {
        this.spawnParticles(startX, startY, '#F472B6', 4, 0.75, -20);
        this.spawnParticles(startX, startY, '#A3E635', 3, 0.7, -15);
      } else if (kind === 'minigun_bullet') {
        this.spawnParticles(startX, startY, '#FACC15', 7, 1.0, -30);
        this.spawnParticles(startX, startY, '#F97316', 5, 0.9, -20);
      } else if (kind === 'air_kiss') {
        this.spawnParticles(startX, startY, '#F472B6', 6, 0.9, -40);
      }

      const pierce = actor.pierceTargets ?? 1;
      const enemyPoison =
        !actor.isAlly && actor.poisonPctPerSec && target
          ? Math.max(4, Math.round(target.maxHp * actor.poisonPctPerSec))
          : 0;

      this.projectiles.push({
        isAlly: actor.isAlly,
        kind,
        x: startX,
        y: startY,
        vx: dx / t,
        vy,
        damage: Math.round(actor.damage),
        aoeRadius: actor.aoeRadius,
        knockback: actor.knockback,
        critChance: actor.critChance,
        slowDuration: actor.specialEffect === 'FREEZE' ? 2.4 : 0,
        slowPct: actor.slowOnHitPct ?? 0.3,
        poisonDps: enemyPoison,
        pierceLeft: pierce,
        hitIds: new Set(),
        age: 0,
      });
      return;
    }

    const isCrit = Math.random() < actor.critChance;
    const buffMult = actor.buffTimer > 0 ? 1.2 : 1;
    const dmg = Math.round(actor.damage * buffMult * (isCrit ? 1.55 : 1));
    const isHeavy =
      actor.kind === 'ravager' ||
      actor.kind === 'slime_giant' ||
      actor.kind === 'creaking' ||
      (actor.isAlly && actor.kind === 'bom' && actor.star >= 5);
    const isBom = actor.isAlly && actor.kind === 'bom';

    // Star-scaled flashy palette for Bom (1★, 2★ Pickaxe, 5★ Fire Fist, 6★ Ravager)
    const slashCol = isBom
      ? actor.star === 6
        ? '#E879F9'
        : actor.star === 5
          ? '#F97316'
          : actor.star === 2
            ? '#22D3EE'
            : '#FEF08A'
      : actor.kind === 'enderman' || actor.kind === 'enderman_block'
        ? '#E879F9'
        : actor.isAlly
          ? '#38BDF8'
          : '#FB7185';

    const slashSecondary = isBom
      ? actor.star === 6
        ? '#FACC15'
        : actor.star === 5
          ? '#FEF08A'
          : actor.star === 2
            ? '#E0F2FE'
            : undefined
      : undefined;

    // Ravager enemy or Bom 6★ Ravager charges forward on strike!
    if (!actor.isAlly && actor.kind === 'ravager') {
      actor.x = Math.max(this.allyBaseX + 36, actor.x - 26);
    }
    if (isBom && actor.star === 6) {
      actor.x = Math.min(this.enemyBaseX - 42, actor.x + 28);
      this.triggerShake(12);
      soundEngine.playExplosion(false);
      this.rings.push({ x: actor.x + 42, y: baseY, color: '#E879F9', maxR: 112, age: 0, life: 0.42 });
      this.rings.push({ x: actor.x + 42, y: baseY, color: '#FACC15', maxR: 78, age: 0, life: 0.34 });
      this.spawnParticles(actor.x + 42, baseY - 36, '#E879F9', 22, 1.5, -80);
      this.spawnParticles(actor.x + 42, baseY - 30, '#FACC15', 14, 1.2, -100);
      this.slashes.push({
        x: actor.x + 44,
        y: baseY - 40,
        dir,
        color: '#E879F9',
        secondaryColor: '#FACC15',
        lineWidth: 22,
        doubleArc: true,
        radius: 86,
        age: 0,
        life: 0.32,
      });
      this.popups.push({
        x: actor.x + 12,
        y: baseY - 122,
        text: 'HÚC THẲNG!',
        color: '#F0ABFC',
        scale: 1.22,
        age: 0,
        life: 0.72,
      });
    } else if (isBom && actor.star === 5) {
      // Bom 5★ Enraged Fire Fist lunge & blazing splash shockwave!
      actor.x = Math.min(this.enemyBaseX - 38, actor.x + 20);
      this.triggerShake(9);
      soundEngine.playExplosion(false);
      this.rings.push({ x: actor.x + 36, y: baseY, color: '#F97316', maxR: actor.aoeRadius || 86, age: 0, life: 0.38 });
      this.rings.push({ x: actor.x + 36, y: baseY, color: '#FEF08A', maxR: (actor.aoeRadius || 86) * 0.65, age: 0, life: 0.28 });
      this.spawnParticles(actor.x + 38, baseY - 34, '#EA580C', 18, 1.4, -90);
      this.spawnParticles(actor.x + 38, baseY - 30, '#FEF08A', 12, 1.2, -110);
      this.slashes.push({
        x: actor.x + 38,
        y: baseY - 34,
        dir,
        color: '#F97316',
        secondaryColor: '#FEF08A',
        lineWidth: 20,
        doubleArc: true,
        radius: 74,
        age: 0,
        life: 0.3,
      });
      this.popups.push({
        x: actor.x + 10,
        y: baseY - 108,
        text: 'HỎA QUYỀN!',
        color: '#FDBA74',
        scale: 1.15,
        age: 0,
        life: 0.68,
      });
    } else if (isHeavy) {
      soundEngine.playExplosion(false);
      this.triggerShake(6);
      this.rings.push({
        x: actor.x + dir * 32,
        y: baseY,
        color: slashCol,
        maxR: actor.aoeRadius || 78,
        age: 0,
        life: 0.35,
      });
    } else {
      soundEngine.playSlash(isCrit);
      const bomRadius = isBom && actor.star === 2 ? 48 : 38;
      const bomLineW = isBom && actor.star === 2 ? 12 : 10;
      this.slashes.push({
        x: actor.x + dir * 24,
        y: baseY - 30,
        dir,
        color: slashCol,
        secondaryColor: slashSecondary,
        lineWidth: bomLineW,
        doubleArc: isBom && actor.star === 2,
        radius: bomRadius,
        age: 0,
        life: 0.24,
      });
      if (isBom && actor.star === 2) {
        this.spawnParticles(actor.x + dir * 28, baseY - 30, '#22D3EE', 7, 1.0, -55);
      }
    }

    const doStun = !actor.isAlly && actor.kind === 'creaking';

    const isMeleeSingle = actor.aoeRadius <= 0 && !actor.isRanged;

    const applyOnHitSpecials = (victim: Actor2D) => {
      if (actor.specialEffect === 'FREEZE') {
        if (!victim.immuneSlow) {
          victim.slowTimer = Math.max(victim.slowTimer, actor.kind === 'frostbite' ? 2.5 : 1.8);
          victim.slowPct = actor.slowOnHitPct ?? 0.3;
        }
      }
      if (!actor.isAlly && actor.poisonPctPerSec) {
        victim.poisonTimer = 3.0;
        victim.poisonDps = Math.max(victim.poisonDps, Math.max(3, Math.round(victim.maxHp * actor.poisonPctPerSec)));
      }
      if (!actor.isAlly && actor.burnPctPerSec) {
        victim.burnTimer = 3.0;
        victim.burnDps = Math.max(victim.burnDps, Math.max(4, Math.round(victim.maxHp * actor.burnPctPerSec)));
      }
      if (!actor.isAlly && actor.weakenAtkSpeedPct) {
        victim.weakenTimer = Math.max(victim.weakenTimer, 2.0);
      }
      if (!actor.isAlly && actor.drainEnergyOnHit) {
        this.mineral = Math.max(0, this.mineral - actor.drainEnergyOnHit);
        this.popups.push({ x: victim.x, y: 245 + victim.laneYOffset, text: `-${actor.drainEnergyOnHit}⚡`, color: '#F59E0B', scale: 0.8, age: 0, life: 0.55 });
      }
      if (doStun) {
        victim.stunTimer = Math.max(victim.stunTimer, actor.kind === 'creaking' ? 0.5 : 0.8);
      }
    };

    if (actor.aoeRadius > 0) {
      const ix = target ? target.x : actor.x + dir * 35;
      for (const o of this.actors) {
        if (o.isAlly === actor.isAlly || o.hp <= 0) continue;
        if (Math.abs(o.x - ix) <= actor.aoeRadius) {
          applyOnHitSpecials(o);
          this.applyDamageToActor(o, dmg, isCrit, actor.knockback, slashCol, false, 'PHYSICAL', false, false);
        }
      }
      if (hittingBase) this.damageBase(actor.isAlly, dmg);
    } else if (target) {
      applyOnHitSpecials(target);
      this.applyDamageToActor(target, dmg, isCrit, actor.knockback, slashCol, false, 'PHYSICAL', isMeleeSingle && actor.isAlly && !actor.isFlying, false);
    } else if (hittingBase) {
      this.damageBase(actor.isAlly, dmg);
    }
  }

  private updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.age += dt;
      if (
        p.kind === 'arrow' ||
        p.kind === 'poison_arrow' ||
        p.kind === 'frost_arrow' ||
        p.kind === 'tidal_arrow' ||
        p.kind === 'potion' ||
        p.kind === 'ice_block' ||
        p.kind === 'stick'
      ) {
        p.vy += 520 * dt;
      } else if (p.kind === 'golden_axe') {
        p.vy += 220 * dt;
      } else if (p.kind === 'fireball' || p.kind === 'note') {
        p.vy += 65 * dt;
      }

      if (p.kind === 'dragon_fire') {
        if (Math.random() < 0.85) {
          this.spawnParticles(p.x - 10, p.y, Math.random() < 0.5 ? '#F97316' : '#FACC15', 2, 1.0, -35);
        }
      } else if (p.kind === 'angel_wave') {
        if (Math.random() < 0.9) {
          const cols = ['#FEF08A', '#4ADE80', '#F472B6', '#38BDF8'];
          this.spawnParticles(p.x - 8, p.y + (Math.random() - 0.5) * 32, cols[Math.floor(Math.random() * cols.length)], 2, 0.95, -40);
        }
      } else if (p.kind === 'air_kiss') {
        if (Math.random() < 0.65) {
          this.spawnParticles(p.x - 4, p.y, '#F472B6', 1, 0.75, -25);
        }
      } else if (p.kind === 'bullet_cute') {
        if (Math.random() < 0.55) {
          this.spawnParticles(p.x - 4, p.y, Math.random() < 0.5 ? '#F472B6' : '#A3E635', 1, 0.55, -10);
        }
      } else if (p.kind === 'minigun_bullet') {
        if (Math.random() < 0.6) {
          this.spawnParticles(p.x - 6, p.y, '#FACC15', 1, 0.6, -15);
        }
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const hitRadius =
        p.kind === 'angel_wave'
          ? 52
          : p.kind === 'dragon_fire'
            ? 38
            : p.kind === 'minigun_bullet' || p.kind === 'golden_axe' || p.kind === 'shuriken'
              ? 28
              : 24;
      const hitTarget = this.actors.find(
        (a) =>
          a.isAlly !== p.isAlly &&
          a.hp > 0 &&
          !p.hitIds?.has(a.id) &&
          !(a.kind === 'invis_spider' && !a.revealed) &&
          Math.abs(a.x - p.x) < hitRadius &&
          p.y > 200
      );
      const hitEnemyBase = p.isAlly && p.x >= this.enemyBaseX - 30;
      const hitAllyBase = !p.isAlly && p.x <= this.allyBaseX + 30;

      if (hitTarget || hitEnemyBase || hitAllyBase || p.y >= 340 || p.age > 3) {
        const isCrit = Math.random() < p.critChance;
        const dmg = isCrit ? Math.round(p.damage * 1.5) : p.damage;

        if (p.kind === 'dragon_fire') {
          const rad = p.aoeRadius || 140;
          soundEngine.playExplosion(true);
          this.triggerShake(18);
          // Triple expanding inferno shockwaves + rainbow-gold core!
          this.rings.push({ x: p.x, y: 335, color: '#EF4444', maxR: rad * 1.15, age: 0, life: 0.55 });
          this.rings.push({ x: p.x, y: 335, color: '#F97316', maxR: rad * 0.85, age: 0, life: 0.44 });
          this.rings.push({ x: p.x, y: 335, color: '#FEF08A', maxR: rad * 0.55, age: 0, life: 0.34 });
          this.spawnParticles(p.x, 305, '#EF4444', 22, 1.8, -140);
          this.spawnParticles(p.x, 300, '#FACC15', 16, 1.5, -180);
          this.spawnParticles(p.x, 300, '#E879F9', 8, 1.2, -160);
          for (const a of this.actors) {
            if (a.isAlly === p.isAlly || a.hp <= 0) continue;
            if (Math.abs(a.x - p.x) <= rad) {
              this.applyDamageToActor(a, dmg, isCrit, p.knockback, '#F97316', true, 'MAGIC');
            }
          }
          if (hitEnemyBase || hitAllyBase) this.damageBase(p.isAlly, dmg);
          this.projectiles.splice(i, 1);
          continue;
        }

        if (p.kind === 'angel_wave') {
          const rad = p.aoeRadius || 420;
          soundEngine.playHeal();
          this.triggerShake(9);
          this.rings.push({ x: p.x, y: 335, color: '#FEF08A', maxR: Math.min(260, rad * 0.65), age: 0, life: 0.5 });
          this.rings.push({ x: p.x, y: 335, color: '#4ADE80', maxR: Math.min(200, rad * 0.48), age: 0, life: 0.4 });
          this.rings.push({ x: p.x, y: 335, color: '#F472B6', maxR: Math.min(140, rad * 0.34), age: 0, life: 0.32 });
          this.spawnParticles(p.x, 295, '#FEF08A', 20, 1.5, -130);
          this.spawnParticles(p.x, 295, '#4ADE80', 14, 1.3, -120);
          this.spawnParticles(p.x, 295, '#38BDF8', 10, 1.2, -110);
          for (const a of this.actors) {
            if (a.isAlly === p.isAlly || a.hp <= 0) continue;
            if (Math.abs(a.x - p.x) <= rad) {
              this.applyDamageToActor(a, dmg, isCrit, p.knockback, '#FEF08A', false, 'MAGIC');
            }
          }
          if (hitEnemyBase || hitAllyBase) this.damageBase(p.isAlly, dmg);
          this.projectiles.splice(i, 1);
          continue;
        }

        if (p.kind === 'potion' || p.kind === 'fang' || p.kind === 'ice_block' || (p.kind === 'fireball' && !p.isAlly)) {
          const splashCol = p.kind === 'potion' ? '#22C55E' : p.kind === 'fang' ? '#A855F7' : p.kind === 'ice_block' ? '#38BDF8' : '#F97316';
          soundEngine.playExplosion(false);
          this.rings.push({ x: p.x, y: 335, color: splashCol, maxR: p.aoeRadius || 85, age: 0, life: 0.36 });
          this.spawnParticles(p.x, p.y, splashCol, 12, 1.1);
          for (const a of this.actors) {
            if (a.isAlly === p.isAlly || a.hp <= 0) continue;
            if (Math.abs(a.x - p.x) <= (p.aoeRadius || 85)) {
              if (p.poisonDps && p.poisonDps > 0) {
                a.poisonTimer = 3.0;
                a.poisonDps = Math.max(a.poisonDps, p.poisonDps);
              }
              this.applyDamageToActor(a, dmg, isCrit, p.knockback, splashCol, false, p.kind === 'ice_block' ? 'PHYSICAL' : 'MAGIC');
            }
          }
          if (hitEnemyBase || hitAllyBase) this.damageBase(p.isAlly, dmg);
          this.projectiles.splice(i, 1);
          continue;
        }

        const spark =
          p.kind === 'stinger' || p.kind === 'golden_axe'
            ? '#FACC15'
            : p.kind === 'note'
              ? '#67E8F9'
              : p.kind === 'fireball' || p.kind === 'minigun_bullet'
                ? '#F97316'
                : p.kind === 'frost_arrow'
                  ? '#38BDF8'
                  : p.kind === 'tidal_arrow' || p.kind === 'trident'
                    ? '#2DD4BF'
                    : p.kind === 'poison_arrow'
                      ? '#4ADE80'
                      : p.kind === 'air_kiss' || p.kind === 'bullet_cute'
                        ? '#F472B6'
                        : p.kind === 'shuriken' || p.kind === 'crossbow_bolt'
                          ? '#E0F2FE'
                          : p.kind === 'stick'
                            ? '#D97706'
                            : p.isAlly
                              ? '#34D399'
                              : '#FB7185';

        if (hitTarget) {
          p.hitIds?.add(hitTarget.id);
          if (p.slowDuration && p.slowDuration > 0 && !hitTarget.immuneSlow) {
            hitTarget.slowTimer = Math.max(hitTarget.slowTimer, p.slowDuration);
            hitTarget.slowPct = p.slowPct ?? 0.3;
          }
          if (p.poisonDps && p.poisonDps > 0) {
            hitTarget.poisonTimer = 3.0;
            hitTarget.poisonDps = Math.max(hitTarget.poisonDps, p.poisonDps);
          }
          this.applyDamageToActor(
            hitTarget,
            dmg,
            isCrit,
            p.knockback,
            spark,
            false,
            p.kind === 'fireball' || p.kind === 'poison_arrow' || p.kind === 'air_kiss' ? 'MAGIC' : 'PHYSICAL',
            false,
            true
          );

          if (p.pierceLeft && p.pierceLeft > 1) {
            p.pierceLeft -= 1;
            continue;
          }
        } else if (hitEnemyBase || hitAllyBase) {
          this.damageBase(p.isAlly, dmg);
        }
        this.projectiles.splice(i, 1);
      }
    }
  }

  private applyDamageToActor(
    target: Actor2D,
    rawDmg: number,
    isCrit: boolean,
    kb: number,
    sparkColor: string,
    fromExplosion = false,
    dmgCategory: 'PHYSICAL' | 'MAGIC' | 'TRUE' = 'PHYSICAL',
    isMeleeDirect = false,
    isRangedProj = false
  ) {
    // 1. Vex / Phantom air evasion against pure ground melee
    if (!target.isAlly && target.isFlying && isMeleeDirect && target.stunTimer <= 0 && Math.random() < 0.45) {
      this.popups.push({
        x: target.x,
        y: 255 + target.laneYOffset,
        text: 'BAY NÉ!',
        color: '#BAE6FD',
        scale: 0.78,
        age: 0,
        life: 0.48,
      });
      return;
    }

    // 2. Baby Zombie small hitbox ranged evasion
    if (!target.isAlly && target.dodgeRangedChance && isRangedProj && Math.random() < target.dodgeRangedChance) {
      this.popups.push({
        x: target.x,
        y: 268 + target.laneYOffset,
        text: 'NÉ ĐẠN!',
        color: '#E2E8F0',
        scale: 0.75,
        age: 0,
        life: 0.45,
      });
      return;
    }

    // 3. Damage mitigation (Armored Enemies)
    let dmg = rawDmg;
    if (!target.isAlly && target.armorReduction && target.armorReduction > 0) {
      if (target.armorType === 'ALL' || dmgCategory === 'PHYSICAL') {
        dmg = Math.max(1, Math.round(dmg * (1 - target.armorReduction)));
      }
    }

    target.hp = Math.max(0, target.hp - dmg);
    target.flash = 1;
    void fromExplosion;

    // 5. Witch self-heal potion below 40% HP!
    if (!target.isAlly && target.kind === 'witch' && !target.witchHealed && target.hp > 0 && target.hp <= target.maxHp * 0.4) {
      target.witchHealed = true;
      const healVal = Math.round(target.maxHp * 0.2);
      target.hp = Math.min(target.maxHp, target.hp + healVal);
      target.regenPctPerSec = 0.05;
      this.rings.push({ x: target.x, y: 335 + target.laneYOffset, color: '#A855F7', maxR: 55, age: 0, life: 0.4 });
      this.popups.push({
        x: target.x,
        y: 245 + target.laneYOffset,
        text: `+${healVal} THUỐC`,
        color: '#C084FC',
        scale: 0.9,
        age: 0,
        life: 0.75,
      });
    }

    // 6. Enderman / Enderman Block teleport 1.5 tiles (105px) past frontline when hit!
    if (!target.isAlly && target.teleportOnHit && target.hp > 0 && (target.teleportCooldown ?? 0) <= 0) {
      target.teleportCooldown = 4.2;
      this.spawnParticles(target.x, 300 + target.laneYOffset, '#D946EF', 12, 1.0);
      target.x = Math.max(this.allyBaseX + 55, target.x - 105);
      this.rings.push({ x: target.x, y: 335 + target.laneYOffset, color: '#D946EF', maxR: 52, age: 0, life: 0.35 });
      this.popups.push({
        x: target.x,
        y: 240 + target.laneYOffset,
        text: 'DỊCH CHUYỂN!',
        color: '#E879F9',
        scale: 0.85,
        age: 0,
        life: 0.65,
      });
    }

    // 7. ONLY stagger / recoil / knockback ONCE when dropping to <= 50% HP!
    if (!target.staggeredAtHalfHp && target.hp > 0 && target.hp <= target.maxHp * 0.5) {
      target.staggeredAtHalfHp = true;
      target.recoil = 1;
      target.stunTimer = Math.max(target.stunTimer, target.isBoss ? 0.18 : 0.32);
      const kbDir = target.isAlly ? -1 : 1;
      const effectiveKb = Math.max(24, kb);
      target.knockbackVx = kbDir * effectiveKb * (target.isBoss ? 2.4 : 6.4);

      this.popups.push({
        x: target.x,
        y: 280 + target.laneYOffset - 45 * target.actorScale,
        text: 'CHỰNG!',
        color: '#FDE047',
        scale: 0.85,
        age: 0,
        life: 0.5,
      });
    }

    const py = 305 + target.laneYOffset;
    this.spawnParticles(target.x, py, isCrit ? '#FDE047' : sparkColor, isCrit ? 11 : 6, isCrit ? 1.2 : 0.85);
    this.popups.push({
      x: target.x + (Math.random() - 0.5) * 16,
      y: py - (target.isBoss ? 75 : 42),
      text: isCrit ? `${dmg}!` : `${dmg}`,
      color: isCrit ? '#FDE047' : '#FFFFFF',
      scale: isCrit ? 1.25 : 0.95,
      age: 0,
      life: 0.78,
    });

    if (target.hp <= 0 && !target.deathHandled) {
      this.handleActorDeath(target);
    }
  }

  private handleActorDeath(target: Actor2D) {
    if (target.deathHandled) return;
    target.deathHandled = true;
    const py = 305 + target.laneYOffset;
    this.spawnParticles(target.x, py, target.isAlly ? '#38BDF8' : '#4ADE80', 14, 1.1);

    if (!target.isAlly) {
      this.kills += 1;

      // Slime splits on death (Slime to -> 2 Slime trung -> 4 Slime nhỏ)!
      if (target.splitInto) {
        const childHp = Math.max(25, Math.round(target.maxHp * target.splitInto.hpRatio));
        this.rings.push({ x: target.x, y: 335, color: '#4ADE80', maxR: 60, age: 0, life: 0.35 });
        this.popups.push({ x: target.x, y: py - 50, text: 'TÁCH SLIME!', color: '#4ADE80', scale: 0.9, age: 0, life: 0.65 });
        for (let c = 0; c < target.splitInto.count; c++) {
          const offsetX = (c === 0 ? -16 : 16);
          if (target.splitInto.kind === 'slime_medium') {
            this.spawnEnemy('slime_medium', target.x + offsetX, childHp, 1.0);
          } else {
            this.spawnSplitSlimeSmall(target.x + offsetX, childHp);
          }
        }
      }

      const finalGold = Math.round(target.goldReward);
      this.goldEarned += finalGold;
      const energyGain = target.rewardEnergy || 8;
      this.mineral = Math.min(
        getMineralConfig(this.mineralTier, this.progress.mineralLevel, this.stage.id, this.progress.mineralCapLevel).maxMineral,
        this.mineral + energyGain
      );
      this.popups.push({
        x: target.x,
        y: py - 65,
        text: `+${finalGold}G · +${energyGain}⚡`,
        color: '#FBBF24',
        scale: 0.9,
        age: 0,
        life: 0.85,
      });
    }
  }

  private damageBase(attackerIsAlly: boolean, dmg: number) {
    if (attackerIsAlly) {
      this.enemyBaseHp = Math.max(0, this.enemyBaseHp - dmg);
      this.spawnParticles(this.enemyBaseX - 20, 275, '#F97316', 7, 1.0);
      this.popups.push({
        x: this.enemyBaseX - 20,
        y: 185,
        text: `-${dmg}`,
        color: '#FCA5A5',
        scale: 1.1,
        age: 0,
        life: 0.75,
      });
    } else {
      this.allyBaseHp = Math.max(0, this.allyBaseHp - dmg);
      this.spawnParticles(this.allyBaseX + 20, 275, '#EF4444', 7, 1.0);
      this.popups.push({
        x: this.allyBaseX + 20,
        y: 185,
        text: `-${dmg}`,
        color: '#FCA5A5',
        scale: 1.1,
        age: 0,
        life: 0.75,
      });
    }
    this.triggerShake(4);
  }

  private updateVfxOnly(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      if (p.y > 338 && p.vy > 0) {
        p.y = 338;
        p.vy = -p.vy * 0.42;
        p.vx *= 0.75;
      }
    }

    for (let i = this.lasers.length - 1; i >= 0; i--) {
      this.lasers[i].age += dt;
      if (this.lasers[i].age >= this.lasers[i].life) this.lasers.splice(i, 1);
    }
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].age += dt;
      if (this.slashes[i].age >= this.slashes[i].life) this.slashes.splice(i, 1);
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      this.rings[i].age += dt;
      if (this.rings[i].age >= this.rings[i].life) this.rings.splice(i, 1);
    }
    for (let i = this.lightnings.length - 1; i >= 0; i--) {
      this.lightnings[i].age += dt;
      if (this.lightnings[i].age >= this.lightnings[i].life) this.lightnings.splice(i, 1);
    }
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.y += m.vy * dt;
      m.rot += dt * 8;
      if (Math.random() < 0.6) this.spawnParticles(m.x, m.y - 12, '#F97316', 1, 0.5, -40);
      if (m.y >= 322) {
        m.onImpact(m.x);
        this.meteors.splice(i, 1);
      }
    }
    for (let i = this.tempests.length - 1; i >= 0; i--) {
      const w = this.tempests[i];
      w.x += w.speed * dt;
      this.spawnParticles(w.x, 260 + Math.random() * 60, '#C084FC', 2, 0.9, 60);
      w.onHitX(w.x, w.hitIds);
      if (w.x >= this.enemyBaseX + 60) this.tempests.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const f = this.popups[i];
      f.age += dt;
      f.y -= 36 * dt;
      if (f.age >= f.life) this.popups.splice(i, 1);
    }
  }

  private finishMatch(victory: boolean) {
    if (this.matchEnded) return;
    this.matchEnded = true;
    this.syncHud();
    if (victory) {
      soundEngine.playVictory();
      this.rings.push({ x: this.enemyBaseX, y: 270, color: '#FBBF24', maxR: 180, age: 0, life: 0.7 });
      this.spawnParticles(this.enemyBaseX, 240, '#FBBF24', 32, 1.7);
    } else {
      soundEngine.playDefeat();
      this.rings.push({ x: this.allyBaseX, y: 270, color: '#EF4444', maxR: 180, age: 0, life: 0.7 });
      this.spawnParticles(this.allyBaseX, 240, '#EF4444', 32, 1.7);
    }
    setTimeout(() => {
      if (!this.disposed) {
        this.callbacks.onMatchEnd(victory, this.goldEarned, this.kills, {
          tntCasts: this.tntCasts,
          lightningCasts: this.lightningCasts,
        });
      }
    }, 850);
  }

  /* ==================== RICH SCENIC 10-BIOME RENDERING ==================== */
  private render() {
    const ctx = this.ctx;
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    const logicalH = 480;
    const baseScale = ch / logicalH;
    const logicalW = cw / baseScale;

    ctx.save();
    ctx.scale(baseScale, baseScale);

    // 1. Scenic Biome Sky Backdrop (fills full canvas)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 345);
    skyGrad.addColorStop(0, this.stage.skyTop);
    skyGrad.addColorStop(1, this.stage.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, logicalW, logicalH);

    this.renderSkyLayer(ctx, logicalW);

    // 2. Apply Dynamic Zoom & Camera X Transform for World Space
    const zoom = this.zoomFactor;
    const sx = (Math.random() - 0.5) * this.shakeIntensity;
    const sy = (Math.random() - 0.5) * this.shakeIntensity;

    ctx.save();
    // Anchor road/ground at ~72% screen height even when zoomed out
    const groundScreenY = 345;
    ctx.translate(0, groundScreenY * (1 - zoom));
    ctx.scale(zoom, zoom);
    ctx.translate(-this.cameraX + sx, sy);

    // Fill far-left and far-right dirt margins if worldWidth < visibleW
    const worldStart = -600;
    const worldSpan = this.worldWidth + 1200;

    // 3. Textured Ground, Battle Lane & Dirt Subsurface
    ctx.fillStyle = this.stage.groundTop;
    ctx.fillRect(worldStart, 306, worldSpan, 34);
    ctx.fillStyle = this.stage.pathColor;
    ctx.fillRect(worldStart, 324, worldSpan, 34);
    ctx.fillStyle = this.stage.groundDirt;
    ctx.fillRect(worldStart, 358, worldSpan, 360);

    // Crisp Minecraft pixel top overhang & tile seams
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(worldStart, 306, worldSpan, 6);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
    for (let gx = 0; gx < this.worldWidth; gx += 48) {
      ctx.fillRect(gx, 306, 2, 190);
      if ((gx / 48) % 2 === 0) {
        ctx.fillRect(gx + 10, 336, 20, 4);
      }
    }

    // 4. Midground Biome Landmarks & Props across the entire worldWidth
    this.renderBiomeMidground(ctx);

    // 5. Ambient Biome Particles (Snow / Bubbles / Fireflies / Spores)
    for (const m of this.ambientMotes) {
      ctx.fillStyle =
        this.stage.biome === 'OCEAN'
          ? 'rgba(186, 230, 253, 0.5)'
          : this.stage.biome === 'SNOW' || this.stage.biome === 'ICE_CAVE'
            ? 'rgba(255, 255, 255, 0.72)'
            : this.stage.biome === 'SWAMP'
              ? `rgba(250, 204, 21, ${0.4 + Math.sin(m.phase * 2) * 0.35})`
              : this.stage.biome === 'MUSHROOM'
                ? 'rgba(232, 121, 249, 0.55)'
                : 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(m.x, m.y, m.size, m.size);
    }

    // 6. Ally & Enemy Fortresses with Floating HP Bars (like El Dorado screenshot!)
    this.drawFortress(ctx, this.allyBaseX, true);
    this.drawFortress(ctx, this.enemyBaseX, false);

    // 7. Actors (sorted by laneYOffset)
    const sorted = [...this.actors].sort((a, b) => a.laneYOffset - b.laneYOffset);
    for (const a of sorted) {
      const prog = a.attackRate > 0 ? Math.min(1, a.attackElapsed / a.attackRate) : 0;
      drawChibiCharacter(ctx, {
        kind: a.kind,
        x: a.x,
        y: 336 + a.laneYOffset,
        facing: a.isAlly ? 1 : -1,
        state: a.animState,
        time: a.animTime,
        attackProgress: prog,
        recoil: a.recoil,
        flash: a.flash,
        scale: a.actorScale,
        buffed: a.buffTimer > 0,
        tierLevel: a.tierLevel,
        stealthed: a.kind === 'invis_spider' && !a.revealed,
      });

      if (a.hp > 0 && (a.hp < a.maxHp || a.isBoss)) {
        const bw = a.isBoss ? 68 : 40;
        const bh = a.isBoss ? 6.5 : 5;
        const by = 336 + a.laneYOffset - 88 * a.actorScale - (a.isBoss ? 14 : 6);
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(a.x - bw / 2 - 1, by - 1, bw + 2, bh + 2);
        ctx.fillStyle = a.isAlly ? '#38BDF8' : a.isBoss ? '#22D3EE' : '#F43F5E';
        ctx.fillRect(a.x - bw / 2, by, bw * Math.max(0, a.hp / a.maxHp), bh);
      }

      if (a.stunTimer > 0 && a.hp > 0) {
        ctx.fillStyle = '#38BDF8';
        ctx.font = 'bold 13px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚡CHOÁNG', a.x, 336 + a.laneYOffset - 98 * a.actorScale);
      } else if (a.slowTimer > 0 && a.hp > 0) {
        ctx.fillStyle = '#BAE6FD';
        ctx.font = 'bold 12px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('❄CHẬM', a.x, 336 + a.laneYOffset - 98 * a.actorScale);
      }
    }

    // 8. Guardian Laser Beams
    for (const lb of this.lasers) {
      const alpha = 1 - lb.age / lb.life;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = lb.color;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(lb.x1, lb.y1);
      ctx.lineTo(lb.x2, lb.y2);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    // 9. Projectiles
    for (const p of this.projectiles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.kind === 'dragon_fire') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        // Roaring crimson-gold Dragon Fire comet!
        const fireGrad = ctx.createRadialGradient(8, 0, 2, 0, 0, 32);
        fireGrad.addColorStop(0, '#FFFFFF');
        fireGrad.addColorStop(0.28, '#FEF08A');
        fireGrad.addColorStop(0.62, '#F97316');
        fireGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = fireGrad;
        ctx.beginPath();
        ctx.ellipse(-6, 0, 38, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        // Glowing crimson core cube (Minecraft flair!)
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(-10, -10, 22, 20);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(-4, -5, 13, 10);
      } else if (p.kind === 'angel_wave') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        // Giant radiant rainbow-gold Angel Magic Crescent Wave!
        const waveGrad = ctx.createRadialGradient(10, 0, 4, 0, 0, 44);
        waveGrad.addColorStop(0, '#FFFFFF');
        waveGrad.addColorStop(0.32, '#FEF08A');
        waveGrad.addColorStop(0.6, '#4ADE80');
        waveGrad.addColorStop(0.84, 'rgba(244, 114, 182, 0.72)');
        waveGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = waveGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 44, -Math.PI * 0.55, Math.PI * 0.55);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(-6, 0, 32, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(-14, 0, 28, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.stroke();
      } else if (p.kind === 'bullet_cute') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#F472B6';
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#ECFCCB';
        ctx.fillRect(-3, -2, 6, 3);
      } else if (p.kind === 'shuriken') {
        ctx.rotate(p.age * 24);
        ctx.fillStyle = '#CBD5E1';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2;
          ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
          ctx.lineTo(Math.cos(a + 0.45) * 4.5, Math.sin(a + 0.45) * 4.5);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#22D3EE';
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'stick') {
        ctx.rotate(p.age * 16);
        ctx.fillStyle = '#92400E';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.5;
        ctx.fillRect(-13, -3, 26, 6);
        ctx.fillStyle = '#D97706';
        ctx.fillRect(-11, -2, 22, 2);
        ctx.strokeRect(-13, -3, 26, 6);
      } else if (p.kind === 'crossbow_bolt') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#475569';
        ctx.fillRect(-14, -2.5, 22, 5);
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath();
        ctx.moveTo(6, -6);
        ctx.lineTo(16, 0);
        ctx.lineTo(6, 6);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      } else if (p.kind === 'golden_axe') {
        ctx.rotate(p.age * 19);
        // Handle
        ctx.fillStyle = '#78350F';
        ctx.fillRect(-3, -14, 6, 28);
        // Golden axe blade
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(2, -13);
        ctx.lineTo(15, -10);
        ctx.lineTo(15, 2);
        ctx.lineTo(2, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FEF9C3';
        ctx.fillRect(5, -9, 7, 3);
      } else if (p.kind === 'air_kiss') {
        // Floating glowing pink heart!
        const pulse = 1 + Math.sin(p.age * 16) * 0.14;
        ctx.scale(pulse, pulse);
        ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#EC4899';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, 10);
        ctx.bezierCurveTo(-15, -1, -13, -13, -4, -10);
        ctx.bezierCurveTo(-1, -9, 0, -5, 0, -5);
        ctx.bezierCurveTo(0, -5, 1, -9, 4, -10);
        ctx.bezierCurveTo(13, -13, 15, -1, 0, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FCE7F3';
        ctx.fillRect(-6, -6, 3.5, 3.5);
      } else if (p.kind === 'minigun_bullet') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        // Triple blazing golden-orange Gatling tracer cluster!
        for (const oy of [-8, 0, 8]) {
          ctx.fillStyle = '#F97316';
          ctx.fillRect(-16, oy - 2.2, 24, 4.4);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(-4, oy - 1.8, 16, 3.6);
        }
      } else if (p.kind === 'fireball' || p.kind === 'fang') {
        ctx.fillStyle = p.kind === 'fang' ? '#A855F7' : '#F97316';
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'potion' || p.kind === 'ice_block') {
        ctx.rotate(p.age * 10);
        ctx.fillStyle = p.kind === 'ice_block' ? '#38BDF8' : '#22C55E';
        const bs = p.kind === 'ice_block' ? 18 : 14;
        ctx.fillRect(-bs / 2, -bs / 2, bs, bs);
        if (p.kind === 'ice_block') {
          ctx.fillStyle = '#E0F2FE';
          ctx.fillRect(-bs / 2 + 2, -bs / 2 + 2, bs - 4, 4);
        }
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.strokeRect(-bs / 2, -bs / 2, bs, bs);
      } else if (p.kind === 'trident') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#2DD4BF';
        ctx.fillRect(-16, -2.5, 32, 5);
        ctx.fillStyle = '#A5F3FC';
        ctx.fillRect(10, -7, 8, 14);
      } else {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle =
          p.kind === 'stinger'
            ? '#FACC15'
            : p.kind === 'frost_arrow'
              ? '#7DD3FC'
              : p.kind === 'tidal_arrow'
                ? '#2DD4BF'
                : p.kind === 'poison_arrow'
                  ? '#4ADE80'
                  : p.isAlly
                    ? '#34D399'
                    : '#E2E8F0';
        ctx.fillRect(-10, -2, 20, 4);
      }
      ctx.restore();
    }

    // 10. Falling TNT Meteors
    for (const m of this.meteors) {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.rot);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-16, -16, 32, 32);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(-16, -6, 32, 12);
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TNT', 0, 3);
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.strokeRect(-16, -16, 32, 32);
      ctx.restore();
    }

    // 11. Tempest Wave
    for (const w of this.tempests) {
      ctx.save();
      const grad = ctx.createLinearGradient(w.x - 50, 0, w.x + 25, 0);
      grad.addColorStop(0, 'rgba(192, 132, 252, 0)');
      grad.addColorStop(0.7, 'rgba(192, 132, 252, 0.85)');
      grad.addColorStop(1, '#FFFFFF');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(w.x - 40, 175);
      ctx.quadraticCurveTo(w.x + 48, 260, w.x - 40, 345);
      ctx.lineTo(w.x - 65, 345);
      ctx.quadraticCurveTo(w.x + 12, 260, w.x - 65, 175);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 12. Slash Arcs, Rings, Lightnings, Particles, Popups
    for (const s of this.slashes) {
      const t = s.age / s.life;
      const lw = s.lineWidth ?? 10;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(s.dir, 1);
      ctx.globalAlpha = 1 - t;
      // Outer colored aura arc
      ctx.strokeStyle = s.color;
      ctx.lineWidth = lw * (1 - t * 0.55);
      ctx.beginPath();
      ctx.arc(-8, 0, s.radius + t * 18, -Math.PI * 0.48, Math.PI * 0.48);
      ctx.stroke();
      // Secondary accent arc for 3★+
      if (s.secondaryColor) {
        ctx.strokeStyle = s.secondaryColor;
        ctx.lineWidth = lw * 0.58 * (1 - t * 0.6);
        ctx.beginPath();
        ctx.arc(-4, 0, s.radius * 0.86 + t * 14, -Math.PI * 0.44, Math.PI * 0.44);
        ctx.stroke();
      }
      // Crisp white glowing core blade arc
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(2.5, lw * 0.34) * (1 - t);
      ctx.beginPath();
      ctx.arc(-8, 0, s.radius + t * 18, -Math.PI * 0.38, Math.PI * 0.38);
      ctx.stroke();
      // Cross-slash second crescent for 4★, 5★, 6★!
      if (s.doubleArc) {
        ctx.save();
        ctx.rotate(-0.48);
        ctx.strokeStyle = s.secondaryColor ?? '#FFFFFF';
        ctx.lineWidth = lw * 0.45 * (1 - t);
        ctx.beginPath();
        ctx.arc(-10, 0, s.radius * 1.08 + t * 22, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    for (const r of this.rings) {
      const t = r.age / r.life;
      const rad = r.maxR * (0.2 + 0.8 * (1 - Math.pow(1 - t, 3)));
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = (1 - t) * 0.9;
      ctx.lineWidth = 4.5 * (1 - t);
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, rad, rad * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const l of this.lightnings) {
      const alpha = 1 - l.age / l.life;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 10;
      ctx.beginPath();
      l.points.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
    }

    for (const p of this.particles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }

    for (const f of this.popups) {
      const alpha = Math.max(0, 1 - f.age / f.life);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `700 ${Math.round(16 * f.scale)}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 4;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    ctx.restore(); // end world transform

    if (this.screenFlash > 0.02) {
      ctx.fillStyle = `rgba(224, 242, 254, ${this.screenFlash * 0.4})`;
      ctx.fillRect(0, 0, logicalW, logicalH);
    }

    ctx.restore();
  }

  private renderSkyLayer(ctx: CanvasRenderingContext2D, logicalW: number) {
    const b = this.stage.biome;
    const t = performance.now() * 0.0005;

    if (b === 'OCEAN') {
      // Underwater sunlight rays + distant Prismarine temple spire
      ctx.fillStyle = 'rgba(153, 246, 228, 0.14)';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        const rx = logicalW * (0.12 + i * 0.24);
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx + 95, 0);
        ctx.lineTo(rx + 25, 360);
        ctx.lineTo(rx - 45, 360);
        ctx.closePath();
        ctx.fill();
      }
      const templeX = logicalW * 0.48 - this.cameraX * 0.05;
      ctx.fillStyle = 'rgba(13, 148, 136, 0.34)';
      ctx.fillRect(templeX - 58, 155, 116, 48);
      ctx.fillRect(templeX - 36, 125, 72, 30);
      ctx.fillStyle = 'rgba(94, 234, 212, 0.45)';
      ctx.fillRect(templeX - 10, 108, 20, 17);
      return;
    }

    if (b === 'CAVE' || b === 'ICE_CAVE') {
      // Cave stone/ice ceiling & stalactites + glowing mineral veins / crystals
      const ceilCol = b === 'ICE_CAVE' ? '#075985' : '#090D16';
      ctx.fillStyle = ceilCol;
      for (let i = 0; i < 16; i++) {
        const sx = i * 95 - (this.cameraX * 0.15) % 95;
        const sh = 42 + ((i * 29) % 48);
        ctx.fillRect(sx, 0, 96, sh);
        ctx.fillRect(sx + 20, sh, 34, 24);
        if (i % 2 === 0) {
          ctx.fillStyle = b === 'ICE_CAVE' ? '#38BDF8' : i % 4 === 0 ? '#22D3EE' : '#F43F5E';
          ctx.fillRect(sx + 28, sh + 12, 10, 10);
          ctx.fillStyle = ceilCol;
        }
      }
      return;
    }

    // Celestial Sun / Moon
    const isNight = b === 'SWAMP' || b === 'MUSHROOM';
    ctx.fillStyle = isNight ? '#E2E8F0' : b === 'BADLANDS' ? '#FB923C' : '#FEF08A';
    ctx.fillRect(logicalW * 0.78 - this.cameraX * 0.04, 48, 44, 44);

    // Blocky Minecraft Clouds
    ctx.fillStyle = isNight ? 'rgba(148, 163, 184, 0.28)' : 'rgba(255, 255, 255, 0.58)';
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 250 + t * 24 - this.cameraX * 0.12) % (logicalW + 280)) - 100;
      const cy = 58 + (i % 3) * 26;
      ctx.fillRect(cx, cy, 84, 18);
      ctx.fillRect(cx + 16, cy - 11, 46, 12);
    }

    // Signature Floating Sky Islands across surface biomes (matching Lobby's art quality!)
    const islX = logicalW * 0.34 - this.cameraX * 0.06;
    const islY = 122 + Math.sin(t * 2.5) * 4;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.fillRect(islX - 46, islY, 92, 13);
    ctx.fillRect(islX - 30, islY + 13, 60, 11);
    ctx.fillStyle =
      b === 'DESERT'
        ? 'rgba(180, 83, 9, 0.38)'
        : b === 'BADLANDS'
          ? 'rgba(194, 65, 12, 0.42)'
          : b === 'MUSHROOM'
            ? 'rgba(168, 85, 247, 0.36)'
            : b === 'SNOW'
              ? 'rgba(186, 230, 253, 0.45)'
              : 'rgba(20, 83, 45, 0.28)';
    ctx.fillRect(islX - 28, islY - 28, 56, 28);
    ctx.fillRect(islX - 12, islY - 46, 24, 18);
  }

  private renderBiomeMidground(ctx: CanvasRenderingContext2D) {
    const b = this.stage.biome;

    // Distant silhouette ridges / sunken ruins across entire worldWidth
    ctx.fillStyle =
      b === 'DESERT'
        ? 'rgba(180, 83, 9, 0.34)'
        : b === 'BADLANDS'
          ? 'rgba(154, 52, 18, 0.48)'
          : b === 'MUSHROOM'
            ? 'rgba(109, 40, 217, 0.36)'
            : b === 'ICE_CAVE' || b === 'SNOW'
              ? 'rgba(186, 230, 253, 0.4)'
              : b === 'OCEAN'
                ? 'rgba(13, 148, 136, 0.38)'
                : b === 'SWAMP'
                  ? 'rgba(17, 94, 89, 0.42)'
                  : 'rgba(15, 23, 42, 0.26)';

    for (let mx = -80; mx < this.worldWidth + 140; mx += 135) {
      const idx = Math.abs(Math.floor(mx / 135));
      const mh = 62 + ((idx * 37) % 64);
      if (b === 'OCEAN') {
        // Sunken underwater ruin columns & arch
        ctx.fillRect(mx, 215, 24, 95);
        ctx.fillRect(mx + 82, 215, 24, 95);
        ctx.fillRect(mx - 6, 200, 118, 18);
      } else if (b === 'DESERT' && idx % 3 === 1) {
        // Step Sandstone Pyramid!
        ctx.fillRect(mx - 10, 265, 110, 45);
        ctx.fillRect(mx + 12, 235, 66, 30);
        ctx.fillRect(mx + 30, 210, 30, 25);
      } else if (b === 'SWAMP' && idx % 4 === 2) {
        // Witch Hut on stilts
        ctx.fillRect(mx + 10, 255, 8, 55);
        ctx.fillRect(mx + 62, 255, 8, 55);
        ctx.fillRect(mx, 220, 80, 36);
        ctx.fillRect(mx - 8, 208, 96, 14);
      } else {
        ctx.fillRect(mx, 308 - mh, 116, mh);
        if (b === 'BADLANDS') {
          ctx.fillStyle = 'rgba(251, 146, 60, 0.44)';
          ctx.fillRect(mx, 308 - mh + 18, 116, 12);
          ctx.fillStyle = 'rgba(154, 52, 18, 0.48)';
        } else if (b === 'SNOW' || b === 'PLAINS') {
          ctx.fillStyle = 'rgba(248, 250, 252, 0.35)';
          ctx.fillRect(mx + 12, 308 - mh, 92, 14);
          ctx.fillStyle =
            b === 'SNOW' ? 'rgba(186, 230, 253, 0.4)' : 'rgba(15, 23, 42, 0.26)';
        }
      }
    }

    // Foreground Biome Props spaced nicely
    const step = 165;
    for (let tx = 200; tx < this.worldWidth - 180; tx += step) {
      if (b === 'MUSHROOM') {
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(tx - 10, 226, 20, 80);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(tx - 36, 184, 72, 44);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(tx - 22, 194, 12, 12);
        ctx.fillRect(tx + 10, 202, 10, 10);
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.strokeRect(tx - 36, 184, 72, 44);
      } else if (b === 'DESERT') {
        ctx.fillStyle = '#15803D';
        ctx.fillRect(tx - 11, 215, 22, 91);
        ctx.fillRect(tx - 28, 240, 17, 15);
        ctx.fillRect(tx - 28, 222, 13, 24);
        ctx.fillRect(tx + 11, 248, 17, 15);
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.strokeRect(tx - 11, 215, 22, 91);
      } else if (b === 'CAVE' || b === 'ICE_CAVE') {
        ctx.fillStyle = b === 'ICE_CAVE' ? '#38BDF8' : '#475569';
        ctx.fillRect(tx - 17, 215, 34, 91);
        ctx.fillStyle = b === 'ICE_CAVE' ? '#E0F2FE' : '#22D3EE';
        ctx.fillRect(tx - 8, 238, 10, 10);
        ctx.fillRect(tx + 4, 265, 8, 8);
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.strokeRect(tx - 17, 215, 34, 91);
      } else if (b === 'BADLANDS') {
        ctx.fillStyle = '#C2410C';
        ctx.fillRect(tx - 22, 200, 44, 106);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(tx - 22, 232, 44, 14);
        ctx.fillStyle = '#991B1B';
        ctx.fillRect(tx - 22, 264, 44, 16);
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.strokeRect(tx - 22, 200, 44, 106);
      } else if (b === 'OCEAN') {
        ctx.fillStyle = '#0D9488';
        ctx.fillRect(tx - 13, 214, 26, 92);
        ctx.fillStyle = '#FB7185';
        ctx.fillRect(tx + 18, 280, 16, 26);
        ctx.fillStyle = '#FDE047';
        ctx.fillRect(tx - 7, 226, 14, 14);
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.strokeRect(tx - 13, 214, 26, 92);
      } else {
        ctx.fillStyle = b === 'FOREST' ? '#E2E8F0' : '#78350F';
        ctx.fillRect(tx - 9, 234, 18, 72);
        ctx.fillStyle =
          b === 'SWAMP' ? '#3F6212' : b === 'SNOW' ? '#E2E8F0' : b === 'FOREST' ? '#15803D' : '#16A34A';
        ctx.fillRect(tx - 30, 186, 60, 52);
        if (b === 'SNOW') {
          ctx.fillStyle = '#0F766E';
          ctx.fillRect(tx - 30, 218, 60, 20);
        } else if (b === 'SWAMP') {
          // Hanging swamp vines
          ctx.fillStyle = '#4D7C0F';
          ctx.fillRect(tx - 26, 238, 5, 24);
          ctx.fillRect(tx + 21, 238, 5, 20);
        }
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.strokeRect(tx - 30, 186, 60, 52);
      }
    }
  }

  private drawFortress(ctx: CanvasRenderingContext2D, x: number, isAlly: boolean) {
    const t = performance.now() * 0.003;
    const wall = isAlly
      ? '#64748B'
      : this.stage.biome === 'ICE_CAVE'
        ? '#0284C7'
        : this.stage.biome === 'OCEAN'
          ? '#0F766E'
          : this.stage.biome === 'BADLANDS'
            ? '#9A3412'
            : this.stage.biome === 'DESERT'
              ? '#B45309'
              : '#334155';
    const accent = isAlly ? '#0EA5E9' : this.stage.biome === 'OCEAN' ? '#2DD4BF' : '#EF4444';

    ctx.fillStyle = wall;
    ctx.fillRect(x - 48, 196, 96, 134);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 48, 196, 96, 134);

    for (const bx of [-44, -13, 18]) {
      ctx.fillStyle = wall;
      ctx.fillRect(x + bx, 175, 26, 22);
      ctx.strokeRect(x + bx, 175, 26, 22);
    }

    ctx.fillStyle = '#78350F';
    ctx.fillRect(x + (isAlly ? 12 : -38), 255, 26, 75);
    ctx.strokeRect(x + (isAlly ? 12 : -38), 255, 26, 75);

    // Floating Beacon Crystal
    const cy = 142 + Math.sin(t) * 5;
    ctx.save();
    ctx.translate(x, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = accent;
    ctx.fillRect(-14, -14, 28, 28);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.strokeRect(-14, -14, 28, 28);
    ctx.restore();

    // Direct Fortress HP Bar + Numeric Readout right above the castle (just like El Dorado!)
    const hp = isAlly ? Math.ceil(this.allyBaseHp) : Math.ceil(this.enemyBaseHp);
    const maxHp = isAlly ? this.allyBaseMaxHp : this.enemyBaseMaxHp;
    const pct = Math.max(0, Math.min(1, hp / maxHp));
    const bw = 96;
    const barY = 104;

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x - bw / 2 - 2, barY - 2, bw + 4, 12);
    ctx.fillStyle = isAlly ? '#38BDF8' : '#F43F5E';
    ctx.fillRect(x - bw / 2, barY, bw * pct, 8);

    ctx.font = '700 12px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3.5;
    const label = `${hp.toLocaleString()} / ${maxHp.toLocaleString()}`;
    ctx.strokeText(label, x, barY - 6);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(label, x, barY - 6);
  }

  private syncHud() {
    const cfg = getMineralConfig(this.mineralTier, this.progress.mineralLevel, this.stage.id, this.progress.mineralCapLevel);
    const boss = this.actors.find((a) => a.isBoss && a.hp > 0);
    const allyCount = this.actors.filter((a) => a.isAlly && a.hp > 0).length;
    const enemyCount = this.actors.filter((a) => !a.isAlly && a.hp > 0).length;

    this.callbacks.onHudUpdate({
      elapsed: this.elapsed,
      mineral: Math.floor(this.mineral),
      maxMineral: cfg.maxMineral,
      mineralTier: this.mineralTier,
      mineralUpgradeCost: cfg.upgradeCost,
      maxMineralTier: cfg.maxTier,
      allyBaseHp: Math.ceil(this.allyBaseHp),
      allyBaseMaxHp: this.allyBaseMaxHp,
      enemyBaseHp: Math.ceil(this.enemyBaseHp),
      enemyBaseMaxHp: this.enemyBaseMaxHp,
      unitCooldowns: { ...this.unitCooldowns },
      skillCooldowns: { ...this.skillCooldowns },
      kills: this.kills,
      goldEarned: this.goldEarned,
      speedMultiplier: this.speedMultiplier,
      allyCount,
      enemyCount,
      distanceLevel: this.distanceLevel,
      zoomedOut: this.zoomedOut,
      bossActive: Boolean(boss),
      bossName: boss?.name,
      bossHpRatio: boss ? boss.hp / boss.maxHp : undefined,
    });
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.cleanupEvents();
  }
}
