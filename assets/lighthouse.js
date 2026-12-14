const MODEL = "";
const MODEL_URL = "assets/room.glb";
const COAST = "assets/coast.jpg";
const SOUND_FILES = {"tap-a": "assets/sounds/tap-a.wav", "tap-b": "assets/sounds/tap-b.wav", "switch": "assets/sounds/switch.wav", "drawer": "assets/sounds/drawer.wav", "door": "assets/sounds/door.wav", "radio": "assets/sounds/radio.wav", "bell": "assets/sounds/bell.wav", "purr": "assets/sounds/purr.wav"};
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

const soundBytes = Object.fromEntries(Object.entries(SOUND_FILES).map(([effect,url]) => [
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
  soundToggle.textContent = soundOn ? '🔊' : '🔇';
}
renderSoundToggle();

function playEffect(effect) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!soundOn || !Audio) return;
  const now = performance.now();
  if (effect === 'tap') {
    if (now < nextTap) return;
    nextTap = now + 52;
    tapAlternate = !tapAlternate;
    effect = tapAlternate ? 'tap-a' : 'tap-b';
  } else {
    if (now - (lastEffect.get(effect) ?? -Infinity) < 145) return;
    lastEffect.set(effect,now);
  }
  const version = soundAborts;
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
      if (!buffer || !soundOn || version !== soundAborts || document.hidden) return;
      const player = soundContext.createBufferSource();
      player.buffer = buffer;
      player.connect(soundOutput);
      activeEffects.add(player);
      player.onended = () => activeEffects.delete(player);
      player.start();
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
  }
  renderSoundToggle();
};
document.addEventListener('click',event => {
  const button = event.target.closest?.('button:enabled');
  if (event.isTrusted && button && button !== soundToggle) playEffect(button.dataset.effect || 'tap');
},true);

const symbols = ['○', '≈', '◇', '△'];
const signal = [1, 0, 2];
const cabinetCode = [2, 6, 4];
const doorway = [2.94,1.37,-.72];
const windowWeather = 'rain';
const fixedInspections = ['porthole','chart','cabinet','screen','relay','exit','coastalPrint','signalNote'];
const inspectionForeground = {
  desk:['projector','projectorLens','projectorDisk'],
  signalNote:['projector','projectorLens','projectorDisk'],
  case:['cabinet','cabinetBack','lens','cat'],
  exit:['projector','projectorLens','projectorDisk','cat','stool','desk','drawer','disk','lamp'],
};
const decorActions = {
  bell() {
    bellPressedUntil = performance.now()+125;
    playEffect('bell');
    needsShadow = true;
  },
  cat() {
    if (performance.now()<catPurrUntil) return;
    catPurrUntil = performance.now()+3000;
    playEffect('purr');
    needsShadow = true;
  },
};
const allRelays = 0x1ff;
const relaySwitches = Array.from({length:9},(_,index) => {
  const row = Math.floor(index/3);
  const column = index%3;
  return [index,...(row>0?[index-3]:[]),...(row<2?[index+3]:[]),
    ...(column>0?[index-1]:[]),...(column<2?[index+1]:[])].reduce((mask,bit) => mask | 1<<bit,0);
});
const stormRelays = [0,2,4,6,7].reduce((mask,index) => mask^relaySwitches[index],allRelays);
const latchOrder = [1,2,0];
const inventory = {
  disk: ['Медный диск','projector','diskIn'],
  lens: ['Линза','projector','lensIn'],
  fuse: ['Предохранитель','projector','fuseIn'],
  key: ['Ключ','exit','won'],
};
const inspectionSizes = {
  desk:[.91,.64], signalNote:[.162,.125], chart:[1.00,.58], porthole:[1.03,.86],
  cabinet:[.89,.74], projector:[.50,.50], screen:[1.11,.63],
  case:[.87,1.03], exit:[1.11,1.60], lamp:[.46,.46], radio:[.42,.34], relay:[.55,.60], coastalPrint:[.42,.33],
};
const inspectionAngles = {signalNote:.15,case:Math.PI,projector:.61,relay:-Math.PI/2,porthole:0,exit:-Math.PI/2};
const inspectionElevations = {desk:12,signalNote:145,chart:2.5,porthole:3.0,cabinet:3.6,
  projector:8.9,screen:2.6,case:6.4,exit:0,lamp:7.8,radio:3.4,relay:0,coastalPrint:0};
