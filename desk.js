const el = (id) => document.getElementById(id);
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const presets = document.querySelectorAll("[data-speed]");
let state, forecast, running, previous, debt, track, step;
let width, height;

function reset() {
  const speed = Number(el("speed").value);
  state = Orbit.launch(speed);
  forecast = Orbit.predict(speed);
  track = [{ ...state }];
  step = 0;
  debt = 0;
  running = false;
  el("value").textContent = speed.toFixed(2) + "×";
  el("toggle").textContent = "Launch";
  presets.forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.speed) === speed));
  draw();
}

function resize() {
  const ratio = window.devicePixelRatio || 1;
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  if (state) draw();
}

function draw() {
  ctx.clearRect(0, 0, width, height);
  for (let i = 1; i < 470; i++) {
    ctx.fillStyle = i % 6 ? "#506483" : "#b5d4fb";
    ctx.fillRect(((i * 0.618034) % 1) * width, ((i * i * 0.7391) % 1) * height, 1.2, 1.2);
  }

  // Include the reference circle in the frame even for an impact trajectory.
  const bounds = forecast.reduce(
    (b, p) => [Math.min(b[0], p.x), Math.max(b[1], p.x),
               Math.min(b[2], p.y), Math.max(b[3], p.y)],
    [-1, 1, -1, 1]
  );
  const [left, right, bottom, top] = bounds;
  const scale = Math.min((width - 72) / (right - left), (height - 110) / (top - bottom));
  const X = (x) => width / 2 + scale * (x - (left + right) / 2);
  const Y = (y) => height / 2 - scale * (y - (top + bottom) / 2);

  function circle(x, y, r, color) {
    ctx.beginPath();
    ctx.arc(X(x), Y(y), r, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function line(points, color, size) {
    ctx.beginPath();
    points.forEach((p) => ctx.lineTo(X(p.x), Y(p.y)));
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(X(0), Y(0), scale, 0, 2 * Math.PI);
  ctx.strokeStyle = "#738bad";
  ctx.lineWidth = 1.3;
  ctx.setLineDash([5, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  line(forecast, "#48bdb2", 1.8);
  line(track, "#81ffdc", 3);
  const r = 0.16 * scale;
  const glow = ctx.createRadialGradient(X(0), Y(0), 0, X(0), Y(0), r * 3);
  glow.addColorStop(0, "#ff9955aa");
  glow.addColorStop(1, "#ff824000");
  circle(0, 0, 3 * r, glow);
  const disk = ctx.createRadialGradient(X(-0.06), Y(0.06), 0, X(0), Y(0), r);
  disk.addColorStop(0, "#fff3ac");
  disk.addColorStop(0.65, "#ffb254");
  disk.addColorStop(1, "#ed6743");
  circle(0, 0, r, disk);
  circle(state.x, state.y, 13, "#70ffe034");
  circle(state.x, state.y, 5.5, "#e1fff6");
  el("time").textContent = state.time.toFixed(2);
  el("radius").textContent = Orbit.radius(state).toFixed(3);
  el("energy").textContent = Orbit.energy(state).toFixed(4);
  el("state").textContent = Orbit.status(state);
}

function tick(now) {
  if (running) {
    debt += Math.min(0.05, (now - previous) / 1000) * 240;
    while (debt >= 1) {
      if (!Orbit.advance(state)) {
        running = false;
        el("toggle").textContent = "Relaunch";
        break;
      }
      if (++step % 4 === 0) track.push({ ...state });
      if (track.length > 2000) track.shift();
      debt--;
    }
    draw();
  }
  previous = now;
  requestAnimationFrame(tick);
}

el("toggle").onclick = () => {
  if (el("toggle").textContent === "Relaunch") reset();
  running = !running;
  el("toggle").textContent = running ? "Pause" : "Resume";
};
el("speed").oninput = reset;
el("reset").onclick = reset;
presets.forEach((button) => {
  button.onclick = () => {
    el("speed").value = button.dataset.speed;
    reset();
  };
});
new ResizeObserver(resize).observe(canvas);
resize();
reset();
previous = performance.now();
requestAnimationFrame(tick);
