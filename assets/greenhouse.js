const MODEL = "";
const MODEL_URL = "assets/greenhouse.glb";
const COAST = "";
const SOUND_FILES = {"tap-a": "assets/sounds/tap-a.wav", "tap-b": "assets/sounds/tap-b.wav", "switch": "assets/sounds/switch.wav", "drawer": "assets/sounds/drawer.wav", "drawer-close": "assets/sounds/drawer-close.wav", "door": "assets/sounds/door.wav", "door-close": "assets/sounds/door-close.wav", "radio": "assets/sounds/radio.wav", "bell": "assets/sounds/bell.wav", "purr": "assets/sounds/purr.wav", "pages": "assets/sounds/pages.wav", "hanger": "assets/sounds/hanger.wav", "cloth": "assets/sounds/cloth.wav"};
'use strict';

const byId = id => document.getElementById(id);
const canvas = byId('scene');
const stage = byId('stage');
const modal = byId('modal');
const views = ['Северо-запад', 'Северо-восток', 'Юго-восток', 'Юго-запад'];

let soundOn = Campaign.soundEnabled();
let soundContext;
let soundOutput;
let soundAborts = 0;
let nextTap = 0;
let tapAlternate = false;
let effectCount = 0;
const woodSounds = new Set(['door','door-close','drawer','drawer-close']);
const effectLevels = {'tap-a':.43,'tap-b':.43,switch:.56,bell:.44,hanger:.56,cloth:.64,pages:.52};
let woodSequence = 0;
let woodChannel;

const soundBytes = Object.fromEntries(Object.entries(SOUND_FILES)
  .filter(([name])=>!name.startsWith('air-')||name.startsWith('air-'+Locale.current())).map(([effect,url]) => [
  effect, fetch(url).then(response => response.ok ? response.arrayBuffer() : null).catch(() => null),
]));
const decodedEffects = new Map();
const activeEffects = new Set();
const lastEffect = new Map();
const soundToggle = byId('soundToggle');

function renderSoundToggle() {
  const label = t(soundOn ? 'Выключить звук' : 'Включить звук');
  soundToggle.title = label;
  soundToggle.setAttribute('aria-label',label);
  soundToggle.setAttribute('aria-pressed',String(soundOn));
}
renderSoundToggle();

function playEffect(effect,track=null) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!soundOn || !Audio) return;
  effectCount++;
  const now = performance.now();
  if (effect === 'tap') {
    if (now < nextTap) return;
    nextTap = now + 52;
    tapAlternate = !tapAlternate;
    effect = tapAlternate ? 'tap-a' : 'tap-b';
  } else if(!track) {
    if (now - (lastEffect.get(effect) ?? -Infinity) < 145) return;
    lastEffect.set(effect,now);
  }
  const version = soundAborts;
  const wood = woodSounds.has(effect) ? ++woodSequence : 0;
  try {
    if (!soundContext) {
      soundContext = new Audio();
      soundOutput = soundContext.createGain();
      soundOutput.gain.value = .63;
      soundOutput.connect(soundContext.destination);
    }
    const resumed = soundContext.state === 'running' ? Promise.resolve() : soundContext.resume();
    if (!decodedEffects.has(effect)) {
      decodedEffects.set(effect, soundBytes[effect].then(bytes => bytes ?
        soundContext.decodeAudioData(bytes.slice(0)) : null).catch(() => null));
    }
    Promise.all([resumed,decodedEffects.get(effect)]).then(([,buffer]) => {
      if (track?.cancelled || !buffer || !soundOn || version !== soundAborts || document.hidden) return;
      if (wood && wood!==woodSequence) return;
      const player = soundContext.createBufferSource();
      if (track) track.player = player;
      player.buffer = buffer;
      const level = soundContext.createGain();
      level.gain.value = effectLevels[effect] ?? 1;
      if (wood) {
        if (woodChannel) {
          // A quick reversal should not stack two contacts or cut the
          // previous waveform at a nonzero sample.
          const t = soundContext.currentTime;
          woodChannel.level.gain.setTargetAtTime(0,t,.009);
          woodChannel.player.stop(t+.046);
        }
        woodChannel = {player,level};
      }
      player.connect(level);
      level.connect(soundOutput);
      activeEffects.add(player);
      player.onended = () => {
        if (woodChannel?.player===player) woodChannel=null;
        level.disconnect();
        activeEffects.delete(player);
        if(track && !track.cancelled && soundOn)track.finished?.();
      };
      player.start();
      track?.started?.(buffer.duration);
    }).catch(() => {});
  } catch {}
}
soundToggle.onclick = () => {
  soundOn = !soundOn;
  soundAborts++;
  Campaign.setSound(soundOn);
  if (soundOn) playEffect('tap');
  else {
    activeEffects.forEach(player => player.stop());
    activeEffects.clear();
    woodChannel=null;
  }
  renderSoundToggle();
  if (typeof onSoundChanged==='function') onSoundChanged();
};
document.addEventListener('click',event => {
  const button = event.target.closest?.('button:enabled');
  if (event.isTrusted && button && button !== soundToggle) playEffect(button.dataset.effect || 'tap');
},true);

const doorway = [3.03,1.42,-.626];
const windowWeather = 'snow';
const fixedInspections = ['observation','bench','seedbox','pump','distribution','tags','exit','wateringCan'];
const inspectionForeground = {};
const decorActions = {};
const pressureTarget = [1,2,3];
const inventory = {
  elbow: ['Медное колено','pump','elbowIn'],
  wheel: ['Рукоятка вентиля','pump','wheelIn'],
  filter: ['Фильтр','tank','filterIn'],
  key: ['Ключ','exit','won'],
};
const inspectionSizes = {
  bench:[1.02,.58], journal:[.39,.32], seedbox:[.45,.32], pump:[1.08,.88], tank:[.65,.79], exit:[.83,1.23],
  observation:[.91,1.02], distribution:[.64,.52], tags:[.72,.38], wateringCan:[.39,.33],
};
const inspectionAngles = {journal:.09,pump:Math.PI/2,observation:0,distribution:-Math.PI/2};
const inspectionElevations = {bench:12,journal:23,seedbox:5,pump:0,tank:8.7,exit:4.7,
  observation:0,distribution:0,tags:3,wateringCan:6};
const journalLines = ['Ключ на поплавке.','Пусти воду через щит.','Запасная рукоять','в ящике под цветами.','Нормы полива — на бирках.'];
const inspectionClues = {journal:() => journalLines.map(line => t(line)).join(' ')};
const stations = {
  bench:['Стол для рассады',[1.23,.94,-1.23],'north',['bench','drawer','tray','elbow'],['journal','wateringCan']],
  journal:['Журнал садовника',[1.51,1.12,-2.02],'north',['journal']],
  seedbox:['Ящик для семян',[-1.49,.50,1.84],'south',['seedbox']],
  pump:['Щит полива',[-2.65,1.78,-.70],'west',['pump']],
  tank:['Поплавковый бак',[.81,1.07,2.12],'south',['tank','float','key']],
  tags:['Таблички саженцев',[-1.49,1.08,1.62],'south',['tags']],
  distribution:['Распределитель воды',[2.90,2.12,1.52],'east',['distribution']],
  observation:['Окно оранжереи',[-1.59,2.06,-2.64],'north',['observation']],
  wateringCan:['Лейка',[2.18,1.33,-1.82],'north',['wateringCan']],
  exit:['Выход',[2.84,1.4,-.54],'east',['exitFrame','exit']],
};
const rotatedSurfaces = {
  north:['north','bench','journal','drawer','tray','elbow','observation','wateringCan'],
  west:['west','pump'],
  south:['south','tank','float','key','seedbox','tags'],
  east:['east','exitFrame','exit','distribution'],
};
const lighting = {exposure:.94, ambient:.86,keyPower:1.11,fillPower:.53, sky:0xdbf0ea, ground:0x796652, sun:0xffe9c4, fill:0xa8d3dd};
const pipeSide = 4;
const gridSize = 1.16;
const panelWidth = 1.76;
const panelHeight = 1.20;
const missingElbow = 6;
const inlet = {column:0,row:0,port:3};
const outlet = {column:3,row:2,port:1};
// Ends are clockwise quarter-turns from the top. Rotation zero is the assembled route.
const pipes = [
  [3,2],[2,1],[3,1],[3,2],
  [0,2],[2,0],[1,2],[0,3],
  [0,2],[2,0],[0,2],[2,1],
  [0,1],[3,0],[0,1],[3,0],
];
const initialTurns = [1,2,1,1,1,0,2,3,0,1,1,3,2,1,0,2];
const names = ['вверх','вправо','вниз','влево'];
const deltas = [[0,-1],[1,0],[0,1],[-1,0]];
const seedSigns = ['Лист','Росток','Цветок'];
const seedOrder = [2,0,1];
const seedDialPositions = [-1.29,-1.49,-1.69];
const newGame = () => ({
  drawer:false, trayMoved:false, elbowFound:false, elbowIn:false, waterOn:false,
  seedboxOpen:false, seedMarks:[0,0,0], wheelFound:false, wheelIn:false, valveOpen:false,
  flow:[4,2,0], flowReady:false, filterFound:false, filterIn:false,
  keyFound:false, won:false, pipes:[...initialTurns], view:0,
});
const ends = index => pipes[index].map(port => (port + game.pipes[index])%4);

function restorePipeBoard() {
  if (Array.isArray(game.pipes) && game.pipes.length === pipes.length &&
      game.pipes.every(turn => Number.isInteger(turn) && turn >= 0 && turn < 4)) return;
  // A started 3×3 board needs the new layout. An already working pump stays solved.
  game.pipes = game.waterOn ? pipes.map(() => 0) : [...initialTurns];
}
function routeShape() {
  if (!game.elbowIn) return false;
  let {column,row,port:entry} = inlet;
  const visited = new Set();
  while (column >= 0 && column < pipeSide && row >= 0 && row < pipeSide) {
    const tile = row * pipeSide + column;
    const ports = ends(tile);
    if (visited.has(tile) || !ports.includes(entry)) return false;
    visited.add(tile);
    const exit = ports.find(port => port !== entry);
    if (column === outlet.column && row === outlet.row && exit === outlet.port) {
      return visited.size === pipes.length;
    }
    const [dx,dy] = deltas[exit];
    column += dx;
    row += dy;
    entry = (exit+2)%4;
  }
  return false;
}

function resolvePuzzles() {
  const opensBox = !game.seedboxOpen && seedOrder.every((mark,i) => game.seedMarks[i]===mark);
  const startsWater = !game.waterOn && game.valveOpen && routeShape();
  const balancesFlow = !game.flowReady && (game.waterOn || startsWater) &&
    pressureTarget.every((count,i) => game.flow[i]===count);
  if (opensBox) game.seedboxOpen = true;
  if (startsWater) game.waterOn = true;
  if (balancesFlow) game.flowReady = true;
  return opensBox || startsWater || balancesFlow;
}
function getHints() {
  return [
    [!game.elbowFound,'Осмотри стол для рассады и то, что под столешницей.','Выдвинь ящик и переложи лоток с семенами на стол.', 'elbow'],
    [!game.elbowIn,'Для медного колена есть подходящее гнездо.','Поставь деталь в пустое гнездо щита на западной стене.', 'install'],
    [!routeShape(),'Поверни секции так, чтобы вода прошла через каждую.','Начни у левого штуцера, повернув первую секцию вниз. Проследи непрерывный путь до правого штуцера через все 16 секций.', 'pipes'],
    [!game.seedboxOpen,'На щите есть вентиль без рукоятки. Проверь ящик для семян и журнал.','Поверни журнал и посмотри на нижнюю сторону обложки. Перенеси рисунки на замок ящика для семян.', 'box'],
    [!game.wheelFound,'В открытом ящике для семян что-то лежит.','Забери рукоятку вентиля из ящика под столиком с цветами.', 'wheel'],
    [!game.valveOpen,'Вентиль находится под схемой полива.','Установи рукоятку на вентиль и поверни её.', 'valve'],
    [!game.flowReady,'Вода дошла до распределителя. Посмотри, сколько нужно каждому виду растений.','Таблички под цветами показывают нужный объём. Клапан передаёт одну порцию в следующий отсек по кругу. Максимум в отсеке — четыре.','pressure'],
    [!game.filterFound,'В распределителе открылся отсек.','Забери фильтр из отсека распределителя.','filter'],
    [!game.filterIn,'Бак останется пустым, пока в подаче нет фильтра.','Установи фильтр в медное гнездо справа от бака.','filter-in'],
    [!game.keyFound,'Вода ушла к южной стене. Что изменилось там?','Забери ключ с поплавка в баке.', 'key'],
    [!game.won,'Осталось найти дверь.','Поверни комнату к восточной стене и открой дверь запасным ключом.', 'door'],
  ];
}
function showVictory() {
  if (!game.won) return;
  showModal('Дверь открыта','Полив снова работает. Весной эти саженцы помогут укрепить тропу к Северному маяку.',[
    ...nextRoomAction(),
    action('Выбрать комнату',openRooms),
    action('Остаться в оранжерее',() => modal.close(),true),
    action('Сыграть ещё раз',reset,true),
  ]);
}

let pipeArt;
let doorPivot;
let water;
let glass;
let waterHeight = .29;
let seedLid;
let seedWheel;
let valveWheel;
let valveLamp;
const seedArt = [];
let flowArt, filterCartridge, tankFilter, filterHatch, outdoorExit;
const trayMotion = {progress:0};
function heldModel(item) {
  if (item === 'filter') return filterCartridge;
  return item === 'wheel' ? seedWheel : groups[item];
}

