import { useEffect, useRef, useState } from "react";

function isTouchDevice() {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 768 || "ontouchstart" in window || navigator.maxTouchPoints > 0;
}

export default function CustomCursor() {
  const [touchDevice] = useState(isTouchDevice);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const ringLabelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (touchDevice) return;

    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let x = -100;
    let y = -100;
    let ringX = -100;
    let ringY = -100;
    let ringSize = 44;
    let targetRingSize = 44;
    let visible = false;
    let frameId = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const draw = () => {
      frameId = 0;
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (!visible) return;

      context.beginPath();
      context.arc(x, y, 4, 0, Math.PI * 2);
      context.fillStyle = "#e9262a";
      context.fill();

      const ring = ringRef.current;
      if (!ring) return;

      ringX += (x - ringX) * 0.18;
      ringY += (y - ringY) * 0.18;
      ringSize += (targetRingSize - ringSize) * 0.2;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      ring.style.width = `${ringSize}px`;
      ring.style.height = `${ringSize}px`;
      ring.style.marginLeft = `${-ringSize / 2}px`;
      ring.style.marginTop = `${-ringSize / 2}px`;

      const stillMoving = Math.abs(x - ringX) > 0.2 || Math.abs(y - ringY) > 0.2 || Math.abs(targetRingSize - ringSize) > 0.3;
      if (visible && stillMoving) scheduleDraw();
    };

    const scheduleDraw = () => {
      if (!frameId) frameId = window.requestAnimationFrame(draw);
    };

    const handleMouseMove = (event: MouseEvent) => {
      x = event.clientX;
      y = event.clientY;
      visible = true;
      const target = event.target instanceof Element ? event.target : null;
      const interactive = target?.closest("a, button, [role='button'], .cursor-pointer, [data-interactive]");
      const label = target?.closest<HTMLElement>("[data-cursor-label]")?.dataset.cursorLabel ?? "";
      targetRingSize = label ? 104 : interactive ? 76 : 44;

      if (ringRef.current) {
        ringRef.current.style.opacity = "1";
        ringRef.current.style.background = label
          ? "linear-gradient(135deg, #e9262a, #ff5a2a)"
          : interactive ? "rgba(233, 38, 42, 0.12)" : "transparent";
        ringRef.current.style.borderColor = label
          ? "transparent"
          : interactive ? "rgba(233, 38, 42, 0.8)" : "rgba(233, 38, 42, 0.55)";
        ringRef.current.style.boxShadow = interactive ? "0 0 22px rgba(233, 38, 42, 0.16)" : "none";
      }
      if (ringLabelRef.current) ringLabelRef.current.textContent = label;
      scheduleDraw();
    };

    const handleMouseLeave = () => {
      visible = false;
      if (ringRef.current) ringRef.current.style.opacity = "0";
      scheduleDraw();
    };

    document.documentElement.classList.add("cursor-none-global");
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    resize();

    return () => {
      document.documentElement.classList.remove("cursor-none-global");
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [touchDevice]);

  if (touchDevice) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[99999] select-none" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />
      <div
        ref={ringRef}
        className="absolute left-0 top-0 flex items-center justify-center rounded-full border pointer-events-none will-change-transform"
        style={{
          width: 44,
          height: 44,
          marginLeft: -22,
          marginTop: -22,
          opacity: 0,
          borderColor: "rgba(233, 38, 42, 0.55)",
          transition: "opacity .2s, background .35s, border-color .35s, box-shadow .35s",
        }}
      >
        <span
          ref={ringLabelRef}
          className="px-2 text-[10px] font-bold tracking-[0.08em] uppercase whitespace-nowrap text-white"
        />
      </div>
    </div>
  );
}
