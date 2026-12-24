import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import * as timers from "./exercise-timers.js";

const { TIMER_PLANS, totalPlanSeconds } = timers;

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");

const exerciseIds = [
  "flexor",
  "pec-90",
  "pec-120",
  "median-low",
  "median-high",
  "ulnar",
  "superset-1",
  "superset-2",
];

test("every movement embeds a guided timer panel", () => {
  for (const id of exerciseIds) {
    const articlePattern = new RegExp(
      `<article[^>]+id="${id}"[^>]+data-timer-id="${id}"`,
    );
    assert.match(html, articlePattern, `${id} is missing a timer data hook`);
  }

  assert.match(html, /class="coach-panel"/);
  assert.match(html, /class="coach-button"[^>]*data-action="start"/);
  assert.match(html, /class="coach-button"[^>]*data-action="reset"/);
  assert.match(html, /type="module" src="\.\/exercise-timers\.js\?v=motion-3"/);
});

test("position-changing movements include short transition phases before holds", () => {
  const pec90 = TIMER_PLANS["pec-90"];
  assert.deepEqual(
    pec90.phases.slice(0, 3).map((phase) => ({
      label: phase.label,
      seconds: phase.seconds,
      kind: phase.kind,
    })),
    [
      { label: "Move into left", seconds: 2, kind: "transition" },
      { label: "Left hold", seconds: 30, kind: undefined },
      { label: "Move to right", seconds: 2, kind: "transition" },
    ],
  );

  const medianLow = TIMER_PLANS["median-low"];
  assert.deepEqual(
    medianLow.phases.slice(0, 4).map((phase) => ({
      label: phase.label,
      seconds: phase.seconds,
      kind: phase.kind,
    })),
    [
      { label: "Move left 1", seconds: 3, kind: "transition" },
      { label: "Look left 1", seconds: 4, kind: undefined },
      { label: "Move right 1", seconds: 3, kind: "transition" },
      { label: "Look right 1", seconds: 4, kind: undefined },
    ],
  );

  const medianHigh = TIMER_PLANS["median-high"];
  assert.deepEqual(
    medianHigh.phases.slice(0, 4).map((phase) => ({
      label: phase.label,
      seconds: phase.seconds,
      kind: phase.kind,
    })),
    [
      { label: "Move left 1", seconds: 3, kind: "transition" },
      { label: "Look left 1", seconds: 4, kind: undefined },
      { label: "Move right 1", seconds: 3, kind: "transition" },
      { label: "Look right 1", seconds: 4, kind: undefined },
    ],
  );

  assert.equal(totalPlanSeconds(medianLow), 56);
  assert.equal(totalPlanSeconds(medianHigh), 56);
});

test("transition phases move the marker opposite the normal hold direction", () => {
  assert.equal(typeof timers.markerProgressForPhase, "function");
  const { markerProgressForPhase } = timers;

  assert.equal(markerProgressForPhase({ kind: "transition" }, 0), 1);
  assert.equal(markerProgressForPhase({ kind: "transition" }, 0.25), 0.75);
  assert.equal(markerProgressForPhase({ kind: "hold" }, 0.25), 0.25);
  assert.equal(markerProgressForPhase({}, 1), 1);
});

test("demo frames track movements, stay still on holds and switch at rest", () => {
  const pose = timers.demoPose;
  for (const id of exerciseIds) {
    TIMER_PLANS[id].phases.forEach((phase, i) => {
      const first = pose(id, i, 0);
      const last = pose(id, i, 1);
      assert.ok(readFileSync(new URL(`./demos/${first.name}.jpg`, import.meta.url)).length);
      if (phase.label === "Switch exercise" ||
          (!id.startsWith("superset") && !phase.kind)) assert.deepEqual(first, last);
      else assert.notEqual(first.frame, last.frame);
    });
  }
  assert.equal(pose("pec-90", 3, 1).mirror, true);
  assert.equal(pose("median-high", 0, 1).frame, 19);
  assert.equal(pose("median-high", 2, 1).frame, 0);
  assert.equal(pose("superset-1", 20, 0).name, "wrist");
  assert.equal(pose("superset-2", 21, 1).name, "fingers");
});

test("demo frames stay in bounds and follow the direction of each lift", () => {
  for (const id of exerciseIds) {
    TIMER_PLANS[id].phases.forEach((phase, i) => {
      for (const p of [-1, 0, 0.5, 1, 2]) {
        const { frame } = timers.demoPose(id, i, p);
        assert.ok(Number.isInteger(frame) && frame >= 0 && frame < 20);
      }
    });
  }
  for (const [id, index, from, to] of [
    ["flexor", 0, 0, 19],
    ["flexor", 2, 19, 0],
    ["ulnar", 2, 19, 0],
    ["superset-1", 0, 0, 19],
    ["superset-1", 21, 0, 19],
    ["superset-2", 0, 0, 19],
    ["superset-2", 21, 19, 0],
  ]) {
    assert.equal(timers.demoPose(id, index, 0).frame, from);
    assert.equal(timers.demoPose(id, index, 1).frame, to);
  }
});

test("wide arms guide bends through center and extends on both sides", () => {
  assert.equal(timers.armReach(0), 1);
  assert.equal(timers.armReach(10), 0);
  assert.equal(timers.armReach(19), 1);
  assert.ok(timers.armReach(8) > 0 && timers.armReach(8) < 1);
});

test("ulnar levels start centered, alternate sides and use separate demos", () => {
  for (const level of [2, 3, 4]) {
    const id = "ulnar-" + level;
    const plan = TIMER_PLANS[id];
    assert.equal(totalPlanSeconds(plan), 48);
    assert.match(plan.title, new RegExp("Level " + level));
    assert.ok(readFileSync(new URL(`./demos/${id}.jpg`, import.meta.url)).length);
    assert.deepEqual(timers.demoPose(id, 0, 0), { name: id, frame: 10 });
    assert.equal(timers.demoPose(id, 1, 0).frame, 19);
    assert.equal(timers.demoPose(id, 3, 1).frame, 0);
  }
});
