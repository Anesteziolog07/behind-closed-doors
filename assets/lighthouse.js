const MODEL = "";
const MODEL_URL = "assets/room.glb";
const COAST = "assets/coast.jpg";
const SOUND_FILES = {"tap-a": "assets/sounds/tap-a.wav", "tap-b": "assets/sounds/tap-b.wav", "switch": "assets/sounds/switch.wav", "drawer": "assets/sounds/drawer.wav", "door": "assets/sounds/door.wav", "radio": "assets/sounds/radio.wav", "bell": "assets/sounds/bell.wav"};
'use strict';

const byId = id => document.getElementById(id);
const canvas = byId('scene');
const stage = byId('stage');
const panel = byId('inspect');
const body = byId('panelBody');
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
  const label = soundOn ? 'Выключить звук' : 'Включить звук';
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
const inventory = {
  disk: ['Медный диск','projector','diskIn'],
  lens: ['Линза','projector','lensIn'],
  key: ['Ключ','exit','won'],
};
const inspectionSizes = {
  desk:[1.35,.55], chart:[1.10,.54], porthole:[1.02,.74],
  cabinet:[.98,.70], projector:[.72,.59], screen:[1.19,.66],
  case:[1.03,.51], exit:[.93,1.13], lamp:[.60,.53], radio:[.58,.36], bell:[.49,.34],
};
const stations = {
  desk: ['Верстак', [1.34,.79,-1.30], 'north', ['desk','drawer','disk'], 0],
  chart: ['Карта бакенов', [.94,2.13,-2.47], 'north', ['chart'], 0],
  porthole: ['Иллюминатор', [-1.75,2.12,-2.39], 'north', ['porthole'], 0],
  cabinet: ['Шкаф смотрителя', [-2.45,1.81,-.46], 'west', ['cabinet','cabinetBack','lens'], 0],
  projector: ['Сигнальный фонарь', [.96,1.27,.50], null, ['projector','projectorLens','projectorDisk'], 3],
  screen: ['Экран', [.82,2.10,2.40], 'south', ['screen'], 3],
  case: ['Морской сундук', [-1.79,.66,1.64], 'south', ['case','caseLid','key'], 3],
  exit: ['Выход', [2.73,1.28,-.23], 'east', ['exit','exitFrame'], 1],
  lamp: ['Настольная лампа', [.42,1.58,-2.03], 'north', ['lamp'], 0],
  radio: ['Рация', [2.56,2.22,2.08], 'east', ['radio','radioDial'], 1],
  bell: ['Звонок', [-2.76,1.23,1.37], 'west', ['bell','bellPlunger'], 0],
};
const newGame = () => ({
  drawer:false, diskFound:false, cabinet:false, lensFound:false, diskIn:false, lensIn:false,
  lit:false, lampOff:false, curtainsClosed:false, radioOn:false, chest:false, keyFound:false, won:false, digits:[0,0,0], marks:[0,0,0], view:0,
});
function resolvePuzzles() {
  let changed = false;
  if (!game.cabinet && cabinetCode.every((n,i) => game.digits[i] === n)) {
    game.cabinet = true;
    changed = true;
  }
  if (!game.chest && signal.every((n,i) => game.marks[i] === n)) {
    game.chest = true;
    changed = true;
  }
  return changed;
}
function drawLock(isDigits) {
  const lock = document.createElement('div');
  lock.className = 'lock';
  lock.setAttribute('aria-label', isDigits ? 'Три цифры кода' : 'Три символа замка');
  const values = isDigits ? game.digits : game.marks;
  values.forEach((value, i) => {
    if (isDigits) {
      const dial = document.createElement('div');
      dial.className = 'dial';
      const out = document.createElement('output');
      out.setAttribute('aria-label', 'Цифра ' + (i+1));
      out.textContent = value;
      const step = (delta, char, label) => {
        const button = action(char, () => {
          out.textContent = values[i] = (values[i] + delta + 10) % 10;
          puzzleChanged(paintDigits);
        });
        button.className = '';
        button.setAttribute('aria-label', label + ' ' + (i+1));
        return button;
      };
      dial.append(step(1, '▴', 'Увеличить цифру'), out, step(-1, '▾', 'Уменьшить цифру'));
      lock.append(dial);
    } else {
      const button = action(symbols[value], () => {
        values[i] = (values[i]+1) % symbols.length;
        button.textContent = symbols[values[i]];
        button.setAttribute('aria-label', 'Символ ' + (i+1) + ': ' + button.textContent);
        puzzleChanged(paintDigits);
      });
      button.className = 'symbol';
      button.setAttribute('aria-label', 'Символ ' + (i+1) + ': ' + symbols[value]);
      lock.append(button);
    }
  });
  body.append(lock);
}

