import React, { useEffect, useRef } from "react";

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  opacity: number;
}

export default function SnowfallBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const flakeCount = Math.min(120, Math.max(50, Math.floor(width / 14)));
    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.5 + 1,
      speedY: Math.random() * 1.2 + 0.5,
      speedX: (Math.random() - 0.5) * 0.6,
      opacity: Math.random() * 0.55 + 0.25,
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const flake = flakes[i];
        flake.y += flake.speedY;
        flake.x += flake.speedX + Math.sin(flake.y * 0.01) * 0.25;

        if (flake.y > height + flake.radius) {
          flake.y = -flake.radius;
          flake.x = Math.random() * width;
        }
        if (flake.x > width + flake.radius) {
          flake.x = -flake.radius;
        } else if (flake.x < -flake.radius) {
          flake.x = width + flake.radius;
        }

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const flakesChars = ["❅", "❅", "❆", "❄", "❅", "❆", "❄", "❅", "❆", "❄"];

  return (
    <>
      <style>{`
        @keyframes snowflakes-fall {
          0% { translate: 0 -10vh; }
          100% { translate: 0 100vh; }
        }
        @keyframes snowflakes-shake {
          0% { transform: translateX(0px); }
          50% { transform: translateX(80px); }
          100% { transform: translateX(0px); }
        }
        .snowflake-char {
          position: fixed;
          top: -10%;
          z-index: 1;
          color: #fff;
          font-size: 1em;
          text-shadow: 0 0 1px #000;
          user-select: none;
          pointer-events: none;
          animation-name: snowflakes-fall, snowflakes-shake;
          animation-duration: 10s, 3s;
          animation-timing-function: linear, ease-in-out;
          animation-iteration-count: infinite, infinite;
          animation-play-state: running, running;
        }
        .snowflake-char:nth-of-type(1) { left: 1%; animation-delay: 0s, 0s; }
        .snowflake-char:nth-of-type(2) { left: 10%; animation-delay: 1s, 1s; }
        .snowflake-char:nth-of-type(3) { left: 20%; animation-delay: 6s, 0.5s; }
        .snowflake-char:nth-of-type(4) { left: 30%; animation-delay: 4s, 2s; }
        .snowflake-char:nth-of-type(5) { left: 40%; animation-delay: 2s, 2s; }
        .snowflake-char:nth-of-type(6) { left: 50%; animation-delay: 8s, 3s; }
        .snowflake-char:nth-of-type(7) { left: 60%; animation-delay: 6s, 2s; }
        .snowflake-char:nth-of-type(8) { left: 70%; animation-delay: 2.5s, 1s; }
        .snowflake-char:nth-of-type(9) { left: 80%; animation-delay: 1s, 0s; }
        .snowflake-char:nth-of-type(10) { left: 90%; animation-delay: 3s, 1.5s; }
        @media (prefers-reduced-motion: reduce) {
          .snowflake-char { display: none; }
        }
      `}</style>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none z-[1]"
      />
      <div className="snowflakes" aria-hidden="true">
        {flakesChars.map((char, idx) => (
          <div key={idx} className="snowflake-char">
            {char}
          </div>
        ))}
      </div>
    </>
  );
}
