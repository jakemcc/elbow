const TRANSITION_SECONDS = 2;

const clampProgress = (progress) => Math.max(0, Math.min(1, progress));

const transitionPhase = (label, cue, seconds = TRANSITION_SECONDS) => ({
  label,
  cue,
  seconds,
  kind: "transition",
});

const makeAlternatingPhases = (
  count,
  seconds,
  first,
  second,
  transitionSeconds = TRANSITION_SECONDS,
) =>
  Array.from({ length: count }, (_, index) => {
    const odd = index % 2 === 0;
    const rep = Math.floor(index / 2) + 1;
    const side = odd ? first : second;
    return [
      transitionPhase(`${side.moveLabel} ${rep}`, side.moveCue, transitionSeconds),
      {
        label: `${side.label} ${rep}`,
        cue: side.cue,
        seconds,
      },
    ];
  }).flat();

const makeHoldRepPhases = (reps, seconds, first, second) =>
  Array.from({ length: reps }, (_, index) => [
    transitionPhase(`${first.moveLabel} ${index + 1}`, first.moveCue),
    {
      label: `${first.label} ${index + 1}`,
      cue: first.cue,
      seconds,
    },
    transitionPhase(`${second.moveLabel} ${index + 1}`, second.moveCue),
    {
      label: `${second.label} ${index + 1}`,
      cue: second.cue,
      seconds,
    },
  ]).flat();

const makeRepPhases = (reps, seconds, first, second) =>
  Array.from({ length: reps }, (_, index) => [
    {
      label: `${first.label} ${index + 1}`,
      cue: first.cue,
      seconds,
    },
    {
      label: `${second.label} ${index + 1}`,
      cue: second.cue,
      seconds,
    },
  ]).flat();

function ulnarSidePlan(level, title, ready, move, cue) {
  const side = (direction, opposite) => ({
    moveLabel: move + " " + direction,
    moveCue: cue(direction, opposite),
    label: move + " " + direction,
    cue: cue(direction, opposite),
  });
  return {
    title: `Level ${level} · ${title}`,
    ready,
    done: "Four left–right reps complete. Rest and let your arms relax.",
    phases: makeAlternatingPhases(8, 4, side("left", "right"), side("right", "left")),
  };
}