const inspectionClues = {
  chart:() => 'От открытого моря к берегу расположены бакены 2, 6 и 4.',
  cabinet:() => !game.cabinet ? 'От дальнего бакена к берегу.' : '',
  screen:() => game.lit ? 'Волна, круг, ромб.' : 'Без сигнала.',
};
const stations = {
  desk: ['Верстак', [1.34,.85,-1.06], 'north', ['desk','drawer','disk'],['signalNote']],
  signalNote: ['СИГНАЛ', [1.06,.901,-.93], 'north', ['signalNote']],
  chart: ['Карта бакенов', [.94,2.13,-2.47], 'north', ['chart']],
  porthole: ['Иллюминатор', [-1.75,2.12,-2.39], 'north', ['porthole']],
  cabinet: ['Шкаф смотрителя', [-2.45,1.81,-.46], 'west', ['cabinet','cabinetBack','lens']],
  projector: ['Сигнальный фонарь', [.98,1.22,.21], null, ['projector','projectorLens','projectorDisk']],
  screen: ['Экран', [.82,2.10,2.40], 'south', ['screen']],
  case: ['Морской сундук', [-1.79,.71,1.83], 'south', ['case','caseLid','key']],
  exit: ['Выход', [2.88,1.45,-.72], 'east', ['exit','exitFrame']],
  lamp: ['Настольная лампа', [.40,1.48,-2.07], 'north', ['lamp']],
  radio: ['Рация', [2.56,2.22,2.08], 'east', ['radio','radioDial']],
  relay: ['Панель питания', [2.74,2.00,.69], 'east', ['relay']],
  bell: ['Звонок', [-2.76,1.23,1.37], 'west', ['bell','bellPlunger']],
  cat: ['Погладить кошку', [-1.61,.25,-.51], null, ['cat']],
  coastalPrint: ['Картина с маяком',[-.55,1.76,-2.414],'north',['coastalPrint']],
};
const newGame = () => ({
  drawer:false, diskFound:false, cabinet:false, lensFound:false, diskIn:false, lensIn:false,
  lit:false, lampOff:false, curtainsClosed:false, radioOn:false, chest:false, keyFound:false, won:false,
  fuseFound:false, fuseIn:false, settings:[1,1], relayMask:stormRelays, relayTouched:false, latchStage:0,
  digits:[0,0,0], marks:[0,0,0], view:0,
});
const calibration = [2,3];
const calibrated = () => calibration.every((value,i) => game.settings[i] === value);
function resolvePuzzles() {
  let changed = false;
  if (!game.cabinet && cabinetCode.every((n,i) => game.digits[i] === n)) {
    game.cabinet = true;
    changed = true;
  }
  if (game.lit && !game.chest && signal.every((n,i) => game.marks[i] === n)) {
    game.chest = true;
    changed = true;
  }
  return changed;
}
function showVictory() {
  if (!game.won) return;
  showModal('Ты выбрался', 'Огонь снова виден с моря. На берегу, у оранжереи, вспыхивает ответный огонёк.', [
    action('Остаться в комнате', () => modal.close(), true),
    ...nextRoomAction(),
    action('Выбрать комнату', openRooms),
    action('Сыграть ещё раз', reset, true),
  ], true);
}
function getHints() {
  return [
    [!game.diskFound, 'Осмотри верстак. Что может быть под столешницей?', 'Выдвинь ящик верстака и забери медный диск.', 'disc'],
    [!game.cabinet, 'Под замком шкафа есть табличка. Где в комнате можно узнать номера бакенов?', 'Посмотри на карту у окна и набери номера бакенов от дальнего к ближнему.', 'cabinet'],
    [!game.lensFound, 'В открытом шкафу что-то лежит.', 'Возьми линзу с полки шкафа.', 'lens'],
    [!game.fuseFound, 'В фонаре нет предохранителя. Осмотри оборудование со всех сторон.', 'Поверни рацию и сними запасной предохранитель с задней стенки.', 'fuse'],
    [!game.diskIn || !game.lensIn || !game.fuseIn, 'Рядом с ковром стоит сигнальный фонарь.', 'Установи в фонарь диск, линзу и предохранитель.', 'assemble'],
    [!game.lit && !calibrated(), 'На фонаре два регулятора. Смотритель записал их положения рядом с рабочим местом.', 'Посмотри снизу на подставку настольной лампы. Выставь на фонаре канал 2 и фильтр 3.', 'calibrate'],
    [game.relayMask!==allRelays,'Проверь питание у двери. Одна кнопка меняет несколько ламп.','Зажги все девять ламп. Нажатие переключает выбранную лампу и соседние по вертикали и горизонтали.','relay'],
    [!game.lit, 'Фонарь собран. На корпусе осталась красная кнопка.', 'Нажми красную кнопку сбоку на сигнальном фонаре.', 'switch'],
    [!game.chest, 'Посмотри, куда направлен луч. Где в комнате есть такой замок?', 'Перенеси знаки с экрана на колёсики морского сундука слева направо.', 'chest'],
    [!game.keyFound, 'Что осталось внутри открытого сундука?', 'Забери ключ со дна сундука.', 'key'],
    [game.latchStage<3,'Ключ у тебя, но дверь держат три засова.','Осмотри внутреннюю сторону крышки сундука. Нажми засовы в указанном там порядке.','latches'],
    [!game.won, 'У тебя есть ключ. Поверни комнату и найди дверь.', 'Выбери ключ в инвентаре и нажми на дверь.', 'door'],
  ];
}
const rotatedSurfaces = {
  north:['north','desk','drawer','disk','lamp','porthole','chart','coastalPrint'],
  south:['south','screen','case','caseLid','key'],
  west:['west','cabinet','cabinetBack','lens','bell','bellPlunger'],
  east:['east','exitFrame','exit','shelf','radio','radioDial','relay'],
};
const lighting = {exposure:1.20, sky:0xd0ece7, ground:0x665043, sun:0xffdeb1, fill:0x8cc5d0};
let cabinetNumbers = [];
let caseNumbers = [];
let sign;
let glow;
let beam;
let outside;
let spareFuse;
let fittedFuse;
let powerIndicator;
const settingArt = [];
function heldModel(item) {
  return item === 'fuse' ? spareFuse : groups[item];
}
function numberTexture() {
  return canvasTexture(96,96,()=>{});
}
function makeArt() {
  const chartArt = canvasTexture(680,392,(ctx,w,h) => {
    ctx.fillStyle = '#dec392';
    ctx.fillRect(0,0,w,h);
    ctx.strokeStyle = '#576f6b44';
    ctx.lineWidth = 2;
    for (let x=25;x<w;x+=31) {ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
    for (let y=20;y<h;y+=31) {ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
    ctx.fillStyle = '#5d888baf';
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.lineTo(535,0);
    ctx.bezierCurveTo(480,107,565,122,521,183);
    ctx.quadraticCurveTo(450,274,492,392);
    ctx.lineTo(0,392);
    ctx.fill();
    printLine(ctx,'СЕВЕРНАЯ БУХТА',w*.42,49,32,'#243a38');
    printLine(ctx,'МОРЕ',.15*w,340,24,'#274c4f');
    printLine(ctx,'БЕРЕГ',.86*w,329,24,'#493e32');
    [[123,213,'2'],[276,266,'6'],[421,163,'4']].forEach(([x,y,n])=>{
      ctx.strokeStyle='#335352';ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(x,y-11);ctx.lineTo(x,y+10);ctx.stroke();
      ctx.beginPath();ctx.ellipse(x,y+10,17,6,0,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.arc(x,y-15,6,0,Math.PI*2);ctx.fillStyle='#9d4c3a';ctx.fill();
      printLine(ctx,n,x+26,y-23,34,'#223b3b');
    });
    ctx.strokeStyle = '#233a3b';ctx.strokeRect(12,12,w-24,h-24);
  });
  plaque('chart',[.94,2.14,-2.493],1.66,.81,0,chartArt.texture);
  cabinetNumbers = [.10,.46,.82].map(y => {
    const image = numberTexture();
    plaque('cabinet',[-2.452,1.83,-y],.131,.127,Math.PI/2,image.texture);
    return image;
  });
  caseNumbers = [-1.49,-1.79,-2.09].map(x => {
    const image = numberTexture();
    plaque('case',[x,.48,1.383],.145,.145,Math.PI,image.texture);
    return image;
  });
  const cabinetClue = canvasTexture(560,112,(ctx,w,h)=>{
    ctx.fillStyle = '#ac8d60';
    ctx.fillRect(0,0,w,h);
    printLine(ctx,'От дальнего бакена',w/2,32,34,'#322b22');
    printLine(ctx,'к берегу',w/2,77,34,'#322b22');
  });
  plaque('cabinet',[-2.473,1.505,-.46],.88,.18,Math.PI/2,cabinetClue.texture);
  const note = new THREE.Mesh(new THREE.PlaneGeometry(.276,.199),
    new THREE.MeshBasicMaterial({map:paperTexture('СИГНАЛ',[
      'Линза собирает свет.','Диск задаёт рисунок.','Запасной предохранитель','закреплён на рации.','Питание — у двери.',
    ])}));
  note.rotation.set(-Math.PI/2,0,.15);
  note.position.set(1.06,.901,-1.61);
  groups.signalNote = note;
  groups.drawer.add(note);
  const exitPlate = canvasTexture(224,96,(ctx,w,h) =>
    printLine(ctx,Locale.current()==='ru' ? 'ВЫХОД' : t('ДВЕРЬ'),w/2,h/2,49,'#eed49d'));
  plaque('exit',[2.846,1.91,-.72],.42,.18,-Math.PI/2,exitPlate.texture);
  const screenArt = canvasTexture(560,300,(ctx,w,h) => {
    const lit = ctx.createRadialGradient(w*.48,h*.52,5,w*.48,h*.52,w*.52);
    lit.addColorStop(0,'#fff7c9');
    lit.addColorStop(.65,'#edd597');
    lit.addColorStop(1,'#a68c5e');
    ctx.fillStyle = lit;ctx.fillRect(0,0,w,h);
    signal.forEach((i,index) => printLine(ctx,symbols[i],w*(.255+.245*index),h*.52,96,'#4d4028'));
  });
  sign = plaque('screen',[.82,2.10,2.432],1.92,1.035,Math.PI,screenArt.texture);
  if (COAST) {
    new THREE.TextureLoader().load(COAST, t => {
      t.encoding = THREE.sRGBEncoding;
      t.wrapS = THREE.ClampToEdgeWrapping;
      t.repeat.set(.74,1);
      t.offset.set(.13,0);
      const window = new THREE.Mesh(new THREE.CircleGeometry(.554,64), new THREE.MeshBasicMaterial({map:t}));
      window.position.set(-1.75,2.08,-2.439);
      groups.porthole.add(window);
      outside = new THREE.Mesh(new THREE.PlaneGeometry(8,5.4),new THREE.MeshBasicMaterial({map:t}));
      outside.position.set(6.6,1.76,-.72);
      outside.rotation.y = -Math.PI/2;
      groups.east.add(outside);
      outside.visible = game.won;
      needsShadow = true;
    });
  }
  const beamColor = new THREE.Color('#ffcd7b');
  const from = new THREE.Vector3(.96,1.20,.52);
  const to = new THREE.Vector3(.83,2.05,2.43);
  const spread = new THREE.CylinderGeometry(.69,.115,from.distanceTo(to),32,1,true);
  beam = new THREE.Mesh(spread,new THREE.MeshBasicMaterial({
    color:beamColor, transparent:true, opacity:.12, depthWrite:false, side:THREE.DoubleSide,
    blending:THREE.AdditiveBlending,
  }));
  beam.position.copy(from).lerp(to,.5);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),to.clone().sub(from).normalize());
  scene.add(beam);
  glow = new THREE.PointLight(beamColor,0,2.8,1.9);
  glow.position.copy(from);
  scene.add(glow);
}
function paintDigits() {
  function paint(image,text,color) {
    image.ctx.clearRect(0,0,image.w,image.h);
    printLine(image.ctx,text,image.w/2,image.h*.53,79,color);
    image.texture.needsUpdate = true;
  }
  cabinetNumbers.forEach((image,i) => paint(image,game.digits[i],'#ffe0a2'));
  caseNumbers.forEach((image,i) => paint(image,symbols[game.marks[i]],'#392d25'));
}
let doorPivot;
let lidPivot;
let cabinetPivot;
let radioPivot;
let lampLight;
let lampBulb;
let curtainLeft;
let curtainRight;
let outsideLight;
let moonRay;
let radioIndicator;
let bellPressedUntil = 0;
let catPurrUntil = 0;
let catBody;
let catWasPurring = false;
const relayLamps = [];
const doorLatches = [];
function updateRoom() {
  paintDigits();
  groups.signalNote.visible = game.drawer;
  focusPositions.case.y = game.chest ? 1.04 : .71;
  lampBulb.material.color.set(game.lampOff ? 0x887866 : 0xffe2a6);
  radioIndicator.material.color.set(game.radioOn ? 0xf59e63 : 0x4b3930);
  if (sign) sign.visible = game.lit;
  if (beam) beam.visible = game.lit && wallVisible('south',angle);
  if (glow) glow.intensity = game.lit ? 1.7 : 0;
  if (outside) outside.visible = game.won;
  relayLamps.forEach((lamp,index) => {
    lamp.color.set((game.relayMask & 1<<index) ? 0x7ce4bc : 0x473e2b);
  });
  spareFuse.visible = !game.fuseFound;
  fittedFuse.visible = game.fuseIn;
  powerIndicator.material.color.set(game.lit ? 0x7affca :
    game.diskIn && game.lensIn && game.fuseIn && calibrated() && game.relayMask===allRelays ? 0xe6bc68 : 0x4f342b);
  settingArt.forEach(({ctx,w,h,texture},index) => {
    ctx.fillStyle = '#203435';
    ctx.fillRect(0,0,w,h);
    printLine(ctx,index === 0 ? 'КАНАЛ' : 'ФИЛЬТР',w/2,22,17,'#e1caa0');
    printLine(ctx,game.settings[index],w/2,64,44,'#fff0c4');
    texture.needsUpdate = true;
  });
  needsShadow = true;
}
function updateModels(ease) {
  const dark = game.lampOff;
  lampLight.intensity = groups.lamp.visible && !dark ? 2.2 : 0;
  const closed = game.curtainsClosed;
  const curtainWidth = closed ? .81 : .17;
  const pressed = performance.now()<bellPressedUntil;
  const purr = performance.now()<catPurrUntil && !reducedMotion;
  if (purr || catWasPurring) {
    catBody.scale.y = purr ? 1+.045*Math.sin(performance.now()*.018) : 1;
    needsShadow = true;
  }
  catWasPurring = purr;
  const moved = [
    approach(curtainLeft.scale,'x',curtainWidth,ease),
    approach(curtainRight.scale,'x',curtainWidth,ease),
    approach(curtainRight.position,'x',closed ? -1.749 : -1.10,ease),
    approach(roomLights.ambient,'intensity',dark ? .76 : 1.22,ease),
    approach(roomLights.key,'intensity',dark ? .52 : 1.66,ease),
    approach(roomLights.fill,'intensity',dark ? .66 : .82,ease),
    approach(groups.bellPlunger.position,'y',pressed ? -.033 : 0,Math.max(.35,ease)),
    approach(radioPivot.rotation,'x',game.radioOn ? 1.16 : 0,ease),
    approach(groups.drawer.position,'z',game.drawer ? .68 : 0,ease),
    approach(doorPivot.rotation,'y',game.won ? 1.48 : 0,ease),
    approach(lidPivot.rotation,'x',game.chest ? 1.56 : 0,ease),
    approach(cabinetPivot.rotation,'y',game.cabinet ? 1.23 : 0,ease),
    ...doorLatches.map((latch,index) => approach(latch.position,'y',
      latchOrder.indexOf(index)<game.latchStage ? 1.64 : 1.52,ease)),
  ].some(Boolean);
  const uncovered = 1 - THREE.MathUtils.smoothstep(curtainLeft.scale.x,.17,.81);
  const lightMoved = approach(outsideLight,'intensity',dark ? 3.65*uncovered : 0,ease);
  moonRay.material.opacity = outsideLight.intensity*.022;
  moonRay.visible = groups.porthole.visible && moonRay.material.opacity > .002;
  if (moved || lightMoved) needsShadow = true;
  groups.disk.position.z = groups.drawer.position.z;
  groups.disk.visible &&= game.drawer && !game.diskFound;
  groups.lens.visible &&= game.cabinet && !game.lensFound;
  groups.key.visible &&= game.chest && !game.keyFound;
  groups.projectorLens.visible = game.lensIn;
  groups.projectorDisk.visible = game.diskIn;
  beam.visible = game.lit;
}
function applyDeckTexture() {
  // Paint broad streaks in plank UV space. Mipmapping filters them at phone zoom.
  const {texture} = canvasTexture(1024,1024,(ctx,w,h) => {
    ctx.fillStyle = '#fff6e7';
    ctx.fillRect(0,0,w,h);
    let seed = 271;
    const random = () => {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      return seed/4294967296;
    };
    for (let i=0;i<255;i++) {
      const x = random()*w;
      const y = random()*h;
      const length = 32+random()*215;
      const bend = (random()-.5)*9;
      ctx.strokeStyle = i%4 ? 'rgba(66,38,18,.13)' : 'rgba(250,250,245,.37)';
      ctx.lineWidth = 1.5+random()*3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.bezierCurveTo(x+bend,y+length*.33,x-bend*.5,y+length*.66,x+bend*.6,y+length);
      ctx.stroke();
    }
  });
  texture.flipY = false;
  for (const deckPiece of groups.deck.children) {
    deckPiece.material = deckPiece.material.clone();
    deckPiece.material.map = texture;
  }
}
function prepareWindow() {
  const cloth = new THREE.MeshStandardMaterial({color:0x85705e,roughness:.94,side:THREE.DoubleSide});
  const fabric = new THREE.PlaneGeometry(1,1.52,40,15);
  const vertices = fabric.attributes.position;
  for (let i=0;i<vertices.count;i++) {
    const x = vertices.getX(i)+.5;
    const y = vertices.getY(i);
    const fold = Math.sin(x*Math.PI*10);
    const hem = Math.pow(.5-y/1.52,6) * (.023+.024*fold);
    vertices.setXYZ(i,x,y+hem,fold*(.022+.009*(.5-y/1.52)));
  }
  fabric.computeVertexNormals();
  curtainLeft = new THREE.Mesh(fabric,cloth);
  curtainRight = new THREE.Mesh(fabric,cloth);
  curtainLeft.position.set(-2.56,2.095,-2.337);
  curtainRight.position.set(-1.10,2.095,-2.337);
  curtainLeft.scale.x = curtainRight.scale.x = .17;
  groups.porthole.add(curtainLeft,curtainRight);

  const brass = new THREE.MeshStandardMaterial({color:0xaf8758,metalness:.48,roughness:.42});
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(.021,.021,1.91,12),brass);
  rail.position.set(-1.75,2.877,-2.338);
  rail.rotation.z = Math.PI/2;
  groups.porthole.add(rail);
  for (const x of [-2.705,-.795]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.041,12,8),brass);
    cap.position.copy(rail.position);
    cap.position.x = x;
    groups.porthole.add(cap);
  }

  const from = new THREE.Vector3(-1.70,2.09,-2.30);
  const to = new THREE.Vector3(-.72,.035,.15);
  outsideLight = new THREE.SpotLight(0xa6cfff,0,6.8,.29,.72,1.35);
  outsideLight.position.copy(from);
  outsideLight.target.position.copy(to);
  scene.add(outsideLight,outsideLight.target);
  const cone = new THREE.CylinderGeometry(.74,.11,from.distanceTo(to),40,1,true);
  moonRay = new THREE.Mesh(cone,new THREE.MeshBasicMaterial({
    color:0x8dbbfa,transparent:true,opacity:0,depthWrite:false,
    side:THREE.FrontSide,blending:THREE.AdditiveBlending,
  }));
  moonRay.position.copy(from).lerp(to,.5);
  moonRay.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),to.clone().sub(from).normalize());
  scene.add(moonRay);
}
function prepareModels() {
  doorPivot = pivotAt(groups.exit,[2.94,.02,-1.44]);
  cabinetPivot = pivotAt(groups.cabinet,[-2.57,1.72,-1.17]);
  lidPivot = pivotAt(groups.caseLid,[-1.79,.79,2.48]);
  radioPivot = pivotAt(groups.radioDial,[2.57,2.23,1.91]);
  makeArt();
  prepareCalibration();
  prepareWindow();
  prepareStormDetails();
  applyDeckTexture();
  lampLight = new THREE.PointLight(0xffbe72,2.2,2.5,1.8);
  lampLight.position.set(.48,1.52,-1.98);
  scene.add(lampLight);
  lampBulb = new THREE.Mesh(new THREE.SphereGeometry(.062,12,8),new THREE.MeshBasicMaterial());
  lampBulb.position.set(.48,1.587,-1.98);
  groups.lamp.add(lampBulb);
  radioIndicator = new THREE.Mesh(new THREE.SphereGeometry(.021,10,8),new THREE.MeshBasicMaterial());
  radioIndicator.position.set(2.505,2.28,1.877);
  groups.radio.add(radioIndicator);
}
function prepareStormDetails() {
  placeCaseEvidence('desk',groups.desk,[.93,1.121,-1.76],[-Math.PI/2,0,-.17],.38);
  if (game.lit) game.relayMask = allRelays;
  if (game.won) game.latchStage = 3;
  const brass = roomMaterial(0xb08b52,.45,.43);
  const enamel = roomMaterial(0x263e43,.22,.52);
  const relay = roomGroup('relay');
  relay.position.y = .30;
  detailBox(relay,[.11,1.12,.88],enamel,[2.82,1.68,.69]);
  detailBox(relay,[.04,1.02,.79],brass,[2.75,1.68,.69]);
  detailBox(relay,[.035,.76,.73],enamel,[2.72,1.76,.69]);
  const diagram = canvasTexture(384,124,(ctx,w,h) => {
    ctx.fillStyle = '#d8bc84'; ctx.fillRect(0,0,w,h);
    printLine(ctx,'ПАНЕЛЬ ПИТАНИЯ',w/2,25,34,'#304139');
    printLine(ctx,'Зажги все лампы',w/2,65,28,'#304139');
    printLine(ctx,'Соседи по кресту',w/2,104,27,'#304139');
  });
  plaque('relay',[2.687,1.24,.69],.75,.24,-Math.PI/2,diagram.texture);
  for (let i=0;i<9;i++) {
    const position = [2.695,1.99-Math.floor(i/3)*.233,.455+i%3*.235];
    const rim = detailMesh(relay,new THREE.CylinderGeometry(.085,.085,.043,18),brass,position);
    rim.rotation.z = Math.PI/2;
    const material = new THREE.MeshBasicMaterial();
    const light = detailMesh(relay,new THREE.CylinderGeometry(.054,.059,.019,18),material,
      [2.668,position[1],position[2]]);
    light.rotation.z = Math.PI/2;
    relayLamps.push(material);
  }
  const instructions = canvasTexture(512,238,(ctx,w,h)=>{
    ctx.fillStyle = '#edd7aa';
    ctx.fillRect(0,0,w,h);
    ctx.strokeStyle = '#896538';
    ctx.lineWidth = 5;
    ctx.strokeRect(10,10,w-20,h-20);
    printLine(ctx,'ЗАСОВЫ',w/2,61,44,'#634127');
    printLine(ctx,'II → III → I',w/2,151,82,'#1b2b30');
  });
  const scroll = new THREE.Mesh(new THREE.PlaneGeometry(.86,.40),
    new THREE.MeshBasicMaterial({map:instructions.texture}));
  scroll.position.set(-1.72,.698,1.98);
  scroll.rotation.set(Math.PI/2,0,Math.PI);
  groups.caseLid.add(scroll);
  const piece = hidePaintingFragment('case',groups.caseLid,[-2.29,.693,2.1],'down',()=>game.chest);
  piece.rotation.y = Math.PI;
  for (const [i,z] of [-1.09,-.72,-.35].entries()) {
    detailBox(groups.exit,[.07,.27,.25],enamel,[2.813,1.60,z]);
    doorLatches.push(detailBox(groups.exit,[.09,.075,.19],brass,[2.757,1.52,z]));
    const art = canvasTexture(132,76,(ctx,w,h) => {
      ctx.fillStyle = '#213439';
      ctx.fillRect(0,0,w,h);
      printLine(ctx,['I','II','III'][i],w/2,h/2,63,'#ffe7b3');
    });
    plaque('exit',[2.742,1.706,z],.255,.147,-Math.PI/2,art.texture);
  }
  const cat = roomGroup('cat');
  cat.position.set(-1.61,.054,-.51);
  wovenMat(cat,[0,.004,0],[1.22,.81],['#6d564f','#d3ac75']);
  catBody = new THREE.Group();
  cat.add(catBody);
  const fur = roomMaterial(0xa87251);
  const shade = roomMaterial(0x69402d);
  const cream = roomMaterial(0xe4c3a0);
  lowOval(catBody,[.06,.20,-.025],[.38,.21,.24],fur).rotation.y = .34;
  lowOval(catBody,[-.27,.20,.10],[.215,.16,.17],fur);
  lowOval(catBody,[-.32,.154,.218],[.124,.080,.072],cream);
  lowOval(catBody,[-.22,.095,.25],[.111,.048,.088],cream);
  lowOval(catBody,[.19,.084,.20],[.153,.070,.089],fur);
  for (const [x,y,z] of [[-.027,.385,.06],[.090,.390,.015],[.204,.378,-.025]]) {
    lowOval(catBody,[x,y,z],[.021,.021,.096],shade).rotation.y = .34;
  }
  for (const [x,tilt] of [[-.40,.28],[-.19,-.23]]) {
    const ear = detailMesh(catBody,new THREE.ConeGeometry(.076,.175,3),shade,[x,.356,.075]);
    ear.rotation.z = tilt;
  }
  const tailPath = new THREE.CatmullRomCurve3([
    [.29,.153,-.18],[.43,.107,-.09],[.43,.089,.092],[.30,.077,.24],[.04,.071,.29],[-.12,.076,.26],
  ].map(p => new THREE.Vector3(...p)));
  detailMesh(catBody,new THREE.TubeGeometry(tailPath,20,.055,7,false),shade,[0,0,0]);
  lowOval(catBody,[-.34,.181,.263],[.025,.016,.013],shade);
  const print = canvasTexture(430,300,(ctx,w,h) => {
    ctx.fillStyle='#ddc49b';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#627f7c';ctx.fillRect(24,22,w-48,h-44);
    ctx.fillStyle='#f9c886';ctx.beginPath();ctx.arc(w*.71,h*.32,34,0,2*Math.PI);ctx.fill();
    ctx.fillStyle='#314e56';ctx.beginPath();ctx.moveTo(24,223);ctx.lineTo(133,140);
    ctx.lineTo(205,190);ctx.lineTo(312,150);ctx.lineTo(w-24,207);ctx.lineTo(w-24,h-22);
    ctx.lineTo(24,h-22);ctx.fill();
    ctx.fillStyle='#ecd2ab';ctx.fillRect(132,105,19,53);ctx.fillRect(127,99,29,12);
  });
  const picture = roomGroup('coastalPrint');
  detailBox(picture,[.73,.56,.05],brass,[-.55,1.76,-2.445]);
  plaque('coastalPrint',[-.55,1.76,-2.414],.65,.48,0,print.texture);
  const throwBlanket = roomMaterial(0x95584d);
  const folded = lowOval(groups.stool,[-1.94,.719,-1.68],[.172,.026,.148],throwBlanket);
  folded.rotation.y = .36;
  const cushion = roomMaterial(0x9e5e4d);
  lowOval(groups.stool,[-1.98,.675,-1.63],[.292,.061,.292],cushion);
  const piping = detailMesh(groups.stool,new THREE.TorusGeometry(.281,.011,7,30),
    roomMaterial(0xe0b688),[-1.98,.666,-1.63]);
  piping.rotation.x = Math.PI/2;
  const ceramic = roomMaterial(0xaa7357,.06,.55);
  const greens = [roomMaterial(0x567957),roomMaterial(0x3d725e),roomMaterial(0x7d9965)];
  detailMesh(groups.north,new THREE.CylinderGeometry(.247,.185,.32,20),ceramic,[-.75,.22,-2.03]);
  detailMesh(groups.north,new THREE.CylinderGeometry(.229,.229,.026,20),roomMaterial(0x4c3b2b),[-.75,.385,-2.03]);
  for (let i=0;i<9;i++) {
    const theta = i*2.39;
    const height = .51+.032*i;
    const leaf = lowOval(groups.north,[-.75+.18*Math.cos(theta),height,-2.03+.16*Math.sin(theta)],
      [.050,.15,.082],greens[i%3]);
    leaf.rotation.set(Math.sin(theta)*.95,0,-Math.cos(theta)*.94);
  }
}

