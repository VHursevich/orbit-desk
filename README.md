# Orbit Desk

[Run the simulator](https://vhursevich.github.io/orbit-desk/)

Launch at 1.41 times circular speed. The particle leaves the frame, yet its energy is negative. At 1.42 it also leaves the frame. This time it will never come back. The plot cuts off at five initial radii, so the sign of the energy tells you something the picture alone cannot.

To work offline, download the source and open `index.html`. The simulation runs entirely in the browser.

## Three experiments

- **Compare 1.41× with 1.42×.** The energy changes sign at √2. Even a bound trajectory can cross the edge of the display before turning around.
- **Launch at 1.00×.** The projected trajectory follows the dashed reference circle. Watch the radius stay close to 1.
- **Select Impact.** The initial speed is too low to clear the central body. The simulation stops at its surface.

The slider changes the initial condition and resets the clock. The plot rescales to the predicted trajectory. The pale trail shows the most recent simulated positions.

## Numerical model

The initial distance and gravitational parameter are both one. A test particle starts at (1, 0) with tangential velocity (0, v). [physics.js](physics.js) advances its state with a leapfrog integrator at a fixed step of 1/240 time units. Rendering uses a separate animation clock.

The forecast ends after one orbit, 80 time units, impact at radius 0.16, or departure at radius 5, whichever happens first. The model omits drag and gravitational interactions with other bodies.

Run `node --test physics.test.js` with Node.js 20+ to check orbital closure, energy error, angular momentum and stopping conditions.
