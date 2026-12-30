import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

test("public study routes list the supplied subjects and labs", async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
  try {
    const { default: StudyDashboard } = await vite.ssrLoadModule("/src/StudyDashboard.jsx");
    const render = route => renderToStaticMarkup(createElement(StudyDashboard, { route }));
    const home = render("#/study");
    for (const name of ["Mathematics", "Chemistry", "Biology", "Physics", "Science Lab"]) assert.ok(home.includes(name));
    const labs = render("#/study/labs");
    for (const name of ["Atom Builder", "Periodic Table", "Bonding Lab", "Cell Transport Lab", "Pendulum Lab", "Wave Simulator"]) assert.ok(labs.includes(name));
    assert.match(render("#/study/subject/chemistry"), /Atom Builder/);
    assert.match(render("#/study/subject/math"), /No interactive labs/);
    assert.match(render("#/study/lab/pendulum"), /Pendulum Lab/);
    assert.match(render("#/study/lab/periodic-table"), /Periodic Table/);
    assert.match(render("#/study/lab/bonding"), /Bonding Lab/);
    assert.match(render("#/study/lab/missing"), /Page not found/);
    for (const file of ["AtomBuilder", "CellTransportLab", "PendulumLab", "WaveSimulator", "PeriodicTable", "BondingLab"]) {
      assert.equal(typeof (await vite.ssrLoadModule(`/src/Science-lab/${file}.jsx`)).default, "function");
    }
    const { default: BondingLab } = await vite.ssrLoadModule("/src/Science-lab/BondingLab.jsx");
    const bonding = renderToStaticMarkup(createElement(BondingLab));
    assert.match(bonding, /Bonding Lab/);
    assert.match(bonding, /Timeline/);
  } finally {
    await vite.close();
  }
});
