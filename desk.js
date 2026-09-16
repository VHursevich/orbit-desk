"use strict";
const el = (id) => document.getElementById(id);
const value = (id) => Number(el(id).value);
const label = (id, text) => {
  el(id).textContent = text;
};
let two = true,
  run,
  marker,
  end,
  frame = null,
  previous = 0;

function describe() {
  const { orbit, state, points, burn } = run;
  const stop = Orbit.status(points.at(-1));
  let summary;
  if (stop === "Impact")
    summary = "The path crosses the central body. Playback stops at impact.";
  else if (state === "Escape")
    summary = "Positive energy. The craft will leave the system.";
  else if (stop === "Out of view")
    summary =
      "The plot ends at five radii. Negative energy means the craft will return.";
  else if (orbit.eccentricity < 0.0002)
    summary = two
      ? "A circular orbit at the target radius. Move the burn time to see the effect of radial motion."
      : "The craft holds a constant distance from the center.";
  else if (!two) summary = "Negative energy keeps the craft on an ellipse.";
  else if (value("fraction") === 0)
    summary =
      "Without the second burn the craft falls back to its starting radius.";
  else if (value("timing") !== 100)
    summary =
      "The second burn leaves radial motion intact. The craft crosses the target circle.";
  else if (value("fraction") < 100)
    summary =
      "The second burn is short. The craft drops inside the target circle.";
  else
    summary =
      "The craft climbs beyond the target and returns to it once per orbit.";
  label("description", summary);
  label("peri", orbit.periapsis.toFixed(4));
  label(
    "apo",
    Number.isFinite(orbit.apoapsis) ? orbit.apoapsis.toFixed(4) : "∞",
  );
  label("ecc", orbit.eccentricity.toFixed(4));
  const boost = two ? value("fraction") * 0.01 * run.plan.arrival : 0;
  label("cost", (Math.abs(points[0].vy - 1) + boost).toFixed(4));
  el("jump").hidden = !two;
  if (two)
    label(
      "jump",
      "Jump to burn 2 at t = " + points[burn].time.toFixed(2) + " →",
    );
}
function draw() {
  const s = Orbit.sample(run.points, value("scrub"));
  marker(s);
  label("time", "t " + s.time.toFixed(2));
  label("radius", Orbit.radius(s).toFixed(3));
  label("energy", Orbit.energy(s).toFixed(4));
  label("velocity", Math.hypot(s.vx, s.vy).toFixed(3));
}
function pause() {
  cancelAnimationFrame(frame);
  frame = null;
  label("play", value("scrub") >= end ? "Replay" : "Play");
}
function seek(time) {
  el("scrub").value = time;
  pause();
  draw();
}
function tick(now) {
  const next = Math.min(
    end,
    value("scrub") + (value("rate") * Math.min(100, now - previous)) / 1000,
  );
  previous = now;
  el("scrub").value = next;
  draw();
  if (next >= end) pause();
  else frame = requestAnimationFrame(tick);
}
function redraw() {
  marker = plot(el("chart"), run, two ? value("target") : undefined);
  draw();
}
function solve() {
  label("rt", value("target").toFixed(2));
  label("dv", value("fraction") + "%");
  const delta = value("timing") - 100;
  label(
    "delay",
    delta === 0 ? "On time" : (delta > 0 ? "+" : "") + delta + "%",
  );
  label("v", value("speed").toFixed(2) + "×");
  run = Orbit.simulate(
    two
      ? {
          target: value("target"),
          fraction: value("fraction") * 0.01,
          timing: value("timing") * 0.01,
        }
      : { speed: value("speed") },
  );
  end = run.points.at(-1).time;
  el("scrub").max = end;
  el("scrub").value = 0;
  pause();
  describe();
  redraw();
}
function mode(enabled) {
  two = enabled;
  el("plan").hidden = !two;
  el("single").hidden = two;
  el("transfer").setAttribute("aria-pressed", two);
  el("free").setAttribute("aria-pressed", !two);
  el("second").hidden = !two;
  label("first", two ? "Transfer" : "Trajectory");
  label("reference", two ? "Target" : "Unit circle");
  label("result", two ? "After burn 2" : "Flight forecast");
  solve();
}
el("play").onclick = () => {
  if (frame !== null) return pause();
  if (value("scrub") >= end) seek(0);
  label("play", "Pause");
  previous = performance.now();
  frame = requestAnimationFrame(tick);
};
el("jump").onclick = () => seek(run.points[run.burn].time);
el("scrub").oninput = () => seek(value("scrub"));
el("reset").onclick = () => seek(0);
el("transfer").onclick = () => mode(true);
el("free").onclick = () => mode(false);
el("ideal").onclick = () => {
  el("timing").value = el("fraction").value = 100;
  solve();
};
el("skip").onclick = () => {
  el("fraction").value = 0;
  solve();
};
document
  .querySelectorAll(".controls input")
  .forEach((input) => (input.oninput = solve));
document.querySelectorAll("[data-speed]").forEach(
  (btn) =>
    (btn.onclick = () => {
      el("speed").value = btn.dataset.speed;
      solve();
    }),
);
el("save").onclick = () => {
  const link = document.createElement("a");
  link.download = two ? "transfer.csv" : "flight.csv";
  link.href = URL.createObjectURL(
    new Blob([Orbit.csv(run)], { type: "text/csv" }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
mode(true);
new ResizeObserver(redraw).observe(el("chart"));
