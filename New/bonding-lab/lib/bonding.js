import { ELEMENTS } from './elements.js';

/* ───────── geometry ───────── */
const R = 1.5;
const DIRS = {
  1: [[1,0,0]],
  2: [[1,0,0],[-1,0,0]],
  bent: [[.8,.6,0],[-.8,.6,0]],
  3: [[0,-1,0],[.87,.5,0],[-.87,.5,0]],
  pyramid: [[0,.4,.92],[.8,.4,-.46],[-.8,.4,-.46]],
  4: [[0,-1,0],[0,.33,.94],[.82,.33,-.47],[-.82,.33,-.47]],
  5: [[0,-1,0],[0,1,0],[1,0,0],[-.5,0,.87],[-.5,0,-.87]],
  6: [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],
};
const mul = (v,k) => v.map(x => x*k);
const bond = (a,b,order=1,extra={}) => ({a,b,order,...extra});

/** A central atom surrounded by identical atoms. */
function star(c, x, dirs, orders, extra = {}) {
  const atoms = [{el:c,p:[0,0,0]}, ...DIRS[dirs].map(d => ({el:x,p:mul(d,R)}))];
  const bonds = DIRS[dirs].map((_,i) => {
    const o = Array.isArray(orders) ? orders[i] : orders;
    return typeof o === 'object' ? bond(0,i+1,o.order,{d:o.d, donor:o.donor === 'x' ? i+1 : 0}) : bond(0,i+1,o);
  });
  return {atoms,bonds,...extra};
}
const pair = (a,b,order=1,extra={}) =>
  ({atoms:[{el:a,p:[-.8,0,0]},{el:b,p:[.8,0,0]}], bonds:[bond(0,1,order,extra)]});
const chain = (els,pts,bonds) => ({atoms:els.map((el,i)=>({el,p:pts[i]})), bonds});

const mol = (formula,name,shape,angle,polar,forces,struct,note='') =>
  ({formula,name,shape,angle,polar,forces,note,...struct});

const LDF = 'London dispersion forces only';
const DD = 'dipole–dipole attractions plus London forces';
const HB = 'hydrogen bonds plus London forces';

/* ───────── covalent library ───────── */
const hx = (X,f,n,note='') => [mol(f,n,'linear','—',true, X==='F'?HB:DD, pair('H',X), note)];
const x2 = (X,n,note) => [mol(X+'₂',n,'linear','—',false,LDF,pair(X,X),note)];
const inter = (A,B,n) => [mol(A+B,n,'linear','—',true,DD,pair(A,B),
  `An interhalogen. ${ELEMENTS[B].name} is more electronegative, so it carries δ−.`)];
const tet = (c,x,f,n,note='') => [mol(f,n,'tetrahedral','109.5°',false,LDF,star(c,x,4,1),note)];
const tri = (c,x,f,n) => [mol(f,n,'trigonal planar','120°',false,LDF,star(c,x,3,1),
  `${ELEMENTS[c].name} has only 6 electrons around it: an incomplete octet. That makes it a Lewis acid (electron-pair acceptor).`)];
const pyr = (c,x,f,n,angle,note='',polar=true) => mol(f,n,'trigonal pyramidal',angle,polar,polar?DD:LDF,star(c,x,'pyramid',1),note);

const twoCarbon = (order, f, n, shape, angle, note) => {
  const hs = order === 2 ? [[-1.5,-1.1,0],[-1.5,1.1,0],[1.5,-1.1,0],[1.5,1.1,0]] : [[-2.2,0,0],[2.2,0,0]];
  const bonds = [bond(0,1,order), ...hs.map((_,i) => bond(i < hs.length/2 ? 0 : 1, i+2))];
  return mol(f,n,shape,angle,false,LDF, chain(['C','C',...hs.map(()=>'H')], [[-.75,0,0],[.75,0,0],...hs], bonds), note);
};

