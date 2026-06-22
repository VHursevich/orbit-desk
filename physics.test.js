const { test } = require("node:test");
const assert = require("node:assert/strict");
const orbit = require("./physics");

test("the unit-speed orbit stays circular for ten turns", () => {
  const state = orbit.launch(1);
  while (state.time < 20 * Math.PI) {
    orbit.advance(state);
    assert.ok(Math.abs(orbit.radius(state) - 1) < 1e-5);
  }
  assert.ok(Math.abs(state.y) < 0.005);
});

test("angular momentum and energy remain bounded", () => {
  const s = orbit.launch(0.8);
  const initial = orbit.energy(s);
  for (let i = 0; i < 20000; i++) {
    orbit.advance(s);
    assert.ok(Math.abs(s.x * s.vy - s.y * s.vx - 0.8) < 1e-10);
    assert.ok(Math.abs(orbit.energy(s) - initial) < 0.0001);
  }
});

test("a slow launch impacts the central body and stops", () => {
  const state = orbit.launch(0.4);
  for (let i = 0; i < 1000; i++) orbit.advance(state);
  assert.equal(orbit.status(state), "Impact");
  assert.equal(orbit.advance(state), false);
});

test("an escaping trajectory stops at the display boundary", () => {
  assert.equal(orbit.status(orbit.launch(1.5)), "Escape");
  assert.ok(orbit.radius(orbit.predict(1.5).at(-1)) >= 5);
});

test("an ellipse closes at its launch point", () => {
  const end = orbit.predict(1.15).at(-1);
  assert.ok(Math.hypot(end.x - 1, end.y) < 0.006);
});

function near(actual, expected, tol = 1e-8) {
  assert.ok(Math.abs(actual - expected) < tol, actual + " vs " + expected);
}
test("a transfer reaches the requested radius and circularizes", () => {
  for (const target of [1.1, 1.8, 2.4, 3.8]) {
    const { points, burn, plan, orbit: result } = orbit.simulate({ target });
    const before = points[burn - 1],
      after = points[burn];
    near(before.time, Math.PI * ((1 + target) / 2) ** 1.5);
    assert.equal(before.time, after.time);
    near(orbit.radius(after), target, 0.0001);
    near(Math.hypot(after.vx - before.vx, after.vy - before.vy), plan.arrival);
    near(orbit.energy(after), -1 / (2 * target), 1e-5);
    near(result.eccentricity, 0, 0.0001);
    for (const s of points.slice(burn)) {
      near(orbit.radius(s), target, 0.0004);
      near(orbit.momentum(s), orbit.momentum(after));
    }
  }
});
test("an early burn changes angular momentum without changing radial velocity", () => {
  const {
    points,
    burn,
    plan,
    orbit: result,
  } = orbit.simulate({ target: 3, fraction: 0.9, timing: 0.8 });
  const a = points[burn - 1],
    b = points[burn];
  assert.ok(result.eccentricity > 0.1);
  near(a.x * a.vx + a.y * a.vy, b.x * b.vx + b.y * b.vy);
  near(
    orbit.momentum(b) - orbit.momentum(a),
    orbit.radius(b) * 0.9 * plan.arrival,
  );
  assert.equal(orbit.sample(points, b.time), b);
  assert.ok(orbit.sample(points, b.time - 0.001).time < b.time);
  assert.equal(orbit.sample(points, 100), points.at(-1));
});
test("missing the second burn leaves the original ellipse intact", () => {
  const run = orbit.simulate({ target: 2.4, fraction: 0 });
  near(run.orbit.periapsis, 1, 0.0001);
  near(run.orbit.apoapsis, 2.4, 0.0001);
  const rows = orbit.csv(run).trim().split("\n");
  assert.equal(rows.length, run.points.length + 1);
  assert.ok(rows[run.burn].endsWith(",before_impulse"));
  assert.ok(rows[run.burn + 1].endsWith(",after_impulse"));
});
test("sign of energy distinguishes two clipped paths", () => {
  for (const [speed, state] of [
    [1.41, "Bound"],
    [1.42, "Escape"],
  ]) {
    const run = orbit.simulate({ speed });
    assert.equal(run.state, state);
    assert.equal(orbit.status(run.points.at(-1)), "Out of view");
  }
});
test("invalid settings never enter the integrator", () => {
  for (const args of [
    { speed: NaN },
    { target: Infinity },
    { fraction: -2 },
    { timing: 0 },
  ]) {
    assert.throws(() => orbit.simulate(args), RangeError);
  }
});
