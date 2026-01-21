# Orbit Desk

A browser experiment in orbital mechanics. How much faster than a circular orbit do you need to go to escape?

![Orbit Desk showing an ellipse at 1.18 times circular speed](preview.png)

[Launch the live demo](https://vhursevich.github.io/orbit-desk/) or download the repository and open `index.html` locally in a modern browser. There are no packages, network requests or build steps.

## Three experiments

- **Compare 1.41× with 1.42×.** The energy changes sign at √2. Even a bound trajectory can cross the edge of the display before turning around.
- **Launch at 1.00×.** The projected trajectory follows the dashed reference circle. Watch the radius stay close to 1.
- **Select Impact.** The initial speed is too low to clear the central body. The simulation stops at its surface.

The slider changes the initial condition and resets the clock. The plot rescales to the predicted trajectory. The pale trail shows the most recent simulated positions.

## Numerical model

The initial distance and gravitational parameter are both one. A test particle starts at (1, 0) with tangential velocity (0, v). [physics.js](physics.js) advances its state with a leapfrog integrator at a fixed step of 1/240 time units. Rendering uses a separate animation clock.

The forecast ends after one orbit, 80 time units, impact at radius 0.16, or departure at radius 5, whichever happens first. The model omits drag and gravitational interactions with other bodies.

Run `node --test physics.test.js` with Node.js 20+ to check orbital closure, energy error, angular momentum and stopping conditions.
