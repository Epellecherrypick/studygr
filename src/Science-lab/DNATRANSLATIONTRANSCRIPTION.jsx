import { useEffect, useMemo, useState } from "react";
import "./dna-translation.css";

const GENETIC_CODE = {
  UUU: ["Phe", "Phenylalanine"], UUC: ["Phe", "Phenylalanine"],
  UUA: ["Leu", "Leucine"], UUG: ["Leu", "Leucine"],
  CUU: ["Leu", "Leucine"], CUC: ["Leu", "Leucine"],
  CUA: ["Leu", "Leucine"], CUG: ["Leu", "Leucine"],
  AUU: ["Ile", "Isoleucine"], AUC: ["Ile", "Isoleucine"],
  AUA: ["Ile", "Isoleucine"], AUG: ["Met", "Methionine (Start)"],
  GUU: ["Val", "Valine"], GUC: ["Val", "Valine"],
  GUA: ["Val", "Valine"], GUG: ["Val", "Valine"],
  UCU: ["Ser", "Serine"], UCC: ["Ser", "Serine"],
  UCA: ["Ser", "Serine"], UCG: ["Ser", "Serine"],
  CCU: ["Pro", "Proline"], CCC: ["Pro", "Proline"],
  CCA: ["Pro", "Proline"], CCG: ["Pro", "Proline"],
  ACU: ["Thr", "Threonine"], ACC: ["Thr", "Threonine"],
  ACA: ["Thr", "Threonine"], ACG: ["Thr", "Threonine"],
  GCU: ["Ala", "Alanine"], GCC: ["Ala", "Alanine"],
  GCA: ["Ala", "Alanine"], GCG: ["Ala", "Alanine"],
  UAU: ["Tyr", "Tyrosine"], UAC: ["Tyr", "Tyrosine"],
  UAA: ["STOP", "Stop codon (UAA)"], UAG: ["STOP", "Stop codon (UAG)"],
  CAU: ["His", "Histidine"], CAC: ["His", "Histidine"],
  CAA: ["Gln", "Glutamine"], CAG: ["Gln", "Glutamine"],
  AAU: ["Asn", "Asparagine"], AAC: ["Asn", "Asparagine"],
  AAA: ["Lys", "Lysine"], AAG: ["Lys", "Lysine"],
  GAU: ["Asp", "Aspartic acid"], GAC: ["Asp", "Aspartic acid"],
  GAA: ["Glu", "Glutamic acid"], GAG: ["Glu", "Glutamic acid"],
  UGU: ["Cys", "Cysteine"], UGC: ["Cys", "Cysteine"],
  UGA: ["STOP", "Stop codon (UGA)"], UGG: ["Trp", "Tryptophan"],
  CGU: ["Arg", "Arginine"], CGC: ["Arg", "Arginine"],
  CGA: ["Arg", "Arginine"], CGG: ["Arg", "Arginine"],
  AGU: ["Ser", "Serine"], AGC: ["Ser", "Serine"],
  AGA: ["Arg", "Arginine"], AGG: ["Arg", "Arginine"],
  GGU: ["Gly", "Glycine"], GGC: ["Gly", "Glycine"],
  GGA: ["Gly", "Glycine"], GGG: ["Gly", "Glycine"],
};

const COMPLEMENT_RNA = { A: "U", T: "A", C: "G", G: "C" };
const COMPLEMENT_DNA = { A: "T", T: "A", C: "G", G: "C" };
const HBOND_COUNT = { A: 2, T: 2, C: 3, G: 3 };
const BASE_COLORS = { A: "#e7a65a", T: "#d97979", C: "#73a9d8", G: "#83b78a", U: "#b892e8" };
const INITIAL_TEMPLATE = "TACTTCTTTGAACCGATT";

function transcribe(template) {
  return [...template].map((base) => COMPLEMENT_RNA[base] ?? "N").join("");
}

