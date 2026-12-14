const MODEL = "";
const MODEL_URL = "assets/room.glb";
const COAST = "assets/coast.jpg";
const SOUND_FILES = {"tap-a": "assets/sounds/tap-a.wav", "tap-b": "assets/sounds/tap-b.wav", "switch": "assets/sounds/switch.wav", "drawer": "assets/sounds/drawer.wav", "door": "assets/sounds/door.wav", "radio": "assets/sounds/radio.wav", "bell": "assets/sounds/bell.wav", "purr": "assets/sounds/purr.wav", "pages": "assets/sounds/pages.wav", "hanger": "assets/sounds/hanger.wav", "cloth": "assets/sounds/cloth.wav", "air-ru": "assets/sounds/air-ru.mp3", "air-ru-lit": "assets/sounds/air-ru-lit.mp3", "air-en": "assets/sounds/air-en.mp3", "air-en-lit": "assets/sounds/air-en-lit.mp3", "air-de": "assets/sounds/air-de.mp3", "air-de-lit": "assets/sounds/air-de-lit.mp3", "air-es": "assets/sounds/air-es.mp3", "air-es-lit": "assets/sounds/air-es-lit.mp3", "air-fr": "assets/sounds/air-fr.mp3", "air-fr-lit": "assets/sounds/air-fr-lit.mp3"};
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
      const player = soundContext.createBufferSource();
      if (track) track.player = player;
      player.buffer = buffer;
      player.connect(soundOutput);
      activeEffects.add(player);
      player.onended = () => {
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
  }
  renderSoundToggle();
  if (typeof onSoundChanged==='function') onSoundChanged();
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
  case:['cabinet','cabinetBack','lens','cat','locker','books'],
  exit:['projector','projectorLens','projectorDisk','cat','stool','desk','drawer','disk','lamp','locker','books','armchair'],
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
  cabinet:[.89,.74], projector:[.56,.52], screen:[1.11,.63],
  case:[.87,1.03], exit:[1.11,1.60], lamp:[.46,.46], radio:[.51,.36], relay:[.55,.60], coastalPrint:[.42,.33],
};
const inspectionAngles = {signalNote:.15,case:Math.PI,radio:-Math.PI/2+.065,projector:.76,relay:-Math.PI/2,porthole:0,exit:-Math.PI/2};
const inspectionElevations = {desk:12,signalNote:145,chart:2.5,porthole:3.0,cabinet:3.6,
  projector:6.25,screen:2.6,case:6.4,exit:0,lamp:7.8,radio:2.1,relay:0,coastalPrint:0};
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
  radio: ['Рация', [2.62,2.30,2.08], 'east', ['radio','radioDial']],
  relay: ['Панель питания', [2.74,2.00,.69], 'east', ['relay']],
  bell: ['Звонок', [-2.76,1.23,.638], 'west', ['bell','bellPlunger']],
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
const lighting = {exposure:.90, sky:0xffeee0, ground:0x9a6f60, sun:0xffd095, fill:0x96b7eb};
let cabinetNumbers = [];
let caseNumbers = [];
let sign;
let glow;
let beam;
let outside;
let spareFuse;
let fittedFuse;
let powerSwitch;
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
let radioScale;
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
  paintRadioScale();
  if (sign) sign.visible = game.lit;
  if (beam) beam.visible = game.lit && wallVisible('south',angle);
  if (glow) glow.intensity = game.lit ? 1.7 : 0;
  if (outside) outside.visible = game.won;
  relayLamps.forEach((lamp,index) => {
    lamp.color.set((game.relayMask & 1<<index) ? 0x7ce4bc : 0x473e2b);
  });
  spareFuse.visible = !game.fuseFound;
  fittedFuse.visible = game.fuseIn;
  paintPowerSwitch();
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
  const dark = workshopDim;
  lampLight.intensity = groups.lamp.visible && !game.lampOff ? 1.65 : 0;
  const closed = game.curtainsClosed;
  const curtainWidth = closed ? .81 : .262;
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
    approach(curtainRight.position,'x',closed ? -1.749 : -1.199,ease),
    approach(roomLights.ambient,'intensity',dark ? .38 : .725,ease),
    approach(roomLights.key,'intensity',dark ? .14 : .89,ease),
    approach(roomLights.fill,'intensity',dark ? .35 : .49,ease),
    approach(groups.bellPlunger.position,'y',pressed ? -.033 : 0,Math.max(.35,ease)),
    approach(radioPivot.rotation,'x',game.radioOn ? 1.16 : 0,ease),
    approach(groups.drawer.position,'z',game.drawer ? .68 : 0,ease),
    approach(doorPivot.rotation,'y',game.won ? 1.48 : 0,ease),
    approach(lidPivot.rotation,'x',game.chest ? 1.56 : 0,ease),
    approach(cabinetPivot.rotation,'y',game.cabinet ? 1.23 : 0,ease),
    ...doorLatches.map((latch,index) => approach(latch.position,'y',
      latchOrder.indexOf(index)<game.latchStage ? 1.64 : 1.52,ease)),
  ].some(Boolean);
  const uncovered = 1 - THREE.MathUtils.smoothstep(curtainLeft.scale.x,.262,.81);
  const lightMoved = approach(outsideLight,'intensity',(dark ? 4.1 : 2.6)*uncovered,ease);
  moonRay.material.opacity = outsideLight.intensity*.022;
  moonRay.visible = groups.porthole.visible && moonRay.material.opacity > .002;
  if (moved || lightMoved) needsShadow = true;
  groups.disk.position.z = groups.drawer.position.z;
  groups.disk.visible &&= game.drawer && !game.diskFound;
  groups.lens.visible &&= game.cabinet && !game.lensFound;
  groups.key.visible &&= game.chest && !game.keyFound;
  groups.projectorLens.visible = game.lensIn;
  groups.projectorDisk.visible = game.diskIn;
  beam.visible = game.lit && !inspected && !exitFlight;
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
    deckPiece.material.color.multiplyScalar(.71);
  }
}
function prepareWindow() {
  const cloth = new THREE.MeshStandardMaterial({color:new THREE.Color(0xe4b377).convertSRGBToLinear(),roughness:.94,side:THREE.DoubleSide});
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
  radioPivot = pivotAt(groups.radioDial,[2.538,2.25,1.858]);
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
  buildInstruments();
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
  cat.position.set(-1.647,.055,-.49);
  wovenMat(cat,[0,.004,0],[1.06,.81],['#6d564f','#d3ac75']);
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

}