function paintSeedSign(ctx,mark,x,y,size,color) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  ctx.fillStyle = ctx.strokeStyle = color;
  ctx.lineWidth = .075;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0,.37);
  ctx.lineTo(0,mark===2 ? -.06 : -.19);
  ctx.stroke();
  function leaf(px,py,angle) {
    ctx.beginPath();
    ctx.ellipse(px,py,.245,.11,angle,0,Math.PI*2);
    ctx.fill();
  }
  if (mark===2) {
    for (let i=0;i<5;i++) {
      const angle = -Math.PI/2+i*Math.PI*2/5;
      ctx.beginPath();
      ctx.arc(Math.cos(angle)*.17,Math.sin(angle)*.17-.09,.12,0,Math.PI*2);
      ctx.fill();
    }
  } else {
    leaf(-.16,-.15,.66);
    if (mark===1) leaf(.16,-.20,-.77);
  }
  ctx.restore();
}

function paintSeedLock() {
  seedArt.forEach(({ctx,w,h,texture},index) => {
    ctx.fillStyle = '#29423a';
    ctx.fillRect(0,0,w,h);
    paintSeedSign(ctx,game.seedMarks[index],w/2,h/2,h,'#fae2ad');
    texture.needsUpdate = true;
  });
}
function paintPipeBoard() {
  if (!pipeArt) return;
  const {ctx,w,h,texture} = pipeArt;
  const scale = w/panelWidth;
  const size = gridSize*scale/pipeSide;
  const left = (w-size*pipeSide)/2;
  const top = (h-size*pipeSide)/2;
  const radius = size*.115;
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle = '#283b35';
  ctx.fillRect(left,top,size*pipeSide,size*pipeSide);

  function strokePipe(color) {
    ctx.strokeStyle = '#4b3b32';
    ctx.lineWidth = radius*2.35;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = radius*1.72;
    ctx.stroke();
    ctx.strokeStyle = game.waterOn ? '#bce6dd' : '#f0ce99';
    ctx.lineWidth = radius*.43;
    ctx.stroke();
  }
  const copper = game.waterOn ? '#61aca9' : '#bf8955';
  for (const [label,port] of [['ВХОД',inlet],['ВЫХОД',outlet]]) {
    const incoming = port===inlet;
    const y = top + (port.row+.5)*size;
    const boundary = incoming ? left : w-left;
    const fitting = w/2 + (incoming ? -.725 : .725)*scale;
    ctx.beginPath();
    ctx.moveTo(boundary,y);
    ctx.lineTo(fitting,y);
    strokePipe(copper);
    ctx.fillStyle = '#e0bd85';
    ctx.fillRect(fitting-50,y-53,100,29);
    printLine(ctx,label,fitting,y-38,19,'#302922');
  }
  pipes.forEach((_,index) => {
    const x = left + index%pipeSide*size;
    const y = top + Math.floor(index/pipeSide)*size;
    const cx = x+size/2;
    const cy = y+size/2;
    ctx.fillStyle = (index+Math.floor(index/pipeSide))%2 ? '#506e62' : '#557268';
    ctx.fillRect(x+2,y+2,size-4,size-4);
    if (index===missingElbow && !game.elbowIn) {
      ctx.fillStyle = '#263d36';
      ctx.fillRect(x+8,y+8,size-16,size-16);
      ctx.strokeStyle = '#92a69a';
      ctx.lineWidth = 2;
      ctx.setLineDash([6,5]);
      ctx.strokeRect(x+13,y+13,size-26,size-26);
      ctx.setLineDash([]);
      return;
    }
    const [a,b] = ends(index).map(port => deltas[port]);
    ctx.beginPath();
    ctx.moveTo(cx+a[0]*size/2,cy+a[1]*size/2);
    ctx.quadraticCurveTo(cx,cy,cx+b[0]*size/2,cy+b[1]*size/2);
    strokePipe(copper);
  });
  texture.needsUpdate = true;
  needsShadow = true;
}

function makeWinterGlass() {
  return canvasTexture(1020,360,(ctx,w,h) => {
    const sky = ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#a2bec6');
    sky.addColorStop(.58,'#e9dfce');
    sky.addColorStop(1,'#bfcdca');
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,w,h);
    const snow = ['#b5c7ce','#a8b8c1','#dce0db','#c7d3d3'];
    for (let ridge=0;ridge<4;ridge++) {
      ctx.beginPath();
      ctx.moveTo(0,h);
      for (let x=0;x<=w;x+=4) {
        const y = 153+ridge*40 + 31*Math.sin(x*.008+ridge*.61) +
          18*Math.cos(x*.017+ridge*1.6)+9*Math.sin(x*.043+ridge*3);
        ctx.lineTo(x,y);
      }
      ctx.lineTo(w,h);
      ctx.closePath();
      ctx.fillStyle = snow[ridge];
      ctx.fill();
    }
    for (let i=0;i<107;i++) {
      const x = (i*71.43)%w;
      const y = 225 +(i*2.3)%65+15*Math.sin(x*.01);
      const height = 4+(i*4.71)%30;
      ctx.fillStyle = i%2 ? '#526e6ad2' : '#6b827cc3';
      for (let segment=0;segment<3;segment++) {
        const base = y+segment*height*.23;
        const half = height*(.12+segment*.055);
        ctx.beginPath();
        ctx.moveTo(x,base-height*.61);
        ctx.lineTo(x-half,base);
        ctx.lineTo(x+half,base);
        ctx.fill();
      }
    }
    const coating = ctx.createLinearGradient(0,0,0,h);
    coating.addColorStop(0,'#e4efed70');
    coating.addColorStop(.19,'#edf7ed07');
    coating.addColorStop(.73,'#edf7ed09');
    coating.addColorStop(1,'#eff8eef2');
    ctx.fillStyle = coating;
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle = '#ffffee64';
    for (let i=0;i<375;i++) {
      const yo = (i*7.71)%84;
      const x = (i*53.37)%w;
      ctx.fillRect(x,i%2===0 ? yo*.55 : h-yo,1+i%3,1+i%2);
    }
  }).texture;
}
function prepareModels() {
  const frost = makeWinterGlass();
  plaque('north',[-2.77,2.067,-2.735],.74,1.963,0,frost);
  plaque('north',[1.1725,2.067,-2.735],3.935,1.963,0,frost);
  plaque('south',[0,2.067,2.735],6.28,1.963,Math.PI,frost);
  plaque('west',[-3.185,2.067,0],5.40,1.963,Math.PI/2,frost);
  plaque('east',[3.185,2.067,1.45],2.53,1.963,-Math.PI/2,frost);
  plaque('east',[3.185,2.067,-2.06],1.34,1.963,-Math.PI/2,frost);
  plaque('exit',[2.968,1.936,-.626],1.33,1.64,-Math.PI/2,frost);
  const outside = plaque('east',[3.43,1.46,-.626],1.71,2.8,-Math.PI/2,frost);
  outdoorExit = outside;
  outside.userData.ignoreHit = true;
  outside.geometry.dispose();
  outside.geometry = new THREE.PlaneGeometry(8,5.4);
  outside.position.set(6.6,1.76,-.626);
  new THREE.TextureLoader().load(byId('windowView').querySelector('img').src,image => {
    image.encoding = THREE.sRGBEncoding;
    outside.material.map = image;
    outside.material.needsUpdate = true;
    needsShadow = true;
  });
  const book = new THREE.Mesh(new THREE.PlaneGeometry(.52,.38),
    new THREE.MeshBasicMaterial({map:paperTexture('ЖУРНАЛ САДОВНИКА',journalLines)}));
  book.position.set(1.522,1.136,-2.031);
  book.rotation.set(-Math.PI/2,0,-.18);
  groups.journal.add(book);
  hidePaintingFragment('journal',groups.journal,[1.745,1.052,-2.16]);
  prepareSeedbox();
  prepareGreenhouseDetails();
  trayMotion.progress = Number(game.trayMoved);
  restorePipeBoard();
  if (game.waterOn && !game.valveOpen) {
    game.seedboxOpen = game.wheelFound = game.wheelIn = game.valveOpen = true;
    game.seedMarks = [...seedOrder];
  }
  if (game.keyFound || game.won) {
    game.filterFound = game.filterIn = game.flowReady = true;
    game.flow = [...pressureTarget];
  }
  pipeArt = canvasTexture(880,600,()=>{});
  plaque('pump',[-2.627,1.8,-.70],panelWidth,panelHeight,Math.PI/2,pipeArt.texture);
  const plate = canvasTexture(330,62,(ctx,w,h) => printLine(ctx,'ЩИТ ПОЛИВА',w*.5,h*.53,41,'#363934'));
  plaque('pump',[-2.632,2.52,-.70],1.05,.13,Math.PI/2,plate.texture);
  doorPivot = pivotAt(groups.exit,[3,.04,-1.33]);

  const waterMat = new THREE.MeshStandardMaterial({color:0x62aaa9,roughness:.29,transparent:true,opacity:.82});
  water = new THREE.Mesh(new THREE.CylinderGeometry(.318,.318,1,32),waterMat);
  groups.tank.add(water);
  glass = new THREE.Mesh(new THREE.CylinderGeometry(.339,.339,.99,40,1,true),
    new THREE.MeshPhongMaterial({color:0xa0d4c4,transparent:true,opacity:.19,depthWrite:false,side:THREE.DoubleSide,shininess:74}));
  glass.position.set(.81,.925,2.12);
  groups.tank.add(glass);
  glass.renderOrder = 4;
  water.renderOrder = 2;
  glass.userData.ignoreHit = water.userData.ignoreHit = true;
}
function updateRoom() {
  paintPipeBoard();
  paintSeedLock();
  seedWheel.visible = game.seedboxOpen && !game.wheelFound;
  valveWheel.visible = game.wheelIn;
  filterCartridge.visible = game.flowReady && !game.filterFound;
  outdoorExit.visible = game.won;
  tankFilter.visible = game.filterIn;
  paintFlow();
  valveLamp.material.color.set(game.waterOn ? 0x7ae1d8 : routeShape() ? 0xe7be6d : 0x642e23);
  needsShadow = true;
}
function updateModels(ease) {
  const slide = game.drawer ? .66 : 0;
  const moved = [
    approach(groups.drawer.position,'z',slide,ease),
    approach(trayMotion,'progress',game.trayMoved ? 1 : 0,reducedMotion ? 1 : ease*.60),
    approach(doorPivot.rotation,'y',game.won ? 1.48 : 0,ease),
    approach(seedLid.rotation,'x',game.seedboxOpen ? .49 : 0,ease),
    approach(seedLid.position,'z',game.seedboxOpen ? 2.19 : 2.03,ease),
    approach(valveWheel.rotation,'x',game.valveOpen ? Math.PI/2 : 0,ease),
    approach(filterHatch.position,'y',game.flowReady ? .94 : 1.17,ease),
  ].some(Boolean);
  const waterTarget = game.waterOn && game.filterIn ? 1.22 : .29;
  const level = reducedMotion ? waterTarget : waterHeight+(waterTarget-waterHeight)*ease*.55;
  if (moved || !isNear(level,waterHeight)) needsShadow = true;
  waterHeight = level;
  water.scale.y = Math.max(.02,waterHeight-.25);
  water.position.set(.81,.25+water.scale.y/2,2.12);
  groups.float.position.y = groups.key.position.y = (waterHeight-.29)*.94;
  const transfer = THREE.MathUtils.smoothstep(trayMotion.progress,.24,.77);
  const lift = THREE.MathUtils.smoothstep(trayMotion.progress,0,.24);
  const settle = THREE.MathUtils.smoothstep(trayMotion.progress,.77,1);
  groups.tray.position.set(-.61*transfer,.29*lift-.112*settle,
    THREE.MathUtils.lerp(groups.drawer.position.z,.018,transfer));
  groups.elbow.position.z = groups.drawer.position.z;
  groups.tray.visible &&= game.drawer;
  groups.elbow.visible &&= game.drawer && !game.elbowFound;
  groups.key.visible &&= !game.keyFound;
}

function prepareSeedbox() {
  const wood = new THREE.MeshStandardMaterial({color:0x92704a,roughness:.79});
  const edge = new THREE.MeshStandardMaterial({color:0x314e42,roughness:.64});
  const metal = new THREE.MeshStandardMaterial({color:0xa77b48,metalness:.51,roughness:.39});
  const red = new THREE.MeshStandardMaterial({color:0xa55443,metalness:.29,roughness:.40});
  const box = new THREE.Group();
  groups.seedbox = box;
  room.add(box);
  function panel(parent,size,position,material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size),material);
    mesh.position.set(...position);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
  }
  panel(box,[.72,.05,.41],[-1.49,.373,1.83],edge);
  panel(box,[.72,.21,.045],[-1.49,.485,1.64],wood);
  panel(box,[.72,.21,.045],[-1.49,.485,2.02],wood);
  for (const x of [-1.824,-1.156]) panel(box,[.048,.21,.378],[x,.485,1.83],edge);
  seedLid = new THREE.Group();
  seedLid.position.set(-1.49,.605,2.03);
  box.add(seedLid);
  panel(seedLid,[.74,.048,.42],[0,0,-.196],edge);
  panel(seedLid,[.61,.012,.31],[0,.03,-.20],wood);
  for (const x of seedDialPositions) {
    panel(box,[.153,.146,.028],[x,.49,1.605],metal);
    const art = canvasTexture(100,100,()=>{});
    seedArt.push(art);
    plaque('seedbox',[x,.49,1.588],.115,.115,Math.PI,art.texture);
  }
  const back = canvasTexture(480,330,(ctx,w,h) => {
    ctx.fillStyle = '#d7c096';
    ctx.fillRect(0,0,w,h);
    ctx.strokeStyle = '#5c6e4b';
    ctx.lineWidth = 5;
    ctx.strokeRect(12,12,w-24,h-24);
    printLine(ctx,'ПОРЯДОК ПОСЕВА',w/2,66,34,'#35493e');
    seedOrder.forEach((mark,i) => {
      const x = w*(.22+i*.28);
      paintSeedSign(ctx,mark,x,163,112,'#385745');
      printLine(ctx,i+1,x,253,37,'#665137');
    });
  });
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(.53,.36),
    new THREE.MeshBasicMaterial({map:back.texture}));
  cover.position.set(1.52,1.066,-2.03);
  cover.rotation.set(Math.PI/2,0,.23);
  groups.journal.add(cover);
  function wheel(parent,position) {
    const group = new THREE.Group();
    group.position.set(...position);
    parent.add(group);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.098,.014,10,32),red);
    rim.rotation.y = Math.PI/2;
    group.add(rim);
    panel(group,[.045,.066,.070],[0,0,0],metal);
    for (const rotation of [0,Math.PI/2]) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(.020,.177,.020),red);
      spoke.rotation.x = rotation;
      group.add(spoke);
    }
    return group;
  }
  const paper = new THREE.MeshStandardMaterial({color:0xc2a77b,roughness:.89});
  panel(box,[.23,.12,.19],[-1.49,.463,1.83],paper);
  seedWheel = wheel(box,[-1.49,.546,1.83]);
  seedWheel.rotation.z = Math.PI/2;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.09,20),metal);
  hub.rotation.z = Math.PI/2;
  hub.position.set(-2.611,1.104,-.055);
  groups.pump.add(hub);
  panel(groups.pump,[.042,.057,.057],[-2.557,1.104,-.055],edge);
  valveWheel = wheel(groups.pump,[-2.526,1.104,-.055]);
  valveLamp = new THREE.Mesh(new THREE.SphereGeometry(.027,14,8),new THREE.MeshBasicMaterial());
  valveLamp.position.set(-2.614,1.104,-.705);
  groups.pump.add(valveLamp);
}