function renderPanel() {
  byId('panelTitle').textContent = stations[inspected][0];
  body.replaceChildren();
  switch (inspected) {
    case 'desk':
      if (!game.drawer) {
        addActions(soundAction('Выдвинуть ящик', () => { game.drawer = true; update(); },'drawer'));
      } else if (!game.diskFound) {
        addActions(action('Взять медный диск', () => take('disk')));
      } else {
        paragraph('«Свет проходит через линзу. Диск задаёт рисунок».');
      }
      break;
    case 'chart': {
      const map = new Image();
      map.className = 'chart-image';
      map.src = chartImage;
      map.alt = 'Карта бухты. От берега в открытое море стоят бакены № 4, № 6 и № 2.';
      body.append(map);
      break;
    }
    case 'porthole':
      addActions(action(game.curtainsClosed ? 'Раздвинуть шторки' : 'Задвинуть шторки', () => {
        game.curtainsClosed = !game.curtainsClosed;
        update();
      }));
      break;
    case 'cabinet':
      if (!game.cabinet) {
        paragraph('«От дальнего бакена к берегу».');
        drawLock(true);
      } else if (!game.lensFound) {
        addActions(action('Взять линзу', () => take('lens')));
      } else {
        paragraph('Пусто');
      }
      break;
    case 'projector': {
      if (game.lit) {
        addActions(action('Осмотреть экран', () => inspect('screen'), true));
      } else if (game.diskIn && game.lensIn) {
        addActions(action('Включить фонарь', () => { game.lit = true; update(); }));
      } else {
        const options = [];
        if (held('disk')) options.push(action('Вставить диск', () => put('disk')));
        if (held('lens')) options.push(action('Вставить линзу', () => put('lens')));
        if (options.length) addActions(...options);
        else paragraph('Пустое гнездо');
      }
      break;
    }
    case 'screen':
      if (!game.lit) {
        paragraph('Без сигнала');
        break;
      }
      body.insertAdjacentHTML('beforeend', '<div class="signal" aria-label="Волна, круг, ромб">' + signal.map(i => '<span>' + symbols[i] + '</span>').join('') + '</div>');
      break;
    case 'case':
      if (!game.chest) drawLock(false);
      else if (!game.keyFound) addActions(action('Взять ключ', () => take('key')));
      else paragraph('Пусто');
      break;
    case 'exit':
      if (held('key')) addActions(action('Отпереть дверь', () => put('key')));
      else if (game.won) addActions(action('Посмотреть финал', showVictory, true));
      else paragraph('Заперто');
      break;
    case 'lamp':
      addActions(soundAction(game.lampOff ? 'Включить' : 'Выключить', () => {
        game.lampOff = !game.lampOff;
        update();
      },'switch'));
      break;
    case 'radio':
      if (game.radioOn) paragraph('Без сигнала');
      addActions(soundAction(game.radioOn ? 'Выключить' : 'Включить', () => {
        game.radioOn = !game.radioOn;
        update();
      },game.radioOn ? 'switch' : 'radio'));
      break;
    case 'bell':
      addActions(soundAction('Позвонить', () => {
        bellPressedUntil = performance.now()+125;
        needsShadow = true;
      },'bell'));
      break;
  }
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
    [!game.diskFound, 'Осмотри верстак. Что может быть под столешницей?', 'Выдвинь ящик верстака и забери медный диск.'],
    [!game.cabinet, 'Под замком шкафа есть табличка. Где в комнате можно узнать номера бакенов?', 'Посмотри на карту у окна и набери номера бакенов от дальнего к ближнему.'],
    [!game.lensFound, 'В открытом шкафу что-то лежит.', 'Возьми линзу с полки шкафа.'],
    [!game.lit, 'Рядом с ковром стоит фонарь с двумя пустыми гнёздами.', 'Установи диск и линзу в сигнальный фонарь, затем включи его.'],
    [!game.chest, 'Посмотри, куда направлен луч. Где в комнате есть такой замок?', 'Перенеси знаки с экрана на колёсики морского сундука слева направо.'],
    [!game.keyFound, 'Что осталось внутри открытого сундука?', 'Забери ключ со дна сундука.'],
    [!game.won, 'У тебя есть ключ. Поверни комнату и найди дверь.', 'Выбери ключ в инвентаре и нажми на дверь.'],
  ];
}
const rotatedSurfaces = {
  north:['north','desk','drawer','disk','lamp','porthole','chart'],
  south:['south','screen','case','caseLid','key'],
  west:['west','cabinet','cabinetBack','lens','bell','bellPlunger'],
  east:['east','exitFrame','exit','shelf','radio','radioDial'],
};
const lighting = {exposure:1.20, sky:0xd0ece7, ground:0x665043, sun:0xffdeb1, fill:0x8cc5d0};
let cabinetNumbers = [];
let caseNumbers = [];
let chartImage;
let sign;
let glow;
let beam;
let outside;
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
  chartImage = chartArt.texture.image.toDataURL();
  plaque('chart',[.94,2.14,-2.493],1.66,.81,0,chartArt.texture);
  cabinetNumbers = [.10,.46,.82].map(y => {
    const image = numberTexture();
    plaque('cabinet',[-2.452,1.83,-y],.131,.127,Math.PI/2,image.texture);
    return image;
  });
  caseNumbers = [-2.09,-1.79,-1.49].map(x => {
    const image = numberTexture();
    plaque('case',[x,.48,1.383],.145,.145,Math.PI,image.texture);
    return image;
  });
  const exitPlate = canvasTexture(224,96,(ctx,w,h) => printLine(ctx,'ВЫХОД',w/2,h/2,49,'#eed49d'));
  plaque('exit',[2.846,1.91,-.72],.42,.18,-Math.PI/2,exitPlate.texture);
  const projectorPlate = canvasTexture(224,85,(ctx,w,h) => printLine(ctx,'СИГНАЛ',w/2,h/2,38,'#283836'));
  plaque('projector',[.96,.93,.437],.30,.09,Math.PI,projectorPlate.texture);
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
      outside = new THREE.Mesh(new THREE.PlaneGeometry(1.60,2.55),new THREE.MeshBasicMaterial({map:t}));
      outside.position.set(3.303,1.33,-.72);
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
function updateRoom() {
  paintDigits();
  lampBulb.material.color.set(game.lampOff ? 0x887866 : 0xffe2a6);
  radioIndicator.material.color.set(game.radioOn ? 0xf59e63 : 0x4b3930);
  if (sign) sign.visible = game.lit;
  if (beam) beam.visible = game.lit && wallVisible('south',angle);
  if (glow) glow.intensity = game.lit ? 1.7 : 0;
  if (outside) outside.visible = game.won;
  needsShadow = true;
}
function updateModels(ease) {
  const dark = game.lampOff;
  lampLight.intensity = groups.lamp.visible && !dark ? 2.2 : 0;
  const closed = game.curtainsClosed;
  const curtainWidth = closed ? .81 : .17;
  const pressed = performance.now()<bellPressedUntil;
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
    approach(lidPivot.rotation,'x',game.chest ? 1.12 : 0,ease),
    approach(cabinetPivot.rotation,'y',game.cabinet ? 1.23 : 0,ease),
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
  prepareWindow();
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

const roomId = document.body.dataset.room;
const stageRoom = Campaign.rooms.find(room => room.id === roomId);
const storageKey = stageRoom.saveKey;
const roomReturn = byId('roomMenu');
const progress = Campaign.snapshot();
const replay = new URLSearchParams(location.search).get('replay') === '1' && progress.completed.has(roomId);
const levelAllowed = location.protocol === 'file:' || Campaign.unlocked(stageRoom,progress);
let game = newGame();
if (!replay && progress.levels[roomId]) game = {...game,...progress.levels[roomId]};
const save = () => {
  try { localStorage.setItem(storageKey, JSON.stringify(game)); } catch {}
};
let selected = '';
let inspected = '';
let visitStarted = Object.keys(newGame()).some(k => typeof game[k] === 'boolean' && game[k]);
let lastHint = '';
let hintLevel = 0;

function held(item) {
  return game[item + 'Found'] && !game[inventory[item][2]];
}
function canUse(item,here) {
  return Boolean(item && held(item) && inventory[item][1] === here);
}
function put(item) {
  if (!canUse(item,inspected)) return;
  const outcome = inventory[item][2];
  game[outcome] = true;
  selected = '';
  update();
  if (outcome === 'won') {
    Campaign.storeVisit(roomId,true);
    playEffect('door');
    closeInspect();
    setTimeout(showVictory,reducedMotion ? 0 : 700);
  }
}
function selectStation(id) {
  inspect(id);
  if (canUse(selected,id)) put(selected);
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
  button.textContent = label;
  button.onclick = run;
  return button;
}
function soundAction(label,run,effect) {
  const button = action(label,run);
  button.dataset.effect = effect;
  return button;
}
function addActions(...buttons) {
  const row = document.createElement('div');
  row.className = 'actions';
  row.append(...buttons);
  body.append(row);
}
function paragraph(text) {
  const p = document.createElement('p');
  p.textContent = text;
  body.append(p);
}
function renderInventory() {
  const row = byId('items');
  const focusedItem = document.activeElement?.dataset.item;
  const owned = Object.keys(inventory).filter(held);
  const buttons = owned.map(item => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'item' + (selected === item ? ' selected' : '');
    button.dataset.item = item;
    button.setAttribute('aria-pressed', String(selected === item));
    const shape = document.createElement('i');
    shape.className = 'item-icon ' + item;
    shape.setAttribute('aria-hidden','true');
    const title = document.createElement('span');
    title.textContent = inventory[item][0];
    button.append(shape,title);
    button.onclick = () => {
      if (canUse(item,inspected)) {
        put(item);
        return;
      }
      selected = selected === item ? '' : item;
      if (selected && inspected) closeInspect();
      renderInventory();
    };
    return button;
  });
  row.replaceChildren(...buttons);
  byId('emptyInventory').hidden = owned.length !== 0;
  byId('inventoryHelp').textContent = selected ? 'Укажи место в комнате' : '';
  if (focusedItem) buttons.find(button => button.dataset.item === focusedItem)?.focus({preventScroll:true});
}
function update() {
  resolvePuzzles();
  save();
  renderInventory();
  if (inspected) {
    const hadFocus = body.contains(document.activeElement);
    renderPanel();
    if (hadFocus) (body.querySelector('button:enabled') || panel).focus({preventScroll:true});
  }
  if (room) updateRoom();
}
function take(item) {
  game[item + 'Found'] = true;
  update();
}
function inspect(id) {
  if (!room) return;
  const wall = stations[id][2];
  if (wall && !wallVisible(wall, targetAngle)) {
    const difference = stations[id][4] - game.view;
    turn(((difference + 6) % 4) - 2, false);
  }
  inspected = id;
  needsShadow = true;
  visitStarted = true;
  panel.hidden = false;
  stage.classList.add('inspecting');
  byId('intro').hidden = true;
  renderPanel();
  panel.focus({preventScroll:true});
}
function closeInspect(restoreFocus = false) {
  const previous = inspected;
  inspected = '';
  needsShadow = true;
  panel.hidden = true;
  stage.classList.remove('inspecting');
  if (restoreFocus && keyboardTargets[previous]) {
    keyboardTargets[previous].hidden = false;
    keyboardTargets[previous].focus({preventScroll:true});
  }
}
byId('close').onclick = () => closeInspect(true);

