import { decodeUnitStarAndLevel } from '../data/gameData';
import { ActorAnimState, EnemyId, UnitId } from '../types/game';
import { drawChibiBom } from './bomRenderer';
import { drawChibiKanh } from './kanhRenderer';

export type ChibiKind = UnitId | EnemyId | 'slime_small';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r = 3
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawVoxelBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  highlight?: string,
  outline = '#0F172A',
  radius = 3
) {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, radius);
  ctx.fill();

  if (highlight) {
    ctx.fillStyle = highlight;
    roundRect(ctx, x + 1.5, y + 1.5, Math.max(2, w - 3), Math.max(2, Math.min(6, h * 0.25)), 1.5);
    ctx.fill();
  }

  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, radius);
  ctx.stroke();
}

function drawChibiEyes(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  eyeColor: string,
  angry: boolean,
  blink: boolean,
  spacing = 8,
  glow = false
) {
  if (blink) {
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - spacing - 3, cy);
    ctx.lineTo(cx - spacing + 3, cy);
    ctx.moveTo(cx + spacing - 3, cy);
    ctx.lineTo(cx + spacing + 3, cy);
    ctx.stroke();
    return;
  }

  for (const dir of [-1, 1]) {
    const ex = cx + dir * spacing;
    ctx.fillStyle = glow ? eyeColor : '#FFFFFF';
    ctx.fillRect(ex - 3.5, cy - 3.5, 7, 7);
    ctx.fillStyle = glow ? '#FFFFFF' : eyeColor;
    ctx.fillRect(ex - 1.5, cy - 2.5, glow ? 3 : 4.5, glow ? 3 : 5.5);
    if (!glow) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(ex - 2.5, cy - 3, 2, 2);
    }

    if (angry) {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ex - 4, cy - 5.5 - dir * 1.5);
      ctx.lineTo(ex + 4, cy - 5.5 + dir * 1.5);
      ctx.stroke();
    }
  }
}

export interface DrawChibiOptions {
  kind: ChibiKind;
  x: number;
  y: number;
  facing: 1 | -1;
  state: ActorAnimState;
  time: number;
  attackProgress: number; // 0..1
  recoil: number; // 0..1
  flash: number; // 0..1
  scale?: number;
  buffed?: boolean;
  tierLevel?: number;
  stealthed?: boolean;
}

const FLYING_KINDS = new Set<ChibiKind>([
  'vex',
  'iron_vex',
  'phantom',
  'guardian',
  'elder_guardian',
]);

const SLIME_KINDS = new Set<ChibiKind>(['slime_small', 'slime_medium', 'slime_giant']);
const SPIDER_KINDS = new Set<ChibiKind>(['spider', 'cave_spider', 'invis_spider']);
const ENDERMAN_KINDS = new Set<ChibiKind>(['enderman', 'enderman_block']);
const CREEPER_KINDS = new Set<ChibiKind>(['creeper', 'charged_creeper']);
const GUARDIAN_KINDS = new Set<ChibiKind>(['guardian', 'elder_guardian']);