function paintFlow() {
  const {ctx,w,h,texture} = flowArt;
  const colors = ['#d3ad6b','#a1c17d','#77c1c6'];
  ctx.fillStyle = '#213b36';ctx.fillRect(0,0,w,h);
  printLine(ctx,'РАСПРЕДЕЛИТЕЛЬ',w/2,36,35,'#f1d7a1');
  for (let i=0;i<3;i++) {
    const x = w*(.195+.305*i);
    paintSeedSign(ctx,i,x,108,74,colors[i]);
    for (let bar=0;bar<4;bar++) {
      ctx.fillStyle = bar<game.flow[i] ? colors[i] : '#38534a';
      ctx.fillRect(x-40,236-bar*29,80,20);
    }
    printLine(ctx,game.flow[i],x,276,37,'#fae2ad');
    printLine(ctx,i===2 ? '↶' : '→',x,308,36,'#edd19e');
  }
  texture.needsUpdate = true;
}
function prepareGreenhouseDetails() {
  placeCaseEvidence('bench',groups.bench,[1.06,1.08,-1.68],[-Math.PI/2,0,.12],.41);
  const wood = roomMaterial(0x9d6944);
  const gold = roomMaterial(0xb59058,.46,.39);
  const teal = roomMaterial(0x345952,.20);
  const ceramic = roomMaterial(0xa6c8b3,.14,.45);
  const dark = roomMaterial(0x182e29);
  const observation = roomGroup('observation');
  const sash = roomMaterial(0x385d50,.06,.55);
  for (const x of [-2.385,-1.59,-.795]) detailBox(observation,[.067,1.94,.104],sash,[x,2.065,-2.67]);
  for (const y of [1.13,1.81,2.54,3.015]) detailBox(observation,[1.59,.055,.116],sash,[-1.59,y,-2.67]);
  detailBox(observation,[1.68,.083,.32],wood,[-1.59,1.14,-2.545]);
  detailBox(observation,[1.65,.03,.325],gold,[-1.59,1.193,-2.547]);
  for (const x of [-1.665,-1.515]) {
    detailBox(observation,[.042,.125,.033],gold,[x,2.01,-2.601]);
    detailBox(observation,[.025,.105,.061],gold,[x,2.01,-2.569]);
  }
  const window = detailMesh(observation,new THREE.PlaneGeometry(1.59,1.963),
    new THREE.MeshBasicMaterial({color:0xb1c4bd}),[-1.59,2.067,-2.739]);
  window.castShadow = false;
  new THREE.TextureLoader().load(byId('windowView').querySelector('img').src,image => {
    image.encoding = THREE.sRGBEncoding;
    image.repeat.y = .87;
    image.offset.y = .105;
    window.material.map = image;
    window.material.color.set(0xffffff);
    window.material.needsUpdate = true;
    needsShadow = true;
  });
  const shine = new THREE.MeshBasicMaterial({color:0xe9fff4,transparent:true,opacity:.11,depthWrite:false});
  for (const x of [-2.02,-1.26]) {
    const reflection = detailMesh(observation,new THREE.PlaneGeometry(.046,1.59),shine,[x,2.10,-2.726]);
    reflection.rotation.z = -.24;
    reflection.castShadow = false;
    reflection.userData.ignoreHit = true;
  }
  const can = roomGroup('wateringCan');
  const canMat = roomMaterial(0x47787b,.29,.49);
  const canRim = roomMaterial(0xad7543,.45,.40);
  detailMesh(can,new THREE.CylinderGeometry(.156,.202,.30,24),canMat,[2.19,1.235,-1.83]);
  detailMesh(can,new THREE.CylinderGeometry(.154,.154,.014,24),canRim,[2.19,1.391,-1.83]);
  detailMesh(can,new THREE.CylinderGeometry(.077,.077,.016,24),dark,[2.19,1.400,-1.83]);
  const tube = (points,radius,material) => detailMesh(can,
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point))),18,radius,10),
    material,[0,0,0]);
  tube([[2.31,1.22,-1.86],[2.43,1.26,-1.85],[2.51,1.35,-1.84]],.037,canMat);
  const rose = detailMesh(can,new THREE.CylinderGeometry(.067,.041,.045,16),canRim,[2.53,1.38,-1.83]);
  rose.rotation.z = -.66;
  tube([[2.06,1.25,-1.84],[1.94,1.34,-1.84],[1.98,1.50,-1.84],[2.11,1.40,-1.84]],.025,canRim);
  wovenMat(groups.bench,[.34,1.082,-1.92],[.42,.51],['#ab8068','#ead3aa']);
  const tags = roomGroup('tags');
  for (const [i,x] of [-1.10,-1.49,-1.87].entries()) {
    detailBox(tags,[.028,.24,.033],wood,[x,1.03,1.64]);
    detailBox(tags,[.240,.178,.038],gold,[x,1.12,1.62]);
    const art = canvasTexture(220,142,(ctx,w,h) => {
      ctx.fillStyle='#eee0b8';ctx.fillRect(0,0,w,h);
      paintSeedSign(ctx,i,61,72,131,'#385745');
      printLine(ctx,pressureTarget[i],154,75,78,'#385745');
    });
    plaque('tags',[x,1.12,1.597],.219,.157,Math.PI,art.texture);
  }
  const distribution = roomGroup('distribution');
  distribution.position.y = .45;
  detailBox(distribution,[.18,1.04,1.04],teal,[2.97,1.64,1.52]);
  detailBox(distribution,[.065,.98,.98],gold,[2.865,1.64,1.52]);
  detailBox(distribution,[.035,.83,.9],dark,[2.82,1.67,1.52]);
  flowArt = canvasTexture(480,350,()=>{});
  plaque('distribution',[2.796,1.77,1.52],.86,.66,-Math.PI/2,flowArt.texture);
  for (const z of [1.255,1.52,1.785]) {
    const knob = detailMesh(distribution,new THREE.CylinderGeometry(.076,.081,.099,18),teal,[2.774,1.415,z]);
    knob.rotation.z = Math.PI/2;
    const inset = detailBox(distribution,[.017,.020,.069],gold,[2.718,1.415,z]);
    inset.rotation.x = .24;
  }
  detailBox(distribution,[.039,.228,.58],dark,[2.797,1.163,1.52]);
  filterHatch = detailBox(distribution,[.063,.232,.58],teal,[2.737,1.17,1.52]);
  function cartridge(parent,x,y,z) {
    const filter = new THREE.Group();
    filter.position.set(x,y,z);
    filter.rotation.x = Math.PI/2;
    parent.add(filter);
    detailMesh(filter,new THREE.CylinderGeometry(.052,.052,.25,18),ceramic,[0,0,0]);
    for (const offset of [-.11,-.063,.063,.11]) {
      detailMesh(filter,new THREE.CylinderGeometry(.061,.061,.035,18),gold,[0,offset,0]);
    }
    return filter;
  }
  filterCartridge = cartridge(distribution,2.760,1.173,1.52);
  const filterSocket = detailMesh(groups.tank,new THREE.CylinderGeometry(.093,.093,.11,20),gold,[1.26,.62,1.99]);
  filterSocket.rotation.x = Math.PI/2;
  tankFilter = cartridge(groups.tank,1.26,.62,1.90);

  const leaves = [roomMaterial(0x477f54),roomMaterial(0x83a96b),roomMaterial(0x226052)];
  for (const [n,x] of [-2.55,-.48].entries()) {
    const pot = detailMesh(groups.north,new THREE.CylinderGeometry(.191,.126,.24,16),wood,[x,2.48,-2.47]);
    pot.castShadow = true;
    for (const dx of [-.105,.105]) {
      const rope = detailMesh(groups.north,new THREE.CylinderGeometry(.013,.013,.46,7),gold,[x+dx/2,2.81,-2.47]);
      rope.rotation.z = dx*.9;
    }
    for (let i=0;i<9;i++) {
      const angle = i*2.39+n;
      lowOval(groups.north,[x+Math.cos(angle)*.152,2.64-Math.floor(i/4)*.115,-2.47+Math.sin(angle)*.13],
        [.057,.105,.043],leaves[i%3]).rotation.z = Math.sin(angle)*1.10;
    }
  }
}

function prepareControls() {
  bindControl(groups.observation,'observation','Посмотреть в окно',openWindowView);
  [1.255,1.52,1.785].forEach((z,i) => {
    const next = (i+1)%3;
    controlBox('distribution','distribution',[2.702,1.415,z],[.105,.171,.171],
      () => t('Передать порцию {0} → {1}',i+1,next+1),() => {
        game.flow[i]--;
        game.flow[next]++;
        playEffect('switch');
        update();
      },() => game.waterOn && !game.flowReady && game.flow[i]>0 && game.flow[next]<4);
  });
  controlBox('distribution','distribution',[2.706,1.173,1.52],[.103,.18,.34],'Взять фильтр',
    () => take('filter'),() => game.flowReady && !game.filterFound);
  controlBox('tank','tank',[1.26,.62,1.89],[.24,.22,.21],'Установить фильтр',
    () => useAt('filter'),() => held('filter'));
  bindControl(groups.drawer,'bench','Выдвинуть ящик',() => {
    game.drawer = true;
    playEffect('drawer');
    update();
  },() => !game.drawer);
  bindControl(groups.tray,'bench','Отодвинуть лоток',() => {game.trayMoved = true; update();},
    () => game.drawer && !game.trayMoved);
  controlBox('elbow','bench',[1.35,.956,-1.84],[.28,.08,.28],'Взять медное колено',() => take('elbow'),
    () => game.drawer && game.trayMoved && trayMotion.progress>.45 && !game.elbowFound);
  seedDialPositions.forEach((x,i) => {
    controlBox('seedbox','seedbox',[x,.49,1.577],[.156,.146,.034],
      () => t('Знак {0}: {1}',i+1,t(seedSigns[game.seedMarks[i]])),() => {
        game.seedMarks[i] = (game.seedMarks[i]+1)%seedSigns.length;
        if (game.seedMarks.every((mark,j) => mark===seedOrder[j])) playEffect('drawer');
        update();
      },() => !game.seedboxOpen);
  });
  controlBox('seedbox','seedbox',[-1.49,.552,1.83],[.24,.072,.24],'Взять рукоятку',
    () => take('wheel'),() => game.seedboxOpen && !game.wheelFound);
  controlBox('pump','pump',[-2.522,1.104,-.055],[.10,.23,.23],
    () => game.wheelIn ? 'Открыть вентиль' : 'Установить рукоятку',() => {
      if (!game.wheelIn) return useAt('wheel');
      game.valveOpen = true;
      playEffect('switch');
      update();
    },() => !game.valveOpen && (game.wheelIn || held('wheel')));

  const tileSize = gridSize/pipeSide;
  pipes.forEach((_,i) => {
    const col = i%pipeSide;
    const row = Math.floor(i/pipeSide);
    const offset = (pipeSide-1)/2;
    const plate = [-2.606,1.8 +(offset-row)*tileSize,-.70 +(offset-col)*tileSize];
    controlBox('pump','pump',plate,[.034,tileSize,tileSize],() =>
      i===missingElbow && !game.elbowIn ? 'Вставить колено' :
        t('Секция {0}: {1} и {2}',i+1,...ends(i).map(port => t(names[port]))),() => {
          if (i===missingElbow && !game.elbowIn) useAt('elbow');
          else {
            game.pipes[i] = (game.pipes[i]+1)%4;
            puzzleChanged(paintPipeBoard);
          }
        },() => !routeShape() && (i!==missingElbow || game.elbowIn || held('elbow')));
  });
  controlBox('key','tank',[.81,.59,2.105],[.32,.08,.23],'Взять ключ',() => take('key'),
    () => game.waterOn && game.filterIn && waterHeight>1.17 && !game.keyFound);
  controlBox('exit','exit',[2.783,1.21,.015],[.10,.32,.29],'Применить ключ',() => useAt('key'),() => held('key'));
  bindControl(groups.exit,'exit','Посмотреть финал',showVictory,() => game.won);
}

const roomId = document.body.dataset.room;
const stageRoom = Campaign.rooms.find(room => room.id === roomId);
const storageKey = stageRoom.saveKey;
const roomReturn = byId('roomMenu');
const progress = Campaign.snapshot();
const replayRequested = new URLSearchParams(location.search).get('replay') === '1';
const replay = replayRequested && Campaign.canReplay(stageRoom,progress);
const levelAllowed = location.protocol === 'file:' || Campaign.unlocked(stageRoom,progress);
let game = newGame();
if (!replay && progress.levels[roomId]) game = {...game,...progress.levels[roomId]};
const save = () => {
  try { localStorage.setItem(storageKey, JSON.stringify(game)); } catch {}
};
let selected = '';
let inspected = '';

