/** A bounded 2D flame field. Scroll owns its trapezoid; time only carries the fire. */
export function createFireBreathRenderer(canvas: HTMLCanvasElement, active: () => boolean) {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  let frame = 0, previous = 0, elapsed = 0;
  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  function paint(now: number) {
    frame = requestAnimationFrame(paint);
    if (document.hidden || !active() || now - previous < 33) return;
    elapsed += Math.min(50, now - (previous || now)) / 1000;
    previous = now;
    const ctx = context!;
    const w = canvas.width, h = canvas.height, middle = h / 2;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h * .465); ctx.lineTo(w, h * .05);
    ctx.lineTo(w, h * .95); ctx.lineTo(0, h * .535); ctx.closePath();
    ctx.clip();
    const outer = ctx.createLinearGradient(0, 0, w, 0);
    outer.addColorStop(0, "#fff4b3"); outer.addColorStop(.15, "#ffbe36");
    outer.addColorStop(.55, "#ff731a"); outer.addColorStop(1, "#ef3c14");
    ctx.fillStyle = outer; ctx.fillRect(0, 0, w, h);
    for (let layer = 0; layer < 22; layer++) {
      const phase = layer * 1.71 + elapsed * (2.8 + layer % 3 * .3);
      const lane = (layer / 21 - .5) * .84;
      ctx.beginPath(); ctx.moveTo(0, middle);
      for (let step = 0; step <= 30; step++) {
        const x = step / 30, width = h * (.026 + x * .43);
        const wave = Math.sin(x * 22 - phase) * .035 + Math.sin(x * 39 - phase * 1.3) * .02;
        ctx.lineTo(x * w, middle + lane * width * 2 + wave * width);
      }
      const stream = ctx.createLinearGradient(0, 0, w, 0);
      stream.addColorStop(0, "#ffffd9");
      stream.addColorStop(.45, layer % 3 ? "#ffd346" : "#fff3a6");
      stream.addColorStop(1, layer % 3 ? "#ff8c24aa" : "#ffdc6488");
      ctx.strokeStyle = stream; ctx.lineWidth = h * (.011 + layer % 4 * .004);
      ctx.lineCap = "round"; ctx.stroke();
    }
    ctx.globalCompositeOperation = "screen";
    for (let index = 0; index < 42; index++) {
      const x = ((index * .618 + elapsed * (.23 + index % 4 * .025)) % 1);
      const lane = Math.sin(index * 13.7) * .7;
      const y = middle + lane * h * (.03 + x * .4) + Math.sin(x * 13 - elapsed * 4 + index) * h * .025;
      ctx.fillStyle = index % 3 ? "#ffcb5e" : "#fff3bb";
      ctx.fillRect(x * w, y, 3 + x * 14, 1 + index % 3);
    }
    ctx.restore();
  }
  frame = requestAnimationFrame(paint);
  return () => { cancelAnimationFrame(frame); observer.disconnect(); };
}
