'use client';
import { useMemo } from 'react';
import { ELEMENTS } from '../lib/elements.js';
import { electronBook } from '../lib/bonding.js';
import Atom from './Atom';
import { phase } from './useClock';

const W = 800, H = 520, TAU = Math.PI*2;
const lerp = (a,b,k) => a + (b-a)*k;
const radius = el => el === 'H' ? 19 : 27;

/** Screen angles for n lone pairs, placed in the widest gaps between bonds. */
function freeAngles(taken,n) {
  const used = [...taken], out = [];
  for (let k=0;k<n;k++) {
    if (!used.length) { used.push(-Math.PI/2); out.push(-Math.PI/2); continue; }
    const s = used.map(a => (a%TAU+TAU)%TAU).sort((a,b)=>a-b);
    let best = 0, at = 0;
    s.forEach((a,i) => { const gap = (i === s.length-1 ? s[0]+TAU : s[i+1]) - a; if (gap > best) { best = gap; at = a + gap/2; } });
    used.push(at); out.push(at);
  }
  return out;
}

export default function MoleculeScene({m,first,t,clock,rot,show}) {
  const book = useMemo(() => electronBook(m), [m]);
  const approach = phase(t,.2,.55), share = phase(t,.5,.85), done = phase(t,.85,1);
  const extent = Math.max(...m.atoms.map(a => Math.hypot(...a.p)), .8);
  const scale = Math.min(100, 215/(extent*(1 + .8*(1-approach))));
  const spread = 1 + .8*(1-approach);
  const [cy,sy,cp,sp] = [Math.cos(rot.y),Math.sin(rot.y),Math.cos(rot.x),Math.sin(rot.x)];

  const pos = m.atoms.map(a => {
    const [x,y,z] = a.p.map(v => v*spread);
    const x1 = x*cy + z*sy, z1 = -x*sy + z*cy;
    const y2 = y*cp - z1*sp, z2 = y*sp + z1*cp;
    const depth = 1 + z2*.06;
    return {x: W/2 + x1*scale*depth, y: H/2 + y2*scale*depth, z: z2, r: radius(a.el)*depth};
  });
  const colourOf = i => (m.atoms.every(a=>a.el===m.atoms[0].el) ? i%2 === 0 : m.atoms[i].el === first) ? 'var(--a)' : 'var(--b)';

  /* build electrons: each starts on its own atom and ends in a bond or lone pair */
  const electrons = [];
  const next = m.atoms.map(() => 0);
  const home = i => {
    const v = ELEMENTS[m.atoms[i].el].v, k = next[i]++;
    const a = k/v*TAU + clock*.7 + i;
    return {x: pos[i].x + Math.cos(a)*(pos[i].r+13), y: pos[i].y + Math.sin(a)*(pos[i].r+13)};
  };
  const add = (from,x,y,extra={}) => {
    const h = home(from);
    electrons.push({x: lerp(h.x,x,share), y: lerp(h.y,y,share), c: colourOf(from), ...extra});
  };
  m.bonds.forEach((b,bi) => {
    const A = pos[b.a], B = pos[b.b], dx = B.x-A.x, dy = B.y-A.y, len = Math.hypot(dx,dy)||1;
    const u = [dx/len,dy/len], n = [-u[1],u[0]];
    for (let k=0;k<b.order;k++) {
      const off = (k-(b.order-1)/2)*13;
      const dative = k < (b.d||0);
      [-1,1].forEach(side => {
        const wob = Math.sin(clock*3 + bi + k + side)*1.5*done;
        const from = dative ? b.donor : side < 0 ? b.a : b.b;
        add(from, (A.x+B.x)/2 + n[0]*off + u[0]*(side*5+wob), (A.y+B.y)/2 + n[1]*off + u[1]*(side*5+wob), {dative});
      });
    }
  });
  (m.bridges||[]).forEach(([x,h,y],k) => [h, k === 0 ? x : y].forEach((from,j) =>
    add(from, lerp(pos[h].x, (pos[x].x+pos[y].x)/2, .35) + (j?7:-7), lerp(pos[h].y,(pos[x].y+pos[y].y)/2,.35))));
  m.atoms.forEach((a,i) => {
    const taken = [];
    m.bonds.forEach(b => { if (b.a===i||b.b===i) { const o = pos[b.a===i?b.b:b.a]; taken.push(Math.atan2(o.y-pos[i].y,o.x-pos[i].x)); } });
    const {lonePairs,single} = book[i];
    const angles = freeAngles(taken, lonePairs+single);
    angles.forEach((ang,k) => {
      const paired = k < lonePairs, R = pos[i].r + 11;
      (paired ? [-.2,.2] : [0]).forEach(d => add(i, pos[i].x + Math.cos(ang+d)*R, pos[i].y + Math.sin(ang+d)*R, {lone:true}));
    });
    const v = ELEMENTS[a.el].v;
    if (m.network && i > 0) while (next[i] < v) { const h = home(i); electrons.push({...h, c:colourOf(i), fade: 1-share}); }
  });

  /* partial charges from electronegativity differences */
  const delta = m.atoms.map((a,i) => m.bonds.reduce((s,b) => {
    if (b.a!==i && b.b!==i) return s;
    return s + ELEMENTS[m.atoms[b.a===i?b.b:b.a].el].en - ELEMENTS[a.el].en;
  },0));

  return (
    <g>
      {m.bonds.map((b,i) => {
        const A = pos[b.a], B = pos[b.b], dEN = ELEMENTS[m.atoms[b.b].el].en - ELEMENTS[m.atoms[b.a].el].en;
        const k = .5 + Math.max(-.28,Math.min(.28,dEN*.14));
        const x = lerp(A.x,B.x,k), y = lerp(A.y,B.y,k);
        return (
          <g key={i} opacity={share}>
            <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} className="bondline" strokeWidth={3+b.order*5} />
            {show.cloud && <ellipse cx={x} cy={y} rx={Math.hypot(B.x-A.x,B.y-A.y)*.55} ry={20+b.order*7}
              transform={`rotate(${Math.atan2(B.y-A.y,B.x-A.x)*180/Math.PI} ${x} ${y})`} fill="url(#cloud)" />}
          </g>
        );
      })}
      {m.network && pos.slice(1).map((p,i) => [-.5,0,.5].map(d => {
        const a = Math.atan2(p.y-pos[0].y,p.x-pos[0].x)+d;
        return <line key={`${i}${d}`} x1={p.x+Math.cos(a)*p.r} y1={p.y+Math.sin(a)*p.r} x2={p.x+Math.cos(a)*(p.r+38)} y2={p.y+Math.sin(a)*(p.r+38)} className="stub" opacity={done} />;
      }))}
      {m.atoms.map((a,i) => i).sort((i,j) => pos[i].z-pos[j].z).map(i => (
        <Atom key={i} {...pos[i]} el={ELEMENTS[m.atoms[i].el]}
          delta={show.charges && !m.network && done > .5 && Math.abs(delta[i]) >= .4 ? (delta[i] > 0 ? 'δ+' : 'δ−') : null} />
      ))}
      {electrons.map((e,i) => (e.lone && !show.lone && share > .9) ? null : (
        <circle key={i} cx={e.x} cy={e.y} r={e.dative ? 5.5 : 4.5} fill={e.c} opacity={e.fade ?? 1}
          stroke={e.dative && share > .9 ? '#fff' : 'none'} strokeWidth="1.5" />
      ))}
    </g>
  );
}