export const TIMER_PLANS = {
  "flexor": {
    title: "5 guided reps",
    ready: "Start bent with a mild finger pull. Move smoothly and keep symptoms at 0-2/10.",
    done: "Set complete. Rest, then repeat for 2-3 total sets if tolerated.",
    phases: makeHoldRepPhases(
      5,
      4,
      {
        moveLabel: "Straighten elbow",
        moveCue: "Take a moment to straighten the elbow without increasing the stretch.",
        label: "Hold straight",
        cue: "Hold the elbow straight with the same gentle forearm stretch.",
      },
      {
        moveLabel: "Bend elbow",
        moveCue: "Bend the elbow back to the start position smoothly.",
        label: "Hold bent",
        cue: "Hold the bent position without increasing stretch intensity.",
      },
    ),
  },
  "pec-90": {
    title: "One 90/90 round",
    ready: "Left forearm on the wall, elbow at shoulder height. Stagger your feet.",
    done: "Round complete. Aim for 2-3 total reps per arm if symptoms stay calm.",
    phases: [
      transitionPhase(
        "Move into left",
        "Lean forward and turn your chest to the right.",
      ),
      {
        label: "Left hold",
        cue: "Lean and rotate away. Drive gently with the back foot.",
        seconds: 30,
      },
      transitionPhase(
        "Move to right",
        "Come out of the stretch and set up the other side.",
      ),
      {
        label: "Right hold",
        cue: "Lean and rotate away. Stop early if tingling starts.",
        seconds: 30,
      },
    ],
  },
  "pec-120": {
    title: "One 120-degree round",
    ready: "Slide your left hand up the wall, upper arm above shoulder height.",
    done: "Round complete. Aim for 2-3 total reps per arm if symptoms stay calm.",
    phases: [
      transitionPhase(
        "Move into left",
        "Lean forward and turn your chest to the right.",
      ),
      {
        label: "Left hold",
        cue: "Lean forward and rotate away. Avoid pain, numbness, or sharp tingling.",
        seconds: 30,
      },
      transitionPhase(
        "Move to right",
        "Come out gently and set the other arm at about 120 degrees.",
      ),
      {
        label: "Right hold",
        cue: "Hold a mild chest or front-shoulder stretch. Stop early if needed.",
        seconds: 30,
      },
    ],
  },
  "median-low": {
    title: "4 left–right reps",
    ready: "Bend your elbows and make loose fists.",
    done: "Set complete. Build frequency only if symptoms settle quickly.",
    phases: makeAlternatingPhases(
      8,
      4,
      {
        moveLabel: "Move left",
        moveCue: "Relax through center. Reach down, palms down, and look left.",
        label: "Look left",
        cue: "Fingers point behind you. Keep the stretch light in your right arm.",
      },
      {
        moveLabel: "Move right",
        moveCue: "Bend your elbows, then reach down as you look right.",
        label: "Look right",
        cue: "Palms down. Soften your elbows if the stretch feels too strong.",
      },
      3,
    ),
  },
  "median-high": {
    title: "4 left–right reps",
    ready: "Elbows out at shoulder height. Relax your hands.",
    done: "Set complete. Stay gentle before adding more sets or days.",
    phases: makeAlternatingPhases(
      8,
      4,
      {
        moveLabel: "Move left",
        moveCue: "Relax through center. Reach out, fingers up, and look left.",
        label: "Look left",
        cue: "Straighten the elbows, raise the fingers, and turn left.",
      },
      {
        moveLabel: "Move right",
        moveCue: "Bend your elbows, then reach out as you look right.",
        label: "Look right",
        cue: "Turn right smoothly. Lower the fingers if symptoms climb.",
      },
      3,
    ),
  },
  "ulnar": {
    title: "Level 1 · 4 glides",
    ready: "Palms together under your chin. Look straight ahead.",
    done: "Set complete. Reduce range next time if symptoms linger.",
    phases: makeAlternatingPhases(
      8,
      4,
      {
        moveLabel: "Lower hands",
        moveCue: "Keep palms together. Lower only to a light stretch.",
        label: "Low position",
        cue: "Keep looking forward. Ease up if the stretch increases.",
      },
      {
        moveLabel: "Raise hands",
        moveCue: "Bring your hands back toward your chin.",
        label: "Relax",
        cue: "Keep your palms together and let the stretch ease.",
      },
    ),
  },
  "ulnar-2": ulnarSidePlan(2, "Head turns",
    "Lower your joined hands to a light stretch. Keep them still as you turn your head.",
    "Look", direction => `Look ${direction}. Keep your palms together and centered.`),
  "ulnar-3": ulnarSidePlan(3, "Hand slides",
    "Lower your joined hands. Look straight ahead as you slide them side to side.",
    "Slide", direction => `Slide both hands ${direction}. Keep looking forward.`),
  "ulnar-4": ulnarSidePlan(4, "Opposite directions",
    "Lower your joined hands. Slide them one way and look the other. Start small.",
    "Hands", (direction, opposite) => `Slide your hands ${direction} and look ${opposite}. Keep the stretch light.`),
  "superset-1": {
    title: "10 + 10 controlled reps",
    ready: "Use a light load and keep about 2 reps in reserve.",
    done: "Superset round complete. Rest, then continue for 2-3 total rounds if tolerated.",
    phases: [
      ...makeRepPhases(
        10,
        2,
        {
          label: "Palm up",
          cue: "Keep your grip secure and slowly turn the palm upward.",
        },
        {
          label: "Rotate inward",
          cue: "Turn the palm toward the floor. Keep the elbow still.",
        },
      ),
      {
        ...transitionPhase("Switch exercise", "Rest your forearm palm up. Let the hand clear the edge."),
        seconds: 15,
      },
      ...makeRepPhases(
        10,
        2,
        {
          label: "Lower wrist",
          cue: "Keep your palm up and slowly lower the weight at the wrist.",
        },
        {
          label: "Curl wrist",
          cue: "Curl the weight toward you. Keep the forearm on the support.",
        },
      ),
    ],
  },
  "superset-2": {
    title: "10 + 10 controlled reps",
    ready: "Choose a load that stays smooth and symptom-light.",
    done: "Superset round complete. Rest, then continue for 2-3 total rounds if tolerated.",
    phases: [
      ...makeRepPhases(
        10,
        2,
        {
          label: "Curl up",
          cue: "Turn the palm toward your shoulder as you lift.",
        },
        {
          label: "Lower down",
          cue: "Lower with control and keep the elbow comfortable.",
        },
      ),
      {
        ...transitionPhase("Switch exercise", "Move to finger curls with dumbbells at your sides."),
        seconds: 15,
      },
      ...makeRepPhases(
        10,
        2,
        {
          label: "Open fingers",
          cue: "Let the handles roll toward your fingertips. Keep your grip.",
        },
        {
          label: "Close fingers",
          cue: "Close your fingers into a fist. Keep your wrists still.",
        },
      ),
    ],
  },
};

export function formatSeconds(seconds) {
  const rounded = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(rounded / 60);
  const remainder = String(rounded % 60).padStart(2, "0");
  return `${minutes}:${remainder}`;
}

export function totalPlanSeconds(plan) {
  return plan.phases.reduce((total, phase) => total + phase.seconds, 0);
}