const cage = (terminalO, el='O') => {
  const t = [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];
  const els = [], pts = [], bonds = [];
  t.forEach(v => { els.push('P'); pts.push(mul(v,.95)); });
  for (let i=0;i<4;i++) for (let j=i+1;j<4;j++) {
    els.push(el); pts.push(mul(t[i].map((x,k)=>x+t[j][k]),.8));
    bonds.push(bond(i,els.length-1), bond(j,els.length-1));
  }
  if (terminalO) t.forEach((v,i) => { els.push(el); pts.push(mul(v,1.7)); bonds.push(bond(i,els.length-1,2)); });
  return chain(els,pts,bonds);
};

const ring = (el,n) => {
  const pts = Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2; return [Math.cos(a)*2,Math.sin(a)*2,i%2?.5:-.5];});
  return chain(Array(n).fill(el), pts, pts.map((_,i)=>bond(i,(i+1)%n)));
};

/** Fragment of a giant covalent network: one complete centre plus its neighbours. */
const net = (formula,name,c,x,n,orders,note) => [mol(formula,name,
  n===3?'giant network (trigonal at centre)':'giant network (tetrahedral at centre)', n===3?'120°':'≈109.5°',
  null,'none between molecules: there are no molecules, only strong bonds throughout',
  star(c,x,n,orders,{network:true}), note)];
const D = {order:1,d:1,donor:'x'}; // coordinate bond donated by the neighbour

