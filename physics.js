// Units: initial radius = 1, gravitational parameter = 1.
const Orbit = (() => {
  const dt = 1 / 240;
  const radius = (s) => Math.hypot(s.x, s.y);
  const energy = (s) => (s.vx ** 2 + s.vy ** 2) / 2 - 1 / radius(s);
  const launch = (speed) => ({ x: 1, y: 0, vx: 0, vy: speed, time: 0 });

  function kick(s) {
    const factor = (dt / 2) / radius(s) ** 3;
    s.vx -= s.x * factor;
    s.vy -= s.y * factor;
  }

  function status(s) {
    if (radius(s) <= 0.16) return "Impact";
    if (radius(s) >= 5) return "Out of view";
    return energy(s) >= 0 ? "Escape" : "Bound";
  }

  function advance(s) {
    if (radius(s) <= 0.16 || radius(s) >= 5) return false;
    kick(s);
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    kick(s);
    s.time += dt;
    return true;
  }

  function predict(speed) {
    const s = launch(speed);
    const points = [sCopy(s)];
    const e = energy(s);
    const period = e < 0 ? 2 * Math.PI * (-2 * e) ** -1.5 : Infinity;
    while (s.time < Math.min(period, 80) && advance(s)) {
      points.push(sCopy(s));
    }
    return points;
  }

  function sCopy({ x, y }) {
    return { x, y };
  }

  return { radius, energy, launch, status, advance, predict };
})();
if (typeof module !== "undefined") module.exports = Orbit;
