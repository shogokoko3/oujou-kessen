// Articulated skeletons for the playable miniatures. Pixel data is read from
// the very same material as the hand, with the plinth and lettering omitted.
window.FieldFigures=(()=>{
'use strict';
// In the native sculpt's own axes (percent). Sign is the artist's facing.
// Leg line: split, knee height, near and far ankle x. Each joint has its
// own pivot and author-drawn contour. A space between groups delimits a bone.
const poses={
 knight:[-1,'blade',[49,62,29,62],'cut 57 37 51 34 56 26 69 0 76 0 64 27 70 29 64 38 59 46 50 46','cloth 65 49 63 40 100 31 100 100 78 79 69 69'],
 archer:[-1,'bow',[48,72,30,62],'bow 16 30 3 0 40 0 40 6 25 17 19 41 24 61 21 70 15 73 6 46','draw 68 51 52 38 59 38 75 47 73 56 55 47','cloth 72 64 77 51 100 71 100 100 78 99 69 65'],
 goblin:[1,'stab',[49,72,29,74],'jab 66 49 61 44 78 36 100 40 100 61 73 62 67 55','counter 27 44 0 29 24 29 37 40 35 58 0 70'],
 bomb:[1,'rock',null,'shard 35 50 0 0 40 0 37 49 16 61 0 54'],
 golem:[-1,'smash',[58,68,35,77],'punch 29 37 0 30 33 24 37 41 29 56 45 83 43 100 0 100','counter 67 20 54 0 100 0 100 50 76 42 68 28'],
 mermaid:[-1,'tide',null,'staff 50 40 0 10 38 29 52 42 18 53 0 50','tail 58 79 0 58 45 71 61 78 48 100 0 100'],
 dragon:[-1,'flight',null,'wing 56 55 36 0 100 0 100 33 74 48 60 57','pinion 45 57 0 55 30 56 47 51 50 70 36 100 0 100','bite 46 47 0 10 36 11 46 42 45 55 29 48 0 47'],
 skeletons:[-1,'blade',[54,82,39,68],'jab 37 46 0 23 18 31 39 40 42 53 29 60 0 40','cloth 73 50 71 41 100 55 100 98 82 78'],
 valkyrie:[1,'blade',[41,70,31,45],'cut 49 33 44 31 55 29 74 37 100 46 100 54 70 45 54 42 45 37','guard 28 32 0 13 26 19 34 33 25 57 0 63','cloth 62 57 59 49 100 39 100 83 79 82 56 63'],
 phoenix:[1,'flight',null,'wing 58 40 61 0 100 0 100 59 57 48','pinion 43 40 0 0 39 0 45 45 0 60','tail 49 63 0 65 46 57 100 65 100 100 0 100'],
 rider:[-1,'mount',[53,62,26,73],'lance 39 33 0 27 40 26 43 33 41 37 0 36','banner 48 25 46 2 99 0 100 24 48 20','cloth 61 32 65 24 100 26 100 57 64 41'],
 kraken:[1,'tide',null,'bite 50 19 43 0 100 0 100 45 62 53 50 28','spray 55 76 36 77 63 62 100 34 100 100 49 100'],
 spearimp:[1,'throw',[50,73,29,73],'lance 47 46 36 35 58 37 100 31 100 51 57 52 44 54 35 49'],
 wolves:[1,'hound',null,'paw 52 65 28 58 64 61 78 100 29 100'],
 skel3:[-1,'blade',[48,74,28,78],'cut 27 33 0 0 62 0 37 26 30 40 0 43'],
 harpy:[-1,'flight',null,'wing 48 33 42 13 100 0 100 69 67 51 45 49','paw 35 56 0 47 33 41 46 59 25 83 0 79'],
 harpies:[1,'flight',null,'wing 60 45 63 17 100 0 100 69 57 55','pinion 35 46 0 0 31 20 39 54 0 70'],
 ranger:[1,'bow',[47,74,31,64],'bow 81 32 56 0 100 0 100 73 60 76 75 54 80 40 72 35 73 15 56 7','draw 19 32 11 26 38 28 43 35 32 39 11 38','cloth 38 61 0 47 36 44 36 54 0 84'],
 mandrake:[1,'root',null,'petal 49 33 0 0 100 0 88 38 56 40 8 32','tail 54 76 6 75 52 68 99 75 100 100 0 100'],
 fairies:[1,'flight',null,'wing 42 48 0 0 24 0 43 40 50 61 0 81','lance 72 46 68 42 100 35 100 57 71 55'],
 brute:[1,'smash',[50,66,29,68],'club 50 19 0 0 100 0 100 26 80 30 59 19 52 10 40 17 23 30 0 26'],
 trident:[-1,'stab',[53,65,24,78],'lance 50 59 76 0 91 0 58 63 38 100 0 100 9 83 44 55'],
 nightwitch:[1,'flight',null,'wing 54 58 0 28 32 46 55 59 46 79 0 98','pinion 75 29 76 14 100 0 100 52 83 41 70 39','staff 61 24 63 8 100 0 76 20 68 32 55 25'],
 wargoddess:[1,'throw',null,'lance 55 18 27 0 100 0 100 20 73 18 55 23 32 30','cloth 41 56 0 41 27 46 39 58 20 74 0 78'],
 centaur:[1,'mount',[41,64,16,58],'lance 57 37 24 15 41 18 62 31 100 68 100 100 61 57 42 42'],
 necro:[-1,'cast',[54,81,50,72],'staff 49 48 0 22 38 34 55 52 27 50 0 45','book 70 52 65 47 100 30 100 64 77 65 67 60'],
 siren:[1,'float',null,'staff 62 23 72 0 100 0 100 24 73 27 60 31','pendant 15 45 0 14 17 26 19 48 23 76 0 83'],
 shadow:[1,'throw',[41,71,27,51],'jab 42 33 33 37 39 28 66 40 76 54 58 61 37 46','shard 78 67 80 42 100 31 100 96 58 100 60 75'],
 ninjamaster:[1,'blade',[53,74,35,72],'cut 51 54 0 0 22 0 62 53 59 59 45 54','counter 51 53 80 0 100 0 64 44 50 58 45 53'],
 ironwall:[-1,'smash',[49,65,34,76],'club 84 29 0 0 46 0 43 15 53 17 73 22 100 22 100 35 75 31 62 25 40 20 28 38 0 33','cloth 31 48 0 58 24 42 38 45 23 75 0 93'],
 twinblade:[-1,'blade',[55,78,37,74],'cut 78 13 0 0 100 0 100 21 69 18 57 11 15 6 0 13','counter 41 73 0 88 29 71 40 64 47 74 32 83 0 98'],
 selkie:[-1,'tide',null,'staff 54 24 0 0 42 10 58 23 41 26 0 16','spray 33 74 0 53 32 70 56 80 81 100 0 100'],
 shieldrider:[-1,'mount',[51,67,45,62],'lance 36 23 0 0 12 0 43 19 35 30 0 14','guard 67 37 70 18 100 10 100 81 76 80 61 41'],
 firedrake:[1,'beast',[50,72,19,65],'breath 81 27 80 23 92 8 100 0 100 40 86 37 79 30','wing 42 49 0 0 68 0 50 30 37 51 0 94','bite 60 37 63 20 100 0 100 43 77 36 58 51'],
 crimsonqueen:[-1,'throne',null,'staff 53 34 0 0 40 4 50 30 57 38 41 38 8 35 0 28'],
 deathmage:[1,'float',null,'staff 52 46 44 0 100 0 100 39 75 40 59 51 44 50','cloth 44 58 0 47 41 54 60 74 17 100 0 100'],
 interceptor:[-1,'lunge',[60,69,38,77],'lance 58 35 0 0 15 0 66 32 100 50 100 61 52 39 0 11','cloth 56 38 0 31 56 29 53 48 24 89 0 80'],
 sleeper:[1,'blade',null,'heave 62 42 53 24 68 29 73 46 69 99 57 100 57 53 46 44','cloth 35 56 0 45 30 41 29 77 38 100 0 100'],
 spiritgirl:[1,'float',null,'staff 54 27 48 0 100 0 78 25 55 36','spray 48 87 0 49 28 71 47 91 69 67 100 51 100 100 0 100'],
 paladin:[-1,'blade',[50,66,32,64],'cut 30 31 0 44 20 29 24 20 35 25 33 41 23 38 0 54','guard 66 32 59 22 83 18 89 47 83 82 64 63'],
 pigpal:[1,'hound',[40,73,17,62],'ear 42 24 0 0 39 0 44 27 32 37 5 38'],
 sorcerer:[1,'quake',null,'punch 38 53 23 54 38 46 45 59 51 100 17 100','counter 83 54 75 53 92 45 100 71 100 100 68 100 78 65'],
 moonhunter:[-1,'bow',null,'bow 25 37 0 0 50 0 50 5 32 11 28 23 24 49 23 53 0 66','draw 74 45 65 33 72 33 89 40 89 52 71 46'],
 beamdrake:[1,'flight',null,'pinion 39 42 0 0 41 0 41 42 9 79 0 95','wing 68 38 67 0 100 0 100 83 78 59 66 40','breath 64 35 61 32 69 35 91 83 100 100 76 100 78 81'],
 dragonking:[1,'flight',null,'wing 48 37 0 0 65 0 63 20 45 42 0 50','breath 84 42 80 38 100 42 100 100 60 100 78 67','bite 63 36 61 15 100 11 100 42 81 44 66 40'],
 lovegoddess:[1,'float',null,'bird 76 29 61 0 100 0 100 33 83 32 72 31','staff 49 38 48 32 66 36 83 22 94 27 76 41 45 46'],
 priestess:[1,'cast',null,'staff 66 32 61 22 100 19 100 53 74 51 61 34','counter 35 32 0 18 39 26 38 38 18 56 0 47'],
 skyvalk:[1,'flight',null,'wing 60 32 67 0 100 0 100 46 76 45 65 36','pinion 39 32 0 0 35 0 34 32 27 41 0 48','heave 54 51 48 43 60 43 71 72 70 100 52 100 51 66'],
 oneeye:[1,'smash',[52,68,27,60],'club 43 19 0 0 100 0 100 43 62 31 59 20 36 17 21 26 10 23'],
 chained:[1,'cast',null,'flail 51 31 44 21 100 0 100 51 63 42 48 37','cloth 43 59 46 50 97 43 100 100 63 100'],
 gunner:[-1,'gun',[51,83,26,74],'barrel 36 45 0 0 51 0 45 35 31 53 16 55 0 31'],
 summoner:[1,'cast',[57,77,38,68],'staff 65 41 55 0 100 0 100 43 69 53 58 46'],
 miasma:[-1,'float',null,'jab 44 30 0 0 43 0 44 26 52 32 21 40 0 36','spray 44 77 0 60 53 70 100 55 100 100 0 100'],
 flagmaiden:[1,'cast',[50,72,34,67],'banner 27 43 0 0 100 0 100 35 80 23 59 26 23 31 32 78 20 78','staff 62 43 56 43 74 30 94 30 72 48 57 53'],
 bride:[-1,'float',null,'staff 41 27 0 0 39 0 34 18 45 25 41 31 26 32 0 51','cloth 48 56 50 45 100 22 100 79 68 64 45 62'],
 underking:[1,'cast',null,'staff 73 47 74 32 100 27 100 68 75 66 68 52','counter 35 44 0 24 30 31 41 50 28 70 0 69'],
 earthgiant:[-1,'smash',[54,72,24,76],'punch 46 33 0 0 51 0 55 31 39 45 0 51'],
 beauty:[1,'cast',null,'staff 40 35 33 30 58 32 72 40 59 47 41 47'],
 nightqueen:[1,'cast',null,'staff 22 53 0 46 39 38 43 48 18 70 0 71','counter 80 51 62 49 97 44 100 75 65 69','doll 47 70 35 59 57 57 71 78 63 100 34 100 25 74'],
 tigers:[-1,'hound',[50,78,25,73],'paw 55 46 23 92 44 48 61 33 79 47 61 84 45 99'],
 whiteunit:[1,'lunge',[56,62,32,76],'cut 66 33 13 0 100 0 82 29 64 41 60 30 69 16 12 11','bird 21 30 0 2 30 16 38 49 0 46'],
 scoutunit:[1,'float',null,'barrel 47 82 29 64 60 77 100 71 100 100 24 100'],
 blackunit:[1,'smash',[53,73,31,83],'punch 34 45 27 34 49 48 60 100 0 100 0 68'],
 dragonrider:[-1,'flight',null,'wing 69 35 64 12 100 0 100 78 76 56 66 47','lance 42 26 0 0 24 0 42 21 61 42 48 36 0 8','bite 39 43 0 26 34 29 42 44 9 78 0 70'],
 songmaid:[-1,'tide',null,'staff 33 36 0 33 35 26 42 34 34 43 0 55','book 70 39 59 0 100 0 95 46 71 48','tail 56 77 0 42 26 62 66 79 82 100 0 100'],
 snowhealer:[-1,'cast',[51,84,37,65],'bird 28 22 0 0 44 0 34 25 0 30','staff 75 42 76 0 100 0 93 54 79 100 66 100'],
 soulchooser:[1,'cast',null,'pendant 67 5 67 0 100 0 100 94 53 85 45 31 50 20'],
 harvestblade:[1,'blade',null,'cut 34 60 17 55 45 55 100 63 100 71 30 63 16 63','cloth 29 50 0 25 27 37 31 49 22 71 0 72'],
 crimsonblade:[-1,'blade',[56,68,43,78],'cut 44 42 42 30 55 35 44 54 0 100 0 77 23 51','cloth 42 35 0 15 43 28 34 51 0 65'],
 commander:[1,'brass',[57,74,44,78],'horn 62 24 57 21 72 6 92 0 100 0 100 21 71 32 60 33','cloth 45 32 0 24 39 30 43 42 15 97 0 100'],
 heavymech:[-1,'gun',null,'barrel 51 39 0 9 46 28 59 37 55 49 0 25','barrel 39 51 0 27 43 45 55 56 0 56'],
 whitemech:[1,'mount',[55,66,26,74],'lance 51 27 23 37 61 20 92 0 100 0 100 10 58 27 27 49','cloth 42 28 0 15 40 24 39 42 12 62 0 58'],
 redmech:[-1,'lunge',[54,62,30,78],'punch 57 35 0 0 42 0 59 20 49 44 0 57'],
 demonblade:[1,'blade',[50,75,41,67],'cut 65 60 53 46 66 48 100 80 100 100 83 92 55 64','spirit 26 49 0 0 100 0 100 32 71 31 48 25 30 50 0 73'],
 arkprincess:[-1,'cast',null,'orb 27 32 0 0 51 0 45 33 24 51 0 47','cloth 73 60 76 40 100 17 100 100 84 88'],
 chargemage:[-1,'gun',null,'orb 24 71 0 47 29 44 48 60 37 91 0 100','cloth 61 36 62 0 100 0 100 56 74 41'],
 cannon:[1,'tower',null,'muzzle 50 46 29 27 67 29 69 60 54 69 34 62'],
 watch:[1,'tower',null,'bow 74 29 60 18 76 0 100 0 100 40 59 36'],
 skeltower:[1,'tower',null,'lid 4 36 0 0 99 0 76 17 30 24 0 54'],
 mandratower:[1,'tower',null,'petal 43 55 0 0 65 0 60 27 47 59 0 59','counter 69 58 66 5 100 0 100 54 59 65 55 31'],
 speartower:[1,'tower',null,'lance 39 26 28 0 100 0 100 21 67 15 38 32'],
 wolftower:[-1,'tower',null,'paw 41 46 21 55 41 39 56 54 45 92 29 100 16 79'],
 mermtower:[1,'tower',null,'spray 50 47 31 27 71 27 69 65 51 74 31 65'],
 hextower:[1,'tower',null,'lens 50 20 0 0 100 0 100 37 52 32 0 39'],
 magtower:[1,'tower',null,'shard 47 13 22 0 80 0 76 25 26 26'],
 wartower:[1,'tower',null,'banner 32 16 32 0 100 0 100 46 45 51 33 41'],
 doomtower:[1,'tower',null,'orb 51 24 21 0 78 0 81 34 65 47 28 45 21 31'],
 blesstower:[1,'tower',null,'drop 71 54 64 42 77 39 80 71 63 71'],
 redtower:[-1,'tower',null,'barrel 46 44 0 24 46 23 52 61 0 67'],
 fireball:[1,'spell',null,'meteor 44 54 0 0 100 0 100 74 48 84 21 69 0 64'],
 thunder:[1,'spell',null,'bolt 48 50 0 0 100 0 100 51 50 52 0 46'],
 bigthunder:[1,'spell',null,'bolt 50 56 21 0 81 0 58 38 53 85 36 99 34 63 46 42'],
 poison:[1,'spell',null,'vapor 35 51 0 0 69 0 52 25 40 59 0 51'],
 gust:[1,'spell',null,'gale 63 43 0 0 42 0 62 31 45 66 100 91 100 100 0 100'],
 impcall:[1,'spell',null,'rift 71 52 51 38 75 25 100 27 100 87 65 79 27 84 23 67 45 52'],
 hellfire:[1,'spell',null,'blaze 35 71 0 0 47 0 35 48 24 62 43 100 0 100','flare 66 72 55 0 100 0 100 100 50 100 77 59 71 31'],
 whirlwind:[1,'spell',null,'gale 54 40 0 0 100 0 100 47 7 63 0 49'],
 bonerite:[1,'spell',null,'rise 44 68 0 0 56 0 60 60 78 80 25 87 0 69'],
 healarrow:[1,'spell',null,'bolt 50 51 0 0 100 0 100 49 72 52 51 61 33 52 0 47'],
 judgement:[1,'spell',null,'storm 60 28 0 0 100 0 100 52 75 48 43 40 18 71 15 51'],
 portal:[1,'spell',null,'rift 39 53 0 26 39 25 55 37 96 54 70 54 59 51 57 100 41 100 21 77 0 61'],
 ward:[1,'spell',null,'glint 44 55 0 0 63 0 74 19 24 100 0 100'],
 flamepillar:[1,'spell',null,'flare 51 84 20 0 80 0 78 52 62 88 33 88 34 63'],
 seal:[1,'spell',null,'glint 50 50 34 37 59 23 81 40 73 68 29 77 23 55']
};
// Multi-figure sculptures: isolate one member at its own native texel density.
// The formation logic still determines the number and placement of actors.
const members={
 goblin:['42 81 49 71 54 67 47 60 48 55 56 49 60 49 59 43 65 46 72 36 82 36 89 43 99 38 100 100 42 100','0 38 39 39 43 47 48 47 46 54 46 69 42 77 32 100 0 100'],
 mermaid:['0 60 14 55 29 56 27 29 40 29 43 37 49 30 56 21 66 26 77 40 76 45 100 57 100 100 0 100'],
 skeletons:['0 54 9 54 25 62 34 56 40 54 44 55 44 46 49 39 56 36 63 42 64 56 71 61 77 66 84 69 100 74 100 100 0 100 0 76 18 71 24 68 10 63'],
 spearimp:['40 89 48 76 54 71 53 63 57 61 53 54 64 56 69 49 80 47 82 54 91 53 87 65 100 64 100 100 41 100','0 30 38 29 44 36 40 40 45 41 46 54 43 60 43 72 39 92 23 91 23 100 0 100'],
 wolves:['28 54 38 36 42 30 49 29 50 22 60 27 71 28 70 40 77 52 76 83 67 84 65 100 30 100 29 70'],
 skel3:['17 30 30 12 46 0 57 0 44 19 62 16 72 36 74 53 69 61 84 74 80 85 79 100 18 100 28 79 34 59 31 49 29 38 21 36'],
 harpy:['0 47 32 38 34 42 41 46 47 48 63 54 80 61 100 68 100 100 0 100'],
 harpies:['0 31 13 42 21 46 30 45 38 49 45 39 56 38 63 48 71 45 85 46 100 31 100 100 0 100'],
 mandrake:['4 26 15 7 39 0 82 0 91 31 82 34 80 29 67 35 80 39 72 60 66 60 74 78 66 82 64 100 31 100 19 82 29 62 35 59 29 43 28 29 20 24'],
 fairies:['21 43 30 37 39 37 31 15 45 20 53 30 60 25 77 26 75 42 100 39 100 52 70 53 63 64 51 67 45 66 40 66 30 72 34 59 26 62 25 53 34 48'],
 summoner:['0 15 29 16 35 26 47 24 55 23 57 33 46 45 51 61 48 77 48 79 40 85 44 98 44 100 0 100','43 93 50 83 55 80 50 73 54 59 60 48 56 44 64 31 73 30 79 38 86 33 100 33 100 100 43 100'],
 tigers:['0 0 45 0 47 20 56 32 59 41 56 54 72 65 78 80 91 89 96 100 0 100','46 0 100 0 100 87 83 87 79 75 79 64 60 56 57 54 60 41 57 30 47 19']
};
// A second sculpt in a formation may have the weapon in the other hand.
const partner={
 goblin:[1,'stab',[50,76,37,69],'cut 30 48 0 36 28 43 43 64 45 83 0 71'],
 spearimp:[-1,'throw',[51,75,37,75],'lance 66 36 0 17 48 27 76 32 89 47 54 46 0 31'],
 summoner:[1,'cast',null,'staff 67 34 64 21 78 0 100 0 100 31 80 47 63 40','cloth 52 59 50 55 100 65 100 100 30 100'],
 tigers:[1,'hound',null,'punch 51 28 32 17 56 20 100 12 100 43 67 49 35 35','paw 56 64 31 55 81 53 100 73 100 100 56 98']
};
// Distance controls the stride. Each track describes how this particular
// sculpt carries its weight and the time it needs to follow through.
// [locomotion, stride or wing rate, release point, recovery seconds, reach]
const tracks={
 knight:['march',1,.71,.41,1],archer:['stalk',.91,.88,.31,.82],goblin:['scurry',1.14,.65,.22,1.14],
 bomb:['tumble',1,.67,.23,.83],golem:['knuckle',.84,.74,.56,1.12],mermaid:['surf',3.9,.78,.36,1],
 dragon:['soar',5.35,.71,.4,.92],skeletons:['shuffle',1.17,.63,.25,.88],valkyrie:['fence',.99,.67,.5,1.18],
 phoenix:['rise',4.65,.68,.47,1.03],rider:['gallop',.92,.69,.44,1.24],kraken:['coil',4.2,.59,.42,1.22],
 spearimp:['scurry',1.07,.82,.24,.86],wolves:['bound',1.01,.62,.32,1.04],skel3:['shuffle',1.06,.66,.28,1.03],
 harpy:['beat',8.6,.66,.28,1.1],harpies:['beat',7.7,.72,.3,1],ranger:['spring',1.03,.83,.24,1],
 mandrake:['hop',1.2,.56,.27,1.1],fairies:['flutter',13.8,.78,.21,.93],brute:['haul',.93,.57,.46,.92],
 trident:['fence',.89,.69,.39,1.23],nightwitch:['soar',6.2,.81,.38,.93],wargoddess:['robe',.85,.83,.43,1.09],
 centaur:['gallop',1.07,.65,.38,1.1],necro:['march',.91,.81,.31,.83],siren:['sway',3.2,.76,.44,1.03],
 shadow:['spring',1.22,.73,.25,1.11],ninjamaster:['fence',1.14,.58,.34,1.14],ironwall:['haul',.81,.64,.61,1],
 twinblade:['stalk',1.01,.53,.35,.97],selkie:['surf',4.95,.75,.37,.88],shieldrider:['gallop',.85,.68,.42,.94],
 firedrake:['prowl',.88,.78,.48,.92],crimsonqueen:['throne',2.4,.81,.46,.92],deathmage:['sway',2.76,.75,.45,1],
 interceptor:['spring',1.16,.66,.38,1.18],sleeper:['kneel',.69,.63,.57,1],spiritgirl:['rise',4.17,.74,.3,.86],
 paladin:['march',.86,.7,.41,1.06],pigpal:['bound',1.13,.57,.29,1.19],sorcerer:['knuckle',.94,.64,.56,.9],
 moonhunter:['sway',2.58,.92,.46,1.1],beamdrake:['soar',4.25,.84,.52,1.1],dragonking:['soar',3.62,.78,.62,1.2],
 lovegoddess:['sway',3.64,.72,.37,.92],priestess:['robe',.78,.81,.46,.93],skyvalk:['rise',5.8,.59,.44,1.16],
 oneeye:['haul',.75,.58,.68,1.14],chained:['robe',1.08,.69,.42,1],gunner:['stalk',.85,.86,.46,1.15],
 summoner:['march',.95,.8,.42,.9],miasma:['sway',3.12,.61,.39,1.16],flagmaiden:['spring',.96,.68,.32,1.12],
 bride:['sway',2.22,.57,.59,1.26],underking:['robe',.7,.65,.49,1.22],earthgiant:['knuckle',.69,.68,.7,1.23],
 beauty:['robe',.92,.77,.41,.89],nightqueen:['robe',1.01,.8,.38,1.02],tigers:['bound',.92,.65,.31,1.17],
 whiteunit:['spring',1.09,.7,.36,1.1],scoutunit:['sway',5.3,.86,.32,.91],blackunit:['knuckle',.82,.65,.54,1.2],
 dragonrider:['soar',5.03,.68,.4,1.08],songmaid:['surf',3.52,.83,.44,.84],snowhealer:['march',.76,.79,.37,.76],
 soulchooser:['robe',.74,.78,.57,.87],harvestblade:['kneel',.95,.69,.46,1.23],crimsonblade:['fence',1.06,.58,.4,1.16],
 commander:['march',.88,.84,.36,.95],heavymech:['engine',1,.9,.47,1.26],whitemech:['gallop',.99,.67,.47,1.18],
 redmech:['spring',.81,.57,.38,1.15],demonblade:['fence',.91,.64,.51,1.24],arkprincess:['robe',.81,.86,.44,.8],
 chargemage:['robe',1.02,.91,.48,1.18]
};
// Ankles in the unmirrored sculpt. The moving knee stays between hip and boot.
// Distance each foot comes in from a wide display pose at walking pace.
const stance={knight:.119,paladin:.105,ironwall:.108,earthgiant:.074,brute:.117,
  archer:.052,goblin:.094,spearimp:.089,skel3:.081,skeletons:.056,flagmaiden:.076,
  golem:.053,blackunit:.07,whiteunit:.078,redmech:.063,trident:.082};
const shoes={
 knight:[10,68],archer:[16,70],goblin:[14,82],golem:[20,76],skeletons:[36,65],
 valkyrie:[27,59],rider:[12,89],spearimp:[18,78],skel3:[26,77],ranger:[14,50],
 brute:[17,82],ironwall:[30,87],twinblade:[38,84],shieldrider:[38,55],
 firedrake:[13,75],paladin:[18,66],pigpal:[15,55],flagmaiden:[27,69],earthgiant:[15,74]
};
// A second hinge beyond the first joint lets knees flex, flight feathers
// trail behind the leading edge and long fabric turn after the shoulders.
function distal(name,l,t,r,b,u,v,ankle){
  const leg=name==='legL'||name==='legR';
  const sail=name==='wing'||name==='pinion'||name==='banner';
  if(!leg&&!sail&&!['cloth','tail','spray','petal','spirit'].includes(name))return null;
  const horizontal=!leg&&(sail||r-l>1.28*(b-t));
  const end=horizontal?(r-u>u-l?r:l):(b-v>v-t?b:t);
  const pivot=horizontal?u:v;
  const axis=leg?v+(b-v)*.46:pivot+(end-pivot)*.53;
  const joint=horizontal?[axis,(t+b)*.5]:[leg?(u+ankle)*.5:(l+r)*.5,axis];
  const from=horizontal?l:t,to=horizontal?r:b;
  if(axis-from<3||to-axis<3)return null;
  const seam=Math.round(axis-from),overlap=Math.ceil((to-from)*.054);
  const rect=(a,z)=>horizontal?[a,0,z-a,b-t]:[0,a,r-l,z-a];
  const parts=[rect(0,seam+overlap),rect(seam-overlap,to-from)];
  if(end<pivot)parts.reverse();
  return {joint,parts};
}
function bend(g,part,angle){
  const {layer,u,v,l,t,split}=part;
  if(!split||Math.abs(angle)<.012){g.drawImage(layer,l-u,t-v);return}
  const [[x,y,w,h],[a,b,c,d]]=split.parts,[jx,jy]=split.joint;
  g.drawImage(layer,x,y,w,h,x+l-u,y+t-v,w,h);
  g.translate(jx-u,jy-v);g.rotate(angle);
  g.drawImage(layer,a,b,c,d,a+l-jx,b+t-jy,c,d);
}
// Collar positions are on the isolated sculpt, not the full squad sheet.
const collars={
 knight:[42,28,12],archer:[63,40,14],goblin:[58,42,21],skel3:[51,36,14],
 valkyrie:[54,28,12],ranger:[47,29,13],brute:[50,24,12],twinblade:[41,46,11],
 paladin:[48,23,12],pigpal:[67,51,24],moonhunter:[65,35,10],necro:[55,33,11],
 wargoddess:[48,26,10],chained:[39,31,12],priestess:[50,36,14],flagmaiden:[47,48,11],
 snowhealer:[46,32,12],harvestblade:[51,27,12],crimsonblade:[52,26,11],arkprincess:[63,28,13]
};
const archery={
  // limb tips, serving point, grip and arrowhead
  archer:[[39,3],[19,68],[54,43],[16,30],[1,19]],
  ranger:[[56,4],[67,68],[36,32],[81,32],[99,26]],
  moonhunter:[[49,4],[20,54],[64,39],[25,37],[10,10]]
};
function stringBow(g,rig,hand,bow,draw,hit){
  const {w,h,key}=rig;
  const [top,bottom,nock,,tip]=archery[key];
  function point([x,y],[u,v,rot,dx,dy]){
    const px=x*.01*w-u,py=y*.01*h-v;
    return [u+dx*w+px*Math.cos(rot)-py*Math.sin(rot),v+dy*h+px*Math.sin(rot)+py*Math.cos(rot)];
  }
  const a=point(top,bow),b=point(bottom,bow),hold=point(nock,hand);
  const tension=clamp(.17+draw*.83-hit*1.4);
  const anchor=a.map((v,i)=>(v+b[i])*.5*(1-tension)+hold[i]*tension);
  g.save();g.strokeStyle='#ffe8ba';g.lineWidth=w*.009;g.beginPath();
  g.moveTo(...a);g.lineTo(...anchor);g.lineTo(...b);g.stroke();
  if(draw>.05&&hit<.35){
    const head=point(tip,bow);
    g.globalAlpha*=clamp(draw*3);
    g.translate(...anchor);
    g.rotate(Math.atan2(head[1]-anchor[1],head[0]-anchor[0]));
    const len=Math.hypot(head[0]-anchor[0],head[1]-anchor[1]);
    g.fillStyle='#5d3219';g.fillRect(0,-.011*w,len,.024*w);
    g.fillStyle='#ffe6a1';g.fillRect(0,-.01*w,len,.009*w);
    g.beginPath();g.moveTo(len+.055*w,0);g.lineTo(len-.04*w,-.031*w);g.lineTo(len-.04*w,.031*w);g.fill();
  }
  g.restore();
}
// Recess the socket beneath a moving limb. Fill only interior cutouts with
// matching material sampled from the two faces of the seam at assembly.
function bridge(g,w,h,source){
  const pixels=g.getImageData(0,0,w,h),d=pixels.data;
  for(const [lines,length,step,offset] of [[w,h,4*w,4],[h,w,4,w*4]]){
    const limit=Math.round(length*.225);
    for(let n=0;n<lines;n++){
      let last=-1,base=n*offset;
      for(let i=0;i<length;i++){
        const b=base+i*step;
        if(d[b+3]<185)continue;
        const gap=i-last;
        if(last>=0&&gap>1&&gap<=limit){
          const a=base+last*step;
          for(let j=1;j<gap;j++){
            const dest=a+j*step,amt=j/gap;
            if(d[dest+3]>117||source[dest+3]<155)continue;
            for(let k=0;k<3;k++)d[dest+k]=.8*(d[a+k]*(1-amt)+d[b+k]*amt);
            d[dest+3]=245;
          }
        }
        last=i;
      }
    }
  }
  g.putImageData(pixels,0,0);
}
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const cache=new Map();
const waiting=new Map();
const surface=(w,h)=>{
  if(typeof OffscreenCanvas!=='undefined'&&OffscreenCanvas.prototype.transferToImageBitmap)return new OffscreenCanvas(w,h);
  const v=document.createElement('canvas');v.width=w;v.height=h;return v;
};
// Freeze each native layer once. Repeated units borrow the same set of
// textures, even when several summoning towers are active.
const freeze=surface=>surface.transferToImageBitmap?.()??surface;
function release(rigs){
  for(const rig of rigs){
    rig.body.close?.();
    for(const part of rig.bones)part.layer.close?.();
  }
}
function contour(outline,w,h){
  const p=new Path2D();
  for(let j=0;j<outline.length;j+=2){
    const x=outline[j]*w*.01,y=outline[j+1]*h*.01;
    if(j)p.lineTo(x,y);else p.moveTo(x,y);
  }
  p.closePath();return p;
}
// The second file is the helmeted lancer at the left of the same miniature.
// Paint greaves behind his coat before isolating the arm and polearm.
const fileGuard='5 28 8 14 10 14 14 27 11 32 11 42 15 37 21 38 25 44 23 51 29 53 31 61 23 64 24 76 7 76 7 62 4 54 8 49 8 32';
const fileRig=[-1,'stab',[48,80,31,64],'lance 23 62 0 4 28 0 38 19 31 31 27 53 36 57 32 70 10 73'];
function extract(img,key,member,index){
  const guard=member===fileGuard;
  const width=img.naturalWidth>>1,height=img.naturalHeight;
  const points=member?.split(' ').map(Number);
  const x=points?points.filter((_,i)=>!(i%2)):[0,100];
  const y=points?points.filter((_,i)=>i%2):[0,100];
  const x0=Math.floor(Math.min(...x)*.01*width),y0=Math.floor(Math.min(...y)*.01*height);
  const w=Math.ceil(Math.max(...x)*.01*width)-x0,h=Math.ceil(Math.max(...y)*.01*height)-y0;
  const body=surface(w,h),g=body.getContext('2d');
  g.save();g.translate(-x0,-y0);
  if(points)g.clip(contour(points,width,height));
  // The CSS silhouette also trims the atlas gutters in the deck.
  const clip=outlines[key];
  if(clip)g.clip(contour(clip,width,height));
  g.drawImage(img,0,0,width,height,0,0,width,height);
  g.globalCompositeOperation='source-atop';
  g.drawImage(img,width,0,width,height,0,0,width,height);
  g.restore();
  if(guard){
    g.save();g.globalCompositeOperation='destination-over';
    g.drawImage(img,width*.302,height*.792,width*.45,height*.208,w*.19,h*.628,w*.68,h*.37);
    g.restore();
    // Keep the shaft continuous above the grip, trimming the foreground sword.
    g.save();g.globalCompositeOperation='destination-out';
    g.beginPath();g.moveTo(0,h*.664);g.lineTo(.78*w,h*.77);g.lineTo(.73*w,h);g.lineTo(0,h);g.fill();
    g.restore();
    g.save();g.globalCompositeOperation='destination-over';
    g.drawImage(img,width*.302,height*.792,width*.45,height*.208,w*.19,h*.64,w*.68,h*.36);
    g.restore();
  }
  // Tint the woven red cloth once, before cutting the mantle and the joints.
  // Leave brass, bone, skin shadows and translucent edges untouched.
  if(key==='skeletons'&&index===0){
    const pixels=g.getImageData(0,0,w,h),d=pixels.data;
    for(let p=0;p<d.length;p+=4){
      const r=d[p],green=d[p+1],blue=d[p+2];
      if(!d[p+3]||r<=green*1.37||r<=blue*1.28||green>blue*1.55+14)continue;
      const sat=r-Math.min(blue,green);
      d[p]=r-.84*sat;d[p+1]=green+.52*sat;d[p+2]=r+.24*sat;
    }
    g.putImageData(pixels,0,0);
  }
  const [side,style,feet,...segments]=guard?fileRig:(index&&partner[key])||poses[key],bones=[];
  // The taut string is solved from the moving bow tips and draw hand below.
  if(key==='archer'){
    g.save();g.globalCompositeOperation='destination-out';g.scale(w/100,h/100);
    g.beginPath();g.moveTo(39.5,2);g.lineTo(49.5,30);g.moveTo(19,69);g.lineTo(30,61);
    g.moveTo(1,18);g.lineTo(12,23);
    g.lineWidth=2.6;g.stroke();g.restore();
  }
  const backing=/^(harvestblade|ninjamaster|trident|centaur|sleeper|twinblade|ironwall|archer|earthgiant|moonhunter|golem|sorcerer|ranger|dragon|kraken|arkprincess|wargoddess|flagmaiden|knight|brute|crimsonblade)$/.test(key)
    ?g.getImageData(0,0,w,h).data:null;
  function hinge(name,cx,cy,outline){
    const path=contour(outline,w,h);
    const X=outline.filter((_,i)=>!(i%2)),Y=outline.filter((_,i)=>i%2);
    const l=Math.floor(Math.min(...X)*w*.01),r=Math.ceil(Math.max(...X)*w*.01);
    const t=Math.floor(Math.min(...Y)*h*.01),b=Math.ceil(Math.max(...Y)*h*.01);
    const layer=surface(r-l,b-t),p=layer.getContext('2d');
    p.translate(-l,-t);p.clip(path);p.drawImage(body,0,0);
    const u=cx*w*.01,v=cy*h*.01;
    // A short mortise keeps the shoulder, wrist or ankle attached even at
    // the extremes of the swing. The rest of the part exists only once.
    g.save();g.globalCompositeOperation='destination-out';g.clip(path);
    const socket=g.createRadialGradient(u,v,0,u,v,Math.min(w,h)*(name.startsWith('leg')?.19:name==='head'?.105:.173));
    socket.addColorStop(0,'transparent');socket.addColorStop(.62,'#0003');socket.addColorStop(1,'black');
    g.fillStyle=socket;g.fillRect(l,t,r-l,b-t);g.restore();
    const ankle=(shoes[key]?.[name==='legL'?0:1]??cx)*w*.01;
    bones.push({name,u,v,l,t,ankle,split:distal(name,l,t,r,b,u,v,ankle),layer:freeze(layer)});
  }
  for(const line of segments){
    const [name,...nums]=line.split(' ');
    const [cx,cy,...outline]=nums.map(Number);
    hinge(name,cx,cy,outline);
  }
  const neck=collars[key];
  if(neck&&!index){
    const [x,y,r]=neck;
    const top=Math.max(0,key==='priestess'?0:y-2*r);
    hinge('head',x,y,[x-r,y-r*.48,x-r,top,x+r,top,x+r,y-r*.48,x+r*.5,y+1,x-r*.58,y+1]);
  }
  if(backing)bridge(g,w,h,backing);
  if(feet){
    const [mid,top,near,far]=feet;
    hinge('legL',near,top,[0,top+4,near,top-5,mid,top+4,mid,100,0,100]);
    hinge('legR',far,top,[mid,top+4,far,top-5,100,top+4,100,100,mid,100]);
  }
  return {body:freeze(body),w,h,key,track:tracks[key]||[style,1,.78,.36,1],side,style,bones,guard,duelist:key==='knight',backPaw:key==='tigers'&&index===1};
}
// Explicit crops for slivers from adjoining sculptures. Values are shared
// with the gallery's CSS clip-paths at native coordinates.
const outlines={"skyvalk":[0,0,11,0,21,2.8,34,1.8,42,0,100,0,100,100,0,100],
 "poison":[0,5,44,5,55,6,62,4,66,1.5,66,5,69,10,100,11,100,100,0,100],
 "beamdrake":[0,0,100,0,100,91,96,94,91,96,96,100,0,100],
 "redmech":[0,0,100,0,100,100,0,100,0,57,5,43,0,34],
 "whiteunit":[0,0,100,0,92,24,92,48,100,75,100,78,89,77,83,100,0,100],
 "whitemech":[0,4,65,4,86,0,100,0,100,29,93,44,93,69,49,94,26,100,0,100,0,77,8,76,1,62,0,47],
 "dragonking":[0,0,100,0,100,92,95,96,88,98,75,98.7,66,97.5,62,95,56,100,0,100],
 "judgement":[0,46,14,21,31,8,41,5,54,0,100,0,100,100,0,100],
 "demonblade":[0,0,27,0,56,4,75,0,100,0,100,100,0,100],
 "fairies":[0,0,100,0,100,100,41,100,34,94,29,100,0,100],
 "ward":[0,0,100,0,94,22,100,47,100,100,0,100],
 "wargoddess":[0,0,27,2,53,9,73,4,100,4,100,100,0,100],
 "chargemage":[0,0,100,0,100,44,94,62,94,100,0,100],
 "archer":[0,0,90,0,90,60,100,78,100,100,0,100],
 "firedrake":[0,0,100,0,100,39,91,51,94,74,100,82,100,100,0,100],
 "interceptor":[0,0,100,0,100,100,16,100,9,73,0,48],
 "paladin":[0,0,100,0,98,28,100,55,100,100,0,100],
 "whirlwind":[0,0,100,0,100,88,89,100,0,100],
 "gunner":[0,2,23,2,37,8,100,8,100,100,0,100],
 "beauty":[0,2.2,100,2.2,100,100,0,100,0,78,3,63,0,50],
 "speartower":[0,0,100,0,100,100,4,100,5,55,0,48],
 "selkie":[0,0,100,0,100,100,0,100,0,49,10,45,3,43,8,41,0,39,6,37,0,33],
 "ironwall":[0,0,100,0,100,37,85,51,93,72,100,92,100,100,0,100]};
let active=new Set(),epoch=0;
function prepare(key){
  if(!poses[key]||cache.has(key))return;
  if(waiting.has(key))return waiting.get(key);
  const img=new Image();img.decoding='async';img.src=figureTexture(key);
  const job=img.decode().then(()=>{
    if(!active.has(key))return;
    const variants=members[key]||[null];
    if(key==='skeletons'){cache.set(key,[variants[0],fileGuard].flatMap(member=>[0,1].map(team=>extract(img,key,member,team))));return}
    cache.set(key,variants.map((part,i)=>extract(img,key,part,i)));
  }).catch(()=>{}).finally(()=>waiting.delete(key));
  waiting.set(key,job);return job;
}
function collect(deck){
  const keep=new Set(deck);
  for(const k of keep){
    const card=CARDS[k],s=card?.stats;
    for(const child of [card?.summon?.key,s?.summon?.key,s?.deathSummon?.key,s?.transform]){
      if(poses[child])keep.add(child);
    }
  }
  return keep;
}
function warm(deck){
  active=collect(deck);
  const generation=++epoch;
  for(const [k,rigs] of cache)if(!active.has(k)){
    release(rigs);cache.delete(k);
  }
  // Limit simultaneous decode and joint assembly on mobile. Shared texture
  // URLs let a previewed unit reuse the browser's decoded source.
  const entries=[...active].filter(k=>!cache.has(k));
  async function lane(){
    while(entries.length&&epoch===generation){
      await prepare(entries.shift());
      if(entries.length)await new Promise(r=>setTimeout(r,0));
    }
  }
  return Promise.all([lane(),lane()]);
}
function get(e){
  const a=cache.get(e.key);
  if(!a){
    if(poses[e.key]&&!active.has(e.key)){active.add(e.key);prepare(e.key)}
    return null;
  }
  if(e.key==='skeletons')return a[(e.team===1?1:0)+((e.formationIndex||0)%3?2:0)];
  return a[(e.formationIndex||0)%a.length];
}

// Rotations are local to the actual weapon, hand or wing, never a scale of
// the artwork. Windup, contact and return use the simulation's attack time.
const weights={blade:.28,stab:.21,smash:.37,mount:.14,flight:.16,beast:.17,gun:.19,brass:.23,quake:.25,
 cast:.22,bow:.13,throw:.31,float:.14,tide:.21,lunge:.25,root:.09,rock:.22,throne:.08,hound:.18};
function pose(g,rig,x,y,size,flip,t,state,brace,hit,rest,isCrowd=false,fall=0,mask=false,turn=0,heading=null,rank=0,hips=hit,heel=hit){
  const {w,h,body,bones,side,style,key,track}=rig;
  const [gait,rate,,,reach]=track;
  const tower=style==='tower',spell=style==='spell',staticBase=tower||spell;
  const winged=['rise','beat','flutter','soar'].includes(gait),swim=gait==='coil'||gait==='surf';
  const air=winged||gait==='sway'||swim||gait==='throne'||gait==='engine';
  const heavy=gait==='haul'||gait==='knuckle',run=gait==='bound'||gait==='gallop';
  const stride=state?.stride||0,phase=stride*(air?1:rate)+rank*2.2;
  const pace=staticBase?0:(state?.pace||0)*(1-.91*brace)*(1-hit*.81);
  const travel=state?.travelFacing??state?.facing??0;
  const vertical=Math.sin(travel),horizontal=Math.cos(travel)*flip;
  const step=Math.sin(phase)*pace,cycle=Math.cos(phase)*pace,load=pace*(.5-.5*Math.cos(phase*2));
  const beat=Math.sin(t*(heavy?2.47:3.37)),live=t!==0;
  const strength=(weights[style]||.1)*reach,kick=hit-.65*brace-.24*rest;
  const stroke=air?t*rate+.089*stride:phase;
  const fan=Math.sin(stroke)+.18*Math.sin(stroke*2);
  const floating=air?Math.sin(stroke-1.03):0;
  const yaw=staticBase?0:vertical*pace*(air?.106:.055);
  const scale=size/Math.max(w,h);
  const lunge=heading==null?0:Math.sin(heading)*(.032*hit-.022*brace);
  // Distribute the stride along the current heading. The head counters the
  // tilt and the load transfers onto the planted leg before release.
  let rise=.029*load,sway=.018*cycle,pitch=.029*step,drive=0;
  switch(gait){
    case 'march':sway=.023*cycle;pitch=.035*step+.026*pace;break;
    case 'stalk':rise=.019*load-.026*brace;pitch=.054*pace-.032*brace;break;
    case 'fence':rise=.023*load;drive=.031*step;pitch=.058*pace+.061*hit;break;
    case 'spring':rise=.043*load;pitch=.078*pace+.04*cycle;break;
    case 'kneel':rise=.016*load+.028*brace;pitch=.045*step;break;
    case 'scurry':rise=.038*load;sway=.028*cycle;pitch=.098*pace+.049*step;break;
    case 'shuffle':pitch=.069*step+.036*cycle;sway=.031*cycle;break;
    case 'haul':rise=.033*load-.018*pace;sway=.031*cycle;pitch=.066*step+.045*pace;break;
    case 'knuckle':rise=.04*load;pitch=-.071*cycle+.049*pace;drive=.026*step;break;
    case 'gallop':rise=.056*pace*(.55+.55*Math.sin(phase-.61));pitch=-.084*cycle;break;
    case 'bound':rise=.072*pace*Math.max(0,Math.sin(phase-.45));pitch=.115*cycle;break;
    case 'prowl':rise=.023*load;pitch=.05*cycle+.044*brace;break;
    case 'robe':rise=.018*load;sway=.022*cycle;pitch=-.033*cycle;break;
    case 'hop':rise=.095*load;pitch=.118*step;break;
    case 'tumble':rise=.054*load;pitch=stride*.53;break;
    case 'surf':rise=.033*floating;pitch=.067*fan;drive=.022*floating;break;
    case 'coil':rise=.052*floating;pitch=.11*fan;drive=.048*floating;break;
    case 'throne':case 'engine':rise=.014*floating;pitch=.012*fan;break;
    case 'sway':rise=.043*floating;pitch=.045*fan;sway=.021*fan;break;
    case 'beat':case 'soar':case 'rise':case 'flutter':
      rise=(gait==='flutter'?.021:.061)*floating+.045*brace-.063*hit;
      pitch=.077*pace-.044*fan;break;
  }
  if(!live){rise=0;sway=0;pitch=0;drive=0}
  const torso=rig.duelist?.126*hips-.104*brace-.051*rest:0;
  const tilt=staticBase?0:side*(strength*kick*.61+pitch+torso+beat*.012+fall*.59+yaw+turn*.11)+rank*.051*(1-hit);
  const plant=rig.duelist?side*(.045*hips-.026*brace):0;
  const advance=plant+side*(drive+(style==='gun'||style==='bow'?-.043*hit:.035*kick))+sway;
  const lift=.034*brace-.016*hit+.008*beat-rise+fall*.16+.026*turn+lunge;
  g.save();g.translate(x,y);g.scale(scale*flip,scale);
  if(scale<.6)g.imageSmoothingQuality='medium';
  // Turn about the pelvis, not the floor beneath the entire sculpt.
  if(!staticBase)g.translate(w*advance,h*(lift-.295));
  g.rotate(tilt);
  if(turn)g.transform(1-.17*turn,0,side*.056*turn,1,0,0);
  g.translate(-w*.5,-h*(staticBase?(spell?.68:.895):.60));
  // The front tiger obscures its partner's rear leg in the original group.
  // Articulate the exposed hind paw again behind the hip, out of phase.
  if(!mask&&rig.backPaw){
    const paw=bones.find(part=>part.name==='paw');
    g.save();g.translate(w*.36,h*.588);
    g.rotate(.02-.16*step+.11*brace);g.scale(-.8,.87);
    g.drawImage(paw.layer,paw.l-w*.48,paw.t-h*.568);
    g.restore();
  }
  if(!mask)g.drawImage(body,0,0);
  let bow,handPose;
  for(let index=0;index<bones.length;index++){
    const {name,u,v,l,t:top,layer}=bones[index];
    if(mask&&(name==='legL'||name==='legR'||name==='cloth'||name==='tail'||name==='head'))continue;
    let rot=0,dx=0,dy=0,a=1,joint=0;
    switch(name){
      case 'head':
        rot=-.72*tilt+side*(.048*brace-.032*hit+.017*beat);
        dy=-.009*load+.007*rest;break;
      case 'legL':case 'legR':{
        const s=name==='legL'?1:-1;
        const p=phase+(s<0?Math.PI:0)+(run&&s<0?.58:0);
        // A slow, nearly linear support interval. The airborne foot passes
        // through faster, bending under the knee before it reaches forward.
        const swing=Math.max(0,Math.cos(p)),pass=swing*swing*pace;
        const toe=Math.asin(.93*Math.sin(p))*.84*pace;
        const length=clamp(1.32/Math.max(1,size*(state?.strideRate||.24)*rate));
        const strideX=toe*horizontal*Math.min(run?.151:.097,length);
        const stepY=toe*vertical*(run?.08:.051);
        const front=s===-side;
        const reachX=front?side*.038*heel:-side*.014*heel;
        const close=(stance[key]??.013)*(.65+.35*pace)*(1-.76*heel);
        const targetX=strideX+reachX-advance*.76+s*close;
        const targetY=stepY-pass*(run?.093:heavy?.044:.065)-lift*.82-.032*brace
          -tilt*(u/w-.5)*w/h+(heavy&&!front?.024*hit:0);
        // Close the chain from ankle back to hip, compensating for trunk pitch.
        const knee=bones[index].split?.joint,ax=bones[index].ankle;
        const fold=-side*((run?.47:heavy?.24:.39)*pass+.083*brace+(front?0:.077*heel));
        const legLength=Math.max(h*.18,h-v);
        const fromKnee=knee?h-knee[1]:0;
        const swingAngle=Math.max(-.39,Math.min(.39,(-targetX*w-fromKnee*fold)/legLength));
        joint=fold;
        rot=swingAngle-tilt;
        dx=targetX+(legLength*Math.sin(swingAngle)+fromKnee*(Math.sin(fold+swingAngle)-Math.sin(swingAngle)))/w;
        dy=targetY+((1-Math.cos(swingAngle))*legLength-(ax-u)*Math.sin(swingAngle))/h;
        dx=Math.max(-.043,Math.min(.043,dx));dy=Math.max(-.042,Math.min(.04,dy));
        break;
      }
      case 'cut':{
        // Carry blades point-down. Each grip has a different resting angle.
        if(key==='knight'){
          rot=-2.81*pace+.24*brace-1.76*hit-.12*rest+.055*step;
          dy=.062*pace-.018*brace+.032*hit;dx=-.036*pace-.057*hit;
        }else if(key==='twinblade'){
          rot=.24*brace-.78*hit+.14*rest-.34*pace;dy=.043*hit;
        }else if(key==='paladin'||key==='valkyrie'){
          rot=side*((key==='paladin'?.54:.76)*pace-.59*brace+.38*hit+.043*step);
          dx=side*(.066*hit-.019*brace);dy=.032*hit-.018*brace;
        }else if(key==='crimsonblade'){
          rot=.93*brace+.31*hit-.15*rest;dx=-.06*hit;dy=-.047*brace;
        }else{
          rot=side*(.68*hit-.39*brace-.1*rest+step*.08+(key==='skel3'?1.39:.49)*pace);
          dx=side*kick*.062;dy=.035*hit-.039*brace;
        }
        break;
      }
      case 'heave':rot=side*(.33*hit-.22*brace+.043*step);dy=.076*hit-.068*brace;break;
      case 'club':
        if(key==='ironwall'){rot=.29*brace-.93*hit-.065*step;dx=-.012*hit;dy=.024*hit-.013*brace}
        else {rot=side*(.29*hit-.21*brace+.057*step);dy=.098*hit-.072*brace}
        break;
      case 'counter':
        rot=side*(key==='twinblade'?.58*hit-.47*rest+.12*brace:.21*brace-.23*hit+.03*rest-step*.075);
        dy=key==='twinblade'?-.066*rest:.021*hit-.027*brace;break;
      case 'jab':case 'lance':
        dx=side*(hit*(style==='mount'?.078:.103)-.048*brace);
        rot=side*(step*.086-.24*brace+.093*hit+rank*.28*(1-hit));
        if(key==='spearimp'){rot-=side*.46*brace;dy=-.054*brace+.032*hit}
        if(style==='mount'){rot+=side*(.12*cycle-.13*pace);dy=-.037*cycle}
        if(rig.guard){rot+=side*(.25+.76*hit-.19*brace+.13*step);dy+=.065*hit}
        break;
      case 'bow':
        rot=side*(step*.071+(key==='moonhunter'?.04:.29)*pace-.064*brace+.063*hit);
        dx=side*(brace*.031-hit*.022);dy=.035*pace-.031*brace;break;
      case 'draw':
        dx=side*(.047*pace-.093*brace+.011*hit);dy=.035*pace-.032*brace;
        rot=side*(.116*brace-.19*hit);break;
      case 'guard':dx=side*(.024*brace-.021*hit);rot=side*(-.105*brace-.039*hit+.045*step);break;
      case 'punch':case 'paw':{
        const sweep=key==='golem'?.59:key==='earthgiant'?.46:.29;
        dx=side*(.075*hit-.038*brace);rot=side*(sweep*kick+.14*step);
        dy=-.076*brace+.041*hit-.039*cycle;
        if(key==='golem')rot=-.49*brace+.48*hit+.17*step;
        if(gait==='bound'){dx+=side*step*.047;dy-=.044*Math.max(0,cycle)}
        break;
      }
      case 'flail':rot=side*(.57*hit-.75*brace-.16*rest+.095*beat);dx=side*kick*.049;break;
      case 'staff':case 'horn':
        rot=side*(.23*hit-.26*brace+.069*step+.029*beat);
        dy=-.067*brace+.021*hit;dx=side*(.033*hit-.012*brace);
        if(key==='underking')rot+=.32*kick;
        if(key==='bride')dy-=.074*hit;
        if(key==='snowhealer')rot*=.56;
        if(key==='beauty')rot-=.26*brace;
        break;
      case 'wing':case 'pinion':{
        const edge=u<w*.5?-1:1,flap=winged?fan:step*.46;
        rot=edge*(flap*(gait==='flutter'?.49:gait==='soar'?.278:.375)+.2*hit-.19*brace);
        joint=live?edge*(.22*Math.sin(stroke-.9)+.081*hit):0;
        dy=.017*flap+.012*beat;break;
      }
      case 'tail':case 'cloth':case 'banner':{
        const wave=t*(name==='banner'?6.3:3.91)+phase*.46;
        rot=.074*Math.sin(wave)+side*(.102*kick+.061*pace);dy=.011*beat;
        if(name==='banner'&&key==='flagmaiden')rot+=.28*hit-.17*brace;
        joint=live?(.104+.081*pace)*Math.sin(wave-1.16)+side*.12*rest:0;
        break;
      }
      case 'ear':case 'petal':rot=.143*beat-.13*step+.22*kick;joint=live?.19*Math.sin(t*6.7-.88):0;break;
      case 'bite':rot=side*(.24*hit-.22*brace+.047*beat);dx=.072*side*kick;dy=-.037*brace+.04*hit;
        if(key==='kraken')dy+=.031*fan;break;
      case 'barrel':dx=-side*.079*hit;rot=side*(-.105*brace+.046*hit+.018*beat);break;
      case 'muzzle':dy=.082*hit-.027*brace;rot=.018*beat+.042*rest;break;
      case 'lens':rot=.22*Math.sin(t*2.3)+.48*kick;break;
      case 'lid':rot=-.36*brace-.049*beat+.13*hit;dy=-.034*brace;break;
      case 'drop':dy=.09*Math.sin(t*4.7);break;
      case 'pendant':rot=.1*beat-.16*side*kick;break;
      case 'book':case 'doll':case 'orb':
        dy=.026*beat-.076*brace;rot=.081*Math.sin(t*3.2)+.14*hit;dx=side*(.061*hit-.024*brace);break;
      case 'spirit':case 'bird':dy=.042*beat-.053*brace;dx=side*.069*hit;rot=.113*beat+side*.12*kick;break;
      case 'breath':a=.04+.32*brace+.89*hit;rot=.038*beat;break;
      case 'shard':case 'spray':rot=.097*beat+kick*.19;dy=.026*beat;joint=.095*beat;
        if(key==='magtower'){rot=.17*beat+.48*hit;dy=-.07*brace+.033*hit}
        if(key==='bomb'){dy-=.119*brace;rot+=.34*brace}
        break;
      case 'meteor':dx=.42*brace;dy=-.54*brace;rot=.38*brace;break;
      case 'bolt':dy=key==='healarrow'?-.47*brace:key==='bigthunder'?-.64*brace:-.37*brace;
        dx=key==='thunder'?.18*brace:0;rot=key==='bigthunder'?.075*Math.sin(t*49):0;break;
      case 'storm':dy=-.13*brace;rot=.08*brace-.1*hit;break;
      case 'vapor':dy=-.19*hit-.058*beat;dx=.07*beat;rot=.1*beat;break;
      case 'blaze':case 'flare':dy=-hit*(key==='flamepillar'?.28:.13);rot=.12*Math.sin(t*9+index*2.8);break;
      case 'gale':dx=key==='gust'?.42*kick:.078*Math.sin(t*10);rot=key==='gust'?-.23*hit:.24*beat;break;
      case 'rise':dy=.49*brace-.12*hit;rot=.16*brace;break;
      case 'rift':dy=.26*brace;dx=side*.12*hit;rot=key==='portal'?-.7*brace:-.18*brace;break;
      case 'glint':rot=key==='seal'?.4*brace:.12*brace-.13*hit;dx=.08*kick;break;
    }
    if(!staticBase&&name!=='legL'&&name!=='legR'&&name!=='head'){
      const hand=u<w*.5?-1:1;
      const backswing=Math.sin(phase-.44)*pace;
      rot-=backswing*hand*(style==='smash'?.029:style==='mount'?.042:.065);
      dx+=hand*.021*turn-.012*step;
      dy+=hand*.014*backswing+vertical*.012*load;
      if(heading!=null&&/^(cut|club|counter|lance|paw|punch|staff|jab|heave|bow|flail)$/.test(name)){
        rot+=side*Math.sin(heading)*(.16*hit-.07*brace);
        dy+=lunge*.42;
      }
    }
    if(name==='bow')bow=[u,v,rot,dx,dy];
    if(name==='draw')handPose=[u,v,rot,dx,dy];
    if(isCrowd&&!mask&&a===1&&Math.abs(joint)+Math.abs(rot)<.007&&Math.abs(dx)+Math.abs(dy)<.004){g.drawImage(layer,l,top);continue}
    g.save();g.translate(u+dx*w,v+dy*h);g.rotate(rot);
    if(a<1)g.globalAlpha*=clamp(a);
    bend(g,bones[index],joint);g.restore();
  }
  if(bow&&handPose)stringBow(g,rig,handPose,bow,brace,hit);
  g.restore();
}
const phases=new WeakMap();
// Shared ground trim. Do not stroke the same two curves for every member
// of a platoon on every frame. Round to 1/4 world pixel and raster at 4x.
const trimCache=new Map();
function trimFor(team,w,packed){
  const q=Math.round(w*4),key=(q<<2)|(team?2:0)|(packed?1:0);
  let tex=trimCache.get(key);
  if(!tex){
    const out=surface(q*2+24,Math.ceil(q*.32)+22),p=out.getContext('2d');
    p.scale(4,4);p.translate(q*.25+3,2);
    p.beginPath();p.ellipse(0,0,q*.25,q*.08,0,.04,Math.PI-.04);
    p.lineWidth=packed?3:4;p.strokeStyle='#10213dd9';p.stroke();
    p.lineWidth=packed?1.8:2.45;p.strokeStyle=team?'#ff7358':'#54eaff';p.stroke();
    tex=freeze(out);trimCache.set(key,tex);
  }
  return tex;
}
function fordWake(g,e,width,depth,time,stop){
  const t=stop?0:time,pace=stop?0:e.motionState?.pace||0;
  const swell=stop?0:e.motionState?.stride||0;
  const radius=Math.min(width*.55,e.r*1.45),w=radius*(1.16+.18*Math.cos(swell));
  const ripple=g.createRadialGradient(0,0,0,0,0,w*1.38);
  ripple.addColorStop(0,'#093a54d9');ripple.addColorStop(.52,'#1684a6d2');
  ripple.addColorStop(.68,'#c2fcffea');ripple.addColorStop(.76,'#60d8e9b5');ripple.addColorStop(1,'#36acca00');
  g.save();g.globalAlpha*=depth;
  g.save();g.scale(1,.34);g.fillStyle=ripple;g.fillRect(-w*1.4,-w*1.4,w*2.8,w*2.8);g.restore();
  // Two independent splashes follow the phases of the feet. Eject spray
  // outwards and return it to the surface, even when the unit is turning.
  for(let i=0;i<16;i++){
    const side=i%2?1:-1,u=(t*2.21+i*.384+e.id*.68)%1;
    const footForce=.5+.5*side*Math.sin(swell);
    const dx=side*w*(.56+u*.95+.08*Math.sin(i*1.85));
    const dy=w*(.15*Math.cos(i*2.1)-u*(1-u)*pace*(.7+2.3*footForce))+.6;
    g.fillStyle=i%3?'#ddfffa':'#78e6ff';
    g.beginPath();g.ellipse(dx,dy,1.52-u,Math.max(.34,(1.7-u)*pace*footForce),side*.54,0,Math.PI*2);g.fill();
  }
  g.restore();
}
function paint(g,e,cue,flip,width,height,time,reduced,layer,packed,fall){
  const rig=get(e);if(!rig)return false;
  if(layer!=='body'&&layer!=='weapon')return true;
  const still=reduced||e.asleep||time<e.stunUntil,prev=phases.get(e);
  const now=still?(prev?.time??0):time;
  const direction=flip||1;
  const changed=prev&&direction!==prev.direction;
  const pivotAt=changed?time:prev?.pivotAt??-1;
  if(!still&&layer==='body')phases.set(e,{time,direction,pivotAt});
  const pivotSpan=rig.style==='smash'?.32:rig.style==='mount'?.21:.173;
  const bank=still?0:Math.max(1-smooth((time-pivotAt)/pivotSpan),
    e.motionState?.leading?smooth((time-e.motionState.pivotAt)/(.48*e.motionState.pivotSpan)):0);
  const age=now-(e.attackPose?.at??-5),ready=cue?.progress||0;
  const [,,release,resp]=rig.track;
  const active=!still&&age>=0&&age<resp;
  const launch=smooth((ready-release)/(1-release));
  const wind=still?0:smooth(ready/(release*.88))*(1-launch);
  const follow=still?0:Math.max(launch,active?1-smooth((age/resp-.09)/.91):0);
  const settle=active?Math.sin(Math.PI*clamp((age/resp-.4)/.6)):0;
  let facing=rig.side*(flip||1);
  if(e.isStruct)facing=1;
  const spread=e.key==='skeletons'?(rig.guard?(packed?.97:1.08):(packed?.8:.97)):members[e.key]?(packed?.92:1.02):1;
  const extent=Math.max(width,height)*spread*(e.isStruct?1.12:1.07);
  const tick=still?0:now+(e.id%17)*.081;
  const ford=fordDepth(e);
  if(!e.isStruct&&layer==='body'&&ford<.1){
    // A cast shadow with an enamel lip anchored to the same ground point
    // as the health bar. Keep clear of nearby miniature feet.
    const w=Math.min(e.r*1.04,extent*.33);
    g.save();g.globalAlpha*=packed?.88:.96;
    const trim=trimFor(e.team,w,packed);
    g.drawImage(trim,-trim.width*.125,-1,trim.width*.25,trim.height*.25);
    g.restore();
  }
  if(ford){
    g.save();
    g.beginPath();g.rect(-extent,-extent*2,extent*2,extent*(2.14-.17*ford));g.clip();
    g.translate(0,extent*ford*.218);
  }
  if(e.flash>.025&&!reduced&&layer==='body'){g.save();g.globalAlpha*=.86}
  // Stagger release along the chain so a strike is not followed by a snap.
  const hips=rig.duelist&&!still?Math.max(smooth((ready-.815)/.185),age>=0?1-smooth((age-.049)/.394):0):follow;
  const heel=rig.duelist&&!still?Math.max(smooth((ready-.68)/.32),age>=0?1-smooth((age-.112)/.398):0):follow;
  const heading=cue?.angle??(active?e.attackPose.angle:null);
  const rank=e.key==='skeletons'?(((e.formationIndex||0)*7%5)-2)*.5:0;
  const contact=e.contactPose,dt=now-(contact?.at??-1);
  const react=!still&&!e.isStruct&&dt>=0&&dt<contact?.duration
    ? Math.min(1.1,contact.weight)*smooth(dt/.045)*(1-smooth((dt-.045)/(contact.duration-.045))):0;
  const close=!e.isStruct&&!e.proj&&heading!=null&&/^(blade|stab|beast|mount|smash|lunge|hound)$/.test(rig.style);
  const drive=close?Math.min(6.8,e.r*.55)*(follow-wind*.54-settle*.14):0;
  g.save();
  if(react){
    g.translate(react*contact.x*3,react*(contact.y*3-1.3));
    g.rotate(react*(contact.x*.2+(contact.cut?.072:.03)*direction));
  }
  if(drive)g.translate(Math.cos(heading)*drive,Math.sin(heading)*drive*.56);
  pose(g,rig,0,e.air?-3:0,extent,facing,tick,still?null:e.motionState,wind,follow,settle,packed,fall,layer==='weapon',e.isStruct?0:bank,heading,rank,hips,heel);
  g.restore();
  if(e.flash>.025&&!reduced&&layer==='body')g.restore();
  if(ford){
    g.restore();
    if(layer==='body')fordWake(g,e,extent,ford,time,still);
  }
  return true;
}
function spell(g,f,reduce){
  const key=f.style?.key;
  if(f.kind!=='strike'||poses[key]?.[1]!=='spell'||f.support)return;
  const rig=get({key});if(!rig)return;
  const p=clamp(f.t/f.max),fade=1-smooth((p-.53)/.47);
  if(!fade)return;
  const size=Math.min(76,Math.max(44,f.r*1.06));
  g.save();g.globalAlpha=(reduce?.56:.93)*fade;
  // On impact release just the projectile, plume or sigil into the existing
  // battlefield simulation. Never stamp the full collectible on a target.
  pose(g,rig,f.x,f.y-4,size,1,reduce?0:f.t*2,null,reduce?0:1-smooth(p/.30),smooth(p/.25)*(1-smooth((p-.26)/.49)),0,false,0,true);
  g.restore();return true;
}
function ghost(g,key,x,y,size,i){
  const rig=get({key,formationIndex:i});if(!rig)return false;
  pose(g,rig,x,y,size,1,0,null,0,0,0);return true;
}
return Object.freeze({warm,paint,spell,ghost,has:key=>cache.has(key),keys:Object.keys(poses)});
})();
