const root = '../Assets/Resources/Comparison/';
const arena = document.querySelector('#arena');
const timeLabel = document.querySelector('#time');
const seek = document.querySelector('#seek');
const motion = document.querySelector('#motion');
const pause = document.querySelector('#pause');
const ctx = arena.getContext('2d');
const loadImage = async file => {
  const image = new Image();
  image.src = root + file;
  await image.decode();
  return image;
};

let mode = 1, paused = false, elapsed = 0, lastTime;
let frames = [], stats = {averageMs: 0, p95Ms: 0, sampleCount: 0};
const total = comparisonReplay.at(-1).t;
seek.max = total;
motion.addEventListener('click', () => {
  mode = 1 - mode;
  motion.textContent = mode ? '控えめモーション' : '現行モーション';
  motion.setAttribute('aria-pressed', String(mode === 1));
});
pause.addEventListener('click', () => {
  paused = !paused;
  pause.textContent = paused ? '再生' : '一時停止';
});
document.querySelector('#reset').addEventListener('click', () => {
  elapsed = 0;
  paused = false;
  pause.textContent = '一時停止';
});
seek.addEventListener('input', () => {elapsed = Number(seek.value);});

function draw(snapshot, board, keep, bastion, arrow, atlases) {
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.drawImage(board, 0, 0, 400, 700);
  for (const actor of [...snapshot.acts].sort((a, b) => a[5] - b[5])) {
    const [, team, card, core, x, y, hp, walking, distance, attack, dx, dy, ax, ay, hit] = actor;
    ctx.save();
    ctx.translate(x, y);
    if (team && hit <= 0) ctx.filter = 'sepia(.18) saturate(1.16)';
    if (card < 0) {
      const w = core ? 90 : 61, h = core ? 73 : 58;
      ctx.drawImage(core ? keep : bastion, -w / 2, -h * (core ? .76 : .81), w, h);
    } else {
      const spec = comparisonCards[card];
      const hx = attack >= 0 ? ax : dx, hy = attack >= 0 ? ay : dy;
      const group = Math.abs(hy) < .32 ? 0 : hy > 0 ? 1 : 2;
      let frame = 0;
      if (attack >= 0) frame = 1 + spec.walkFrames + Math.min(spec.attackFrames - 1,
        Math.round(attack * (spec.attackFrames - 1) / (spec.windup + spec.recovery)));
      else if (walking) frame = 1 + Math.floor(distance * spec.walkRate / (Math.PI * 2) % 1 * spec.walkFrames);
      frame += group * spec.perDirection;
      const edge = spec.tile / spec.zoom;
      if (hx < -.095 || Math.abs(hx) <= .095 && team) ctx.scale(-1, 1);
      ctx.drawImage(atlases[mode][card], (frame % spec.columns) * spec.tile, Math.floor(frame / spec.columns) * spec.tile,
        spec.tile, spec.tile, -edge * spec.anchorX, -(1 - spec.anchorY) * edge, edge, edge);
    }
    ctx.restore();

    const width = card < 0 ? 34 : 17;
    ctx.fillStyle = '#152334';
    ctx.fillRect(x - width / 2, y + 4, width, 4);
    ctx.fillStyle = team ? '#e8695d' : '#64ddd6';
    ctx.fillRect(x - width / 2 + 1, y + 5, (width - 2) * hp, 2);
  }
  for (const shot of snapshot.shots) {
    ctx.save();
    ctx.translate(shot[0], shot[1] - 16);
    ctx.rotate(Math.atan2(shot[3], shot[2]));
    ctx.drawImage(arrow, -17, -2.5, 19, 5);
    ctx.restore();
  }
}

async function play() {
  const [board, keep, bastion, arrow] = await Promise.all(['board.png', 'keep.png', 'bastion.png', 'arrow.png'].map(loadImage));
  const atlases = await Promise.all(['Original', 'Quiet'].map(variant =>
    Promise.all(comparisonCards.map(card => loadImage(variant + '/' + card.key + '.png')))));
  let nextReport = 0, stamp = performance.now();
  function animate(now) {
    if (lastTime !== undefined && !document.hidden) {
      const interval = now - lastTime;
      if (now - stamp > 2000 && interval < 300) {
        frames.push(interval);
        if (frames.length > 240) frames.shift();
      }
      if (!paused) elapsed = Math.min(total, elapsed + interval / 1000);
    }
    lastTime = now;
    const replay = comparisonReplay[Math.min(comparisonReplay.length - 1, Math.round(elapsed * 30))];
    draw(replay, board, keep, bastion, arrow, atlases);
    if (now >= nextReport) {
      nextReport = now + 400;
      const sorted = frames.slice().sort((a, b) => a - b);
      if (sorted.length) stats = {
        averageMs: sorted.reduce((sum, value) => sum + value, 0) / sorted.length,
        p95Ms: sorted[Math.ceil(.95 * sorted.length) - 1],
        sampleCount: sorted.length,
      };
      seek.value = elapsed;
      timeLabel.textContent = elapsed.toFixed(1) + ' 秒　' +
        (sorted.length ? stats.averageMs.toFixed(1) + ' ms  p95 ' + stats.p95Ms.toFixed(1) + ' ms' : '計測中');
      window.comparisonResult = {...stats, elapsed, hits: replay.hits, variant: mode};
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
play().catch(error => { timeLabel.textContent = '比較用の画像を読み込めませんでした。'; console.error(error); });