function prepareControls() {
  const box = controlBox;
  bindControl(groups.drawer,'desk','Выдвинуть ящик',() => {
    game.drawer = true;
    playEffect('drawer');
    update();
  },() => !game.drawer);
  box('drawer','desk',[1.34,.80,-1.315],[.49,.14,.08],'Задвинуть ящик',()=>{
    game.drawer=false;
    playEffect('drawer');
    update();
  },()=>game.drawer);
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
  bindControl(powerSwitch,'projector','Включить фонарь',() => {
    powerPressedUntil = performance.now()+180;
    needsShadow = true;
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
  bindControl(groups.lamp,'lamp',
    () => game.lampOff ? 'Включить лампу' : 'Выключить лампу',() => {
      game.lampOff = !game.lampOff;
      playEffect('switch');
      update();
    });
  box('radio','radio',[2.495,2.26,2.08],[.045,.35,.80],
    () => game.radioOn ? 'Выключить рацию' : 'Включить рацию',toggleBroadcast);
}

const bulletins = {
  "air-ru": [
    "Северная бухта на связи. Внимание всем кораблям! На маяке пропал свет. Вход в порт временно закрыт. Приём.",
    7754
  ],
  "air-ru-lit": [
    "Северная бухта на связи. Маяк снова работает. Вход в порт открыт. Спасибо за помощь!",
    6080
  ],
  "air-en": [
    "This is North Bay Radio. The storm knocked out the lighthouse. Ships are waiting outside the harbour. Keeper, do you copy?",
    7656
  ],
  "air-en-lit": [
    "North Bay Radio here. We can see the light. The first boat is safely in the harbour. Thank you, keeper!",
    6923
  ],
  "air-de": [
    "Hier ist Nordbucht Radio. Seit dem Sturm ist der Leuchtturm dunkel. Die Schiffe warten vor dem Hafen. Leuchtturmwärter, hören Sie uns?",
    7970
  ],
  "air-de-lit": [
    "Hier ist Nordbucht Radio. Wir sehen das Licht. Das erste Boot ist sicher im Hafen. Vielen Dank!",
    6122
  ],
  "air-es": [
    "Aquí Radio Bahía Norte. El faro se apagó durante la tormenta. Los barcos esperan en la entrada del puerto. ¿Me reciben? Cambio.",
    9352
  ],
  "air-es-lit": [
    "Aquí Radio Bahía Norte. Ya vemos la luz. La primera lancha ha llegado a puerto. ¡Gracias, farero!",
    7040
  ],
  "air-fr": [
    "Ici Radio Baie du Nord. Le phare est éteint depuis la tempête. Les bateaux attendent devant le port. Gardien, vous nous recevez ?",
    7782
  ],
  "air-fr-lit": [
    "Ici Radio Baie du Nord. On voit la lumière du phare. Le premier bateau est arrivé au port. Merci, gardien !",
    7018
  ]
};
let broadcast;
let powerPressedUntil=0;
let instrumentPanel, powerRocker;
function endBroadcast(){
  if(!broadcast)return;
  broadcast.cancelled=broadcast.staticNoise.cancelled=true;
  broadcast.staticNoise.player?.stop();
  clearTimeout(broadcast.timer);
  broadcast.player?.stop();
  broadcast=null;
  byId('transmission').hidden=true;
  game.radioOn=false;
  paintRadioScale();
  needsShadow=true;
}
function toggleBroadcast(){
  if(broadcast){
    endBroadcast();
    playEffect('switch');
    return;
  }
  const name='air-'+Locale.current()+(game.lit?'-lit':'');
  const [line,duration]=bulletins[name];
  const track={
    name,line,staticNoise:{},finished:endBroadcast,
    started(seconds){
      clearTimeout(track.timer);
      track.timer=setTimeout(endBroadcast,seconds*1000+220);
    },
    timer:setTimeout(endBroadcast,duration+150)
  };
  broadcast=track;
  game.radioOn=true;
  playEffect('radio',track.staticNoise);
  playEffect(name,broadcast);
  paintRadioScale();
  const caption=byId('transmission');
  caption.textContent=line;
  caption.hidden=soundOn;
  // Autoplay restrictions or a failed download must never leave a silent
  // live indicator. Muted play always uses captions.
  if(soundOn)setTimeout(()=>{
    if(broadcast===track && (!track.player || soundContext?.state!=='running'))caption.hidden=false;
  },550);
  needsShadow=true;
}
function onSoundChanged(){
  if(!broadcast)return;
  if(soundOn){
    endBroadcast();
    toggleBroadcast();
  } else byId('transmission').hidden=false;
}
function paintRadioScale(){
  const {ctx:c,w,h,texture}=radioScale;
  c.fillStyle=game.radioOn?'#ffcd79':'#dbbd85';
  c.fillRect(0,0,w,h);
  c.fillStyle='#563c2b';
  for(let i=0;i<41;i++)c.fillRect(10+i*8,12,2,i%5?10:21);
  printLine(c,game.radioOn?t('Эфир').toUpperCase():'FM  104.7',w/2,69,44,'#432921',300);
  texture.needsUpdate=true;
}
function powerTexture(){
  const art=canvasTexture(180,180,(c)=>{
    c.strokeStyle='#fff9de';c.lineWidth=15;c.lineCap='round';
    c.beginPath();c.arc(90,97,54,-.27*Math.PI,1.27*Math.PI);c.stroke();
    c.beginPath();c.moveTo(90,21);c.lineTo(90,90);c.stroke();
  });
  return art.texture;
}
function paintPowerSwitch(){
  const issue=!game.diskIn?'Нет диска':!game.lensIn?'Нет линзы':!game.fuseIn?'Нет предохранителя':
    game.relayMask!==allRelays?'Нет питания':!calibrated()?'Проверь настройки':'';
  const {ctx,w,h,texture}=instrumentPanel;
  ctx.fillStyle='#142d31';ctx.fillRect(0,0,w,h);
  printLine(ctx,game.lit?'Свет включён':issue||'Готов',w/2,h/2,46,issue?'#ffcf88':'#9affc4',w-26);
  texture.needsUpdate=true;
  powerRocker.material.color.set(game.lit?0x178868:0xd5391d).convertSRGBToLinear();
  powerRocker.material.emissive.set(game.lit?0x064935:0x390400);
}
function buildInstruments(){
  // Radio bezel faces west. The full front accepts taps, the spare fuse
  // remains independently accessible only when looking at the back.
  game.radioOn=false;
  furnitureReset.push(endBroadcast);
  addEventListener('pagehide',endBroadcast);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)endBroadcast()});
  const radio=groups.radio;
  radioScale=canvasTexture(340,100,()=>{});
  plaque('radio',[2.564,2.322,2.205],.39,.097,-Math.PI/2,radioScale.texture);
  for(let i=0;i<15;i++)block(radio,2.558,2.191,2.025+i*.026,.013,.087,.011,0xd7b779,.005);
  const icon=powerTexture();
  plaque('radio',[2.485,2.25,1.858],.129,.129,-Math.PI/2,icon);
  block(groups.radioDial,2.499,2.337,1.858,.005,.021,.01,0x44332b);
  for (const z of [1.73,2.43])for(const y of [2.148,2.373])
    spool(radio,2.56,y,z,.009,.014,0xf5c571).rotation.z=Math.PI/2;
  for(let i=0;i<6;i++)block(radio,2.99,2.277,2.197+i*.034,.014,.1,.015,0x211c1b,.005);
  const handle=finishColor(0x653724);
  piping(radio,[[2.77,2.44,1.84],[2.77,2.527,1.89],[2.77,2.527,2.27],[2.77,2.44,2.32]],.021,handle);
  const projector=groups.projector;
  powerSwitch=partGroup(projector,1.304,1.191,.105,Math.PI/2);
  powerRocker=block(powerSwitch,0,0,0,.181,.177,.054,roomMaterial(0xc7351c),.023);
  powerRocker.userData.joinery=false;
  detailPlane(powerSwitch,0,0,.028,.141,.141,icon,0,true);
  // A glass display on the instrument's base gives feedback at the point of use.
  block(projector,.958,.746,.353,.714,.113,.066,0x714124,.012);
  instrumentPanel=canvasTexture(490,76,()=>{});
  plaque('projector',[.958,.746,.388],.683,.103,0,instrumentPanel.texture);
  block(projector,.958,.84,.346,.12,.17,.047,0x433632);
  for(let i=0;i<3;i++)block(projector,1.26,1.166+i*.045,-.061,.014,.015,.101,0x18272a,.004);
  for(const z of [-.04,.245])for(const y of [1.07,1.31])
    spool(projector,1.267,y,z,.012,.02,0xc49550).rotation.z=Math.PI/2;
  const lampCap=block(groups.lamp,.347,1.229,-2.20,.095,.044,.094,0xb32c1c,.014);
  detailPlane(lampCap,0,.024,0,.077,.077,icon,0,true).rotation.x=-Math.PI/2;
  furnishings.push((ease,time)=>{
    lampCap.rotation.x=game.lampOff?-.1:.1;
    return approach(powerSwitch.position,'x',game.lit||time<powerPressedUntil?1.291:1.311,ease);
  });
}

