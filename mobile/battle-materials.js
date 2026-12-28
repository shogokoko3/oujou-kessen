(() => {
  'use strict';

  const texture = new Image();
  texture.decoding = 'async';
  texture.src = 'battle-materials.webp?v=2';
  const escort=new Image();
  escort.src='sprites/whiteunit-pod.webp';
  function drawEscort(g,x,y,time,e){
    const yaw=Math.sin(time*3+e.id)*.075;
    const flap=Math.sin(time*11+e.id)*.38;
    g.save();g.translate(x,y);g.rotate(yaw);g.scale(.153,.153);
    for(const side of [-1,1]){
      g.save();g.scale(side,1);g.translate(32,-10);g.rotate(flap);
      g.drawImage(escort,126,0,66,70,-2,-55,66,70);g.restore();
    }
    g.drawImage(escort,63,0,66,128,-33,-65,66,128);
    g.restore();
  }
  const standardCloth=new Image();
  standardCloth.decoding='async';
  standardCloth.src='royal/engines.webp';
  const paladinArt=new Image();
  const shieldMemory=document.createElement('canvas');
  shieldMemory.width=78;shieldMemory.height=144;
  paladinArt.onload=()=>{
    const g=shieldMemory.getContext('2d');
    g.save();
    g.beginPath();
    g.moveTo(44,0);g.lineTo(72,13);g.lineTo(77,137);g.lineTo(65,143);
    g.lineTo(45,130);g.lineTo(26,103);g.lineTo(5,55);g.lineTo(2,24);
    g.closePath();
    g.clip();
    g.drawImage(paladinArt,-111,-3);
    g.restore();
  };
  paladinArt.src='sprites/paladin.webp';
  const rows = [
    'flame','flameJet','burst','dust','stone','steel','portal','spirit',
    'water','cyclone','ice','thunder','light','petals','poison','rift',
    'embers','arrow','shot','claw','frostBlade','leaves','curse','meteor','bone','bubble','shrapnel',
  ];
  const sources = Object.fromEntries(rows.map((name,i)=>[name,i*112]));
  const clamp = v=>Math.max(0,Math.min(1,v));
  const ease = v=>1-(1-clamp(v))**2;
  const pulse = v=>Math.sin(Math.PI*clamp(v));
  const phase = v=>v-Math.floor(v);
  const tau = Math.PI*2;
  const ready = ()=>texture.complete&&texture.naturalWidth>0;
  // Gestures and material tracks for individual cards. Locations are taken from
  // the actual simulation event when the scene is rendered.
  const choreographies={
    "dragonrider": {
      stages:{
        swing:[
          {material:'flameJet',from:'socket',to:'target',begin:0,end:.55,start:[0,0,1],finish:[-3,0,0],size:[40,23],angle:0,alpha:.97},
          {material:'flame',from:'target',to:'foot',begin:.24,end:.74,start:[-1,0,5],finish:[5,2,1],size:[27,22],angle:.08,alpha:.87},
          {material:'embers',from:'target',to:'foot',begin:.34,end:.91,start:[0,0,2],finish:[9,5,-1],size:[28,21],angle:.18,alpha:.90},
        ],
      },
    },
    "redmech": {
      stages:{
        swing:[
          {material:'steel',from:'socket',to:'target',begin:0,end:.45,start:[0,0,1],finish:[-3,0,0],size:[24,12],angle:0,alpha:.92},
        ],
        strike:[
          {material:'claw',from:'socket',to:'target',begin:0,end:.46,start:[0,0,0],finish:[0,0,2],size:[25,17],angle:.04,alpha:.98},
          {material:'curse',from:'target',to:'foot',begin:.30,end:.91,start:[0,0,3],finish:[0,3,-2],size:[25,19],angle:.02,alpha:.79},
        ],
      },
    },
    "harpies": {
      stages:{
        strike:[
          {material:'frostBlade',from:'socket',to:'target',begin:0,end:.39,start:[0,-5,2],finish:[0,0,0],size:[22,12],angle:-.13,alpha:.96,side:-4},
          {material:'frostBlade',from:'socket',to:'target',begin:.07,end:.47,start:[1,4,3],finish:[0,0,0],size:[20,10],angle:.16,alpha:.79,side:4},
          {material:'petals',from:'target',to:'foot',begin:.33,end:.87,start:[0,0,1],finish:[7,1,0],size:[21,14],angle:.20,alpha:.82},
        ],
      },
    },
    "knight": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.32, "arm": -0.19, "tilt": -0.08, "reach": -0.035, "nearX": 0.06, "nearY": -0.13, "farX": -0.13, "farY": 0},
          {"t": 0.67, "arm": -0.39, "tilt": -0.105, "reach": -0.074, "nearX": 0.22, "nearY": -0.07, "farX": -0.19, "farY": 0},
          {"t": 1, "arm": 0.1, "tilt": 0.045, "reach": 0.1, "nearX": 0.27, "nearY": 0, "farX": -0.15, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0.1, "tilt": 0.045, "reach": 0.1, "nearX": 0.27, "nearY": 0, "farX": -0.15, "farY": 0},
          {"t": 0.18, "arm": 0.21, "tilt": 0.102, "reach": 0.136, "nearX": 0.26, "nearY": 0, "farX": -0.14, "farY": -0.04},
          {"t": 0.47, "arm": 0.11, "tilt": 0.047, "reach": 0.038, "nearX": 0.2, "nearY": 0, "farX": -0.02, "farY": -0.16},
          {"t": 0.72, "arm": -0.09, "tilt": -0.018, "reach": -0.025, "nearX": 0.06, "nearY": -0.065, "farX": 0.04, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "swing": [
          {"material": "steel", "from": "socket", "to": "target", "begin": 0, "end": 0.28, "start": [-5, 1, 7], "finish": [0, 0, 4], "size": [39, 14], "angle": 0.16, "alpha": 0.96, "arc": 4, "side": -3},
          {"material": "shrapnel", "from": "target", "to": "target", "begin": 0.12, "end": 0.58, "start": [0, 1, 3], "finish": [4, -7, 3], "size": [25, 16], "angle": -0.24, "alpha": 0.99},
          {"material": "steel", "from": "target", "to": "socket", "begin": 0.36, "end": 0.83, "start": [-1, 0, 4], "finish": [-7, 2, 7], "size": [21, 10], "angle": -0.18, "alpha": 0.8},
        ],
      },
      gait: {"lift": 0.04, "heel": 0.058, "roll": 0.005},
      aiming: 0.61,
      reaction: 0.23,
      fall: 0.22,
      focusContact: 0.83,
    },
    "golem": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.3, "arm": -0.22, "tilt": -0.07, "reach": -0.06, "nearX": 0.035, "nearY": -0.08, "farX": -0.2, "farY": 0},
          {"t": 0.72, "arm": -0.39, "tilt": -0.12, "reach": -0.084, "nearX": 0.23, "nearY": -0.025, "farX": -0.25, "farY": 0},
          {"t": 1, "arm": 0.26, "tilt": 0.085, "reach": 0.128, "nearX": 0.29, "nearY": 0, "farX": -0.23, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0.26, "tilt": 0.085, "reach": 0.128, "nearX": 0.29, "nearY": 0, "farX": -0.23, "farY": 0},
          {"t": 0.16, "arm": 0.34, "tilt": 0.125, "reach": 0.149, "nearX": 0.29, "nearY": 0, "farX": -0.19, "farY": 0},
          {"t": 0.47, "arm": 0.13, "tilt": 0.066, "reach": 0.087, "nearX": 0.27, "nearY": 0, "farX": -0.07, "farY": -0.06},
          {"t": 0.78, "arm": -0.08, "tilt": -0.038, "reach": -0.024, "nearX": 0.12, "nearY": -0.04, "farX": 0.01, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "swing": [
          {"material": "stone", "from": "socket", "to": "target", "begin": 0, "end": 0.36, "start": [-5, 0, 17], "finish": [-2, 3, 2], "size": [27, 26], "angle": 0.49, "alpha": 0.97, "ease": "in", "arc": 11, "side": -2},
          {"material": "stone", "from": "target", "to": "target", "begin": 0.25, "end": 0.76, "start": [0, 0, 0], "finish": [-10, 10, -5], "size": [28, 16], "angle": -0.31, "alpha": 0.91},
          {"material": "dust", "from": "actor", "to": "actor", "begin": 0.52, "end": 1, "start": [0, -3, -1], "finish": [0, -7, -3], "size": [22, 12], "angle": 0, "alpha": 0.74},
        ],
      },
      gait: {"lift": 0.04, "heel": 0.057, "roll": 0.012},
      aiming: 0.38,
      reaction: 0.42,
      fall: 0.27,
      focusContact: 0.87,
    },
    "skeletons": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.23, "arm": -0.19, "tilt": -0.035, "reach": -0.037, "nearX": 0.08, "nearY": -0.12, "farX": -0.18, "farY": 0},
          {"t": 0.53, "arm": -0.3, "tilt": -0.056, "reach": -0.077, "nearX": 0.21, "nearY": -0.04, "farX": -0.25, "farY": 0},
          {"t": 1, "arm": 0.07, "tilt": 0.063, "reach": 0.119, "nearX": 0.19, "nearY": 0, "farX": -0.24, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0.07, "tilt": 0.063, "reach": 0.119, "nearX": 0.19, "nearY": 0, "farX": -0.24, "farY": 0},
          {"t": 0.16, "arm": 0.03, "tilt": 0.041, "reach": 0.085, "nearX": 0.19, "nearY": 0, "farX": -0.23, "farY": 0},
          {"t": 0.42, "arm": -0.24, "tilt": -0.052, "reach": -0.067, "nearX": 0.17, "nearY": 0, "farX": -0.15, "farY": -0.05},
          {"t": 0.75, "arm": -0.07, "tilt": 0.015, "reach": -0.014, "nearX": 0.07, "nearY": -0.08, "farX": -0.08, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "swing": [
          {"material": "steel", "from": "socket", "to": "target", "begin": 0, "end": 0.28, "start": [-6, 0, -3], "finish": [0, 0, -2], "size": [28, 11], "angle": 0.08, "alpha": 0.99, "arc": 1.3, "side": -5},
          {"material": "bone", "from": "target", "to": "target", "begin": 0.12, "end": 0.61, "start": [0, 1, -3], "finish": [-7, -5, 0], "size": [22, 14], "angle": 0.06, "alpha": 0.99},
          {"material": "bone", "from": "target", "to": "socket", "begin": 0.43, "end": 0.92, "start": [0, 1, -3], "finish": [-8, 1, -3], "size": [19, 9], "angle": 0.21, "alpha": 0.87},
        ],
      },
      timing: {"recovery": 0.46, "swing": 0.44},
      gait: {"lift": 0.085, "heel": 0.062, "roll": 0.006},
      aiming: 0.69,
      reaction: 0.17,
      fall: 0.19,
      focusContact: 0.91,
    },
    "rider": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.26, "arm": -0.18, "tilt": 0.02, "reach": -0.034, "nearX": 0.15, "nearY": -0.14, "farX": -0.18, "farY": 0},
          {"t": 0.66, "arm": -0.27, "tilt": 0.08, "reach": 0.019, "nearX": 0.3, "nearY": -0.05, "farX": -0.26, "farY": -0.04},
          {"t": 1, "arm": 0.075, "tilt": 0.127, "reach": 0.151, "nearX": 0.28, "nearY": 0, "farX": -0.25, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0.075, "tilt": 0.127, "reach": 0.151, "nearX": 0.28, "nearY": 0, "farX": -0.25, "farY": 0},
          {"t": 0.17, "arm": 0.13, "tilt": 0.125, "reach": 0.134, "nearX": 0.29, "nearY": 0, "farX": -0.19, "farY": -0.13},
          {"t": 0.46, "arm": 0.03, "tilt": 0.006, "reach": 0.031, "nearX": 0.22, "nearY": 0, "farX": -0.01, "farY": -0.24},
          {"t": 0.79, "arm": -0.12, "tilt": -0.072, "reach": -0.034, "nearX": 0.06, "nearY": -0.065, "farX": 0.09, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "swing": [
          {"material": "steel", "from": "socket", "to": "target", "begin": 0, "end": 0.34, "start": [-8, 1, 6], "finish": [0, -1, 0], "size": [35, 12], "angle": -0.06, "alpha": 0.99, "arc": 3, "side": 0},
          {"material": "stone", "from": "target", "to": "foot", "begin": 0.22, "end": 0.78, "start": [0, 1, -2], "finish": [4, -9, -1], "size": [23, 14], "angle": 0.23, "alpha": 0.92},
          {"material": "dust", "from": "actor", "to": "actor", "begin": 0.58, "end": 0.98, "start": [-4, 5, 0], "finish": [-12, 6, -3], "size": [18, 9], "angle": -0.18, "alpha": 0.79},
        ],
      },
      timing: {"recovery": 0.48},
      gait: {"lift": 0.096, "heel": 0.033, "roll": 0.01},
      aiming: 0.89,
      reaction: 0.35,
      fall: 0.22,
      focusContact: 0.81,
    },
    "wolves": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.21, "arm": -0.16, "tilt": -0.035, "reach": -0.022, "nearX": 0.09, "nearY": -0.13, "farX": -0.17, "farY": 0},
          {"t": 0.56, "arm": -0.34, "tilt": -0.078, "reach": -0.071, "nearX": 0.18, "nearY": -0.22, "farX": -0.28, "farY": 0},
          {"t": 1, "arm": 0.28, "tilt": 0.138, "reach": 0.135, "nearX": 0.36, "nearY": 0, "farX": -0.29, "farY": -0.11},
        ],
        "recover": [
          {"t": 0, "arm": 0.28, "tilt": 0.138, "reach": 0.135, "nearX": 0.36, "nearY": 0, "farX": -0.29, "farY": -0.11},
          {"t": 0.12, "arm": 0.29, "tilt": 0.146, "reach": 0.123, "nearX": 0.34, "nearY": 0.012, "farX": -0.24, "farY": -0.19},
          {"t": 0.36, "arm": 0.13, "tilt": 0.069, "reach": 0.069, "nearX": 0.31, "nearY": 0, "farX": -0.1, "farY": -0.22},
          {"t": 0.67, "arm": -0.13, "tilt": -0.051, "reach": -0.031, "nearX": 0.14, "nearY": -0.1, "farX": 0.08, "farY": 0},
          {"t": 0.89, "arm": -0.03, "tilt": -0.017, "reach": -0.009, "nearX": 0.04, "nearY": -0.024, "farX": 0.03, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "swing": [
          {"material": "claw", "from": "socket", "to": "target", "begin": 0, "end": 0.37, "start": [-5, -10, 1], "finish": [0, -2, 3], "size": [26, 16], "angle": 0.27, "alpha": 0.98, "arc": 6, "side": -6},
          {"material": "claw", "from": "target", "to": "target", "begin": 0.31, "end": 0.68, "start": [-6, 5, -2], "finish": [5, -4, 5], "size": [23, 14], "angle": -0.36, "alpha": 0.93},
          {"material": "dust", "from": "foot", "to": "foot", "begin": 0.47, "end": 0.98, "start": [0, 1, 0], "finish": [8, 4, -2], "size": [18, 10], "angle": -0.11, "alpha": 0.72},
        ],
      },
      timing: {"recovery": 0.46, "swing": 0.43},
      gait: {"lift": 0.1, "heel": 0.055, "roll": 0.009},
      aiming: 0.49,
      reaction: 0.29,
      fall: 0.21,
      focusContact: 0.79,
    },
    "ninjamaster": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.3, "arm": -0.24, "tilt": -0.068, "reach": -0.079, "nearX": -0.07, "nearY": -0.1, "farX": -0.12, "farY": 0},
          {"t": 0.7, "arm": -0.38, "tilt": -0.125, "reach": -0.076, "nearX": 0.23, "nearY": -0.17, "farX": -0.23, "farY": 0},
          {"t": 1, "arm": 0.19, "tilt": 0.11, "reach": 0.107, "nearX": 0.32, "nearY": 0, "farX": -0.21, "farY": -0.065},
        ],
        "recover": [
          {"t": 0, "arm": 0.19, "tilt": 0.11, "reach": 0.107, "nearX": 0.32, "nearY": 0, "farX": -0.21, "farY": -0.065},
          {"t": 0.13, "arm": 0.25, "tilt": 0.143, "reach": 0.116, "nearX": 0.33, "nearY": 0, "farX": -0.11, "farY": -0.18},
          {"t": 0.35, "arm": 0.085, "tilt": 0.073, "reach": 0.059, "nearX": 0.3, "nearY": 0, "farX": 0.059, "farY": -0.16},
          {"t": 0.59, "arm": -0.16, "tilt": -0.074, "reach": -0.037, "nearX": 0.15, "nearY": -0.11, "farX": 0.1, "farY": 0},
          {"t": 0.81, "arm": -0.02, "tilt": -0.032, "reach": -0.012, "nearX": 0.05, "nearY": -0.08, "farX": 0.02, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "swing": [
          {"material": "frostBlade", "from": "socket", "to": "target", "begin": 0, "end": 0.37, "start": [-5, 8, 12], "finish": [0, 2, 4], "size": [28, 12], "angle": -0.32, "alpha": 0.97, "arc": 8, "side": -9},
          {"material": "curse", "from": "target", "to": "target", "begin": 0.19, "end": 0.59, "start": [0, 1, 3], "finish": [4, -4, 7], "size": [17, 18], "angle": 0.65, "alpha": 0.84},
          {"material": "steel", "from": "target", "to": "socket", "begin": 0.46, "end": 0.99, "start": [-1, 2, 0], "finish": [-4, 8, 1], "size": [24, 10], "angle": 0.29, "alpha": 0.85},
        ],
      },
      timing: {"recovery": 0.51, "swing": 0.43},
      gait: {"lift": 0.085, "heel": 0.067, "roll": 0.006},
      aiming: 0.63,
      reaction: 0.28,
      fall: 0.21,
      focusContact: 0.79,
    },
    "ironwall": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.3, "arm": -0.24, "tilt": -0.076, "reach": -0.041, "nearX": 0.05, "nearY": -0.095, "farX": -0.19, "farY": 0},
          {"t": 0.68, "arm": -0.41, "tilt": -0.122, "reach": -0.109, "nearX": 0.2, "nearY": -0.053, "farX": -0.31, "farY": 0},
          {"t": 1, "arm": 0.28, "tilt": 0.106, "reach": 0.159, "nearX": 0.32, "nearY": 0, "farX": -0.27, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0.28, "tilt": 0.106, "reach": 0.159, "nearX": 0.32, "nearY": 0, "farX": -0.27, "farY": 0},
          {"t": 0.19, "arm": 0.31, "tilt": 0.144, "reach": 0.138, "nearX": 0.32, "nearY": 0, "farX": -0.25, "farY": 0},
          {"t": 0.45, "arm": 0.192, "tilt": 0.082, "reach": 0.088, "nearX": 0.27, "nearY": 0, "farX": -0.076, "farY": -0.11},
          {"t": 0.77, "arm": -0.07, "tilt": -0.012, "reach": -0.021, "nearX": 0.11, "nearY": -0.056, "farX": 0.015, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "swing": [
          {"material": "steel", "from": "socket", "to": "target", "begin": 0, "end": 0.4, "start": [-5, 1, 15], "finish": [1, 0, 3], "size": [29, 28], "angle": 0.48, "alpha": 0.97, "ease": "in", "arc": 9, "side": 4},
          {"material": "shrapnel", "from": "target", "to": "foot", "begin": 0.22, "end": 0.77, "start": [0, 0, 2], "finish": [-7, 7, 1], "size": [21, 13], "angle": 0.3, "alpha": 1},
          {"material": "dust", "from": "foot", "to": "foot", "begin": 0.56, "end": 0.96, "start": [0, 0, 0], "finish": [-8, 4, -1], "size": [18, 9], "angle": 0, "alpha": 0.81},
        ],
      },
      aiming: 0.51,
      reaction: 0.41,
      fall: 0.27,
      focusContact: 0.87,
    },
    "shieldrider": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.31, "arm": -0.19, "tilt": -0.05, "reach": -0.063, "nearX": 0.08, "nearY": -0.1, "farX": -0.19, "farY": 0},
          {"t": 0.7, "arm": -0.23, "tilt": 0.075, "reach": 0.007, "nearX": 0.18, "nearY": -0.055, "farX": -0.26, "farY": -0.03},
          {"t": 1, "arm": 0.085, "tilt": 0.111, "reach": 0.118, "nearX": 0.26, "nearY": 0, "farX": -0.22, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0.085, "tilt": 0.111, "reach": 0.118, "nearX": 0.26, "nearY": 0, "farX": -0.22, "farY": 0},
          {"t": 0.14, "arm": 0.12, "tilt": 0.104, "reach": 0.096, "nearX": 0.27, "nearY": 0, "farX": -0.19, "farY": -0.12},
          {"t": 0.38, "arm": 0.025, "tilt": 0.054, "reach": 0.02, "nearX": 0.25, "nearY": 0, "farX": -0.01, "farY": -0.22},
          {"t": 0.65, "arm": -0.091, "tilt": -0.036, "reach": -0.035, "nearX": 0.14, "nearY": -0.064, "farX": 0.08, "farY": -0.06},
          {"t": 0.86, "arm": -0.035, "tilt": -0.017, "reach": -0.011, "nearX": 0.06, "nearY": -0.047, "farX": 0.03, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "swing": [
          {"material": "steel", "from": "socket", "to": "target", "begin": 0, "end": 0.4, "start": [-9, 2, -4], "finish": [1, -2, 0], "size": [31, 11], "angle": -0.15, "alpha": 0.97, "arc": 2, "side": 4},
          {"material": "stone", "from": "target", "to": "foot", "begin": 0.31, "end": 0.82, "start": [0, 0, -2], "finish": [5, -6, -1], "size": [22, 13], "angle": 0.28, "alpha": 0.93},
          {"material": "dust", "from": "actor", "to": "actor", "begin": 0.38, "end": 0.97, "start": [-1, 4, 2], "finish": [-10, 8, 0], "size": [20, 11], "angle": 0, "alpha": 0.79},
        ],
      },
      gait: {"lift": 0.082, "heel": 0.046, "roll": 0.009},
      reaction: 0.32,
      fall: 0.23,
    },
    "interceptor": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.28, "arm": -0.17, "tilt": -0.03, "reach": -0.035, "nearX": 0.13, "nearY": -0.19, "farX": -0.2, "farY": 0.06},
          {"t": 0.64, "arm": -0.32, "tilt": 0.045, "reach": -0.062, "nearX": 0.28, "nearY": -0.3, "farX": -0.23, "farY": -0.2},
          {"t": 1, "arm": 0.22, "tilt": 0.143, "reach": 0.116, "nearX": 0.37, "nearY": -0.055, "farX": -0.19, "farY": -0.23},
        ],
        "recover": [
          {"t": 0, "arm": 0.22, "tilt": 0.143, "reach": 0.116, "nearX": 0.37, "nearY": -0.055, "farX": -0.19, "farY": -0.23},
          {"t": 0.15, "arm": 0.28, "tilt": 0.173, "reach": 0.126, "nearX": 0.38, "nearY": 0.008, "farX": -0.16, "farY": -0.26},
          {"t": 0.33, "arm": 0.11, "tilt": 0.103, "reach": 0.067, "nearX": 0.36, "nearY": 0, "farX": -0.05, "farY": -0.17},
          {"t": 0.62, "arm": -0.123, "tilt": -0.057, "reach": -0.021, "nearX": 0.19, "nearY": -0.048, "farX": 0.109, "farY": 0},
          {"t": 0.81, "arm": -0.061, "tilt": -0.024, "reach": -0.019, "nearX": 0.07, "nearY": -0.084, "farX": 0.04, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "swing": [
          {"material": "frostBlade", "from": "socket", "to": "target", "begin": 0, "end": 0.35, "start": [-6, 1, 13], "finish": [0, 0, 3], "size": [32, 13], "angle": -0.31, "alpha": 0.98},
          {"material": "ice", "from": "target", "to": "target", "begin": 0.2, "end": 0.62, "start": [1, 0, 2], "finish": [4, 5, 1], "size": [18, 14], "angle": -0.24, "alpha": 0.93},
          {"material": "dust", "from": "foot", "to": "foot", "begin": 0.42, "end": 0.81, "start": [0, 0, 0], "finish": [4, 2, -2], "size": [22, 11], "angle": 0.27, "alpha": 0.85},
        ],
      },
      aiming: 0.79,
      reaction: 0.26,
      focusContact: 0.82,
    },
    "sleeper": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.2, "arm": -0.2, "tilt": -0.18, "reach": -0.085, "nearX": -0.08, "nearY": -0.057, "farX": -0.17, "farY": 0},
          {"t": 0.62, "arm": -0.44, "tilt": -0.106, "reach": -0.062, "nearX": 0.18, "nearY": -0.128, "farX": -0.23, "farY": 0},
          {"t": 1, "arm": 0.18, "tilt": 0.105, "reach": 0.147, "nearX": 0.31, "nearY": 0, "farX": -0.23, "farY": -0.036},
        ],
        "recover": [
          {"t": 0, "arm": 0.18, "tilt": 0.105, "reach": 0.147, "nearX": 0.31, "nearY": 0, "farX": -0.23, "farY": -0.036},
          {"t": 0.16, "arm": 0.27, "tilt": 0.129, "reach": 0.137, "nearX": 0.32, "nearY": 0, "farX": -0.2, "farY": -0.106},
          {"t": 0.44, "arm": 0.11, "tilt": 0.066, "reach": 0.059, "nearX": 0.24, "nearY": 0, "farX": -0.07, "farY": -0.195},
          {"t": 0.7, "arm": -0.135, "tilt": -0.057, "reach": -0.04, "nearX": 0.11, "nearY": -0.139, "farX": 0.081, "farY": 0},
          {"t": 0.86, "arm": -0.038, "tilt": -0.025, "reach": -0.016, "nearX": 0.04, "nearY": -0.054, "farX": 0.04, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "swing": [
          {"material": "steel", "from": "socket", "to": "target", "begin": 0, "end": 0.39, "start": [-8, 4, 10], "finish": [0, -2, 3], "size": [37, 16], "angle": 0.38, "alpha": 0.98, "arc": 11, "side": -7},
          {"material": "frostBlade", "from": "target", "to": "target", "begin": 0.25, "end": 0.64, "start": [0, 0, 3], "finish": [2, 6, -1], "size": [21, 13], "angle": 0.4, "alpha": 1},
          {"material": "dust", "from": "actor", "to": "actor", "begin": 0.54, "end": 1, "start": [-2, -4, -1], "finish": [-9, -8, -2], "size": [25, 12], "angle": -0.22, "alpha": 0.75},
        ],
      },
      timing: {"recovery": 0.57, "swing": 0.48},
      gait: {"lift": 0.122, "heel": 0.08, "roll": 0.007},
      aiming: 0.64,
      reaction: 0.36,
      fall: 0.24,
      focusContact: 0.87,
    },
    "paladin": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.31, "arm": -0.208, "tilt": -0.058, "reach": -0.048, "nearX": 0.11, "nearY": -0.124, "farX": -0.15, "farY": 0},
          {"t": 0.66, "arm": -0.33, "tilt": -0.086, "reach": -0.057, "nearX": 0.24, "nearY": -0.036, "farX": -0.22, "farY": 0},
          {"t": 1, "arm": 0.18, "tilt": 0.073, "reach": 0.103, "nearX": 0.24, "nearY": 0, "farX": -0.16, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0.18, "tilt": 0.073, "reach": 0.103, "nearX": 0.24, "nearY": 0, "farX": -0.16, "farY": 0},
          {"t": 0.19, "arm": 0.26, "tilt": 0.083, "reach": 0.094, "nearX": 0.24, "nearY": 0, "farX": -0.14, "farY": -0.063},
          {"t": 0.42, "arm": 0.2, "tilt": 0.051, "reach": 0.057, "nearX": 0.23, "nearY": 0, "farX": 0.008, "farY": -0.15},
          {"t": 0.71, "arm": -0.056, "tilt": -0.031, "reach": -0.02, "nearX": 0.108, "nearY": -0.049, "farX": 0.079, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "swing": [
          {"material": "steel", "from": "socket", "to": "target", "begin": 0, "end": 0.28, "start": [0, -3, 3], "finish": [0, 0, 0], "size": [28, 8], "angle": 0.24, "alpha": 0.88},
          {"material": "light", "from": "target", "to": "foot", "begin": 0.18, "end": 0.63, "start": [0, 0, 0], "finish": [1, 6, 1], "size": [20, 9], "angle": 0.67, "alpha": 0.83},
        ],
        "release": [
          {"material": "steel", "from": "socket", "to": "socket", "begin": 0, "end": 0.6, "start": [0, -3, 2], "finish": [8, 2, 1], "size": [20, 8], "angle": 0.27, "alpha": 0.9},
        ],
        "projectileContact": [
          {"material": "steel", "from": "shot", "to": "target", "begin": 0, "end": 0.38, "start": [-4, 1, 3], "finish": [0, 0, -2], "size": [27, 15], "angle": -0.2, "alpha": 0.97, "arc": 4, "side": -5},
          {"material": "light", "from": "target", "to": "foot", "begin": 0.24, "end": 0.78, "start": [0, 0, 1], "finish": [3, 1, -2], "size": [19, 18], "angle": 0.22, "alpha": 0.96},
          {"material": "dust", "from": "foot", "to": "foot", "begin": 0.5, "end": 1, "start": [0, 0, -1], "finish": [7, 4, -2], "size": [22, 10], "angle": 0, "alpha": 0.77},
        ],
      },
      gait: {"lift": 0.073, "heel": 0.05, "roll": 0.008},
      aiming: 0.44,
      fall: 0.23,
      focusContact: 0.83,
    },
    "pigpal": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.33, "arm": -0.12, "tilt": -0.026, "reach": -0.045, "nearX": 0.076, "nearY": -0.095, "farX": -0.11, "farY": 0},
          {"t": 0.71, "arm": -0.2, "tilt": -0.071, "reach": -0.079, "nearX": 0.201, "nearY": -0.062, "farX": -0.18, "farY": -0.037},
          {"t": 1, "arm": 0.09, "tilt": 0.097, "reach": 0.139, "nearX": 0.29, "nearY": 0, "farX": -0.18, "farY": -0.1},
        ],
        "recover": [
          {"t": 0, "arm": 0.09, "tilt": 0.097, "reach": 0.139, "nearX": 0.29, "nearY": 0, "farX": -0.18, "farY": -0.1},
          {"t": 0.17, "arm": 0.15, "tilt": 0.118, "reach": 0.131, "nearX": 0.3, "nearY": 0, "farX": -0.15, "farY": -0.145},
          {"t": 0.44, "arm": 0.044, "tilt": 0.049, "reach": 0.034, "nearX": 0.22, "nearY": 0, "farX": -0.008, "farY": -0.12},
          {"t": 0.7, "arm": -0.077, "tilt": -0.031, "reach": -0.034, "nearX": 0.08, "nearY": -0.092, "farX": 0.05, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "swing": [
          {"material": "dust", "from": "socket", "to": "target", "begin": 0, "end": 0.36, "start": [-6, 0, -3], "finish": [0, 0, -1], "size": [28, 13], "angle": 0.14, "alpha": 0.91},
          {"material": "stone", "from": "target", "to": "foot", "begin": 0.18, "end": 0.7, "start": [0, 0, 0], "finish": [8, -8, -1], "size": [22, 12], "angle": -0.16, "alpha": 0.97},
          {"material": "dust", "from": "foot", "to": "foot", "begin": 0.48, "end": 1, "start": [0, 0, -1], "finish": [13, -5, -2], "size": [26, 11], "angle": 0.09, "alpha": 0.81},
        ],
      },
    },
    "earthgiant": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.24, "arm": -0.17, "tilt": -0.063, "reach": -0.058, "nearX": 0.051, "nearY": -0.073, "farX": -0.14, "farY": 0},
          {"t": 0.67, "arm": -0.47, "tilt": -0.157, "reach": -0.1, "nearX": 0.22, "nearY": -0.05, "farX": -0.32, "farY": 0},
          {"t": 1, "arm": 0.33, "tilt": 0.148, "reach": 0.187, "nearX": 0.36, "nearY": 0, "farX": -0.28, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0.33, "tilt": 0.148, "reach": 0.187, "nearX": 0.36, "nearY": 0, "farX": -0.28, "farY": 0},
          {"t": 0.11, "arm": 0.39, "tilt": 0.177, "reach": 0.182, "nearX": 0.36, "nearY": 0, "farX": -0.26, "farY": 0},
          {"t": 0.42, "arm": 0.24, "tilt": 0.102, "reach": 0.119, "nearX": 0.34, "nearY": 0, "farX": -0.15, "farY": -0.09},
          {"t": 0.7, "arm": 0.02, "tilt": 0.003, "reach": 0.012, "nearX": 0.19, "nearY": -0.047, "farX": 0.026, "farY": -0.08},
          {"t": 0.88, "arm": -0.067, "tilt": -0.032, "reach": -0.023, "nearX": 0.06, "nearY": -0.04, "farX": 0.033, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "strike": [
          {"material": "rift", "from": "target", "to": "foot", "begin": 0, "end": 0.62, "start": [0, 0, 0], "finish": [6, 0, 1], "size": [20, 8], "angle": -0.12, "alpha": 0.85},
        ],
        "swing": [
          {"material": "stone", "from": "socket", "to": "target", "begin": 0, "end": 0.4, "start": [-6, -2, 23], "finish": [-1, 0, 4], "size": [35, 29], "angle": 0.66, "alpha": 0.97, "ease": "in"},
          {"material": "shrapnel", "from": "target", "to": "target", "begin": 0.27, "end": 0.77, "start": [0, 0, 3], "finish": [6, 6, -5], "size": [25, 16], "angle": -0.22, "alpha": 0.97},
          {"material": "dust", "from": "foot", "to": "foot", "begin": 0.42, "end": 0.97, "start": [0, 0, 0], "finish": [15, 5, -2], "size": [32, 13], "angle": 0.03, "alpha": 0.89},
        ],
      },
      aiming: 0.46,
      reaction: 0.51,
    },
    "tigers": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.25, "arm": -0.27, "tilt": -0.09, "reach": -0.06, "nearX": 0.08, "nearY": -0.16, "farX": -0.19, "farY": 0},
          {"t": 0.66, "arm": -0.41, "tilt": 0.039, "reach": -0.025, "nearX": 0.25, "nearY": -0.14, "farX": -0.26, "farY": -0.02},
          {"t": 1, "arm": 0.27, "tilt": 0.129, "reach": 0.143, "nearX": 0.3, "nearY": 0, "farX": -0.23, "farY": -0.115},
        ],
        "recover": [
          {"t": 0, "arm": 0.27, "tilt": 0.129, "reach": 0.143, "nearX": 0.3, "nearY": 0, "farX": -0.23, "farY": -0.115},
          {"t": 0.14, "arm": 0.34, "tilt": 0.144, "reach": 0.153, "nearX": 0.31, "nearY": 0, "farX": -0.15, "farY": -0.18},
          {"t": 0.33, "arm": -0.2, "tilt": -0.072, "reach": -0.016, "nearX": 0.3, "nearY": 0, "farX": 0.057, "farY": -0.25},
          {"t": 0.57, "arm": 0.3, "tilt": 0.09, "reach": 0.103, "nearX": 0.19, "nearY": -0.079, "farX": 0.168, "farY": 0},
          {"t": 0.8, "arm": 0.07, "tilt": 0.018, "reach": 0.022, "nearX": 0.07, "nearY": -0.114, "farX": 0.079, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "swing": [
          {"material": "claw", "from": "socket", "to": "target", "begin": 0, "end": 0.35, "start": [-4, 9, -4], "finish": [0, 3, 0], "size": [28, 14], "angle": 0.29, "alpha": 0.98},
          {"material": "steel", "from": "target", "to": "socket", "begin": 0.26, "end": 0.64, "start": [-1, 0, 3], "finish": [-2, -8, 11], "size": [31, 18], "angle": -0.52, "alpha": 0.99},
          {"material": "shrapnel", "from": "target", "to": "target", "begin": 0.52, "end": 0.86, "start": [0, 0, 9], "finish": [6, -5, 2], "size": [22, 16], "angle": -0.08, "alpha": 0.93},
          {"material": "dust", "from": "foot", "to": "foot", "begin": 0.63, "end": 1, "start": [1, -4, 0], "finish": [9, -7, -2], "size": [22, 10], "angle": 0, "alpha": 0.73},
        ],
      },
      timing: {"recovery": 0.51, "swing": 0.46},
      gait: {"lift": 0.118, "heel": 0.073, "roll": 0.009},
    },
    "demonblade": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.3, "arm": -0.31, "tilt": -0.101, "reach": -0.074, "nearX": 0.11, "nearY": -0.127, "farX": -0.18, "farY": 0},
          {"t": 0.65, "arm": -0.57, "tilt": -0.141, "reach": -0.109, "nearX": 0.25, "nearY": -0.081, "farX": -0.28, "farY": 0},
          {"t": 1, "arm": 0.32, "tilt": 0.131, "reach": 0.158, "nearX": 0.32, "nearY": 0, "farX": -0.25, "farY": -0.036},
        ],
        "recover": [
          {"t": 0, "arm": 0.32, "tilt": 0.131, "reach": 0.158, "nearX": 0.32, "nearY": 0, "farX": -0.25, "farY": -0.036},
          {"t": 0.16, "arm": 0.43, "tilt": 0.146, "reach": 0.154, "nearX": 0.31, "nearY": 0, "farX": -0.224, "farY": -0.104},
          {"t": 0.39, "arm": 0.23, "tilt": 0.096, "reach": 0.077, "nearX": 0.26, "nearY": 0, "farX": -0.067, "farY": -0.284},
          {"t": 0.64, "arm": -0.148, "tilt": -0.074, "reach": -0.059, "nearX": 0.11, "nearY": -0.103, "farX": 0.161, "farY": -0.04},
          {"t": 0.85, "arm": -0.07, "tilt": -0.018, "reach": -0.017, "nearX": 0.039, "nearY": -0.059, "farX": 0.057, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "strike": [
          {"material": "rift", "from": "target", "to": "foot", "begin": 0, "end": 0.62, "start": [0, 0, 0], "finish": [6, 0, 1], "size": [20, 8], "angle": -0.12, "alpha": 0.85},
        ],
        "swing": [
          {"material": "rift", "from": "socket", "to": "target", "begin": 0, "end": 0.29, "start": [0, -2, 9], "finish": [0, 0, 0], "size": [30, 10], "angle": -0.47, "alpha": 0.91},
          {"material": "embers", "from": "target", "to": "target", "begin": 0.12, "end": 0.6, "start": [0, 0, 1], "finish": [1, -4, -2], "size": [17, 8], "angle": 0.17, "alpha": 0.96},
          {"material": "steel", "from": "target", "to": "socket", "begin": 0.51, "end": 0.8, "start": [0, 0, 0], "finish": [-6, 3, 1], "size": [20, 5], "angle": 0.36, "alpha": 0.61},
        ],
      },
      aiming: 0.72,
      fall: 0.23,
      timing: {"strike": 0.38},
      focusContact: 0.84,
    },
    "skeltower": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.31, "arm": 0.09, "tilt": -0.026, "reach": -0.012, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.7, "arm": -0.19, "tilt": 0.043, "reach": 0.018, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0.17, "tilt": 0.01, "reach": 0.032, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0.17, "tilt": 0.01, "reach": 0.032, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.23, "arm": -0.085, "tilt": 0.035, "reach": 0.007, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.5, "arm": 0.047, "tilt": -0.016, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "strike": [
          {"material": "stone", "from": "actor", "to": "actor", "begin": 0, "end": 0.49, "start": [-4, 0, 2], "finish": [4, 3, 0], "size": [28, 11], "angle": -0.12, "alpha": 0.73},
          {"material": "bone", "from": "actor", "to": "actor", "begin": 0.21, "end": 0.64, "start": [3, -5, 2], "finish": [7, 4, 8], "size": [18, 17], "angle": 0.23, "alpha": 0.72},
        ],
        "arrival": [
          {"material": "portal", "from": "source", "to": "source", "begin": 0, "end": 0.37, "start": [1, -4, 14], "finish": [1, 2, 11], "size": [22, 32], "angle": 0.14, "alpha": 0.89},
          {"material": "bone", "from": "source", "to": "arrival", "begin": 0.12, "end": 0.64, "start": [0, 4, 7], "finish": [0, 1, 2], "size": [19, 28], "angle": -0.21, "alpha": 0.94},
          {"material": "dust", "from": "arrival", "to": "arrival", "begin": 0.51, "end": 1, "start": [0, 0, 0], "finish": [7, 5, -2], "size": [24, 10], "angle": 0, "alpha": 0.86},
        ],
      },
      timing: {"recovery": 0.6},
      aiming: 0.32,
    },
    "gust": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "strike": [
          {"material": "leaves", "from": "actor", "to": "foot", "begin": 0, "end": 0.38, "start": [0, 0, 3], "finish": [0, 0, 2], "size": [26, 16], "angle": 0.12, "alpha": 0.9},
          {"material": "frostBlade", "from": "foot", "to": "foot", "begin": 0.26, "end": 0.78, "start": [0, 0, 1], "finish": [12, 0, 3], "size": [30, 11], "angle": -0.18, "alpha": 0.86, "arc": 2, "side": -4},
          {"material": "leaves", "from": "foot", "to": "foot", "begin": 0.52, "end": 0.99, "start": [-1, 0, 2], "finish": [16, 0, 1], "size": [23, 10], "angle": 0.11, "alpha": 0.76},
        ],
      },
    },
    "wartower": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.22, "arm": -0.11, "tilt": -0.02, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.59, "arm": 0.27, "tilt": 0.066, "reach": 0.014, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0.112, "tilt": 0.028, "reach": 0.007, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0.112, "tilt": 0.028, "reach": 0.007, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.24, "arm": -0.15, "tilt": -0.024, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.57, "arm": 0.055, "tilt": 0.013, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "strike": [
          {"material": "petals", "from": "source", "to": "source", "begin": 0, "end": 0.37, "start": [0, -5, 6], "finish": [3, 2, 4], "size": [24, 19], "angle": -0.41, "alpha": 0.96},
          {"material": "leaves", "from": "source", "to": "foot", "begin": 0.15, "end": 0.7, "start": [0, 0, 5], "finish": [0, 0, 1], "size": [23, 14], "angle": 0.11, "alpha": 0.93, "arc": 4, "side": -5},
          {"material": "light", "from": "foot", "to": "foot", "begin": 0.52, "end": 0.99, "start": [0, 0, 0], "finish": [9, 0, 5], "size": [17, 14], "angle": 0.22, "alpha": 0.94},
        ],
        "standardHit": [
          {"material": "petals", "from": "target", "to": "foot", "begin": 0, "end": 0.9, "start": [0, 1, 7], "finish": [4, 3, -1], "size": [22, 19], "angle": 0.46, "alpha": 0.97},
        ],
      },
      timing: {"recovery": 0.59},
      aiming: 0.31,
      focusContact: 0.75,
    },
    "necro": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.23, "arm": -0.15, "tilt": 0.054, "reach": -0.026, "nearX": -0.03, "nearY": 0, "farX": -0.01, "farY": -0.03},
          {"t": 0.62, "arm": -0.26, "tilt": 0.101, "reach": -0.049, "nearX": 0.015, "nearY": 0, "farX": 0.052, "farY": -0.073},
          {"t": 1, "arm": 0.115, "tilt": -0.052, "reach": 0.037, "nearX": 0.081, "nearY": 0, "farX": 0.018, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0.115, "tilt": -0.052, "reach": 0.037, "nearX": 0.081, "nearY": 0, "farX": 0.018, "farY": 0},
          {"t": 0.24, "arm": 0.076, "tilt": 0.034, "reach": 0.015, "nearX": 0.035, "nearY": -0.022, "farX": -0.015, "farY": 0},
          {"t": 0.57, "arm": -0.082, "tilt": -0.012, "reach": -0.014, "nearX": 0.018, "nearY": 0, "farX": -0.083, "farY": -0.086},
          {"t": 0.83, "arm": 0.017, "tilt": -0.007, "reach": 0, "nearX": 0.005, "nearY": 0, "farX": -0.011, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "release": [
          {"material": "curse", "from": "source", "to": "source", "begin": 0, "end": 0.61, "start": [-4, 2, 2], "finish": [6, -4, 7], "size": [22, 14], "angle": -0.36, "alpha": 0.82},
          {"material": "spirit", "from": "source", "to": "source", "begin": 0.32, "end": 0.94, "start": [2, -2, 1], "finish": [12, 2, 4], "size": [16, 17], "angle": 0.26, "alpha": 0.74},
        ],
        "projectileContact": [
          {"material": "curse", "from": "target", "to": "target", "begin": 0.02, "end": 0.58, "start": [-8, 1, 3], "finish": [3, 0, 2], "size": [22, 14], "angle": -0.1, "alpha": 0.8},
          {"material": "bone", "from": "target", "to": "target", "begin": 0.37, "end": 0.89, "start": [0, 0, 0], "finish": [4, -6, 8], "size": [15, 19], "angle": 0.42, "alpha": 0.72},
        ],
        "arrival": [
          {"material": "curse", "from": "source", "to": "arrival", "begin": 0, "end": 0.57, "start": [-1, 0, 4], "finish": [0, 0, 8], "size": [23, 24], "angle": 0.21, "alpha": 0.88},
          {"material": "bone", "from": "arrival", "to": "arrival", "begin": 0.25, "end": 0.71, "start": [0, 0, 0], "finish": [0, 0, 12], "size": [18, 29], "angle": -0.13, "alpha": 0.94},
          {"material": "dust", "from": "arrival", "to": "arrival", "begin": 0.56, "end": 1, "start": [0, 0, 0], "finish": [7, 3, -1], "size": [23, 11], "angle": 0.03, "alpha": 0.82},
        ],
      },
      timing: {"recovery": 0.51},
    },
    "siren": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.3, "arm": -0.21, "tilt": 0.046, "reach": -0.03, "nearX": -0.042, "nearY": -0.026, "farX": 0.018, "farY": 0},
          {"t": 0.67, "arm": -0.29, "tilt": 0.091, "reach": -0.043, "nearX": -0.018, "nearY": 0, "farX": 0.061, "farY": -0.039},
          {"t": 1, "arm": 0.19, "tilt": -0.084, "reach": 0.054, "nearX": 0.054, "nearY": 0, "farX": -0.024, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0.19, "tilt": -0.084, "reach": 0.054, "nearX": 0.054, "nearY": 0, "farX": -0.024, "farY": 0},
          {"t": 0.32, "arm": 0.13, "tilt": 0.015, "reach": 0.042, "nearX": 0.04, "nearY": 0, "farX": -0.054, "farY": -0.064},
          {"t": 0.67, "arm": -0.044, "tilt": 0.021, "reach": -0.019, "nearX": -0.021, "nearY": -0.025, "farX": -0.014, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "release": [
          {"material": "water", "from": "source", "to": "source", "begin": 0, "end": 0.68, "start": [-5, -5, 1], "finish": [6, 5, -3], "size": [27, 11], "angle": 0.32, "alpha": 0.76},
          {"material": "bubble", "from": "source", "to": "source", "begin": 0.36, "end": 1, "start": [1, 2, 0], "finish": [9, -4, 2], "size": [13, 13], "angle": -0.19, "alpha": 0.7},
        ],
        "projectileContact": [
          {"material": "water", "from": "target", "to": "target", "begin": 0.03, "end": 0.6, "start": [-8, 2, 0], "finish": [4, -4, 2], "size": [24, 10], "angle": -0.23, "alpha": 0.84},
          {"material": "bubble", "from": "target", "to": "target", "begin": 0.37, "end": 0.94, "start": [2, 0, 2], "finish": [3, 2, 6], "size": [12, 15], "angle": 0.27, "alpha": 0.74},
        ],
        "strike": [
          {"material": "water", "from": "source", "to": "target", "begin": 0, "end": 0.49, "start": [0, -2, 2], "finish": [0, -3, 7], "size": [20, 14], "angle": 0.22, "alpha": 0.88, "arc": 2, "side": 5},
          {"material": "bubble", "from": "target", "to": "target", "begin": 0.2, "end": 0.81, "start": [0, -3, 5], "finish": [0, -6, 6], "size": [19, 18], "angle": 0.45, "alpha": 0.94},
          {"material": "water", "from": "target", "to": "target", "begin": 0.51, "end": 0.97, "start": [0, -4, 0], "finish": [1, 5, 9], "size": [19, 10], "angle": 0.31, "alpha": 0.76},
        ],
      },
      gait: {"lift": 0.08, "heel": 0.047, "roll": 0.006},
      aiming: 0.38,
      reaction: 0.18,
    },
    "summoner": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.28, "arm": -0.12, "tilt": 0.036, "reach": -0.019, "nearX": 0.021, "nearY": -0.025, "farX": -0.017, "farY": 0},
          {"t": 0.57, "arm": -0.3, "tilt": 0.105, "reach": -0.04, "nearX": 0.037, "nearY": 0, "farX": -0.052, "farY": -0.067},
          {"t": 1, "arm": 0.143, "tilt": -0.047, "reach": 0.072, "nearX": 0.075, "nearY": 0, "farX": 0.029, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0.143, "tilt": -0.047, "reach": 0.072, "nearX": 0.075, "nearY": 0, "farX": 0.029, "farY": 0},
          {"t": 0.19, "arm": 0.087, "tilt": -0.073, "reach": 0.04, "nearX": 0.054, "nearY": 0, "farX": 0.012, "farY": 0},
          {"t": 0.48, "arm": -0.205, "tilt": 0.051, "reach": -0.027, "nearX": 0.018, "nearY": 0, "farX": -0.083, "farY": -0.055},
          {"t": 0.77, "arm": -0.051, "tilt": 0.017, "reach": -0.01, "nearX": -0.025, "nearY": -0.02, "farX": -0.029, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "release": [
          {"material": "rift", "from": "source", "to": "source", "begin": 0, "end": 0.5, "start": [-4, -4, 4], "finish": [1, 1, 12], "size": [17, 24], "angle": 0.48, "alpha": 0.77},
          {"material": "curse", "from": "source", "to": "source", "begin": 0.31, "end": 0.97, "start": [1, 0, 2], "finish": [10, -5, 3], "size": [23, 17], "angle": -0.26, "alpha": 0.87},
        ],
        "projectileContact": [
          {"material": "curse", "from": "target", "to": "target", "begin": 0.03, "end": 0.65, "start": [-7, 2, 1], "finish": [1, -3, 4], "size": [24, 15], "angle": -0.27, "alpha": 0.85},
          {"material": "rift", "from": "target", "to": "target", "begin": 0.31, "end": 0.94, "start": [2, 0, 0], "finish": [3, 6, 5], "size": [18, 17], "angle": 0.43, "alpha": 0.69},
        ],
        "arrival": [
          {"material": "portal", "from": "source", "to": "arrival", "begin": 0, "end": 0.49, "start": [0, 0, 12], "finish": [0, 0, 3], "size": [25, 27], "angle": 0.22, "alpha": 0.96, "arc": 7, "side": 3},
          {"material": "claw", "from": "arrival", "to": "arrival", "begin": 0.27, "end": 0.6, "start": [0, 1, 5], "finish": [5, 2, 12], "size": [20, 16], "angle": -0.25, "alpha": 0.88},
          {"material": "dust", "from": "arrival", "to": "arrival", "begin": 0.56, "end": 1, "start": [0, 0, 0], "finish": [8, -4, -2], "size": [24, 12], "angle": 0, "alpha": 0.83},
        ],
      },
      timing: {"recovery": 0.56},
      gait: {"lift": 0.108, "heel": 0.075, "roll": 0.007},
    },
    "ward": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "strike": [
          {"material": "light", "from": "actor", "to": "foot", "begin": 0.03, "end": 0.47, "start": [0, 0, 8], "finish": [-3, 1, 12], "size": [19, 16], "angle": 0.13, "alpha": 0.8},
          {"material": "bubble", "from": "foot", "to": "foot", "begin": 0.21, "end": 0.79, "start": [1, -4, 4], "finish": [4, 2, 13], "size": [23, 24], "angle": -0.44, "alpha": 0.76},
          {"material": "light", "from": "foot", "to": "foot", "begin": 0.48, "end": 0.99, "start": [2, 3, 13], "finish": [3, 5, 5], "size": [12, 17], "angle": -0.35, "alpha": 0.72},
        ],
        "projectileContact": [
          {"material": "bubble", "from": "target", "to": "target", "begin": 0, "end": 0.43, "start": [0, 0, 6], "finish": [3, 1, 7], "size": [22, 29], "angle": 0.12, "alpha": 0.95},
          {"material": "light", "from": "target", "to": "foot", "begin": 0.21, "end": 0.74, "start": [0, 1, 9], "finish": [7, 7, 1], "size": [22, 20], "angle": -0.23, "alpha": 0.94},
          {"material": "petals", "from": "foot", "to": "foot", "begin": 0.49, "end": 1, "start": [0, 2, 0], "finish": [7, 5, 0], "size": [22, 12], "angle": 0.14, "alpha": 0.76},
        ],
      },
    },
    "beauty": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.27, "arm": 0.1, "tilt": -0.039, "reach": -0.021, "nearX": -0.019, "nearY": 0, "farX": 0.022, "farY": -0.03},
          {"t": 0.6, "arm": -0.175, "tilt": 0.067, "reach": -0.026, "nearX": 0.012, "nearY": -0.047, "farX": -0.025, "farY": 0},
          {"t": 1, "arm": 0.22, "tilt": -0.057, "reach": 0.054, "nearX": 0.043, "nearY": 0, "farX": 0.019, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0.22, "tilt": -0.057, "reach": 0.054, "nearX": 0.043, "nearY": 0, "farX": 0.019, "farY": 0},
          {"t": 0.24, "arm": 0.186, "tilt": 0.019, "reach": 0.035, "nearX": 0.04, "nearY": 0, "farX": -0.014, "farY": -0.047},
          {"t": 0.53, "arm": 0.063, "tilt": -0.033, "reach": 0.012, "nearX": -0.011, "nearY": -0.033, "farX": -0.038, "farY": 0},
          {"t": 0.8, "arm": -0.054, "tilt": 0.014, "reach": -0.012, "nearX": -0.013, "nearY": 0, "farX": 0.009, "farY": -0.016},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "strike": [
          {"material": "petals", "from": "actor", "to": "actor", "begin": 0, "end": 0.38, "start": [0, 0, 13], "finish": [0, 0, 10], "size": [28, 23], "angle": 0.27, "alpha": 0.87},
          {"material": "petals", "from": "source", "to": "foot", "begin": 0.21, "end": 0.7, "start": [0, 3, 4], "finish": [0, 0, 1], "size": [20, 17], "angle": 0.22, "alpha": 0.95, "arc": 7, "side": -5},
          {"material": "light", "from": "foot", "to": "foot", "begin": 0.54, "end": 1, "start": [0, 0, 0], "finish": [0, 1, 7], "size": [14, 23], "angle": -0.09, "alpha": 0.94},
        ],
        "projectileContact": [
          {"material": "spirit", "from": "target", "to": "target", "begin": 0.06, "end": 0.69, "start": [-4, 0, 4], "finish": [4, 3, 9], "size": [21, 18], "angle": 0.21, "alpha": 0.78},
          {"material": "leaves", "from": "target", "to": "target", "begin": 0.39, "end": 0.99, "start": [0, -2, 1], "finish": [5, -4, 3], "size": [17, 13], "angle": -0.31, "alpha": 0.69},
        ],
      },
      aiming: 0.34,
      reaction: 0.18,
    },
    "snowhealer": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.23, "arm": -0.11, "tilt": -0.036, "reach": -0.024, "nearX": 0.019, "nearY": 0, "farX": -0.015, "farY": -0.013},
          {"t": 0.57, "arm": -0.24, "tilt": 0.067, "reach": -0.04, "nearX": 0.025, "nearY": 0, "farX": -0.024, "farY": -0.06},
          {"t": 1, "arm": 0.113, "tilt": -0.055, "reach": 0.043, "nearX": 0.058, "nearY": 0, "farX": 0.027, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0.113, "tilt": -0.055, "reach": 0.043, "nearX": 0.058, "nearY": 0, "farX": 0.027, "farY": 0},
          {"t": 0.22, "arm": 0.146, "tilt": -0.014, "reach": 0.031, "nearX": 0.038, "nearY": 0, "farX": 0.02, "farY": -0.038},
          {"t": 0.49, "arm": -0.027, "tilt": 0.028, "reach": -0.015, "nearX": -0.01, "nearY": -0.039, "farX": -0.043, "farY": 0},
          {"t": 0.76, "arm": -0.016, "tilt": -0.008, "reach": -0.01, "nearX": -0.017, "nearY": 0, "farX": -0.006, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "strike": [
          {"material": "ice", "from": "source", "to": "target", "begin": 0, "end": 0.54, "start": [-3, -2, 9], "finish": [0, -1, 6], "size": [23, 23], "angle": -0.24, "alpha": 0.98},
          {"material": "ice", "from": "target", "to": "foot", "begin": 0.34, "end": 0.81, "start": [0, 0, 5], "finish": [1, 2, 0], "size": [20, 29], "angle": 0.22, "alpha": 0.96},
          {"material": "leaves", "from": "foot", "to": "foot", "begin": 0.59, "end": 1, "start": [0, 0, 1], "finish": [5, -3, 1], "size": [20, 12], "angle": 0, "alpha": 0.87},
        ],
        "projectileContact": [
          {"material": "frostBlade", "from": "target", "to": "target", "begin": 0.02, "end": 0.61, "start": [-6, 3, 1], "finish": [1, -3, 5], "size": [22, 8], "angle": -0.51, "alpha": 0.82},
          {"material": "ice", "from": "target", "to": "target", "begin": 0.36, "end": 0.96, "start": [1, -1, 0], "finish": [4, 4, 5], "size": [15, 15], "angle": 0.26, "alpha": 0.75},
        ],
      },
      gait: {"lift": 0.098, "heel": 0.083, "roll": 0.006},
      aiming: 0.47,
    },
    "commander": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.28, "arm": -0.21, "tilt": 0.064, "reach": -0.026, "nearX": 0.01, "nearY": -0.022, "farX": -0.033, "farY": 0},
          {"t": 0.63, "arm": -0.29, "tilt": 0.127, "reach": -0.054, "nearX": 0.052, "nearY": -0.046, "farX": -0.047, "farY": 0},
          {"t": 1, "arm": 0.264, "tilt": -0.079, "reach": 0.087, "nearX": 0.132, "nearY": 0, "farX": 0.024, "farY": -0.022},
        ],
        "recover": [
          {"t": 0, "arm": 0.264, "tilt": -0.079, "reach": 0.087, "nearX": 0.132, "nearY": 0, "farX": 0.024, "farY": -0.022},
          {"t": 0.21, "arm": 0.225, "tilt": -0.032, "reach": 0.067, "nearX": 0.087, "nearY": 0, "farX": 0.068, "farY": -0.04},
          {"t": 0.51, "arm": -0.082, "tilt": 0.058, "reach": -0.03, "nearX": 0.031, "nearY": 0, "farX": -0.094, "farY": -0.061},
          {"t": 0.8, "arm": -0.026, "tilt": -0.019, "reach": -0.014, "nearX": -0.027, "nearY": -0.034, "farX": -0.023, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "strike": [
          {"material": "petals", "from": "source", "to": "source", "begin": 0, "end": 0.27, "start": [0, -8, 13], "finish": [1, 3, 10], "size": [26, 20], "angle": 0.43, "alpha": 0.94},
          {"material": "petals", "from": "source", "to": "foot", "begin": 0.13, "end": 0.59, "start": [0, 2, 7], "finish": [0, 0, 1], "size": [21, 16], "angle": -0.17, "alpha": 0.91, "arc": 8, "side": 3},
          {"material": "dust", "from": "foot", "to": "foot", "begin": 0.55, "end": 1, "start": [0, 0, 1], "finish": [12, -3, 4], "size": [26, 12], "angle": -0.13, "alpha": 0.86},
        ],
        "release": [
          {"material": "steel", "from": "source", "to": "source", "begin": 0.03, "end": 0.66, "start": [-3, 1, 0], "finish": [9, -2, 2], "size": [22, 9], "angle": -0.06, "alpha": 0.78},
        ],
        "standardHit": [
          {"material": "embers", "from": "target", "to": "foot", "begin": 0, "end": 0.9, "start": [0, 1, 7], "finish": [4, 3, -1], "size": [22, 19], "angle": -0.35, "alpha": 0.97},
        ],
      },
      gait: {"lift": 0.075, "heel": 0.061, "roll": 0.008},
      aiming: 0.58,
      focusContact: 0.77,
    },
    "flagmaiden": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.21, "arm": -0.077, "tilt": 0.037, "reach": -0.023, "nearX": 0.01, "nearY": -0.018, "farX": -0.022, "farY": 0},
          {"t": 0.53, "arm": -0.27, "tilt": 0.113, "reach": -0.048, "nearX": 0.053, "nearY": -0.066, "farX": -0.041, "farY": 0},
          {"t": 1, "arm": 0.327, "tilt": -0.108, "reach": 0.105, "nearX": 0.152, "nearY": 0, "farX": 0.016, "farY": -0.038},
        ],
        "recover": [
          {"t": 0, "arm": 0.327, "tilt": -0.108, "reach": 0.105, "nearX": 0.152, "nearY": 0, "farX": 0.016, "farY": -0.038},
          {"t": 0.19, "arm": 0.24, "tilt": -0.051, "reach": 0.076, "nearX": 0.107, "nearY": 0, "farX": 0.048, "farY": -0.067},
          {"t": 0.47, "arm": -0.122, "tilt": 0.072, "reach": -0.045, "nearX": 0.024, "nearY": 0, "farX": -0.081, "farY": -0.097},
          {"t": 0.78, "arm": -0.022, "tilt": -0.001, "reach": -0.018, "nearX": -0.036, "nearY": -0.021, "farX": -0.02, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "strike": [
          {"material": "steel", "from": "source", "to": "target", "begin": 0.02, "end": 0.55, "start": [-4, -2, 0], "finish": [-2, 0, 2], "size": [27, 8], "angle": -0.19, "alpha": 0.86},
          {"material": "frostBlade", "from": "target", "to": "target", "begin": 0.22, "end": 0.78, "start": [-4, 1, 1], "finish": [5, 3, 2], "size": [21, 11], "angle": 0.29, "alpha": 0.84},
          {"material": "leaves", "from": "target", "to": "target", "begin": 0.53, "end": 0.99, "start": [0, -1, 0], "finish": [-7, 5, 1], "size": [19, 9], "angle": -0.26, "alpha": 0.72},
        ],
        "arrival": [
          {"material": "petals", "from": "source", "to": "arrival", "begin": 0, "end": 0.56, "start": [0, 6, 9], "finish": [1, 3, 1], "size": [27, 16], "angle": -0.29, "alpha": 0.88, "arc": 6, "side": -7},
          {"material": "light", "from": "arrival", "to": "arrival", "begin": 0.29, "end": 0.79, "start": [0, 0, 5], "finish": [6, 0, 4], "size": [16, 20], "angle": 0.24, "alpha": 0.92},
          {"material": "leaves", "from": "arrival", "to": "arrival", "begin": 0.6, "end": 1, "start": [0, -1, 2], "finish": [18, -3, 7], "size": [27, 15], "angle": -0.14, "alpha": 0.85},
        ],
      },
      gait: {"lift": 0.071, "heel": 0.049, "roll": 0.006},
      aiming: 0.76,
      reaction: 0.35,
      fall: 0.22,
      focusContact: 0.74,
    },
    "harpy": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.33, "arm": -0.21, "tilt": 0.079, "reach": -0.025, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.59, "arm": -0.29, "tilt": 0.099, "reach": -0.043, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.87, "arm": 0.16, "tilt": -0.084, "reach": 0.048, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.19, "arm": 0.19, "tilt": -0.097, "reach": 0.047, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.4, "arm": 0.094, "tilt": 0.037, "reach": 0.008, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.7, "arm": -0.11, "tilt": 0.052, "reach": -0.025, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "strike": [
          {"material": "frostBlade", "from": "source", "to": "target", "begin": 0, "end": 0.39, "start": [-6, 1, 9], "finish": [0, 0, 3], "size": [32, 12], "angle": -0.58, "alpha": 0.98, "turn": 0.72, "arc": 11, "side": 8, "split": 9},
          {"material": "leaves", "from": "source", "to": "source", "begin": 0, "end": 0.23, "start": [-3, -4, 6], "finish": [-9, 5, 8], "size": [18, 13], "angle": 0.21, "alpha": 0.88},
          {"material": "frostBlade", "from": "target", "to": "target", "begin": 0.34, "end": 0.78, "start": [0, 0, 2], "finish": [5, -5, 4], "size": [23, 13], "angle": 0.25, "alpha": 0.97},
          {"material": "leaves", "from": "target", "to": "foot", "begin": 0.58, "end": 1, "start": [0, 1, 2], "finish": [3, 5, -2], "size": [19, 10], "angle": 0.12, "alpha": 0.76},
        ],
      },
      timing: {"strike": 0.39},
      aiming: 0.44,
      reaction: 0.24,
      fall: 0.22,
      emitter: true,
      focusContact: 0.78,
    },
    "nightwitch": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.38, "arm": -0.27, "tilt": -0.063, "reach": -0.048, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.66, "arm": -0.14, "tilt": 0.108, "reach": -0.017, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.88, "arm": 0.23, "tilt": -0.107, "reach": 0.062, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.18, "arm": 0.13, "tilt": -0.052, "reach": 0.026, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.41, "arm": -0.21, "tilt": 0.082, "reach": -0.031, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.75, "arm": -0.056, "tilt": -0.035, "reach": -0.008, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "strike": [
          {"material": "curse", "from": "source", "to": "target", "begin": 0, "end": 0.48, "start": [-4, 9, 8], "finish": [0, 0, 4], "size": [25, 16], "angle": -0.19, "alpha": 0.97, "turn": -0.31},
          {"material": "spirit", "from": "source", "to": "source", "begin": 0.02, "end": 0.29, "start": [-1, -8, 9], "finish": [-11, 1, 9], "size": [18, 16], "angle": 0, "alpha": 0.78},
          {"material": "rift", "from": "target", "to": "target", "begin": 0.35, "end": 0.8, "start": [0, 0, 4], "finish": [3, 1, 5], "size": [17, 19], "angle": 0.3, "alpha": 0.97},
        ],
      },
    },
    "magtower": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.24, "arm": -0.1, "tilt": -0.014, "reach": -0.014, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.67, "arm": -0.15, "tilt": -0.028, "reach": -0.027, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.91, "arm": 0.074, "tilt": 0.019, "reach": 0.025, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.11, "arm": 0.23, "tilt": -0.045, "reach": -0.066, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.36, "arm": -0.068, "tilt": 0.027, "reach": -0.02, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.71, "arm": -0.028, "tilt": 0.009, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "launch": [
          {"material": "ice", "from": "source", "to": "source", "begin": 0, "end": 0.41, "start": [-8, 0, -6], "finish": [0, 0, 1], "size": [22, 30], "angle": 0, "alpha": 0.92},
          {"material": "thunder", "from": "source", "to": "source", "begin": 0.09, "end": 0.61, "start": [-3, 0, 4], "finish": [7, 0, 6], "size": [19, 46], "angle": 1.5707963267948966, "alpha": 1},
          {"material": "light", "from": "source", "to": "source", "begin": 0.44, "end": 0.94, "start": [-4, 0, 0], "finish": [-10, 0, -2], "size": [19, 22], "angle": 1.5707963267948966, "alpha": 0.81},
        ],
        "flight": [
          {"material": "thunder", "from": "shot", "to": "shot", "begin": 0, "end": 0.95, "start": [-4, 0, 6], "finish": [0, 0, 0], "size": [19, 50], "angle": 1.5707963267948966, "alpha": 1},
          {"material": "ice", "from": "shot", "to": "shot", "begin": 0.27, "end": 0.96, "start": [-11, -1, 4], "finish": [-2, 2, 2], "size": [22, 16], "angle": 0.52, "alpha": 0.86},
        ],
        "projectileContact": [
          {"material": "thunder", "from": "target", "to": "target", "begin": 0, "end": 0.46, "start": [0, -2, 13], "finish": [0, 0, 2], "size": [17, 34], "angle": -0.54, "alpha": 0.98, "turn": 0.4},
          {"material": "water", "from": "target", "to": "foot", "begin": 0.29, "end": 0.85, "start": [-3, 0, 1], "finish": [6, 1, -1], "size": [24, 13], "angle": 0.12, "alpha": 0.88},
          {"material": "ice", "from": "foot", "to": "foot", "begin": 0.56, "end": 1, "start": [0, 0, 0], "finish": [5, -4, -2], "size": [16, 11], "angle": 0, "alpha": 0.81},
        ],
      },
    },
    "deathmage": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.3, "arm": -0.19, "tilt": 0.048, "reach": -0.022, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.57, "arm": -0.34, "tilt": -0.042, "reach": -0.039, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.86, "arm": 0.16, "tilt": 0.094, "reach": 0.039, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.17, "arm": 0.22, "tilt": 0.119, "reach": 0.051, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.42, "arm": 0.062, "tilt": -0.077, "reach": 0.005, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.72, "arm": -0.14, "tilt": -0.048, "reach": -0.02, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "lichContact": [
          {"material": "curse", "from": "source", "to": "target", "begin": 0, "end": 0.32, "start": [0, -3, 4], "finish": [0, 0, 0], "size": [21, 19], "angle": 0.19, "alpha": 0.94},
          {"material": "rift", "from": "target", "to": "target", "begin": 0.24, "end": 0.77, "start": [0, -1, 0], "finish": [0, 2, 5], "size": [15, 24], "angle": -0.12, "alpha": 0.92},
        ],
        "strike": [
          {"material": "portal", "from": "target", "to": "target", "begin": 0, "end": 0.42, "start": [-1, 0, 4], "finish": [0, 0, 3], "size": [30, 37], "angle": 0.04, "alpha": 0.96},
          {"material": "curse", "from": "target", "to": "target", "begin": 0.08, "end": 0.71, "start": [0, 0, 1], "finish": [0, 0, -4], "size": [44, 35], "angle": -0.15, "alpha": 0.95},
          {"material": "spirit", "from": "target", "to": "target", "begin": 0.37, "end": 0.93, "start": [0, 0, 7], "finish": [-3, 1, 17], "size": [27, 29], "angle": 0.13, "alpha": 0.82},
        ],
      },
    },
    "beamdrake": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.24, "arm": -0.14, "tilt": 0.063, "reach": -0.019, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.62, "arm": -0.26, "tilt": 0.111, "reach": -0.029, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.9, "arm": 0.195, "tilt": -0.046, "reach": 0.073, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.15, "arm": 0.16, "tilt": -0.087, "reach": 0.045, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.41, "arm": -0.105, "tilt": 0.022, "reach": -0.025, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.75, "arm": -0.04, "tilt": 0.043, "reach": -0.007, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "launch": [
          {"material": "ice", "from": "source", "to": "source", "begin": 0, "end": 0.37, "start": [-9, 1, 1], "finish": [0, 0, 3], "size": [22, 20], "angle": 0, "alpha": 0.8},
          {"material": "light", "from": "source", "to": "source", "begin": 0.12, "end": 0.9, "start": [-4, 0, 3], "finish": [9, 0, 2], "size": [16, 42], "angle": 1.5707963267948966, "alpha": 1},
        ],
        "flight": [
          {"material": "light", "from": "source", "to": "shot", "begin": 0, "end": 0.9, "start": [1, 0, 3], "finish": [-9, 0, 2], "size": [18, 55], "angle": 1.5707963267948966, "alpha": 0.78},
          {"material": "thunder", "from": "shot", "to": "shot", "begin": 0, "end": 0.99, "start": [-5, 0, 2], "finish": [0, 0, 0], "size": [17, 45], "angle": 1.5707963267948966, "alpha": 0.98},
        ],
        "projectileContact": [
          {"material": "light", "from": "target", "to": "target", "begin": 0, "end": 0.71, "start": [-1, 0, 2], "finish": [0, 0, 4], "size": [19, 31], "angle": 0.11, "alpha": 0.97},
          {"material": "ice", "from": "target", "to": "foot", "begin": 0.33, "end": 0.97, "start": [0, 1, 2], "finish": [1, -3, 1], "size": [20, 15], "angle": -0.32, "alpha": 0.86},
        ],
      },
    },
    "lovegoddess": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.29, "arm": -0.22, "tilt": -0.054, "reach": -0.043, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.56, "arm": -0.34, "tilt": 0.074, "reach": -0.063, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.87, "arm": 0.22, "tilt": -0.119, "reach": 0.056, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.2, "arm": 0.19, "tilt": -0.067, "reach": 0.046, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.52, "arm": -0.16, "tilt": 0.078, "reach": -0.024, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.81, "arm": -0.032, "tilt": 0.023, "reach": -0.007, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "strike": [
          {"material": "petals", "from": "source", "to": "source", "begin": 0, "end": 0.31, "start": [-8, 4, -1], "finish": [1, 5, 5], "size": [26, 21], "angle": -0.52, "alpha": 0.91},
          {"material": "light", "from": "source", "to": "target", "begin": 0.12, "end": 0.5, "start": [0, 10, 12], "finish": [0, 0, 1], "size": [16, 28], "angle": 1.23, "alpha": 0.98},
          {"material": "petals", "from": "source", "to": "target", "begin": 0.18, "end": 0.52, "start": [-8, 9, 7], "finish": [-2, 3, 3], "size": [31, 23], "angle": -0.18, "alpha": 0.88},
          {"material": "petals", "from": "target", "to": "target", "begin": 0.43, "end": 0.92, "start": [0, 0, 3], "finish": [5, 9, 5], "size": [34, 24], "angle": 0.36, "alpha": 0.94},
        ],
        "arrival": [
          {"material": "petals", "from": "source", "to": "arrival", "begin": 0, "end": 0.48, "start": [-4, -2, 4], "finish": [0, 2, 12], "size": [25, 22], "angle": -0.13, "alpha": 0.91, "arc": 11, "side": -9},
          {"material": "spirit", "from": "arrival", "to": "arrival", "begin": 0.32, "end": 0.76, "start": [0, 0, 1], "finish": [5, 0, 14], "size": [20, 25], "angle": 0.12, "alpha": 0.83},
          {"material": "petals", "from": "arrival", "to": "arrival", "begin": 0.54, "end": 1, "start": [0, 3, 4], "finish": [10, -6, 11], "size": [25, 17], "angle": -0.26, "alpha": 0.8},
        ],
      },
      timing: {"recovery": 0.46},
      aiming: 0.32,
      reaction: 0.21,
    },
    "skyvalk": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.36, "arm": -0.29, "tilt": 0.094, "reach": -0.055, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.58, "arm": -0.37, "tilt": 0.128, "reach": -0.064, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.86, "arm": 0.29, "tilt": -0.1, "reach": 0.074, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.13, "arm": 0.32, "tilt": -0.111, "reach": 0.064, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.36, "arm": 0.08, "tilt": -0.032, "reach": 0.016, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.59, "arm": -0.16, "tilt": 0.089, "reach": -0.026, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.81, "arm": -0.053, "tilt": 0.038, "reach": -0.008, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "strike": [
          {"material": "steel", "from": "source", "to": "target", "begin": 0, "end": 0.46, "start": [-4, 11, 14], "finish": [0, 0, 5], "size": [36, 19], "angle": -0.48, "alpha": 0.98, "turn": 0.67},
          {"material": "light", "from": "target", "to": "target", "begin": 0.21, "end": 0.68, "start": [0, 0, 6], "finish": [2, 1, 5], "size": [20, 22], "angle": 0.27, "alpha": 1},
          {"material": "ice", "from": "target", "to": "foot", "begin": 0.5, "end": 0.96, "start": [0, 1, 4], "finish": [5, 2, 0], "size": [24, 13], "angle": -0.37, "alpha": 0.85},
        ],
      },
    },
    "soulchooser": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.38, "arm": -0.24, "tilt": 0.07, "reach": -0.048, "nearX": -0.009, "nearY": 0.009, "farX": 0.017, "farY": -0.013},
          {"t": 0.68, "arm": -0.17, "tilt": 0.099, "reach": -0.028, "nearX": -0.02, "nearY": 0.004, "farX": 0.018, "farY": 0},
          {"t": 0.88, "arm": 0.17, "tilt": -0.085, "reach": 0.061, "nearX": 0.026, "nearY": -0.012, "farX": -0.02, "farY": 0.006},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.18, "arm": 0.12, "tilt": -0.066, "reach": 0.044, "nearX": 0.024, "nearY": -0.015, "farX": -0.014, "farY": 0.009},
          {"t": 0.46, "arm": -0.16, "tilt": 0.073, "reach": -0.027, "nearX": -0.012, "nearY": 0.008, "farX": 0.014, "farY": -0.011},
          {"t": 0.76, "arm": -0.05, "tilt": 0.021, "reach": -0.01, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "strike": [
          {"material": "curse", "from": "source", "to": "source", "begin": 0, "end": 0.27, "start": [-8, -1, 2], "finish": [3, 0, 2], "size": [22, 20], "angle": 0.18, "alpha": 0.92},
          {"material": "rift", "from": "source", "to": "target", "begin": 0.09, "end": 0.43, "start": [1, 0, 1], "finish": [0, 0, 0], "size": [21, 27], "angle": 1.34, "alpha": 1},
          {"material": "curse", "from": "target", "to": "target", "begin": 0.33, "end": 0.76, "start": [0, 0, 1], "finish": [2, 2, 0], "size": [25, 18], "angle": 0.13, "alpha": 0.98},
          {"material": "rift", "from": "target", "to": "foot", "begin": 0.52, "end": 0.97, "start": [0, 0, 1], "finish": [1, 4, 1], "size": [15, 23], "angle": 0.65, "alpha": 0.82},
        ],
        "soulBurst": [
          {"material": "portal", "from": "actor", "to": "actor", "begin": 0, "end": 0.63, "start": [0, 0, 1], "finish": [0, 0, 5], "size": [66, 45], "angle": 1.2, "alpha": 0.92},
          {"material": "curse", "from": "actor", "to": "actor", "begin": 0.18, "end": 0.78, "start": [0, 0, 2], "finish": [0, 0, -2], "size": [75, 48], "angle": 0.13, "alpha": 0.9},
          {"material": "spirit", "from": "actor", "to": "actor", "begin": 0.26, "end": 0.93, "start": [0, 0, 4], "finish": [0, 0, 17], "size": [40, 48], "angle": 0.47, "alpha": 0.83},
        ],
      },
    },
    "heavymech": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.2, "arm": -0.086, "tilt": 0.062, "reach": -0.016, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.5, "arm": -0.21, "tilt": 0.142, "reach": -0.049, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.8, "arm": -0.126, "tilt": 0.172, "reach": -0.056, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.92, "arm": 0.115, "tilt": -0.041, "reach": 0.042, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.11, "arm": 0.27, "tilt": -0.138, "reach": -0.059, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.28, "arm": -0.08, "tilt": -0.065, "reach": -0.079, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.49, "arm": -0.123, "tilt": 0.084, "reach": -0.025, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.73, "arm": 0.052, "tilt": 0.037, "reach": 0.011, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "launch": [
          {"material": "flameJet", "from": "source", "to": "source", "begin": 0, "end": 0.54, "start": [-23, -11, -5], "finish": [-36, -13, -8], "size": [36, 22], "angle": 2.871592653589793, "alpha": 0.91},
          {"material": "flameJet", "from": "source", "to": "source", "begin": 0.22, "end": 0.75, "start": [-25, 13, -3], "finish": [-35, 18, -9], "size": [30, 22], "angle": 3.481592653589793, "alpha": 0.88},
          {"material": "flameJet", "from": "source", "to": "source", "begin": 0.58, "end": 1, "start": [-19, -10, -5], "finish": [-26, -14, -4], "size": [26, 17], "angle": 3.001592653589793, "alpha": 0.73},
          {"material": "meteor", "from": "source", "to": "source", "begin": 0.13, "end": 0.73, "start": [0, 0, 3], "finish": [9, 0, 7], "size": [22, 23], "angle": 0.41, "alpha": 0.98},
        ],
        "flight": [
          {"material": "meteor", "from": "shot", "to": "shot", "begin": 0, "end": 0.97, "start": [-3, 0, 3], "finish": [0, 0, 0], "size": [26, 25], "angle": 0.41, "alpha": 1},
          {"material": "embers", "from": "shot", "to": "shot", "begin": 0.04, "end": 0.74, "start": [-12, 2, 3], "finish": [-6, -4, 1], "size": [26, 17], "angle": -0.35, "alpha": 0.85},
        ],
        "strike": [
          {"material": "meteor", "from": "source", "to": "target", "begin": 0, "end": 0.34, "start": [0, 0, 18], "finish": [0, 0, 3], "size": [27, 28], "angle": 0.24, "alpha": 0.95, "ease": "in"},
          {"material": "stone", "from": "target", "to": "target", "begin": 0.18, "end": 0.84, "start": [0, -3, 1], "finish": [12, -15, 0], "size": [24, 13], "angle": -0.28, "alpha": 0.9},
          {"material": "embers", "from": "target", "to": "target", "begin": 0.26, "end": 0.8, "start": [0, 4, 3], "finish": [11, 14, 7], "size": [26, 15], "angle": 0.46, "alpha": 0.85},
          {"material": "dust", "from": "foot", "to": "foot", "begin": 0.61, "end": 1, "start": [0, 0, -2], "finish": [5, 0, -4], "size": [24, 10], "angle": 0, "alpha": 0.74},
        ],
      },
      timing: {"recovery": 0.59},
      aiming: 0.43,
    },
    "arkprincess": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.31, "arm": -0.16, "tilt": 0.035, "reach": -0.033, "nearX": -0.016, "nearY": -0.012, "farX": 0.011, "farY": 0.009},
          {"t": 0.55, "arm": -0.3, "tilt": 0.04, "reach": -0.05, "nearX": 0.013, "nearY": 0.005, "farX": -0.022, "farY": -0.015},
          {"t": 0.88, "arm": 0.26, "tilt": -0.09, "reach": 0.064, "nearX": 0.03, "nearY": -0.012, "farX": -0.02, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.14, "arm": 0.18, "tilt": -0.059, "reach": 0.041, "nearX": 0.026, "nearY": 0.006, "farX": -0.013, "farY": -0.016},
          {"t": 0.41, "arm": -0.09, "tilt": 0.068, "reach": -0.019, "nearX": -0.012, "nearY": -0.01, "farX": 0.02, "farY": 0.014},
          {"t": 0.72, "arm": -0.046, "tilt": 0.021, "reach": -0.01, "nearX": -0.006, "nearY": 0.008, "farX": 0.008, "farY": -0.008},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "launch": [
          {"material": "ice", "from": "source", "to": "source", "begin": 0, "end": 0.41, "start": [-4, -2, -3], "finish": [0, 0, 5], "size": [21, 26], "angle": 0.29, "alpha": 0.9},
          {"material": "thunder", "from": "source", "to": "source", "begin": 0.16, "end": 0.93, "start": [0, 0, 4], "finish": [8, 1, 4], "size": [16, 36], "angle": 1.5707963267948966, "alpha": 0.97},
        ],
        "flight": [
          {"material": "light", "from": "shot", "to": "shot", "begin": 0, "end": 0.95, "start": [-6, 0, 2], "finish": [0, 0, 0], "size": [13, 35], "angle": 1.5707963267948966, "alpha": 1},
          {"material": "ice", "from": "shot", "to": "shot", "begin": 0.18, "end": 0.97, "start": [-9, -3, 4], "finish": [0, 0, 1], "size": [22, 22], "angle": -0.19, "alpha": 0.88},
        ],
        "projectileContact": [
          {"material": "ice", "from": "target", "to": "target", "begin": 0, "end": 0.3, "start": [-1, -1, 8], "finish": [1, -3, 3], "size": [19, 24], "angle": -0.51, "alpha": 0.97},
          {"material": "light", "from": "target", "to": "foot", "begin": 0.14, "end": 0.58, "start": [0, -3, 7], "finish": [2, -5, 1], "size": [22, 14], "angle": 0.29, "alpha": 0.92},
          {"material": "ice", "from": "foot", "to": "foot", "begin": 0.35, "end": 0.84, "start": [0, -4, 2], "finish": [4, -6, 1], "size": [15, 11], "angle": 0.6, "alpha": 0.86},
          {"material": "dust", "from": "foot", "to": "foot", "begin": 0.81, "end": 1, "start": [0, -4, 0], "finish": [-6, -4, -2], "size": [19, 10], "angle": 0.1, "alpha": 0.63},
        ],
      },
      timing: {"projectileContact": 0.57},
      aiming: 0.45,
      reaction: 0.13,
    },
    "redtower": {
      pose: {
        "lead": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.21, "arm": -0.06, "tilt": 0.007, "reach": -0.014, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.62, "arm": -0.14, "tilt": -0.02, "reach": -0.038, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.93, "arm": 0.13, "tilt": 0.041, "reach": 0.027, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
        "recover": [
          {"t": 0, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.13, "arm": 0.19, "tilt": -0.032, "reach": -0.067, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.34, "arm": -0.115, "tilt": 0.038, "reach": -0.022, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.63, "arm": 0.032, "tilt": 0.009, "reach": 0.008, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 0.83, "arm": -0.023, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
          {"t": 1, "arm": 0, "tilt": 0, "reach": 0, "nearX": 0, "nearY": 0, "farX": 0, "farY": 0},
        ],
      },
      stages: {
        "launch": [
          {"material": "embers", "from": "source", "to": "source", "begin": 0, "end": 0.35, "start": [-7, -2, -1], "finish": [1, 0, 1], "size": [23, 18], "angle": -0.24, "alpha": 0.91},
          {"material": "flameJet", "from": "source", "to": "source", "begin": 0.08, "end": 0.51, "start": [1, 0, 2], "finish": [16, 0, 3], "size": [33, 19], "angle": 0, "alpha": 0.97},
          {"material": "dust", "from": "source", "to": "source", "begin": 0.36, "end": 0.91, "start": [-3, 1, -1], "finish": [-11, 1, -3], "size": [23, 15], "angle": 3.141592653589793, "alpha": 0.75},
        ],
        "flight": [
          {"material": "shot", "from": "shot", "to": "shot", "begin": 0, "end": 0.99, "start": [-3, 0, 0], "finish": [0, 0, 0], "size": [17, 15], "angle": 0.17, "alpha": 0.99},
          {"material": "embers", "from": "shot", "to": "shot", "begin": 0.13, "end": 0.94, "start": [-13, 0, 1], "finish": [-5, 0, 1], "size": [23, 14], "angle": 0.19, "alpha": 0.9},
        ],
        "projectileContact": [
          {"material": "shot", "from": "target", "to": "target", "begin": 0, "end": 0.28, "start": [-4, 0, 3], "finish": [0, 0, 1], "size": [17, 17], "angle": 0.1, "alpha": 0.98},
          {"material": "stone", "from": "target", "to": "foot", "begin": 0.18, "end": 0.73, "start": [0, 1, 3], "finish": [-5, 5, -1], "size": [23, 16], "angle": -0.18, "alpha": 0.91},
          {"material": "shrapnel", "from": "foot", "to": "foot", "begin": 0.45, "end": 1, "start": [0, 0, 0], "finish": [7, -4, 4], "size": [17, 11], "angle": 0.16, "alpha": 0.89},
        ],
      },
      timing: {"projectileContact": 0.28, "recovery": 0.47},
    },
  };
  const choreography=key=>choreographies[key];
  const hasTrack=(key,kind)=>Boolean(choreography(key)?.stages?.[kind]?.length);

  function paintTracks(ctx,tracks,t,anchors,angle,ramp=0,condensed=false){
    if(!tracks?.length)return false;
    let found=false;
    for(const track of tracks){
      const from=anchors[track.from],to=anchors[track.to];
      if(!from||!to)continue;
      found=true;
      if(t<track.begin||t>track.end)continue;
      const span=(t-track.begin)/(track.end-track.begin);
      const q=track.ease==='linear'?span:track.ease==='in'?span*span:ease(span);
      const a=track.orient==='world'?angle:Math.hypot(to.x-from.x,to.y-from.y)>1?
        Math.atan2(to.y-from.y,to.x-from.x):angle;
      const dx=Math.cos(a),dy=Math.sin(a);
      const [ax,ay,az]=track.start,[bx,by,bz]=track.finish;
      const arch=pulse(q);
      const forward=ax+(bx-ax)*q,lateral=ay+(by-ay)*q+((track.side??0)+(track.split??0)*((anchors.form??1)-1))*arch;
      const up=az+(bz-az)*q+(track.arc??0)*arch;
      const x=from.x+(to.x-from.x)*q+dx*forward-dy*lateral;
      const y=from.y+(to.y-from.y)*q+dy*forward+dx*lateral-up;
      const [width,height]=track.size;
      const scale=(condensed?.72:1)*(1+clamp(ramp/8)*(track.charge??.22));
      const alpha=(track.alpha??1)*(condensed?.81:1)*
        Math.min(1,.36+span*5,.24+(1-span)*3.5);
      film(ctx,track.material,.18+span*.71,x,y,width*scale,height*scale,alpha,
        a+(track.angle??0)+(track.turn??0)*q);
    }
    return found;
  }

  function paintStandardCloth(ctx,t,x,y,angle,span,opacity){
    if(!standardCloth.naturalWidth||opacity<=0)return;
    const strips=14,width=span/strips;
    const lift=pulse(t);
    ctx.save();
    ctx.globalAlpha*=opacity;
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.shadowColor='#081023df';
    ctx.shadowBlur=1.6;
    const sourceWidth=standardCloth.naturalWidth;
    const sourceHeight=standardCloth.naturalHeight;
    // Match the lion pennant to the standard bearer, from staff to free edge.
    for(let i=0;i<strips;i++){
      const q=i/strips;
      const dy=Math.sin(t*8.8-q*5.6)*q*span*.16*lift;
      const sh=sourceHeight*.183,sw=sourceWidth*.26/strips;
      ctx.drawImage(standardCloth,sourceWidth*.055+sw*i,sourceHeight*.59,sw,sh,
        width*i-span*.5,dy-span*.23,width+.36,span*(.46+lift*q*.045));
    }
    ctx.restore();
  }

  function paintBattleSupport(ctx,fx,key,t){
    const recipients=fx.recipients;
    const socket=fx.socket||fx.source||fx;
    const angle=fx.angle??0;
    const target=fx.hitActor||fx.receiver;
    if(fx.kind==='paladinEcho'&&target){
      const q=clamp((fx.t-fx.lag)/.20);
      if(fx.t>=fx.lag){
        film(ctx,'petals',.19+q*.54,target.x,target.y+2,19+q*5,13,
          .81*(1-q),angle+(target.id%2?1:-1)*.26);
      }
      return true;
    }
    if(fx.kind==='standardHit'&&key==='wartower'){
      const dx=Math.cos(angle),dy=Math.sin(angle);
      const travel=ease(t*3.9);
      const source=fx.socket||{x:fx.x-dx*17,y:fx.y-dy*17};
      const x=source.x+(fx.x-source.x)*travel,y=source.y+(fx.y-source.y)*travel;
      if(t<.34)paintStandardCloth(ctx,travel,x,y-5,angle+Math.PI*.22,25,1);
      const land=clamp((t-.085)*1.34);
      if(t>.085){
        const curl=pulse(land);
        paintStandardCloth(ctx,land,fx.x+dx*curl*5,fx.y+dy*curl*5-4,-.46+curl*.72,25,.94*(1-land*.52));
        film(ctx,'light',.21+land*.51,fx.x,fx.y+3,17,14,.45*(1-land),angle);
      }
      return true;
    }
    if(fx.kind==='standardHit'&&key==='commander'){
      const x=fx.x,y=fx.y;
      const dx=Math.cos(angle),dy=Math.sin(angle);
      const bronze=key==='wartower';
      const launch=ease(t*2.8), settle=clamp((t-.14)/.76);
      // Start in the attacking weapon and end on the struck actor.
      const start=fx.socket||fx.source||{x:x-dx*14,y:y-dy*14};
      const sx=start.x+(x-start.x)*launch,sy=start.y+(y-start.y)*launch;
      if(t<.36){
        film(ctx,bronze?'light':'claw',.23+launch*.51,sx,sy-2,38,bronze?24:27,.96,angle);
        film(ctx,bronze?'shrapnel':'embers',.30+launch*.36,sx-dx*5,sy-dy*5,25,19,.85,angle+.18);
      }
      const fall=4+8*settle;
      film(ctx,bronze?'shrapnel':'claw',.22+settle*.60,x,y-3,bronze?39:42,33,.99,angle+.23);
      film(ctx,bronze?'petals':'embers',.35+settle*.36,x+dx*fall,y+dy*fall-3,
        37,21,.9*(1-settle*.52),angle-.4);
      return true;
    }
    if(fx.kind==='strike'&&Array.isArray(recipients)){
      if(key==='wartower'||key==='commander'||key==='beauty'){
        const commander=key==='commander',beauty=key==='beauty';
        const core=commander?'claw':beauty?'petals':'light';
        if(t<.6)film(ctx,core,.24+t*.64,socket.x,socket.y-4,32,31,.89,angle);
        for(const ally of recipients){
          if(!ally.alive)continue;
          const delay=(ally.id%3)*.075;
          const q=ease((t-delay)*1.66);
          const ax=ally.x,ay=ally.y;
          const direction=Math.atan2(ay-socket.y,ax-socket.x);
          const face=ally.aimTarget?.alive?Math.atan2(ally.aimTarget.y-ay,ally.aimTarget.x-ax):
            (ally.motionState?.facing??direction);
          const weaponX=ax+Math.cos(face)*ally.r*.68;
          const weaponY=ay-Math.min(12,ally.r*.8)+Math.sin(face)*ally.r*.4;
          const endX=beauty?ax:weaponX,endY=beauty?ay+5:weaponY;
          const wx=socket.x+(endX-socket.x)*q,wy=socket.y+(endY-socket.y)*q-12*pulse(q);
          if(t>=delay&&q<.91){
            film(ctx,commander?'claw':beauty?'petals':'shrapnel',
              .31+.34*q,wx,wy,32,commander?26:23,.94,direction+.30*q);
          }
          if(t<.33+delay)continue;
          const hold=clamp((t-.33-delay)*1.63);
          if(beauty){
            // The blessing opens on each recipient, then settles below the stance.
            for(let petal=0;petal<3;petal++){
              const a=petal*tau/3+hold*.56, reach=ally.r*(.29+hold*.79);
              film(ctx,'petals',.21+hold*.53,ax+Math.cos(a)*reach,ay+Math.sin(a)*reach*.53+4,
                26,22,.85,a);
            }
            film(ctx,'light',.30+hold*.40,ax,ay-3,22,26,.75);
          }else{
            film(ctx,commander?'claw':'shrapnel',.25+hold*.54,weaponX,weaponY,32,24,.96,face);
            film(ctx,commander?'embers':'light',.25+hold*.58,ax,ay+6,29,17,.78,face);
          }
        }
        return true;
      }
      if(key==='siren'){
        // A low wake rises onto each affected enemy. Lift rear membranes over
        // nearer silhouettes without shifting the anchor away from the recipient.
        const affected=recipients.filter(enemy=>enemy.alive);
        if(t<.52)film(ctx,'water',.20+t*.83,socket.x,socket.y-2,39,25,.92,angle);
        for(const enemy of affected){
          const dx=enemy.x-socket.x,dy=enemy.y-socket.y;
          const direction=Math.atan2(dy,dx);
          const distance=Math.hypot(dx,dy);
          let behind=0;
          for(const other of affected){
            const gap=other.y-enemy.y;
            if(gap<=1||gap>=37)continue;
            const width=(other.r+enemy.r)*1.38;
            const overlap=clamp((width-Math.abs(other.x-enemy.x))/10);
            behind+=overlap*clamp(gap/9)*clamp((37-gap)/12);
          }
          const depth=Math.min(2,behind);
          const size=Math.min(27,Math.max(21,18+enemy.r*.76));
          const side=(enemy.id%3-1)*(3+2*depth);
          const reach=.15+Math.min(.33,distance*.0021)+depth*.056;
          const begin=Math.max(0,reach-.21);
          if(t>=begin&&t<reach){
            const slide=ease((t-begin)/(reach-begin));
            const curl=pulse(slide)*(4+3*depth);
            const x=socket.x+dx*slide-Math.sin(direction)*curl;
            const y=socket.y+dy*slide+Math.cos(direction)*curl;
            film(ctx,'water',.26+slide*.41,x,y+3,24+slide*7,13+slide*3,
              (.55+slide*.23)*Math.min(1,(t-begin)*12),direction);
          }
          if(t<reach)continue;
          const settle=clamp((t-reach)/.38);
          const swell=ease(settle*1.54);
          const lift=enemy.r*.62+(5+9*depth)*swell;
          const interceptY=enemy.y-lift;
          if(settle<.65){
            film(ctx,'water',.23+settle*.63,enemy.x-side*.5,enemy.y+3,
              size*(.95+settle*.49),13+settle*5,.89*(1-settle*.47),direction+.25);
          }
          film(ctx,'bubble',.30+settle*.34,enemy.x+side*swell,interceptY,
            size*(.68+.38*swell),size*(.70+.54*swell),.97*(1-settle*.36),
            direction*.17+side*.04);
          if(depth>.55&&settle<.76){
            film(ctx,'leaves',.33+settle*.45,enemy.x+side*swell,interceptY-size*.18,
              17,12,.66*(1-settle*.42),direction);
          }
        }
        return true;
      }
    }
    if(key==='flagmaiden'&&fx.kind==='arrival'&&fx.support&&target){
      const dx=target.x-fx.x,dy=target.y-fx.y, heading=Math.atan2(dy,dx);
      const q=ease(t*1.58);
      const x=fx.x+dx*q,y=fx.y+dy*q;
      film(ctx,'water',.24+q*.46,x,y+3,44,23,.98,heading);
      const trail=Math.max(0,q-.21);
      film(ctx,'leaves',.27+t*.54,fx.x+dx*trail,fx.y+dy*trail+4,34,17,.87,heading);
      if(t>.28)film(ctx,'frostBlade',.25+clamp(t-.28)*.65,target.x,target.y+5,42,24,.96,heading);
      return true;
    }
    if(key==='snowhealer'&&fx.kind==='strike'&&target){
      const dx=target.x-socket.x,dy=target.y-socket.y, heading=Math.atan2(dy,dx);
      const q=ease(t*1.62), arch=16*pulse(q);
      if(t<.72){
        film(ctx,'ice',.20+q*.49,socket.x+dx*q,socket.y+dy*q-arch,34,32,.99,heading);
        const trail=Math.max(0,q-.14);
        film(ctx,'leaves',.23+t*.57,socket.x+dx*trail,socket.y+dy*trail-arch*.9,32,19,.93,heading);
      }
      if(t>.22){
        const bunch=clamp((t-.22)*1.47);
        film(ctx,'water',.28+bunch*.51,target.x,target.y+7,46,28,.86,heading);
        film(ctx,'ice',.24+bunch*.52,target.x,target.y+5-bunch*14,34,37,.99,heading+.31);
        film(ctx,'light',.23+bunch*.49,target.x,target.y+5,24,31,.88,heading-.24);
      }
      return true;
    }
    return false;
  }

  function paintHarpyGather(ctx,tip,angle,progress){
    if(!ready())return;
    const held=ease(clamp((progress-.34)/.66));
    const x=tip.x-Math.cos(angle)*3*(1-held);
    const y=tip.y-Math.sin(angle)*3*(1-held);
    ctx.save();
    ctx.shadowColor='#172037';ctx.shadowBlur=2;
    film(ctx,'frostBlade',.51,x,y,17+11*held,8+2*held,.70+.25*held,angle-.52*(1-held));
    ctx.restore();
  }

  function paintHarpyStrike(ctx,fx,progress){
    const {socket,impact,form=1}=fx;
    const dx=impact.x-socket.x,dy=impact.y-socket.y;
    const angle=Math.atan2(dy,dx),distance=Math.hypot(dx,dy);
    const side=(form-1)*Math.min(5,distance*.12);
    const crest=Math.min(8,distance*.16);
    const travelTime=.47;
    if(progress<=travelTime){
      const t=clamp(progress/travelTime), q=t*t*(2-t);
      const bow=Math.sin(Math.PI*q);
      const x=socket.x+dx*q-Math.sin(angle)*side*bow;
      const y=socket.y+dy*q+Math.cos(angle)*side*bow-crest*bow;
      const turn=angle-.60*bow;
      ctx.save();
      ctx.shadowColor='#172037';ctx.shadowBlur=2;
      if(t>.18)film(ctx,'leaves',.24+t*.46,x-Math.cos(turn)*6,y-Math.sin(turn)*6,20,11,.72,turn);
      film(ctx,'frostBlade',.51+q*.13,x,y,28-q*5,10+q*1.5,.97,turn);
      ctx.restore();
    }
    if(progress>=travelTime-.035){
      const fade=clamp((progress-travelTime+.035)/(1-travelTime+.035));
      film(ctx,'frostBlade',.64+fade*.28,impact.x+dx*.035*fade,impact.y+dy*.035*fade,23,13,.96*(1-fade),angle+.58*fade);
      film(ctx,'leaves',.32+fade*.57,impact.x,impact.y+4*fade,18,13,.87*(1-fade),angle-.34);
    }
    return true;
  }

  function renderCardEvent(ctx,fx,key,t){
    if(key==='harpy'&&fx.kind==='strike'&&fx.socket&&fx.impact)return paintHarpyStrike(ctx,fx,t);
    if(key==='deathmage'&&fx.kind==='strike'&&fx.max!==.61)return false;
    const kind=fx.kind==='release'?'launch':fx.kind;
    const tracks=choreography(key)?.stages;
    const layers=tracks?.[kind]||(kind==='launch'?tracks?.release:null);
    if(!layers?.length)return false;
    const actor={x:fx.x,y:fx.y};
    const source=fx.socket||fx.source||actor;
    const receiver=fx.receiver||fx.hitActor;
    const point=fx.impact||(receiver?.alive&&!fx.impactOffset?{x:receiver.x,y:receiver.y-Math.min(13,receiver.r*.67)}:actor);
    const arrival=Number.isFinite(fx.tx)&&Number.isFinite(fx.ty)?{x:fx.tx,y:fx.ty}:undefined;
    const foot=fx.targetFoot||(receiver?{x:receiver.x,y:receiver.y}:point);
    const basis={source,socket:source,actor,shot:point,target:point,foot,arrival,form:fx.form};
    if(fx.followReceiver&&receiver){
      const direction=fx.angle??0, dx=Math.cos(direction), dy=Math.sin(direction);
      const ground={x:foot.x,y:foot.y};
      if(key==='earthgiant'){
        // Preserve the first contact as the struck fighter slides away.
        const q=ease(clamp(t*1.28));
        const x=point.x+(ground.x-point.x)*q,y=point.y+(ground.y-point.y)*q;
        for(let side=-1;side<=1;side+=2){
          film(ctx,'stone',q,x+dx*(4+8*q)-dy*side*q*7,y+dy*(4+8*q)+dx*side*q*7,
            15+6*q,11+4*q,.84*(1-q*.65),direction+side*q*.6);
        }
        film(ctx,'dust',.19+q*.63,ground.x-dx*4,ground.y-dy*4,29+8*q,11,1-q*.61,direction);
      }else if(key==='demonblade'){
        // A cut travels from the blade into the defender's stance and splits
        // into two embers at the planted foot, away from the adjacent sprites.
        const q=ease(clamp(t*1.58));
        const x=point.x+(ground.x-point.x)*q,y=point.y+(ground.y-point.y)*q;
        film(ctx,'rift',.20+q*.45,x,y,21+11*q,9,.97*(1-t*.50),direction-.29);
        for(let side=-1;side<=1;side+=2){
          film(ctx,'embers',clamp(t*1.1+.21),ground.x+dx*8*q-side*dy*4*q,
            ground.y+dy*8*q+side*dx*4*q,17,8,.87*(1-t*.58),direction+side*.28);
        }
      }
    }
    if(!fx.recipients?.length){
      if(['gust','ward','wartower','siren','beauty','commander'].includes(key)&&
        kind==='strike'&&Array.isArray(fx.recipients))return true;
      return paintTracks(ctx,layers,t,basis,fx.angle??0,fx.ramp??0,fx.condensed);
    }
    const selected=[];
    for(const entity of fx.recipients){
      if(selected.some(other=>Math.hypot(other.x-entity.x,other.y-entity.y)<10))continue;
      selected.push(entity);
      if(selected.length>=6)break;
    }
    const common=layers.filter(layer=>!['target','foot','arrival'].some(x=>x===layer.to||x===layer.from));
    const routed=layers.filter(layer=>!common.includes(layer));
    paintTracks(ctx,common,t,basis,fx.angle??0);
    for(const ally of selected){
      const target={x:ally.x,y:ally.y-Math.min(13,ally.r*.70)}, foot={x:ally.x,y:ally.y};
      paintTracks(ctx,routed,t,{...basis,target,foot,arrival:foot},Math.atan2(foot.y-source.y,foot.x-source.x));
    }
    return true;
  }

  function film(ctx,row,t,x,y,w,h,opacity=1,angle=0){
    if(opacity<=0||w<=0||h<=0)return;
    const frame=Math.min(17,Math.floor(clamp(t)*18));
    ctx.save();
    ctx.globalAlpha*=clamp(opacity);
    ctx.translate(x,y);
    if(angle)ctx.rotate(angle);
    ctx.drawImage(texture,frame*112,sources[row],112,112,-w/2,-h/2,w,h);
    ctx.restore();
  }

  const closeMaterials={
    golem:['stone','dust',31,20,.29,.15],skeletons:['bone','steel',19,9,.10,.18],
    rider:['steel','shrapnel',28,10,.12,.10],wolves:['claw','embers',18,9,.21,-.13],
    earthgiant:['stone','shrapnel',30,22,.22,.30],ninjamaster:['rift','steel',24,12,.10,-.31],
    shieldrider:['steel','burst',28,15,.17,.32],
    sleeper:['frostBlade','ice',29,12,.16,-.36],paladin:['light','steel',27,16,.15,.25],
  };
  function paintCloseContact(ctx,event,t){
    if(!ready())return;
    const data=closeMaterials[event.actor.key];
    if(!data)return;
    const [edge,secondary,width,height,delay,lean]=data;
    const a=event.angle,dx=Math.cos(a),dy=Math.sin(a);
    const q=ease(t*2.9), separation=Math.hypot(event.x-event.source.x,event.y-event.source.y);
    if(t<.60){
      const span=Math.min(width,separation*.36+14);
      const distance=(1-q)*Math.min(7,separation*.20);
      film(ctx,edge,.24+q*.36,event.x-dx*distance,event.y-dy*distance,span,height,
        Math.min(1,(1-t)*1.75)*(event.actor.key==='wolves'?.59:1),a+lean*(1-q*.42));
    }
    if(t>delay){
      const decay=clamp((t-delay)/(1-delay));
      const side=event.actor.id%2===0?1:-1;
      const distance=ease(decay)*9;
      film(ctx,secondary,.23+decay*.58,event.x+dx*distance-dy*side*distance*.47,
        event.y+dy*distance+dx*side*distance*.47,width*.82,height*.94,
        (1-decay)*.83,a+side*decay*.34);
    }
  }

  function paintFootfall(ctx,material,x,y,width,k){
    if(!ready())return;
    const opacity=pulse(k)*.76;
    film(ctx,'dust',.19+k*.58,x,y-1,width*(.67+k*.56),width*.34,opacity);
    if(material==='stone')film(ctx,'stone',.17+k*.64,x,y-width*.09,width*.84,width*.52,opacity*.78);
  }

  function spray(ctx,rows,t,x,y,size,angle=0,gain=1){
    const [body,debris]=rows;
    const expansion=.59+.41*ease(t);
    film(ctx,body,t,x,y,size*expansion,size*.84,.94*gain,angle);
    film(ctx,debris,ease(t*.86),x,y-2,size*1.10,size*.90,gain,angle);
  }

  const spellKeys = new Set([
    'fireball','thunder','bigthunder','judgement','poison','gust','impcall','hellfire',
    'whirlwind','bonerite','healarrow','portal','ward','flamepillar','seal',
    'inspire','frost','guard','tide',
  ]);

  // Painted sources share the event clock with the existing animated debris,
  // spray and fire films. Keep the impact point on the receiver as it moves.
  const arcana=new Image();
  arcana.src='royal/arcana.webp';
  function element(ctx,id,x,y,w,h,opacity,angle=0,anchor=.5){
    if(!arcana.naturalWidth||!(opacity>.012&&w>0&&h>0))return;
    ctx.save();
    ctx.globalAlpha*=clamp(opacity);
    ctx.translate(x,y);ctx.rotate(angle);
    ctx.drawImage(arcana,id%4*176+2,Math.floor(id/4)*176+2,172,172,-w/2,-h*anchor,w,h);
    ctx.restore();
  }
  function spellCrest(ctx,key,f,t){
    const {x,y,r}=f;
    const open=ease(t*4),fade=clamp((1-t)*1.73),arc=Math.sin(t*Math.PI);
    switch(key){
      case 'fireball': {
        // Falling core splits at contact. Fragments use different parabolas.
        for(let j=0;j<5;j++){
          const u=clamp((t-j*.016)*(1.29+.07*(j%2)));
          const side=(j-2)*.49,d=r*(.35+Math.abs(side)*.55);
          const lift=d*(.54+j%2*.35)*4*u*(1-u);
          const heading=Math.atan2(-side*d,4*d*(.54+j%2*.35)*(2*u-1));
          element(ctx,0,x+side*d*u,y-lift,10+5*(1-u),21,clamp(1-u)*.87,heading,.78);
        } break;
      }
      case 'thunder':
        element(ctx,1,x,y,56,105,.93*clamp(1.4-t*2.1),0,.91);break;
      case 'bigthunder': {
        const hits=(f.impacts||[]).slice().sort((a,b)=>a.distance-b.distance);
        const first=hits[0]||f;
        element(ctx,2,first.x,first.y+4,82,142,clamp(1.34-1.86*t),0,.91);
        for(const [i,hit] of hits.slice(1,5).entries()){
          const u=clamp((t-.07*i-.08)*1.48);
          const a=Math.atan2(hit.y-first.y,hit.x-first.x);
          const d=Math.hypot(hit.x-first.x,hit.y-first.y);
          element(ctx,1,hit.x,hit.y,Math.min(d,30),d*1.16,Math.sin(Math.PI*u),a-1.57,.91);
          film(ctx,'thunder',u,hit.x,hit.y-2,24,36,.93);
        }
        break;
      }
      case 'judgement':
        element(ctx,10,x,y+4,r*1.99,r*2.53,.9*fade,0,.91);break;
      case 'poison':
        element(ctx,3,x,y,r*(.63+1.30*open),r*(.65+arc*.58),.94*fade,0,.78);break;
      case 'gust': {
        for(const [i,e] of (f.recipients||[]).entries()){
          const a=e.motionState?.facing??f.angle,u=clamp(t*1.37-i%3*.085);
          const dist=(u-.65)*2.3*e.r;
          element(ctx,4,e.x+Math.cos(a)*dist,e.y+Math.sin(a)*dist+3,
            e.r*3.2,e.r*1.7,.92*Math.sin(Math.PI*u),a);
        } break;
      }
      case 'impcall':
        for(let j=-1;j<=1;j++){
          const u=clamp(t*1.6-(j+1)*.14);
          element(ctx,5,x+j*25,y-13-(j===0?16:0),r*.93*Math.sin(Math.PI*u),r*1.87,clamp(2.9-u*3),-j*.39);
        }break;
      case 'hellfire':
        element(ctx,6,x,y-r*.46*open,r*1.50,r*(.35+open*1.04),.87*arc);break;
      case 'whirlwind':
        element(ctx,7,x+Math.sin(10*t)*r*.12,y+6,r*(.55+open*.94),r*(.38+1.49*open),.87*fade,.15*Math.cos(8*t),.92);break;
      case 'bonerite':
        for(let i=0;i<3;i++){
          const u=clamp(1.45*t-i*.135),a=i*tau/3+u*2,d=r*(.24+.46*u);
          element(ctx,8,x+Math.cos(a)*d,y+Math.sin(a)*d*.58-26*u,33,41,Math.sin(Math.PI*u),a+.7);
        }break;
      case 'healarrow':
        element(ctx,9,x,y-6-49*(1-open),54,64,clamp(1.3-1.85*t),-.27,.86);break;
      case 'portal':
        element(ctx,11,x,y-16,Math.min(r*1.42,85)*open*fade,Math.min(89,r*1.73),.94*fade,arc*.34);break;
      case 'ward':
        for(const e of f.recipients||[]){
          const radius=e.r*(1.4+open*1.5);
          element(ctx,12,e.x,e.y-e.r*.81,radius,radius*1.08,.56*fade);
        }break;
      case 'flamepillar':
        ctx.save();ctx.beginPath();ctx.rect(x-r*2,y-340,4*r,344);ctx.clip();
        element(ctx,13,x,y,r*1.66,r*(.63+2.14*open),.95*fade,0,.97);ctx.restore();break;
      case 'seal':
        if(f.team!==0)element(ctx,14,x,y-14,r*1.54,r*1.47,.92*fade,(1-open)*1.61);break;
      case 'tide':
        for(const side of [-1,1]){
          ctx.save();ctx.translate(x,y);ctx.scale(side,1);
          element(ctx,15,r*ease(t)*.52,-r*.16,r*1.24,r*.94,.92*arc,-.27);
          ctx.restore();
        }break;
      case 'inspire':
        for(let i=0;i<3;i++){
          const u=clamp(t*1.34-i*.13);
          film(ctx,'leaves',u,x+(i-1)*r*.48,y-6-r*.42*u,r*.41,r*.92,Math.sin(u*Math.PI),-1.56);
        }break;
      case 'frost':
        for(let i=0;i<7;i++){
          const a=i*tau/7, u=clamp(t*1.77-i*.10);
          film(ctx,'frostBlade',u,x+r*Math.cos(a)*(1-.68*u),y+r*Math.sin(a)*(.71-.38*u),r*.83,r*.56,.88,a+Math.PI);
        }break;
    }
  }

  function spell(ctx,key,f,t){
    const {x,y,r}=f;
    if(f.kind==='warning'){
      if(key==='fireball'){
        const drop=t*t, dx=(1-drop)*r*.9, dy=(1-drop)*r*2.55;
        film(ctx,'dust',.25+t*.31,x,y,r*1.29,r*.57,.60);
        film(ctx,'embers',.21+t*.43,x,y-5,r*1.39,r*.82,.72);
        film(ctx,'flameJet',phase(t*1.67),x+dx+10,y-dy-12,45,38,.9,1.95);
        if(arcana.naturalWidth)element(ctx,0,x+dx,y-dy,43+t*10,79,1,.34,.74);
        else film(ctx,'meteor',phase(t*1.07),x+dx,y-dy,42,45,1,t*6);
        film(ctx,'embers',phase(t*1.7),x+dx+13,y-dy-18,61,36,.90,1.95);
      }else{
        const ignition=key==='flamepillar'?'flame':key==='bonerite'?'spirit':key==='impcall'?'rift':'cyclone';
        if(key==='impcall'){
          for(let i=-1;i<=1;i++){
            const q=clamp(t*1.34-Math.abs(i)*.12);
            film(ctx,'rift',.20+q*.38,x+i*18,y-11+Math.abs(i)*6,15+q*15,17+q*28,.66+q*.25,i*.56);
          }
          return true;
        }
        if(key==='judgement'){
          const swell=clamp(t*1.5);
          film(ctx,'dust',.23+swell*.46,x,y-r*1.32,r*2.4,r*.79,.78);
          for(let i=0;i<3;i++)film(ctx,'light',.21+swell*.37,x+(i-1)*r*.47,y-r*1.19,
            r*.68,r*.74,.40+swell*.39,(i-1)*.28);
          return true;
        }
        film(ctx,ignition,.24+t*.37,x,y-3,r*1.74,r*(.31+.44*t),.73);
        if(['thunder','bigthunder','judgement'].includes(key)){
          film(ctx,'cyclone',phase(t*1.1),x,y-r*.87,r*.72,r*.75,.61,1.35);
        }
      }
      return true;
    }
    if(f.kind==='arrival'){
      const dx=f.tx-x,dy=f.ty-y,a=Math.atan2(dy,dx);
      const side=Math.sign(dx)||1;
      if(key==='impcall'){
        const rx=f.tx-side*7,ry=f.ty-10;
        const delay=.08+(f.order||0)*.16;
        const rise=clamp(t*1.52-delay);
        if(rise<=0)return true;
        film(ctx,'rift',.16+rise*.79,rx,ry,43,58,.93,a*.26);
        film(ctx,'curse',rise,rx,ry+4,34,44,.66,a);
        film(ctx,'embers',clamp(t*1.22-.19),f.tx,f.ty-1,49,36,.89,a);
        film(ctx,'dust',clamp(t*1.61-.61),f.tx,f.ty+4,27,13,.85);
      }else{
        film(ctx,'spirit',.12+t*.82,f.tx,f.ty-8,33,43,.76);
        film(ctx,'bone',t,f.tx,f.ty-7,28,34,.92);
        film(ctx,'stone',t,f.tx,f.ty-2,40,28,.79,a);
      }
      return true;
    }
    if(f.kind==='spellWarp'){
      const position=ease(t*1.65);
      element(ctx,11,x,f.fromY-17,38*(1-position),60,.9);
      element(ctx,11,x,y-17,36*position,64,.92*(1-t*t));
      film(ctx,'curse',t,x,f.fromY+(y-f.fromY)*position-12,35,46,.74);
      film(ctx,'portal',clamp((t-.12)*1.4),x,y-17,44,74,.98);
      return true;
    }
    if(f.kind==='spellHeal'){
      const travel=clamp(t*4.8);
      const ax=x-(1-travel)*21,ay=y-4-(1-travel)*55;
      film(ctx,'light',.27+travel*.20,ax,ay,15,42,1-travel*.68,-.37);
      if(arcana.naturalWidth)element(ctx,9,ax,ay,29,43,.97*(1-clamp(t*2.1-.33)),-.37,.84);
      else film(ctx,'arrow',travel,ax,ay,46,15,.98*(1-clamp(t*2.1-.33)),1.22);
      const receiver=f.receiver,tx=receiver?.x??x,ty=receiver?.y??y;
      const bloom=clamp(t*1.45-.20),side=(f.beat??0)-1;
      for(const wing of [-1,1]){
        const q=clamp(t*1.36),span=12+Math.sin(Math.PI*q)*16;
        ctx.save();ctx.translate(tx+wing*(6+7*q),ty-11-18*q);
        ctx.scale(wing,1);ctx.rotate(.49-.84*ease(q));
        ctx.globalAlpha*=Math.sin(Math.PI*q);
        if(arcana.naturalWidth)ctx.drawImage(arcana,261,356,86,124,0,-span*.74,span,span);
        ctx.restore();
      }
      film(ctx,'leaves',bloom,tx+side*3,ty-8,bloom*10+31,49,.99);
      film(ctx,'water',bloom,tx,ty+3,35,12,.76);
      film(ctx,'frostBlade',clamp(t*1.72-.28),tx+side*4,ty+1,29,17,.88,.28*side);
      film(ctx,'spirit',bloom,tx-side*2,ty-7,33,35,.88);
      return true;
    }
    if(f.kind==='ritualHold'){
      film(ctx,'spirit',phase(f.t*.82),x,y-9,r*1.24,r*.69,.89);
      film(ctx,'portal',phase(f.t*.87),x,y-12,r*.51,r*.70,.58);
      return true;
    }
    if(f.kind==='tideTrail'){
      const dx=x-f.fromX,dy=y-f.fromY,p=ease(t*1.55),a=Math.atan2(dy,dx);
      const nx=-Math.sin(a),ny=Math.cos(a);
      for(const side of [-1,1]){
        const bank=side*(f.r*.46+p*6);
        const q=clamp(t*1.31-(side+1)*.12);
        film(ctx,'water',q,f.fromX+dx*p+nx*bank,f.fromY+dy*p+ny*bank+5,
          Math.min(76,29+Math.hypot(dx,dy)*.56),17,.88,a+side*.12);
      }
      const after=clamp(t*1.48-.24);
      film(ctx,'bubble',after,x+nx*f.r*.48,y+ny*f.r*.48+3,23,18,.80);
      film(ctx,'water',after,x,y+4,37,14,.73,a);
      return true;
    }
    if(f.kind!=='strike'&&f.kind!=='lord')return false;
    switch(key){
      case 'fireball':
        const core=clamp(t*1.29), after=clamp(t*1.22-.14);
        film(ctx,'burst',core,x,y-4,r*1.79,r*1.04,.96,.18);
        film(ctx,'stone',core,x,y-2,r*2.68,r*1.36,.93,.18);
        film(ctx,'embers',after,x,y-r*.26,r*2.07,r*1.45,.87);
        film(ctx,'dust',after,x,y+6,r*2.04,r*.65,.52);
        break;
      case 'thunder':
        film(ctx,'thunder',t,x,y-r*.96,r*1.03,r*2.7,.97,.16);
        const surge=clamp(t*1.25-.10);
        film(ctx,'water',surge,x,y+3,r*2.22,r*1.13,1);
        film(ctx,'bubble',surge,x-r*.26*surge,y-4-r*.29*surge,r*.35,r*.39,.75*(1-surge));
        film(ctx,'water',clamp(surge*1.3-.3),x+r*.14,y-1,r*1.91,r*.83,.83);
        film(ctx,'ice',surge,x,y-5,r*1.64,r*1.02,.49);
        break;
      case 'bigthunder':
        const bolt=f.impacts?.reduce((a,b)=>!a||b.distance<a.distance?b:a,null)||f;
        film(ctx,'thunder',t,bolt.x,bolt.y-r*1.14,r*1.33,r*2.47,.88);

        spray(ctx,['curse','ice'],t,x,y,r*2.23,.12,.8);
        break;
      case 'judgement':
        for(let i=0;i<4;i++){
          const q=clamp(t*1.55-i*.15),a=i*tau/4+.5;
          const px=x+Math.cos(a)*r*.52,py=y+Math.sin(a)*r*.52;
          if(q>0&&q<.71){
            const decay=q/.71;
            film(ctx,'thunder',decay,px,py-r*1.28,r*(.84+q*.34),r*2.72,1-decay**3,(i%2-.5)*.12);
          }
          film(ctx,'light',q,px,py-r*.60,r*.66,r*1.40,.85);
          spray(ctx,['light','stone'],clamp(q*1.25-.14),px,py,r*.91,0,.93);
        }
        film(ctx,'petals',t,x,y-9,r*2.42,r*1.46,.81);
        break;
      case 'flamepillar':
        film(ctx,'flame',t,x,y-r*1.22,r*1.4,r*2.43,1);
        film(ctx,'flame',clamp(t*1.22-.13),x+r*.20,y-r*.98,r*1.0,r*2.1,.92,-.28);
        spray(ctx,['burst','stone'],t,x,y+4,r*2.1,.26,.87);
        break;
      case 'hellfire':
        for(let i=0;i<5;i++){
          const a=i*tau/5;
          const phase=clamp(t*1.6-i*.07);
          film(ctx,'flame',phase,x+Math.cos(a)*r*.67,y+Math.sin(a)*r*.60-r*.17,r*.62,r*.99,.86,Math.cos(a)*.19);
        }
        film(ctx,'embers',t,x,y-5,r*2.08,r*1.34,.83);
        film(ctx,'dust',clamp(t*1.3-.24),x,y+5,r*1.87,r*.55,.38);
        break;
      case 'poison':
        film(ctx,'poison',t,x,y+3,r*2.14,r*1.82,.83);
        for(const side of [-1,1]){
          const q=clamp(t*1.28-(side+1)*.13);
          film(ctx,'bubble',q,x+side*r*(.33+q*.30),y-r*.56*q,r*.32,r*.33,.69*pulse(q));
          film(ctx,'poison',q,x+side*r*.31,y-r*.10,r*1.14,r*.69,.49,side*.7);
        }
        break;
      case 'whirlwind':
        film(ctx,'dust',t,x,y+4,r*2.15,r*.94,.80);
        film(ctx,'cyclone',t,x+Math.sin(t*6)*r*.11,y-r*.43,r*1.54,r*2.55,.98,.08);
        film(ctx,'stone',t,x,y-r*.20,r*1.50,r*1.95,.77,-.43);
        film(ctx,'leaves',clamp(t*1.48-.28),x,y+4,r*1.99,r*.74,.78,.17);
        break;
      case 'gust': {
        const a=f.angle;
        for(let i=0;i<3;i++){
          const q=clamp(t*1.34-i*.12), reach=r*(-.43+ease(q)*.81);
          const lateral=(i-1)*r*.48;
          film(ctx,'frostBlade',q,x+Math.cos(a)*reach-Math.sin(a)*lateral,
            y+Math.sin(a)*reach+Math.cos(a)*lateral,r*1.39,r*1.53,.77*(1-t)**2,a+i*.22);
        }
        for(const e of f.recipients||[]){
          const facing=e.motionState?.facing??a;
          film(ctx,'frostBlade',t,e.x-Math.cos(facing)*e.r*.92,e.y-Math.sin(facing)*e.r*.92+4,
            e.r*2.64,e.r*1.34,.84,facing);
          film(ctx,'leaves',t,e.x-Math.cos(facing)*e.r*.54,e.y-Math.sin(facing)*e.r*.54+4,e.r*2.92,e.r*.92,.84,facing);
        }
        film(ctx,'leaves',t,x,y,r*2.08,r*1.27,.57,a);
        break;
      }
      case 'impcall':
        for(let i=0;i<3;i++){
          const q=clamp(t*1.48-i*.23),dx=(i-1)*r*.51;
          film(ctx,'rift',q,x+dx,y-18+i%2*12,r*.68,r*1.34,.92,(1-i)*.57);
          film(ctx,'dust',clamp(q*1.34-.22),x+dx,y+i%2*8,r*.71,r*.29,.74,dx*.03);
        }
        film(ctx,'embers',t,x,y-3,r*1.5,r*.99,.79);
        break;
      case 'bonerite':
        film(ctx,'spirit',t,x,y-5,r*1.74,r*1.20,.98);
        film(ctx,'stone',t,x,y+6,r*1.67,r*1.19,.81);
        film(ctx,'leaves',t,x,y-9,r*1.77,r*1.13,.67);
        break;
      case 'portal':
        film(ctx,'portal',t,x,y-r*.43,r*1.11,r*1.90,.97,.13);
        film(ctx,'curse',clamp(t*1.46-.18),x,y-r*.34,r*1.47,r*1.48,.79);
        film(ctx,'light',t,x,y+r*.12,r*.81,r*1.12,.65);
        break;
      case 'seal':
        film(ctx,'light',t,x,y-5,r*.81,r*.62,.78);
        break;
      case 'healarrow':
        film(ctx,'leaves',t,x,y-r*.14,r*1.75,r*1.04,.76);
        film(ctx,'spirit',t,x,y,r*1.42,r*.83,.71);
        break;
      case 'ward':
        film(ctx,'light',t,x,y-r*.19,r*1.02,r*1.32,.80);
        film(ctx,'petals',t,x,y-r*.14,r*1.87,r*1.17,.85);
        for(const {x:tx,y:ty,r:size} of f.recipients||[]){
          const q=clamp(t*1.24-.17);
          film(ctx,'bubble',q,tx,ty-size*.82,size*2.52,size*2.77,.80*(1-q*.27));
          film(ctx,'light',q,tx,ty-size*.76,size*1.65,size*2.4,.90);
          film(ctx,'petals',clamp(q*1.43-.16),tx-size*.28,ty-size*.38,size*2.38,size*1.97,.88);
          film(ctx,'frostBlade',q,tx+size*.44,ty-size*.15,size*2.61,size*1.90,.78,.8);
        }
        break;
      case 'guard':
        film(ctx,'spirit',t,x,y-r*.22,r*1.45,r*1.04,.74);
        for(const {x:tx,y:ty,r:size} of f.recipients||[]){
          film(ctx,'bubble',clamp(t*1.27),tx,ty-size*.88,size*3.82,size*3.92,1-t*.74);
          film(ctx,'leaves',t,tx,ty-size*.34,size*2.94,size*2.36,.82);
        }
        break;
      case 'inspire':
        for(let i=-1;i<=1;i++){
          film(ctx,'light',clamp(t*1.31-(i+1)*.11),x+i*r*.41,y-r*.27,r*.54,r*1.58,.95,i*.27);
        }
        film(ctx,'petals',t,x,y-r*.20,r*2.08,r*1.54,.81);
        for(const e of f.recipients||[]){
          const a=e.motionState?.facing??-Math.PI/2;
          const q=clamp(t*1.45-.17);
          const timeToFeet=ease(q*1.38);
          const seed=e.id%3-1;
          const pathX=x+(e.x-x)*timeToFeet-Math.sin(a)*seed*7*pulse(q);
          const pathY=y+(e.y-y)*timeToFeet-12*pulse(q);
          film(ctx,'petals',q,pathX,pathY,e.r*1.82,e.r*.91,.87,a);
          film(ctx,'light',q,e.x,e.y+3,e.r*1.34,e.r*1.11,.91,a+1.43);
        }
        break;
      case 'frost':
        film(ctx,'ice',t,x,y-r*.19,r*2.28,r*1.71,.90);
        film(ctx,'water',t,x,y,r*2.07,r*1.11,.76);
        for(const e of f.recipients||[]){
          film(ctx,'ice',clamp(t*1.35),e.x,e.y-e.r*.52,e.r*2.74,e.r*2.33,.87);
        }
        break;
      case 'tide':
        for(let i=0;i<2;i++){
          const q=clamp(t*1.48-i*.25);
          film(ctx,'water',q,x+Math.sin(q*3)*r*.16,y-r*.07,r*2.48,r*1.30,.87,i*.28);
        }
        film(ctx,'cyclone',t,x,y-r*.37,r*.88,r*1.58,.61,.52);
        break;
    }
    spellCrest(ctx,key,f,t);
    return true;
  }

  function paintZone(ctx,z,time){
    if(!ready())return false;
    const key=z.style?.key;
    if(!['poison','whirlwind','hellfire','sorcerer'].includes(key)&&!['dot','boost'].includes(z.type))return false;
    const age=Math.max(0,time-z.from), {x,y,r}=z;
    const enter=clamp(age/(key==='hellfire'?.30:.23)),leave=clamp((z.until-time)/(key==='poison'?.56:.42));
    const gain=(.045+.955*enter*enter*(3-2*enter))*leave*leave*(3-2*leave);
    if(key==='hellfire'){
      // The whole floor stays hot between eruptions. Asymmetric vents
      // ignite along a curling front rather than occupying fixed points.
      const bed=phase(age*.63);
      element(ctx,6,x,y,r*1.64,r*1.21,.43*gain,-age*.3);
      film(ctx,'embers',bed,x,y,r*2.14,r*1.57,.96*gain);
      film(ctx,'burst',.23+.37*bed,x,y,r*1.42,r*.82,.84*gain,.14);
    }
    if(key==='poison'){
      for(let j=0;j<9;j++){
        const a=tau*j/9,q=phase(age*.69+j*.36);
        const distance=r*(.73+.037*Math.sin(phase(age*.32)*tau+j));
        const ox=x+distance*Math.cos(a),oy=y+distance*Math.sin(a);
        element(ctx,3,ox,oy,r*.73,r*(.43+.28*Math.sin(Math.PI*q)),gain*.77,.12*Math.cos(a),.84);
      }
    }
    if(z.type==='boost'&&z.boostSource==='flagmaiden'){
      const turn=age*.62;
      film(ctx,'water',phase(age*.74),x,y+5,r*1.82,r*1.42,.72*gain,turn);
      film(ctx,'cyclone',phase(age*.89+.33),x,y+6,r*1.46,r*.83,.64*gain,-turn);
      for(let i=0;i<3;i++){
        const a=turn+i*tau/3, distance=r*(.56+.13*Math.sin(age*2+i));
        film(ctx,'leaves',phase(age*.92+i*.28),x+Math.cos(a)*distance,
          y+Math.sin(a)*distance+5,r*.54,r*.32,.83*gain,a+Math.PI/2);
      }
    }else if(z.type==='boost'){
      film(ctx,'petals',phase(age*.68),x,y-1,r*1.82,r*1.43,.80*gain);
      film(ctx,'light',phase(age*.80),x,y-r*.23,r*.92,r*1.25,.62*gain);
    }else if(key==='whirlwind'){
      element(ctx,7,x+Math.sin(age*7)*r*.11,y+6,r*1.22,r*1.71,.53*gain,.14*Math.sin(age*5),.91);
      film(ctx,'cyclone',phase(age*1.04),x+Math.sin(age*7)*r*.11,y-r*.37,r*1.33,r*2.30,.93*gain,.12);
      film(ctx,'dust',phase(age*.51),x,y+2,r*2.12,r*.94,.64*gain);
    }else{
      const fire=key==='hellfire'||key==='sorcerer', row=fire?'flame':'poison';
      if(key==='poison')element(ctx,3,x,y,r*1.79,r*(1.16+Math.sin(age*4)*.16),gain*.87,0,.73);
      if(!fire)film(ctx,row,phase(age*.50),x,y,r*2.06,r*1.82,.82*gain);
      for(let i=0;i<5;i++){
        const a=i*tau/5+.32,q=phase(age*(fire?1.55:.57)+i*.19);
        if(key==='hellfire'){
          const start=clamp((age-i*.096)*4.6);
          const lift=phase(age*(.89+.18*i)+.37*i);
          const span=r*(.13+.47*start+.09*Math.sin(i+age*3)),height=r*(.34+.43*Math.sin(lift*Math.PI)+.10*Math.sin(i*1.82));
          const roll=a+age*.47+q*.13;
          const flameX=x+Math.cos(roll)*span,flameY=y+Math.sin(roll)*span;
          element(ctx,13,flameX,flameY,r*.78,height,(.32+.5*Math.sin(Math.PI*lift))*gain*start,.38*Math.sin(i+age*2),.86);
          film(ctx,'flameJet',lift,flameX,flameY-height*.39,r*.60,height*.89,.78*gain*start,roll-1.2);
          film(ctx,'embers',q,flameX,flameY-height*.28,r*.72,height,.72*gain*start);
          continue;
        }
        if(key==='poison'){
          const distance=r*(.82+.10*q);
          const size=6+11*Math.sin(q*Math.PI);
          film(ctx,'bubble',q,x+Math.cos(a)*distance,y+Math.sin(a)*distance-8*q,size,size,gain);
        }
        film(ctx,row,q,x+Math.cos(a)*r*.51,y+Math.sin(a)*r*.51-7,
          r*.87,r*(fire?1.24:.72),.87*gain,a*.19);
      }
    }
    return true;
  }

  const contacts = {
    cleave:['steel','embers'],cross:['steel','embers'],nick:['claw','dust'],
    pierce:['dust','embers'],pin:['burst','embers'],split:['steel','embers'],
    spear:['steel','embers'],claw:['claw','stone'],hoof:['dust','stone'],furrow:['dust','stone'],
    fissure:['dust','stone'],rupture:['burst','stone'],crater:['burst','stone'],
    scatter:['dust','stone'],dust:['dust','stone'],splinter:['spirit','stone'],
    iceburst:['water','ice'],splash:['water','ice'],waterspout:['cyclone','water'],
    trident:['frostBlade','water'],rings:['water','ice'],chord:['water','leaves'],
    scorch:['flame','embers'],embers:['flame','embers'],flame:['flameJet','embers'],
    plume:['flame','petals'],glint:['light','petals'],spark:['thunder','embers'],
    fork:['thunder','ice'],bore:['thunder','stone'],pulse:['spirit','stone'],
    haloring:['steel','petals'],windwake:['frostBlade','leaves'],guard:['light','petals'],
    crest:['light','embers'],rose:['rift','petals'],bloom:['spirit','petals'],
    restore:['spirit','leaves'],notes:['light','leaves'],starlight:['light','ice'],
    echo:['curse','steel'],hex:['portal','curse'],skull:['spirit','stone'],
    seal:['portal','petals'],curse:['curse','leaves'],bind:['curse','steel'],
    jaws:['claw','embers'],bubbles:['poison','water'],
  };
  const swingStyles = {
    cut:'steel',double:'steel',sweep:'steel',jab:'claw',lance:'steel',pounce:'claw',
    slam:'dust',hop:'stone',snap:'water',chain:'curse',pulse:'spirit',pool:'poison',
  };
  const projectiles = {
    arrow:['arrow','steel'],javelin:['arrow','dust'],needle:['arrow','thunder'],
    lob:['shot','dust'],disc:['shot','steel'],feather:['arrow','flameJet'],
    fan:['flameJet','embers'],flame:['flameJet','embers'],ray:['thunder','light'],
    bolt:['thunder','ice'],ripple:['water','cyclone'],spiral:['curse','spirit'],
    orbit:['light','petals'],orb:['light','spirit'],chain:['steel','curse'],
    pool:['poison','spirit'],pulse:['spirit','petals'],
  };

  const curvedShots = {
    moonhunter:{body:'frostBlade',trail:'embers',arc:.21,height:43},
    cannon:{body:'shot',trail:'shrapnel',arc:.18,height:36},
    gunner:{body:'shot',trail:'flameJet',arc:.39,height:69},
    doomtower:{body:'meteor',trail:'embers',arc:.29,height:59},
    heavymech:{body:'meteor',trail:'dust',arc:.25,height:55},
  };

  const distinctShots={
    archer:['arrow','steel',36,10],watch:['shot','steel',19,11],spirit:['bubble','light',17,17],
    harpy:['frostBlade','leaves',31,12],siren:['water','bubble',27,16],
    redtower:['rift','shot',25,11],whiteunit:['light','shot',22,13],
    summoner:['portal','bone',27,15],chargemage:['light','curse',22,18],
    beauty:['petals','spirit',24,17],moonhunter:['frostBlade','ice',32,14],
    magtower:['ice','water',23,17],beamdrake:['thunder','light',27,13],
    soulchooser:['curse','light',23,16],nightwitch:['curse','leaves',25,17],arkprincess:['light','ice',26,17],
  };
  const missiles=new Set(['songmaid','beauty','necro','chained','scoutunit','chargemage','arkprincess','spirit','beamdrake']);
  const foregroundShot=key=>missiles.has(key)||Object.hasOwn(distinctShots,key)||window.BattleArchery?.has(key)||window.CombatAnimation?.hasSpear(key);

  function shotMotion(ctx,p,time){
    if(!ready())return false;
    const style=p.style;
    const travel=style?.travel||'arrow', key=style?.key;
    if(p.launch?.length&&(window.BattleArchery?.has(key)||window.CombatAnimation?.hasSpear(key))){
      const k=clamp(p.visualProgress??0);
      const distance=Math.hypot(p.tx-p.originX,p.ty-p.originY);
      const arc=key==='moonhunter'?Math.min(43,distance*.22):key==='archer'?Math.min(6,distance*.065):key==='ranger'?Math.min(31,distance*.20):
        key==='wargoddess'?Math.min(22,distance*.18):key==='spearimp'?Math.min(13,distance*.11):Math.min(5,distance*.052);
      const straight=Math.atan2(p.ty-p.originY,p.tx-p.originX), start=p.launch.heading;
      const leaving=1-ease(k/.32);
      const length=distance*k;
      const x=p.x+(Math.cos(start)-Math.cos(straight))*length*leaving;
      const y=p.y+(Math.sin(start)-Math.sin(straight))*length*leaving-arc*pulse(k);
      const tangent=Math.atan2(Math.sin(straight)-arc*Math.PI*Math.cos(Math.PI*k)/(distance||1),Math.cos(straight));
      const turn=Math.atan2(Math.sin(start-tangent),Math.cos(start-tangent));
      const heading=tangent+turn*leaving;
      if(window.CombatAnimation?.hasSpear(key)){
        if(window.CombatAnimation.paintThrownSpear(ctx,key,x,y,heading,p.launch.length))return true;
      }else{
        const forest=key==='ranger',king=key==='archer';
        const size=Math.min(33,Math.max(p.launch.length,forest?21:24));
        const shaft=p.launch.length+(size-p.launch.length)*ease(k/.23);
        if(forest||king){
          const dx=Math.cos(heading),dy=Math.sin(heading);
          const wake=shaft*(forest?1.13:.79);
          film(ctx,forest?'leaves':'frostBlade',.28+k*.43,x-dx*wake,y-dy*wake,
            forest?39:42,forest?21:11,.91*ease(k/.20),heading);
          if(forest&&k>.32){
            const scatter=12*pulse(k);
            film(ctx,'leaves',k,x-dx*wake*1.5+dy*scatter,y-dy*wake*1.5-dx*scatter,17,15,.8,heading-2*k);
          }
        }
        window.BattleArchery.arrow(ctx,x,y,heading,shaft,key,1.22);
      }
      if(key==='moonhunter'&&k>.3)film(ctx,'ice',.23+k*.52,x-11*Math.cos(tangent),y-11*Math.sin(tangent),22,9,.33,tangent);
      return true;
    }
    const curved=curvedShots[key];
    const [body,trail]=curved?[curved.body,curved.trail]:projectiles[travel]||projectiles.arrow;
    const angle=Math.atan2(p.ty-p.y,p.tx-p.x);
    const k=clamp(p.visualProgress??p.travelled/(p.travelled+Math.hypot(p.ty-p.y,p.tx-p.x)||1));
    const distance=Math.hypot(p.tx-p.originX,p.ty-p.originY)||1;
    const arc=curved?Math.min(curved.height,distance*curved.arc):
      travel==='javelin'?Math.min(key==='wargoddess'?24:13,distance*(key==='wargoddess'?.14:.08)):0;
    const sway=['ripple','spiral','orbit'].includes(travel)?Math.sin(time*17+k*8)*pulse(k)*6:0;
    const x=p.x-Math.sin(angle)*sway, y=p.y-arc*pulse(k)+Math.cos(angle)*sway;
    const spin=travel==='lob'?time*13:travel==='disc'?time*25:0;
    const fallAngle=Math.atan2(Math.sin(angle)-arc*Math.PI*Math.cos(Math.PI*k)/distance,Math.cos(angle));
    const beat=phase(time*2.7+k*.31);
    if(key==='selkie'){
      // Deep current: two opposed crests roll around the centre of travel.
      const spin=time*10+4*k;
      lightPool(ctx,p.x,p.y,29,23,'#00876a',.74);
      ctx.save();ctx.filter='hue-rotate(-46deg) saturate(1.5)';
      film(ctx,'frostBlade',.35,p.x,p.y,31,16,.93,angle);
      for(const s of [-1,1]){
        const roll=spin+(s<0?Math.PI:0);
        const px=p.x+Math.cos(roll)*8,py=p.y+Math.sin(roll)*6;
        film(ctx,'water',.17+phase(beat+s*.12)*.57,px,py,27,13,1,roll+1.58);
      }
      film(ctx,'ice',.2+k*.57,p.x,p.y,18,19,.96,spin);ctx.restore();
      return true;
    }
    if(key==='mermaid'){
      const lift=Math.min(24,distance*.21)*pulse(k);
      const dx=Math.cos(angle),dy=Math.sin(angle);
      ctx.save();ctx.shadowColor='#00325f';ctx.shadowBlur=3;
      for(let j=2;j>=0;j--){
        const span=Math.min(j*8,k*distance);
        const bounce=Math.sin(beat*tau+j*2.2)*j;
        film(ctx,'bubble',.24+beat*.42,p.x-dx*span-dy*bounce,p.y-dy*span+dx*bounce-lift+j*2,24-j*7,24-j*7,.99,angle);
      }
      ctx.restore();return true;
    }
    if(key==='nightqueen'){
      const lead=clamp(k*distance/36);
      for(const side of [-1,1]){
        const offset=Math.sin(k*9)*9*pulse(k)*side;
        film(ctx,'curse',.18+beat*.58,x-Math.cos(angle)*11*lead-Math.sin(angle)*offset,
          y-Math.sin(angle)*11*lead+Math.cos(angle)*offset,20,13,.94,angle+offset*.08);
      }
      lightPool(ctx,x,y,29,23,'#be40ef',.85);
      eye(ctx,x,y,7+3*pulse(k),.28+.68*pulse(k),k*tau);return true;
    }
    if(p.launch&&key==='shadow'){
      // Dark steel and a short crescent leave the palm before the disc spins.
      const roll=k*15;
      film(ctx,'curse',.23+k*.62,x,y,18,14,.79,roll);
      film(ctx,'steel',.45,x,y,19,10,1,roll+.5);
      film(ctx,'frostBlade',.39,x,y,14,5,.86,roll+2);
      return true;
    }
    if(p.launch&&missiles.has(key)){
      const dx=Math.cos(angle),dy=Math.sin(angle);
      const dab=(kind,t,back,across,w,h,alpha=1,roll=0)=>{
        const lag=Math.min(distance*k,back);
        film(ctx,kind,t,x-dx*lag-dy*across,y-dy*lag+dx*across,w,h,alpha,angle+roll);
      };
      switch(key){
        case 'necro':
          lightPool(ctx,x,y,27,27,'#3cffaa',.90);
          dab('poison',.22+.50*k,12,0,38,21,.85);
          dab('bone',.30+k*.43,0,0,22,20,1,k*2);
          break;
        case 'scoutunit':
          for(let j=2;j>=0;j--){
            if(k*distance<j*8)continue;
            lightPool(ctx,x-dx*j*8,y-dy*j*8,15,16,'#18ecff',.76);
            dab('frostBlade',.38+j*.12,j*8,0,16-j,8,1);
          }
          break;
        case 'beamdrake':{
          const run=Math.min(distance*k,120),charge=clamp((p.ramp??1)/8);
          dab('light',.29+.35*beat,run/2,0,19+charge*13,run+20,.94,Math.PI*.5);
          for(let j=0;j<run;j+=15){
            dab('thunder',.27+phase(beat+j*.11)*.4,j,0,20+charge*14,43,.99,Math.PI*.5);
            dab('frostBlade',.44,j,0,39,14+charge*7,1);
          }
          lightPool(ctx,x,y,22,22,'#5be8ff',1);
          break;
        }
        case 'arkprincess':
          for(const s of [-1,1]){
            const scatter=s*(5+2*Math.sin(beat*Math.PI*2))*pulse(k);
            dab('thunder',.24+beat*.52,13,scatter,21,44,.95,1.57+s*.18);
          }
          dab('light',.42,0,0,22,22);
          break;
        case 'chained':{
          const count=Math.min(19,Math.floor(distance*k/6));
          for(let j=count;j>=0;j--){
            const u=j/(count||1),sag=pulse(u)*(10-7*k);
            dab('steel',j%2?.29:.53,6*j,sag,13,j%2?8:13,1,j%2?-.30:.48);
          }
          dab('curse',.38,0,0,23,20,.98,k*2.4);
          break;
        }
        case 'spirit':
          lightPool(ctx,x,y,21,23,'#ffb52f',.95);
          dab('embers',.25+k*.58,8,0,24,17);
          dab('light',.39,0,0,15,17,1);
          break;
        case 'chargemage':
          lightPool(ctx,x,y,37,37,'#aa8bff',.97);
          dab('rift',.44,12,0,42,26,1);
          dab('thunder',.20+beat*.52,0,0,32,38,1,k*3);
          dab('light',.46,0,0,24,22);
          break;
        case 'songmaid':
          for(const s of [-1,1]){
            dab('water',.27+.48*k,10,s*Math.sin(k*8)*7,30,18,.94,s*.45);
            dab('bubble',.30+k*.52,19,s*pulse(k)*6,11,12,.9);
          }
          dab('water',.46,0,0,22,24,1);
          break;
        case 'beauty':
          lightPool(ctx,x,y,26,26,'#ff7ca2',.89);
          for(let j=0;j<3;j++)dab('petals',.28+.20*j,j*8,Math.sin(k*7-j)*6,26,22,1,k*5-j);
          dab('light',.48,0,0,13,12);
          break;
      }
      return true;
    }
    if(p.launch&&(key==='dragon'||key==='dragonking'||key==='firedrake')){
      // Every wisp starts on the mouth side of the travelling front. Never
      // let a full-length tail extend backwards over the caster at release.
      const royal=key==='dragonking',ground=key==='firedrake';
      const dx=Math.cos(angle),dy=Math.sin(angle);
      const travelled=distance*k;
      const heat=ground?16:royal?24:12;
      const close=clamp(distance/50);
      const front=4+ease(travelled/24)*heat*(.52+.48*close);
      const reach=Math.min(travelled,ground?40:royal?53:28);
      const gap=reach*.26;
      film(ctx,'flameJet',.20+beat*.55,x-dx*gap,y-dy*gap,reach*.86+front,front,.98,angle);
      if(reach>4){
        for(const side of [-1,1]){
          const lag=reach*(ground?.52:.72),spread=reach*(royal?.25:ground?.14:.09)*side*pulse(k);
          const px=x-dx*lag-dy*spread,py=y-dy*lag+dx*spread;
          film(ctx,royal?'flame':'embers',.22+phase(beat+.24*side)*.56,px,py,
            reach*.69,front*.85,.88,angle+side*.20);
        }
      }
      film(ctx,'flame',.24+.54*k,x,y,front*1.22,front,.96,angle);
      return true;
    }
    if(key==='paladin'&&paladinArt.complete&&paladinArt.naturalWidth){
      const bank=pulse(k),rake=Math.cos(k*Math.PI)*.16;
      film(ctx,'light',.24+k*.53,x-Math.cos(fallAngle)*8,y-Math.sin(fallAngle)*8-3,31,23,.73,fallAngle);
      ctx.save();
      ctx.globalAlpha*=.91;
      ctx.translate(x,y-4);
      ctx.rotate(fallAngle*.22+rake);
      ctx.transform(.68+bank*.32,0,rake*.41,1,0,0);
      ctx.shadowColor='#ffe4a5b8';ctx.shadowBlur=3;
      ctx.drawImage(shieldMemory,-10,-19,20,36);
      ctx.restore();
      return true;
    }
    if(hasTrack(key,'flight')){
      const shot={x,y},source={x:p.originX,y:p.originY},target={x:p.tx,y:p.ty};
      if(paintTracks(ctx,choreography(key).stages.flight,k,
        {source,socket:source,actor:source,shot,target,foot:target},fallAngle,p.ramp??0))return true;
    }
    const signature=distinctShots[key];
    if(signature&&key!=='spirit'&&key!=='soulchooser'&&key!=='nightwitch'){
      const [head,trace,width,height]=signature;
      const lead=key==='watch'||key==='redtower'?8:Math.min(15,distance*.19);
      const pulseOpacity=key==='spirit'?.88:.57;
      ctx.save();
      ctx.shadowColor='#11121ddb';ctx.shadowBlur=3;
      const anchorX=x-Math.cos(fallAngle)*lead,anchorY=y-Math.sin(fallAngle)*lead;
      film(ctx,trace,.21+k*.51,anchorX,anchorY,width*.88,height*1.20,pulseOpacity,fallAngle);
      film(ctx,head,.28+beat*.37,x,y,width,height,.96,fallAngle);
      ctx.restore();
    }
    if(key==='soulchooser'||key==='nightwitch'){
      const witch=key==='nightwitch',dx=Math.cos(angle),dy=Math.sin(angle);
      const shear=(witch?8:-11)*pulse(k),sx=x-dy*shear,sy=y+dx*shear;
      film(ctx,witch?'leaves':'rift',k,sx-dx*10,sy-dy*10,24,16,.78,angle);
      film(ctx,witch?'curse':'light',.23+k*.57,sx,sy,witch?22:26,witch?18:13,.96,angle+.22*(1-k));
      return true;
    }
    if(key==='siren'){
      const dx=Math.cos(angle),dy=Math.sin(angle),q=ease(k);
      const sweep=-7*pulse(k);
      film(ctx,'water',k,x-dx*8-dy*sweep,y-dy*8+dx*sweep+5,32+q*7,16,.88,angle);
      film(ctx,'bubble',.20+k*.61,x,y,14,15,.95,angle);
      return true;
    }
    if(key==='harpy'||key==='harpies'){
      const flock=key==='harpies',speed=flock?12:8;
      const roll=Math.sin(k*Math.PI*1.7)*(flock?.42:.83);
      const spread=pulse(k)*(flock?6:3);
      film(ctx,flock?'petals':'leaves',k,x-Math.cos(angle)*speed,y-Math.sin(angle)*speed,27,17,.76,angle-roll);
      film(ctx,'frostBlade',.23+k*.41,x-Math.sin(angle)*roll*4,y-4*roll,flock?33:36,flock?13:15,1,angle+roll);
      if(flock)film(ctx,'arrow',.31+k*.38,x-Math.sin(angle)*spread,y+Math.cos(angle)*spread,27,11,.85,angle-.15);
      return true;
    }
    if(key==='spirit'||key==='fairies'||key==='lovegoddess'){
      const pink=key==='lovegoddess',wings=key==='fairies';
      const flank=Math.sin(k*Math.PI)*(pink?13:wings?7:4);
      const ox=x-Math.sin(angle)*flank,oy=y+Math.cos(angle)*flank;
      const span=(pink?14:wings?9:8)*(1-k*.42);
      film(ctx,pink?'petals':wings?'leaves':'spirit',k,ox-Math.cos(angle)*span,oy-Math.sin(angle)*span,
        pink?27:wings?21:15,pink?20:wings?14:10,pink||wings?.82:.57,angle);
      film(ctx,wings?'leaves':pink?'light':'bubble',.33+k*.29,ox,oy,wings?19:16,wings?14:17,.98,angle);
      if(!pink&&!wings&&k<.6){
        const leave=clamp(1-k/.6);
        film(ctx,'light',.21+k*.67,p.originX+(ox-p.originX)*.37,p.originY+(oy-p.originY)*.37,
          8+leave*5,18,.92*leave,angle+Math.PI/2);
      }
      return true;
    }
    if(travel==='ray'&&key==='beamdrake'){
      const charge=clamp((p.ramp||0)/8);
      const reach=Math.min(83,distance*.60)*ease(k);
      const px=x-Math.cos(fallAngle)*reach*.45, py=y-Math.sin(fallAngle)*reach*.45;
      film(ctx,'light',.25+beat*.55,px,py,13+6*charge+6*pulse(k),23+reach,.91,fallAngle+Math.PI/2);
      film(ctx,'thunder',.24+beat*.67,x,y,23+12*charge,35+13*charge,.92,fallAngle+Math.PI/2);
      if(charge>.24){
        const spill=8+charge*7;
        film(ctx,'ice',k,x+Math.sin(fallAngle)*spill,y-Math.cos(fallAngle)*spill,21+10*charge,24,.62*charge,fallAngle);
      }
      return true;
    }
    const heavy=key==='heavymech'||key==='doomtower'||key==='gunner';
    const flame=travel==='flame'||travel==='fan'||travel==='feather';
    const length=flame?(key==='dragonking'?45:34):heavy?39:28;
    const width=body==='arrow'?(travel==='javelin'?58:travel==='needle'?33:51):body==='shot'?(heavy?39:29):length;
    const height=body==='arrow'?(travel==='javelin'?19:20):body==='thunder'?36:width;
    film(ctx,trail,beat,x-Math.cos(angle)*10,y-Math.sin(angle)*10,length,flame?28:18,.72,fallAngle);
    film(ctx,body,.25+beat*.51,x,y,width,height,1,body==='thunder'?fallAngle+Math.PI/2:fallAngle+spin);
    if(travel==='lob')film(ctx,'embers',.18+beat*.62,x-Math.cos(fallAngle)*9,y-Math.sin(fallAngle)*9,width*1.3,height*.68,heavy?.95:.63,fallAngle);
    if(key==='cannon'){
      for(const i of [-1,1]){
        const scatter=i*pulse(k)*12;
        const bx=x-Math.cos(angle)*9-Math.sin(angle)*scatter;
        const by=y-Math.sin(angle)*9+Math.cos(angle)*scatter;
        film(ctx,'shot',beat,bx,by,17,17,.92,angle+i*.4);
      }
    }
    if(key==='archer'){
      const lag=14*pulse(k);
      film(ctx,'steel',clamp(k*1.25),x-Math.cos(angle)*lag,y-Math.sin(angle)*lag,32,10,.54,angle);
    }

    if(key==='ranger'){
      film(ctx,'arrow',beat,x-Math.cos(angle)*12-Math.sin(angle)*6,y-Math.sin(angle)*12+Math.cos(angle)*6,width*.87,height*.92,.88,fallAngle-.14);
    }
    if(travel==='fan'||travel==='flame'){
      for(const sign of [-1,1]){
        const spread=pulse(k)*sign*(key==='dragonking'?13:7);
        const fan=phase(beat+.22*sign);
        film(ctx,body,.24+fan*.53,x-Math.cos(angle)*12-Math.sin(angle)*spread,
          y-Math.sin(angle)*12+Math.cos(angle)*spread,length*.85,16,.88,fallAngle+sign*.21);
      }
    }
    return true;
  }

  function paintCue(ctx,e,cue,source){
    if(!ready())return false;
    const {style,angle,progress}=cue;
    if(e.key==='chargemage'||e.key==='arkprincess'||e.key==='necro'){
      const charge=ease(progress**2),size=(e.key==='chargemage'?42:27)*charge;
      const tint=e.key==='chargemage'?'#a58aff':e.key==='necro'?'#37ffba':'#51caff';
      lightPool(ctx,source.x,source.y,size*1.6,size*1.6,tint,charge);
      for(let j=0;j<3;j++){
        const a=j*2.094+progress*4,rad=(1-charge)*22;
        film(ctx,e.key==='necro'?'poison':'thunder',.22+progress*.48,
          source.x+Math.cos(a)*rad,source.y+Math.sin(a)*rad,12,18,.94*progress,a+1.57);
      }
      film(ctx,'light',.26+charge*.18,source.x,source.y,size,size,charge);
      return true;
    }
    const travel=style.travel;
    if(!e.proj){
      const k=clamp((progress-.46)*1.8);
      if(e.key==='harpies'||e.key==='dragonrider'||e.key==='redmech'){
        const material=e.key==='harpies'?'frostBlade':e.key==='dragonrider'?'embers':'steel';
        if(k>0)film(ctx,material,.20+k*.34,source.x,source.y,16+k*6,12,.74*k,angle);
        return true;
      }
      if(k>0&&['cut','double','lance','jab','sweep'].includes(travel)){
        const texture=travel==='lance'||travel==='jab'?'embers':'steel';
        film(ctx,texture,.14+k*.45,source.x,source.y,travel==='double'?29:22,14,.68*k,angle);
      }
      return true;
    }
    if(travel==='arrow'||travel==='javelin'){
      if(progress>.32){
        const draw=clamp((progress-.32)*1.5);
        const length=travel==='javelin'?50:31;
        film(ctx,'arrow',draw,source.x-Math.cos(angle)*11*(1-draw),
          source.y-Math.sin(angle)*11*(1-draw),length,12,.93*draw,angle);
      }
      return true;
    }
    const material=travel==='fan'||travel==='flame'?'flame':travel==='lob'?'dust':
      travel==='ripple'?'water':travel==='ray'||travel==='bolt'?'thunder':'light';
    const k=clamp(progress);
    film(ctx,material,.23+k*.33,source.x,source.y,10+k*15,12+k*15,.52*k,angle+Math.PI/2);
    return true;
  }

  // The contact and after-motion are authored independently for each move.
  // Material, loose fragments, movement, reach, and delay before the second beat.
  const contactMotion={
    knight:['steel','shrapnel','through',1.07,.13],
    archer:['steel','shrapnel','pin',.85,.18],
    goblin:['claw','dust','pin',.71,.11],
    skeletons:['frostBlade','bone','pin',.65,.15],
    valkyrie:['steel','petals','sweep',1.13,.27],
    rider:['dust','shrapnel','through',1.09,.10],
    kraken:['water','bubble','surge',1.17,.28],
    watch:['light','shrapnel','pin',.65,.14],
    skel1:['frostBlade','bone','through',.61,.16],
    spirit:['light','leaves','bloom',.70,.32],
    demon:['claw','embers','repeat',.87,.23],
    demonform:['rift','shrapnel','through',1.11,.25],
    rideronfoot:['steel','dust','through',1.04,.19],
    spearimp:['arrow','shrapnel','pin',1.03,.23],
    wolves:['claw','dust','repeat',.87,.30],
    skel3:['steel','bone','sweep',.75,.24],
    harpy:['frostBlade','leaves','through',.86,.25],
    harpies:['frostBlade','petals','repeat',1.00,.19],
    ranger:['arrow','leaves','repeat',.80,.16],
    skeltower:['bone','spirit','rise',.97,.21],
    mandrake:['cyclone','leaves','bloom',1.04,.33],
    mandratower:['dust','leaves','rise',1.10,.32],
    speartower:['arrow','dust','rise',1.02,.14],
    wolftower:['claw','dust','surge',1.21,.28],
    mermtower:['water','bubble','rise',1.12,.27],
    fairies:['light','leaves','repeat',.78,.23],
    hextower:['portal','ice','collapse',.96,.21],
    brute:['dust','stone','crush',1.12,.21],
    trident:['frostBlade','water','repeat',.91,.16],
    nightwitch:['curse','leaves','through',1.05,.23],
    magtower:['thunder','water','surge',1.08,.19],
    wargoddess:['light','shrapnel','pin',1.05,.24],
    wartower:['light','petals','rise',1.18,.32],
    centaur:['dust','stone','repeat',1.08,.24],
    necro:['spirit','bone','collapse',.98,.30],
    siren:['water','petals','surge',1.11,.27],
    shadow:['shot','frostBlade','collapse',.95,.20],
    ninjamaster:['curse','steel','repeat',.98,.29],
    doomtower:['curse','stone','crush',1.28,.23],
    ironwall:['steel','shrapnel','crush',1.19,.20],
    twinblade:['steel','claw','repeat',1.10,.30],
    shieldrider:['light','shrapnel','pin',.96,.31],
    firedrake:['flameJet','embers','surge',1.17,.28],
    crimsonqueen:['rift','petals','collapse',1.16,.24],
    deathmage:['curse','bone','repeat',1.01,.34],
    interceptor:['steel','dust','through',.94,.35],
    sleeper:['frostBlade','stone','sweep',1.12,.31],
    blesstower:['light','petals','rise',1.05,.38],
    spiritgirl:['light','ice','bloom',1.21,.23],
    paladin:['steel','petals','sweep',1.09,.35],
    pigpal:['dust','stone','surge',.95,.21],
    sorcerer:['flameJet','embers','surge',.93,.32],
    moonhunter:['frostBlade','ice','sweep',1.08,.27],
    beamdrake:['light','stone','pin',.99,.22],
    lovegoddess:['light','petals','bloom',1.15,.32],
    priestess:['light','leaves','rise',1.03,.29],
    skyvalk:['frostBlade','shrapnel','sweep',1.12,.14],
    oneeye:['dust','stone','crush',1.09,.29],
    chained:['steel','curse','collapse',1.06,.25],
    gunner:['burst','stone','crush',1.13,.27],
    summoner:['portal','bone','collapse',1.03,.30],
    miasma:['poison','bubble','bloom',1.02,.29],
    flagmaiden:['frostBlade','leaves','through',1.09,.24],
    bride:['rift','petals','crush',1.15,.31],
    underking:['burst','shrapnel','crush',1.25,.31],
    earthgiant:['dust','stone','surge',1.18,.30],
    beauty:['spirit','petals','bloom',1.05,.23],
    nightqueen:['curse','rift','collapse',.96,.27],
    tigers:['claw','shrapnel','repeat',.99,.24],
    whiteunit:['light','shrapnel','pin',.92,.16],
    scoutunit:['thunder','light','repeat',.68,.11],
    blackunit:['steel','shrapnel','through',1.10,.12],
    dragonrider:['flameJet','embers','crush',1.17,.26],
    songmaid:['water','leaves','surge',.88,.35],
    snowhealer:['spirit','ice','rise',.98,.31],
    soulchooser:['curse','light','pin',1.15,.25],
    harvestblade:['steel','petals','sweep',1.16,.37],
    crimsonblade:['flameJet','embers','through',1.02,.20],
    commander:['light','petals','through',1.12,.32],
    heavymech:['meteor','shrapnel','crush',1.14,.21],
    whitemech:['frostBlade','dust','through',1.15,.18],
    redmech:['claw','curse','collapse',1.14,.28],
    demonblade:['rift','embers','through',1.11,.25],
    arkprincess:['light','ice','collapse',1.13,.23],
    chargemage:['light','spirit','pin',1.07,.26],
    redtower:['rift','shrapnel','repeat',.65,.12],
  };

  function keyedContact(ctx,key,f,t,a,scale){
    const move=contactMotion[key];
    if(!move)return false;
    const [body,debris,shape,reach,lag]=move;
    const {x,y}=f,dx=Math.cos(a),dy=Math.sin(a);
    const r=scale*reach,q=ease(t),late=clamp((t-lag)*1.61);
    const grain=()=>{
      film(ctx,debris,late,x+dx*r*late*.18,y+dy*r*late*.18-2,r*1.10,r*.68,.94,a);
    };
    switch(shape){
      case 'pin':
        film(ctx,body,t,x-dx*r*.14*(1-q),y-dy*r*.14*(1-q),r*(.55+q*.51),r*.54,.98,a);
        grain();
        break;
      case 'through':
      case 'surge':
        film(ctx,body,t,x+dx*r*(q-.26)*.41,y+dy*r*(q-.26)*.41,r*(.78+q*.35),r*.68,.96,a);
        grain();
        break;
      case 'repeat':
        for(const sign of [-1,1]){
          const k=sign<0?clamp(t*1.44):late;
          film(ctx,body,k,x-sign*dy*r*.22,y+sign*dx*r*.22-3,r*.94,r*.70,.98,a+sign*.55);
        }
        grain();
        break;
      case 'sweep':
        film(ctx,body,t,x,y-r*.13,r*1.14,r*(.65+q*.24),.97,a+(q-.5)*1.37);
        grain();
        break;
      case 'crush':
        film(ctx,body,t,x,y-r*.14*(1-q),r,r*.76,.96,a);
        film(ctx,debris,late,x+dx*r*.18,y+dy*r*.18+3,r*(.70+late*.66),r*.62,.96,a+.12);
        break;
      case 'rise':
        film(ctx,body,t,x,y-5-r*q*.27,r*.83,r*(.72+q*.42),.95);
        film(ctx,debris,late,x,y-r*late*.23,r*1.03,r*.92,.89,a);
        break;
      case 'collapse':
        film(ctx,body,t,x,y-r*.18,r*(1.22-q*.53),r*(.88-q*.27),.97,a);
        grain();
        break;
      case 'bloom':
        film(ctx,body,t,x,y-r*.10,r*(.58+q*.69),r*(.5+q*.43),.91,a);
        grain();
        break;
    }
    return true;
  }

  function emphasizedImpact(ctx,key,f,t,a,scale){
    const {x,y}=f, dx=Math.cos(a),dy=Math.sin(a);
    if(key==='cannon'){
      // Three separate contacts with low scattered grit so each pellet lands visibly.
      for(const offset of [-1,0,1]){
        const progress=clamp(t*1.27-Math.abs(offset)*.14);
        const sx=x-dy*offset*scale*.26,sy=y+dx*offset*scale*.26;
        film(ctx,'burst',progress,sx,sy,scale*.60,scale*.53,.84);
        film(ctx,'shrapnel',progress,sx,sy,scale*.83,scale*.59,.95,a+offset*.4);
      }
      return true;
    }
    if(key==='golem'){
      const rise=clamp(t*1.46-.10);
      film(ctx,'stone',rise,x+dx*8*rise,y+dy*8*rise,scale*1.1,scale*.80,.96,a);
      film(ctx,'dust',rise,x+dx*12*rise,y+dy*12*rise,scale*1.0,scale*.46,.73,a);
      return true;
    }
    if(key==='selkie'){
      const surge=ease(t);
      for(const sign of [-1,1]){
        const swirl=sign*(.25+surge)*Math.PI;
        film(ctx,'water',t,x+Math.cos(swirl)*scale*.44*surge,y+Math.sin(swirl)*scale*.27*surge,scale*1.04,scale*.54,.95,swirl);
      }
      film(ctx,'ice',t,x+dx*9*surge,y+dy*9*surge,scale*.67,scale*1.23,.78,a);
      return true;
    }
    if(key==='mermaid'){
      for(let n=0;n<3;n++){
        const q=clamp(t*1.45-n*.19);
        film(ctx,'bubble',q,x+Math.cos(n*2.1)*q*19,y-q*(12+n*6)+18*q*q,scale*.64,scale*.67,.94*(1-q));
      }
      film(ctx,'water',t,x,y,scale*.91,scale*.61,.82,a);
      film(ctx,'bubble',t,x+dx*scale*.18*t,y+dy*scale*.18*t-5,scale*.33,scale*.38,.91*(1-t));
      film(ctx,'ice',t,x,y,scale*.99,scale*.72,.52,a);
      return true;
    }
    return false;
  }

  const embedded = {
    archer:['arrow','shrapnel',38,16],
    ranger:['arrow','leaves',38,14],
    spearimp:['arrow','dust',49,17],
    wargoddess:['arrow','petals',51,18],
    watch:['light','shrapnel',17,22],
    redtower:['rift','shrapnel',19,21],
    scoutunit:['thunder','light',17,19],
    whiteunit:['light','ice',24,22],
    mermaid:['bubble','water',23,21],
    selkie:['water','bubble',27,22],
    siren:['water','petals',29,21],
    moonhunter:['frostBlade','ice',37,26],
    spirit:['light','leaves',19,23],
    harpy:['frostBlade','leaves',28,17],
    harpies:['frostBlade','petals',25,18],
    fairies:['leaves','light',22,20],
    hextower:['portal','ice',27,27],
    magtower:['thunder','water',24,28],nightwitch:['curse','leaves',23,21],
    crimsonqueen:['rift','petals',23,24],
    shadow:['frostBlade','curse',26,24],
    beamdrake:['thunder','ice',24,25],
    lovegoddess:['petals','light',26,22],
    summoner:['portal','bone',24,25],
    beauty:['petals','spirit',21,28],
    soulchooser:['curse','light',24,24],
    arkprincess:['light','ice',23,24],
    chargemage:['light','spirit',24,27],
  };
  const keepsImpact=key=>Object.hasOwn(embedded,key);

  // Contact curves follow the weapon socket and the actual recipient. The last two fields
  // control the sideways bend and the delay of a second beat during the follow-through.
  const accents={
    knight:['steel','shrapnel','sweep',7,.14],
    goblin:['claw','embers','point',-3,.12],
    golem:['stone','dust','down',5,.18],
    skeletons:['frostBlade','bone','point',3,.11],
    valkyrie:['steel','shrapnel','sweep',16,.22],
    rider:['steel','dust','point',-2,.19],
    skel1:['frostBlade','bone','point',3,.17],
    demon:['claw','embers','pair',7,.30],
    rideronfoot:['steel','shrapnel','sweep',8,.17],
    wolves:['claw','dust','pair',11,.26],
    skel3:['steel','bone','sweep',-8,.19],
    mandrake:['leaves','cyclone','out',6,.24],
    brute:['stone','dust','down',-6,.21],
    centaur:['dust','shrapnel','down',7,.20],
    ninjamaster:['frostBlade','curse','pair',-13,.31],
    ironwall:['steel','shrapnel','down',1,.18],
    twinblade:['steel','claw','pair',14,.32],
    shieldrider:['light','shrapnel','point',1,.27],
    deathmage:['curse','spirit','point',10,.25],
    interceptor:['frostBlade','dust','point',-4,.24],
    redmech:['claw','curse','point',0,.23],
    dragonrider:['flameJet','embers','point',2,.19],
    sleeper:['frostBlade','shrapnel','sweep',11,.21],
    paladin:['steel','petals','point',-4,.32],
    pigpal:['dust','stone','out',1,.13],
    skyvalk:['frostBlade','shrapnel','sweep',-14,.21],
    oneeye:['stone','dust','down',6,.28],
    chained:['steel','curse','point',-5,.31],
    flagmaiden:['frostBlade','leaves','point',8,.26],
    bride:['petals','ice','down',9,.29],
    earthgiant:['stone','shrapnel','down',8,.26],
    tigers:['claw','shrapnel','pair',15,.30],
    blackunit:['steel','shrapnel','point',-2,.14],
    crimsonblade:['flameJet','embers','sweep',6,.17],
    commander:['light','petals','point',5,.30],
    whitemech:['frostBlade','dust','point',1,.18],
    demonblade:['rift','embers','sweep',-11,.21],
  };

  const hasAccent=key=>Object.hasOwn(accents,key);
  const contactProfiles={
    goblin:{width:.88,height:.68,lag:.11},skeletons:{width:.75,height:.8,lag:.10},
    skel1:{width:.78,height:.86,lag:.10},skel3:{width:.81,height:.69,lag:.16},
    rider:{width:1.13,height:.61,lag:.17},rideronfoot:{width:.87,height:.66,lag:.18},
    wolves:{width:.87,height:.77,lag:.12},demon:{width:1.04,height:.83,lag:.24},tigers:{width:.87,height:.64,lag:.27},
    paladin:{width:.91,height:.70,lag:.17},twinblade:{width:.97,height:.78,lag:.25},
    interceptor:{width:.91,height:.65,lag:.20},brute:{width:1.04,height:.74,lag:.17},
  };

  // Materials and orientation at the real target's exposed edge.
  const exposedContact={
    knight:['steel','shrapnel',20,11,6,.16],rider:['arrow','stone',27,12,8,-.16],
    shieldrider:['steel','dust',24,11,9,.11],ironwall:['steel','shrapnel',25,15,7,.36],
    golem:['stone','dust',26,14,8,0],valkyrie:['steel','shrapnel',25,15,7,.48],
    skel1:['bone','dust',20,13,5,-.24],wolves:['claw','dust',22,14,7,.29],
    brute:['dust','stone',26,12,8,-.10],twinblade:['claw','steel',25,13,7,-.40],
    interceptor:['ice','shrapnel',22,12,8,.16],pigpal:['dust','stone',26,14,8,0],
    paladin:['steel','light',25,13,7,.48],flagmaiden:['frostBlade','leaves',32,13,9,-.18],
    sleeper:['frostBlade','shrapnel',27,13,8,-.37],demonblade:['rift','embers',27,13,8,-.27],
    skyvalk:['ice','light',25,18,9,.29],earthgiant:['stone','dust',29,16,10,.42],
    ninjamaster:['frostBlade','curse',23,14,6,-.35],crimsonblade:['embers','steel',24,13,7,.29],
  };

  function drawContactBeat(ctx,f,t,key){
    const accent=accents[key];
    if(!accent||!f.socket||!f.impact)return false;
    const [blade,debris,stroke,bend,delay]=accent;
    const start=f.socket,end=f.impact;
    const dx=end.x-start.x,dy=end.y-start.y,distance=Math.hypot(dx,dy)||1;
    const a=Math.atan2(dy,dx),nx=-dy/distance,ny=dx/distance;
    const recoil=ease(t);
    const keyframe=stroke==='point'?.94-recoil*.67:.42+recoil*.60;
    const curve=Math.sin(Math.PI*clamp(keyframe))*bend;
    const x=start.x+dx*keyframe+nx*curve;
    const y=start.y+dy*keyframe+ny*curve-(stroke==='down'?10*(1-recoil):0);
    const variation=(f.form??1)-1;
    const lean=stroke==='sweep'?(keyframe-.4)*1.4:stroke==='down'?-.47:stroke==='point'?variation*.13:0;
    const reach=clamp(distance+15,24,54);
    const depth=stroke==='point'?14:stroke==='down'?22:26;
    if(key==='skeletons'||key==='demon'||key==='tigers'){
      const directionX=dx/distance,directionY=dy/distance;
      const short=Boolean(f.condensed);
      const span=short?.68:1;
      if(key==='skeletons'){
        const thrust=1-ease(clamp((t-.12)*1.55))*.68;
        film(ctx,'steel',.21+t*.69,start.x+dx*thrust,start.y+dy*thrust-variation*3,
          34*span,12*span,1,a+.08*variation);
        film(ctx,'bone',clamp(t*1.22),end.x-directionX*recoil*5,end.y+directionY*recoil*2,
          23*span,15*span,.95,a);
        film(ctx,'steel',clamp((t-.22)*1.31),start.x+dx*thrust,start.y+dy*thrust+3,
          23*span,10*span,.83*(1-recoil*.4),a);
      }else if(key==='demon'){
        const cut=clamp(t/.47), wide=ease(cut),rise=clamp((t-.26)*1.47);
        if(cut<1)film(ctx,'claw',.15+cut*.78,start.x+dx*wide,start.y+dy*wide+4,
          39*span,21*span,1-cut*.30,a-.20);
        if(rise>0){
          film(ctx,'flameJet',.18+rise*.72,end.x+nx*8*(1-rise),end.y-21*(1-ease(rise)),
            25*span,33*span,1-rise*.40,a+.94);
          film(ctx,'embers',clamp((rise-.11)*1.24),end.x,end.y+2,33*span,19*span,.93,a);
        }
      }else{
        const sweep=ease(t),side=(f.form??0)%2===0?-1:1;
        const shoulder=side*(6+sweep*7)*(1-t);
        film(ctx,'steel',.21+t*.74,start.x+dx*sweep+nx*shoulder,
          start.y+dy*sweep+ny*shoulder-(side>0?9:0)*(1-t),37*span,20*span,1,a+side*.48);
        const reverse=clamp((t-.28)*1.65);
        if(reverse>0){
          const q=ease(reverse);
          film(ctx,'steel',.18+reverse*.70,end.x-nx*side*11*q,end.y+6-ny*side*11*q,
            31*span,15*span,.87*(1-reverse*.42),a-side*.51);
        }
        film(ctx,'shrapnel',clamp((t-.13)*1.36),end.x+directionX*recoil*7,
          end.y+directionY*recoil*7+side*4,26*span,16*span,.91,a+side*.21);
      }
      return true;
    }
    const contact=exposedContact[key];
    if(contact&&f.targetFoot){
      const [head,fragment,w,h,inset,tilt]=contact;
      const k=clamp((t-.07)*1.34), ride=ease(k);
      const tx=end.x-Math.cos(a)*inset*(1-ride),ty=end.y-Math.sin(a)*inset*(1-ride);
      ctx.save();
      ctx.shadowColor='#130c18bf';ctx.shadowBlur=2.4;
      const contraction=1-ride*.30;
      film(ctx,head,.19+k*.69,tx,ty,w*contraction,h,.94*(1-ride*.44),a+tilt);
      ctx.restore();
      film(ctx,fragment,clamp((k-.10)*1.30),f.targetFoot.x+nx*6*ride,f.targetFoot.y+3,
        w*.94,h*.71,.84,a+tilt);
    }
    const profile=contactProfiles[key];
    film(ctx,blade,.16+t*.83,x,y,reach*(profile?.width??1),depth*(profile?.height??1),1,a+lean);
    if(profile){
      const bite=clamp((t-profile.lag)*1.48);
      ctx.save();
      ctx.shadowColor='#080d16ea';ctx.shadowBlur=3;
      const small=key==='goblin'||key.startsWith('skel');
      film(ctx,small?'bone':key==='tigers'||key==='wolves'?'claw':debris,.19+bite*.65,
        end.x+nx*bend*.20*(1-bite),end.y+(small?-2:3),small?20:27,small?15:19,.94*(1-bite*.56),a+.22);
      ctx.restore();
    }
    const struck=clamp(t*1.14);
    const late=clamp((t-delay)*1.54);
    if(t<.62){
      film(ctx,'dust',.36+struck*.46,end.x,end.y+2,25,16,.58*(1-struck),a);
    }
    film(ctx,debris,struck,end.x,end.y-1,Math.min(36,reach),depth*.96,1,a);
    if(['ironwall','flagmaiden','sleeper'].includes(key)){
      const q=ease(t*1.48),head=key==='ironwall'?'steel':key==='flagmaiden'?'leaves':'shrapnel';
      const offset=key==='flagmaiden'?6:2;
      film(ctx,head,.15+t*.76,end.x+Math.cos(a)*offset*q,end.y+5,32,13,.88,a);
    }
    if(['earthgiant','brute','whitemech'].includes(key)){
      const weight=ease(t*1.41);
      const metal=key==='whitemech';
      film(ctx,metal?'frostBlade':key==='earthgiant'?'stone':'dust',.19+t*.74,
        end.x+Math.cos(a)*weight*(key==='earthgiant'?11:6),end.y+5,
        metal?27:34,metal?15:13,.96,a);
    }
    if(stroke==='pair'&&t>delay){
      const high=t>=delay&&(key==='demon'||key==='tigers');
      if(high){
        const drop=ease(late),fall=(1-drop)*(key==='demon'?17:10);
        film(ctx,key==='demon'?'flameJet':'claw',.16+late*.79,
          end.x+nx*(4+variation*5),end.y-fall-4,key==='demon'?26:22,29,.96,a+1.15);
      }
      film(ctx,debris,late,end.x+nx*bend*.43,end.y+ny*bend*.43-(high?10:3),32,21,.97,a+.68);
      film(ctx,blade,late,end.x-nx*bend*.51,end.y-ny*bend*.51-(high?7:0),29,18,.91,a-.5);
    }else if(stroke==='point'&&(key==='skeletons'||key==='skel1')){
      const retract=ease(clamp((t-.26)*1.40));
      film(ctx,'bone',clamp(t*1.28),end.x-dx*retract*.38,end.y-dy*retract*.38-variation*4,
        18,13,.99*(1-retract*.77),a+.10*variation);
    }else if(stroke==='down'||stroke==='out'){
      film(ctx,debris,late,end.x+Math.cos(a)*6*late,end.y+Math.sin(a)*6*late+4,34,14,.72,a);
    }
    return true;
  }

  // Paired release and contact materials are reused along the real projectile path.
  const sourceCues={
    archer:['arrow','shrapnel',32,15,.28],watch:['light','shrapnel',21,24,.16],
    spirit:['light','leaves',23,27,.22],harpy:['frostBlade','leaves',24,19,.18],
    harpies:['frostBlade','petals',32,22,.23],ranger:['arrow','leaves',30,15,.21],
    fairies:['leaves','light',25,17,.18],hextower:['portal','ice',27,30,.24],
    magtower:['thunder','water',28,26,.20],wargoddess:['arrow','petals',41,17,.19],
    wartower:['petals','light',30,24,.27],necro:['spirit','bone',26,25,.26],
    siren:['water','petals',28,22,.25],shadow:['frostBlade','curse',28,18,.25],
    crimsonqueen:['rift','petals',26,27,.23],sorcerer:['flameJet','embers',30,22,.22],
    moonhunter:['frostBlade','ice',37,25,.29],beamdrake:['light','thunder',27,28,.18],
    lovegoddess:['light','petals',26,29,.25],gunner:['flameJet','shrapnel',36,25,.19],
    summoner:['portal','bone',29,27,.29],beauty:['petals','spirit',25,25,.23],
    whiteunit:['light','ice',23,25,.22],songmaid:['water','leaves',28,23,.24],
    snowhealer:['ice','spirit',27,24,.25],soulchooser:['curse','light',29,30,.23],
    heavymech:['meteor','shrapnel',28,24,.22],arkprincess:['light','ice',24,28,.21],
    chargemage:['light','spirit',25,27,.26],redtower:['rift','shrapnel',25,21,.18],
  };

  function paintFx(ctx,f,t){
    if(!ready())return false;
    const {x,y,r,style}=f;
    const key=f.lord||style?.key, a=f.angle??style?.angle??0;
    ctx.save();
    ctx.globalAlpha/=Math.max(.18,1-.67*t);
    if(key==='flamepillar'&&f.kind==='strike'){ctx.beginPath();ctx.rect(x-260,y-440,520,444);ctx.clip()}
    // Blend from the anticipation into a short, readable impact, and
    // let the residue die away before the actor or the zone takes over.
    if(f.kind==='strike'||f.kind==='arrival'||f.kind==='spellWarp'||f.kind==='projectileContact'){
      const entry={judgement:.110,bigthunder:.082,fireball:.087,poison:.18,whirlwind:.17,
        hellfire:.14,gust:.151,ward:.154,portal:.122,wartower:.164,blesstower:.172,impcall:.15,
        skeltower:.139,mandratower:.157,mermtower:.168,speartower:.12,wolftower:.15,bonerite:.112,
        mandrake:.095,watch:.042}[key];
      if(entry){
        const flash=key==='judgement'||key==='bigthunder'||key==='fireball';
        const p=clamp(f.t/entry),q=clamp((1-t)/(flash?.39:.31));
        const start=flash?.29:key==='watch'?.63:.064;
        ctx.globalAlpha*=(start+(1-start)*p*p*(3-2*p))*q*q*(3-2*q);
        if(flash&&f.kind==='strike'){
          const u=clamp(f.t/.28),lightning=key!=='fireball';
          film(ctx,lightning?'thunder':'embers',.21+.73*u,x,y-(1-u)*13,
            27+u*39,lightning?78:43,(1-u)*.87,.1);
        }
        if(key==='watch')ctx.globalAlpha*=clamp(1.1-t*1.53);
      }
    }
    RoyalArena.spell(ctx,f,t,film);
    let handled=true;
    if(f.linked){
      // The connected shot/contact carries the effect once.
    }else if(paintBattleSupport(ctx,f,key,t)){
      // Support cues follow the affected actors and the actual damage event.
    }else if(renderCardEvent(ctx,f,key,t)&&f.kind!=='lichContact'){
      // Keep the individually tracked party particles and draw the moving
      // spell source just once in world space.
      if(f.kind==='strike'&&(key==='ward'||key==='gust'))spellCrest(ctx,key,f,t);
    }else if(spellKeys.has(key)&&spell(ctx,key,f,t)){
      // Time and location come from the simulated cast, summon or impact event.
    }else if(f.kind==='projectileContact'&&key==='spirit'){
      const q=clamp(t*1.42),dx=Math.cos(a),dy=Math.sin(a);
      film(ctx,'light',.23+t*.63,x-dx*5*(1-q),y-dy*5*(1-q),13,17,.94*(1-q*.46),a+Math.PI/2);
      film(ctx,'leaves',q,x+dx*4*q,y+2,15,11,.69,a);
    }else if(f.kind==='projectileContact'){
      const [shape,residue,width,height]=embedded[key];
      if(['archer','harpy','magtower','redtower','nightwitch','arkprincess','whiteunit'].includes(key)){
        const k=clamp(t*1.28), roll=Math.sin(Math.PI*k)*5;
        film(ctx,shape,.28+k*.57,x-Math.cos(a)*9*(1-k),
          y-Math.sin(a)*9*(1-k)-roll,width*.87,height,.93*(1-k*.58),a+.24*(1-k));
      }
      const directionX=Math.cos(a),directionY=Math.sin(a),drop=ease(t);
      const pierced=shape==='arrow',offset=pierced?width*(.22-drop*.10):4;
      const signature=distinctShots[key];
      if(signature){
        const [head,trace,headWidth,headHeight]=signature;
        const profile=clamp(t*1.21);
        ctx.save();
        ctx.shadowColor='#070b12e8';ctx.shadowBlur=3;
        film(ctx,head,.12+profile*.66,x-directionX*offset,y-directionY*offset-2,
          headWidth*.91,headHeight*1.45,.96*(1-profile*.68),a);
        film(ctx,trace,profile,x,y+2,headWidth*.69,headHeight*.89,.93,a);
        ctx.restore();
      }
      film(ctx,shape,.23+t*.48,x-directionX*offset,y-directionY*offset-drop*(pierced?2:6),
        width,height,.96*(1-t*.72),shape==='light'||shape==='thunder'?a+Math.PI/2:a);
      film(ctx,residue,t,x,y,width*.81,height*1.39,.94,a);
      if(key==='hextower'){
        const open=ease(t*1.61);
        for(let i=0;i<6;i++){
          const arc=i*tau/6+a, orbit=4+open*9;
          film(ctx,'ice',clamp(t*1.12),x+Math.cos(arc)*orbit,y+Math.sin(arc)*orbit*.68,11,13,.76,arc);
        }
      }
      if(key==='beamdrake'){
        const charge=clamp((f.ramp||0)/8);
        film(ctx,'thunder',t,x,y,width*(1+charge),height*1.23,.97,a);
        film(ctx,'light',clamp(t*1.35),x,y-3,width*(.74+charge*.4),height*(.9+charge*.4),.95,a+Math.PI/2);
      }
      if(key==='soulchooser'){
        const cut=clamp((t-.12)*1.33);
        film(ctx,'curse',cut,x+Math.cos(a)*7*cut,y+3,27,14,.89,a);
      }
      if(key==='magtower'||key==='siren'){
        const q=clamp(t*1.32-.12);
        film(ctx,'water',q,x,y+3,width*1.37,15,.83,a);
      }
    }else if(f.kind==='soulBurst'){
      const swell=ease(t*1.27),size=r*(.55+1.06*swell);
      film(ctx,'curse',.15+t*.82,x,y+3,size,size*.70,.76);
      film(ctx,'spirit',clamp(t*1.16-.14),x,y-12*swell,size*.67,size*.71,.91);
      for(const target of f.recipients){
        const bite=clamp((t-.15)*1.13);
        const direction=Math.atan2(target.y-y,target.x-x);
        film(ctx,'rift',bite,target.x,target.y-5,21,26,.90,direction+Math.PI/2);
      }
    }else if(f.kind==='lichContact'){
      const level=Math.min(3,f.count),x=f.x,y=f.y;
      for(let i=0;i<level;i++){
        const offset=(i-(level-1)*.5)*f.r*.67;
        const q=clamp(t*1.46-i*.13);
        film(ctx,'curse',.19+q*.63,x+offset,y-i*2,16+i*2,19+i*3,.94);
        film(ctx,'ice',q,x+offset,y-1,13,17,.68);
      }
    }else if(f.kind==='deathWarning'){
      film(ctx,'embers',phase(t*1.24),x,y-5,r*(.77+.49*t),r*.54,.96);
      film(ctx,'curse',.23+.52*t,x,y-8,r*.90,r*(.66+.30*t),.82);
    }else if(f.kind==='strike'&&['spirit','soulchooser','nightwitch'].includes(key)){
      // These single-target spells show the localized projectile contact.
    }else if(f.kind==='strike'){
      const parts=contacts[style.contact]||contacts.pin;
      const radius=Math.max(35,Math.min(126,r*(r>44?1.92:2.62)));
      const marks=style.marks||4;
      const subtle=style.travel==='needle'||style.travel==='jab';
      const skin=style.contact==='pierce'||style.contact==='pin'||style.contact==='split';
      if(f.receiver&&f.socket&&key==='songmaid'){
        const {x:sx,y:sy}=f.socket,{x:tx,y:ty,r:size}=f.receiver;
        const q=ease(t*1.34),dx=tx-sx,dy=ty-sy,drift=Math.sin(Math.PI*q)*9;
        const angle=Math.atan2(dy,dx);
        film(ctx,'water',t,sx+dx*q-Math.sin(angle)*drift,sy+dy*q+Math.cos(angle)*drift+3,33,16,.91,angle);
        const ripple=clamp((t-.25)*1.52);
        for(const sign of [-1,1]){
          film(ctx,'water',ripple,tx+sign*size*(.48+ripple*.41),ty+4,size*1.82,13,.84,sign*.12);
        }
        film(ctx,'leaves',ripple,tx,ty+2,size*1.74,19,.81);
      }else if(f.receiver&&key==='snowhealer'){
        const tx=f.receiver.x,ty=f.receiver.y;
        const q=ease(t*1.68);
        if(f.socket){
          const dx=tx-f.socket.x,dy=ty-f.socket.y,angle=Math.atan2(dy,dx);
          const arch=Math.sin(Math.PI*q)*Math.min(16,Math.hypot(dx,dy)*.16);
          const px=f.socket.x+dx*q,py=f.socket.y+dy*q-arch;
          film(ctx,'ice',clamp(t*1.4),px,py,24,29,.98,angle+Math.PI/2);
          const drift=clamp(q-.17);
          film(ctx,'spirit',t,f.socket.x+dx*drift,f.socket.y+dy*drift-arch*.91,25,19,.91,angle);
        }
        const gather=clamp((t-.22)*1.49);
        film(ctx,'ice',gather,tx,ty-6,28,33,.94,.15);
        if(t>.14)film(ctx,'leaves',clamp(t*1.44-.18),tx-2,ty+3,24,16,.76,.25);
        film(ctx,'spirit',clamp(t*1.28-.22),tx,ty+3,28,12,.89);
        film(ctx,'water',clamp(t*1.34-.24),tx,ty+3,32,16,.77);
      }else if(key==='mandrake'){
        const breath=ease(t),extent=radius*(.52+breath*.48);
        film(ctx,'cyclone',t,x+Math.cos(a)*10*breath,y+5,extent,extent*.51,.74,a);
        film(ctx,'leaves',clamp(t*1.31-.17),x-Math.cos(a)*4,y-5,extent*.79,extent*.53,.88,a);
      }else if(key==='bride'){
        const fall=ease(t*1.51);
        film(ctx,'ice',t,x,y-5-11*(1-fall),radius*.52,radius*.59,.91,a-.61);
        film(ctx,'petals',clamp(t*1.43-.22),x,y+5,radius*.92,radius*.32,.91,a);
      }else if(key==='beauty'&&f.recipients?.length){
        film(ctx,'petals',t,x,y-12,radius*.67,radius*.55,.85,a);
        for(const ally of f.recipients){
          const q=clamp((t-.16)*1.46);
          film(ctx,'petals',q,ally.x,ally.y+3,ally.r*(1.45+q*.58),15,.92);
          film(ctx,'light',clamp(q*1.25-.22),ally.x,ally.y-2,12,21,.75);
        }
      }else if(key==='commander'&&f.recipients?.length){
        const bow=ease(t*1.66);
        film(ctx,'petals',t,x,y-13+12*bow,radius*.82,radius*.54,.88,a);
        for(const ally of f.recipients){
          const dx=ally.x-x,dy=ally.y-y,arrival=ease(clamp(t*1.42-.12));
          film(ctx,'petals',t,x+dx*arrival,y+dy*arrival-7*pulse(arrival),22,18,.91,Math.atan2(dy,dx));
          film(ctx,'dust',clamp((arrival-.75)*4),ally.x,ally.y+4,ally.r*1.88,11,.74);
        }
      }else if(key==='heavymech'&&f.crowdSize>=3){
        const fade=clamp(t*1.35);
        film(ctx,'meteor',fade,x,y-5,radius*.58,radius*.48,.84*(1-fade*.49),a);
        for(const side of [-1,1]){
          film(ctx,'shrapnel',t,x+side*Math.sin(a)*(11+18*fade),y+side*Math.cos(a)*(8+14*fade)+5,
            radius*.43,radius*.33,.93,a+side*.31);
        }
      }else if(emphasizedImpact(ctx,key,f,t,a,radius)||keyedContact(ctx,key,f,t,a,radius)){
        // Render the contact specific to the card instead of the shared material pair.
      }else if(skin){
        film(ctx,'embers',t,x-Math.cos(a)*3,y-Math.sin(a)*3,radius*1.05,radius*.72,.97,a);
        film(ctx,parts[0],t,x,y,radius*.81,radius*.56,.79,a);
        if(style.travel==='javelin'){
          film(ctx,'stone',t,x+Math.cos(a)*7,y+Math.sin(a)*7,radius*.92,radius*.66,.78,a);
        }
      }else spray(ctx,parts,t,x,y-4,radius*(.92+marks*.018),a,subtle?.77:1);
      if(f.recipients?.length){
        const row=contactMotion[key]?.[1]||'petals';
        for(const e of f.recipients){
          const q=ease(t*1.36),px=x+(e.x-x)*q,py=y+(e.y-y)*q;
          film(ctx,row,t,px,py-e.r*.40,e.r*2.92,e.r*2.46,.94);
        }
      }
      if(!contactMotion[key]&&['crater','rupture','iceburst','waterspout'].includes(style.contact)){
        film(ctx,style.contact==='waterspout'?'cyclone':'dust',t,x,y-r*.18,radius*1.22,radius*.87,.67);
      }
    }else if(f.kind==='swing'&&drawContactBeat(ctx,f,t,key)){
      // Recorded hit locus and surface material supply the short foreground beat.
    }else if(f.kind==='swing'){
      const signature=contactMotion[key];
      const material=signature?.[0]||swingStyles[style.travel]||'steel', distance=Math.max(9,r);
      const length=style.travel==='lance'||style.travel==='jab'?distance*.43:distance*.70;
      const destinationX=x+Math.cos(a)*length,destinationY=y+Math.sin(a)*length;
      if(style.travel==='double'){
        film(ctx,'steel',clamp(t*1.58),destinationX,destinationY,
          Math.max(38,distance*1.83),Math.max(28,distance*1.74),.98,a-.65);
        film(ctx,'claw',clamp(t*1.47-.37),destinationX+Math.sin(a)*4,
          destinationY-Math.cos(a)*4,Math.max(39,distance*1.80),Math.max(24,distance*1.74),.96,a+.62);
      }else if(style.key==='skel1'||style.key==='skeletons'||style.key==='goblin'){
        const stab=ease(t*2.25), reach=Math.min(16,distance*.58)*stab;
        const sx=x+Math.cos(a)*reach,sy=y+Math.sin(a)*reach;
        film(ctx,style.key==='goblin'?'claw':'frostBlade',t,sx,sy,32,18,.95,a);
        film(ctx,style.key==='goblin'?'embers':'stone',t,destinationX,destinationY,28,18,.88,a);
      }else if(signature&&['crush','sweep','surge'].includes(signature[2])){
        keyedContact(ctx,key,{x:destinationX,y:destinationY},t,a,Math.max(28,distance*1.43));
      }else{
        film(ctx,material,t,destinationX,destinationY,Math.max(37,distance*1.86),
          Math.max(23,distance*(style.travel==='lance'?.82:1.69)),.94,a);
      }
    }else if(f.kind==='release'&&key==='spirit'){
      const move=ease(t);
      film(ctx,'light',.24+t*.62,x+Math.cos(a)*move*5,y+Math.sin(a)*move*5,
        12,21,.98*(1-t*.35),a+Math.PI/2);
    }else if(f.kind==='release'&&sourceCues[key]){
      const [head,tail,width,height,lag]=sourceCues[key],dx=Math.cos(a),dy=Math.sin(a);
      const q=ease(t),point=key==='magtower'||key==='whiteunit'||key==='chargemage'||key==='beamdrake';
      film(ctx,head,.20+t*.77,x+dx*q*10,y+dy*q*10,width,height,.99,point?a+Math.PI/2:a);
      film(ctx,tail,clamp(t*1.53-lag),x-dx*q*5,y-dy*q*5,width*.94,height*.90,.82,a);
    }else if(f.kind==='release'){
      const body=curvedShots[key]?.trail||projectiles[style.travel]?.[1]||'dust';
      const hot=key==='cannon'||key==='gunner'||key==='heavymech';
      if(hot)film(ctx,'flameJet',clamp(t*1.23),x+Math.cos(a)*6,y+Math.sin(a)*6,37,23,.91,a);
      film(ctx,body,t,x+Math.cos(a)*4,y+Math.sin(a)*4,style.travel==='lob'?35:27,22,.76,a);
    }else if(f.kind==='arrival'&&['skeltower','speartower','summoner','necro'].includes(key)){
      const stagger=clamp(t*1.35-(f.order??0)*.12);
      const q=ease(stagger), childX=f.tx,childY=f.ty;
      const angle=Math.atan2(childY-y,childX-x);
      const spear=key==='speartower',bone=key==='skeltower'||key==='necro';
      if(bone){
        const emerge=ease(clamp(stagger*1.29-.10));
        const path=Math.sin(stagger*Math.PI)*5;
        film(ctx,'bone',.21+stagger*.60,childX-6*path/5,childY-13*emerge,20,30,
          .81*(1-stagger*.61),angle-.18);
        film(ctx,'spirit',stagger,childX,childY-12*emerge,22,10+emerge*27,.91);
        film(ctx,'dust',clamp(stagger*1.36-.30),childX,childY+3,24,13,.83);
      }
      film(ctx,bone?'dust':'portal',t,x,y-6,spear?32:43,28,.88,angle);
      film(ctx,spear?'arrow':bone?'bone':'curse',.11+stagger*.85,x+(childX-x)*q,y+(childY-y)*q-8,
        spear?34:26,24,1,spear?angle:0);
      film(ctx,spear?'dust':'stone',clamp(t*1.37-.25),childX,childY+1,26,15,.86,angle);
      if(spear&&stagger<.81)film(ctx,'arrow',.29+stagger*.52,childX,childY-18,31,11,.92,angle-.26);
    }else if(f.kind==='arrival'&&key==='lovegoddess'){
      const q=clamp(t*1.55-(f.order??0)*.07),rise=ease(q);
      const px=x+(f.tx-x)*rise,py=y+(f.ty-y)*rise-12*pulse(q);
      const veil=10+10*pulse(q);
      film(ctx,'petals',.16+q*.78,px,py,veil+8,24,.88);
      film(ctx,'spirit',q,px,py-4,17,19,.84*(1-q*.35));
    }else if(f.kind==='arrival'&&contactMotion[key]){
      const [body,debris,shape]=contactMotion[key],dx=f.tx-x,dy=f.ty-y;
      const p=ease(t*1.7),angle=Math.atan2(dy,dx);
      film(ctx,body,t,x+dx*p,y+dy*p-10,shape==='rise'?31:39,shape==='rise'?46:36,.90,angle*.26);
      film(ctx,debris,clamp(t*1.48-.20),f.tx,f.ty-5,36,29,.91,angle);
    }else if(f.kind==='arrival'){
      const body=style.contact==='claw'?'rift':style.contact==='waterspout'?'water':
        style.contact==='skull'||style.contact==='splinter'?'spirit':'dust';
      film(ctx,body,t,f.tx,f.ty-8,43,45,.87);
      film(ctx,contacts[style.contact]?.[1]||'stone',t,f.tx,f.ty-3,38,35,.78,a);
    }else if(f.kind==='summon'||f.kind==='impact'||f.kind==='fall'||f.ring){
      const body=f.kind==='fall'?'burst':f.kind==='summon'?'dust':f.ring?'steel':'dust';
      spray(ctx,[body,f.kind==='fall'?'stone':f.ring?'embers':'stone'],t,x,y,r*1.88,a,.81);
    }else handled=false;
    ctx.restore();
    return handled;
  }

  function paintStatus(ctx,key,x,y,r,angle,time){
    if(!ready())return false;
    const clip={guard:'leaves',ward:'petals',frost:'ice',gust:'frostBlade',inspire:'petals'}[key];
    if(!clip)return false;
    film(ctx,clip,phase(time*(key==='frost'?.35:.84)),x,y+3,r*2.53,r*(key==='frost'?1.81:1.19),
      key==='frost'?.62:.40,key==='gust'?angle:0);
    return true;
  }

  function paintBeautyBlessing(ctx,recipient,time,x){
    const age=time-recipient.beautyBlessingAt;
    const duration=2.28;
    if(!recipient.alive||!ready()||!(age>=0&&age<duration))return;
    const {y}=recipient,r=Math.max(9,recipient.r);
    const facing=recipient.motionState?.facing??(recipient.team?Math.PI/2:-Math.PI/2);
    const dx=Math.cos(facing),dy=Math.sin(facing);
    const pace=recipient.motionState?.pace??0;
    const emergence=ease(age/.17);
    const fade=1-ease((age-1.63)/.65);
    const nextAttackAge=time-(recipient.attackPose?.at??-3);
    const lift=ease((age-.12)/.38);
    const opacity=emergence*fade;
    const strides=phase((recipient.motionState?.stride??0)/Math.PI+.18);
    const spread=r*(.30+.30*emergence);

    if(nextAttackAge>=0&&nextAttackAge<.40&&recipient.attackPose.at>=recipient.beautyBlessingAt){
      const progress=nextAttackAge/.40, attack=recipient.attackPose.angle;
      film(ctx,'petals',.24+progress*.52,x+Math.cos(attack)*(r*.8+progress*9),
        y-r*.54+Math.sin(attack)*r*.53,28,16,opacity*(1-progress*.53),attack);
    }
    // Two loose petals open under the stance then trail across the next steps.
    for(const side of [-1,1]){
      const drift=r*(.29+.30*pace*strides);
      const ankleX=x-dx*drift-dy*spread*side;
      const ankleY=y+4-dy*drift+dx*spread*side*.55;
      film(ctx,'petals',.31+emergence*.23+strides*.15,ankleX,ankleY,
        r*1.90+5,r*.72+4,opacity*.88,facing+side*.36);
    }

    // A single tied petal keeps the same silhouette identifiable above the feet.
    const shoulderX=x+dx*r*.22-dy*r*.61;
    const shoulderY=y-r*(.74+lift*.55)+dx*r*.23;
    film(ctx,'petals',.30+lift*.34,shoulderX,shoulderY,r*1.36+4,r*1.58+4,
      opacity*lift*.93,facing+.29);
    if(age<.52){
      film(ctx,'light',.30+lift*.38,shoulderX-1,shoulderY+2,r*.92+3,r*1.35+2,
        opacity*lift*.72*(1-ease((age-.29)/.23)),facing);
    }
  }

  function paintUnitEffect(ctx,e,time){
    if(!ready())return false;
    const active=key=>e.buffs?.some(buff=>buff.from===key&&buff.until>time);
    const {x,y,r}=e, k=phase(time*.88+e.id*.113);
    if(e.key==='wartower'&&e.spawnUntil<=time){
      film(ctx,'light',.19+phase(time*.93)*.54,x,y-r*1.36,r*1.43,r*2.23,.79);
      film(ctx,'petals',phase(time*.62),x,y-6,r*2.56,r*1.73,.68);
    }
    if(e.key==='whiteunit'){
      const pod=window.CombatBallistics.podPosition(e,time);
      const angle=e.target?.alive?Math.atan2(e.target.y-pod.y,e.target.x-pod.x):(e.team?1:-1)*Math.PI/2;
      if(escort.naturalWidth)drawEscort(ctx,pod.x,pod.y,time,e);
      else film(ctx,'shot',k,pod.x,pod.y,22,16,.99,angle);
      film(ctx,'light',.36+k*.40,pod.x+Math.cos(angle)*4,pod.y+Math.sin(angle)*4,9,18,.8,angle-Math.PI/2);
    }
    if(active('ward')){
      const side=Math.cos(e.motionState?.facing??0)>0?-1:1;
      element(ctx,12,x+side*r*.79,y-r*1.53,14,14,.95);
      if((e.flash||0)>0)element(ctx,12,x,y-r*.88,3*r,3*r,.42);
      paintStatus(ctx,'ward',x,y,r,0,time);
      const age=time-(e.wardFlashAt??-1);
      if(age<.40){
        const f=e.motionState?.facing??0;
        film(ctx,'light',clamp(age/.40),x+Math.cos(f)*r*.65,y-r*.58,
          r*1.83,r*2.45,.94,f+Math.PI/2);
        film(ctx,'petals',clamp(age/.40),x,y+r*.22,r*2.35,r*1.04,.88);
      }
    }
    if(active('gust')){
      const f=e.motionState?.facing??0,pace=e.motionState?.pace||0;
      const life=e.buffs.find(b=>b.from==='gust'&&b.until>time)?.until-time;
      for(let j=0;j<2;j++){
        const u=phase(time*2.68+.43*e.id+j*.5);
        const d=(.22+2.22*u)*r,bank=(j?1:-1)*r*(.45+.37*u);
        const px=x-d*Math.cos(f)-bank*Math.sin(f),py=y-d*Math.sin(f)+bank*Math.cos(f);
        const opacity=Math.sin(u*Math.PI)*clamp(life*4);
        element(ctx,4,px,py+3,r*1.98,r*.95,opacity*.91,f);
        film(ctx,'leaves',u,px,py,r*1.53,r*1.22,opacity*.97,f);
      }
      film(ctx,'leaves',k,x-Math.cos(f)*r*(.63+pace*.37),
        y-Math.sin(f)*r*(.63+pace*.37)+4,r*2.63,r*.97,.71,f);
    }
    if(e.shield>0&&Number.isFinite(e.lordShieldAt)){
      const bearing=e.motionState?.facing??(e.team?1.57:-1.57);
      const sign=Math.cos(bearing)<0?-1:1;
      const open=ease((time-e.lordShieldAt)*4.2),charge=clamp(e.shield/(e.maxHp*LORDS.guard.shieldRatio));
      ctx.save();ctx.translate(x+sign*r*.82,y-r*.86);
      ctx.rotate(sign*(.55-.41*open));ctx.scale(sign,1);
      ctx.globalAlpha*=.58+.39*charge;
      const width=(.3+open*.7)*r*1.39;
      ctx.drawImage(shieldMemory,-width*.5,-r*1.11,width,r*2.22);
      ctx.restore();
    }
    if(e.buffUntil>time){
      const a=e.attackPose&&time-e.attackPose.at<.35?e.attackPose.angle:e.motionState?.facing??0;
      const pulse=phase((time-e.buffUntil)*1.86),spread=1-pulse;
      for(const side of [-1,1]){
        const px=x-Math.cos(a)*r*spread+side*Math.sin(a)*r*.87;
        const py=y-Math.sin(a)*r*spread-side*Math.cos(a)*r*.87;
        if(standardCloth.naturalWidth){
          ctx.save();ctx.translate(px,py-1.34*r*pulse);ctx.rotate(a+.84);
          ctx.globalAlpha*=Math.sin(Math.PI*pulse)*.91;
          ctx.drawImage(standardCloth,256,256,256,256,-r,-r,r*1.8,r*1.8);
          ctx.restore();
        }
      }
      const age=time-(e.attackPose?.at??-1);
      if(age<.26)film(ctx,'light',clamp(age/.26),x+Math.cos(a)*r,y-r+Math.sin(a)*r,r*2.9,r*1.26,.91,a);
    }
    if((e.shieldFlashUntil||0)>time){
      const q=clamp(1-(e.shieldFlashUntil-time)/.30);
      film(ctx,'bubble',q,x,y-r*.49,r*2.8,r*2.50,.89*(1-q));
    }
    if(active('songmaid')){
      film(ctx,'water',k,x,y+r*.23,r*1.72,r*.85,.69);
      film(ctx,'leaves',k,x+r*.38,y-r*.91,r*1.48,r*1.78,.68);
    }
    if(e.stunUntil>time&&e.stunKind==='zap')film(ctx,'thunder',phase(time*1.4),x,y-r*.65,r*1.22,r*1.66,.67);
    if(e.key==='miasma'&&e.poison&&e.spawnUntil<=time)film(ctx,'curse',k,x,y,e.poison.r*1.8,e.poison.r*1.62,.28);
    if(e.mistUntil>time)film(ctx,'poison',k,x,y-r*.25,r*2.4,r*1.59,.45);
    if(e.rootUntil>time)film(ctx,'rift',k,x,y-r*.11,r*2.1,r*1.24,.65,1.57);
    if(active('nightqueen'))film(ctx,'curse',k,x,y-r*1.24,r*1.59,r*1.38,.76);
    if(e.lichMark?.until>time){
      const {count,at}=e.lichMark;
      const rise=clamp((time-at)*3.6);
      for(let i=0;i<Math.min(3,count);i++){
        const ox=(i-(count-1)*.5)*r*.72;
        film(ctx,'rift',.33+rise*.36,x+ox,y-r*(.67+i*.18),12,16,.80);
      }
    }
    const facing=e.motionState?.facing??(e.team?Math.PI/2:-Math.PI/2);
    const angle=e.attackPose&&time-e.attackPose.at<.29?e.attackPose.angle:facing;
    if(e.bannerVisualUntil>time){
      const weaponX=x+Math.cos(angle)*r*.72;
      const weaponY=y-r*.67+Math.sin(angle)*r*.46;
      const salute=phase(time*.93);
      paintStandardCloth(ctx,salute,weaponX,weaponY-4,angle+.52,Math.max(15,r*1.74),.91);
      film(ctx,'light',.19+salute*.54,weaponX,weaponY,r*.98,r*1.46,.82,angle+1.57);
      film(ctx,'light',.18+k*.39,x-Math.cos(facing)*r*.67,y-Math.sin(facing)*r*.67+4,
        r*2.45,r*1.16,.73,facing);
    }else if(e.auraDmg>1){
      film(ctx,'petals',k,x-Math.cos(facing)*r*.62,y-Math.sin(facing)*r*.62+3,
        r*2.32,r*1.03,.68,facing);
    }
    if(e.commanderVisual&&e.charged){
      const dx=Math.cos(facing),dy=Math.sin(facing);
      film(ctx,'claw',.25+k*.43,x-dx*r*.88,y-dy*r*.88+5,r*3.23,r*1.58,.93,facing);
      film(ctx,'embers',.32+k*.31,x-dx*r*.56,y-dy*r*.56+6,r*2.38,r*1.22,.82,facing);
    }
    if(e.sirenVisualUntil>time){
      // A settled film stays attached to this fighter while the aura is active.
      const breathing=.17*Math.sin(time*4+e.id);
      const shoulder=Math.cos(facing)*r*.52;
      const height=r*(.95+(e.id%3)*.23+breathing)+4;
      film(ctx,'bubble',.37+k*.18,x+shoulder,y-height,
        r*1.35+5,r*1.65+5,.69,shoulder*.038);
    }
    if(e.flagmaidenVisualUntil>time){
      const back=r*(.79+(e.motionState?.pace??0)*.25);
      film(ctx,'water',.22+k*.43,x-Math.cos(facing)*back,y-Math.sin(facing)*back+5,
        r*3.24,r*1.45,.87,facing);
      film(ctx,'leaves',.30+k*.37,x-Math.cos(facing)*back*.80,y-Math.sin(facing)*back*.80+5,
        r*2.62,r*1.28,.76,facing+.26);
    }
    if(e.key==='shadow'&&e.cloneOf)film(ctx,'curse',k,x,y-r*.23,r*2.04,r*1.21,.48);
    return true;
  }

  function paintMovement(ctx,e,time,water){
    if(!ready())return false;
    const {facing,pace,stride}=e.motionState;
    const r=e.r;
    const gust=e.buffs?.some(b=>b.from==='gust'&&b.until>time);
    if(gust&&pace>.14){
      const dx=Math.cos(facing),dy=Math.sin(facing),flow=phase(stride/Math.PI+.18);
      for(const side of [-1,1]){
        const t=phase(flow+(side+1)*.18);
        const travel=-r*.65+ease(t)*r*1.14;
        film(ctx,side<0?'frostBlade':'leaves',.20+t*.68,dx*travel-dy*side*r*.49,
          dy*travel+dx*side*r*.49+3,26*t+13,9,.84*(1-t*.36),facing+side*.14);
      }
    }
    if(e.key==='heavymech'&&pace>.055){
      const dx=Math.cos(facing),dy=Math.sin(facing),age=time-(e.attackPose?.at??-5);
      for(const side of [-1,1]){
        const current=phase(time*(side<0?3.4:3.8)+side*.23);
        const length=11+9*pace+6*pulse(current)+((age>=0&&age<.16)?4:0);
        const nx=-dy*side*9,ny=dx*side*9;
        film(ctx,'flameJet',.18+current*.65,-dx*10+nx,-dy*10+ny-6,length,10,.72+pace*.16,facing+Math.PI+side*.21);
      }
    }
    const k=phase(stride/Math.PI+.32);
    const inspireLife=e.buffUntil-time;
    if(inspireLife>4.55&&inspireLife<=6&&pace>.09){
      const q=phase(stride/Math.PI+.37), push=ease(q);
      const x=-Math.cos(facing)*r*(.65+push*.64),y=-Math.sin(facing)*r*(.65+push*.64)+5;
      film(ctx,'petals',q,x,y,r*2.72,r*.99,.87*(1-push*.36),facing);
      film(ctx,'dust',q,x*.64,y,r*2.05,r*.71,.66,facing);
    }
    if(water>.01&&pace>.06){
      const x=-Math.cos(facing)*r*.51,y=-Math.sin(facing)*r*.51+3;
      film(ctx,'water',k,x,y,r*(e.key==='kraken'?3.34:3.01),r*1.51,water*.87,facing);
      if(e.key==='mermaid'||e.key==='selkie')film(ctx,'bubble',k,x-3,y-2,r*.93,r*.93,water*pulse(k)*.69);
    }else if(!e.air&&pace>.13){
      const charging=e.charged||e.dashUntil>time;
      const heavy=r>15;
      if(charging){
        film(ctx,'dust',k,-Math.cos(facing)*r*.78,-Math.sin(facing)*r*.78,
          r*3.65,r*1.57,.68,facing);
      }else if(e.key==='bomb')film(ctx,'ice',k,0,4,r*1.80,r*.89,.48*pace,facing);
      else if(heavy)film(ctx,'dust',k,0,3,r*2.52,r*1.15,.54*pace,facing);
    }
    return true;
  }

  function paintWeaponContact(ctx,tip,angle,k,style){
    if(!ready())return;
    const thrust=['jab','lance','pounce'].includes(style.travel),dx=Math.cos(angle),dy=Math.sin(angle);
    const signature=contactMotion[style.key];
    const material=signature?.[0]||(thrust?'embers':style.travel==='double'?'claw':'steel');
    const reach=3+ease(k)*10, sweep=signature?.[2]==='sweep';
    const sweepAngle=sweep?angle+(k-.22)*1.08:angle;
    const height=thrust?16:24,length=thrust?27:34;
    film(ctx,material,clamp(k*1.13),tip.x+dx*reach,tip.y+dy*reach,length,height,.97,sweepAngle);
    if(signature&&k>.18){
      film(ctx,signature[1],clamp(k*1.28-.18),tip.x+dx*reach,tip.y+dy*reach,23,17,.67,angle);
    }
  }

  // Light and displaced material are painted on the board, underneath all
  // actors. The weapon / projectile contact stays at its existing socket.
  const displacements={
    earth:['stone','dust','#ffc67b'],metal:['steel','shrapnel','#ffdd91'],
    bow:['arrow','leaves','#ffd097'],frost:['ice','frostBlade','#98eeff'],
    tide:['water','bubble','#78e6ff'],fire:['flame','embers','#ff8840'],
    thunder:['thunder','steel','#a6baff'],wind:['cyclone','leaves','#a2f6ec'],
    soul:['spirit','petals','#ffe6a6'],blight:['poison','bubble','#afec5d'],
    shade:['rift','curse','#c59bff'],bone:['bone','dust','#decdaf'],
    bloom:['petals','leaves','#ffa8c6'],claw:['claw','dust','#ffb18f']
  };
  const contactFamily={
    pierce:'bow',split:'bow',pin:'metal',iceburst:'frost',splash:'tide',waterspout:'tide',
    rings:'tide',chord:'tide',trident:'tide',flame:'fire',embers:'fire',scorch:'fire',eruption:'fire',
    fork:'thunder',storm:'thunder',bubbles:'blight',windwake:'wind',plume:'wind',
    restore:'soul',starlight:'soul',glint:'soul',haloring:'soul',bloom:'bloom',rose:'bloom',
    hex:'shade',warp:'shade',curse:'shade',seal:'shade',echo:'shade',bind:'shade',
    splinter:'bone',skull:'bone',dust:'earth',fissure:'earth',hoof:'earth',furrow:'earth',
    rupture:'earth',scatter:'earth',claw:'claw',crater:'earth'
  };
  const boardLight=new Map();
  function lightPool(g,x,y,w,h,tint,alpha){
    if(alpha<.01)return;
    if(!boardLight.has(tint)){
      const layer=document.createElement('canvas');layer.width=layer.height=96;
      const lamp=layer.getContext('2d'),fade=lamp.createRadialGradient(48,48,0,48,48,48);
      fade.addColorStop(0,tint);fade.addColorStop(.34,tint+'99');fade.addColorStop(1,tint+'00');
      lamp.fillStyle=fade;lamp.fillRect(0,0,96,96);boardLight.set(tint,layer);
    }
    g.save();g.globalCompositeOperation='screen';g.globalAlpha*=Math.min(alpha,1);
    g.drawImage(boardLight.get(tint),x-w/2,y-h/2,w,h);g.restore();
  }
  function arrival(g,f,c,t){
    const s=c.stats;
    const heavy=c.type==='building'||s?.buildingsOnly||c.cost>=6&&!s?.air;
    const {x,y}=f,w=f.r*(heavy?2.65:2.2),step=ease(t);
    const tint=f.team===0?'#6ce2ff':'#ff8766';
    lightPool(g,x,y,w*1.5,w*(.42+step*.54),tint,.88*Math.sin(Math.PI*t**.67));
    if(s?.water){
      film(g,'water',t,x,y-1,w*(.7+step*.6),w*.59,.91);
      for(const d of [-1,1])film(g,'bubble',t,x+d*step*w*.35,y-17*step,w*.43,w*.64,.83,d*t);
    }else if(s?.air){
      // Wake rolls out from the first downstroke, then the two sides shear apart.
      for(const d of [-1,1]){
        film(g,'cyclone',t,x+d*w*(.08+step*.31),y+3,w*.72,w*.46,.65,d*.48);
        film(g,c.cost>5?'embers':'leaves',t,x+d*step*w*.44,y-12*Math.sin(t*Math.PI),w*.42,w*.6,.81,d*2*t);
      }
    }else if(heavy){
      film(g,'stone',t,x,y+3,w,w*.56,.87);
      for(const d of [-1,1])film(g,'dust',clamp((t-.12)*1.15),x+d*w*.35*step,y-5*step,w*.84,w*.48,.8,-d*.16);
    }else{
      const material=s?.proj?'leaves':s?.kamikaze?'ice':f.key.startsWith('skel')?'bone':'steel';
      film(g,'dust',t,x,y,w*1.15,w*.52,.59);
      for(const d of [-1,1]){
        const q=t*(d===1?.93:1);
        film(g,material,q,x+d*w*(.36-.20*q),y-18*q,w*.48,w*.58,.76,d*q);
      }
    }
  }
  function impactFamily(style){
    return style.key==='fireball'?'fire':style.travel==='slam'?'earth':
      style.key==='healarrow'?'soul':contactFamily[style.contact]||'metal';
  }
  function collision(g,f,t,scale){
    const {style}=f,key=style.key,family=f.support?'soul':impactFamily(style);
    const [body,chip,color]=displacements[family];
    const {x,y}=f,a=f.angle??0;
    const big=f.r>=42||style.travel==='slam'||style.travel==='lob';
    const span=Math.min(big?106:54,Math.max(big?53:29,f.r*1.48));
    const spread=ease(t),axis=Math.cos(a),depth=Math.sin(a);
    const brightness=family==='thunder'?.95*Math.max(1-t*4,.64-Math.abs(t-.40)*5):.80*(1-t)**2;
    lightPool(g,x,y,span*(1.34+spread*.8),span*(.96+spread*.54),color,brightness*scale);
    if(family==='fire'){
      const tall=key==='flamepillar';
      // A meteor scatters hot fragments, a pillar pulls them up its centre.
      for(let j=0;j<3;j++){
        const u=clamp((t-j*.08)/(1-j*.08)),side=(j-1)*span;
        const dx=side*(tall?.28*(1-u):.50*ease(u));
        const dy=tall?-span*.6*u:span*(.21*u-.30*Math.sin(u*Math.PI));
        film(g,'embers',u,x+dx,y+dy,span*.54,span*.65,.94*scale,(j-1)*u);
      }
      film(g,'flame',t,x,y+3,span*(.78+spread*.62),span*.51,.8*scale);
    }else if(family==='earth'||family==='frost'){
      // Granite skips forward in the direction of the blow. Ice fans out radially.
      film(g,body,t,x,y,span*(.65+spread*.62),span*.74,.84*scale);
      for(let j=0;j<4;j++){
        const u=clamp((t-j*.054)/(1-j*.054)),theta=a+(j-1.5)*(family==='earth'?.88:1.61);
        const d=(.23+.09*(j%3))*span*u;
        const height=(.21+.06*(j%2))*span*4*u*(1-u);
        const px=x+Math.cos(theta)*d,py=y+Math.sin(theta)*d*.75;
        film(g,body,.10+u*.77,px,py-height,span*.28,span*.31,(1-u*u)*scale,theta+u*3);
        if(u>.62)film(g,chip,(u-.62)/.38,px,py,span*.58,span*.29,.58*scale);
      }
    }else if(family==='thunder'){
      const count=key==='thunder'?2:key==='judgement'?5:3;
      for(let j=0;j<count;j++){
        const q=clamp((t-j*.075)*1.45),theta=(j*2*Math.PI/count)+a;
        if(q<=0||q>=1)continue;
        film(g,'thunder',q,x+Math.cos(theta)*span*.27,y+Math.sin(theta)*span*.20,span*.36,span*.78,.77*scale,theta-1.57);
      }
    }else if(family==='bow'||family==='metal'||family==='claw'){
      const thrust=family==='bow'||style.travel==='lance'||style.travel==='jab';
      const sweep=key==='twinblade'?-1:1;
      for(const d of [-1,1]){
        const forward=span*spread*(thrust?.36:.15),side=d*span*(thrust?.11:.32)*t;
        const px=x+axis*forward-depth*side,py=y+depth*forward+axis*side-8*Math.sin(t*Math.PI);
        film(g,chip,t,px,py,span*.59,span*.4,scale*.78,a+d*sweep*t);
      }
    }else{
      const drift=family==='wind'||family==='shade',sink=family==='blight';
      for(let j=0;j<3;j++){
        const theta=a+j*2.094+(drift?3.85:1.35)*t;
        const s=span*(drift?.44*(1-t):.32*spread);
        film(g,j===0?body:chip,t,x+Math.cos(theta)*s,y+Math.sin(theta)*s*.62-(sink?0:span*.27*t),
          span*.64,span*(sink?.36:.56),scale*.77,theta);
      }
    }
  }
  function paintGroundEvents(g,events,cards){
    if(!ready())return;
    const regions=[];
    for(const f of events){
      if(f.kind==='summon'&&cards[f.key])arrival(g,f,cards[f.key],clamp(f.t/f.max));
      if(f.kind!=='strike'||!f.style?.key||!cards[f.style.key])continue;
      // Keep the primary strike legible when multiple units hit the same spot.
      if(regions.some(p=>Math.abs(p.x-f.x)<23&&Math.abs(p.y-f.y)<23))continue;
      if(regions.length>=9)continue;
      regions.push(f);
      const onset={wartower:.19,ward:.18,gust:.19,fireball:.099,judgement:.106,
        poison:.24,hellfire:.18,whirlwind:.21,portal:.17,impcall:.12,mandratower:.13}[f.style.key];
      if(onset){
        // The ground light is a separate pass below the actors. Ramp
        // it into the same release as the particles above their heads.
        const u=clamp(f.t/onset),end=clamp((f.max-f.t)/.23);
        g.save();
        g.globalAlpha*=(.06+.94*u*u*(3-2*u))*end*end*(3-2*end);
      }
      collision(g,f,clamp(f.t/f.max),regions.length>4?.57:1);
      if(onset)g.restore();
    }
  }


  // The last visible fragments break free from the hit point. Keep the
  // centre clear and budget one foreground response per close group.
  // Finishing beats run above the crowd. Sample the attacking unit and its
  // actual receiver once, then keep that direction if the receiver dies.
  const closeTechniques=new Set(['goblin','skeletons','valkyrie','demon','rideronfoot','wolves','skel3',
    'harpy','harpies','fairies','trident','spiritgirl','lovegoddess','skyvalk','bride','earthgiant',
    'whiteunit','blackunit','soulchooser','harvestblade','commander','whitemech','redmech']);
  const featuredContact=key=>closeTechniques.has(key);

  function lastBreath(g,f){
    const icy=f.style.key==='bomb',t=clamp(f.t/f.max),q=ease(t*1.45);
    const r=Math.max(18,f.r),x=f.x,y=f.y;
    if(t>.94)return;
    const n=icy?8:5;
    lightPool(g,x,y,r*1.6,r*1.5,icy?'#75eaff':'#fdc158',pulse(t)*.82);
    if(!icy){
      // Soil and torn leaves lift in opposing waves as the root screams.
      film(g,'dust',t,x,y+1,58,24,.94);
      film(g,'cyclone',.16+t*.74,x,y-8*q,24+q*r*1.8,15+q*r*1.38,1,-q*1.5);
    }
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n+f.angle;
      const u=clamp((t-(i%3)*.038)*1.1),d=r*(.13+.80*ease(u*1.40));
      const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*.95;
      const high=icy?17:9;
      film(g,icy?'ice':'leaves',.22+u*.68,px,py-high*pulse(u),icy?26:31,icy?34:24,
        (1-u*u)*.92,a+u*(i%2?1.3:-1.7));
    }
    for(const victim of f.victims??[]){
      film(g,icy?'frostBlade':'burst',.18+.69*t,victim.x,victim.y-6*q,icy?28:24,icy?39:22,
        .95*pulse(t),icy?-1.57:-q);
    }
  }
  function weaponBeat(g,f){
    const k=f.style.key,t=clamp(f.t/f.max),s=f.motionStart,p=f.motionEnd,n=f.order;
    const dx=p.x-s.x,dy=p.y-s.y,a=Math.atan2(dy,dx),nx=-Math.sin(a),ny=Math.cos(a);
    // The projectile, glitter and aftershock have separate clocks.
    const travel=(kind,q,lift,slide,w,h,opacity=1,spin=0)=>{
      const x=s.x+dx*q+nx*slide,y=s.y+dy*q+ny*slide-lift;
      film(g,kind,.21+.59*q,x,y,w,h,opacity,a+spin);
    };
    const q=ease(t*2.74),fade=1-ease((t-.34)*1.75);
    if(k==='harpy'||k==='harpies'||k==='fairies'){
      const cloud=k==='fairies',fan=k==='harpies',count=cloud?7:fan?3:1;
      for(let i=0;i<count;i++){
        const u=clamp((t-i*(cloud?.024:.045)-(n%3)*.027)*1.67);
        if(u===0||u===1)continue;
        const lift=(fan?14:cloud?20:18)*pulse(u);
        const q=1-(1-u)**1.35;
        if(cloud){
          const side=Math.sin(i*2.39+u*5)*(2.7+13*ease((u-.61)/.39));
          const drift=side*Math.cos(i+u*4);
          lightPool(g,s.x+dx*q+nx*side,s.y+dy*q+ny*side-lift+drift,13,13,'#ffcf45',.70);
          travel('light',q,lift-drift,side,12,14,1,i);
          if(i%2===0)travel('leaves',q,lift+3,side,22,17,.89,u*5);
        }else{
          const side=(i-(count-1)/2)*22*pulse(u);
          const roll=(u-.5)*.84+(fan?(i-1)*.37:0);
          g.save();g.shadowColor='#060827';g.shadowBlur=3;g.shadowOffsetY=2;
          travel('steel',q,lift,side,32,15,1,roll);
          travel(fan?'frostBlade':'arrow',q,lift+1,side,fan?32:39,fan?17:18,1,roll);
          g.restore();
          travel(fan?'petals':'embers',q*.7,lift,side,29,22,.97);
        }
      }
      if(t>.37)film(g,cloud?'light':'steel',t,p.x,p.y,cloud?36:28,28,fade,a);
    }else if(k==='valkyrie'||k==='harvestblade'||k==='skyvalk'){
      const sweep=k==='valkyrie'?5.95:k==='skyvalk'?2.46:3.42;
      const radius=clamp(Math.hypot(dx,dy)/42)*18+12;
      for(let j=0;j<3;j++){
        const u=clamp(t*1.51-j*.090);
        if(!u||u>=1)continue;
        const turn=a+sweep*(u-.24);
        const x=s.x+radius*Math.cos(turn),y=s.y+radius*Math.sin(turn)*.78;
        film(g,j===0?'frostBlade':k==='harvestblade'?'leaves':'steel',.20+u*.6,x,y,36-j*4,14,
          (1-u*u)*(.98-.16*j),turn+1.57);
      }
      film(g,k==='harvestblade'?'leaves':'shrapnel',t,p.x,p.y,32,23,fade,a);
    }else if(k==='demon'||k==='wolves'||k==='skel3'||k==='rideronfoot'){
      const dual=k==='demon',claw=k==='wolves'||dual;
      for(let i=0;i<(dual?2:1);i++){
        const u=clamp((t-i*.50)*(dual?2.12:1.26));
        if(u<=0||u>=1)continue;
        const side=(i?-1:1)*(u-.45)*(claw?45:33);
        const roll=(i?-1:1)*1.14;
        travel(claw?'claw':'frostBlade',.58+.53*ease(u*1.7),5*pulse(u),side,claw?36:39,claw?29:18,1-u*u,roll);
        if(dual)travel('flame',.84,3,side,24,19,pulse(u),roll);
      }
    }else if(k==='spiritgirl'||k==='lovegoddess'||k==='soulchooser'){
      const rose=k==='lovegoddess',soul=k==='soulchooser';
      if(rose){
        for(let j=0;j<5;j++){
          const r=clamp((t-j*.046)*1.51);
          const height=pulse(r)*18;
          const px=s.x+dx*r,py=s.y+dy*r-height;
          lightPool(g,px,py,19,21,'#ff3686',.74*pulse(r));
          film(g,'petals',.34+r*.31,px,py,28,26,.99*pulse(r),r*5+j);
        }
      }
      for(const d of [-1,1]){
        const u=clamp((t-(d+1)*.037)*2.25);
        travel(rose?'petals':soul?'curse':'thunder',u,pulse(u)*10,d*pulse(u)*9,25,22,fade,d*2.2*u);
      }
      lightPool(g,p.x,p.y,31,34,rose?'#ff609f':soul?'#b55aff':'#308dff',fade*.79);
      film(g,rose?'petals':soul?'spirit':'light',t,p.x,p.y,37,32,fade,a);
    }else if(k==='earthgiant'||k==='bride'||k==='blackunit'){
      const ghost=k==='bride';
      for(const d of [-1,1]){
        const u=ease(t);
        travel(ghost?'petals':'stone',1+u*.28,pulse(t)*18,d*24*u,30,25,1-t,a+d*u*3);
      }
      film(g,ghost?'spirit':'dust',t,p.x,p.y+6,54+22*q,32,fade);
      film(g,ghost?'ice':'burst',t,p.x,p.y,32,31,fade,a);
    }else if(k==='redmech'){
      for(const d of [-1,1])travel('steel',.65+q*.27,0,d*13*(1-q),28,13,fade,d*.63);
      film(g,'embers',t,p.x,p.y,27,24,fade,a);
    }else{
      const needle=k==='skeletons'||k==='goblin',command=k==='commander';
      const u=clamp((t-(n%4)*.042)*3.0);
      if(!u||u>=1)return;
      const lead=.4+.66*ease(u*1.6);
      if(command){
        lightPool(g,s.x,s.y,27,24,'#ffbd38',.89*(1-u));
        travel('shrapnel',lead,0,0,34,19,1-u*u);
      }
      travel(needle?'steel':command?'embers':'frostBlade',lead,0,0,needle?28:39,needle?14:16,1-u*u);
      if(k==='trident')for(const side of [-1,1])travel('water',lead,0,side*6,24,13,1-u*u,side*.13);
      if(command||k==='whiteunit')film(g,command?'burst':'thunder',u,p.x,p.y,29,32,pulse(u),a);
      if(k==='whitemech')film(g,'ice',u,p.x,p.y,27,21,pulse(u),a);
    }
  }
  function leadingHit(ctx,f,x,y){
    const q=f.t/f.max,spirit=f.anchor.from==='spirit';
    const angle=Math.atan2(-f.anchor.y,-f.anchor.x);
    ctx.save();
    ctx.globalAlpha*=1-q*q;
    const reach=q*(spirit?11:8);
    const tx=x+reach*Math.cos(angle),ty=y+reach*Math.sin(angle);
    lightPool(ctx,tx,ty,22,21,spirit?'#f094fc':'#ffc35b',.92);
    film(ctx,spirit?'petals':'steel',.14+q*.71,tx,ty,23,13,.93,angle);
    film(ctx,'light',.25+.46*q,tx,ty,13,21,.94,angle+.83);
    if(!spirit)film(ctx,'bone',q,x-7*q,y-10*q+14*q*q,9,12,.98,angle-q*2.5);
    ctx.restore();
  }
  // A pair of lids converge on one iris. The curse opens at impact,
  // then blinks beside the victim for the remaining life of the debuff.
  function eye(ctx,x,y,span,open,phase){
    ctx.save();ctx.translate(x,y);
    ctx.shadowColor='#200729';ctx.shadowBlur=3;
    const h=span*(.19+.43*open);
    const rim=ctx.createLinearGradient(-span,0,span,0);
    rim.addColorStop(0,'#882ed9');rim.addColorStop(.52,'#fff4fa');rim.addColorStop(1,'#df7aff');
    ctx.beginPath();ctx.moveTo(-span,0);
    ctx.bezierCurveTo(-span*.36,-h*1.53,span*.28,-h*.97,span,0);
    ctx.bezierCurveTo(span*.35,h*1.21,-span*.32,h*1.3,-span,0);
    ctx.closePath();ctx.fillStyle='#1b032e';ctx.fill();
    ctx.lineWidth=span*.137;ctx.strokeStyle=rim;ctx.stroke();ctx.clip();
    film(ctx,'rift',.36+.12*Math.sin(phase),0,0,span*1.42,span*1.33,1,phase*.63);
    lightPool(ctx,0,0,span*1.03,span*1.46,'#eb40ff',.95);
    ctx.fillStyle='#fffaab';ctx.beginPath();ctx.ellipse(0,0,span*.132,span*.4,0,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  function curseMark(ctx,x,y,life){
    ctx.save();ctx.globalAlpha*=clamp(life*4)*clamp((2.71-life)*8);
    eye(ctx,x,y,7,1-Math.max(0,Math.cos(life*6))**14,life*4);ctx.restore();
  }
  function gustSlip(ctx,e,x,time){
    const dir=e.motionState?.travelFacing??e.motionState?.facing??0;
    for(const s of [-1,1]){
      const k=phase(time*1.84+s*.21+e.id*.117),d=(.1+2.34*k)*e.r;
      const offset=s*(e.r+6+4*Math.sin(k*tau));
      const tx=x-d*Math.cos(dir)-offset*Math.sin(dir),ty=e.y-e.r*.43-d*Math.sin(dir)+offset*Math.cos(dir);
      film(ctx,'leaves',.15+.49*k,tx,ty,28,21,pulse(k),dir+s*k);
      film(ctx,'frostBlade',.21+.48*k,tx,ty+1,28,10,.82*pulse(k),dir);
    }
  }
  function terminalImpact(ctx,f){
    const {x,y,socketAtHit:o}=f;
    const key=f.style.key,dx=x-o.x,dy=y-o.y,distance=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx);
    const t=clamp(f.t/(key==='beamdrake'?.24:.32)),q=ease(t),alpha=1-t*t;
    if(!alpha)return;
    ctx.save();ctx.globalAlpha*=alpha;
    if(key==='beamdrake'){
      const len=distance*(1-q),boost=clamp((f.ramp||0)/8);
      const midX=x-dx*(1-q)*.5,midY=y-dy*(1-q)*.5;
      ctx.globalCompositeOperation='lighter';
      film(ctx,'thunder',.28+.33*t,midX,midY,19+10*boost,len+24,.96,a+Math.PI/2);
      film(ctx,'light',.33,midX,midY,12,len+18,.93,a+Math.PI/2);
      lightPool(ctx,x,y,31+15*boost,31+15*boost,'#16befe',1);
      film(ctx,'thunder',.13+.61*t,x,y,43,38,1,a+q*1.47);
      film(ctx,'light',.21+.53*t,x,y,21,49,.98,a);
    }else if(key==='selkie'){
      lightPool(ctx,x,y,37,30,'#12daba',.92);
      ctx.filter='hue-rotate(-40deg) saturate(1.7)';
      // Break open the spinning crest on each side of the receiver.
      for(const side of [-1,1]){
        const theta=a+side*(1.35+1.54*q),r=5+14*q;
        film(ctx,'water',.08+.72*t,x+r*Math.cos(theta),y+r*Math.sin(theta),41,23,1,theta+1.61);
      }
      film(ctx,'ice',.13+.71*t,x,y-6*q,20,44,.85,a);
      ctx.filter='none';
      for(const s of [-1,1]){
        const foam=x+s*(3+24*q);
        film(ctx,'water',.18+t*.61,foam,y-7*Math.sin(t*Math.PI),34,23,1,s*(.5-q*1.47));
        film(ctx,'frostBlade',.16+.69*t,foam,y,23,12,.92,-s*.57);
        film(ctx,'bubble',.22+t*.53,foam+s*6,y-51*t+48*t*t,13,14,.92);
      }
    }else if(key==='mermaid'){
      for(let i=0;i<4;i++){
        const theta=i*2.4;
        film(ctx,'bubble',.03+.81*t,x+Math.cos(theta)*q*19,y+Math.sin(theta)*q*15-10*q,15-i,17-i,.94);
      }
    }else if(key==='nightqueen'){
      const side=x<200?1:-1;
      const px=x+side*(5+q*14),py=y-6-6*q;
      for(const s of [-1,1])
        film(ctx,'curse',.23+t*.57,px+s*q*15,py,37,18,1,s*(.62-q));
      lightPool(ctx,px,py,42,29,'#dd56fe',.89);
      eye(ctx,px,py,10+4*pulse(t),Math.sin(Math.PI*t**.65),q*tau);
    }else if(key==='lovegoddess'){
      film(ctx,'petals',t,x,y-q*8,49,47,1,-q);
    }else{
      film(ctx,'curse',.10+.67*t,x,y-8*q,40-15*t,47,.94,.51-.63*q);
    }
    ctx.restore();
  }
  function focusRay(ctx,x,y,q,time){
    const reach=6+17*(1-q);
    for(let i=0;i<3;i++){
      const phase=time*7+i*tau/3;
      film(ctx,'thunder',.16+.54*q,x+Math.cos(phase)*reach,y+Math.sin(phase)*reach*.68,12,18,.85*pulse(q),phase+1.57);
    }
    lightPool(ctx,x,y,7+27*q,7+27*q,'#58deff',.43+.55*q);
    film(ctx,'light',.18+.58*q,x,y,9+25*q,10+22*q,.95,time*3);
  }
  function contactGlint(ctx,hit,x,y,age){
    const q=clamp(age/(hit.heavy?.24:.175));
    if(q>=1||!hit.source)return;
    const a=Math.atan2(hit.y,hit.x);
    const key=hit.source;
    const shape=key==='nightqueen'?'curse':key==='selkie'?'water':key==='mermaid'?'bubble':
      key==='bride'?'rift':key==='lovegoddess'?'petals':key==='flagmaiden'?'leaves':
      key==='beamdrake'?'thunder':key==='wolves'?'steel':key==='tigers'?'shrapnel':null;
    if(shape){
      const spread=key==='nightqueen'?1-q:q;
      for(const sign of [-1,1]){
        const turn=key==='bride'?Math.PI*.5+sign*.31:a+sign*(.55+.52*spread);
        const length=(key==='flagmaiden'?25:17)*spread;
        film(ctx,shape,.16+.68*q,x+Math.cos(turn)*length,y+Math.sin(turn)*length+5*q*q,
          key==='mermaid'?12:22,key==='selkie'?20:12,.98*(1-q*q),turn);
      }
    }
    if(hit.thrust||hit.cut||key==='flagmaiden'||key==='tigers'||key==='wolves'){
      const streak=(q-.68)*(key==='flagmaiden'?31:19);
      film(ctx,'steel',.24+q*.52,x+Math.cos(a)*streak,y+Math.sin(a)*streak,27,10,.95*(1-q),a);
    }
    ctx.save();
    if(hit.heavy)film(ctx,'dust',q,x+hit.x*6*q,y+9,37,14,.83);
    if(hit.cut)film(ctx,'light',q,x-5*hit.y*(q-.4),y+5*hit.x*(q-.4),16+15*q,8,.94,a+1.21);
    else film(ctx,'light',q,x,y,hit.thrust?13:19,hit.thrust?21:16,.86,a+1.57);
    ctx.restore();
  }
  function paintFragments(ctx,events){
    if(!ready())return;
    const drawn=[],beats=[];
    for(const f of events){
      if(f.breath){
        const t=clamp(f.t/f.max),a=f.angle,royal=f.style.key==='dragonking';
        const x=f.x,y=f.y,dx=Math.cos(a),dy=Math.sin(a);
        const len=Math.hypot(x-f.breath.x,y-f.breath.y);
        const fade=1-ease((t-.30)/.69);
        const gap=clamp(len/55);
        lightPool(ctx,x,y,31+gap*23,20+gap*17,'#ff6521',fade*.91);
        if(royal){
          // Five short tongues fan past the victim; no trailing fire on
          // the near side of the open jaw.
          for(let j=-2;j<=2;j++){
            const u=clamp((t-Math.abs(j)*.033)*1.13),reach=(12+gap*7)*ease(u*2.8);
            const angle=a+j*.55;
            film(ctx,j%2?'flame':'flameJet',.20+.72*u,
              x+Math.cos(angle)*(reach+4),y+Math.sin(angle)*(reach+4),
              24+gap*9,14+gap*6,fade,angle);
          }
        }else{
          // A low jet races up the lane. Cinders hang above the scorched tile.
          const travel=5+ease(t*1.73)*21;
          film(ctx,'flameJet',.19+.71*t,x+dx*travel,y+dy*travel,33,13,fade,a);
          film(ctx,'embers',.26+.68*t,x+dx*travel,y+dy*travel-9*t,26,16,fade,a+.42);
          film(ctx,'flame',.21+.68*t,x,y-3,20,12,fade);
        }
      }
      if(f.kind==='strike'&&f.victims){
        const q=clamp((.94-f.t/f.max)/.42);
        ctx.save();ctx.globalAlpha*=q*q*(3-2*q);
        lastBreath(ctx,f);
        ctx.restore();
      }
      if(!f.motionEnd||beats.length>=7)continue;
      if(beats.some(o=>o.style.key===f.style.key&&Math.hypot(o.motionStart.x-f.motionStart.x,o.motionStart.y-f.motionStart.y)<17))continue;
      weaponBeat(ctx,f);beats.push(f);
    }
    for(let i=events.length-1;i>=0&&drawn.length<6;i--){
      const f=events[i];
      if(f.breath||f.kind!=='strike'||f.support||!f.style?.key)continue;
      const t=clamp(f.t/f.max),{x,y,style}=f;
      if(!t||t>.96||drawn.some(o=>Math.abs(o.x-x)<28&&Math.abs(o.y-y)<28))continue;
      const type=impactFamily(style);
      if(!['fire','earth','bow','metal','frost','thunder','claw','tide'].includes(type))continue;
      drawn.push(f);
      const theta=f.angle??0,reach=type==='earth'?29:type==='fire'?33:21;
      if(style.key==='ironwall'&&t<.72){
        const u=t/.72,fx=x+Math.cos(theta)*2,fy=y+Math.sin(theta)*2;
        lightPool(ctx,fx,fy,41,32,'#ffb959',.84*(1-u)**2);
        film(ctx,'steel',.18+u*.7,fx,fy,36,18,.98,theta);
        for(const side of [-1,1]){
          const a=theta+side*1.19,d=7+19*ease(u);
          film(ctx,'shrapnel',.19+.79*u,fx+Math.cos(a)*d,fy+Math.sin(a)*d-7*pulse(u),25,16,1-u*u,a+side*u);
        }
      }
      if((style.key==='archer'||style.key==='ranger')&&window.BattleArchery){
        const leaf=style.key==='ranger',bend=Math.sin(t*29)*.19*(1-t)**3;
        const direction=f.arrowEntry??theta;
        const sink=3*Math.sin(Math.min(1,t*7)*1.57);
        const fade=1-ease((t-.42)/.37);
        film(ctx,leaf?'leaves':'steel',Math.min(1,t*1.4),x,y,leaf?41:32,leaf?32:19,.96*fade,direction);
        window.BattleArchery.arrow(ctx,x+sink*Math.cos(direction),y+sink*Math.sin(direction),
          direction+bend,leaf?19:22,style.key,1.15,fade);
      }
      const piece={earth:'stone',fire:'embers',bow:'shrapnel',metal:'steel',frost:'ice',thunder:'thunder',claw:'dust',tide:'water'}[type];
      const heavy=type==='earth'||type==='frost',rise=type==='fire'||type==='thunder';
      const chip=type==='bow'||type==='metal';
      const amount=heavy?4:rise?3:2;
      for(let n=0;n<amount;n++){
        const u=clamp((t-n*.046)*1.28);
        if(!u||u>=1)continue;
        const dir=theta+(n-(amount-1)*.5)*(chip?.92:1.55);
        const d=reach*(.20+u*(n%2?.81:.64));
        const h=rise?u*(22+n*4):(heavy?16:9)*4*u*(1-u);
        const px=x+Math.cos(dir)*d,py=y+Math.sin(dir)*d*.78-h;
        const size=heavy?13:rise?24:18;
        film(ctx,piece,.12+u*.73,px,py,size,size*(chip?.53:1.08),
          (.92-u*u*.89)*(drawn.length>3?.61:1),dir+u*(n%2?2:-2));
      }
    }
  }

  function inspireTrail(ctx,e,x,time,bearing,tip){
    if(!standardCloth.naturalWidth)return;
    const life=e.buffUntil-time;
    const step=phase((e.motionState?.stride||0)/Math.PI);
    const swing=time-(e.attackPose?.at??-1);
    const cast=clamp((6-life)*2.23);
    const q=tip?clamp(swing/.24):cast<1?cast:step;
    const r=e.r;
    const sx=x-Math.cos(bearing)*r*.53,sy=e.y-r*1.45;
    const tx=tip?.x??(x+Math.cos(bearing)*r*1.25);
    const ty=tip?.y??(e.y-r*.69+Math.sin(bearing)*r);
    const ramp=ease(q);
    const bx=sx+(tx-sx)*ramp,by=sy+(ty-sy)*ramp-r*.57*Math.sin(q*Math.PI);
    ctx.save();
    if(tip||cast<1){
      film(ctx,'light',.25+.45*q,bx,by,24,29,.93,bearing);
      film(ctx,'petals',q,bx,by,31,14,.85,bearing);
    }
    const lift=tip?1.16:1;
    const scale=r*(tip?1.83:1.4);
    for(const side of [-1,1]){
      ctx.save();
      ctx.translate(x+side*r*(.97+.24*Math.sin(Math.PI*q)),e.y-r*lift);
      ctx.rotate(side*(-.48+.36*q));ctx.scale(side,1);
      ctx.globalAlpha*=clamp(life*3)*(.65+.28*Math.sin(Math.PI*q));
      ctx.drawImage(standardCloth,256,256,256,256,-scale*.30,-scale*.74,scale,scale);
      ctx.restore();
    }
    ctx.restore();
  }
  window.BattleMaterials=Object.freeze({ready,film,inspireTrail,paintGroundEvents,paintFragments,leadingHit,curseMark,gustSlip,terminalImpact,focusRay,contactGlint,choreography,hasTrack,paintFx,paintZone,paintStatus,paintBeautyBlessing,paintUnitEffect,
    featuredContact,paintMovement,paintCue,paintHarpyGather,paintWeaponContact,paintCloseContact,paintFootfall,keepsImpact,hasAccent,foregroundShot,paintProjectile:shotMotion});
})();

