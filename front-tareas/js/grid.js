
(function () {
  const CELL = 20;
  const FADE_DURATION = 1200; 
  const MASK_RADIUS = 450;    

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;';
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');

  const litCells = new Map(); 

  let mouseX = -9999, mouseY = -9999;
  let lastCol = -1, lastRow = -1;
  let W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    const col = Math.floor(mouseX / CELL);
    const row = Math.floor(mouseY / CELL);
    if (col !== lastCol || row !== lastRow) {
      lastCol = col;
      lastRow = row;
      litCells.set(`${col},${row}`, performance.now());
    }
  });

  function draw(now) {
    ctx.clearRect(0, 0, W, H);


    ctx.save();
    const grad = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, MASK_RADIUS);
    grad.addColorStop(0,   'rgba(0,0,0,1)');
    grad.addColorStop(0.7, 'rgba(0,0,0,0.6)');
    grad.addColorStop(1,   'rgba(0,0,0,0)');


    ctx.globalCompositeOperation = 'source-over';


    const toDelete = [];
    for (const [key, startTime] of litCells) {
      const elapsed = now - startTime;
      if (elapsed > FADE_DURATION) { toDelete.push(key); continue; }

      const t = elapsed / FADE_DURATION;

      const alpha = (1 - t) * 0.35;

      const [c, r] = key.split(',').map(Number);
      const x = c * CELL;
      const y = r * CELL;


      const cx = x + CELL / 2 - mouseX;
      const cy = y + CELL / 2 - mouseY;
      const dist = Math.sqrt(cx * cx + cy * cy);
      const maskAlpha = Math.max(0, 1 - dist / MASK_RADIUS);

      ctx.fillStyle = `rgba(59,130,246,${alpha * maskAlpha})`;
      ctx.fillRect(x + 1, y + 1, CELL - 1, CELL - 1);
    }
    toDelete.forEach(k => litCells.delete(k));


    const cols = Math.ceil(W / CELL) + 1;
    const rows = Math.ceil(H / CELL) + 1;

    ctx.strokeStyle = 'rgba(148,163,184,0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let c = 0; c <= cols; c++) {
      const x = c * CELL;

      const dx = x - mouseX;
      const lineAlpha = Math.max(0, 1 - Math.abs(dx) / MASK_RADIUS);
      if (lineAlpha < 0.01) continue;
      ctx.globalAlpha = lineAlpha;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    for (let r = 0; r <= rows; r++) {
      const y = r * CELL;
      const dy = y - mouseY;
      const lineAlpha = Math.max(0, 1 - Math.abs(dy) / MASK_RADIUS);
      if (lineAlpha < 0.01) continue;
      ctx.globalAlpha = lineAlpha;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.restore();

    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
})();