function keeperWardrobe(){
  const locker=furnishingStation('locker','Платяной шкаф','west',[-2.81,1.66,1.674],Math.PI/2,[1.15,1.42],1.2);
  interiorGestures.add('locker');
  inspectionForeground.locker=['case','caseLid','key','projector','projectorLens','projectorDisk'];
  const {oak,dark,brass,patina}=timber;
  const fill=finishColor(0x356260);
  block(locker,0,.074,-.187,1.51,2.025,.07,dark,.022);
  for(const s of [-1,1])block(locker,s*.75,.085,.023,.09,2.06,.49,oak,.016);
  for(const y of [-.941,1.105])block(locker,0,y,.045,1.64,.104,.57,oak,.02);
  block(locker,0,1.186,.04,1.704,.068,.603,dark,.018);
  block(locker,0,1.151,.321,1.658,.02,.025,brass);
  block(locker,0,.68,.044,.026,1.434,.026,brass).rotation.z=Math.PI/2;
  block(locker,-.698,-1.286,.021,.083,.664,.472,dark);
  block(locker,-.315,-1.285,-.011,.69,.661,.398,oak,.016);
  for(const y of [-1.422,-1.126]){
    block(locker,-.32,y,.203,.638,.26,.061,patina,.013);
    block(locker,-.32,y,.246,.161,.033,.021,brass,.009);
  }
  block(locker,.74,-1.286,.02,.076,.63,.44,oak);
  const fittings=partGroup(locker,0,-.8,0);
  for(const x of [-.54,-.27]){
    block(fittings,x,.004,.045,.216,.209,.264,0x603825,.054);
    block(fittings,x,.078,-.012,.202,.253,.207,0x633522,.034);
    block(fittings,x,-.075,.114,.231,.118,.245,0x7d4830,.056);
    block(fittings,x,-.122,.087,.237,.034,.31,0x2a2022,.012);
  }
  for(const [x,y,a] of [[.352,-.034,0],[.345,.077,.07]])block(fittings,x,y,.048,.58,.103,.38,a?0xd4b885:0x516961,.046).rotation.y=a;
  let open=false, split=-1, sliding=null;
  const doors=[],coats=[];
  function setOpen(value){
    open=value;
    playEffect('door');
    needsShadow=true;
  }
  // The door slab, reliefs, escutcheon and handle all share the hinge.
  for(const s of [-1,1]){
    const hinge=partGroup(locker,s*.733,.055,.286);
    const door=partGroup(hinge,-s*.365);
    block(door,0,0,0,.718,1.924,.074,patina,.014);
    for(const [y,h] of [[.296,1.10],[-.585,.449]]){
      block(door,0,y,.035,.532,h,.036,oak,.009);
      block(door,0,y,.051,.47,h-.055,.031,fill,.008);
      for(const x of [-.152,0,.152])block(door,x,y,.068,.015,h-.10,.016,patina);
    }
    block(door,-s*.282,-.134,.063,.071,.284,.037,dark,.008);
    piping(door,[[-s*.282,-.029,.064],[-s*.282,-.055,.129],[-s*.282,-.20,.129],[-s*.282,-.229,.064]],.022,brass);
    for(const y of [-.681,.681])spool(hinge,0,y,0,.036,.201,brass);
    doors.push({s,hinge});
    const control=bindControl(hinge,'locker',()=>open?'Закрыть шкаф':'Открыть шкаф',()=>setOpen(!open));
    control.slide=dx=>setOpen(Math.sign(dx)===s);
  }
  const clue=canvasTexture(512,372,(c,w,h)=>{
    c.fillStyle='#ffe0a6';c.fillRect(0,0,w,h);
    c.strokeStyle='#45524d';c.lineWidth=7;c.strokeRect(13,13,w-26,h-26);
    c.lineJoin='round';c.lineCap='round';
    c.beginPath();c.moveTo(132,137);c.lineTo(72,49);c.stroke();
    c.strokeRect(88,137,334,155);

    c.fillStyle='#314745';for(let i=0;i<6;i++)c.fillRect(124+18*i,175,8,56);
    c.strokeStyle='#ac4027';c.lineWidth=11;c.strokeRect(282,170,34,90);
    c.fillStyle='#ac4027';c.fillRect(283,166,35,27);c.fillRect(283,245,35,19);
    c.beginPath();c.ellipse(299,214,58,72,.25,0,tau);c.stroke();
    c.beginPath();c.moveTo(394,77);c.lineTo(356,134);c.lineTo(346,103);c.moveTo(356,134);c.lineTo(389,127);c.stroke();
  }).texture;
  detailPlane(locker,0,-.025,-.149,.556,.411,clue,0,true).rotation.z=-.064;
  const positions=[-.533,-.183,.183,.533];
  for(let i=0;i<4;i++){
    const hook=partGroup(locker,positions[i],.68,.041);
    const coat=partGroup(hook,0,-.12,0,-.98);
    const fabric=finishColor([0x286069,0xc5822a,0x9b3c2a,0x445470][i]);
    const length=[.867,1.051,.806,.99][i];
    piping(hook,[[0,-.154,0],[0,-.047,.015],[0,.032,.024],[0,.032,-.024],[0,-.015,-.029]],.011,brass);
    piping(coat,[[-.19,-.135,0],[0,0,0],[.19,-.135,0]],.02,oak);
    block(coat,0,-length*.5-.101,0,.33,length,.099,fabric,.043);
    for(const s of [-1,1]){
      block(coat,.182*s,-.424,0,.116,.681,.138,fabric,.047).rotation.z=.085*s;
      block(coat,.208*s,-.742,0,.112,.045,.142,dark,.016);
      block(coat,.063*s,-.184,.054,.096,.224,.036,fabric,.011).rotation.z=-.46*s;
    }
    block(coat,0,-.51,.055,.009,.63,.009,dark);
    for(let k=0;k<4;k++)lowOval(coat,[.022,-.332-k*.127,.056],[.012,.012,.008],brass);
    coats.push(hook);
    function shift(dir){
      // A hanger pushes its neighbours along the rail without crossing them.
      split=dir>0?i:i+1;
      playEffect('hanger');needsShadow=true;
    }
    const control=bindControl(hook,'locker',()=>t('Подвинуть вешалку {0}',i+1),()=>{
      split=split===2?-1:2;
      playEffect('hanger');needsShadow=true;
    },()=>open);
    control.preview=dx=>{
      if(dx===null){sliding=null;return}
      if(!sliding)sliding=coats.map(c=>c.position.x);
      const step=dx*(camera.right-camera.left)/stage.clientWidth;
      const x=THREE.MathUtils.clamp(sliding[i]+step,-.604+i*.182,.604-(3-i)*.182);
      for(let j=0;j<coats.length;j++){
        const limit=x+(j-i)*.182;
        coats[j].position.x=j<i?Math.min(limit,sliding[j]):j>i?Math.max(limit,sliding[j]):x;
      }
      needsShadow=true;
    };
    control.slide=dx=>shift(dx);
  }
  furnishings.push(ease=>{
    let moved=false;
    for(const {hinge,s} of doors)if(approach(hinge.rotation,'y',open?s*1.78:0,ease))moved=true;
    for(const [i,h] of coats.entries()){
      const x=split<0?positions[i]:i<split?-.604+.182*i:.604-.182*(3-i);
      if(!sliding&&approach(h.position,'x',x,ease))moved=true;
      if(approach(h.children[0].rotation,'y',sliding||split>=0?-1.42:-.98,ease))moved=true;
    }
    return moved;
  });
  furnitureReset.push(()=>{open=false;split=-1;sliding=null});
}

