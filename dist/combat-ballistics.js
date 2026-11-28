(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  const profiles = {
    archer:       {load: 'longbow', shot: 'longArrow', hit: 'shaft', arc: .045, cap: 8, lift: 11, bend: 0},
    ranger:       {load: 'sideDraw', shot: 'forestArrow', hit: 'fronds', arc: .085, cap: 13, lift: 8, bend: 8, color: '#99dda5'},
    moonhunter:   {load: 'highDraw', shot: 'moonArrow', hit: 'crescent', arc: .35, cap: 58, lift: 14, bend: -9, color: '#d2c9fc'},
    spearimp:     {load: 'overhand', shot: 'javelin', hit: 'splinters', arc: .16, cap: 22, lift: 12, bend: 2},
    wargoddess:   {load: 'standLance', shot: 'solarSpear', hit: 'sunburst', arc: .06, cap: 13, lift: 15, bend: 0, color: '#f4d88c'},
    cannon:       {load: 'lowBreech', shot: 'cannonball', hit: 'scatter', arc: .22, cap: 34, lift: 14, bend: 0},
    doomtower:    {load: 'starLock', shot: 'fallingStar', hit: 'starfall', arc: .39, cap: 96, lift: 18, bend: 0, color: '#c4a3ff'},
    gunner:       {load: 'heavyBreech', shot: 'mortar', hit: 'crater', arc: .47, cap: 71, lift: 15, bend: 0},
    heavymech:    {load: 'rocketLock', shot: 'rocket', hit: 'shrapnel', arc: .065, cap: 10, lift: 17, bend: 0},
    watch:        {load: 'sight', shot: 'bolt', hit: 'spikes', arc: .03, cap: 6, lift: 16, bend: 0},
    redtower:     {load: 'slit', shot: 'redBolt', hit: 'shear', arc: 0, cap: 0, lift: 19, bend: 0, color: '#ff927e'},
    scoutunit:    {load: 'scanner', shot: 'pulse', hit: 'spark', arc: 0, cap: 0, lift: 8, bend: 0},
    whiteunit:    {load: 'bladeLevel', shot: 'podRay', hit: 'whiteCross', arc: 0, cap: 0, lift: 8, bend: 0},
    beamdrake:    {load: 'focusLens', shot: 'fiber', hit: 'bore', arc: 0, cap: 0, lift: 16, bend: 0, color: '#95defd'},
    chargemage:   {load: 'compressCore', shot: 'chargedRay', hit: 'pressure', arc: 0, cap: 0, lift: 12, bend: 0, color: '#d5afff'},
    trident:      {load: 'fork', swing: 'forkedThrust', hit: 'trident'},
    rider:        {load: 'couchLance', swing: 'lowThrust', hit: 'plough', color: '#ebc09b'},
    shieldrider:  {load: 'guard', swing: 'shieldRush', hit: 'barrier', color: '#a9e0cf'},
    flagmaiden:   {load: 'banner', swing: 'pennant', hit: 'ribbon', color: '#f1dca2'},
    commander:    {load: 'salute', swing: 'echelon', hit: 'standard', color: '#f6ae82'},
    whitemech:    {load: 'lockLegs', swing: 'mechanicalRam', hit: 'airblade'},
    demonform:    {load: 'gloom', swing: 'voidThrust', hit: 'void'},
  };

  function line(ctx, points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.stroke();
  }

  function ellipse(ctx, x, y, rx, ry, fill = false, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), angle, 0, TAU);
    if (fill) ctx.fill();
    else ctx.stroke();
  }

  function curve(ctx, a, control, b) {
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.quadraticCurveTo(...control, ...b);
    ctx.stroke();
  }

  function silk(ctx, r, amplitude) {
    ctx.beginPath();
    ctx.moveTo(-r * .9, 4);
    ctx.bezierCurveTo(-r * .46, -amplitude, r * .22, -amplitude, r, 0);
    ctx.bezierCurveTo(r * .12, amplitude * .05, -r * .41, -amplitude * .39, -r * .78, 8);
    ctx.closePath();
    const alpha = ctx.globalAlpha;
    ctx.globalAlpha *= .44;
    ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.stroke();
  }

  function polygon(ctx, points, fill = true) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    if (fill) ctx.fill();
    else ctx.stroke();
  }

  // Each effect draws in its source/target coordinate space and restores the caller's canvas state.
  function withEffect(ctx, x, y, angle, color, paint) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.8;
    paint();
    ctx.restore();
    return true;
  }

  function arrow(ctx, length, head, color) {
    line(ctx, [[-length, 0], [head, 0]]);
    line(ctx, [[-length, -3], [-length + 5, 0], [-length, 3]]);
    ctx.fillStyle = color;
    polygon(ctx, [[head + 3, 0], [head - 3, -2.8], [head - 2, 0], [head - 3, 2.8]]);
  }

  function streak(ctx, length, width, color, opacity = .68) {
    const alpha = ctx.globalAlpha;
    ctx.globalAlpha = alpha * opacity;
    ctx.fillStyle = color;
    polygon(ctx, [[-length, 0], [2, -width], [8, 0], [2, width]]);
    ctx.globalAlpha = alpha;
  }

  function diamond(ctx, x, y, w, h, filled = false) {
    polygon(ctx, [[x - w, y], [x, y - h], [x + w, y], [x, y + h]], filled);
  }

  function sparks(ctx, count, radius, progress, spread = TAU) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count - .5) * spread;
      const distance = radius * (.6 + .19 * (i % 3));
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance - Math.sin(progress * Math.PI) * 4;
      const tail = 2 + (i % 3) * (1 - progress) * 3;
      line(ctx, [[x, y], [x - Math.cos(angle) * tail, y - Math.sin(angle) * tail]]);
    }
  }

  function paintAnticipation(ctx, entity, cue) {
    const profile = profiles[entity.key];
    if (!profile) return false;
    const {angle, progress, style} = cue;
    const p = clamp(progress, 0, 1);
    const radius = entity.r;
    return withEffect(ctx, entity.x, entity.y, angle, profile.color || style.color, () => {
      ctx.globalAlpha *= .44 + p * .55;
      const tip = radius + 4;
      switch (profile.load) {
        case 'longbow':
        case 'sideDraw':
        case 'highDraw': {
          const long = profile.load === 'longbow';
          const high = profile.load === 'highDraw';
          const height = long ? 11 : high ? 13 : 7;
          const anchor = tip - (long ? 4 : 1);
          const lean = long ? 0 : high ? -.31 : .43 * p;
          ctx.translate(anchor, 0);
          ctx.rotate(lean);
          curve(ctx, [0, -height], [8 + p * 3, 0], [0, height]);
          line(ctx, [[0, -height], [-2 - p * (long ? 10 : 6), 0], [0, height]]);
          if (high) {
            diamond(ctx, 10, 0, 4 + p * 3, 5);
          } else if (!long) {
            curve(ctx, [-13, 6], [-4, 12], [7, 6]);
          } else if (p > .55) {
            line(ctx, [[-10 * p, 0], [13, 0]]);
          }
          break;
        }
        case 'overhand':
          ctx.translate(tip - (1 - p) * 6, 0);
          ctx.rotate((1 - p) * -.75);
          line(ctx, [[-19, 0], [10, 0], [5, -3]]);
          line(ctx, [[4, 3], [10, 0]]);
          break;
        case 'standLance':
          diamond(ctx, tip + 5, 0, 7, 2.5 + 3 * p);
          curve(ctx, [tip - 9, -6], [tip + 5, -10 * p], [tip + 13, 0]);
          curve(ctx, [tip - 9, 6], [tip + 5, 10 * p], [tip + 13, 0]);
          break;
        case 'lowBreech':
          ellipse(ctx, tip, 0, 3 + p * 4, 5 + p * 3);
          for (const side of [-1, 1]) line(ctx, [[tip - 9, side * 4], [tip, side * 4]]);
          break;
        case 'starLock':
          for (let i = 0; i < 3; i++) {
            ctx.save();
            ctx.translate(tip, 0);
            ctx.rotate(i * TAU / 3 + p * .9);
            diamond(ctx, 7 + (1 - p) * 7, 0, 3.4, 2.2);
            ctx.restore();
          }
          diamond(ctx, tip, 0, 3 + p * 3, 4 + p * 3);
          break;
        case 'heavyBreech':
          ctx.lineWidth = 2.5;
          for (const side of [-1, 1]) {
            line(ctx, [[tip - 17, side * 10], [tip - 7 * p, side * 5], [tip + p * 5, side * 5]]);
          }
          ellipse(ctx, tip, 0, 3 + p * 6, 3.5 + p * 3, p > .76);
          break;
        case 'rocketLock':
          for (const side of [-1, 1]) {
            line(ctx, [[tip - 8, side * 9], [tip + 1, side * 9], [tip + 4 + p * 6, side * 3]]);
          }
          if (p > .4) diamond(ctx, tip + 8, 0, 1.5 + p * 3, 2.4);
          break;
        case 'sight':
          ctx.lineWidth = 2;
          for (const side of [-1, 1]) {
            const cursor = (7 - 3 * p) * side;
            line(ctx, [[tip - 3, cursor], [tip + 5 + 5 * p, cursor], [tip + 9 + 5 * p, cursor * .55]]);
          }
          line(ctx, [[tip + 6, 0], [tip + 15 + 6 * p, 0]]);
          break;
        case 'slit':
          line(ctx, [[tip - 4, -5], [tip + p * 18, -5]]);
          line(ctx, [[tip - 4, 5], [tip + p * 18, 5]]);
          diamond(ctx, tip + p * 15, 0, 4, 3);
          break;
        case 'scanner':
          for (let i = 0; i < 3; i++) {
            const x = tip + i * 5 - 4;
            line(ctx, [[x - 3, -3 - i], [x, 0], [x - 3, 3 + i]]);
          }
          ellipse(ctx, tip + 10, 0, 2.9 + p * 2, 6 - p * 2);
          break;
        case 'focusLens':
          for (const side of [-1, 1]) {
            curve(ctx, [tip - 8, side * 5], [tip + 4, side * (10 - 5 * p)], [tip + 13, 0]);
          }
          ellipse(ctx, tip + 10, 0, 2.1, 3.2 + p * 2);
          break;
        case 'compressCore':
          for (let i = 0; i < 4; i++) {
            ctx.save();
            ctx.translate(tip + 3, 0);
            ctx.rotate(i * Math.PI / 2 + .37);
            const distance = 18 - p * 10;
            diamond(ctx, distance, 0, 4.5, 2.5);
            line(ctx, [[distance + 9, 0], [distance + 5, 0]]);
            ctx.restore();
          }
          diamond(ctx, tip + 3, 0, 3 + p * 3.8, 3 + p * 3.8, p > .75);
          break;
        case 'fork':
          for (const side of [-1, 0, 1]) {
            curve(ctx, [tip - 9, 0], [tip + 2, side * 6], [tip + 6 + p * 8, side * 4]);
          }
          break;
        case 'couchLance': {
          const dip = 16 * (1 - p);
          const head = tip + 10 + p * 11;
          line(ctx, [[tip - 27, 3 + dip * .34], [head, -dip]]);
          polygon(ctx, [[head + 6, -dip], [head - 3, -dip - 3.1], [head - 3, -dip + 3.1]]);
          curve(ctx, [tip - 14, 4 + dip * .24], [tip - 23, 9 + dip * .58], [tip - 24, 3 + dip * .49]);
          break;
        }
        case 'guard':
          curve(ctx, [tip - 7, -11], [tip + 12 * p, 0], [tip - 7, 11]);
          curve(ctx, [tip - 3, -8], [tip + 15 * p, 0], [tip - 3, 8]);
          break;
        case 'banner':
          ctx.save();
          ctx.translate(tip + 1, -4);
          silk(ctx, 10, 6 + p * 8);
          ctx.restore();
          line(ctx, [[tip - 8, -5], [tip - 8, 9]]);
          break;
        case 'salute':
          for (let i = -1; i <= 1; i++) {
            const x = tip + 2 - Math.abs(i) * 5;
            line(ctx, [[x - 6, i * 7 - 4], [x + p * 6, i * 7], [x - 6, i * 7 + 4]]);
          }
          break;
        case 'lockLegs':
          line(ctx, [[tip - 12, -8], [tip, -5], [tip + p * 7, 0], [tip, 5], [tip - 12, 8]]);
          break;
        case 'gloom':
          diamond(ctx, tip + 3, 0, 8 + 6 * p, 4);
          diamond(ctx, tip + 3, 0, 4 + 5 * p, 1.6);
          break;
        case 'bladeLevel':
          line(ctx, [[tip - 10, -6], [tip + 4, 2], [tip + 12 * p, 0]]);
          break;
        default:
          line(ctx, [[tip - 18, 4], [tip, 4], [tip + 9 * p, 0]]);
      }
    });
  }

  function paintRelease(ctx, effect, progress) {
    const profile = profiles[effect.style.key];
    if (!profile?.shot) return false;
    const {style, r, angle} = effect;
    return withEffect(ctx, effect.x, effect.y, angle, profile.color || style.color, () => {
      const p = clamp(progress, 0, 1);
      const x = r * .58 + p * 8;
      ctx.translate(x, 0);
      switch (profile.shot) {
        case 'longArrow':
          curve(ctx, [-10, -8], [8, 0], [-10, 8]);
          arrow(ctx, 13 + p * 8, 12, '#fff7d8');
          break;
        case 'forestArrow':
          curve(ctx, [-14, 6], [-1, -9], [14, -2]);
          ctx.rotate(-.22);
          arrow(ctx, 10, 12 + p * 7, '#e7ffc7');
          break;
        case 'moonArrow':
          curve(ctx, [-9, -11], [12, 0], [-9, 11]);
          curve(ctx, [-9, -6], [8, 0], [-9, 6]);
          streak(ctx, 10, 2.5, '#f4efff');
          break;
        case 'javelin':
          ctx.rotate(-.34 + p * .32);
          line(ctx, [[-15, -2], [18, 0], [11, -4]]);
          line(ctx, [[11, 4], [18, 0]]);
          break;
        case 'solarSpear':
          diamond(ctx, 6, 0, 17 + p * 6, 4);
          streak(ctx, 17, 2.2, '#fff7d0');
          break;
        case 'cannonball':
          ellipse(ctx, -3, 0, 3 + 8 * p, 5 + 6 * p);
          ctx.fillStyle = '#ffedb2';
          ellipse(ctx, 6, 0, 4 + p * 3, 3.2, true);
          for (const side of [-1, 1]) line(ctx, [[2, 0], [10, side * 3], [14, side * 8]]);
          break;
        case 'fallingStar':
          diamond(ctx, 4, 0, 9, 9 * (1 - p) + 3);
          curve(ctx, [-5, -6], [7, 0], [-5, 6]);
          curve(ctx, [-9, -12], [14, 0], [-9, 12]);
          break;
        case 'mortar':
          for (let i = 0; i < 3; i++) ellipse(ctx, -i * 7 - p * 10, 0, 4 + p * 4, (i + 3) * 2 + p * 6);
          streak(ctx, 16, 5 * (1 - p), '#ffd596');
          break;
        case 'rocket':
          polygon(ctx, [[-10, -6], [9, 0], [-10, 6], [-3, 0]]);
          ctx.fillStyle = '#fff0bb';
          polygon(ctx, [[-13, -3], [0, 0], [-13, 3]]);
          break;
        case 'bolt':
          diamond(ctx, 8 + p * 9, 0, 8, 3.6);
          line(ctx, [[-8, 0], [17, 0]]);
          for (const side of [-1, 1]) line(ctx, [[-9, side * 6], [-1, side * 4], [5, 0]]);
          break;
        case 'redBolt':
          line(ctx, [[-12, -4], [5, -4], [11, 0], [5, 4], [-12, 4]]);
          streak(ctx, 12, 1.2, '#ffe4d2');
          break;
        case 'fiber':
          ellipse(ctx, -2, 0, 2.2, 6 - p * 2);
          ellipse(ctx, 4, 0, 2.1, 4.8 - p * 2);
          streak(ctx, 7, 1.4, '#edfcff');
          line(ctx, [[-5, 0], [18 + p * 6, 0]]);
          break;
        case 'chargedRay':
          diamond(ctx, 6, 0, 11 + p * 7, 8 * (1 - p) + 2);
          ctx.fillStyle = '#fff1ff';
          polygon(ctx, [[-11, 0], [4, -5.5], [23 + 8 * p, 0], [4, 5.5]]);
          break;
        default:
          streak(ctx, 13, 2.6, '#f3fbff');
          line(ctx, [[-12, 5], [-2, 2], [9, 0]]);
          line(ctx, [[-12, -5], [-2, -2], [9, 0]]);
      }
    });
  }

  function paintProjectile(ctx, projectile, time) {
    const {src, style, originX, originY, x, y, tx, ty} = projectile;
    const profile = profiles[src?.key || style?.key];
    if (!profile?.shot) return false;
    const hasOrigin = Number.isFinite(originX) && Number.isFinite(originY);
    const distance = hasOrigin ? Math.hypot(tx - originX, ty - originY) || 1 : 1;
    const progress = hasOrigin ? clamp(Math.hypot(x - originX, y - originY) / distance, 0, 1) : .5;
    const height = Math.min(profile.cap, distance * profile.arc);
    const rise = Math.sin(Math.PI * progress) * height + profile.lift * (1 - progress) ** 1.6;
    const bend = Math.sin(Math.PI * progress) * profile.bend;
    const angle = Math.atan2(ty - y, tx - x);
    const slope = hasOrigin ? (Math.PI * Math.cos(Math.PI * progress) * height -
      1.6 * profile.lift * (1 - progress) ** .6) / distance : 0;
    const tilt = Math.atan2(Math.sin(angle) - slope, Math.cos(angle));
    const phase = time * 20 + (originX || 0) * .06;
    const color = profile.color || style?.color || '#f7e6c5';
    return withEffect(ctx, x - Math.sin(angle) * bend, y - rise + Math.cos(angle) * bend, tilt, color, () => {
      switch (profile.shot) {
        case 'longArrow':
          ctx.lineWidth = 1.5;
          streak(ctx, 26, 1.2, color);
          arrow(ctx, 22, 5, '#fff5db');
          break;
        case 'forestArrow':
          ctx.lineWidth = 1.8;
          curve(ctx, [-26, 6], [-13, -Math.sin(phase) * 8], [2, 0]);
          curve(ctx, [-20, -4], [-11, 4], [1, 0]);
          arrow(ctx, 14, 6, '#e6ffd5');
          break;
        case 'moonArrow':
          ctx.lineWidth = 2.2;
          curve(ctx, [-27, 5], [-12, -10], [6, 1]);
          curve(ctx, [-11, -6], [8, -7], [6, 5]);
          arrow(ctx, 18, 6, '#eee8ff');
          break;
        case 'javelin':
          ctx.rotate(Math.sin(phase) * .16 * (1 - progress));
          ctx.lineWidth = 1.9;
          line(ctx, [[-22, 0], [9, 0]]);
          ctx.fillStyle = '#ecffff';
          polygon(ctx, [[12, 0], [3, -3.4], [3, 3.4]]);
          line(ctx, [[-14, -2], [-8, -2]]);
          break;
        case 'solarSpear':
          streak(ctx, 33, 2.7, color);
          diamond(ctx, 3, 0, 12, 4.1);
          ctx.strokeStyle = '#fff2b2';
          ctx.lineWidth = 1.5;
          line(ctx, [[-22, 0], [15, 0]]);
          line(ctx, [[-13, -4.3], [-2, -2.5]]);
          line(ctx, [[-13, 4.3], [-2, 2.5]]);
          break;
        case 'cannonball':
          for (let i = 1; i <= 4; i++) {
            ctx.fillStyle = `rgba(255,165,86,${.42 - i * .07})`;
            ellipse(ctx, -i * 6, Math.sin(phase + i) * 1.6, 2.4 + i, 2.5 + i * .6, true);
          }
          ctx.fillStyle = '#20232e';
          ellipse(ctx, 1, 0, 5, 4.6, true);
          ctx.strokeStyle = '#ffc487';
          curve(ctx, [-3, -1], [2, -7], [5, -1.4]);
          break;
        case 'fallingStar':
          streak(ctx, 30, 4.5, color);
          diamond(ctx, -10, 0, 9, 5);
          ctx.fillStyle = '#f4e9ff';
          diamond(ctx, 4, 0, 7, 5.5, true);
          break;
        case 'mortar':
          for (let i = 0; i < 6; i++) {
            ctx.fillStyle = `rgba(136,121,115,${.59 - i * .08})`;
            ellipse(ctx, -5 - i * 5, -i * .77 + Math.sin(phase - i) * 2, 4 + i * 1.1, 3 + i * .65, true);
          }
          ctx.fillStyle = '#281d24';
          ellipse(ctx, 1, 0, 7, 6, true);
          ctx.strokeStyle = '#ffe5ae';
          curve(ctx, [1, -6], [9, -3], [6, 3]);
          break;
        case 'rocket':
          streak(ctx, 29 + 5 * Math.sin(phase), 4, '#f6a669');
          ctx.fillStyle = '#755b48';
          polygon(ctx, [[-12, -4], [6, -4], [13, 0], [6, 4], [-12, 4]]);
          ctx.fillStyle = '#fff2c7';
          polygon(ctx, [[1, -2.5], [8, -2.5], [12, 0], [8, 2.5], [1, 2.5]]);
          line(ctx, [[-12, -6], [-4, -3]]);
          line(ctx, [[-12, 6], [-4, 3]]);
          break;
        case 'bolt':
          ctx.lineWidth = 1.8;
          line(ctx, [[-20, 0], [11, 0]]);
          diamond(ctx, 5, 0, 6, 3.2, true);
          for (const side of [-1, 1]) line(ctx, [[-14, side * 5], [-6, side * 2.5], [-2, 0]]);
          break;
        case 'redBolt':
          polygon(ctx, [[-25, -3.5], [-5, -3], [10, 0], [-5, 3], [-25, 3.5], [-17, 0]]);
          ctx.strokeStyle = '#fff0d9';
          ctx.lineWidth = 1.25;
          line(ctx, [[-17, 0], [7, 0]]);
          break;
        case 'podRay':
          ctx.lineWidth = 2.7;
          line(ctx, [[-19, 0], [8, 0]]);
          ctx.strokeStyle = '#effaff';
          ctx.lineWidth = 1.2;
          line(ctx, [[-15, -3], [-5, -3], [1, 0], [9, 0]]);
          break;
        case 'fiber': {
          const intensity = Math.min(1, (src?.rampN || 0) / 14);
          ctx.lineWidth = 1.5 + intensity * 1.7;
          line(ctx, [[-26 - intensity * 13, 0], [10, 0]]);
          for (const side of [-1, 1]) {
            const y = side * (3.3 + intensity * 2 + Math.sin(phase) * .8);
            curve(ctx, [-18, y], [-4, y], [6, 0]);
          }
          ctx.strokeStyle = '#f3feff';
          ctx.lineWidth = 1.1;
          line(ctx, [[-15, 0], [10, 0]]);
          break;
        }
        case 'chargedRay':
          streak(ctx, 38, 5.5, color, .68);
          polygon(ctx, [[-26, -3.2], [-4, -5.5], [11, 0], [-4, 5.5], [-26, 3.2], [-19, 0]]);
          ctx.fillStyle = '#fff2ff';
          polygon(ctx, [[-22, 0], [-3, -2.7], [12, 0], [-3, 2.7]]);
          break;
        default:
          ctx.lineWidth = 2.4;
          const twist = Math.sin(phase) * 2.4;
          line(ctx, [[-16, 2], [-12, -4 + twist], [-7, 3 - twist], [-1, 0], [9, 0]]);
          ctx.fillStyle = '#f3faff';
          ellipse(ctx, 5, 0, 3.6, 2, true);
      }
    });
  }

  const swingPainters = {
    forkedThrust(ctx, r) {
      for (const y of [-1, 0, 1]) {
        curve(ctx, [r * .16, y * 4], [r * .61, y * 4], [r * (y ? .88 : 1.04), y * 9]);
      }
    },
    lowThrust(ctx, r) {
      line(ctx, [[-r * .12, 5], [r * .95, 2], [r * 1.07, 0]]);
      polygon(ctx, [[r * 1.1, 0], [r * .92, -.4], [r * .93, 3.1]]);
      for (const side of [-1, 1]) {
        curve(ctx, [-r * .25, side * 12], [r * .47, side * 11], [r * .83, side * 3]);
        curve(ctx, [-r * .18, side * 15], [-r * .65, side * 19], [r * .04, side * 20]);
      }
    },
    shieldRush(ctx, r) {
      for (const x of [.58, .77]) curve(ctx, [r * x, -13], [r * (x + .3), 0], [r * x, 13]);
    },
    pennant(ctx, r) {
      ctx.translate(r * .22, -1);
      silk(ctx, r * .78, 16);
      curve(ctx, [0, 9], [r * .24, 2], [r * .72, 1]);
    },
    echelon(ctx, r) {
      for (const y of [-1, 0, 1]) {
        const tip = r * (.96 - Math.abs(y) * .16);
        line(ctx, [[tip - 11, y * 8 - 4], [tip, y * 8], [tip - 11, y * 8 + 4]]);
      }
    },
    mechanicalRam(ctx, r) {
      line(ctx, [[-8, -8], [r * .7, -8], [r, 0], [r * .7, 8], [-8, 8]]);
      streak(ctx, r * .67, 3, '#f4faff', .8);
    },
    voidThrust(ctx, r) {
      diamond(ctx, r * .56, 0, r * .51, 5);
      diamond(ctx, r * .56, 0, r * .36, 2.4);
    },
  };

  function paintSwing(ctx, effect, progress) {
    let paint = swingPainters[profiles[effect.style.key]?.swing];
    if (effect.style.key === 'whiteunit') {
      paint = (g, r) => {
        curve(g, [r * .26, -13], [r * 1.03, -5], [r * .76, 13]);
        line(g, [[r * .4, 7], [r * .96, -5]]);
      };
    }
    if (!paint) return false;
    const color = profiles[effect.style.key]?.color || effect.style.color;
    return withEffect(ctx, effect.x, effect.y, effect.angle, color, () => {
      ctx.lineWidth = 2.2;
      paint(ctx, effect.r * (.72 + progress * .28));
    });
  }

  function paintContact(ctx, effect, progress) {
    const profile = profiles[effect.style.key];
    if (!profile) return false;
    const {style, angle} = effect;
    const p = clamp(progress, 0, 1);
    const radius = Math.min(52, Math.max(13, effect.r));
    const r = radius * (.45 + .55 * p);
    return withEffect(ctx, effect.x, effect.y, angle, profile.color || style.color, () => {
      ctx.lineWidth = 2.25;
      switch (effect.support && style.key === 'whiteunit' ? 'pod' : profile.hit) {
        case 'shaft':
          arrow(ctx, 15 + p * 8, 2, '#fff5d9');
          for (const y of [-1, 1]) line(ctx, [[0, 0], [r * .58, y * r * .47]]);
          break;
        case 'fronds':
          for (const y of [-1, 1]) {
            curve(ctx, [-r * .25, 0], [r * .48, y * r], [r * .93, y * r * .35]);
            line(ctx, [[r * .25, y * r * .26], [r * .34, y * r * .61]]);
          }
          break;
        case 'crescent':
          ctx.rotate(-angle);
          curve(ctx, [-r, r * .24], [r * .19, -r * 1.62], [r * .91, r * .06]);
          curve(ctx, [-r, r * .24], [r * .07, -r * .63], [r * .91, r * .06]);
          sparks(ctx, 6, r, p);
          break;
        case 'splinters':
          line(ctx, [[-r * 1.16, 0], [r * .27, 0], [-r * .09, -3]]);
          for (const y of [-1, 1]) line(ctx, [[0, 0], [r * .35, y * r * .45], [r * .91, y * r * .61]]);
          break;
        case 'sunburst':
          diamond(ctx, 0, 0, r * .71, r * .31);
          for (const y of [-1, 1]) curve(ctx, [-r, 0], [0, y * r * 1.2], [r, 0]);
          streak(ctx, r * .84, 2.8, '#fff1bd');
          break;
        case 'scatter':
          ctx.rotate(-angle);
          ellipse(ctx, 0, 0, r, r * .4);
          for (let i = 0; i < 7; i++) {
            const a = i * TAU / 7;
            ellipse(ctx, Math.cos(a) * r, Math.sin(a) * r * .48 - Math.sin(p * Math.PI) * 8, 2.2, 2.9, true, a);
          }
          break;
        case 'starfall': {
          ctx.rotate(-angle);
          const width = r * (.73 + p * .27);
          const top = -r * (1.79 - p * .64);
          line(ctx, [[-width, top * .73], [0, r * .26], [width, top * .73]]);
          line(ctx, [[-width * .35, top], [0, r * .17], [width * .35, top]]);
          diamond(ctx, 0, 0, width * .83, Math.max(2, r * .31));
          break;
        }
        case 'crater':
          ctx.rotate(-angle);
          for (let i = 0; i < 5; i++) {
            const a = i * TAU / 5;
            ctx.save();
            ctx.rotate(a);
            line(ctx, [[r * .12, 0], [r * .39, -4], [r * .59, 2], [r, 0]]);
            ctx.restore();
          }
          ctx.globalAlpha *= .64;
          for (let i = -2; i <= 2; i++) {
            ellipse(ctx, i * r * .28, -r * (.18 + p * .74) + Math.abs(i) * 6, 6 + p * 6, 5 + p * 4, true);
          }
          break;
        case 'shrapnel':
          diamond(ctx, 0, 0, r * .74, r * .44);
          for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4;
            const x = Math.cos(a) * r;
            const y = Math.sin(a) * r * .65;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(a);
            polygon(ctx, [[-5, -2], [6, 0], [-5, 2]]);
            ctx.restore();
          }
          break;
        case 'spikes':
          for (const side of [-1, 1]) {
            line(ctx, [[-r * .65, side * r * .5], [0, side * r * .36], [r * .74, 0]]);
          }
          diamond(ctx, r * .21, 0, 5 + p * 3, 4.6);
          break;
        case 'shear':
          line(ctx, [[-r * .73, -r * .61], [r * .76, r * .55]]);
          line(ctx, [[-r * .57, -r * .83], [r * .91, r * .34]]);
          break;
        case 'spark':
          for (const side of [-1, 1]) {
            line(ctx, [[-r * .69, side * r * .62], [-r * .21, side * r * .31], [r * .13, side * r * .45], [r * .62, 0]]);
          }
          diamond(ctx, 0, 0, 2.2, 2.2, true);
          break;
        case 'pod':
          line(ctx, [[-r * 1.2, -2], [r * .62, -2], [r * .85, 0]]);
          line(ctx, [[-r * .36, 3], [r * .5, 3]]);
          sparks(ctx, 3, r * .81, p, Math.PI * .72);
          break;
        case 'bore':
          ctx.lineWidth = 2.8;
          for (const x of [-.38, .12, .58]) ellipse(ctx, x * r, 0, r * .19, r * (.66 - x * .36));
          streak(ctx, r * 1.13, 2.9, '#ecfaff');
          for (const side of [-1, 1]) {
            line(ctx, [[-.12 * r, 0], [.37 * r, side * .32 * r], [.76 * r, side * (.58 + p * .17) * r]]);
          }
          break;
        case 'pressure':
          diamond(ctx, r * .08, 0, r * 1.08, r * .54);
          diamond(ctx, r * .08, 0, r * .62, r * .29);
          for (const side of [-1, 1]) line(ctx, [[-r * .2, side * r * .16], [0, side * r * .61], [r * .35, side * r * .46]]);
          break;
        case 'whiteCross':
          curve(ctx, [-r * .55, -r * .55], [r * .59, -r * .4], [r * .47, r * .57]);
          line(ctx, [[-r * .47, r * .53], [r * .59, -r * .37]]);
          break;
        case 'trident':
          for (const y of [-1, 0, 1]) {
            curve(ctx, [-r * .5, 0], [-r * .05, y * r * .61], [r * (y ? .68 : .87), y * r * .42]);
          }
          break;
        case 'plough':
          ctx.translate(r * .26, 0);
          for (const side of [-1, 1]) {
            line(ctx, [[-r * .88, side * r * .72], [r * .09, side * r * .37], [r * .78, side * r * .2]]);
            curve(ctx, [r * .06, side * r * .76], [r * .44, side * r * .94], [r * .56, side * r * .52]);
            ellipse(ctx, r * .47, side * r * .64, 1.5, 1.5, true);
          }
          break;
        case 'barrier': {
          const crest = [[-r * .43, -r * .71], [r * .31, -r * .54], [r * .76, 0],
            [r * .31, r * .54], [-r * .43, r * .71]];
          polygon(ctx, crest, false);
          diamond(ctx, r * .14, 0, r * .25, r * .32);
          const alpha = ctx.globalAlpha;
          ctx.globalAlpha *= .19;
          polygon(ctx, crest);
          ctx.globalAlpha = alpha;
          break;
        }
        case 'ribbon':
          silk(ctx, r, r * .8);
          curve(ctx, [-r * .14, r * .5], [r * .5, r * .44], [r * 1.08, -r * .15]);
          break;
        case 'standard':
          if (effect.r > 85) {
            ctx.rotate(-angle);
            const rally = effect.r * (.28 + .72 * p);
            ctx.save();
            ctx.scale(1, .63);
            ctx.setLineDash([9, 7]);
            ctx.globalAlpha *= .57;
            ellipse(ctx, 0, 0, rally, rally);
            ctx.restore();
            for (let i = 0; i < 6; i++) {
              const a = i * TAU / 6;
              ctx.save();
              ctx.translate(Math.cos(a) * rally * .68, Math.sin(a) * rally * .47);
              ctx.rotate(a);
              line(ctx, [[-10, -4], [1, 0], [-10, 4]]);
              line(ctx, [[-4, -6], [8, 0], [-4, 6]]);
              ctx.restore();
            }
            break;
          }
          for (const y of [-1, 0, 1]) line(ctx, [[-r * .41, y * r * .49 - 4], [r * (.57 - Math.abs(y) * .25), y * r * .49], [-r * .41, y * r * .49 + 4]]);
          break;
        case 'airblade':
          line(ctx, [[-r * .87, -r * .65], [r * .17, -r * .65], [r, 0], [r * .17, r * .65], [-r * .87, r * .65]]);
          curve(ctx, [-r * .17, -r * .56], [r * .55, 0], [-r * .17, r * .56]);
          break;
        case 'void':
          diamond(ctx, 0, 0, r * .94, r * .53);
          diamond(ctx, r * .11, 0, r * .5, r * .13);
          break;
      }
    });
  }

  function posePoint(key, u, v, phase, mode) {
    const profile = profiles[key];
    if (!profile || (mode !== 'prepare' && mode !== 'release')) return null;
    const loading = mode === 'prepare';
    const load = loading ? Math.sin(phase * Math.PI * .5) : -Math.sin((1 - phase) * Math.PI * .5);
    const snap = loading ? 0 : Math.sin(phase * Math.PI);
    const side = u - .5;
    const arm = Math.abs(side) * 2 * Math.sin(Math.PI * clamp((v + .12) / .82, 0, 1));
    const upper = Math.sin(Math.PI * clamp(v / .78, 0, 1));
    const knee = Math.sin(Math.PI * clamp((v - .48) / .52, 0, 1));
    switch (profile.load) {
      case 'longbow': return [load * arm * (side > 0 ? .06 : .14), -snap * upper * .035];
      case 'sideDraw': return [-load * (.1 * upper + side * .13 * knee), load * (side * .10 * arm + .055 * knee)];
      case 'highDraw': return [load * side * .07 * upper, -load * (.145 * arm + .023 * upper)];
      case 'overhand': return [-load * side * .17 * arm, -load * (side * .32 * arm + .071 * upper)];
      case 'standLance': return [load * .1 * arm, -load * (.1 * upper + .065 * arm) + snap * .035 * knee];
      case 'lowBreech': return [snap * side * .11 * (1 - v) ** 2, load * upper * .068];
      case 'starLock': return [load * side * .11 * (1 - v) ** 2, -load * (1 - v) ** 2 * .14];
      case 'heavyBreech': return [load * (.13 * upper + arm * .05), load * (.11 * knee + .09 * upper)];
      case 'rocketLock': return [-snap * side * .17 * upper, load * (.05 * upper - .13 * arm)];
      case 'sight': return [load * side * .11 * (1 - v) ** 2, snap * (1 - v) ** 2 * .12];
      case 'slit': return [load * side * .065 * (1 - v) ** 2, load * (1 - v) ** 2 * .075];
      case 'scanner': return [load * .06 * upper + snap * side * .08 * arm, load * .05 * arm];
      case 'focusLens': return [load * side * .16 * upper + snap * arm * .04, load * (.065 * upper - .14 * arm)];
      case 'compressCore': return [-load * side * .22 * arm, load * (.075 * knee - .16 * upper)];
      case 'fork': return [-load * (.16 * arm + .05 * upper), -load * side * .1 * arm];
      case 'couchLance': return [-load * (.09 * upper + .07 * arm), load * (side * .15 * arm + .065 * knee)];
      case 'guard': return [load * side * .16 * arm, -load * .105 * arm + snap * .035 * knee];
      case 'banner': return [load * side * .14 * upper, -load * (.18 * arm + .065 * upper)];
      case 'salute': return [load * .07 * upper, -load * (.18 * arm - .04 * knee)];
      case 'lockLegs': return [load * side * .14 * knee, load * (.14 * upper + .03 * knee)];
      case 'bladeLevel': return [-load * side * .11 * upper, load * side * .15 * arm];
      default: return null;
    }
  }

  function paintEquipment(ctx, entity, time) {
    if (entity.key === 'whiteunit') {
      const x = entity.x + 23 + Math.sin(time * 7 + entity.id) * 2;
      const y = entity.y - 22 + Math.sin(time * 9 + entity.id) * 3;
      const angle = entity.target?.alive ? Math.atan2(entity.target.y - y, entity.target.x - x) : (entity.team ? 1 : -1) * Math.PI / 2;
      return withEffect(ctx, x, y, angle, '#9eddf0', () => {
        ctx.lineWidth = 1.05;
        ctx.fillStyle = '#404d5d';
        polygon(ctx, [[-7, 0], [-3, -5], [5, -3], [9, 0], [5, 3], [-3, 5]]);
        ctx.fillStyle = '#cadde6';
        polygon(ctx, [[-4, -4], [1, -7], [3, -3]]);
        polygon(ctx, [[-4, 4], [1, 7], [3, 3]]);
        ctx.fillStyle = '#d6fcff';
        ellipse(ctx, 4.4, 0, 3, 1.65, true);
        ctx.strokeStyle = '#6ca6b6';
        line(ctx, [[-6, -1.6], [-9.5, -1.6]]);
        line(ctx, [[-6, 1.6], [-9.5, 1.6]]);
      });
    }
    if (entity.key === 'whitemech' && time < entity.dashUntil && time >= entity.spawnUntil) {
      const angle = entity.motionState?.facing ?? (entity.team ? 1 : -1) * Math.PI / 2;
      return withEffect(ctx, entity.x, entity.y - 9, angle, '#c7ebff', () => {
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(-7, side * 7);
          streak(ctx, 20 + Math.sin(time * 37) * 5, 2.1, '#c7ebff', .72);
          line(ctx, [[-25, 0], [-7, 0]]);
          ctx.restore();
        }
      });
    }
    return false;
  }

  globalThis.CombatBallistics = Object.freeze({
    handles: key => Object.hasOwn(profiles, key),
    paintAnticipation, paintRelease, paintProjectile, paintSwing, paintContact, posePoint, paintEquipment,
  });
})();