function showModal(title, description, buttons, photo = false) {
  const heading = document.createElement('h2');
  heading.id = 'modalTitle';
  heading.textContent = title;
  const p = document.createElement('p');
  p.textContent = description;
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
}
function reset() {
  if (modal.open) modal.close();
  game = newGame();
  selected = '';
  visitStarted = false;
  lastHint = '';
  hintLevel = 0;
  byId('intro').hidden = false;
  closeInspect();
  targetAngle = angle = windowState.angle = firstAngle;
  byId('angleLabel').textContent = views[0];
  update();
}
byId('restart').onclick = () => showModal('Начать заново?', 'Все найденные предметы и открытые замки будут сброшены.', [
  action('Продолжить игру', () => modal.close(), true),
  action('Начать заново', reset),
]);
const openRooms = () => window.location.assign(roomReturn.href);
function nextRoomAction() {
  const next = Campaign.rooms[Campaign.rooms.indexOf(stageRoom)+1];
  return next ? [action('Следующая комната',() => {
    if (Campaign.unlocked(next,Campaign.snapshot())) location.assign(next.href);
  })] : [];
}
byId('hint').onclick = () => {
  const hints = getHints();
  const next = hints.find(([needed]) => needed);
  if (!next) return showVictory();
  if (lastHint !== next[1]) hintLevel = 0;
  lastHint = next[1];
  const buttons = [action('Вернуться в комнату', () => modal.close(), true)];
  if (!hintLevel) buttons.push(action('Подсказать точнее', () => { hintLevel = 1; byId('hint').click(); }));
  showModal('Подсказка', next[hintLevel + 1], buttons);
};