function readingChair(){
  const {dark,ivory}=timber;
  let shifted=false;
  const chair=furnishingStation('armchair','Кресло у окна','north',[-1.504,.04,-1.765],.54,[.8,.85],1,()=>{
    shifted=!shifted;
    playEffect('cloth');needsShadow=true;
  });
  const plush=finishColor(0xab472b), cushion=finishColor(0xd0643b);
  for(const x of [-.44,.44])for(const z of [-.35,.35]){
    spool(chair,x,.128,z,.055,.256,dark,.073);
    shadowAt(chair,x,.002,z,.33,.32);
  }
  block(chair,0,.32,0,1.20,.295,1.037,plush,.14);
  block(chair,0,.527,.032,.91,.221,.923,cushion,.11);
  const back=block(chair,0,.841,-.409,1.213,1.161,.33,plush,.16);
  back.rotation.x=-.169;
  block(chair,0,.981,-.279,.963,.782,.257,cushion,.125).rotation.x=-.159;
  for(const s of [-1,1]){
    block(chair,s*.534,.651,.036,.249,.591,.99,plush,.124);
    block(chair,s*.534,.887,.031,.253,.165,.98,cushion,.082);
    lowOval(chair,[s*.534,.791,.485],[.091,.139,.028],plush);
  }
  const pillow=partGroup(chair,-.157,.899,.027,.194);
  block(pillow,0,0,0,.594,.523,.254,0xe7a446,.124);
  pillow.rotation.set(-.31,.10,.21);
  for(let i=-1;i<=1;i++)block(pillow,.148*i,0,.127,.023,.253,.009,ivory).rotation.z=-.4;
  const cloth=finishColor(0x316868);
  block(chair,.54,.981,.157,.296,.065,.492,cloth,.032);
  block(chair,.674,.645,.157,.046,.701,.492,cloth,.019);
  for(let i=0;i<4;i++)block(chair,.699,.376+i*.044,.157,.005,.014,.488,ivory);
  for(let i=0;i<10;i++)block(chair,.676,.265,-.066+i*.049,.017,.089,.019,ivory);
  furnishings.push(ease=>[approach(pillow.position,'x',shifted?.16:-.157,ease),approach(pillow.rotation,'z',shifted?-.26:.21,ease)].some(Boolean));
  furnitureReset.push(()=>{shifted=false});
  shadowAt(chair,0,.006,0,1.94,1.53);
}

