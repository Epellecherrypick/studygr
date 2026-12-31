"use client";

import { useState, useEffect } from "react";

const CATEGORY_STYLES = {
  "Alkali Metal": "bg-rose-500/20 border-rose-500/50 text-rose-300 hover:bg-rose-500/35",
  "Alkaline Earth": "bg-orange-500/20 border-orange-500/50 text-orange-300 hover:bg-orange-500/35",
  "Transition Metal": "bg-amber-500/20 border-amber-500/50 text-amber-300 hover:bg-amber-500/35",
  "Lanthanide": "bg-lime-500/20 border-lime-500/50 text-lime-300 hover:bg-lime-500/35",
  "Actinide": "bg-fuchsia-500/20 border-fuchsia-500/50 text-fuchsia-300 hover:bg-fuchsia-500/35",
  "Post-Transition": "bg-emerald-500/20 border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/35",
  "Metalloid": "bg-teal-500/20 border-teal-500/50 text-teal-300 hover:bg-teal-500/35",
  "Nonmetal": "bg-sky-500/20 border-sky-500/50 text-sky-300 hover:bg-sky-500/35",
  "Halogen": "bg-indigo-500/20 border-indigo-500/50 text-indigo-300 hover:bg-indigo-500/35",
  "Noble Gas": "bg-purple-500/20 border-purple-500/50 text-purple-300 hover:bg-purple-500/35",
};

