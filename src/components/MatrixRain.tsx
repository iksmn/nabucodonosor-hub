import { useEffect, useRef } from 'react';

interface MatrixRainProps {
  dark: boolean;
}

const GLYPHS = '01アイウエオカキクケコサシスセソタチツテトナニヌネノSQLNETC#<>/{}[]';

export function MatrixRain({ dark }: MatrixRainProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const fontSize = 14;
    let columns = 0;
    let drops: number[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      columns = Math.floor(canvas.width / fontSize);
      drops = Array.from({ length: columns }, () => Math.random() * -40);
    };

    resize();
    window.addEventListener('resize', resize);

    let lastFrame = 0;
    const draw = (ts: number) => {
      animId = window.requestAnimationFrame(draw);
      if (ts - lastFrame < 55) return;
      lastFrame = ts;

      ctx.fillStyle = dark ? 'rgba(5, 8, 15, 0.14)' : 'rgba(241, 245, 249, 0.22)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px "JetBrains Mono", monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        if (dark) {
          ctx.fillStyle = Math.random() > 0.88 ? 'rgba(0, 240, 255, 0.55)' : 'rgba(0, 255, 102, 0.28)';
        } else {
          ctx.fillStyle = 'rgba(2, 132, 199, 0.16)';
        }

        ctx.fillText(text, x, y);

        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i] += 1;
      }
    };

    animId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [dark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none opacity-80"
    />
  );
}
