import { ActorAnimState } from '../types/game';

function rr(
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

/** High-detail blocky box with top bevel, bottom shade, and crisp dark outline */
function drawDetailBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  topHi?: string,
  bottomShade?: string,
  outline = '#0F172A',
  radius = 3,
  lineWidth = 2
) {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, radius);
  ctx.fill();

  if (bottomShade) {
    ctx.fillStyle = bottomShade;
    rr(ctx, x + 1, y + h - Math.max(3, h * 0.24), Math.max(2, w - 2), Math.max(3, h * 0.24), Math.max(1, radius - 1));
    ctx.fill();
  }

  if (topHi) {
    ctx.fillStyle = topHi;
    rr(ctx, x + 1.5, y + 1.5, Math.max(2, w - 3), Math.max(2, Math.min(7, h * 0.24)), Math.max(1, radius - 1));
    ctx.fill();
  }

  ctx.strokeStyle = outline;
  ctx.lineWidth = lineWidth;
  rr(ctx, x, y, w, h, radius);
  ctx.stroke();
}

function drawSword(
  ctx: CanvasRenderingContext2D,
  star: number,
  time: number
) {
  // Handle & pommel
  const gripCol = star === 5 ? '#27232B' : '#78350F';
  const guardCol =
    star === 5 ? '#F59E0B' : star === 4 ? '#0E7490' : star === 3 ? '#FDE047' : '#64748B';
  const bladeMain =
    star === 5
      ? '#3B3447'
      : star === 4
        ? '#22D3EE'
        : star === 3
          ? '#FACC15'
          : '#CBD5E1';
  const bladeEdge =
    star === 5
      ? '#C084FC'
      : star === 4
        ? '#E0F2FE'
        : star === 3
          ? '#FEF9C3'
          : '#FFFFFF';
  const bladeShade =
    star === 5
      ? '#18141F'
      : star === 4
        ? '#0284C7'
        : star === 3
          ? '#CA8A04'
          : '#64748B';

  const bladeLen = star === 5 ? 36 : star === 4 ? 32 : star === 3 ? 29 : 26;
  const bladeW = star === 5 ? 10 : star === 4 ? 9 : 8;

  // Enchanted glow behind 4★ & 5★ swords
  if (star >= 4) {
    ctx.save();
    ctx.globalAlpha = 0.28 + Math.sin(time * 9) * 0.12;
    ctx.fillStyle = star === 5 ? '#A855F7' : '#38BDF8';
    ctx.beginPath();
    ctx.ellipse(2 + bladeLen * 0.5, 16, bladeLen * 0.65, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Pommel gem
  drawDetailBox(
    ctx,
    -8,
    12.5,
    6,
    7,
    star === 5 ? '#A855F7' : star === 4 ? '#38BDF8' : star === 3 ? '#EF4444' : '#94A3B8',
    '#FFFFFF',
    undefined,
    '#0F172A',
    1.5,
    1.6
  );
  // Grip
  drawDetailBox(ctx, -3, 13.5, 9, 5, gripCol, undefined, undefined, '#0F172A', 1, 1.6);
  // Crossguard
  drawDetailBox(ctx, 5, 8.5, 6, 15, guardCol, '#FFFFFF', undefined, '#0F172A', 1.5, 1.8);

  // Blade polygon (pixel-stepped heroic greatsword silhouette)
  ctx.fillStyle = bladeMain;
  ctx.beginPath();
  ctx.moveTo(10, 16 - bladeW / 2);
  ctx.lineTo(10 + bladeLen - 6, 16 - bladeW / 2);
  ctx.lineTo(10 + bladeLen, 16);
  ctx.lineTo(10 + bladeLen - 6, 16 + bladeW / 2);
  ctx.lineTo(10, 16 + bladeW / 2);
  ctx.closePath();
  ctx.fill();

  // Lower bevel shade
  ctx.fillStyle = bladeShade;
  ctx.beginPath();
  ctx.moveTo(10, 16);
  ctx.lineTo(10 + bladeLen, 16);
  ctx.lineTo(10 + bladeLen - 6, 16 + bladeW / 2);
  ctx.lineTo(10, 16 + bladeW / 2);
  ctx.closePath();
  ctx.fill();

  // Top luminous edge
  ctx.fillStyle = bladeEdge;
  ctx.fillRect(11, 16 - bladeW / 2 + 1, bladeLen - 9, 2.5);

  // Fuller / rune groove on 4★ & 5★
  if (star >= 4) {
    ctx.fillStyle = star === 5 ? '#E879F9' : '#FFFFFF';
    ctx.fillRect(13, 15, bladeLen - 14, 2);
  }

  // Crisp outline
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, 16 - bladeW / 2);
  ctx.lineTo(10 + bladeLen - 6, 16 - bladeW / 2);
  ctx.lineTo(10 + bladeLen, 16);
  ctx.lineTo(10 + bladeLen - 6, 16 + bladeW / 2);
  ctx.lineTo(10, 16 + bladeW / 2);
  ctx.closePath();
  ctx.stroke();

  // Animated shine sweep for 3★..5★
  if (star >= 3) {
    const shineX = 12 + ((time * 32) % (bladeLen - 6));
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(shineX, 16 - bladeW / 2 + 1, 3, bladeW - 2);
  }
}

/** 2★ Bom Thợ Mỏ: Glowing Minecraft Diamond Pickaxe */
function drawDiamondPickaxe(ctx: CanvasRenderingContext2D, time: number) {
  // Handle
  drawDetailBox(ctx, -4, 13.5, 34, 5, '#78350F', '#B45309', '#451A03', '#0F172A', 1.5, 1.8);
  // Subtle diamond gleam
  ctx.save();
  ctx.globalAlpha = 0.25 + Math.sin(time * 8) * 0.1;
  ctx.fillStyle = '#22D3EE';
  ctx.beginPath();
  ctx.ellipse(27, 16, 12, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Curved pixel-stepped diamond pickaxe head
  ctx.fillStyle = '#06B6D4';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(22, -2);
  ctx.lineTo(31, 0);
  ctx.lineTo(34, 16);
  ctx.lineTo(31, 32);
  ctx.lineTo(22, 34);
  ctx.lineTo(25, 22);
  ctx.lineTo(25, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Bright edge highlight
  ctx.fillStyle = '#A5F3FC';
  ctx.fillRect(28, 3, 3.5, 26);
}

/** 3★ Bom Xạ Độc: Cute pastel-pink & cyan chunky toy machine gun! */
function drawCuteSMG(ctx: CanvasRenderingContext2D, time: number, firing: boolean) {
  // Cute boxy SMG body (pastel pink + sky cyan trim)
  drawDetailBox(ctx, -2, 8, 28, 12, '#F472B6', '#FBCFE8', '#BE185D', '#0F172A', 3.5, 2);
  // Cyan top sight rail & cute heart decal
  drawDetailBox(ctx, 4, 4, 14, 5, '#22D3EE', '#A5F3FC', '#0284C7', '#0F172A', 2, 1.5);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(8, 11.5, 4.5, 4.5);
  // Magazine curved beneath
  drawDetailBox(ctx, 10, 19, 7, 10, '#A3E635', '#ECFCCB', '#4D7C0F', '#0F172A', 2, 1.6);
  // Chunky dual-ring muzzle
  drawDetailBox(ctx, 25, 10, 8, 7.5, '#67E8F9', '#FFFFFF', '#0E7490', '#0F172A', 2, 1.8);
  // Animated toxic-cute muzzle puff when firing
  if (firing) {
    const pulse = 5 + Math.sin(time * 40) * 3;
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(36, 13.5, pulse + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.arc(36, 13.5, pulse * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** 4★ Bom Ninja: Spinning glowing Shuriken star */
function drawNinjaShuriken(ctx: CanvasRenderingContext2D, time: number) {
  ctx.save();
  ctx.translate(18, 14);
  ctx.rotate(time * 12);
  ctx.fillStyle = '#E2E8F0';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
    ctx.lineTo(Math.cos(a + 0.55) * 4, Math.sin(a + 0.55) * 4);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** 5★ Bom Hỏa Quyền: Oversized blazing magma-fire gauntlet fist */
function drawGiantFireFist(ctx: CanvasRenderingContext2D, time: number) {
  const flicker = Math.sin(time * 22) * 2.5;
  // Blazing flame halo behind fist
  ctx.save();
  const fg = ctx.createRadialGradient(14, 15, 3, 14, 15, 22 + flicker);
  fg.addColorStop(0, '#FFFFFF');
  fg.addColorStop(0.35, '#FEF08A');
  fg.addColorStop(0.7, '#F97316');
  fg.addColorStop(1, 'rgba(220,38,38,0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(14, 15, 22 + flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Giant blocky magma gauntlet
  drawDetailBox(ctx, -1, 5, 21, 20, '#DC2626', '#FACC15', '#7F1D1D', '#0F172A', 4.5, 2.2);
  // Glowing knuckle stripes
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(14, 8, 4, 14);
  // Flickering flame tongues
  ctx.fillStyle = '#F97316';
  ctx.fillRect(2, 0 - Math.max(0, flicker), 6, 6);
  ctx.fillRect(10, -2 + flicker * 0.4, 5, 7);
}
void drawSword;

function drawBomCape(
  ctx: CanvasRenderingContext2D,
  star: number,
  time: number,
  state: ActorAnimState
) {
  if (star < 2 || star === 5) return;
  const flutter = Math.sin(time * (state === 'WALK' ? 14 : 6)) * 0.14;
  const capeBase =
    star === 7
      ? '#B91C1C'
      : star === 6
        ? '#6D28D9'
        : star === 4
          ? '#DC2626'
          : star === 3
            ? '#7E22CE'
            : '#475569';
  const capeTrim =
    star === 7
      ? '#FACC15'
      : star === 6
        ? '#E879F9'
        : star === 4
          ? '#FDE047'
          : star === 3
            ? '#A3E635'
            : '#CBD5E1';

  ctx.save();
  ctx.translate(-9, -34);
  ctx.rotate((state === 'WALK' ? 0.36 : 0.18) + flutter);
  drawDetailBox(
    ctx,
    -10,
    0,
    star === 4 ? 10 : 13,
    star === 4 ? 28 : star >= 5 ? 29 : 24,
    capeBase,
    undefined,
    undefined,
    '#0F172A',
    2.5,
    2
  );
  ctx.fillStyle = capeTrim;
  ctx.fillRect(-9, star === 4 ? 22 : star >= 5 ? 23 : 19, star === 4 ? 8 : 11, 4);
  ctx.restore();
}

function drawBomRiderOrHumanoid(
  ctx: CanvasRenderingContext2D,
  star: number,
  time: number,
  state: ActorAnimState,
  attackProgress: number,
  angry: boolean,
  blink: boolean,
  isMounted: boolean
) {
  const palette =
    star === 7
      ? {
          skin: '#E0A37E',
          shirt: '#B91C1C',
          shirtHi: '#EF4444',
          shirtShade: '#7F1D1D',
          pants: '#7F1D1D',
          armor: '#DC2626',
          armorHi: '#FCA5A5',
          trim: '#FACC15',
          helm: '#991B1B',
          eye: '#FEF08A',
        }
      : star === 6
        ? {
            skin: '#E0A37E',
            shirt: '#581C87',
            shirtHi: '#A855F7',
            shirtShade: '#3B0764',
            pants: '#3B0764',
            armor: '#6B21A8',
            armorHi: '#D8B4FE',
            trim: '#F59E0B',
            helm: '#4C1D95',
            eye: '#F0ABFC',
          }
        : star === 5
          ? {
              // 5★ Enraged Flaming Steve!
              skin: '#F59E78',
              shirt: '#DC2626',
              shirtHi: '#FACC15',
              shirtShade: '#7F1D1D',
              pants: '#450A0A',
              armor: '#EA580C',
              armorHi: '#FEF08A',
              trim: '#FACC15',
              helm: '#EA580C',
              eye: '#FEF08A',
            }
          : star === 4
            ? {
                // 4★ Stealth Crimson Ninja
                skin: '#E0A37E',
                shirt: '#1E293B',
                shirtHi: '#475569',
                shirtShade: '#0F172A',
                pants: '#0F172A',
                armor: '#1E293B',
                armorHi: '#334155',
                trim: '#EF4444',
                helm: '#0F172A',
                eye: '#38BDF8',
              }
            : star === 3
              ? {
                  // 3★ Unique Toxic-Neon Cool Outfit + Cute Machine Gun
                  skin: '#E0A37E',
                  shirt: '#581C87',
                  shirtHi: '#A855F7',
                  shirtShade: '#3B0764',
                  pants: '#1E1B4B',
                  armor: '#65A30D',
                  armorHi: '#D9F99D',
                  trim: '#A3E635',
                  helm: '#4D7C0F',
                  eye: '#BEF264',
                }
              : star === 2
                ? {
                    skin: '#E0A37E',
                    shirt: '#94A3B8',
                    shirtHi: '#F1F5F9',
                    shirtShade: '#475569',
                    pants: '#64748B',
                    armor: '#CBD5E1',
                    armorHi: '#FFFFFF',
                    trim: '#475569',
                    helm: '#94A3B8',
                    eye: '#0F172A',
                  }
                : {
                    // 1★ Classic High-Detail Steve
                    skin: '#DDA17A',
                    shirt: '#00A8B5',
                    shirtHi: '#3CE1EA',
                    shirtShade: '#007B85',
                    pants: '#3B429F',
                    armor: '',
                    armorHi: '',
                    trim: '',
                    helm: '',
                    eye: '#2E1F8A',
                  };

  const walkSwing = !isMounted && state === 'WALK' ? Math.sin(time * 11) * 0.56 : 0;

  // 5★ Flaming aura behind enraged Steve!
  if (star === 5) {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const fx = -16 + i * 11 + Math.sin(time * 18 + i) * 3;
      const fh = 18 + Math.sin(time * 22 + i * 2) * 8;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(249,115,22,0.72)' : 'rgba(250,204,21,0.78)';
      ctx.beginPath();
      ctx.moveTo(fx - 7, -18);
      ctx.lineTo(fx, -44 - fh);
      ctx.lineTo(fx + 7, -18);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawBomCape(ctx, star, time, state);

  // Legs (tucked forward when mounted on Ravager or Dragon)
  if (!isMounted) {
    ctx.save();
    ctx.translate(-5, -14);
    ctx.rotate(-walkSwing);
    drawDetailBox(ctx, -4.5, 0, 10, 14, palette.pants, star >= 2 ? palette.armorHi : undefined, '#1E293B', '#0F172A', 2);
    // Boots
    drawDetailBox(
      ctx,
      -5,
      9,
      11,
      5.5,
      star >= 2 ? palette.armor : '#475569',
      star >= 2 ? palette.armorHi : undefined,
      '#0F172A',
      '#0F172A',
      1.5
    );
    ctx.restore();

    ctx.save();
    ctx.translate(5, -14);
    ctx.rotate(walkSwing);
    drawDetailBox(ctx, -4.5, 0, 10, 14, palette.pants, star >= 2 ? palette.armorHi : undefined, '#1E293B', '#0F172A', 2);
    drawDetailBox(
      ctx,
      -5,
      9,
      11,
      5.5,
      star >= 2 ? palette.armor : '#475569',
      star >= 2 ? palette.armorHi : undefined,
      '#0F172A',
      '#0F172A',
      1.5
    );
    ctx.restore();
  } else {
    // Straddling boot over saddle
    drawDetailBox(ctx, -2, -16, 11, 13, palette.pants, palette.armorHi, '#0F172A', '#0F172A', 2.5);
    drawDetailBox(ctx, -1, -5, 13, 6, palette.armor, palette.trim, '#0F172A', '#0F172A', 2);
  }

  // Back arm
  ctx.save();
  ctx.translate(9, -32);
  ctx.rotate(isMounted ? -0.9 : -walkSwing * 0.65);
  drawDetailBox(
    ctx,
    -3.5,
    0,
    9,
    16,
    star >= 2 ? palette.armor : palette.shirt,
    star >= 2 ? palette.armorHi : palette.shirtHi,
    palette.shirtShade,
    '#0F172A',
    2
  );
  // Hand
  drawDetailBox(ctx, -3, 12, 8, 5.5, star >= 4 ? palette.trim : palette.skin, undefined, undefined, '#0F172A', 1.5, 1.5);
  ctx.restore();

  // Torso (layered tunic/armor chestplate)
  drawDetailBox(
    ctx,
    -12,
    -36,
    24,
    23,
    palette.shirt,
    palette.shirtHi,
    palette.shirtShade,
    '#0F172A',
    4
  );

  // Shirt / Armor details
  if (star === 1) {
    // Steve neckline V-notch & leather belt + buckle
    ctx.fillStyle = '#DDA17A';
    ctx.fillRect(-3, -36, 9, 4);
    ctx.fillStyle = '#4A2C16';
    ctx.fillRect(-12, -17, 24, 4);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(0, -17, 5, 4);
  } else {
    // Sculpted chestplate core, trim, pauldrons & belt
    ctx.fillStyle = palette.trim;
    ctx.fillRect(-11, -34, 22, 3.5);
    ctx.fillRect(-4, -30, 8, 12);
    // Glowing core gem on 3★..7★
    if (star >= 3) {
      ctx.fillStyle =
        star === 7
          ? '#FDE047'
          : star === 6
            ? '#E879F9'
            : star === 5
              ? '#C084FC'
              : star === 4
                ? '#E0F2FE'
                : '#EF4444';
      ctx.fillRect(-3, -28, 6, 6);
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-3, -28, 6, 6);
    }
    // Belt
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-12, -17, 24, 3.5);
    ctx.fillStyle = palette.trim;
    ctx.fillRect(-3, -17.5, 8, 4.5);

    // Shoulder Pauldrons
    drawDetailBox(ctx, -16, -37, 9, 10, palette.armor, palette.armorHi, palette.shirtShade, '#0F172A', 2.5);
    drawDetailBox(ctx, 8, -37, 9, 10, palette.armor, palette.armorHi, palette.shirtShade, '#0F172A', 2.5);
    if (star >= 5) {
      // Spikes on pauldrons
      ctx.fillStyle = palette.trim;
      ctx.beginPath();
      ctx.moveTo(-14, -37);
      ctx.lineTo(-19, -44);
      ctx.lineTo(-10, -37);
      ctx.fill();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(14, -37);
      ctx.lineTo(19, -44);
      ctx.lineTo(10, -37);
      ctx.fill();
      ctx.stroke();
    }
  }

  // HEAD
  const headY = -70;
  drawDetailBox(ctx, -17.5, headY, 35, 35, palette.skin, '#F1C6A8', '#C3855E', '#0F172A', 6);

  // Subtle rosy cheeks on 1★..4★
  if (star <= 4) {
    ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
    ctx.fillRect(-10, headY + 22, 6, 3);
    ctx.fillRect(10, headY + 22, 6, 3);
  }

  // Hair / Helmets
  if (star === 1) {
    // Classic Steve layered pixel-stepped brown hair
    drawDetailBox(ctx, -18.5, headY - 3, 37, 12, '#4A2F1B', '#6E472B', '#2E1B0E', '#0F172A', 4);
    ctx.fillStyle = '#4A2F1B';
    ctx.fillRect(-18, headY + 7, 7, 9);
    ctx.fillRect(13, headY + 7, 5, 6);
    // Steve smile / stubble
    ctx.fillStyle = '#5C3A21';
    ctx.fillRect(-2, headY + 26, 12, 3);
    ctx.fillRect(-1, headY + 24, 3, 2);
    ctx.fillRect(6, headY + 24, 3, 2);
  } else if (star === 3) {
    // 3★ Unique Toxic-Cool Hoodie + Neon Lime Goggles
    drawDetailBox(ctx, -19, headY - 5, 38, 15, '#581C87', '#A855F7', '#3B0764', '#0F172A', 5);
    drawDetailBox(ctx, -18, headY + 6, 36, 7, '#0F172A', '#334155', '#020617', '#0F172A', 2);
    // Glowing neon toxic goggle lenses
    drawDetailBox(ctx, -12, headY + 6, 11, 7, '#A3E635', '#ECFCCB', '#4D7C0F', '#0F172A', 2, 1.5);
    drawDetailBox(ctx, 4, headY + 6, 11, 7, '#A3E635', '#ECFCCB', '#4D7C0F', '#0F172A', 2, 1.5);
    // Cute neon cat-ear accents on toxic hoodie
    for (const ex of [-13, 7]) {
      ctx.fillStyle = '#A3E635';
      ctx.beginPath();
      ctx.moveTo(ex, headY - 4);
      ctx.lineTo(ex + 4, headY - 12);
      ctx.lineTo(ex + 8, headY - 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  } else if (star === 4) {
    // 4★ Sleek Ninja Hood, Face Mask & Crimson Headband
    drawDetailBox(ctx, -19, headY - 4, 38, 16, '#0F172A', '#334155', '#020617', '#0F172A', 4);
    // Lower face mask
    drawDetailBox(ctx, -18, headY + 22, 36, 13, '#1E293B', '#475569', '#020617', '#0F172A', 3);
    // Crimson headband + metallic emblem
    drawDetailBox(ctx, -19, headY + 8, 38, 6, '#DC2626', '#FCA5A5', '#7F1D1D', '#0F172A', 1.5, 1.6);
    drawDetailBox(ctx, -2, headY + 7.5, 10, 7, '#CBD5E1', '#FFFFFF', '#475569', '#0F172A', 1.5, 1.4);
  } else if (star === 5) {
    // 5★ Enraged Flaming Steve Spiky Fire Hair!
    const flicker = Math.sin(time * 24) * 3;
    ctx.fillStyle = '#EA580C';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-19, headY + 9);
    ctx.lineTo(-22, headY - 10 + flicker);
    ctx.lineTo(-9, headY - 4);
    ctx.lineTo(-2, headY - 18 - flicker * 0.6);
    ctx.lineTo(7, headY - 6);
    ctx.lineTo(14, headY - 16 + flicker * 0.5);
    ctx.lineTo(20, headY - 2);
    ctx.lineTo(19, headY + 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Yellow inner fire core
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(-10, headY - 4, 22, 8);
    // Gritting furious mouth!
    ctx.fillStyle = '#7F1D1D';
    ctx.fillRect(-3, headY + 25, 13, 5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-1, headY + 26, 9, 2.5);
  } else {
    // Full Armored Helmet (2★ Iron, 6★ Purple Bull, 7★ Red Dragon)
    drawDetailBox(ctx, -19, headY - 4, 38, 15, palette.helm, palette.armorHi, palette.shirtShade, '#0F172A', 4);
    // Side cheek plates
    drawDetailBox(ctx, -19, headY + 9, 8, 19, palette.helm, undefined, palette.shirtShade, '#0F172A', 2);
    drawDetailBox(ctx, 13, headY + 9, 6, 14, palette.helm, undefined, palette.shirtShade, '#0F172A', 2);
    // Center nose guard
    ctx.fillStyle = star >= 5 ? palette.trim : palette.armorHi;
    ctx.fillRect(0, headY + 6, 6, 11);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(0, headY + 6, 6, 11);

    // Forehead Crest / Gem
    if (star >= 6) {
      drawDetailBox(
        ctx,
        -4,
        headY - 8,
        14,
        8,
        star === 7 ? '#FACC15' : '#E879F9',
        '#FFFFFF',
        undefined,
        '#0F172A',
        2,
        1.8
      );
    }
    if (star === 6) {
      // Purple Bull curved horns
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#F5D0FE';
        ctx.beginPath();
        ctx.moveTo(side * 14, headY);
        ctx.quadraticCurveTo(side * 28, headY - 4, side * 24, headY - 17);
        ctx.quadraticCurveTo(side * 18, headY - 8, side * 11, headY - 3);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
    } else if (star === 7) {
      // Swept-back Dragon Horns
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.moveTo(side * 14, headY - 2);
        ctx.lineTo(side * 28, headY - 18);
        ctx.lineTo(side * 18, headY - 16);
        ctx.lineTo(side * 9, headY - 4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
    }
  }

  // Expressive Eyes
  const glowEyes = star >= 5;
  for (const dx of [-5, 11]) {
    const ey = headY + 19;
    if (blink && !glowEyes) {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(dx - 3.5, ey);
      ctx.lineTo(dx + 3.5, ey);
      ctx.stroke();
    } else {
      ctx.fillStyle = glowEyes ? palette.eye : '#FFFFFF';
      ctx.fillRect(dx - 3.5, ey - 3.5, 7, 7);
      ctx.fillStyle = glowEyes ? '#FFFFFF' : palette.eye;
      ctx.fillRect(dx - 1.5, ey - 2.5, glowEyes ? 3 : 4.5, glowEyes ? 3 : 5.5);
      if (!glowEyes) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(dx - 2.5, ey - 3, 2, 2);
      }
      if (angry || star >= 5) {
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(dx - 4.5, ey - 5.5);
        ctx.lineTo(dx + 4.5, ey - 3.8);
        ctx.stroke();
      }
    }
  }

  // Front Weapon / Fist Arm
  let armRot = walkSwing * 0.72;
  let punchOffsetX = 0;

  if (state === 'WINDUP' || state === 'STRIKE') {
    if (star === 1 || star === 5) {
      // Snappy boxing punch (5★ huge blazing fire punch lunge!)
      if (attackProgress < 0.35) {
        armRot = -0.35;
        punchOffsetX = (star === 5 ? -9 : -5) * (attackProgress / 0.35);
      } else if (attackProgress < 0.65) {
        armRot = -1.52;
        punchOffsetX = (star === 5 ? 20 : 11) * Math.sin(((attackProgress - 0.35) / 0.3) * Math.PI);
      } else {
        armRot = -1.52 * (1 - (attackProgress - 0.65) / 0.35);
      }
    } else if (star === 3) {
      // Aiming cute SMG straight ahead with punchy recoil
      armRot = -1.52 + (attackProgress > 0.42 && attackProgress < 0.6 ? -0.14 : 0);
      punchOffsetX = attackProgress > 0.42 && attackProgress < 0.6 ? -4 : 0;
    } else if (star === 4) {
      // Ninja shuriken whip-throw!
      armRot =
        attackProgress < 0.38
          ? -2.4 * (attackProgress / 0.38)
          : -1.4 + 0.5 * ((attackProgress - 0.38) / 0.62);
    } else if (isMounted) {
      // Commanding lance / dragon-blade thrust forward!
      armRot = attackProgress < 0.4 ? -2.2 * (attackProgress / 0.4) : -1.25;
    } else {
      // 2★ Diamond pickaxe overhead chop!
      armRot =
        attackProgress < 0.36
          ? -2.6 * (attackProgress / 0.36)
          : attackProgress < 0.62
            ? -2.6 + 3.55 * ((attackProgress - 0.36) / 0.26)
            : 0.95 * (1 - (attackProgress - 0.62) / 0.38);
    }
  } else if (star === 3) {
    armRot = -1.48;
  } else if (isMounted) {
    armRot = -0.95;
  }

  ctx.save();
  ctx.translate(-5 + punchOffsetX, -31);
  ctx.rotate(armRot);
  drawDetailBox(
    ctx,
    -4.5,
    0,
    9.5,
    17,
    star >= 2 ? palette.armor : palette.shirt,
    star >= 2 ? palette.armorHi : palette.shirtHi,
    palette.shirtShade,
    '#0F172A',
    2.5
  );
  // Gauntlet / Fist
  drawDetailBox(
    ctx,
    -4.5,
    12,
    10,
    7,
    star >= 4 ? palette.trim : star === 2 ? '#CBD5E1' : palette.skin,
    '#FFFFFF',
    undefined,
    '#0F172A',
    2
  );

  // Weapon!
  if (star === 2) {
    drawDiamondPickaxe(ctx, time);
  } else if (star === 3) {
    drawCuteSMG(ctx, time, state === 'STRIKE' && attackProgress > 0.38 && attackProgress < 0.72);
  } else if (star === 4) {
    drawNinjaShuriken(ctx, time);
  } else if (star === 5) {
    drawGiantFireFist(ctx, time);
  } else if (star === 6) {
    // Purple Bull-Horn War Lance!
    drawDetailBox(ctx, 2, 13, 28, 4.5, '#4C1D95', '#C084FC', undefined, '#0F172A', 1.5, 1.8);
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.moveTo(28, 10);
    ctx.lineTo(42, 15.2);
    ctx.lineTo(28, 20.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  } else if (star === 7) {
    // Flaming Red Dragon-Fang Blade!
    drawDetailBox(ctx, 2, 13, 26, 6, '#DC2626', '#FEF08A', '#7F1D1D', '#0F172A', 2, 1.8);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(26, 10);
    ctx.lineTo(40, 16);
    ctx.lineTo(26, 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  ctx.restore();
}

/** 6★: Bom riding a towering Purple-Armored Ravager Beast! */
function drawBomRavagerMount(
  ctx: CanvasRenderingContext2D,
  time: number,
  state: ActorAnimState,
  attackProgress: number,
  angry: boolean,
  blink: boolean
) {
  const walkSwing = state === 'WALK' ? Math.sin(time * 9) * 0.48 : 0;
  const chargeLean =
    state === 'STRIKE'
      ? attackProgress < 0.4
        ? -0.1 * (attackProgress / 0.4)
        : Math.sin(((attackProgress - 0.4) / 0.6) * Math.PI) * 0.22
      : 0;

  ctx.save();
  ctx.rotate(chargeLean);

  // Back legs
  for (const [lx, sgn] of [
    [-19, -1],
    [13, 1],
  ] as const) {
    ctx.save();
    ctx.translate(lx, -18);
    ctx.rotate(walkSwing * sgn);
    drawDetailBox(ctx, -6, 0, 12, 18, '#334155', '#475569', '#0F172A', '#0F172A', 2.5);
    drawDetailBox(ctx, -6.5, 13, 13, 5.5, '#6B21A8', '#D8B4FE', '#2E1065', '#0F172A', 2);
    ctx.restore();
  }

  // Ravager Massive Body
  drawDetailBox(ctx, -28, -48, 56, 33, '#475569', '#94A3B8', '#1E293B', '#0F172A', 6, 2.5);

  // Royal Purple Bull Armor Saddle Blanket & Plates
  drawDetailBox(ctx, -22, -50, 40, 20, '#581C87', '#A855F7', '#3B0764', '#0F172A', 4, 2);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(-20, -34, 36, 3.5);
  ctx.fillRect(-4, -50, 6, 18);

  // Front legs (armored purple greaves)
  for (const [lx, sgn] of [
    [-9, 1],
    [22, -1],
  ] as const) {
    ctx.save();
    ctx.translate(lx, -18);
    ctx.rotate(walkSwing * sgn);
    drawDetailBox(ctx, -6, 0, 12, 18, '#475569', '#64748B', '#1E293B', '#0F172A', 2.5);
    drawDetailBox(ctx, -6.5, 11, 13, 7, '#7E22CE', '#E879F9', '#3B0764', '#0F172A', 2);
    ctx.restore();
  }

  // Ravager Armored Bull Head
  ctx.save();
  const headThrust =
    state === 'STRIKE' ? Math.sin(attackProgress * Math.PI) * 10 : Math.sin(time * 3) * 1.5;
  ctx.translate(22 + headThrust, -38);
  drawDetailBox(ctx, -10, -18, 32, 30, '#64748B', '#94A3B8', '#334155', '#0F172A', 5, 2.2);
  // Purple Bull Forehead Plate
  drawDetailBox(ctx, -8, -20, 28, 12, '#6B21A8', '#D8B4FE', '#3B0764', '#0F172A', 3, 2);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(6, -18, 6, 9);

  // Massive Curved Horns with purple war-rings!
  ctx.fillStyle = '#FEF3C7';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, -18);
  ctx.quadraticCurveTo(22, -32, 32, -16);
  ctx.lineTo(24, -10);
  ctx.quadraticCurveTo(16, -20, 6, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Purple band on horn
  ctx.fillStyle = '#A855F7';
  ctx.fillRect(16, -24, 6, 8);

  // Glowing angry bull eyes
  ctx.fillStyle = '#F0ABFC';
  ctx.fillRect(8, -6, 6, 5);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(10, -5, 2.5, 2.5);
  // Nose ring!
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(20, 9, 4.5, 0, Math.PI * 2);
  ctx.stroke();

  // Snort steam puff during windup/strike
  if (state === 'WINDUP' || state === 'STRIKE') {
    ctx.fillStyle = 'rgba(240, 171, 252, 0.72)';
    const puffR = 4 + Math.sin(time * 24) * 2;
    ctx.beginPath();
    ctx.arc(27, 6, puffR, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Rider: Bom (6★ Purple Bull Armor) perched on saddle!
  ctx.save();
  ctx.translate(-3, -44);
  ctx.scale(0.68, 0.68);
  drawBomRiderOrHumanoid(ctx, 6, time, state, attackProgress, angry, blink, true);
  ctx.restore();

  ctx.restore();
}

/** 7★: Bom riding a colossal Crimson Red Dragon with animated wings & roaring fire jaw! */
function drawBomDragonMount(
  ctx: CanvasRenderingContext2D,
  time: number,
  state: ActorAnimState,
  attackProgress: number,
  angry: boolean,
  blink: boolean
) {
  const wingFlap = Math.sin(time * (state === 'STRIKE' ? 14 : 7.5));
  const hoverY = -12 + Math.sin(time * 4.5) * 4;

  ctx.save();
  ctx.translate(0, hoverY);

  // Rainbow floating aura ring beneath the 7★ Dragon (2-rainbow-star majesty!)
  ctx.save();
  ctx.strokeStyle = `hsla(${(time * 200) % 360}, 95%, 62%, 0.75)`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -10, 46, 11, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Back Wing (slightly darker crimson)
  ctx.save();
  ctx.translate(-6, -42);
  ctx.rotate(-0.4 + wingFlap * 0.35);
  ctx.fillStyle = '#7F1D1D';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-34, -36);
  ctx.lineTo(-50, -14);
  ctx.lineTo(-30, -8);
  ctx.lineTo(-22, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Segmented Dragon Tail with blazing spear tip
  const tailWag = Math.sin(time * 6) * 5;
  drawDetailBox(ctx, -40, -32 + tailWag * 0.3, 18, 13, '#991B1B', '#EF4444', '#450A0A', '#0F172A', 3);
  drawDetailBox(ctx, -56, -29 + tailWag * 0.7, 18, 9, '#B91C1C', '#F97316', '#450A0A', '#0F172A', 3);
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.moveTo(-54, -29 + tailWag * 0.7);
  ctx.lineTo(-70, -24.5 + tailWag);
  ctx.lineTo(-54, -19 + tailWag * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Muscular Dragon Body + Glowing Ember Belly Plates
  drawDetailBox(ctx, -26, -46, 52, 28, '#B91C1C', '#EF4444', '#7F1D1D', '#0F172A', 7, 2.4);
  // Golden spine spikes along back
  ctx.fillStyle = '#FACC15';
  for (const sx of [-18, -6, 6, 16]) {
    ctx.beginPath();
    ctx.moveTo(sx, -46);
    ctx.lineTo(sx + 4, -55);
    ctx.lineTo(sx + 8, -46);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  // Golden molten belly bands
  ctx.fillStyle = '#FDBA74';
  for (let bx = -18; bx <= 14; bx += 10) {
    ctx.fillRect(bx, -23, 7, 5);
  }

  // Clawed Dragon Legs (tucked forward menacingly)
  for (const lx of [-14, 10]) {
    drawDetailBox(ctx, lx, -21, 11, 16, '#991B1B', '#EF4444', '#450A0A', '#0F172A', 3);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(lx + 1, -7, 3, 4);
    ctx.fillRect(lx + 6, -7, 3, 4);
  }

  // Long Neck + Fierce Horned Dragon Head
  const roarOpen = state === 'STRIKE' ? Math.sin(attackProgress * Math.PI) * 11 : state === 'WINDUP' ? 6 : 0;
  ctx.save();
  ctx.translate(22, -46);
  // Neck
  drawDetailBox(ctx, -8, -8, 18, 22, '#B91C1C', '#F97316', '#7F1D1D', '#0F172A', 4);
  // Upper Jaw / Snout
  drawDetailBox(ctx, 2, -18, 32, 16, '#DC2626', '#FCA5A5', '#7F1D1D', '#0F172A', 4, 2.2);
  // Swept Golden Dragon Horns
  ctx.fillStyle = '#FACC15';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(6, -18);
  ctx.lineTo(-10, -34);
  ctx.lineTo(1, -28);
  ctx.lineTo(14, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Glowing Golden-White Dragon Eye
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(14, -13, 6, 5);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(17, -12, 2.5, 2.5);
  // Fiery mouth glow inside jaw when roaring!
  if (roarOpen > 1) {
    ctx.fillStyle = '#F97316';
    ctx.fillRect(12, -3, 20, roarOpen + 4);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(18, -1, 12, roarOpen);
  }
  // Lower Jaw
  ctx.save();
  ctx.translate(6, -2);
  ctx.rotate(roarOpen * 0.045);
  drawDetailBox(ctx, 0, 0, 26, 8, '#991B1B', '#EF4444', '#450A0A', '#0F172A', 2.5, 1.8);
  // White teeth
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(14, -3, 3.5, 4);
  ctx.fillRect(20, -3, 3.5, 4);
  ctx.restore();
  ctx.restore();

  // Heroic Rider: Bom (7★ Crimson Red Dragon Armor)
  ctx.save();
  ctx.translate(-2, -40);
  ctx.scale(0.62, 0.62);
  drawBomRiderOrHumanoid(ctx, 7, time, state, attackProgress, angry, blink, true);
  ctx.restore();

  // Front Articulated Wing (vivid crimson-orange membrane + gold bone trim)
  ctx.save();
  ctx.translate(-2, -36);
  ctx.rotate(-0.18 + wingFlap * 0.48);
  // Membrane
  const wingGrad = ctx.createLinearGradient(-44, -36, 4, 6);
  wingGrad.addColorStop(0, '#FACC15');
  wingGrad.addColorStop(0.35, '#F97316');
  wingGrad.addColorStop(1, '#991B1B');
  ctx.fillStyle = wingGrad;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-42, -38);
  ctx.lineTo(-56, -12);
  ctx.lineTo(-38, -8);
  ctx.lineTo(-32, 8);
  ctx.lineTo(-16, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Wing bone rib lines
  ctx.strokeStyle = '#450A0A';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-42, -38);
  ctx.moveTo(-18, -15);
  ctx.lineTo(-38, -8);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function drawChibiBom(
  ctx: CanvasRenderingContext2D,
  star: number,
  time: number,
  state: ActorAnimState,
  attackProgress: number,
  angry: boolean,
  blink: boolean
) {
  const s = Math.max(1, Math.min(7, Math.floor(star || 1)));
  if (s === 7) {
    drawBomDragonMount(ctx, time, state, attackProgress, angry, blink);
    return;
  }
  if (s === 6) {
    drawBomRavagerMount(ctx, time, state, attackProgress, angry, blink);
    return;
  }
  drawBomRiderOrHumanoid(ctx, s, time, state, attackProgress, angry, blink, false);
}
