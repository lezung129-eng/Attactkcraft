import { StageDefinition } from '../types/game';

interface BackdropDrawOptions {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  t: number;
  stage: StageDefinition;
  reducedMotion: boolean;
}

function drawVoxelBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  topBevel?: string,
  outline = '#0F172A',
  lineWidth = 2
) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (topBevel) {
    ctx.fillStyle = topBevel;
    ctx.fillRect(x, y, w, Math.max(3, Math.min(8, h * 0.25)));
  }
  ctx.strokeStyle = outline;
  ctx.lineWidth = lineWidth;
  ctx.strokeRect(x, y, w, h);
}

/** Deterministic pseudo-random helper for stable scenery & particle seeds */
function hash(i: number, seed = 1): number {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function drawSkySunOrMoon(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  isNight: boolean,
  color: string,
  rim: string,
  raysColor: string
) {
  const sx = w * 0.78;
  const sy = h * 0.14;
  const size = Math.min(54, Math.max(38, h * 0.09));

  // Soft pulsing glow halo
  const pulse = 1 + Math.sin(t * 1.1) * 0.08;
  const grad = ctx.createRadialGradient(
    sx + size / 2,
    sy + size / 2,
    size * 0.2,
    sx + size / 2,
    sy + size / 2,
    size * 3.1 * pulse
  );
  grad.addColorStop(0, raysColor);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(sx - size * 3, sy - size * 3, size * 7, size * 7);

  ctx.fillStyle = color;
  ctx.fillRect(sx, sy, size, size);
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(sx, sy, size, size);

  if (isNight) {
    // Crater details on moon
    ctx.fillStyle = 'rgba(100,116,139,0.4)';
    ctx.fillRect(sx + size * 0.18, sy + size * 0.22, size * 0.22, size * 0.22);
    ctx.fillRect(sx + size * 0.56, sy + size * 0.54, size * 0.2, size * 0.2);
  }
}

function drawDriftingClouds(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  color: string,
  shadow: string,
  count = 6,
  speedMult = 1
) {
  for (let i = 0; i < count; i++) {
    const cw = 82 + hash(i, 2) * 74;
    const ch = 16 + hash(i, 3) * 10;
    const speed = (10 + hash(i, 4) * 12) * speedMult;
    const cx = ((hash(i, 5) * (w + 260) + t * speed) % (w + 280)) - 140;
    const cy = h * (0.09 + hash(i, 6) * 0.24);

    ctx.fillStyle = shadow;
    ctx.fillRect(cx + 4, cy + 5, cw, ch);
    ctx.fillRect(cx + cw * 0.22 + 4, cy - ch * 0.55 + 5, cw * 0.54, ch * 0.72);

    ctx.fillStyle = color;
    ctx.fillRect(cx, cy, cw, ch);
    ctx.fillRect(cx + cw * 0.22, cy - ch * 0.55, cw * 0.54, ch * 0.72);
  }
}

function drawVoxelTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale: number,
  trunkCol: string,
  leafCol: string,
  leafTopCol: string,
  style: 'oak' | 'pine' | 'willow' | 'mushroom' | 'cactus' | 'crystal' | 'coral' = 'oak',
  sway = 0
) {
  const s = scale;
  if (style === 'cactus') {
    drawVoxelBlock(ctx, x - 9 * s, baseY - 68 * s, 18 * s, 68 * s, '#15803D', '#22C55E');
    drawVoxelBlock(ctx, x - 21 * s, baseY - 50 * s, 12 * s, 12 * s, '#15803D');
    drawVoxelBlock(ctx, x - 21 * s, baseY - 64 * s, 10 * s, 14 * s, '#16A34A', '#4ADE80');
    drawVoxelBlock(ctx, x + 9 * s, baseY - 40 * s, 12 * s, 12 * s, '#15803D');
    drawVoxelBlock(ctx, x + 11 * s, baseY - 54 * s, 10 * s, 14 * s, '#16A34A', '#4ADE80');
    return;
  }
  if (style === 'mushroom') {
    drawVoxelBlock(ctx, x - 8 * s, baseY - 58 * s, 16 * s, 58 * s, '#E2E8F0', '#F8FAFC');
    drawVoxelBlock(ctx, x - 34 * s + sway, baseY - 92 * s, 68 * s, 36 * s, leafCol, leafTopCol);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x - 22 * s + sway, baseY - 82 * s, 12 * s, 10 * s);
    ctx.fillRect(x + 8 * s + sway, baseY - 74 * s, 10 * s, 10 * s);
    ctx.fillRect(x - 4 * s + sway, baseY - 68 * s, 8 * s, 7 * s);
    return;
  }
  if (style === 'crystal') {
    drawVoxelBlock(ctx, x - 14 * s, baseY - 74 * s, 28 * s, 74 * s, leafCol, leafTopCol);
    drawVoxelBlock(ctx, x - 24 * s, baseY - 44 * s, 14 * s, 44 * s, trunkCol, leafTopCol);
    drawVoxelBlock(ctx, x + 12 * s, baseY - 52 * s, 14 * s, 52 * s, trunkCol, leafTopCol);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(x - 9 * s, baseY - 66 * s, 5 * s, 44 * s);
    return;
  }
  if (style === 'coral') {
    drawVoxelBlock(ctx, x - 8 * s, baseY - 54 * s, 16 * s, 54 * s, leafCol, leafTopCol);
    drawVoxelBlock(ctx, x - 22 * s + sway, baseY - 40 * s, 14 * s, 24 * s, leafCol, leafTopCol);
    drawVoxelBlock(ctx, x + 8 * s - sway, baseY - 46 * s, 14 * s, 28 * s, leafCol, leafTopCol);
    return;
  }
  if (style === 'pine') {
    drawVoxelBlock(ctx, x - 8 * s, baseY - 38 * s, 16 * s, 38 * s, trunkCol);
    drawVoxelBlock(ctx, x - 34 * s + sway * 0.4, baseY - 60 * s, 68 * s, 24 * s, leafCol, leafTopCol);
    drawVoxelBlock(ctx, x - 26 * s + sway * 0.7, baseY - 82 * s, 52 * s, 24 * s, leafCol, leafTopCol);
    drawVoxelBlock(ctx, x - 16 * s + sway, baseY - 102 * s, 32 * s, 22 * s, leafCol, leafTopCol);
    return;
  }
  // Oak or Willow
  drawVoxelBlock(ctx, x - 9 * s, baseY - 58 * s, 18 * s, 58 * s, trunkCol);
  drawVoxelBlock(ctx, x - 32 * s + sway, baseY - 94 * s, 64 * s, 40 * s, leafCol, leafTopCol);
  drawVoxelBlock(ctx, x - 20 * s + sway * 1.1, baseY - 110 * s, 40 * s, 20 * s, leafCol, leafTopCol);
  if (style === 'willow') {
    ctx.fillStyle = leafCol;
    for (const vx of [-28, -16, 12, 24]) {
      const vineH = (26 + Math.abs(vx) * 0.5) * s;
      ctx.fillRect(x + vx * s + sway * 1.4, baseY - 54 * s, 6 * s, vineH);
    }
  }
}