function held(item) {
  return game[item + 'Found'] && !game[inventory[item][2]];
}
function canUse(item,here) {
  return Boolean(item && held(item) && inventory[item][1] === here);
}
function put(item) {
  if (!canUse(item,inspected)) return;
  const outcome = inventory[item][2];
  const firstWin = outcome === 'won' && !Campaign.snapshot().completed.has(roomId);
  game[outcome] = true;
  if (firstWin) game.hintRewardPending = true;
  selected = '';
  update();
  if (outcome === 'won') {
    Campaign.storeVisit(roomId,true);
    settleHintReward();
    playEffect('door');
    beginExitFlight(showVictory);
  }
}
function useAt(item) {
  if (!selected || selected === item) put(item);
}
function puzzleChanged(repaint) {
  if (resolvePuzzles()) {
    playEffect('switch');
    update();
  } else {
    save();
    repaint();
    needsShadow = true;
  }
}

function action(label, run, secondary = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'action' + (secondary ? ' secondary' : '');
  button.textContent = t(label);
  button.onclick = run;
  return button;
}
function renderInventory() {
  const row = byId('items');
  const focusedItem = document.activeElement?.dataset.item;
  const owned = Object.keys(inventory).filter(held);
  const buttons = owned.map(item => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'item';
    button.dataset.item = item;
    button.setAttribute('aria-pressed', String(selected === item));
    button.setAttribute('aria-label',t(inventory[item][0]));
    button.title = t(inventory[item][0]);
    const image = new Image();
    image.alt = '';
    image.draggable = false;
    image.src = itemThumbnail(item);
    button.append(image);
    button.onclick = () => {
      if (inspected === 'held') {
        selected = item;
        showHeldModel(heldModel(item));
        inspect('held');
        renderInventory();
        return;
      }
      selected = selected === item ? '' : item;
      renderInventory();
    };
    return button;
  });
  row.replaceChildren(...buttons);
  byId('inventory').hidden = owned.length === 0;
  byId('inspectItem').hidden = !selected || inspected === 'held';
  if (focusedItem) buttons.find(button => button.dataset.item === focusedItem)?.focus({preventScroll:true});
}
byId('inspectItem').onclick = () => {
  if (!selected || !held(selected)) return;
  showHeldModel(heldModel(selected));
  inspect('held');
};
function update() {
  resolvePuzzles();
  save();
  renderInventory();
  if (room) updateRoom();
}
function take(item) {
  game[item + 'Found'] = true;
  update();
  byId('inventoryStatus').textContent = t('Подобрано: {0}',t(inventory[item][0]));
  if (!reducedMotion) {
    byId('items').querySelector('[data-item="' + item + '"]')?.animate([
      {opacity:.25,transform:'translateY(9px) scale(.85)'},
      {opacity:1,transform:'translateY(0) scale(1)'},
    ],{duration:240,easing:'ease-out'});
  }
}
function inspect(id) {
  if (!room) return;
  resetInspectionOrbit();
  inspected = id;
  if(id==='radio' && soundOn && !game.radioOn) toggleBroadcast();
  if(typeof focusBroadcast==='function')focusBroadcast();
  byId('inspectItem').hidden = !selected || id === 'held';
  needsShadow = true;
  byId('close').hidden = false;
  byId('left').disabled = byId('right').disabled = true;
  const name = id === 'held' ? inventory[selected][0] : stations[id][0];
  const clue = inspectionClues[id]?.();
  byId('inspectionName').textContent = [t(name),t(clue),
    canRotateInspection(id) && t('Перетяни или нажми стрелку, чтобы повернуть.')].filter(Boolean).join(' ');
  stage.classList.add('inspecting');
}
function closeInspect(restoreFocus = false) {
  if (closeWindowView()) {
    if (restoreFocus) byId('close').focus({preventScroll:true});
    return;
  }
  const previous = inspected;
  inspected = '';
  if(typeof focusBroadcast==='function')focusBroadcast();
  if (previous === 'held') inventoryDisplay.visible = false;
  resetInspectionOrbit();
  needsShadow = true;
  byId('close').hidden = true;
  byId('inspectItem').hidden = !selected;
  byId('left').disabled = byId('right').disabled = false;
  byId('inspectionName').textContent = '';
  stage.classList.remove('inspecting');
  if (restoreFocus && keyboardTargets[previous]) {
    keyboardTargets[previous].hidden = false;
    keyboardTargets[previous].focus({preventScroll:true});
  }
  if (restoreFocus && previous === 'held' && selected) byId('inspectItem').focus({preventScroll:true});
}
byId('close').onclick = () => closeInspect(true);

function showModal(title, description, buttons, photo = false) {
  const heading = document.createElement('h2');
  heading.id = 'modalTitle';
  heading.tabIndex = -1;
  heading.textContent = t(title);
  const p = document.createElement('p');
  p.textContent = t(description);
  const actions = document.createElement('div');
  actions.className = 'actions';
  actions.append(...buttons);
  modal.replaceChildren(heading, ...(description ? [p] : []), actions);
  if (photo && COAST) {
    const image = new Image();
    image.src = COAST;
    image.alt = '';
    image.className = 'modal-photo';
    modal.prepend(image);
  }
  modal.setAttribute('aria-labelledby', heading.id);
  if (!modal.open) modal.showModal();
  // Focusing the first action scrolls past the beginning of long documents.
  heading.focus({preventScroll:true});
  modal.scrollTop = 0;
}
function reset() {
  endExitFlight();
  closeWindowView();
  if (modal.open) modal.close();
  resetInterior();
  game = newGame();
  selected = '';
  byId('inventoryStatus').textContent = '';
  closeInspect();
  targetAngle = angle = windowState.angle = firstAngle;
  byId('angleLabel').textContent = t(views[0]);
  update();
}
byId('restart').onclick = () => showModal('Начать заново?', 'Все найденные предметы и открытые замки будут сброшены.', [
  action('Продолжить игру', () => modal.close(), true),
  action('Начать заново', reset),
]);
const openRooms = () => window.location.assign(roomReturn.href);
const openCaseFile = (id='') => location.assign(roomReturn.href.split('#')[0]+'#casefile'+(id ? '/'+id : ''));
function nextRoomAction() {
  if (stageRoom.bonus) return [];
  const next = Campaign.mainRooms[Campaign.mainRooms.indexOf(stageRoom)+1];
  if (roomId===Investigation.finalRoom && !Investigation.solved()) {
    return [action('Открыть папку дела',()=>openCaseFile())];
  }
  return next ? [action('Следующая комната',() => {
    if (Campaign.unlocked(next,Campaign.snapshot())) location.assign(next.href);
  })] : Campaign.mosaicReady() ? [action(Campaign.mosaicComplete() ? 'Тайное панно' : 'Собрать панно',
    () => location.assign(roomReturn.href.split('#')[0]+'#mosaic'))] : [];
}
function renderKeyBalance() {
  const {balance} = HintKeys.snapshot();
  byId('keyBalance').textContent = new Intl.NumberFormat(Locale.current()).format(balance);
  byId('hintWallet').setAttribute('aria-label',t('Ключи подсказок: {0}',balance));
}
function settleHintReward() {
  const completedGame = game;
  if (!completedGame.hintRewardPending) return;
  HintKeys.reward(roomId).then(outcome => {
    if (outcome === 'ok' || outcome === 'already') {
      delete completedGame.hintRewardPending;
      if (game === completedGame) save();
    }
    renderKeyBalance();
  }).catch(() => {});
}
function keyOperation(label,run,after) {
  const button = action(label,async () => {
    for (const control of modal.querySelectorAll('button')) control.disabled = true;
    const outcome = await run().catch(() => 'error');
    renderKeyBalance();
    if (modal.open && modal.contains(button)) after(outcome);
  });
  return button;
}
function showKeyShop(back,notice = '') {
  const {balance} = HintKeys.snapshot();
  const description = [
    notice,t('Тестовые наборы начисляются бесплатно. Оплата отключена.'),t('Осталось ключей: {0}.',balance),
  ].filter(Boolean).join('\n');
  showModal('Тестовый магазин',description,[
    ...HintKeys.packs.map(amount => keyOperation(t('Получить тестовые ключи: {0}',amount),
      () => HintKeys.claimTestPack(amount),
      result => showKeyShop(back,result === 'ok' ? t('Начислено ключей: {0}.',amount) : keyError()))),
    back ? action('Вернуться к подсказке',back,true) : action('Вернуться в комнату',() => modal.close(),true),
  ]);
}
const keyError = () => t('Не удалось сохранить ключи. Проверь доступ к хранилищу браузера.');
function showHint(notice = '') {
  if (game.won) return showVictory();
  const next = getHints().find(([needed]) => needed);
  if (!next) return showVictory();
  const [,clue,detail,id] = next;
  const key = roomId+'/'+id;
  const {balance,clues} = HintKeys.snapshot();
  const shown = clues[key] ?? 0;
  const messages = [notice,shown ? t(shown === 1 ? clue : detail) : '',t('Осталось ключей: {0}.',balance)];
  const buttons = [];
  if (shown < 2) {
    if (balance < 1) {
      messages.push(t('Не хватает ключей для подсказки.'));
      buttons.push(action('Получить ключи',() => showKeyShop(showHint)));
    } else {
      buttons.push(keyOperation(shown ? 'Подсказать точнее · 1 ключ' : 'Открыть подсказку · 1 ключ',
        () => HintKeys.reveal(key,shown+1), result => showHint(result === 'error' ? keyError() : '')));
    }
  }
  if (!shown) messages.push(t('За первое прохождение комнаты — 2 ключа.'));
  buttons.push(action('Вернуться в комнату',() => modal.close(),true));
  showModal('Подсказка',messages.filter(Boolean).join('\n'),buttons);
}
byId('hint').onclick = () => showHint();
byId('hintWallet').onclick = () => showKeyShop();
window.addEventListener('storage',event => {
  if (event.key === HintKeys.key || event.key === null) renderKeyBalance();
});

const windowView = byId('windowView');
const weatherCanvas = byId('windowWeather');
const weatherContext = weatherCanvas.getContext('2d');
const weatherDrops = Array.from({length:96}, () => [Math.random(),Math.random(),Math.random()]);
const windowIsOpen = () => !windowView.hidden;
const canRotateInspection = id => Boolean(id && !fixedInspections.includes(id) && !decorActions[id]);

