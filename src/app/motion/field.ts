/**
 * The hero's dot field: a grid of points that light up around the pointer and breathe slowly.
 * Canvas 2D, paused off screen and when the tab is hidden.
 */

/** 1 at the pointer, 0 at `radius` and beyond, with a smooth (smoothstep) falloff. */
export function glow(distance: number, radius: number): number {
  if (distance >= radius) return 0;
  const t = 1 - distance / radius;
  return t * t * (3 - 2 * t);
}

const GAP = 28;
const RADIUS = 180;

export function startField(canvas: HTMLCanvasElement, colors: { dot: string; hot: string }): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  let width = 0;
  let height = 0;
  let dpr = 1;
  let frame = 0;
  let visible = true;
  const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = (time: number) => {
    frame = 0;
    pointer.x += (pointer.tx - pointer.x) * 0.12;
    pointer.y += (pointer.ty - pointer.y) * 0.12;
    ctx.clearRect(0, 0, width, height);
    const wave = time / 1600;
    for (let y = GAP / 2; y < height; y += GAP) {
      for (let x = GAP / 2; x < width; x += GAP) {
        const g = glow(Math.hypot(x - pointer.x, y - pointer.y), RADIUS);
        const breathe = 0.5 + 0.5 * Math.sin(wave + x * 0.012 + y * 0.018);
        const size = 1 + g * 2.2;
        ctx.globalAlpha = 0.16 + breathe * 0.14 + g * 0.7;
        ctx.fillStyle = g > 0.05 ? colors.hot : colors.dot;
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
    }
    ctx.globalAlpha = 1;
    if (visible) frame = requestAnimationFrame(draw);
  };

  const start = () => {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const move = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointer.tx = e.clientX - rect.left;
    pointer.ty = e.clientY - rect.top;
  };
  const leave = () => {
    pointer.tx = pointer.ty = -9999;
  };
  const onVisibility = () => (document.hidden ? stop() : start());
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  });

  resize();
  observer.observe(canvas);
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerleave', leave);
  document.addEventListener('visibilitychange', onVisibility);
  start();

  return () => {
    stop();
    observer.disconnect();
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', move);
    document.removeEventListener('pointerleave', leave);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