function drawGroundPlateau(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  platTop: number,
  stage: StageDefinition
) {
  // Full-width rich voxel cliff foundation so 5 center heroes feel grounded like a cover diorama
  ctx.fillStyle = stage.groundDirt;
  ctx.fillRect(0, platTop + 22, w, h - platTop);

  // Subtle dirt/stone voxel brick mosaic
  const tile = 36;
  for (let row = 0; row < Math.ceil((h - platTop) / tile) + 1; row++) {
    for (let col = 0; col < Math.ceil(w / tile) + 1; col++) {
      const r = hash(row * 31 + col, 9);
      const bx = col * tile + (row % 2 === 0 ? 0 : tile * 0.5);
      const by = platTop + 24 + row * tile;
      if (r < 0.35) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
        ctx.fillRect(bx, by, tile - 4, tile - 4);
      } else if (r > 0.78) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.fillRect(bx, by, tile - 6, tile - 6);
      }
    }
  }

  // Deep shadow gradient near bottom for crisp dock/button legibility
  const botGrad = ctx.createLinearGradient(0, platTop + 20, 0, h);
  botGrad.addColorStop(0, 'rgba(15,23,42,0.08)');
  botGrad.addColorStop(1, 'rgba(15,23,42,0.58)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, platTop + 20, w, h - platTop);

  // Top grass/biome slab spanning full viewport
  ctx.fillStyle = stage.groundTop;
  ctx.fillRect(0, platTop, w, 24);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(0, platTop, w, 7);

  // Stepping stone / path strip right beneath the 5 heroes
  const pathX = w * 0.16;
  const pathW = w * 0.68;
  ctx.fillStyle = stage.pathColor;
  ctx.fillRect(pathX, platTop + 2, pathW, 13);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(pathX, platTop + 2, pathW, 4);

  // Dark voxel line framing the edge
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, platTop - 2, w, 2.5);
  ctx.fillRect(0, platTop + 22, w, 2.5);

  // Overhanging turf tufts
  for (let gx = 8; gx < w; gx += 30) {
    const drop = 5 + Math.floor(hash(gx, 14) * 9);
    ctx.fillStyle = stage.groundTop;
    ctx.fillRect(gx, platTop + 22, 16, drop);
    ctx.fillStyle = 'rgba(15,23,42,0.35)';
    ctx.fillRect(gx, platTop + 22 + drop, 16, 2);
  }
}