function openWindowView() {
  windowView.dataset.weather = windowWeather;
  windowView.hidden = false;
  needsShadow = true;
  paintWindowWeather(performance.now());
}
function closeWindowView() {
  if (!windowIsOpen()) return false;
  windowView.hidden = true;
  needsShadow = true;
  return true;
}
function paintWindowWeather(time) {
  if (!windowIsOpen() || windowWeather === 'clear') return;
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  if (weatherCanvas.width !== w || weatherCanvas.height !== h) {
    weatherCanvas.width = w;
    weatherCanvas.height = h;
  }
  const elapsed = reducedMotion ? 0 : time*.001;
  const rain = windowWeather === 'rain';
  const ctx = weatherContext;
  ctx.clearRect(0,0,w,h);
  ctx.strokeStyle = '#d7e9f4';
  ctx.fillStyle = '#faffff';
  ctx.lineWidth = .85;
  for (const [index,[seedX,seedY,depth]] of weatherDrops.entries()) {
    if (!rain && index>=70) break;
    const y = ((seedY+elapsed*(rain ? .64+depth*.68 : .07+depth*.10))%1)*h;
    const wind = rain ? y*.20 : 19*Math.sin(seedY*18+elapsed*.8)+elapsed*(5+depth*8);
    const x = ((seedX*w+wind)%w+w)%w;
    ctx.beginPath();
    if (rain) {
      ctx.globalAlpha = .15+depth*.31;
      ctx.moveTo(x,y);
      ctx.lineTo(x+2+depth*4,y+11+depth*22);
      ctx.stroke();
    } else {
      ctx.globalAlpha = .32+depth*.46;
      ctx.arc(x,y,.65+depth*1.65,0,Math.PI*2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

let exitFlight;
const exitCamera = new THREE.PerspectiveCamera(51,1,.034,90);
function beginExitFlight(done) {
  if (reducedMotion) return done();
  const [,y,z] = doorway;
  const from = new THREE.Vector3(1.08,y,z);
  exitFlight = {start:performance.now(),from,done,finished:false};
  byId('game').classList.add('exit-flight');
  positionKeyboardTargets();
}
function renderExitFlight(now) {
  const shot = exitFlight;
  if (shot.finished && !needsShadow) return;
  const elapsed = Math.max(0,now-shot.start);
  const progress = THREE.MathUtils.smoothstep(elapsed,190,1540);
  const [x,y,z] = doorway;
  exitCamera.position.copy(shot.from);
  exitCamera.position.x = THREE.MathUtils.lerp(shot.from.x,x+1.12,progress);
  exitCamera.position.y += .10*progress;
  exitCamera.aspect = aspect;
  exitCamera.lookAt(x+7,y+.36*progress,z);
  exitCamera.updateProjectionMatrix();
  if (exitCamera.position.x>x+.12) {
    windowView.dataset.weather = windowWeather;
    windowView.hidden = false;
    windowView.style.opacity = THREE.MathUtils.smoothstep(exitCamera.position.x,x+.12,x+.85);
  }
  if (needsShadow) renderer.shadowMap.needsUpdate = true;
  needsShadow = false;
  renderer.render(scene,exitCamera);
  if (!shot.finished && elapsed>=1670) {
    shot.finished = true;
    shot.done();
  }
}
function endExitFlight() {
  if (!exitFlight) return;
  exitFlight = null;
  closeWindowView();
  windowView.style.removeProperty('opacity');
  byId('game').classList.remove('exit-flight');
  needsShadow = true;
}
modal.addEventListener('close',endExitFlight);

function roomGroup(name) {
  const group = new THREE.Group();
  groups[name] = group;
  room.add(group);
  return group;
}
function roomMaterial(color,metalness=0,roughness=.76) {
  return new THREE.MeshStandardMaterial({color:new THREE.Color(color).convertSRGBToLinear(),metalness,roughness});
}
function detailMesh(parent,shape,material,position) {
  const mesh = new THREE.Mesh(shape,material);
  mesh.position.set(...position);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function detailBox(parent,size,material,position) {
  return detailMesh(parent,new THREE.BoxGeometry(...size),material,position);
}
function hidePaintingFragment(station,parent,position,facing='down',available=()=>true) {
  const tile = detailBox(parent,[.101,.022,.085],roomMaterial(0xb28152,.3,.43),position);
  const mark = canvasTexture(100,84,(ctx,w,h)=>{
    ctx.fillStyle='#efe1b7';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#477872';ctx.beginPath();ctx.moveTo(6,66);ctx.lineTo(45,28);
    ctx.lineTo(62,50);ctx.lineTo(89,22);ctx.lineTo(94,71);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#916537';ctx.strokeRect(4,4,w-8,h-8);
  }).texture;
  const tileFace = new THREE.Mesh(new THREE.PlaneGeometry(.097,.081),new THREE.MeshBasicMaterial({map:mark}));
  tileFace.rotation.x = Math.PI/2;
  tileFace.position.y = -.012;
  tile.add(tileFace);
  if(facing==='back') tile.rotation.x = Math.PI/2;
  tile.visible = !Campaign.hasFragment(roomId);
  bindControl(tile,station,'Взять фрагмент панно',()=>{
    Campaign.collectFragment(roomId);
    if (Campaign.hasFragment(roomId)) {
      tile.visible = false;
      playEffect('bell');
      const progress = byId('fragmentStatus');
      const count = Campaign.mosaicRooms.filter(Campaign.hasFragment).length;
      progress.textContent = t('Найден фрагмент панно')+' · '+count+' / '+Campaign.mosaicRooms.length;
      progress.hidden = false;
      setTimeout(()=>{progress.hidden=true},1900);
      needsShadow = true;
    }
  },()=>tile.visible && available());
  return tile;
}
function lowOval(parent,position,size,material) {
  const mesh = detailMesh(parent,new THREE.SphereGeometry(1,18,12),material,position);
  mesh.scale.set(...size);
  return mesh;
}
function wovenMat(parent,position,size,colors) {
  const [x,y,z] = position;
  const [w,d] = size;
  const cloth = canvasTexture(384,192,(ctx,width,height) => {
    ctx.fillStyle=colors[0]; ctx.fillRect(0,0,width,height);
    for(let i=0;i<height;i+=3) {
      ctx.fillStyle=i%2 ? '#f0d7b516' : '#151a261c';
      ctx.fillRect(0,i,width,1);
    }
    ctx.strokeStyle=colors[1]; ctx.lineWidth=7; ctx.strokeRect(13,13,width-26,height-26);
    ctx.lineWidth=2; ctx.strokeRect(24,22,width-48,height-44);
    for(const a of [34,width-34]) for(const b of [30,height-30]){
      ctx.beginPath(); ctx.moveTo(a-11,b); ctx.lineTo(a,b-8);
      ctx.lineTo(a+11,b); ctx.lineTo(a,b+8); ctx.closePath(); ctx.fillStyle=colors[1]; ctx.fill();
    }
  }).texture;
  const rug = detailMesh(parent,new THREE.PlaneGeometry(w,d),
    new THREE.MeshStandardMaterial({map:cloth,roughness:1}),[x,y,z]);
  rug.rotation.x = -Math.PI/2;
  rug.castShadow = false;
}

function placeCaseEvidence(station,parent,position,rotation,width=.36) {
  const evidence = Investigation.document(roomId);
  if (!evidence || Investigation.has(roomId)) return;
  const height = width*(evidence.art==='receipt' ? .53 : .64);
  const paper = detailBox(parent,[width,height,.008],roomMaterial(0xd4c19b),position);
  paper.rotation.set(...rotation);
  const art = canvasTexture(480,232,(ctx,w,h)=>Investigation.artwork(roomId,ctx,w,h));
  const print = new THREE.Mesh(new THREE.PlaneGeometry(width-.005,height-.005),
    new THREE.MeshBasicMaterial({map:art.texture}));
  print.position.z = .0045;
  paper.add(print);
  bindControl(paper,station,'Осмотреть документ',()=>{
    const saved = Investigation.add(roomId);
    if (saved) {
      paper.visible = false;
      playEffect('bell');
      needsShadow = true;
      byId('inventoryStatus').textContent = t('Документ добавлен в материалы дела.');
    }
    const buttons = [action('Продолжить осмотр',()=>modal.close(),true)];
    if (saved) buttons.unshift(action('Открыть папку дела',()=>openCaseFile(roomId)));
    showModal(evidence.title,evidence.date+'\n\n'+evidence.body,buttons);
  },()=>paper.visible && !Investigation.has(roomId));
}

// Fixed architectural details live on their own wall so that cutaways and
// close-ups use the same geometry. All dimensions below are in scene units.
const interiorGestures = new Set();
const furnishings = [];
const furnitureReset = [];
const timber = {};
const detailColors = new Map();
const tau = Math.PI*2;
let workshopDim = false;
function finishColor(hex) {
  if (!detailColors.has(hex)) detailColors.set(hex,roomMaterial(hex));
  return detailColors.get(hex);
}
function partGroup(parent,x=0,y=0,z=0,rotation=0) {
  const part = new THREE.Group();
  part.position.set(x,y,z);
  part.rotation.y=rotation;
  parent.add(part);
  return part;
}
function block(parent,x,y,z,w,h,d,mat,round=0) {
  const shape = round ? new THREE.BoxGeometry(w,h,d,5,5,5) : new THREE.BoxGeometry(w,h,d);
  if (round) {
    const p=shape.attributes.position,n=shape.attributes.normal;
    const r=Math.min(w*.49,h*.49,d*.49,round);
    const v=new THREE.Vector3(), core=new THREE.Vector3();
    const half=new THREE.Vector3(w/2-r,h/2-r,d/2-r);
    const negative=half.clone().negate();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      // Subdivide close to the edges. Broad faces remain flat.
      for(const [a,limit] of [['x',w/2],['y',h/2],['z',d/2]]) {
        const f=Math.abs(v[a])/limit;
        v[a]=Math.sign(v[a])*(limit-r*(1-f)/.78);
      }
      core.copy(v).clamp(negative,half);
      v.sub(core).normalize();
      n.setXYZ(i,v.x,v.y,v.z);
      v.multiplyScalar(r).add(core);
      p.setXYZ(i,v.x,v.y,v.z);
    }
  }
  return fixedDetail(parent,shape,mat,x,y,z);
}
function spool(parent,x,y,z,r,h,mat,top=r) {
  return fixedDetail(parent,new THREE.CylinderGeometry(top,r,h,24),mat,x,y,z);
}
function fixedDetail(parent,shape,mat,x,y,z){
  const mesh=detailMesh(parent,shape,typeof mat==='number'?finishColor(mat):mat,[x,y,z]);
  mesh.userData.joinery=true;
  return mesh;
}
function piping(parent,path,r,mat) {
  const curve = new THREE.CatmullRomCurve3(path.map(q=>new THREE.Vector3(...q)));
  return detailMesh(parent,new THREE.TubeGeometry(curve,path.length*4,r,7),mat,[0,0,0]);
}
function detailPlane(parent,x,y,z,w,h,map,rotation=0,unlit=false) {
  const Mat=unlit ? THREE.MeshBasicMaterial : THREE.MeshStandardMaterial;
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new Mat({map,transparent:true,depthWrite:false}));
  plane.position.set(x,y,z);
  plane.rotation.y=rotation;
  plane.receiveShadow=!unlit;
  plane.userData.ignoreHit=true;
  parent.add(plane);
  return plane;
}
let falloff;
function aura(parent,pos,w,h,color,amount,rotation=0,floor=false) {
  if(!falloff) falloff=canvasTexture(128,128,(ctx)=>{
    const g=ctx.createRadialGradient(64,64,0,64,64,64);
    for(const [t,a] of [[0,1],[.3,.68],[.6,.25],[.8,.07],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')');
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  }).texture;
  const mesh=detailPlane(parent,...pos,w,h,falloff,rotation,true);
  mesh.material.color.set(color).convertSRGBToLinear();
  mesh.material.opacity=amount;
  mesh.material.toneMapped=false;
  if(floor)mesh.rotation.x=-Math.PI/2;
  else mesh.material.blending=THREE.AdditiveBlending;
  return mesh;
}
function shadowAt(parent,x,y,z,w,d,opacity=.56){
  return aura(parent,[x,y,z],w,d,0x231318,opacity,0,true);
}
function furnishingStation(id,name,wall,xyz,angle,extent,tilt,action) {
  const model=roomGroup(id);
  model.position.set(...xyz);
  model.rotation.y=angle;
  stations[id]=[name,xyz,wall,[id]];
  focusPositions[id]=model.position.clone();
  if(wall) rotatedSurfaces[wall].push(id);
  fixedInspections.push(id);
  inspectionAngles[id]=angle;
  inspectionElevations[id]=tilt;
  inspectionSizes[id]=extent;
  if(action)decorActions[id]=action;
  return model;
}
function slidingDrawers(id,trays,travel){
  let current=-1, pulling=null;
  for(const [index,tray] of trays.entries()){
    const set=open=>{
      if(open===(current===index))return;
      current=open?index:-1;
      playEffect(open?'drawer':'drawer-close');
      needsShadow=true;
    };
    const handle=bindControl(tray,id,()=>t(current===index?'Задвинуть ящик {0}':'Выдвинуть ящик {0}',index+1),()=>set(current!==index));
    handle.preview=(dx,dy)=>{
      if(dx===null){pulling=null;return}
      const pixels=Math.max(26,travel*Math.sin(windowState.pitch)*stage.clientHeight/(2*halfHeight));
      pulling={index,z:travel*THREE.MathUtils.clamp((current===index?1:0)+dy/pixels,0,1)};
    };
    handle.slide=(dx,dy)=>{if(Math.abs(dy)>7)set(dy>0)};
  }
  furnishings.push(ease=>{
    let changed=false;
    for(const [i,d] of trays.entries()){
      const active=pulling?.index===i;
      const z=active?pulling.z:(current===i?travel:0);
      if(approach(d.position,'z',z,active?1:ease))changed=true;
    }
    return changed;
  });
  furnitureReset.push(()=>{current=-1;pulling=null});
}
function buildLibrary(position,wall,angle,scale=1,id='books') {
  const shelf=furnishingStation(id,'Книжная полка',wall,position,angle,[.88*scale,.52*scale],2);
  shelf.scale.setScalar(scale);
  interiorGestures.add(id);
  const {oak,brass,dark}=timber;
  block(shelf,0,-.294,-.02,1.66,.08,.54,oak,.016);
  block(shelf,0,-.294,.254,1.63,.023,.014,brass);
  block(shelf,0,.015,-.239,1.54,.56,.035,dark);
  for(const s of [-1,1]){
    block(shelf,.76*s,.014,-.02,.064,.58,.47,oak,.015);
    block(shelf,.76*s,-.402,-.165,.05,.22,.11,brass);
  }
  const colors=[0xb35838,0x34615c,0x324766,0xcf984b,0x782f34,0x244859,0x829574,0x924936,0x345249];
  const books=[];
  let current=-1, pulling=null;
  for(let i=0;i<9;i++){
    const height=[.46,.50,.40,.45,.51,.43,.48,.41,.49][i],w=.147;
    const book=partGroup(shelf,(i-4)*.157,height/2-.251,-.022);
    const cover=finishColor(colors[i]);
    block(book,0,0,-.021,w-.022,height-.023,.31,0xcdab76);
    for(const dir of [-1,1])block(book,dir*(w/2-.006),0,-.018,.012,height,.38,cover);
    block(book,0,0,.17,w,height,.039,cover,.015);
    const art=canvasTexture(112,370,(c,w,h)=>{
      c.fillStyle='#ffdc96';
      for(const y of [19,28,282,308,342])c.fillRect(8,y,w-16,y===282?10:4);
      c.fillStyle='#fae1ac';c.fillRect(17,63,w-34,86);
      printLine(c,['I','II','III','IV','V','VI','VII','VIII','IX'][i],w/2,104,39,'#492f24',67);
      c.strokeStyle='#ffdc96';c.lineWidth=4;c.beginPath();c.arc(w/2,210,18,0,tau);c.stroke();
    }).texture;
    detailPlane(book,0,0,.191,w-.006,height,art);
    books.push(book);
    const move=value=>{
      current=value;
      playEffect('pages');needsShadow=true;
    };
    const control=bindControl(book,id,()=>t('Передвинуть книгу {0}',i+1),()=>move(current===i?-1:i));
    const distance=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx:dy;
    control.preview=(dx,dy)=>{
      pulling=dx===null?null:{i,step:THREE.MathUtils.clamp((current===i?1:0)+distance(dx,dy)/68,0,1)};
    };
    control.slide=(dx,dy)=>move(distance(dx,dy)>0 ? i : -1);
  }
  furnishings.push(ease=>{
    let changed=false;
    for(const [i,b] of books.entries()){
      const step=pulling?.i===i?pulling.step:Number(current===i);
      if(approach(b.position,'z',-.022+step*.238,pulling?1:ease))changed=true;
      if(approach(b.rotation,'x',step*.21,pulling?1:ease))changed=true;
    }
    return changed;
  });
  furnitureReset.push(()=>{current=-1;pulling=null});
}
function hangingPlant(parent,x,y,z,scale,flowers=false){
  const planter=partGroup(parent,x,y,z);
  planter.scale.setScalar(scale);
  spool(planter,0,0,0,.15,.25,0xad512a,.206);
  spool(planter,0,.105,0,.218,.048,0xce7643);
  spool(planter,0,.134,0,.189,.012,0x4e3723);
  for (let i=0;i<3;i++){
    const a=2.094*i;
    piping(planter,[[.193*Math.cos(a),.11,.193*Math.sin(a)],[.09*Math.cos(a),.4,.09*Math.sin(a)],[0,.66,0]],.008,timber.brass);
  }
  for(let i=0;i<14;i++){
    const a=i*2.39;
    const leaf=lowOval(planter,[.181*Math.cos(a),.19+.078*Math.sin(i*3),.181*Math.sin(a)],
      [.064,.148,.047],finishColor([0x46694d,0x688848,0x82954a,0x2d5940][i%4]));
    leaf.rotation.set(Math.sin(a)*1.21,0,-Math.cos(a)*1.23);
    if(i%4===0){
      const vx=.239*Math.cos(a),vz=.239*Math.sin(a);
      piping(planter,[[vx*.55,.16,vz*.55],[vx,.111,vz],[vx*1.12,-.14,vz*1.12],[vx,-.38-i*.012,vz]],.009,finishColor(0x57733f));
      for(let j=0;j<5;j++){
        lowOval(planter,[vx+(j%2?.052:-.052),.01-j*.09,vz],[.051,.075,.032],
          finishColor(j===4&&flowers?0xffab5b:j%2?0x638439:0x90a455)).rotation.z=j%2?.8:-.8;
      }
    }
  }
  return planter;
}
function wallLamp(position,wall,angle) {
  const node=furnishingStation('sconce','Настенный светильник',wall,position,angle,[.4,.5],0,()=>{
    workshopDim=!workshopDim;
    playEffect('switch');needsShadow=true;
  });
  block(node,0,.03,.008,.176,.32,.067,timber.dark,.03);
  piping(node,[[0,.03,.018],[0,.125,.18],[0,.10,.27],[0,.024,.27]],.025,timber.brass);
  spool(node,0,.025,.27,.078,.099,timber.brass);
  spool(node,0,-.079,.27,.22,.152,timber.patina,.08);
  const bulb = new THREE.MeshBasicMaterial({color:0xffe6a1,toneMapped:false});
  lowOval(node,[0,-.161,.27],[.101,.079,.101],bulb);
  const glow=aura(node,[0,-.284,.042],1.54,1.94,0xff9d3e,.58);
  const rim=aura(node,[0,-.174,.40],.88,.74,0xffb350,.39);
  const light=new THREE.PointLight(0xffac55,1.65,2.4,1.7);
  const p=new THREE.Vector3(0,-.29,.34);
  light.position.copy(p.applyAxisAngle(new THREE.Vector3(0,1,0),angle).add(node.position));
  scene.add(light);
  furnishings.push(ease=>{
    const v=workshopDim?0:1;
    bulb.color.set(workshopDim?0x4c3a28:0xffebad);
    let changing=approach(glow.material,'opacity',v*.63,ease);
    rim.material.opacity=glow.material.opacity*.58;
    light.intensity=node.visible?glow.material.opacity*2.4:0;
    if(roomId!=='lighthouse'){
      for(const [name,value] of [['ambient',lighting.ambient??1.32],['key',lighting.keyPower??1.76],['fill',lighting.fillPower??.84]]){
        if(approach(roomLights[name],'intensity',value*(workshopDim?(name==='key'?.21:.51):1),ease))changing=true;
      }
    }
    return changing;
  });
}
function wovenCarpet(parent,x,y,z,w,d,palette) {
  const art=canvasTexture(768,512,(c,W,H)=>{
    const [ground,edge,cream,accent]=palette;
    c.fillStyle=ground;c.fillRect(0,0,W,H);
    function rhombus(x,y,r,h,fill) {
      c.fillStyle=fill;c.beginPath();c.moveTo(x-r,y);c.lineTo(x,y-h);c.lineTo(x+r,y);c.lineTo(x,y+h);c.fill();
    }
    for(const [offset,color,line] of [[7,edge,11],[18,cream,4],[43,accent,25],[60,cream,5],[74,edge,10],[87,cream,2]]) {
      c.strokeStyle=color;c.lineWidth=line;c.strokeRect(offset,offset,W-offset*2,H-offset*2);
    }
    for(let i=0;i<24;i++)for(const a of [42,H-42])rhombus(39+i*30,a,10,9,edge);
    for(let i=0;i<13;i++)for(const a of [42,W-42])rhombus(a,77+i*30,9,10,edge);
    for(let i=0;i<3;i++){
      const u=W/2+(i-1)*188;
      for(const [r,h,fill] of [[101,132,edge],[90,115,cream],[81,104,edge],[61,82,accent],[40,54,ground],[14,20,cream]])rhombus(u,H/2,r,h,fill);
    }
    for(const b of [138,H-138])for(let i=0;i<4;i++){
      rhombus(105+i*186,b,28,36,cream);rhombus(105+i*186,b,20,26,edge);
    }
    for(let i=0;i<H;i+=3){c.fillStyle=i%2?'#ffcd9317':'#361c2228';c.fillRect(0,i,W,1)}
  }).texture;
  const rug=detailPlane(parent,x,y,z,w,d,art);
  rug.rotation.x=-Math.PI/2;
  rug.material.transparent=false; rug.material.depthWrite=true;
  for(const edge of [-1,1]){
    const trim=block(parent,x+edge*(w/2+.033),y-.006,z,.08,.01,d-.03,0xe5c899);
    trim.castShadow=false;trim.userData.ignoreHit=true;
  }
}
function prepareInterior() {
  Object.assign(timber,{oak:finishColor(0x8c4d2e),dark:finishColor(0x4a2d23),brass:roomMaterial(0xdfa457,.36,.33),
    patina:finishColor(0x235053),ivory:finishColor(0xffde9d)});
  roomLights.key.position.set(1.9,7,1.1);
  roomLights.key.shadow.radius=2;
  if(roomId==='lighthouse') buildWorkshop();
  else buildOtherInterior();
  batchWoodwork();
}
function updateInterior(ease,time){
  for(const step of furnishings) if(step(ease,time))needsShadow=true;
}
function resetInterior(){
  workshopDim=false;
  for(const step of furnitureReset)step();
}
function buildOtherInterior(){
  if(roomId==='greenhouse'){
    dressGreenhouse();
    buildLibrary([-2.801,1.631,1.246],'west',Math.PI/2,.84);
    wallLamp([-.277,2.52,-2.52],'north',0);
  } else {
    buildLibrary([2.191,1.79,-2.308],'north',0,.729);
    wallLamp([1.58,2.749,-2.464],'north',0);
    dressChapter();
  }
}

// A small hanging basket has its pivot at the suspension hook.
function swingBasket(pos,wall,scale=.87) {
  let start=-Infinity;
  const basket=furnishingStation('ivy','Подвесное кашпо',wall,pos,0,[.4,.4],0,()=>{
    start=performance.now();playEffect('tap-b');needsShadow=true;
  });
  const hook=partGroup(basket,0,.66*scale,0);
  hangingPlant(hook,0,-.66*scale,0,scale,true);
  furnishings.push((ease,time)=>{
    const t=(time-start)/1000;
    if(t>2.45||reducedMotion){
      if(!hook.rotation.z)return false;
      hook.rotation.z=0;
    }else hook.rotation.z=.31*Math.sin(t*9)*Math.exp(-t*1.72);
    return true;
  });
}
function benchSeat(position,angle,length,color,base) {
  let moved=false;
  const bench=furnishingStation('cushion','Передвинуть подушку',null,position,angle,[1,.6],2,()=>{
    moved=!moved;playEffect('cloth');needsShadow=true;
  });
  const half=length/2;
  for(const x of [-half+.12,half-.12])for(const z of [-.212,.212]){
    spool(bench,x,.184,z,.039,.368,base,.061);
    shadowAt(bench,x,.007,z,.24,.23,.47);
  }
  block(bench,0,.366,0,length,.117,.636,base,.043);
  block(bench,0,.495,0,length-.045,.185,.616,color,.087);
  for(const s of [-1,1])block(bench,(half-.097)*s,.692,-.25,.071,.651,.069,base,.015);
  block(bench,0,.945,-.234,length-.035,.199,.089,base,.036);
  block(bench,0,.725,-.227,length-.08,.103,.057,base,.015);
  const pillow=partGroup(bench,-.191,.738,-.04,.04);
  block(pillow,0,0,0,.432,.374,.16,0xffcb76,.078);
  for(const x of [-.154,-.118,.118,.154])block(pillow,x,0,.079,.014,.243,.006,color);
  pillow.rotation.set(-.263,0,.19);
  shadowAt(bench,0,.005,0,length*1.52,1.07);
  furnishings.push(ease=>[approach(pillow.position,'x',moved?.188:-.191,ease),
    approach(pillow.rotation,'z',moved?-.24:.19,ease)].some(Boolean));
  furnitureReset.push(()=>{moved=false});
}
function dressGreenhouse(){
  const {dark,oak}=timber;
  swingBasket([1.32,2.395,-2.195],'north',1.14);
  hangingPlant(groups.south,-2.32,2.426,2.364,1.048,true);
  hangingPlant(groups.east,2.727,2.462,.548,.968);
  hangingPlant(groups.west,-2.831,2.501,2.12,1,true);
  benchSeat([1.392,.057,.573],-.31,1.37,0x337570,dark);
  inspectionForeground.bench=['cushion'];
  inspectionForeground.tank=['cushion'];
  inspectionForeground.distribution=['cushion'];
  inspectionForeground.exit=['cushion'];
  let cycle=0;
  const citrus=furnishingStation('citrus','Горшок с цветами',null,[-1.533,.056,-.43],0,[.62,.92],2,()=>{
    cycle++;playEffect('tap-a');needsShadow=true;
  });
  shadowAt(citrus,0,.006,0,1.243,1.351);
  spool(citrus,0,.066,0,.358,.123,oak,.379);
  spool(citrus,0,.317,0,.267,.494,0xb85730,.375);
  spool(citrus,0,.541,0,.408,.126,0xd97539);
  spool(citrus,0,.608,0,.357,.019,dark);
  spool(citrus,0,.444,0,.357,.039,0xf5c587);
  const tree=partGroup(citrus,0,.61,0);
  piping(tree,[[0,0,0],[.045,.336,.039],[-.038,.68,-.023],[0,.864,0]],.045,oak);
  for(let i=0;i<5;i++){
    const a=2.399*i, x=.291*Math.cos(a),z=.284*Math.sin(a),y=.48+i*.101;
    piping(tree,[[0,.208,0],[x*.74,y-.144,z*.74],[x,y,z]],.023,oak);
    lowOval(tree,[x,y,z],[.295,.257,.268],finishColor([0x486237,0x63833b,0x365734][i%3]));
    for(let n=0;n<6;n++){
      const b=n*2.39;
      const pos=[x+.217*Math.cos(b), y+.101+.127*Math.sin(b*5),z+.234*Math.sin(b)];
      lowOval(tree,pos,[.111,.128,.145],finishColor(n%2?0x759842:0x487136)).rotation.z=b;
      if(n%2)lowOval(tree,[pos[0]*1.17,pos[1]-.136,pos[2]*1.17],[.083,.086,.084],finishColor(0xff9124));
    }
  }
  furnishings.push(ease=>approach(tree.rotation,'y',cycle*1.22,.46*ease));
  furnitureReset.push(()=>{cycle=0});
  inspectionForeground.pump=['citrus'];
  inspectionForeground.seedbox=['citrus'];
  inspectionForeground.tags=['citrus'];
  inspectionForeground.books=['citrus','cushion'];
  inspectionForeground.observation=['citrus'];
  const pots=partGroup(groups.north,-2.1,1.00,-2.06);
  for(let i=0;i<3;i++){
    spool(pots,(i-1)*.315,.138,0,.102,.276,0xb04e2a,.136);
    for(let j=0;j<5;j++)lowOval(pots,[(i-1)*.315+.075*Math.cos(j*2.39),.282+.042*j,.068*Math.sin(j*2.39)],
      [.054,.138,.047],finishColor(j%2?0x5c803d:0x778a44)).rotation.z=Math.sin(j)*.81;
  }
  for(const z of [1.461,-1.959]){
    block(groups.west,-2.718,.814,z,.525,.096,1.232,oak,.026);
    for(const i of [-1,1])block(groups.west,-2.83,.412,z+.476*i,.125,.815,.117,dark,.018);
    for(let i=0;i<3;i++)block(groups.west,-2.721,.921+i*.084,z,.411,.077,.575,[0x39544d,0xc17b3a,0x743c26][i],.01).rotation.y=i*.103;
  }
  aura(groups.north,[-1.59,1.88,-2.49],2.96,2.71,0xffb94d,.162);
  shadowAt(groups.north,1.36,.063,-1.99,3.588,1.928);
  shadowAt(groups.south,-1.44,.062,2.1,2.144,1.39);
  wovenCarpet(groups.floor,.584,.081,1.11,1.895,1.012,['#30645c','#8d4932','#edd4a7','#b8844c']);
}

// Batch opaque trim within each local coordinate system. Never combine across
// a hinge, sliding piece, interactive surface or animated material.
function batchWoodwork(){
  const batches=[];
  room.traverse(parent=>{
    const pieces=parent.children.filter(mesh=>mesh.userData.joinery && !mesh.children.length &&
      !mesh.userData.control && !mesh.userData.ignoreHit && mesh.geometry.index &&
      mesh.material.isMeshStandardMaterial && !mesh.material.metalness && !mesh.material.map);
    if(pieces.length>=3)batches.push({parent,pieces});
  });
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.76});
  for(const {parent,pieces} of batches){
    const count=pieces.reduce((n,mesh)=>n+mesh.geometry.attributes.position.count,0);
    const positions=new THREE.BufferAttribute(new Float32Array(count*3),3);
    const normals=new THREE.BufferAttribute(new Float32Array(count*3),3);
    const colors=new THREE.BufferAttribute(new Float32Array(count*3),3);
    const indices=[];
    let base=0;
    const temp=new THREE.Vector3(),normalMatrix=new THREE.Matrix3();
    for(const mesh of pieces){
      mesh.updateMatrix();
      normalMatrix.getNormalMatrix(mesh.matrix);
      const {position,normal}=mesh.geometry.attributes;
      const {r,g,b}=mesh.material.color;
      for(let j=0;j<position.count;j++){
        temp.fromBufferAttribute(position,j).applyMatrix4(mesh.matrix);
        positions.setXYZ(base+j,temp.x,temp.y,temp.z);
        temp.fromBufferAttribute(normal,j).applyNormalMatrix(normalMatrix);
        normals.setXYZ(base+j,temp.x,temp.y,temp.z);
        colors.setXYZ(base+j,r,g,b);
      }
      for(const i of mesh.geometry.index.array)indices.push(base+i);
      base+=position.count;
      parent.remove(mesh);
      mesh.geometry.dispose();
    }
    const joined=new THREE.BufferGeometry();
    joined.setAttribute('position',positions);
    joined.setAttribute('normal',normals);
    joined.setAttribute('color',colors);
    joined.setIndex(indices);
    detailMesh(parent,joined,mat,[0,0,0]);
  }
}

const firstAngle = Math.PI/4;
const quarterTurn = Math.PI/2;
let angle = firstAngle - game.view * quarterTurn;
let targetAngle = angle;
let room;
let renderer;
let drag;
// Object-space gesture. Right and up are positive. The camera moves around
// the opposite side of the object, starting at its composed inspection view.
const inspectionOrbit = {
  view:new THREE.Quaternion(),home:new THREE.Quaternion(),
  axis:new THREE.Vector3(),basis:new THREE.Matrix4(),fit:0,changed:false,
};
const initialPitch = id => Math.atan2(inspectionElevations[id] ?? 4.9,11.5);
const isolatedObjects = new Set();
const stationRoots = {};
let orbitingObject = false;
const fingers = new Map();
let pinch = null;
let needsShadow = true;
let aspect = 1;
let halfHeight = 4.6;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const scene = new THREE.Scene();
const inventoryDisplay = new THREE.Group();
inventoryDisplay.visible = false;
const camera = new THREE.OrthographicCamera(-4,4,4,-4,.1,120);
const orthoAim = new THREE.Vector3(0,1.10,0);
const orbit = new THREE.Vector3();
const point = new THREE.Vector3();
const ray = new THREE.Raycaster();
const cursor = new THREE.Vector2();
const groups = {};
const keyboardTargets = {};
const objectControls = [];
const rotationNormals = {north:[0,-1],south:[0,1],west:[-1,0],east:[1,0]};
const focusPositions = Object.fromEntries(Object.entries(stations).map(([id, info]) => [id, new THREE.Vector3(...info[1])]));
focusPositions.held = new THREE.Vector3(0,1.3,0);
const isNear = (a,b) => Math.abs(a-b) < .001;

function wallVisible(wall, viewAngle) {
  const [x,z] = rotationNormals[wall];
  return Math.sin(viewAngle)*x + Math.cos(viewAngle)*z < .11;
}
function turn(step) {
  if (inspected || exitFlight) return;
  targetAngle -= step*quarterTurn;
  game.view = ((game.view+step)%4+4)%4;
  byId('angleLabel').textContent = t(views[game.view]);
  save();
}
byId('angleLabel').textContent = t(views[game.view]);
byId('left').onclick = () => turn(-1);
byId('right').onclick = () => turn(1);
document.addEventListener('keydown', event => {
  if (modal.open || exitFlight) return;
  if (event.key === 'Escape' && inspected) closeInspect(true);
  if (inspected && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) {
    event.preventDefault();
    rotateInspection(
      {ArrowLeft:-.40,ArrowRight:.40}[event.key] ?? 0,
      {ArrowUp:.28,ArrowDown:-.28}[event.key] ?? 0,
    );
    return;
  }
  if (event.key === 'ArrowLeft') turn(-1);
  if (event.key === 'ArrowRight') turn(1);
});
function resetInspectionOrbit() {
  inspectionOrbit.fit = 0;
  inspectionOrbit.changed = false;
  orbitingObject = false;
}
function rotateInspection(right,up,start=camera.quaternion) {
  if (!canRotateInspection(inspected) || windowIsOpen()) return;
  // Use the axes of the screen at touch-down, even after turning an item
  // upside down. World yaw would move the grip diagonally on a tilted view.
  const state = inspectionOrbit;
  if (!orbitingObject) state.home.copy(start);
  state.axis.set(up,-right,0);
  const arc = state.axis.length();
  state.view.setFromAxisAngle(state.axis.normalize(),arc).premultiply(start).normalize();
  state.basis.makeRotationFromQuaternion(state.view);
  state.fit = Math.max(state.fit,THREE.MathUtils.smoothstep(state.home.angleTo(state.view),.60,1.49));
  state.changed = true;
  orbitingObject = true;
}
function fingerDistance() {
  const [a,b] = fingers.values();
  return Math.hypot(a.x-b.x,a.y-b.y);
}
canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !room || exitFlight) return;
  canvas.setPointerCapture(event.pointerId);
  if (event.pointerType === 'touch') {
    fingers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if (fingers.size === 2) {
      pinch = {distance:fingerDistance(), closes:Boolean(inspected)};
      if (drag?.moved && !drag.station) targetAngle = drag.angle;
      drag?.sliding?.preview?.(null);
      drag = null;
      canvas.classList.remove('dragging');
    }
    if (pinch) return;
  }
  if (drag) return;
  const sliding = inspected && interiorGestures.has(inspected) ? pickFrom(event.clientX,event.clientY) : null;
  drag = {sliding,id:event.pointerId,x:event.clientX,y:event.clientY,angle:targetAngle,moved:false,
    station:inspected,view:inspected ? camera.quaternion.clone() : null};
});
canvas.addEventListener('pointermove', event => {
  const finger = fingers.get(event.pointerId);
  if (finger) {
    finger.x = event.clientX;
    finger.y = event.clientY;
  }
  if (pinch) {
    if (pinch.closes && fingers.size === 2 && fingerDistance() < pinch.distance*.77) {
      pinch.closes = false;
      closeInspect();
    }
    return;
  }
  if (drag?.id !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (Math.hypot(dx,dy) > 7) drag.moved = true;
  if (!drag.moved || drag.station !== inspected || windowIsOpen()) return;
  if (drag.sliding?.preview) {
    drag.sliding.preview(dx,dy);
    return;
  }
  if (inspected && !canRotateInspection(inspected)) return;
  canvas.classList.add('dragging');
  if (inspected) rotateInspection(dx*.012,-dy*.010,drag.view);
  else targetAngle = drag.angle-dx*.010;
});
function stopDrag(event, canceled) {
  fingers.delete(event.pointerId);
  if (pinch) {
    if (fingers.size === 0) pinch = null;
    return;
  }
  if (drag?.id !== event.pointerId) return;
  drag.sliding?.preview?.(null);
  if (drag.moved && drag.sliding?.slide && drag.station===inspected && !canceled) {
    drag.sliding.slide(event.clientX-drag.x,event.clientY-drag.y);
  } else if (drag.moved && !inspected && !drag.station) {
    const dx = event.clientX - drag.x;
    let step = Math.round((drag.angle-targetAngle)/quarterTurn);
    if (!canceled && !step && Math.abs(dx) > 32) step = Math.sign(dx);
    targetAngle = drag.angle;
    turn(canceled ? 0 : step);
  } else if (!drag.moved && !canceled && drag.station === inspected && !windowIsOpen()) {
    hitTest(event);
  }
  drag = null;
  canvas.classList.remove('dragging');
}
canvas.addEventListener('pointerup', event => stopDrag(event,false));
// A tap is handled on pointerup. A synthetic click at the same coordinates
// could otherwise activate a button in a dialog that has just opened.
canvas.addEventListener('touchend',event => event.preventDefault(),{passive:false});
canvas.addEventListener('pointercancel', event => stopDrag(event,true));
canvas.addEventListener('lostpointercapture', event => {
  if (drag?.id === event.pointerId || fingers.has(event.pointerId)) stopDrag(event,true);
});
function controlButton(label,run) {
  const button = document.createElement('button');
  button.className = 'keyboard-target';
  button.type = 'button';
  button.hidden = true;
  button.textContent = t(typeof label === 'function' ? label() : label);
  button.onclick = run;
  byId('keyboardTargets').append(button);
  return button;
}
function bindControl(node,station,label,run,enabled = () => true) {
  const control = {node,station,label,run,enabled,button:controlButton(label,() => {
    if (inspected === station && enabled()) run();
  })};
  node.userData.control = control;
  objectControls.push(control);
  return control;
}
const hitMaterial = new THREE.MeshBasicMaterial({visible:false});
const canEnterStation = id => !inspected || stations[inspected]?.[4]?.includes(id);
function controlBox(parent,station,position,size,label,run,enabled) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size),hitMaterial);
  mesh.position.set(...position);
  mesh.userData.hitOnly = true;
  groups[parent].add(mesh);
  bindControl(mesh,station,label,run,enabled);
}
function pickFrom(x,y) {
  const rect = canvas.getBoundingClientRect();
  cursor.set((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);
  ray.setFromCamera(cursor,camera);
  const meshes = [];
  room.traverseVisible(node => {
    if (!node.isMesh || node.userData.ignoreHit) return;
    const control = node.userData.control;
    if (node.userData.hitOnly && (control.station !== inspected || !control.enabled())) return;
    meshes.push(node);
  });
  const [hit] = ray.intersectObjects(meshes,false);
  for (let node = hit?.object; node && node !== room; node = node.parent) {
    const control = node.userData.control;
    if (inspected && control?.station === inspected && control.enabled()) return control;
    const station = node.userData.station;
    if (station && canEnterStation(station)) return station;
  }
  return null;
}
function nearbyControl(x,y) {
  // Only extend the hit area of a visible control. A fragment on the back of
  // a model must stay unreachable until the player turns it over.
  const rect = canvas.getBoundingClientRect();
  let nearest = null, distance = 21;
  for (const control of objectControls) {
    if (control.station !== inspected || !control.enabled()) continue;
    controlBounds.setFromObject(control.node).getCenter(point).project(camera);
    const px = rect.left + (point.x+1)*rect.width/2;
    const py = rect.top + (1-point.y)*rect.height/2;
    const delta = Math.hypot(x-px,y-py);
    if (delta < distance && document.elementFromPoint(px,py) === canvas && pickFrom(px,py) === control) {
      nearest = control;
      distance = delta;
    }
  }
  return nearest;
}
function hitTest(event) {
  let hit = pickFrom(event.clientX,event.clientY);
  if (inspected && event.pointerType === 'touch' && (!hit || hit.node === groups[inspected])) {
    hit = nearbyControl(event.clientX,event.clientY) ?? hit;
  }
  if (!hit) return;
  if (typeof hit === 'string' && decorActions[hit]) {
    decorActions[hit]();
    return;
  }
  const before = effectCount;
  if (typeof hit === 'string') inspect(hit);
  else hit.run();
  if (event.isTrusted && before === effectCount) playEffect('tap');
}
function makeKeyboardTargets() {
  for (const [id, info] of Object.entries(stations)) {
    keyboardTargets[id] = controlButton(decorActions[id] ? info[0] : t('Осмотреть · {0}',t(info[0])),() => {
      if (decorActions[id]) return decorActions[id]();
      inspect(id);
      byId('close').focus({preventScroll:true});
    });
  }
}
function positionButton(button) {
  point.project(camera);
  button.style.left = THREE.MathUtils.clamp((point.x*.5+.5)*100,9,91)+'%';
  button.style.top = THREE.MathUtils.clamp((-point.y*.5+.5)*100,11,91)+'%';
}
const controlBounds = new THREE.Box3();
function positionKeyboardTargets() {
  for (const [id, info] of Object.entries(stations)) {
    const button = keyboardTargets[id];
    button.hidden = !canEnterStation(id) || !info[3].some(name=>groups[name].visible) || Boolean(exitFlight || windowIsOpen() ||
      (info[2] && !wallVisible(info[2], angle)));
    if (!button.hidden) {
      point.copy(focusPositions[id]);
      positionButton(button);
    }
  }
  for (const control of objectControls) {
    const {button,node,label} = control;
    button.hidden = windowIsOpen() || Boolean(exitFlight) || control.station !== inspected || !control.enabled();
    if (button.hidden) continue;
    if (typeof label === 'function') button.textContent = t(label());
    controlBounds.setFromObject(node).getCenter(point);
    positionButton(button);
  }
}

function canvasTexture(w,h, paint) {
  const sheet = document.createElement('canvas');
  sheet.width = w;
  sheet.height = h;
  const ctx = sheet.getContext('2d');
  paint(ctx,w,h);
  const texture = new THREE.CanvasTexture(sheet);
  texture.encoding = THREE.sRGBEncoding;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return {texture, ctx, w, h};
}
function plaque(parent, position, w, h, direction, texture) {
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshBasicMaterial({
    map:texture, transparent:true, side:THREE.FrontSide, depthWrite:false,
  }));
  plate.position.set(...position);
  plate.rotation.y = direction;
  groups[parent].add(plate);
  return plate;
}
function printLine(ctx, chars, x, y, size, ink, width = Math.min(x,ctx.canvas.width-x)*1.92) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 ' + size + 'px Onest, sans-serif';
  ctx.fillStyle = ink;
  ctx.fillText(t(chars),x,y,width);
}
function paperTexture(title,lines) {
  return canvasTexture(720,440,(ctx,w,h) => {
    ctx.fillStyle = '#e0cba0';
    ctx.fillRect(0,0,w,h);
    ctx.strokeStyle = '#80694b';
    ctx.lineWidth = 4;
    ctx.strokeRect(16,16,w-32,h-32);
    printLine(ctx,title,w/2,80,40,'#654e36');
    lines.forEach((line,i) => printLine(ctx,line,w/2,151+i*62,42,'#303a3a'));
  }).texture;
}
function pivotAt(group, position) {
  const pivot = new THREE.Group();
  pivot.position.set(...position);
  room.add(pivot);
  pivot.attach(group);
  return pivot;
}
function approach(object,key,target,amount) {
  if (isNear(object[key],target)) return false;
  object[key] = reducedMotion ? target : object[key]+(target-object[key])*amount;
  return true;
}
let roomLights;
let sceneWidth = 0;
let sceneHeight = 0;
function fit() {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  if (!width || !height || (width === sceneWidth && height === sceneHeight)) return;
  sceneWidth = width;
  sceneHeight = height;
  aspect = width/height;
  // Keep the fine engraving sharp on high-density phones while bounding
  // the backing buffer on a tablet. Turning an object never resizes it.
  const ratio = Math.min(devicePixelRatio,2.65,Math.max(1,Math.sqrt(1500000/(width*height))));
  if (Math.abs(renderer.getPixelRatio()-ratio)>.01) renderer.setPixelRatio(ratio);
  renderer.setSize(width,height,false);
  needsShadow = true;
}
let previousTime = 0;
let firstFrame = true;
const focusTarget = new THREE.Vector3();
const objectBounds = new THREE.Box3();
const meshBounds = new THREE.Box3();
const boundsSize = new THREE.Vector3();
function projectedRadius(basis,index) {
  point.setFromMatrixColumn(basis,index);
  return Math.abs(point.x)*boundsSize.x+Math.abs(point.y)*boundsSize.y+Math.abs(point.z)*boundsSize.z;
}
let isolatedRoot = '';
const closeAngles = {north:.19,west:Math.PI/2-.20,south:Math.PI+.19,east:-Math.PI/2+.19};
function copyItemMeshes(source,target) {
  source.updateWorldMatrix(true,true);
  source.traverse(node => {
    if (!node.isMesh || node.userData.hitOnly) return;
    const copy = new THREE.Mesh(node.geometry,node.material);
    copy.matrixAutoUpdate = false;
    copy.matrix.copy(node.matrixWorld);
    target.add(copy);
  });
}
function showHeldModel(source) {
  inventoryDisplay.clear();
  inventoryDisplay.position.set(0,0,0);
  copyItemMeshes(source,inventoryDisplay);
  objectBounds.setFromObject(inventoryDisplay).getCenter(focusTarget);
  inventoryDisplay.position.copy(focusPositions.held).sub(focusTarget);
  inventoryDisplay.visible = true;
}
const itemThumbnails = new Map();
function itemThumbnail(item) {
  if (itemThumbnails.has(item)) return itemThumbnails.get(item);
  const model = new THREE.Group();
  copyItemMeshes(heldModel(item),model);
  const bounds = new THREE.Box3().setFromObject(model);
  const sphere = bounds.getBoundingSphere(new THREE.Sphere());
  model.position.copy(sphere.center).negate();
  const display = new THREE.Group();
  display.add(model);
  display.rotation.z = item === 'fuse' ? -.32 : 0;
  const preview = new THREE.Scene();
  preview.add(display,new THREE.HemisphereLight(0xfff7e8,0x899c9e,1.35));
  const light = new THREE.DirectionalLight(0xffe6c6,1.65);
  light.position.set(-2,4,3);
  preview.add(light);
  const radius = sphere.radius*1.12;
  const thumbnailCamera = new THREE.OrthographicCamera(-radius,radius,radius,-radius,.1,15);
  thumbnailCamera.position.set(2,4,4);
  thumbnailCamera.lookAt(0,0,0);
  const size = 144;
  const target = new THREE.WebGLRenderTarget(size,size);
  target.texture.encoding = THREE.sRGBEncoding;
  const pixels = new Uint8Array(size*size*4);
  const previous = renderer.getRenderTarget();
  try {
    renderer.setRenderTarget(target);
    renderer.render(preview,thumbnailCamera);
    renderer.readRenderTargetPixels(target,0,0,size,size,pixels);
  } finally {
    renderer.setRenderTarget(previous);
    target.dispose();
  }
  const image = document.createElement('canvas');
  image.width = image.height = size;
  const ctx = image.getContext('2d');
  const bitmap = ctx.createImageData(size,size);
  for (let row=0; row<size; row++) {
    const start = (size-1-row)*size*4;
    bitmap.data.set(pixels.subarray(start,start+size*4),row*size*4);
  }
  ctx.putImageData(bitmap,0,0);
  const url = image.toDataURL();
  itemThumbnails.set(item,url);
  return url;
}
function restoreInspectionScene() {
  for (const object of isolatedObjects) object.visible = true;
  isolatedObjects.clear();
}
function hideInspectionObject(node) {
  if (!node.visible) return;
  isolatedObjects.add(node);
  node.visible = false;
}
function isolateInspectionScene() {
  const selectedRoots = stationRoots[inspected];
  for (const node of room.children) {
    if (!selectedRoots.has(node)) hideInspectionObject(node);
  }
  for (const node of scene.children) {
    if (!node.isLight && node !== room) hideInspectionObject(node);
  }
  if (!needsShadow) return;
  objectBounds.makeEmpty();
  for (const root of selectedRoots) {
    root.updateMatrixWorld(true);
    root.traverseVisible(node => {
      if (!node.isMesh || node.userData.hitOnly || node.userData.ignoreHit) return;
      if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
      meshBounds.copy(node.geometry.boundingBox).applyMatrix4(node.matrixWorld);
      objectBounds.union(meshBounds);
    });
  }
}
function animate(time = performance.now()) {
  requestAnimationFrame(animate);
  if (!room) return;
  const dt = Math.min(140,time - previousTime);
  previousTime = time;
  const ease = firstFrame || reducedMotion ? 1 : 1 - Math.exp(-dt / 105);
  const wall = stations[inspected]?.[2];
  restoreInspectionScene();
  paintWindowWeather(time);
  const inspectingHeld = inspected === 'held';
  const isolated = orbitingObject || inspectingHeld ? inspected : '';
  if (isolatedRoot !== isolated) {
    isolatedRoot = isolated;
    needsShadow = true;
  }
  if (orbitingObject) orbit.set(0,0,1).applyQuaternion(inspectionOrbit.view);
  const desired = orbitingObject ? Math.atan2(orbit.x,orbit.z) : !inspected ? targetAngle :
    inspectingHeld ? .45 : inspectionAngles[inspected] ?? closeAngles[wall] ?? targetAngle;
  const difference = desired-windowState.angle;
  const nearAngle = windowState.angle + Math.atan2(Math.sin(difference),Math.cos(difference));
  const follow = orbitingObject || drag?.moved ? 1 : ease;
  const angleMoved = approach(windowState,'angle',nearAngle,follow);
  angle = windowState.angle;
  const pitch = orbitingObject ? Math.atan2(orbit.y,Math.hypot(orbit.x,orbit.z)) :
    inspected ? initialPitch(inspected) : Math.atan2(8.5,11.5);
  const pitchMoved = approach(windowState,'pitch',pitch,follow);
  for (const [side, names] of Object.entries(rotatedSurfaces)) {
    // At a face-on close-up the end of a perpendicular wall can cut across
    // the object. Remove that entire wall including its attached furniture.
    const facing = wall && !orbitingObject && Math.abs(Math.cos(angle-closeAngles[wall]))>.92;
    const show = facing ? side===wall : wallVisible(side,angle);
    for (const name of names) {
      const visible = show || Boolean(stations[isolated]?.[3].includes(name));
      if (name === side && groups[name].visible !== visible) needsShadow = true;
      groups[name].visible = visible;
    }
  }
  updateModels(ease);
  updateInterior(ease,time);
  for (const name of inspectionForeground[inspected] ?? []) hideInspectionObject(groups[name]);
  if (exitFlight) {
    renderExitFlight(time);
    return;
  }
  if (isolated) isolateInspectionScene();
  const mobile = stage.clientWidth <= 760;
  focusTarget.set(0,mobile ? 1.12 : 1.32,0);
  const radius = 11.5;
  const horizontal = Math.cos(windowState.pitch)*radius;
  orbit.set(Math.sin(angle)*horizontal,Math.sin(windowState.pitch)*radius,Math.cos(angle)*horizontal);
  let zoom = Math.max(3.89,4.57/aspect);
  if (inspected) {
    focusTarget.copy(focusPositions[inspected]);
    const [radiusX,radiusY] = inspectingHeld ? [.15,.14] : inspectionSizes[inspected] ?? [1.12,.64];
    zoom = Math.max(radiusX/aspect,radiusY) * (mobile ? 1 : 1.15);
    if (isolated && !objectBounds.isEmpty()) {
      // The starting focus may be a knob, well above the centre of its stand.
      // Keep that anchor under the finger. Fit the full model on a wider turn.
      const fitAmount = inspectingHeld ? 1 : inspectionOrbit.fit;
      focusTarget.lerp(objectBounds.getCenter(point),fitAmount);
      objectBounds.getSize(boundsSize).multiplyScalar(.5);
      const basis = orbitingObject ? inspectionOrbit.basis : camera.matrixWorld;
      const width = projectedRadius(basis,0);
      const height = projectedRadius(basis,1);
      zoom = THREE.MathUtils.lerp(zoom,Math.max(zoom,width*1.14/aspect,height*1.27),fitAmount);
    }
  }
  const focusMoved = orthoAim.distanceToSquared(focusTarget) > .000001;
  const zoomMoved = !isNear(halfHeight,zoom);
  if (!angleMoved && !pitchMoved && !focusMoved && !zoomMoved && !needsShadow && !inspectionOrbit.changed) return;
  inspectionOrbit.changed = false;
  orthoAim.lerp(focusTarget,ease);
  halfHeight = THREE.MathUtils.lerp(halfHeight,zoom,ease);
  camera.left = -halfHeight*aspect;
  camera.right = -camera.left;
  camera.top = halfHeight;
  camera.bottom = -halfHeight;
  camera.position.copy(orthoAim).add(orbit);
  if (orbitingObject) camera.quaternion.copy(inspectionOrbit.view);
  else camera.lookAt(orthoAim);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  positionKeyboardTargets();
  if (needsShadow) {
    renderer.shadowMap.needsUpdate = true;
    needsShadow = false;
  }
  renderer.render(scene,camera);
  firstFrame = false;
}
const windowState = {angle,pitch:Math.atan2(8.5,11.5)};
async function setup() {
  if (stageRoom.bonus) roomReturn.textContent = 'Тайное панно';
  Locale.apply(document.body);
  document.title = t(stageRoom.title)+' — '+t('За закрытой дверью');
  const description = document.querySelector('meta[name=description]');
  description.content = t(description.content);
  renderKeyBalance();
  if (!levelAllowed) {
    location.replace(roomReturn.href);
    return;
  }
  try {
    renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
  } catch {
    byId('loading').textContent = t('Браузер не запустил 3D. Открой файл в Chrome с включённым аппаратным ускорением.');
    return;
  }
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = lighting.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const ambient = new THREE.HemisphereLight(lighting.sky,lighting.ground,lighting.ambient ?? 1.32);
  scene.add(ambient);
  const keyLight = new THREE.DirectionalLight(lighting.sun,lighting.keyPower ?? 1.76);
  keyLight.position.set(0,7,-3);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024,1024);
  keyLight.shadow.camera.left = keyLight.shadow.camera.bottom = -6;
  keyLight.shadow.camera.right = keyLight.shadow.camera.top = 6;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.normalBias = .025;
  keyLight.shadow.bias = -.0003;
  scene.add(keyLight);
  const fill = new THREE.DirectionalLight(lighting.fill,lighting.fillPower ?? .84);
  fill.position.set(-5,3,5);
  scene.add(fill);
  roomLights = {ambient,key:keyLight,fill};
  const helper = new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:.29}));
  helper.rotation.x = -Math.PI/2;
  helper.position.y = -.51;
  helper.receiveShadow = true;
  scene.add(helper);
  new ResizeObserver(fit).observe(stage);
  fit();
  try {
    let model;
    if (!MODEL && !MODEL_URL) {
      room = new THREE.Group();
    } else if (MODEL_URL) {
      const response = await fetch(MODEL_URL);
      if (!response.ok) throw new Error('HTTP '+response.status+' loading model');
      model = await response.arrayBuffer();
    } else if (Uint8Array.fromBase64) {
      model = Uint8Array.fromBase64(MODEL).buffer;
    } else {
      const raw = atob(MODEL);
      const bytes = new Uint8Array(raw.length);
      for (let i=0;i<raw.length;i++) bytes[i] = raw.charCodeAt(i);
      model = bytes.buffer;
    }
    if (model) {
      const loader = new THREE.GLTFLoader();
      const data = await new Promise((resolve,reject) => loader.parse(model,'',resolve,reject));
      room = data.scene;
    }
    scene.add(room);
    for (const child of room.children) groups[child.name] = child;
    room.add(inventoryDisplay);
    stationRoots.held = new Set([inventoryDisplay]);
    room.traverse(object => {
      if (object.isMesh) object.castShadow = object.receiveShadow = !object.name.includes('_grain');
    });
    await document.fonts.load('700 24px Onest').catch(()=>{});
    prepareModels();
    prepareInterior();
    for (const [id, info] of Object.entries(stations)) {
      const roots = new Set();
      for (const name of info[3]) {
        let node = groups[name];
        node.userData.station = id;
        while (node.parent !== room) node = node.parent;
        roots.add(node);
      }
      stationRoots[id] = roots;
    }
    makeKeyboardTargets();
    prepareControls();
    Campaign.storeVisit(roomId);
    update();
    settleHintReward();
    if (replayRequested) {
      try {
        const url = new URL(location.href);
        url.searchParams.delete('replay');
        history.replaceState(null,'',url.href);
      } catch {}
    }
    byId('loading').hidden = true;
    animate();
  } catch (error) {
    console.error(error);
    const message = MODEL_URL ? 'Комната не загрузилась. Проверь подключение и обнови страницу.' :
      'Комната не загрузилась. Проверь, что файл скопирован целиком.';
    byId('loading').textContent = t(message);
  }
}
setup();
