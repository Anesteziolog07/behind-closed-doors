const MODEL = "";
const MODEL_URL = "assets/greenhouse.glb";
const COAST = "";
const SOUND_FILES = {"tap-a": "assets/sounds/tap-a.wav", "tap-b": "assets/sounds/tap-b.wav", "switch": "assets/sounds/switch.wav", "drawer": "assets/sounds/drawer.wav", "door": "assets/sounds/door.wav", "radio": "assets/sounds/radio.wav", "bell": "assets/sounds/bell.wav"};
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

const inventory = {
  elbow: ['Медное колено','pump','elbowIn'],
  key: ['Ключ','exit','won'],
};
const inspectionSizes = {
  bench:[.91,.54], journal:[.39,.32], pump:[1.08,.88], tank:[.57,.79], exit:[.83,1.23],
};
const inspectionAngles = {journal:.09,pump:Math.PI/2};
const inspectionElevations = {bench:12,journal:23,pump:0,tank:8.7,exit:4.7};
const journalLines = ['Ключ на поплавке.','Пусти воду через щит —','он поднимется к краю бака.'];
const inspectionClues = {journal:() => journalLines.join(' ')};
const stations = {
  bench:['Стол для рассады',[1.34,.87,-1.16],'north',['bench','drawer','tray','elbow']],
  journal:['Журнал садовника',[1.51,1.12,-2.02],'north',['journal']],
  pump:['Щит полива',[-2.65,1.78,-.70],'west',['pump']],
  tank:['Поплавковый бак',[.81,1.07,2.12],'south',['tank','float','key']],
  exit:['Выход',[2.84,1.4,-.54],'east',['exitFrame','exit']],
};
const rotatedSurfaces = {
  north:['north','bench','journal','drawer','tray','elbow'],
  west:['west','pump'],
  south:['south','tank','float','key'],
  east:['east','exitFrame','exit'],
};
const lighting = {exposure:1.15, sky:0xdbf0ea, ground:0x796652, sun:0xffe9c4, fill:0xa8d3dd};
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
const newGame = () => ({
  drawer:false, trayMoved:false, elbowFound:false, elbowIn:false, waterOn:false,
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
  if (game.waterOn || !routeShape()) return false;
  game.waterOn = true;
  return true;
}
function getHints() {
  return [
    [!game.elbowFound,'Осмотри стол для рассады и то, что под столешницей.','Выдвинь ящик и приподними лоток с семенами.'],
    [!game.elbowIn,'Для медного колена есть подходящее гнездо.','Поставь деталь в пустое гнездо щита на западной стене.'],
    [!game.waterOn,'Поверни секции так, чтобы вода прошла через каждую.','Начни у левого штуцера, повернув первую секцию вниз. Проследи непрерывный путь до правого штуцера через все 16 секций.'],
    [!game.keyFound,'Вода ушла к южной стене. Что изменилось там?','Забери ключ с поплавка в баке.'],
    [!game.won,'Осталось найти дверь.','Поверни комнату к восточной стене и открой дверь запасным ключом.'],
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
  plaque('north',[0,2.067,-2.735],6.28,1.963,0,frost);
  plaque('south',[0,2.067,2.735],6.28,1.963,Math.PI,frost);
  plaque('west',[-3.185,2.067,0],5.40,1.963,Math.PI/2,frost);
  plaque('east',[3.185,2.067,1.45],2.53,1.963,-Math.PI/2,frost);
  plaque('east',[3.185,2.067,-2.06],1.34,1.963,-Math.PI/2,frost);
  plaque('exit',[2.968,1.936,-.626],1.33,1.64,-Math.PI/2,frost);
  const outside = plaque('east',[3.43,1.46,-.626],1.71,2.8,-Math.PI/2,frost);
  outside.userData.ignoreHit = true;
  const book = new THREE.Mesh(new THREE.PlaneGeometry(.52,.38),
    new THREE.MeshBasicMaterial({map:paperTexture('ЖУРНАЛ САДОВНИКА',journalLines)}));
  book.position.set(1.522,1.136,-2.031);
  book.rotation.set(-Math.PI/2,0,-.18);
  groups.journal.add(book);
  restorePipeBoard();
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
  needsShadow = true;
}
function updateModels(ease) {
  const slide = game.drawer ? .66 : 0;
  const moved = [
    approach(groups.drawer.position,'z',slide,ease),
    approach(groups.tray.position,'y',game.trayMoved ? .15 : 0,ease),
    approach(groups.tray.position,'x',game.trayMoved ? -.34 : 0,ease),
    approach(doorPivot.rotation,'y',game.won ? 1.48 : 0,ease),
  ].some(Boolean);
  const waterTarget = game.waterOn ? 1.22 : .29;
  const level = reducedMotion ? waterTarget : waterHeight+(waterTarget-waterHeight)*ease*.55;
  if (moved || !isNear(level,waterHeight)) needsShadow = true;
  waterHeight = level;
  water.scale.y = Math.max(.02,waterHeight-.25);
  water.position.set(.81,.25+water.scale.y/2,2.12);
  groups.float.position.y = groups.key.position.y = (waterHeight-.29)*.94;
  groups.tray.position.z = groups.drawer.position.z-(game.trayMoved ? .13 : 0);
  groups.elbow.position.z = groups.drawer.position.z;
  groups.tray.visible &&= game.drawer;
  groups.elbow.visible &&= game.drawer && !game.elbowFound;
  groups.key.visible &&= !game.keyFound;
}

function prepareControls() {
  bindControl(groups.drawer,'bench','Выдвинуть ящик',() => {
    game.drawer = true;
    playEffect('drawer');
    update();
  },() => !game.drawer);
  bindControl(groups.tray,'bench','Отодвинуть лоток',() => {game.trayMoved = true; update();},
    () => game.drawer && !game.trayMoved);
  controlBox('elbow','bench',[1.35,.956,-1.84],[.28,.08,.28],'Взять медное колено',() => take('elbow'),
    () => game.drawer && game.trayMoved && !game.elbowFound);

  const tileSize = gridSize/pipeSide;
  pipes.forEach((_,i) => {
    const col = i%pipeSide;
    const row = Math.floor(i/pipeSide);
    const offset = (pipeSide-1)/2;
    const plate = [-2.606,1.8 +(offset-row)*tileSize,-.70 +(offset-col)*tileSize];
    controlBox('pump','pump',plate,[.034,tileSize,tileSize],() =>
      i===missingElbow && !game.elbowIn ? 'Вставить колено' :
        'Секция '+(i+1)+': '+ends(i).map(port => names[port]).join(' и '),() => {
          if (i===missingElbow && !game.elbowIn) useAt('elbow');
          else {
            game.pipes[i] = (game.pipes[i]+1)%4;
            puzzleChanged(paintPipeBoard);
          }
        },() => !game.waterOn && (i!==missingElbow || game.elbowIn || held('elbow')));
  });
  controlBox('key','tank',[.81,.59,2.105],[.32,.08,.23],'Взять ключ',() => take('key'),
    () => game.waterOn && waterHeight>1.17 && !game.keyFound);
  controlBox('exit','exit',[2.783,1.21,.015],[.10,.32,.29],'Применить ключ',() => useAt('key'),() => held('key'));
  bindControl(groups.exit,'exit','Посмотреть финал',showVictory,() => game.won);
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
    setTimeout(showVictory,reducedMotion ? 0 : 700);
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
  button.textContent = label;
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
      selected = selected === item ? '' : item;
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
  if (room) updateRoom();
}
function take(item) {
  game[item + 'Found'] = true;
  update();
}
function inspect(id) {
  if (!room) return;
  inspected = id;
  needsShadow = true;
  visitStarted = true;
  byId('close').hidden = false;
  byId('left').disabled = byId('right').disabled = true;
  const clue = inspectionClues[id]?.();
  byId('inspectionName').textContent = clue ? stations[id][0]+'. '+clue : stations[id][0];
  stage.classList.add('inspecting');
  byId('intro').hidden = true;
}
function closeInspect(restoreFocus = false) {
  const previous = inspected;
  inspected = '';
  needsShadow = true;
  byId('close').hidden = true;
  byId('left').disabled = byId('right').disabled = false;
  byId('inspectionName').textContent = '';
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
const fingers = new Map();
let pinch = null;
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
const objectControls = [];
const rotationNormals = {north:[0,-1],south:[0,1],west:[-1,0],east:[1,0]};
const focusPositions = Object.fromEntries(Object.entries(stations).map(([id, info]) => [id, new THREE.Vector3(...info[1])]));
const isNear = (a,b) => Math.abs(a-b) < .001;

function wallVisible(wall, viewAngle) {
  const [x,z] = rotationNormals[wall];
  return Math.sin(viewAngle)*x + Math.cos(viewAngle)*z < .11;
}
function turn(step) {
  if (inspected) return;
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
function fingerDistance() {
  const [a,b] = fingers.values();
  return Math.hypot(a.x-b.x,a.y-b.y);
}
canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !room) return;
  canvas.setPointerCapture(event.pointerId);
  if (event.pointerType === 'touch') {
    fingers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if (fingers.size === 2) {
      pinch = {distance:fingerDistance(), closes:Boolean(inspected)};
      if (drag?.moved) targetAngle = drag.angle;
      drag = null;
      canvas.classList.remove('dragging');
    }
    if (pinch) return;
  }
  if (drag) return;
  drag = {id:event.pointerId,x:event.clientX,y:event.clientY,angle:targetAngle,moved:false};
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
  if (Math.hypot(dx,event.clientY-drag.y) > 7) drag.moved = true;
  if (drag.moved && !inspected) {
    canvas.classList.add('dragging');
    targetAngle = drag.angle + dx*.010;
  }
});
function stopDrag(event, canceled) {
  fingers.delete(event.pointerId);
  if (pinch) {
    if (fingers.size === 0) pinch = null;
    return;
  }
  if (drag?.id !== event.pointerId) return;
  if (drag.moved && !inspected) {
    const dx = event.clientX - drag.x;
    let step = Math.round((drag.angle-targetAngle)/quarterTurn);
    if (!canceled && !step && Math.abs(dx) > 32) step = -Math.sign(dx);
    targetAngle = drag.angle;
    turn(canceled ? 0 : step);
  } else if (!drag.moved && !canceled) {
    hitTest(event);
  }
  drag = null;
  canvas.classList.remove('dragging');
}
canvas.addEventListener('pointerup', event => stopDrag(event,false));
canvas.addEventListener('pointercancel', event => stopDrag(event,true));
canvas.addEventListener('lostpointercapture', event => {
  if (drag?.id === event.pointerId || fingers.has(event.pointerId)) stopDrag(event,true);
});
function controlButton(label,run) {
  const button = document.createElement('button');
  button.className = 'keyboard-target';
  button.type = 'button';
  button.hidden = true;
  button.textContent = typeof label === 'function' ? label() : label;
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
    if (!inspected && node.userData.station) return node.userData.station;
  }
  return null;
}
function hitTest(event) {
  const hit = pickFrom(event.clientX,event.clientY);
  if (!hit) return;
  if (event.isTrusted) playEffect('tap');
  if (typeof hit === 'string') inspect(hit);
  else hit.run();
}
function makeKeyboardTargets() {
  for (const [id, info] of Object.entries(stations)) {
    keyboardTargets[id] = controlButton('Осмотреть · '+info[0],() => {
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
    button.hidden = Boolean(inspected || (info[2] && !wallVisible(info[2], angle)));
    if (!button.hidden) {
      point.copy(focusPositions[id]);
      positionButton(button);
    }
  }
  for (const control of objectControls) {
    const {button,node,label} = control;
    button.hidden = control.station !== inspected || !control.enabled();
    if (button.hidden) continue;
    if (typeof label === 'function') button.textContent = label();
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
function printLine(ctx, chars, x, y, size, ink) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 ' + size + 'px Georgia';
  ctx.fillStyle = ink;
  ctx.fillText(chars,x,y);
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
const closeAngles = {north:.19,west:Math.PI/2-.20,south:Math.PI+.19,east:-Math.PI/2+.19};
function animate(time = performance.now()) {
  requestAnimationFrame(animate);
  if (!room) return;
  const dt = Math.min(140,time - previousTime);
  previousTime = time;
  const ease = firstFrame || reducedMotion ? 1 : 1 - Math.exp(-dt / 105);
  const wall = inspected && stations[inspected][2];
  const desired = inspected ? (inspectionAngles[inspected] ?? closeAngles[wall] ?? targetAngle) : targetAngle;
  const difference = desired-windowState.angle;
  const nearAngle = windowState.angle + Math.atan2(Math.sin(difference),Math.cos(difference));
  const angleMoved = approach(windowState,'angle',nearAngle,drag?.moved ? Math.max(.36,ease) : ease);
  angle = windowState.angle;
  for (const [wall, names] of Object.entries(rotatedSurfaces)) {
    const show = wallVisible(wall,angle);
    if (groups[wall].visible !== show) needsShadow = true;
    for (const name of names) groups[name].visible = show;
  }
  updateModels(ease);
  const mobile = stage.clientWidth <= 760;
  focusTarget.set(0,mobile ? 1.12 : 1.32,0);
  const radius = 11.5;
  orbit.set(Math.sin(angle)*radius,inspected ? (inspectionElevations[inspected] ?? 4.9) : 8.5,Math.cos(angle)*radius);
  let zoom = Math.max(4.06,4.95/aspect);
  if (inspected) {
    focusTarget.copy(focusPositions[inspected]);
    const [radiusX,radiusY] = inspectionSizes[inspected] ?? [1.12,.64];
    zoom = Math.max(radiusX/aspect,radiusY) * (mobile ? 1 : 1.15);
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
    prepareControls();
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