export const COVALENT = {
  'H-H': x2('H','hydrogen','The simplest covalent bond. Both atoms reach a full first shell (a duet).'),
  'B-H': [mol('B₂H₆','diborane','two bridged tetrahedra','≈97° (bridge)',false,LDF,
    {...chain(['B','B','H','H','H','H','H','H'],
      [[-1,0,0],[1,0,0],[-2,-1,0],[-2,1,0],[2,-1,0],[2,1,0],[0,0,1],[0,0,-1]],
      [bond(0,2),bond(0,3),bond(1,4),bond(1,5)]), bridges:[[0,6,1],[0,7,1]]},
    'BH₃ is short of electrons, so two units join using two "banana" bonds: one electron pair holds three atoms (3-centre 2-electron).')],
  'C-H': [
    mol('CH₄','methane','tetrahedral','109.5°',false,LDF,star('C','H',4,1),'Four identical bonds. In hybridisation language carbon is sp³.'),
    twoCarbon(2,'C₂H₄','ethene','planar (trigonal at each C)','≈120°','A C=C double bond = one σ bond + one π bond. Carbon is sp².'),
    twoCarbon(3,'C₂H₂','ethyne','linear','180°','A C≡C triple bond = one σ bond + two π bonds. Carbon is sp.'),
  ],
  'H-Si': tet('Si','H','SiH₄','silane'),
  'H-N': [
    mol('NH₃','ammonia','trigonal pyramidal','107°',true,HB,star('N','H','pyramid',1),'The lone pair on nitrogen pushes the N–H bonds closer together.'),
    mol('N₂H₄','hydrazine','pyramidal at each N','≈108°',true,HB,chain(['N','N','H','H','H','H'],
      [[-.75,0,0],[.75,0,0],[-1.3,-1.1,.6],[-1.3,.1,-1.2],[1.3,1.1,-.6],[1.3,-.1,1.2]],
      [bond(0,1),bond(0,2),bond(0,3),bond(1,4),bond(1,5)])),
  ],
  'H-P': [pyr('P','H','PH₃','phosphine','93.5°','P–H bonds are barely polar; the small dipole comes mostly from the lone pair.')],
  'H-O': [
    mol('H₂O','water','bent','104.5°',true,HB,star('O','H','bent',1),'Two lone pairs squeeze the H–O–H angle below 109.5°. Hydrogen bonding explains the high boiling point.'),
    mol('H₂O₂','hydrogen peroxide','open book','≈95° (H–O–O)',true,HB,chain(['O','O','H','H'],
      [[-.75,0,0],[.75,0,0],[-1.1,1.1,.4],[1.1,.4,1.1]],[bond(0,1),bond(0,2),bond(1,3)])),
  ],
  'H-S': [mol('H₂S','hydrogen sulfide','bent','92°',true,DD,star('S','H','bent',1),'No significant hydrogen bonding, so it is a gas while water is a liquid.')],
  'F-H': hx('F','HF','hydrogen fluoride','Very polar, but still covalent: two non-metals share a pair.'),
  'Cl-H': hx('Cl','HCl','hydrogen chloride','A covalent gas that splits into ions only when it dissolves in water.'),
  'Br-H': hx('Br','HBr','hydrogen bromide'),
  'H-I': hx('I','HI','hydrogen iodide'),
  'C-C': net('C','diamond','C','C',4,1,'Carbon also forms graphite, graphene and fullerenes. Diamond is shown here.'),
  'Si-Si': net('Si','silicon crystal','Si','Si',4,1,'Same arrangement as diamond, with weaker bonds. A semiconductor.'),
  'C-Si': net('SiC','silicon carbide','Si','C',4,1,'Extremely hard; used in abrasives.'),
  'O-Si': net('SiO₂','silicon dioxide (quartz)','Si','O',4,1,'Unlike CO₂, silicon forms single bonds to four oxygens, building a giant solid (sand).'),
  'S-Si': net('SiS₂','silicon disulfide','Si','S',4,1,'Forms long chains of linked tetrahedra.'),
  'N-Si': net('Si₃N₄','silicon nitride','Si','N',4,1,'A tough ceramic.'),
  'B-N': net('BN','boron nitride','B','N',3,1,'The hexagonal form resembles graphite. N lone pairs partly donate back to B.'),
  'B-O': net('B₂O₃','boron trioxide','B','O',3,1,'Used in heat-resistant borosilicate glass.'),
  'B-S': net('B₂S₃','boron sulfide','B','S',3,1,'Built from linked trigonal units.'),
  'B-P': net('BP','boron phosphide','B','P',4,[1,1,1,D],'One bond around boron is coordinate: phosphorus donates both electrons.'),
  'N-P': net('P₃N₅','phosphorus nitride','P','N',4,[2,1,1,1],'A network solid; the double bond is really spread out.'),
  'B-F': tri('B','F','BF₃','boron trifluoride'), 'B-Cl': tri('B','Cl','BCl₃','boron trichloride'),
  'B-Br': tri('B','Br','BBr₃','boron tribromide'), 'B-I': tri('B','I','BI₃','boron triiodide'),
  'N-N': [mol('N₂','nitrogen','linear','—',false,LDF,pair('N','N',3),'The triple bond is very strong, which is why N₂ is so unreactive.')],
  'O-O': [
    mol('O₂','oxygen','linear','—',false,LDF,pair('O','O',2),'The simple dot diagram shows all electrons paired, but real O₂ has two unpaired electrons (it is magnetic). Molecular orbital theory explains this.'),
    mol('O₃','ozone','bent','117°',true,DD,chain(['O','O','O'],[[0,-.4,0],[-1.3,.5,0],[1.3,.5,0]],
      [bond(0,1,2),bond(0,2,1,{d:1,donor:0})]),'Resonance: both O–O bonds are really identical, about 1.5 bonds each. One Lewis form is drawn.'),
  ],
  'F-F': x2('F','fluorine','A surprisingly weak single bond because lone pairs on the small atoms repel.'),
  'Cl-Cl': x2('Cl','chlorine','A pure non-polar covalent bond.'),
  'Br-Br': x2('Br','bromine','A liquid at room temperature: more electrons mean stronger London forces.'),
  'I-I': x2('I','iodine','A solid at room temperature because of strong London forces.'),
  'P-P': [mol('P₄','white phosphorus','tetrahedron','60°',false,LDF,
    chain(Array(4).fill('P'),[[1.1,1.1,1.1],[1.1,-1.1,-1.1],[-1.1,1.1,-1.1],[-1.1,-1.1,1.1]],
      [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]].map(([a,b])=>bond(a,b))),'The strained 60° angles make white phosphorus very reactive.')],
  'S-S': [mol('S₈','sulfur','puckered crown ring','108°',false,LDF,ring('S',8),'Each sulfur needs two bonds, so eight atoms close into a ring.')],
  'C-N': [mol('C₂N₂','cyanogen','linear','180°',false,LDF,chain(['N','C','C','N'],[[-2.2,0,0],[-.75,0,0],[.75,0,0],[2.2,0,0]],
    [bond(0,1,3),bond(1,2),bond(2,3,3)]),'A toxic gas with two C≡N triple bonds.')],
  'C-O': [
    mol('CO₂','carbon dioxide','linear','180°',false,LDF,star('C','O',2,2),'Each C=O bond is polar, but they point in opposite directions and cancel.'),
    mol('CO','carbon monoxide','linear','—',true,DD,pair('C','O',3,{d:1,donor:1}),'A triple bond in which one pair is a coordinate bond: oxygen donates both electrons.'),
  ],
  'C-S': [mol('CS₂','carbon disulfide','linear','180°',false,LDF,star('C','S',2,2))],
  'C-F': tet('C','F','CF₄','tetrafluoromethane','Polar bonds, non-polar molecule: the symmetry cancels the dipoles.'),
  'C-Cl': tet('C','Cl','CCl₄','tetrachloromethane','Polar bonds, non-polar molecule.'),
  'Br-C': tet('C','Br','CBr₄','tetrabromomethane'), 'C-I': tet('C','I','CI₄','tetraiodomethane'),
  'F-Si': tet('Si','F','SiF₄','silicon tetrafluoride'), 'Cl-Si': tet('Si','Cl','SiCl₄','silicon tetrachloride'),
  'Br-Si': tet('Si','Br','SiBr₄','silicon tetrabromide'), 'I-Si': tet('Si','I','SiI₄','silicon tetraiodide'),
  'N-O': [mol('NO','nitrogen monoxide','linear','—',true,DD,pair('N','O',2),'A free radical: one electron is left unpaired. The real bond order is about 2.5.')],
  'F-N': [pyr('N','F','NF₃','nitrogen trifluoride','102°')],
  'Cl-N': [pyr('N','Cl','NCl₃','nitrogen trichloride','107°','Unstable. N and Cl have similar electronegativity.')],
  'Br-N': [pyr('N','Br','NBr₃','nitrogen tribromide','≈108°','Very unstable.')],
  'I-N': [pyr('N','I','NI₃','nitrogen triiodide','≈111°','Extremely unstable.')],
  'O-P': [
    mol('P₄O₁₀','phosphorus(V) oxide','cage','≈102° (O–P–O)',false,LDF,cage(true),'Phosphorus holds 10 electrons: an expanded octet. A powerful drying agent.'),
    mol('P₄O₆','phosphorus(III) oxide','cage','≈100° (O–P–O)',false,LDF,cage(false),'Each phosphorus keeps one lone pair.'),
  ],
  'P-S': [mol('P₄S₁₀','phosphorus pentasulfide','cage','≈109°',false,LDF,cage(true,'S'))],
  'F-P': [pyr('P','F','PF₃','phosphorus trifluoride','97°'),
    mol('PF₅','phosphorus pentafluoride','trigonal bipyramidal','90° and 120°',false,LDF,star('P','F',5,1),'Expanded octet: 10 electrons around P.')],
  'Cl-P': [pyr('P','Cl','PCl₃','phosphorus trichloride','100°'),
    mol('PCl₅','phosphorus pentachloride','trigonal bipyramidal','90° and 120°',false,LDF,star('P','Cl',5,1),'Expanded octet. This shape is for the gas; the solid is ionic.')],
  'Br-P': [pyr('P','Br','PBr₃','phosphorus tribromide','101°')],
  'I-P': [pyr('P','I','PI₃','phosphorus triiodide','102°')],
  'O-S': [
    mol('SO₂','sulfur dioxide','bent','119°',true,DD,star('S','O','bent',2),'Sulfur has an expanded octet in this drawing and keeps one lone pair.'),
    mol('SO₃','sulfur trioxide','trigonal planar','120°',false,LDF,star('S','O',3,2),'Symmetrical, so the bond dipoles cancel.'),
  ],
  'F-S': [mol('SF₆','sulfur hexafluoride','octahedral','90°',false,LDF,star('S','F',6,1),'Sulfur holds 12 electrons: an expanded octet. Very unreactive.')],
  'Cl-S': [mol('SCl₂','sulfur dichloride','bent','103°',true,DD,star('S','Cl','bent',1))],
  'Br-S': [mol('S₂Br₂','disulfur dibromide','open book','≈105°',true,DD,chain(['S','S','Br','Br'],
    [[-.75,0,0],[.75,0,0],[-1.2,1.3,.3],[1.2,.3,1.3]],[bond(0,1),bond(0,2),bond(1,3)]))],
  'F-O': [mol('OF₂','oxygen difluoride','bent','103°',true,DD,star('O','F','bent',1),'A rare case where oxygen is δ+, because fluorine is more electronegative.')],
  'Cl-O': [mol('Cl₂O','dichlorine monoxide','bent','111°',true,DD,star('O','Cl','bent',1),'Unstable and reactive.')],
  'Br-O': [mol('Br₂O','dibromine monoxide','bent','112°',true,DD,star('O','Br','bent',1),'Only stable at low temperature.')],
  'I-O': [mol('I₂O₅','iodine pentoxide','two pyramids sharing an O','≈139° (I–O–I)',true,DD,chain(['O','I','I','O','O','O','O'],
    [[0,-.4,0],[-1.4,.3,0],[1.4,.3,0],[-2.5,-.6,.4],[-1.6,1.7,.4],[2.5,-.6,-.4],[1.6,1.7,-.4]],
    [bond(0,1),bond(0,2),bond(1,3,2),bond(1,4,2),bond(2,5,2),bond(2,6,2)]))],
  'Cl-F': inter('Cl','F','chlorine monofluoride'), 'Br-F': inter('Br','F','bromine monofluoride'),
  'F-I': inter('I','F','iodine monofluoride'), 'Br-Cl': inter('Br','Cl','bromine monochloride'),
  'Cl-I': inter('I','Cl','iodine monochloride'), 'Br-I': inter('I','Br','iodine monobromide'),
};