// Compact base records [z, sym, name, mass, group, period, cat, config, ox, ions, isotopes, phase, desc]
const RAW_ELEMENTS = [
  [1, "H", "Hydrogen", 1.008, 1, 1, "Nonmetal", "1s¹", "-1, +1", "H⁺, H⁻", ["¹H (99.98%)", "²H Deuterium (0.02%)", "³H Tritium (trace)"], "Gas", "Lightest element and most abundant in the universe."],
  [2, "He", "Helium", 4.0026, 18, 1, "Noble Gas", "1s²", "0", "None (inert)", ["³He (0.0001%)", "⁴He (99.9999%)"], "Gas", "Inert noble gas with the lowest boiling point of any element."],

  [3, "Li", "Lithium", 6.94, 1, 2, "Alkali Metal", "[He] 2s¹", "+1", "Li⁺", ["⁶Li (7.59%)", "⁷Li (92.41%)"], "Solid", "Soft alkali metal widely used in rechargeable batteries."],
  [4, "Be", "Beryllium", 9.0122, 2, 2, "Alkaline Earth", "[He] 2s²", "+2", "Be²⁺", ["⁹Be (100%)"], "Solid", "Rigid, lightweight alkaline earth metal used in aerospace alloys."],
  [5, "B", "Boron", 10.81, 13, 2, "Metalloid", "[He] 2s² 2p¹", "+3", "Rarely simple ions", ["¹⁰B (19.9%)", "¹¹B (80.1%)"], "Solid", "Metalloid used in borosilicate glass, ceramics, and semiconductors."],
  [6, "C", "Carbon", 12.011, 14, 2, "Nonmetal", "[He] 2s² 2p²", "-4, +2, +4", "C⁴⁻ (rare)", ["¹²C (98.93%)", "¹³C (1.07%)", "¹⁴C (radioactive)"], "Solid", "Foundation of organic chemistry; forms diamond, graphite, and graphene."],
  [7, "N", "Nitrogen", 14.007, 15, 2, "Nonmetal", "[He] 2s² 2p³", "-3 to +5", "N³⁻", ["¹⁴N (99.64%)", "¹⁵N (0.36%)"], "Gas", "Makes up ~78% of Earth's atmosphere; key to proteins and nucleic acids."],
  [8, "O", "Oxygen", 15.999, 16, 2, "Nonmetal", "[He] 2s² 2p⁴", "-2, -1, +2", "O²⁻, O₂²⁻", ["¹⁶O (99.76%)", "¹⁷O (0.04%)", "¹⁸O (0.20%)"], "Gas", "Reactive nonmetal vital for respiration, oxidation, and water."],
  [9, "F", "Fluorine", 18.998, 17, 2, "Halogen", "[He] 2s² 2p⁵", "-1", "F⁻", ["¹⁹F (100%)"], "Gas", "Most electronegative and chemically reactive element."],
  [10, "Ne", "Neon", 20.18, 18, 2, "Noble Gas", "[He] 2s² 2p⁶", "0", "None (inert)", ["²⁰Ne (90.48%)", "²¹Ne (0.27%)", "²²Ne (9.25%)"], "Gas", "Noble gas producing a bright reddish-orange glow in discharge tubes."],

  [11, "Na", "Sodium", 22.99, 1, 3, "Alkali Metal", "[Ne] 3s¹", "+1", "Na⁺", ["²³Na (100%)"], "Solid", "Soft alkali metal essential for nerve signaling and fluid balance."],
  [12, "Mg", "Magnesium", 24.305, 2, 3, "Alkaline Earth", "[Ne] 3s²", "+2", "Mg²⁺", ["²⁴Mg (78.99%)", "²⁵Mg (10.0%)", "²⁶Mg (11.01%)"], "Solid", "Lightweight metal at the core of chlorophyll and many structural alloys."],
  [13, "Al", "Aluminum", 26.982, 13, 3, "Post-Transition", "[Ne] 3s² 3p¹", "+3", "Al³⁺", ["²⁷Al (100%)"], "Solid", "Abundant, corrosion-resistant metal used in transport and packaging."],
  [14, "Si", "Silicon", 28.085, 14, 3, "Metalloid", "[Ne] 3s² 3p²", "-4, +2, +4", "Rarely simple ions", ["²⁸Si (92.23%)", "²⁹Si (4.67%)", "³⁰Si (3.10%)"], "Solid", "Core semiconductor material for integrated circuits and solar cells."],
  [15, "P", "Phosphorus", 30.974, 15, 3, "Nonmetal", "[Ne] 3s² 3p³", "-3, +3, +5", "P³⁻", ["³¹P (100%)", "³²P (radioactive)"], "Solid", "Essential element in ATP, DNA/RNA backbones, and fertilizers."],
  [16, "S", "Sulfur", 32.06, 16, 3, "Nonmetal", "[Ne] 3s² 3p⁴", "-2, +2, +4, +6", "S²⁻", ["³²S (94.99%)", "³³S (0.75%)", "³⁴S (4.25%)"], "Solid", "Yellow nonmetal found in vulcanized rubber, sulfuric acid, and amino acids."],
  [17, "Cl", "Chlorine", 35.45, 17, 3, "Halogen", "[Ne] 3s² 3p⁵", "-1, +1, +3, +5, +7", "Cl⁻", ["³⁵Cl (75.76%)", "³⁷Cl (24.24%)"], "Gas", "Halogen used in water disinfection, PVC, and ionic salts like NaCl."],
  [18, "Ar", "Argon", 39.948, 18, 3, "Noble Gas", "[Ne] 3s² 3p⁶", "0", "None (inert)", ["³⁶Ar (0.33%)", "³⁸Ar (0.06%)", "⁴⁰Ar (99.60%)"], "Gas", "Inert gas used to shield welding arcs and insulate double-pane glass."],

  [19, "K", "Potassium", 39.098, 1, 4, "Alkali Metal", "[Ar] 4s¹", "+1", "K⁺", ["³⁹K (93.26%)", "⁴⁰K (0.01%)", "⁴¹K (6.73%)"], "Solid", "Highly reactive alkali metal vital for cell membrane potential."],
  [20, "Ca", "Calcium", 40.078, 2, 4, "Alkaline Earth", "[Ar] 4s²", "+2", "Ca²⁺", ["⁴⁰Ca (96.94%)", "⁴²Ca (0.65%)", "⁴⁴Ca (2.09%)"], "Solid", "Key mineral in bones, shells, limestone, and cement."],
  [21, "Sc", "Scandium", 44.956, 3, 4, "Transition Metal", "[Ar] 3d¹ 4s²", "+3", "Sc³⁺", ["⁴⁵Sc (100%)"], "Solid", "Silvery transition metal used in high-strength aluminum alloys."],
  [22, "Ti", "Titanium", 47.867, 4, 4, "Transition Metal", "[Ar] 3d² 4s²", "+2, +3, +4", "Ti³⁺, Ti⁴⁺", ["⁴⁶Ti (8.25%)", "⁴⁸Ti (73.72%)", "⁵⁰Ti (5.18%)"], "Solid", "High-strength, low-density, corrosion-proof metal used in implants and aircraft."],
  [23, "V", "Vanadium", 50.942, 5, 4, "Transition Metal", "[Ar] 3d³ 4s²", "+2, +3, +4, +5", "V²⁺, V³⁺, VO²⁺", ["⁵⁰V (0.25%)", "⁵¹V (99.75%)"], "Solid", "Hard metal that toughens steel and forms colorful oxidation states."],
  [24, "Cr", "Chromium", 51.996, 6, 4, "Transition Metal", "[Ar] 3d⁵ 4s¹", "+2, +3, +6", "Cr²⁺, Cr³⁺", ["⁵⁰Cr (4.35%)", "⁵²Cr (83.79%)", "⁵³Cr (9.50%)"], "Solid", "Lustrous metal giving stainless steel corrosion resistance and vivid pigments."],
  [25, "Mn", "Manganese", 54.938, 7, 4, "Transition Metal", "[Ar] 3d⁵ 4s²", "+2, +3, +4, +6, +7", "Mn²⁺, MnO₄⁻", ["⁵⁵Mn (100%)"], "Solid", "Transition metal essential for steel alloys and catalytic enzymes."],
  [26, "Fe", "Iron", 55.845, 8, 4, "Transition Metal", "[Ar] 3d⁶ 4s²", "+2, +3, +6", "Fe²⁺, Fe³⁺", ["⁵⁴Fe (5.85%)", "⁵⁶Fe (91.75%)", "⁵⁷Fe (2.12%)"], "Solid", "Core structural metal and oxygen carrier in hemoglobin."],
  [27, "Co", "Cobalt", 58.933, 9, 4, "Transition Metal", "[Ar] 3d⁷ 4s²", "+2, +3", "Co²⁺, Co³⁺", ["⁵⁹Co (100%)", "⁶⁰Co (radioactive)"], "Solid", "Magnetic metal found in vitamin B12, superalloys, and battery cathodes."],
  [28, "Ni", "Nickel", 58.693, 10, 4, "Transition Metal", "[Ar] 3d⁸ 4s²", "+2, +3", "Ni²⁺", ["⁵⁸Ni (68.08%)", "⁶⁰Ni (26.22%)", "⁶²Ni (3.63%)"], "Solid", "Corrosion-resistant metal used in stainless steel, coins, and alloys."],
  [29, "Cu", "Copper", 63.546, 11, 4, "Transition Metal", "[Ar] 3d¹⁰ 4s¹", "+1, +2", "Cu⁺, Cu²⁺", ["⁶³Cu (69.15%)", "⁶⁵Cu (30.85%)"], "Solid", "Reddish metal prized for electrical wiring and thermal conductivity."],
  [30, "Zn", "Zinc", 65.38, 12, 4, "Transition Metal", "[Ar] 3d¹⁰ 4s²", "+2", "Zn²⁺", ["⁶⁴Zn (49.17%)", "⁶⁶Zn (27.73%)", "⁶⁸Zn (18.45%)"], "Solid", "Used to galvanize iron/steel and essential to many enzymes."],
  [31, "Ga", "Gallium", 69.723, 13, 4, "Post-Transition", "[Ar] 3d¹⁰ 4s² 4p¹", "+3", "Ga³⁺", ["⁶⁹Ga (60.11%)", "⁷¹Ga (39.89%)"], "Solid", "Melts near 29.8 °C; used in LEDs and III-V semiconductors."],
  [32, "Ge", "Germanium", 72.63, 14, 4, "Metalloid", "[Ar] 3d¹⁰ 4s² 4p²", "+2, +4", "Ge⁴⁺", ["⁷⁰Ge (20.5%)", "⁷²Ge (27.4%)", "⁷⁴Ge (36.5%)"], "Solid", "Semiconductor metalloid used in fiber optics and infrared lenses."],
  [33, "As", "Arsenic", 74.922, 15, 4, "Metalloid", "[Ar] 3d¹⁰ 4s² 4p³", "-3, +3, +5", "As³⁻", ["⁷⁵As (100%)"], "Solid", "Metalloid used in specialized electronics and compound semiconductors."],
  [34, "Se", "Selenium", 78.971, 16, 4, "Nonmetal", "[Ar] 3d¹⁰ 4s² 4p⁴", "-2, +4, +6", "Se²⁻", ["⁷⁶Se (9.37%)", "⁷⁸Se (23.77%)", "⁸⁰Se (49.61%)"], "Solid", "Photosensitive nonmetal used in glass tinting, xerography, and biology."],
  [35, "Br", "Bromine", 79.904, 17, 4, "Halogen", "[Ar] 3d¹⁰ 4s² 4p⁵", "-1, +1, +3, +5", "Br⁻", ["⁷⁹Br (50.69%)", "⁸¹Br (49.31%)"], "Liquid", "Red-brown liquid halogen at room temperature; used in flame retardants."],
  [36, "Kr", "Krypton", 83.798, 18, 4, "Noble Gas", "[Ar] 3d¹⁰ 4s² 4p⁶", "0, +2", "None under STP", ["⁸²Kr (11.59%)", "⁸⁴Kr (56.99%)", "⁸⁶Kr (17.28%)"], "Gas", "Noble gas used in specialized lighting and photographic flashes."],

  [37, "Rb", "Rubidium", 85.468, 1, 5, "Alkali Metal", "[Kr] 5s¹", "+1", "Rb⁺", ["⁸⁵Rb (72.17%)", "⁸⁷Rb (27.83%)"], "Solid", "Soft alkali metal used in atomic clocks and research."],
  [38, "Sr", "Strontium", 87.62, 2, 5, "Alkaline Earth", "[Kr] 5s²", "+2", "Sr²⁺", ["⁸⁶Sr (9.86%)", "⁸⁷Sr (7.0%)", "⁸⁸Sr (82.58%)"], "Solid", "Alkaline earth metal that imparts a deep red flame color."],
  [39, "Y", "Yttrium", 88.906, 3, 5, "Transition Metal", "[Kr] 4d¹ 5s²", "+3", "Y³⁺", ["⁸⁹Y (100%)"], "Solid", "Used in phosphors, YAG lasers, and high-temperature superconductors."],
  [40, "Zr", "Zirconium", 91.224, 4, 5, "Transition Metal", "[Kr] 4d² 5s²", "+4", "Zr⁴⁺", ["⁹⁰Zr (51.45%)", "⁹¹Zr (11.22%)", "⁹²Zr (17.15%)"], "Solid", "Corrosion-resistant metal with low neutron capture used in reactors."],
  [41, "Nb", "Niobium", 92.906, 5, 5, "Transition Metal", "[Kr] 4d⁴ 5s¹", "+3, +5", "Nb³⁺, Nb⁵⁺", ["⁹³Nb (100%)"], "Solid", "Refractory metal used in superconducting magnets and steel alloys."],
  [42, "Mo", "Molybdenum", 95.95, 6, 5, "Transition Metal", "[Kr] 4d⁵ 5s¹", "+2, +3, +4, +5, +6", "Mo³⁺, MoO₄²⁻", ["⁹²Mo (14.8%)", "⁹⁵Mo (15.9%)", "⁹⁸Mo (24.1%)"], "Solid", "High-melting metal that strengthens high-temperature steel alloys."],
  [43, "Tc", "Technetium", 98, 7, 5, "Transition Metal", "[Kr] 4d⁵ 5s²", "+4, +7", "TcO₄⁻", ["⁹⁷Tc", "⁹⁸Tc", "⁹⁹ᵐTc (medical imaging)"], "Solid", "Lightest element with no stable isotopes; ⁹⁹ᵐTc is widely used in medicine."],
  [44, "Ru", "Ruthenium", 101.07, 8, 5, "Transition Metal", "[Kr] 4d⁷ 5s¹", "+2, +3, +4, +6, +8", "Ru³⁺", ["⁹⁹Ru", "¹⁰¹Ru", "¹⁰²Ru (31.6%)"], "Solid", "Platinum-group metal used as a catalyst and in electrical contacts."],
  [45, "Rh", "Rhodium", 102.91, 9, 5, "Transition Metal", "[Kr] 4d⁸ 5s¹", "+1, +3", "Rh³⁺", ["¹⁰³Rh (100%)"], "Solid", "Rare, reflective noble metal used heavily in catalytic converters."],
  [46, "Pd", "Palladium", 106.42, 10, 5, "Transition Metal", "[Kr] 4d¹⁰", "+2, +4", "Pd²⁺", ["¹⁰⁴Pd", "¹⁰⁵Pd", "¹⁰⁶Pd (27.3%)"], "Solid", "Absorbs large volumes of hydrogen; used in catalysis and electronics."],
  [47, "Ag", "Silver", 107.87, 11, 5, "Transition Metal", "[Kr] 4d¹⁰ 5s¹", "+1", "Ag⁺", ["¹⁰⁷Ag (51.84%)", "¹⁰⁹Ag (48.16%)"], "Solid", "Highest electrical and thermal conductivity of all elements."],
  [48, "Cd", "Cadmium", 112.41, 12, 5, "Transition Metal", "[Kr] 4d¹⁰ 5s²", "+2", "Cd²⁺", ["¹¹¹Cd", "¹¹²Cd (24.1%)", "¹¹⁴Cd (28.7%)"], "Solid", "Soft bluish-white metal used in certain batteries and pigments."],
  [49, "In", "Indium", 114.82, 13, 5, "Post-Transition", "[Kr] 4d¹⁰ 5s² 5p¹", "+3", "In³⁺", ["¹¹³In (4.29%)", "¹¹⁵In (95.71%)"], "Solid", "Soft metal used in indium tin oxide (ITO) transparent touch screens."],
  [50, "Sn", "Tin", 118.71, 14, 5, "Post-Transition", "[Kr] 4d¹⁰ 5s² 5p²", "+2, +4", "Sn²⁺, Sn⁴⁺", ["¹¹⁶Sn", "¹¹⁸Sn (24.2%)", "¹²⁰Sn (32.6%)"], "Solid", "Malleable metal used in solder, bronze, and protective tinplate."],
  [51, "Sb", "Antimony", 121.76, 15, 5, "Metalloid", "[Kr] 4d¹⁰ 5s² 5p³", "-3, +3, +5", "Sb³⁺", ["¹²¹Sb (57.2%)", "¹²³Sb (42.8%)"], "Solid", "Metalloid used in flame retardants, lead-acid batteries, and alloys."],
  [52, "Te", "Tellurium", 127.6, 16, 5, "Metalloid", "[Kr] 4d¹⁰ 5s² 5p⁴", "-2, +2, +4, +6", "Te²⁻", ["¹²⁶Te", "¹²⁸Te (31.7%)", "¹³⁰Te (34.1%)"], "Solid", "Brittle metalloid used in thermoelectric devices and CdTe solar cells."],
  [53, "I", "Iodine", 126.9, 17, 5, "Halogen", "[Kr] 4d¹⁰ 5s² 5p⁵", "-1, +1, +3, +5, +7", "I⁻ (Iodide)", ["¹²⁷I (100%)", "¹³¹I (medical)"], "Solid", "Violet-black halogen essential for thyroid hormones and antiseptics."],
  [54, "Xe", "Xenon", 131.29, 18, 5, "Noble Gas", "[Kr] 4d¹⁰ 5s² 5p⁶", "0, +2, +4, +6, +8", "None under STP", ["¹²⁹Xe (26.4%)", "¹³¹Xe (21.2%)", "¹³²Xe (26.9%)"], "Gas", "Heavy noble gas used in ion thrusters, lamps, and anesthesia."],

  [55, "Cs", "Cesium", 132.91, 1, 6, "Alkali Metal", "[Xe] 6s¹", "+1", "Cs⁺", ["¹³³Cs (100%)"], "Solid", "Defines the SI second via hyperfine transitions in ¹³³Cs atomic clocks."],
  [56, "Ba", "Barium", 137.33, 2, 6, "Alkaline Earth", "[Xe] 6s²", "+2", "Ba²⁺", ["¹³⁵Ba", "¹³⁷Ba", "¹³⁸Ba (71.7%)"], "Solid", "Dense alkaline earth metal; barium sulfate is used as an X-ray contrast aid."],

  // Lanthanides (57–71) placed in row 8 for clean display
  [57, "La", "Lanthanum", 138.91, 3, 8, "Lanthanide", "[Xe] 5d¹ 6s²", "+3", "La³⁺", ["¹³⁸La (0.09%)", "¹³⁹La (99.91%)"], "Solid", "First lanthanide; used in nickel-metal hydride batteries and camera lenses."],
  [58, "Ce", "Cerium", 140.12, 4, 8, "Lanthanide", "[Xe] 4f¹ 5d¹ 6s²", "+3, +4", "Ce³⁺, Ce⁴⁺", ["¹³⁶Ce", "¹⁴⁰Ce (88.45%)", "¹⁴²Ce (11.11%)"], "Solid", "Most abundant rare-earth element; used in catalytic converters."],
  [59, "Pr", "Praseodymium", 140.91, 5, 8, "Lanthanide", "[Xe] 4f³ 6s²", "+3, +4", "Pr³⁺", ["¹⁴¹Pr (100%)"], "Solid", "Lanthanide used in high-strength magnets and welder's goggles."],
  [60, "Nd", "Neodymium", 144.24, 6, 8, "Lanthanide", "[Xe] 4f⁴ 6s²", "+3", "Nd³⁺", ["¹⁴²Nd (27.2%)", "¹⁴³Nd", "¹⁴⁶Nd (17.2%)"], "Solid", "Key ingredient in powerful Nd₂Fe₁₄B permanent magnets."],
  [61, "Pm", "Promethium", 145, 7, 8, "Lanthanide", "[Xe] 4f⁵ 6s²", "+3", "Pm³⁺", ["¹⁴⁵Pm", "¹⁴⁷Pm (beta source)"], "Solid", "Radioactive lanthanide with no stable isotopes; used in specialized cells."],
  [62, "Sm", "Samarium", 150.36, 8, 8, "Lanthanide", "[Xe] 4f⁶ 6s²", "+2, +3", "Sm²⁺, Sm³⁺", ["¹⁴⁷Sm", "¹⁵⁰Sm", "¹⁵²Sm (26.8%)"], "Solid", "Used in high-temperature samarium-cobalt magnets and nuclear control."],
  [63, "Eu", "Europium", 151.96, 9, 8, "Lanthanide", "[Xe] 4f⁷ 6s²", "+2, +3", "Eu²⁺, Eu³⁺", ["¹⁵¹Eu (47.8%)", "¹⁵³Eu (52.2%)"], "Solid", "Produces red and blue phosphors and helps verify euro banknotes."],
  [64, "Gd", "Gadolinium", 157.25, 10, 8, "Lanthanide", "[Xe] 4f⁷ 5d¹ 6s²", "+3", "Gd³⁺", ["¹⁵⁵Gd", "¹⁵⁷Gd", "¹⁵⁸Gd (24.8%)"], "Solid", "Strongly paramagnetic; Gd³⁺ complexes are used as MRI contrast agents."],
  [65, "Tb", "Terbium", 158.93, 11, 8, "Lanthanide", "[Xe] 4f⁹ 6s²", "+3, +4", "Tb³⁺", ["¹⁵⁹Tb (100%)"], "Solid", "Used in green phosphors, solid-state devices, and magnetostrictive alloys."],
  [66, "Dy", "Dysprosium", 162.5, 12, 8, "Lanthanide", "[Xe] 4f¹⁰ 6s²", "+3", "Dy³⁺", ["¹⁶¹Dy", "¹⁶³Dy", "¹⁶⁴Dy (28.2%)"], "Solid", "High magnetic susceptibility; added to magnets operating at high heat."],
  [67, "Ho", "Holmium", 164.93, 13, 8, "Lanthanide", "[Xe] 4f¹¹ 6s²", "+3", "Ho³⁺", ["¹⁶⁵Ho (100%)"], "Solid", "Possesses the highest magnetic moment of any naturally occurring element."],
  [68, "Er", "Erbium", 167.26, 14, 8, "Lanthanide", "[Xe] 4f¹² 6s²", "+3", "Er³⁺", ["¹⁶⁶Er (33.5%)", "¹⁶⁷Er (22.9%)", "¹⁶⁸Er (27.0%)"], "Solid", "Used in optical fiber amplifiers for telecommunications networks."],
  [69, "Tm", "Thulium", 168.93, 15, 8, "Lanthanide", "[Xe] 4f¹³ 6s²", "+2, +3", "Tm³⁺", ["¹⁶⁹Tm (100%)"], "Solid", "Least abundant stable lanthanide; used in portable X-ray sources."],
  [70, "Yb", "Ytterbium", 173.05, 16, 8, "Lanthanide", "[Xe] 4f¹⁴ 6s²", "+2, +3", "Yb²⁺, Yb³⁺", ["¹⁷¹Yb", "¹⁷²Yb", "¹⁷⁴Yb (31.8%)"], "Solid", "Used in ytterbium fiber lasers and optical lattice atomic clocks."],
  [71, "Lu", "Lutetium", 174.97, 17, 8, "Lanthanide", "[Xe] 4f¹⁴ 5d¹ 6s²", "+3", "Lu³⁺", ["¹⁷⁵Lu (97.4%)", "¹⁷⁶Lu (2.6%)"], "Solid", "Densest and hardest lanthanide; used in PET scanner detectors."],

  // Main Period 6 continues (72–86)
  [72, "Hf", "Hafnium", 178.49, 4, 6, "Transition Metal", "[Xe] 4f¹⁴ 5d² 6s²", "+4", "Hf⁴⁺", ["¹⁷⁷Hf", "¹⁷⁸Hf (27.3%)", "¹⁸⁰Hf (35.1%)"], "Solid", "High-melting metal used in nuclear control rods and plasma cutting."],
  [73, "Ta", "Tantalum", 180.95, 5, 6, "Transition Metal", "[Xe] 4f¹⁴ 5d³ 6s²", "+5", "Ta⁵⁺", ["¹⁸⁰ᵐTa", "¹⁸¹Ta (99.99%)"], "Solid", "Corrosion-resistant refractory metal used in high-capacitance capacitors."],
  [74, "W", "Tungsten", 183.84, 6, 6, "Transition Metal", "[Xe] 4f¹⁴ 5d⁴ 6s²", "+2, +3, +4, +5, +6", "WO₄²⁻", ["¹⁸²W (26.5%)", "¹⁸⁴W (30.6%)", "¹⁸⁶W (28.4%)"], "Solid", "Highest melting point of all pure metals (3,422 °C) and very high density."],
  [75, "Re", "Rhenium", 186.21, 7, 6, "Transition Metal", "[Xe] 4f¹⁴ 5d⁵ 6s²", "-1, +2, +4, +6, +7", "ReO₄⁻", ["¹⁸⁵Re (37.4%)", "¹⁸⁷Re (62.6%)"], "Solid", "Rare metal with one of the highest melting points; used in jet superalloys."],
  [76, "Os", "Osmium", 190.23, 8, 6, "Transition Metal", "[Xe] 4f¹⁴ 5d⁶ 6s²", "+2, +3, +4, +6, +8", "Os⁴⁺", ["¹⁸⁹Os", "¹⁹⁰Os (26.4%)", "¹⁹²Os (41.0%)"], "Solid", "Highest density of any naturally occurring element (~22.59 g/cm³)."],
  [77, "Ir", "Iridium", 192.22, 9, 6, "Transition Metal", "[Xe] 4f¹⁴ 5d⁷ 6s²", "+1, +3, +4", "Ir³⁺, Ir⁴⁺", ["¹⁹¹Ir (37.3%)", "¹⁹³Ir (62.7%)"], "Solid", "Extremely corrosion-resistant metal used in spark plugs and crucibles."],
  [78, "Pt", "Platinum", 195.08, 10, 6, "Transition Metal", "[Xe] 4f¹⁴ 5d⁹ 6s¹", "+2, +4", "Pt²⁺, Pt⁴⁺", ["¹⁹⁴Pt (33.0%)", "¹⁹⁵Pt (33.8%)", "¹⁹⁶Pt (25.2%)"], "Solid", "Dense, unreactive noble metal used in catalysts, jewelry, and labware."],
  [79, "Au", "Gold", 196.97, 11, 6, "Transition Metal", "[Xe] 4f¹⁴ 5d¹⁰ 6s¹", "-1, +1, +3", "Au⁺, Au³⁺", ["¹⁹⁷Au (100%)"], "Solid", "Malleable, tarnish-resistant yellow metal prized for electronics and currency."],
  [80, "Hg", "Mercury", 200.59, 12, 6, "Transition Metal", "[Xe] 4f¹⁴ 5d¹⁰ 6s²", "+1, +2", "Hg₂²⁺, Hg²⁺", ["¹⁹⁹Hg", "²⁰⁰Hg (23.1%)", "²⁰²Hg (29.9%)"], "Liquid", "Only metal that is liquid at standard room temperature and pressure."],
  [81, "Tl", "Thallium", 204.38, 13, 6, "Post-Transition", "[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p¹", "+1, +3", "Tl⁺, Tl³⁺", ["²⁰³Tl (29.5%)", "²⁰⁵Tl (70.5%)"], "Solid", "Soft post-transition metal; Tl⁺ behaves similarly to K⁺ in chemistry."],
  [82, "Pb", "Lead", 207.2, 14, 6, "Post-Transition", "[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²", "+2, +4", "Pb²⁺, Pb⁴⁺", ["²⁰⁶Pb (24.1%)", "²⁰⁷Pb (22.1%)", "²⁰⁸Pb (52.4%)"], "Solid", "Dense, soft metal used in lead-acid batteries and radiation shielding."],
  [83, "Bi", "Bismuth", 208.98, 15, 6, "Post-Transition", "[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p³", "-3, +3, +5", "Bi³⁺", ["²⁰⁹Bi (100%, very long half-life)"], "Solid", "Diamagnetic metal known for iridescent hopper crystals and low toxicity."],
  [84, "Po", "Polonium", 209, 16, 6, "Post-Transition", "[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁴", "-2, +2, +4, +6", "Po²⁺, Po⁴⁺", ["²⁰⁹Po", "²¹⁰Po"], "Solid", "Rare, highly radioactive chalcogen discovered by Marie and Pierre Curie."],
  [85, "At", "Astatine", 210, 17, 6, "Halogen", "[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁵", "-1, +1, +3, +5, +7", "At⁻", ["²¹⁰At", "²¹¹At"], "Solid", "Rarest naturally occurring element in Earth's crust; radioactive halogen."],
  [86, "Rn", "Radon", 222, 18, 6, "Noble Gas", "[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶", "0, +2", "None under STP", ["²²²Rn"], "Gas", "Heavy, radioactive noble gas formed from radium/uranium decay."],

  // Period 7 (87–88)
  [87, "Fr", "Francium", 223, 1, 7, "Alkali Metal", "[Rn] 7s¹", "+1", "Fr⁺", ["²²³Fr"], "Solid", "Extremely rare, short-lived radioactive alkali metal."],
  [88, "Ra", "Radium", 226, 2, 7, "Alkaline Earth", "[Rn] 7s²", "+2", "Ra²⁺", ["²²⁶Ra", "²²⁸Ra"], "Solid", "Radioactive alkaline earth metal that glows faintly in the dark."],

  // Actinides (89–103) placed in row 9 for clean display
  [89, "Ac", "Actinium", 227, 3, 9, "Actinide", "[Rn] 6d¹ 7s²", "+3", "Ac³⁺", ["²²⁷Ac"], "Solid", "First actinide; strong radioactive source used in research."],
  [90, "Th", "Thorium", 232.04, 4, 9, "Actinide", "[Rn] 6d² 7s²", "+4", "Th⁴⁺", ["²³²Th (primordial)"], "Solid", "Naturally radioactive actinide considered as a fertile nuclear fuel."],
  [91, "Pa", "Protactinium", 231.04, 5, 9, "Actinide", "[Rn] 5f² 6d¹ 7s²", "+4, +5", "Pa⁵⁺", ["²³¹Pa"], "Solid", "Dense, rare, radioactive actinide between thorium and uranium."],
  [92, "U", "Uranium", 238.03, 6, 9, "Actinide", "[Rn] 5f³ 6d¹ 7s²", "+3, +4, +5, +6", "U⁴⁺, UO₂²⁺", ["²³⁴U", "²³⁵U (fissile)", "²³⁸U (99.27%)"], "Solid", "Heavy actinide used as fuel in nuclear fission reactors."],
  [93, "Np", "Neptunium", 237, 7, 9, "Actinide", "[Rn] 5f⁴ 6d¹ 7s²", "+3, +4, +5, +6, +7", "Np³⁺, Np⁴⁺", ["²³⁷Np"], "Solid", "First transuranium actinide; produced in trace amounts in reactors."],
  [94, "Pu", "Plutonium", 244, 8, 9, "Actinide", "[Rn] 5f⁶ 7s²", "+3, +4, +5, +6", "Pu³⁺, Pu⁴⁺", ["²³⁸Pu (RTG heat)", "²³⁹Pu (fissile)", "²⁴⁴Pu"], "Solid", "Actinide used in nuclear power and space radioisotope generators."],
  [95, "Am", "Americium", 243, 9, 9, "Actinide", "[Rn] 5f⁷ 7s²", "+2, +3, +4, +5, +6", "Am³⁺", ["²⁴¹Am", "²⁴³Am"], "Solid", "Synthetic actinide; ²⁴¹Am is used in ionization smoke detectors."],
  [96, "Cm", "Curium", 247, 10, 9, "Actinide", "[Rn] 5f⁷ 6d¹ 7s²", "+3, +4", "Cm³⁺", ["²⁴⁵Cm", "²⁴⁷Cm"], "Solid", "Radioactive actinide named after Marie and Pierre Curie."],
  [97, "Bk", "Berkelium", 247, 11, 9, "Actinide", "[Rn] 5f⁹ 7s²", "+3, +4", "Bk³⁺, Bk⁴⁺", ["²⁴⁷Bk", "²⁴⁹Bk"], "Solid", "Synthetic actinide synthesized in small quantities for nuclear research."],
  [98, "Cf", "Californium", 251, 12, 9, "Actinide", "[Rn] 5f¹⁰ 7s²", "+2, +3, +4", "Cf³⁺", ["²⁴⁹Cf", "²⁵²Cf (neutron source)"], "Solid", "Strong neutron emitter used in reactor startup and analytical probes."],
  [99, "Es", "Einsteinium", 252, 13, 9, "Actinide", "[Rn] 5f¹¹ 7s²", "+2, +3", "Es³⁺", ["²⁵²Es", "²⁵⁴Es"], "Solid", "Synthetic actinide discovered in thermonuclear test debris."],
  [100, "Fm", "Fermium", 257, 14, 9, "Actinide", "[Rn] 5f¹² 7s²", "+2, +3", "Fm³⁺", ["²⁵⁵Fm", "²⁵⁷Fm"], "Solid", "Heaviest element that can be formed by neutron bombardment of lighter elements."],
  [101, "Md", "Mendelevium", 258, 15, 9, "Actinide", "[Rn] 5f¹³ 7s²", "+2, +3", "Md²⁺, Md³⁺", ["²⁵⁸Md", "²⁶⁰Md"], "Solid", "Synthetic actinide named in honor of Dmitri Mendeleev."],
  [102, "No", "Nobelium", 259, 16, 9, "Actinide", "[Rn] 5f¹⁴ 7s²", "+2, +3", "No²⁺", ["²⁵⁹No"], "Solid", "Synthetic actinide where the +2 oxidation state is notably stable in solution."],
  [103, "Lr", "Lawrencium", 266, 17, 9, "Actinide", "[Rn] 5f¹⁴ 7s² 7p¹", "+3", "Lr³⁺", ["²⁶⁶Lr"], "Solid", "Final actinide; named after Ernest Lawrence, inventor of the cyclotron."],

  // Superheavy Period 7 continues (104–118)
  [104, "Rf", "Rutherfordium", 267, 4, 7, "Transition Metal", "[Rn] 5f¹⁴ 6d² 7s²", "+4", "Rf⁴⁺", ["²⁶⁷Rf"], "Solid", "Synthetic transactinide element named after Ernest Rutherford."],
  [105, "Db", "Dubnium", 268, 5, 7, "Transition Metal", "[Rn] 5f¹⁴ 6d³ 7s²", "+5", "Db⁵⁺", ["²⁶⁸Db"], "Solid", "Synthetic superheavy element named after Dubna, Russia."],
  [106, "Sg", "Seaborgium", 269, 6, 7, "Transition Metal", "[Rn] 5f¹⁴ 6d⁴ 7s²", "+6", "SgO₄²⁻ (predicted)", ["²⁶⁹Sg"], "Solid", "Synthetic element named after Glenn T. Seaborg."],
  [107, "Bh", "Bohrium", 270, 7, 7, "Transition Metal", "[Rn] 5f¹⁴ 6d⁵ 7s²", "+7", "BhO₄⁻ (predicted)", ["²⁷⁰Bh"], "Solid", "Synthetic superheavy element named after Niels Bohr."],
  [108, "Hs", "Hassium", 277, 8, 7, "Transition Metal", "[Rn] 5f¹⁴ 6d⁶ 7s²", "+8", "HsO₄ (predicted)", ["²⁷⁷Hs"], "Solid", "Synthetic element in Group 8; forms volatile tetroxide chemistry."],
  [109, "Mt", "Meitnerium", 278, 9, 7, "Transition Metal", "[Rn] 5f¹⁴ 6d⁷ 7s²", "+3 (predicted)", "Short-lived", ["²⁷⁸Mt"], "Solid", "Synthetic superheavy element named after physicist Lise Meitner."],
  [110, "Ds", "Darmstadtium", 281, 10, 7, "Transition Metal", "[Rn] 5f¹⁴ 6d⁸ 7s²", "+2, +4 (predicted)", "Short-lived", ["²⁸¹Ds"], "Solid", "Synthetic element synthesized at GSI in Darmstadt, Germany."],
  [111, "Rg", "Roentgenium", 282, 11, 7, "Transition Metal", "[Rn] 5f¹⁴ 6d⁹ 7s²", "+3 (predicted)", "Short-lived", ["²⁸²Rg"], "Solid", "Synthetic Group 11 element named after Wilhelm Röntgen."],
  [112, "Cn", "Copernicium", 285, 12, 7, "Transition Metal", "[Rn] 5f¹⁴ 6d¹⁰ 7s²", "+2", "Cn²⁺ (predicted)", ["²⁸⁵Cn"], "Gas", "Superheavy Group 12 element exhibiting notable volatility."],
  [113, "Nh", "Nihonium", 286, 13, 7, "Post-Transition", "[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p¹", "+1, +3 (predicted)", "Short-lived", ["²⁸⁶Nh"], "Solid", "Synthetic p-block element named after Japan (Nihon)."],
  [114, "Fl", "Flerovium", 289, 14, 7, "Post-Transition", "[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p²", "+2 (predicted)", "Short-lived", ["²⁸⁹Fl"], "Solid", "Superheavy Group 14 element showing closed-shell relativistic effects."],
  [115, "Mc", "Moscovium", 290, 15, 7, "Post-Transition", "[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p³", "+1, +3 (predicted)", "Short-lived", ["²⁹⁰Mc"], "Solid", "Synthetic element named after the Moscow region."],
  [116, "Lv", "Livermorium", 293, 16, 7, "Post-Transition", "[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁴", "+2, +4 (predicted)", "Short-lived", ["²⁹³Lv"], "Solid", "Synthetic chalcogen named after Lawrence Livermore National Laboratory."],
  [117, "Ts", "Tennessine", 294, 17, 7, "Halogen", "[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁵", "-1, +1, +3, +5 (pred.)", "Short-lived", ["²⁹⁴Ts"], "Solid", "Synthetic superheavy halogen named after Tennessee."],
  [118, "Og", "Oganesson", 294, 18, 7, "Noble Gas", "[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶", "0, +2, +4 (predicted)", "Short-lived", ["²⁹⁴Og"], "Gas", "Heaviest known element (Z = 118), named after Yuri Oganessian."],
];