function keeperClock(){
  const {brass,dark}=timber;
  let wind=0;
  const node=furnishingStation('clock','Повернуть часы','north',[2.39,2.273,-2.548],0,[.4,.4],0,()=>{
    wind++;playEffect('bell');needsShadow=true;
  });
  spool(node,0,0,0,.382,.123,dark).rotation.x=Math.PI/2;
  spool(node,0,0,.068,.34,.051,brass).rotation.x=Math.PI/2;
  const dial=canvasTexture(384,384,(c,w,h)=>{
    c.fillStyle='#ffde9e';c.beginPath();c.arc(192,192,190,0,tau);c.fill();
    c.translate(192,192);c.fillStyle='#47362b';
    for(let i=0;i<60;i++){
      c.fillRect(-2,-174,i%5?3:6,i%5?7:17);
      c.rotate(tau/60);
    }
    for(let i=1;i<=12;i++)printLine(c,String(i),Math.sin(tau*i/12)*127,-Math.cos(tau*i/12)*127,35,'#312c29',54);
  }).texture;
  detailPlane(node,0,0,.095,.64,.64,dial,0,true);
  for(const [a,h] of [[.98,.158],[-1.02,.224]]){
    const hand=partGroup(node,0,0,.106);
    block(hand,0,h*.5,0,.025,h,.013,dark,.006);
    hand.rotation.z=a;
    furnishings.push(ease=>approach(hand.rotation,'z',a-wind*(h>.2?tau:tau/12),ease*.46));
  }
  spool(node,0,0,.129,.03,.021,brass).rotation.x=Math.PI/2;
  furnitureReset.push(()=>{wind=0});
}
function harbourModel(){
  let side=1;
  const boat=furnishingStation('sailboat','Модель парусника','south',[.67,.961,2.151],Math.PI,[.72,.49],2,()=>{
    side=-side;playEffect('tap-b');needsShadow=true;
  });
  const {dark,brass,ivory}=timber;
  block(boat,0,-.015,0,.86,.075,.29,dark,.027);
  const model=partGroup(boat,0,.19,0);
  lowOval(model,[0,-.01,0],[.573,.146,.191],finishColor(0x243b52));
  lowOval(model,[0,.037,0],[.564,.111,.186],finishColor(0xd08938));
  spool(model,0,.387,0,.019,.78,brass);
  for(const dir of [-1,1]){
    const face=new THREE.Shape();
    face.moveTo(dir*.04,.17);face.lineTo(dir*.04,dir>0?.72:.64);
    face.quadraticCurveTo(dir*.179,.45,dir*.433,.147);face.closePath();
    const sail=detailMesh(model,new THREE.ShapeGeometry(face),ivory,[0,0,0]);
    sail.material=ivory.clone();sail.material.side=THREE.DoubleSide;
  }
  const flag=block(model,.098,.75,0,.19,.096,.018,0xa93420);
  flag.userData.joinery=false;
  furnishings.push(ease=>[approach(model.rotation,'y',side*.32,ease*.63),approach(flag.rotation,'y',side*.38,ease)].some(Boolean));
  furnitureReset.push(()=>{side=1});
}
function buildWorkshop(){
  const {oak,dark,brass,patina}=timber;
  groups.stool.visible=false;
  for(const id of ['bell','bellPlunger'])groups[id].position.z=-.732;
  for(const [name,x,z,rotation,w] of [['west',-3.052,0,Math.PI/2,5.414],['north',0,-2.603,0,6.32],
    ['south',0,2.603,Math.PI,6.32],['east',3.052,0,-Math.PI/2,5.414]]){
    const wall=partGroup(groups[name],x,0,z,rotation);
    block(wall,0,3.043,0,w,.146,.279,dark,.025);
    block(wall,0,2.955,.103,w,.061,.092,oak);
    block(wall,0,2.91,.132,w,.012,.014,brass);
    for(const dir of [-1,1])block(wall,dir*(w/2-.117),1.455,.069,.154,2.89,.116,0x56372b,.018);
    if(name!=='east'){
      block(wall,0,.862,.049,w,.105,.143,oak,.016);
      block(wall,0,.901,.122,w,.014,.026,brass);
      block(wall,0,.12,.064,w,.138,.093,dark,.016);
    }
  }
  readingChair();
  buildLibrary([2.763,1.526,1.85],'east',-Math.PI/2,.83,'radioBooks');
  keeperWardrobe();
  keeperClock();
  buildLibrary([-2.776,1.611,-2.011],'west',Math.PI/2,.83);
  wallLamp([-.506,2.513,-2.517],'north',0);
  inspectionForeground.radioBooks=['projector','projectorLens','projectorDisk'];
  inspectionForeground.books=['armchair','cat','locker','case','caseLid','key'];
  inspectionForeground.cabinet=['armchair','locker','books'];
  inspectionForeground.porthole=['armchair','books'];
  inspectionForeground.radio=['projector','projectorLens','projectorDisk'];
  inspectionForeground.screen=['projector','projectorLens','projectorDisk'];
  stations.radio[4]=['radioBooks'];
  stations.radioBooks[4]=['radio'];
  inspectionForeground.coastalPrint=['armchair','books'];
  workshopDetails();
  const west=partGroup(groups.west,-2.779,0,-.46,Math.PI/2);
  // A continuous walnut surround connects the wall safe to the low sideboard.
  cupboardBelowSafe();
  block(west,0,1.017,.02,1.85,.106,.661,oak,.03);
  block(west,0,2.484,.012,1.89,.115,.706,oak,.026);
  for(const s of [-1,1])block(west,.873*s,1.735,-.017,.076,1.422,.58,dark,.016);
  for(let i=0;i<3;i++)block(west,-.43,2.574+i*.076,.024,.572,.068,.388,[0x823820,0xd78b3f,0x344c61][i],.01).rotation.y=(i-1)*.151;
  block(west,.437,2.667,.021,.46,.255,.34,0xbc8046,.036);
  block(west,.437,2.748,.021,.495,.06,.36,0x683728,.017);
  for(const y of [.479,2.295])block(groups.west,-2.785,y,-1.981,.527,.081,1.358,oak,.015);
  const pot=hangingPlant(groups.west,-2.625,2.405,-1.76,.755);
  pot.rotation.y=.54;
  const south=partGroup(groups.south,.762,0,2.204,Math.PI);
  signalDrawers();
  harbourModel();
  for(let i=0;i<5;i++){
    const h=.208+.04*(i%3);
    block(south,-1.243+i*.116,.95+h*.5,-.107,.11,h,.31,[0x9e5737,0x29716b,0xdbc38b][i%3],.012);
  }
  // An enamel storm lamp gives the screen wall a local light source.
  const lantern=partGroup(south,1.176,.962,.012);
  for(const y of [.03,.334])spool(lantern,0,y,0,.132,.068,brass,.107);
  const glass=spool(lantern,0,.185,0,.088,.247,new THREE.MeshBasicMaterial({color:0xffca70,toneMapped:false}));
  for(const s of [-1,1])spool(lantern,.104*s,.197,0,.014,.292,dark);
  piping(lantern,[[-.1,.352,0],[0,.476,0],[.1,.352,0]],.011,brass);
  const light=aura(lantern,[0,.19,.13],.94,1.041,0xffa036,.57);
  const wallLight=aura(south,[1.15,1.43,-.372],2.35,2.63,0xff7f21,.432);
  let on=true;
  const lamp=furnishingStation('stormLamp','Штормовой фонарь','south',[-.414,1.151,2.192],Math.PI,[.4,.4],1,()=>{
    on=!on;playEffect('switch');needsShadow=true;
  });
  lamp.attach(lantern);
  furnishings.push(ease=>{
    glass.material.color.set(on?0xffca70:0x372d24);
    return [approach(light.material,'opacity',on?.57:0,ease),approach(wallLight.material,'opacity',on?.42:0,ease)].some(Boolean);
  });
  furnitureReset.push(()=>{on=true});
  const desk=groups.desk;
  block(desk,1.276,1.116,-1.902,1.449,.005,.722,0x225256,.002);
  for(const x of [.28,2.421])for(const y of [.177,.922])
    block(desk,x,y,-1.568,.187,.055,.189,brass,.012);
  for(let i=0;i<4;i++)block(desk,1.73,.405+i*.071,-2.24,.606,.066,.363,[0x244249,0xc88048,0xb18a5e,0x733727][i],.012).rotation.y=.06*i;
  spool(desk,2.24,1.309,-1.69,.062,.015,0x502714);
  shadowAt(desk,2.25,1.119,-1.69,.364,.318);
  const deskGlow=aura(groups.north,[.424,1.68,-2.574],2.65,2.64,0xfb8e27,.46);
  const lampGlow=aura(groups.lamp,[.48,1.588,-1.847],.619,.52,0xffb538,.44);
  const windowGlow=aura(groups.north,[-1.758,2.034,-2.568],2.8,2.28,0x9acfff,.42);
  furnishings.push(ease=>[
    approach(deskGlow.material,'opacity',game.lampOff?0:.46,ease),
    approach(lampGlow.material,'opacity',game.lampOff?0:.39,ease),
    approach(windowGlow.material,'opacity',game.curtainsClosed?0:.42,ease)
  ].some(Boolean));
  wovenCarpet(groups.floor,.293,.061,.192,2.996,2.143,['#963928','#203e46','#ecc280','#b46d3b']);
  shadowAt(groups.floor,.96,.067,.16,1.42,1.118,.74);
  shadowAt(groups.north,1.352,.027,-1.955,3.452,1.655);
  shadowAt(groups.west,-2.711,.027,-.245,1.652,4.421);
  shadowAt(groups.south,-1.795,.028,1.946,2.336,1.493);
  shadowAt(groups.south,.756,.029,2.15,3.921,1.418);
}

