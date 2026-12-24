(() => {
  const strands = [
    // A close curl climbs the left side of the astrolabe.
    { points: [.46, .591, .165, .591, .167, .282, .365, .239], duration: 3.38, phase: .49, size: 1.05, density: 1 },
    // The far side carries a wider plume, with a bend above the rim.
    { points: [.547, .574, .822, .609, .866, .325, .69, .255], duration: 3.76, phase: 1.91, size: 1.11, density: .85 },
    { points: [.522, .535, .614, .436, .433, .377, .533, .227], duration: 2.68, phase: 1.16, size: .82, density: .69 },
    { points: [.518, .606, .606, .777, .773, .702, .818, .529], duration: 3.96, phase: 2.52, size: .91, density: .67 },
  ];
  const clamp = x => Math.min(1, Math.max(0, x));
  const smooth = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;
  const segmentCount = 40;
  const lightCycle = 3.4;
  const pullTime = .29;
  const sparks = Array.from({ length: 16 }, (_, i) => ({
    angle: i * (Math.PI / 8) + .19 * Math.sin(i * 3),
    bend: (i % 3 === 0 ? -.65 : .45) + .23 * Math.cos(i),
    range: .66 + (i % 5) * .077,
    launch: (i % 6) * .079 + Math.floor(i / 6) * .075,
    travel: 1.01 + ((i * 7) % 11) * .045,
    size: 1.68 + (i % 4) * .28,
  }));

  function startTitleMist(canvas, glow, motion) {
    const context = canvas.getContext('2d');
    if (!context) return;
    const { width, height } = canvas;
    const image = context.createImageData(width, height);
    const density = new Float32Array(width * height);
    const incoming = new Float32Array(width * height);
    const grain = new Float32Array(32 * 32 * 8);
    const light = new Float32Array(width * height);
    let seed = 239218;
    for (let i = 0; i < grain.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      grain[i] = seed / 4294967296;
    }
    for (let y = 0, i = 0; y < height; y++) {
      for (let x = 0; x < width; x++, i++) {
        const dx = x / width - .5;
        const dy = y / height - .57;
        light[i] = 1 / (1 + 18 * (dx * dx + dy * dy));
      }
    }

    const currents = strands.map(strand => {
      const [x0, y0, x1, y1, x2, y2, x3, y3] = strand.points;
      const route = Array.from({ length: segmentCount }, (_, i) => {
        const t = (i + .5) / segmentCount;
        const s = 1 - t;
        return {
          t,
          x: (x0 * s * s * s + 3 * x1 * s * s * t + 3 * x2 * s * t * t + x3 * t * t * t) * width,
          y: (y0 * s * s * s + 3 * y1 * s * s * t + 3 * y2 * s * t * t + y3 * t * t * t) * height,
        };
      });
      return { route, ...strand };
    });

    function noise(x, y, z) {
      const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
      const sx = smooth(x - ix), sy = smooth(y - iy), sz = smooth(z - iz);
      const bx = ix & 31, nx = (ix + 1) & 31;
      const row = (iy & 31) * 32, nextRow = ((iy + 1) & 31) * 32;
      const layer = (iz & 7) * 1024, nextLayer = ((iz + 1) & 7) * 1024;
      const near = mix(
        mix(grain[layer + row + bx], grain[layer + row + nx], sx),
        mix(grain[layer + nextRow + bx], grain[layer + nextRow + nx], sx), sy);
      const far = mix(
        mix(grain[nextLayer + row + bx], grain[nextLayer + row + nx], sx),
        mix(grain[nextLayer + nextRow + bx], grain[nextLayer + nextRow + nx], sx), sy);
      return mix(near, far, sz);
    }

    function addDensity(field, cx, cy, radius, weight) {
      const top = Math.max(0, Math.floor(cy - radius));
      const bottom = Math.min(height - 1, Math.ceil(cy + radius));
      const left = Math.max(0, Math.floor(cx - radius));
      const right = Math.min(width - 1, Math.ceil(cx + radius));
      const inverseSquare = 1 / (radius * radius);
      for (let y = top; y <= bottom; y++) {
        const dy = (y - cy) ** 2;
        for (let x = left; x <= right; x++) {
          const falloff = 1 - ((x - cx) ** 2 + dy) * inverseSquare;
          if (falloff > 0) field[y * width + x] += weight * falloff * falloff;
        }
      }
    }

    function fillCurrents(time) {
      for (const current of currents) {
        const elapsed = (time + current.phase) / current.duration;
        const pulse = (elapsed % 1) * 1.69;
        const breath = Math.floor(elapsed) + current.phase;
        for (const { t, x, y } of current.route) {
          const release = smooth(clamp((pulse - t) / .14));
          const trailing = smooth(clamp((t + .66 - pulse) / .32));
          if (!release || !trailing) continue;
          const finish = smooth(clamp((1 - t) / .21));
          const weight = release * trailing * finish * current.density;
          const growth = (2.6 + t * (10.2 + 2.3 * Math.sin(breath * 2.8))) * current.size;
          const curl = t * (4.5 + 2 * t);
          const edgeX = x + curl * Math.sin(7.9 * t - 2.25 * pulse + breath * 1.3);
          const edgeY = y + curl * Math.cos(9.7 * t - 2.5 * pulse + breath * 1.7);
          // Each part diffuses as it travels. Overlapping volumes produce a soft, broken edge.
          addDensity(density, edgeX, edgeY, growth, weight * .73);
          addDensity(density, edgeX + growth * .68 * Math.sin(breath + t * 11),
            edgeY - growth * .44, growth * 1.42, weight * t * .46);
        }
      }
    }

    function addSpark(spark, progress, size, brightness) {
      // The sparks accelerate on a slight curve toward the same point as the sapphire.
      const distance = spark.range * (1 - .24 * progress - .76 * progress * progress);
      const angle = spark.angle + spark.bend * smooth(progress);
      const x = width * (.5 + .445 * distance * Math.cos(angle));
      const y = height * (.57 + .417 * distance * Math.sin(angle));
      addDensity(incoming, x, y, size * 2.25, brightness * .23);
      addDensity(incoming, x, y, Math.max(1.1, size), brightness);
    }

    function fillIncoming(time, pull) {
      const phase = time % lightCycle;
      let charge = 0;
      for (const spark of sparks) {
        let progress = (phase - spark.launch) / spark.travel;
        if (pull !== null) {
          const origin = progress >= 1 ? 0 : clamp(progress);
          const gathered = clamp((pull - spark.launch * .087) / (pullTime - .06));
          progress = mix(origin, 1, gathered * gathered);
        }
        if (pull === null) {
          const since = (phase - spark.launch - spark.travel + lightCycle) % lightCycle;
          charge += smooth(clamp(since / .09)) * Math.exp(-since / .62) * .116;
        } else if (progress >= 1) {
          charge += .116;
        }
        if (progress <= 0 || progress >= 1) continue;
        const light = smooth(clamp(progress / .19)) * (.79 + .47 * progress);
        addSpark(spark, progress, spark.size * (1 - .32 * progress), light);
        if (progress > .06) addSpark(spark, progress - .06, spark.size * .76, light * .38);
        if (progress > .124) addSpark(spark, progress - .124, spark.size * .69, light * .16);
        charge += smooth(clamp((progress - .79) / .21)) * .038;
      }
      return clamp(charge);
    }

    function render(time, pull = null, stationary = false) {
      density.fill(0);
      incoming.fill(0);
      fillCurrents(time);
      const charge = stationary ? .32 : fillIncoming(time - (pull ?? 0), pull);
      glow.style.setProperty('--gem-intensity', (.24 + .76 * charge).toFixed(3));
      glow.style.setProperty('--gem-scale', (.87 + .39 * charge).toFixed(3));
      const mistLevel = pull === null ? 1 : 1 - .43 * clamp(pull / pullTime);
      const pixels = image.data;
      for (let y = 0, i = 0; y < height; y++) {
        for (let x = 0; x < width; x++, i++) {
          const d = density[i], spark = incoming[i], p = i * 4;
          if (d < .002 && spark < .002) {
            pixels[p + 3] = 0;
            continue;
          }
          let gaps = 0;
          if (d >= .002) {
            const u = x / width, v = y / height;
            const billow = noise(u * 14.4 + 4.3, v * 15.3 + 1.2, time * .78 + .51);
            const fibers = noise(u * 29.3 + 2.6, v * 28.1 + billow * 1.8, time * 1.12 + 2);
            gaps = smooth(clamp((billow * .66 + fibers * .34 - .22) / .55));
          }
          const warmEdge = light[i] * .71 + gaps * .26;
          const hazeAlpha = .98 * (d / (.85 + d)) * (.27 + .73 * gaps) * mistLevel;
          const sparkAlpha = 1 - Math.exp(-spark * 1.9);
          const alpha = sparkAlpha + hazeAlpha * (1 - sparkAlpha);
          const shine = sparkAlpha / alpha;
          pixels[p] = mix(150 + 92 * warmEdge, 234, shine);
          pixels[p + 1] = mix(181 + 67 * warmEdge, 249, shine);
          pixels[p + 2] = mix(224 + 31 * warmEdge, 255, shine);
          pixels[p + 3] = 255 * alpha;
        }
      }
      context.putImageData(image, 0, 0);
    }

    let frame, start, pullAt, last = -Infinity;
    function update(now) {
      if (start === undefined) start = now;
      if (now - last >= (pullAt === undefined ? 27 : 15)) {
        const time = .52 + (now - start) / 1000;
        const pull = pullAt === undefined ? null : Math.max(0, (now - pullAt) / 1000);
        render(time, pull);
        last = now;
      }
      frame = requestAnimationFrame(update);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      render(.52, null, motion.matches);
      if (!motion.matches) {
        start = undefined;
        last = -Infinity;
        frame = requestAnimationFrame(update);
      }
    }
    refresh();
    motion.addEventListener('change', refresh);
    return {
      gather() {
        if (motion.matches) return;
        pullAt = performance.now();
        return new Promise(resolve => setTimeout(resolve, pullTime * 1000));
      },
      stop() {
        cancelAnimationFrame(frame);
        motion.removeEventListener('change', refresh);
      },
    };
  }
  window.startTitleMist = startTitleMist;
})();
