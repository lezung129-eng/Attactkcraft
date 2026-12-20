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
    rr(
      ctx,
      x + 1,
      y + h - Math.max(3, h * 0.24),
      Math.max(2, w - 2),
      Math.max(3, h * 0.24),
      Math.max(1, radius - 1)
    );
    ctx.fill();
  }

  if (topHi) {
    ctx.fillStyle = topHi;
    rr(
      ctx,
      x + 1.5,
      y + 1.5,
      Math.max(2, w - 3),
      Math.max(2, Math.min(7, h * 0.24)),
      Math.max(1, radius - 1)
    );
    ctx.fill();
  }

  ctx.strokeStyle = outline;
  ctx.lineWidth = lineWidth;
  rr(ctx, x, y, w, h, radius);
  ctx.stroke();
}

function drawStickWeapon(ctx: CanvasRenderingContext2D) {
  drawDetailBox(ctx, 2, 12, 22, 4.5, '#92400E', '#D97706', '#451A03', '#0F172A', 1.5, 1.6);
  // Tiny leaf twig accent
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(18, 9, 4, 4);
}

function drawBowWeapon(ctx: CanvasRenderingContext2D, drawPull: number) {
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(8, 16, 15, -1.15, 1.15);
  ctx.stroke();
  ctx.strokeStyle = '#F8FAFC';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(14, 2);
  ctx.lineTo(10 - drawPull * 8, 16);
  ctx.lineTo(14, 30);
  ctx.stroke();
  // Loaded arrow
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(10 - drawPull * 8, 14.5, 22, 3);
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.moveTo(31 - drawPull * 8, 12);
  ctx.lineTo(38 - drawPull * 8, 16);
  ctx.lineTo(31 - drawPull * 8, 20);
  ctx.closePath();
  ctx.fill();
}

function drawCrossbowWeapon(ctx: CanvasRenderingContext2D, time: number) {
  // Stock & iron body
  drawDetailBox(ctx, -1, 12, 28, 6.5, '#64748B', '#E2E8F0', '#334155', '#0F172A', 1.8, 1.8);
  // Horizontal prod limbs
  drawDetailBox(ctx, 18, 1, 6, 29, '#94A3B8', '#FFFFFF', '#475569', '#0F172A', 2, 1.8);
  // String
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(20, 2);
  ctx.lineTo(10, 15);
  ctx.lineTo(20, 28);
  ctx.stroke();
  // Glowing iron bolt
  ctx.fillStyle = Math.sin(time * 12) > 0 ? '#67E8F9' : '#38BDF8';
  ctx.fillRect(12, 13.8, 24, 3);
}

