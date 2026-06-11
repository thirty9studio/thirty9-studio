import React, { useEffect, useRef, useState } from "react";

interface Thirty9SculptureProps {
  width?: number;
  height?: number;
  scale?: number;             // Base scale multiplier
  depthMultiplier?: number;    // Extrusion depth factor
  rotationSpeedY?: number;     // Ambient rotation velocity Y
  rotationSpeedX?: number;     // Ambient rotation velocity X
  interactive?: boolean;       // React to cursor proximity
  interactiveStrength?: number;// Cursor push sensitivity 
  progress?: number;           // Scale/animation progress for loader (0 to 1)
  morphAmount?: number;        // Morphs the brand silhouette (0 to 1)
  material?: "glossy-red" | "metallic-gold" | "glass-crimson";
  ambientGlow?: boolean;       // Soft back-shadow aura
  className?: string;          // Tailwind support
}

interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface Face {
  type: "front" | "back" | "side";
  indices: number[];           // Indices into the projected vertices array
  avgZ: number;                // Camera-space Z for depth sorting
  normalZ: number;             // Facing direction normal for backface detection or lighting
  shadedColor: string;
}

export default function Thirty9Sculpture({
  width = 500,
  height = 500,
  scale = 1.0,
  depthMultiplier = 1.0,
  rotationSpeedY = 0.6,
  rotationSpeedX = 0.2,
  interactive = true,
  interactiveStrength = 0.5,
  progress = 1.0,
  morphAmount = 0.0,
  material = "glossy-red",
  ambientGlow = true,
  className = "",
}: Thirty9SculptureProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInViewport, setIsInViewport] = useState(true);
  
  // Track cursor offsets smoothly
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  // Track the timestamp of the last mouse movement
  const lastMovedRef = useRef<number>(performance.now());

  // Maintain internal rotation accumulated angles
  const angleRef = useRef({ x: 0.1, y: 0.5, z: 0.05 });

  // Wrapper-level Intersection Observer for heavy performance optimizations
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInViewport(entry.isIntersecting);
      },
      { threshold: 0.02 } // Trigger as soon as a sliver is in viewport bounds
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    // Synchronize mouse movements
    const handleMouseMove = (e: MouseEvent) => {
      lastMovedRef.current = performance.now();
      if (!canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      // Normalized offset (-1 to 1)
      mouseRef.current.targetX = (e.clientX - cx) / (rect.width / 2);
      mouseRef.current.targetY = -(e.clientY - cy) / (rect.height / 2); // Flip Y
    };

    if (interactive && isInViewport) {
      window.addEventListener("mousemove", handleMouseMove);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [interactive, isInViewport]);

  useEffect(() => {
    if (!isInViewport) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animFrame: number;
    let lastTime = performance.now();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Exact Bezier points representing the official brand mark
    const pStart = { x: 15, y: 85 };
    const pC1 = [
      { x: 15, y: 85 }, 
      { x: 14, y: 85 }, 
      { x: 13, y: 84 }, 
      { x: 13, y: 82.5 }
    ];
    const pC2 = [
      { x: 13, y: 82.5 }, 
      { x: 13, y: 81 }, 
      { x: 14, y: 79 }, 
      { x: 15.5, y: 76 }
    ];
    const pL1 = [
      { x: 15.5, y: 76 }, 
      { x: 46, y: 21 }
    ];
    const pC3 = [
      { x: 46, y: 21 }, 
      { x: 48.5, y: 16.5 }, 
      { x: 53, y: 14 }, 
      { x: 59, y: 14 }
    ];
    const pL2 = [
      { x: 59, y: 14 }, 
      { x: 85, y: 14 }
    ];
    const pC4 = [
      { x: 85, y: 14 }, 
      { x: 87, y: 14 }, 
      { x: 88, y: 15 }, 
      { x: 87, y: 16.5 }
    ];
    const pC5 = [
      { x: 87, y: 16.5 }, 
      { x: 86, y: 18 }, 
      { x: 84, y: 22 }, 
      { x: 81, y: 27 }
    ];
    const pL3 = [
      { x: 81, y: 27 }, 
      { x: 50, y: 73 }
    ];
    const pC6 = [
      { x: 50, y: 73 }, 
      { x: 46.5, y: 79.5 }, 
      { x: 41.5, y: 85 }, 
      { x: 34, y: 85 }
    ];
    const pL4 = [
      { x: 34, y: 85 }, 
      { x: 15, y: 85 }
    ];

    // Helper to evaluate a cubic bezier point
    const getCubicPoint = (p: { x: number; y: number }[], t: number) => {
      const mt = 1 - t;
      const mt2 = mt * mt;
      const mt3 = mt2 * mt;
      const t2 = t * t;
      const t3 = t2 * t;
      return {
        x: mt3 * p[0].x + 3 * mt2 * t * p[1].x + 3 * mt * t2 * p[2].x + t3 * p[3].x,
        y: mt3 * p[0].y + 3 * mt2 * t * p[1].y + 3 * mt * t2 * p[2].y + t3 * p[3].y,
      };
    };

    // Evaluate a straight line point
    const getLinePoint = (p: { x: number; y: number }[], t: number) => {
      const mt = 1 - t;
      return {
        x: mt * p[0].x + t * p[1].x,
        y: mt * p[0].y + t * p[1].y,
      };
    };

    // Build the master list of 2D coordinates delineating the fin
    const segments = [
      { type: "cubic", data: pC1, steps: 6 },
      { type: "cubic", data: pC2, steps: 6 },
      { type: "line", data: pL1, steps: 12 },
      { type: "cubic", data: pC3, steps: 6 },
      { type: "line", data: pL2, steps: 6 },
      { type: "cubic", data: pC4, steps: 6 },
      { type: "cubic", data: pC5, steps: 6 },
      { type: "line", data: pL3, steps: 12 },
      { type: "cubic", data: pC6, steps: 6 },
      { type: "line", data: pL4, steps: 6 },
    ];

    const baseVertices2D: { x: number; y: number }[] = [];
    segments.forEach((seg) => {
      // Avoid duplicated end/start vertices by skipping last entry
      for (let i = 0; i < seg.steps; i++) {
        const t = i / seg.steps;
        const pt = seg.type === "cubic" ? getCubicPoint(seg.data, t) : getLinePoint(seg.data, t);
        // Normalize coordinates to centered [-1.0, 1.0] range
        // SVG bounding box is roughly [13, 87] horizontally and [14, 85] vertically
        // Center x=50, y=49.5
        const normX = (pt.x - 50) / 36;
        const normY = -(pt.y - 49.5) / 35.5; // Flip Y for traditional Cartesian coordinate system
        baseVertices2D.push({ x: normX, y: normY });
      }
    });

    const numPoints = baseVertices2D.length;
    
    // Extrude 2D outline into solid 3D coordinate space [Front loop (+depth) & Back loop (-depth)]
    const extrusionDepth = 0.28 * depthMultiplier;

    const baseVertices3D: Point3D[] = [];
    // Front loop vertices (Indices 0 to numPoints - 1)
    for (let i = 0; i < numPoints; i++) {
      baseVertices3D.push({ x: baseVertices2D[i].x, y: baseVertices2D[i].y, z: extrusionDepth });
    }
    // Back loop vertices (Indices numPoints to 2*numPoints - 1)
    for (let i = 0; i < numPoints; i++) {
      baseVertices3D.push({ x: baseVertices2D[i].x, y: baseVertices2D[i].y, z: -extrusionDepth });
    }

    // Set up projection context parameters
    const perspective = 3.5; // virtual focal length multiplier
    const modelScale = Math.min(width, height) * 0.26 * scale * progress;

    const render = () => {
      if (!isInViewport || document.hidden) {
        animFrame = requestAnimationFrame(render);
        return;
      }
      const now = performance.now();
      const delta = (now - lastTime) * 0.001;
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // 1. Update interactive cursor tracking with physics spring damping
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.08;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.08;

      // 1.5 Calculate soft floating drift animations when idle
      const idleTime = now - lastMovedRef.current;
      // Smoothly transition idleIntensity from 0 (recently active) to 1 (idle for >1.5s)
      const idleIntensity = Math.min(1, Math.max(0, (idleTime - 1500) / 1000));

      const floatTime = now * 0.001; // convert to seconds for robust frequency scaling

      // Subtle 3D translations (float drifts up/down, left/right, and in depth space)
      const driftX = Math.sin(floatTime * 0.8) * (0.015 + idleIntensity * 0.05);
      const driftY = Math.cos(floatTime * 0.6) * (0.02 + idleIntensity * 0.06);
      const driftZ = Math.sin(floatTime * 0.5) * (0.01 + idleIntensity * 0.04);

      // Subtle slow rotation wiggle angles smoothly blended when idle
      const idleRotX = Math.sin(floatTime * 0.5) * 0.12 * idleIntensity;
      const idleRotY = Math.cos(floatTime * 0.45) * 0.16 * idleIntensity;
      const idleRotZ = Math.sin(floatTime * 0.35) * 0.08 * idleIntensity;

      // 2. Increment ambient 3D rotations
      angleRef.current.y += rotationSpeedY * delta;
      angleRef.current.x += rotationSpeedX * delta;
      
      // Additional interactive mouse sway factor & idle drift rotation
      const curXAngle = angleRef.current.x + mouseRef.current.y * interactiveStrength * 0.45 + idleRotX;
      const curYAngle = angleRef.current.y + mouseRef.current.x * interactiveStrength * 0.45 + idleRotY;
      const curZAngle = angleRef.current.z + (mouseRef.current.x * mouseRef.current.y) * 0.15 + idleRotZ;

      // Trigonometric cache
      const cx = Math.cos(curXAngle);
      const sx = Math.sin(curXAngle);
      const cy = Math.cos(curYAngle);
      const sy = Math.sin(curYAngle);
      const cz = Math.cos(curZAngle);
      const sz = Math.sin(curZAngle);

      // Perform dynamic vertex transformations in camera space
      const rotatedPts: Point3D[] = [];
      const projectedPts: { x: number; y: number }[] = [];

      for (let i = 0; i < baseVertices3D.length; i++) {
        let v = baseVertices3D[i];
        
        // Dynamic Morphing shape deforming offset for Services/Pillars view
        let vx = v.x;
        let vy = v.y;
        let vz = v.z;

        if (morphAmount > 0) {
          // Morph front/back vertices towards a rounded organic flow
          const radialAngle = Math.atan2(v.y, v.x);
          const deformPhase = radialAngle * 3 + now * 0.0015;
          const roundedX = Math.cos(radialAngle) * 0.82;
          const roundedY = Math.sin(radialAngle) * 0.82;

          // Blend coordinates
          vx = vx * (1 - morphAmount) + roundedX * morphAmount + Math.sin(deformPhase) * 0.06 * morphAmount;
          vy = vy * (1 - morphAmount) + roundedY * morphAmount + Math.cos(deformPhase) * 0.06 * morphAmount;
        }

        // Apply Rotations (Euler Z-X-Y order for balanced kinematic rotation)
        // Rotate Z
        let x1 = vx * cz - vy * sz;
        let y1 = vx * sz + vy * cz;
        let z1 = vz;

        // Rotate X
        let x2 = x1;
        let y2 = y1 * cx - z1 * sx;
        let z2 = y1 * sx + z1 * cx;

        // Rotate Y & apply floating translation drift
        let rx = x2 * cy + z2 * sy + driftX;
        let ry = y2 + driftY;
        let rz = -x2 * sy + z2 * cy + driftZ;

        rotatedPts.push({ x: rx, y: ry, z: rz });

        // Apply perspective projection (Z is distance offset behind screen camera)
        const cameraDistance = 3.5;
        const projectedDistance = cameraDistance + rz;
        const px = width / 2 + (rx * modelScale * perspective) / projectedDistance;
        const py = height / 2 - (ry * modelScale * perspective) / projectedDistance;
        
        projectedPts.push({ x: px, y: py });
      }

      // 3. Assemble polygons/faces (1 Front face poly, 1 Back face poly, and side quads)
      const faces: Face[] = [];

      // A. Front face polygon calculations
      const frontIndices: number[] = [];
      let frontSumZ = 0;
      for (let i = 0; i < numPoints; i++) {
        frontIndices.push(i);
        frontSumZ += rotatedPts[i].z;
      }
      
      // Normal direction vector computing for Front face
      // Compute normal via cross product of three non-collinear transformed front vertices
      const v0 = rotatedPts[0];
      const v1 = rotatedPts[Math.floor(numPoints * 0.25)];
      const v2 = rotatedPts[Math.floor(numPoints * 0.5)];
      const normFront = {
        x: (v1.y - v0.y) * (v2.z - v0.z) - (v1.z - v0.z) * (v2.y - v0.y),
        y: (v1.z - v0.z) * (v2.x - v0.x) - (v1.x - v0.x) * (v2.z - v0.z),
        z: (v1.x - v0.x) * (v2.y - v0.y) - (v1.y - v0.y) * (v2.x - v0.x),
      };
      
      const frontNormLen = Math.sqrt(normFront.x*normFront.x + normFront.y*normFront.y + normFront.z*normFront.z);
      if (frontNormLen > 0) {
        normFront.x /= frontNormLen;
        normFront.y /= frontNormLen;
        normFront.z /= frontNormLen;
      }

      faces.push({
        type: "front",
        indices: frontIndices,
        avgZ: frontSumZ / numPoints,
        normalZ: normFront.z,
        shadedColor: "" // calculated during lighting solver
      });

      // B. Back face polygon calculations (with reversed winding index array)
      const backIndices: number[] = [];
      let backSumZ = 0;
      for (let i = numPoints - 1; i >= 0; i--) {
        backIndices.push(i + numPoints);
        backSumZ += rotatedPts[i + numPoints].z;
      }

      faces.push({
        type: "back",
        indices: backIndices,
        avgZ: backSumZ / numPoints,
        normalZ: -normFront.z, // opposite facing normal
        shadedColor: ""
      });

      // C. Side quadrilateral quads connecting corresponding front and back edges
      for (let i = 0; i < numPoints; i++) {
        const next = (i + 1) % numPoints;
        const sideIndices = [
          i,                   // Front current
          next,                // Front next
          next + numPoints,    // Back next
          i + numPoints,       // Back current
        ];

        let sideSumZ = 0;
        sideIndices.forEach((idx) => { sideSumZ += rotatedPts[idx].z; });

        // Calculate face normal of this side quad
        const sv0 = rotatedPts[i];
        const sv1 = rotatedPts[next];
        const sv2 = rotatedPts[i + numPoints];
        const normSide = {
          x: (sv1.y - sv0.y) * (sv2.z - sv0.z) - (sv1.z - sv0.z) * (sv2.y - sv0.y),
          y: (sv1.z - sv0.z) * (sv2.x - sv0.x) - (sv1.x - sv0.x) * (sv2.z - sv0.z),
          z: (sv1.x - sv0.x) * (sv2.y - sv0.y) - (sv1.y - sv0.y) * (sv2.x - sv0.x),
        };
        const sideNormLen = Math.sqrt(normSide.x*normSide.x + normSide.y*normSide.y + normSide.z*normSide.z);
        if (sideNormLen > 0) {
          normSide.x /= sideNormLen;
          normSide.y /= sideNormLen;
          normSide.z /= sideNormLen;
        }

        faces.push({
          type: "side",
          indices: sideIndices,
          avgZ: sideSumZ / 4,
          normalZ: normSide.z,
          shadedColor: ""
        });
      }

      // 4. Lighting and Material Solver Setup
      // Adaptive light vector directed from top-left, reactive to smoothed cursor sways
      const lightSource = {
        x: -0.6 + mouseRef.current.x * 0.3,
        y: 0.8 + mouseRef.current.y * 0.3,
        z: 0.8,
      };
      // Normalize light
      const lightLen = Math.sqrt(lightSource.x*lightSource.x + lightSource.y*lightSource.y + lightSource.z*lightSource.z);
      lightSource.x /= lightLen;
      lightSource.y /= lightLen;
      lightSource.z /= lightLen;

      faces.forEach((face) => {
        // Find correct face normal vector in rotated space
        let fnX = 0, fnY = 0, fnZ = 0;

        if (face.type === "front") {
          fnX = normFront.x; fnY = normFront.y; fnZ = normFront.z;
        } else if (face.type === "back") {
          fnX = -normFront.x; fnY = -normFront.y; fnZ = -normFront.z;
        } else {
          // Side Face normal recalculation in rotated space
          const sv0 = rotatedPts[face.indices[0]];
          const sv1 = rotatedPts[face.indices[1]];
          const sv2 = rotatedPts[face.indices[3]];
          const nx = (sv1.y - sv0.y) * (sv2.z - sv0.z) - (sv1.z - sv0.z) * (sv2.y - sv0.y);
          const ny = (sv1.z - sv0.z) * (sv2.x - sv0.x) - (sv1.x - sv0.x) * (sv2.z - sv0.z);
          const nz = (sv1.x - sv0.x) * (sv2.y - sv0.y) - (sv1.y - sv0.y) * (sv2.x - sv0.x);
          const len = Math.sqrt(nx*nx + ny*ny + nz*nz);
          if (len > 0) {
            fnX = nx / len; fnY = ny / len; fnZ = nz / len;
          }
        }

        // Compute Diffuse Intensity term: dot(N, L)
        const dotDiffuse = fnX * lightSource.x + fnY * lightSource.y + fnZ * lightSource.z;
        const diffuse = Math.max(0, dotDiffuse);

        // Compute Specular Shininigs: gloss/chrome highlights
        // Reflect R = 2 * (N . L) * N - L
        const rX = 2 * dotDiffuse * fnX - lightSource.x;
        const rY = 2 * dotDiffuse * fnY - lightSource.y;
        const rZ = 2 * dotDiffuse * fnZ - lightSource.z;
        // Dot with camera vector V = (0, 0, -1)
        const dotSpec = -rZ; 
        const specular = Math.pow(Math.max(0, dotSpec), 18);

        // Blend colors according to theme materials
        if (material === "glossy-red") {
          // Deep glossy crimson red with metallic shimmer
          const baseR = 192;
          const baseG = 0;
          const baseB = 0;

          // Ambient light component
          const ambient = 0.18;
          const brightness = ambient + diffuse * 0.72;
          
          // Apply lighting brightness factor
          const litR = Math.min(255, Math.floor(baseR * brightness + specular * 180));
          const litG = Math.min(255, Math.floor(baseG * brightness + specular * 200));
          const litB = Math.min(255, Math.floor(baseB * brightness + specular * 220));

          // Include reflection rim light lines using high contrast gloss banding
          const angleToCamNorm = fnZ; // Facing percentage directly to camera
          const rim = Math.pow(Math.max(0, 1.0 - Math.abs(angleToCamNorm)), 4.0);
          
          const finalR = Math.min(255, Math.floor(litR + rim * 45));
          const finalG = Math.min(255, Math.floor(litG + rim * 10));
          const finalB = Math.min(255, Math.floor(litB + rim * 10));

          face.shadedColor = `rgb(${finalR}, ${finalG}, ${finalB})`;

        } else if (material === "metallic-gold") {
          // Luxe satin brushed studio warm gold/bronze
          const baseR = 212;
          const baseG = 160;
          const baseB = 55;

          const ambient = 0.22;
          const brightness = ambient + diffuse * 0.68;

          const litR = Math.min(255, Math.floor(baseR * brightness + specular * 230));
          const litG = Math.min(255, Math.floor(baseG * brightness + specular * 230));
          const litB = Math.min(255, Math.floor(baseB * brightness + specular * 180));

          face.shadedColor = `rgb(${litR}, ${litG}, ${litB})`;

        } else if (material === "glass-crimson") {
          // Translucent premium red glassmorphism
          const baseR = 220;
          const baseG = 12;
          const baseB = 12;

          const ambient = 0.12;
          const brightness = ambient + diffuse * 0.65;
          const alphaValue = 0.45 + Math.abs(fnZ) * 0.35 + (specular * 0.2); // semi transparent faces

          const litR = Math.min(255, Math.floor(baseR * brightness + specular * 160));
          const litG = Math.min(255, Math.floor(baseG * brightness + specular * 160));
          const litB = Math.min(255, Math.floor(baseB * brightness + specular * 160));

          face.shadedColor = `rgba(${litR}, ${litG}, ${litB}, ${alphaValue})`;
        }
      });

      // 5. Painter's Depth Sorting Algorithm
      // Sort all faces from BACK to FRONT (decreasing Z values in camera coordinates)
      // Since camera looks towards -Z direction (where +Z is more distant away in perspective)
      // We sort so that faces closest to the camera (smaller average camera Z) are drawn LAST.
      faces.sort((a, b) => b.avgZ - a.avgZ);

      // 6. Draw polygons to context
      faces.forEach((face) => {
        // Back-face Culling bypass for translucent glass layers (draw backfaces with lighter blend color)
        const isBackface = face.normalZ < 0;
        if (isBackface && material !== "glass-crimson") {
          // Cull backface of opaque solids to save processing and avoid overlap glitches
          return;
        }

        ctx.strokeStyle = material === "glass-crimson" ? "rgba(255, 255, 255, 0.4)" : "rgba(180, 0, 0, 0.12)";
        ctx.lineWidth = 0.55;

        ctx.fillStyle = face.shadedColor;
        ctx.beginPath();
        
        const firstIdx = face.indices[0];
        ctx.moveTo(projectedPts[firstIdx].x, projectedPts[firstIdx].y);

        for (let j = 1; j < face.indices.length; j++) {
          const idx = face.indices[j];
          ctx.lineTo(projectedPts[idx].x, projectedPts[idx].y);
        }

        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 7. Render a high-end glossy environment reflection highlight ribbon across front face
        if (face.type === "front" && material === "glossy-red") {
          // Dynamic chrome reflection ribbon path overlay
          ctx.save();
          ctx.clip(); // clip drawing inside the front face shape

          // Position of chrome highlight shifts with Y / X rotation angles
          const ribbonYPos = (height / 2) + Math.cos(curYAngle * 2.0 + curZAngle) * (modelScale * 0.4) + mouseRef.current.y * 35;
          const ribbonXAngle = Math.sin(curXAngle) * 0.25;

          const grad = ctx.createLinearGradient(
            width / 2 - modelScale, 
            ribbonYPos - modelScale * 0.22, 
            width / 2 + modelScale, 
            ribbonYPos + modelScale * 0.22
          );
          
          grad.addColorStop(0.0, "rgba(255, 255, 255, 0.0)");
          grad.addColorStop(0.44, "rgba(255, 255, 255, 0.0)");
          grad.addColorStop(0.5, "rgba(255, 255, 255, 0.52)"); // reflection center band
          grad.addColorStop(0.56, "rgba(255, 255, 255, 0.05)");
          grad.addColorStop(0.64, "rgba(255, 255, 255, 0.0)");

          ctx.fillStyle = grad;
          ctx.fillRect(width / 2 - modelScale * 2, ribbonYPos - modelScale * 1.5, modelScale * 4, modelScale * 3);
          ctx.restore();
        }
      });

      animFrame = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animFrame);
    };
  }, [width, height, scale, depthMultiplier, rotationSpeedY, rotationSpeedX, progress, morphAmount, material, isInViewport]);

  return (
    <div ref={containerRef} className={`relative flex items-center justify-center ${className}`}>
      {/* Dynamic 3D backlighting glow aura */}
      {ambientGlow && isInViewport && (
        <div 
          className="absolute rounded-full pointer-events-none filter blur-[80px] opacity-15"
          style={{
            width: `${width * 0.58}px`,
            height: `${height * 0.58}px`,
            backgroundColor: material === "metallic-gold" ? "#D4A037" : "#e9262a",
            animation: "pulse 6s infinite alternate ease-in-out"
          }}
        />
      )}
      <canvas 
        ref={canvasRef}
        style={{
          width: `${width}px`,
          height: `${height}px`,
          pointerEvents: "none",
        }}
        className="relative z-10 transition-transform duration-300 ease-out"
      />
    </div>
  );
}