function prepareCalibration() {
  if (game.lit && !game.fuseIn) {
    game.fuseFound = game.fuseIn = true;
    game.settings = [...calibration];
  }
  const brass = new THREE.MeshStandardMaterial({color:0xb38b58,metalness:.52,roughness:.36});
  const ceramic = new THREE.MeshStandardMaterial({color:0xe9e0c3,roughness:.32});
  const socketMat = new THREE.MeshStandardMaterial({color:0x26373b,roughness:.6});
  function makeFuse(parent,x,y,z,rotation) {
    const fuse = new THREE.Group();
    fuse.position.set(x,y,z);
    fuse.rotation.z = rotation;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.026,.026,.13,20),ceramic);
    fuse.add(body);
    for (const offset of [-.070,.070]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(.029,.029,.035,20),brass);
      cap.position.y = offset;
      fuse.add(cap);
    }
    groups[parent].add(fuse);
    return fuse;
  }
  const clip = new THREE.Mesh(new THREE.BoxGeometry(.035,.21,.115),socketMat);
  clip.position.set(2.984,2.218,2.065);
  groups.radio.add(clip);
  spareFuse = makeFuse('radio',3.024,2.218,2.065,0);
  const socket = new THREE.Mesh(new THREE.BoxGeometry(.20,.08,.046),socketMat);
  socket.position.set(.96,.915,.442);
  groups.projector.add(socket);
  fittedFuse = makeFuse('projector',.96,.915,.473,Math.PI/2);
  const calibrationNote = canvasTexture(400,294,(ctx,w,h) => {
    ctx.fillStyle = '#e0cba0';
    ctx.fillRect(0,0,w,h);
    ctx.strokeStyle = '#68533d';
    ctx.lineWidth = 5;
    ctx.strokeRect(12,12,w-24,h-24);
    printLine(ctx,'НАСТРОЙКА',w/2,57,38,'#654e36');
    printLine(ctx,'Канал 2',w/2,132,62,'#303a3a');
    printLine(ctx,'Фильтр 3',w/2,218,62,'#303a3a');
  });
  const note = new THREE.Mesh(new THREE.PlaneGeometry(.254,.189),
    new THREE.MeshBasicMaterial({map:calibrationNote.texture}));
  note.position.set(.27,1.125,-2.27);
  note.rotation.x = Math.PI/2;
  groups.lamp.add(note);
  for (const x of [.699,1.219]) {
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(.20,.16,.026),brass);
    bezel.position.set(x,.917,.413);
    groups.projector.add(bezel);
    const art = canvasTexture(120,98,()=>{});
    settingArt.push(art);
    plaque('projector',[x,.917,.429],.177,.141,0,art.texture);
  }
  powerIndicator = new THREE.Mesh(new THREE.SphereGeometry(.021,14,8),new THREE.MeshBasicMaterial());
  powerIndicator.position.set(1.305,1.275,.106);
  groups.projector.add(powerIndicator);
}

