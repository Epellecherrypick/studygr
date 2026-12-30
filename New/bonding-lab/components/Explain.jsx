import { TITLES, ANALOGY, pairTable, polarity, properties, ionShells } from '../lib/story.js';

const Fact = ({k,v}) => <div className="fact"><dt>{k}</dt><dd>{v}</dd></div>;

export default function Explain({r,m,story,step,jump}) {
  const table = m && pairTable(m);
  return (
    <aside className="explain">
      <h2>{TITLES[r.type]}</h2>
      {m && <p className="formula"><b>{m.formula}</b> {m.name}</p>}
      {r.type === 'ionic' && <p className="formula"><b>{r.formula}</b> {r.name}</p>}
      <p className="analogy">{ANALOGY[r.type]}</p>

      <ol className="steps">
        {story.map(([title,text],i) => (
          <li key={title} className={i===step?'now':''}>
            <button onClick={()=>jump(i)}>{title}</button><p>{text}</p>
          </li>
        ))}
      </ol>

      {r.dEN != null && !['metallic','complex'].includes(r.type) && <>
        <h3>Electronegativity: who pulls harder?</h3>
        <p>{r.A.s} = {r.A.en}, {r.B.s} = {r.B.en}. Difference ΔEN = <b>{r.dEN.toFixed(2)}</b>
          {r.type !== 'ionic' && <> → {polarity(r.dEN)}</>}.</p>
        <div className="meter"><span style={{left:`${Math.min(100,r.dEN/3.3*100)}%`}} /></div>
        <p className="small">Rule of thumb: under 0.4 non-polar, 0.4 to 1.7 polar, above 1.7 mostly ionic. The elements involved matter too: H–F (1.78) is still covalent.</p>
      </>}

      {table && <>
        <h3>Electron pairs{m.network?' around the central atom':''}</h3>
        <table><thead><tr><th>Atom</th><th>Bonding pairs</th><th>Lone pairs</th><th>Unpaired e⁻</th></tr></thead>
          <tbody>{table.rows.map((x,i)=><tr key={i}><td>{x.el}{x.count>1?` ×${x.count}`:''}</td><td>{x.bonding}</td><td>{x.lone}</td><td>{x.single}</td></tr>)}</tbody></table>
        <p className="small"><b>Bonding pair:</b> shared between atoms. <b>Lone pair:</b> belongs to one atom only, but still takes up space and bends the shape.</p>
        <dl>
          <Fact k="σ bonds (head-on overlap)" v={table.sigma + (m.bridges?' + 2 bridges':'')} />
          <Fact k="π bonds (side-by-side overlap)" v={table.pi} />
          <Fact k="Shape" v={m.shape} />
          <Fact k="Bond angle" v={m.angle} />
          {m.polar != null && <Fact k="Whole molecule" v={m.polar?'polar':'non-polar'} />}
          <Fact k="Forces between molecules" v={m.forces} />
        </dl>
        {m.note && <p className="callout">{m.note}</p>}
        {!m.network && <p className="small"><b>Why this shape? (VSEPR)</b> Electron pairs are all negative, so they spread as far apart as possible. Lone pairs push a little harder than bonding pairs.</p>}
      </>}

      {r.type === 'ionic' && <>
        <h3>Before and after</h3>
        <table><thead><tr><th></th><th>Atom</th><th>Ion</th></tr></thead><tbody>
          <tr><td>{r.M.s}</td><td>{r.M.shells}</td><td>{ionShells(r.M,-1)}</td></tr>
          <tr><td>{r.X.s}</td><td>{r.X.shells}</td><td>{ionShells(r.X,r.q)}</td></tr>
        </tbody></table>
        <p>Attraction grows with charge: here {r.p}+ and {r.q}−. Bigger charges and smaller ions give a stronger lattice.</p>
        <p className="small">Electron pairs: no shared pairs. The anion keeps its electrons as lone pairs.</p>
        {r.note && <p className="callout">{r.note}</p>}
      </>}

      {properties(r).length > 0 && <><h3>What this means in real life</h3><ul>{properties(r).map(p=><li key={p}>{p}</li>)}</ul></>}
    </aside>
  );
}
