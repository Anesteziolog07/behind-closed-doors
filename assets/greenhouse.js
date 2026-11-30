const MODEL = "";
const MODEL_URL = "assets/greenhouse.glb";
const COAST = "";
'use strict';

const byId = id => document.getElementById(id);
const canvas = byId('scene');
const stage = byId('stage');
const panel = byId('inspect');
const body = byId('panelBody');
const modal = byId('modal');
const views = ['Северо-запад', 'Северо-восток', 'Юго-восток', 'Юго-запад'];

const inventory = {
  elbow:['Медное колено','Изогнутая секция трубы с двумя муфтами.'],
  key:['Запасной ключ','Ключ с биркой от двери оранжереи.'],
};
const stations = {
  bench:['Стол для рассады','У северного окна',[1.34,.84,-1.43],'north',['bench','drawer','tray','elbow'],0],
  journal:['Журнал садовника','На столе',[1.51,1.12,-2.02],'north',['journal'],0],
  pump:['Щит полива','Западная стена',[-2.65,1.78,-.70],'west',['pump'],0],
  tank:['Поплавковый бак','Южная стена',[.81,1.23,2.12],'south',['tank','float','key'],3],
  exit:['Выход','Восточная стена',[2.84,1.21,.012],'east',['exitFrame','exit'],1],
};
const rotatedSurfaces = {
  north:['north','bench','journal','drawer','tray','elbow'],
  west:['west','pump'],
  south:['south','tank','float','key'],
  east:['east','exitFrame','exit'],
};
const lighting = {exposure:1.15, sky:0xdbf0ea, ground:0x796652, sun:0xffe9c4, fill:0xa8d3dd};
const storageKey = 'winter-greenhouse-v1';
const newGame = () => ({
  drawer:false, trayMoved:false, elbowFound:false, elbowIn:false, waterOn:false,
  keyFound:false, won:false, pipes:[1,3,2,3,2,1,1,0,2], view:0,
});

// Pipe ends are expressed as clockwise quarter-turns, starting at the top.
const pipes = [[2,3],[1,2],[2,3],[0,1],[0,3],[0,2],[0,2],[1,3],[0,1]];
const names = ['вверх','вправо','вниз','влево'];
const deltas = [[0,-1],[1,0],[0,1],[-1,0]];
const ends = index => pipes[index].map(port => (port + game.pipes[index])%4);
function connectedPath() {
  if (!game.elbowIn) return [];
  let column = 0, row = 0, entry = 3;
  const visited = new Set();
  while (column >= 0 && column < 3 && row >= 0 && row < 3) {
    const tile = row * 3 + column;
    if (visited.has(tile)) return [];
    const ports = ends(tile);
    if (!ports.includes(entry)) return [];
    visited.add(tile);
    const exit = ports.find(port => port !== entry);
    if (tile === 8 && exit === 1) return [...visited];
    const [dx,dy] = deltas[exit];
    column += dx;
    row += dy;
    entry = (exit+2)%4;
  }
  return [];
}

function held(item) {
  return item === 'elbow' ? game.elbowFound && !game.elbowIn : game.keyFound && !game.won;
}
function put(item) {
  if (!held(item)) return;
  if (item === 'elbow' && inspected === 'pump') {
    game.elbowIn = true;
    selected = '';
    update();
    flash('Муфты затянулись. Секция на месте.');
  }
  if (item === 'key' && inspected === 'exit') {
    game.won = true;
    selected = '';
    update();
    closeInspect();
    setTimeout(showVictory,reducedMotion ? 0 : 700);
  }
}
function selectStation(id) {
  inspect(id);
  if (selected) put(selected);
}
function runPump() {
  if (!connectedPath().length) return flash('Давление падает. Между входом и выходом есть разрыв.');
  game.waterOn = true;
  update();
  flash('Вода пошла по трубе к баку.');
}
function drawPipeBoard() {
  const board = document.createElement('div');
  const flowing = game.waterOn ? connectedPath() : [];
  board.className = 'pipe-board';
  board.setAttribute('role','group');
  board.setAttribute('aria-label','Соединения труб');
  pipes.forEach((ports,index) => {
    const empty = index === 4 && !game.elbowIn;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pipe-tile' + (empty ? ' empty' : '') + (flowing.includes(index) ? ' wet' : '');
    button.disabled = (empty && !held('elbow')) || game.waterOn;
    const piece = document.createElement('span');
    piece.className = 'pipe-piece';
    function refresh() {
      piece.style.setProperty('--rotation',(game.pipes[index]*90)+'deg');
      const location = 'Ряд '+(Math.floor(index/3)+1)+', секция '+(index%3+1);
      button.setAttribute('aria-label',empty ? location+' · пустое гнездо' :
        location+' · выходы '+ends(index).map(i=>names[i]).join(' и '));
    }
    if (empty) {
      button.textContent = '—';
      button.onclick = () => put('elbow');
    } else {
      for (const port of ports) {
        const pipe = document.createElement('i');
        pipe.className = 'pipe-arm';
        pipe.style.setProperty('--bearing',(port*90-90)+'deg');
        piece.append(pipe);
      }
      button.append(piece);
      button.onclick = () => {
        game.pipes[index] = (game.pipes[index]+1)%4;
        refresh();
        paintPipeBoard();
        save();
      };
    }
    refresh();
    board.append(button);
  });
  const labels = document.createElement('div');
  labels.className = 'pipe-labels';
  labels.innerHTML = '<span>Вход слева, верхний ряд</span><span>Выход справа, нижний ряд</span>';
  body.append(labels,board);
}