export function markerProgressForPhase(phase, progress) {
  const clamped = clampProgress(progress);
  return phase.kind === "transition" ? 1 - clamped : clamped;
}

// Each 5 × 4 sheet contains one movement sampled from source.mp4.
// Drive the frame directly from the timer so pauses and holds freeze the demo.
export function demoPose(id, index, progress) {
  const p = clampProgress(progress);
  const pair = {
    "superset-1": ["pronation", "wrist"],
    "superset-2": ["curl", "fingers"],
  }[id];
  if (pair) {
    const change = TIMER_PLANS[id].phases.findIndex(phase => phase.kind === "transition");
    const second = index >= change;
    const repIndex = second ? index - change - 1 : index;
    const name = pair[Number(second)];
    const amount = index === change ? 0 : repIndex % 2 ? 1 - p : p;
    // The finger close-up was filmed from open grip to closed fist.
    return { name, frame: Math.round(19 * (name === "fingers" ? 1 - amount : amount)) };
  }

  const amount = index % 2 ? 1 : p;
  const returning = index % 4 >= 2;
  if (id.startsWith("pec-")) {
    return { name: id, frame: Math.round(19 * amount), mirror: returning };
  }
  // Side-to-side demos start at the center of the sheet.
  const start = index === 0 && (id.startsWith("median-") || id.startsWith("ulnar-")) ? 10 : 0;
  const frame = returning ? 19 * (1 - amount) : start + (19 - start) * amount;
  return { name: id, frame: Math.round(frame) };
}

// In the hands-high footage the elbows bend over frames 6–10
// and straighten again over frames 13–17.
export function armReach(frame) {
  return clampProgress(Math.max(10 - frame, frame - 13) / 4);
}

function createArmsGuide(demo) {
  const guide = document.querySelector("#arms-template").content.firstElementChild.cloneNode(true);
  demo.after(guide);
  const forearm = guide.querySelector("[data-forearm]");
  const hand = guide.querySelector("[data-hand]");
  const nose = guide.querySelector("[data-nose]");
  return (frame) => {
    const reach = armReach(frame);
    const angle = -108 * (1 - reach);
    forearm.setAttribute("transform", `rotate(${angle} 242 89)`);
    hand.setAttribute("transform", `rotate(${-230 + 140 * reach - angle} 300 89)`);
    nose.setAttribute("cx", 160 + 14 * clampProgress(Math.abs(frame - 11) / 6) * Math.sign(frame - 11));
  };
}

class ExerciseTimer {
  constructor(panel, plan, id) {
    this.panel = panel;
    this.id = id;
    this.demo = panel.querySelector(".demo img");
    if (id === "median-high") this.drawArms = createArmsGuide(this.demo.parentElement);
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.plan = plan;
    this.phaseIndex = 0;
    this.phaseElapsed = 0;
    this.totalElapsed = 0;
    this.running = false;
    this.frame = 0;
    this.lastTime = 0;
    this.totalSeconds = totalPlanSeconds(plan);
    this.bindElements();
    this.bindEvents();
    this.renderReady();
  }

  bindElements() {
    this.title = this.panel.querySelector('[data-role="coach-title"]');
    this.time = this.panel.querySelector('[data-role="coach-time"]');
    this.visual = this.panel.querySelector(".coach-visual");
    this.phase = this.panel.querySelector('[data-role="coach-phase"]');
    this.cue = this.panel.querySelector('[data-role="coach-cue"]');
    this.startButton = this.panel.querySelector('[data-action="start"]');
    this.pauseButton = this.panel.querySelector('[data-action="pause"]');
    this.resetButton = this.panel.querySelector('[data-action="reset"]');
  }

  bindEvents() {
    this.startButton.addEventListener("click", () => this.start());
    this.pauseButton.addEventListener("click", () => this.pause());
    this.resetButton.addEventListener("click", () => this.reset());
  }

  selectLevel(id) {
    this.id = id;
    this.plan = TIMER_PLANS[id];
    this.totalSeconds = totalPlanSeconds(this.plan);
    this.reset();
    if (this.reducedMotion.matches) return;

    // Preview one cycle without changing the countdown or rep counter.
    const start = performance.now();
    const preview = now => {
      const t = (now - start) / 1000;
      if (t >= 4) return this.renderReady();
      const center = id === "ulnar" ? 0 : 10;
      const frame = t < 1 ? center + (19 - center) * t
        : t < 3 ? 19 * (3 - t) / 2
        : center * (t - 3);
      this.showPose({ name: id, frame: Math.round(frame) });
      this.phase.textContent = "Preview";
      this.frame = window.requestAnimationFrame(preview);
    };
    this.frame = window.requestAnimationFrame(preview);
  }

  renderDemo(progress, ready = false) {
    const pose = demoPose(this.id, this.phaseIndex,
      this.reducedMotion.matches && !ready ? 1 : progress);
    this.showPose(pose);
  }

