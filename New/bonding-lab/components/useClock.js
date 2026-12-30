'use client';
import { useEffect, useRef, useState } from 'react';

/** Timeline position t (0..1) plus a free-running clock for ambient motion. */
export function useClock(resetKey) {
  const [t,setT] = useState(0), [clock,setClock] = useState(0);
  const [playing,setPlaying] = useState(true), [speed,setSpeed] = useState(1);
  const position = useRef(t); position.current = t;
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    position.current = still ? 1 : 0;
    setT(position.current); setPlaying(!still);
  }, [resetKey]);
  useEffect(() => {
    if (!playing) return;
    let raf, last = performance.now();
    const tick = now => {
      const dt = Math.min(.05,(now-last)/1000); last = now;
      setClock(c => c + dt);
      position.current = Math.min(1, position.current + dt*speed/9);
      setT(position.current);
      if (position.current >= 1) { setPlaying(false); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, resetKey]);
  return {t,setT,clock,playing,setPlaying,speed,setSpeed};
}
export const ease = x => x < .5 ? 4*x*x*x : 1 - Math.pow(-2*x+2,3)/2;
export const phase = (t,a,b) => ease(Math.max(0,Math.min(1,(t-a)/(b-a))));
