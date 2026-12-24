(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const PLAYBACK_RATE = .72;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const smooth = t => t * t * (3 - 2 * t);

  // Landmarks are percentages of the visible sprite. A leg records hip, knee,
  // foot and width. Other parts record a pivot, an outer tip and width.
  const grounded = {
    archer: [[36,65,20,79,16,96,7], [51,61,62,71,64,83,8], [49,43,90,23,17]],
    arkprincess: [[49,70,42,83,36,97,8], [65,67,60,77,66,87,7], [60,39,94,7,14]],
    beauty: [[51,70,45,85,38,97,8], [67,63,64,77,58,91,8], [68,35,99,2,10]],
    blackunit: [[47,62,37,77,12,98,13], [59,63,74,62,61,80,14], [64,29,96,14,18]],
    bomb: [[36,71,29,83,21,96,14], [68,68,74,74,82,82,11], [49,45,72,12,24]],
    brute: [[42,64,36,81,20,100,13], [60,66,74,74,75,88,13], [62,34,99,17,16]],
    chained: [null, [63,57,68,68,78,86,8], [64,25,98,3,12]],
    chargemage: [[42,67,32,82,29,96,8], [55,64,57,75,62,82,7], [57,32,90,7,13]],
    crimsonblade: [[46,65,41,81,30,99,9], [57,65,69,68,67,87,10], [56,37,98,8,10]],
    crimsonqueen: [[62,59,57,76,53,98,7], [65,61,62,76,66,89,6], [66,27,95,5,13]],
    demon: [[46,62,39,77,30,96,11], [61,60,72,65,80,75,10], [68,32,98,21,13]],
    demonblade: [[45,66,38,81,28,99,10], [63,62,64,71,66,81,8], [63,44,95,12,13]],
    earthgiant: [null, [54,53,65,65,73,79,13], [58,35,27,91,23]],
    flagmaiden: [[40,64,35,82,34,97,7], [59,62,55,74,59,88,7], [26,61,1,26,9]],
    goblin: [[35,62,22,78,13,95,9], [55,57,65,61,66,75,9], [56,41,94,9,13]],
    golem: [[36,65,28,82,24,97,14], [62,58,65,72,73,82,14], [61,27,96,12,16]],
    gunner: [[42,67,29,83,22,96,10], [58,56,64,68,69,77,10], [59,41,91,10,17]],
    harvestblade: [[49,67,42,83,34,100,9], [63,65,68,75,67,87,9], [65,40,96,7,15]],
    interceptor: [[41,59,32,70,20,97,8], [52,50,74,47,52,67,8], [58,34,98,6,11]],
    ironwall: [[38,66,28,81,15,98,12], [55,65,68,62,77,76,12], [53,41,88,10,18]],
    knight: [[46,66,38,82,26,99,9], [54,65,63,68,69,84,9], [52,40,96,9,13]],
    mandrake: [[56,70,47,79,38,97,9], [66,69,76,73,88,91,8], [66,53,93,34,16]],
    miasma: [[43,66,40,81,34,96,9], [35,66,24,76,13,89,8], [60,37,93,13,17]],
    moonhunter: [[41,62,26,82,18,96,8], [55,53,61,70,62,83,8], [56,32,90,21,19]],
    necro: [[43,72,37,86,34,98,8], [62,66,62,79,64,91,7], [69,22,99,6,10]],
    nightqueen: [[47,65,37,83,29,97,8], [57,59,59,72,62,80,8], [62,38,90,12,17]],
    ninjamaster: [[42,61,34,83,28,100,8], [56,58,69,59,63,73,9], [61,36,98,7,11]],
    oneeye: [[42,67,35,88,24,100,9], [60,65,71,68,71,85,9], [64,33,92,12,19]],
    paladin: [[42,65,29,82,21,99,9], [58,68,69,78,77,92,9], [65,40,88,8,15]],
    priestess: [[49,72,44,86,40,97,7], null, [62,33,93,9,14]],
    ranger: [[44,64,32,84,21,99,8], [58,66,67,72,71,88,8], [57,41,89,31,18]],
    redmech: [[32,64,30,81,33,98,13], [57,62,73,68,81,84,15], [53,29,92,9,20]],
    rideronfoot: [[41,68,32,83,23,100,9], [55,66,66,68,70,84,9], [54,34,96,10,13]],
    shadow: [[35,62,21,75,10,97,8], [57,46,66,55,66,65,7], [56,36,97,7,11]],
    skel1: [[44,65,34,82,21,100,7], [55,66,63,75,66,84,7], [54,38,95,10,13]],
    skel3: [[32,58,28,69,13,94,8], [60,54,55,64,62,71,8], [32,43,23,82,12]],
    skeletons: [[44,65,37,81,23,96,6], [55,63,78,70,76,85,6], [73,47,97,2,9]],
    sleeper: [[51,54,57,68,65,96,10], [49,54,42,72,39,89,9], [48,32,98,9,11]],
    snowhealer: [[48,68,44,82,42,97,8], [62,65,66,80,65,91,8], [62,34,96,10,13]],
    sorcerer: [[42,70,34,86,23,99,9], [60,66,71,67,69,90,9], [54,47,94,10,16]],
    spearimp: [[37,61,21,77,13,94,8], [38,60,45,66,51,79,9], [61,43,98,7,13]],
    summoner: [[45,71,38,85,34,97,8], null, [62,37,89,13,19]],
    tigers: [[34,63,21,76,9,97,9], [54,57,64,64,66,77,9], [57,38,95,14,15]],
    trident: [[45,63,41,86,35,99,9], [61,67,71,70,65,82,9], [58,39,96,6,15]],
    twinblade: [[47,58,30,77,15,96,8], [59,53,76,54,83,66,8], [57,32,97,5,13]],
    underking: [[42,68,35,83,28,98,9], [59,64,65,74,68,83,7], [64,33,97,9,16]],
    valkyrie: [[49,63,35,74,20,94,11], [64,60,70,72,73,85,10], [57,36,29,39,11]],
    wargoddess: [[45,64,34,84,22,99,8], [59,62,69,69,73,83,9], [58,35,94,5,15]],
    whiteunit: [[54,54,41,74,25,95,10], [57,51,73,57,85,68,11], [62,28,97,7,13]],
    wolves: [[42,63,29,82,20,98,13], [58,61,69,68,72,84,12], [65.2,31.5,97.8,47.6,13]],
  };

  // Rear leg, front leg, optional third leg, weapon or forward-facing head.
  const mounts = {
    centaur: { legs:[[32,62,27,78,27,98,9],[62,55,87,55,79,72,9],[64,48,88,39,95,57,8]], action:[57,24,90,5,11] },
    commander: { legs:[[48,65,49,81,45,98,10],[70,59,79,70,86,82,9]], action:[62,41,98,29,10] },
    firedrake: { legs:[[34,64,33,76,29,93,10],[62,65,65,81,65,99,11],[73,63,88,67,92,84,8]], action:[74,42,95,13,18], wings:[[53,36,21,11,24]], tails:[[32,58,8,68,13]] },
    pigpal: { legs:[[28,69,23,83,15,93,9],[48,73,50,89,57,99,9],[67,70,77,78,79,92,8]], action:[66,46,95,26,21] },
    rider: { legs:[[31,66,23,83,19,98,9],[66,55,75,63,67,76,9],[34,69,31,83,38,92,7]], action:[50,36,99,4,12], tails:[[36,46,7,39,18]] },
    shieldrider: { legs:[[35,62,26,80,24,98,9],[68,61,64,77,64,93,9],[81,57,93,61,84,74,8]], action:[43,34,53,75,16] },
    whitemech: { legs:[[35,61,19,79,14,96,10],[65,52,90,55,73,73,10]], action:[53,33,97,8,12] },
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
    bride: { action:[63,38,91,39,18], tails:[[54,58,20,84,25],[43,24,10,30,15]] },
    deathmage: { action:[57,35,89,8,15], tails:[[48,59,17,86,19]] },
    demonform: { action:[62,47,97,14,14], tails:[[36,52,9,73,16]] },
    heavymech: { action:[70,40,97,23,18], tails:[[44,69,36,93,12]] },
    lovegoddess: { action:[66,28,94,2,11], tails:[[51,63,14,79,19]] },
    scoutunit: { action:[64,46,96,44,14], tails:[[47,38,24,7,13],[48,58,13,63,13]] },
    spirit: { action:[67,36,98,11,11], tails:[[44,54,14,90,23]] },
    spiritgirl: { action:[68,30,99,6,10], tails:[[48,63,22,94,18],[50,45,6,52,17]] },
  };

  const emplacements = {
    blesstower:[50,52,50,33,12], cannon:[50,32,50,62,14], doomtower:[49,37,48,18,17],
    hextower:[50,34,50,4,15], magtower:[50,37,50,12,15], mandratower:[49,47,49,23,18],
    mermtower:[53,52,61,20,14], redtower:[50,40,50,8,13], skeltower:[51,37,51,17,14],
    speartower:[46,20,67,9,8], wartower:[38,24,91,30,17], watch:[49,39,49,18,10],
    wolftower:[52,49,52,29,15],
  };
  const trailingCloth={
    arkprincess:[47,62,12,90,15], beauty:[43,63,14,91,14], chained:[48,63,25,89,13],
    commander:[47,59,20,82,15], crimsonqueen:[45,63,27,91,15], demonblade:[43,61,13,86,13],
    harvestblade:[46,60,17,86,11], mandrake:[54,39,24,17,17], miasma:[48,58,25,91,15], moonhunter:[45,59,19,78,11],
    necro:[38,56,9,69,13], nightqueen:[46,58,20,91,11], priestess:[42,66,22,89,12], ranger:[41,59,13,82,12],
    snowhealer:[37,54,18,76,14], sorcerer:[43,60,21,91,12], summoner:[40,64,15,92,12], underking:[43,61,20,91,14],
  };
  const secondaryWeapons={demon:[53,45,36,62,10]};
  const articulatedFlags={
    skeletons:{piece:[91,23,16,32,13],shape:[[91,6],[91,36],[75,41],[68,32],[57,37],[48,32],[32,41],[2,43],[-3,22],[32,11],[73,9]]},
    flagmaiden:{piece:[66,17,100,33,14],shape:[[66,9],[83,8],[102,17],[103,48],[81,45],[67,39]]},
  };

  // Trace broad silhouettes to their roots so the tip and trailing edge move together.
  const outlines = {
    necro:{action:[[65,18],[76,16],[96,1],[101,3],[94,16],[84,22],[82,35],[70,34]]},
    bride:{tails:[[[51,53],[63,61],[67,78],[64,94],[51,103],[18,103],[-2,87],[-2,68],[9,63],[14,54],[26,57],[38,59]],
      [[44,19],[36,13],[29,15],[19,14],[15,20],[8,20],[-3,33],[-2,39],[7,32],[18,34],[29,38],[36,33],[43,29]]]},
    archer: { action:[[49,39],[63,32],[58,-2],[101,-2],[101,77],[77,78],[68,55],[49,48]] },
    ranger: { action:[[50,38],[64,30],[54,-2],[102,-2],[101,76],[77,74],[68,56],[50,51]] },
    moonhunter: { action:[[50,32],[67,26],[61,-2],[103,-2],[101,71],[79,73],[72,50],[51,45]] },
    knight: { action:[[44,39],[54,31],[88,-2],[102,-2],[102,13],[78,40],[68,51],[48,54]] },
    paladin:{action:[[62,20],[68,11],[76,-2],[85,2],[99,11],[102,34],[102,65],[101,86],
      [96,91],[81,79],[68,63],[63,48],[60,36],[60,27]]},
    soulchooser:{action:[[55,40],[60,34],[65,31],[59,17],[67,4],[79,-1],[97,0],[101,20],[96,37],[81,41],[69,48],[63,46]]},
    redmech:{action:[[53,22],[62,10],[73,-2],[100,-1],[102,27],[88,36],[69,36],[55,34]]},
    shieldrider:{action:[[29,34],[40,30],[55,24],[62,44],[63,55],[56,80],[46,73],[36,58]]},
    ironwall: { action:[[44,37],[57,22],[65,-2],[102,-2],[103,31],[78,47],[65,55],[47,54]] },
    skeletons: { action:[[62,46],[70,41],[84,38],[95,-2],[103,-2],[101,10],[89,48],[75,72],[64,65],[70,50]] },
    interceptor:{
      legs:[
        {upper:[[36,57],[48,53],[49,58],[44,62],[40,69],[34,75],[28,74],[29,66]],
          lower:[[35,65],[39,68],[36,74],[29,81],[26,88],[23,96],[19,100],[17,96],[20,88],[20,83],[26,75],[29,69]]},
        {upper:[[49,47],[58,45],[64,40],[71,40],[76,42],[78,48],[75,52],[71,53],[66,51],[62,54],[57,55],[51,54]],
          lower:[[74,45],[78,48],[77,52],[72,55],[65,57],[60,61],[55,66],[52,69],[50,67],[51,62],[56,56],[63,52],[68,47]]},
      ],
    },
    sleeper:{
      legs:[
        {upper:[[47,50],[57,49],[61,56],[65,69],[62,73],[53,75],[49,66]],
          lower:[[53,64],[61,62],[65,67],[65,76],[68,87],[77,92],[77,97],[61,101],[58,92],[57,83],[52,77]]},
        {upper:[[41,53],[51,53],[51,64],[47,73],[38,76],[35,72],[40,64]],
          lower:[[38,67],[49,65],[46,76],[42,82],[45,87],[49,88],[48,93],[36,92],[33,87],[33,82],[36,78]]}
      ]
    },
    oneeye:{action:[[52,48],[60,36],[69,29],[76,21],[58,14],[57,-2],[103,-2],
      [104,47],[79,49],[76,35],[65,49],[54,58],[48,53]]},
    demon:{action:[[63,34],[73,24],[88,21],[99,17],[102,24],[97,34],[85,31],[70,42]],
      offhand:[[51,40],[59,43],[54,55],[48,61],[48,69],[35,74],[27,69],[30,57],[38,53],[42,44]]},
    tigers:{
      legs:[
        {upper:[[28,61],[36,61],[38,66],[35,70],[29,73],[27,78],[22,80],[17,78],[16,74],[21,68],[25,65]],
          lower:[[19,73],[25,73],[27,77],[24,82],[19,85],[16,90],[15,96],[12,100],[5,100],[3,96],[5,91],[8,87],[10,81],[14,77]]},
        {upper:[[53,56],[60,54],[64,55],[68,58],[71,64],[69,69],[65,71],[59,67],[55,63]],
          lower:[[59,64],[66,65],[69,67],[67,70],[64,72],[68,75],[71,78],[68,81],[62,81],[58,78],[54,74],[54,69]]},
      ],
      action:[[51,36],[60,31],[71,25],[64,15],[66,-2],[103,-2],[103,33],[89,32],[73,45],[57,56],[43,61],[33,54],[39,47],[50,49]]},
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
    foot:[.105,.075,.58,1,.018,.09], light:[.125,.10,.52,1.12,.023,.12],
    heavy:[.075,.041,.68,.84,.015,.045], mount:[.13,.072,.55,1,.024,.026],
  };
  // Reach and lift relative to the sprite, stance fraction, cadence, body rise, arm swing.
  const individualGaits = {
    archer:[.111,.069,.62,.90,.012,.029], arkprincess:[.127,.099,.65,.91,.014,.041],
    beauty:[.136,.14,.69,.92,.017,.066], blackunit:[.111,.063,.69,.82,.018,.039],
    bomb:[.124,.116,.68,.81,.035,.023], brute:[.124,.073,.69,.77,.029,.076],
    centaur:[.144,.103,.58,.9,.028,.038], chained:[.107,.077,.73,.78,.02,.061],
    chargemage:[.097,.055,.71,.91,.012,.021], commander:[.117,.079,.66,.95,.016,.044],
    crimsonblade:[.125,.096,.59,.99,.024,.097], crimsonqueen:[.124,.103,.65,.85,.022,.058],
    demon:[.151,.127,.62,.86,.024,.064], demonblade:[.127,.087,.61,.91,.021,.084],
    earthgiant:[.112,.059,.78,.7,.034,.04], firedrake:[.121,.086,.68,.79,.025,.032],
    flagmaiden:[.107,.072,.68,.93,.012,.03], goblin:[.157,.144,.55,1.14,.037,.139],
    golem:[.106,.061,.75,.72,.033,.051], gunner:[.092,.065,.73,.84,.014,.02],
    harvestblade:[.128,.1,.65,.9,.018,.086], interceptor:[.15,.136,.53,1.11,.016,.102],
    ironwall:[.086,.048,.78,.78,.015,.023], knight:[.127,.087,.64,.93,.022,.083],
    mandrake:[.128,.145,.67,.99,.036,.082], miasma:[.105,.069,.71,.76,.018,.041],
    moonhunter:[.107,.073,.64,.87,.019,.022], necro:[.1,.062,.72,.84,.011,.045],
    nightqueen:[.114,.083,.65,.9,.017,.052], ninjamaster:[.148,.098,.57,1.05,.01,.068],
    oneeye:[.118,.089,.68,.8,.027,.073], paladin:[.105,.068,.64,.84,.014,.032],
    pigpal:[.115,.133,.58,1.01,.038,.035], priestess:[.101,.087,.69,.81,.012,.039],
    ranger:[.137,.117,.64,.98,.016,.04], redmech:[.108,.057,.77,.73,.023,.031],
    rider:[.166,.117,.58,.87,.034,.026], rideronfoot:[.133,.083,.6,.97,.016,.063],
    shadow:[.137,.068,.54,1.03,.01,.075], shieldrider:[.136,.085,.61,.86,.021,.019],
    skel1:[.163,.132,.58,1.01,.024,.108], skel3:[.141,.112,.64,.91,.024,.086],
    skeletons:[.158,.151,.58,1.08,.029,.095], sleeper:[.113,.079,.71,.76,.024,.039],
    snowhealer:[.122,.115,.62,.89,.018,.045], sorcerer:[.1,.066,.69,.9,.016,.046],
    spearimp:[.149,.107,.59,.98,.023,.067], summoner:[.107,.084,.68,.9,.013,.036],
    tigers:[.155,.112,.56,1,.022,.103], trident:[.124,.072,.66,.89,.017,.054],
    twinblade:[.139,.099,.57,1.01,.019,.098], underking:[.091,.042,.74,.75,.024,.027],
    valkyrie:[.128,.085,.66,.87,.016,.073], wargoddess:[.125,.081,.67,.9,.014,.055],
    whitemech:[.145,.11,.66,.83,.019,.029], whiteunit:[.11,.07,.72,.84,.017,.04],
    wolves:[.159,.114,.57,1.05,.02,.104],
  };
  // Ankle bend, heel lift and stance width. Tailored to the exposed leg on each rig.
  const groundSteps={
    knight:[.49,1.22,.51], archer:[.44,1.24,.61], bomb:[.48,1.39,.74],
    golem:[.46,1.13,.54], skeletons:[.46,1.27,.82], valkyrie:[.48,1.24,.57],
    rider:[.56,1.13,.64], skel1:[.48,1.29,.63], demon:[.48,1.28,.70],
    spearimp:[.54,1.24,.59], wolves:[.55,1.25,.68], wargoddess:[.46,1.16,.61],
    necro:[.44,1.32,.58], siren:[.45,1.25,.49], shadow:[.49,1.18,.62],
    ninjamaster:[.52,1.34,.87], shieldrider:[.55,1.20,.53], sleeper:[.55,1.33,.95],
    sorcerer:[.47,1.27,.60], moonhunter:[.51,1.19,.68], gunner:[.53,1.19,.63],
    summoner:[.45,1.21,.57], flagmaiden:[.49,1.32,.66], beauty:[.48,1.17,.56],
    tigers:[.50,1.30,.76], blackunit:[.46,1.28,.60], snowhealer:[.45,1.35,.66],
    crimsonblade:[.51,1.26,.62], demonblade:[.48,1.24,.65], arkprincess:[.47,1.21,.54],
  };
  // A mount's legs touch down in a deliberate order. Trotting and bounding use different beats.
  const hoofFalls = {
    centaur:[0,.52,.20], commander:[0,.53], firedrake:[0,.54,.29], pigpal:[0,.19,.53],
    rider:[0,.21,.49], shieldrider:[0,.57,.31], whitemech:[0,.48,.27],
  };
  const hoofWeight={centaur:.078,rider:.069,shieldrider:.046,pigpal:.046,firedrake:.022,whitemech:.055};
  const stanceWeight={arkprincess:.043,beauty:.041,bomb:.081,earthgiant:.063,mandrake:.056,
    necro:.033,priestess:.040,snowhealer:.044,summoner:.038};
  const plantedSoles={arkprincess:.57,beauty:.63,bomb:.69,mandrake:.65,priestess:.58,snowhealer:.62,skeletons:.41,tigers:.44};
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
  // Follow-through, follow-through span, body tilt at contact, and when the lead foot resets.
  const recoveries = {
    swing:[.14,.38,.052,.31], chop:[.10,.47,.071,.46], jab:[-.074,.29,.047,.20],
    flick:[-.065,.21,.034,.16], thrust:[-.066,.31,.055,.25], arrow:[-.060,.33,.021,.33],
    throw:[.104,.43,.049,.32], gun:[-.116,.35,-.053,.43], cast:[.081,.44,.031,.39], breath:[.063,.56,.042,.48],
  };
  const recoveryByActor = {
    archer:[.192,.66,.045,.32], ranger:[.151,.54,.037,.23], moonhunter:[.132,.57,.043,.39],
    knight:[.28,.58,.083,.40], valkyrie:[.28,.65,.092,.39], twinblade:[.29,.62,.101,.43],
    spearimp:[.14,.36,.063,.23], skel1:[-.11,.31,.055,.20], skel3:[.126,.47,.075,.39],
    skeletons:[-.22,.52,.083,.39], tigers:[.26,.62,.11,.47], goblin:[-.176,.33,.075,.27], ironwall:[.029,.51,.027,.50],
    golem:[.121,.61,.106,.55], earthgiant:[.123,.61,.111,.55], gunner:[-.244,.52,-.107,.55],
    cannon:[-.24,.48,0,0], redmech:[-.117,.33,-.044,.38], heavymech:[-.26,.64,-.135,.45],
    rider:[.126,.47,.083,.29], shieldrider:[.061,.52,.04,.42], whitemech:[-.066,.29,.046,.23],
    firedrake:[.069,.51,.035,.43], dragon:[.068,.50,.042,.38], dragonking:[.083,.65,.058,.50],
    beamdrake:[-.123,.39,.062,.31], harpy:[-.086,.32,.071,.22], phoenix:[.092,.43,.044,.24],
    harpies:[-.073,.34,.065,.25], fairies:[.082,.44,.039,.18], bride:[.16,.57,.087,.34],
    spirit:[.079,.43,.059,.24], demonform:[.163,.47,.062,.32], deathmage:[.104,.55,.061,.35],
    lovegoddess:[.106,.58,.069,.39], siren:[.116,.57,.058,.41], songmaid:[.122,.57,.061,.46],
    arkprincess:[.207,.70,.092,.42], beauty:[.151,.55,.079,.38], chargemage:[-.162,.51,-.088,.42],
    commander:[.145,.53,.068,.42], crimsonqueen:[.147,.58,.071,.45], demon:[-.115,.46,.069,.29],
    flagmaiden:[.167,.65,.070,.48], interceptor:[-.139,.39,.086,.29], miasma:[.208,.69,.083,.49],
    necro:[.240,.76,.087,.44], nightqueen:[.155,.58,.069,.42], priestess:[.177,.64,.074,.44],
    shadow:[-.124,.35,.063,.29], snowhealer:[.196,.67,.078,.45], sorcerer:[.154,.54,.065,.40],
    summoner:[.211,.70,.089,.46], underking:[.119,.62,.079,.52],
    watch:[.11,.62,0,0], mandratower:[.15,.59,0,0], speartower:[.18,.68,0,0],
    wolftower:[.16,.55,0,0], wartower:[.15,.62,0,0],
    kraken:[.106,.61,.031,.46], mermaid:[-.069,.37,.027,.32], selkie:[.047,.46,.025,.39],
  };
  // Windup and contact angles relative to the action, then strike and recovery in seconds.
  const phrasing = {
    archer:[1.10,.70,.047,.40], arkprincess:[1.27,.94,.105,.55], beamdrake:[1.02,.79,.072,.36],
    beauty:[.72,.90,.105,.37], blackunit:[.93,.63,.049,.26], blesstower:[.64,.63,.118,.40],
    bomb:[.72,.88,.097,.29], bride:[1.21,1.30,.106,.43], brute:[1.22,1.10,.107,.40],
    cannon:[1.08,.95,.045,.38], centaur:[.83,.98,.061,.28], chained:[1.27,.86,.071,.37],
    chargemage:[1.32,.69,.069,.38], commander:[1.07,.80,.087,.32], crimsonblade:[.90,1.16,.062,.33],
    crimsonqueen:[.93,.76,.112,.36], deathmage:[1.15,.78,.096,.32], demon:[1.19,1.17,.073,.42],
    demonblade:[1.26,1.03,.085,.38], demonform:[.84,1.08,.063,.29], doomtower:[1.14,.74,.067,.44],
    dragon:[1.01,1.11,.088,.34], dragonking:[.92,.98,.112,.46], dragonrider:[1.16,1.08,.086,.35],
    earthgiant:[1.28,1.16,.126,.45], fairies:[.54,.75,.056,.22], firedrake:[.93,.90,.103,.39],
    flagmaiden:[1.22,.93,.085,.54], goblin:[1.02,1.13,.064,.34], golem:[1.24,1.08,.116,.49],
    gunner:[1.17,1.13,.043,.43], harpies:[.85,.87,.066,.25], harpy:[.91,1.04,.058,.24],
    harvestblade:[1.10,1.27,.086,.37], heavymech:[1.04,.90,.050,.48], hextower:[.65,.78,.091,.28],
    interceptor:[.88,1.13,.063,.31], ironwall:[.84,.72,.118,.43], knight:[1.26,1.19,.084,.39],
    kraken:[1.09,1.24,.074,.36], lovegoddess:[.80,.87,.110,.34], magtower:[.68,.58,.075,.33],
    mandrake:[.85,1.01,.100,.34], mandratower:[.72,.91,.100,.35], mermaid:[.82,.80,.074,.28],
    mermtower:[.63,.74,.111,.40], miasma:[.95,.74,.103,.37], moonhunter:[1.24,.81,.055,.32],
    necro:[1.11,.96,.088,.47], nightqueen:[1.16,.93,.094,.39], nightwitch:[.76,.83,.087,.29],
    ninjamaster:[.73,1.18,.048,.27], oneeye:[1.10,1.20,.093,.33], paladin:[.91,.83,.090,.38],
    phoenix:[1.02,1.04,.084,.36], pigpal:[1.07,1.02,.090,.32], priestess:[.88,.82,.107,.34],
    ranger:[.75,.61,.034,.29], redmech:[1.10,1.03,.073,.36], redtower:[.52,.55,.030,.21],
    rider:[1.13,1.20,.060,.31], rideronfoot:[1.05,1.09,.064,.30], scoutunit:[.33,.33,.029,.13],
    selkie:[.74,.84,.082,.32], shadow:[.80,1.01,.055,.25], shieldrider:[.92,.77,.078,.34],
    siren:[1.05,1.02,.084,.36], skel1:[.78,.88,.052,.30], skel3:[1.04,1.08,.073,.34],
    skeletons:[1.05,1.07,.069,.39], skeltower:[.72,.63,.110,.36], skyvalk:[1.13,1.24,.079,.38],
    sleeper:[1.26,1.17,.116,.41], snowhealer:[.87,.75,.099,.40], songmaid:[.75,1.02,.098,.35],
    sorcerer:[1.06,.83,.083,.33], soulchooser:[1.11,1.14,.077,.35], spearimp:[1.05,1.13,.058,.28],
    speartower:[.68,.67,.084,.32], spirit:[.62,.57,.063,.25], spiritgirl:[.76,.89,.061,.23],
    summoner:[1.29,.94,.120,.56], tigers:[1.23,1.39,.095,.49], trident:[1.03,1.17,.064,.35],
    twinblade:[1.15,1.40,.074,.48], underking:[1.30,1.10,.120,.46], valkyrie:[1.15,1.23,.079,.37],
    wargoddess:[1.13,1.15,.072,.42], wartower:[.78,.94,.126,.49], watch:[.88,.74,.048,.33],
    whitemech:[1.08,1.10,.079,.38], whiteunit:[.88,.91,.056,.30], wolftower:[.69,.83,.092,.36], wolves:[.87,1.17,.070,.28],
  };
  const flightRhythm = {
    beamdrake:[7.2,.28], dragon:[8.4,.30], dragonking:[5.9,.31], dragonrider:[8.2,.26],
    fairies:[17,.28], harpies:[10.8,.32], harpy:[11.7,.33], nightwitch:[7.7,.18],
    phoenix:[8.8,.33], skyvalk:[9.2,.25], soulchooser:[6.9,.20],
  };
  const swimRhythm = {kraken:[5.3,.21],mermaid:[8.2,.28],selkie:[6.6,.23],siren:[6.2,.26],songmaid:[5.9,.24]};
  const hoverRhythm = {
    bride:[4.7,.18,.020,.052], deathmage:[5.1,.17,.022,.037], demonform:[6.7,.21,.020,.086], heavymech:[5.6,.043,.007,.019],
    lovegoddess:[4.9,.13,.023,.048], scoutunit:[9.4,.05,.012,.025], spirit:[7.2,.20,.035,.058], spiritgirl:[7.8,.14,.025,.051],
  };
  const leaps = {bomb:.15,bride:.086,goblin:.077,interceptor:.112,oneeye:.098,pigpal:.112,wolves:.114};
  const shotSockets = {
    spearimp:[96,7], wargoddess:[92,8],
    cannon:[93,10], gunner:[92,12], doomtower:[64,13], heavymech:[93,25], watch:[54,26],
    dragon:[86,38], dragonking:[95,25], firedrake:[95,20], beamdrake:[94,23],
    mermaid:[90,16], songmaid:[87,16], snowhealer:[90,15], priestess:[89,17],
    arkprincess:[86,15],redmech:[87,16],
  };

  const bodySockets={scoutunit:[74,36],shieldrider:[47,51]};

  const rigs = new WeakMap();
  const actionStates = new WeakMap();
  const relaxed = Object.freeze({rotation:0,reach:0,body:0,air:0,tilt:0,brace:0,stepLift:0,rearBrace:0,rearLift:0});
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

  // Normalized source-art points. The cut follows the leather cuff at the
  // wrist, while the upper piece stays attached below the shoulder fur.
  const wolfArmMask=[[63,31.5],[71.3,28],[76.8,26.8],[84,27.4],[90.6,27.4],
    [102.2,33.9],[102.8,57.7],[83.4,57.7],[75.1,48.8],[72.9,41.7],[65.2,38.7],[61.9,35.1]];
  const wolfPawMask=[[81.2,28],[86.2,26.2],[92.3,27.4],[102.2,33.3],
    [102.8,56.5],[83.4,56.5],[77.3,47],[79,38.1]];
  // Follow the base of the visible fingers. The palm and thumb remain in
  // the wrist piece; the dark hooked nails belong to the knuckle piece.
  const wolfDigitsMask=[[85.1,38.7],[86.7,35.1],[91.2,33.3],[95.6,34.5],
    [101.1,35.7],[102.8,46.4],[101.1,55.4],[85.1,56],[82.3,47.6]];

  function actorParts(key, entity) {
    if(emplacements[key])return {role:'tower',action:emplacements[key]};
    if(flyers[key])return {role:'flight',...flyers[key]};
    if(swimmers[key])return {role:'swim',...swimmers[key]};
    if(hovering[key])return {role:'hover',...hovering[key]};
    if(mounts[key])return {role:key==='commander'?'foot':'mount',...mounts[key]};
    const [near,far,action]=grounded[key]||[[42,66,35,83,26,98,9],[58,65,69,73,70,91,9],[58,41,92,12,14]];
    const footRole=heavyFeet.has(key)?'heavy':lightFeet.has(key)?'light':'foot';
    const legs=[near,far];
    if(key==='redmech')legs.push([24,49,13,62,5,81,12]);
    return entity.isStruct?{role:'tower',action:[55,40,64,12,16]}:{role:footRole,legs:legs.filter(Boolean),action};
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
    const right=Math.min(image.naturalWidth??image.width,Math.ceil(Math.max(...corners.map(p=>p.x))+1));
    const bottom=Math.min(image.naturalHeight??image.height,Math.ceil(Math.max(...corners.map(p=>p.y))+1));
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

  function removeLoosePixels(surface, context,area=.0016) {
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
      if(tail<=Math.max(9,Math.round(width*height*area))){
        for(let j=0;j<tail;j++)pixels[queue[j]*4+3]=0;
        changed=true;
      }
    }
    if(changed)context.putImageData(bitmap,0,0);
  }

  // Head and mandible are cut at the jaw hinge from the battle illustration.
  const mouths={
    dragonrider:{neck:[139,62],jaw:[161,50,183,50],tip:[181,47],open:[.29,.42,.26],
      head:[[137,64],[139,54],[147,45],[154,42],[164,39],[175,39],[185,33],
        [188,37],[187,55],[175,59],[163,58],[154,63],[147,71],[140,69]],
      lower:[[158,47],[166,46],[177,47],[187,47],[188,53],[180,58],[169,58],[159,55]]},
    dragon:{neck:[122,82],jaw:[147,62,166,70],tip:[165,59],open:[.52,.47,.35],
      head:[[117,80],[125,70],[143,58],[151,46],[166,45],[176,54],[171,73],[155,78],[137,94],[120,95]],
      lower:[[143,60],[153,60],[173,64],[174,74],[160,78],[147,73],[139,68]]},
    firedrake:{neck:[139,64],jaw:[152,43,178,41],tip:[179,35],open:[.43,.54,.45],
      head:[[126,49],[127,40],[149,26],[161,19],[176,13],[190,16],[185,49],[155,59],[143,75],[131,73]],
      lower:[[146,43],[157,38],[182,31],[190,38],[185,46],[169,52],[152,54],[143,49]]},
    dragonking:{neck:[146,53],jaw:[157,33,181,31],tip:[181,24],open:[.62,.63,.51],
      head:[[124,46],[132,33],[137,12],[149,5],[167,7],[178,5],[185,17],[183,42],[170,57],[147,65],[133,63]],
      lower:[[152,31],[163,28],[185,23],[188,34],[180,41],[171,45],[154,45],[147,39]]},
    beamdrake:{neck:[133,57],jaw:[149,35,166,44],tip:[169,30],open:[.31,.34,.22],
      head:[[116,58],[122,45],[139,35],[148,22],[161,12],[177,11],[181,34],[171,49],[153,56],[142,68],[124,70]],
      lower:[[143,34],[154,34],[174,37],[179,48],[163,49],[151,48],[139,43]],
      baked:[[166,29],[182,17],[190,11],[190,36],[177,39],[171,33]]},
    kraken:{neck:[128,53],jaw:[140,34,170,48],tip:[167,33],open:[.20,-.47,.33],
      head:[[109,52],[115,37],[127,24],[140,22],[148,7],[165,6],[178,12],[181,39],[173,54],[147,56],[131,64],[116,67]],
      lower:[[137,32],[151,36],[171,40],[179,49],[178,56],[158,50],[144,47],[137,44]]},
  };

  function prepareMouth(profile,image,body){
    const head=cutPart(image,body,point(...profile.neck),point(...profile.tip),18,
      profile.head.map(coords=>point(...coords)),.65);
    const jaw=cutPart(image,head.surface.getContext('2d'),point(...profile.jaw.slice(0,2)),
      point(...profile.jaw.slice(2)),8,profile.lower.map(coords=>point(...coords)),.75);
    if(profile.baked){
      // The white beam is drawn on the card sprite. Clear that baked flare
      // from both layers so it appears only while the creature is attacking.
      for(const channel of [body,head.surface.getContext('2d'),jaw.surface.getContext('2d')]){
        channel.save();
        channel.globalCompositeOperation='destination-out';
        channel.beginPath();
        profile.baked.forEach(([x,y],i)=>i?channel.lineTo(x,y):channel.moveTo(x,y));
        channel.fill();
        channel.restore();
      }
    }
    return {head,jaw,tip:point(...profile.tip),open:profile.open};
  }

  function jawAngle(mouth,entity,cue,time){
    const [load,release,settle]=mouth.open;
    if(cue){
      const p=cue.progress, open=smooth(clamp(p/.76,0,1)), fire=smooth(clamp((p-.76)/.24,0,1));
      return load*open*(1-fire)+release*fire;
    }
    const age=time-(entity.attackPose?.at??-2);
    if(age<0||age>=settle)return 0;
    const closing=smooth(clamp(age/settle,0,1));
    return release*(1-closing);
  }

  function jointUnder(parent,child,turn){
    const offset=rotate(between(parent.start,child.start),turn);
    return point(parent.start.x+offset.x,parent.start.y+offset.y);
  }

  const spearParts={
    spearimp:{grip:[112,79],tip:[184,4],butt:[13,162],head:[156,29],
      outline:[[9,156],[139,38],[145,26],[185,0],[182,16],[163,37],[155,43],[20,166]]},
    wargoddess:{grip:[126,47],tip:[183,5],butt:[17,133],head:[144,33],
      outline:[[11,132],[132,36],[136,24],[181,3],[189,3],[164,29],[154,49],[143,46],[19,139]]},
  };
  const heldSpears=new Map();
  const hasSpear=key=>Object.hasOwn(spearParts,key);

  function prepareSpear(key,image,body){
    const {grip,tip,butt,head,outline}=spearParts[key];
    const empty=canvas(image.naturalWidth,image.naturalHeight).getContext('2d');
    const part=cutPart(image,empty,point(...grip),point(...tip),2,outline.map(coords=>point(...coords)),.1);
    const cleaned=window.BattleArchery.cleanArtwork(image,[[[butt,tip],11],[[head,tip],23]]);
    body.clearRect(0,0,image.naturalWidth,image.naturalHeight);
    body.drawImage(cleaned,0,0);
    const spear={part,shaftLength:length(between(point(...butt),point(...tip))),body:cleaned};
    heldSpears.set(key,spear);
    return spear;
  }

  function spearPose(rig,turn,cue,entity,time){
    const prop=rig.spear.part;
    const origin=jointUnder(rig.action,prop,turn);
    const load=cue?smooth(clamp((cue.progress-.08)/.65,0,1))*(1-smooth(clamp((cue.progress-.73)/.27,0,1))):0;
    const age=time-(entity.attackPose?.at??-2);
    const returned=cue||age<0?1:smooth(clamp((age-.17)/.25,0,1));
    const spearTurn=turn-.27*load+.54*(1-returned);
    const tip=rotate(between(prop.start,prop.end),spearTurn);
    return {origin,turn:spearTurn,tip:point(origin.x+tip.x,origin.y+tip.y),opacity:returned};
  }

  function paintThrownSpear(ctx,key,x,y,heading,size){
    const spear=heldSpears.get(key);
    if(!spear)return false;
    const {part,shaftLength}=spear;
    const original=angle(between(part.start,part.end));
    const scaled=size/shaftLength;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(heading-original);
    ctx.scale(scaled,scaled);
    ctx.drawImage(part.surface,part.left-part.end.x,part.top-part.end.y);
    ctx.restore();
    return true;
  }

  // The rest of each illustration keeps its normal combat rig. These
  // landmarks isolate exposed walk joints, or separate a rider from its mount.
  const walkLandmarks={
    knight:{waist:.62,hold:[[97,88,132,72,10],[[90,76],[108,69],[115,64],[124,59],[138,50],
      [176,8],[190,0],[190,12],[179,29],[150,60],[139,73],[126,79],[116,94],[106,102],[94,101],[90,93]]],
      head:[[86,88,93,56,11],[[66,65],[71,47],[94,41],[109,51],[112,69],[103,88],[83,93],[70,83]]],
      cape:[[68,92,14,136,14],[[68,75],[73,91],[64,110],[52,132],[40,148],[25,164],[3,151],[1,131],
        [9,109],[28,96],[51,89]]]},
    goblin:{waist:.57,free:[[65,72,21,113,12],[[60,64],[70,71],[64,83],[46,89],[39,111],[27,124],[12,118],[13,106],[31,84],[44,74]]]},
    golem:{waist:.60,free:[[51,64,26,126,17],[[40,47],[62,49],[74,67],[59,90],[49,116],[34,136],[15,131],[6,110],[15,88],[22,64]]]},
    valkyrie:{waist:.63},
    skeletons:{waist:.64,free:[[63,104,82,129,8],[[57,98],[66,97],[73,104],[69,116],[82,122],[91,131],[83,138],[71,129],[59,119],[56,110]]]},
    necro:{waist:.59,free:[[90,71,56,75,12],[[33,59],[45,23],[78,12],[83,50],[112,58],[103,89],[79,99],[61,93],[44,83]]]},
    archer:{waist:.62},ranger:{waist:.60},moonhunter:{waist:.63},
    earthgiant:{waist:.57,free:[[53,64,46,138,19],[[15,57],[56,38],[80,57],[65,97],
      [88,133],[94,162],[68,188],[27,189],[4,152],[2,115],[9,84]]]},
    gunner:{waist:.63},ironwall:{waist:.62},paladin:{waist:.56},
    sleeper:{waist:.50,head:[[104,30,105,12,12],[[88,4],[111,-3],[126,1],[122,18],[117,37],[106,33],[97,29],[88,24],[83,13]]]},centaur:{waist:.46},pigpal:{waist:.60},firedrake:{waist:.60},
    rider:{seat:[93,92],cape:[[72,54,21,78,13],[[13,50],[37,44],[61,38],[76,41],[80,54],[64,69],
      [55,76],[41,88],[16,101],[1,98],[0,79],[7,62]]],saddle:[[6,48],[55,39],[62,30],[68,22],[96,24],[109,34],[106,50],
      [102,67],[103,90],[113,104],[100,121],[75,121],[69,107],[45,105],[19,108],[3,105],[0,79]],
      mountHead:[[112,75,151,69,16],[[107,72],[119,57],[127,45],[140,42],[151,50],[161,65],[169,78],[154,87],[131,86],[115,97],[105,89]]]},
    shieldrider:{seat:[91,77],cape:[[64,55,19,81,14],[[54,49],[72,42],[78,55],[59,74],[49,84],
      [24,100],[1,102],[1,86],[9,72],[27,64]]],saddle:[[58,34],[72,20],[75,9],[91,3],[107,4],[122,17],[126,30],
      [119,46],[111,64],[109,86],[116,101],[94,104],[70,87],[49,77],[38,68],[52,59]],
      mountHead:[[116,74,171,44,17],[[112,75],[123,55],[132,32],[140,22],[151,24],[160,32],[173,42],[187,55],
      [185,64],[175,70],[157,67],[147,71],[132,86],[116,96],[108,88]]]},
    whitemech:{seat:[84,80],saddle:[[8,45],[53,37],[62,27],[77,16],[94,15],[105,25],[110,33],[108,50],
      [98,68],[103,88],[99,109],[83,115],[74,100],[66,94],[54,93],[44,85],[17,91],[2,83],[1,63]],
      mountHead:[[104,68,164,52,14],[[105,65],[116,49],[123,37],[138,28],[152,29],[167,40],[178,54],[174,64],
      [161,69],[146,64],[133,73],[119,86],[108,84]]]},
  };

  function prepareWalkBody(entity,rig){
    if(!rig.legs.length||entity.air||entity.water||entity.isStruct)return null;
    const {body,bounds}=rig;
    const joints=rig.infantry?null:walkLandmarks[entity.key];
    const pivot=joints?.seat?point(...joints.seat):
      point(bounds.left+bounds.width*.51,bounds.top+bounds.height*(joints?.waist??.61));
    const overlap=Math.max(9,bounds.height*.095);
    if(!joints?.head&&!joints?.free&&!joints?.saddle)return {body,pivot,overlap};
    const copy=canvas(body.width,body.height);
    const context=copy.getContext('2d');
    context.drawImage(body,0,0);

    function cut(spec,overlap){
      if(!spec)return null;
      const [[x,y,tx,ty,width],outline]=spec;
      return cutPart(copy,context,point(x,y),point(tx,ty),width,outline.map(pair=>point(...pair)),overlap);
    }

    const cape=cut(joints.cape,.79);
    const mountHead=cut(joints.mountHead,.96);
    const rider=joints.saddle?cutPart(copy,context,pivot,pivot,15,
      joints.saddle.map(pair=>point(...pair)),1.05):null;
    const hold=joints.hold?cutWalkingForearm(rig.action,body,joints.hold):null;
    if(hold){
      // The sword is on the forearm layer. Remove any bright pixels that
      // survived the original card sprite's broader shoulder cut.
      context.save();
      context.globalCompositeOperation='destination-out';
      context.beginPath();
      context.moveTo(117,65);context.lineTo(174,4);context.lineTo(190,0);
      context.lineTo(190,22);context.lineTo(149,64);context.lineTo(132,77);
      context.closePath();context.fill();context.restore();
    }
    return {body:copy,pivot,overlap,rider,mountHead,cape,hold,head:cut(joints.head,.85),free:cut(joints.free,.90)};
  }

  function cutWalkingForearm(arm,body,[anchors,outline]){
    const upper=canvas(body.width,body.height),context=upper.getContext('2d');
    context.drawImage(arm.surface,arm.left,arm.top);
    const [x,y,tx,ty,width]=anchors;
    const fore=cutPart(upper,context,point(x,y),point(tx,ty),width,outline.map(v=>point(...v)),.82);
    // Keep the upper arm around the shoulder and elbow. The grip and blade
    // stay entirely on the distal part as it folds in while walking.
    context.clearRect(x+width*1.6,0,upper.width,upper.height);
    context.clearRect(0,0,upper.width,y-width*2.2);
    return {upper:{...arm,surface:upper,left:0,top:0},fore};
  }

  // Each silhouette is traced in its source sprite. Arms and blades use
  // separate pivots so a change of grip does not swing the whole shoulder.
  const swordHands={
    crimsonblade:[{
      joint:[90,72,9],grip:[114,65],tip:[181,6],carry:[1.16,.53,.08],
      arm:[[82,63],[96,57],[108,58],[119,62],[121,72],[109,79],[98,85],[87,82],[81,74]],
      blade:[[108,60],[116,53],[119,43],[134,31],[154,14],[179,-2],[188,-2],[188,36],[166,53],[143,66],[126,74],[114,75],[108,70]],
    }],
    demonblade:[{
      joint:[108,71,11],grip:[133,63],tip:[174,5],carry:[1.45,.49,.038],raise:[-.17,-.14],
      arm:[[100,65],[109,55],[122,54],[138,58],[143,64],[136,73],[125,78],[114,91],[102,85]],
      blade:[[124,56],[133,44],[133,27],[139,11],[151,9],[150,-2],[191,-2],[191,42],[171,50],[150,56],[143,69],[136,76],[127,72]],
    }],
    demonform:[{
      joint:[110,73,11],grip:[127,90],tip:[186,11],carry:[1.36,-.19,.065],raise:[-.12,-.10],
      arm:[[100,63],[112,64],[126,73],[135,85],[134,97],[123,101],[111,91],[103,88],[99,79]],
      blade:[[120,88],[125,78],[126,72],[137,59],[160,31],[189,7],[191,11],[187,40],[174,65],[153,87],[143,92],[142,99],[132,105],[122,98]],
    }],
    goblin:[{
      joint:[112,61,8],grip:[140,44],tip:[184,6],carry:[1.37,.63,.23],
      arm:[[103,53],[115,47],[124,44],[132,40],[143,38],[152,45],[146,54],[137,58],[126,55],[116,65],[108,68]],
      blade:[[132,34],[144,29],[157,21],[173,8],[189,-2],[191,20],[180,37],[158,49],[150,52],[143,54],[133,48]],
    }],
    harvestblade:[{
      joint:[120,69,9],grip:[140,48],tip:[183,6],carry:[1.20,.39,.054],
      arm:[[114,67],[115,57],[124,53],[133,45],[143,43],[148,48],[144,55],[134,64],[127,76],[118,77]],
      blade:[[129,42],[130,29],[131,22],[139,18],[147,14],[152,16],[163,9],[185,-1],[191,-1],[190,22],[176,37],[174,44],[160,53],[147,57],[136,55]],
    }],
    ninjamaster:[
      {
        joint:[121,44,9],grip:[153,31],tip:[185,7],carry:[1.09,.64,.09],
        arm:[[112,39],[123,33],[138,27],[153,25],[158,31],[154,40],[143,42],[130,50],[119,54],[113,51]],
        blade:[[145,24],[151,18],[155,19],[186,1],[190,6],[187,14],[165,32],[158,37],[152,40],[145,35]],
      },{
        joint:[82,60,10],grip:[47,109],tip:[7,155],carry:[2.03,-.13,.075],raise:[-.35,-.80],
        arm:[[74,51],[88,53],[94,66],[77,78],[66,93],[56,104],[52,114],[43,117],[36,111],[40,102],[52,94],[60,78],[64,66]],
        blade:[[47,102],[56,106],[52,116],[46,122],[33,136],[18,151],[6,163],[1,163],[2,148],[13,134],[28,120],[35,109],[39,102]],
      },
    ],
    paladin:[{
      joint:[69,60,11],grip:[49,103],tip:[17,172],carry:[2.04,-.13,.050],raise:[-.69,-1.95],
      arm:[[61,49],[76,51],[77,65],[68,78],[62,95],[55,108],[44,114],[37,105],[43,96],[47,81],[53,61]],
      blade:[[41,94],[52,97],[58,104],[54,109],[49,112],[44,127],[33,148],[18,174],[14,173],[17,155],[24,136],[38,111],[36,106]],
    }],
    rideronfoot:[{
      joint:[112,52,10],grip:[132,52],tip:[184,6],carry:[1.36,.60,.081],raise:[-.08,-.10],
      arm:[[105,47],[114,40],[126,43],[137,47],[141,53],[136,62],[126,70],[117,69],[109,63]],
      blade:[[123,45],[129,35],[137,40],[176,6],[187,-2],[191,8],[187,24],[147,59],[146,68],[138,71],[125,64],[121,56]],
    }],
    shadow:[{
      joint:[108,53,9],grip:[129,44],tip:[184,7],carry:[1.34,.54,.14],raise:[-.09,-.12],
      arm:[[101,50],[111,44],[124,40],[136,40],[141,48],[135,55],[129,56],[119,63],[111,65],[104,61]],
      blade:[[120,39],[127,29],[134,32],[157,16],[184,1],[191,0],[191,11],[182,22],[143,50],[136,56],[127,52]],
    }],
    skel1:[{
      joint:[94,75,8],grip:[126,62],tip:[168,9],carry:[1.31,.46,.115],
      arm:[[89,71],[99,58],[112,57],[122,50],[132,52],[137,62],[130,70],[118,75],[106,81],[95,86]],
      blade:[[117,57],[121,46],[128,43],[131,33],[148,14],[170,-2],[175,3],[173,29],[163,42],[153,53],[142,63],[140,72],[126,73]],
    }],
    skel3:[{
      joint:[44,73,8],grip:[28,113],tip:[75,166],carry:[.90,.08,.145],raise:[-.65,-1.79],
      arm:[[36,63],[52,64],[55,74],[45,87],[40,102],[34,118],[25,125],[17,119],[18,109],[25,98],[28,81]],
      blade:[[22,104],[32,106],[38,116],[46,123],[65,144],[80,164],[79,173],[62,166],[40,146],[28,131],[26,124],[17,119]],
    }],
    sleeper:[{
      joint:[86,55,12],grip:[103,91],tip:[186,17],carry:[.89,-.23,.064],raise:[-.22,-.08],
      arm:[[75,58],[91,55],[98,68],[113,82],[114,93],[101,100],[91,93],[81,85],[73,72]],
      blade:[[85,101],[110,79],[103,67],[115,68],[122,69],[167,21],[191,11],[182,32],[137,75],
        [127,82],[126,90],[114,83],[94,107],[86,108]],
    }],
    twinblade:[
      {
        joint:[97,58,9],grip:[121,46],tip:[170,5],carry:[1.13,.54,.11],
        arm:[[91,53],[99,46],[111,43],[118,40],[128,42],[132,48],[125,55],[114,57],[105,64],[96,66]],
        blade:[[114,42],[119,35],[123,37],[137,25],[155,12],[172,5],[175,5],[166,14],[150,28],[135,42],[131,48],[125,51],[118,50]],
      },{
        joint:[84,68,9],grip:[127,51],tip:[42,7],carry:[1.98,.21,.15],raise:[-.12,.39],
        arm:[[77,62],[89,55],[105,52],[117,48],[126,47],[136,53],[139,58],[130,63],[120,60],[106,66],[92,77],[81,78]],
        blade:[[35,1],[55,2],[73,7],[89,15],[109,25],[124,34],[129,39],[135,45],[133,49],[145,54],[148,62],[141,66],[125,56],[119,55],[111,47],[101,39],[83,28],[64,18],[46,13],[35,9]],
      },
    ],
    valkyrie:[{
      joint:[163,91,13],grip:[83,97],tip:[5,101],carry:[2.14,-.20,.075],raise:[.10,.67],
      arm:[[145,80],[167,80],[176,90],[172,106],[153,111],[135,102],[114,103],[96,108],[82,108],[76,101],[80,92],[96,89],[114,86],[131,84]],
      blade:[[-2,93],[22,89],[63,87],[65,80],[80,80],[87,86],[89,102],[82,113],[71,111],[64,105],[25,108],[-2,107]],
    }],
  };

  // Raise and settle speeds differ for a dagger, paired swords and a
  // heavy blade. The last number controls how early the wind-up reaches guard.
  const swordTiming={
    crimsonblade:[.145,.17,.49],demonblade:[.21,.26,.59],demonform:[.21,.24,.56],
    goblin:[.095,.13,.43],harvestblade:[.19,.23,.56],knight:[.18,.20,.52],
    ninjamaster:[.10,.15,.44],paladin:[.20,.24,.55],rideronfoot:[.15,.19,.51],
    shadow:[.14,.19,.50],skel1:[.12,.15,.45],skel3:[.13,.16,.47],
    sleeper:[.18,.24,.53],twinblade:[.11,.16,.43],valkyrie:[.18,.22,.52],
  };

  function clearSwordPixels(context,outline){
    context.save();
    context.globalCompositeOperation='destination-out';
    const path=new Path2D();
    outline.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));
    path.closePath();
    context.fill(path);
    context.restore();
  }

  function prepareSwordHands(image,bodyContext,hands){
    return hands.map(hand=>{
      const [x,y,width]=hand.joint;
      const grip=point(...hand.grip),tip=point(...hand.tip);
      const arm=cutPart(image,bodyContext,point(x,y),grip,width,hand.arm.map(v=>point(...v)),.91);
      const blade=cutPart(image,bodyContext,grip,tip,5,hand.blade.map(v=>point(...v)),.57);
      // The cuff stays on the arm; an overlap at the grip keeps it attached.
      clearSwordPixels(arm.surface.getContext('2d'),hand.blade);
      clearSwordPixels(bodyContext,hand.blade);
      return {arm,blade,axis:angle(between(grip,tip)),carry:hand.carry,raise:hand.raise};
    });
  }

  // Resolve the edge in the flipped actor's own camera space. Blend only
  // during the last part of the cut so the original load and return survive.
  const actionAxis={knight:Math.atan2(-65,59),rider:-.51,interceptor:-.55,
    oneeye:-.68,tigers:-.61,ironwall:-.91,trident:-.71,whitemech:-.53,whiteunit:-.53,
    commander:-.38,redmech:-.37,demon:-.30,skyvalk:-.74};
  function impactTurn(e,cue,time,body){
    const strike=e.attackPose;
    if(!cue&&!strike)return null;
    const age=cue?0:time-strike.at;
    const weight=cue?smooth(clamp((cue.progress-.52)/.46,0,1)):
      1-smooth(clamp((age-.048)/Math.min(.27,recoveryDuration(e)*.65),0,1));
    if(!weight)return null;
    const aim=cue?.angle??strike?.angle;
    if(!Number.isFinite(aim))return null;
    const thrust=['rider','interceptor','trident','whitemech','whiteunit','commander','redmech','shieldrider'].includes(e.key);
    const arc={valkyrie:2.63,harvestblade:1.57,skel3:1.08,goblin:.22,rideronfoot:1.32,skyvalk:1.29,demon:1.15}[e.key]??(thrust?.08:e.key==='ironwall'?.43:.63);
    const follow=cue?-arc*.55*(1-weight):arc*smooth(clamp(age/.142,0,1));
    // In the overhead view the hand is in front of the shoulder, so a
    // nearly vertical target needs the weapon to cross the centre line.
    const vertical=Math.sin(aim);
    const cross=thrust?.36:e.key==='ironwall'?.31:boxingArms[e.key]?.44:.18;
    const bearing=Math.atan2(vertical,Math.abs(Math.cos(aim))-cross*vertical*vertical)-body;
    return {bearing,weight,follow};
  }
  function swordArmPose(hand,entity,armAngle,walk,tilt,cue,time,keepLow=false){
    const {arm,blade,axis,carry,raise}=hand;
    if(entity.asleep)return {armAngle:0,bladeTurn:0,grip:blade.start};
    const guard=keepLow?0:swordGuard(entity,cue,time);
    const sway=walk?.cloth??0;
    const [down,lower,swing]=carry;
    const [shoulder=0,wrist=0]=raise??[];
    let turnArm=(armAngle+shoulder)*guard+(lower+sway*.7)*(1-guard);
    if(entity.key==='paladin')turnArm-=.46*guard;
    const lowered=down+sway*swing*4-axis-tilt-(walk?.chest??0);
    const battleAngle=armAngle+shoulder+wrist;
    let bladeTurn=battleAngle+turn(battleAngle,lowered)*(1-guard);
    const target=impactTurn(entity,cue,time,tilt+(walk?.chest??0));
    if(target&&!keepLow){
      const harvest=entity.key==='harvestblade';
      const goal=target.bearing-axis+(harvest?-.71-target.follow*.74:target.follow);
      if(harvest)turnArm-=1.12*target.weight;
      const sweep={rideronfoot:.78,valkyrie:1.09,harvestblade:.81,skel3:.55,goblin:.35}[entity.key]??0;
      if(sweep){
        const load=cue?Math.sin(cue.progress*Math.PI):0;
        turnArm+=sweep*((target.follow*.53+.07)*target.weight-.66*load);
        bladeTurn-=sweep*load;
      }
      bladeTurn+=turn(bladeTurn,goal)*target.weight;
    }
    if(entity.key==='skel3'&&target){
      turnArm+=.65*target.weight;
      bladeTurn-=.26*target.weight;
    }
    const grip=jointUnder(arm,blade,turnArm);
    return {armAngle:turnArm,bladeTurn,grip};
  }

  // The sheen is clipped to the limb's actual artwork. Use the same
  // local transform as the grip so the leading edge follows the windup.
  const foil=document.createElement('canvas');
  foil.width=foil.height=256;
  const foilCtx=foil.getContext('2d');
  function drawArmedPart(ctx,part,rotation,dx,dy,charge=0,tint='#fff5bc'){
    drawPart(ctx,part,rotation,dx,dy);
    if(charge<=.05||charge>=1.08)return;
    const {surface,start,end,left,top}=part;
    const w=surface.width,h=surface.height;
    if(w>foil.width||h>foil.height)return;
    const g=foilCtx;
    g.clearRect(0,0,w,h);
    g.drawImage(surface,0,0);
    g.save();
    g.globalCompositeOperation='source-in';
    const delta=between(start,end),q=charge*1.21-.11;
    const x=start.x-left+delta.x*q,y=start.y-top+delta.y*q;
    const glint=g.createLinearGradient(x-delta.x*.27,y-delta.y*.27,x+delta.x*.27,y+delta.y*.27);
    glint.addColorStop(0,tint+'00');glint.addColorStop(.49,tint);
    glint.addColorStop(.55,'#ffffff');glint.addColorStop(1,tint+'00');
    g.fillStyle=glint;g.fillRect(0,0,w,h);
    g.restore();
    ctx.save();
    ctx.translate(start.x+dx,start.y+dy);ctx.rotate(rotation);
    ctx.globalAlpha*=.86*Math.min(charge*3,(1.08-charge)*6,1);
    ctx.drawImage(foil,0,0,w,h,left-start.x,top-start.y,w,h);
    ctx.restore();
  }

  function drawSwordHand(ctx,hand,pose,recoil,recoilY,charge,entity,motion){
    const {arm,blade}=hand;
    drawPart(ctx,arm,pose.armAngle,recoil,recoilY);
    if(entity&&RoyalArena.closeArm(ctx,entity,blade,pose.bladeTurn,motion,pose.grip.x-blade.start.x+recoil,pose.grip.y-blade.start.y+recoilY))return;
    drawArmedPart(ctx,blade,pose.bladeTurn,pose.grip.x-blade.start.x+recoil,pose.grip.y-blade.start.y+recoilY,charge);
  }

  const knightBladeAxis=angle(between(point(126,73),point(185,8)));

  function swordGuardLevel(guard,time,[up,down]){
    if(!guard)return 0;
    const progress=smooth(clamp((time-guard.at)/(guard.engaged?up:down),0,1));
    return guard.level+(Number(guard.engaged)-guard.level)*progress;
  }

  function trackSwordGuard(entity,state,moving,time,timing){
    const engaged=!moving&&Boolean(entity.aimTarget?.alive);
    const guard=state.swordGuard;
    if(engaged===(guard?.engaged??false))return;
    state.swordGuard={engaged,level:swordGuardLevel(guard,time,timing),
      at:engaged?Math.max(time,(state.plant?.at??time)+(state.plant?.span??0)):time};
  }

  function swordGuard(entity,cue,time){
    const timing=swordTiming[entity.key];
    const raise=cue?smooth(clamp(cue.progress/timing[2],0,1)):0;
    const age=time-(entity.attackPose?.at??-2);
    const recovery=recoveryDuration(entity);
    const follow=age<0?0:1-smooth(clamp((age/recovery-.22)/.43,0,1));
    return Math.max(raise,follow,swordGuardLevel(entity.motionState?.swordGuard,time,timing));
  }

  function knightSwordArm(hold,entity,armAngle,walk,tilt,cue,time){
    const guard=swordGuard(entity,cue,time);
    const carry=1-guard;
    // Keep the hilt beside the hip and the blade pointed at the board.
    // Compensate for the torso lean so a long step cannot raise the tip.
    const upperAngle=armAngle*guard+(.46+(walk?.cloth??0)*.28)*carry;
    const down=1.29+(walk?.cloth??0)*.27-knightBladeAxis-tilt-(walk?.chest??0);
    const foreAngle=armAngle*guard+down*carry;
    return {upperAngle,foreAngle,elbow:jointUnder(hold.upper,hold.fore,upperAngle)};
  }

  // The pole stays on one layer all the way from the butt to the tip.
  const heldPoles={
    flagmaiden:{grip:[39,116],tip:[6,53],outline:[
      [2,47],[9,52],[17,67],[22,78],[27,90],[33,103],[41,116],[46,127],[54,144],[60,155],
      [57,160],[54,155],[50,144],[42,128],[36,117],[30,105],[24,93],[21,85],
      [18,98],[9,114],[3,113],[10,101],[14,89],[18,81],[14,73],[8,63],[3,54]]},
    trident:{grip:[71,100],tip:[182,5],outline:[[13,159],[56,103],[119,47],[126,28],[133,10],[189,0],
      [179,48],[154,57],[134,60],[80,111],[22,169]]},
    whitemech:{grip:[83,58],tip:[180,3],outline:[[52,76],[85,46],[118,26],[121,14],[173,0],[188,0],
      [172,18],[130,42],[116,44],[85,64],[56,86]]},
    interceptor:{grip:[59,81],tip:[184,5],outline:[
      [17,93],[42,80],[61,71],[81,58],[101,46],[121,35],[137,24],[142,15],[154,9],
      [172,3],[190,0],[192,11],[182,22],[166,32],[152,43],[142,41],[123,52],[103,64],
      [84,76],[63,88],[43,99],[18,106]]},
  };

  const discHand={
    joint:[56,76],tip:[34,104],
    outline:[[49,73],[59,74],[61,80],[54,90],[47,96],[44,102],[41,108],[34,111],[29,106],
      [31,98],[36,93],[43,84]],
  };

  function discHandTurn(entity,cue,time){
    if(cue){
      const load=smooth(clamp((cue.progress-.10)/.47,0,1));
      const release=smooth(clamp((cue.progress-.57)/.43,0,1));
      return -.86*load-1.42*release;
    }
    const age=time-(entity.attackPose?.at??-2);
    return age>=0?-2.28*(1-smooth(clamp(age/.27,0,1))):0;
  }

  // The fist travels on two joints. The knuckles sampled by hit effects and
  // the painted arm share this solve, including the elbow on the return.
  const boxingArms={
    brute:[[118,49],[143,44],[174,40],
      [[109,35],[124,26],[146,24],[156,54],[133,67],[112,65]],
      [[134,28],[160,17],[191,19],[191,63],[146,65],[136,56]]],
    earthgiant:[[100,42],[124,33],[159,33],
      [[86,22],[100,9],[130,2],[147,30],[134,57],[107,63],[93,54]],
      [[113,18],[125,1],[169,0],[187,9],[190,49],[172,68],[144,66],[119,53]]],
    blackunit:[[121,53],[143,54],[165,29],
      [[112,42],[126,25],[150,32],[151,58],[132,69],[112,56]],
      [[136,44],[144,17],[161,6],[186,19],[186,48],[154,70],[138,63]]],
    golem:[[113,45],[141,34],[168,26],
      [[107,31],[136,12],[148,15],[152,49],[134,60],[117,55]],
      [[130,19],[148,0],[189,0],[189,49],[155,55],[134,52]]],
  };
  function makePunch(spec,image,body){
    const [s,e,f,upper,lower]=spec;
    const part=(a,b,outline)=>cutPart(image,body,point(...a),point(...b),14,outline.map(p=>point(...p)),.86);
    return {upper:part(s,e,upper),fore:part(e,f,lower)};
  }
  function punchPose(rig,e,motion,cue,time,x,y,scale,flip,air){
    const {upper,fore}=rig.punch,stone=e.key==='golem'||e.key==='earthgiant';
    const reach=impactTurn(e,cue,time,motion.tilt+(motion.walk?.chest??0));
    const stride=motion.pace||0;
    const load=cue?Math.sin(Math.PI*cue.progress):0;
    // Stone plates fold over a high elbow. The brute lets the hand drop
    // under its weight, draws it behind the ribs and leads with the shoulder.
    const sway=Math.sin(motion.beat||0)*stride*(stone?.12:.24);
    let u=(e.key==='blackunit'?.94:stone?1.48:1.58)+sway+.39*load;
    let v=(e.key==='blackunit'?-.82:stone?-.17:.49)-sway*.7-1.28*load;
    if(reach){
      const aim=cue?e.aimTarget:null;
      const dx=aim?aim.x-e.x:e.attackPose?.contactX;
      const dy=aim?aim.y-e.y-Math.min(15,aim.r*.7):e.attackPose?.contactY;
      let drive=reach.bearing;
      let bend=.17;
      if(Number.isFinite(dx)&&Number.isFinite(dy)){
        // Map the receiver's contact point backwards through the camera,
        // torso lean and shoulder. Solve a two-link elbow at that height.
        const pivot=bodyPivot(rig.bounds);
        const root=rotate(between(pivot,chestPoint(upper.start,motion.walk)),motion.tilt);
        const to=point((dx*flip-x)/scale-motion.bodyX-pivot.x-root.x,
          (dy-y)/scale-motion.bodyY+rig.bounds.height*air-pivot.y-root.y);
        const a=length(between(upper.start,upper.end)),b=length(between(fore.start,fore.end));
        const d=clamp(length(to),Math.abs(a-b)+1,a+b-.3);
        bend=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1));
        drive=angle(to)-motion.tilt-(motion.walk?.chest??0);
      }
      // Keep the elbow outside the chest on the way back, even when the
      // hand meets an opponent directly above the front shoulder.
      const wind=clamp(drive,-2.27,2.37);
      const settle=reach.weight;
      const flex=stone?.75:1;
      u+=(wind+bend*flex-u)*settle;
      v+=(wind-bend*flex-v)*settle**.75;
    }
    u-=angle(between(upper.start,upper.end));
    v-=angle(between(fore.start,fore.end));
    const elbow=jointUnder(upper,fore,u);
    const edge=rotate(between(fore.start,fore.end),v);
    return {u,v,elbow,tip:point(elbow.x+edge.x,elbow.y+edge.y)};
  }

  function prepare(entity, image) {
    const cached=rigs.get(image);
    if(cached)return cached;
    const bounds=visibleBounds(image);
    const body=canvas(image.naturalWidth,image.naturalHeight), bodyContext=body.getContext('2d');
    bodyContext.drawImage(image,0,0);
    if(entity.key==='blackunit')bodyContext.clearRect(0,110,48,77);
    if(entity.key==='soulchooser')bodyContext.clearRect(0,0,47,44);
    if(entity.key==='chargemage')bodyContext.clearRect(108,0,84,51);
    if(entity.key==='gunner')bodyContext.clearRect(129,0,65,56);
    const archery=window.BattleArchery?.has(entity.key)?
      window.BattleArchery.prepare(entity.key,image,bodyContext,cutPart):null;
    const spear=hasSpear(entity.key)?prepareSpear(entity.key,image,bodyContext):null;
    const hands=swordHands[entity.key];
    const swords=hands?prepareSwordHands(image,bodyContext,hands):null;
    const pole=heldPoles[entity.key];
    const polePart=pole?cutPart(image,bodyContext,point(...pole.grip),point(...pole.tip),7,
      pole.outline.map(v=>point(...v)),.77):null;
    let artwork=spear?.body??image;
    if(swords||pole){
      // Keep a weapon from appearing a second time on an overlapping limb.
      artwork=canvas(image.naturalWidth,image.naturalHeight);
      const layers=artwork.getContext('2d');
      layers.drawImage(image,0,0);
      for(const {blade} of hands??[])clearSwordPixels(layers,blade);
      if(pole){
        clearSwordPixels(layers,pole.outline);
        clearSwordPixels(bodyContext,pole.outline);
        // Fill the strip of armour formerly hidden by the weapon, including
        // the inside of the elbow. Leave the silhouette beyond the sleeve open.
        if(entity.key!=='flagmaiden'){
          const mantle=entity.key==='interceptor'?[54,42,56,43]:entity.key==='trident'?[47,66,62,55]:[61,41,46,33];
          const [x,y,w,h]=mantle;
          bodyContext.save();
          bodyContext.globalCompositeOperation='destination-over';
          bodyContext.beginPath();bodyContext.ellipse(x+w*.5,y+h*.5,w*.55,h*.59,-.47,0,TAU);bodyContext.clip();
          bodyContext.drawImage(artwork,x,y-17,w,h,x,y,w,h);
          bodyContext.drawImage(artwork,x,y+16,w,h,x,y,w,h);
          bodyContext.restore();
        }
      }
    }
    const infantry=image.infantry;
    const {role,legs=[],wings=[],tails=[],action}=infantry?
      {role:'light',legs:[[25,65,11,78,6,96,6],[35,63,46,69,39,88,6]],action:[54,44,99,20,6]}:
      actorParts(entity.key,entity);
    const mask=infantry?{action:[[48,44],[62,33],[71,28],[101,16],[101,24],[77,40],[66,44],[56,52],[46,54]]}:outlines[entity.key];
    const local=(x,y)=>point(bounds.left+bounds.width*x/100,bounds.top+bounds.height*y/100);
    const size=width=>Math.min(bounds.width,bounds.height)*width/100;
    const segment=(p,q,w,extra,polygon,overlap=.63)=>{
      const radius=size(w);
      return cutPart(artwork,bodyContext,p,q,radius,polygon?.map(([x,y])=>local(x,y))||partPath(p,q,radius,extra*radius),overlap);
    };
    const single=([ax,ay,bx,by,w],extra,polygon,overlap)=>segment(local(ax,ay),local(bx,by),w,extra,polygon,overlap);
    const legsRendered=legs.map(([hx,hy,kx,ky,fx,fy,w],index)=>{
      const hip=local(hx,hy), knee=local(kx,ky), foot=local(fx,fy);
      const shape=mask?.legs?.[index];
      return {upper:segment(hip,knee,w,.42,shape?.upper),lower:segment(knee,foot,w*.88,.61,shape?.lower),
        lead:legs.length===1||index!==0};
    });
    const flag=infantry?null:articulatedFlags[entity.key];
    const punch=boxingArms[entity.key]?makePunch(boxingArms[entity.key],image,bodyContext):null;
    const mouth=mouths[entity.key]?prepareMouth(mouths[entity.key],image,bodyContext):null;
    const throwingHand=entity.key==='shadow'?cutPart(artwork,bodyContext,point(...discHand.joint),
      point(...discHand.tip),7,discHand.outline.map(v=>point(...v)),.83):null;
    const result={
      body,bounds,role,legs:legsRendered,throwingHand,infantry,punch,
      wings:wings.map((piece,i)=>single(piece,.65,mask?.wings?.[i],.83)),
      tails:tails.map((piece,i)=>single(piece,.61,mask?.tails?.[i])),
      cloth:trailingCloth[entity.key]?single(trailingCloth[entity.key],.70,undefined,.81):null,
      offhand:secondaryWeapons[entity.key]?single(secondaryWeapons[entity.key],1,mask?.offhand,.76):null,
      action:archery||swords&&entity.key!=='paladin'?null:
        punch?.upper??mouth?.head??polePart??single(action,1.2,entity.key==='wolves'?wolfArmMask:mask?.action),
      archery,mouth,spear,swords,
      banner:flag?single(flag.piece,.8,flag.shape,.82):null,
    };
    if(entity.key==='skel3'){
      const board=point(126,68);
      result.buckler=cutPart(image,bodyContext,board,point(169,78),23,
        [[108,54],[114,37],[134,20],[152,25],[176,42],[190,81],[178,112],[157,119],[131,109],[114,87]].map(p=>point(...p)),.92);
    }
    if(entity.key==='redmech'){
      const grip=result.action.surface.getContext('2d');
      result.claw=cutPart(image,grip,point(133,34),point(182,20),11,
        [[129,32],[144,32],[158,34],[180,16],[189,16],[190,42],[167,58],[144,60],[131,52]].map(p=>point(...p)),.84);
    }
    if(entity.key==='wolves'){
      const forearm=result.action.surface.getContext('2d');
      // The arm canvas retains its original coordinate transform and clip.
      // Keep a cuff-width overlap so the wrist hinge never opens a gap.
      result.paw=cutPart(image,forearm,local(83.4,34.5),local(97.8,47.6),
        size(8.4),wolfPawMask.map(([x,y])=>local(x,y)),.77);
      const palm=result.paw.surface.getContext('2d');
      result.digits=cutPart(image,palm,local(90.1,38.1),local(97.8,49.4),
        size(6.1),wolfDigitsMask.map(([x,y])=>local(x,y)),.82);
    }
    const trim={blackunit:.091,chargemage:.075,soulchooser:.088,skeletons:.049,golem:.018,redmech:.016,whitemech:.014,firedrake:.017,songmaid:.021};
    removeLoosePixels(body,bodyContext,trim[entity.key]);
    if(trim[entity.key]){
      for(const part of [...result.legs.flatMap(l=>[l.upper,l.lower]),...result.wings,...result.tails,...(['blackunit','chargemage','soulchooser'].includes(entity.key)?[result.action,result.cloth,result.punch?.fore]:[])]){
        if(part?.surface)removeLoosePixels(part.surface,part.surface.getContext('2d'),['blackunit','chargemage','soulchooser'].includes(entity.key)?.19:.031);
      }
    }
    prepareFootprint(entity.key,legsRendered,role,bounds);
    result.walk=prepareWalkBody(entity,result);
    if(result.walk&&['blackunit','chargemage','soulchooser'].includes(entity.key)){
      const walk=result.walk;
      for(const piece of [walk.body,walk.free?.surface,walk.head?.surface,walk.cape?.surface]){
        if(piece)removeLoosePixels(piece,piece.getContext('2d'),.14);
      }
    }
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

  const footMaterials={
    knight:'dust',archer:'dust',bomb:'stone',skel1:'dust',skel2:'dust',skel3:'dust',skeletons:'dust',
    goblin:'dust',spearimp:'stone',wolf:'dust',wolves:'dust',wolfpack:'dust',golem:'stone',
    rideronfoot:'dust',rider:'stone',valkyrie:'dust',chivalry:'stone',sleeper:'stone',
  };

  // Adjustments from each actor's recorded traverse. Mounts keep fore/hind timing and use depth when turning.
  const boardFootwork={
    blackunit:{width:.78,floor:.72,lift:.44},
    brute:{width:.77,floor:.72,lift:.42,flex:.038},
    centaur:{heel:.42,floor:.79,lift:.73,yaw:.32},
    firedrake:{heel:.43,floor:.82,lift:.63,yaw:.23},
    flagmaiden:{width:.84,floor:.72,lift:.45,flex:.044},
    goblin:{width:.84,lift:.47,flex:.06},
    golem:{width:.82,floor:.74,lift:.56,flex:.050},
    interceptor:{width:.78,floor:.68,lift:.67,flex:.049},
    ironwall:{width:.79,floor:.73,lift:.42,flex:.035},
    moonhunter:{width:.86,floor:.73,lift:.46,flex:.044},
    ninjamaster:{width:.85,floor:.72,lift:.46,flex:.058},
    paladin:{width:.84,floor:.73,lift:.44,flex:.04},
    pigpal:{heel:.4,floor:.81,lift:.62,yaw:.29},
    redmech:{heel:.16,floor:.7,root:.77,lift:.43,flex:.038},
    rider:{heel:.39,floor:.78,lift:.77,yaw:.38},
    shadow:{width:.81,floor:.71,lift:.46,flex:.058},
    shieldrider:{heel:.40,floor:.79,lift:.71,yaw:.35},
    skel1:{width:.81,floor:.72,lift:.49,flex:.058},
    skel3:{width:.84,floor:.73,lift:.46,flex:.05},
    skeletons:{width:.82,floor:.72,lift:.47,flex:.056},
    sleeper:{width:.78,floor:.78,lift:.52,flex:.068},
    spearimp:{width:.83,floor:.69,lift:.43,flex:.056},
    tigers:{width:.68,floor:.78,lift:.58,flex:.051},
    twinblade:{width:.76,floor:.7,lift:.42,flex:.04},
    valkyrie:{width:.83,floor:.73,lift:.45,flex:.045},
    whitemech:{heel:.42,floor:.80,lift:.71,yaw:.28},
    whiteunit:{width:.72,floor:.68,lift:.47,flex:.044},
    wolves:{width:.84,floor:.71,lift:.47,flex:.052},
  };

  // The resting art shows these mounts rearing. Bring the forequarters down
  // on a front contact, with a different suspension for each kind of mount.
  const groundedTorso={
    blackunit:{roll:.051,hips:.021,hem:0}, crimsonqueen:{roll:.054,hips:.033,hem:.061},
    tigers:{roll:.068,hips:.038,hem:0},
    mandrake:{roll:.062,hips:.027,hem:0}, oneeye:{roll:.094,hips:.039,hem:0},
    priestess:{roll:.047,hips:.030,hem:.072}, skel1:{roll:.085,hips:.037,hem:0},
    sleeper:{roll:.067,hips:.040,hem:.041}, spearimp:{roll:.067,hips:.040,hem:0},
    summoner:{roll:.071,hips:.058,hem:.119}, underking:{roll:.075,hips:.037,hem:.038},
    whiteunit:{roll:.092,hips:.048,hem:0},
  };
  const mountedStride={
    rider:{depth:.115,pitch:.245,rebound:.090,drop:.069},
    centaur:{depth:.102,pitch:.217,rebound:.073,drop:.052},
    whitemech:{depth:.132,pitch:.255,rebound:.052,drop:.048},
  };

  const articulatedStride={
    blackunit:{bend:.121,lift:.041}, mandrake:{bend:.071,lift:.027},
    interceptor:{bend:.16,lift:.10}, rider:{bend:.10,lift:.037}, centaur:{bend:.10,lift:.041},
    whitemech:{bend:.086,lift:.031}, tigers:{bend:.11,lift:.037},
    spearimp:{bend:.14,lift:.040}, whiteunit:{bend:.095,lift:.024},
    oneeye:{bend:.088,lift:.028}, underking:{bend:.078,lift:.023},
    sleeper:{bend:.10,lift:.027}, skel1:{bend:.09,lift:.027},
  };

  function prepareFootprint(key,legs,role,bounds){
    if(!legs.length)return;
    const paired=legs.length===2&&role!=='mount';
    const hips=legs.map(leg=>leg.upper.start);
    const midpoint=hips.reduce((sum,hip)=>sum+hip.x,0)/hips.length;
    const depth=legs.reduce((sum,leg)=>sum+leg.lower.end.y,0)/legs.length;
    const heel=Math.max(...legs.map(leg=>leg.lower.end.y));
    const height=bounds.height;
    const profile=boardFootwork[key];
    const mounted=role==='mount';
    const width=(role==='heavy'?1.14:role==='light'?.86:1)*(profile?.width??1);
    const soleDepth=profile?.floor??(paired?.76:mounted?.85:.77);
    const heelBias=profile?.heel??(mounted?.54:.26);
    const lift=profile?.lift??(mounted?.72:role==='heavy'?.59:.55);
    const flex=profile?.flex??(mounted?.037:role==='light'?.069:.053);
    const track=paired?clamp(Math.abs(hips[0].x-hips[1].x)*.40,height*.036,height*.061)*width:0;
    for(const [index,leg] of legs.entries()){
      const hip=hips[index],foot=leg.lower.end;
      const span=strideReach(leg)/.88;
      const flank=Math.sign(hip.x-midpoint)||(index===0?-1:1);
      const near=foot.y>=depth?1:-1;
      const center=paired?midpoint:midpoint+(hip.x-midpoint)*(profile?.root??1)+(foot.x-hip.x)*heelBias;
      const pitching=mountedStride[key];
      const foreFoot=mounted&&hip.x>midpoint;
      const reachY=foreFoot?foot.y+Math.min(height*.14,span*.30):foot.y;
      const floor=key==='interceptor'?Math.min(heel-height*(leg.lead?.12:.078),hip.y+span*.91):
        pitching&&foreFoot?Math.min(heel-height*pitching.depth,hip.y+span*.96):
        paired?Math.min(heel-height*.042,reachY+height*.10,hip.y+span*soleDepth):
        Math.min(reachY,heel-height*.033,hip.y+span*(foreFoot?Math.max(soleDepth,.86):soleDepth));
      const foreHind=(center-midpoint)*(profile?.yaw??0);
      leg.footprint={center,floor,track,flank,near,lift,flex,foreHind,depthLimit:span*.085};
    }
  }

  function projectedFoot(leg,heading,projection,flip){
    const {center,floor,track,flank,near,foreHind,depthLimit}=leg.footprint;
    const forwardX=Math.cos(heading)*flip,forwardY=Math.sin(heading);
    // Keep a pair on two tracks. In profile the tracks stack in depth,
    // so the farther shoe can pass behind the closer leg or the costume.
    const side=foreHind*(1-Math.abs(forwardX));
    const depth=clamp(foreHind*forwardY*.42/projection,-depthLimit,depthLimit);
    return point(center-leg.lower.end.x-side+flank*track*(.37+.63*Math.abs(forwardY)),
      floor-leg.lower.end.y+depth+near*track*(.16+.51*Math.abs(forwardX))/projection);
  }

  function solveLegPose(leg,goal,overhead,flex){
    const thigh=between(leg.upper.start,leg.upper.end),shin=between(leg.lower.start,leg.lower.end);
    const a=length(thigh),b=length(shin);
    const distance=clamp(length(goal),Math.abs(a-b)+.01,a+b-.01);
    const bend=Math.sign(thigh.x*shin.y-thigh.y*shin.x)||1;
    const aim=angle(goal);
    const joint=rotate(point(a,0),aim-bend*Math.acos(clamp((a*a+distance*distance-b*b)/(2*a*distance),-1,1)));
    const tip=rotate(point(distance,0),aim);
    // A bent knee points towards the next contact. Its screen-space length
    // can shorten as it comes towards the overhead camera.
    const portion=a/(a+b);
    const knee=point(joint.x+(goal.x*portion+flex.x-joint.x)*overhead,
      joint.y+(goal.y*portion+flex.y-joint.y)*overhead);
    const foot=point(tip.x+(goal.x-tip.x)*overhead,tip.y+(goal.y-tip.y)*overhead);
    return {knee,foot,thigh,shin,span:a+b};
  }

  function drawLegPiece(ctx,part,rest,vector,dx,dy,toe=0){
    const rotation=angle(rest);
    ctx.save();
    ctx.translate(part.start.x+dx,part.start.y+dy);
    ctx.rotate(angle(vector)+toe);
    ctx.scale(length(vector)/length(rest),1);
    ctx.rotate(-rotation);
    ctx.drawImage(part.surface,part.left-part.start.x,part.top-part.start.y);
    ctx.restore();
  }

  function drawLeg(ctx,leg,stepX,stepY,options){
    const {soleOnly,landing,material,toe,hipX,hipY,overhead,flex}=options;
    const {upper,lower}=leg;
    const goal=between(upper.start,lower.end);
    goal.x+=stepX-hipX;
    goal.y+=stepY-hipY;
    const {knee,foot,thigh,shin,span}=solveLegPose(leg,goal,overhead,flex);
    if(material&&landing>0){
      const heel=point(upper.start.x+foot.x+hipX,upper.start.y+foot.y+hipY);
      window.BattleMaterials?.paintFootfall(ctx,material,heel.x,heel.y,Math.min(54,span*.72),landing);
    }
    if(!soleOnly)drawLegPiece(ctx,upper,thigh,knee,hipX,hipY);
    drawLegPiece(ctx,lower,shin,between(knee,foot),knee.x-thigh.x+hipX,knee.y-thigh.y+hipY,toe*(.22-.13*overhead));
  }

  const sleepingPose={rotation:.74,reach:-.083,body:.104,air:0,tilt:.34,
    brace:.70,stepLift:0,rearBrace:.81,rearLift:0};

  function actionType(entity,style) {
    return attacksByActor[entity.key]||travelClips[style?.travel]||(entity.proj?'cast':'swing');
  }

  function recoveryDuration(entity,type=actionType(entity,entity.attackPose?.style)) {
    if(window.BattleArchery?.has(entity.key))return window.BattleArchery.duration(entity.key);
    const baseDuration=phrasing[entity.key]?.[3]??clips[type][3];
    return Math.min(baseDuration/PLAYBACK_RATE,entity.atk>0?entity.atk*.94:Infinity);
  }

  // Shape the posture around what the illustration is using. Each entry is
  // checked against the depicted weapon or body part, including summons.
  const physicalAttacks={
    knight:['edge',.82],goblin:['knife',.97],bomb:['spring',1],golem:['fist',1.19],
    mermaid:['water',.93],cannon:['barrel',.94],dragon:['breath',.75],
    skeletons:['thrust',.81],valkyrie:['edge',1.10],phoenix:['wing',1],
    rider:['lance',1],kraken:['bite',1.12],watch:['barrel',.53],skel1:['thrust',.86],
    spirit:['conjure',.66],demon:['paired',1.04],demonform:['thrust',1.04],rideronfoot:['edge',.73],
    spearimp:['throw',1.04],wolves:['paw',.24],skel3:['edge',.68],harpy:['wing',.71],harpies:['wing',1.04],
    skeltower:['mechanism',.68],mandrake:['shout',1.12],mandratower:['mechanism',.89],
    speartower:['mechanism',.76],wolftower:['mechanism',.62],mermtower:['mechanism',.54],
    fairies:['hand',.70],hextower:['mechanism',.77],brute:['fist',.94],trident:['thrust',.99],
    nightwitch:['hand',1.08],magtower:['mechanism',.70],wargoddess:['throw',.83],wartower:['banner',.65],
    centaur:['fist',.90],necro:['staff',.96],siren:['water',.76],shadow:['throw',.55],
    ninjamaster:['edge',.91],doomtower:['mechanism',.88],ironwall:['hammer',.93],twinblade:['paired',1.19],
    selkie:['water',1.05],shieldrider:['shield',.81],firedrake:['breath',.91],
    crimsonqueen:['conjure',1.05],deathmage:['staff',.74],interceptor:['lance',1.02],
    sleeper:['edge',1.08],blesstower:['mechanism',.47],spiritgirl:['hand',.86],
    paladin:['shield',1],pigpal:['spring',1.12],sorcerer:['staff',.78],beamdrake:['breath',.50],
    dragonking:['breath',1.25],lovegoddess:['hand',.85],priestess:['staff',.62],skyvalk:['thrust',.90],
    oneeye:['hammer',1.07],chained:['chain',.96],gunner:['barrel',1.18],summoner:['conjure',1.04],
    miasma:['hand',.74],flagmaiden:['thrust',.81],bride:['veil',1.06],underking:['shout',.86],
    earthgiant:['fist',1.27],beauty:['hand',.78],nightqueen:['staff',1.20],tigers:['axe',.99],
    whiteunit:['armGun',.79],scoutunit:['mechanism',.78],blackunit:['fist',.83],dragonrider:['lance',.86],
    songmaid:['water',.73],snowhealer:['conjure',.75],soulchooser:['conjure',.95],
    harvestblade:['thrust',.82],crimsonblade:['edge',1.03],commander:['banner',1.05],
    heavymech:['barrel',.67],whitemech:['lance',.93],redmech:['chain',.83],demonblade:['edge',1.12],
    arkprincess:['staff',.67],chargemage:['hand',1.10],redtower:['mechanism',.77],
  };
  // Arm wind-up, arm follow-through, forward transfer, body drop, torso turn.
  const posture={
    edge:[-.30,.30,.090,.039,.115],knife:[-.16,.18,.082,.037,.076],
    axe:[-.45,.29,.102,.048,.118],hammer:[-.43,.36,.087,.065,.124],
    fist:[-.31,.34,.120,.058,.114],thrust:[-.13,.102,.103,.034,.091],
    lance:[-.12,.12,.079,.048,.065],throw:[-.44,.35,.083,.043,.112],
    shield:[-.20,.22,.071,.036,.105],paired:[-.27,.30,.079,.051,.098],
    paw:[-.17,.20,.092,.052,.10],spring:[-.17,.17,.049,.091,.083],
    barrel:[-.16,-.07,-.062,.037,-.053],armGun:[-.12,-.15,-.018,.027,-.040],
    breath:[-.25,.18,.070,.041,.092],bite:[-.30,.23,.070,.037,.108],
    wing:[-.10,.08,.051,.028,.067],water:[-.21,.16,.056,.024,.085],
    banner:[-.23,.15,.065,.034,.076],chain:[-.37,.32,.084,.045,.106],
    conjure:[-.29,.28,.043,.024,.067],hand:[-.18,.20,.058,.021,.071],
    staff:[-.25,.18,.042,.031,.057],mechanism:[-.11,.12,0,0,0],
    shout:[-.26,.22,.048,.057,.081],veil:[-.19,.25,.054,.030,.080],
  };

  function applyAttackPosture(base,entity,cue,time){
    const profile=physicalAttacks[entity.key];
    if(!profile)return base;
    const age=time-(entity.attackPose?.at??-2);
    const duration=recoveryDuration(entity);
    if(!cue&&(age<0||age>=duration))return base;
    const [method,weight]=profile;
    const [wind,follow,reach,drop,tilt]=posture[method];
    const stretch=cue?smooth(clamp(cue.progress/.61,0,1))*(1-smooth(clamp((cue.progress-.61)/.39,0,1))):0;
    const extension=cue?smooth(clamp((cue.progress-.65)/.35,0,1)):1-smooth(clamp(age/duration,0,1));
    const carry=method==='barrel'||method==='armGun'?.75:1;
    const planted=Math.max(base.brace,.88*stretch,.63*extension);
    return {...base,
      rotation:base.rotation+(wind*stretch+follow*extension*carry)*weight,
      reach:base.reach+(-Math.abs(reach)*.36*stretch+reach*extension)*weight,
      body:base.body+drop*(stretch*.58+extension*.69)*weight,
      tilt:base.tilt+tilt*(extension-.69*stretch)*weight,
      brace:planted,rearBrace:Math.max(base.rearBrace,planted*.87),
    };
  }

  function actionClip(entity, cue, time, start) {
    return applyAttackPosture(authoredMotion(entity,cue,time,start),entity,cue,time);
  }

  function authoredMotion(entity, cue, time, start) {
    if(window.BattleArchery?.has(entity.key))return window.BattleArchery.bodyPose(entity.key,entity,cue,time);
    const attack=entity.attackPose;
    const age=attack?time-attack.at:Infinity;
    const style=cue?.style??attack?.style;
    if(!style)return relaxed;
    const travel=style.travel;
    const type=actionType(entity,style);
    const [loaded,contact,forward]=clips[type];
    const [windupWeight,strikeWeight,strokeTime]=phrasing[entity.key]||[1,1,.074];
    const [followAngle,followSpan,contactTilt,footSet]=recoveryByActor[entity.key]||recoveries[type];
    const duration=recoveryDuration(entity,type);
    const contactTime=Math.min(strokeTime/Math.sqrt(PLAYBACK_RATE),duration*.6);
    const loadAngle=loaded*windupWeight, contactAngle=contact*strikeWeight;
    const contactReach=forward*strikeWeight, leap=leaps[entity.key]||0;
    const contactBody=type==='chop'?.046:type==='gun'?.021:type==='arrow'?.007:entity.key==='mandrake'?.055:-.012;
    let recovery=relaxed;
    if(age>=0&&age<duration){
      const startRecovery=attack.prepared?0:contactTime;
      const strike=attack.prepared?1:smooth(clamp(age/contactTime,0,1));
      const timeBack=clamp((age-startRecovery)/(duration-startRecovery),0,1);
      const form=entity.key==='skeletons'||entity.key==='tigers'||entity.key==='wolves'?
        1+(entity.id%3-1)*.19:1;
      const settle=smooth(Math.pow(timeBack,form));
      const follow=Math.sin(Math.PI*clamp(timeBack/followSpan,0,1))**2*followAngle;
      const second=entity.key==='demon'?0:travel==='double'?Math.sin(settle*TAU)*.16:0;
      const counterStep=entity.key==='tigers'?Math.sin(Math.PI*clamp((age-.11)/.31,0,1))**2:0;
      const sweepBack=type==='swing'?Math.sin(Math.PI*clamp((timeBack-.29)/.66,0,1))**2:0;
      const putFoot=clamp((Math.pow(timeBack,form)-footSet)/(.90-footSet),0,1);
      const putRear=clamp((timeBack-footSet-.16)/(.98-footSet-.16),0,1);
      const air=leap*(attack.prepared?1-smooth(Math.min(1,timeBack/.46)):Math.sin(Math.PI*age/duration));
      const landing=leap*.54*Math.sin(Math.PI*clamp((timeBack-.32)/.42,0,1))**2;
      const braceAfter=entity.key==='arkprincess'?Math.sin(Math.PI*clamp((timeBack-.24)/.72,0,1))**2:0;
      recovery={
        rotation:(start.rotation+(contactAngle-start.rotation)*strike+second)*(1-settle)+follow-braceAfter*.115-counterStep*.32,
        reach:(start.reach+(contactReach-start.reach)*strike)*(1-settle)+Math.abs(follow)*(forward<0?-.21:.12),
        body:(start.body+(contactBody-start.body)*strike)*(1-settle)+Math.abs(follow)*.095+landing+braceAfter*.039,air,
        tilt:(start.tilt+(contactTilt-start.tilt)*strike)*(1-settle)+follow*.34+braceAfter*.052-sweepBack*.031-counterStep*.14,
        brace:strike*(1-smooth(putFoot)),stepLift:strike*Math.sin(Math.PI*putFoot)**2,
        rearBrace:strike*(1-smooth(putRear)),rearLift:Math.max(counterStep*.72,strike*Math.sin(Math.PI*putRear)**2),
      };
    }
    if(!cue)return recovery;
    const swing=cue.duration?Math.min(.58,contactTime/cue.duration):0;
    const load=smooth(clamp(cue.progress/(1-swing),0,1));
    const strike=swing?smooth(clamp((cue.progress-1+swing)/swing,0,1)):0;
    const compression=entity.key==='bomb'?.105:entity.key==='mandrake'?.087:.015;
    return {
      rotation:(recovery.rotation*(1-load)+loadAngle*load)*(1-strike)+contactAngle*strike,
      reach:(recovery.reach*(1-load)-.024*load)*(1-strike)+contactReach*strike,
      body:(recovery.body*(1-load)+compression*load)*(1-strike)+contactBody*strike,
      air:recovery.air*(1-load)+leap*strike,
      tilt:(recovery.tilt*(1-load)-contactTilt*.4*load)*(1-strike)+contactTilt*strike,
      brace:recovery.brace*(1-load)+load,
      stepLift:recovery.stepLift*(1-load),
      rearBrace:recovery.rearBrace*(1-load)+load,
      rearLift:recovery.rearLift*(1-load),
    };
  }

  function actionPose(entity, cue, time) {
    const previous=actionStates.get(entity);
    const attack=entity.attackPose;
    const recent=previous&&time>=previous.time&&time-previous.time<.18;
    const start=recent?(attack===previous.attack?previous.start:previous.pose):relaxed;
    let pose=actionClip(entity,cue,time,start);
    const cancelAt=recent&&!cue&&attack===previous.attack?(previous.hadCue?time:previous.cancelAt):undefined;
    if(recent&&cancelAt!==undefined&&time-cancelAt<.15){
      const amount=Math.exp(-(time-previous.time)*24*PLAYBACK_RATE);
      const from=previous.pose;
      pose={rotation:pose.rotation+(from.rotation-pose.rotation)*amount,reach:pose.reach+(from.reach-pose.reach)*amount,
        body:pose.body+(from.body-pose.body)*amount,air:pose.air+(from.air-pose.air)*amount,
        tilt:pose.tilt+(from.tilt-pose.tilt)*amount,brace:pose.brace+(from.brace-pose.brace)*amount,
        stepLift:pose.stepLift+(from.stepLift-pose.stepLift)*amount,rearBrace:pose.rearBrace+(from.rearBrace-pose.rearBrace)*amount,
        rearLift:pose.rearLift+(from.rearLift-pose.rearLift)*amount};
    }else if(pose===relaxed&&recent){
      const factor=Math.exp(-(time-previous.time)*22*PLAYBACK_RATE);
      const last=previous.pose;
      if(Math.abs(last.rotation)+Math.abs(last.reach)+Math.abs(last.body)+last.brace+last.rearBrace>.002){
        pose={rotation:last.rotation*factor,reach:last.reach*factor,body:last.body*factor,air:last.air*factor,
          tilt:last.tilt*factor,brace:last.brace*factor,stepLift:last.stepLift*factor,
          rearBrace:last.rearBrace*factor,rearLift:last.rearLift*factor};
      }
    }
    actionStates.set(entity,{attack,pose,start,time,hadCue:!!cue,cancelAt});
    return pose;
  }

  function motionPhase(entity,time) {
    const rhythm=flightRhythm[entity.key]||swimRhythm[entity.key]||hoverRhythm[entity.key];
    return time*(rhythm?.[0]??6)*PLAYBACK_RATE+entity.id*.69;
  }

  function strideRate(entity) {
    if(entity.motionState?.strideRate!==undefined)return entity.motionState.strideRate;
    if(entity.air||entity.water)return (entity.air?.17:.27)*(individualGaits[entity.key]?.[3]??1);
    const base=mounts[entity.key]&&entity.key!=='commander'?1.87:heavyFeet.has(entity.key)?1.66:1.43;
    return TAU/Math.max(14,entity.r*base)*(individualGaits[entity.key]?.[3]??1);
  }

  function strideReach(leg){
    const {upper,lower}=leg;
    return (length(between(upper.start,upper.end))+length(between(lower.start,lower.end)))*.88;
  }

  const gaitTempo={light:2.76,foot:2.42,heavy:1.92,mount:2.30};
  const footWeightByActor={
    arkprincess:{sink:.042,sway:.042},beauty:{sink:.041,sway:.046},bomb:{sink:.058,sway:.025},
    brute:{sink:.061,sway:.052},chained:{sink:.043,sway:.043},crimsonqueen:{sink:.067,sway:.059},
    demonblade:{sink:.047,sway:.048},earthgiant:{sink:.066,sway:.050},golem:{sink:.068,sway:.062},
    gunner:{sink:.049,sway:.039},interceptor:{sink:.048,sway:.048},ironwall:{sink:.052,sway:.038},
    mandrake:{sink:.106,sway:.042},miasma:{sink:.048,sway:.053},necro:{sink:.046,sway:.048},
    nightqueen:{sink:.041,sway:.051},paladin:{sink:.053,sway:.037},redmech:{sink:.065,sway:.057},
    oneeye:{sink:.078,sway:.061},priestess:{sink:.064,sway:.056},skel1:{sink:.058,sway:.060},
    sleeper:{sink:.079,sway:.067},snowhealer:{sink:.039,sway:.042},spearimp:{sink:.057,sway:.059},
    summoner:{sink:.070,sway:.073},
    underking:{sink:.077,sway:.056},whiteunit:{sink:.078,sway:.064},
  };
  const supportForce={
    light:{sink:.037,sway:.041},foot:{sink:.041,sway:.043},
    heavy:{sink:.058,sway:.050},mount:{sink:.052,sway:.037},
  };

  function floats(entity){
    return Boolean(hovering[entity.key]||swimmers[entity.key]);
  }

  function fitStride(entity,image,scale,projection,nominalSpeed){
    const base=strideRate(entity);
    const rig=prepare(entity,image);
    const gait=individualGaits[entity.key]||gaits[rig.role];
    if(!gait||!rig.legs.length)return {rate:base};
    const bend=groundSteps[entity.key]?.[0]??.43;
    const reach=Math.min(...rig.legs.map(strideReach))*scale*Math.min(.55,bend*projection);
    if(reach<=0)return {rate:base};
    // Match the distance a sole can travel while it is carrying weight.
    // Give short-legged or fast actors a shorter contact phase so their feet
    // can keep up without cycling too rapidly for their gait.
    const cycles=entity.key==='bomb'?2.56:gaitTempo[rig.role]??2.42;
    const ceiling=TAU*cycles/Math.max(1,nominalSpeed);
    const rate=Math.min(ceiling,Math.max(base,Math.PI*gait[2]/reach));
    const support=Math.min(gait[2],reach*rate/Math.PI);
    return {rate,support};
  }

  const jointFields=['arm','tilt','reach','nearX','nearY','farX','farY'];
  // Extra poses at and after contact. Grounded weights retain their stance
  // while the cut parts travel at different speeds.
  const meleeFollowThrough = {
    knight:[
      {t:0,arm:.17,reach:.025,nearX:-.05,farX:.11},
      {t:.17,arm:.32,tilt:.072,reach:.05,nearX:-.07,farX:.14},
      {t:.46,arm:-.16,tilt:-.025,nearX:-.04,nearY:-.09,farX:.11},
      {t:.75,arm:-.10,nearY:-.035},
      {t:1},
    ],
    golem:[
      {t:0,arm:.18,tilt:.09,reach:.052,nearX:-.09,farX:.15},
      {t:.22,arm:.21,tilt:.13,reach:.073,nearX:-.11,farX:.18},
      {t:.55,arm:-.11,tilt:.05,nearY:-.10,farX:.15},
      {t:.83,arm:-.046,nearX:.04,farX:.036},
      {t:1},
    ],
    skeletons:[
      {t:0,arm:-.14,reach:.053,nearX:-.11,farX:.12},
      {t:.12,arm:-.23,tilt:.066,reach:.07,nearX:-.11,farX:.16},
      {t:.36,arm:.17,reach:-.02,nearY:-.12,farX:.09},
      {t:.66,arm:.075,nearX:.045,nearY:-.05,farX:.04},
      {t:1},
    ],
    rider:[
      {t:0,arm:-.14,reach:.054,nearX:-.06,farX:.16,farY:-.066},
      {t:.23,arm:-.21,tilt:.086,reach:.08,nearX:-.11,farX:.21,farY:-.035},
      {t:.52,arm:.28,tilt:-.052,nearX:-.05,nearY:-.078,farX:.16},
      {t:.80,arm:.105,nearX:.045,farY:-.049},
      {t:1},
    ],
    wolves:[
      {t:0,arm:-.13,tilt:-.051,reach:.053,nearX:-.125,farX:.20,farY:-.077},
      {t:.16,arm:.28,tilt:.105,reach:.098,nearX:-.13,farX:.20,farY:.012},
      {t:.37,arm:.16,tilt:.055,reach:-.006,nearX:-.06,nearY:-.11,farX:.14},
      {t:.62,arm:-.11,nearX:.039,nearY:-.044,farX:.06},
      {t:1},
    ],
    ninjamaster:[
      {t:0,arm:-.21,tilt:.067,reach:.045,nearX:-.12,farX:.17},
      {t:.14,arm:-.25,tilt:.11,reach:.062,nearX:-.14,farX:.21},
      {t:.34,arm:.28,tilt:.041,reach:-.023,nearX:.10,nearY:-.15,farX:.14},
      {t:.66,arm:.073,nearX:.06,nearY:-.042,farX:.065},
      {t:1},
    ],
    shieldrider:[
      {t:0,arm:.18,tilt:-.064,reach:.047,nearX:-.10,farX:.18,farY:-.034},
      {t:.25,arm:.27,tilt:.088,reach:.081,nearX:-.13,farX:.19,farY:.015},
      {t:.55,arm:-.13,tilt:.012,nearX:-.049,nearY:-.096,farX:.135},
      {t:.82,arm:-.056,nearX:.047,nearY:-.04,farX:.044},
      {t:1},
    ],
    pigpal:[
      {t:0,arm:-.16,tilt:-.067,reach:.046,nearX:-.08,farX:.16,farY:-.108},
      {t:.19,arm:.23,tilt:.13,reach:.099,nearX:-.17,farX:.20,farY:.018},
      {t:.49,arm:.11,tilt:-.057,reach:-.018,nearX:.08,nearY:-.138,farX:.095},
      {t:.79,arm:-.095,nearX:.054,nearY:-.049},
      {t:1},
    ],
    sleeper:[
      {t:0,arm:.063,tilt:.082,reach:.07,nearX:-.20,farX:.24},
      {t:.23,arm:.265,tilt:.12,reach:.086,nearX:-.23,farX:.25},
      {t:.53,arm:-.14,tilt:-.065,reach:-.018,nearX:.16,nearY:-.19,farX:.19},
      {t:.81,arm:-.085,nearX:.078,nearY:-.067,farX:.067},
      {t:1},
    ],
    paladin:[
      {t:0,arm:.145,tilt:-.029,reach:.044,nearX:-.085,farX:.135},
      {t:.27,arm:.26,tilt:.091,reach:.081,nearX:-.095,farX:.188},
      {t:.61,arm:-.082,tilt:.022,nearX:.105,nearY:-.11,farX:.095},
      {t:.85,arm:-.04,nearX:.039,nearY:-.032},
      {t:1},
    ],
  };

  // The struck unit's upper body gives first, then one knee takes its weight.
  // For a hit along the lane, the recoil remains visible in the lowered joints.
  const meleeReactions = {
    knight:{duration:.34, peak:.39, arm:.31, tilt:.23, reach:.10, drop:.052, brace:.14, buckle:.25, wrist:.048},
    golem:{duration:.42, peak:.43, arm:.27, tilt:.19, reach:.075, drop:.124, brace:.24, buckle:.38, wrist:.090},
    skeletons:{duration:.28, peak:.39, arm:.34, tilt:.16, reach:.085, drop:.055, brace:.09, buckle:.19, wrist:.037},
    rider:{duration:.36, peak:.44, arm:.28, tilt:.18, reach:.15, drop:.068, brace:.20, buckle:.25, wrist:.044},
    wolves:{duration:.32, peak:.49, arm:.40, tilt:.26, reach:.080, drop:.080, brace:.13, buckle:.30, wrist:.086},
    ninjamaster:{duration:.30, peak:.36, arm:.29, tilt:.32, reach:.075, drop:.043, brace:.12, buckle:.22, wrist:.050},
    shieldrider:{duration:.37, peak:.48, arm:.45, tilt:.27, reach:.12, drop:.084, brace:.23, buckle:.264, wrist:.077},
    pigpal:{duration:.40, peak:.45, arm:.24, tilt:.31, reach:.13, drop:.094, brace:.21, buckle:.29, wrist:.079},
    sleeper:{duration:.41, peak:.42, arm:.55, tilt:.29, reach:.11, drop:.091, brace:.17, buckle:.34, wrist:.111},
    paladin:{duration:.38, peak:.46, arm:.40, tilt:.20, reach:.12, drop:.083, brace:.19, buckle:.27, wrist:.068},
  };

  function sampleJoints(frames,phase){
    const end=frames.findIndex(frame=>frame.t>=phase);
    if(end<1)return frames[end===0?0:frames.length-1];
    const a=frames[end-1],b=frames[end],weight=smooth((phase-a.t)/Math.max(.001,b.t-a.t));
    return Object.fromEntries(jointFields.map(field=>[field,(a[field]??0)+((b[field]??0)-(a[field]??0))*weight]));
  }

  function contactRecoil(entity,time){
    const pose=entity.recoilPose;
    const source=pose?.source;
    if(!pose?.fromAttack||!source)return null;
    const reaction=meleeReactions[typeof source==='string'?source:source.key];
    if(!reaction)return null;
    const progress=(time-pose.at)/reaction.duration;
    if(progress<0||progress>=1)return null;
    const strength=.57+.43*clamp(pose.weight??0,0,1);
    const shoulder=smooth(clamp(progress/.13,0,1))*(1-smooth(clamp((progress-.26)/.67,0,1)))*strength;
    const knee=smooth(clamp((progress-.16)/(reaction.peak-.16),0,1))*(1-smooth(clamp((progress-reaction.peak)/(1-reaction.peak),0,1)))*strength;
    const side=(pose.direction??0)*(entity.motionState?.flip??1);
    const direction=Math.abs(side)>.20?Math.sign(side):(entity.contactPose?.y??0)>=0?1:-1;
    const pitch=entity.air?.58:1;
    return {
      arm:reaction.arm*shoulder*(.50+.50*direction),
      tilt:-reaction.tilt*direction*shoulder*pitch,
      reach:reaction.reach*side*shoulder,
      nearX:reaction.brace*knee*direction,
      nearY:-reaction.buckle*knee,
      farX:-reaction.brace*knee*direction*.61,
      farY:-reaction.buckle*knee*.38,
      drop:reaction.drop*knee*pitch,
      wrist:reaction.wrist*knee,
    };
  }

  function individualPose(entity,cue,time){
    const scene=window.BattleMaterials?.choreography(entity.key);
    const pose=scene?.pose;
    if(!pose)return null;
    const age=time-(entity.attackPose?.at??-3);
    const duration=scene?.timing?.recovery??Math.min(recoveryDuration(entity)*1.15,.58);
    const phase=cue?.progress??age/duration;
    const frames=cue?pose?.lead:pose?.recover;
    if(!frames||phase<0||phase>1)return null;
    const result=sampleJoints(frames,phase);
    const follow=meleeFollowThrough[entity.key];
    if(!follow)return result;
    const offset=cue?sampleJoints(follow,0):sampleJoints(follow,phase);
    const amount=cue?smooth(clamp((phase-.72)/.28,0,1)):1;
    return Object.fromEntries(jointFields.map(field=>[field,(result[field]??0)+(offset[field]??0)*amount]));
  }

  function alignWeapon(rig,entity,clip,time,cue){
    const weight=window.BattleMaterials?.choreography(entity.key)?.aiming;
    if(!weight||!rig.action)return 0;
    const attack=entity.attackPose, a=cue?.angle??attack?.angle;
    if(a===undefined)return 0;
    const age=time-(attack?.at??-2);
    const focus=cue?smooth(clamp((cue.progress-.30)/.70,0,1)):1-smooth(clamp(age/.44,0,1));
    if(!focus)return 0;
    const flip=cue?.flip??attack?.flip??entity.motionState?.flip??1;
    const scenery=Math.atan2(Math.sin(a)*1.16,Math.cos(a)*flip);
    const forward=angle(between(rig.action.start,rig.action.end));
    const delta=turn(forward,scenery);
    return clamp(delta,-1.04,1.04)*weight*focus*(.82+clip.brace*.18);
  }

  function wolfPawMotion(entity,cue,time){
    if(cue){
      const gather=smooth(clamp((cue.progress-.12)/.40,0,1));
      const spread=smooth(clamp((cue.progress-.43)/.33,0,1));
      const rake=smooth(clamp((cue.progress-.74)/.26,0,1));
      return {
        shoulder:.91*gather-1.14*rake,
        wrist:.36*gather-.50*spread-.42*rake,
        digits:.15*gather-.81*spread+.44*rake,
        drop:.042*gather+.016*rake,
      };
    }
    const age=time-(entity.attackPose?.at??-1);
    if(age<0||age>.43)return null;
    const rake=smooth(clamp(age/.105,0,1));
    const grip=smooth(clamp((age-.04)/.136,0,1));
    const fold=smooth(clamp((age-.094)/.148,0,1));
    const finish=1-smooth(clamp((age-.239)/.19,0,1));
    return {
      shoulder:(-.23+.48*rake-.42*fold)*finish,
      wrist:(-.56-.23*rake+1.02*fold)*finish,
      digits:(-.22-.16*rake+.99*grip-.19*fold)*finish,
      drop:(.058+.027*rake-.046*fold)*finish,
    };
  }

  function wolfPawJoints(rig,armAngle,pawTurn){
    const {action,paw,digits}=rig;
    const first=rotate(between(action.start,paw.start),armAngle);
    const wrist=point(action.start.x+first.x,action.start.y+first.y);
    const pawAngle=armAngle+pawTurn;
    const second=rotate(between(paw.start,digits.start),pawAngle);
    return {wrist,pawAngle,knuckles:point(wrist.x+second.x,wrist.y+second.y)};
  }

  function drawWolfPaw(ctx,rig,armAngle,pawTurn,digitTurn,recoil,drop){
    const {paw,digits}=rig;
    const {wrist,pawAngle,knuckles}=wolfPawJoints(rig,armAngle,pawTurn);
    drawPart(ctx,paw,pawAngle,wrist.x-paw.start.x+recoil,wrist.y-paw.start.y+drop);
    drawPart(ctx,digits,pawAngle+digitTurn,knuckles.x-digits.start.x+recoil,knuckles.y-digits.start.y+drop);
  }

  // Lean, shoulder counter-rotation, hip sway, weapon carry angle and
  // weapon swing. The load sits differently in a free hand or on a saddle.
  const walkingPostures={
    blade:[.13,.15,.032,.54,.15], knives:[.24,.17,.029,.23,.24],
    spears:[.12,.10,.027,.28,.11], shield:[.11,.065,.023,.08,.06],
    heavy:[.21,.104,.033,.34,.085], cannon:[.155,.078,.026,.28,.06],
    robe:[.065,.10,.023,.11,.09], creature:[.21,.15,.041,.15,.19],
    bow:[.12,.106,.026,0,0], saddle:[.09,.13,.018,-.10,.073],
    quadruped:[.16,.13,.026,.074,.12],
  };
  const relaxedCarriage={
    golem:.70,brute:.86,gunner:.57,earthgiant:-.09,blackunit:.39,sleeper:.15,
  };

  const walkingRole={
    edge:'blade',knife:'knives',axe:'heavy',hammer:'heavy',fist:'creature',
    thrust:'spears',lance:'spears',throw:'spears',shield:'shield',paired:'blade',paw:'creature',
    spring:'creature',barrel:'cannon',armGun:'cannon',breath:'quadruped',bite:'creature',
    banner:'spears',chain:'robe',staff:'robe',hand:'robe',conjure:'robe',shout:'robe',
  };

  // Plant time, push-off time, and the fraction of follow-through before
  // stepping again. Times describe the pose, independent of combat cooldowns.
  const footingByStyle={
    blade:[.133,.152,.49],knives:[.086,.114,.36],
    spears:[.118,.164,.45],shield:[.15,.173,.56],
    heavy:[.171,.21,.64],cannon:[.162,.20,.66],
    robe:[.122,.156,.50],creature:[.126,.153,.44],
    bow:[.128,.146,.52],saddle:[.159,.181,.56],quadruped:[.138,.178,.50],
  };
  const footingByActor={
    knight:[.132,.17,.51],goblin:[.073,.105,.32],golem:[.184,.222,.66],
    archer:[.126,.15,.51],ranger:[.102,.138,.43],moonhunter:[.15,.182,.56],
    spearimp:[.094,.124,.40],wargoddess:[.14,.17,.49],
    rider:[.135,.165,.52],shieldrider:[.158,.20,.60],centaur:[.123,.164,.47],
    gunner:[.175,.208,.67],ironwall:[.184,.21,.63],earthgiant:[.192,.228,.63],
    wolves:[.085,.128,.37],skel1:[.084,.113,.38],skeletons:[.11,.139,.40],
    twinblade:[.108,.151,.47],sleeper:[.145,.188,.57],necro:[.157,.167,.53],
  };

  function walkingStyle(entity){
    if(window.BattleArchery?.has(entity.key))return 'bow';
    if(walkLandmarks[entity.key]?.saddle)return 'saddle';
    if(mounts[entity.key]&&entity.key!=='commander')return 'quadruped';
    return walkingRole[physicalAttacks[entity.key]?.[0]]??'robe';
  }

  function footing(entity){
    return footingByActor[entity.key]??footingByStyle[walkingStyle(entity)];
  }

  function stepEffort(speed){
    return speed===undefined?1:.77+.35*smooth(clamp((speed-12)/46,0,1));
  }

  function trackFooting(entity,state,moving,time,lead,actualX,actualY){
    const timing=swordTiming[entity.key];
    if(entity.air||entity.water||hovering[entity.key]||swimmers[entity.key]||!entity.speed){
      if(timing)trackSwordGuard(entity,state,moving,time,timing);
      return;
    }
    if(moving&&state.takeoff&&time>=state.takeoff.ready+state.takeoff.span)state.takeoff=undefined;
    if(moving===Boolean(state.walking)){
      if(timing)trackSwordGuard(entity,state,moving,time,timing);
      return;
    }
    const [plant,push]=footing(entity);
    if(moving){
      const attack=entity.attackPose;
      const ready=attack?attack.at+recoveryDuration(entity)*footing(entity)[2]:time;
      state.takeoff={ready:Math.max(time,ready),span:push,plant:state.plant,x:entity.x-actualX,y:entity.y-actualY};
      state.plant=undefined;
    }else{
      state.plant={at:time,span:lead>0?Math.min(plant,lead*.36):plant,
        stride:state.stride,pace:state.pace,blend:state.gaitBlend??state.pace,effort:stepEffort(state.travelSpeed),
        direction:state.travelFacing??state.facing,flip:state.travelFlip??state.flip};
      state.takeoff=undefined;
    }
    state.walking=moving;
    if(timing)trackSwordGuard(entity,state,moving,time,timing);
  }

  function brakingFacing(entity,cue,time,facing){
    const plant=entity.motionState?.plant;
    return cue&&plant&&time<plant.at+plant.span?plant.flip:facing;
  }

  const aimingStates=new WeakMap();
  function carryInterruptedAim(entity,cue,time,advance){
    // When the target slips away during the draw, lower the actual arm and
    // weapon over several frames. A real strike clears the old aim at once.
    const prior=aimingStates.get(entity),attack=entity.attackPose;
    if(cue){
      if(advance)aimingStates.set(entity,{cue,attack});
      return cue;
    }
    if(!prior||prior.attack!==attack)return null;
    const began=prior.loweredAt??time;
    if(advance&&prior.loweredAt===undefined)prior.loweredAt=time;
    const progress=clamp((time-began)/footing(entity)[1],0,1);
    if(progress===1){
      if(advance)aimingStates.delete(entity);
      return null;
    }
    return {...prior.cue,progress:prior.cue.progress*(1-smooth(progress))};
  }

  function preparedCue(entity,cue,time){
    const plant=entity.motionState?.plant;
    if(!cue||!(cue.duration>0)||cue.progress>=1)return cue;
    if(transfers[entity.key]){
      // Let the upper body anticipate the foot plant. Include half a
      // simulation tick in the final stroke, even with variable render dt.
      const u=cue.progress,overlap=plant?.pace?Math.min(.038,plant.span*.12/cue.duration):0;
      const remaining=Math.min(.09,.40*(entity.motionState?.frameTime??0)/cue.duration);
      return {...cue,progress:clamp(u-overlap*Math.sin(Math.PI*u)-remaining*u*u,0,1)};
    }
    if(!plant)return cue;
    // Hold the weapon in its carry until the free foot has landed. Retain
    // the release frame and remap only the remaining part of the wind-up.
    const begins=time-cue.duration*cue.progress;
    const hold=clamp((plant.at+plant.span-begins)/cue.duration,0,.44);
    if(hold<.003)return cue;
    return {...cue,duration:cue.duration*(1-hold),progress:clamp((cue.progress-hold)/(1-hold),0,1)};
  }

  function launchEase(entity,time){
    const takeoff=entity.motionState?.takeoff;
    if(!takeoff)return 1;
    return smooth(clamp((time-takeoff.ready)/takeoff.span,0,1));
  }

  function stepPhase(entity,index,stride){
    const group=(squadSteps[entity.key]||0)*(entity.id%3-1);
    const phase=hoofFalls[entity.key]?.[index]??(index===2?.26:index*.5+group*(index===0?.78:1));
    return ((stride/TAU+phase)%1+1)%1;
  }

  function supportWeight(phase,stance){
    return phase<stance?smooth(clamp(Math.min(phase/.16,(stance-phase)/.19),0,1)):0;
  }

  function stepBalance(rig,entity,stride,support){
    let sum=0,lateral=0,fore=0,settle=0;
    for(const [index,leg] of rig.legs.entries()){
      const phase=stepPhase(entity,index,stride);
      const load=supportWeight(phase,support);
      const foot=leg.footprint;
      if(!foot)continue;
      // Weight enters on impact, then rolls towards the front of the planted sole.
      const contact=phase/support;
      const impact=Math.sin(Math.PI*clamp(contact/.56,0,1))**2;
      settle=Math.max(settle,impact);
      lateral+=load*foot.near;
      if(rig.role==='mount')fore+=load*Math.sign(foot.center-rig.bounds.left-rig.bounds.width*.48);
      sum+=load;
    }
    const loading=Math.max(.83,sum);
    return {lateral:lateral/loading,fore:fore/loading,settle};
  }

  function walkPosture(rig,entity,gait,stride,pace,cue,time,support,balanceStep){
    if(!rig.walk||!gait)return null;
    const windup=cue?smooth(clamp(cue.progress/.68,0,1)):0;
    const age=time-(entity.attackPose?.at??-2);
    const duration=recoveryDuration(entity);
    const ready=age>=0?smooth(clamp((age-duration*.24)/(duration*.64),0,1)):1;
    const plant=entity.motionState?.plant;
    const holding=plant?plant.pace*(1-smooth(clamp((time-plant.at-plant.span*.61)/.19,0,1))):0;
    const push=launchEase(entity,time);
    const blend=clamp(Math.max(pace*(.36+.64*push),holding),0,1)*(1-windup)*ready;
    if(blend<=.006)return null;
    const walk=rig.walk;
    const [lean,twist,shift,carry,swing]=walkingPostures[walkingStyle(entity)];
    const near=stepPhase(entity,0,stride);
    const weight=balanceStep.lateral;
    const cross=Math.sin(TAU*(near-.18));
    const upper=-.34*cross+.66*weight;
    const step=Math.cos(TAU*2*(near-.14));
    const braced=entity.key==='ironwall'||entity.key==='gunner'||entity.key==='paladin';
    const balance=walk.rider?.80:1;
    const heading=entity.motionState?.travelFacing??entity.motionState?.facing??0;
    const forward=Math.cos(heading)*(entity.motionState?.travelFlip??entity.motionState?.flip??1);
    const along=Math.sin(heading);
    const across=Math.abs(forward);
    const mounting=mountedStride[entity.key];
    const weightMotion=groundedTorso[entity.key];
    const hipRoll=weight*(weightMotion?.roll??0);
    const hemFollow=(weightMotion?.hem??0)*Math.sin(TAU*(near-.47));
    const mountPitch=mounting?mounting.pitch+balanceStep.fore*mounting.rebound:.135+balanceStep.fore*.103;
    return {
      amount:blend,
      gather:blend*(.93+.07*Math.sin(TAU*(near-.15))),
      pivot:walk.pivot,
      chest:(lean*(.31+.69*forward)+upper*twist*.82+hipRoll*.53)*blend,
      x:(shift*weight*.54+lean*.115*balance*forward)*rig.bounds.width*blend,
      y:((walk.rider?-.010*step:.008*step)+lean*.085*along)*rig.bounds.height*blend,
      hip:(-weight*(.045+.016*across)-hipRoll+(walk.rider?.021:0)*step+
        (rig.role==='mount'&&!walk.rider?(mounting?mountPitch:.09+balanceStep.fore*.08):0))*blend,
      saddlePitch:rig.role==='mount'?mountPitch*blend:0,
      head:(-.73*(lean+upper*twist)+cross*.052)*blend,
      mountHead:(.098*step-.045*weight)*blend,
      free:entity.key==='earthgiant'?(.084-.14*cross)*blend:
        (-.39*cross-.19*weight)*blend*(braced?.39:entity.key==='golem'?.52:1),
      carry:(carry+(relaxedCarriage[entity.key]??0)+swing*cross)*blend,
      // The elbows lag behind the planted heel. A heavy fist comes to rest
      // behind the trunk while a ranged weapon stays cradled in front.
      elbow:Math.sin(TAU*(near-.27))*blend,
      loading:balanceStep.settle*blend,
      cloth:(.14*Math.sin(TAU*(near-.38))-.15*weight+(.42-balanceStep.settle)*.15+hemFollow)*blend,
    };
  }

  function chestPoint(value,walk){
    if(!walk)return value;
    const local=rotate(between(walk.pivot,value),walk.chest);
    return point(walk.pivot.x+walk.x+local.x,walk.pivot.y+walk.y+local.y);
  }

  function applyChest(ctx,walk){
    ctx.translate(walk.pivot.x+walk.x,walk.pivot.y+walk.y);
    ctx.rotate(walk.chest);
    ctx.translate(-walk.pivot.x,-walk.pivot.y);
  }

  function drawWalkBody(ctx,rig,walk,covering){
    const {body,pivot,overlap,rider,mountHead,cape,head,free}=rig.walk;
    const {width,height}=body;
    const top=Math.max(0,Math.round(pivot.y-overlap));
    const bottom=Math.min(height,Math.round(pivot.y+overlap));
    if(rider){
      ctx.save();
      ctx.translate(pivot.x,pivot.y);
      ctx.rotate(walk.saddlePitch);
      ctx.translate(-pivot.x,-pivot.y);
      ctx.drawImage(body,0,0);
      if(mountHead)drawPart(ctx,mountHead,walk.mountHead);
      ctx.restore();
    }else{
      ctx.save();
      ctx.translate(pivot.x,pivot.y);
      ctx.rotate(walk.hip);
      ctx.translate(-pivot.x,-pivot.y);
      if(covering)ctx.globalAlpha*=.74;
      ctx.drawImage(body,0,top,width,height-top,0,top,width,height-top);
      ctx.restore();
    }
    ctx.save();
    applyChest(ctx,walk);
    if(cape)drawPart(ctx,cape,walk.cloth-walk.chest*.38);
    if(rider)drawPart(ctx,rider);
    else ctx.drawImage(body,0,0,width,bottom,0,0,width,bottom);
    if(head)drawPart(ctx,head,walk.head);
    if(free)drawPart(ctx,free,walk.free);
    ctx.restore();
  }

  function flagSpearTurn(entity,cue,time,carry){
    const age=time-(entity.attackPose?.at??-2);
    const aim=cue?smooth(clamp(cue.progress/.71,0,1)):0;
    const follow=age>=0?1-smooth(clamp(age/.37,0,1)):0;
    const ready=Math.max(aim,follow);
    return carry*(1-ready)+(1.85+.24*Math.sin(cue?.angle??entity.attackPose?.angle??0))*ready;
  }

  // Wind-up, release and the fraction of the preparation held at full draw.
  const castingGesture={
    lovegoddess:[.95,-.58,.67],spiritgirl:[.39,-.73,.57],beamdrake:[-.46,.19,.61],
    beauty:[.70,-.51,.60],songmaid:[-.82,.46,.48],chained:[.58,-.61,.63],
    arkprincess:[-.64,.32,.72],chargemage:[.66,-.41,.77],soulchooser:[.36,-.60,.63],
    necro:[.42,-.33,.66],bride:[-.63,.48,.68],fairies:[.64,-.79,.50],
  };
  // Fraction of the preparation at maximum counterweight, travel of the
  // weapon and the torso, then how far the hand trails the hips. These
  // describe the actor, never a combat timer or a damage multiplier.
  const transfers={
    knight:[.43,.77,.61,.05], goblin:[.35,.59,.51,.024], bomb:[.52,.63,.55,.02],
    golem:[.45,.72,.60,.047], mermaid:[.49,.80,.58,.032],dragon:[.51,.75,.64,.035],
    skeletons:[.34,.44,.39,.02],valkyrie:[.39,.62,.55,.047],phoenix:[.49,.82,.66,.025],
    rider:[.42,.65,.52,.025],kraken:[.47,.64,.70,.055],spearimp:[.36,.54,.55,.045],
    wolves:[.38,.57,.49,.063],skel3:[.32,.49,.47,.03],harpy:[.32,.53,.54,.02],
    harpies:[.38,.57,.49,.02],mandrake:[.44,.54,.59,.032],fairies:[.37,.66,.55,.03],
    brute:[.41,.66,.59,.044],trident:[.40,.58,.64,.056],nightwitch:[.41,.68,.56,.044],
    wargoddess:[.40,.66,.67,.045],centaur:[.47,.71,.57,.034],necro:[.49,.69,.54,.043],
    siren:[.45,.78,.66,.063],shadow:[.37,.53,.57,.025],ninjamaster:[.31,.40,.34,.018],
    ironwall:[.47,.69,.63,.035],twinblade:[.28,.35,.39,.02],selkie:[.46,.69,.51,.046],
    shieldrider:[.43,.72,.54,.051],firedrake:[.46,.77,.65,.04],crimsonqueen:[.45,.69,.63,.035],
    deathmage:[.42,.62,.68,.05],interceptor:[.32,.59,.42,.02],sleeper:[.34,.47,.47,.025],
    spiritgirl:[.49,.75,.67,.05],paladin:[.43,.69,.56,.042],pigpal:[.37,.60,.49,.049],
    sorcerer:[.46,.71,.59,.045],beamdrake:[.38,.53,.48,.023],dragonking:[.51,.71,.64,.06],
    lovegoddess:[.44,.72,.57,.052],priestess:[.46,.69,.66,.054],skyvalk:[.36,.53,.48,.032],
    oneeye:[.40,.66,.54,.042],chained:[.45,.62,.57,.032],gunner:[.55,.81,.61,.024],
    summoner:[.43,.70,.55,.053],miasma:[.45,.63,.55,.043],flagmaiden:[.38,.60,.53,.029],
    bride:[.29,.32,.31,.026],underking:[.44,.67,.57,.049],earthgiant:[.44,.62,.57,.043],
    beauty:[.49,.75,.63,.045],nightqueen:[.41,.66,.57,.06],tigers:[.28,.35,.32,.027],
    whiteunit:[.42,.68,.61,.045],scoutunit:[.31,.48,.46,.012],blackunit:[.41,.61,.52,.052],
    dragonrider:[.40,.67,.57,.044],songmaid:[.46,.74,.64,.04],snowhealer:[.48,.72,.65,.05],
    soulchooser:[.49,.74,.56,.051],harvestblade:[.37,.59,.49,.045],crimsonblade:[.36,.53,.52,.025],
    commander:[.42,.71,.61,.052],heavymech:[.48,.72,.66,.04],whitemech:[.38,.63,.53,.046],
    redmech:[.41,.66,.59,.026],demonblade:[.36,.54,.48,.034],arkprincess:[.47,.74,.59,.046],
    chargemage:[.49,.73,.57,.05]
  };
  // Use a continuous path through three actual rig solves, instead of
  // multiplying several short easing functions over the last two frames.
  // The end is the same socket sampled by releasePoint. The feet finish
  // planting independently while the shoulder is already drawing back.
  const jointTracks=new WeakMap(),recoveringBodies=new WeakMap();
  function motionOffsets(rig,entity,time,clip,joints,cue){
    const spec=transfers[entity.key];
    if(!spec||!cue||!cue.duration||cue.progress>=1||cue.progress<=0||entity.asleep)
      return solveBody(rig,entity,time,clip,joints,cue);
    const prior=jointTracks.get(entity);
    if(prior?.time===time&&prior.progress===cue.progress&&prior.angle===cue.angle)
      return {...prior.solved};
    const [loadAt,hand,torso,lag]=spec;
    function sample(progress){
      const c={...cue,progress};
      const frame=actionClip(entity,c,time,relaxed);
      return solveBody(rig,entity,time,frame,individualPose(entity,c,time),c);
    }
    const active=solveBody(rig,entity,time,clip,joints,cue);
    const start=sample(0),load=sample(.49),end=sample(1);
    const p=cue.progress;
    const transfer=(name,peak,weight)=>{
      const a=start[name],b=load[name],c=end[name];
      // Limit backswing for fast weapons. Keep the original contact and
      // leave a little forward velocity to carry into the follow-through.
      const v=a+(b-a)*weight;
      if(p<peak)return a+(v-a)*smooth(p/peak);
      const u=(p-peak)/(1-peak);
      return v+(c-v)*u*u*(2.54-1.54*u);
    };
    active.armAngle=transfer('armAngle',loadAt+lag,hand);
    active.tilt=transfer('tilt',loadAt,torso);
    active.bodyX=transfer('bodyX',loadAt-.057,torso);
    active.bodyY=transfer('bodyY',loadAt-.018,Math.min(1,torso+.15));
    active.recoil=transfer('recoil',loadAt,torso);
    active.recoilY=transfer('recoilY',loadAt,torso);
    jointTracks.set(entity,{time,angle:cue.angle,progress:p,solved:{...active}});
    return active;
  }
  function solveBody(rig,entity,time,clip,joints,cue){
    const {role,bounds}=rig;
    const gait=individualGaits[entity.key]||gaits[role];
    const stride=entity.motionState?.stride||0;
    const moving=entity.motionState?.pace||0;
    const pivot=clamp((time-(entity.motionState?.pivotAt??-1))/(entity.motionState?.pivotSpan??.2),0,1);
    const turning=Math.sin(Math.PI*pivot)**2*(1-clip.brace*.76);
    const opening=turning*(1-2*smooth(pivot));
    const pace=moving*(1-clip.brace)*(1-turning*.64);
    const stance=clip.brace*(1-moving*.64);
    const speed=entity.motionState?.travelSpeed;
    const gaitEffort=stepEffort(speed);
    const runLean=speed===undefined?0:.055*smooth(clamp((speed-29)/36,0,1))*pace;
    const beat=motionPhase(entity,time)+((entity.formationIndex??entity.id??0)%5)*1.43;
    const support=entity.motionState?.strideSupport??gait?.[2];
    const cycle=(stride/TAU)%1;
    const load=rig.legs.length?stepBalance(rig,entity,stride,support):null;
    const force=footWeightByActor[entity.key]??supportForce[role];
    const heading=entity.motionState?.travelFacing??entity.motionState?.facing??0;
    const horizontal=Math.cos(heading)*(entity.motionState?.travelFlip??entity.motionState?.flip??1);
    const vertical=Math.sin(heading);
    const planted=gait?Math.sin(Math.PI*Math.min(1,cycle/support))**2*(stanceWeight[entity.key]??0):0;
    const walking=window.BattleMaterials?.choreography(entity.key)?.gait;
    const rock=(entity.key==='bomb'?Math.sin(stride-.35)*.043:0)+
      Math.sin(stride-.60)*(walking?.roll??0);
    const shoulderFall=role==='heavy'?.68:role==='mount'?1.13:.85;
    const compression=load&&force?(load.settle-.30)*force.sink:0;
    const lateral=load&&force?load.lateral*force.sway:0;
    const legBody=gait?(.008-gait[4]*shoulderFall*.66*Math.cos(stride*2-.39)+compression+
      lateral*horizontal*.32+planted*.28+rock*.35)*pace*gaitEffort:0;
    const weightShift=gait?load.lateral*(groundedTorso[entity.key]?.hips??0)*pace*gaitEffort:0;
    const float=role==='flight'?-Math.cos(beat)*(.030+.012*moving)*(1-stance*.30):
      role==='hover'?-(hoverRhythm[entity.key]?.[2]??.023)*Math.cos(beat)*(1-stance*.23):0;
    const bank=entity.key==='heavymech'?.075:entity.key==='lovegoddess'?.058:
      entity.key==='bride'?.074:entity.key==='deathmage'?.062:0;
    const paw=rig.paw?wolfPawMotion(entity,cue,time):null;
    const mounting=mountedStride[entity.key];
    const suspension=mounting?(mounting.drop*(.48+.52*(load.fore+1)/2)+load.settle*.020)*pace:0;
    // A forward punch at the far tower moves the shoulder up the board;
    // applying all of the lunge on screen X would carry the fist past it.
    const drive=rig.punch?impactTurn(entity,cue,time,0):null;
    const thrustY=drive?Math.sin(drive.bearing)*drive.weight:0;
    const sideLoad=(entity.key==='earthgiant'?.44:1)*(1-Math.abs(thrustY)*.91);
    const dive=entity.key==='bride'?(cue?-Math.sin(cue.progress*Math.PI)*.21:
      .11*Math.sin(Math.PI*clamp((time-(entity.attackPose?.at??-2))/.31,0,1))):0;
    const bodyY=bounds.height*(legBody+suspension+float+clip.body+(paw?.drop??0)+thrustY*.098+dive);
    const motionWeight=entity.key==='skeletons'?.078:entity.key==='knight'?.061:
      entity.key==='bomb'?.038:role==='mount'?.036:.044;
    const carry=gait?(Math.sin(stride-.37)*motionWeight*.48+lateral*Math.abs(vertical))*pace+weightShift:0;
    const bodyX=role==='tower'?0:bounds.width*((clip.reach*.43+(joints?.reach??0))*sideLoad+carry);
    // Heavy weapons are carried with the torso. A knife hand is free to
    // counter-swing, while the shield and the barrel stay supported.
    const weapon=physicalAttacks[entity.key]?.[0];
    const walk=walkPosture(rig,entity,gait,stride,pace,cue,time,support,load);
    if(walk){
      walk.chest=walk.chest*gaitEffort+runLean*walk.amount;
      walk.head-=runLean*walk.amount*.68;
    }
    const supported=weapon==='barrel'||weapon==='shield'||weapon==='lance'||weapon==='staff'||weapon==='hammer';
    const carryLoad=entity.key==='brute'?.36:entity.key==='golem'?.29:entity.key==='gunner'?.12:0;
    const armSwing=rig.swords||rig.walk?.hold?0:walk?walk.carry*gaitEffort+carryLoad*(walk.elbow*.50+walk.loading*.21):
      gait?Math.sin(stride+.7)*pace*gait[5]*(supported?.48:1)*gaitEffort:0;
    const drift=role==='swim'?Math.sin(beat+.5)*.07:0;
    const driftLean=moving*(hoverRhythm[entity.key]?.[3]??.045);
    const horsePitch=hoofWeight[entity.key]??0;
    const plant=rig.walk?entity.motionState?.plant:null;
    const set=plant?clamp((time-plant.at)/plant.span,0,1):1;
    const weightTransfer=plant?Math.sin(Math.PI*set)**2*plant.pace:0;
    const release=launchEase(entity,time);
    const rising=entity.motionState?.takeoff?Math.sin(Math.PI*release)**2:0;
    const walkingTilt=gait?(Math.sin(stride+.5)*gait[4]*(walk?.78:1.7)+horsePitch*.79+planted*1.22)*pace+
      weightTransfer*.046+rising*.033:driftLean;
    const recoilPose=entity.recoilPose;
    const impactAge=recoilPose?time-recoilPose.at:1;
    const phase=clamp(impactAge/(recoilPose?.duration??.27),0,1);
    const impact=recoilPose?.fromAttack?Math.sin(Math.PI*phase**.66)**2:Math.sin(Math.PI*phase)**2;
    const caught=(recoilPose?.weight??0)*impact;
    const lean=caught*(recoilPose?.direction??0)*(entity.motionState?.flip??1);
    let tilt=role==='tower'?0:(clip.tilt+(joints?.tilt??0))*sideLoad+walkingTilt-
      lean*((recoilPose?.cut?.237:recoilPose?.thrust?.186:.154)+(recoilPose?.turn??0))+opening*.141+Math.sin(beat-.3)*bank*(.35+moving*.65);
    const attackAge=time-(entity.attackPose?.at??-1);
    const drivenArm=clip.rotation+armSwing+drift+lean*(recoilPose?.fromAttack?.23:.066)+(joints?.arm??0)+
      alignWeapon(rig,entity,clip,time,cue)+(paw?.shoulder??0);
    let armAngle=entity.key==='flagmaiden'?flagSpearTurn(entity,cue,time,armSwing):
      entity.key==='interceptor'?drivenArm*.24:drivenArm;
    const targetTurn=impactTurn(entity,cue,time,tilt+(walk?.chest??0));
    // The shield slides forward on the arm. The horse's neck stays
    // attached to the saddle rig throughout the charge.
    if(entity.key==='shieldrider'){
      const raised=cue?smooth(clamp(cue.progress*1.7,0,1)):0;
      armAngle=armAngle*.08-.13*raised-.083*(targetTurn?.weight??0);
    }
    if(rig.mouth&&['dragon','dragonking','firedrake'].includes(entity.key)){
      // Ease the neck toward the receiver before the jaw opens.
      const shot=cue??entity.attackPose;
      if(shot){
        const aim=Math.atan2(Math.sin(shot.angle),Math.abs(Math.cos(shot.angle)));
        const axis=angle(between(rig.action.start,rig.mouth.tip));
        const follow=cue?smooth(clamp(cue.progress/.79,0,1)):
          1-smooth(clamp((attackAge-.087)/.28,0,1));
        armAngle+=turn(armAngle,clamp(aim-axis-tilt,-.95,1.02))*follow;
      }
    }
    const gesture=castingGesture[entity.key];
    if(gesture){
      const [lift,send,delay]=gesture;
      const pull=cue?smooth(clamp(cue.progress/delay,0,1)):0;
      const cast=cue?smooth(clamp((cue.progress-delay)/(1-delay),0,1)):0;
      const rest=1-smooth(clamp((attackAge-.056)/.32,0,1));
      armAngle=armAngle*.42+(cue?lift*pull+(send-lift)*cast:send*rest);
    }
    const hammer=entity.key==='ironwall';
    const axis=rig.infantry?-.44:actionAxis[entity.key];
    if(rig.infantry){
      // In a packed file, bring the point close to the ground between thrusts.
      const armed=cue?smooth(clamp(cue.progress*1.43,0,1)):1-smooth(clamp((attackAge-.07)/.23,0,1));
      armAngle+=(.97+.081*(entity.id%3))*(1-armed);
    }
    if(entity.key==='commander'&&cue)armAngle-=.96*Math.sin(cue.progress*Math.PI);
    if(entity.key==='whitemech'&&cue)armAngle-=.47*Math.sin(cue.progress*Math.PI);
    if(entity.key==='trident'&&cue)armAngle+=.38*Math.sin(cue.progress*Math.PI);
    if(hammer&&cue){
      const draw=smooth(clamp(cue.progress/.48,0,1));
      // Both gauntlets take the weight above the far shoulder before the drive.
      armAngle+=turn(armAngle,-1.37)*draw;
    }
    if(targetTurn&&axis!==undefined){
      const goal=targetTurn.bearing-axis+targetTurn.follow+(entity.key==='commander'?.30:0);
      armAngle+=turn(armAngle,goal)*targetTurn.weight;
    }
    let recoil=role==='tower'?clip.reach*bounds.width*.3:0,recoilY=0;
    if(targetTurn&&(hammer||rig.infantry||['rider','interceptor','whitemech','trident','commander','whiteunit','redmech','demon'].includes(entity.key))){
      const drive=targetTurn.weight*(hammer?.164:rig.infantry?.08:.094)*bounds.height;
      recoil+=drive*Math.cos(targetTurn.bearing);
      recoilY+=drive*Math.sin(targetTurn.bearing);
      if(entity.key==='commander')recoil+=bounds.width*.135*targetTurn.weight;
    }
    if(entity.key==='shieldrider'&&targetTurn){
      recoil=bounds.width*.050*targetTurn.weight;
      recoilY=bounds.height*.056*Math.sin(targetTurn.bearing)*targetTurn.weight;
    }
    if(weapon==='barrel'&&attackAge>=0&&attackAge<.29){
      const bore=angle(between(rig.action.start,rig.action.end))+armAngle;
      const impulse=bounds.width*.095*Math.sin(Math.PI*clamp(attackAge/.29,0,1)**.46);
      recoil-=Math.cos(bore)*impulse;recoilY=-Math.sin(bore)*impulse;
    }
    if(entity.key==='shieldrider'&&attackAge>=0&&attackAge<.63){
      const turnIn=Math.sin(Math.PI*clamp((attackAge-.34)/.29,0,1));
      recoil-=bounds.width*.04*turnIn;
      recoilY+=bounds.height*.028*turnIn;
    }
    if(entity.key==='scoutunit'){
      const shot=cue??entity.attackPose;
      const burst=attackAge>=0&&attackAge<.137?Math.sin(Math.PI*attackAge/.137):0;
      armAngle*=.14;
      if(shot){
        recoil=-bounds.width*.11*burst*Math.abs(Math.cos(shot.angle));
        recoilY=-bounds.height*.09*burst*Math.sin(shot.angle);
      }
    }
    // Stagger the wrists of two casters facing inward. Release sockets and
    // hand artwork both sample this pose, including on the recovery frames.
    if(entity.key==='summoner'){
      const side=(entity.formationIndex??0)%2===0?-1:1;
      const lift=cue?smooth(cue.progress):attackAge>=0?1-smooth(clamp(attackAge/.45,0,1)):0;
      armAngle+=side*(.21+.19*lift);
      recoilY+=side*bounds.height*(.023+.028*lift);
    }
    const narrowStep=rig.legs.length===2&&(role==='foot'||role==='light'||role==='heavy')?
      (narrowSteps[entity.key]??(role==='heavy'?.37:role==='light'?.63:.59)):0;
    const soleHeight=narrowStep?Math.max(rig.legs[0].lower.end.y,rig.legs[1].lower.end.y):0;
    const overhead=entity.asleep?0:1-smooth(clamp(Math.max(clip.brace,clip.rearBrace,clip.stepLift*.82,Math.abs(joints?.nearY??0)*1.4)/.72,0,1));
    // A different transfer of weight at the end of each cast. releasePoint
    // samples these same joints, so a missile follows the wrist or the jaw.
    const draw=cue?smooth(clamp(cue.progress/.71,0,1))*(1-smooth(clamp((cue.progress-.77)/.23,0,1))):0;
    const send=cue?smooth(clamp((cue.progress-.77)/.23,0,1)):1-smooth(clamp(attackAge/(entity.key==='bride'?.42:.28),0,1));
    let surge=0,rise=0;
    if(entity.key==='bride'){
      surge=send*.149-draw*.072;rise=draw*.086-send*.047;
      tilt+=send*.315-draw*.154;armAngle+=send*.52-draw*.28;
    }else if(entity.key==='lovegoddess'){
      rise=.096*draw+.034*send;tilt+=draw*.112-send*.087;armAngle+=.21*draw-.31*send;
    }else if(entity.key==='beamdrake'){
      surge=draw*.056-.045*send;tilt+=.132*draw-.11*send;
    }else if(entity.key==='nightqueen'){
      rise=.047*draw-.045*send;tilt+=.215*send-.12*draw;
      surge=.096*send-.045*draw;armAngle+=.54*send-.32*draw;
    }else if(entity.key==='nightwitch'){
      rise=.075*draw;surge=.076*send;armAngle+=.23*send-.38*draw;
    }else if(entity.key==='flagmaiden'){
      surge=send*.089-draw*.048;tilt+=.15*send-.081*draw;armAngle+=send*.088-draw*.12;
    }else if(entity.key==='mermaid'){
      rise=draw*.075-send*.023;armAngle+=.17*send-.22*draw;
    }else if(entity.key==='selkie'){
      surge=.098*send-.055*draw;tilt+=send*.22-draw*.11;armAngle+=.27*send-.14*draw;
    }
    armAngle+=turning*.39+opening*.31;
    if(walk&&turning){
      // Lead with the head, rotate hips toward the planted boot, sweep
      // the off hand across the belt and let the hem lag behind the torso.
      walk.head-=opening*.25;
      walk.hip+=opening*.14;
      walk.chest-=turning*.109;
      walk.free-=turning*.48;
      walk.x-=bounds.width*.054*turning;
      walk.cloth+=.39*Math.sin(Math.PI*clamp((pivot-.15)/.85,0,1))**2;
    }
    const pivotArm=entity.key==='underking'?-1.04:entity.key==='oneeye'?-.94:
      entity.key==='commander'?-.96:entity.key==='tigers'?-.92:entity.key==='chargemage'?-.92:null;
    const fold=pivotArm===null||cue||attackAge<.29?0:Math.sin(Math.PI*smooth(clamp(pivot/.94,0,1)))**2;
    if(fold)armAngle+=(pivotArm-armAngle)*fold;
    return RoyalArena.direct(entity,rig,{gait,stride,support,pace,stance,beat,fold,bodyX:bodyX+bounds.width*(surge-.036*opening),attackAge,time,narrowStep,soleHeight,overhead,gaitEffort,bodyY:bodyY+bounds.height*((recoilPose?.heavy?.097:recoilPose?.thrust?.024:.054)*caught+turning*.048+weightTransfer*.029-rising*.012-rise),tilt,armAngle,walk,
      pawTurn:paw?.wrist??0,digitTurn:paw?.digits??0,recoil,recoilY},cue);
  }

  function bodyPivot(bounds) {
    return point(bounds.left+bounds.width*.50,bounds.top+bounds.height*.64);
  }
  function groundedY(entity,image,height) {
    if(!image?.naturalHeight)return;
    const {legs,role}=prepare(entity,image);
    if(!legs.length)return;
    const floor=plantedSoles[entity.key]??(role==='mount'?.40:.37);
    const sole=Math.max(...legs.map(leg=>leg.lower.end.y))*height/image.naturalHeight;
    return clamp(entity.r*floor-sole,-height*1.02,-height*.76);
  }

  const squadSteps={goblin:.14,skeletons:.25,skel1:.12,spearimp:.095,wolves:.22,tigers:.21,demon:.14};
  const heelClearance={knight:.034,archer:.033,bomb:.046,spearimp:.029,skeletons:.038,
    paladin:.038,sleeper:.044,brute:.032,earthgiant:.042,beauty:.037,heavymech:.043,summoner:.042,
    pigpal:.036,interceptor:.034,twinblade:.041,rider:.046,
    flagmaiden:.048,gunner:.061,moonhunter:.056,demonblade:.050,crimsonblade:.054,skel1:.043,snowhealer:.041,necro:.035,
    skel3:.027,rideronfoot:.034,golem:.024,valkyrie:.038,sorcerer:.035,tigers:.027,
    shieldrider:.035,ironwall:.032,watch:.031,nightwitch:.029,arkprincess:.044,commander:.037,mandrake:.037,ninjamaster:.036};
  const forwardPlant={knight:.22,archer:.17,bomb:.29,skel1:.24,skeletons:.32,rideronfoot:.21,snowhealer:.27,
    valkyrie:.26,shieldrider:.24,sleeper:.23,tigers:.25,demon:.22,flagmaiden:.23,wolves:.25,ninjamaster:.26,commander:.22,mandrake:.26};

  const narrowSteps={knight:.55,rideronfoot:.69,paladin:.49,golem:.32,twinblade:.68,
    valkyrie:.69,sleeper:.74,archer:.61,ironwall:.38,arkprincess:.49,ninjamaster:.70};

  function footOffset(entity,leg,index,motion,clip,bounds,scale,projection,flip,joints){
    const {gait,stride,pace,stance,time}=motion;
    const [reach,lift,defaultSupport]=gait;
    const support=motion.support??defaultSupport;
    const [bend,heel,width]=groundSteps[entity.key]||[.43,1,.43];
    const state=entity.motionState;
    const offset=entity.id%3-1;
    const cycle=stepPhase(entity,index,stride);
    const view=leg.footprint?(motion.overhead??0):0;
    const movingPace=state?.gaitBlend??pace;
    const plantedBlend=movingPace*(1-clip.brace);
    const heading=state?.travelFacing??state?.facing??0;
    const rate=strideRate(entity);
    const halfStance=Math.PI*support/(rate*scale);
    const reachable=strideReach(leg);
    const articulation=articulatedStride[entity.key];
    const legSpan=articulation?reachable/.88:length(between(leg.upper.start,leg.lower.end));
    const widthLimit=bounds.width*.135;
    const underHip=clamp((leg.upper.start.x-leg.lower.end.x)*(motion.narrowStep??0),-widthLimit,widthLimit);
    // A foot drawn high in the attack illustration comes closer to the
    // board during a stride. Leave enough depth for the angled battlefield.
    const lowerToBoard=motion.soleHeight?clamp(motion.soleHeight-leg.lower.end.y-bounds.height*.09,0,bounds.height*.08):0;
    const walking=window.BattleMaterials?.choreography(entity.key)?.gait;
    const lead=leg.lead;

    function strideFoot(phase,direction,weight,effort=motion.gaitEffort??1){
      const swing=clamp((phase-support)/(1-support),0,1);
      // The heel unrolls first. Bring the toe underneath the knee before planting.
      const liftPhase=Math.sin(Math.PI*swing)**1.8*(.87+.11*Math.cos(swing*Math.PI));
      const xDir=Math.cos(direction)*flip;
      const strideX=clamp(halfStance*xDir,-reachable*.55,reachable*.55);
      const strideY=clamp(halfStance*Math.sin(direction)/projection,-reachable*bend,reachable*bend);
      const sole=1-2*Math.min(1,phase/support)+2*smooth(swing)-Math.sin(2*Math.PI*swing)*.032;
      const lateral=(lead?1:-1)*(1-Math.abs(xDir))*bounds.width*reach*
        (width*(motion.narrowStep?.19:.62)+Math.abs(offset)*(squadSteps[entity.key]||0)*(motion.narrowStep?.35:.46));
      const clear=((walking?.heel??0)*(lead?.62:-.78)+(forwardPlant[entity.key]??0)*(lead?.38:-.34))*liftPhase;
      const stepUp=liftPhase*(lift*heel*bounds.height+(walking?.lift??0)*legSpan)*effort*
        clamp(support/.48,.74,1);
      const tuck=liftPhase*view*(articulation?.lift??0)*legSpan;
      const center=underHip*(1.08-Math.abs(xDir)*.28);
      return {x:(sole*strideX+(center+lateral)*(1-view)+clear*legSpan*(1-view*.86))*weight,
        y:(sole*strideY-stepUp*(1-view*(1-(leg.footprint?.lift??1)))-tuck+lowerToBoard*(1-view))*weight,
        landing:phase<.13?(1-phase/.13)**2*weight:0,toe:Math.sin(Math.PI*swing*1.65)*.23*weight};
    }

    let locomotion=strideFoot(cycle,heading,plantedBlend);
    const takeoff=state?.takeoff,plant=state?.plant??takeoff?.plant;
    if(plant){
      let phase=stepPhase(entity,index,plant.stride);
      const age=time-plant.at;
      const t=clamp(age/plant.span,0,1);
      const swings=phase>support;
      // A sole already on the floor stays at the point where it stopped.
      // Only the airborne foot finishes its arc and closes the stance.
      if(swings)phase+=(1-phase)*smooth(t);
      const ground=strideFoot(phase,plant.direction,plant.blend,plant.effort);
      const landed=age-plant.span;
      ground.landing=swings&&landed>=0?plant.blend*(1-clamp(landed/.065,0,1)):0;
      if(takeoff){
        const q=launchEase(entity,time);
        const dx=entity.x-takeoff.x,dy=entity.y-takeoff.y;
        const maxDrag=Math.PI*1.12/rate;
        const anchored=Math.min(1,maxDrag/(Math.hypot(dx,dy)||1));
        const driftX=dx*anchored*flip/scale;
        const driftY=dy*anchored/(scale*projection);
        locomotion={x:(ground.x-driftX)*(1-q)+locomotion.x*q,y:(ground.y-driftY)*(1-q)+locomotion.y*q,
          landing:locomotion.landing*q,toe:ground.toe*(1-q)+locomotion.toe*q};
      }else locomotion=ground;
    }else if(takeoff){
      const q=launchEase(entity,time);
      locomotion={x:locomotion.x*q,y:locomotion.y*q,landing:locomotion.landing*q,toe:locomotion.toe*q};
    }
    const soleView=leg.footprint?projectedFoot(leg,plant?.direction??heading,projection,flip):point(0,0);
    if(view&&plant&&takeoff){
      const anchor=projectedFoot(leg,heading,projection,flip);
      const blend=launchEase(entity,time);
      soleView.x+=(anchor.x-soleView.x)*blend;
      soleView.y+=(anchor.y-soleView.y)*blend;
    }
    const crouch=lead?stance:clip.rearBrace*(1-(state?.pace||0)*.64);
    const footReset=(lead?clip.stepLift:clip.rearLift)*(1-pace);
    const heelClear=(heelClearance[entity.key]||0)*footReset*bounds.height;
    const liftPhase=Math.sin(Math.PI*clamp((cycle-support)/(1-support),0,1))**1.65;
    const firstStrikeAge=motion.attackAge;
    const clearHeel=entity.key==='sleeper'&&lead&&firstStrikeAge>=0&&firstStrikeAge<.38?
      Math.sin(Math.PI*firstStrikeAge/.38)**2:0;
    const sleeperWalk=entity.key==='sleeper'&&!entity.asleep?pace:0;
    const kneeLift=lead?sleeperWalk*.13*liftPhase:0;
    const xOffset=(lead?joints?.farX:joints?.nearX)??0;
    const yOffset=(lead?joints?.farY:joints?.nearY)??0;
    return {
      x:locomotion.x+soleView.x*view+bounds.width*reach*(lead?.59:-.31)*crouch+
        (xOffset+.31*clearHeel)*legSpan+heelClear*(lead?.59:-.42),
      y:locomotion.y+soleView.y*view-(lift*bounds.height*(lead?.79:.58)*footReset+heelClear)+
        (yOffset-.13*clearHeel-kneeLift)*legSpan,
      landing:locomotion.landing,toe:locomotion.toe,
      flex:((leg.footprint?.flex??0)*(.36+.64*liftPhase)+
        (articulation?.bend??0)*(.21+.79*liftPhase))*legSpan*plantedBlend,
      heading:plant?.direction??heading,
    };
  }

  const throwingWingByActor={harpy:1,harpies:0};
  const wingEffort={dragon:.20,dragonking:.46,beamdrake:.32,phoenix:.31,dragonrider:.14,
    fairies:.22,harpies:.18,nightwitch:.14,skyvalk:.16,soulchooser:.12,firedrake:.075};

  function wingTurn(entity,wing,index,clip,motion,time,cue){
    const {stance,beat}=motion;
    const amplitude=(flightRhythm[entity.key]||swimRhythm[entity.key]||hoverRhythm[entity.key])?.[1]??.14;
    const side=wing.end.x>=wing.start.x?1:-1;
    const shift=entity.key==='harpy'?.76:entity.key==='harpies'?1.08:entity.key==='fairies'?.68:
      entity.key==='nightwitch'?.94:entity.key==='skyvalk'?.71:.48;
    const stroke=Math.sin(beat-index*shift+(entity.formationIndex||0)*(entity.key==='harpies'?1.52:.52));
    const brake=(clip.stepLift-index*.12)*stance;
    const close=entity.key==='spirit'?.83:entity.key==='demonform'||entity.key==='skyvalk'||entity.key==='nightwitch'?.62:.42;
    const lift=entity.key==='nightwitch'?.115:entity.key==='skyvalk'?.074:0;
    const returnStroke=entity.key==='nightwitch'&&index>0?Math.sin(Math.PI*clip.rearLift)*.095:0;
    const feather=amplitude*(stroke*(1-stance*.46)-stance*close+brake*.72)+lift*Math.cos(beat-index*.61)+returnStroke;
    const age=time-(entity.attackPose?.at??-1);
    let cast=0;
    if(index===throwingWingByActor[entity.key]){
      if(cue){
        const wind=clamp((cue.progress-.28)/.72,0,1);
        cast=-.42*Math.sin(Math.PI*wind)**2+.34*smooth(wind);
      }else if(age>=0&&age<.22){
        const elapsed=age/.22;
        cast=.34*(1-smooth(elapsed))-.24*Math.sin(Math.PI*elapsed)**2;
      }
    }
    const driven=wingEffort[entity.key]??0;
    const flap=(beat/TAU+index*.17)%1;
    const power=flap<.42?-1+2*smooth(flap/.42):1-2*smooth((flap-.42)/.58);
    const drive=driven*power*(1-.42*stance)+(['harpy','harpies','skyvalk'].includes(entity.key)?stroke*.16-(motion.breath?.brace||0)*.41+(motion.breath?.send||0)*.48:0);
    if(entity.key==='harpy'||entity.key==='harpies'||entity.key==='fairies'){
      const lift=cue?smooth(clamp(cue.progress/.69,0,1)):0;
      const delay=(entity.formationIndex%3||0)*.022;
      const sweep=cue?smooth(clamp((cue.progress-.75)/.25,0,1)):0;
      const drop=cue?-.76*lift+1.2*sweep:.44*(1-smooth(clamp((age-delay-.056)/.22,0,1)));
      cast=drop*(entity.key==='fairies'?.55:index===throwingWingByActor[entity.key]?1.08:.76);
    }
    if(entity.key==='beamdrake'||entity.key==='lovegoddess'||entity.key==='bride'){
      const load=cue?Math.sin(Math.PI*cue.progress)**2:0;
      const stroke=cue?0:Math.sin(Math.PI*clamp((age-index*.016)/.34,0,1))**2;
      cast+=entity.key==='bride'?.38*load-.31*stroke:entity.key==='beamdrake'?-.48*load+.49*stroke:-.34*load+.19*stroke;
    }
    return side*(feather+cast+drive);
  }

  function releasePoint(entity,image,x,y,scale,time,cue,flip){
    cue=carryInterruptedAim(entity,preparedCue(entity,cue,time),time,false);
    const rig=prepare(entity,image), {bounds,action}=rig;
    const wingIndex=throwingWingByActor[entity.key];
    const throwingWing=rig.wings[wingIndex];
    const sampled=throwingWing?actionStates.get(entity):null;
    const clip=sampled?.time===time&&sampled.attack===entity.attackPose?
      sampled.pose:actionClip(entity,cue,time,sampled?.pose??relaxed);
    const motion=motionOffsets(rig,entity,time,clip,individualPose(entity,cue,time),cue);
    const {bodyX,bodyY,armAngle,pawTurn,digitTurn,recoil,recoilY,tilt,walk}=motion;
    const pivot=bodyPivot(bounds);
    let local, shot;
    if(rig.spear){
      const prop=rig.spear.part;
      const p=spearPose(rig,armAngle,{progress:1},entity,time);
      local=p.tip;
      const direction=rotate(between(prop.start,prop.end),p.turn);
      shot={axis:direction,shaft:rig.spear.shaftLength};
    }else if(rig.archery){
      shot=window.BattleArchery.launch(rig.archery,entity,cue,time,flip);
      local=shot.point;
    }else if(rig.throwingHand){
      const hand=rig.throwingHand;
      local=jointUnder(hand,{start:hand.end},discHandTurn(entity,cue,time));
    }else if(rig.punch){
      local=punchPose(rig,entity,motion,cue,time,x,y,scale,flip,clip.air).tip;
    }else if(bodySockets[entity.key]){
      const [x,y]=bodySockets[entity.key];
      local=point(bounds.left+bounds.width*x/100,bounds.top+bounds.height*y/100);
    }else if(rig.swords){
      const hand=rig.swords[0];
      const pose=swordArmPose(hand,entity,armAngle,walk,tilt,cue,time);
      const edge=rotate(between(hand.blade.start,hand.blade.end),pose.bladeTurn);
      local=point(pose.grip.x+recoil+edge.x,pose.grip.y+recoilY+edge.y);
    }else if(throwingWing){
      const feather=rotate(between(throwingWing.start,throwingWing.end),
        wingTurn(entity,throwingWing,wingIndex,clip,motion,time,cue));
      local=point(throwingWing.start.x+feather.x,throwingWing.start.y+feather.y);
    }else if(rig.mouth){
      const opening=jawAngle(rig.mouth,entity,cue,time);
      const mouth=jointUnder(action,{start:rig.mouth.tip},armAngle);
      local=point(mouth.x,mouth.y+Math.sin(opening)*4.2);
    }else if(rig.paw){
      const {knuckles,pawAngle}=wolfPawJoints(rig,armAngle,pawTurn);
      const tip=rotate(between(rig.digits.start,rig.digits.end),pawAngle+digitTurn);
      local=point(knuckles.x+recoil+tip.x,knuckles.y+tip.y);
    }else{
      const coords=shotSockets[entity.key];
      const muzzle=coords?point(bounds.left+bounds.width*coords[0]/100,bounds.top+bounds.height*coords[1]/100):action.end;
      const hold=rig.walk?.hold;
      if(hold){
        const {elbow,foreAngle}=knightSwordArm(hold,entity,armAngle,walk,tilt,cue,time);
        const offset=rotate(between(hold.fore.start,muzzle),foreAngle);
        local=point(elbow.x+recoil+offset.x,elbow.y+recoilY+offset.y);
      }else{
        const offset=rotate(between(action.start,muzzle),armAngle);
        local=point(action.start.x+recoil+offset.x,action.start.y+recoilY+offset.y);
      }
    }
    const tip=rotate(between(pivot,chestPoint(local,walk)),tilt);
    const socket=point(x+(bodyX+pivot.x+tip.x)*scale,y+(bodyY-bounds.height*clip.air+pivot.y+tip.y)*scale);
    if(shot){
      socket.axis=rotate(shot.axis,tilt+(walk?.chest??0));
      socket.length=shot.shaft*scale;
    }
    return socket;
  }

  function paint(ctx, entity, image, x, y, scale, time, cue, frozen=false, flip=entity.motionState?.flip??1, presentation={}) {
    const {layer='body',groundOffset=0,projection=1,covering=false,packed=false,collapse=0}=presentation;
    const pawOnly=layer==='pawContact',weaponOnly=layer==='weapon',soleOnly=layer==='soles',wingOnly=layer==='releaseWing',layerOnly=layer!=='body';
    const rig=prepare(entity,image), {role,bounds,action}=rig;
    const amplitude=(flightRhythm[entity.key]||swimRhythm[entity.key]||hoverRhythm[entity.key])?.[1]??.14;
    const previous=actionStates.get(entity);
    const motionTime=frozen?(entity.motionState?.frozenAt??previous?.time??time):time;
    cue=preparedCue(entity,cue,motionTime);
    if(rig.walk&&!collapse)cue=carryInterruptedAim(entity,cue,motionTime,!layerOnly&&!frozen);
    if(layerOnly&&(!previous||soleOnly&&!rig.legs.length))return;
    let clip=layerOnly?previous.pose:frozen?(previous?.pose??actionClip(entity,null,motionTime,relaxed)):actionPose(entity,cue,time);
    if(entity.key==='sleeper'){
      const wake=clamp((time-(entity.wokeAt??-1))/.32,0,1);
      if(entity.asleep)clip=sleepingPose;
      else if(wake<1){
        const q=1-smooth(wake);
        clip={...clip,tilt:clip.tilt+.31*q,body:clip.body+.22*q,reach:clip.reach-.10*q,
          rearLift:clip.rearLift+.36*q,stepLift:clip.stepLift+.26*q};
      }
    }
    if(frozen)actionStates.set(entity,{attack:entity.attackPose,pose:clip,start:previous?.start??relaxed,time});
    const receiver=contactRecoil(entity,time);
    const actorJoints=collapse?{
      arm:.36*collapse,tilt:.54*collapse,reach:-.09*collapse,
      nearX:-.21*collapse,nearY:-.15*collapse,farX:.23*collapse,farY:-.26*collapse,
    }:individualPose(entity,cue,motionTime);
    const knees=role==='flight'||role==='swim'||role==='hover'?0:1;
    const joints=receiver?Object.fromEntries(jointFields.map(field=>[
      field,(actorJoints?.[field]??0)+(receiver[field]??0)*(field.startsWith('near')||field.startsWith('far')?knees:1),
    ])):actorJoints;
    const motion=motionOffsets(rig,entity,motionTime,clip,joints,cue);
    // Keep the release socket exact. Then let weapon mass and recoil
    // settle over the next few ticks, including if an aim is cancelled.
    // Only a body pass writes this record, so drawing the foreground
    // arm, wings or soles cannot accelerate the recovery.
    if(transfers[entity.key]&&!collapse&&!frozen){
      const prevBody=recoveringBodies.get(entity);
      const dt=motionTime-(prevBody?.time??-1);
      const age=motion.attackAge;
      if(dt===0&&prevBody){
        Object.assign(motion,prevBody.values);
      }else if(!layerOnly){
        const values={};
        const easing=prevBody&&dt>0&&dt<.099&&age>.001&&
          ((!cue&&age<.52)||(!cue&&prevBody.drawing)||(cue&&cue.progress<.23));
        for(const field of ['armAngle','tilt','bodyX','bodyY']){
          const weight=entity.key==='tigers'||entity.key==='wolves'?.041:
            entity.key==='ironwall'||entity.key==='whiteunit'||entity.key==='knight'?.054:.034;
          if(easing){
            const lag=weight*(field==='armAngle'?1:field==='tilt'?.97:.69);
            const ratio=Math.exp(-dt/lag)*(cue?1-cue.progress/.23:age<.38?1:1-smooth(clamp((age-.38)/.14,0,1)));
            motion[field]+=(prevBody.values[field]-motion[field])*ratio;
          }
          values[field]=motion[field];
        }
        recoveringBodies.set(entity,{values,time:motionTime,drawing:!!cue});
      }
    }
    if(receiver)motion.bodyY+=bounds.height*receiver.drop;
    const {gait,stride,pace,stance,beat,bodyX,bodyY,armAngle,pawTurn,digitTurn,recoil,recoilY,tilt}=motion;
    const walk=collapse?null:motion.walk;
    const hold=collapse?null:rig.walk?.hold;
    ctx.save();
    ctx.translate(x+bodyX*scale,y+(bodyY-bounds.height*clip.air)*scale);
    ctx.scale(scale,scale);
    const pivot=bodyPivot(bounds);
    ctx.translate(pivot.x,pivot.y);ctx.rotate(tilt);ctx.translate(-pivot.x,-pivot.y);
    const orderedLegs=rig.legs.map((leg,index)=>({leg,index,
      step:footOffset(entity,leg,index,motion,clip,bounds,scale,projection,flip,joints)}));
    orderedLegs.sort((a,b)=>a.leg.lower.end.y+a.step.y-b.leg.lower.end.y-b.step.y);
    function drawLegs(frontCalf=false){
      for(const {leg,index,step} of orderedLegs){
        if(frontCalf&&index!==0)continue;
        if(entity.key==='rider'&&index===1){
          step.x+=bounds.width*.10*Math.cos(stride-.35)*pace;
          step.y+=bounds.height*.095*Math.sin(stride-.35)*pace;
        }
        if(entity.key==='dragonking'||entity.key==='beamdrake'){
          step.y-=bounds.height*(.14+.072*Math.sin(beat-1.34-index*.5));
          step.x-=bounds.width*(.09+.033*Math.cos(beat-1.34));
        }
        const foot=leg.lower.end;
        const planted=1-(leg.lead?clip.stepLift:clip.rearLift)*.65;
        const shift=groundOffset*flip/scale*planted;
        const local=rotate(between(pivot,point(foot.x+step.x-bodyX-shift,foot.y+step.y-bodyY)),-tilt);
        const material=!soleOnly&&!frozen&&step.landing>.05?footMaterials[entity.key]:null;
        let hipX=0,hipY=0;
        if(walk){
          const hip=between(walk.pivot,leg.upper.start),rotated=rotate(hip,rig.walk.rider?walk.saddlePitch:walk.hip);
          hipX=rotated.x-hip.x;
          hipY=rotated.y-hip.y;
        }
        const flex=rotate(point(Math.cos(step.heading)*flip*step.flex,
          Math.sin(step.heading)*step.flex/projection),-tilt);
        drawLeg(ctx,leg,pivot.x+local.x-foot.x,pivot.y+local.y-foot.y,
          {soleOnly:soleOnly||frontCalf,landing:step.landing,material:frontCalf?null:material,
            toe:step.toe,hipX,hipY,overhead:motion.overhead,flex});
      }
    }
    if(wingOnly){
      const index=throwingWingByActor[entity.key], wing=rig.wings[index];
      if(wing)drawPart(ctx,wing,wingTurn(entity,wing,index,clip,motion,motionTime,cue));
      ctx.restore();
      return;
    }
    if(soleOnly){
      drawLegs();
      ctx.restore();
      return;
    }
    if(!weaponOnly){
      for(const [index,tail] of rig.tails.entries()){
        const sweep=role==='mount'?.12:amplitude;
        const waterTurn=entity.key==='mermaid'?2.2:entity.key==='selkie'?1.13:entity.key==='kraken'?.54:1;
        const recoil=role==='swim'?-armAngle*.18:0;
        drawPart(ctx,tail,Math.sin((gait?stride:beat)-index*.85-(role==='swim'?1.12:0))*sweep*waterTurn*(gait ? .16+.84*pace : 1)-tilt*.95+recoil);
      }
      if(entity.key==='demonform')RoyalArena.hem(ctx,entity,image,rig,motion);
      for(const [index,wing] of rig.wings.entries()){
        ctx.save();
        if(covering)ctx.globalAlpha*=entity.key==='skyvalk'?.94:.47;
        const turn=wingTurn(entity,wing,index,clip,motion,motionTime,cue);
        drawPart(ctx,wing,turn);
        if(index===0&&entity.key==='dragonrider')RoyalKit.dress(ctx,entity,image,rig,motion,'wing',wing,turn);
        ctx.restore();
      }
      drawLegs();
      if(rig.cloth){
        const clothDelay=entity.key==='flagmaiden'?1.31:entity.key==='crimsonblade'?1.18:entity.key==='rideronfoot'?1.02:.66;
        const wind=entity.key==='snowhealer'?Math.sin(stride-.72)*pace*.13:0;
        const sway=(walk?.cloth??Math.sin(stride-clothDelay)*pace*.173)-
          tilt*.85+(clip.rearLift-clip.stepLift)*.166+wind;
        drawPart(ctx,rig.cloth,sway);
      }
      if(walk)drawWalkBody(ctx,rig,walk,covering);
      else{
        const body=hold?rig.walk.body:rig.body;
        if(covering){
          // Let the action behind the lower silhouette show through.
          const lower=Math.round(bounds.top+bounds.height*.56);
          const {width,height}=body;
          ctx.drawImage(body,0,0,width,lower,0,0,width,lower);
          ctx.save();
          ctx.globalAlpha*=role==='flight'?.61:.72;
          ctx.drawImage(body,0,lower,width,height-lower,0,lower,width,height-lower);
          ctx.restore();
        }else ctx.drawImage(body,0,0);
      }
      const clearCloth=['snowhealer','moonhunter','gunner','ninjamaster','sleeper'].includes(entity.key);
      if(clearCloth&&motion.overhead<.46&&(clip.rearLift>.19||Math.abs(joints?.nearY??0)>.04)){
        ctx.save();
        ctx.shadowColor='#0e1017ba';ctx.shadowBlur=7;
        drawLegs(true);
        ctx.restore();
      }
    }
    if(walk)applyChest(ctx,walk);
    if(!layerOnly&&entity.key!=='pigpal')RoyalArena.crown(ctx,entity,image,rig,motion,cue);
    if(rig.archery){
      window.BattleArchery.paint(ctx,rig.archery,entity,cue,motionTime,flip,drawPart,walk);
      ctx.restore();
      return;
    }
    if(pawOnly){
      if(rig.paw)drawWolfPaw(ctx,rig,armAngle,pawTurn,digitTurn,recoil,(receiver?.wrist??0)*bounds.height);
      ctx.restore();
      return;
    }
    if(rig.buckler&&!weaponOnly){
      const age=motionTime-(entity.attackPose?.at??-2);
      const guard=cue?smooth(clamp(cue.progress*1.56,0,1)):1-smooth(clamp((age-.09)/.24,0,1));
      drawPart(ctx,rig.buckler,-.89*guard,bounds.width*.014*guard,bounds.height*.117*guard);
    }
    if(rig.offhand){
      const age=time-(entity.attackPose?.at??-1);
      const cock=smooth(clamp((age-.048)/.12,0,1));
      const rake=smooth(clamp((age-.165)/.10,0,1));
      const recover=smooth(clamp((age-.27)/.19,0,1));
      const windup=cue?.progress??0;
      const arm=(-.37*windup+1.14*cock-2.31*rake)*(1-recover);
      drawPart(ctx,rig.offhand,arm,bounds.width*.12*rake*(1-recover),-bounds.height*.09*cock*(1-rake));
    }
    if(motion.fold)ctx.translate(-bounds.width*.126*motion.fold,bounds.height*.053*motion.fold);
    if(rig.banner&&entity.key!=='skeletons'&&(!weaponOnly||entity.key!=='flagmaiden')){
      ctx.save();

      if(entity.key!=='flagmaiden'){
        ctx.translate(action.start.x,action.start.y);ctx.rotate(armAngle);ctx.translate(-action.start.x,-action.start.y);
      }
      const slack=walk?.cloth??(entity.key==='skeletons'?(Math.sin(stride-.5)*pace*.16-clip.rotation*.45):0);
      const bannerTurn=entity.key==='flagmaiden'?(walk?.cloth??0)*.17-tilt*.65:
        Math.sin(beat*1.1)*.042+clip.rearLift*.24-clip.stepLift*.091+slack;
      drawPart(ctx,rig.banner,bannerTurn+motion.fold*.31+(entity.key==='flagmaiden'?.62*(1-smooth(clamp((time-(entity.motionState?.turnedAt??-1))/.24,0,1))):0),recoil);
      if(entity.key==='flagmaiden')RoyalKit.dress(ctx,entity,image,rig,motion,'banner',rig.banner,bannerTurn);
      ctx.restore();
    }
    const wristDrop=(receiver?.wrist??0)*bounds.height;
    const charge=frozen||collapse?0:(cue?.progress??0);
    if(rig.throwingHand)drawPart(ctx,rig.throwingHand,discHandTurn(entity,cue,motionTime));
    if(hold){
      const {elbow,upperAngle,foreAngle}=knightSwordArm(hold,entity,armAngle,walk,tilt,cue,motionTime);
      drawPart(ctx,hold.upper,upperAngle,recoil,wristDrop+recoilY);
      drawArmedPart(ctx,hold.fore,foreAngle,elbow.x-hold.fore.start.x+recoil,
        elbow.y-hold.fore.start.y+wristDrop+recoilY,charge,'#c7f4ff');
    }else if(rig.punch){
      const {u,v,elbow}=punchPose(rig,entity,motion,cue,motionTime,x,y,scale,flip,clip.air);
      const {upper,fore}=rig.punch;
      drawPart(ctx,upper,u);
      const echo=clamp(1-(motionTime-(entity.attackPose?.at??-2))/.17,0,1);
      drawArmedPart(ctx,fore,v,elbow.x-fore.start.x,elbow.y-fore.start.y,
        Math.max(charge*.71,echo*.76),entity.key==='golem'?'#ffb043':'#ffe1bb');
      if(entity.key==='brute')RoyalArena.closeArm(ctx,entity,fore,v,motion,elbow.x-fore.start.x,elbow.y-fore.start.y);
    }else if(action&&entity.key!=='scoutunit'){
      const turnShield=entity.key==='paladin'?-.08+armAngle*.10:armAngle;
      const isHammer=entity.key==='ironwall';
      const flare=rig.infantry||entity.key==='commander'||entity.key==='demon';
      const glint=flare?Math.max(charge*.62,.76*clamp(1-(motionTime-(entity.attackPose?.at??-1))/.185,0,1)):0;
      ctx.save();
      RoyalArena.trim(ctx,entity.key,action,turnShield,recoil,wristDrop+recoilY);
      if(!RoyalArena.closeArm(ctx,entity,action,turnShield,motion,recoil,wristDrop+recoilY))drawArmedPart(ctx,action,turnShield,recoil,wristDrop+recoilY,
        isHammer?charge**.64:glint,'#ffd074');
      ctx.restore();
      RoyalArena.equipment(ctx,entity,rig,motion,action,turnShield,recoil,wristDrop+recoilY);
      if(entity.key==='pigpal'){
        ctx.save();
        ctx.translate(recoil,wristDrop+recoilY);
        RoyalArena.crown(ctx,entity,image,rig,{...motion,recoil:0,recoilY:0},cue);
        ctx.restore();
      }
    }
    if(rig.swords){
      // The rear hand follows through independently on paired attacks.
      const age=motionTime-(entity.attackPose?.at??-2);
      for(let index=rig.swords.length-1;index>=0;index--){
        const hand=rig.swords[index];
        const second=index>0?Math.sin(Math.PI*clamp((age-.085)/.26,0,1))**2:0;
        const angle=index===0?armAngle:-armAngle*.55+clip.rearLift*.21+second*1.21-.28;
        const pose=swordArmPose(hand,entity,angle,walk,tilt,cue,motionTime,Boolean(rig.throwingHand));
        drawSwordHand(ctx,hand,pose,recoil+second*bounds.width*.083,wristDrop+recoilY-second*bounds.height*.048,charge*(index?.86:1),entity,motion);
      }
    }
    if(rig.mouth){
      const jaw=rig.mouth.jaw;
      const hinge=jointUnder(action,jaw,armAngle);
      drawPart(ctx,jaw,armAngle+jawAngle(rig.mouth,entity,cue,motionTime),hinge.x-jaw.start.x,hinge.y-jaw.start.y);
    }
    if(rig.claw&&entity.key!=='redmech'){
      const palm=jointUnder(action,rig.claw,armAngle);
      const elapsed=motionTime-(entity.attackPose?.at??-2);
      const clampJaw=cue?smooth(clamp((cue.progress-.76)/.24,0,1)):
        1-smooth(clamp((elapsed-.145)/.28,0,1));
      const spread=cue?Math.sin(Math.PI*cue.progress):0;
      drawPart(ctx,rig.claw,armAngle+.44*spread-.48*clampJaw,
        palm.x-rig.claw.start.x+recoil,palm.y-rig.claw.start.y+recoilY+wristDrop);
    }
    if(rig.paw)drawWolfPaw(ctx,rig,armAngle,pawTurn,digitTurn,recoil,wristDrop);
    if(rig.spear){
      const p=spearPose(rig,armAngle,cue,entity,motionTime);
      if(p.opacity>.02){
        const prop=rig.spear.part;
        ctx.save();
        ctx.globalAlpha*=p.opacity;
        drawPart(ctx,prop,p.turn,p.origin.x-prop.start.x,p.origin.y-prop.start.y);
        ctx.restore();
      }
    }
    if(!weaponOnly&&entity.key!=='demonform')RoyalArena.hem(ctx,entity,image,rig,motion);
    if(weaponOnly){ctx.restore();return;}
    ctx.restore();
  }

  window.CombatAnimation=Object.freeze({cleanSilhouette:removeLoosePixels,paint,motionPhase,releasePoint,strideRate,fitStride,recoveryDuration,groundedY,hasSpear,paintThrownSpear,trackFooting,brakingFacing,preparedCue,floats});
})();