function workshopDetails(){
  const {dark,oak,brass,ivory,patina}=timber;
  const ring=furnishingStation('lifeRing','Спасательный круг','south',[-1.789,2.104,2.511],Math.PI,[.72,.72],1,()=>{
    turns++;playEffect('cloth');needsShadow=true;
  });
  let turns=0;
  const buoy=partGroup(ring,0,0,.112);
  detailMesh(buoy,new THREE.TorusGeometry(.421,.104,12,48),finishColor(0xe44c23),[0,0,0]);
  for(let i=0;i<4;i++){
    const band=detailMesh(buoy,new THREE.TorusGeometry(.421,.108,10,9,.416),ivory,[0,0,0]);
    band.rotation.z=i*Math.PI/2+.577;
  }
  detailMesh(buoy,new THREE.TorusGeometry(.576,.017,7,48),brass,[0,0,0]);
  furnishings.push(ease=>approach(buoy.rotation,'z',turns*.91,ease*.42));
  furnitureReset.push(()=>{turns=0});

  const tea=furnishingStation('tea','Стакан чая',null,[-.617,.072,.584],0,[.61,.64],4,()=>{
    served=!served;playEffect('tap-a');needsShadow=true;
  });
  let served=false;
  shadowAt(tea,0,0,0,1.31,1.115);
  for(let i=0;i<3;i++){
    const axis=partGroup(tea,0,0,0,tau*i/3);
    spool(axis,0,.294,.247,.038,.594,dark,.061).rotation.x=-.169;
    spool(axis,0,.056,.285,.044,.069,brass);
  }
  spool(tea,0,.598,0,.467,.083,oak,.485);
  spool(tea,0,.624,0,.491,.017,brass);
  spool(tea,0,.642,0,.434,.009,patina);
  const tray=partGroup(tea,0,.646,0);
  for(const [x,z,r] of [[.171,.073,.128],[-.163,.101,.092]]){
    spool(tray,x,.012,z,r+.029,.023,ivory);
    spool(tray,x,.102,z,r*.612,.164,0xc17a45,r*.801);
    spool(tray,x,.185,z,r*.836,.021,ivory);
    spool(tray,x,.198,z,r*.736,.009,dark);
    detailMesh(tray,new THREE.TorusGeometry(.048,.014,7,20),ivory,[x+r*.795,.119,z]);
  }
  block(tray,0,.036,-.185,.318,.053,.213,0xac5834,.013).rotation.y=-.19;
  block(tray,0,.071,-.185,.316,.025,.201,0xf5c992,.009).rotation.y=-.19;
  furnishings.push(ease=>approach(tray.rotation,'y',served?1.927:0,ease*.71));
  furnitureReset.push(()=>{served=false});
  for(const id of ['case','cabinet','locker','desk','signalNote','projector','relay','exit','radio','lamp'])
    (inspectionForeground[id]??=[]).push('tea');

  const rack=partGroup(groups.east,2.961,0,-2.059,-Math.PI/2);
  block(rack,0,2.126,0,.918,.185,.126,oak,.031);
  for(const i of [-1,0,1])spool(rack,i*.31,2.126,.133,.048,.155,brass).rotation.x=Math.PI/2;
  for(let i=0;i<2;i++){
    const scarf=partGroup(rack,.181+i*.143,1.567,.134);
    block(scarf,0,0,0,.125,1.077-i*.157,.087,0xa84b2a,.042);
    for(let n=0;n<3;n++)block(scarf,0,-.466+n*.053+i*.077,.044,.118,.023,.009,ivory);
    scarf.rotation.z=i?.066:-.037;
  }
  spool(rack,-.291,2.083,.116,.215,.082,0xc48843).rotation.x=Math.PI/2;
  spool(rack,-.291,2.083,.192,.149,.153,0xac6a39,.136).rotation.x=Math.PI/2;
  for(const s of [-1,1]){
    block(rack,.217*s,.267,.115,.294,.441,.251,patina,.034);
    block(rack,.217*s,.131,.207,.316,.232,.463,patina,.063);
    block(rack,.217*s,.064,.207,.32,.07,.49,dark,.013);
    block(rack,.217*s,.483,.121,.309,.053,.263,0xd78f32,.013);
  }

  // Letter tray and nautical logbooks on the lower return shelf.
  for(let i=0;i<3;i++)block(groups.west,-2.765,.581+i*.094,-1.784,.373,.087,.518,
    [0x96432c,0x243b53,0xdaa354][i],.01).rotation.y=-.071*i;
  const jar=partGroup(groups.west,-2.798,.536,-2.235);
  spool(jar,0,.153,0,.133,.307,patina,.143);
  spool(jar,0,.312,0,.149,.056,brass);
  const dowel=partGroup(groups.north,1.271,2.805,-2.513);
  piping(dowel,[[-.871,0,0],[-.753,-.11,0],[-.011,-.107,0],[.697,-.008,0]],.009,brass);
  for(const [i,x] of [.045,.257,.47].entries()){
    const tag=block(dowel,x,-.168+.04*i,0,.149,.168,.013,i===1?patina:ivory);
    tag.rotation.z=.074*i-.12;
    block(tag,0,.082,.017,.041,.067,.042,dark);
  }
}