function getCodons(sequence) {
  return Array.from({ length: Math.floor(sequence.length / 3) }, (_, index) => {
    const codon = sequence.slice(index * 3, index * 3 + 3);
    const [abbr, full] = GENETIC_CODE[codon] ?? ["?", "Incomplete codon"];
    return { codon, abbr, full, index };
  });
}

function getAnticodon3to5(codon5to3) {
  // Codon is 5'-b1 b2 b3-3'; antiparallel tRNA anticodon is 3'-a1 a2 a3-5'
  const pair = { A: "U", U: "A", C: "G", G: "C" };
  return [...codon5to3].map((b) => pair[b] ?? "?").join("");
}

function DnaHelix3D({ template, cursor, onSelectBase, selectedBase, spinAngle }) {
  const width = Math.max(720, template.length * 44 + 120);
  const height = 310;
  const centerY = 155;
  const spacing = (width - 140) / Math.max(template.length - 1, 1);
  const radiusX = 52;
  const twistPerBase = 0.52; // ~30 deg per base pair

  const project3D = (index, strandOffset) => {
    const x = 70 + index * spacing;
    const angle = index * twistPerBase + spinAngle + strandOffset;
    // z in [-1, 1] where +1 is closer to viewer
    const zNorm = Math.cos(angle);
    const y = centerY + Math.sin(angle) * radiusX;
    const perspective = 1 + zNorm * 0.22;
    return { x, y, zNorm, perspective };
  };

  const items = [];
  for (let i = 0; i < template.length; i++) {
    const base = template[i];
    const paired = COMPLEMENT_DNA[base] ?? "N";
    const p1 = project3D(i, 0); // 3' -> 5' template strand
    const p2 = project3D(i, Math.PI); // 5' -> 3' complementary strand
    const avgZ = (p1.zNorm + p2.zNorm) / 2;

    items.push({
      type: "rung",
      key: `rung-${i}`,
      z: avgZ,
      x1: p1.x,
      y1: p1.y,
      x2: p2.x,
      y2: p2.y,
      hBonds: HBOND_COUNT[base] ?? 2,
      isActive: i === cursor,
    });

    items.push({
      type: "base",
      key: `tpl-${i}`,
      index: i,
      strand: "template",
      letter: base,
      x: p1.x,
      y: p1.y,
      z: p1.zNorm,
      scale: p1.perspective,
      isActive: i === cursor,
      isSelected: i === selectedBase,
    });

    items.push({
      type: "base",
      key: `cmp-${i}`,
      index: i,
      strand: "coding",
      letter: paired,
      x: p2.x,
      y: p2.y,
      z: p2.zNorm,
      scale: p2.perspective,
      isActive: i === cursor,
      isSelected: false,
    });
  }

  // Sort back-to-front by z depth for realistic 3D overlap
  items.sort((a, b) => a.z - b.z);

  const strand1Points = template
    .split("")
    .map((_, i) => {
      const p = project3D(i, 0);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

  const strand2Points = template
    .split("")
    .map((_, i) => {
      const p = project3D(i, Math.PI);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

  const polPos = project3D(Math.min(cursor, Math.max(template.length - 1, 0)), 0);

  return (
    <svg
      className="dna-visual dna-3d-scene"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`3D spinning DNA double helix with ${template.length} base pairs`}
    >
      <defs>
        <linearGradient id="helix-grad-1" x1="0" x2="1">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>
        <linearGradient id="helix-grad-2" x1="0" x2="1">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
        <radialGradient id="pol-3d" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="65%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </radialGradient>
      </defs>

      <text x="20" y="22" className="dna-strand-label">
        3′ Template Strand (read 3′ → 5′ by RNA Pol)
      </text>
      <text x="20" y="294" className="dna-strand-label">
        5′ Coding / Sense Strand (matches mRNA with T → U)
      </text>

      {/* Back & front backbone ribbons */}
      <polyline
        points={strand1Points}
        fill="none"
        stroke="url(#helix-grad-1)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.85"
      />
      <polyline
        points={strand2Points}
        fill="none"
        stroke="url(#helix-grad-2)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.75"
      />

      {items.map((item) => {
        if (item.type === "rung") {
          const opacity = 0.28 + ((item.z + 1) / 2) * 0.55;
          return (
            <g key={item.key} opacity={opacity}>
              <line
                x1={item.x1}
                y1={item.y1}
                x2={item.x2}
                y2={item.y2}
                className={item.isActive ? "dna-rung active-rung" : "dna-rung"}
              />
              <text
                x={(item.x1 + item.x2) / 2}
                y={(item.y1 + item.y2) / 2 - 4}
                className="hbond-badge"
              >
                {item.hBonds}H
              </text>
            </g>
          );
        }

        const isTemplate = item.strand === "template";
        const r = (isTemplate ? 12.5 : 10.5) * item.scale;
        const depthAlpha = 0.52 + ((item.z + 1) / 2) * 0.48;

        return (
          <g
            key={item.key}
            transform={`translate(${item.x}, ${item.y})`}
            opacity={depthAlpha}
            className={isTemplate ? "dna-base clickable-3d" : "dna-base"}
            onClick={isTemplate ? () => onSelectBase(item.index) : undefined}
            role={isTemplate ? "button" : undefined}
            tabIndex={isTemplate ? 0 : undefined}
            aria-label={
              isTemplate
                ? `Template base ${item.index + 1}, ${item.letter}; click to select for mutation`
                : undefined
            }
            onKeyDown={
              isTemplate
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") onSelectBase(item.index);
                  }
                : undefined
            }
          >
            {item.isSelected && (
              <circle
                r={r + 5}
                fill="none"
                stroke="#ffffff"
                strokeWidth="2"
                strokeDasharray="3 2"
              />
            )}
            <circle
              r={r}
              fill={BASE_COLORS[item.letter] ?? "#94a3b8"}
              stroke={item.isActive ? "#ffffff" : "rgba(15,23,42,0.65)"}
              strokeWidth={item.isActive ? 2.5 : 1.5}
            />
            <text y={4 * item.scale} className="dna-letter-3d">
              {item.letter}
            </text>
          </g>
        );
      })}

      {/* 3D RNA Polymerase marker */}
      {template.length > 0 && (
        <g
          className="polymerase-3d"
          transform={`translate(${polPos.x}, ${polPos.y - 26})`}
        >
          <ellipse rx="24" ry="14" fill="url(#pol-3d)" stroke="#fef08a" strokeWidth="1.2" />
          <text y="3.5">RNA Pol</text>
        </g>
      )}
    </svg>
  );
}

function RibosomeView3D({ codons, activeCodon, aminoAcids, spinAngle }) {
  const width = Math.max(720, codons.length * 108 + 90);
  const start = 52;
  const spacing = 108;
  const activeX = start + Math.max(activeCodon, 0) * spacing + 36;
  const current = codons[activeCodon];
  const isStop = current?.abbr === "STOP";
  const anticodon3to5 = current && !isStop ? getAnticodon3to5(current.codon) : null;

  return (
    <svg
      className="translation-visual dna-3d-scene"
      viewBox={`0 0 ${width} 330`}
      role="img"
      aria-label="3D ribosome translating mRNA codons into an N-to-C polypeptide chain"
    >
      <defs>
        <linearGradient id="ribo-shell" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <radialGradient id="aa-sphere" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#6ee7b7" />
          <stop offset="70%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#047857" />
        </radialGradient>
        <radialGradient id="stop-sphere" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fda4af" />
          <stop offset="70%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#9f1239" />
        </radialGradient>
      </defs>

      <text x="24" y="24" className="dna-strand-label">
        Growing Polypeptide (N-terminus → C-terminus)
      </text>

      {/* Growing polypeptide chain with subtle 3D depth wave */}
      {aminoAcids.map((aa, index) => {
        const bx = Math.min(82 + index * 48, width - 60);
        const by = 66 + Math.sin(index * 0.9 + spinAngle * 1.5) * 6;
        const bScale = 0.94 + Math.cos(index * 0.9 + spinAngle * 1.5) * 0.06;
        return (
          <g key={`${aa}-${index}`} transform={`translate(${bx}, ${by}) scale(${bScale})`}>
            {index > 0 && (
              <line
                x1="-48"
                y1="0"
                x2="0"
                y2="0"
                stroke="#34d399"
                strokeWidth="3"
              />
            )}
            <circle r="18" fill="url(#aa-sphere)" stroke="#a7f3d0" strokeWidth="1.5" />
            <text y="4" className="aa-bead-label">{aa}</text>
            {index === 0 && (
              <text y="-23" className="terminus-tag">N</text>
            )}
            {index === aminoAcids.length - 1 && (
              <text y="-23" className="terminus-tag">C</text>
            )}
          </g>
        );
      })}

      {/* 3D-shaded Ribosome housing active codon */}
      <rect
        x={activeX - 46}
        y="104"
        width="164"
        height="86"
        rx="38"
        fill="url(#ribo-shell)"
        stroke="#64748b"
        strokeWidth="2"
      />
      <text x={activeX + 36} y="124" className="ribosome-sublabel">
        E · P · A SITES
      </text>
      <text x={activeX + 36} y="152" className="ribosome-label">
        RIBOSOME
      </text>

      {/* tRNA or Release Factor at active codon */}
      {current && activeCodon >= 0 && (
        isStop ? (
          <g transform={`translate(${activeX + 36}, 172)`}>
            <circle r="13" fill="url(#stop-sphere)" stroke="#fecdd3" strokeWidth="1.5" />
            <text y="4" className="aa-bead-label">RF</text>
          </g>
        ) : (
          <g transform={`translate(${activeX + 36}, 173)`}>
            <rect
              x="-34"
              y="-13"
              width="68"
              height="20"
              rx="6"
              fill="#1e293b"
              stroke="#c084fc"
              strokeWidth="1.5"
            />
            <text y="1" className="anticodon-label">
              3′ {anticodon3to5} 5′
            </text>
          </g>
        )
      )}

      {/* mRNA track */}
      <line x1="25" y1="224" x2={width - 25} y2="224" className="mrna-line" />
      <text x="24" y="286" className="dna-strand-label">
        mRNA 5′ → 3′ (read in non-overlapping triplets)
      </text>

      {codons.map(({ codon, abbr, index }) => {
        const x = start + index * spacing;
        const active = index === activeCodon;
        return (
          <g
            key={`${codon}-${index}`}
            className={active ? "codon active" : abbr === "STOP" ? "codon stop-codon" : "codon"}
          >
            <rect x={x} y="204" width="74" height="40" rx="9" />
            <text x={x + 37} y="229">{codon}</text>
            <text x={x + 37} y="264" className="codon-aa">{abbr}</text>
          </g>
        );
      })}

      {codons.length === 0 && (
        <text x="30" y="215" className="empty-visual">
          Add at least 3 DNA bases to form an mRNA codon.
        </text>
      )}
    </svg>
  );
}

export default function DNATranslationTranscription() {
  const [template, setTemplate] = useState(INITIAL_TEMPLATE);
  const [mode, setMode] = useState("transcription");
  const [organism, setOrganism] = useState("eukaryote");
  const [cursor, setCursor] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(650);
  const [selectedBase, setSelectedBase] = useState(0);
  const [replacement, setReplacement] = useState("A");
  const [spin3D, setSpin3D] = useState(true);
  const [spinSpeed, setSpinSpeed] = useState(1.2);
  const [spinAngle, setSpinAngle] = useState(0);

  const mrna = useMemo(() => transcribe(template), [template]);
  const codons = useMemo(() => getCodons(mrna), [mrna]);
  const startIndex = codons.findIndex(({ codon }) => codon === "AUG");
  const codingCodons = startIndex < 0 ? [] : codons.slice(startIndex);
  const stopOffset = codingCodons.findIndex(({ abbr }) => abbr === "STOP");
  const translatedCodons = stopOffset < 0 ? codingCodons : codingCodons.slice(0, stopOffset);
  const stopIndex = stopOffset < 0 ? -1 : startIndex + stopOffset;
  const aminoAcids = translatedCodons.map(({ abbr }) => abbr);
  const activeCodon =
    startIndex < 0
      ? -1
      : startIndex + Math.min(cursor, Math.max(codingCodons.length - 1, 0));
  const currentCodon = codons[activeCodon];
  const maxSteps =
    mode === "transcription" ? Math.max(template.length, 1) : Math.max(codingCodons.length, 1);
  const canTranslate = mode !== "translation" || startIndex >= 0;
  const progress = Math.min(cursor / maxSteps, 1);

  // Continuous 3D rotation loop
  useEffect(() => {
    if (!spin3D) return undefined;
    let rafId;
    let last = performance.now();
    const tick = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      setSpinAngle((prev) => prev + dt * spinSpeed);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [spin3D, spinSpeed]);

  // Step/play loop for transcription or translation
  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = window.setInterval(() => {
      setCursor((stepVal) => Math.min(stepVal + 1, maxSteps));
    }, speed);
    return () => window.clearInterval(timer);
  }, [isPlaying, maxSteps, speed]);

  useEffect(() => {
    if (isPlaying && cursor >= maxSteps) setIsPlaying(false);
  }, [cursor, isPlaying, maxSteps]);

  useEffect(() => {
    setCursor(0);
    setIsPlaying(false);
  }, [mode]);

  const updateTemplate = (value) => {
    const next = value.toUpperCase().replace(/[^ATCG]/g, "");
    setTemplate(next);
    setSelectedBase((position) => Math.min(position, Math.max(next.length - 1, 0)));
  };

  const applyMutation = () => {
    if (!template.length || template[selectedBase] === replacement) return;
    setTemplate(
      (sequence) =>
        sequence.slice(0, selectedBase) + replacement + sequence.slice(selectedBase + 1)
    );
    setCursor(0);
    setIsPlaying(false);
  };

  const step = () => {
    setIsPlaying(false);
    setCursor((position) => Math.min(position + 1, maxSteps));
  };

  const reset = () => {
    setIsPlaying(false);
    setCursor(0);
  };

  const pairedBase = template[selectedBase] ? COMPLEMENT_DNA[template[selectedBase]] : "—";
  const transcribedBase = template[selectedBase] ? COMPLEMENT_RNA[template[selectedBase]] : "—";

  return (
    <main className="dna-lab">
      <header className="dna-header">
        <div>
          <p className="dna-eyebrow">MOLECULAR BIOLOGY · 3D INTERACTIVE MODEL</p>
          <h1>From DNA to protein</h1>
          <p className="dna-intro">
            Spin the 3D double helix, inspect antiparallel base pairing, transcribe DNA into mRNA, and translate codons into an N-to-C polypeptide chain.
          </p>
        </div>
        <span className="dna-status">
          <i /> 3D Engine Active
        </span>
      </header>

      <div className="dna-layout">
        <section className="dna-main">
          <div className="dna-card dna-scene-card">
            <div className="dna-card-heading">
              <div>
                <span className="dna-step-label">
                  {mode === "transcription" ? "01 · TRANSCRIPTION" : "02 · TRANSLATION"}
                </span>
                <h2>
                  {mode === "transcription"
                    ? "3D Helix & Template Copying"
                    : "3D Ribosome & Codon Decoding"}
                </h2>
              </div>
              <div className="dna-tabs" role="tablist" aria-label="Molecular process">
                <button
                  className={mode === "transcription" ? "selected" : ""}
                  onClick={() => setMode("transcription")}
                  role="tab"
                  aria-selected={mode === "transcription"}
                >
                  Transcription
                </button>
                <button
                  className={mode === "translation" ? "selected" : ""}
                  onClick={() => setMode("translation")}
                  role="tab"
                  aria-selected={mode === "translation"}
                >
                  Translation
                </button>
              </div>
            </div>

            {/* 3D Spin Controls */}
            <div className="dna-spin-bar">
              <button
                type="button"
                className={spin3D ? "spin-toggle active" : "spin-toggle"}
                onClick={() => setSpin3D((s) => !s)}
              >
                {spin3D ? "⟳ 3D Spin: ON" : "⟲ 3D Spin: PAUSED"}
              </button>
              <label className="dna-speed">
                Spin rate
                <input
                  type="range"
                  min="0.3"
                  max="3.0"
                  step="0.1"
                  value={spinSpeed}
                  onChange={(e) => setSpinSpeed(Number(e.target.value))}
                />
              </label>
              <span className="dna-hbond-key">
                H-bonds: <b>A=T (2H)</b> · <b>C≡G (3H)</b>
              </span>
            </div>

            <div className="dna-scene">
              {mode === "transcription" ? (
                <DnaHelix3D
                  template={template}
                  cursor={Math.min(cursor, Math.max(template.length - 1, 0))}
                  onSelectBase={setSelectedBase}
                  selectedBase={selectedBase}
                  spinAngle={spinAngle}
                />
              ) : (
                <RibosomeView3D
                  codons={codons}
                  activeCodon={activeCodon}
                  aminoAcids={translatedCodons
                    .slice(0, Math.min(cursor, translatedCodons.length))
                    .map(({ abbr }) => abbr)}
                  spinAngle={spinAngle}
                />
              )}
            </div>

            <div className="dna-playback">
              <div className="dna-play-buttons">
                <button
                  className="dna-play"
                  disabled={!canTranslate}
                  onClick={() => {
                    if (cursor >= maxSteps) setCursor(0);
                    setIsPlaying((playing) => !playing);
                  }}
                  aria-label={isPlaying ? "Pause animation" : "Play animation"}
                >
                  {isPlaying ? "Ⅱ" : "▶"} <span>{isPlaying ? "Pause" : "Play"}</span>
                </button>
                <button onClick={step} disabled={!canTranslate || cursor >= maxSteps}>
                  Step
                </button>
                <button onClick={reset}>Reset</button>
              </div>
              <label className="dna-speed">
                Step speed
                <select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}>
                  <option value="1000">Slow</option>
                  <option value="650">Normal</option>
                  <option value="300">Fast</option>
                </select>
              </label>
              <div
                className="dna-progress"
                aria-label={`Animation progress ${Math.round(progress * 100)} percent`}
              >
                <span style={{ width: `${progress * 100}%` }} />
              </div>
              <div className="dna-progress-copy">
                <span>
                  {mode === "transcription" ? "RNA polymerase movement" : "Ribosome movement"}
                </span>
                <strong>{Math.round(progress * 100)}%</strong>
              </div>
            </div>
          </div>

          <div className="dna-sequence-grid">
            <section className="dna-card dna-sequence-card">
              <div className="dna-card-heading compact">
                <div>
                  <span className="dna-step-label">TEMPLATE</span>
                  <h2>DNA sequence</h2>
                </div>
                <span className="dna-direction">3′ → 5′</span>
              </div>
              <label className="dna-visually-hidden" htmlFor="dna-template">
                Edit DNA template sequence
              </label>
              <textarea
                id="dna-template"
                spellCheck="false"
                value={template}
                onChange={(event) => updateTemplate(event.target.value)}
              />
              <p className="dna-help">
                Template strand · A, T, C, and G only · click a base in the 3D helix to select it
              </p>
              <div className="dna-base-chips">
                {template.split("").map((base, index) => (
                  <button
                    key={`${index}-${base}`}
                    className={selectedBase === index ? "active" : ""}
                    style={{ "--base-color": BASE_COLORS[base] }}
                    onClick={() => setSelectedBase(index)}
                    aria-label={`Select base ${index + 1}, ${base}`}
                  >
                    {base}
                    <small>{index + 1}</small>
                  </button>
                ))}
              </div>
              <div className="dna-mutation">
                <label>
                  Selected base
                  <select
                    value={selectedBase}
                    onChange={(event) => setSelectedBase(Number(event.target.value))}
                    disabled={!template.length}
                  >
                    {template.split("").map((base, index) => (
                      <option key={index} value={index}>
                        #{index + 1} · {base} (pairs {COMPLEMENT_DNA[base]} → mRNA{" "}
                        {COMPLEMENT_RNA[base]})
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Mutate to
                  <select
                    value={replacement}
                    onChange={(event) => setReplacement(event.target.value)}
                  >
                    {["A", "T", "C", "G"].map((base) => (
                      <option key={base} value={base}>
                        {base}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  className="dna-mutate-button"
                  onClick={applyMutation}
                  disabled={!template.length || template[selectedBase] === replacement}
                >
                  Apply mutation
                </button>
              </div>
              {template.length > 0 && (
                <p className="dna-pair-readout">
                  Pos #{selectedBase + 1}: Template <b>{template[selectedBase]}</b> · Opposite DNA{" "}
                  <b>{pairedBase}</b> · mRNA base <b>{transcribedBase}</b>
                </p>
              )}
            </section>

            <section className="dna-card dna-output-card">
              <div className="dna-card-heading compact">
                <div>
                  <span className="dna-step-label">TRANSCRIBED MESSAGE</span>
                  <h2>mRNA</h2>
                </div>
                <span className="dna-direction">5′ → 3′</span>
              </div>
              <div className="dna-mrna-sequence" aria-label={`mRNA sequence ${mrna || "empty"}`}>
                {mrna.split("").map((base, index) => (
                  <span key={index} style={{ "--base-color": BASE_COLORS[base] }}>
                    {base}
                  </span>
                ))}
                {!mrna && <span className="dna-empty">Enter DNA bases to see mRNA.</span>}
              </div>
              <div className="dna-divider" />
              <span className="dna-step-label">CODONS · READ IN TRIPLETS</span>
              <div className="dna-codon-list">
                {codons.map(({ codon, abbr, full, index }) => (
                  <div
                    key={`${codon}-${index}`}
                    className={`dna-codon ${
                      mode === "translation" && index === activeCodon ? "current" : ""
                    } ${abbr === "STOP" ? "stop" : ""}`}
                  >
                    <span>{codon}</span>
                    <b>{abbr}</b>
                    <small>{full}</small>
                  </div>
                ))}
                {mrna.length % 3 !== 0 && (
                  <p className="dna-incomplete">
                    {mrna.length % 3} unpaired base{mrna.length % 3 === 1 ? "" : "s"} at the end
                    do not form a complete codon.
                  </p>
                )}
                {!codons.length && <p className="dna-incomplete">Three bases make one codon.</p>}
              </div>
              <div className="dna-peptide">
                <span className="dna-step-label">POLYPEPTIDE (N → C)</span>
                <p>
                  {aminoAcids.length
                    ? `N-term · ${aminoAcids.join(" – ")} · C-term`
                    : "Waiting for a complete codon"}
                </p>
                {startIndex < 0 ? (
                  <small>No in-frame AUG start codon; translation cannot begin.</small>
                ) : stopIndex >= 0 ? (
                  <small>
                    Translation terminates at codon {stopIndex + 1} ({codons[stopIndex].codon}) via
                    release factor (RF).
                  </small>
                ) : (
                  <small>No in-frame stop codon after AUG in this sequence.</small>
                )}
              </div>
            </section>
          </div>
        </section>

        <aside className="dna-sidebar">
          <section className="dna-card dna-explain">
            <span className="dna-step-label">HOW IT WORKS</span>
            <h2>{mode === "transcription" ? "Transcription" : "Translation"}</h2>
            {mode === "transcription" ? (
              <>
                <p>
                  RNA polymerase reads the DNA template <b>3′ → 5′</b> and synthesizes mRNA{" "}
                  <b>5′ → 3′</b> using complementary base pairing.
                </p>
                <div className="dna-pairing">
                  <span>
                    <b>A</b> → U
                  </span>
                  <span>
                    <b>T</b> → A
                  </span>
                  <span>
                    <b>C</b> → G
                  </span>
                  <span>
                    <b>G</b> → C
                  </span>
                </div>
                <p className="dna-note">
                  RNA uses uracil (<b>U</b>) instead of thymine (<b>T</b>). A=T pairs have 2
                  hydrogen bonds; C≡G pairs have 3.
                </p>
              </>
            ) : (
              <>
                <p>
                  The ribosome reads mRNA <b>5′ → 3′</b> in triplets. Aminoacyl-tRNA brings the
                  matching amino acid while release factors (RF) terminate at stop codons.
                </p>
                <div className="dna-callout">
                  <b>{currentCodon?.codon ?? "—"}</b>
                  <span>
                    {currentCodon
                      ? `${currentCodon.full}${
                          anticodon3to5 ? ` · tRNA anticodon 3′ ${anticodon3to5} 5′` : ""
                        }`
                      : "No complete codon yet"}
                  </span>
                </div>
                <p className="dna-note">
                  Polypeptides grow from the amino end (<b>N-terminus</b>) to the carboxyl end (
                  <b>C-terminus</b>).
                </p>
              </>
            )}
          </section>

          <section className="dna-card dna-context">
            <span className="dna-step-label">CELLULAR CONTEXT</span>
            <h2>Where does it happen?</h2>
            <div className="dna-toggle" role="group" aria-label="Cell type">
              <button
                className={organism === "prokaryote" ? "selected" : ""}
                onClick={() => setOrganism("prokaryote")}
              >
                Prokaryote
              </button>
              <button
                className={organism === "eukaryote" ? "selected" : ""}
                onClick={() => setOrganism("eukaryote")}
              >
                Eukaryote
              </button>
            </div>
            <p>
              {organism === "prokaryote"
                ? "No nucleus: transcription and translation are coupled in the cytoplasm—ribosomes can bind and translate mRNA while RNA polymerase is still transcribing."
                : "Compartmentalized: transcription happens in the nucleus; pre-mRNA gets a 5′ cap, splicing (intron removal), and poly-A tail before export to cytoplasmic ribosomes."}
            </p>
            <span className="dna-context-tag">
              {organism === "prokaryote"
                ? "COUPLED · CYTOPLASM"
                : "SPLICED & EXPORTED · NUCLEUS → CYTOPLASM"}
            </span>
          </section>

          <section className="dna-card dna-glossary">
            <span className="dna-step-label">QUICK GLOSSARY</span>
            <dl>
              <div>
                <dt>Template strand</dt>
                <dd>Read 3′ → 5′ by RNA polymerase to build 5′ → 3′ mRNA.</dd>
              </div>
              <div>
                <dt>Codon & Anticodon</dt>
                <dd>5′ → 3′ mRNA triplet paired antiparallel with a 3′ → 5′ tRNA anticodon.</dd>
              </div>
              <div>
                <dt>Start (AUG)</dt>
                <dd>Initiates translation with Methionine (Met).</dd>
              </div>
              <div>
                <dt>Stop (UAA/UAG/UGA)</dt>
                <dd>Recruits release factors; adds no amino acid.</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </main>
  );
}
