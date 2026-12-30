"use client";

import { useState, useMemo } from "react";

export default function CellTransportLab() {
  const [outsideSolute, setOutsideSolute] = useState(50); // 0 to 100
  const insideSolute = 50;

  const state =
    outsideSolute < insideSolute
      ? { label: "Hypotonic", desc: "Water enters the cell (swells / may lyse)", radius: 58 + (50 - outsideSolute) * 0.36, color: "#38bdf8" }
      : outsideSolute > insideSolute
      ? { label: "Hypertonic", desc: "Water leaves the cell (shrinks / crenation)", radius: 58 - (outsideSolute - 50) * 0.32, color: "#f59e0b" }
      : { label: "Isotonic", desc: "Net water movement is zero (equilibrium)", radius: 58, color: "#10b981" };

  // Deterministic solute dots outside the cell
  const soluteDots = useMemo(() => {
    return Array.from({ length: outsideSolute }, (_, i) => {
      const angle = i * 2.39996;
      const dist = 95 + (i % 5) * 14;
      return {
        id: i,
        x: 180 + dist * Math.cos(angle),
        y: 130 + dist * Math.sin(angle) * 0.72,
      };
    });
  }, [outsideSolute]);

  return (
    <div className="flex flex-col">
      <div className="bg-[#1e1e1e] p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <svg viewBox="0 0 360 260" className="w-full max-w-sm mx-auto bg-[#16202a] rounded-xl border border-neutral-700">
          {/* Outside Solute Particles */}
          {soluteDots.map((dot) => (
            <circle key={dot.id} cx={dot.x} cy={dot.y} r="3.5" fill="#fbbf24" opacity="0.85" />
          ))}

          {/* Animal Cell Membrane */}
          <circle
            cx="180"
            cy="130"
            r={state.radius}
            fill={state.color}
            fillOpacity="0.22"
            stroke={state.color}
            strokeWidth="3.5"
            className="transition-all duration-500 ease-out"
          />

          {/* Inside Nucleus */}
          <circle
            cx="180"
            cy="130"
            r={state.radius * 0.28}
            fill={state.color}
            fillOpacity="0.7"
            className="transition-all duration-500 ease-out"
          />
          {Array.from({ length: 8 }, (_, i) => {
            const angle = i * Math.PI / 4;
            const dx = Math.cos(angle) * 82;
            const dy = Math.sin(angle) * 82;
            const inward = outsideSolute < insideSolute || (outsideSolute === insideSolute && i % 2 === 0);
            return <circle key={i} className="water-particle" r="3" fill="#7dd3fc"
              cx={180 + (inward ? dx : dx * 0.35)} cy={130 + (inward ? dy : dy * 0.35)}
              style={{ "--water-x": `${(inward ? -0.65 : 0.65) * dx}px`, "--water-y": `${(inward ? -0.65 : 0.65) * dy}px`, animationDelay: `${-i * 0.25}s` }} />;
          })}
        </svg>

        <div className="space-y-4">
          <div>
            <div className="text-xs uppercase tracking-wider text-neutral-400">Solution Type</div>
            <div className="text-3xl font-bold" style={{ color: state.color }}>
              {state.label}
            </div>
          </div>
          <p className="text-neutral-300 text-sm leading-relaxed">{state.desc}</p>
          <div className="grid grid-cols-2 gap-3 text-sm pt-2">
            <div className="bg-[#2c2c2c] p-3 rounded-lg">
              <div className="text-neutral-400 text-xs">Inside Solute</div>
              <div className="text-lg font-bold text-white">{insideSolute}%</div>
            </div>
            <div className="bg-[#2c2c2c] p-3 rounded-lg">
              <div className="text-neutral-400 text-xs">Outside Solute</div>
              <div className="text-lg font-bold text-amber-400">{outsideSolute}%</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#2c2c2c] p-6">
        <div className="grid grid-cols-[150px_45px_1fr] items-center gap-4">
          <label className="text-sm text-neutral-200 font-medium">Outside Solute %</label>
          <span className="text-neutral-300 text-sm tabular-nums">{outsideSolute}%</span>
          <input
            type="range"
            aria-label="Outside solute percentage"
            min={0}
            max={100}
            value={outsideSolute}
            onChange={(e) => setOutsideSolute(Number(e.target.value))}
            className="w-full h-2.5 bg-[#404040] rounded-lg appearance-none cursor-pointer accent-amber-400"
          />
        </div>
      </div>
    </div>
  );
}