function prepareControls() {
  const box = controlBox;
  bindControl(groups.drawer,'desk','Выдвинуть ящик',() => {
    game.drawer = true;
    playEffect('drawer');
    update();
  },() => !game.drawer);
  box('disk','desk',[1.34,.915,-1.65],[.28,.070,.26],'Взять медный диск',() => take('disk'),
    () => game.drawer && !game.diskFound);
  const switchCurtains = () => {
    game.curtainsClosed = !game.curtainsClosed;
    update();
  };
  for (const curtain of [curtainLeft,curtainRight]) bindControl(curtain,'porthole',
    () => game.curtainsClosed ? 'Раздвинуть шторки' : 'Задвинуть шторки',switchCurtains);
  box('porthole','porthole',[-1.75,2.08,-2.417],[.83,.83,.03],'Посмотреть в окно',openWindowView,
    () => !game.curtainsClosed);
  relayLamps.forEach((_,i) => box('relay','relay',[2.649,1.99-Math.floor(i/3)*.233,.455+i%3*.235],
    [.05,.171,.171],() => t('Реле {0}',i+1),() => {
      game.relayMask ^= relaySwitches[i];
      game.relayTouched = true;
      playEffect('switch');
      update();
    },() => game.relayMask!==allRelays));

  const tabs = [1,-1].map(delta => canvasTexture(120,74,(ctx,w,h) => {
    ctx.fillStyle = '#655237';
    ctx.fillRect(4,4,w-8,h-8);
    ctx.strokeStyle = '#d1af73';
    ctx.lineWidth = 3;
    ctx.strokeRect(4,4,w-8,h-8);
    printLine(ctx,delta===1 ? '▲' : '▼',w/2,h/2,43,'#ffe9b7');
  }).texture);
  [.10,.46,.82].forEach((z,i) => {
    const turnDigit = delta => {
      game.digits[i] = (game.digits[i]+delta+10)%10;
      puzzleChanged(paintDigits);
    };
    [1,-1].forEach((delta,index) => {
      const y = 1.83+delta*.162;
      plaque('cabinet',[-2.454,y,-z],.185,.104,Math.PI/2,tabs[index]);
      box('cabinet','cabinet',[-2.446,y,-z],[.040,.122,.20],
        () => t('Цифра {0}: {1}. {2}',i+1,game.digits[i],t(delta===1?'Увеличить':'Уменьшить')),
        () => turnDigit(delta),() => !game.cabinet);
    });
    box('cabinet','cabinet',[-2.444,1.83,-z],[.043,.16,.20],() => t('Повернуть цифру {0}: {1}',i+1,game.digits[i]),
      () => turnDigit(1),() => !game.cabinet);
  });
  box('lens','cabinet',[-2.69,1.43,-.46],[.13,.37,.38],'Взять линзу',() => take('lens'),
    () => game.cabinet && !game.lensFound);
  box('projector','projector',[.96,1.432,.081],[.29,.085,.29],'Установить диск',() => useAt('disk'),() => held('disk'));
  box('projector','projector',[.96,1.20,.506],[.34,.35,.085],'Установить линзу',() => useAt('lens'),() => held('lens'));
  bindControl(spareFuse,'radio','Взять предохранитель',() => take('fuse'),() => !game.fuseFound);
  box('projector','projector',[.96,.915,.463],[.20,.103,.08],'Установить предохранитель',
    () => useAt('fuse'),() => held('fuse'));
  [.699,1.219].forEach((x,i) => {
    box('projector','projector',[x,.917,.447],[.202,.16,.05],
      () => t(i===0 ? 'Канал {0}' : 'Фильтр {0}',game.settings[i]),() => {
        game.settings[i] = game.settings[i]%4+1;
        playEffect('switch');
        update();
      },() => !game.lit);
  });
  box('projector','projector',[1.301,1.19,.105],[.095,.148,.16],'Включить фонарь',() => {
    if (!game.diskIn || !game.lensIn || !game.fuseIn || !calibrated() || game.relayMask!==allRelays) {
      playEffect('switch');
      return;
    }
    game.lit = true;
    playEffect('switch');
    update();
  },() => !game.lit);

  [-1.49,-1.79,-2.09].forEach((x,i) => {
    box('case','case',[x,.48,1.377],[.225,.205,.065],() => t('Символ {0}: {1}',i+1,symbols[game.marks[i]]),() => {
      game.marks[i] = (game.marks[i]+1)%symbols.length;
      puzzleChanged(paintDigits);
    },() => !game.chest);
  });
  box('key','case',[-1.83,.80,2.06],[.39,.075,.22],'Взять ключ',() => take('key'),
    () => game.chest && !game.keyFound);
  [-1.09,-.72,-.35].forEach((z,i) => box('exit','exit',[2.69,1.595,z],[.105,.28,.25],
    () => t('Засов {0}',['I','II','III'][i]),() => {
      game.latchStage = i===latchOrder[game.latchStage] ? game.latchStage+1 : Number(i===latchOrder[0]);
      playEffect('switch');
      update();
    },() => game.chest && game.latchStage<3));
  box('exit','exit',[2.704,1.20,-.23],[.16,.33,.31],'Применить ключ',() => useAt('key'),
    () => held('key') && game.latchStage===3);
  bindControl(groups.exit,'exit','Посмотреть финал',showVictory,() => game.won);
  box('lamp','lamp',[.347,1.226,-2.20],[.18,.13,.175],
    () => game.lampOff ? 'Включить лампу' : 'Выключить лампу',() => {
      game.lampOff = !game.lampOff;
      playEffect('switch');
      update();
    });
  box('radioDial','radio',[2.524,2.23,1.91],[.092,.153,.175],
    () => game.radioOn ? 'Выключить рацию' : 'Включить рацию',() => {
      playEffect(game.radioOn ? 'switch' : 'radio');
      game.radioOn = !game.radioOn;
      update();
    });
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
  inspectionOrbit.pitch = Math.atan2(inspectionElevations[id] ?? 4.9,11.5);
  inspected = id;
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
  return new THREE.MeshStandardMaterial({color,metalness,roughness});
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

const firstAngle = Math.PI/4;
const quarterTurn = Math.PI/2;
let angle = firstAngle - game.view * quarterTurn;
let targetAngle = angle;
let room;
let renderer;
let drag;
const inspectionOrbit = {yaw:0,pitch:0};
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
      inspectionOrbit.yaw + ({ArrowLeft:.40,ArrowRight:-.40}[event.key] ?? 0),
      inspectionOrbit.pitch + ({ArrowUp:.28,ArrowDown:-.28}[event.key] ?? 0),
    );
    return;
  }
  if (event.key === 'ArrowLeft') turn(-1);
  if (event.key === 'ArrowRight') turn(1);
});
function resetInspectionOrbit() {
  inspectionOrbit.yaw = inspectionOrbit.pitch = 0;
  orbitingObject = false;
}
function rotateInspection(yaw,pitch) {
  if (!canRotateInspection(inspected) || windowIsOpen()) return;
  inspectionOrbit.yaw = yaw;
  inspectionOrbit.pitch = THREE.MathUtils.clamp(pitch,-1.52,1.52);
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
      drag = null;
      canvas.classList.remove('dragging');
    }
    if (pinch) return;
  }
  if (drag) return;
  drag = {id:event.pointerId,x:event.clientX,y:event.clientY,angle:targetAngle,moved:false,
    station:inspected,yaw:inspectionOrbit.yaw,pitch:inspectionOrbit.pitch};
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
  if (!drag.moved || drag.station !== inspected || windowIsOpen() || (inspected && !canRotateInspection(inspected))) return;
  canvas.classList.add('dragging');
  if (inspected) rotateInspection(drag.yaw+dx*.012,drag.pitch+dy*.010);
  else targetAngle = drag.angle+dx*.010;
});
function stopDrag(event, canceled) {
  fingers.delete(event.pointerId);
  if (pinch) {
    if (fingers.size === 0) pinch = null;
    return;
  }
  if (drag?.id !== event.pointerId) return;
  if (drag.moved && !inspected && !drag.station) {
    const dx = event.clientX - drag.x;
    let step = Math.round((drag.angle-targetAngle)/quarterTurn);
    if (!canceled && !step && Math.abs(dx) > 32) step = -Math.sign(dx);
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
  if (event.isTrusted) playEffect('tap');
  if (typeof hit === 'string') inspect(hit);
  else hit.run();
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
  ctx.font = '700 ' + size + 'px Georgia';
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
  renderer.setSize(width,height,false);
  needsShadow = true;
}
let previousTime = 0;
let firstFrame = true;
const focusTarget = new THREE.Vector3();
const objectBounds = new THREE.Box3();
const meshBounds = new THREE.Box3();
const boundsSize = new THREE.Vector3();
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
      if (!node.isMesh || node.userData.hitOnly) return;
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
  const desired = inspected ? (inspectingHeld ? .45 : inspectionAngles[inspected] ?? closeAngles[wall] ?? targetAngle)
    + inspectionOrbit.yaw : targetAngle;
  const difference = desired-windowState.angle;
  const nearAngle = windowState.angle + Math.atan2(Math.sin(difference),Math.cos(difference));
  const angleMoved = approach(windowState,'angle',nearAngle,drag?.moved ? Math.max(.36,ease) : ease);
  angle = windowState.angle;
  const pitch = inspected ? (orbitingObject ? inspectionOrbit.pitch :
    Math.atan2(inspectionElevations[inspected] ?? 4.9,11.5)) : Math.atan2(8.5,11.5);
  const pitchMoved = approach(windowState,'pitch',pitch,drag?.moved ? Math.max(.36,ease) : ease);
  for (const [wall, names] of Object.entries(rotatedSurfaces)) {
    const show = wallVisible(wall,angle);
    for (const name of names) {
      const visible = show || Boolean(stations[isolated]?.[3].includes(name));
      if (name === wall && groups[name].visible !== visible) needsShadow = true;
      groups[name].visible = visible;
    }
  }
  updateModels(ease);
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
  let zoom = Math.max(4.06,4.95/aspect);
  if (inspected) {
    focusTarget.copy(focusPositions[inspected]);
    const [radiusX,radiusY] = inspectingHeld ? [.15,.14] : inspectionSizes[inspected] ?? [1.12,.64];
    zoom = Math.max(radiusX/aspect,radiusY) * (mobile ? 1 : 1.15);
    if (isolated && !objectBounds.isEmpty()) {
      objectBounds.getCenter(focusTarget);
      objectBounds.getSize(boundsSize).multiplyScalar(.5);
      const width = Math.abs(Math.cos(angle))*boundsSize.x + Math.abs(Math.sin(angle))*boundsSize.z;
      const depth = Math.abs(Math.sin(angle))*boundsSize.x + Math.abs(Math.cos(angle))*boundsSize.z;
      const height = Math.abs(Math.cos(windowState.pitch))*boundsSize.y + Math.abs(Math.sin(windowState.pitch))*depth;
      zoom = Math.max(zoom,width*1.14/aspect,height*1.27);
    }
  }
  const focusMoved = orthoAim.distanceToSquared(focusTarget) > .000001;
  const zoomMoved = !isNear(halfHeight,zoom);
  if (!angleMoved && !pitchMoved && !focusMoved && !zoomMoved && !needsShadow) return;
  orthoAim.lerp(focusTarget,ease);
  halfHeight = THREE.MathUtils.lerp(halfHeight,zoom,ease);
  camera.left = -halfHeight*aspect;
  camera.right = -camera.left;
  camera.top = halfHeight;
  camera.bottom = -halfHeight;
  camera.position.copy(orthoAim).add(orbit);
  camera.lookAt(orthoAim);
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
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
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
    prepareModels();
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
