import { useEffect, useRef } from 'react';
import { ChibiKind, drawChibiCharacter } from '../engine2d/chibiRenderer';
import { ActorAnimState } from '../types/game';

interface ChibiPortraitProps {
  kind: ChibiKind;
  size?: number;
  width?: number;
  height?: number;
  anchorXRatio?: number;
  anchorYRatio?: number;
  animate?: boolean;
  scale?: number;
  state?: ActorAnimState;
  tierLevel?: number;
}

export function ChibiPortrait({
  kind,
  size = 76,
  width,
  height,
  anchorXRatio = 0.5,
  anchorYRatio = 0.86,
  animate = true,
  scale = 0.72,
  state = 'IDLE',
  tierLevel = 1,
}: ChibiPortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const w = width ?? size;
  const h = height ?? size;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const start = performance.now();

    const drawFrame = (now: number) => {
      const t = (now - start) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      drawChibiCharacter(ctx, {
        kind,
        x: w * anchorXRatio,
        y: h * anchorYRatio,
        facing: 1,
        state,
        time: t,
        attackProgress: state === 'STRIKE' ? (t * 1.4) % 1 : 0,
        recoil: 0,
        flash: 0,
        scale,
        tierLevel,
      });

      if (animate) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    if (animate) {
      raf = requestAnimationFrame(drawFrame);
    } else {
      drawFrame(start);
    }

    return () => cancelAnimationFrame(raf);
  }, [kind, w, h, anchorXRatio, anchorYRatio, animate, scale, state, tierLevel]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: `${w}px`, height: `${h}px` }}
      className="block shrink-0"
    />
  );
}