function cupboardBelowSafe(){
  const {oak,dark,patina,brass}=timber;
  const unit=furnishingStation('cupboard','Тумба под сейфом','west',[-2.779,.52,-.46],Math.PI/2,[1.156,.681],1.22);
  interiorGestures.add('cupboard');
  stations.cupboard[4]=['cabinet'];
  stations.cabinet[4]=['cupboard'];
  inspectionForeground.cupboard=['armchair','cat','locker','books','tea','projector','projectorDisk','projectorLens'];
  block(unit,0,0,-.262,1.628,.937,.054,dark);
  for(const y of [-.434,-.01,.439])block(unit,0,y,0,1.66,.081,.529,oak);
  for(const [index,s] of [-1,1].entries()){
    block(unit,s*.793,0,0,.076,.912,.543,dark,.012);
    const pivot=partGroup(unit,s*.77,0,.277);
    const door=partGroup(pivot,-s*.371,0,0);
    block(door,0,0,0,.739,.807,.063,patina,.022);
    block(door,0,0,.038,.61,.702,.019,0x396762,.008);
    spool(door,-s*.279,.076,.09,.047,.061,brass).rotation.x=Math.PI/2;
    let open=false;
    const set=value=>{open=value;playEffect('door');needsShadow=true};
    const handle=bindControl(pivot,'cupboard',()=>t('Дверца {0}',index+1),()=>set(!open));
    handle.slide=dx=>set(s*dx>0);
    furnishings.push(ease=>approach(pivot.rotation,'y',open?s*1.77:0,ease));
    furnitureReset.push(()=>{open=false});
    for(let i=0;i<3;i++)block(unit,s*.37,-.35+i*.091,0,.551,.076,.341,[0xad6736,0xecc78d,0x30516b][i],.01).rotation.y=(i-1)*.123;
  }
  for(const x of [-.594,-.305,.114,.464]){
    spool(unit,x,.171,0,.113,.276,0x32525a);
    spool(unit,x,.312,0,.115,.036,brass);
    block(unit,x,.188,.107,.115,.077,.017,0xefd199);
  }
}
function signalDrawers(){
  const {oak,dark,patina,brass}=timber;
  const bank=furnishingStation('dresser','Комод','south',[.762,.498,2.204],Math.PI,[1.692,.809],8.3);
  stations.dresser[4]=['screen','sailboat','stormLamp'];
  inspectionForeground.dresser=['tea','projector','projectorDisk','projectorLens','cat'];
  interiorGestures.add('dresser');
  block(bank,0,0,-.307,2.946,.806,.055,dark);
  block(bank,0,-.39,0,2.94,.101,.686,dark);
  for(const x of [-1.437,-.475,.475,1.437])block(bank,x,-.011,0,.048,.748,.685,dark);
  let current=-1;
  for(let i=0;i<6;i++){
    const drawer=partGroup(bank,(i%3-1)*.949,i<3?.163:-.206,0);
    block(drawer,0,0,.361,.897,.31,.053,patina,.017);
    block(drawer,0,0,.404,.22,.036,.049,brass,.009);
    block(drawer,0,-.122,.052,.879,.052,.572,oak);
    for(const s of [-1,1])block(drawer,s*.416,0,.052,.048,.249,.556,oak);
    block(drawer,0,-.066,.093,.541,.067,.351,i%2?0xead6ac:0x81442e,.008).rotation.y=i*.023;
    for(let j=0;j<3;j++)block(drawer,-.058,-.024,j*.049+.08,.319-j*.04,.008,.009,0x4c4236);
    const move=value=>{current=value;playEffect('drawer');needsShadow=true};
    const control=bindControl(drawer,'dresser',()=>t('Выдвинуть ящик {0}',i+1),()=>move(current===i?-1:i));
    control.slide=(dx,dy)=>move(dy>0?i:-1);
    furnishings.push(ease=>approach(drawer.position,'z',current===i?.453:0,ease));
  }
  furnitureReset.push(()=>{current=-1});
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
  if(id==='radio' && soundOn && !game.radioOn) toggleBroadcast();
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
      drag?.sliding?.preview?.(null);
      drag = null;
      canvas.classList.remove('dragging');
    }
    if (pinch) return;
  }
  if (drag) return;
  const sliding = inspected && interiorGestures.has(inspected) ? pickFrom(event.clientX,event.clientY) : null;
  drag = {sliding,id:event.pointerId,x:event.clientX,y:event.clientY,angle:targetAngle,moved:false,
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
  if (!drag.moved || drag.station !== inspected || windowIsOpen()) return;
  if (drag.sliding?.preview) {
    drag.sliding.preview(dx,dy);
    return;
  }
  if (inspected && !canRotateInspection(inspected)) return;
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
  drag.sliding?.preview?.(null);
  if (drag.moved && drag.sliding?.slide && drag.station===inspected && !canceled) {
    drag.sliding.slide(event.clientX-drag.x,event.clientY-drag.y);
  } else if (drag.moved && !inspected && !drag.station) {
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
