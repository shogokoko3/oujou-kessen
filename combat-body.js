(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const clamp01 = value => Math.max(0, Math.min(1, value));

  // Each actor retains its own swing and contact effects.
  const actors = {
    // Gait: step reach, foot lift, torso sway, stride curve. Load/attack: reach, height, spread, bend, root shift, tilt.
    goblin: { sweep: 'flick', hit: 'nick' },
    skeletons: { sweep: 'pikes', hit: 'bones' },
    skel3: { sweep: 'chop', hit: 'splinter' },
    skel1: { sweep: 'hook', hit: 'joint' },
    golem: { sweep: 'hammer', hit: 'fault' },
    valkyrie: { sweep: 'circle', hit: 'wheel' },
    rider: { sweep: 'lance', hit: 'furrow' },
    wolves: { sweep: 'lowLeap', hit: 'claws' },
    brute: { sweep: 'hook', hit: 'dust' },
    trident: { sweep: 'trident', hit: 'fork' },
    centaur: { sweep: 'vault', hit: 'hooves' },
    ninjamaster: { sweep: 'passing', hit: 'echo' },
    ironwall: { sweep: 'shield', hit: 'barrier' },
    twinblade: { sweep: 'double', hit: 'cross' },
    shieldrider: { sweep: 'shieldLance', hit: 'guard' },
    interceptor: { sweep: 'highLeap', hit: 'intercept' },
    sleeper: { sweep: 'fell', hit: 'wake' },
    paladin: { sweep: 'crescent', hit: 'ward' },
    pigpal: { sweep: 'bounce', hit: 'tumble' },
    skyvalk: { sweep: 'windSweep', hit: 'wind' },
    oneeye: { sweep: 'bodyBlow', hit: 'cave' },
    flagmaiden: { sweep: 'banner', hit: 'ribbons' },
    bride: { sweep: 'veil', hit: 'veil' },
    underking: { sweep: 'underHammer', hit: 'rupture' },
    earthgiant: { sweep: 'earthHammer', hit: 'heave' },
    tigers: { sweep: 'rake', hit: 'rake' },
    blackunit: { sweep: 'servo', hit: 'piston' },
    dragonrider: { sweep: 'dive', hit: 'cinders' },
    harvestblade: { sweep: 'reap', hit: 'petals' },
    crimsonblade: { sweep: 'emberCut', hit: 'embers' },
    commander: { sweep: 'command', hit: 'command' },
    whitemech: { sweep: 'rail', hit: 'jets' },
    demonblade: { sweep: 'infernal', hit: 'scorch' },
    demonform: { sweep: 'talon', hit: 'fangs' },
    rideronfoot: { sweep: 'brokenLance', hit: 'splinter' }
  };

  // Paths use normalized attack-axis coordinates, with the contact point at x=1.
  const sweeps = {
    flick: [[[.1,.34],[.41,.32],[.73,.15],[.99,.13]],[[.19,.5],[.53,.4],[.79,.41],[1.05,.25]],[[.67,.63],[.77,.51],[.95,.49]]],
    pikes: [[[.13,-.28],[.54,-.2],[1.02,-.1]],[[.29,.01],[.74,0],[1.13,0]],[[.32,.33],[.7,.22],[1,.12]]],
    chop: [[[.05,-.65],[.46,-.8],[.82,-.63],[1.03,-.32],[1.06,.21]],[[.58,-.53],[.9,-.44],[.98,-.22],[.92,.29]]],
    hook: [[[.28,-.53],[.7,-.65],[1.05,-.27],[1.07,.19],[.81,.38]]],
    hammer: [[[.17,-.66],[.72,-.56],[1,-.18],[.92,.4]],[[.42,-.65],[.88,-.43],[1.11,.15]]],
    circle: [[[.24,-.65],[.75,-.58],[1.13,-.29],[1.2,.1],[.87,.48],[.44,.59],[.19,.36]]],
    lance: [[[-.26,.15],[.43,-.09],[1.17,0]],[[.01,.47],[.38,.37],[.8,.15],[1.11,.09]],[[.67,-.02],[.96,-.21],[1.17,0]]],
    lowLeap: [[[.04,.46],[.37,.19],[.65,-.24],[.84,-.16],[1.12,.04]],[[.38,.43],[.66,.2],[.88,.23],[1.13,.09]]],
    trident: [[[.15,0],[.8,0],[1.08,0]],[[.77,-.05],[.9,-.22],[1.05,-.21]],[[.77,.05],[.9,.22],[1.05,.21]]],
    vault: [[[.08,.34],[.26,-.29],[.61,-.52],[.87,-.38],[1.08,.14]],[[.68,-.15],[.84,.09],[.95,.27]]],
    passing: [[[-.26,.53],[.28,.42],[.61,.14],[.88,-.16],[1.33,-.45]],[[.21,.65],[.56,.43],[.92,.12],[1.18,-.18]]],
    shield: [[[.48,-.44],[.84,-.45],[1.09,-.23],[1.13,.25],[.78,.44],[.5,.35]],[[.62,-.3],[.9,0],[.73,.34]]],
    double: [[[.24,-.47],[.57,-.36],[1.07,.38]],[[.21,.47],[.63,.3],[1.1,-.32]]],
    shieldLance: [[[.32,-.41],[.84,-.28],[1.07,-.1]],[[.32,.43],[.84,.26],[1.07,.08]],[[.53,0],[1.13,0]]],
    highLeap: [[[.04,.41],[.29,-.36],[.53,-.67],[.8,-.48],[1.06,.2]],[[.52,-.47],[.88,-.02],[1.09,.14]]],
    fell: [[[.32,-.85],[.88,-.68],[1.04,-.19],[.98,.46]],[[.72,-.7],[1.04,-.27],[1.1,.16]]],
    crescent: [[[.28,-.38],[.73,-.66],[1.09,-.52],[1.2,-.05],[.93,.38]],[[.68,-.39],[.99,-.3],[1.04,.13]]],
    bounce: [[[.02,.47],[.28,-.27],[.48,-.44],[.69,-.21],[.82,.22],[1.11,.35]],[[.77,.41],[.95,.2],[1.13,.38]]],
    windSweep: [[[.17,.42],[.45,-.16],[.93,-.52],[1.17,-.33]],[[.26,.55],[.76,.14],[1.11,-.29]],[[.52,.42],[.88,.21],[1.18,-.17]]],
    bodyBlow: [[[.16,.2],[.47,-.21],[.9,-.21],[1.14,0]],[[.32,-.32],[.76,-.31],[.98,-.17]],[[.36,.36],[.78,.31],[1.04,.16]]],
    banner: [[[-.16,-.04],[.18,-.57],[.54,-.83],[.92,-.62],[1.14,-.12]],[[.19,.29],[.49,-.11],[.78,-.31],[1.15,0]],[[.36,-.59],[.63,-.47],[.97,-.51]]],
    veil: [[[.06,.04],[.31,-.42],[.57,-.3],[.78,.12],[1.09,.21]],[[.15,.25],[.39,-.21],[.59,-.31],[.86,-.02],[1.08,.11]]],
    underHammer: [[[.15,-.34],[.7,-.2],[1.07,.38]],[[.31,-.65],[.8,-.37],[1.18,.33]]],
    earthHammer: [[[.37,-.85],[.73,-.87],[.95,-.63],[1.07,.34]],[[.22,-.71],[.69,-.67],[.77,-.31],[.86,.27]]],
    rake: [[[.26,-.48],[.74,-.12],[1.1,.13]],[[.3,-.33],[.74,.03],[1.12,.26]],[[.48,-.23],[.82,.14],[1.07,.38]]],
    servo: [[[.2,-.09],[.62,-.09],[.62,-.18],[1.04,-.18],[1.12,0]],[[.2,.09],[.62,.09],[.62,.18],[1.04,.18],[1.12,0]]],
    dive: [[[.09,-.59],[.34,-.49],[.7,-.23],[1.1,.26]],[[.21,-.67],[.5,-.42],[.76,-.1],[1.11,.29]]],
    reap: [[[.16,.45],[.37,-.34],[.8,-.65],[1.19,-.53],[1.29,-.15],[.91,.18]]],
    emberCut: [[[.18,-.53],[.54,-.11],[.9,.26],[1.12,.26]],[[.23,-.61],[.49,-.39],[.73,-.12],[1.16,.21]]],
    command: [[[.08,-.19],[.5,-.19],[.5,-.39],[.83,-.39],[1.21,0]],[[.08,.19],[.5,.19],[.5,.39],[.83,.39],[1.21,0]]],
    rail: [[[-.35,-.22],[.05,-.22],[.26,-.32],[1.13,-.32]],[[-.35,.22],[.05,.22],[.26,.32],[1.13,.32]],[[.12,0],[1.23,0]]],
    infernal: [[[.16,-.66],[.46,-.32],[.62,-.41],[.83,.1],[1.13,.35]],[[.42,-.79],[.7,-.42],[.97,-.12],[1.19,.41]]],
    talon: [[[.36,-.55],[.66,-.55],[.7,-.23],[1.06,.07]],[[.19,.37],[.51,.48],[.79,.16],[1.06,.07]]],
    brokenLance: [[[.24,.45],[.38,.27],[.73,.07],[.9,-.17],[1.12,-.12]],[[.68,.48],[.72,.16],[.94,-.14]]]
  };

  // Connected points and individual fragments give each contact its own readable outline.
  const contacts = {
    nick: [[[-.85,.28],[-.46,.01],[-.14,.2]],[[.1,.58],[.4,.27],[.68,.46]],[[.42,.03],[.64,-.27],[.9,-.13]]],
    bones: [[[-.8,-.4],[-.35,-.1],[-.46,.18]],[[.17,.62],[.3,.28],[.71,.5]],[[.42,-.7],[.18,-.32],[.58,-.33]]],
    splinter: [[[-.58,-.79],[-.31,-.56],[-.08,-.23],[.14,.41],[.47,.59]],[[.18,.58],[.49,.52],[.87,.67]],[[-.59,.56],[-.36,.37],[-.13,.57]]],
    joint: [[[-.63,-.51],[-.31,-.28],[-.4,.1],[-.06,.58]],[[.63,-.55],[.29,-.23],[.5,.28]]],
    fault: [[[-1,.05],[-.6,.1],[-.36,-.25],[-.1,.04],[.2,-.03],[.43,.42],[1,.31]],[[-.32,-.23],[-.21,-.68]],[[.45,.44],[.52,.72]]],
    wheel: [[[-.82,.29],[-.69,-.52],[-.03,-.83],[.68,-.61],[.91,-.03],[.52,.7],[-.1,.83]],[[.19,-.61],[.47,-.4],[.54,.12]]],
    furrow: [[[-1.11,-.26],[-.6,-.2],[-.26,-.16],[.3,-.21],[1.13,-.05]],[[-1.11,.29],[-.62,.2],[-.31,.23],[.32,.28],[1.13,.03]],[[.51,-.5],[1.13,0],[.54,.49]]],
    claws: [[[-.91,-.48],[-.63,-.54],[-.29,-.24],[-.08,.15]],[[.96,.47],[.63,.44],[.3,.19],[.08,-.18]],[[.61,-.65],[.34,-.49],[.23,-.11]],[[-.7,.67],[-.42,.51],[-.21,.11]]],
    dust: [[[-.93,.28],[-.62,.02],[-.36,.25],[-.14,.11],[.08,.33],[.37,.15],[.64,.36],[.86,.22]],[[-.59,-.04],[-.73,-.49]],[[.31,-.08],[.61,-.36]]],
    fork: [[[-.78,0],[.8,0]],[[.13,-.27],[.4,-.5],[.66,-.42]],[[.12,.27],[.4,.5],[.66,.42]]],
    hooves: [[[-.62,-.64],[-.94,-.4],[-.81,-.13],[-.43,-.06],[-.21,-.35]],[[.45,.13],[.22,.32],[.43,.69],[.75,.78],[.98,.58]]],
    echo: [[[-1.13,.49],[-.58,.09],[-.03,-.06],[.69,-.55],[1.03,-.57]],[[-.86,.68],[-.4,.53],[.04,.29],[.3,.23]]],
    barrier: [[[-.42,-.72],[.19,-.76],[.61,-.41],[.57,.28],[.1,.72],[-.44,.47]],[[-.12,-.5],[.22,-.18],[.04,.48]]],
    cross: [[[-.65,-.66],[.18,.15],[.73,.64]],[[-.68,.64],[.15,-.22],[.73,-.67]]],
    guard: [[[-.69,-.43],[-.12,-.61],[.39,-.29],[.72,0],[.39,.29],[-.12,.61],[-.69,.43]],[[.05,-.38],[.53,0],[.05,.38]]],
    intercept: [[[-.87,.58],[-.38,.31],[0,-.55],[.35,.35],[.87,.56]],[[-.7,-.18],[-.18,.23],[.21,.27],[.65,-.16]]],
    wake: [[[-.89,.65],[-.49,.5],[-.23,.15],[.21,.09],[.35,-.39],[.68,-.7]],[[.33,-.42],[.69,-.21],[.92,-.4]]],
    ward: [[[-.69,-.35],[-.22,-.68],[.39,-.54],[.68,.04],[.4,.59],[-.18,.73],[-.62,.35]],[[.01,-.37],[.01,.37]],[[-.27,0],[.27,0]]],
    tumble: [[[-.98,.11],[-.75,.44],[-.39,.55],[.14,.57],[.66,.43],[.95,.17]],[[0,-.1],[.29,.28],[.62,.29]],[[-.15,.21],[-.43,.11],[-.71,.28]]],
    wind: [[[-.96,.35],[-.5,.13],[-.17,.23],[.4,.17],[.87,-.14]],[[-.78,-.07],[-.35,-.2],[.06,-.1],[.65,-.2]],[[.06,-.45],[.53,-.54],[.84,-.69]]],
    cave: [[[-.94,-.15],[-.49,-.34],[-.24,-.17],[.05,.01],[.42,.27],[.89,.21]],[[-.55,.27],[-.4,.08],[-.25,-.18],[.09,-.55]],[[.34,.48],[.61,.58],[.81,.4]]],
    ribbons: [[[-.95,.57],[-.56,.24],[-.16,.30],[.23,.16],[.43,-.24],[.87,-.36]],[[-.82,.19],[-.52,-.19],[-.02,-.14],[.26,-.33],[.54,-.79]]],
    veil: [[[-.85,.26],[-.61,-.23],[-.18,-.46],[.12,-.06],[.45,-.46],[.75,-.18],[.46,.29],[.06,.56],[-.39,.4]]],
    rupture: [[[-.98,.16],[-.67,-.04],[-.42,.21],[-.1,-.31],[.16,.17],[.54,-.25],[.84,-.01]],[[.05,.38],[.16,.17],[.42,.61]]],
    heave: [[[-.93,.54],[-.73,.3],[-.51,.26],[-.42,-.13],[-.12,-.18],[0,-.67],[.25,-.19],[.45,-.14],[.59,.17],[.88,.41]]],
    rake: [[[-.81,-.14],[-.5,.1],[.07,.26],[.58,.5]],[[-.74,-.48],[-.39,-.23],[.19,.02],[.75,.24]],[[-.54,-.75],[-.23,-.44],[.36,-.25],[.82,-.01]]],
    piston: [[[-.83,-.31],[-.4,-.31],[-.4,-.53],[.03,-.53],[.22,-.25],[.56,-.25],[.78,0],[.57,.25],[.23,.25],[.06,.49],[-.32,.49],[-.32,.31],[-.75,.31]]],
    cinders: [[[-.81,.4],[-.46,.22],[-.28,-.08],[-.38,-.53],[.01,-.2],[.22,-.43],[.49,-.04],[.74,.08],[.81,.31]],[[.4,.48],[.8,.54]]],
    petals: [[[0,-.06],[-.3,-.43],[-.67,-.32],[-.55,-.02],[0,-.06],[.16,-.66],[.5,-.69],[.52,-.37],[0,-.06],[.61,.13],[.5,.49],[.12,.43],[0,-.06],[-.35,.54],[-.62,.43]]],
    embers: [[[-.81,-.45],[-.52,-.53],[-.32,-.09],[.1,-.09],[.39,.44],[.81,.39]],[[.06,-.27],[.31,-.6]],[[.42,.06],[.69,-.06],[.84,-.38]]],
    command: [[[-.85,-.63],[-.38,-.63],[-.38,-.34],[.14,-.34],[.6,0]],[[.6,0],[.14,.34],[-.38,.34],[-.38,.63],[-.85,.63]]],
    jets: [[[-1.19,-.58],[-.65,-.49],[-.32,-.29],[.43,-.33],[.95,-.17]],[[-1.19,.56],[-.66,.43],[-.3,.27],[.43,.31],[.98,.17]],[[.76,-.08],[1.07,0],[.76,.08]]],
    scorch: [[[-.85,.3],[-.65,-.08],[-.31,.06],[-.12,-.51],[.2,-.12],[.54,-.35],[.57,.04],[.9,.33]],[[-.4,.46],[-.13,.61],[.15,.45],[.51,.56]]],
    fangs: [[[-.83,-.58],[-.51,-.25],[-.27,.02],[-.16,.37]],[[.83,-.58],[.51,-.25],[.27,.02],[.16,.37]],[[0,-.44],[0,-.09],[0,.21]]]
  };

  function paintPaths(ctx, paths, sx, sy, grow, stagger = 0) {
    ctx.beginPath();
    for (let pathIndex = 0; pathIndex < paths.length; pathIndex++) {
      const path = paths[pathIndex];
      const progress = clamp01(grow * (1 + stagger * (paths.length - 1)) - pathIndex * stagger);
      ctx.moveTo(path[0][0] * sx, path[0][1] * sy);
      for (let i = 1; i < path.length; i++) {
        const from = path[i - 1], to = path[i];
        const at = clamp01(progress * (path.length - 1) - i + 1);
        if (at === 0) break;
        ctx.lineTo((from[0] + (to[0] - from[0]) * at) * sx, (from[1] + (to[1] - from[1]) * at) * sy);
      }
    }
    ctx.stroke();
  }

  function twinStroke(ctx, paths, color, sx, sy, grow, alpha, width, stagger) {
    ctx.globalAlpha = alpha * .73;
    ctx.strokeStyle = '#130d16';
    ctx.lineWidth = width + 3;
    paintPaths(ctx, paths, sx, sy, grow, stagger);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    paintPaths(ctx, paths, sx, sy, grow, stagger);
    ctx.globalAlpha = alpha * .76;
    ctx.strokeStyle = '#fff5d9';
    ctx.lineWidth = Math.max(.9, width * .43);
    paintPaths(ctx, paths, sx, sy, grow, stagger);
  }

  const sweeping = new Set(['circle', 'crescent', 'reap', 'veil', 'windSweep']);
  const repeated = new Set(['double', 'pikes', 'rake', 'emberCut', 'shieldLance', 'lowLeap']);
  const rocks = new Set(['fault', 'dust', 'cave', 'rupture', 'heave']);
  const shattered = new Set(['bones', 'splinter', 'joint']);
  const drifting = new Set(['veil', 'petals', 'cinders', 'embers', 'scorch', 'ribbons']);
  const trails = new Set(['passing', 'rail', 'lance']);
  const emphaticHits = new Set(['nick', 'splinter', 'furrow', 'claws', 'echo', 'tumble', 'ribbons', 'command', 'jets']);

  function goblinJabs(ctx, paths, radius, k, alpha) {
    const scale = radius * (.69 + .25 * k);
    ctx.globalAlpha = alpha * .87;
    ctx.strokeStyle = '#291818';ctx.lineWidth = 5;
    paintPaths(ctx, paths, radius, scale, clamp01(.62 + k * 1.4), .27);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#ffd481';ctx.lineWidth = 2.6;
    paintPaths(ctx, paths, radius, scale, clamp01(.62 + k * 1.4), .27);
  }

  function goblinNicks(ctx, radius, k, alpha) {
    const paths = contacts.nick;
    const spread = radius * (.67 + k * .27);
    for (let i = 0; i < paths.length; i++) {
      const [[ax, ay], [bx, by], [cx, cy]] = paths[i];
      const lift = Math.sin(k * Math.PI) * (i + 1) * 1.36;
      ctx.globalAlpha = alpha * (.85 + i * .055);
      ctx.strokeStyle = '#241618';ctx.lineWidth = 2.4;
      ctx.fillStyle = i === 1 ? '#f6b755' : '#ffe1a0';
      ctx.beginPath();ctx.moveTo(ax * spread, ay * spread - lift);
      ctx.lineTo(bx * spread, by * spread - lift);ctx.lineTo(cx * spread, cy * spread - lift);
      ctx.lineTo(bx * spread - 2, by * spread + 4 - lift);ctx.closePath();ctx.fill();ctx.stroke();
    }
  }

  function swingAccent(ctx, type, r, k, color, alpha) {
    if (trails.has(type)) {
      // Narrow at the source, flared past the target. The darker interior reads on water as well as stone.
      const tip = r * (.77 + k * .52);
      const height = type === 'passing' ? r * -.4 : type === 'rail' ? 0 : -r * .1;
      const spread = (type === 'passing' ? 9 : type === 'rail' ? 6 : 4) * (1 - k * .42);
      ctx.fillStyle = type === 'passing' ? '#160d20' : color;
      ctx.globalAlpha = alpha * (type === 'passing' ? .83 : .31);
      ctx.beginPath();ctx.moveTo(-r * .37, r * .22);ctx.quadraticCurveTo(r * .4, height + spread, tip, height);
      ctx.quadraticCurveTo(r * .53, height - spread, -r * .37, r * .22);ctx.fill();
    } else if (type === 'banner') {
      const upper = -r * .53 + k * 7;
      ctx.fillStyle = color;ctx.globalAlpha = alpha * .52;
      ctx.beginPath();ctx.moveTo(r * .08, -2);ctx.bezierCurveTo(r * .43, upper, r * .63, upper * 1.17, r, upper * .51);
      ctx.bezierCurveTo(r * .61, upper, r * .4, upper * .38, r * .08, -2);ctx.fill();
    }
  }

  function contactAccent(ctx, type, radius, k, color, alpha) {
    if (rocks.has(type)) {
      const lift = Math.sin(Math.PI * k) * radius * .57;
      ctx.globalAlpha = alpha * .83;
      for (let i = -2; i <= 2; i++) {
        const x = i * radius * (.19 + k * .11), y = -lift * (1 -.23 * Math.abs(i));
        ctx.fillStyle = i % 2 ? '#985b49' : '#483c42';
        ctx.beginPath();ctx.moveTo(x - 4, y + 2);ctx.lineTo(x - 3, y - 3);
        ctx.lineTo(x + 2, y - 5);ctx.lineTo(x + 4, y + 1);ctx.closePath();ctx.fill();
        ctx.strokeStyle = color;ctx.lineWidth = 1.15;ctx.stroke();
      }
    } else if (shattered.has(type)) {
      const pieces = type === 'bones' ? 5 : type === 'splinter' ? 3 : 2;
      ctx.globalAlpha = alpha * .9;ctx.fillStyle = '#fff2d7';
      for (let i = 0; i < pieces; i++) {
        const angle = (i + .63) / pieces * TAU, distance = radius * (.35 + k * .45);
        ctx.save();ctx.translate(Math.cos(angle) * distance, Math.sin(angle) * distance * .73);
        ctx.rotate(angle - k * 1.5);ctx.fillRect(-3, -1, 6, 2);
        ctx.beginPath();ctx.ellipse(2, 0, 2, 1.7, 0, 0, TAU);ctx.fill();ctx.restore();
      }
    } else if (drifting.has(type)) {
      ctx.globalAlpha = alpha * .8;ctx.fillStyle = color;
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU, angle = a + k * 1.9;
        const reach = radius * (.38 + k * .5);
        ctx.beginPath();ctx.ellipse(Math.cos(angle) * reach, Math.sin(angle) * reach * .65,
          type === 'petals' ? 4 : 2.7, type === 'veil' ? 2.6 : 1.5, a, 0, TAU);ctx.fill();
      }
    } else if (type === 'tumble' || type === 'hooves' || type === 'furrow') {
      // Grounded accents stay low so they cannot resemble a projectile flying by.
      ctx.globalAlpha = alpha * (1 - k) * .62;ctx.fillStyle = '#d3c0a3';
      for (const side of [-1, 1]) {
        ctx.beginPath();ctx.ellipse(side * radius * (.18 + .56 * k), radius * .22,
          (2 + k * 7) * (type === 'hooves' ? .68 : 1.25), 2 + k * 2, side * .12, 0, TAU);ctx.fill();
      }
    } else if (type === 'claws') {
      ctx.globalAlpha = alpha * .88;ctx.fillStyle = '#ffe6a0';
      const reach = radius * (.32 + .46 * k);
      for (let i = 0; i < 3; i++) {
        const x = reach * (i - 1), y = (i % 2 ? -.42 : .32) * reach;
        ctx.beginPath();ctx.moveTo(x - 2, y + 2);ctx.lineTo(x + 3, y - 4);
        ctx.lineTo(x + 1, y + 3);ctx.fill();
      }
    } else if (type === 'command' || type === 'jets') {
      ctx.globalAlpha = alpha * .72;ctx.fillStyle = color;
      for (const side of [-1, 1]) {
        const y = radius * side * (.21 + .5 * k);
        ctx.save();ctx.translate(-radius * (.52 + k * .2), y);
        if (type === 'command') {
          ctx.rotate(Math.PI / 4);ctx.fillRect(-2.4,-2.4,4.8,4.8);
        } else {
          ctx.fillRect(-6,-1.2,9,2.4);ctx.fillRect(5,-1.2,3,2.4);
        }
        ctx.restore();
      }
    }
  }

  function swing(ctx, f, k) {
    const type = actors[f.style.key]?.sweep;
    const paths = sweeps[type];
    if (!paths) return false;
    const r = Math.max(19, f.r), arc = sweeping.has(type), chain = repeated.has(type);
    const grow = clamp01((arc ? .28 : .42) + k * (arc ? 1.55 : 2));
    ctx.save();
    ctx.translate(f.x, f.y - 6);
    const tilt = arc ? (k - .3) * .64 : type === 'chop' ? (1 - k) * .43 : 0;
    ctx.rotate(f.angle + tilt);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const alpha = ctx.globalAlpha;
    if (type === 'flick') goblinJabs(ctx, paths, r, k, alpha);
    else {
      swingAccent(ctx, type, r, k, f.style.color, alpha);
      twinStroke(ctx, paths, f.style.color, r, r * (arc ? .82 : .72), grow, alpha,
        type === 'passing' || type === 'chop' ? 3.5 : 2.65, chain ? .27 : 0);
    }
    ctx.restore();
    return true;
  }

  function contact(ctx, f, k) {
    const type = actors[f.style.key]?.hit;
    const paths = contacts[type];
    if (!paths) return false;
    const expressive = emphaticHits.has(type);
    const radius = Math.max(expressive ? 19 : 14, Math.min(42, f.r * .69 + 6));
    const hit = (.67 + k * .38) * radius;
    ctx.save();
    ctx.translate(f.x, f.y - 3);
    if (type !== 'tumble' && type !== 'splinter' && type !== 'nick') ctx.rotate(f.angle);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const alpha = ctx.globalAlpha;
    if (type === 'nick') goblinNicks(ctx, radius, k, alpha);
    else {
      contactAccent(ctx, type, radius, k, f.style.color, alpha);
      twinStroke(ctx, paths, f.style.color, hit, hit * .86, clamp01(.5 + k * 1.55), alpha,
        expressive ? 3.15 : 2.6, 0);
    }
    ctx.restore();
    return true;
  }

  window.CombatBody = Object.freeze({ swing, contact });
})();