const firstAngle = Math.PI/4;
const quarterTurn = Math.PI/2;
let angle = firstAngle - game.view * quarterTurn;
let targetAngle = angle;
let room;
let renderer;
let drag;
let needsShadow = true;
let aspect = 1;
let halfHeight = 4.6;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-4,4,4,-4,.1,120);
const orthoAim = new THREE.Vector3(0,1.10,0);
const orbit = new THREE.Vector3();
const point = new THREE.Vector3();
const ray = new THREE.Raycaster();
const cursor = new THREE.Vector2();
const groups = {};
const keyboardTargets = {};
const rotationNormals = {north:[0,-1],south:[0,1],west:[-1,0],east:[1,0]};
const focusPositions = Object.fromEntries(Object.entries(stations).map(([id, info]) => [id, new THREE.Vector3(...info[1])]));
const isNear = (a,b) => Math.abs(a-b) < .001;

function wallVisible(wall, viewAngle) {
  const [x,z] = rotationNormals[wall];
  return Math.sin(viewAngle)*x + Math.cos(viewAngle)*z < .11;
}
function turn(step, close = true) {
  if (close) closeInspect();
  targetAngle -= step*quarterTurn;
  game.view = ((game.view+step)%4+4)%4;
  byId('angleLabel').textContent = views[game.view];
  save();
}
byId('angleLabel').textContent = views[game.view];
byId('left').onclick = () => turn(-1);
byId('right').onclick = () => turn(1);
document.addEventListener('keydown', event => {
  if (modal.open) return;
  if (event.key === 'Escape' && inspected) closeInspect(true);
  if (event.key === 'ArrowLeft') turn(-1);
  if (event.key === 'ArrowRight') turn(1);
});
canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0 || drag || !room) return;
  drag = {id:event.pointerId, x:event.clientX, angle:targetAngle, moved:false};
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  if (Math.abs(dx) > 6 && !drag.moved) {
    drag.moved = true;
    closeInspect();
    canvas.classList.add('dragging');
  }
  if (drag.moved) targetAngle = drag.angle + dx*.010;
});
function stopDrag(event, canceled) {
  if (drag?.id !== event.pointerId) return;
  if (drag.moved) {
    const dx = event.clientX - drag.x;
    let step = Math.round((drag.angle-targetAngle)/quarterTurn);
    if (!canceled && !step && Math.abs(dx) > 32) step = -Math.sign(dx);
    targetAngle = drag.angle;
    turn(canceled ? 0 : step);
  } else if (!canceled) hitTest(event);
  drag = null;
  canvas.classList.remove('dragging');
}
canvas.addEventListener('pointerup', event => stopDrag(event,false));
canvas.addEventListener('pointercancel', event => stopDrag(event,true));
function hitTest(event) {
  if (event.isTrusted) playEffect('tap');
  if (inspected) {
    closeInspect();
    return;
  }
  const rect = canvas.getBoundingClientRect();
  cursor.set((event.clientX-rect.left)/rect.width*2-1, -(event.clientY-rect.top)/rect.height*2+1);
  ray.setFromCamera(cursor, camera);
  const meshes = [];
  room.traverseVisible(object => { if (object.isMesh && !object.userData.ignoreHit) meshes.push(object); });
  const [hit] = ray.intersectObjects(meshes,false);
  for (let object = hit?.object; object && object !== room; object = object.parent) {
    if (object.userData.station) {
      selectStation(object.userData.station);
      return;
    }
  }
}

