"use client";

import { useState, useRef, useEffect } from "react";

const CATEGORY_STYLES = {
  "Alkali Metal": "bg-rose-500/20 border-rose-500/50 text-rose-300 hover:bg-rose-500/35",
  "Alkaline Earth": "bg-orange-500/20 border-orange-500/50 text-orange-300 hover:bg-orange-500/35",
  "Transition Metal": "bg-amber-500/20 border-amber-500/50 text-amber-300 hover:bg-amber-500/35",
  "Post-Transition": "bg-emerald-500/20 border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/35",
  "Metalloid": "bg-teal-500/20 border-teal-500/50 text-teal-300 hover:bg-teal-500/35",
  "Nonmetal": "bg-sky-500/20 border-sky-500/50 text-sky-300 hover:bg-sky-500/35",
  "Halogen": "bg-indigo-500/20 border-indigo-500/50 text-indigo-300 hover:bg-indigo-500/35",
  "Noble Gas": "bg-purple-500/20 border-purple-500/50 text-purple-300 hover:bg-purple-500/35",
};

const ELEMENTS = [
  { z: 1, sym: "H", name: "Hydrogen", mass: 1.008, massNum: 1, group: 1, period: 1, cat: "Nonmetal", config: "1s¹", ox: "-1, +1", ions: "H⁺, H⁻", isotopes: ["¹H (Protium, 99.98%)", "²H (Deuterium, 0.02%)", "³H (Tritium, trace/radioactive)"], phase: "Gas", desc: "The lightest and most abundant chemical element in the universe." },
  { z: 2, sym: "He", name: "Helium", mass: 4.0026, massNum: 4, group: 18, period: 1, cat: "Noble Gas", config: "1s²", ox: "0", ions: "None (inert)", isotopes: ["³He (0.0001%)", "⁴He (99.9999%)"], phase: "Gas", desc: "Colorless, odorless, inert monatomic gas with the lowest boiling point." },
  { z: 3, sym: "Li", name: "Lithium", mass: 6.94, massNum: 7, group: 1, period: 2, cat: "Alkali Metal", config: "[He] 2s¹", ox: "+1", ions: "Li⁺", isotopes: ["⁶Li (7.59%)", "⁷Li (92.41%)"], phase: "Solid", desc: "Soft, silvery-white alkali metal; the least dense solid element." },
  { z: 4, sym: "Be", name: "Beryllium", mass: 9.0122, massNum: 9, group: 2, period: 2, cat: "Alkaline Earth", config: "[He] 2s²", ox: "+2", ions: "Be²⁺", isotopes: ["⁹Be (100%)", "¹⁰Be (trace)"], phase: "Solid", desc: "Lightweight, brittle, steel-gray metal used in aerospace alloys." },
  { z: 5, sym: "B", name: "Boron", mass: 10.81, massNum: 11, group: 13, period: 2, cat: "Metalloid", config: "[He] 2s² 2p¹", ox: "+3", ions: "Rarely forms simple ions", isotopes: ["¹⁰B (19.9%)", "¹¹B (80.1%)"], phase: "Solid", desc: "Essential metalloid used in borosilicate glass and semiconductors." },
  { z: 6, sym: "C", name: "Carbon", mass: 12.011, massNum: 12, group: 14, period: 2, cat: "Nonmetal", config: "[He] 2s² 2p²", ox: "-4, +2, +4", ions: "C⁴⁻ (rare carbide)", isotopes: ["¹²C (98.93%)", "¹³C (1.07%)", "¹⁴C (radioactive dating)"], phase: "Solid", desc: "Backbone of all organic chemistry; forms diamond and graphite." },
  { z: 7, sym: "N", name: "Nitrogen", mass: 14.007, massNum: 14, group: 15, period: 2, cat: "Nonmetal", config: "[He] 2s² 2p³", ox: "-3, -2, -1, +1, +2, +3, +4, +5", ions: "N³⁻ (Nitride)", isotopes: ["¹⁴N (99.64%)", "¹⁵N (0.36%)"], phase: "Gas", desc: "Makes up ~78% of Earth's atmosphere and is vital for amino acids and DNA." },
  { z: 8, sym: "O", name: "Oxygen", mass: 15.999, massNum: 16, group: 16, period: 2, cat: "Nonmetal", config: "[He] 2s² 2p⁴", ox: "-2, -1, +2", ions: "O²⁻ (Oxide), O₂²⁻", isotopes: ["¹⁶O (99.76%)", "¹⁷O (0.04%)", "¹⁸O (0.20%)"], phase: "Gas", desc: "Highly reactive nonmetal essential for cellular respiration and combustion." },
  { z: 9, sym: "F", name: "Fluorine", mass: 18.998, massNum: 19, group: 17, period: 2, cat: "Halogen", config: "[He] 2s² 2p⁵", ox: "-1", ions: "F⁻ (Fluoride)", isotopes: ["¹⁹F (100%)"], phase: "Gas", desc: "Most electronegative and chemically reactive element." },
  { z: 10, sym: "Ne", name: "Neon", mass: 20.180, massNum: 20, group: 18, period: 2, cat: "Noble Gas", config: "[He] 2s² 2p⁶", ox: "0", ions: "None (inert)", isotopes: ["²⁰Ne (90.48%)", "²¹Ne (0.27%)", "²²Ne (9.25%)"], phase: "Gas", desc: "Inert noble gas famous for bright reddish-orange discharge lighting." },

  { z: 11, sym: "Na", name: "Sodium", mass: 22.990, massNum: 23, group: 1, period: 3, cat: "Alkali Metal", config: "[Ne] 3s¹", ox: "+1", ions: "Na⁺", isotopes: ["²³Na (100%)"], phase: "Solid", desc: "Soft, reactive metal vital for nerve impulse transmission." },
  { z: 12, sym: "Mg", name: "Magnesium", mass: 24.305, massNum: 24, group: 2, period: 3, cat: "Alkaline Earth", config: "[Ne] 3s²", ox: "+2", ions: "Mg²⁺", isotopes: ["²⁴Mg (78.99%)", "²⁵Mg (10.0%)", "²⁶Mg (11.01%)"], phase: "Solid", desc: "Found at the center of chlorophyll molecules in plants." },
  { z: 13, sym: "Al", name: "Aluminum", mass: 26.982, massNum: 27, group: 13, period: 3, cat: "Post-Transition", config: "[Ne] 3s² 3p¹", ox: "+3", ions: "Al³⁺", isotopes: ["²⁷Al (100%)"], phase: "Solid", desc: "Lightweight, corrosion-resistant metal abundant in Earth's crust." },
  { z: 14, sym: "Si", name: "Silicon", mass: 28.085, massNum: 28, group: 14, period: 3, cat: "Metalloid", config: "[Ne] 3s² 3p²", ox: "-4, +2, +4", ions: "Rarely forms simple ions", isotopes: ["²⁸Si (92.23%)", "²⁹Si (4.67%)", "³⁰Si (3.10%)"], phase: "Solid", desc: "Primary semiconductor used in microchips and solar panels." },
  { z: 15, sym: "P", name: "Phosphorus", mass: 30.974, massNum: 31, group: 15, period: 3, cat: "Nonmetal", config: "[Ne] 3s² 3p³", ox: "-3, +3, +5", ions: "P³⁻ (Phosphide)", isotopes: ["³¹P (100%)", "³²P (radioactive tracer)"], phase: "Solid", desc: "Key component of ATP, DNA, RNA, and cell membranes." },
  { z: 16, sym: "S", name: "Sulfur", mass: 32.06, massNum: 32, group: 16, period: 3, cat: "Nonmetal", config: "[Ne] 3s² 3p⁴", ox: "-2, +2, +4, +6", ions: "S²⁻ (Sulfide)", isotopes: ["³²S (94.99%)", "³³S (0.75%)", "³⁴S (4.25%)", "³⁶S (0.01%)"], phase: "Solid", desc: "Bright yellow crystalline solid found in certain amino acids." },
  { z: 17, sym: "Cl", name: "Chlorine", mass: 35.45, massNum: 35, group: 17, period: 3, cat: "Halogen", config: "[Ne] 3s² 3p⁵", ox: "-1, +1, +3, +5, +7", ions: "Cl⁻ (Chloride)", isotopes: ["³⁵Cl (75.76%)", "³⁷Cl (24.24%)"], phase: "Gas", desc: "Yellow-green halogen used in water purification and table salt (NaCl)." },
  { z: 18, sym: "Ar", name: "Argon", mass: 39.948, massNum: 40, group: 18, period: 3, cat: "Noble Gas", config: "[Ne] 3s² 3p⁶", ox: "0", ions: "None (inert)", isotopes: ["³⁶Ar (0.33%)", "³⁸Ar (0.06%)", "⁴⁰Ar (99.60%)"], phase: "Gas", desc: "Third most abundant gas in Earth's atmosphere (~0.93%)." },

  { z: 19, sym: "K", name: "Potassium", mass: 39.098, massNum: 39, group: 1, period: 4, cat: "Alkali Metal", config: "[Ar] 4s¹", ox: "+1", ions: "K⁺", isotopes: ["³⁹K (93.26%)", "⁴⁰K (0.01%, radioactive)", "⁴¹K (6.73%)"], phase: "Solid", desc: "Reacts vigorously with water; essential electrolyte for living cells." },
  { z: 20, sym: "Ca", name: "Calcium", mass: 40.078, massNum: 40, group: 2, period: 4, cat: "Alkaline Earth", config: "[Ar] 4s²", ox: "+2", ions: "Ca²⁺", isotopes: ["⁴⁰Ca (96.94%)", "⁴²Ca (0.65%)", "⁴⁴Ca (2.09%)"], phase: "Solid", desc: "Crucial for bone structure, teeth, and muscle contraction." },
  { z: 21, sym: "Sc", name: "Scandium", mass: 44.956, massNum: 45, group: 3, period: 4, cat: "Transition Metal", config: "[Ar] 3d¹ 4s²", ox: "+3", ions: "Sc³⁺", isotopes: ["⁴⁵Sc (100%)"], phase: "Solid", desc: "Silvery-white transition metal used in lightweight alloys." },
  { z: 22, sym: "Ti", name: "Titanium", mass: 47.867, massNum: 48, group: 4, period: 4, cat: "Transition Metal", config: "[Ar] 3d² 4s²", ox: "+2, +3, +4", ions: "Ti³⁺, Ti⁴⁺", isotopes: ["⁴⁶Ti (8.25%)", "⁴⁷Ti (7.44%)", "⁴⁸Ti (73.72%)", "⁴⁹Ti (5.41%)", "⁵⁰Ti (5.18%)"], phase: "Solid", desc: "Strong, low-density metal resistant to seawater corrosion." },
  { z: 23, sym: "V", name: "Vanadium", mass: 50.942, massNum: 51, group: 5, period: 4, cat: "Transition Metal", config: "[Ar] 3d³ 4s²", ox: "+2, +3, +4, +5", ions: "V²⁺, V³⁺, VO²⁺, VO₂⁺", isotopes: ["⁵⁰V (0.25%)", "⁵¹V (99.75%)"], phase: "Solid", desc: "Famous for forming colorful ions in different oxidation states." },
  { z: 24, sym: "Cr", name: "Chromium", mass: 51.996, massNum: 52, group: 6, period: 4, cat: "Transition Metal", config: "[Ar] 3d⁵ 4s¹", ox: "+2, +3, +6", ions: "Cr²⁺, Cr³⁺", isotopes: ["⁵⁰Cr (4.35%)", "⁵²Cr (83.79%)", "⁵³Cr (9.50%)", "⁵⁴Cr (2.36%)"], phase: "Solid", desc: "Hard, glossy metal used in stainless steel and chrome plating." },
  { z: 25, sym: "Mn", name: "Manganese", mass: 54.938, massNum: 55, group: 7, period: 4, cat: "Transition Metal", config: "[Ar] 3d⁵ 4s²", ox: "+2, +3, +4, +6, +7", ions: "Mn²⁺, MnO₄⁻", isotopes: ["⁵⁵Mn (100%)"], phase: "Solid", desc: "Widely used in steelmaking and dry-cell batteries." },
  { z: 26, sym: "Fe", name: "Iron", mass: 55.845, massNum: 56, group: 8, period: 4, cat: "Transition Metal", config: "[Ar] 3d⁶ 4s²", ox: "+2, +3, +6", ions: "Fe²⁺ (Ferrous), Fe³⁺ (Ferric)", isotopes: ["⁵⁴Fe (5.85%)", "⁵⁶Fe (91.75%)", "⁵⁷Fe (2.12%)", "⁵⁸Fe (0.28%)"], phase: "Solid", desc: "Most common element in Earth by mass; carries oxygen in hemoglobin." },
  { z: 27, sym: "Co", name: "Cobalt", mass: 58.933, massNum: 59, group: 9, period: 4, cat: "Transition Metal", config: "[Ar] 3d⁷ 4s²", ox: "+2, +3", ions: "Co²⁺, Co³⁺", isotopes: ["⁵⁹Co (100%)", "⁶⁰Co (radioactive)"], phase: "Solid", desc: "Magnetic metal found in vitamin B12 and lithium-ion batteries." },
  { z: 28, sym: "Ni", name: "Nickel", mass: 58.693, massNum: 58, group: 10, period: 4, cat: "Transition Metal", config: "[Ar] 3d⁸ 4s²", ox: "+2, +3", ions: "Ni²⁺", isotopes: ["⁵⁸Ni (68.08%)", "⁶⁰Ni (26.22%)", "⁶²Ni (3.63%)"], phase: "Solid", desc: "Corrosion-resistant metal used in coins, batteries, and alloys." },
  { z: 29, sym: "Cu", name: "Copper", mass: 63.546, massNum: 63, group: 11, period: 4, cat: "Transition Metal", config: "[Ar] 3d¹⁰ 4s¹", ox: "+1, +2", ions: "Cu⁺, Cu²⁺", isotopes: ["⁶³Cu (69.15%)", "⁶⁵Cu (30.85%)"], phase: "Solid", desc: "Reddish-orange metal with exceptional electrical conductivity." },
  { z: 30, sym: "Zn", name: "Zinc", mass: 65.38, massNum: 64, group: 12, period: 4, cat: "Transition Metal", config: "[Ar] 3d¹⁰ 4s²", ox: "+2", ions: "Zn²⁺", isotopes: ["⁶⁴Zn (49.17%)", "⁶⁶Zn (27.73%)", "⁶⁸Zn (18.45%)"], phase: "Solid", desc: "Used to galvanize steel against rust and essential for many enzymes." },
  { z: 31, sym: "Ga", name: "Gallium", mass: 69.723, massNum: 69, group: 13, period: 4, cat: "Post-Transition", config: "[Ar] 3d¹⁰ 4s² 4p¹", ox: "+3", ions: "Ga³⁺", isotopes: ["⁶⁹Ga (60.11%)", "⁷¹Ga (39.89%)"], phase: "Solid", desc: "Soft metal that melts right in the palm of your hand (~29.8 °C)." },
  { z: 32, sym: "Ge", name: "Germanium", mass: 72.630, massNum: 74, group: 14, period: 4, cat: "Metalloid", config: "[Ar] 3d¹⁰ 4s² 4p²", ox: "+2, +4", ions: "Ge⁴⁺", isotopes: ["⁷⁰Ge (20.5%)", "⁷²Ge (27.4%)", "⁷⁴Ge (36.5%)"], phase: "Solid", desc: "Important semiconductor used in fiber optics and infrared optics." },
  { z: 33, sym: "As", name: "Arsenic", mass: 74.922, massNum: 75, group: 15, period: 4, cat: "Metalloid", config: "[Ar] 3d¹⁰ 4s² 4p³", ox: "-3, +3, +5", ions: "As³⁻", isotopes: ["⁷⁵As (100%)"], phase: "Solid", desc: "Metalloid used in specialized semiconductors and wood preservation." },
  { z: 34, sym: "Se", name: "Selenium", mass: 78.971, massNum: 80, group: 16, period: 4, cat: "Nonmetal", config: "[Ar] 3d¹⁰ 4s² 4p⁴", ox: "-2, +4, +6", ions: "Se²⁻", isotopes: ["⁷⁶Se (9.37%)", "⁷⁸Se (23.77%)", "⁸⁰Se (49.61%)"], phase: "Solid", desc: "Photoconductive nonmetal used in solar cells and glassmaking." },
  { z: 35, sym: "Br", name: "Bromine", mass: 79.904, massNum: 79, group: 17, period: 4, cat: "Halogen", config: "[Ar] 3d¹⁰ 4s² 4p⁵", ox: "-1, +1, +3, +5", ions: "Br⁻ (Bromide)", isotopes: ["⁷⁹Br (50.69%)", "⁸¹Br (49.31%)"], phase: "Liquid", desc: "One of only two elements (with mercury) that is liquid at room temperature." },
  { z: 36, sym: "Kr", name: "Krypton", mass: 83.798, massNum: 84, group: 18, period: 4, cat: "Noble Gas", config: "[Ar] 3d¹⁰ 4s² 4p⁶", ox: "0, +2", ions: "None under normal conditions", isotopes: ["⁸²Kr (11.59%)", "⁸³Kr (11.50%)", "⁸⁴Kr (56.99%)", "⁸⁶Kr (17.28%)"], phase: "Gas", desc: "Noble gas used in high-speed photography flashes and fluorescent bulbs." },
];

