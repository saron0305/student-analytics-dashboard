import { useEffect, useRef } from 'react';

export default function MouseGlow() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const points = [];
    const sparkles = [];
    const colors = ['#FF4D7D', '#7B61FF', '#00D4FF', '#00E676', '#FFB300'];

    const handleMouseMove = (e) => {
      // Shooting star trail point
      points.push({
        x: e.clientX,
        y: e.clientY,
        life: 1,
      });

      // Chinna sparkles / stardust add panrom
      for (let i = 0; i < 2; i++) {
        sparkles.push({
          x: e.clientX + (Math.random() - 0.5) * 8,
          y: e.clientY + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 1.8,
          vy: (Math.random() - 0.5) * 1.8,
          size: Math.random() * 2.5 + 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          life: 1,
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Draw Shooting Star Tail
      for (let i = 1; i < points.length; i++) {
        const p1 = points[i - 1];
        const p2 = points[i];

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);

        const gradient = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
        gradient.addColorStop(0, `rgba(123, 97, 255, ${p1.life * 0.6})`);
        gradient.addColorStop(0.5, `rgba(255, 77, 125, ${p2.life * 0.8})`);
        gradient.addColorStop(1, `rgba(0, 212, 255, ${p2.life})`);

        ctx.strokeStyle = gradient;
        ctx.lineWidth = p2.life * 12; // Head thick-ah, tail thin-ah
        ctx.lineCap = 'round';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#00D4FF';
        ctx.stroke();
      }

      // Bright white star head at latest mouse position
      if (points.length > 0) {
        const head = points[points.length - 1];
        ctx.beginPath();
        ctx.arc(head.x, head.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#FF4D7D';
        ctx.fill();
      }

      // Fade out trail points
      for (let i = points.length - 1; i >= 0; i--) {
        points[i].life -= 0.04;
        if (points[i].life <= 0) points.splice(i, 1);
      }

      // 2. Draw Sparkles (Stardust)
      ctx.shadowBlur = 8;
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.025;

        if (s.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = s.life;
        ctx.shadowColor = s.color;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
      aria-hidden="true"
    />
  );
}