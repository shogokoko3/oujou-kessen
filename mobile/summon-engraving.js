(() => {
  'use strict';

  const WIDTH = 304;
  const HEIGHT = 432;
  const clamp = value => Math.max(0, Math.min(1, value));
  const masks = new Map();

  // Each route follows a raised part of the door art. Times run from contact to the doors moving.
  function mirrored(routes, delay = .024) {
    return routes.concat(routes.map(([start, end, spread, ...points]) => [
      start + delay, end + delay, spread, ...points.map(([x, y]) => [100 - x, y]),
    ]));
  }

  const layouts = {
    royal: [
      [.02, .45, 6.4, [50, 53.5], [50, 31], [50, 14], [50, 7]],
      [.11, .66, 5.3, [50, 53.5], [50, 71], [50, 90], [50, 98]],
      ...mirrored([
        [.045, .56, 6.9, [50, 53.5], [42, 52], [36, 48], [33, 43], [35, 38], [39, 34], [34, 29], [37, 26]],
        [.26, .77, 6.5, [34, 38], [27, 35], [21, 31], [16, 25], [13, 19]],
        [.29, .75, 5.5, [34, 39], [24, 39], [18, 34], [12, 30]],
        [.36, .81, 5.3, [32, 42], [24, 44], [20, 48], [13, 50], [11, 46]],
        [.17, .80, 7.1, [43, 53], [35, 52], [27, 56], [20, 61], [23, 65], [33, 69], [38, 75], [35, 81]],
        [.39, .89, 6.1, [31, 67], [25, 66], [19, 70], [21, 74], [25, 79], [20, 84], [16, 91]],
        [.44, .93, 4.8, [49, 9], [37, 10], [23, 13], [12, 18], [6, 21], [5, 42], [5, 72], [5, 94]],
      ]),
    ],
    frost: [
      ...mirrored([
        [.025, .60, 4.3, [50, 57], [49, 46], [49, 35], [49, 24], [49, 16]],
        [.075, .66, 4.5, [50, 57], [49, 67], [49, 75], [48, 85], [47, 92]],
        [.055, .63, 6.4, [50, 57], [41, 53], [34, 49], [24, 45], [15, 42], [5, 38]],
        [.075, .72, 6.6, [50, 57], [41, 61], [33, 65], [24, 68], [14, 72], [5, 75]],
        [.29, .78, 4.8, [37, 51], [32, 47], [29, 42], [27, 37], [28, 33]],
        [.37, .80, 4.4, [25, 46], [19, 43], [17, 40], [16, 35]],
        [.39, .89, 4.2, [26, 46], [20, 47], [15, 49], [12, 52]],
        [.33, .79, 5.1, [48, 41], [42, 38], [36, 34], [34, 30]],
        [.40, .85, 4.1, [48, 30], [43, 27], [39, 23]],
        [.33, .81, 4.6, [34, 64], [30, 68], [27, 74], [26, 78]],
        [.42, .87, 4.2, [25, 67], [20, 66], [15, 63], [13, 60]],
        [.43, .91, 4.7, [48, 73], [43, 77], [38, 81], [33, 83]],
        [.51, .95, 4.9, [7, 39], [12, 29], [21, 20], [11, 14], [5, 12]],
      ], 0),
    ],
    ember: [
      [.025, .48, 8.3, [73.5, 42.2], [76, 35], [80, 30], [81, 24], [76, 18], [69, 16], [60, 17]],
      [.22, .66, 6.3, [74, 17], [81, 14], [89, 12], [94, 7]],
      [.11, .71, 7.7, [73.5, 42.2], [64, 36], [55, 34], [44, 29], [36, 26], [37, 19], [46, 12], [56, 7], [59, 4]],
      [.33, .84, 6.8, [57, 6], [45, 4], [32, 5], [20, 9], [9, 14], [5, 22]],
      [.32, .79, 7.4, [40, 22], [32, 27], [25, 33], [17, 39], [10, 47], [8, 57]],
      [.39, .87, 6.8, [50, 31], [41, 33], [34, 37], [22, 39], [12, 45], [9, 53]],
      [.14, .70, 9.1, [73.5, 42.2], [63, 38], [53, 39], [44, 41], [32, 47], [24, 53], [18, 60], [17, 66]],
      [.25, .74, 6.8, [62, 42], [57, 46], [57, 51], [62, 54], [66, 57], [69, 60]],
      [.33, .83, 7.1, [65, 49], [76, 50], [85, 48], [88, 52], [86, 58], [83, 62]],
      [.36, .88, 8.2, [18, 61], [18, 68], [23, 73], [32, 76], [43, 76], [55, 73], [67, 71]],
      [.58, .96, 7.1, [65, 71], [76, 72], [81, 77], [79, 83], [74, 87], [64, 89], [53, 87], [44, 86], [36, 89]],
    ],
  };

  function compileRoute([start, end, spread, ...anchors]) {
    const points = [];
    let distance = 0;
    let lastX = anchors[0][0] * WIDTH / 100;
    let lastY = anchors[0][1] * HEIGHT / 100;
    points.push([lastX, lastY, distance]);
    const curve = (a, b, c, d, t) => b + .5 * t * ((c - a) + t * ((2 * a - 5 * b + 4 * c - d) + t * (3 * b - a - 3 * c + d)));
    for (let i = 0; i < anchors.length - 1; i++) {
      const a = anchors[Math.max(0, i - 1)];
      const b = anchors[i];
      const c = anchors[i + 1];
      const d = anchors[Math.min(anchors.length - 1, i + 2)];
      for (let step = 1; step <= 6; step++) {
        const t = step / 6;
        const x = curve(a[0], b[0], c[0], d[0], t) * WIDTH / 100;
        const y = curve(a[1], b[1], c[1], d[1], t) * HEIGHT / 100;
        distance += Math.hypot(x - lastX, y - lastY);
        points.push([x, y, distance]);
        lastX = x;
        lastY = y;
      }
    }
    return { start, end, spread: spread * WIDTH / 100, points, distance };
  }

  function stroke(ctx, route, from, to, width, color, alpha) {
    if (to <= from || alpha <= 0) return;
    const start = route.distance * from;
    const end = route.distance * to;
    let started = false;
    ctx.beginPath();
    for (let i = 1; i < route.points.length; i++) {
      const [ax, ay, ad] = route.points[i - 1];
      const [bx, by, bd] = route.points[i];
      if (bd < start) continue;
      if (ad >= end) break;
      if (!started) {
        const first = clamp((start - ad) / (bd - ad));
        ctx.moveTo(ax + (bx - ax) * first, ay + (by - ay) * first);
        started = true;
      }
      const last = clamp((end - ad) / (bd - ad));
      ctx.lineTo(ax + (bx - ax) * last, ay + (by - ay) * last);
    }
    ctx.strokeStyle = `rgba(${color},${clamp(alpha)})`;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function surface() {
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    return canvas;
  }

  function reliefMask(art) {
    const mask = surface();
    const ctx = mask.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(art, 0, 0, WIDTH, HEIGHT);
    const pixels = ctx.getImageData(0, 0, WIDTH, HEIGHT);
    const { data } = pixels;
    const luminance = new Float32Array(WIDTH * HEIGHT);
    for (let i = 0; i < luminance.length; i++) {
      const p = i * 4;
      luminance[i] = data[p] * .26 + data[p + 1] * .61 + data[p + 2] * .13;
    }
    for (let y = 0; y < HEIGHT; y++) {
      for (let x = 0; x < WIDTH; x++) {
        const i = y * WIDTH + x;
        const neighborhood = (luminance[y * WIDTH + Math.max(0, x - 3)] + luminance[y * WIDTH + Math.min(WIDTH - 1, x + 3)]
          + luminance[Math.max(0, y - 3) * WIDTH + x] + luminance[Math.min(HEIGHT - 1, y + 3) * WIDTH + x]) / 4;
        const raised = clamp((luminance[i] - neighborhood - 1) / 23);
        const metal = clamp((luminance[i] - 32) / 112);
        const p = i * 4;
        data[p] = data[p + 1] = data[p + 2] = 255;
        data[p + 3] *= clamp(metal * .40 + raised * .81);
      }
    }
    ctx.putImageData(pixels, 0, 0);
    return mask;
  }

  window.createGateEngraving = function createGateEngraving(gate) {
    const royal = Array.from(gate.querySelectorAll('.revealGateWing canvas'));
    const alternate = Array.from(gate.querySelectorAll('.revealVariantGate canvas'));
    const textures = new Map();
    const traced = surface();
    const composed = surface();
    const light = traced.getContext('2d');
    const finish = composed.getContext('2d');
    let active = null;
    let lit = false;

    function clear() {
      if (!lit) return;
      for (const panel of active.panels) panel.ctx.clearRect(0, 0, panel.width, HEIGHT);
      lit = false;
    }

    function prepare(theme, url) {
      clear();
      const canvases = theme === 'royal' ? royal : theme === 'frost' ? alternate : alternate.slice(0, 1);
      const sliceWidth = WIDTH / canvases.length;
      const panels = canvases.map((canvas, index) => {
        canvas.width = sliceWidth;
        canvas.height = HEIGHT;
        return { ctx: canvas.getContext('2d'), left: sliceWidth * index, width: sliceWidth };
      });
      if (!textures.has(theme)) textures.set(theme, layouts[theme].map(compileRoute));
      active = { panels, routes: textures.get(theme), url };
      if (!masks.has(url)) {
        masks.set(url, null);
        const art = new Image();
        art.src = url;
        art.decode().then(() => masks.set(url, reliefMask(art))).catch(() => masks.delete(url));
      }
    }

    function paint(progress, fade, tone) {
      const stencil = active && masks.get(active.url);
      if (!stencil || fade <= 0) { clear(); return; }
      light.clearRect(0, 0, WIDTH, HEIGHT);
      light.lineCap = light.lineJoin = 'round';
      light.globalCompositeOperation = 'lighter';
      for (const route of active.routes) {
        const age = (progress - route.start) / (route.end - route.start);
        const reach = clamp(age) ** .88;
        const spark = clamp(age * 8) * (1 - clamp((age - .85) / .30));
        stroke(light, route, 0, reach, route.spread * 1.58, tone.beam, fade * .28);
        stroke(light, route, 0, reach, route.spread, tone.sheen, fade * .75);
        stroke(light, route, Math.max(0, reach - .22), reach, route.spread * .64, tone.core, fade * spark * .73);
      }
      // Keep the light on the original relief, including the bevels and engraved detail.
      light.globalCompositeOperation = 'destination-in';
      light.drawImage(stencil, 0, 0);
      finish.clearRect(0, 0, WIDTH, HEIGHT);
      finish.save();
      finish.globalAlpha = .54;
      finish.filter = 'blur(4px)';
      finish.drawImage(traced, 0, 0);
      finish.restore();
      finish.globalCompositeOperation = 'lighter';
      finish.drawImage(traced, 0, 0);
      finish.globalCompositeOperation = 'source-over';
      for (const panel of active.panels) {
        panel.ctx.clearRect(0, 0, panel.width, HEIGHT);
        panel.ctx.drawImage(composed, panel.left, 0, panel.width, HEIGHT, 0, 0, panel.width, HEIGHT);
      }
      lit = true;
    }

    return { clear, paint, prepare };
  };
})();