function renderPanel() {
  const [name,area] = stations[inspected];
  byId('panelTitle').textContent = name;
  byId('panelArea').textContent = area.toUpperCase();
  body.replaceChildren();
  switch (inspected) {
    case 'bench':
      if (!game.drawer) {
        paragraph('На досках остались кольца от влажных горшков. Под столом выдвижной ящик.');
        addActions(action('Выдвинуть ящик',() => {game.drawer = true; update();}));
      } else if (!game.trayMoved) {
        paragraph('В ящике лоток с пакетиками семян. Лоток лежит неровно.');
        addActions(action('Приподнять лоток',() => {game.trayMoved = true; update();}));
      } else if (!game.elbowFound) {
        paragraph('Под лотком застряло медное колено с двумя муфтами.');
        addActions(action('Взять медное колено',() => take('elbow')));
      } else {
        paragraph('В ящике остались пакетики зимних посадок.');
      }
      break;
    case 'journal': {
      const note = document.createElement('div');
      note.className = 'journal';
      note.textContent = '«Запасной ключ положил на поплавок. Он поднимется к краю бака, когда вода пойдёт через щит полива. После ремонта соединить вход с выходом и подать давление».';
      body.append(note);
      break;
    }
    case 'pump':
      if (game.waterOn) {
        paragraph('Насос работает, вода идёт к баку.');
        addActions(action('Осмотреть бак',() => inspect('tank'),true));
        break;
      }
      paragraph(game.elbowIn ? 'Поверни секции так, чтобы труба соединила вход и выход.' : 'В центре щита пустое гнездо. По его краям видны резьбовые муфты.');
      drawPipeBoard();
      if (held('elbow')) addActions(action('Установить медное колено',() => put('elbow')));
      if (game.elbowIn) addActions(action('Подать давление',runPump));
      break;
    case 'tank':
      paragraph(game.keyFound ? 'Поплавок поднялся к горловине бака.' :
        game.waterOn ? 'Вода подняла поплавок. На нём лежит ключ.' :
        'В баке почти нет воды. На поплавке у дна виден металлический блеск.');
      if (game.waterOn && !game.keyFound) addActions(action('Взять ключ с поплавка',() => take('key')));
      break;
    case 'exit':
      paragraph(game.won ? 'Дверь открыта. За ней заснеженная дорожка.' : 'Дверь заперта на ночной замок.');
      if (held('key')) addActions(action('Отпереть дверь',() => put('key')));
      if (game.won) addActions(action('Посмотреть финал',showVictory,true));
      break;
  }
}
function getHints() {
  return [
    [!game.elbowFound,'Осмотри стол для рассады и то, что под столешницей.','Выдвинь ящик и приподними лоток с семенами.'],
    [!game.elbowIn,'Для медного колена есть подходящее гнездо.','Поставь деталь в центр щита полива у западной стены.'],
    [!game.waterOn,'Следи за стыками. Трубы должны соединиться от входа до выхода.','Первую секцию поверни от левого края вниз. Продолжи путь через центр щита к выходу справа внизу. Затем подай давление.'],
    [!game.keyFound,'Вода ушла к южной стене. Что изменилось там?','Забери ключ с поплавка в баке.'],
    [!game.won,'Осталось найти дверь.','Поверни комнату к восточной стене и открой дверь запасным ключом.'],
  ];
}
function showVictory() {
  if (!game.won) return;
  showModal('Дверь открыта','В оранжерее снова шумит вода, а под ногами скрипит первый снег.',[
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
  const filled = game.waterOn ? connectedPath() : [];
  const size = w/3;
  ctx.fillStyle = '#2d3e39';
  ctx.fillRect(0,0,w,h);
  for (let index=0;index<9;index++) {
    const x = (index%3)*size;
    const y = Math.floor(index/3)*size;
    ctx.fillStyle = index===4&&!game.elbowIn ? '#1d2b28' : '#586b5e';
    ctx.fillRect(x+2,y+2,size-4,size-4);
    if (index===4&&!game.elbowIn) continue;
    ctx.strokeStyle = filled.includes(index) ? '#9cdbd0' : '#ca9865';
    ctx.lineWidth = 17;
    const cx = x+size/2, cy = y+size/2;
    for (const port of ends(index)) {
      ctx.beginPath();
      ctx.moveTo(cx,cy);
      ctx.lineTo(cx+deltas[port][0]*size/2,cy+deltas[port][1]*size/2);
      ctx.stroke();
    }
    ctx.fillStyle = filled.includes(index) ? '#9cdbd0' : '#ddb382';
    ctx.beginPath();
    ctx.arc(cx,cy,8.6,0,Math.PI*2);
    ctx.fill();
  }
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
  pipeArt = canvasTexture(294,294,()=>{});
  plaque('pump',[-2.650,1.8,-.70],1.14,1.13,Math.PI/2,pipeArt.texture);
  const plate = canvasTexture(330,62,(ctx,w,h) => printLine(ctx,'ЩИТ ПОЛИВА',w*.5,h*.53,41,'#363934'));
  plaque('pump',[-2.632,2.497,-.70],1.05,.13,Math.PI/2,plate.texture);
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
}
function updateRoom() {
  paintPipeBoard();
  needsShadow = true;
}
function updateModels(ease) {
  const slide = game.drawer ? .66 : 0;
  const moved = [
    approach(groups.drawer.position,'z',slide,ease),
    approach(groups.tray.position,'y',game.trayMoved ? .18 : 0,ease),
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

let game = newGame();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved) game = {...game, ...saved};
} catch {}
const save = () => {
  try { localStorage.setItem(storageKey, JSON.stringify(game)); } catch {}
};
let selected = '';
let inspected = '';
let visitStarted = Object.keys(newGame()).some(k => typeof game[k] === 'boolean' && game[k]);
let noticeTimer;
let lastHint = '';
let hintLevel = 0;

function flash(text) {
  const notice = byId('notice');
  clearTimeout(noticeTimer);
  notice.hidden = false;
  notice.textContent = text;
  noticeTimer = setTimeout(() => { notice.hidden = true; }, 3900);
}
function action(label, run, secondary = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'action' + (secondary ? ' secondary' : '');
  button.textContent = label;
  button.onclick = run;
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
  const buttons = Object.keys(inventory).map(item => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'item' + (selected === item ? ' selected' : '');
    button.dataset.item = item;
    button.disabled = !held(item);
    button.title = held(item) ? inventory[item][0] : 'Пустой слот';
    button.setAttribute('aria-label', button.title);
    button.setAttribute('aria-pressed', String(selected === item));
    if (held(item)) {
      const shape = document.createElement('i');
      shape.className = 'item-icon ' + item;
      button.append(shape);
    }
    button.onclick = () => {
      selected = selected === item ? '' : item;
      renderInventory();
      if (inspected) renderPanel();
      if (selected) flash(inventory[item][1]);
    };
    return button;
  });
  row.replaceChildren(...buttons);
  if (focusedItem) buttons.find(button => button.dataset.item === focusedItem && !button.disabled)?.focus();
}
function update() {
  save();
  renderInventory();
  if (inspected) renderPanel();
  if (room) updateRoom();
}
function take(item) {
  game[item + 'Found'] = true;
  update();
  flash(inventory[item][0] + ' в инвентаре.');
}
function inspect(id) {
  if (!room) return;
  const wall = stations[id][3];
  if (wall && !wallVisible(wall, targetAngle)) {
    const difference = stations[id][5] - game.view;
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
  modal.replaceChildren(heading, p, actions);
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
  byId('notice').hidden = true;
  closeInspect();
  targetAngle = angle = windowState.angle = firstAngle;
  byId('angleLabel').textContent = views[0];
  update();
}
byId('restart').onclick = () => showModal('Начать заново?', 'Все найденные предметы и открытые замки будут сброшены.', [
  action('Продолжить игру', () => modal.close(), true),
  action('Начать заново', reset),
]);
const openRooms = () => window.location.assign(byId('roomMenu').getAttribute('href'));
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
const focusPositions = Object.fromEntries(Object.entries(stations).map(([id, info]) => [id, new THREE.Vector3(...info[2])]));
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
    button.hidden = Boolean(inspected || (info[3] && !wallVisible(info[3], angle)));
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
function fit() {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  if (!width || !height) return;
  aspect = width/height;
  renderer.setSize(width,height,false);
  needsShadow = true;
}
let previousTime = 0;
const focusTarget = new THREE.Vector3();
const cameraSide = new THREE.Vector3();
function animate(time = performance.now()) {
  requestAnimationFrame(animate);
  if (!room) return;
  const dt = Math.min(140,time - previousTime);
  previousTime = time;
  const ease = reducedMotion ? 1 : 1 - Math.exp(-dt / 105);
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
    focusTarget.lerp(focusPositions[inspected],mobile ? .58 : .78);
    if (mobile) focusTarget.y -= 1.12;
    else focusTarget.addScaledVector(cameraSide,Math.min(1.65,aspect*.86));
    zoom = mobile ? Math.max(2.47,2.52/aspect) : 2.34;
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
}
const windowState = {angle};
async function setup() {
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
  scene.add(new THREE.HemisphereLight(lighting.sky,lighting.ground,1.32));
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
      for (const name of info[4]) groups[name].userData.station = id;
    }
    room.traverse(object => {
      if (object.isMesh) object.castShadow = object.receiveShadow = !object.name.includes('_grain');
    });
    prepareModels();
    makeKeyboardTargets();
    update();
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