export function drawLobbyBiomeBackdrop({
  ctx,
  w,
  h,
  t: rawTime,
  stage,
  reducedMotion,
}: BackdropDrawOptions): { platTop: number } {
  const t = reducedMotion ? rawTime * 0.12 : rawTime;
  const biome = stage.biome;
  const platTop = h * 0.69;

  // 1. Sky Gradient
  const sky = ctx.createLinearGradient(0, 0, 0, platTop + 24);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // 2. Per-Biome Dynamic Atmosphere & Landmark Architecture (NO floating islands!)
  if (biome === 'PLAINS') {
    drawSkySunOrMoon(ctx, w, h, t, false, '#FEF08A', '#F59E0B', 'rgba(254, 240, 138, 0.36)');
    drawDriftingClouds(ctx, w, h, t, 'rgba(255,255,255,0.9)', 'rgba(148,163,184,0.22)', 6, 1);

    // Distant rolling voxel hills
    ctx.fillStyle = '#3B82C4';
    ctx.fillRect(0, platTop - 135, w * 0.28, 140);
    ctx.fillRect(w * 0.04, platTop - 175, w * 0.18, 42);
    ctx.fillRect(w * 0.72, platTop - 150, w * 0.3, 155);
    ctx.fillRect(w * 0.78, platTop - 188, w * 0.19, 40);

    // Cozy village house silhouette left + windmill right
    const hx = w * 0.12;
    drawVoxelBlock(ctx, hx, platTop - 68, 72, 48, '#D6B07B', '#E5C67E');
    drawVoxelBlock(ctx, hx - 10, platTop - 88, 92, 24, '#78350F', '#92400E');
    drawVoxelBlock(ctx, hx + 26, platTop - 46, 20, 26, '#451A03');
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(hx + 8, platTop - 52, 12, 12);
    ctx.fillRect(hx + 52, platTop - 52, 12, 12);

    // Rotating wooden windmill on far right ridge
    const wx = w * 0.87;
    const wy = platTop - 110;
    drawVoxelBlock(ctx, wx - 16, wy, 32, 96, '#94A3B8', '#CBD5E1');
    ctx.save();
    ctx.translate(wx, wy + 16);
    ctx.rotate(t * 0.65);
    for (let k = 0; k < 4; k++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(-5, -52, 10, 44);
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2;
      ctx.strokeRect(-5, -52, 10, 44);
    }
    ctx.fillStyle = '#78350F';
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();

    // Foreground meadow hills
    ctx.fillStyle = '#4CA635';
    ctx.fillRect(0, platTop - 40, w, 46);
    drawVoxelTree(ctx, w * 0.05, platTop, 1.05, '#78350F', '#22C55E', '#4ADE80', 'oak', Math.sin(t * 1.1) * 2);
    drawVoxelTree(ctx, w * 0.94, platTop, 0.95, '#78350F', '#16A34A', '#4ADE80', 'oak', Math.cos(t * 1.1) * 2);
  } else if (biome === 'CAVE') {
    // Deep cavern background wall
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, platTop - 190, w, 200);
    // Glowing diamond & gold ore veins
    for (let i = 0; i < 16; i++) {
      const ox = hash(i, 21) * w;
      const oy = h * 0.2 + hash(i, 22) * (platTop - h * 0.25);
      const pulse = 0.45 + 0.55 * Math.sin(t * 2.2 + i);
      ctx.fillStyle = i % 3 === 0 ? `rgba(34,211,238,${pulse})` : i % 3 === 1 ? `rgba(250,204,21,${pulse * 0.85})` : `rgba(52,211,153,${pulse * 0.7})`;
      ctx.fillRect(ox, oy, 10, 10);
      ctx.fillRect(ox + 8, oy + 7, 7, 7);
    }
    // Stalactites from ceiling
    for (let i = 0; i < 15; i++) {
      const sx = i * (w / 13) - 10;
      const sh = 38 + hash(i, 23) * 85;
      drawVoxelBlock(ctx, sx, 0, w / 12 + 4, sh * 0.55, '#0F172A', undefined, '#1E293B', 1);
      drawVoxelBlock(ctx, sx + 12, sh * 0.52, 26, sh * 0.55, '#1E293B', undefined, '#0F172A', 1.5);
    }
    // Mine shafts pillars & flickering torches
    for (const px of [w * 0.14, w * 0.86]) {
      drawVoxelBlock(ctx, px - 10, platTop - 135, 20, 135, '#78350F', '#92400E');
      const glow = 0.22 + 0.1 * Math.sin(t * 6 + px);
      const tg = ctx.createRadialGradient(px, platTop - 92, 4, px, platTop - 92, 95);
      tg.addColorStop(0, `rgba(251, 191, 36, ${glow})`);
      tg.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = tg;
      ctx.fillRect(px - 100, platTop - 190, 200, 200);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(px - 5, platTop - 98, 10, 10);
    }
  } else if (biome === 'SWAMP') {
    drawSkySunOrMoon(ctx, w, h, t, true, '#E2E8F0', '#94A3B8', 'rgba(203, 213, 225, 0.22)');
    drawDriftingClouds(ctx, w, h, t, 'rgba(148,163,184,0.22)', 'rgba(15,23,42,0.18)', 5, 0.6);

    // Murky distant bog water band
    ctx.fillStyle = '#134E4A';
    ctx.fillRect(0, platTop - 52, w, 58);
    // Mist layer rolling gently
    ctx.fillStyle = 'rgba(167, 243, 208, 0.12)';
    const mx = Math.sin(t * 0.4) * 40;
    ctx.fillRect(-50 + mx, platTop - 36, w + 100, 28);

    // Witch hut silhouette on stilts
    const wx = w * 0.78;
    drawVoxelBlock(ctx, wx + 8, platTop - 42, 10, 42, '#3F2E21');
    drawVoxelBlock(ctx, wx + 58, platTop - 42, 10, 42, '#3F2E21');
    drawVoxelBlock(ctx, wx, platTop - 86, 76, 46, '#57534E', '#78716C');
    drawVoxelBlock(ctx, wx - 12, platTop - 106, 100, 22, '#365314', '#4D7C0F');
    ctx.fillStyle = '#84CC16';
    ctx.fillRect(wx + 28, platTop - 70, 16, 14);

    drawVoxelTree(ctx, w * 0.08, platTop, 1.1, '#3B2F26', '#3F6212', '#65A30D', 'willow', Math.sin(t * 0.9) * 3);
    drawVoxelTree(ctx, w * 0.93, platTop, 0.9, '#3B2F26', '#365314', '#4D7C0F', 'willow', Math.cos(t * 0.8) * 3);
  } else if (biome === 'MUSHROOM') {
    drawSkySunOrMoon(ctx, w, h, t, true, '#F5D0FE', '#C084FC', 'rgba(232, 121, 249, 0.28)');
    drawDriftingClouds(ctx, w, h, t, 'rgba(232,121,249,0.22)', 'rgba(76,29,149,0.28)', 6, 0.75);

    ctx.fillStyle = '#581C87';
    ctx.fillRect(0, platTop - 110, w * 0.34, 114);
    ctx.fillRect(w * 0.66, platTop - 128, w * 0.36, 132);
    ctx.fillStyle = '#7E22CE';
    ctx.fillRect(0, platTop - 44, w, 48);

    drawVoxelTree(ctx, w * 0.1, platTop, 1.25, '#E2E8F0', '#DC2626', '#F87171', 'mushroom', Math.sin(t * 0.9) * 1.5);
    drawVoxelTree(ctx, w * 0.22, platTop - 12, 0.72, '#E2E8F0', '#92400E', '#B45309', 'mushroom');
    drawVoxelTree(ctx, w * 0.89, platTop, 1.15, '#E2E8F0', '#DC2626', '#EF4444', 'mushroom', Math.cos(t * 0.9) * 1.5);
  } else if (biome === 'FOREST') {
    // Diagonal sunbeams through forest canopy
    ctx.fillStyle = 'rgba(254, 249, 195, 0.12)';
    for (let i = 0; i < 4; i++) {
      const rx = w * (0.1 + i * 0.25) + Math.sin(t * 0.5 + i) * 14;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 85, 0);
      ctx.lineTo(rx - 40, platTop);
      ctx.lineTo(rx - 135, platTop);
      ctx.closePath();
      ctx.fill();
    }
    // Deep forest layered canopy ridges
    ctx.fillStyle = '#14532D';
    ctx.fillRect(0, platTop - 140, w, 146);
    ctx.fillStyle = '#166534';
    for (let i = 0; i < 8; i++) {
      const tx = i * (w / 7);
      const th = 75 + hash(i, 41) * 65;
      ctx.fillRect(tx - 30, platTop - th, 92, th);
    }
    drawVoxelTree(ctx, w * 0.06, platTop, 1.22, '#5C3A21', '#15803D', '#4ADE80', 'oak', Math.sin(t * 1.1) * 2.5);
    drawVoxelTree(ctx, w * 0.17, platTop - 6, 0.85, '#78350F', '#16A34A', '#86EFAC', 'pine', Math.cos(t * 1.2) * 2);
    drawVoxelTree(ctx, w * 0.92, platTop, 1.18, '#5C3A21', '#15803D', '#4ADE80', 'oak', Math.cos(t * 1.0) * 2.5);
  } else if (biome === 'DESERT') {
    drawSkySunOrMoon(ctx, w, h, t, false, '#FEF08A', '#F97316', 'rgba(253, 224, 71, 0.42)');
    drawDriftingClouds(ctx, w, h, t, 'rgba(255,247,237,0.5)', 'rgba(217,119,6,0.16)', 4, 1.3);

    // Classic Minecraft sandstone step pyramids
    ctx.fillStyle = '#D97706';
    ctx.fillRect(w * 0.06, platTop - 88, 172, 90);
    ctx.fillRect(w * 0.095, platTop - 128, 120, 42);
    ctx.fillRect(w * 0.13, platTop - 160, 68, 34);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(w * 0.72, platTop - 102, 180, 104);
    ctx.fillRect(w * 0.76, platTop - 144, 120, 44);
    ctx.fillRect(w * 0.8, platTop - 174, 62, 32);

    // Soft dunes
    ctx.fillStyle = '#EAB308';
    ctx.globalAlpha = 0.45;
    ctx.fillRect(0, platTop - 32, w, 36);
    ctx.globalAlpha = 1;

    drawVoxelTree(ctx, w * 0.08, platTop, 1.0, '#15803D', '#15803D', '#22C55E', 'cactus');
    drawVoxelTree(ctx, w * 0.91, platTop, 1.15, '#15803D', '#15803D', '#22C55E', 'cactus');
  } else if (biome === 'BADLANDS') {
    drawSkySunOrMoon(ctx, w, h, t, false, '#FDBA74', '#EA580C', 'rgba(251, 146, 60, 0.35)');
    drawDriftingClouds(ctx, w, h, t, 'rgba(254,215,170,0.45)', 'rgba(154,52,18,0.2)', 5, 1.15);

    // Layered terracotta canyons
    const bands = ['#9A3412', '#C2410C', '#EA580C', '#FACC15', '#7C2D12'];
    for (const mesa of [
      { x: -10, mw: w * 0.28, mh: 170 },
      { x: w * 0.74, mw: w * 0.28, mh: 190 },
    ]) {
      ctx.fillStyle = '#9A3412';
      ctx.fillRect(mesa.x, platTop - mesa.mh, mesa.mw, mesa.mh + 10);
      bands.forEach((col, bi) => {
        ctx.fillStyle = col;
        ctx.fillRect(mesa.x, platTop - mesa.mh + bi * 26 + 18, mesa.mw, 14);
      });
    }
    drawVoxelTree(ctx, w * 0.07, platTop, 0.95, '#15803D', '#15803D', '#4ADE80', 'cactus');
    drawVoxelTree(ctx, w * 0.93, platTop, 0.9, '#15803D', '#15803D', '#4ADE80', 'cactus');
  } else if (biome === 'SNOW') {
    drawSkySunOrMoon(ctx, w, h, t, false, '#F8FAFC', '#BAE6FD', 'rgba(224, 242, 254, 0.45)');
    drawDriftingClouds(ctx, w, h, t, 'rgba(255,255,255,0.85)', 'rgba(125,211,252,0.28)', 6, 0.9);

    // Snowy alpine peaks
    for (const pk of [
      { x: -20, mw: w * 0.3, mh: h * 0.36 },
      { x: w * 0.32, mw: w * 0.36, mh: h * 0.28 },
      { x: w * 0.7, mw: w * 0.34, mh: h * 0.39 },
    ]) {
      ctx.fillStyle = '#64748B';
      ctx.fillRect(pk.x, platTop - pk.mh, pk.mw, pk.mh + 10);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(pk.x, platTop - pk.mh, pk.mw, pk.mh * 0.42);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(pk.x + pk.mw * 0.2, platTop - pk.mh - 18, pk.mw * 0.6, 26);
    }
    drawVoxelTree(ctx, w * 0.07, platTop, 1.15, '#5C3A21', '#1E3A5F', '#F8FAFC', 'pine', Math.sin(t * 1.3) * 2);
    drawVoxelTree(ctx, w * 0.92, platTop, 1.05, '#5C3A21', '#1E3A5F', '#F8FAFC', 'pine', Math.cos(t * 1.2) * 2);
  } else if (biome === 'ICE_CAVE') {
    // Glacial ceiling arches & hanging icicles
    ctx.fillStyle = '#075985';
    for (let i = 0; i < 14; i++) {
      const sx = i * (w / 12) - 8;
      const sh = 42 + hash(i, 61) * 76;
      ctx.fillRect(sx, 0, w / 11 + 6, sh * 0.55);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(sx + 10, sh * 0.52, 18, sh * 0.5);
      ctx.fillStyle = '#075985';
    }
    // Translucent frozen walls
    ctx.fillStyle = 'rgba(14, 165, 233, 0.35)';
    ctx.fillRect(0, platTop - 160, w * 0.24, 165);
    ctx.fillRect(w * 0.76, platTop - 175, w * 0.26, 180);

    drawVoxelTree(ctx, w * 0.09, platTop, 1.2, '#0284C7', '#38BDF8', '#E0F2FE', 'crystal');
    drawVoxelTree(ctx, w * 0.91, platTop, 1.1, '#0284C7', '#7DD3FC', '#FFFFFF', 'crystal');
  } else if (biome === 'OCEAN') {
    // Shimmering underwater sun caustics rays
    for (let i = 0; i < 6; i++) {
      const rx = w * (0.06 + i * 0.17) + Math.sin(t * 0.8 + i) * 18;
      ctx.fillStyle = 'rgba(153, 246, 228, 0.14)';
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 68, 0);
      ctx.lineTo(rx - 30, platTop + 20);
      ctx.lineTo(rx - 95, platTop + 20);
      ctx.closePath();
      ctx.fill();
    }
    // Sunken Prismarine Ocean Monument silhouette
    const tx = w * 0.5 - 110;
    ctx.fillStyle = 'rgba(15, 118, 110, 0.55)';
    ctx.fillRect(tx, platTop - 118, 220, 120);
    ctx.fillRect(tx + 36, platTop - 154, 148, 38);
    ctx.fillRect(tx + 82, platTop - 180, 56, 28);
    ctx.fillStyle = 'rgba(94, 234, 212, 0.45)';
    ctx.fillRect(tx + 18, platTop - 88, 22, 22);
    ctx.fillRect(tx + 180, platTop - 88, 22, 22);
    ctx.fillRect(tx + 98, platTop - 138, 24, 18);

    // Swaying kelp stalks
    for (let i = 0; i < 9; i++) {
      const kx = w * (0.04 + i * 0.115);
      if (kx > w * 0.2 && kx < w * 0.8) continue;
      for (let seg = 0; seg < 6; seg++) {
        const sway = Math.sin(t * 2.2 + i + seg * 0.7) * (seg * 1.8);
        ctx.fillStyle = seg % 2 === 0 ? '#059669' : '#10B981';
        ctx.fillRect(kx + sway, platTop - seg * 18 - 18, 10, 18);
      }
    }

    drawVoxelTree(ctx, w * 0.08, platTop, 1.0, '#FB7185', '#F43F5E', '#FDA4AF', 'coral', Math.sin(t * 1.4) * 2);
    drawVoxelTree(ctx, w * 0.92, platTop, 1.1, '#D97706', '#FACC15', '#FEF08A', 'coral', Math.cos(t * 1.3) * 2);
  }

  // 3. Full-width Ground Plateau where the 5 heroes stand center stage
  drawGroundPlateau(ctx, w, h, platTop, stage);

  // 4. Foreground Ambient Weather / Magic Particles tailored per biome
  const particleCount = reducedMotion ? 10 : 28;
  for (let i = 0; i < particleCount; i++) {
    const pxSeed = hash(i, 91);
    const pySeed = hash(i, 92);
    const spSeed = hash(i, 93);

    if (biome === 'SNOW' || biome === 'ICE_CAVE') {
      const x = ((pxSeed * w + t * (16 + spSeed * 18) + Math.sin(t * 1.6 + i) * 18) % (w + 40)) - 20;
      const y = (pySeed * h + t * (28 + spSeed * 36)) % platTop;
      const sz = biome === 'SNOW' ? 3 + (i % 3) * 1.6 : 3 + (i % 2) * 2;
      ctx.fillStyle = biome === 'SNOW' ? 'rgba(255,255,255,0.88)' : 'rgba(186,230,253,0.75)';
      ctx.fillRect(x, y, sz, sz);
    } else if (biome === 'OCEAN') {
      const x = pxSeed * w + Math.sin(t * 1.8 + i) * 12;
      const y = platTop - ((pySeed * platTop + t * (24 + spSeed * 26)) % (platTop + 10));
      const sz = 4 + (i % 3) * 2;
      ctx.strokeStyle = 'rgba(204,251,241,0.75)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, sz, sz);
    } else if (biome === 'SWAMP' || biome === 'MUSHROOM') {
      const x = pxSeed * w + Math.sin(t * (0.7 + spSeed) + i) * 28;
      const y = h * 0.25 + pySeed * (platTop - h * 0.28) + Math.cos(t * 1.1 + i) * 16;
      const alpha = 0.25 + 0.7 * Math.abs(Math.sin(t * 1.9 + i * 1.7));
      ctx.fillStyle = biome === 'SWAMP' ? `rgba(217,249,157,${alpha})` : `rgba(240,171,252,${alpha})`;
      ctx.fillRect(x, y, 5, 5);
    } else if (biome === 'CAVE') {
      const x = pxSeed * w + Math.sin(t * 1.4 + i) * 14;
      const y = platTop - ((pySeed * platTop + t * (18 + spSeed * 22)) % platTop);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(251,191,36,0.78)' : 'rgba(56,189,248,0.65)';
      ctx.fillRect(x, y, 4, 4);
    } else if (biome === 'DESERT' || biome === 'BADLANDS') {
      const x = (pxSeed * w + t * (90 + spSeed * 75)) % (w + 40) - 20;
      const y = h * 0.18 + pySeed * (platTop - h * 0.2) + Math.sin(t * 2 + i) * 8;
      ctx.fillStyle = biome === 'DESERT' ? 'rgba(254,243,199,0.52)' : 'rgba(253,186,116,0.5)';
      ctx.fillRect(x, y, 10, 3);
    } else if (biome === 'FOREST') {
      const x = (pxSeed * w + t * (18 + spSeed * 16) + Math.sin(t * 1.4 + i) * 24) % (w + 30) - 15;
      const y = (pySeed * platTop + t * (18 + spSeed * 22)) % platTop;
      ctx.fillStyle = i % 2 === 0 ? '#4ADE80' : '#FACC15';
      ctx.fillRect(x, y, 5, 4);
    } else {
      // Plains warm floating pollen motes
      const x = (pxSeed * w + t * (12 + spSeed * 14)) % (w + 20) - 10;
      const y = h * 0.2 + pySeed * (platTop - h * 0.2) + Math.sin(t * 1.2 + i) * 12;
      ctx.fillStyle = 'rgba(254,249,195,0.68)';
      ctx.fillRect(x, y, 4, 4);
    }
  }

  return { platTop };
}
