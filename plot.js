// SVG coordinates are CSS pixels. Fit by a single scale so circles stay round.
function plot(root, { points, burn }, target) {
  const width = root.clientWidth,
    height = root.clientHeight;
  const ref = target ?? 1;
  let x0 = -ref,
    x1 = ref,
    y0 = -ref,
    y1 = ref;
  for (const p of points) {
    x0 = Math.min(x0, p.x);
    y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x);
    y1 = Math.max(y1, p.y);
  }
  const scale = Math.min((width - 66) / (x1 - x0), (height - 108) / (y1 - y0));
  const X = (x) => width / 2 + scale * (x - (x1 + x0) / 2);
  const Y = (y) => height / 2 - scale * (y - (y1 + y0) / 2);
  const grid = scale < 55 ? 1 : scale < 110 ? 0.5 : 0.25;
  const step = grid * scale;
  root.replaceChildren();
  function add(tag, attrs = {}, parent = root) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs))
      node.setAttribute(key, value);
    parent.append(node);
    return node;
  }
  const defs = add("defs");
  const stripe = add(
    "pattern",
    { id: "stripes", width: 5, height: 5, patternUnits: "userSpaceOnUse" },
    defs,
  );
  add(
    "path",
    { d: "M0 5 L5 0", stroke: "#323a34", "stroke-width": 1.8 },
    stripe,
  );
  const gridBox = add(
    "pattern",
    {
      id: "graph",
      x: X(0),
      y: Y(0),
      width: step,
      height: step,
      patternUnits: "userSpaceOnUse",
    },
    defs,
  );
  add(
    "path",
    { d: "M0 " + step + " V0 H" + step, stroke: "#ddded4", fill: "none" },
    gridBox,
  );
  add("rect", { width, height, fill: "url(#graph)" });
  add("path", {
    d: "M0 " + Y(0) + " H" + width + " M" + X(0) + " 0 V" + height,
    stroke: "#c2c6bb",
    fill: "none",
  });
  function ring(r, color, dashes) {
    add("circle", {
      cx: X(0),
      cy: Y(0),
      r: r * scale,
      fill: "none",
      stroke: color,
      "stroke-width": 1.3,
      "stroke-dasharray": dashes,
    });
  }
  ring(1, "#7f877f", "2 4");
  if (target) ring(target, "#626a60", "6 5");
  function curve(start, end, color) {
    // Retain every point for playback. Most steps are much shorter than a
    // pixel, so use a separate simplified path for display.
    let segment = "",
      last = points[start];
    for (let i = start; i <= end; i++) {
      const p = points[i];
      if (
        i !== start &&
        i !== end &&
        Math.hypot(p.x - last.x, p.y - last.y) * scale < 1.6
      )
        continue;
      segment +=
        (i === start ? "M" : "L") + X(p.x).toFixed(2) + " " + Y(p.y).toFixed(2);
      last = p;
    }
    add("path", {
      d: segment,
      stroke: color,
      "stroke-width": 2.5,
      fill: "none",
    });
  }
  if (burn >= 0) curve(burn, points.length - 1, "var(--pine)");
  curve(0, burn >= 0 ? burn - 1 : points.length - 1, "var(--brick)");
  add("circle", {
    cx: X(0),
    cy: Y(0),
    r: scale * Orbit.surface,
    fill: "url(#stripes)",
    stroke: "#343a31",
    "stroke-width": 1.3,
  });
  function dot(p, text, dx, dy) {
    add("circle", {
      cx: X(p.x),
      cy: Y(p.y),
      r: 4.5,
      stroke: "#2e342e",
      fill: "#fffdf8",
      "stroke-width": 2,
    });
    const left = X(p.x) + dx;
    const label = add("text", {
      x: left,
      y: Math.max(46, Math.min(height - 42, Y(p.y) + dy)),
      "text-anchor": left < width / 2 ? "start" : "end",
    });
    label.textContent = text;
  }
  dot(points[0], target ? "01" : "A", 14, 23);
  if (target) dot(points[burn], "02", -28, -10);
  const cursor = add("g");
  add(
    "path",
    {
      d: "M0 0 H25 M19 -4 L25 0 L19 4",
      stroke: "var(--ink)",
      "stroke-width": 2,
      fill: "none",
    },
    cursor,
  );
  add(
    "circle",
    { r: 6, fill: "var(--ink)", stroke: "#fffcf4", "stroke-width": 2.3 },
    cursor,
  );
  return (s) => {
    const angle = (Math.atan2(-s.vy, s.vx) * 180) / Math.PI;
    cursor.setAttribute(
      "transform",
      "translate(" + X(s.x) + " " + Y(s.y) + ") rotate(" + angle + ")",
    );
  };
}
