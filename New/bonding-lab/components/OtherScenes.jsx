import Atom from './Atom';
import { phase } from './useClock';

const lerp = (a,b,k) => a + (b-a)*k;
const TAU = Math.PI*2;

export function MetallicScene({r,t,clock,mode}) {
  const {A,B} = r, pack = phase(t,.2,.55), free = phase(t,.5,.85);
  const ions = [];
  for (let row=0;row<4;row++) for (let col=0;col<7;col++) {
    const el = (row+col)%2 ? B : A;
    const slide = mode === 'hammer' && row < 2 ? Math.min(1,(clock%3))*78 : 0;
    ions.push({el, x: 400 + (col-3)*lerp(108,78,pack) + slide, y: 260 + (row-1.5)*lerp(122,86,pack)});
  }
  const electrons = [];
  ions.forEach((ion,i) => {
    for (let k=0;k<ion.el.v;k++) {
      const a = k/ion.el.v*TAU + clock + i, seed = i*7.3 + k*2.9;
      const n = electrons.length + 1; // golden-ratio spacing spreads the sea evenly
      let x = 110 + (n*.618034 % 1)*580 + Math.sin(clock*.9+seed)*35;
      const y = 80 + (n*.754878 % 1)*360 + Math.cos(clock*1.3+seed*1.7)*30;
      if (mode === 'voltage') x = 90 + (((x-90 + clock*130) % 620)+620)%620;
      electrons.push({x: lerp(ion.x+Math.cos(a)*36, x, free), y: lerp(ion.y+Math.sin(a)*36, y, free)});
    }
  });
  return (
    <g>
      {ions.map((o,i) => <Atom key={i} x={o.x} y={o.y} r={25} el={o.el}
        label={free>.6 ? o.el.s + (o.el.v>1?o.el.v:'') + '+' : o.el.s} />)}
      {electrons.map((e,i) => <circle key={i} cx={e.x} cy={e.y} r="4" fill="var(--a)" />)}
      {mode === 'voltage' && <><text className="pole" x="50" y="270">−</text><text className="pole" x="750" y="270">+</text><text className="note" x="400" y="505">Electrons drift toward the positive terminal: an electric current.</text></>}
      {mode === 'hammer' && <text className="note" x="400" y="505">A layer slides, the electron sea re-adjusts, and the metal bends without breaking.</text>}
    </g>
  );
}

/** Noble gas or unsupported pairs: atoms approach, then part again. */
export function ApartScene({r,t,clock}) {
  const gap = 260 - phase(t,.15,.5)*170 + phase(t,.65,1)*150;
  return (
    <g>
      {[r.A,r.B].map((el,i) => {
        const x = 400 + (i?1:-1)*gap/2 + (i?1:-1)*40;
        return (
          <g key={i}>
            <Atom x={x} y={260} r={36} el={el} />
            {Array.from({length:el.v},(_,k) => { const a = k/el.v*TAU + clock*.7; return <circle key={k} cx={x+Math.cos(a)*49} cy={260+Math.sin(a)*49} r="5" fill={i?'var(--b)':'var(--a)'} />; })}
          </g>
        );
      })}
    </g>
  );
}
