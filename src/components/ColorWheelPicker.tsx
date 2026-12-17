"use client";

import React, { useEffect, useMemo, useRef } from "react";

interface ColorWheelPickerProps {
  id: string;
  label: string;
  value: string;
  onChange: (hex: string) => void;
}

function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return { h: 0, s: 0, v: 0.1 };
  }
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }

  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h: h * 360, s, v };
}

function hsvToHex(h: number, s: number, v: number): string {
  const hue = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = v - c;

  let r = 0;
  let g = 0;
  let b = 0;

  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, "0");

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

const WHEEL_SIZE = 144;
const RADIUS = WHEEL_SIZE / 2;

export function ColorWheelPicker({
  id,
  label,
  value,
  onChange,
}: ColorWheelPickerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingRef = useRef(false);

  const hsv = useMemo(() => hexToHsv(value), [value]);

  // Draw HSV wheel scaled to current brightness (v)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = ctx.createImageData(WHEEL_SIZE, WHEEL_SIZE);
    const data = img.data;
    const brightness = Math.max(0.15, hsv.v);

    for (let y = 0; y < WHEEL_SIZE; y++) {
      for (let x = 0; x < WHEEL_SIZE; x++) {
        const dx = x - RADIUS;
        const dy = y - RADIUS;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const idx = (y * WHEEL_SIZE + x) * 4;

        if (dist <= RADIUS) {
          const sat = dist / RADIUS;
          const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 180;
          const hex = hsvToHex(angle, sat, brightness);
          data[idx] = parseInt(hex.slice(1, 3), 16);
          data[idx + 1] = parseInt(hex.slice(3, 5), 16);
          data[idx + 2] = parseInt(hex.slice(5, 7), 16);
          data[idx + 3] = dist > RADIUS - 1 ? 160 : 255;
        } else {
          data[idx + 3] = 0;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
  }, [hsv.v]);

  const pickColorFromPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * WHEEL_SIZE - RADIUS;
    const y = ((clientY - rect.top) / rect.height) * WHEEL_SIZE - RADIUS;
    const dist = Math.min(RADIUS, Math.sqrt(x * x + y * y));
    const sat = dist / RADIUS;
    const angle = (Math.atan2(y, x) * 180) / Math.PI + 180;
    onChange(hsvToHex(angle, sat, Math.max(0.05, hsv.v)));
  };

  // Indicator dot position inside wheel
  const angleRad = ((hsv.h - 180) * Math.PI) / 180;
  const dotRadius = hsv.s * (RADIUS - 4);
  const dotX = RADIUS + Math.cos(angleRad) * dotRadius;
  const dotY = RADIUS + Math.sin(angleRad) * dotRadius;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={`${id}-hex`}
          className="text-xs font-semibold text-slate-700"
        >
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          <input
            id={`${id}-native`}
            type="color"
            value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#111827"}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`${label} native color picker`}
            className="w-6 h-6 rounded-md border border-slate-200 cursor-pointer p-0 bg-white"
          />
          <input
            id={`${id}-hex`}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`${label} hex value`}
            className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-mono text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative w-[144px] h-[144px] shrink-0 select-none touch-none">
          <canvas
            ref={canvasRef}
            width={WHEEL_SIZE}
            height={WHEEL_SIZE}
            onPointerDown={(e) => {
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              pickColorFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              pickColorFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              draggingRef.current = false;
            }}
            onPointerCancel={() => {
              draggingRef.current = false;
            }}
            className="w-full h-full rounded-full cursor-crosshair shadow-inner ring-1 ring-slate-300/70"
          />
          <span
            aria-hidden="true"
            style={{
              left: `${dotX}px`,
              top: `${dotY}px`,
              backgroundColor: /^#[0-9a-fA-F]{6}$/.test(value)
                ? value
                : "#111827",
            }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white shadow-md ring-1 ring-slate-900/40"
          />
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
            <label htmlFor={`${id}-brightness`}>Brightness</label>
            <span className="font-mono">{Math.round(hsv.v * 100)}%</span>
          </div>
          <input
            id={`${id}-brightness`}
            type="range"
            min={5}
            max={100}
            value={Math.round(hsv.v * 100)}
            onChange={(e) => {
              const nextV = Number(e.target.value) / 100;
              onChange(hsvToHex(hsv.h, hsv.s, nextV));
            }}
            className="w-full accent-slate-900 cursor-pointer"
          />
          <div
            className="h-7 w-full rounded-lg border border-slate-200 shadow-inner"
            style={{
              backgroundColor: /^#[0-9a-fA-F]{6}$/.test(value)
                ? value
                : "#111827",
            }}
          />
        </div>
      </div>
    </div>
  );
}
