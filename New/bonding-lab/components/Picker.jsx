import { ELEMENTS } from '../lib/elements.js';

const PRESETS = [['Na','Cl'],['H','O'],['C','O'],['N','N'],['Mg','O'],['Al','Cl'],['Na','Na'],['C','C'],['Ne','F']]
  .filter(([a,b]) => ELEMENTS[a] && ELEMENTS[b]);

export default function Picker({pick,slot,setSlot,choose,preset}) {
  return (
    <section className="picker">
      <div className="slots">
        {[0,1].map(i => (
          <button key={i} className={`slot s${i} ${slot===i?'on':''}`} onClick={()=>setSlot(i)} aria-pressed={slot===i}>
            <small>Atom {i?'B':'A'}</small><b>{pick[i]}</b><span>{ELEMENTS[pick[i]].name}</span>
          </button>
        ))}
      </div>
      <div className="table">
        {Object.values(ELEMENTS).map(e => (
          <button key={e.s} title={e.name} className={`cell ${e.kind}`} style={{gridColumn:e.col,gridRow:e.row}} onClick={()=>choose(e.s)}>
            <i>{e.z}</i>{e.s}
          </button>
        ))}
      </div>
      <div className="presets">
        <span>Try</span>
        {PRESETS.map(([a,b]) => <button key={a+b} onClick={()=>preset([a,b])}>{a} + {b}</button>)}
      </div>
    </section>
  );
}
