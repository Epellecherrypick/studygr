import { ELEMENTS } from './lib/elements.js';
import { analyse, electronBook, COVALENT, keyOf } from './lib/bonding.js';
const S = Object.keys(ELEMENTS), count = {};
for (let i=0;i<S.length;i++) for (let j=i;j<S.length;j++) { const r = analyse(S[i],S[j]); count[r.type]=(count[r.type]||0)+1;
  if (r.type==='complex') process.stdout.write(keyOf(S[i],S[j])+' '); }
console.log('\n', count);
for (const [k,list] of Object.entries(COVALENT)) {
  if (keyOf(...k.split('-'))!==k) console.log('BAD KEY',k);
  for (const m of list) {
    const book = electronBook(m);
    const line = m.atoms.map((a,i)=>{
      const bondE = m.bonds.filter(b=>b.a===i||b.b===i).reduce((s,b)=>s+2*b.order,0)
        + (m.bridges||[]).filter(br=>br.includes(i)).length*2;
      const tot = bondE + 2*book[i].lonePairs + book[i].single;
      if (book[i].used > ELEMENTS[a.el].v) console.log('OVERSPENT',m.formula,a.el,i);
      if (!(m.network&&i>0)) return `${a.el}:${tot}`;
    }).filter(Boolean);
    console.log(m.formula, [...new Set(line)].join(' '));
  }
}
