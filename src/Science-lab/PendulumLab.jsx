"use client";

import { useState, useEffect, useRef } from "react";

export default function PendulumLab({ paused = false }) {
  const [length, setLength] = useState(1.5); // meters
  const [gravity, setGravity] = useState(9.81); // m/s^2
  const [maxAngleDeg, setMaxAngleDeg] = useState(30); // degrees
  const canvasRef = useRef(null);

  const period = 2 * Math.PI * Math.sqrt(length / gravity);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId;
    const startTime = performance.now();

    const draw = (now) => {
      const t = (now - startTime) / 1000;
      const omega = Math.sqrt(gravity / length);
      const maxAngleRad = (maxAngleDeg * Math.PI) / 180;
      const theta = maxAngleRad * Math.cos(omega * t);

      const width = canvas.width;
      const height = canvas.height;
      const pivotX = width / 2;
      const pivotY = 30;
      const pxLength = length * 95;

      const bobX = pivotX + pxLength * Math.sin(theta);
      const bobY = pivotY + pxLength * Math.cos(theta);

      ctx.clearRect(0, 0, width, height);

      // Reference dashed vertical line
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#404040";
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(pivotX, height - 20);
      ctx.stroke();
      ctx.restore();

      // Ceiling support
      ctx.strokeStyle = "#737373";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pivotX - 60, pivotY);
      ctx.lineTo(pivotX + 60, pivotY);
      ctx.stroke();

      // String
      ctx.strokeStyle = "#d4d4d4";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(bobX, bobY);
      ctx.stroke();

      // Bob
      ctx.fillStyle = "#10b981";
      ctx.beginPath();
      ctx.arc(bobX, bobY, 16, 0, Math.PI * 2);
      ctx.fill();

      if (!paused) animationId = requestAnimationFrame(draw);
    };

    animationId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animationId);
  }, [length, gravity, maxAngleDeg, paused]);

  return (
    <div className="flex flex-col">
      <div className="bg-[#1e1e1e] p-4 flex justify-center">
        <canvas ref={canvasRef} width={600} height={290} className="w-full h-auto max-w-[600px]" />
      </div>

      <div className="bg-[#2c2c2c] p-6 space-y-6">
        <div className="text-center space-y-1 font-serif">
          <div className="text-2xl italic text-white">T = 2π √(L / g)</div>
          <div className="text-lg text-neutral-300">
            Period <span className="italic">T</span> ={" "}
            <span className="font-semibold text-emerald-400">{period.toFixed(2)} s</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          <button onClick={() => setGravity(1.62)} className="px-3 py-1 text-xs rounded bg-[#404040] hover:bg-neutral-600">
            Moon (1.62 m/s²)
          </button>
          <button onClick={() => setGravity(9.81)} className="px-3 py-1 text-xs rounded bg-[#404040] hover:bg-neutral-600">
            Earth (9.81 m/s²)
          </button>
          <button onClick={() => setGravity(24.79)} className="px-3 py-1 text-xs rounded bg-[#404040] hover:bg-neutral-600">
            Jupiter (24.79 m/s²)
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-[100px_70px_1fr] items-center gap-4">
            <label className="text-sm text-neutral-200">Length (L)</label>
            <span className="text-neutral-300 text-sm tabular-nums">{length.toFixed(2)} m</span>
            <input
              type="range"
              aria-label="Pendulum length"
              min={0.5}
              max={2.4}
              step={0.05}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              className="w-full h-2.5 bg-[#404040] rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          <div className="grid grid-cols-[100px_70px_1fr] items-center gap-4">
            <label className="text-sm text-neutral-200">Gravity (g)</label>
            <span className="text-neutral-300 text-sm tabular-nums">{gravity.toFixed(2)}</span>
            <input
              type="range"
              aria-label="Gravity"
              min={1.6}
              max={25}
              step={0.1}
              value={gravity}
              onChange={(e) => setGravity(Number(e.target.value))}
              className="w-full h-2.5 bg-[#404040] rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          <div className="grid grid-cols-[100px_70px_1fr] items-center gap-4">
            <label className="text-sm text-neutral-200">Start Angle</label>
            <span className="text-neutral-300 text-sm tabular-nums">{maxAngleDeg}°</span>
            <input
              type="range"
              aria-label="Starting angle"
              min={5}
              max={60}
              step={1}
              value={maxAngleDeg}
              onChange={(e) => setMaxAngleDeg(Number(e.target.value))}
              className="w-full h-2.5 bg-[#404040] rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
