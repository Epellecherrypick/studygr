"use client";

import { useState, useMemo } from "react";

const ELEMENTS = [
  { symbol: "n", name: "Neutronium" },
  { symbol: "H", name: "Hydrogen" },
  { symbol: "He", name: "Helium" },
  { symbol: "Li", name: "Lithium" },
  { symbol: "Be", name: "Beryllium" },
  { symbol: "B", name: "Boron" },
  { symbol: "C", name: "Carbon" },
  { symbol: "N", name: "Nitrogen" },
  { symbol: "O", name: "Oxygen" },
  { symbol: "F", name: "Fluorine" },
  { symbol: "Ne", name: "Neon" },
];

export default function AtomBuilder() {
  const [protons, setProtons] = useState(8);
  const [neutrons, setNeutrons] = useState(8);
  const [electrons, setElectrons] = useState(10);

  const element = ELEMENTS[protons] || { symbol: "?", name: "Unknown" };
  const massNumber = protons + neutrons;
  const netCharge = protons - electrons;

  // Split electrons into Bohr shells: max 2 in shell 1, max 8 in shell 2
  const innerShellCount = Math.min(electrons, 2);
  const outerShellCount = Math.max(0, electrons - 2);

  // Arrange protons & neutrons in a tight spiral cluster for the nucleus
  const nucleons = useMemo(() => {
    const items = [
      ...Array.from({ length: protons }, (_, i) => ({ type: "p", id: `p-${i}` })),
      ...Array.from({ length: neutrons }, (_, i) => ({ type: "n", id: `n-${i}` })),
    ];
    // Deterministic shuffle so protons and neutrons mix nicely
    items.sort((a, b) => (a.id.charCodeAt(2) * 31) % 7 - (b.id.charCodeAt(2) * 31) % 7);
    return items.map((item, idx) => {
      const angle = idx * 2.39996; // Golden angle in radians
      const radius = idx === 0 ? 0 : 12 * Math.sqrt(idx);
      return {
        ...item,
        x: 150 + radius * Math.cos(angle),
        y: 150 + radius * Math.sin(angle),
      };
    });
  }, [protons, neutrons]);

  return (
    <div className="flex flex-col">
      {/* Visualization Area */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 md:p-8 bg-[#1e1e1e] items-center">
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 300 300" className="w-64 h-64 md:w-72 md:h-72">
            {/* Electron Shells */}
            <circle cx="150" cy="150" r="82" fill="none" stroke="#3a3a3a" strokeWidth="1.5" />
            <circle cx="150" cy="150" r="120" fill="none" stroke="#3a3a3a" strokeWidth="1.5" />

            {/* Nucleus background glow */}
            <circle cx="150" cy="150" r="56" fill="#2a2a2a" opacity="0.6" />

            {/* Nucleons */}
            {nucleons.map((n) => (
              <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
                <circle r="10.5" fill={n.type === "p" ? "#e11d48" : "#9ca3af"} />
                <text
                  textAnchor="middle"
                  dy="4"
                  fontSize="11"
                  fontWeight="bold"
                  fill="#ffffff"
                >
                  {n.type === "p" ? "+" : "n"}
                </text>
              </g>
            ))}

            {/* Inner Shell Electrons (animated rotation) */}
            <g className="origin-[150px_150px] animate-[spin_10s_linear_infinite]">
              {Array.from({ length: innerShellCount }).map((_, i) => {
                const angle = (i / Math.max(innerShellCount, 1)) * 2 * Math.PI - Math.PI / 2;
                const x = 150 + 82 * Math.cos(angle);
                const y = 150 + 82 * Math.sin(angle);
                return (
                  <g key={`in-${i}`} transform={`translate(${x}, ${y})`}>
                    <circle r="9" fill="#3b82f6" />
                    <text textAnchor="middle" dy="3.5" fontSize="13" fontWeight="bold" fill="#fff">
                      -
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Outer Shell Electrons (animated counter-rotation) */}
            <g className="origin-[150px_150px] animate-[spin_18s_linear_infinite_reverse]">
              {Array.from({ length: outerShellCount }).map((_, i) => {
                const angle = (i / Math.max(outerShellCount, 1)) * 2 * Math.PI - Math.PI / 2;
                const x = 150 + 120 * Math.cos(angle);
                const y = 150 + 120 * Math.sin(angle);
                return (
                  <g key={`out-${i}`} transform={`translate(${x}, ${y})`}>
                    <circle r="9" fill="#3b82f6" />
                    <text textAnchor="middle" dy="3.5" fontSize="13" fontWeight="bold" fill="#fff">
                      -
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Legend */}
          <div className="flex gap-5 text-xs text-neutral-300 mt-2">
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-rose-600 inline-flex items-center justify-center font-bold text-white text-[10px]">
                +
              </span>
              proton
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-gray-400 inline-flex items-center justify-center font-bold text-white text-[10px]">
                n
              </span>
              neutron
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-blue-500 inline-flex items-center justify-center font-bold text-white text-[10px]">
                -
              </span>
              electron
            </span>
          </div>
        </div>

        {/* Live Readout Panel */}
        <div className="space-y-6">
          <div className="flex items-baseline justify-between border-b border-neutral-800 pb-4">
            <span className="text-neutral-400 font-medium">Element</span>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-white">{element.symbol}</span>
              <span className="text-neutral-300">{element.name}</span>
            </div>
          </div>

          <div className="flex items-baseline justify-between border-b border-neutral-800 pb-4">
            <span className="text-neutral-400 font-medium">Mass number</span>
            <span className="text-3xl font-bold text-white">{massNumber}</span>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-neutral-400 font-medium">Net charge</span>
            <div className="flex items-baseline gap-2">
              <span
                className={`text-3xl font-bold ${
                  netCharge > 0
                    ? "text-rose-400"
                    : netCharge < 0
                    ? "text-blue-400"
                    : "text-emerald-400"
                }`}
              >
                {netCharge > 0 ? `+${netCharge}` : netCharge}
              </span>
              <span className="text-sm text-neutral-400">
                {netCharge > 0
                  ? "positive (cation)"
                  : netCharge < 0
                  ? "negative (anion)"
                  : "neutral"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Area */}
      <div className="bg-[#2c2c2c] p-6 space-y-5">
        <SliderRow label="Protons" value={protons} min={1} max={10} onChange={setProtons} accent="accent-rose-500" />
        <SliderRow label="Neutrons" value={neutrons} min={0} max={12} onChange={setNeutrons} accent="accent-gray-300" />
        <SliderRow label="Electrons" value={electrons} min={0} max={10} onChange={setElectrons} accent="accent-blue-500" />
      </div>
    </div>
  );
}

function SliderRow({ label, value, min, max, onChange, accent }) {
  return (
    <div className="grid grid-cols-[100px_36px_1fr] items-center gap-4">
      <label className="text-neutral-200 font-medium">{label}</label>
      <span className="text-neutral-400 text-right tabular-nums">{value}</span>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`w-full h-2.5 bg-[#404040] rounded-lg appearance-none cursor-pointer ${accent}`}
      />
    </div>
  );
}