/* Metal compounds that textbooks must treat as covalent */
const alDimer = X => [mol(`Al₂${X}₆`,`aluminium ${{Cl:'chloride',Br:'bromide',I:'iodide'}[X]} dimer`,'two tetrahedra sharing an edge','≈90–120°',false,LDF,
  chain(['Al','Al',X,X,X,X,X,X],[[-1.1,0,0],[1.1,0,0],[0,1.1,0],[0,-1.1,0],[-2,1,.6],[-2,-1,-.6],[2,1,-.6],[2,-1,.6]],
    [bond(0,2),bond(1,2,1,{d:1,donor:2}),bond(1,3),bond(0,3,1,{d:1,donor:3}),bond(0,4),bond(0,5),bond(1,6),bond(1,7)]),
  'The small, highly charged Al³⁺ would distort the anion so strongly that electrons end up shared. Two bridging coordinate bonds give each Al an octet.')];
const beX = X => [mol(`BeX₂`.replace('X',X),`beryllium ${{Cl:'chloride',Br:'bromide',I:'iodide'}[X]}`,'linear (gas)','180°',false,LDF,star('Be',X,2,1),
  'Be²⁺ is tiny and pulls electrons back, so the bond is covalent. Be has only 4 electrons here; the solid forms chains using coordinate bonds.')];
