"use client";

import { useState, useEffect, useRef } from "react";

export default function WaveSimulator({ paused = false }) {
  const [frequency, setFrequency] = useState(2.5); // Hz
  const [wavelength, setWavelength] = useState(2.4); // m
  const [amplitude, setAmplitude] = useState(45); // px
  const canvasRef = useRef(null);

  const velocity = (frequency * wavelength).toFixed(2);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId;
    let phase = 0;
    let lastTime = performance.now();

    const draw = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      // Advance phase based on frequency (scaled for visual comfort)
      phase += dt * frequency * 2.2;

      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;
      const pxPerMeter = 65;
      const lambdaPx = wavelength * pxPerMeter;
      const obsX = width * 0.22;

      ctx.clearRect(0, 0, width, height);

      // Dashed vertical observation line
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#525252";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(obsX, 24);
      ctx.lineTo(obsX, height - 20);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "#a3a3a3";
      ctx.font = "13px sans-serif";
      ctx.fillText("observation point", obsX + 8, 22);

      // Sine Wave
      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= width; x++) {
        const y = centerY - amplitude * Math.sin(((x / lambdaPx) * 2 * Math.PI) - phase);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Oscillating dot on the observation point
      const obsY = centerY - amplitude * Math.sin(((obsX / lambdaPx) * 2 * Math.PI) - phase);
      ctx.fillStyle = "#60a5fa";
      ctx.beginPath();
      ctx.arc(obsX, obsY, 8, 0, Math.PI * 2);
      ctx.fill();

      // Wavelength (λ) bracket between two adjacent crests
      const k = (2 * Math.PI) / lambdaPx;
      let crest1X = ((phase + Math.PI / 2) % (2 * Math.PI)) / k;
      while (crest1X < 60) crest1X += lambdaPx;
      const crest2X = crest1X + lambdaPx;

      if (crest2X < width - 20) {
        const crestY = centerY - amplitude;
        const bracketY = centerY + amplitude + 38;

        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "#3b82f6";
        ctx.lineWidth = 1.5;

        // Vertical lines from crests
        ctx.beginPath();
        ctx.moveTo(crest1X, crestY);
        ctx.lineTo(crest1X, bracketY);
        ctx.moveTo(crest2X, crestY);
        ctx.lineTo(crest2X, bracketY);
        // Horizontal bracket line
        ctx.moveTo(crest1X, bracketY);
        ctx.lineTo(crest2X, bracketY);
        ctx.stroke();
        ctx.restore();

        // Crest dots
        ctx.fillStyle = "#60a5fa";
        ctx.beginPath();
        ctx.arc(crest1X, crestY, 4.5, 0, Math.PI * 2);
        ctx.arc(crest2X, crestY, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Solid end caps
        ctx.strokeStyle = "#3b82f6";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(crest1X, bracketY - 6);
        ctx.lineTo(crest1X, bracketY + 6);
        ctx.moveTo(crest2X, bracketY - 6);
        ctx.lineTo(crest2X, bracketY + 6);
        ctx.stroke();

        // λ label
        ctx.fillStyle = "#e5e5e5";
        ctx.font = "italic 18px serif";
        ctx.textAlign = "center";
        ctx.fillText("λ", (crest1X + crest2X) / 2, bracketY - 12);
        ctx.textAlign = "left";
      }

      if (!paused) animationId = requestAnimationFrame(draw);
    };

    animationId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animationId);
  }, [frequency, wavelength, amplitude, paused]);

  return (
    <div className="flex flex-col">
      <div className="bg-[#1e1e1e] p-4 flex justify-center">
        <canvas ref={canvasRef} width={760} height={280} className="w-full h-auto max-w-[760px]" />
      </div>

      {/* Formula Readout */}
      <div className="bg-[#2c2c2c] p-6 space-y-6">
        <div className="text-center space-y-2 font-serif">
          <div className="text-3xl italic tracking-wide text-white">v = f λ</div>
          <div className="text-xl text-neutral-300">
            <span className="italic">v</span> = {frequency.toFixed(1)} × {wavelength.toFixed(1)} ={" "}
            <span className="font-semibold text-blue-400">{velocity} m/s</span>
          </div>
        </div>

        {/* Sliders */}
        <div className="space-y-4">
          <div className="grid grid-cols-[90px_70px_1fr] items-center gap-4">
            <label className="italic font-serif text-lg text-neutral-200">f (freq)</label>
            <span className="text-neutral-300 text-sm tabular-nums">{frequency.toFixed(1)} Hz</span>
            <input
              type="range"
              aria-label="Frequency"
              min={0.5}
              max={6}
              step={0.1}
              value={frequency}
              onChange={(e) => setFrequency(Number(e.target.value))}
              className="w-full h-2.5 bg-[#404040] rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          <div className="grid grid-cols-[90px_70px_1fr] items-center gap-4">
            <label className="italic font-serif text-lg text-neutral-200">λ (wave)</label>
            <span className="text-neutral-300 text-sm tabular-nums">{wavelength.toFixed(1)} m</span>
            <input
              type="range"
              aria-label="Wavelength"
              min={1.0}
              max={4.5}
              step={0.1}
              value={wavelength}
              onChange={(e) => setWavelength(Number(e.target.value))}
              className="w-full h-2.5 bg-[#404040] rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          <div className="grid grid-cols-[90px_70px_1fr] items-center gap-4">
            <label className="text-sm text-neutral-200">Amplitude</label>
            <span className="text-neutral-300 text-sm tabular-nums">{amplitude} px</span>
            <input
              type="range"
              aria-label="Amplitude"
              min={15}
              max={70}
              step={1}
              value={amplitude}
              onChange={(e) => setAmplitude(Number(e.target.value))}
              className="w-full h-2.5 bg-[#404040] rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