export function drawChibiCharacter(ctx: CanvasRenderingContext2D, opts: DrawChibiOptions) {
  const {
    kind,
    x,
    y,
    facing,
    state,
    time,
    attackProgress,
    recoil,
    flash,
    scale = 1,
    buffed = false,
    tierLevel = 1001,
    stealthed = false,
  } = opts;

  const { star } = decodeUnitStarAndLevel(tierLevel);

  ctx.save();
  ctx.translate(x, y);

  // Invisible Spider stealth translucency until revealed within 1.5 tiles!
  if (kind === 'invis_spider') {
    ctx.globalAlpha = stealthed ? 0.16 : 0.72;
  }

  // Ground contact shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
  ctx.beginPath();
  const shadowW =
    (kind === 'bom' || kind === 'kanh') && star >= 7
      ? 42
      : (kind === 'bom' || kind === 'kanh') && star === 6
        ? 36
        : kind === 'elder_guardian' || kind === 'slime_giant' || kind === 'ravager'
          ? 36
          : kind === 'creaking'
            ? 28
            : 20;
  ctx.ellipse(0, 0, shadowW * scale, 6 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Star Evolution Aura Ring (5★..7★)
  if (star >= 5) {
    const auraColor =
      star >= 7
        ? `hsla(${(time * 180) % 360}, 95%, 62%, 0.85)`
        : star === 6
          ? 'rgba(250, 204, 21, 0.78)'
          : 'rgba(56, 189, 248, 0.7)';
    ctx.strokeStyle = auraColor;
    ctx.lineWidth = star >= 7 ? 3.2 : 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, (shadowW + 6) * scale, 8 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (buffed) {
    ctx.strokeStyle = `rgba(16, 185, 129, ${0.55 + Math.sin(time * 8) * 0.25})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, (shadowW + 7) * scale, 9 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.scale(facing * scale, scale);

  // Hop, squash & stretch
  let hopY = 0;
  let tilt = 0;
  let sx = 1;
  let sy = 1;
  let lungeX = 0;

  if (state === 'WALK') {
    const freq =
      SPIDER_KINDS.has(kind) || kind.includes('baby') || kind === 'silverfish'
        ? 14
        : SLIME_KINDS.has(kind)
          ? 7.5
          : kind === 'ravager' || kind === 'elder_guardian'
            ? 7
            : 10;
    const wave = Math.abs(Math.sin(time * freq));
    hopY = -wave * (SLIME_KINDS.has(kind) ? 14 : FLYING_KINDS.has(kind) ? 5 : 6.5);
    tilt = Math.sin(time * freq) * 0.05;
    sx = 1 + (1 - wave) * (SLIME_KINDS.has(kind) ? 0.14 : 0.05);
    sy = 1 - (1 - wave) * (SLIME_KINDS.has(kind) ? 0.14 : 0.05);
  } else if (state === 'WINDUP' || state === 'STRIKE') {
    if (attackProgress < 0.42) {
      const t = attackProgress / 0.42;
      tilt = -0.2 * t;
      lungeX = -6 * t;
      sx = 1 + 0.08 * t;
      sy = 1 - 0.08 * t;
    } else if (attackProgress < 0.68) {
      const t = (attackProgress - 0.42) / 0.26;
      tilt = 0.26 * (1 - t * 0.3);
      lungeX = 14 * Math.sin(t * Math.PI * 0.8);
      sx = 1.12;
      sy = 0.9;
    } else {
      const t = (attackProgress - 0.68) / 0.32;
      tilt = 0.16 * (1 - t);
      lungeX = 8 * (1 - t);
    }
  } else if (state === 'IDLE') {
    hopY = Math.sin(time * 3.2) * 1.8;
    sy = 1 + Math.sin(time * 3.2) * 0.025;
    sx = 1 - Math.sin(time * 3.2) * 0.02;
  } else if (state === 'DYING') {
    tilt = -1.2;
    hopY = 4;
  }

  if (recoil > 0) {
    tilt -= recoil * 0.28;
    lungeX -= recoil * 8;
  }

  if (FLYING_KINDS.has(kind)) {
    hopY -= 22 + Math.sin(time * 6.5) * 4.5;
  }

  ctx.translate(lungeX, hopY);
  ctx.rotate(tilt);
  ctx.scale(sx, sy);

  const angry = state === 'WINDUP' || state === 'STRIKE';
  const blink = !angry && Math.sin(time * 1.7) > 0.97;

  if (kind === 'bom') drawChibiBom(ctx, star, time, state, attackProgress, angry, blink);
  else if (kind === 'kanh') drawChibiKanh(ctx, star, time, state, attackProgress, angry, blink);
  else if (SPIDER_KINDS.has(kind)) drawChibiSpider(ctx, kind, time, state, angry);
  else if (CREEPER_KINDS.has(kind)) drawChibiCreeper(ctx, kind, time, state, attackProgress);
  else if (kind === 'silverfish') drawChibiSilverfish(ctx, time, state);
  else if (SLIME_KINDS.has(kind)) drawChibiSlime(ctx, kind, angry);
  else if (ENDERMAN_KINDS.has(kind)) drawChibiEnderman(ctx, kind, time, state, attackProgress);
  else if (kind === 'phantom') drawChibiPhantom(ctx, time);
  else if (kind === 'creaking') drawChibiCreaking(ctx, time, state, attackProgress);
  else if (kind === 'ravager') drawChibiRavager(ctx, time, state, attackProgress);
  else if (GUARDIAN_KINDS.has(kind)) drawChibiGuardian(ctx, kind, time, state);
  else if (kind === 'vex' || kind === 'iron_vex')
    drawChibiVex(ctx, kind, time, state, attackProgress);
  else drawChibiHumanoid(ctx, kind, time, state, attackProgress, angry, blink, star);

  if (flash > 0.08) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, flash)})`;
    ctx.fillRect(-90, -140, 180, 155);
    ctx.globalCompositeOperation = 'source-over';
  }

  ctx.restore();
}

/* ==================== HUMANOID THEME TABLE (HEROES + ZOMBIES + SKELETONS + ILLAGERS + WITCH + DROWNED) ==================== */
interface HumanoidTheme {
  skin: string;
  hair: string;
  shirt: string;
  shirtHi: string;
  pants: string;
  eye: string;
  glowEye?: boolean;
  armor?: 'iron' | 'gold' | 'diamond' | 'netherite';
  weapon?: 'sword' | 'paladin_sword' | 'bow' | 'staff' | 'crossbow' | 'axe' | 'potion' | 'trident' | 'fang_wand';
  hat?: 'mage' | 'witch' | 'bogged' | 'stray' | 'evoker' | 'none';
  isZombie?: boolean;
  isSkeleton?: boolean;
  isDrowned?: boolean;
  isIllager?: boolean;
  isVillager?: boolean;
}

const HUMANOID_THEMES: Partial<Record<ChibiKind, HumanoidTheme>> = {
  zombie: {
    skin: '#5EA84F',
    hair: '#3B6E31',
    shirt: '#0E7490',
    shirtHi: '#22D3EE',
    pants: '#1E3A8A',
    eye: '#142612',
    isZombie: true,
  },
  baby_zombie: {
    skin: '#65B855',
    hair: '#3B6E31',
    shirt: '#0891B2',
    shirtHi: '#67E8F9',
    pants: '#1D4ED8',
    eye: '#142612',
    isZombie: true,
  },
  iron_zombie: {
    skin: '#5EA84F',
    hair: '#94A3B8',
    shirt: '#94A3B8',
    shirtHi: '#E2E8F0',
    pants: '#475569',
    eye: '#142612',
    armor: 'iron',
    isZombie: true,
  },
  iron_baby_zombie: {
    skin: '#5EA84F',
    hair: '#CBD5E1',
    shirt: '#94A3B8',
    shirtHi: '#F1F5F9',
    pants: '#475569',
    eye: '#142612',
    armor: 'iron',
    isZombie: true,
  },
  diamond_zombie: {
    skin: '#5EA84F',
    hair: '#38BDF8',
    shirt: '#0284C7',
    shirtHi: '#7DD3FC',
    pants: '#0369A1',
    eye: '#142612',
    armor: 'diamond',
    weapon: 'sword',
    isZombie: true,
  },
  diamond_baby_zombie: {
    skin: '#5EA84F',
    hair: '#38BDF8',
    shirt: '#0EA5E9',
    shirtHi: '#BAE6FD',
    pants: '#0284C7',
    eye: '#142612',
    armor: 'diamond',
    isZombie: true,
  },
  netherite_zombie: {
    skin: '#5EA84F',
    hair: '#3F3A45',
    shirt: '#27232B',
    shirtHi: '#575361',
    pants: '#1C1917',
    eye: '#EF4444',
    glowEye: true,
    armor: 'netherite',
    weapon: 'axe',
    isZombie: true,
  },
  netherite_baby_zombie: {
    skin: '#5EA84F',
    hair: '#3F3A45',
    shirt: '#27232B',
    shirtHi: '#575361',
    pants: '#1C1917',
    eye: '#F97316',
    glowEye: true,
    armor: 'netherite',
    isZombie: true,
  },
  husk: {
    skin: '#C4A56E',
    hair: '#7C623B',
    shirt: '#8C6D46',
    shirtHi: '#D4B483',
    pants: '#5C4428',
    eye: '#292014',
    isZombie: true,
  },
  baby_husk: {
    skin: '#CCA970',
    hair: '#7C623B',
    shirt: '#99774C',
    shirtHi: '#E2C391',
    pants: '#5C4428',
    eye: '#292014',
    isZombie: true,
  },
  frostbite: {
    skin: '#93C5FD',
    hair: '#E0F2FE',
    shirt: '#1E3A8A',
    shirtHi: '#60A5FA',
    pants: '#1E293B',
    eye: '#22D3EE',
    glowEye: true,
    isZombie: true,
  },
  drowned: {
    skin: '#4B8E8D',
    hair: '#134E4A',
    shirt: '#0F766E',
    shirtHi: '#2DD4BF',
    pants: '#115E59',
    eye: '#67E8F9',
    glowEye: true,
    isZombie: true,
    isDrowned: true,
  },
  drowned_archer: {
    skin: '#4B8E8D',
    hair: '#134E4A',
    shirt: '#0D9488',
    shirtHi: '#5EEAD4',
    pants: '#115E59',
    eye: '#67E8F9',
    glowEye: true,
    weapon: 'bow',
    isDrowned: true,
  },
  drowned_trident: {
    skin: '#3F8385',
    hair: '#0F766E',
    shirt: '#0E7490',
    shirtHi: '#22D3EE',
    pants: '#164E63',
    eye: '#A5F3FC',
    glowEye: true,
    weapon: 'trident',
    isDrowned: true,
  },
  skeleton: {
    skin: '#E2E8F0',
    hair: '#CBD5E1',
    shirt: '#CBD5E1',
    shirtHi: '#F8FAFC',
    pants: '#94A3B8',
    eye: '#0F172A',
    weapon: 'bow',
    isSkeleton: true,
  },
  bogged: {
    skin: '#A3B88C',
    hair: '#4D7C0F',
    shirt: '#65804A',
    shirtHi: '#84CC16',
    pants: '#3F6212',
    eye: '#14532D',
    hat: 'bogged',
    weapon: 'bow',
    isSkeleton: true,
  },
  gold_skeleton: {
    skin: '#E2E8F0',
    hair: '#FACC15',
    shirt: '#EAB308',
    shirtHi: '#FEF08A',
    pants: '#CA8A04',
    eye: '#0F172A',
    armor: 'gold',
    weapon: 'bow',
    isSkeleton: true,
  },
  stray: {
    skin: '#CBD5E1',
    hair: '#334155',
    shirt: '#334155',
    shirtHi: '#64748B',
    pants: '#1E293B',
    eye: '#38BDF8',
    glowEye: true,
    hat: 'stray',
    weapon: 'bow',
    isSkeleton: true,
  },
  diamond_skeleton: {
    skin: '#E2E8F0',
    hair: '#38BDF8',
    shirt: '#0284C7',
    shirtHi: '#7DD3FC',
    pants: '#0369A1',
    eye: '#0F172A',
    armor: 'diamond',
    weapon: 'bow',
    isSkeleton: true,
  },
  pillager: {
    skin: '#94A3B8',
    hair: '#334155',
    shirt: '#451A03',
    shirtHi: '#78350F',
    pants: '#334155',
    eye: '#0F172A',
    weapon: 'crossbow',
    isIllager: true,
  },
  evoker: {
    skin: '#94A3B8',
    hair: '#1E293B',
    shirt: '#1E1B4B',
    shirtHi: '#FACC15',
    pants: '#0F172A',
    eye: '#10B981',
    hat: 'evoker',
    weapon: 'fang_wand',
    isIllager: true,
  },
  vindicator: {
    skin: '#94A3B8',
    hair: '#1E293B',
    shirt: '#0369A1',
    shirtHi: '#38BDF8',
    pants: '#334155',
    eye: '#EF4444',
    weapon: 'axe',
    isIllager: true,
  },
  witch: {
    skin: '#CBD5E1',
    hair: '#1E1B4B',
    shirt: '#581C87',
    shirtHi: '#9333EA',
    pants: '#3B0764',
    eye: '#22C55E',
    hat: 'witch',
    weapon: 'potion',
    isIllager: true,
  },
};

function drawChibiHumanoid(
  ctx: CanvasRenderingContext2D,
  kind: ChibiKind,
  time: number,
  state: ActorAnimState,
  attackProgress: number,
  angry: boolean,
  blink: boolean,
  star: number
) {
  const th = HUMANOID_THEMES[kind] ?? HUMANOID_THEMES.zombie!;
  const walkSwing = state === 'WALK' ? Math.sin(time * 10) * 0.55 : 0;

  if (kind === 'evoker') {
    ctx.save();
    ctx.translate(-9, -33);
    ctx.rotate(state === 'WALK' ? 0.35 + Math.sin(time * 10) * 0.12 : 0.14);
    drawVoxelBox(ctx, -10, 0, 12, 26, '#1E1B4B', undefined, '#0F172A', 3);
    ctx.restore();
  }

  // Legs
  ctx.save();
  ctx.translate(-4, -14);
  ctx.rotate(-walkSwing);
  drawVoxelBox(ctx, -4, 0, 9, 14, th.pants, undefined, '#0F172A', 2);
  ctx.restore();

  ctx.save();
  ctx.translate(4, -14);
  ctx.rotate(walkSwing);
  drawVoxelBox(ctx, -4, 0, 9, 14, th.pants, undefined, '#0F172A', 2);
  ctx.restore();

  // Back Arm
  ctx.save();
  ctx.translate(8, -32);
  ctx.rotate(th.isZombie ? -1.45 : -walkSwing * 0.7);
  drawVoxelBox(ctx, -3, 0, 8, 16, th.skin, undefined, '#0F172A', 2);
  ctx.restore();

  // Torso
  drawVoxelBox(ctx, -11, -35, 22, 22, th.shirt, th.shirtHi, '#0F172A', 4);

  if (th.isSkeleton) {
    ctx.fillStyle = '#475569';
    ctx.fillRect(-7, -31, 14, 2.5);
    ctx.fillRect(-7, -26, 14, 2.5);
    ctx.fillRect(-7, -21, 14, 2.5);
  } else if (th.armor) {
    const trim =
      th.armor === 'diamond'
        ? '#38BDF8'
        : th.armor === 'gold'
          ? '#FACC15'
          : th.armor === 'netherite'
            ? '#7C3AED'
            : '#E2E8F0';
    ctx.fillStyle = trim;
    ctx.fillRect(-10, -33, 20, 4);
    ctx.fillRect(-4, -22, 8, 5);
  } else if (kind === 'evoker') {
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(-4, -19, 8, 4);
  }

  // Head
  const headY = -68;
  drawVoxelBox(ctx, -17, headY, 34, 34, th.skin, undefined, '#0F172A', 6);

  // Armor helmets & hats
  if (th.isVillager) {
    drawVoxelBox(ctx, 1, headY + 19, 7, 10, '#C28568', undefined, '#0F172A', 2);
  } else if (th.armor) {
    const helm =
      th.armor === 'diamond'
        ? '#0EA5E9'
        : th.armor === 'gold'
          ? '#FACC15'
          : th.armor === 'netherite'
            ? '#27232B'
            : '#CBD5E1';
    const helmHi = th.armor === 'netherite' ? '#575361' : '#FFFFFF';
    drawVoxelBox(ctx, -18, headY - 3, 36, 12, helm, helmHi, '#0F172A', 4);
    ctx.fillRect(-3, headY + 8, 6, 8);
  } else if (th.hat === 'witch') {
    drawVoxelBox(ctx, -23, headY - 4, 46, 7, '#3B0764', th.shirtHi, '#0F172A', 3);
    drawVoxelBox(ctx, -12, headY - 22, 24, 19, '#6B21A8', th.shirtHi, '#0F172A', 3);
    drawVoxelBox(ctx, 2, headY + 19, 7, 9, '#94A3B8', undefined, '#0F172A', 2);
  } else if (th.hat === 'bogged') {
    drawVoxelBox(ctx, -17, headY - 2, 34, 10, '#3F6212', '#84CC16', '#0F172A', 3);
    drawVoxelBox(ctx, -12, headY - 9, 10, 7, '#DC2626', '#FCA5A5', '#0F172A', 2);
  } else if (th.hat === 'stray' || th.hat === 'evoker') {
    drawVoxelBox(ctx, -18, headY - 2, 36, 11, th.shirt, th.shirtHi, '#0F172A', 4);
  } else if (th.isIllager) {
    drawVoxelBox(ctx, 1, headY + 19, 7, 9, '#64748B', undefined, '#0F172A', 2);
  } else if (th.isDrowned) {
    ctx.fillStyle = '#14B8A6';
    ctx.fillRect(-15, headY + 2, 10, 8);
    ctx.fillRect(6, headY + 26, 8, 6);
  }

  drawChibiEyes(ctx, 3, headY + 18, th.eye, angry, blink, 7, Boolean(th.glowEye || star >= 7));

  // Front Weapon Arm
  let armRot = walkSwing * 0.7;
  if (th.isZombie && !th.weapon) {
    armRot = -1.45;
  } else if (state === 'WINDUP' || state === 'STRIKE') {
    if (th.weapon === 'bow' || th.weapon === 'crossbow') {
      armRot = attackProgress < 0.48 ? -1.45 : -1.45 - Math.sin((attackProgress - 0.48) * Math.PI * 2) * 0.35;
    } else {
      armRot =
        attackProgress < 0.38
          ? -2.5 * (attackProgress / 0.38)
          : attackProgress < 0.62
            ? -2.5 + 3.4 * ((attackProgress - 0.38) / 0.24)
            : 0.9 * (1 - (attackProgress - 0.62) / 0.38);
    }
  }

  ctx.save();
  ctx.translate(-5, -31);
  ctx.rotate(armRot);
  drawVoxelBox(ctx, -4, 0, 8, 16, th.skin, undefined, '#0F172A', 2);

  if (th.weapon === 'sword') {
    const bladeCol = kind === 'diamond_zombie' ? '#38BDF8' : '#E2E8F0';
    drawVoxelBox(ctx, -2, 13, 18, 5, '#F59E0B', undefined, '#0F172A', 1.5);
    drawVoxelBox(ctx, 4, 15, star >= 5 ? 28 : 24, star >= 5 ? 7 : 6, bladeCol, '#FFFFFF', '#0F172A', 2);
  } else if (th.weapon === 'axe') {
    drawVoxelBox(ctx, 1, 12, 5, 24, '#78350F', undefined, '#0F172A', 1.5);
    drawVoxelBox(ctx, 3, 25, 13, 11, kind === 'netherite_zombie' ? '#A855F7' : '#CBD5E1', '#FFFFFF', '#0F172A', 2);
  } else if (th.weapon === 'trident') {
    drawVoxelBox(ctx, 2, 10, 4, 30, '#2DD4BF', '#A5F3FC', '#0F172A', 1.5);
    ctx.fillStyle = '#67E8F9';
    ctx.fillRect(-3, 36, 14, 4);
    ctx.fillRect(-3, 40, 3, 8);
    ctx.fillRect(2.5, 40, 3, 10);
    ctx.fillRect(8, 40, 3, 8);
  } else if (th.weapon === 'bow' || th.weapon === 'crossbow') {
    const bowCol = th.weapon === 'crossbow' ? '#475569' : '#92400E';
    ctx.strokeStyle = bowCol;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(4, 18, 13, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(7, 6);
    ctx.lineTo(attackProgress < 0.45 && state !== 'WALK' ? 1 : 7, 18);
    ctx.lineTo(7, 30);
    ctx.stroke();
  } else if (th.weapon === 'fang_wand') {
    drawVoxelBox(ctx, 2, 8, 5, 28, '#7C2D12', undefined, '#0F172A', 2);
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.arc(4.5, 36, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (th.weapon === 'potion') {
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(4, 22, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.restore();
}

/* ==================== UNIQUE NON-HUMANOID CHIBI MONSTERS & ANIMALS ==================== */

function drawChibiSilverfish(ctx: CanvasRenderingContext2D, time: number, state: ActorAnimState) {
  const wiggle = state === 'WALK' ? Math.sin(time * 18) * 3 : 0;
  drawVoxelBox(ctx, -20, -13, 12, 11, '#64748B', '#94A3B8', '#0F172A', 3);
  drawVoxelBox(ctx, -10, -15 + wiggle * 0.3, 14, 13, '#94A3B8', '#CBD5E1', '#0F172A', 3);
  drawVoxelBox(ctx, 2, -17, 16, 15, '#CBD5E1', '#F1F5F9', '#0F172A', 4);
  // Spiky silver bristles
  ctx.fillStyle = '#475569';
  ctx.fillRect(-14, -20, 4, 6);
  ctx.fillRect(-4, -22, 4, 6);
  ctx.fillRect(6, -23, 4, 6);
  // Red glowing eyes
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(10, -12, 4, 4);
}

function drawChibiSlime(ctx: CanvasRenderingContext2D, kind: ChibiKind, angry: boolean) {
  const big = kind === 'slime_giant';
  const small = kind === 'slime_small';
  const r = big ? 28 : small ? 13 : 19;
  // Outer translucent green jelly cube
  ctx.fillStyle = 'rgba(74, 222, 128, 0.78)';
  ctx.strokeStyle = '#14532D';
  ctx.lineWidth = small ? 1.8 : 2.5;
  roundRect(ctx, -r, -r * 2, r * 2, r * 2, small ? 4 : 6);
  ctx.fill();
  ctx.stroke();

  // Inner solid slime core
  const ir = Math.round(r * 0.62);
  drawVoxelBox(ctx, -ir, -r - ir, ir * 2, ir * 2, '#16A34A', '#4ADE80', '#0F172A', small ? 2 : 4);

  // Cute blocky Slime face
  ctx.fillStyle = '#052E16';
  const es = small ? 3 : 5;
  const ex = small ? 5 : 8;
  ctx.fillRect(-ex, -r - (small ? 4 : 6), es, es);
  ctx.fillRect(ex - es + 2, -r - (small ? 4 : 6), es, es);
  ctx.fillRect(-2, -r + 2, small ? 4 : 6, angry ? (small ? 3 : 5) : 3);
}

function drawChibiEnderman(
  ctx: CanvasRenderingContext2D,
  kind: ChibiKind,
  time: number,
  state: ActorAnimState,
  attackProgress: number
) {
  const walkSwing = state === 'WALK' ? Math.sin(time * 9) * 0.5 : 0;
  for (const [lx, sgn] of [
    [-6, -1],
    [6, 1],
  ] as const) {
    ctx.save();
    ctx.translate(lx, -28);
    ctx.rotate(walkSwing * sgn);
    drawVoxelBox(ctx, -3, 0, 6, 28, '#0F172A', '#1E293B', '#020617', 2);
    ctx.restore();
  }
  drawVoxelBox(ctx, -10, -58, 20, 32, '#0F172A', '#1E293B', '#020617', 4);
  drawVoxelBox(ctx, -14, -88, 28, 28, '#0F172A', '#312E81', '#020617', 5);
  // Glowing purple Enderman eyes
  ctx.fillStyle = '#D946EF';
  ctx.fillRect(-8, -76, 8, 4);
  ctx.fillRect(5, -76, 8, 4);
  ctx.fillStyle = '#FAF5FF';
  ctx.fillRect(-5, -76, 3, 4);
  ctx.fillRect(7, -76, 3, 4);

  // Arms (+ Held Block if enderman_block!)
  const armRot =
    kind === 'enderman_block'
      ? -1.6 + (state === 'STRIKE' ? Math.sin(attackProgress * Math.PI) * 0.8 : 0)
      : walkSwing * 0.6;
  ctx.save();
  ctx.translate(4, -52);
  ctx.rotate(armRot);
  drawVoxelBox(ctx, -3, 0, 6, 26, '#0F172A', '#1E293B', '#020617', 2);
  if (kind === 'enderman_block') {
    // Ice/Grass block held!
    drawVoxelBox(ctx, -6, 20, 22, 22, '#38BDF8', '#E0F2FE', '#0F172A', 3);
  }
  ctx.restore();
}

function drawChibiVex(
  ctx: CanvasRenderingContext2D,
  kind: ChibiKind,
  time: number,
  state: ActorAnimState,
  attackProgress: number
) {
  const iron = kind === 'iron_vex';
  const wingFlap = Math.sin(time * 28) * 0.4;
  ctx.save();
  ctx.translate(-8, -28);
  ctx.rotate(wingFlap - 0.3);
  ctx.fillStyle = iron ? 'rgba(203, 213, 225, 0.85)' : 'rgba(186, 230, 253, 0.85)';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  roundRect(ctx, -12, -16, 12, 18, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  drawVoxelBox(ctx, -10, -34, 20, 22, iron ? '#64748B' : '#7DD3FC', '#E0F2FE', '#0F172A', 4);
  drawVoxelBox(ctx, -13, -58, 26, 24, iron ? '#94A3B8' : '#BAE6FD', '#FFFFFF', '#0F172A', 5);
  if (iron) {
    drawVoxelBox(ctx, -14, -60, 28, 8, '#334155', '#CBD5E1', '#0F172A', 3);
  }
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(-5, -48, 5, 4);
  ctx.fillRect(4, -48, 5, 4);

  // Vex Sword
  const rot = state === 'STRIKE' ? attackProgress * 1.4 - 0.8 : -0.4;
  ctx.save();
  ctx.translate(6, -24);
  ctx.rotate(rot);
  drawVoxelBox(ctx, 0, -2, 20, 5, iron ? '#E2E8F0' : '#38BDF8', '#FFFFFF', '#0F172A', 1.5);
  ctx.restore();
}

function drawChibiPhantom(ctx: CanvasRenderingContext2D, time: number) {
  const flap = Math.sin(time * 18) * 10;
  // Manta wings
  ctx.fillStyle = '#1E3A8A';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-24, -18 + flap);
  ctx.lineTo(18, -22);
  ctx.lineTo(24, -10);
  ctx.lineTo(-20, -4 - flap * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawVoxelBox(ctx, -12, -26, 28, 16, '#334155', '#60A5FA', '#0F172A', 4);
  // Glowing neon green eyes
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(6, -21, 5, 5);
  ctx.fillRect(13, -21, 5, 5);
}

function drawChibiCreaking(
  ctx: CanvasRenderingContext2D,
  time: number,
  state: ActorAnimState,
  attackProgress: number
) {
  const walkSwing = state === 'WALK' ? Math.sin(time * 7) * 0.45 : 0;
  for (const [lx, sgn] of [
    [-9, -1],
    [9, 1],
  ] as const) {
    ctx.save();
    ctx.translate(lx, -20);
    ctx.rotate(walkSwing * sgn);
    drawVoxelBox(ctx, -5, 0, 10, 20, '#3E2723', '#5D4037', '#0F172A', 2);
    ctx.restore();
  }
  drawVoxelBox(ctx, -16, -54, 32, 34, '#4A3222', '#6B4423', '#0F172A', 5);
  // Glowing orange Creaking heart!
  ctx.fillStyle = '#F97316';
  ctx.fillRect(-5, -42, 10, 10);
  drawVoxelBox(ctx, -14, -84, 28, 30, '#3E2723', '#5D4037', '#0F172A', 5);
  // Asymmetric glowing amber eyes
  ctx.fillStyle = '#FB923C';
  ctx.fillRect(-6, -74, 5, 5);
  ctx.fillRect(6, -70, 5, 5);
  ctx.fillRect(1, -64, 4, 4);

  const armRot = state === 'STRIKE' ? -2.2 + attackProgress * 2.8 : walkSwing * 0.5;
  ctx.save();
  ctx.translate(2, -48);
  ctx.rotate(armRot);
  drawVoxelBox(ctx, -4, 0, 9, 30, '#5D4037', '#78350F', '#0F172A', 3);
  ctx.restore();
}

function drawChibiRavager(
  ctx: CanvasRenderingContext2D,
  time: number,
  state: ActorAnimState,
  attackProgress: number
) {
  const walkSwing = state === 'WALK' ? Math.sin(time * 8) * 0.5 : 0;
  for (const [lx, sgn] of [
    [-16, -1],
    [-6, 1],
    [10, 1],
    [18, -1],
  ] as const) {
    ctx.save();
    ctx.translate(lx, -16);
    ctx.rotate(walkSwing * sgn);
    drawVoxelBox(ctx, -5, 0, 10, 16, '#475569', '#64748B', '#0F172A', 2);
    ctx.restore();
  }
  drawVoxelBox(ctx, -22, -46, 46, 30, '#334155', '#64748B', '#0F172A', 6);
  // Huge armored head + tusks
  ctx.save();
  if (state === 'STRIKE') {
    ctx.translate(Math.sin(attackProgress * Math.PI) * 10, 0);
  }
  drawVoxelBox(ctx, 10, -54, 28, 30, '#64748B', '#94A3B8', '#0F172A', 5);
  // Curved horns
  drawVoxelBox(ctx, 18, -64, 16, 8, '#FEF3C7', '#FFFFFF', '#0F172A', 2);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(24, -44, 5, 5);
  ctx.fillRect(31, -44, 5, 5);
  ctx.restore();
}

function drawChibiGuardian(
  ctx: CanvasRenderingContext2D,
  kind: ChibiKind,
  time: number,
  state: ActorAnimState
) {
  const elder = kind === 'elder_guardian';
  const body = elder ? '#E2E8F0' : '#0D9488';
  const hi = elder ? '#C084FC' : '#2DD4BF';
  const r = elder ? 24 : 18;

  // Tail fin flapping behind
  const wag = Math.sin(time * 12) * 5;
  drawVoxelBox(ctx, -r - 18, -26 + wag * 0.5, 18, 12, body, hi, '#0F172A', 3);

  // Spikes sticking out!
  ctx.fillStyle = elder ? '#A855F7' : '#F97316';
  for (const [sx, sy] of [
    [-r - 4, -r * 1.4],
    [0, -r * 2 - 8],
    [r - 4, -r * 1.4],
  ]) {
    ctx.fillRect(sx - 3, sy - 4, 6, 10);
  }

  drawVoxelBox(ctx, -r, -r * 2, r * 2, r * 2, body, hi, '#0F172A', 5);

  // Big Cyclops Laser Eye!
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-3, -r - 6, 14, 12);
  ctx.fillStyle = state === 'STRIKE' ? '#EF4444' : elder ? '#9333EA' : '#F97316';
  ctx.fillRect(1, -r - 3, 7, 7);
}


function drawChibiCreeper(
  ctx: CanvasRenderingContext2D,
  kind: ChibiKind,
  time: number,
  state: ActorAnimState,
  attackProgress: number
) {
  const swell = state === 'WINDUP' || state === 'STRIKE' ? 1 + attackProgress * 0.36 : 1;
  ctx.save();
  ctx.scale(swell, 1 + (swell - 1) * 0.5);

  const legSwing = state === 'WALK' ? Math.sin(time * 11) * 0.55 : 0;
  for (const [lx, sgn] of [
    [-9, -1],
    [9, 1],
  ] as const) {
    ctx.save();
    ctx.translate(lx, -12);
    ctx.rotate(legSwing * sgn);
    drawVoxelBox(ctx, -5, 0, 10, 12, '#16A34A', '#4ADE80', '#0F172A', 2);
    ctx.restore();
  }

  const flashWhite = state === 'WINDUP' && Math.sin(time * 36) > 0;
  const bodyColor = flashWhite ? '#FFFFFF' : '#22C55E';
  drawVoxelBox(ctx, -11, -35, 22, 24, bodyColor, '#86EFAC', '#0F172A', 3);
  drawVoxelBox(ctx, -16, -66, 32, 32, bodyColor, '#86EFAC', '#0F172A', 5);

  ctx.fillStyle = '#052E16';
  ctx.fillRect(-7, -56, 6, 6);
  ctx.fillRect(5, -56, 6, 6);
  ctx.fillRect(-2, -50, 8, 7);
  ctx.fillRect(-5, -46, 4, 8);
  ctx.fillRect(5, -46, 4, 8);

  // Charged Creeper crackle shell!
  if (kind === 'charged_creeper') {
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.65 + Math.sin(time * 16) * 0.3})`;
    ctx.lineWidth = 3;
    roundRect(ctx, -20, -70, 40, 62, 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawChibiSpider(
  ctx: CanvasRenderingContext2D,
  kind: ChibiKind,
  time: number,
  state: ActorAnimState,
  angry: boolean
) {
  const wiggle = state === 'WALK' ? Math.sin(time * 18) * 4 : 0;
  const isCave = kind === 'cave_spider';
  const body = isCave ? '#0F766E' : '#1E293B';
  const head = isCave ? '#134E4A' : '#0F172A';

  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 3.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 8, -12);
    ctx.lineTo(i * 14 + wiggle * (i % 2 === 0 ? 1 : -1), -2);
    ctx.stroke();
  }
  drawVoxelBox(ctx, -18, -26, 20, 16, body, '#334155', '#0F172A', 4);
  drawVoxelBox(ctx, 0, -28, 20, 18, head, '#334155', '#0F172A', 4);
  ctx.fillStyle = angry ? '#F87171' : '#EF4444';
  ctx.fillRect(7, -23, 4, 4);
  ctx.fillRect(13, -23, 4, 4);
  ctx.fillRect(9, -17, 3, 3);
  ctx.fillRect(14, -17, 3, 3);
}
