(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const PLAYBACK_RATE = .72;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const smooth = t => t * t * (3 - 2 * t);

  // Landmarks are percentages of the visible sprite. A leg records hip, knee,
  // foot and width. Other parts record a pivot, an outer tip and width.
  const grounded = {
    archer: [[40,65,30,83,17,98,7], [55,67,64,75,69,84,8], [49,43,90,23,17]],
    arkprincess: [[45,76,38,86,30,98,8], [63,76,62,88,67,93,7], [60,39,94,7,14]],
    beauty: [[53,71,50,83,35,98,9], [65,71,69,83,62,96,8], [68,35,99,2,10]],
    blackunit: [[47,62,37,77,12,98,13], [59,63,74,62,61,80,14], [64,29,96,14,18]],
    bomb: [[38,74,35,86,27,97,13], [60,75,68,82,74,93,12], [49,45,72,12,24]],
    brute: [[42,64,36,81,20,100,13], [60,66,74,74,75,88,13], [62,34,99,17,16]],
    chained: [[50,68,42,84,25,98,10], [66,69,76,74,79,92,10], [64,25,98,3,12]],
    chargemage: [[49,72,44,87,38,99,8], [60,68,60,80,66,90,7], [57,32,78,10,13]],
    crimsonblade: [[46,65,41,81,30,99,9], [57,65,69,68,67,87,10], [56,37,98,8,10]],
    crimsonqueen: [[50,69,44,85,38,95,8], [60,69,61,84,59,98,8], [66,27,95,5,13]],
    demon: [[47,63,43,79,31,100,11], [60,65,73,70,75,83,10], [64,32,97,22,13]],
    demonblade: [[45,66,38,81,28,99,10], [63,67,70,79,71,89,10], [63,44,95,12,13]],
    earthgiant: [[43,66,40,82,27,99,16], [59,62,70,70,65,87,14], [61,27,93,15,21]],
    flagmaiden: [[44,65,35,83,30,98,8], [58,64,61,81,68,91,9], [55,40,74,4,18]],
    goblin: [[38,64,29,80,11,98,9], [56,62,69,68,70,80,10], [56,41,94,9,13]],
    golem: [[38,66,32,80,25,97,13], [58,66,68,76,65,90,13], [61,27,96,12,16]],
    gunner: [[45,71,33,86,25,99,10], [60,67,68,75,75,86,10], [59,41,91,10,17]],
    harvestblade: [[49,67,42,83,34,100,9], [63,65,68,75,67,87,9], [65,40,96,7,15]],
    interceptor: [[40,61,28,79,18,100,9], [56,62,65,55,70,72,9], [58,34,98,6,11]],
    ironwall: [[38,66,28,81,15,98,12], [55,65,68,62,77,76,12], [53,41,88,10,18]],
    knight: [[46,66,38,82,26,99,9], [54,65,63,68,69,84,9], [52,40,96,9,13]],
    mandrake: [[45,74,36,86,27,98,10], [61,73,69,86,80,95,10], [66,53,93,34,16]],
    miasma: [[45,73,40,89,29,99,10], [58,72,61,89,69,99,9], [60,37,93,13,17]],
    moonhunter: [[44,64,33,80,22,99,9], [61,65,69,71,68,87,9], [56,32,90,21,19]],
    necro: [[45,73,40,90,33,98,8], [56,74,58,86,62,98,8], [62,38,94,16,17]],
    nightqueen: [[45,70,35,86,22,99,9], [58,67,67,80,74,96,8], [62,38,90,12,17]],
    ninjamaster: [[42,61,34,83,28,100,8], [56,58,69,59,63,73,9], [61,36,98,7,11]],
    oneeye: [[42,67,35,88,24,100,9], [60,65,71,68,71,85,9], [64,33,92,12,19]],
    paladin: [[42,65,29,82,21,99,9], [58,68,69,78,77,92,9], [65,40,86,41,27]],
    priestess: [[46,70,39,86,29,98,8], [54,70,59,89,65,99,7], [62,33,93,9,14]],
    ranger: [[44,64,32,84,21,99,8], [58,66,67,72,71,88,8], [57,41,89,31,18]],
    redmech: [[32,64,30,81,33,98,13], [57,62,73,68,81,84,15], [53,29,92,9,20]],
    rideronfoot: [[41,68,32,83,23,100,9], [55,66,66,68,70,84,9], [54,34,96,10,13]],
    shadow: [[43,63,34,83,27,99,9], [56,61,66,66,63,79,8], [56,36,97,7,11]],
    skel1: [[44,65,34,82,21,100,7], [55,66,63,75,66,84,7], [54,38,95,10,13]],
    skel3: [[45,65,33,78,18,99,9], [54,63,63,72,71,87,8], [32,43,23,82,12]],
    skeletons: [[49,71,36,85,27,99,6], [63,70,69,79,75,88,6], [60,48,92,14,12]],
    sleeper: [[46,68,38,80,51,99,12], [60,66,75,75,89,93,11], [56,40,65,85,10]],
    snowhealer: [[44,70,44,88,48,100,8], [60,68,61,87,68,96,8], [62,34,96,10,13]],
    sorcerer: [[42,70,34,86,23,99,9], [60,66,71,67,69,90,9], [54,47,94,10,16]],
    spearimp: [[43,67,34,79,25,94,9], [55,62,66,66,58,82,8], [61,43,98,7,13]],
    summoner: [[42,72,35,86,29,99,8], [52,74,59,88,64,98,8], [62,37,89,13,19]],
    tigers: [[41,66,26,85,18,98,9], [56,65,67,72,68,85,12], [57,37,95,11,15]],
    trident: [[45,63,41,86,35,99,9], [61,67,71,70,65,82,9], [58,39,96,6,15]],
    twinblade: [[46,65,34,81,27,100,8], [59,63,76,69,80,80,8], [57,32,97,5,13]],
    underking: [[41,70,35,88,34,99,10], [59,70,61,86,66,95,10], [64,33,97,9,16]],
    valkyrie: [[44,68,28,85,17,99,9], [64,68,69,79,77,92,10], [57,39,81,58,20]],
    wargoddess: [[45,64,34,84,22,99,8], [59,62,69,69,73,83,9], [58,35,94,5,15]],
    whiteunit: [[40,62,32,84,21,99,10], [58,62,70,66,78,81,11], [62,28,97,7,13]],
    wolves: [[42,63,29,82,20,98,13], [58,61,69,68,72,84,12], [64,34,98,48,15]],
  };

  // Rear leg, front leg, optional third leg, weapon or forward-facing head.
  const mounts = {
    centaur: { legs:[[32,62,27,78,19,100,9],[52,65,55,80,61,91,9],[65,45,79,44,86,65,9]], action:[57,24,90,5,11] },
    commander: { legs:[[48,65,49,81,45,98,10],[60,65,66,74,70,88,9]], action:[62,41,98,29,10] },
    firedrake: { legs:[[34,64,33,76,29,93,10],[62,65,65,81,65,99,11],[73,63,88,67,92,84,8]], action:[74,42,95,13,18], wings:[[53,36,21,11,24]], tails:[[32,58,8,68,13]] },
    pigpal: { legs:[[28,69,23,83,15,93,9],[48,73,50,89,57,99,9],[67,70,77,78,79,92,8]], action:[66,46,95,26,21] },
    rider: { legs:[[29,59,27,80,16,95,9],[49,64,51,82,45,100,9],[69,58,85,58,82,76,9]], action:[50,36,99,4,12], tails:[[36,46,7,39,18]] },
    shieldrider: { legs:[[26,63,21,79,16,94,9],[48,64,49,82,51,99,9],[69,59,84,62,87,78,10]], action:[58,38,93,22,16] },
    whitemech: { legs:[[35,63,27,74,15,93,10],[54,63,58,76,54,96,9],[71,53,87,57,84,71,10]], action:[53,33,97,8,12] },
  };

  const flyers = {
    beamdrake: { wings:[[46,43,19,14,25]], action:[72,48,97,17,19], tails:[[36,59,12,81,15]] },
    dragon: { wings:[[55,45,20,27,23],[62,42,89,12,16]], action:[68,49,87,36,11], tails:[[44,59,23,91,11]] },
    dragonking: { wings:[[59,49,23,21,25]], action:[72,44,97,16,16], tails:[[39,65,15,89,18]] },
    dragonrider: { wings:[[58,52,24,34,23],[74,54,87,77,13]], action:[67,36,97,10,14], tails:[[42,67,19,91,12]] },
    fairies: { wings:[[54,46,14,12,23],[54,49,10,57,11]], action:[66,39,96,24,10] },
    harpies: { wings:[[46,46,12,33,23]], action:[67,41,97,9,12] },
    harpy: { wings:[[44,39,9,36,21],[68,37,90,22,21]], action:[65,47,89,61,12] },
    nightwitch: { wings:[[52,48,17,33,18],[64,40,90,13,17]], action:[57,44,73,24,11] },
    phoenix: { wings:[[58,42,14,16,22],[61,43,92,13,21]], action:[63,42,76,26,11], tails:[[41,59,15,86,17],[35,65,29,96,12]] },
    skyvalk: { wings:[[52,49,16,26,21],[65,46,89,45,17]], action:[63,41,96,11,12] },
    soulchooser: { wings:[[49,49,16,38,21],[60,48,45,12,13]], action:[65,38,89,16,14] },
  };

  const swimmers = {
    kraken: { action:[64,43,87,13,17], tails:[[49,69,16,62,18]] },
    mermaid: { action:[60,35,94,14,10], tails:[[44,59,20,89,15]] },
    selkie: { action:[62,42,87,15,15], tails:[[44,55,14,65,17],[46,68,26,98,14]] },
    siren: { action:[65,40,96,7,11], tails:[[46,59,24,90,15],[43,54,10,51,18]] },
    songmaid: { action:[67,37,99,10,10], tails:[[52,58,15,91,17]] },
  };

  const hovering = {
    bride: { action:[63,38,91,39,18], tails:[[53,64,17,88,22]] },
    deathmage: { action:[57,35,89,8,15], tails:[[48,59,17,86,19]] },
    demonform: { action:[62,47,97,14,14], tails:[[36,52,9,73,16]] },
    heavymech: { action:[70,40,97,23,18], tails:[[44,69,36,93,12]] },
    lovegoddess: { action:[66,28,94,2,11], tails:[[51,63,14,79,19]] },
    scoutunit: { action:[64,46,96,44,14], tails:[[47,38,24,7,13],[48,58,13,63,13]] },
    spirit: { action:[67,36,98,11,11], tails:[[44,54,14,90,23]] },
    spiritgirl: { action:[68,30,99,6,10], tails:[[48,63,22,94,18],[50,45,6,52,17]] },
  };

  const emplacements = {
    blesstower:[51,40,59,9,12], cannon:[57,39,90,13,17], doomtower:[53,32,73,7,21],
    hextower:[52,38,51,11,18], magtower:[53,39,50,8,15], mandratower:[58,43,64,13,12],
    mermtower:[51,45,49,11,15], redtower:[54,33,57,8,15], skeltower:[54,42,55,11,14],
    speartower:[60,42,76,8,15], wartower:[57,37,92,16,17], watch:[51,27,81,9,15],
    wolftower:[60,45,82,28,16],
  };

  // Trace broad silhouettes to their roots so the tip and trailing edge move together.
  const outlines = {
    archer: { action:[[49,39],[63,32],[58,-2],[101,-2],[101,77],[77,78],[68,55],[49,48]] },
    ranger: { action:[[50,38],[64,30],[54,-2],[102,-2],[101,76],[77,74],[68,56],[50,51]] },
    moonhunter: { action:[[50,32],[67,26],[61,-2],[103,-2],[101,71],[79,73],[72,50],[51,45]] },
    knight: { action:[[44,39],[54,31],[88,-2],[102,-2],[102,13],[78,40],[68,51],[48,54]] },
    ironwall: { action:[[44,37],[57,22],[65,-2],[102,-2],[103,31],[78,47],[65,55],[47,54]] },
    skeletons: { action:[[57,50],[44,41],[9,30],[19,18],[61,1],[101,-2],[101,98],[81,87],[78,67],[58,62]] },
    valkyrie: { action:[[-2,23],[38,27],[51,31],[65,34],[69,44],[56,54],[35,49],[-2,45]] },
    dragon: {
      wings:[[[56,36],[58,49],[44,63],[24,80],[-3,76],[-3,15],[30,12],[50,15]],
        [[59,40],[54,29],[60,18],[71,-2],[103,-2],[103,25],[77,32],[71,43]]],
      action:[[67,41],[74,31],[83,29],[96,31],[100,45],[88,55],[71,58],[65,51]],
    },
    beamdrake: {
      wings:[[[54,37],[51,49],[38,58],[32,66],[11,69],[-2,69],[-2,-2],[51,-2],[57,11]]],
      action:[[68,42],[73,30],[78,20],[100,3],[103,30],[94,48],[77,53],[70,51]],
    },
    dragonking: {
      wings:[[[64,46],[59,54],[47,57],[34,66],[20,77],[-2,77],[-2,-2],[53,-2],[66,17]]],
      action:[[72,43],[54,35],[61,22],[65,11],[61,-3],[103,-3],[103,39],[96,45],[87,53],[75,53]],
    },
    dragonrider: {
      wings:[[[59,44],[60,54],[45,63],[22,79],[-2,84],[-2,24],[19,23],[50,35]],
        [[72,51],[89,49],[103,54],[103,95],[79,96],[69,70]]],
    },
    harpy: {
      wings:[[[45,33],[49,45],[35,57],[28,79],[-2,92],[-2,-2],[40,-2],[40,22]],
        [[67,39],[73,27],[70,18],[70,-2],[103,-2],[103,48],[84,55],[74,47]]],
      action:[[61,43],[67,37],[77,40],[93,55],[99,69],[87,74],[65,62]],
    },
    harpies: {
      wings:[[[44,40],[48,50],[41,61],[29,78],[-2,92],[-2,0],[40,-2],[41,22]]],
    },
    fairies: {
      wings:[[[57,42],[50,54],[37,49],[27,41],[-2,37],[-2,-2],[44,-2],[52,18]],
        [[52,49],[54,61],[36,72],[-2,71],[-2,37],[25,41],[37,47]]],
    },
    phoenix: {
      wings:[[[60,41],[59,56],[45,59],[28,57],[7,44],[-2,28],[-2,-2],[44,-2],[54,17]],
        [[65,41],[76,30],[82,17],[83,-3],[102,-2],[103,36],[92,50],[77,59],[65,55]]],
      action:[[57,41],[61,29],[66,23],[83,20],[83,40],[77,47],[63,52]],
      tails:[[[50,55],[58,61],[46,73],[31,90],[-2,95],[-2,64],[24,55]],
        [[47,68],[49,82],[38,103],[-2,103],[2,85],[24,81]]],
    },
    kraken: { tails:[[[48,63],[54,69],[43,76],[29,79],[10,78],[-2,77],[-2,50],[25,49],[40,55]]] },
    skyvalk: { wings:[[[55,39],[56,55],[43,65],[29,79],[-2,80],[-2,-2],[45,-2],[57,16]],
      [[65,42],[77,25],[101,19],[103,66],[90,79],[73,72],[65,54]]] },
  };

  const heavyFeet = new Set(['blackunit','bomb','brute','earthgiant','golem','ironwall','oneeye','redmech','underking','whiteunit']);
  const lightFeet = new Set(['goblin','spearimp','skeletons','skel1','skel3','shadow','ninjamaster','interceptor']);
  const gaits = {
    foot: { reach:.105, lift:.075, body:.018, support:.58 }, light: { reach:.125, lift:.10, body:.026, support:.50 },
    heavy: { reach:.075, lift:.041, body:.013, support:.66 }, mount: { reach:.13, lift:.072, body:.022, support:.51 },
  };
  const individualGaits = {
    goblin:{reach:.159,lift:.137,body:.032,support:.47},
    spearimp:{reach:.148,lift:.115,body:.027,support:.53},
    skeletons:{reach:.157,lift:.131,body:.019,support:.57},
    skel1:{reach:.165,lift:.142,body:.021,support:.56},
    skel3:{reach:.146,lift:.119,body:.018,support:.61},
    wolves:{reach:.156,lift:.119,body:.025,support:.49},
  };
  const clips = {
    swing: [-.35,.55,.035,.29], chop: [-.53,.62,.022,.35], jab: [-.10,.13,.105,.25],
    flick: [-.29,.34,.14,.25], thrust: [-.18,.24,.14,.29],
    arrow: [-.21,.15,.039,.28], throw: [-.43,.43,.07,.30], gun: [-.15,.13,-.085,.33],
    cast: [-.18,.28,.028,.32], breath: [-.16,.14,.047,.36],
  };
  const travelClips = {
    cut:'swing', sweep:'swing', double:'swing', slam:'chop', snap:'jab', lance:'jab', jab:'jab',
    pounce:'jab', hop:'jab', arrow:'arrow', javelin:'throw', needle:'arrow', lob:'gun',
    ray:'gun', flame:'breath', fan:'breath', feather:'cast', orb:'cast', orbit:'cast',
    bolt:'cast', spiral:'cast', pulse:'cast', ripple:'cast', rise:'cast', pool:'cast', chain:'throw',
  };
  const attacksByActor = {
    archer:'arrow', ranger:'arrow', moonhunter:'arrow', gunner:'gun', cannon:'gun',
    heavymech:'gun', scoutunit:'gun', whiteunit:'gun', chargemage:'cast', sorcerer:'cast',
    dragon:'breath', firedrake:'breath', dragonking:'breath', beamdrake:'breath',
    goblin:'flick', skeletons:'thrust', skel1:'thrust', wolves:'flick',
  };
  // Windup and contact angles relative to the action, then strike and recovery in seconds.
  const phrasing = {
    archer:[1.00,.67,.041,.24], arkprincess:[1.14,.87,.097,.34], beamdrake:[.72,.66,.054,.26],
    beauty:[.72,.90,.105,.37], blackunit:[.93,.63,.049,.26], blesstower:[.64,.63,.118,.40],
    bomb:[.72,.88,.097,.29], bride:[1.21,1.30,.106,.43], brute:[1.22,1.10,.107,.40],
    cannon:[1.08,.95,.045,.38], centaur:[.83,.98,.061,.28], chained:[1.27,.86,.071,.37],
    chargemage:[1.32,.69,.069,.38], commander:[1.07,.80,.087,.32], crimsonblade:[.90,1.16,.062,.33],
    crimsonqueen:[.93,.76,.112,.36], deathmage:[1.15,.78,.096,.32], demon:[.89,1.07,.062,.33],
    demonblade:[1.26,1.03,.085,.38], demonform:[.84,1.08,.063,.29], doomtower:[1.14,.74,.067,.44],
    dragon:[1.01,1.11,.088,.34], dragonking:[.92,.98,.112,.46], dragonrider:[1.16,1.08,.086,.35],
    earthgiant:[1.28,1.16,.126,.45], fairies:[.54,.75,.056,.22], firedrake:[.93,.90,.103,.39],
    flagmaiden:[1.13,.86,.078,.33], goblin:[.68,.85,.042,.22], golem:[1.19,1.02,.111,.43],
    gunner:[1.17,1.13,.043,.43], harpies:[.85,.87,.066,.25], harpy:[.91,1.04,.058,.24],
    harvestblade:[1.10,1.27,.086,.37], heavymech:[1.04,.90,.050,.48], hextower:[.65,.78,.091,.28],
    interceptor:[.88,1.13,.063,.31], ironwall:[.84,.72,.118,.43], knight:[1.12,1.11,.066,.31],
    kraken:[1.09,1.24,.074,.36], lovegoddess:[.80,.87,.110,.34], magtower:[.68,.58,.075,.33],
    mandrake:[.85,1.01,.086,.34], mandratower:[.72,.91,.100,.35], mermaid:[.82,.80,.074,.28],
    mermtower:[.63,.74,.111,.40], miasma:[.95,.74,.103,.37], moonhunter:[1.24,.81,.055,.32],
    necro:[1.11,.96,.088,.35], nightqueen:[1.16,.93,.094,.39], nightwitch:[.76,.83,.087,.29],
    ninjamaster:[.73,1.18,.048,.27], oneeye:[1.10,1.20,.093,.33], paladin:[.91,.83,.090,.38],
    phoenix:[1.02,1.04,.084,.36], pigpal:[1.07,1.02,.090,.32], priestess:[.88,.82,.107,.34],
    ranger:[.75,.61,.034,.21], redmech:[1.10,1.03,.073,.36], redtower:[.52,.55,.030,.21],
    rider:[1.13,1.20,.060,.31], rideronfoot:[1.05,1.09,.064,.30], scoutunit:[.33,.33,.029,.13],
    selkie:[.74,.84,.082,.32], shadow:[.80,1.01,.055,.25], shieldrider:[.92,.77,.078,.34],
    siren:[1.05,1.02,.084,.36], skel1:[.78,.88,.052,.25], skel3:[1.04,1.08,.073,.30],
    skeletons:[.73,.82,.047,.24], skeltower:[.72,.63,.110,.36], skyvalk:[1.13,1.24,.079,.38],
    sleeper:[1.26,1.17,.116,.41], snowhealer:[.87,.75,.099,.33], songmaid:[.75,1.02,.098,.35],
    sorcerer:[1.06,.83,.083,.33], soulchooser:[1.11,1.14,.077,.35], spearimp:[1.05,1.13,.058,.28],
    speartower:[.68,.67,.084,.32], spirit:[.62,.57,.063,.25], spiritgirl:[.76,.89,.061,.23],
    summoner:[1.17,.90,.104,.40], tigers:[.81,1.09,.066,.30], trident:[1.03,1.17,.064,.35],
    twinblade:[.88,1.19,.053,.34], underking:[1.30,1.10,.120,.46], valkyrie:[1.15,1.23,.079,.37],
    wargoddess:[1.08,1.08,.067,.33], wartower:[.56,.83,.109,.42], watch:[.59,.55,.035,.23],
    whitemech:[.84,.98,.061,.29], whiteunit:[.79,.88,.049,.27], wolftower:[.69,.83,.092,.36], wolves:[.87,1.17,.070,.28],
  };
  const flightRhythm = {
    beamdrake:[7.2,.25], dragon:[8.4,.30], dragonking:[6.3,.24], dragonrider:[8.2,.26],
    fairies:[17,.23], harpies:[11.4,.26], harpy:[12.2,.28], nightwitch:[7.7,.18],
    phoenix:[8.8,.33], skyvalk:[9.2,.25], soulchooser:[6.9,.20],
  };
  const swimRhythm = {kraken:[5.3,.21],mermaid:[8.2,.28],selkie:[6.6,.23],siren:[6.2,.26],songmaid:[5.9,.24]};
  const leaps = {bomb:.10,bride:.10,goblin:.054,interceptor:.15,oneeye:.08,pigpal:.15,wolves:.12};
  const bowHands = {archer:[40,42,27,41,7],ranger:[45,44,32,43,7],moonhunter:[43,36,26,36,8]};
  const shotSockets = {
    archer:[86,34], ranger:[89,33], moonhunter:[93,24], spearimp:[96,7], wargoddess:[92,8],
    cannon:[93,10], gunner:[92,12], doomtower:[64,13], heavymech:[93,25], watch:[54,26],
    dragon:[86,38], dragonking:[95,25], firedrake:[95,20], beamdrake:[94,23], scoutunit:[86,47],
    mermaid:[90,16], songmaid:[87,16], snowhealer:[80,21], priestess:[89,17],
  };

  const rigs = new WeakMap();
  const actionStates = new WeakMap();
  const relaxed = Object.freeze({rotation:0,reach:0,body:0,air:0});
  const point = (x, y) => ({x,y});
  const rotate = (v, angle) => point(v.x * Math.cos(angle) - v.y * Math.sin(angle), v.x * Math.sin(angle) + v.y * Math.cos(angle));
  const between = (a, b) => point(b.x-a.x,b.y-a.y);
  const angle = v => Math.atan2(v.y,v.x);
  const length = v => Math.hypot(v.x,v.y);
  const turn = (from,to) => Math.atan2(Math.sin(to-from),Math.cos(to-from));

  function canvas(width, height) {
    const surface = document.createElement('canvas');
    surface.width = width;
    surface.height = height;
    return surface;
  }

  function visibleBounds(image) {
    const width=image.naturalWidth, height=image.naturalHeight;
    const surface=canvas(width,height), context=surface.getContext('2d',{willReadFrequently:true});
    context.drawImage(image,0,0);
    const pixels=context.getImageData(0,0,width,height).data;
    let left=width, right=0, top=height, bottom=0;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      if(pixels[(y*width+x)*4+3]<24)continue;
      left=Math.min(left,x); right=Math.max(right,x);
      top=Math.min(top,y); bottom=Math.max(bottom,y);
    }
    return left<=right?{left,top,width:right-left+1,height:bottom-top+1}:{left:0,top:0,width,height};
  }

  function actorParts(key, entity) {
    if(emplacements[key])return {role:'tower',action:emplacements[key]};
    if(flyers[key])return {role:'flight',...flyers[key]};
    if(swimmers[key])return {role:'swim',...swimmers[key]};
    if(hovering[key])return {role:'hover',...hovering[key]};
    if(mounts[key])return {role:'mount',...mounts[key]};
    const [near,far,action]=grounded[key]||[[42,66,35,83,26,98,9],[58,65,69,73,70,91,9],[58,41,92,12,14]];
    const footRole=heavyFeet.has(key)?'heavy':lightFeet.has(key)?'light':'foot';
    return entity.isStruct?{role:'tower',action:[55,40,64,12,16]}:{role:footRole,legs:[near,far],action};
  }

  function partPath(start, end, width, extra) {
    const vector=between(start,end), distance=Math.max(1,length(vector));
    const axis=point(vector.x/distance,vector.y/distance), side=point(-axis.y,axis.x);
    const move=(origin,along,across)=>point(origin.x+axis.x*along+side.x*across,origin.y+axis.y*along+side.y*across);
    return [move(start,-width*.56,-width*.62),move(start,-width*.56,width*.62),
      move(end,extra,width),move(end,extra,-width)];
  }

  function cutPart(image, bodyContext, start, end, width, corners, overlap) {
    const path=new Path2D();
    corners.forEach(({x,y},i)=>i?path.lineTo(x,y):path.moveTo(x,y));
    path.closePath();
    const left=Math.max(0,Math.floor(Math.min(...corners.map(p=>p.x))-1));
    const top=Math.max(0,Math.floor(Math.min(...corners.map(p=>p.y))-1));
    const right=Math.min(image.naturalWidth,Math.ceil(Math.max(...corners.map(p=>p.x))+1));
    const bottom=Math.min(image.naturalHeight,Math.ceil(Math.max(...corners.map(p=>p.y))+1));
    const surface=canvas(Math.max(1,right-left),Math.max(1,bottom-top));
    const g=surface.getContext('2d');
    g.translate(-left,-top);
    g.clip(path);
    g.drawImage(image,0,0);

    // Keep the original pixels around each joint. The overlap lets the limb
    // rotate underneath the adjoining armour, skin or feathers without a gap.
    bodyContext.save();
    bodyContext.clip(path);
    bodyContext.globalCompositeOperation='destination-out';
    const joint=new Path2D();
    joint.rect(left,top,right-left,bottom-top);
    joint.moveTo(start.x+width*overlap,start.y);
    joint.arc(start.x,start.y,width*overlap,0,TAU);
    bodyContext.fill(joint,'evenodd');
    bodyContext.restore();
    return {surface,left,top,start,end};
  }

  function removeLoosePixels(surface, context) {
    const {width,height}=surface;
    const bitmap=context.getImageData(0,0,width,height), pixels=bitmap.data;
    const visited=new Uint8Array(width*height), queue=new Int32Array(width*height);
    let changed=false;
    for(let i=0;i<visited.length;i++){
      if(visited[i]||pixels[i*4+3]<12)continue;
      let head=0, tail=1;
      visited[i]=1;
      queue[0]=i;
      while(head<tail){
        const p=queue[head++], x=p%width, y=(p-x)/width;
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
          const nx=x+dx, ny=y+dy;
          if(nx<0||nx>=width||ny<0||ny>=height)continue;
          const next=ny*width+nx;
          if(visited[next]||pixels[next*4+3]<12)continue;
          visited[next]=1;
          queue[tail++]=next;
        }
      }
      if(tail<=Math.max(9,Math.round(width*height*.0016))){
        for(let j=0;j<tail;j++)pixels[queue[j]*4+3]=0;
        changed=true;
      }
    }
    if(changed)context.putImageData(bitmap,0,0);
  }

  function prepare(entity, image) {
    const cached=rigs.get(image);
    if(cached)return cached;
    const bounds=visibleBounds(image);
    const body=canvas(image.naturalWidth,image.naturalHeight), bodyContext=body.getContext('2d');
    bodyContext.drawImage(image,0,0);
    const {role,legs=[],wings=[],tails=[],action}=actorParts(entity.key,entity);
    const mask=outlines[entity.key];
    const local=(x,y)=>point(bounds.left+bounds.width*x/100,bounds.top+bounds.height*y/100);
    const size=width=>Math.min(bounds.width,bounds.height)*width/100;
    const segment=(p,q,w,extra,polygon,overlap=.63)=>{
      const radius=size(w);
      return cutPart(image,bodyContext,p,q,radius,polygon?.map(([x,y])=>local(x,y))||partPath(p,q,radius,extra*radius),overlap);
    };
    const single=([ax,ay,bx,by,w],extra,polygon,overlap)=>segment(local(ax,ay),local(bx,by),w,extra,polygon,overlap);
    const legsRendered=legs.map(([hx,hy,kx,ky,fx,fy,w])=>{
      const hip=local(hx,hy), knee=local(kx,ky), foot=local(fx,fy);
      return {upper:segment(hip,knee,w,.42), lower:segment(knee,foot,w*.88,.61)};
    });
    const result={
      body,bounds,role,legs:legsRendered,
      wings:wings.map((piece,i)=>single(piece,.65,mask?.wings?.[i],.83)),
      tails:tails.map((piece,i)=>single(piece,.61,mask?.tails?.[i])),
      action:single(action,1.2,mask?.action),
      drawHand:bowHands[entity.key]?single(bowHands[entity.key],.58):null,
    };
    removeLoosePixels(body,bodyContext);
    rigs.set(image,result);
    return result;
  }

  function drawPart(ctx, part, rotation=0, dx=0, dy=0) {
    ctx.save();
    ctx.translate(part.start.x+dx,part.start.y+dy);
    ctx.rotate(rotation);
    ctx.drawImage(part.surface,part.left-part.start.x,part.top-part.start.y);
    ctx.restore();
  }

  function drawLeg(ctx, leg, stepX, stepY) {
    const {upper,lower}=leg;
    const shin=between(lower.start,lower.end), thigh=between(upper.start,upper.end);
    const a=length(thigh), b=length(shin);
    const goal=between(upper.start,lower.end);
    goal.x+=stepX;
    goal.y+=stepY;
    const distance=clamp(length(goal),Math.abs(a-b)+.01,a+b-.01);
    const bend=Math.sign(thigh.x*shin.y-thigh.y*shin.x)||1;
    const aim=angle(goal);
    const kneeAngle=aim-bend*Math.acos(clamp((a*a+distance*distance-b*b)/(2*a*distance),-1,1));
    const knee=rotate(point(a,0),kneeAngle);
    const ankle=point(Math.cos(aim)*distance-knee.x,Math.sin(aim)*distance-knee.y);
    drawPart(ctx,upper,turn(angle(thigh),kneeAngle));
    drawPart(ctx,lower,turn(angle(shin),angle(ankle)),knee.x-thigh.x,knee.y-thigh.y);
  }

  function actionClip(entity, cue, time, start) {
    const attack=entity.attackPose;
    const age=attack?time-attack.at:Infinity;
    const style=cue?.style??attack?.style;
    if(!style)return relaxed;
    const travel=style.travel;
    const clip=attacksByActor[entity.key]||travelClips[travel]||(entity.proj?'cast':'swing');
    const [loaded,contact,forward,defaultDuration]=clips[clip];
    const [windupWeight,strikeWeight,strokeTime,baseDuration]=phrasing[entity.key]||[1,1,.074,defaultDuration];
    // Give the return more time while keeping a quick strike close to the actual hit.
    const duration=Math.min(baseDuration/PLAYBACK_RATE,entity.atk>0?entity.atk*.94:Infinity);
    const contactTime=Math.min(strokeTime/Math.sqrt(PLAYBACK_RATE),duration*.6);
    const loadAngle=loaded*windupWeight, contactAngle=contact*strikeWeight;
    const contactReach=forward*strikeWeight, leap=leaps[entity.key]||0;
    let recovery=relaxed;
    if(age>=0&&age<duration){
      const startRecovery=attack.prepared?0:contactTime;
      const strike=attack.prepared?1:smooth(clamp(age/contactTime,0,1));
      const settle=smooth(clamp((age-startRecovery)/(duration-startRecovery),0,1));
      const second=travel==='double'?Math.sin(settle*TAU)*.16:0;
      const air=leap*(attack.prepared?1-settle:Math.sin(Math.PI*age/duration));
      recovery={
        rotation:(start.rotation+(contactAngle-start.rotation)*strike+second)*(1-settle),
        reach:(start.reach+(contactReach-start.reach)*strike)*(1-settle),
        body:(start.body+(-.012-start.body)*strike)*(1-settle),air,
      };
    }
    if(!cue)return recovery;
    const swing=cue.duration?Math.min(.58,contactTime/cue.duration):0;
    const load=smooth(clamp(cue.progress/(1-swing),0,1));
    const strike=swing?smooth(clamp((cue.progress-1+swing)/swing,0,1)):0;
    return {
      rotation:(recovery.rotation*(1-load)+loadAngle*load)*(1-strike)+contactAngle*strike,
      reach:(recovery.reach*(1-load)-.024*load)*(1-strike)+contactReach*strike,
      body:(recovery.body*(1-load)+.015*load)*(1-strike)-.012*strike,
      air:recovery.air*(1-load)+leap*strike,
    };
  }

  function actionPose(entity, cue, time) {
    const previous=actionStates.get(entity);
    const attack=entity.attackPose;
    const recent=previous&&time>=previous.time&&time-previous.time<.18;
    const start=recent?(attack===previous.attack?previous.start:previous.pose):relaxed;
    let pose=actionClip(entity,cue,time,start);
    if(pose===relaxed&&recent){
      const factor=Math.exp(-(time-previous.time)*22*PLAYBACK_RATE);
      const last=previous.pose;
      if(Math.abs(last.rotation)+Math.abs(last.reach)+Math.abs(last.body)>.002){
        pose={rotation:last.rotation*factor,reach:last.reach*factor,body:last.body*factor,air:0};
      }
    }
    actionStates.set(entity,{attack,pose,start,time});
    return pose;
  }

  function motionPhase(entity,time) {
    const rhythm=flightRhythm[entity.key]||swimRhythm[entity.key];
    return time*(rhythm?.[0]??6)*PLAYBACK_RATE+entity.id*.69;
  }

  function motionOffsets(rig,entity,time,cue,clip){
    const {role,bounds}=rig;
    const gait=individualGaits[entity.key]||gaits[role];
    const stride=entity.motionState?.stride||0;
    const planted=entity.attackPose?.prepared&&time-entity.attackPose.at<.09;
    const pace=(entity.motionState?.pace||0)*(cue?1-smooth(cue.progress):planted?0:1);
    const beat=motionPhase(entity,time);
    const legBody=gait?-(Math.sin(stride)**2)*gait.body*pace:0;
    const float=role==='flight'?-Math.cos(beat)*.036:role==='hover'?-.025*Math.cos(beat):0;
    const bodyY=bounds.height*(legBody+float+clip.body);
    const bodyX=role==='tower'?0:bounds.width*clip.reach*.43;
    const armSwing=gait&&role!=='mount'?Math.sin(stride+.7)*pace*.10:0;
    const drift=role==='swim'?Math.sin(beat+.5)*.07:0;
    return {gait,stride,pace,beat,bodyX,bodyY,armAngle:clip.rotation+armSwing+drift,
      recoil:role==='tower'?clip.reach*bounds.width*.3:0};
  }

  function releasePoint(entity,image,x,y,scale,time){
    const rig=prepare(entity,image), {bounds,action}=rig;
    const clip=actionClip(entity,null,time,relaxed);
    const {bodyX,bodyY,armAngle,recoil}=motionOffsets(rig,entity,time,null,clip);
    const coords=shotSockets[entity.key];
    const muzzle=coords?point(bounds.left+bounds.width*coords[0]/100,bounds.top+bounds.height*coords[1]/100):action.end;
    const offset=rotate(between(action.start,muzzle),armAngle);
    return point(x+(bodyX+action.start.x+recoil+offset.x)*scale,
      y+(bodyY-bounds.height*clip.air+action.start.y+offset.y)*scale);
  }

  function paint(ctx, entity, image, x, y, scale, time, cue) {
    const rig=prepare(entity,image), {role,bounds,action}=rig;
    const amplitude=(flightRhythm[entity.key]||swimRhythm[entity.key])?.[1]??.14;
    const clip=actionPose(entity,cue,time);
    const {gait,stride,pace,beat,bodyX,bodyY,armAngle,recoil}=motionOffsets(rig,entity,time,cue,clip);
    if(gait&&pace<.006&&clip.rotation===0&&clip.air===0){
      ctx.drawImage(image,x,y,image.naturalWidth*scale,image.naturalHeight*scale);
      return;
    }
    ctx.save();
    ctx.translate(x+bodyX*scale,y+(bodyY-bounds.height*clip.air)*scale);
    ctx.scale(scale,scale);
    for(const [index,tail] of rig.tails.entries()){
      const sweep=role==='swim'?amplitude:role==='mount'?.12:.13;
      drawPart(ctx,tail,Math.sin((gait?stride:beat)-index*.85)*sweep*(gait ? .6+.4*pace : 1));
    }
    for(const [index,wing] of rig.wings.entries()){
      const side=wing.end.x>=wing.start.x?1:-1;
      drawPart(ctx,wing,side*Math.sin(beat-index*.48)*amplitude);
    }
    for(const [index,leg] of rig.legs.entries()){
      const offset=index===1?.5:index*.24;
      const cycle=(stride/TAU+offset)%1;
      const recovery=clamp((cycle-gait.support)/(1-gait.support),0,1);
      const offsetX=1-2*smooth(Math.min(1,cycle/gait.support))+2*smooth(recovery);
      const reach=offsetX*gait.reach*bounds.width*pace;
      const lift=Math.sin(Math.PI*recovery)*gait.lift*bounds.height*pace;
      drawLeg(ctx,leg,reach-bodyX,-lift-bodyY);
    }
    ctx.drawImage(rig.body,0,0);
    drawPart(ctx,action,armAngle,recoil);
    if(rig.drawHand){
      drawPart(ctx,rig.drawHand,-clip.rotation*2.05,Math.min(0,clip.reach)*bounds.width*1.2);
    }
    ctx.restore();
  }

  window.CombatAnimation=Object.freeze({paint,motionPhase,releasePoint});
})();
