import { electronBook } from './bonding.js';

const need = e => (e.s === 'H' ? 2 : 8) - e.v;

export function ionShells(el, gain) {
  const s = el.shells.split(',').map(Number);
  if (gain < 0) s.pop(); else s[s.length-1] += gain;
  return s.join(',');
}

export const TITLES = {
  covalent:'Covalent bond: electrons are shared', network:'Giant covalent network',
  ionic:'Ionic bond: electrons are transferred', metallic:'Metallic bond: electrons are pooled',
  none:'No bond forms', complex:'Beyond the simple bonding models',
};

export const ANALOGY = {
  covalent:'Two friends each bring money to buy something they both use. Neither owns it alone.',
  network:'A huge climbing frame where every joint is bolted to its neighbours. To break it you must break real bolts.',
  ionic:'One person gives coins away, the other receives them. The giver is now “positive”, the receiver “negative”, and opposites stick together.',
  metallic:'Marbles (positive ions) sitting in flowing honey (electrons). The honey holds them but lets them slide.',
  none:'Someone with a full plate does not need to share food with anyone.',
  complex:'Some partnerships do not fit a single label.',
};

export function steps(r, m) {
  const {A,B} = r;
  if (r.type === 'none') {
    const noble = A.kind === 'noble' ? A : B;
    return [
      ['Meet the atoms', `${noble.name} has a full outer shell (${noble.shells}). ${noble.s === 'He' ? 'Its first shell only holds 2.' : 'It already has 8 outer electrons.'}`],
      ['They approach', 'As the atoms get close, their electron clouds repel.'],
      ['No electrons move', `Gaining, losing or sharing would not make ${noble.name} more stable.`],
      ['They drift apart', 'Only very weak London forces act between them. That is not a chemical bond.'],
    ];
  }
  if (r.type === 'complex') return [['No simple picture', `${A.name} and ${B.name} either form compounds with unusual structures (borides, carbides, silicides, sulfur nitrides) that shared pairs or simple ions cannot describe well, or no stable simple compound. This lab does not guess: check a university-level inorganic reference.`]];
  if (r.type === 'ionic') {
    const {M,X,p,q,nM,nX} = r;
    return [
      ['Meet the atoms', `${M.name} (${M.shells}) has ${p} outer electron${p>1?'s':''} held weakly. ${X.name} (${X.shells}) needs ${q} more for a full shell.`],
      ['Balance the books', `${nM} × ${M.s} gives ${nM*p} electrons; ${nX} × ${X.s} accepts ${nX*q}. The numbers match, so the formula is ${r.formula}.`],
      ['Electrons transfer', `Each ${M.name} atom loses ${p} and becomes ${M.s}${p>1?p:''}⁺ (${ionShells(M,-1)}). Each ${X.name} gains ${q} and becomes ${X.s}${q>1?q:''}⁻ (${ionShells(X,q)}).`],
      ['Lattice builds', 'Opposite charges attract in every direction, so billions of ions stack into a crystal. There is no single “molecule”: the formula is only the simplest ratio.'],
    ];
  }
  if (r.type === 'metallic') {
    const names = A.s === B.s ? A.name : `${A.name} and ${B.name}`;
    return [
      ['Meet the atoms', `${names}: metals hold their outer electrons loosely.`],
      ['Atoms pack together', 'The atoms crowd close so their outer shells overlap.'],
      ['Electrons delocalise', 'Outer electrons leave their “home” atoms and move through the whole structure.'],
      ['Metallic lattice', `Positive ions sit in a “sea” of electrons. ${A.s===B.s?'':'Mixing two metals gives alloy-like bonding; some pairs also form ordered intermetallic compounds.'}`],
    ];
  }
  const els = [...new Set([A.s,B.s])].map(s => s === A.s ? A : B);
  const pairs = m.bonds.reduce((s,b)=>s+b.order,0);
  const coord = m.bonds.reduce((s,b)=>s+(b.d||0),0);
  return [
    ['Meet the atoms', els.map(e => `${e.name[0].toUpperCase()+e.name.slice(1)} has ${e.v} valence electron${e.v>1?'s':''} and is ${need(e)} short of a ${e.s==='H'?'duet':'full octet'}.`).join(' ')],
    ['Orbitals overlap', 'The atoms approach until each nucleus attracts the other atom’s electrons. Too close and the nuclei repel, so they settle at one bond length (lowest energy).'],
    ['Pairs are shared', `${pairs} shared pair${pairs>1?'s':''} form between the atoms shown${coord?`, including ${coord} coordinate (dative) pair${coord>1?'s':''} where one atom supplies both electrons`:''}${m.bridges?', plus two 3-centre bonds':''}.`],
    ['Final structure', m.network ? `This is one small piece of ${m.name}. The pattern repeats billions of times.` : `Shape of ${m.formula}: ${m.shape}${m.angle!=='—'?`, bond angle ${m.angle}`:''}.`],
  ];
}

export function pairTable(m) {
  const book = electronBook(m), rows = new Map();
  m.atoms.forEach((a,i) => {
    if (m.network && i > 0) return;
    const bonding = m.bonds.filter(b=>b.a===i||b.b===i).reduce((s,b)=>s+b.order,0) + (m.bridges||[]).filter(x=>x.includes(i)).length;
    const k = [a.el,bonding,book[i].lonePairs,book[i].single].join();
    const row = rows.get(k) || {el:a.el,bonding,lone:book[i].lonePairs,single:book[i].single,count:0};
    row.count++; rows.set(k,row);
  });
  const sigma = m.bonds.length, pi = m.bonds.reduce((s,b)=>s+b.order-1,0);
  return {rows:[...rows.values()], sigma, pi};
}

export function polarity(dEN) {
  if (dEN == null) return '';
  return dEN < 0.4 ? 'non-polar (shared almost equally)' : dEN <= 1.7 ? 'polar (shared unequally)' : 'very polar (strong ionic character)';
}

export function properties(r) {
  return {
    covalent:['Usually low melting and boiling points: only weak forces between molecules must be broken, not the bonds.','Do not conduct electricity when pure: no free charges.'],
    network:['Very high melting point: strong covalent bonds must be broken.','Usually hard; mostly poor conductors (graphite is a famous exception, silicon is a semiconductor).'],
    ionic:['High melting point and brittle.','Conducts when molten or dissolved (ions can move), not as a solid.','Many dissolve in water, though some (such as CaF₂ or Al₂O₃) barely do.'],
    metallic:['Conducts electricity and heat: electrons are mobile.','Malleable and ductile: layers slide without breaking the bond.','Shiny, because free electrons interact with light.'],
  }[r.type] || [];
}
