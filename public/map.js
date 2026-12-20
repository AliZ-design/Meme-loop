export function openMap(nodes, selected, src, focus) {
  const space = document.querySelector("#space"),
    plane = space.firstChild,
    zoom = document.querySelector(".zoomTools b");
  let scale = 1,
    x = 0,
    y = 0,
    drag = false,
    minimum = 0.05;
  const fingers = new Map(),
    points = new Map(),
    parents = new Map(nodes.map((n) => [n.id, n.parent]));
  const main = new Set();
  for (let id = nodes.at(-1).id; id; id = parents.get(id)) main.add(id);
  const cols = innerWidth < 600 ? 4 : 6;
  let j = 0;
  for (const n of nodes) {
    if (!main.has(n.id)) continue;
    if (n.fork && j % cols) j += cols - (j % cols);
    const row = Math.floor(j / cols),
      col = j % cols;
    points.set(n.id, {
      x: (row % 2 ? col : cols - 1 - col) * 220,
      y: row * 413,
    });
    j++;
  }
  const occupied = new Set();
  for (const n of nodes) {
    if (points.has(n.id)) continue;
    const p = points.get(n.parent);
    let a = p.x,
      b = Math.floor(p.y / 413) * 413 + 200;
    while (occupied.has(a + "," + b)) a -= 220;
    points.set(n.id, { x: a, y: b });
    occupied.add(a + "," + b);
  }
  let edges = "";
  for (const n of nodes) {
    const p = points.get(n.id),
      a = points.get(n.parent);
    if (!a) continue;
    const sx = a.x + 86,
      sy = a.y + 73,
      tx = p.x + 86,
      ty = p.y + 73;
    const path =
      sy === ty && Math.abs(tx - sx) > 220
        ? `M${sx} ${sy} V${sy + 108} H${tx} V${ty}`
        : `M${sx} ${sy} C${sx} ${(sy + ty) / 2} ${tx} ${(sy + ty) / 2} ${tx} ${ty}`;
    edges += `<path d="${path}" fill="none" stroke="${n.fork ? "#60e7c5" : main.has(n.id) ? "#9670ec" : "#686275"}" stroke-width="5" ${main.has(n.id) ? "" : 'stroke-dasharray="10 7"'}/>`;
  }
  plane.innerHTML = `<svg width="1" height="1">${edges}</svg>`;
  for (const n of nodes) {
    const p = points.get(n.id),
      btn = document.createElement("button");
    btn.className =
      "tile" +
      (n.id === selected ? " here" : "") +
      (n === nodes.at(-1) ? " end" : "");
    btn.style.left = p.x + "px";
    btn.style.top = p.y + "px";
    btn.innerHTML = `<img draggable="false" alt="" src="${src(n)}"><b dir="ltr">${n.fork ? "⑂ " : ""}#${n.id}</b><span></span>`;
    btn.lastChild.textContent = n.text || n.overlay || "میم";
    btn.onclick = (e) => {
      if (!drag || !e.detail) focus(n.id);
    };
    plane.append(btn);
  }
  function paint() {
    plane.className = scale < 0.22 ? "far" : scale < 0.54 ? "mid" : "";
    plane.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
    zoom.textContent = +(scale * 100).toFixed(1) + "%";
  }
  function fit() {
    const pts = [...points.values()],
      left = Math.min(...pts.map((p) => p.x)),
      right = Math.max(...pts.map((p) => p.x)) + 172,
      bottom = Math.max(...pts.map((p) => p.y)) + 146;
    scale = Math.min(
      (space.clientWidth - 38) / (right - left),
      (space.clientHeight - 196) / bottom,
      1.25,
    );
    minimum = Math.min(scale / 2, 0.08);
    x = (space.clientWidth - (left + right) * scale) / 2;
    y = (space.clientHeight - bottom * scale) / 2;
    paint();
  }
  function adjust(r, cx = innerWidth / 2, cy = innerHeight / 2) {
    const next = Math.max(minimum, Math.min(2.8, scale * r));
    x = cx + ((x - cx) * next) / scale;
    y = cy + ((y - cy) * next) / scale;
    scale = next;
    paint();
  }
  for (const [name, fn] of [
    ["plus", () => adjust(1.35)],
    ["minus", () => adjust(1 / 1.35)],
    ["fit", fit],
  ])
    document.querySelector("[data-action=" + name + "]").onclick = fn;
  space.onwheel = (e) => {
    e.preventDefault();
    adjust(Math.exp(-e.deltaY * 0.002), e.clientX, e.clientY);
  };
  space.onpointerdown = (e) => {
    if (!fingers.size) drag = false;
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    e.target.setPointerCapture(e.pointerId);
  };
  function gesture() {
    const [a, b] = [...fingers.values()];
    return b
      ? [
          (a[0] + b[0]) / 2,
          (a[1] + b[1]) / 2,
          Math.hypot(a[0] - b[0], a[1] - b[1]),
        ]
      : [...a, 1];
  }
  space.onpointermove = (e) => {
    if (!fingers.has(e.pointerId)) return;
    const [cx, cy, d] = gesture();
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    const [nx, ny, nd] = gesture();
    if (Math.hypot(nx - cx, ny - cy) > 1 || fingers.size > 1) drag = true;
    x += nx - cx;
    y += ny - cy;
    adjust(nd / (d || 1), nx, ny);
  };
  space.onpointerup = space.onpointercancel = (e) =>
    fingers.delete(e.pointerId);
  fit();
  window.addEventListener("resize", fit);
  return () => window.removeEventListener("resize", fit);
}