function drawGoldenAxeWeapon(ctx: CanvasRenderingContext2D, time: number) {
  // Handle
  drawDetailBox(ctx, -2, 13, 30, 5, '#78350F', '#D97706', '#451A03', '#0F172A', 1.5, 1.8);
  // Radiant golden double axe blade
  ctx.save();
  ctx.globalAlpha = 0.25 + Math.sin(time * 9) * 0.1;
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(24, 15.5, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawDetailBox(ctx, 17, 3, 14, 25, '#FACC15', '#FEF9C3', '#B45309', '#0F172A', 4, 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(28, 6, 2.5, 19);
}

function drawAirKissHeart(ctx: CanvasRenderingContext2D, time: number) {
  const bob = Math.sin(time * 8) * 3;
  ctx.save();
  ctx.translate(22, 14 + bob);
  ctx.fillStyle = '#F472B6';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-10, -2, -10, -10, 0, -4);
  ctx.bezierCurveTo(10, -10, 10, -2, 0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FBCFE8';
  ctx.fillRect(-3.5, -3.5, 3, 3);
  ctx.restore();
}

function drawMinigunWeapon(ctx: CanvasRenderingContext2D, time: number, firing: boolean) {
  // Heavy futuristic 6-barrel Gatling minigun!
  drawDetailBox(ctx, -4, 6, 22, 18, '#1E293B', '#475569', '#020617', '#0F172A', 3, 2);
  // Top carry handle & glowing magenta power core
  drawDetailBox(ctx, 0, 1, 14, 5, '#E879F9', '#F5D0FE', '#86198F', '#0F172A', 1.5, 1.4);
  // 6 spinning metallic barrels
  const spinOff = Math.sin(time * (firing ? 45 : 8)) * 1.6;
  for (let b = 0; b < 3; b++) {
    const by = 8.5 + b * 5 + (b === 1 ? 0 : spinOff * 0.4);
    drawDetailBox(ctx, 18, by, 26, 3.8, '#94A3B8', '#F8FAFC', '#334155', '#0F172A', 1, 1.3);
  }
  // Barrel clamp bands
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(26, 7.5, 4, 15.5);
  ctx.fillRect(38, 7.5, 4, 15.5);

  if (firing) {
    const flash = 8 + Math.sin(time * 50) * 4;
    const g = ctx.createRadialGradient(48, 15, 1, 48, 15, flash + 6);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.45, '#FDE047');
    g.addColorStop(1, 'rgba(249,115,22,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(48, 15, flash + 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAngelWandWeapon(ctx: CanvasRenderingContext2D, time: number) {
  // Radiant pearl-gold staff wand
  drawDetailBox(ctx, -4, 13.5, 36, 4.5, '#FEF08A', '#FFFFFF', '#CA8A04', '#0F172A', 1.5, 1.8);
  // Floating rainbow halo sparkles around tip
  ctx.save();
  ctx.translate(34, 15.5);
  ctx.rotate(time * 4);
  ctx.fillStyle = `hsl(${(time * 160) % 360}, 95%, 72%)`;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11);
    ctx.lineTo(Math.cos(a + Math.PI / 5) * 4.5, Math.sin(a + Math.PI / 5) * 4.5);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawChibiKanh(
  ctx: CanvasRenderingContext2D,
  star: number,
  time: number,
  state: ActorAnimState,
  attackProgress: number,
  angry: boolean,
  blink: boolean
) {
  const s = Math.max(1, Math.min(7, Math.floor(star || 1)));
  const walkSwing = state === 'WALK' ? Math.sin(time * 11) * 0.56 : 0;
  const hoverY = s === 7 ? -10 + Math.sin(time * 4.2) * 4 : 0;

  ctx.save();
  ctx.translate(0, hoverY);

  // 7★ Celestial Angel Giant Wings & Rainbow Aura
  if (s === 7) {
    const wingFlap = Math.sin(time * (state === 'STRIKE' ? 12 : 6.5));
    // Radiant healing aura behind Angel
    const ag = ctx.createRadialGradient(0, -34, 4, 0, -34, 54);
    ag.addColorStop(0, 'rgba(255,255,255,0.45)');
    ag.addColorStop(0.55, 'rgba(103,232,249,0.22)');
    ag.addColorStop(1, 'rgba(52,211,153,0)');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(0, -34, 54, 0, Math.PI * 2);
    ctx.fill();

    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 10, -32);
      ctx.scale(side, 1);
      ctx.rotate(-0.12 + wingFlap * 0.25);
      // Outer golden-white feathered wing
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(36, -28);
      ctx.lineTo(50, -10);
      ctx.lineTo(38, 0);
      ctx.lineTo(42, 12);
      ctx.lineTo(24, 10);
      ctx.lineTo(14, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Inner gold trim feathers
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(10, -8, 16, 5);
      ctx.fillRect(14, 0, 14, 4);
      ctx.restore();
    }
  }

  // Palettes per Star Tier
  const pal =
    s === 7
      ? {
          skin: '#F3C8AE',
          hair: '#FDE047',
          hairHi: '#FFFFFF',
          shirt: '#F8FAFC',
          shirtHi: '#FFFFFF',
          shirtShade: '#BAE6FD',
          pants: '#E0F2FE',
          trim: '#FACC15',
          eye: '#06B6D4',
        }
      : s === 6
        ? {
            // Bold Badass Street-Commander 6-barrel Biker!
            skin: '#F0BEA0',
            hair: '#EC4899',
            hairHi: '#FBCFE8',
            shirt: '#18181B',
            shirtHi: '#3F3F46',
            shirtShade: '#09090B',
            pants: '#09090B',
            trim: '#FACC15',
            eye: '#F472B6',
          }
        : s === 5
          ? {
              // Fashionable Trendy Air-Kiss Idol!
              skin: '#F4C6AA',
              hair: '#FB7185',
              hairHi: '#FECDD3',
              shirt: '#FFFFFF',
              shirtHi: '#FDF2F8',
              shirtShade: '#FBCFE8',
              pants: '#F472B6',
              trim: '#EC4899',
              eye: '#BE185D',
            }
          : s === 4
            ? {
                // Golden Armor + Throwing Axe
                skin: '#F0BE9D',
                hair: '#EA8841',
                hairHi: '#FDBA74',
                shirt: '#FACC15',
                shirtHi: '#FEF9C3',
                shirtShade: '#A16207',
                pants: '#CA8A04',
                trim: '#FEF08A',
                eye: '#15803D',
              }
            : s === 3
              ? {
                  // Iron Armor + Crossbow
                  skin: '#F0BE9D',
                  hair: '#EA8841',
                  hairHi: '#FDBA74',
                  shirt: '#94A3B8',
                  shirtHi: '#F1F5F9',
                  shirtShade: '#475569',
                  pants: '#64748B',
                  trim: '#CBD5E1',
                  eye: '#15803D',
                }
              : s === 2
                ? {
                    // Ranger Bow Archer
                    skin: '#F0BE9D',
                    hair: '#EA8841',
                    hairHi: '#FDBA74',
                    shirt: '#15803D',
                    shirtHi: '#4ADE80',
                    shirtShade: '#14532D',
                    pants: '#57534E',
                    trim: '#A3E635',
                    eye: '#15803D',
                  }
                : {
                    // 1★ Classic Minecraft Alex!
                    skin: '#F2C19E',
                    hair: '#E57D35',
                    hairHi: '#FDBA74',
                    shirt: '#70B237',
                    shirtHi: '#A3E635',
                    shirtShade: '#4D7C0F',
                    pants: '#6D4C41',
                    trim: '#8D6E63',
                    eye: '#2E7D32',
                  };

  // Cape for 4★..6★
  if (s >= 4 && s <= 6) {
    const fl = Math.sin(time * (state === 'WALK' ? 14 : 6)) * 0.14;
    ctx.save();
    ctx.translate(-9, -34);
    ctx.rotate(0.22 + fl);
    drawDetailBox(
      ctx,
      -9,
      0,
      11,
      24,
      s === 6 ? '#BE185D' : s === 5 ? '#F472B6' : '#B91C1C',
      undefined,
      undefined,
      '#0F172A',
      2.5,
      1.8
    );
    ctx.restore();
  }

  // Legs (or floating gown for 7★ Angel)
  if (s === 7) {
    drawDetailBox(ctx, -13, -18, 26, 20, '#FFFFFF', '#E0F2FE', '#BAE6FD', '#0F172A', 5, 2);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-12, -3, 24, 4);
  } else {
    for (const [lx, sgn] of [
      [-5, -1],
      [5, 1],
    ] as const) {
      ctx.save();
      ctx.translate(lx, -14);
      ctx.rotate(walkSwing * sgn);
      drawDetailBox(ctx, -4, 0, 9, 14, pal.pants, s >= 3 ? pal.shirtHi : undefined, '#0F172A', '#0F172A', 2);
      drawDetailBox(ctx, -4.5, 9, 10, 5, s === 6 ? '#FACC15' : s >= 3 ? pal.trim : '#5C4033', undefined, undefined, '#0F172A', 1.5);
      ctx.restore();
    }
  }

  // Back arm
  ctx.save();
  ctx.translate(9, -32);
  ctx.rotate(-walkSwing * 0.55);
  drawDetailBox(ctx, -3, 0, 8, 15, pal.shirt, pal.shirtHi, pal.shirtShade, '#0F172A', 2);
  drawDetailBox(ctx, -2.5, 11.5, 7, 5, pal.skin, undefined, undefined, '#0F172A', 1.5, 1.5);
  ctx.restore();

  // Torso (slim Alex-style silhouette + fashion details)
  drawDetailBox(ctx, -11, -36, 22, 23, pal.shirt, pal.shirtHi, pal.shirtShade, '#0F172A', 4);
  ctx.fillStyle = pal.trim;
  if (s === 5) {
    // Fashionable ribbon bow & pleated skirt trim
    ctx.fillRect(-11, -18, 22, 5);
    ctx.fillStyle = '#EC4899';
    ctx.fillRect(-4, -33, 8, 5);
  } else if (s === 6) {
    // Cool badass cross-strap & gold belt buckle
    ctx.fillStyle = '#E879F9';
    ctx.fillRect(-10, -34, 20, 3);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-3, -18, 8, 4.5);
  } else if (s === 7) {
    // Angel emerald-gold crest gem
    ctx.fillRect(-4, -32, 8, 12);
    ctx.fillStyle = '#34D399';
    ctx.fillRect(-2.5, -29, 5, 5);
  } else {
    ctx.fillRect(-11, -18, 22, 4);
  }

  // HEAD
  const headY = -70;
  // Side Alex ponytail falling over shoulder
  if (s <= 5) {
    drawDetailBox(ctx, -20, headY + 12, 9, 26, pal.hair, pal.hairHi, undefined, '#0F172A', 3, 1.8);
  } else {
    // Long flowing hair behind 6★/7★
    drawDetailBox(ctx, -21, headY + 8, 42, 28, pal.hair, pal.hairHi, undefined, '#0F172A', 5, 1.8);
  }

  drawDetailBox(ctx, -17, headY, 34, 34, pal.skin, '#FBE2D0', '#D49E7E', '#0F172A', 6);

  // Rosy cheeks
  ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
  ctx.fillRect(-10, headY + 21, 5.5, 3);
  ctx.fillRect(10, headY + 21, 5.5, 3);

  // Hair bangs / Helm / Halo / Beret
  if (s <= 2) {
    drawDetailBox(ctx, -18, headY - 3, 36, 12, pal.hair, pal.hairHi, undefined, '#0F172A', 4);
    ctx.fillRect(-17, headY + 7, 8, 9);
    if (s === 2) {
      // Emerald ranger feather headband
      ctx.fillStyle = '#4ADE80';
      ctx.fillRect(-18, headY + 5, 36, 4);
    }
  } else if (s === 3 || s === 4) {
    // Iron or Gold Valkyrie Helm
    drawDetailBox(ctx, -18.5, headY - 4, 37, 14, pal.shirt, pal.shirtHi, pal.shirtShade, '#0F172A', 4);
    ctx.fillStyle = pal.trim;
    ctx.fillRect(-2, headY - 8, 8, 9);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-2, headY - 8, 8, 9);
  } else if (s === 5) {
    // Trendy Pink Fashion Beret + Bangs
    drawDetailBox(ctx, -18, headY - 3, 36, 11, pal.hair, pal.hairHi, undefined, '#0F172A', 4);
    drawDetailBox(ctx, -20, headY - 12, 34, 11, '#F472B6', '#FBCFE8', '#BE185D', '#0F172A', 5, 2);
    // Cute heart hairpin
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(6, headY - 1, 5, 5);
  } else if (s === 6) {
    // Badass Spiky Magenta Hair + Dark Neon Visor Shades!
    drawDetailBox(ctx, -18.5, headY - 5, 37, 13, pal.hair, pal.hairHi, undefined, '#0F172A', 4);
    drawDetailBox(ctx, -14, headY + 13, 31, 9, '#0F172A', '#E879F9', '#020617', '#0F172A', 2.5, 1.8);
    ctx.fillStyle = '#22D3EE';
    ctx.fillRect(-10, headY + 15, 22, 3);
  } else {
    // 7★ Angel Flowing Gold Hair + Floating Rainbow Halo!
    drawDetailBox(ctx, -18, headY - 4, 36, 12, pal.hair, pal.hairHi, undefined, '#0F172A', 4);
    const haloY = headY - 14 + Math.sin(time * 5) * 2;
    ctx.strokeStyle = `hsl(${(time * 160) % 360}, 95%, 68%)`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, haloY, 17, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // Expressive Eyes (except behind 6★ visor shades)
  if (s !== 6) {
    for (const dx of [-5, 10]) {
      const ey = headY + 18;
      if (blink) {
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(dx - 3, ey);
        ctx.lineTo(dx + 3, ey);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(dx - 3.5, ey - 3.5, 7, 7);
        ctx.fillStyle = pal.eye;
        ctx.fillRect(dx - 1.5, ey - 2.5, 4.5, 5.5);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(dx - 2.5, ey - 3, 2, 2);
        if (angry && s < 5) {
          ctx.strokeStyle = '#0F172A';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(dx - 4, ey - 5);
          ctx.lineTo(dx + 4, ey - 3.5);
          ctx.stroke();
        }
      }
    }
  }

  // Cute Smile / Kissy Lips for 5★
  if (s === 5) {
    ctx.fillStyle = '#EC4899';
    ctx.fillRect(1, headY + 25, 6, 3.5);
  } else {
    ctx.fillStyle = '#B45309';
    ctx.fillRect(0, headY + 25, 8, 2.2);
  }

  // Front Weapon Arm
  let armRot = -1.42;
  let kickX = 0;
  if (state === 'WINDUP' || state === 'STRIKE') {
    if (s === 7) {
      // Majestic angel wand sweep!
      armRot =
        attackProgress < 0.4
          ? -2.3 * (attackProgress / 0.4) - 0.5
          : -1.1 + Math.sin(attackProgress * Math.PI) * 0.4;
    } else if (s === 6) {
      // Recoil rumble from 6-barrel minigun!
      armRot = -1.5;
      kickX = attackProgress > 0.35 && attackProgress < 0.72 ? -3.5 + Math.sin(time * 60) * 1.5 : 0;
    } else if (s === 5) {
      // Graceful hand blow kiss forward
      armRot = -1.5 + Math.sin(attackProgress * Math.PI) * 0.25;
      kickX = 4 * Math.sin(attackProgress * Math.PI);
    } else if (s === 4 || s === 1) {
      // Throwing axe / stick overhand whip!
      armRot =
        attackProgress < 0.36
          ? -2.5 * (attackProgress / 0.36)
          : -2.5 + 1.8 * ((attackProgress - 0.36) / 0.64);
    } else {
      armRot = -1.52;
      kickX = attackProgress > 0.42 && attackProgress < 0.6 ? -3 : 0;
    }
  } else if (s === 1 || s === 4) {
    armRot = -0.6;
  }

  ctx.save();
  ctx.translate(-4 + kickX, -31);
  ctx.rotate(armRot);
  drawDetailBox(ctx, -3.5, 0, 8.5, 16, pal.shirt, pal.shirtHi, pal.shirtShade, '#0F172A', 2);
  drawDetailBox(ctx, -3.5, 11.5, 8.5, 6, pal.skin, undefined, undefined, '#0F172A', 1.8);

  if (s === 1) drawStickWeapon(ctx);
  else if (s === 2) drawBowWeapon(ctx, state === 'WINDUP' || state === 'STRIKE' ? attackProgress : 0.2);
  else if (s === 3) drawCrossbowWeapon(ctx, time);
  else if (s === 4) drawGoldenAxeWeapon(ctx, time);
  else if (s === 5) drawAirKissHeart(ctx, time);
  else if (s === 6) drawMinigunWeapon(ctx, time, state === 'STRIKE' && attackProgress > 0.3 && attackProgress < 0.78);
  else drawAngelWandWeapon(ctx, time);

  ctx.restore();
  ctx.restore();
}
