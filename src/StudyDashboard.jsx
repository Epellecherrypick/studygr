import { lazy, Suspense, useEffect, useState } from "react";

const subjects = [
  { id: "math", name: "Mathematics", description: "Numbers, patterns and mathematical reasoning.", color: "math", symbol: "∑" },
  { id: "chemistry", name: "Chemistry", description: "Atoms, elements and the structure of matter.", color: "chemistry", symbol: "⚛" },
  { id: "biology", name: "Biology", description: "Cells, living systems and their environments.", color: "biology", symbol: "⌬" },
  { id: "physics", name: "Physics", description: "Motion, waves, forces and energy.", color: "physics", symbol: "∿" }
];

const labs = [
  { id: "atom-builder", subject: "chemistry", name: "Atom Builder", description: "Adjust protons, neutrons and electrons to explore elements and ions.", component: lazy(() => import("./Science-lab/AtomBuilder.jsx")) },
  { id: "periodic-table", subject: "chemistry", name: "Periodic Table", description: "Search and filter all 118 elements, then inspect their atomic properties and isotopes.", ownControls: true, component: lazy(() => import("./Science-lab/PeriodicTable.jsx")) },
  { id: "bonding", subject: "chemistry", name: "Bonding Lab", description: "Choose two elements to explore bonding, molecular shapes and electron interactions.", ownControls: true, component: lazy(() => import("./Science-lab/BondingLab.jsx")) },
  { id: "dna-translation", subject: "biology", name: "DNA to Protein", description: "Transcribe a DNA template, explore codons, and follow translation into a polypeptide.", ownControls: true, component: lazy(() => import("./Science-lab/DNATRANSLATIONTRANSCRIPTION.jsx")) },
  { id: "cell-transport", subject: "biology", name: "Cell Transport Lab", description: "Explore how solute concentration affects water movement across a cell membrane.", component: lazy(() => import("./Science-lab/CellTransportLab.jsx")) },
  { id: "pendulum", subject: "physics", name: "Pendulum Lab", description: "Change length, gravity and starting angle to explore pendulum motion.", component: lazy(() => import("./Science-lab/PendulumLab.jsx")) },
  { id: "waves", subject: "physics", name: "Wave Simulator", description: "Experiment with frequency, wavelength and amplitude.", component: lazy(() => import("./Science-lab/WaveSimulator.jsx")) }
];

function SubjectCard({ subject }) {
  return <a className={`study-card ${subject.color}`} href={`#/study/subject/${subject.id}`}>
    <span className="study-symbol" aria-hidden="true">{subject.symbol}</span>
    <h3>{subject.name}</h3><p>{subject.description}</p><span className="study-card-link">Explore subject →</span>
  </a>;
}

function LabCard({ lab }) {
  const subject = subjects.find(item => item.id === lab.subject);
  return <a className={`study-card lab-card ${subject.color}`} href={`#/study/lab/${lab.id}`}>
    <span className="study-tag">{subject.name}</span><h3>{lab.name}</h3><p>{lab.description}</p>
    <span className="study-card-link">Open interactive lab →</span>
  </a>;
}

function LabStage({ Lab, ownControls }) {
  const [paused, setPaused] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return <div className={`lab-stage ${paused ? "is-paused" : ""}`}>
    {!ownControls && <div className="lab-controls"><span>Interactive model</span>
      <button type="button" onClick={() => setPaused(value => !value)}>{paused ? "Play animation" : "Pause animation"}</button></div>
    }
    <Suspense fallback={<p>Loading interactive lab…</p>}><Lab paused={paused} /></Suspense>
  </div>;
}

export default function StudyDashboard({ route }) {
  const [, , section, id] = route.split("/");
  const subject = section === "subject" ? subjects.find(item => item.id === id) : null;
  const lab = section === "lab" ? labs.find(item => item.id === id) : null;
  const Lab = lab?.component;
  useEffect(() => { window.scrollTo(0, 0); }, [route]);
  return <main className="study-page">
    <header className="study-header"><a className="study-brand" href="#/">studgr<span>.</span></a>
      <nav aria-label="Study navigation"><a href="#/study">Study and Learn</a><a href="#/study/labs">Science Lab</a><a href="#/">Back to app</a></nav></header>
    <div className="study-content">
      {lab ? <>
        <a className="study-back" href="#/study/labs">← All science labs</a>
        <p className="study-eyebrow">{subjects.find(item => item.id === lab.subject)?.name} · Interactive lab</p>
        <h1>{lab.name}</h1><p className="study-intro">{lab.description}</p>
        <LabStage key={lab.id} Lab={Lab} ownControls={lab.ownControls} />
      </> : subject ? <>
        <a className="study-back" href="#/study">← Study and Learn</a>
        <p className="study-eyebrow">Subject</p><h1>{subject.name}</h1><p className="study-intro">{subject.description}</p>
        <h2>Interactive labs</h2><div className="study-grid">
          {labs.filter(item => item.subject === subject.id).map(item => <LabCard key={item.id} lab={item} />)}
        </div>
        {!labs.some(item => item.subject === subject.id) && <p className="study-empty">No interactive labs are available for this subject yet.</p>}
      </> : section === "labs" ? <>
        <a className="study-back" href="#/study">← Study and Learn</a>
        <p className="study-eyebrow">Explore and experiment</p><h1>Science Lab</h1>
        <p className="study-intro">Open a simulation and change its controls to see how the model responds.</p>
        {subjects.filter(item => labs.some(l => l.subject === item.id)).map(item => <section className="study-section" key={item.id}>
          <h2>{item.name}</h2><div className="study-grid">{labs.filter(l => l.subject === item.id).map(l => <LabCard key={l.id} lab={l} />)}</div>
        </section>)}
      </> : section ? <>
        <h1>Page not found</h1><a className="study-back" href="#/study">← Study and Learn</a>
      </> : <>
        <div className="study-hero"><p className="study-eyebrow">Your learning space</p><h1>Study and Learn</h1>
          <p className="study-intro">Explore subjects and experiment with interactive science models. No study group needed.</p></div>
        <section className="study-section"><h2>Subjects</h2><div className="study-grid">
          {subjects.map(item => <SubjectCard key={item.id} subject={item} />)}
        </div></section>
        <section className="study-section"><h2>Science Lab</h2><a className="study-lab-banner" href="#/study/labs">
          <div><h3>Interactive experiments</h3><p>Explore {labs.length} labs in chemistry, biology and physics.</p></div><span>Browse labs →</span>
        </a></section>
      </>}
    </div>
  </main>;
}