export default function PeriodicTable() {
  const [selected, setSelected] = useState(null);
  const [originRect, setOriginRect] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");
  const cardRef = useRef(null);

  const openElement = (el, event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setOriginRect(rect);
    setSelected(el);
    // Let DOM paint the starting position before triggering the transition
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsOpen(true);
      });
    });
  };

  const closeElement = () => {
    setIsOpen(false);
    // Wait for reverse transition to finish before unmounting
    setTimeout(() => {
      setSelected(null);
      setOriginRect(null);
    }, 350);
  };

  // Close with Escape key
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape" && selected) closeElement();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [selected]);

  // Calculate inline transform so the card slides out from the clicked tile
  const getCardStyle = () => {
    if (!originRect) return {};
    if (isOpen) {
      return {
        top: "15vh",
        left: "15vw",
        width: "70vw",
        height: "70vh",
        opacity: 1,
        borderRadius: "1.25rem",
      };
    }
    return {
      top: `${originRect.top}px`,
      left: `${originRect.left}px`,
      width: `${originRect.width}px`,
      height: `${originRect.height}px`,
      opacity: 0.4,
      borderRadius: "0.5rem",
    };
  };

  const matchesFilter = (el) => {
    const matchCat = filterCat === "All" || el.cat === filterCat;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      el.name.toLowerCase().includes(q) ||
      el.sym.toLowerCase().includes(q) ||
      String(el.z) === q;
    return matchCat && matchSearch;
  };

  const neutrons = selected ? selected.massNum - selected.z : 0;

  return (
    <div className="p-4 md:p-6 bg-[#1e1e1e] text-neutral-100 relative">
      {/* Top Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Interactive Periodic Table</h2>
          <p className="text-xs text-neutral-400">
            Click any element to expand its atomic details, isotopes, oxidation states, and ionic charges.
          </p>
        </div>

        <input
          type="text"
          aria-label="Search elements by name, symbol, or atomic number"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, symbol, or Z..."
          className="bg-[#2c2c2c] border border-neutral-700 rounded-lg px-3 py-1.5 text-sm text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-blue-500 w-full md:w-64"
        />
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5 mb-5">
        <button
          onClick={() => setFilterCat("All")}
          className={`px-2.5 py-1 rounded-md text-xs font-medium border transition ${
            filterCat === "All"
              ? "bg-white text-black border-white"
              : "bg-[#2a2a2a] text-neutral-300 border-neutral-700 hover:bg-neutral-700"
          }`}
        >
          All
        </button>
        {Object.keys(CATEGORY_STYLES).map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCat(filterCat === cat ? "All" : cat)}
            className={`px-2.5 py-1 rounded-md text-xs font-medium border transition ${
              filterCat === cat ? "ring-2 ring-white " : "opacity-80 hover:opacity-100 "
            }${CATEGORY_STYLES[cat]}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 18-Column Periodic Grid (scrollable horizontally on mobile) */}
      <div className="overflow-x-auto pb-2">
        <div
          className="grid gap-1.5 min-w-[900px]"
          style={{
            gridTemplateColumns: "repeat(18, minmax(0, 1fr))",
            gridTemplateRows: "repeat(4, minmax(66px, auto))",
          }}
        >
          {ELEMENTS.map((el) => {
            const active = matchesFilter(el);
            return (
              <button
                key={el.z}
                onClick={(e) => openElement(el, e)}
                style={{
                  gridColumnStart: el.group,
                  gridRowStart: el.period,
                }}
                className={`flex flex-col justify-between p-1.5 rounded-lg border text-left transition-all duration-200 cursor-pointer ${
                  CATEGORY_STYLES[el.cat]
                } ${active ? "opacity-100 scale-100" : "opacity-20 scale-95"}`}
              >
                <span className="text-[10px] opacity-80 leading-none">{el.z}</span>
                <span className="text-lg font-bold leading-tight text-center">{el.sym}</span>
                <span className="text-[9px] truncate opacity-85 text-center">{el.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Blurred Backdrop + Sliding Detail Card (70% of viewport) */}
      {selected && (
        <div
          onClick={closeElement}
          className={`fixed inset-0 z-50 transition-all duration-[350ms] ${
            isOpen ? "bg-black/60 backdrop-blur-md" : "bg-black/0 backdrop-blur-none"
          }`}
        >
          <div
            ref={cardRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${selected.name} element details`}
            onClick={(e) => e.stopPropagation()}
            style={getCardStyle()}
            className="fixed z-50 overflow-y-auto bg-[#232323] border border-neutral-600 shadow-2xl transition-all duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] p-6 md:p-8 flex flex-col justify-between"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-neutral-700 pb-5">
              <div className="flex items-center gap-5">
                <div
                  className={`w-20 h-20 md:w-24 md:h-24 rounded-2xl border-2 flex flex-col items-center justify-center shrink-0 ${
                    CATEGORY_STYLES[selected.cat]
                  }`}
                >
                  <span className="text-xs opacity-80">{selected.z}</span>
                  <span className="text-3xl md:text-4xl font-bold leading-none">{selected.sym}</span>
                  <span className="text-[10px] opacity-80 mt-0.5">{selected.mass}</span>
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider text-neutral-400">
                    {selected.cat} • {selected.phase} at STP
                  </span>
                  <h3 className="text-2xl md:text-4xl font-bold text-white">{selected.name}</h3>
                  <p className="text-sm text-neutral-300 mt-1 max-w-xl">{selected.desc}</p>
                </div>
              </div>

              <button
                onClick={closeElement}
                aria-label="Close element details"
                className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Key Atomic Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-6">
              <DetailBox label="Proton Number (Z)" value={selected.z} highlight="text-rose-400" />
              <DetailBox label="Mass Number (A)" value={selected.massNum} highlight="text-white" />
              <DetailBox label="Neutrons (A − Z)" value={neutrons} highlight="text-neutral-300" />
              <DetailBox label="Atomic Mass" value={`${selected.mass} u`} highlight="text-sky-400" />
            </div>

            {/* Chemical Properties */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#1b1b1b] border border-neutral-800 rounded-xl p-4 space-y-3">
                <div>
                  <div className="text-xs uppercase tracking-wider text-neutral-400">
                    Electron Configuration
                  </div>
                  <div className="text-lg font-mono text-emerald-400 mt-0.5">{selected.config}</div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-neutral-400">
                    Oxidation States (ON)
                  </div>
                  <div className="text-base font-semibold text-amber-300 mt-0.5">{selected.ox}</div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-neutral-400">
                    Common Ionic Charges
                  </div>
                  <div className="text-base font-semibold text-blue-400 mt-0.5">{selected.ions}</div>
                </div>
              </div>

              <div className="bg-[#1b1b1b] border border-neutral-800 rounded-xl p-4">
                <div className="text-xs uppercase tracking-wider text-neutral-400 mb-2">
                  Notable Isotopes
                </div>
                <ul className="space-y-2">
                  {selected.isotopes.map((iso, i) => (
                    <li
                      key={i}
                      className="text-sm text-neutral-200 bg-[#262626] px-3 py-2 rounded-lg border border-neutral-700/60"
                    >
                      {iso}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="text-xs text-neutral-500 text-center mt-5">
              Click anywhere outside this card (or press Esc) to return to the periodic table.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailBox({ label, value, highlight }) {
  return (
    <div className="bg-[#1b1b1b] border border-neutral-800 rounded-xl p-3.5">
      <div className="text-xs text-neutral-400">{label}</div>
      <div className={`text-2xl font-bold mt-1 ${highlight}`}>{value}</div>
    </div>
  );
}
