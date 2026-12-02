import {useEffect, useRef} from 'react';
import {CaptureSourceMode, SceneType, ThemeMode} from '../types';

interface LiveSceneCanvasProps {
  sceneType: SceneType;
  themeMode: ThemeMode;
  accentColor?: string;
  secondaryColor?: string;
  isCardThumbnail?: boolean;
  isHostSim?: boolean;
  captureSource?: CaptureSourceMode;
  gameTitle?: string;
  cameraFacing?: 'front' | 'back';
  facecamEnabled?: boolean;
  micEnabled?: boolean;
}

export function LiveSceneCanvas({
  sceneType,
  themeMode,
  accentColor = '#dc2626',
  secondaryColor = '#2563eb',
  isCardThumbnail = false,
  isHostSim = false,
  captureSource = 'game_pip',
  gameTitle = 'Mobile Legends',
  cameraFacing = 'front',
  facecamEnabled = true,
  micEnabled = true,
}: LiveSceneCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef({
    width: isCardThumbnail ? 220 : 390,
    height: isCardThumbnail ? 390 : 750,
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      sizeRef.current = {width: rect.width, height: rect.height};
    };

    updateCanvasSize();
    const observer = new ResizeObserver(updateCanvasSize);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    const startTime = performance.now();
    let lastDraw = 0;
    let isPageHidden = document.hidden;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const handleVisibility = () => {
      isPageHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const renderFrame = (now: number) => {
      if (!isPageHidden && (lastDraw === 0 || now - lastDraw >= 32)) {
        lastDraw = now;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const width = sizeRef.current.width;
        const height = sizeRef.current.height;
        const t = prefersReducedMotion ? 0 : (now - startTime) / 1000;

        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        if (themeMode === 'wireframe') {
          ctx.fillStyle = isHostSim ? '#0f172a' : '#e2e8f0';
          ctx.fillRect(0, 0, width, height);

          const stroke = isHostSim
            ? 'rgba(148, 163, 184, 0.35)'
            : 'rgba(100, 116, 139, 0.35)';
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 1;

          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(width, height);
          ctx.moveTo(width, 0);
          ctx.lineTo(0, height);
          ctx.stroke();

          ctx.strokeRect(width * 0.1, height * 0.18, width * 0.8, height * 0.64);
          ctx.setLineDash([]);

          if (isHostSim && captureSource === 'game_pip' && facecamEnabled) {
            const pipW = Math.min(92, width * 0.26);
            const pipH = pipW * 1.25;
            ctx.strokeStyle = 'rgba(248, 250, 252, 0.7)';
            ctx.strokeRect(width - pipW - 18, height * 0.22, pipW, pipH);
            ctx.fillStyle = '#cbd5e1';
            ctx.font = '600 9px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('FACECAM', width - pipW / 2 - 18, height * 0.22 + pipH / 2);
          }

          if (!isCardThumbnail) {
            ctx.fillStyle = isHostSim ? '#cbd5e1' : '#334155';
            ctx.font = '600 12px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(
              isHostSim
                ? `[GAME CAPTURE · ${gameTitle.toUpperCase()}]`
                : `[GAMEPLAY · ${sceneType.toUpperCase()}]`,
              width / 2,
              height / 2,
            );
          }
        } else {
          // Clean UI Gameplay Rendering
          const bgGrad = ctx.createLinearGradient(0, 0, width, height);
          bgGrad.addColorStop(0, '#090d16');
          bgGrad.addColorStop(0.5, accentColor);
          bgGrad.addColorStop(1, '#020617');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, width, height);

          // Ambient radial glow
          const glowX = width * (0.5 + Math.sin(t * 0.6) * 0.16);
          const glowY = height * (0.45 + Math.cos(t * 0.5) * 0.1);
          const radial = ctx.createRadialGradient(
            glowX,
            glowY,
            10,
            glowX,
            glowY,
            Math.max(width, height) * 0.6,
          );
          radial.addColorStop(0, `${secondaryColor}55`);
          radial.addColorStop(1, 'transparent');
          ctx.fillStyle = radial;
          ctx.fillRect(0, 0, width, height);

          const cx = width / 2;
          const cy = height * 0.46;

          if (isHostSim && captureSource === 'camera') {
            // Mode Kamera Penuh Host
            ctx.strokeStyle = 'rgba(255,255,255,0.18)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(
              24,
              84,
              Math.max(40, width - 48),
              Math.max(80, height - 180),
            );
            ctx.fillStyle = 'rgba(255,255,255,0.14)';
            ctx.beginPath();
            ctx.arc(cx, cy - 20, 38, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(cx, cy + 62, 70, 50, 0, Math.PI, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.75)';
            ctx.font = '500 11px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(
              `KAMERA ${cameraFacing === 'front' ? 'DEPAN' : 'BELAKANG'}`,
              cx,
              cy + 135,
            );
          } else {
            // Tactical Gameplay Canvas per Genre
            if (sceneType === 'moba' || isHostSim) {
              // Arena map lanes + minimap corner + hero clash pulses
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
              ctx.lineWidth = 2;
              const pad = isCardThumbnail ? 24 : 44;
              ctx.strokeRect(pad, height * 0.2, width - pad * 2, height * 0.52);

              ctx.beginPath();
              ctx.moveTo(pad, height * 0.72);
              ctx.lineTo(width - pad, height * 0.2);
              ctx.stroke();

              // Moving hero markers
              const p1x = cx + Math.sin(t * 1.4) * (width * 0.18);
              const p1y = cy + Math.cos(t * 1.1) * (height * 0.08);
              ctx.fillStyle = '#38bdf8';
              ctx.beginPath();
              ctx.arc(p1x, p1y, isCardThumbnail ? 7 : 11, 0, Math.PI * 2);
              ctx.fill();

              const p2x = cx - Math.sin(t * 1.2) * (width * 0.16);
              const p2y = cy - Math.cos(t * 1.3) * (height * 0.07);
              ctx.fillStyle = '#fb7185';
              ctx.beginPath();
              ctx.arc(p2x, p2y, isCardThumbnail ? 7 : 11, 0, Math.PI * 2);
              ctx.fill();

              // Skill pulse ring
              const pulseR = ((t * 42) % 48) + 10;
              ctx.strokeStyle = `rgba(250, 204, 21, ${1 - pulseR / 62})`;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(p1x, p1y, pulseR, 0, Math.PI * 2);
              ctx.stroke();
            } else if (sceneType === 'fps') {
              // Dynamic crosshair + radar sweep
              ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
              ctx.lineWidth = 1;
              for (let y = height * 0.25; y < height * 0.75; y += 26) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(width, y);
                ctx.stroke();
              }

              const aimX = cx + Math.sin(t * 1.9) * (isCardThumbnail ? 14 : 28);
              const aimY = cy + Math.cos(t * 1.5) * (isCardThumbnail ? 10 : 18);
              const r = isCardThumbnail ? 22 : 38;
              ctx.strokeStyle = 'rgba(255,255,255,0.85)';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(aimX, aimY, r, 0, Math.PI * 2);
              ctx.stroke();

              ctx.beginPath();
              ctx.moveTo(aimX - r - 8, aimY);
              ctx.lineTo(aimX - r + 8, aimY);
              ctx.moveTo(aimX + r - 8, aimY);
              ctx.lineTo(aimX + r + 8, aimY);
              ctx.moveTo(aimX, aimY - r - 8);
              ctx.lineTo(aimX, aimY - r + 8);
              ctx.moveTo(aimX, aimY + r - 8);
              ctx.lineTo(aimX, aimY + r + 8);
              ctx.stroke();
            } else if (sceneType === 'battleroyale') {
              // Shrinking safe zone circle
              const zoneR =
                (isCardThumbnail ? 44 : 84) -
                Math.abs(Math.sin(t * 0.5)) * (isCardThumbnail ? 16 : 28);
              ctx.strokeStyle = 'rgba(255,255,255,0.75)';
              ctx.setLineDash([8, 6]);
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(cx, cy, zoneR, 0, Math.PI * 2);
              ctx.stroke();
              ctx.setLineDash([]);

              ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
              ctx.beginPath();
              ctx.arc(cx + 8, cy - 6, zoneR * 0.6, 0, Math.PI * 2);
              ctx.stroke();
            } else if (sceneType === 'rpg') {
              // Elemental resonance orbs orbiting
              for (let i = 0; i < 4; i++) {
                const ang = t * 1.3 + (i * Math.PI) / 2;
                const dist = isCardThumbnail ? 28 : 54;
                const ox = cx + Math.cos(ang) * dist;
                const oy = cy + Math.sin(ang) * dist * 0.6;
                ctx.fillStyle = i % 2 === 0 ? '#fbbf24' : '#38bdf8';
                ctx.beginPath();
                ctx.arc(ox, oy, isCardThumbnail ? 6 : 10, 0, Math.PI * 2);
                ctx.fill();
              }
            } else if (sceneType === 'racing') {
              // Perspective speed track lines
              ctx.strokeStyle = 'rgba(255,255,255,0.35)';
              ctx.lineWidth = 2;
              for (let i = -3; i <= 3; i++) {
                ctx.beginPath();
                ctx.moveTo(cx + i * 8, cy - 30);
                ctx.lineTo(cx + i * (isCardThumbnail ? 38 : 74), height * 0.86);
                ctx.stroke();
              }
              const dashOffset = (t * 140) % 40;
              ctx.strokeStyle = '#facc15';
              ctx.setLineDash([18, 22]);
              ctx.lineDashOffset = -dashOffset;
              ctx.beginPath();
              ctx.moveTo(cx, cy - 30);
              ctx.lineTo(cx, height * 0.86);
              ctx.stroke();
              ctx.setLineDash([]);
            } else if (sceneType === 'sandbox') {
              // Floating isometric voxel blocks
              const blockSize = isCardThumbnail ? 18 : 30;
              for (let i = -1; i <= 1; i++) {
                const bx = cx + i * (blockSize * 1.35);
                const by = cy + Math.sin(t * 2 + i) * 10;
                ctx.fillStyle =
                  i === 0
                    ? 'rgba(52, 211, 153, 0.75)'
                    : 'rgba(255, 255, 255, 0.25)';
                ctx.strokeStyle = 'rgba(255,255,255,0.6)';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.roundRect(
                  bx - blockSize / 2,
                  by - blockSize / 2,
                  blockSize,
                  blockSize,
                  4,
                );
                ctx.fill();
                ctx.stroke();
              }
            }

            // Host Facecam PiP + Mic Waveform Bar in Game Capture Sim
            if (isHostSim) {
              if (captureSource === 'game_pip' && facecamEnabled) {
                const pipW = Math.min(86, width * 0.24);
                const pipH = pipW * 1.25;
                const pipX = width - pipW - 16;
                const pipY = height * 0.22;

                ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
                ctx.strokeStyle = 'rgba(255,255,255,0.45)';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.roundRect(pipX, pipY, pipW, pipH, 12);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = 'rgba(255,255,255,0.22)';
                ctx.beginPath();
                ctx.arc(pipX + pipW / 2, pipY + pipH * 0.36, 13, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.ellipse(
                  pipX + pipW / 2,
                  pipY + pipH * 0.78,
                  22,
                  16,
                  0,
                  Math.PI,
                  Math.PI * 2,
                );
                ctx.fill();
              }

              // Mic audio bar indicator
              const barCount = 10;
              const barW = 4;
              const gap = 4;
              const totalW = barCount * (barW + gap) - gap;
              const startX = cx - totalW / 2;
              for (let i = 0; i < barCount; i++) {
                const amp = micEnabled
                  ? 5 + Math.abs(Math.sin(t * 5 + i * 0.7)) * 14
                  : 2;
                ctx.fillStyle = micEnabled
                  ? 'rgba(52, 211, 153, 0.8)'
                  : 'rgba(244, 63, 94, 0.65)';
                ctx.fillRect(
                  startX + i * (barW + gap),
                  height * 0.76 - amp / 2,
                  barW,
                  amp,
                );
              }

              ctx.fillStyle = 'rgba(255,255,255,0.75)';
              ctx.font = '500 11px "JetBrains Mono", monospace';
              ctx.textAlign = 'center';
              ctx.fillText(
                `TANGKAPAN LAYAR · ${gameTitle.toUpperCase()}`,
                cx,
                height * 0.81,
              );
            }
          }
        }

        ctx.restore();
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(renderFrame);
      }
    };

    animationFrameId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(animationFrameId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [
    themeMode,
    sceneType,
    accentColor,
    secondaryColor,
    isCardThumbnail,
    isHostSim,
    captureSource,
    gameTitle,
    cameraFacing,
    facecamEnabled,
    micEnabled,
  ]);

  return (
    <div ref={containerRef} className="w-full h-full overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
