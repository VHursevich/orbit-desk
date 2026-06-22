// Planar, unit gravitational parameter. All velocities are inertial.
const Orbit = (() => {
  const dt = 1 / 240;
  const surface = 0.16,
    limit = 5;
  const radius = (s) => Math.hypot(s.x, s.y);
  const energy = (s) => (s.vx ** 2 + s.vy ** 2) / 2 - 1 / radius(s);
  const momentum = (s) => s.x * s.vy - s.y * s.vx;
  const launch = (speed) => ({ x: 1, y: 0, vx: 0, vy: speed, time: 0 });

  function kick(s, step) {
    const factor = step / 2 / radius(s) ** 3;
    s.vx -= s.x * factor;
    s.vy -= s.y * factor;
  }

  function status(s) {
    if (radius(s) <= surface) return "Impact";
    if (radius(s) >= limit) return "Out of view";
    return energy(s) >= 0 ? "Escape" : "Bound";
  }

  function advance(s, step = dt) {
    if (radius(s) <= surface || radius(s) >= limit) return false;
    kick(s, step);
    s.x += s.vx * step;
    s.y += s.vy * step;
    kick(s, step);
    s.time += step;
    return true;
  }

  function elements(s) {
    const e = energy(s),
      h = momentum(s);
    const eccentricity = Math.sqrt(Math.max(0, 1 + 2 * e * h * h));
    return {
      eccentricity,
      periapsis: (h * h) / (1 + eccentricity),
      apoapsis: e < 0 ? -(1 + eccentricity) / (2 * e) : Infinity,
      period: e < 0 ? 2 * Math.PI * (-2 * e) ** -1.5 : Infinity,
    };
  }

  // Solve the ideal outward Hohmann transfer before perturbing the second burn.
  function transfer(target) {
    if (!(target >= 1.1 && target <= 3.8))
      throw new RangeError("target radius");
    const a = (1 + target) / 2;
    const departure = Math.sqrt(2 - 1 / a);
    return {
      departure,
      arrival: 1 / Math.sqrt(target) - Math.sqrt(2 / target - 1 / a),
      time: Math.PI * a ** 1.5,
    };
  }

  function simulate({ target, fraction = 1, timing = 1, speed = 1 }) {
    const plan = target === undefined ? null : transfer(target);
    if (!(
      fraction >= 0 &&
      fraction <= 3 &&
      timing >= 0.7 &&
      timing <= 1.3 &&
      speed >= 0.1 &&
      speed <= 2
    ))
      throw new RangeError("flight parameters");
    const s = launch(plan ? plan.departure : speed);
    let burn = -1;
    const points = [{ ...s }];
    function coast(until) {
      // A shortened final step lands exactly on a scheduled impulse.
      while (until - s.time > 1e-12 && advance(s, Math.min(dt, until - s.time)))
        points.push({ ...s });
    }
    if (plan) {
      coast(plan.time * timing);
      // A transverse impulse is always perpendicular to the current radius.
      // An early/late impulse therefore leaves radial velocity intact.
      const k = (plan.arrival * fraction) / radius(s);
      s.vx -= s.y * k;
      s.vy += s.x * k;
      burn = points.length;
      points.push({ ...s });
    }
    const orbit = elements(s);
    const state = status(s);
    coast(Math.min(80, s.time + orbit.period));
    return { points, burn, plan, orbit, state };
  }

  function sample(points, time) {
    // At an impulse choose the later of two rows with the same timestamp.
    let lo = 0,
      hi = points.length;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (points[mid].time <= time) lo = mid;
      else hi = mid;
    }
    return points[lo];
  }

  function csv({ points, burn }) {
    const rows = ["time,x,y,vx,vy,radius,energy,angular_momentum,event"];
    points.forEach((s, i) => {
      const event =
        i === 0
          ? "launch"
          : i === burn
            ? "after_impulse"
            : i === burn - 1
              ? "before_impulse"
              : "";
      rows.push(
        [
          s.time,
          s.x,
          s.y,
          s.vx,
          s.vy,
          radius(s),
          energy(s),
          momentum(s),
          event,
        ].join(","),
      );
    });
    return rows.join("\n") + "\n";
  }
  const predict = (speed) => simulate({ speed }).points;
  return {
    radius,
    energy,
    momentum,
    launch,
    status,
    advance,
    predict,
    simulate,
    transfer,
    elements,
    sample,
    csv,
    surface,
  };
})();
if (typeof module !== "undefined") module.exports = Orbit;