function makeKeyboardTargets() {
  for (const [id, info] of Object.entries(stations)) {
    const button = document.createElement('button');
    button.className = 'keyboard-target';
    button.type = 'button';
    button.textContent = 'Осмотреть · ' + info[0];
    button.onclick = () => selectStation(id);
    byId('keyboardTargets').append(button);
    keyboardTargets[id] = button;
  }
}
function positionKeyboardTargets() {
  for (const [id, info] of Object.entries(stations)) {
    const button = keyboardTargets[id];
    button.hidden = Boolean(inspected || (info[2] && !wallVisible(info[2], angle)));
    if (button.hidden) continue;
    point.copy(focusPositions[id]).project(camera);
    button.style.left = (point.x*.5+.5)*100+'%';
    button.style.top = (-point.y*.5+.5)*100+'%';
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
function printLine(ctx, chars, x, y, size, ink) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 ' + size + 'px Georgia';
  ctx.fillStyle = ink;
  ctx.fillText(chars,x,y);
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
const cameraSide = new THREE.Vector3();
const cameraUp = new THREE.Vector3();
function animate(time = performance.now()) {
  requestAnimationFrame(animate);
  if (!room) return;
  const dt = Math.min(140,time - previousTime);
  previousTime = time;
  const ease = firstFrame || reducedMotion ? 1 : 1 - Math.exp(-dt / 105);
  const angleMoved = approach(windowState,'angle',targetAngle,drag?.moved ? Math.max(.36,ease) : ease);
  angle = windowState.angle;
  for (const [wall, names] of Object.entries(rotatedSurfaces)) {
    const show = wallVisible(wall,angle);
    if (groups[wall].visible !== show) needsShadow = true;
    for (const name of names) groups[name].visible = show;
  }
  updateModels(ease);
  const mobile = stage.clientWidth <= 760;
  focusTarget.set(0,mobile ? 1.12 : 1.32,0);
  cameraSide.set(Math.cos(angle),0,-Math.sin(angle));
  const radius = 11.5;
  orbit.set(Math.sin(angle)*radius,8.5,Math.cos(angle)*radius);
  let zoom = Math.max(4.06,4.95/aspect);
  if (inspected) {
    focusTarget.copy(focusPositions[inspected]);
    if (mobile) {
      const [radiusX,radiusY] = inspectionSizes[inspected] ?? [1.12,.64];
      const available = THREE.MathUtils.clamp(panel.offsetTop - 8,sceneHeight*.23,sceneHeight);
      const center = available*.51;
      zoom = Math.max(radiusX/aspect,radiusY*sceneHeight/available);
      cameraUp.crossVectors(orbit,cameraSide).normalize();
      focusTarget.addScaledVector(cameraUp,(2*center/sceneHeight - 1)*zoom);
    } else {
      focusTarget.addScaledVector(cameraSide,Math.min(1.05,aspect*.63));
      zoom = 1.98;
    }
  }
  const focusMoved = orthoAim.distanceToSquared(focusTarget) > .000001;
  const zoomMoved = !isNear(halfHeight,zoom);
  if (!angleMoved && !focusMoved && !zoomMoved && !needsShadow) return;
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
const windowState = {angle};
async function setup() {
  if (!levelAllowed) {
    location.replace(roomReturn.href);
    return;
  }
  try {
    renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
  } catch {
    byId('loading').textContent = 'Браузер не запустил 3D. Открой файл в Chrome с включённым аппаратным ускорением.';
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = lighting.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const ambient = new THREE.HemisphereLight(lighting.sky,lighting.ground,1.32);
  scene.add(ambient);
  const keyLight = new THREE.DirectionalLight(lighting.sun,1.76);
  keyLight.position.set(0,7,-3);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024,1024);
  keyLight.shadow.camera.left = keyLight.shadow.camera.bottom = -6;
  keyLight.shadow.camera.right = keyLight.shadow.camera.top = 6;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.normalBias = .025;
  keyLight.shadow.bias = -.0003;
  scene.add(keyLight);
  const fill = new THREE.DirectionalLight(lighting.fill,.84);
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
    if (MODEL_URL) {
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
    const loader = new THREE.GLTFLoader();
    const data = await new Promise((resolve,reject) => loader.parse(model,'',resolve,reject));
    room = data.scene;
    scene.add(room);
    for (const child of room.children) groups[child.name] = child;
    for (const [id, info] of Object.entries(stations)) {
      for (const name of info[3]) groups[name].userData.station = id;
    }
    room.traverse(object => {
      if (object.isMesh) object.castShadow = object.receiveShadow = !object.name.includes('_grain');
    });
    prepareModels();
    makeKeyboardTargets();
    Campaign.storeVisit(roomId);
    update();
    if (replay) {
      try { history.replaceState(null,'',location.pathname+location.hash); } catch {}
    }
    byId('loading').hidden = true;
    byId('intro').hidden = visitStarted;
    animate();
  } catch (error) {
    console.error(error);
    const message = MODEL_URL ? 'Комната не загрузилась. Проверь подключение и обнови страницу.' :
      'Комната не загрузилась. Проверь, что файл скопирован целиком.';
    byId('loading').textContent = message;
  }
}
renderInventory();
setup();
