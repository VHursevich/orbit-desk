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