Object.assign(COVALENT, {
  'Be-Cl': beX('Cl'), 'Be-Br': beX('Br'), 'Be-I': beX('I'),
  'Al-Cl': alDimer('Cl'), 'Al-Br': alDimer('Br'), 'Al-I': alDimer('I'),
  'Be-H': [mol('BeH₂','beryllium hydride','linear (single unit)','180°',false,LDF,star('Be','H',2,1),'The real solid is a polymer held by 3-centre bonds; one unit is shown.')],
  'Al-H': [mol('AlH₃','aluminium hydride','trigonal planar (single unit)','120°',false,LDF,star('Al','H',3,1),'The real solid is a network with bridging hydrogens; one unit is shown.')],
  'Be-O': net('BeO','beryllium oxide','Be','O',4,[1,1,D,D],'Metal + non-metal, yet largely covalent because Be²⁺ is so small.'),
  'Be-F': net('BeF₂','beryllium fluoride','Be','F',4,[1,1,D,D],'Structure like quartz; strong covalent character.'),
  'Be-S': net('BeS','beryllium sulfide','Be','S',4,[1,1,D,D],'Largely covalent.'),
  'Be-N': net('Be₃N₂','beryllium nitride','Be','N',4,[1,1,D,D],'A hard, largely covalent solid. The fragment is simplified.'),
  'Be-P': net('Be₃P₂','beryllium phosphide','Be','P',4,[1,1,D,D],'Largely covalent. The fragment is simplified.'),
  'Al-N': net('AlN','aluminium nitride','Al','N',4,[1,1,1,D],'A ceramic with mostly polar covalent bonds.'),
  'Al-P': net('AlP','aluminium phosphide','Al','P',4,[1,1,1,D],'A semiconductor with polar covalent bonds.'),
});

