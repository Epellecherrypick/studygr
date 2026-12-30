'use client';
import { useMemo, useRef, useState } from 'react';
import { analyse } from '../lib/bonding.js';
import { steps } from '../lib/story.js';
import { useClock } from './useClock';
import Picker from './Picker';
import Explain from './Explain';
import MoleculeScene from './MoleculeScene';
import IonicScene from './IonicScene';
import { MetallicScene, ApartScene } from './OtherScenes';

const STOPS = [.1,.4,.72,1];
const HOME = {x:-.25,y:.3};

export default function Lab() {
  const [pick,setPick] = useState(['H','O']), [slot,setSlot] = useState(0);
  const [variant,setVariant] = useState(0), [mode,setMode] = useState(null);
  const [rot,setRot] = useState(HOME);
  const [show,setShow] = useState({lone:true,charges:true,cloud:true});
  const drag = useRef(null);
  const r = useMemo(() => analyse(...pick), [pick]);
  const m = r.variants?.[variant] ?? r.variants?.[0];
  const clock = useClock(`${pick}-${variant}`);
  const {t,setT,playing,setPlaying} = clock;
  const story = steps(r,m);
  const step = story.length === 1 ? 0 : t < .25 ? 0 : t < .52 ? 1 : t < .85 ? 2 : 3;

  const reset = next => { setPick(next); setVariant(0); setMode(null); setRot(HOME); setT(0); };
  const choose = s => { const next = [...pick]; next[slot] = s; reset(next); setSlot(1-slot); };
  const jump = i => { setPlaying(false); setT(STOPS[i]); };

  const down = e => { if (!m) return; drag.current = [e.clientX,e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); };
  const moveDrag = e => {
    if (!drag.current) return;
    const [x,y] = drag.current; drag.current = [e.clientX,e.clientY];
    setRot(v => ({y: v.y + (e.clientX-x)*.01, x: v.x - (e.clientY-y)*.01}));
  };
  const modes = r.type === 'ionic' ? [['strike','Strike the crystal'],['melt','Melt it']]
    : r.type === 'metallic' ? [['voltage','Apply voltage'],['hammer','Hammer it']] : [];

  return (
    <div className="bonding-workspace">
      <header><h1>Bonding Lab</h1><p>Pick two elements and watch what their outer electrons do.</p></header>
      <Picker pick={pick} slot={slot} setSlot={setSlot} choose={choose} preset={reset} />
      <div className="work">
        <section className="stage">
          {r.variants?.length > 1 && <div className="tabs">{r.variants.map((v,i) =>
            <button key={v.formula} className={i===variant?'on':''} onClick={()=>{setVariant(i);setT(0);}}>{v.formula}</button>)}</div>}
          <svg viewBox="0 0 800 520" role="img" aria-label={`Animation of bonding between ${r.A.name} and ${r.B.name}`}
            onPointerDown={down} onPointerMove={moveDrag} onPointerUp={()=>drag.current=null} onDoubleClick={()=>setRot(HOME)}
            style={{touchAction: m ? 'none' : 'auto', cursor: m ? 'grab' : 'default'}}>
            <defs>
              <radialGradient id="shine" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#fff" stopOpacity=".55"/><stop offset=".55" stopColor="#fff" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".3"/></radialGradient>
              <radialGradient id="cloud"><stop offset="0" stopColor="#8fb4ff" stopOpacity=".42"/><stop offset="1" stopColor="#8fb4ff" stopOpacity="0"/></radialGradient>
            </defs>
            {m ? <MoleculeScene m={m} first={pick[0]} t={t} clock={clock.clock} rot={rot} show={show} />
              : r.type === 'ionic' ? <IonicScene r={r} t={mode?1:t} clock={clock.clock} mode={mode} />
              : r.type === 'metallic' ? <MetallicScene r={r} t={mode?1:t} clock={clock.clock} mode={mode} />
              : <ApartScene r={r} t={t} clock={clock.clock} />}
          </svg>
          <p className="caption" aria-live="polite"><b>{story[step][0]}.</b> {story[step][1]}</p>
          <div className="controls">
            <button className="play" onClick={()=>{ if (t>=1) {setT(0);setPlaying(true);} else setPlaying(!playing); }}>{t>=1?'Replay':playing?'Pause':'Play'}</button>
            <input type="range" min="0" max="1" step=".001" value={t} aria-label="Timeline" onChange={e=>{setPlaying(false);setT(+e.target.value);}} />
            <select value={clock.speed} onChange={e=>clock.setSpeed(+e.target.value)} aria-label="Speed">
              {[.5,1,2].map(s=><option key={s} value={s}>{s}×</option>)}
            </select>
          </div>
          <div className="toggles">
            {m && Object.entries({lone:'Lone pairs',charges:'Partial charges',cloud:'Electron cloud'}).map(([k,label]) =>
              <label key={k}><input type="checkbox" checked={show[k]} onChange={()=>setShow({...show,[k]:!show[k]})}/>{label}</label>)}
            {modes.map(([k,label]) => <button key={k} className={mode===k?'on':''} onClick={()=>{
              const next = mode === k ? null : k;
              setMode(next); setT(0); setPlaying(true);
            }}>{label}</button>)}
            {m && <span>Drag to rotate in 3D. Double-click to reset.</span>}
          </div>
        </section>
        <Explain r={r} m={m} story={story} step={step} jump={jump} />
      </div>
    </div>
  );
}
