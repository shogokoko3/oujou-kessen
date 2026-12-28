(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const BRASS = '244,183,105';
  const PALETTES = { BR: '239,167,107', SR: '157,225,251', GR: '255,214,128', LE: '223,174,255' };
  const sparks = Array.from({ length: 64 }, (_, index) => ({
    angle: ((index * .61803398875) % 1) * TAU,
    spread: (index * .41421356237) % 1,
    size: 1 + (index % 5) * .34,
  }));
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => 1 - (1 - clamp(value)) ** 2;
  const envelope = value => Math.sin(Math.PI * clamp(value));
  const paint = (color, alpha) => `rgba(${color},${clamp(alpha)})`;

  function glow(ctx, x, y, radius, color, alpha) {
    if (alpha <= 0 || radius <= 0) return;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, paint(color, alpha));
    gradient.addColorStop(.32, paint(color, alpha * .41));
    gradient.addColorStop(1, paint(color, 0));
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function line(ctx, x, y, endX, endY, width, color, alpha) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    ctx.lineWidth = width;
    ctx.strokeStyle = paint(color, alpha);
    ctx.stroke();
  }

  function ring(ctx, x, y, radius, flatness, color, alpha, offset = 0) {
    if (radius <= 0 || alpha <= 0) return;
    ctx.beginPath();
    ctx.ellipse(x, y, radius, radius * flatness, offset, 0, TAU);
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = paint(color, alpha);
    ctx.stroke();
  }

  const SILVER = '180,217,222';
  const HOT = '255,240,203';
  const WHITE_GOLD = '255,249,226';
  const LAUNCH_LIFT = 43;
  const VAULT_EMBER = '204,73,39';
  const GATE_TONES = {
    royal: { beam: BRASS, sheen: HOT, core: WHITE_GOLD, fog: [37,26,47,102,70,120], curl: 0 },
    frost: { beam: '111,159,200', sheen: '186,220,242', core: '243,251,255', fog: [34,49,68,109,120,134], curl: -.96 },
    ember: { beam: '196,53,34', sheen: '250,131,81', core: '255,220,179', fog: [43,25,21,104,62,49], curl: .60 },
  };
  const ash = sparks.slice(0, 21);

  function reflection(ctx, x, y, width, length, strength, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width, length);
    glow(ctx, 0, 0, 1, color, strength);
    ctx.restore();
  }

  function gather(ctx, t, source, button, viewportWidth, { beam, sheen, core }) {
    const charge = transition(.02, .69, t);
    const lift = transition(.77, 1, t);
    const release = transition(.90, 1, t);
    const x = source.x;
    const y = source.y - 21 * lift - (LAUNCH_LIFT - 21) * release;
    const radius = button.width * .67;
    const compression = transition(.83, 1, t);
    const breath = envelope((t - .48) / .34);
    const halo = charge * (1 + .46 * breath - compression * .67);
    const tremor = Math.sin(t * 36) * .04 * charge * (1 - compression);
    // The pressed button catches the same warm light that is condensing above it.
    reflection(ctx, x, source.y, button.width * .77, button.height * .94,
      (.10 + charge * .52) * (1 - .52 * lift), beam);
    reflection(ctx, x, source.y - button.height * .40, button.width * .47,
      3.8 + charge * 4.2, charge * .51 * (1 - lift * .78), sheen);
    // Three longer currents establish a visible direction before the smaller embers arrive.
    for (let lane = 0; lane < 3; lane++) {
      const progress = (t - .12 - lane * .095) / (.55 - lane * .025);
      if (progress <= 0 || progress >= 1) continue;
      const edgeX = [Math.max(14, x - 146), Math.min(viewportWidth - 12, x + 110), x - 15][lane];
      const edgeY = y - (lane === 2 ? 153 : 88);
      const point = amount => {
        const p = clamp(amount) ** 1.42;
        const bend = Math.sin(Math.PI * p);
        return { x: edgeX + (x - edgeX) * p + (lane === 1 ? 13 : -13) * bend,
          y: edgeY + (y - edgeY) * p + (lane === 2 ? -8 : 25) * bend };
      };
      const visible = envelope(progress) * (.69 + lane * .10);
      for (let trail = 11; trail >= 0; trail--) {
        const weight = (1 - trail / 12) * visible;
        const a = point(progress - (trail + 1) * .025), b = point(progress - trail * .025);
        line(ctx, a.x, a.y, b.x, b.y, .45 + 4 * weight, beam, weight * .50);
        line(ctx, a.x, a.y, b.x, b.y, .35 + 1.12 * weight, core, weight * .85);
      }
      const head = point(progress);
      glow(ctx, head.x, head.y, 10, sheen, visible * .67);
    }
    for (const [index, spark] of sparks.slice(0, 25).entries()) {
      const progress = (t - .045 - spark.spread * .31) / (.34 + .18 * (index % 4) / 3);
      if (progress <= 0 || progress >= 1) continue;
      const distance = radius * (.43 + spark.spread * 1.18);
      const originAngle = Math.PI * (1.04 + (index % 9) / 8 * .91);
      const strength = envelope(progress) * (.43 + spark.spread * .53);
      const path = p => {
        const pull = 1 - p ** 1.38;
        const angle = originAngle + (1 - pull) * (index % 2 ? .67 : -.53);
        return { x: x + Math.cos(angle) * distance * pull,
          y: y + Math.sin(angle) * distance * pull * (.69 + spark.spread * .25) };
      };
      for (let j = 5; j >= 0; j--) {
        const at = clamp(progress - j * .039);
        const next = clamp(at + .039);
        const a = path(at), b = path(next);
        line(ctx, a.x, a.y, b.x, b.y, (1 - j * .13) * spark.size,
          j === 0 ? core : beam, strength * (1 - j * .17));
        if (j === 0) glow(ctx, b.x, b.y, 2 + spark.size * 1.9, sheen, strength * .72);
      }
    }
    // The outer halo collapses first, leaving a small, intense moving core.
    const draw = transition(.51, .89, t);
    if (draw > 0 && draw < 1) {
      for (let i = 0; i < 26; i++) {
        const s = sparks[i], a = s.angle + 2.35 * draw;
        const distance = (.27 + s.spread * .52) * radius * (1 - draw);
        const px = x + Math.cos(a) * distance, py = y + Math.sin(a) * distance * .42;
        glow(ctx, px, py, s.size * 4, sheen, envelope(draw));
      }
    }
    const coreSize = 5.3 + charge * 12 + breath * 4 - compression * 9;
    reflection(ctx, x, y, radius * .57, 2.1, envelope((t - .76) / .19) * .74, core);
    reflection(ctx, x, y + release * 18, 5.4 + release * 3.1, 5 + release * 29, release * .90, sheen);
    glow(ctx, x, y, 16 + halo * 51, beam, .14 + halo * .61);
    glow(ctx, x, y, coreSize * 1.9, sheen, charge * (.67 + tremor));
    glow(ctx, x, y, coreSize, core, .36 + charge * .60);
  }

  function stream(ctx, t, source, target, floor, { beam, sheen, core, curl }) {
    const path = progress => {
      const step = clamp(progress);
      const p = .18 * step + .82 * step ** 1.48;
      const bend = Math.sin(Math.PI * p);
      return {
        x: source.x + (target.x - source.x) * p - (source.x - target.x) * bend * .42
          + bend * Math.sin(p * Math.PI * 1.6) * curl * 38,
        y: source.y + (target.y - source.y) * p + bend * (source.y - target.y) * .18,
      };
    };
    const head = path(t);
    const releaseEcho = 1 - transition(0, .18, t);
    reflection(ctx, source.x, source.y + 18, 9, 32, releaseEcho * .58, sheen);
    // The light appears on the stone before the shard reaches the lock.
    const step = ease((t - .12) / .67);
    const reflectionY = floor.y + (source.y - floor.y) * (1 - step) * .68;
    reflection(ctx, head.x, reflectionY, 17 + 22 * step, 36, envelope(t) * .37, beam);
    for (let segment = 26; segment > 0; segment--) {
      const weight = (1 - segment / 27) * clamp(t * 12);
      const a = path(t - segment * .012);
      const b = path(t - (segment - 1) * .012);
      line(ctx, a.x, a.y, b.x, b.y, 3.5 * weight + .4, beam, weight * .54);
      line(ctx, a.x, a.y, b.x, b.y, Math.max(.5, weight * 1.28), sheen, weight * .75);
    }
    // Threads of the light collected at the button wind into the core
    // in flight. Their radius collapses just before contact with the gate.
    const capture = ease((t - .84) / .16);
    const force = 1 - capture * .78;
    for (let j = 0; j < 28; j++) {
      const u = j / 28, age = t - u * .38;
      if (age < 0) break;
      const q = path(age), strength = (1 - u) ** 1.6;
      const phase = 8 * t - 10 * u;
      const radius = Math.sin(u * Math.PI) * (12 + curl * 3) * force;
      glow(ctx, q.x, q.y, 26 * strength + 2, beam, .17 * strength);
      for (const side of [-1, 1]) {
        const x = q.x + side * Math.cos(phase) * radius;
        const y = q.y + side * Math.sin(phase) * radius * .4;
        glow(ctx, x, y, 4 * strength + 1, sheen, strength * .84);
        if (j % 3 === 1) {
          const spark = sparks[j];
          glow(ctx, x + side * spark.spread * radius * 1.8, y + u * 9,
            spark.size * 2, core, strength);
        }
      }
    }
    const pulse = envelope((t - .64) / .36);
    glow(ctx, head.x, head.y, 42 - 23 * capture, beam, .79 + .17 * capture);
    glow(ctx, head.x, head.y, 15 - 8 * capture, core, .96);
    reflection(ctx, head.x, head.y, 27 + 21 * pulse, 2.4, .66 * pulse, core);
  }

  function transition(start, end, time) {
    const t = clamp((time - start) / (end - start));
    return t * t * (3 - 2 * t);
  }

  function doorAngle(time, delay, rest) {
    const t = time - delay;
    // A hairline gap holds as pressure builds. Both hinges remain monotone.
    const unseat = 6.4 * transition(.01, .226, t);
    const swing = (rest - 6.4) * transition(.312, .925, t);
    return unseat + swing;
  }

  function gateMotion(gate, elapsed, strikeTime, openingTime) {
    const strike = elapsed / strikeTime;
    const opening = (elapsed - strikeTime) / openingTime;
    const pivot = 52 * transition(.62, .95, strike);
    const left = doorAngle(opening, 0, 84);
    const right = doorAngle(opening, .022, 82);
    const contact = (1 - transition(0, .17, strike)) * .76;
    const pulse = transition(.14, .82, strike) * (1 - transition(.05, .38, opening));
    const sillHit = envelope((opening - .29) / .20) * 1.9;
    const stopHit = envelope((opening - .83) / .13) * 1.28;
    const vaultHeat = transition(.14, .46, opening) * (1 - transition(.75, 1, opening) * .33);
    const warmSeam = transition(.77, 1.06, strike) * (1 - transition(.34, .77, opening));
    gate.style.cssText = [
      '--left-angle:' + left.toFixed(3) + 'deg',
      '--right-angle:' + (-right).toFixed(3) + 'deg',
      '--rotor:' + pivot.toFixed(2) + 'deg',
      '--socket-depth:' + (1 - .27 * transition(.82, .99, strike)).toFixed(3),
      '--socket-opacity:' + (1 - transition(.88, 1.01, strike)).toFixed(3),
      '--socket-light:' + (contact + pulse * .55).toFixed(3),
      '--metal-l:' + (pulse * .19 + contact * .28).toFixed(3),
      '--metal-r:' + (pulse * .16 + contact * .24).toFixed(3),
      '--shade-l:' + (1 - .22 * left / 84).toFixed(3),
      '--shade-r:' + (1 - .28 * right / 82).toFixed(3),
      '--sill-load:' + (sillHit + stopHit).toFixed(2) + 'px',
      '--leak-gold:' + (.77 * warmSeam).toFixed(3),
      '--leak-blue:' + (.4 * transition(.29, .67, opening) * (1 - transition(.72, .94, opening))).toFixed(3),
      '--gold-edge:' + (.64 * warmSeam * transition(2, 15, Math.max(left, right))).toFixed(3),
      '--vault-heat:' + (vaultHeat * .63).toFixed(3),
    ].join(';');
    return { strike, opening, left, right, contact, pulse, warmSeam };
  }

  function variantGateMotion(gate, elapsed, strikeTime, openingTime, width, theme) {
    const strike = elapsed / strikeTime;
    const opening = (elapsed - strikeTime) / openingTime;
    const awake = transition(.06, .51, strike) * (1 - transition(.40, .93, opening) * .68);
    gate.style.setProperty('--variant-light', (1 + awake * .13).toFixed(3));
    if (theme === 'frost') {
      const slide = .069 * transition(.025, .21, opening) + .931 * transition(.306, .90, opening);
      gate.style.setProperty('--frost-slide', `${(slide * 101).toFixed(2)}%`);
      return { strike, opening, gap: width * slide, lift: 0 };
    }
    // A heavy portcullis first bears the hoist's weight, then clears the lintel.
    const lift = .054 * transition(.02, .22, opening) + .946 * transition(.32, .95, opening);
    gate.style.setProperty('--ember-lift', `${(-lift * 101).toFixed(2)}%`);
    return { strike, opening, gap: width * lift, lift };
  }

  function variantGateLight(ctx, motion, target, floor, geometry, theme, tone) {
    const { strike, opening, gap, lift } = motion;
    const { width, height } = geometry;
    const { beam, sheen, core } = tone;
    const frost = theme === 'frost';
    const contact = 1 - transition(0, .18, strike);
    const unlock = transition(.06, .29, strike) * (1 - transition(.56, .97, strike));
    glow(ctx, target.x, target.y, width * .16, beam, contact * .56 + unlock * .28);
    glow(ctx, target.x, target.y, 7, core, contact * .97 + unlock * .31);
    reflection(ctx, floor.x, floor.y + 14, width * .43, height * .083, unlock * .28, beam);
    const awaken = transition(0, .19, opening) * (1 - transition(.72, 1, opening) * .65);
    if (frost) {
      const crack = transition(.08, .41, strike) * (1 - transition(.30, .52, opening));
      reflection(ctx, target.x, target.y + height * .026, 3 + gap * .07, height * .30, crack * .33, sheen);
      reflection(ctx, floor.x, floor.y + 8, 15 + gap * .62, height * .10, awaken * .42, beam);
    } else {
      const rimY = floor.y - height * lift;
      reflection(ctx, floor.x, rimY, width * .38, 5 + lift * 8, awaken * .39, sheen);
      reflection(ctx, floor.x, floor.y + height * .035, width * .55, 15 + lift * 35, awaken * .54, beam);
    }
    for (const shard of ash) {
      const age = (opening - .17 - shard.spread * .21) / (frost ? .52 : .72);
      if (age <= 0 || age >= 1) continue;
      const direction = Math.cos(shard.angle);
      const x = floor.x + direction * width * (.09 + age * .47) + Math.sin(age * 9 + shard.angle) * 5;
      const y = frost ? target.y - height * .14 * shard.spread + age ** 1.6 * height * .50
        : floor.y - age ** .70 * height * (.27 + shard.spread * .51);
      const alpha = envelope(age) * (.25 + shard.spread * .59);
      const tail = shard.size * (frost ? 2.3 : 3.7);
      line(ctx, x, y, x - direction * tail * .54, y + tail * (frost ? -1 : 1), shard.size * .62, sheen, alpha);
      glow(ctx, x, y, shard.size * 2.5, beam, alpha * .53);
    }
  }

  // Light from the carved panels collapses into the socket before the
  // leaves separate. Only the exposed seal colours the light beyond it.
  function threshold(ctx, strike, opening, target, floor, geometry, tone, theme, rank) {
    if (strike < .42 || opening > .77) return;
    const {width:w, height:h} = geometry;
    const focus = transition(.44, .96, strike) * (1 - transition(.09, .38, opening));
    const inhaling = transition(.53, 1.03, strike);
    const release = transition(.19, .35, opening) * (1 - transition(.38, .74, opening));
    const ember = theme === 'ember';
    const center = target.x, y = target.y;
    const tint = PALETTES[rank];
    const r = w * (.16 - .117 * inhaling);
    glow(ctx, center, y, r * 1.8, tone.beam, .49 * focus);
    glow(ctx, center, y, r * .64, tone.core, .97 * focus);
    reflection(ctx, center, y, w * .21, 3, focus ** 3 * .57, tone.sheen);
    // Both sides feed the same point. The last motes hang there for a beat.
    for (let i = 0; i < 32; i++) {
      const s = sparks[i];
      const age = (strike - .42 - s.spread * .28) / .39;
      if (age <= 0 || age >= 1) continue;
      const p = 1 - age ** 2;
      const a = s.angle + Math.sin(age * Math.PI) * .49;
      const x = center + Math.cos(a) * w * .42 * p;
      const z = y + Math.sin(a) * h * .36 * p;
      const shine = envelope(age) * .92;
      glow(ctx, x, z, 3.9 * s.size, tone.beam, shine * .83);
      glow(ctx, x, z, 1.6 * s.size, tone.core, shine);
    }
    if (release <= 0) return;
    const seamY = ember ? floor.y - .08 * h : y;
    const span = w * (.028 + .34 * transition(.29, .68, opening));
    glow(ctx, center, seamY, span * 1.6, tint, .76 * release);
    reflection(ctx, center, seamY, ember ? .43 * w : span, ember ? span : .36 * h, release * .64, tone.sheen);
    reflection(ctx, center, floor.y + h * .07, span * 2.7, h * .064, release * .8, tint);
  }

  function strikeFlash(ctx, strike, target, floor, width) {
    const t = strike / .31;
    if (t >= 1) return;
    const flash = (1 - clamp(t)) ** 2;
    const spread = ease(t);
    const { x, y } = target;
    reflection(ctx, x, y, width * (.30 + spread * .18), width * .19, flash * .61, BRASS);
    reflection(ctx, x, y, 11 + width * .12, 8 + width * .025, flash * .91, WHITE_GOLD);
    const ripple = envelope(t) * (1 - spread * .68);
    ring(ctx, x, y, 12 + width * .27 * spread, .66, HOT, ripple * .48);
    reflection(ctx, floor.x, floor.y, width * (.19 + spread * .14), 13 + width * .017, flash * .39, BRASS);
    for (const spark of sparks.slice(0, 17)) {
      const speed = width * (.08 + spark.spread * .27);
      const dx = Math.cos(spark.angle) * speed;
      const dy = Math.sin(spark.angle) * speed * .65;
      const sx = x + dx * spread;
      const sy = y + dy * spread + 27 * t * t;
      const strength = ripple * (.47 + spark.spread * .52);
      line(ctx, sx, sy, sx - dx * .12, sy - dy * .11 - 4 * t, .6 + spark.size * .32, HOT, strength);
      glow(ctx, sx, sy, 2.7 + spark.size * .52, BRASS, strength * .62);
    }
  }

  function projectedEdges(left, right, { width, perspective }) {
    const half = width / 2;
    function innerEdge(angle) {
      const radians = angle * Math.PI / 180;
      return half * (1 - Math.cos(radians)) * perspective / (perspective + half * Math.sin(radians));
    }
    return { edgeL: innerEdge(left), edgeR: innerEdge(right) };
  }

  function gateLight(ctx, motion, target, floor, altar, geometry, rank, { edgeL, edgeR }) {
    const { strike, opening, contact, pulse, warmSeam } = motion;
    const { width, height } = geometry;
    const half = width / 2;
    const gap = edgeL + edgeR;
    const center = target.x + (edgeR - edgeL) / 2;
    strikeFlash(ctx, strike, target, floor, width);
    // A restrained core sits in the socket. The moving bronze catches the rest of the light.
    glow(ctx, target.x, target.y, 12 + width * .038, BRASS, contact * .69 + pulse * .16);
    glow(ctx, target.x, target.y, 4.4, WHITE_GOLD, contact * .98 + pulse * .22);
    reflection(ctx, center, target.y + height * .11, 1.7 + Math.min(gap * .25, 6),
      height * .43, warmSeam * .46, HOT);
    reflection(ctx, center, floor.y, 9 + gap * .35, height * .062, warmSeam * .58, BRASS);
    reflection(ctx, center, floor.y + height * .037, width * .42, height * .12, pulse * .26, BRASS);
    const rebound = envelope((opening - .31) / .27);
    const brake = envelope((opening - .831) / .16);
    for (const direction of [-1, 1]) {
      const shoulder = half * (.77 - transition(.16, .39, opening) * .15);
      reflection(ctx, floor.x + direction * shoulder, floor.y + height * .012,
        11 + rebound * 33, 7 + rebound * 10, rebound * .28, '198,175,139');
      reflection(ctx, floor.x + direction * half * .70, floor.y + height * .039,
        28 + brake * 31, 8 + brake * 9, brake * .18, '180,166,144');
    }

    const floorLight = transition(1.5, half * .48, gap) * (1 - transition(.70, .98, opening) * .73);
    // Each stair receives a different amount of light. The opening moves the pool and its shadows.
    const treadY = floor.y + height * .031;
    if (floorLight > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      reflection(ctx, target.x - edgeL * 1.04 - half * .15, treadY + height * .045,
        half * .41, height * .077, floorLight * .28, '7,9,12');
      reflection(ctx, target.x + edgeR * 1.04 + half * .15, treadY + height * .045,
        half * .41, height * .077, floorLight * .28, '7,9,12');
      ctx.restore();
    }
    for (let step = 0; step < 3; step++) {
      reflection(ctx, center, treadY + step * height * .026, gap * (.72 + step * .16) + 3,
        height * (.012 + step * .005), floorLight * (.35 - step * .074), SILVER);
    }
    reflection(ctx, center, treadY + height * .083, gap * 1.09 + 4, height * .105, floorLight * .23, SILVER);
    reflection(ctx, center, floor.y - height * .058, gap * .61 + 2, height * .142, floorLight * .19, SILVER);
    const haze = transition(.34, .52, opening) * (1 - transition(.78, .98, opening) * .38);
    reflection(ctx, center, floor.y - height * .024, gap * .83 + 9,
      height * .099, haze * .31, VAULT_EMBER);

    const relay = transition(.61, .90, opening);
    const relayY = floor.y + (altar.y - floor.y) * relay;
    const relayLight = envelope(relay);
    reflection(ctx, center, relayY, 7 + 12 * (1 - relay), 8 + 14 * (1 - relay), relayLight * .41, BRASS);

    const arrival = transition(.88, .99, opening);
    const color = PALETTES[rank] || BRASS;
    reflection(ctx, altar.x, altar.y + 6, 24, 9, arrival * .38, color);
    glow(ctx, altar.x, altar.y, 14 + arrival * 9, color, arrival * .42);

    // Each movement frees a little dust at the sill and the outer hinges.
    for (const [index, dust] of sparks.slice(0, 30).entries()) {
      const kick = index < 9 ? .17 : index < 21 ? .39 : .84;
      const dustTime = clamp((opening - kick - dust.spread * .04) / (.20 + dust.spread * .21));
      const side = dust.angle < Math.PI ? -1 : 1;
      const x = floor.x + side * (half * (.89 - dust.spread * .46) - width * .18 * dustTime);
      const y = floor.y - height * .011 - Math.sin(Math.PI * dustTime * .92) * height * (.018 + dust.spread * .079);
      const drift = envelope(dustTime) * (.08 + .18 * dust.spread);
      glow(ctx, x, y, 1.2 + dust.size * 1.21, '219,187,145', drift);
    }
  }

  const fogParcels = sparks.slice(0, 24);
  const fogTextures = new Map();

  function createFogTexture([red, green, blue, redLift, greenLift, blueLift]) {
    const stamp = document.createElement('canvas');
    stamp.width = 144;
    stamp.height = 88;
    const ink = stamp.getContext('2d');
    const rgba = ink.createImageData(stamp.width, stamp.height);
    function cell(x, y) {
      const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return value - Math.floor(value);
    }
    function noise(x, y) {
      const a = Math.floor(x), b = Math.floor(y);
      const u = transition(0, 1, x - a), v = transition(0, 1, y - b);
      const upper = cell(a, b) * (1 - u) + cell(a + 1, b) * u;
      const lower = cell(a, b + 1) * (1 - u) + cell(a + 1, b + 1) * u;
      return upper * (1 - v) + lower * v;
    }
    for (let y = 0; y < stamp.height; y++) {
      for (let x = 0; x < stamp.width; x++) {
        const u = (x + .5) / stamp.width, v = (y + .5) / stamp.height;
        const turbulence = noise(u * 6.1, v * 5.4) * .57 + noise(u * 15.6 + 12, v * 10.3) * .29
          + noise(u * 32.2, v * 23.1 + 7) * .14;
        const rim = clamp(1 - ((u - .5) * 2.02) ** 2 - ((v - .54) * 2.10) ** 2);
        const pulp = transition(.15, .81, turbulence);
        const i = (y * stamp.width + x) * 4;
        rgba.data[i] = red + pulp * redLift;
        rgba.data[i + 1] = green + pulp * greenLift;
        rgba.data[i + 2] = blue + pulp * blueLift;
        rgba.data[i + 3] = rim ** 1.85 * (.26 + pulp * .74) * 214;
      }
    }
    ink.putImageData(rgba, 0, 0);
    return stamp;
  }

  function spillMiasma(ctx, elapsed, openingTime, floor, geometry, gap, fade, tone) {
    const age = elapsed - openingTime * .452;
    if (age <= 0 || gap < 2.1 || fade <= 0) return;
    const { width, height } = geometry;
    const emergence = transition(2.1, width * .23, gap);
    const strength = (.24 + emergence * .76) * transition(0, 330, age) * fade;
    if (!fogTextures.has(tone)) fogTextures.set(tone, createFogTexture(tone.fog));
    const texture = fogTextures.get(tone);
    // The inner layer rolls at the threshold while the low stream descends the steps.
    for (const [index, parcel] of fogParcels.entries()) {
      const low = index >= 6;
      const delay = low ? 185 + (index - 6) * 143 : index * 169;
      const life = low ? 3900 + parcel.spread * 1450 : 2400 + parcel.spread * 1020;
      const p = (age - delay) / life;
      if (p <= 0 || p >= 1) continue;
      const travel = 1 - (1 - p) ** 1.35;
      const side = index % 2 === 0 ? -1 : 1;
      const drift = side * travel * (low ? .14 + parcel.spread * .62 : .10 + parcel.spread * .35);
      const eddy = Math.sin(parcel.angle + p * 8.1) * Math.sin(p * Math.PI);
      const laneWidth = low ? width : Math.min(width, gap * .87 + 24);
      const x = floor.x + laneWidth * (drift + eddy * .046);
      const y = floor.y + (low ? height * (.012 + travel * (.20 + parcel.spread * .16))
        : height * (-.164 + travel * .214 - eddy * .048));
      const span = laneWidth * ((low ? .14 : .22) + emergence * .22 + travel * .21);
      const depth = height * (low ? .081 + travel * .046 : .17 - travel * .045);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(side * (.24 - travel * .17) + eddy * .13);
      ctx.scale(side, 1);
      ctx.globalAlpha = strength * envelope(p ** .60) * (low ? .68 : .54);
      ctx.drawImage(texture, -span / 2, -depth / 2, span, depth);
      ctx.restore();
    }
  }

  function freedCards(ctx, elapsed, t, altar, floor, releases, airLight) {
    const quiet = 1 - transition(.61, 1, t);
    reflection(ctx, altar.x, floor.y - 11, 89 + 23 * t, 19 + 7 * t, quiet * .21, airLight);
    for (const ember of ash) {
      const phase = (ember.spread + elapsed / (3900 + ember.size * 430)) % 1;
      const x = altar.x + Math.cos(ember.angle + phase * 2.3) * (11 + phase * 100) * ember.spread;
      const y = floor.y - 14 - phase * (56 + ember.spread * 94);
      glow(ctx, x, y, ember.size + 1.3, airLight, envelope(phase) * quiet * .53);
    }
    for (const {rank,delay} of releases) {
      const age = elapsed - delay;
      if (age < 0 || age > 510) continue;
      const pulse = envelope(age / 510);
      const color = PALETTES[rank] || BRASS;
      reflection(ctx, altar.x, altar.y + 8, 14 + age * .031, 8 + age * .024, pulse * .39, color);
      glow(ctx, altar.x, altar.y - age * .054, 14 + age * .029, color, pulse * .27);
    }
  }


  function reveal(ctx, t, center, rank, breaking) {
    const color = PALETTES[rank] || BRASS;
    const { x, y } = center;
    const amplitude = envelope(t);
    const expansion = ease(t);
    const radius = 27 + expansion * (rank === 'LE' ? 128 : 93);
    glow(ctx, x, y + 11, radius, color, amplitude * (rank === 'LE' ? .48 : .27));
    if (rank === 'SR' && !breaking) {
      const wave = x + (t - .5) * 250;
      for (let index = 0; index < 4; index++) {
        line(ctx, wave - 83, y + 80 + index * 7, wave + 83, y - 51 + index * 7,
          index === 0 ? 2 : 1, color, amplitude * (.57 - index * .11));
      }
    } else if (rank === 'GR' || rank === 'LE' || breaking) {
      ring(ctx, x, y + 49, radius * .82, .39, color, amplitude * .74, .06);
      ring(ctx, x, y + 49, radius * .62, .39, '255,225,162', amplitude * .59, .06);
      if (rank === 'LE') ring(ctx, x, y - 6, radius * .80, .92, color, amplitude * .76, t);
    }
    const number = rank === 'LE' || breaking ? 52 : rank === 'GR' ? 36 : 22;
    for (const spark of sparks.slice(0, number)) {
      const angle = spark.angle + (rank === 'LE' ? t * 1.8 : 0);
      const travel = radius * (.36 + spark.spread * .64);
      const dx = Math.cos(angle) * travel;
      const dy = Math.sin(angle) * travel * .72;
      const px = x + dx, py = y + dy + (rank === 'BR' ? 42 : 13);
      const light = amplitude * (.32 + spark.spread * .68);
      line(ctx, px, py, px + dx * .075, py + dy * .075 - 3, spark.size, color, light);
      if (rank === 'LE' && spark.size > 2) glow(ctx, px, py, 3 + spark.size, '255,244,230', light * .77);
    }
  }

  window.createSummonCinema = function createSummonCinema(canvas, reducedMotion, gate, fog) {
    const ctx = canvas.getContext('2d');
    const mist = fog?.getContext('2d');
    const engraving = gate && !reducedMotion ? window.createGateEngraving(gate) : null;
    let frame = 0;
    function prepareEngraving(theme, door) {
      engraving?.prepare(theme, door);
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      mist?.clearRect(0, 0, fog.width, fog.height);
      engraving?.clear();
    }
    function play(kind, duration, points) {
      cancelAnimationFrame(frame);
      frame = 0;
      if (reducedMotion || !ctx) return;
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
      const width = Math.ceil(bounds.width * ratio), height = Math.ceil(bounds.height * ratio);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      const local = p => ({ x: p.x - bounds.left, y: p.y - bounds.top });
      const source = local(points.origin || points.target);
      const target = local(points.target || points.origin);
      const floor = points.floor ? local(points.floor) : target;
      const altar = points.altar ? local(points.altar) : target;
      const theme = points.theme ?? 'royal';
      const tone = GATE_TONES[theme];
      const mistBounds = mist && (kind === 'gate' || kind === 'release') ? fog.getBoundingClientRect() : null;
      const mistScale = Math.min(ratio, 1.25);
      if (mistBounds?.width && mistBounds.height) {
        const mistWidth = Math.ceil(mistBounds.width * mistScale);
        const mistHeight = Math.ceil(mistBounds.height * mistScale);
        if (fog.width !== mistWidth) fog.width = mistWidth;
        if (fog.height !== mistHeight) fog.height = mistHeight;
        mist.setTransform(mistScale, 0, 0, mistScale, 0, 0);
      }
      function drawFog(age, openingTime, gap, fade) {
        if (!mistBounds?.width || !mistBounds.height) return;
        const sill = {
          x: points.floor.x - mistBounds.left,
          y: points.floor.y - mistBounds.top - (kind === 'gate' ? points.geometry.height * .038 - 4 : 0),
        };
        mist.clearRect(0, 0, mistBounds.width, mistBounds.height);
        spillMiasma(mist, age, openingTime, sill, points.geometry, gap, fade, tone);
      }
      let openGap;
      if (kind === 'release') {
        engraving?.clear();
        const { edgeL, edgeR } = projectedEdges(84, 82, points.geometry);
        openGap = theme === 'royal' ? edgeL + edgeR : points.geometry.width;
      }
      const started = performance.now();
      function draw(now) {
        const elapsed = now - started;
        const t = clamp(elapsed / duration);
        ctx.clearRect(0, 0, bounds.width, bounds.height);
        if (kind === 'release') drawFog(points.openingTime + elapsed, points.openingTime, openGap,
          1 - transition(.17, 1, t) * .62);
        if (t === 1 && kind !== 'charge' && kind !== 'travel') return;
        if (kind === 'charge') gather(ctx, t, source, points.button, bounds.width, tone);
        else if (kind === 'travel') stream(ctx, t, { x: source.x, y: source.y - LAUNCH_LIFT }, target, floor, tone);
        else if (kind === 'gate') {
          const openingTime = duration - points.strikeTime;
          const opening = (elapsed - points.strikeTime) / openingTime;
          engraving?.paint(elapsed / points.strikeTime, 1 - transition(.09, .39, opening), tone);
          threshold(ctx, elapsed / points.strikeTime, opening, target, floor, points.geometry, tone, theme, points.rank);
          if (theme === 'royal') {
            const motion = gateMotion(gate, elapsed, points.strikeTime, openingTime);
            const edges = projectedEdges(motion.left, motion.right, points.geometry);
            gateLight(ctx, motion, target, floor, altar, points.geometry, points.rank, edges);
            drawFog(elapsed - points.strikeTime, openingTime, edges.edgeL + edges.edgeR, 1);
          } else {
            const motion = variantGateMotion(gate, elapsed, points.strikeTime, openingTime, points.geometry.width, theme);
            variantGateLight(ctx, motion, target, floor, points.geometry, theme, tone);
            drawFog(elapsed - points.strikeTime, openingTime, motion.gap, 1);
          }
        }
        else if (kind === 'release') freedCards(ctx, elapsed, t, target, floor, points.releases, theme === 'royal' ? VAULT_EMBER : tone.beam);
        else reveal(ctx, t, target, points.rank, kind === 'promotion');
        frame = t < 1 ? requestAnimationFrame(draw) : 0;
      }
      draw(started);
    }
    return { play, stop, prepareEngraving };
  };
})();
