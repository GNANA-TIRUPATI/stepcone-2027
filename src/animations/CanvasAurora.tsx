import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import { prefersReducedMotion } from './gsapConfig';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: 'blue' | 'green' | 'gold';
}

export function CanvasAurora() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { mode, lite } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (lite || prefersReducedMotion()) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = Math.min(42, Math.max(18, Math.floor(width / 36)));
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.32,
      r: 1.3 + (i % 3) * 0.6,
      hue: i % 5 === 0 ? 'gold' : i % 2 === 0 ? 'blue' : 'green',
    }));

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize, { passive: true });

    const colors =
      mode === 'light'
        ? { blue: 'rgba(37,99,235,0.45)', green: 'rgba(22,163,74,0.42)', gold: 'rgba(180,83,9,0.35)', line: 'rgba(37,99,235,0.08)' }
        : { blue: 'rgba(92,192,255,0.55)', green: 'rgba(111,220,122,0.5)', gold: 'rgba(242,193,78,0.4)', line: 'rgba(92,192,255,0.08)' };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = colors[p.hue];
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = colors.line;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [mode, lite]);

  return (
    <div className="lc--fixed" aria-hidden="true">
      <div className="lc-glow lc-glow--genesis" />
      <div className="lc-glow lc-glow--regenesis" />
      <canvas ref={canvasRef} className="lc-canvas" />
    </div>
  );
}