export const ELEMENTS = RAW_ELEMENTS.map(([z, sym, name, mass, group, period, cat, config, ox, ions, isotopes, phase, desc]) => ({
  z,
  sym,
  name,
  mass,
  massNum: Math.round(mass),
  group,
  period,
  cat,
  config,
  ox,
  ions,
  isotopes,
  phase,
  desc,
}));

export default function PeriodicTable() {
  const [selected, setSelected] = useState(null);
  const [originRect, setOriginRect] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");

  const openElement = (el, event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setOriginRect(rect);
    setSelected(el);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsOpen(true);
      });
    });
  };

  const closeElement = () => {
    setIsOpen(false);
    setTimeout(() => {
      setSelected(null);
      setOriginRect(null);
    }, 350);
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape" && selected) closeElement();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [selected]);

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

  const neutrons = selected ? Math.max(0, selected.massNum - selected.z) : 0;

  return (
    <div className="p-4 md:p-6 bg-[#1e1e1e] text-neutral-100 relative">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            Complete Periodic Table (118 Elements)
          </h2>
          <p className="text-xs text-neutral-400">
            Click any element to expand a 70%-screen card with atomic data, oxidation numbers, ions, and isotopes.
          </p>
        </div>

        <input
          type="text"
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
          className={`px-2.5 py-1 rounded-md text-xs font-medium border transition cursor-pointer ${
            filterCat === "All"
              ? "bg-white text-black border-white"
              : "bg-[#2a2a2a] text-neutral-300 border-neutral-700 hover:bg-neutral-700"
          }`}
        >
          All (118)
        </button>
        {Object.keys(CATEGORY_STYLES).map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCat(filterCat === cat ? "All" : cat)}
            className={`px-2.5 py-1 rounded-md text-xs font-medium border transition cursor-pointer ${
              filterCat === cat ? "ring-2 ring-white " : "opacity-80 hover:opacity-100 "
            }${CATEGORY_STYLES[cat]}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 18-Column Periodic Grid + Lanthanide/Actinide rows */}
      <div className="overflow-x-auto pb-2">
        <div
          className="grid gap-1 min-w-[980px]"
          style={{
            gridTemplateColumns: "repeat(18, minmax(0, 1fr))",
            gridTemplateRows: "repeat(7, minmax(56px, auto)) 12px repeat(2, minmax(56px, auto))",
          }}
        >
          {/* Placeholders for Lanthanides (Period 6, Group 3) & Actinides (Period 7, Group 3) */}
          <div
            style={{ gridColumnStart: 3, gridRowStart: 6 }}
            className="flex flex-col items-center justify-center rounded-md border border-dashed border-lime-500/40 bg-lime-500/5 text-[9px] text-lime-300/80 text-center p-0.5"
          >
            <span>57–71</span>
            <span>Lanthanides</span>
          </div>
          <div
            style={{ gridColumnStart: 3, gridRowStart: 7 }}
            className="flex flex-col items-center justify-center rounded-md border border-dashed border-fuchsia-500/40 bg-fuchsia-500/5 text-[9px] text-fuchsia-300/80 text-center p-0.5"
          >
            <span>89–103</span>
            <span>Actinides</span>
          </div>

          {ELEMENTS.map((el) => {
            const active = matchesFilter(el);
            return (
              <button
                key={el.z}
                onClick={(e) => openElement(el, e)}
                style={{
                  gridColumnStart: el.group,
                  gridRowStart: el.period >= 8 ? el.period + 1 : el.period,
                }}
                className={`flex flex-col justify-between p-1 rounded-md border text-left transition-all duration-200 cursor-pointer ${
                  CATEGORY_STYLES[el.cat]
                } ${active ? "opacity-100 scale-100" : "opacity-20 scale-95"}`}
              >
                <span className="text-[9px] opacity-80 leading-none">{el.z}</span>
                <span className="text-sm font-bold leading-tight text-center">{el.sym}</span>
                <span className="text-[8px] truncate opacity-85 text-center">{el.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Blurred Backdrop + Sliding Detail Card (70% of viewport) */}
      {selected && (
        <div
          onClick={closeElement}
          className={`fixed inset-0 z-50 transition-all duration-350 ${
            isOpen ? "bg-black/60 backdrop-blur-md" : "bg-black/0 backdrop-blur-none"
          }`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={getCardStyle()}
            className="fixed z-50 overflow-y-auto bg-[#232323] border border-neutral-600 shadow-2xl transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] p-6 md:p-8 flex flex-col justify-between"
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
                  {selected.cat} • {selected.phase} at STP • {selected.period >= 8 ? "f-block series" : `Group ${selected.group}`}
                  </span>
                  <h3 className="text-2xl md:text-4xl font-bold text-white">{selected.name}</h3>
                  <p className="text-sm text-neutral-300 mt-1 max-w-xl">{selected.desc}</p>
                </div>
              </div>

              <button
                onClick={closeElement}
                className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Atomic Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-6">
              <DetailBox label="Proton Number (Z)" value={selected.z} highlight="text-rose-400" />
              <DetailBox label="Mass Number (A)" value={selected.massNum} highlight="text-white" />
              <DetailBox label="Neutrons (A − Z)" value={neutrons} highlight="text-neutral-300" />
              <DetailBox label="Atomic Mass" value={`${selected.mass} u`} highlight="text-sky-400" />
            </div>

            {/* Oxidation States, Ionic Charges & Isotopes */}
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
              Click outside this card (or press Esc) to animate back to the element tile.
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