  showPose(pose) {
    if (this.demo.dataset.name !== pose.name) {
      this.demo.dataset.name = pose.name;
      this.demo.src = new URL(`./demos/${pose.name}.jpg`, import.meta.url);
    }
    this.drawArms?.(pose.frame);
    const x = (pose.frame % 5) * 20;
    const y = Math.floor(pose.frame / 5) * 25;
    this.demo.style.transform = `translate(-${x}%, -${y}%)`;
    this.demo.parentElement.style.transform = pose.mirror ? "scaleX(-1)" : "";
  }

  renderReady() {
    this.renderDemo(0, true);
    this.title.textContent = this.plan.title;
    this.time.textContent = formatSeconds(this.totalSeconds);
    this.phase.textContent = "Ready";
    this.cue.textContent = this.plan.ready;
    this.visual.style.setProperty("--phase-progress", 0);
    this.visual.style.setProperty("--total-progress", 0);
  }

  start() {
    if (this.running) return;
    window.cancelAnimationFrame(this.frame);
    if (this.phaseIndex >= this.plan.phases.length) {
      this.reset();
    }
    this.running = true;
    this.lastTime = performance.now();
    this.startButton.textContent = "Running";
    this.tick(this.lastTime);
  }

  pause() {
    window.cancelAnimationFrame(this.frame);
    if (!this.running) return;
    this.running = false;
    this.startButton.textContent = "Start";
    this.render();
  }

  reset() {
    this.pause();
    this.startButton.textContent = "Start";
    this.phaseIndex = 0;
    this.phaseElapsed = 0;
    this.totalElapsed = 0;
    this.renderReady();
  }

  tick(now) {
    if (!this.running) return;
    const delta = Math.min((now - this.lastTime) / 1000, 0.25);
    this.lastTime = now;
    this.advance(delta);
    this.render();
    if (this.running) {
      this.frame = window.requestAnimationFrame((nextTime) => this.tick(nextTime));
    }
  }

  advance(delta) {
    let remainingDelta = delta;
    while (remainingDelta > 0 && this.phaseIndex < this.plan.phases.length) {
      const phase = this.plan.phases[this.phaseIndex];
      const remainingPhase = phase.seconds - this.phaseElapsed;
      const step = Math.min(remainingDelta, remainingPhase);
      this.phaseElapsed += step;
      this.totalElapsed = Math.min(this.totalSeconds, this.totalElapsed + step);
      remainingDelta -= step;

      if (this.phaseElapsed >= phase.seconds) {
        this.phaseIndex += 1;
        this.phaseElapsed = 0;
      }
    }

    if (this.phaseIndex >= this.plan.phases.length) {
      this.running = false;
      this.startButton.textContent = "Start";
    }
  }

  render() {
    if (this.phaseIndex >= this.plan.phases.length) {
      this.time.textContent = "0:00";
      this.phase.textContent = "Done";
      this.cue.textContent = this.plan.done;
      this.visual.style.setProperty("--phase-progress", 1);
      this.visual.style.setProperty("--total-progress", 1);
      return;
    }

    const phase = this.plan.phases[this.phaseIndex];
    const remaining = this.totalSeconds - this.totalElapsed;
    const phaseProgress = phase.seconds === 0 ? 1 : this.phaseElapsed / phase.seconds;
    const totalProgress = this.totalSeconds === 0 ? 1 : this.totalElapsed / this.totalSeconds;

    this.renderDemo(phaseProgress);
    this.time.textContent = formatSeconds(remaining);
    this.phase.textContent = phase.label;
    this.cue.textContent = phase.cue;
    this.visual.style.setProperty(
      "--phase-progress",
      markerProgressForPhase(phase, phaseProgress).toFixed(3),
    );
    this.visual.style.setProperty("--total-progress", totalProgress.toFixed(3));
  }
}

function cloneTemplate() {
  const template = document.querySelector("#coach-template");
  return template.content.firstElementChild.cloneNode(true);
}

export function initializeExerciseTimers(root = document) {
  root.querySelectorAll("[data-timer-id]").forEach((exercise) => {
    const plan = TIMER_PLANS[exercise.dataset.timerId];
    if (!plan || exercise.querySelector(".coach-panel")) return;

    const panel = cloneTemplate();
    const actions = exercise.querySelector(".actions");
    exercise.insertBefore(panel, actions);
    const timer = new ExerciseTimer(panel, plan, exercise.dataset.timerId);
    const levels = exercise.querySelectorAll("[data-plan]");
    levels.forEach(button => button.addEventListener("click", () => {
      levels.forEach(option => option.setAttribute("aria-pressed", String(option === button)));
      timer.selectLevel(button.dataset.plan);
    }));
  });
}

if (typeof document !== "undefined") {
  initializeExerciseTimers();
}
