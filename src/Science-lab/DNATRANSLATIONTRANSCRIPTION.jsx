import { useEffect, useMemo, useState } from "react";
import "./dna-translation.css";

const GENETIC_CODE = {
  UUU: ["Phe", "Phenylalanine"], UUC: ["Phe", "Phenylalanine"],
  UUA: ["Leu", "Leucine"], UUG: ["Leu", "Leucine"],
  CUU: ["Leu", "Leucine"], CUC: ["Leu", "Leucine"],
  CUA: ["Leu", "Leucine"], CUG: ["Leu", "Leucine"],
  AUU: ["Ile", "Isoleucine"], AUC: ["Ile", "Isoleucine"],
  AUA: ["Ile", "Isoleucine"], AUG: ["Met", "Methionine (start)"],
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
  UAA: ["STOP", "Stop codon"], UAG: ["STOP", "Stop codon"],
  CAU: ["His", "Histidine"], CAC: ["His", "Histidine"],
  CAA: ["Gln", "Glutamine"], CAG: ["Gln", "Glutamine"],
  AAU: ["Asn", "Asparagine"], AAC: ["Asn", "Asparagine"],
  AAA: ["Lys", "Lysine"], AAG: ["Lys", "Lysine"],
  GAU: ["Asp", "Aspartic acid"], GAC: ["Asp", "Aspartic acid"],
  GAA: ["Glu", "Glutamic acid"], GAG: ["Glu", "Glutamic acid"],
  UGU: ["Cys", "Cysteine"], UGC: ["Cys", "Cysteine"],
  UGA: ["STOP", "Stop codon"], UGG: ["Trp", "Tryptophan"],
  CGU: ["Arg", "Arginine"], CGC: ["Arg", "Arginine"],
  CGA: ["Arg", "Arginine"], CGG: ["Arg", "Arginine"],
  AGU: ["Ser", "Serine"], AGC: ["Ser", "Serine"],
  AGA: ["Arg", "Arginine"], AGG: ["Arg", "Arginine"],
  GGU: ["Gly", "Glycine"], GGC: ["Gly", "Glycine"],
  GGA: ["Gly", "Glycine"], GGG: ["Gly", "Glycine"],
};

const COMPLEMENT = { A: "U", T: "A", C: "G", G: "C" };
const BASE_COLORS = { A: "#e7a65a", T: "#d97979", C: "#73a9d8", G: "#83b78a" };
const INITIAL_TEMPLATE = "TACTTCTTTGAACCGATT";

function transcribe(template) {
  return [...template].map((base) => COMPLEMENT[base] ?? "N").join("");
}

function getCodons(sequence) {
  return Array.from({ length: Math.floor(sequence.length / 3) }, (_, index) => {
    const codon = sequence.slice(index * 3, index * 3 + 3);
    const [abbr, full] = GENETIC_CODE[codon] ?? ["?", "Incomplete codon"];
    return { codon, abbr, full, index };
  });
}

function DnaHelix({ template, cursor, onSelectBase, selectedBase }) {
  const width = Math.max(680, template.length * 38 + 80);
  const spacing = (width - 100) / Math.max(template.length - 1, 1);
  const height = 260;
  const yAt = (index) => 130 + Math.sin(index * 0.72) * 55;
  const xAt = (index) => 50 + index * spacing;

  return (
    <svg className="dna-visual" viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label={`DNA template and complementary coding strand, ${template.length} bases`}>
      <defs>
        <linearGradient id="dna-backbone" x1="0" x2="1">
          <stop offset="0" stopColor="#566b87" />
          <stop offset="1" stopColor="#8c79ae" />
        </linearGradient>
      </defs>
      <text x="20" y="24" className="dna-strand-label">3′ template strand</text>
      <text x="20" y="250" className="dna-strand-label">5′ complementary strand</text>
      <polyline points={template.split("").map((_, i) => `${xAt(i)},${yAt(i)}`).join(" ")}
        fill="none" stroke="url(#dna-backbone)" strokeWidth="4" strokeLinecap="round" />
      <polyline points={template.split("").map((_, i) => `${xAt(i)},${height - yAt(i)}`).join(" ")}
        fill="none" stroke="url(#dna-backbone)" strokeWidth="4" strokeLinecap="round" />
      {template.split("").map((base, index) => {
        const x = xAt(index);
        const y = yAt(index);
        const paired = { A: "T", T: "A", C: "G", G: "C" }[base];
        return (
          <g key={index} className={index === cursor ? "dna-base active" : "dna-base"}
            onClick={() => onSelectBase(index)} role="button" tabIndex="0"
            aria-label={`Template base ${index + 1}, ${base}; select for mutation`}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") onSelectBase(index);
            }}>
            <line x1={x} y1={y} x2={x} y2={height - y} className="dna-rung" />
            <circle cx={x} cy={y} r={selectedBase === index ? 14 : 11}
              fill={BASE_COLORS[base]} className="dna-nucleotide" />
            <circle cx={x} cy={height - y} r="9" fill={BASE_COLORS[paired]} opacity=".74" />
            <text x={x} y={y + 4} className="dna-letter">{base}</text>
            <text x={x} y={height - y + 4} className="dna-letter paired">{paired}</text>
          </g>
        );
      })}
      {template.length > 0 && (
        <g className="polymerase" transform={`translate(${xAt(cursor)} 130)`}>
          <circle r="25" />
          <text y="4">Pol</text>
        </g>
      )}
    </svg>
  );
}