/* ───────── analysis ───────── */
const CATION = {Li:1,Na:1,K:1,Be:2,Mg:2,Ca:2,Al:3};
const ANION = {H:[1,'hydride'],F:[1,'fluoride'],Cl:[1,'chloride'],Br:[1,'bromide'],I:[1,'iodide'],
  O:[2,'oxide'],S:[2,'sulfide'],N:[3,'nitride'],P:[3,'phosphide']};
const gcd = (a,b) => b ? gcd(b,a%b) : a;
const sub = n => n === 1 ? '' : String(n).split('').map(d => '₀₁₂₃₄₅₆₇₈₉'[d]).join('');
export const keyOf = (a,b) => [a,b].sort().join('-');

export function analyse(aSym, bSym) {
  const A = ELEMENTS[aSym], B = ELEMENTS[bSym];
  const dEN = A.en && B.en ? Math.abs(A.en - B.en) : null;
  const base = {A,B,dEN};
  if (A.kind === 'noble' || B.kind === 'noble') return {...base, type:'none'};
  const variants = COVALENT[keyOf(aSym,bSym)];
  if (variants) return {...base, type: variants[0].network ? 'network' : 'covalent', variants};
  if (A.kind === 'metal' && B.kind === 'metal') return {...base, type:'metallic'};
  const M = A.kind === 'metal' ? A : B.kind === 'metal' ? B : null;
  if (M) {
    const X = M === A ? B : A;
    if (!ANION[X.s]) return {...base, type:'complex'};
    const [q, ending] = ANION[X.s], p = CATION[M.s], g = gcd(p,q);
    const nM = q/g, nX = p/g;
    let note = '';
    if (X.s === 'O' && (M.s === 'Na' || M.s === 'K')) note = `Burning ${M.name} in air mostly gives a peroxide or superoxide; the simple oxide is shown.`;
    if (X.s === 'N' && (M.s === 'Na' || M.s === 'K')) note = 'This compound is very unstable and hard to make.';
    if (M.s === 'Al' || (M.s === 'Mg' && X.s === 'H')) note = 'This bond has noticeable covalent character: the small, highly charged cation pulls on the anion’s electrons.';
    return {...base, type:'ionic', M, X, p, q, nM, nX, note,
      formula: M.s + sub(nM) + X.s + sub(nX), name: `${M.name} ${ending}`};
  }
  return {...base, type:'complex'};
}

/** Where every valence electron ends up. */
export function electronBook(m) {
  const used = m.atoms.map(() => 0);
  m.bonds.forEach(b => {
    const d = b.d || 0;
    [b.a,b.b].forEach(i => { used[i] += b.order - d + (b.donor === i ? 2*d : 0); });
  });
  (m.bridges || []).forEach(([x,h,y], k) => { used[h] += .5 + .5; used[k === 0 ? x : y] += 1; });
  return m.atoms.map((at,i) => {
    const free = Math.max(0, ELEMENTS[at.el].v - used[i]);
    const partial = m.network && i > 0; // edge atoms continue into the rest of the solid
    return { used: used[i], lonePairs: partial ? 0 : Math.floor(free/2), single: partial ? 0 : free % 2 };
  });
}
