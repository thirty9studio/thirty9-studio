import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";

export default function HeroVideoBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Buttery-smooth, physics-based springs for mouse coordinates
  // stiffness/damping settings chosen to replicate physical inertia and high-fidelity easing
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 35, damping: 24, mass: 0.6 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Map coordinates to subtle 3D translation & rotation limits
  // Keeps the effects refined and cinematic rather than distracting
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);   // tilt up/down
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);   // tilt left/right
  const translateX = useTransform(smoothX, [-0.5, 0.5], [-45, 45]); // horizontal shift
  const translateY = useTransform(smoothY, [-0.5, 0.5], [-35, 35]); // vertical shift

  // Layered parallax shifts for different glowing blobs behind the ribbed glass
  // This creates a highly realistic fluid refraction parallax depth effect!
  const blob1X = useTransform(smoothX, [-0.5, 0.5], [-120, 120]);
  const blob1Y = useTransform(smoothY, [-0.5, 0.5], [-80, 80]);

  const blob2X = useTransform(smoothX, [-0.5, 0.5], [80, -80]);
  const blob2Y = useTransform(smoothY, [-0.5, 0.5], [60, -60]);

  const blob3X = useTransform(smoothX, [-0.5, 0.5], [-40, 40]);
  const blob3Y = useTransform(smoothY, [-0.5, 0.5], [-30, 30]);

  // Detect mobile and window resize
  useEffect(() => {
    setMounted(true);
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Handle high-performance 120fps mouse coordinate tracking and spotlight updates
  useEffect(() => {
    if (isMobile) return;

    const handleMouseMove = (e: MouseEvent) => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;

      // coordinates mapped from center (range: -0.5 to 0.5)
      const xVal = (e.clientX - rect.left) / width - 0.5;
      const yVal = (e.clientY - rect.top) / height - 0.5;

      mouseX.set(xVal);
      mouseY.set(yVal);

      // Spotlight tracking utilizing CSS variables for direct DOM styling
      if (spotlightRef.current) {
        const xPos = e.clientX - rect.left;
        const yPos = e.clientY - rect.top;
        spotlightRef.current.style.setProperty("--x", `${xPos}px`);
        spotlightRef.current.style.setProperty("--y", `${yPos}px`);
      }
    };

    const handleMouseLeave = () => {
      // return back to perfect center equilibrium upon cursor leave
      mouseX.set(0);
      mouseY.set(0);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);
    
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [isMobile, mouseX, mouseY]);

  // Touch tracking for mobile/tablet devices
  useEffect(() => {
    if (!isMobile) return;

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const touch = e.touches[0];
      const xVal = (touch.clientX - rect.left) / rect.width - 0.5;
      const yVal = (touch.clientY - rect.top) / rect.height - 0.5;

      mouseX.set(xVal);
      mouseY.set(yVal);
    };

    const handleTouchEnd = () => {
      mouseX.set(0);
      mouseY.set(0);
    };

    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd);

    return () => {
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [isMobile, mouseX, mouseY]);

  // Gyroscope-based device orientation movement listener for mobile/tablet 3D parallax
  useEffect(() => {
    if (!isMobile) return;

    let initialBeta: number | null = null;
    let initialGamma: number | null = null;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      const beta = e.beta; // front-back tilt (typically -180 to 180)
      const gamma = e.gamma; // left-right tilt (typically -90 to 90)

      if (beta === null || gamma === null) return;

      // Calibrate reference point on first trigger to adapt to user's starting hand posture
      if (initialBeta === null) {
        initialBeta = beta;
        initialGamma = gamma;
        return;
      }

      let deltaBeta = beta - initialBeta;
      let deltaGamma = gamma - initialGamma;

      // Core angle wraparound guards
      if (deltaBeta > 180) deltaBeta -= 360;
      if (deltaBeta < -185) deltaBeta += 360;
      if (deltaGamma > 90) deltaGamma -= 180;
      if (deltaGamma < -90) deltaGamma += 180;

      // Premium subtle normalization: map up to 12 degrees of hand tilt to full slider coordinates
      const maxTilt = 12;
      const clampedBeta = Math.max(-maxTilt, Math.min(maxTilt, deltaBeta));
      const clampedGamma = Math.max(-maxTilt, Math.min(maxTilt, deltaGamma));

      const targetX = (clampedGamma / maxTilt) * 0.5;
      const targetY = (clampedBeta / maxTilt) * 0.5;

      mouseX.set(targetX);
      mouseY.set(targetY);
    };

    // Safe permission initiator accommodating iOS Secure Context prompt patterns
    const initDeviceOrientation = async () => {
      const DeviceOrientation = DeviceOrientationEvent as any;
      if (
        typeof DeviceOrientation !== "undefined" &&
        typeof DeviceOrientation.requestPermission === "function"
      ) {
        try {
          const state = await DeviceOrientation.requestPermission();
          if (state === "granted") {
            window.addEventListener("deviceorientation", handleOrientation);
          }
        } catch (err) {
          console.warn("DeviceOrientation auto-prompt rejected or blocked (requires user gesture):", err);
          window.addEventListener("deviceorientation", handleOrientation);
        }
      } else {
        // Standard Android Chrome or fallback browsers
        window.addEventListener("deviceorientation", handleOrientation);
      }
    };

    initDeviceOrientation();

    // Attach active click and touch handlers to transparently grant permission on iOS during user tap
    let gestureActive = false;
    const handleGesturePermission = async () => {
      if (gestureActive) return;
      const DeviceOrientation = DeviceOrientationEvent as any;
      if (
        typeof DeviceOrientation !== "undefined" &&
        typeof DeviceOrientation.requestPermission === "function"
      ) {
        try {
          gestureActive = true;
          const state = await DeviceOrientation.requestPermission();
          if (state === "granted") {
            window.removeEventListener("deviceorientation", handleOrientation);
            window.addEventListener("deviceorientation", handleOrientation);
          }
        } catch (e) {
          console.warn("Orientation gesture grant exception:", e);
        }
      }
      window.removeEventListener("touchstart", handleGesturePermission);
      window.removeEventListener("click", handleGesturePermission);
    };

    window.addEventListener("touchstart", handleGesturePermission, { passive: true });
    window.addEventListener("click", handleGesturePermission, { passive: true });

    return () => {
      window.removeEventListener("deviceorientation", handleOrientation);
      window.removeEventListener("touchstart", handleGesturePermission);
      window.removeEventListener("click", handleGesturePermission);
    };
  }, [isMobile, mouseX, mouseY]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full select-none pointer-events-none z-0 bg-black overflow-hidden"
      style={{ perspective: 1200 }}
    >
      {/* Encapsulated highly-visual styles */}
      <style>{`
        @keyframes floatBreathe {
          0%, 100% { transform: scale(1.05) translate(0px, 0px) rotate(0deg); }
          33% { transform: scale(1.08) translate(12px, -15px) rotate(0.8deg); }
          66% { transform: scale(1.06) translate(-15px, 10px) rotate(-0.6deg); }
        }
        .animate-sway {
          animation: floatBreathe 24s ease-in-out infinite;
        }

        @keyframes pulse1 {
          0%, 100% { transform: translate(0px, 0px) scale(1); opacity: 0.75; }
          50% { transform: translate(60px, -80px) scale(1.18); opacity: 0.95; }
        }
        @keyframes pulse2 {
          0%, 100% { transform: translate(0px, 0px) scale(1.1); opacity: 0.65; }
          50% { transform: translate(-80px, 50px) scale(0.92); opacity: 0.85; }
        }
        @keyframes pulse3 {
          0%, 100% { transform: translate(0px, 0px) scale(0.9) rotate(0deg); opacity: 0.8; }
          50% { transform: translate(40px, 40px) scale(1.1) rotate(180deg); opacity: 0.65; }
        }

        .animate-pulse1 {
          animation: pulse1 18s ease-in-out infinite;
        }
        .animate-pulse2 {
          animation: pulse2 22s ease-in-out infinite;
        }
        .animate-pulse3 {
          animation: pulse3 20s ease-in-out infinite;
        }

        /* 3D Cylindrical reed ridges representing luxury architectural fluted glass sheets */
        .fluted-texture {
          background-image: repeating-linear-gradient(
            90deg,
            rgba(255, 255, 255, 0.07) 0px,
            rgba(255, 255, 255, 0.12) 1px,
            rgba(255, 255, 255, 0.04) 3px,
            rgba(255, 255, 255, 0) 5px,
            rgba(0, 0, 0, 0.12) 7px,
            rgba(0, 0, 0, 0.38) 10px,
            rgba(0, 0, 0, 0.58) 13px,
            rgba(255, 255, 255, 0.07) 14px
          );
          background-size: 14px 100%;
        }

        /* satin textured surface glaze */
        .glass-noise {
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.16'/%3E%3C/svg%3E");
          opacity: 0.025;
        }
      `}</style>

      {/* 3D Parallax Ambient Light Blobs Wrapper */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: mounted ? 1 : 0 }}
        transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
        style={{
          rotateX,
          rotateY,
          x: translateX,
          y: translateY,
          transformStyle: "preserve-3d",
        }}
        className="absolute inset-[-60px] w-[calc(100%+120px)] h-[calc(100%+120px)] bg-[#050100] will-change-transform animate-sway z-0"
      >
        {/* BLOB 1: Blazing Orange Pillar Core */}
        <motion.div
          style={{ x: blob1X, y: blob1Y, translateZ: -60 }}
          className="absolute left-[30%] top-[15%] w-[55vw] h-[75vh] rounded-full bg-[radial-gradient(circle_at_center,rgba(242,80,25,0.78)_0%,rgba(234,88,12,0.45)_30%,rgba(180,30,5,0.18)_60%,rgba(0,0,0,0)_85%)] mix-blend-screen select-none pointer-events-none blur-3xl animate-pulse1 will-change-transform"
        />

        {/* BLOB 2: Deep Crimson sunset pool */}
        <motion.div
          style={{ x: blob2X, y: blob2Y, translateZ: -120 }}
          className="absolute left-[10%] top-[35%] w-[65vw] h-[80vh] rounded-full bg-[radial-gradient(circle_at_center,rgba(153,27,27,0.85)_0%,rgba(100,10,10,0.38)_45%,rgba(30,1,1,0.1)_70%,rgba(0,0,0,0)_90%)] mix-blend-screen select-none pointer-events-none blur-3xl animate-pulse2 will-change-transform"
        />

        {/* BLOB 3: Sunbeam Yellow Accent */}
        <motion.div
          style={{ x: blob3X, y: blob3Y, translateZ: 30 }}
          className="absolute right-[15%] top-[10%] w-[40vw] h-[60vh] rounded-full bg-[radial-gradient(circle_at_center,rgba(253,186,116,0.52)_0%,rgba(249,115,22,0.22)_40%,rgba(254,240,138,0.06)_70%,rgba(0,0,0,0)_90%)] mix-blend-screen select-none pointer-events-none blur-3xl animate-pulse3 will-change-transform"
        />

        {/* Ambient Dark Center Core Vignette to create high-contrast hollow in the absolute center, matching reference */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.2)_0%,rgba(0,0,0,0.88)_85%)] select-none pointer-events-none mix-blend-normal" />
      </motion.div>

      {/* Spotlight cursor interaction glow - acts as a dynamic sunburst catching on the glass highlights */}
      {!isMobile && (
        <div
          ref={spotlightRef}
          style={{
            background: "radial-gradient(35vw circle at var(--x, 50%) var(--y, 50%), rgba(251, 146, 60, 0.18) 0%, rgba(239, 68, 68, 0.06) 45%, rgba(0, 0, 0, 0) 75%)"
          }}
          className="absolute inset-0 pointer-events-none z-[1] transition-opacity duration-500 mix-blend-screen opacity-100"
        />
      )}

      {/* HIGH FACTOR BLURRING AND GLASS REFACTOR OVERLAY (STRETCHES AND DIFFUSES LIGHT) */}
      <div className="absolute inset-0 pointer-events-none z-[2] backdrop-blur-[24px] saturate-[2.45] contrast-[1.12]" />

      {/* THREE DIMENSIONAL CYLINDRICAL REEDING SHEETS */}
      <div className="absolute inset-0 pointer-events-none z-[3] fluted-texture mix-blend-normal opacity-[0.98]" />

      {/* FINE PARTICULATE RAW GLASS GRAIN */}
      <div className="absolute inset-0 pointer-events-none z-[3] glass-noise mix-blend-overlay opacity-100" />

      {/* CINEMATIC LAYERING overlays (dark vignette & high contrast mask) */}
      <div className="absolute inset-0 bg-transparent z-[4]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.02)_25%,rgba(0,0,0,0.85)_95%)] pointer-events-none mix-blend-multiply" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black via-black/45 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black via-black/25 to-transparent pointer-events-none" />
      </div>
    </div>
  );
}