function RibosomeView({ codons, activeCodon, aminoAcids }) {
  const width = Math.max(680, codons.length * 100 + 80);
  const start = 48;
  const spacing = 100;
  const activeX = start + Math.max(activeCodon, 0) * spacing + 34;
  return (
    <svg className="translation-visual" viewBox={`0 0 ${width} 300`} role="img"
      aria-label="mRNA codons passing through the ribosome with a growing amino-acid chain">
      <text x="24" y="28" className="dna-strand-label">Growing polypeptide</text>
      {aminoAcids.map((aa, index) => (
        <g key={`${aa}-${index}`} className="peptide-bead"
          transform={`translate(${Math.min(100 + index * 43, width - 55)} 72)`}>
          <circle r="17" />
          <text y="4">{aa}</text>
        </g>
      ))}
      <path d={`M 48 112 Q ${activeX} 78 ${activeX + 70} 112`} className="peptide-link" />
      <rect x={activeX - 40} y="105" width="150" height="82" rx="35" className="ribosome-body" />
      <text x={activeX + 35} y="151" className="ribosome-label">RIBOSOME</text>
      <line x1="25" y1="214" x2={width - 25} y2="214" className="mrna-line" />
      <text x="24" y="244" className="dna-strand-label">mRNA 5′ → 3′</text>
      {codons.map(({ codon, abbr, index }) => {
        const x = start + index * spacing;
        const active = index === activeCodon;
        const anticodon = [...codon].reverse().map((base) =>
          ({ A: "U", U: "A", C: "G", G: "C" })[base]).join("");
        return (
          <g key={`${codon}-${index}`} className={active ? "codon active" : "codon"}>
            <rect x={x} y="194" width="70" height="42" rx="9" />
            <text x={x + 35} y="220">{codon}</text>
            <text x={x + 35} y="267" className="codon-aa">{abbr}</text>
            {active && abbr !== "STOP" && (
              <g className="trna">
                <path d={`M ${x + 35} 192 L ${x + 35} 165 M ${x + 25} 175 L ${x + 45} 175`} />
                <text x={x + 35} y="160">{anticodon}</text>
              </g>
            )}
          </g>
        );
      })}
      {codons.length === 0 && <text x="30" y="205" className="empty-visual">Add at least 3 DNA bases to make an mRNA codon.</text>}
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

  const mrna = useMemo(() => transcribe(template), [template]);
  const codons = useMemo(() => getCodons(mrna), [mrna]);
  const startIndex = codons.findIndex(({ codon }) => codon === "AUG");
  const codingCodons = startIndex < 0 ? [] : codons.slice(startIndex);
  const stopOffset = codingCodons.findIndex(({ abbr }) => abbr === "STOP");
  const translatedCodons = stopOffset < 0 ? codingCodons : codingCodons.slice(0, stopOffset);
  const stopIndex = stopOffset < 0 ? -1 : startIndex + stopOffset;
  const aminoAcids = translatedCodons.map(({ abbr }) => abbr);
  const activeCodon = startIndex < 0
    ? -1
    : startIndex + Math.min(cursor, Math.max(codingCodons.length - 1, 0));
  const currentCodon = codons[activeCodon];
  const maxSteps = mode === "transcription" ? Math.max(template.length, 1) : Math.max(codingCodons.length, 1);
  const canTranslate = mode !== "translation" || startIndex >= 0;
  const progress = Math.min(cursor / maxSteps, 1);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = window.setInterval(() => {
      setCursor((step) => Math.min(step + 1, maxSteps));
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
    setTemplate((sequence) => sequence.slice(0, selectedBase) + replacement + sequence.slice(selectedBase + 1));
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

  return (
    <main className="dna-lab">
      <header className="dna-header">
        <div>
          <p className="dna-eyebrow">MOLECULAR BIOLOGY · INTERACTIVE MODEL</p>
          <h1>From DNA to protein</h1>
          <p className="dna-intro">Explore how a DNA template is transcribed into mRNA and decoded into an amino-acid chain.</p>
        </div>
        <span className="dna-status"><i /> Model ready</span>
      </header>

      <div className="dna-layout">
        <section className="dna-main">
          <div className="dna-card dna-scene-card">
            <div className="dna-card-heading">
              <div>
                <span className="dna-step-label">{mode === "transcription" ? "01 · TRANSCRIPTION" : "02 · TRANSLATION"}</span>
                <h2>{mode === "transcription" ? "Copy the template strand" : "Read the mRNA message"}</h2>
              </div>
              <div className="dna-tabs" role="tablist" aria-label="Molecular process">
                <button className={mode === "transcription" ? "selected" : ""} onClick={() => setMode("transcription")} role="tab" aria-selected={mode === "transcription"}>Transcription</button>
                <button className={mode === "translation" ? "selected" : ""} onClick={() => setMode("translation")} role="tab" aria-selected={mode === "translation"}>Translation</button>
              </div>
            </div>

            <div className="dna-scene">
              {mode === "transcription"
                ? <DnaHelix template={template} cursor={Math.min(cursor, Math.max(template.length - 1, 0))} onSelectBase={setSelectedBase} selectedBase={selectedBase} />
                : <RibosomeView codons={codons} activeCodon={activeCodon} aminoAcids={translatedCodons.slice(0, Math.min(cursor, translatedCodons.length)).map(({ abbr }) => abbr)} />}
            </div>

            <div className="dna-playback">
              <div className="dna-play-buttons">
                <button className="dna-play" disabled={!canTranslate} onClick={() => {
                  if (cursor >= maxSteps) setCursor(0);
                  setIsPlaying((playing) => !playing);
                }} aria-label={isPlaying ? "Pause animation" : "Play animation"}>{isPlaying ? "Ⅱ" : "▶"} <span>{isPlaying ? "Pause" : "Play"}</span></button>
                <button onClick={step} disabled={!canTranslate || cursor >= maxSteps}>Step</button>
                <button onClick={reset}>Reset</button>
              </div>
              <label className="dna-speed">Speed
                <select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}>
                  <option value="1000">Slow</option>
                  <option value="650">Normal</option>
                  <option value="300">Fast</option>
                </select>
              </label>
              <div className="dna-progress" aria-label={`Animation progress ${Math.round(progress * 100)} percent`}>
                <span style={{ width: `${progress * 100}%` }} />
              </div>
              <div className="dna-progress-copy"><span>{mode === "transcription" ? "RNA polymerase movement" : "Ribosome movement"}</span><strong>{Math.round(progress * 100)}%</strong></div>
            </div>
          </div>

          <div className="dna-sequence-grid">
            <section className="dna-card dna-sequence-card">
              <div className="dna-card-heading compact">
                <div><span className="dna-step-label">TEMPLATE</span><h2>DNA sequence</h2></div>
                <span className="dna-direction">3′ → 5′</span>
              </div>
              <label className="dna-visually-hidden" htmlFor="dna-template">Edit DNA template sequence</label>
              <textarea id="dna-template" spellCheck="false" value={template} onChange={(event) => updateTemplate(event.target.value)} />
              <p className="dna-help">Template strand · A, T, C, and G only · click a base in the model to select it</p>
              <div className="dna-base-chips">
                {template.split("").map((base, index) => (
                  <button key={`${index}-${base}`} className={selectedBase === index ? "active" : ""}
                    style={{ "--base-color": BASE_COLORS[base] }} onClick={() => setSelectedBase(index)}
                    aria-label={`Select base ${index + 1}, ${base}`}>{base}<small>{index + 1}</small></button>
                ))}
              </div>
              <div className="dna-mutation">
                <label>Selected position
                  <select value={selectedBase} onChange={(event) => setSelectedBase(Number(event.target.value))} disabled={!template.length}>
                    {template.split("").map((base, index) => <option key={index} value={index}>{index + 1} · {base}</option>)}
                  </select>
                </label>
                <label>Change to
                  <select value={replacement} onChange={(event) => setReplacement(event.target.value)}>
                    {["A", "T", "C", "G"].map((base) => <option key={base} value={base}>{base}</option>)}
                  </select>
                </label>
                <button className="dna-mutate-button" onClick={applyMutation} disabled={!template.length || template[selectedBase] === replacement}>Apply mutation</button>
              </div>
            </section>

            <section className="dna-card dna-output-card">
              <div className="dna-card-heading compact">
                <div><span className="dna-step-label">TRANSCRIBED MESSAGE</span><h2>mRNA</h2></div>
                <span className="dna-direction">5′ → 3′</span>
              </div>
              <div className="dna-mrna-sequence" aria-label={`mRNA sequence ${mrna || "empty"}`}>
                {mrna.split("").map((base, index) => <span key={index} style={{ "--base-color": BASE_COLORS[base] }}>{base}</span>)}
                {!mrna && <span className="dna-empty">Enter DNA bases to see mRNA.</span>}
              </div>
              <div className="dna-divider" />
              <span className="dna-step-label">CODONS · READ IN TRIPLETS</span>
              <div className="dna-codon-list">
                {codons.map(({ codon, abbr, full, index }) => (
                  <div key={`${codon}-${index}`} className={`dna-codon ${mode === "translation" && index === activeCodon ? "current" : ""} ${abbr === "STOP" ? "stop" : ""}`}>
                    <span>{codon}</span><b>{abbr}</b><small>{full}</small>
                  </div>
                ))}
                {mrna.length % 3 !== 0 && <p className="dna-incomplete">{mrna.length % 3} unpaired base{mrna.length % 3 === 1 ? "" : "s"} at the end do not form a complete codon.</p>}
                {!codons.length && <p className="dna-incomplete">Three bases make one codon.</p>}
              </div>
              <div className="dna-peptide">
                <span className="dna-step-label">POLYPEPTIDE</span>
                <p>{aminoAcids.length ? aminoAcids.join(" – ") : "Waiting for a complete codon"}</p>
                {startIndex < 0
                  ? <small>No in-frame AUG start codon; translation cannot begin.</small>
                  : stopIndex >= 0
                    ? <small>Translation terminates at codon {stopIndex + 1} ({codons[stopIndex].codon}).</small>
                    : <small>No in-frame stop codon after AUG in this sequence.</small>}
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
                <p>RNA polymerase reads the DNA template <b>3′ → 5′</b> and builds a complementary RNA strand <b>5′ → 3′</b>.</p>
                <div className="dna-pairing">
                  <span><b>A</b> → U</span><span><b>T</b> → A</span>
                  <span><b>C</b> → G</span><span><b>G</b> → C</span>
                </div>
                <p className="dna-note">RNA uses uracil (U) in place of thymine (T).</p>
              </>
            ) : (
              <>
                <p>The ribosome reads mRNA 5′ → 3′ in non-overlapping triplets. Each codon specifies an amino acid or a stop signal.</p>
                <div className="dna-callout"><b>{currentCodon?.codon ?? "—"}</b><span>{currentCodon ? `${currentCodon.full}${currentCodon.abbr === "STOP" ? " · release signal" : ""}` : "No complete codon yet"}</span></div>
                <p className="dna-note">A tRNA anticodon pairs antiparallel with its mRNA codon and carries the matching amino acid.</p>
              </>
            )}
          </section>

          <section className="dna-card dna-context">
            <span className="dna-step-label">CELLULAR CONTEXT</span>
            <h2>Where does it happen?</h2>
            <div className="dna-toggle" role="group" aria-label="Cell type">
              <button className={organism === "prokaryote" ? "selected" : ""} onClick={() => setOrganism("prokaryote")}>Prokaryote</button>
              <button className={organism === "eukaryote" ? "selected" : ""} onClick={() => setOrganism("eukaryote")}>Eukaryote</button>
            </div>
            <p>{organism === "prokaryote"
              ? "No nucleus: transcription and translation can be coupled, so ribosomes may begin translating an mRNA before transcription is complete."
              : "Transcription occurs in the nucleus. Eukaryotic pre-mRNA is processed (5′ cap, splicing, and poly-A tail) before translation in the cytoplasm."}</p>
            <span className="dna-context-tag">{organism === "prokaryote" ? "COUPLED · NO NUCLEUS" : "PROCESSING · NUCLEUS → CYTOPLASM"}</span>
          </section>

          <section className="dna-card dna-glossary">
            <span className="dna-step-label">QUICK GLOSSARY</span>
            <dl>
              <div><dt>Codon</dt><dd>Three mRNA bases read together.</dd></div>
              <div><dt>Anticodon</dt><dd>Three complementary tRNA bases.</dd></div>
              <div><dt>Start</dt><dd>AUG, which codes for methionine.</dd></div>
              <div><dt>Stop</dt><dd>UAA, UAG, or UGA; no amino acid is added.</dd></div>
            </dl>
          </section>
        </aside>
      </div>
    </main>
  );
}
