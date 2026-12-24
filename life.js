// A small Game of Life with fading trails, a sketch of the idea behind Life Lab.
(() => {
  const canvas = document.getElementById("life");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = 96, H = 60, DECAY = 0.82, FPS = 12;
  let alive = new Uint8Array(W * H);
  let next = new Uint8Array(W * H);
  const trail = new Float32Array(W * H);
  let steps = 0, running = false, last = 0;

  const css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue("--accent").trim() || "#0d6657";
  const bg = css.getPropertyValue("--wash").trim() || "#eef4ef";

  function seed() {
    for (let i = 0; i < alive.length; i++) alive[i] = Math.random() < 0.3 ? 1 : 0;
    trail.fill(0);
    steps = 0;
  }

  function step() {
    let population = 0;
    for (let y = 0; y < H; y++) {
      const up = ((y + H - 1) % H) * W, row = y * W, down = ((y + 1) % H) * W;
      for (let x = 0; x < W; x++) {
        const l = (x + W - 1) % W, r = (x + 1) % W;
        const n = alive[up + l] + alive[up + x] + alive[up + r] +
                  alive[row + l] + alive[row + r] +
                  alive[down + l] + alive[down + x] + alive[down + r];
        const i = row + x;
        const live = n === 3 || (n === 2 && alive[i]) ? 1 : 0;
        next[i] = live;
        trail[i] = live ? 1 : trail[i] * DECAY;
        population += live;
      }
    }
    [alive, next] = [next, alive];
    steps++;
    if (population < W * H * 0.03 || steps > 600) seed();
  }

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 480;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(width * ratio * H / W);
  }

  function draw() {
    const cw = canvas.width / W, ch = canvas.height / H;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = ink;
    for (let i = 0; i < trail.length; i++) {
      const t = trail[i];
      if (t < 0.04) continue;
      ctx.globalAlpha = alive[i] ? 1 : t * 0.55;
      ctx.fillRect((i % W) * cw, Math.floor(i / W) * ch, Math.ceil(cw) - 1, Math.ceil(ch) - 1);
    }
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    if (!running) return;
    if (now - last > 1000 / FPS) { step(); draw(); last = now; }
    requestAnimationFrame(loop);
  }

  resize();
  seed();
  for (let i = 0; i < 40; i++) step();
  draw();

  window.addEventListener("resize", () => { resize(); draw(); });

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  new IntersectionObserver(([entry]) => {
    const wasRunning = running;
    running = entry.isIntersecting;
    if (running && !wasRunning) requestAnimationFrame(loop);
  }).observe(canvas);
})();
