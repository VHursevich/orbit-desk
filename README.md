# Orbit Desk

[Open the flight planner](https://vhursevich.github.io/orbit-desk/) or save this repository and open `index.html`. The simulation runs locally, including CSV export.

## Flight notes

Start with **Transfer**. The first burn at 01 raises the far side of the orbit. At 02, the craft is high enough to meet the target but still too slow to stay there. Press **Jump to burn 2** to inspect the velocity after circularization.

At the default target radius of 2.4, compare three runs.

| Second burn | What to look for |
| --- | --- |
| 100% | The green path sits on the dashed target circle. The radius stays near 2.4. |
| 0% | The craft retraces the transfer ellipse and returns to a radius of 1. |
| 100%, 20% early | The craft still has radial velocity when you fire. The green path crosses the target. |

The arrow shows velocity direction. The three live numbers below the plot show radius, specific orbital energy and speed. Drag the time slider to inspect any point. The table beside the plot describes the orbit **after** the last planned burn, even when playback is at launch.

Switch to **Free flight** and compare 1.41× with 1.42×. Both paths disappear at the plotting boundary. Only the first has negative energy and will return.

## Reproducing a transfer

The central body's gravitational parameter, the launch radius and the initial circular speed are all one. For a target radius *R*, the transfer ellipse has semimajor axis *a* = (1 + *R*) / 2. The ideal tangential speeds follow from conservation of energy.

```
departure speed     = sqrt(2 − 1/a)
nominal flight time = π a^(3/2)
second impulse      = 1/sqrt(R) − sqrt(2/R − 1/a)
```

The first impulse is the difference between departure speed and one. The second burn slider scales the nominal impulse. Timing changes when it fires by a percentage of the nominal flight time. The impulse is transverse to the current radius. The estimator never snaps the craft onto a target orbit.

[physics.js](physics.js) advances a test particle with a kick–drift–kick leapfrog step of 1/240, shortening a step to reach the burn exactly. The flight ends after one final period, impact at radius 0.16, crossing radius 5, or 80 time units. Surface and outer crossings stop at the first sample beyond the boundary. The model omits drag, finite burn duration and third bodies.

**Export CSV** writes every integration step. The two impulse rows share a timestamp and position. Their velocities differ. To check the result, compute the angular momentum `x vy − y vx` on either coast. It should stay constant to roundoff on that leg.

```sh
node --test physics.test.js
```

The suite covers orbit closure, conservation, impact, escape, timing errors, the impulse discontinuity and transfers across the slider range. Use Node.js 20 or newer.
