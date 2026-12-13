import { useEffect, useRef } from "react";

function parseColor(color) {
  const value = color.replace("#", "");
  const normalized = value.length === 3 ? value.split("").map((part) => part + part).join("") : value;
  const number = Number.parseInt(normalized, 16);
  return { r: (number >> 16) & 255, g: (number >> 8) & 255, b: number & 255 };
}

/** Lightweight canvas LightRays effect. The canvas never captures pointer input. */
export default function LightRays({
  raysOrigin = "top-center", raysColor = "#ffffff", raysSpeed = 1, lightSpread = 0.5,
  rayLength = 3, glow = 0.6, haze = 0.25, followMouse = true, mouseInfluence = 0.1,
  rayDensity = 1, tilt = 0, raySharpness = 0.35, atmosphere = 1, intensity = 1,
  fadeDistance = 1, saturation = 1, noiseAmount = 0, distortion = 0, pulsating = false,
  cursorShadow = true, clickPulse = true, intro = true, lightMode = false,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const color = parseColor(raysColor);
    const pointer = { x: window.innerWidth / 2, y: 0, active: false };
    const pulses = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let startTime = performance.now();

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const onPointerMove = (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    };
    const onPointerLeave = () => { pointer.active = false; };
    const onPointerDown = (event) => {
      if (!clickPulse || motionQuery.matches) return;
      pulses.push({ x: event.clientX, y: event.clientY, time: performance.now() });
      if (pulses.length > 3) pulses.shift();
    };

    const draw = (now) => {
      const elapsed = (now - startTime) / 1000;
      context.clearRect(0, 0, width, height);
      const origin = {
        x: raysOrigin.includes("left") ? width * 0.16 : raysOrigin.includes("right") ? width * 0.84 : width / 2,
        y: raysOrigin.includes("bottom") ? height : 0,
      };
      const localX = pointer.x - canvas.getBoundingClientRect().left;
      const localY = pointer.y - canvas.getBoundingClientRect().top;
      const mouseOffset = followMouse && pointer.active
        ? ((localX / width) - 0.5) * mouseInfluence * 0.65 : 0;
      const introOpacity = !intro || motionQuery.matches ? 1 : Math.min(1, elapsed / 1.4);
      const phase = motionQuery.matches ? 0 : elapsed * raysSpeed;
      const rayCount = Math.min(42, Math.max(8, Math.round(22 * rayDensity)));

      if (atmosphere > 0 || haze > 0) {
        const mist = context.createRadialGradient(origin.x, origin.y + height * 0.12, 0, origin.x, origin.y + height * 0.12, width * 0.82);
        mist.addColorStop(0, `rgba(${color.r},${color.g},${color.b},${Math.min(0.16, haze * 0.12) * introOpacity})`);
        mist.addColorStop(1, `rgba(${color.r},${color.g},${color.b},0)`);
        context.fillStyle = mist;
        context.fillRect(0, 0, width, height);
      }

      const spread = 0.22 + lightSpread * 0.88;
      const baseAngle = tilt * Math.PI / 180;
      const targetX = localX - origin.x;
      const targetY = Math.max(height * 0.35, localY - origin.y);
      const pointerAngle = followMouse && pointer.active ? Math.atan2(targetX, targetY) * mouseInfluence : 0;
      context.save();
      context.globalCompositeOperation = lightMode ? "source-over" : "screen";
      context.filter = `blur(${Math.max(0, (1 - raySharpness) * 10 + glow * 3)}px)`;

      for (let i = 0; i < rayCount; i += 1) {
        const position = rayCount === 1 ? 0 : i / (rayCount - 1) - 0.5;
        const angle = baseAngle + position * spread + pointerAngle + mouseOffset + Math.sin(phase * 0.18 + i * 1.7) * (distortion * 0.025);
        const length = height * Math.min(3, Math.max(0.45, rayLength));
        const endX = origin.x + Math.sin(angle) * length;
        const endY = origin.y + Math.cos(angle) * length;
        const beamWidth = (3 + (i % 5) * 1.6) * (1 + glow * 0.5);
        const spreadWidth = (8 + (i % 7) * 4) * (0.6 + lightSpread) * (1 + Math.max(0, endY) / Math.max(height, 1) * 0.22);
        const offsetX = -Math.cos(angle);
        const offsetY = Math.sin(angle);
        const gradient = context.createLinearGradient(origin.x, origin.y, endX, endY);
        const alpha = Math.min(0.22, (0.075 + intensity * 0.075 + haze * 0.04) * introOpacity) * (0.68 + (i % 4) * 0.1);
        gradient.addColorStop(0, `rgba(${color.r},${color.g},${color.b},${alpha * 0.28})`);
        gradient.addColorStop(0.18, `rgba(${color.r},${color.g},${color.b},${alpha})`);
        gradient.addColorStop(Math.max(0.3, 1 - fadeDistance * 0.22), `rgba(${color.r},${color.g},${color.b},${alpha * 0.62})`);
        gradient.addColorStop(1, `rgba(${color.r},${color.g},${color.b},0)`);
        context.fillStyle = gradient;
        context.beginPath();
        context.moveTo(origin.x + offsetX * beamWidth, origin.y + offsetY * beamWidth);
        context.lineTo(endX + offsetX * spreadWidth, endY + offsetY * spreadWidth);
        context.lineTo(endX - offsetX * spreadWidth, endY - offsetY * spreadWidth);
        context.lineTo(origin.x - offsetX * beamWidth, origin.y - offsetY * beamWidth);
        context.closePath();
        context.fill();
      }

      if (cursorShadow && pointer.active && !motionQuery.matches) {
        const cursorGlow = context.createRadialGradient(localX, localY, 0, localX, localY, Math.min(width, height) * 0.23);
        cursorGlow.addColorStop(0, `rgba(${color.r},${color.g},${color.b},0.075)`);
        cursorGlow.addColorStop(1, `rgba(${color.r},${color.g},${color.b},0)`);
        context.fillStyle = cursorGlow;
        context.fillRect(0, 0, width, height);
      }

      context.restore();
      if (saturation < 1 || noiseAmount > 0 || pulsating) {
        // These optional controls are intentionally subtle to preserve a clean, low-cost backdrop.
        context.globalAlpha = pulsating && !motionQuery.matches ? 0.98 + Math.sin(phase) * 0.02 : 1;
      }
      const time = performance.now();
      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const pulse = pulses[i];
        const age = (time - pulse.time) / 1000;
        if (age > 1.05) { pulses.splice(i, 1); continue; }
        const x = pulse.x - canvas.getBoundingClientRect().left;
        const y = pulse.y - canvas.getBoundingClientRect().top;
        const progress = age / 1.05;
        context.beginPath();
        context.arc(x, y, progress * Math.max(width, height) * 0.34, 0, Math.PI * 2);
        context.strokeStyle = `rgba(${color.r},${color.g},${color.b},${(1 - progress) * 0.28})`;
        context.lineWidth = 1.5;
        context.stroke();
      }

      if (!motionQuery.matches || pulses.length) frame = window.requestAnimationFrame(draw);
    };

    resize();
    frame = window.requestAnimationFrame(draw);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    motionQuery.addEventListener?.("change", resize);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      motionQuery.removeEventListener?.("change", resize);
    };
  }, [raysOrigin, raysColor, raysSpeed, lightSpread, rayLength, glow, haze, followMouse, mouseInfluence, rayDensity, tilt, raySharpness, atmosphere, intensity, fadeDistance, saturation, noiseAmount, distortion, pulsating, cursorShadow, clickPulse, intro, lightMode]);

  return <canvas ref={canvasRef} className="light-rays-canvas" aria-hidden="true" />;
}
