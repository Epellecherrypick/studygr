import Atom from './Atom';
import { phase } from './useClock';

const lerp = (a,b,k) => a + (b-a)*k;
const TAU = Math.PI*2;
const chg = (n,s) => (n>1?'⁰¹²³'[n]:'') + (s === '+' ? '⁺' : '⁻');
const column = (n,x) => Array.from({length:n},(_,i) => ({x, y: 260 + (i-(n-1)/2)*(n>2?140:165)}));

export default function IonicScene({r,t,clock,mode}) {
  const {M,X,p,q,nM,nX} = r;
  const move = phase(t,.45,.72), close = phase(t,.2,.45), lattice = phase(t,.8,.94);
  const ms = column(nM, lerp(170,285,close)), xs = column(nX, lerp(630,515,close));
  const slots = xs.flatMap((_,i) => Array.from({length:q},(_,k)=>({i,k})));
  const electrons = [];
  ms.forEach((a,i) => {
    for (let k=0;k<p;k++) {
      const s = slots[i*p+k], d = xs[s.i];
      const from = k/p*TAU + clock*.7, to = Math.PI - (s.k-(q-1)/2)*.45;
      const k2 = phase(move, (i*p+k)/(nM*p)*.4, (i*p+k)/(nM*p)*.4+.6);
      electrons.push({ c:'var(--a)', x: lerp(a.x+Math.cos(from)*47, d.x+Math.cos(to)*51, k2),
        y: lerp(a.y+Math.sin(from)*47, d.y+Math.sin(to)*51, k2) - Math.sin(k2*Math.PI)*60 });
    }
  });
  xs.forEach(a => { for (let k=0;k<X.v;k++) {
    const ang = -Math.PI*.72 + (k/Math.max(1,X.v-1))*Math.PI*1.44;
    electrons.push({c:'var(--b)', x:a.x+Math.cos(ang)*51, y:a.y+Math.sin(ang)*51});
  }});

  /* lattice: schematic 2-D slice that keeps the ion ratio */
  const cells = [];
  for (let row=0;row<5;row++) for (let col=0;col<8;col++) {
    const metal = (col+row) % (nM+nX) < nM;
    let x = 155 + col*70, y = 120 + row*70;
    if (mode === 'strike' && row < 2) { const k = (clock%4)/4; x += 70*Math.min(1,k*4); y -= 80*Math.max(0,k*2-1); }
    if (mode === 'melt') {
      x += Math.sin(clock*1.7+row*5+col)*16 + (metal?1:-1)*Math.sin(clock*.8)*34;
      y += Math.cos(clock*2.1+col*3+row)*16;
    }
    cells.push({x,y,metal,key:`${row}-${col}`});
  }
  return (
    <g>
      <g opacity={1-lattice}>
        {ms.map((a,i) => <Atom key={i} {...a} r={lerp(36,27,move)} el={M} charge={move>.9?chg(p,'+'):null} />)}
        {xs.map((a,i) => <Atom key={i} {...a} r={lerp(34,41,move)} el={X} charge={move>.9?chg(q,'−'):null} />)}
        {electrons.map((e,i) => <circle key={i} cx={e.x} cy={e.y} r="5" fill={e.c} />)}
        {move > .9 && xs.map((x,i) => { const m = ms[i % nM]; return <line key={i} x1={m.x+32} y1={m.y} x2={x.x-58} y2={x.y} className="attract" strokeDashoffset={-clock*20} />; })}
      </g>
      {lattice > 0 && <g opacity={lattice}>
        {cells.map(c => <Atom key={c.key} x={c.x} y={c.y} r={c.metal?21:29} el={c.metal?M:X}
          label={(c.metal?M:X).s + (c.metal?chg(p,'+'):chg(q,'−'))} />)}
        {mode === 'strike' && (clock%4) > 1 && <text className="note" x="400" y="500">Like charges line up, repel, and the crystal splits: ionic solids are brittle.</text>}
        {mode === 'melt' && <text className="note" x="400" y="500">Molten: ions are free to move toward opposite electrodes, so it conducts.</text>}
        {!mode && <text className="note" x="400" y="500">Schematic 2-D slice. Real crystals are 3-D and differ in arrangement.</text>}
      </g>}
    </g>
  );
}
