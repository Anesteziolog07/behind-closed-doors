const MODEL = "";
const MODEL_URL = "assets/room.glb";
const COAST = "assets/coast.jpg";
'use strict';

const byId = id => document.getElementById(id);
const canvas = byId('scene');
const stage = byId('stage');
const panel = byId('inspect');
const body = byId('panelBody');
const modal = byId('modal');
const views = ['Северо-запад', 'Северо-восток', 'Юго-восток', 'Юго-запад'];

const symbols = ['○', '≈', '◇', '△'];
const signal = [1, 0, 2];
const cabinetCode = [2, 6, 4];
const inventory = {
  disk: ['Медный диск', 'Диск с выемкой в центре и насечками по краю.'],
  lens: ['Линза', 'Линза в латунной оправе.'],
  key: ['Ключ', 'Ключ от двери мастерской.'],
};
const stations = {
  desk: ['Верстак', 'У окна', [1.34,.79,-1.30], 'north', ['desk','drawer','disk','lamp'], 0],
  chart: ['Карта бакенов', 'У окна', [.94,2.13,-2.47], 'north', ['chart'], 0],
  porthole: ['Иллюминатор', 'У окна', [-1.75,2.12,-2.39], 'north', ['porthole'], 0],
  cabinet: ['Шкаф смотрителя', 'Западная стена', [-2.45,1.81,-.46], 'west', ['cabinet','cabinetBack','lens'], 0],
  projector: ['Сигнальный фонарь', 'Посреди комнаты', [.96,1.27,.50], null, ['projector','projectorLens','projectorDisk'], 3],
  screen: ['Экран', 'Южная стена', [.82,2.10,2.40], 'south', ['screen'], 3],
  case: ['Морской сундук', 'Южная стена', [-1.79,.66,1.64], 'south', ['case','caseLid','key'], 3],
  exit: ['Выход', 'Восточная стена', [2.73,1.28,-.23], 'east', ['exit','exitFrame'], 1],
  shelf: ['Полка с рацией', 'Восточная стена', [2.55,2.22,2.08], 'east', ['shelf'], 1],
};
const newGame = () => ({
  drawer:false, diskFound:false, cabinet:false, lensFound:false, diskIn:false, lensIn:false,
  lit:false, chest:false, keyFound:false, won:false, digits:[0,0,0], marks:[0,0,0], view:0,
});
const storageKey = 'lighthouse-last-signal-v1';
function held(item) {
  return {
    disk: game.diskFound && !game.diskIn,
    lens: game.lensFound && !game.lensIn,
    key: game.keyFound && !game.won,
  }[item];
}
function put(item) {
  if (!held(item)) return;
  if (item === 'key') {
    if (inspected !== 'exit') return flash('Этот ключ нужен у двери.');
    game.won = true;
    selected = '';
    update();
    closeInspect();
    setTimeout(showVictory, reducedMotion ? 0 : 730);
    return;
  }
  if (inspected !== 'projector') return flash('Здесь эта деталь не подходит.');
  if (item === 'disk') game.diskIn = true;
  if (item === 'lens') game.lensIn = true;
  selected = '';
  update();
  flash(item === 'disk' ? 'Диск встал в верхнее гнездо.' : 'Линза встала в оправу.');
}

function unlock(kind, matches) {
  if (!matches) return flash(kind === 'cabinet' ? 'Код не подошёл. Замок не сдвинулся.' : 'Сундук остался закрыт.');
  game[kind] = true;
  update();
  flash(kind === 'cabinet' ? 'Щёлкнул замок шкафа.' : 'Замок сундука открылся.');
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
          paintDigits();
          save();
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
        paintDigits();
        save();
      });
      button.className = 'symbol';
      button.setAttribute('aria-label', 'Символ ' + (i+1) + ': ' + symbols[value]);
      lock.append(button);
    }
  });
  body.append(lock);
  const target = isDigits ? cabinetCode : signal;
  addActions(action('Проверить замок', () => unlock(isDigits ? 'cabinet' : 'chest', values.every((n,i) => n === target[i]))));
}

function renderPanel() {
  const [name, area] = stations[inspected];
  byId('panelTitle').textContent = name;
  byId('panelArea').textContent = area.toUpperCase();
  body.replaceChildren();
  switch (inspected) {
    case 'desk':
      if (!game.drawer) {
        paragraph('Под столешницей неглубокий выдвижной ящик.');
        addActions(action('Выдвинуть ящик', () => { game.drawer = true; update(); }));
      } else {
        paragraph(game.diskFound ? 'В ящике осталась записка. «Свет идёт через линзу. Диск задаёт рисунок».' : 'В ящике лежит записка и круглая медная деталь.');
        if (!game.diskFound) addActions(action('Взять медный диск', () => take('disk')));
      }
      break;
    case 'chart':
      paragraph('У каждого бакена свой номер. По карте видно, как далеко он стоит от берега.');
      const map = new Image();
      map.className = 'chart-image';
      map.src = chartImage;
      map.alt = 'Карта бухты. От берега в открытое море стоят бакены № 4, № 6 и № 2.';
      body.append(map);
      break;
    case 'porthole':
      if (COAST) {
        const image = new Image();
        image.className = 'window-photo';
        image.src = COAST;
        image.alt = 'Камни и море за иллюминатором';
        body.append(image);
      }
      paragraph('На воде ещё видна пена. За островами расходятся тучи.');
      break;
    case 'cabinet':
      if (game.cabinet) {
        paragraph(game.lensFound ? 'Шкаф открыт. На полке остался круглый след от линзы.' : 'На полке лежит линза в латунной оправе.');
        if (!game.lensFound) addActions(action('Взять линзу', () => take('lens')));
      } else {
        paragraph('На табличке под замком выбито «От дальнего бакена к берегу».');
        drawLock(true);
      }
      break;
    case 'projector': {
      if (game.lit) {
        paragraph('Фонарь работает. Луч направлен на экран у южной стены.');
        addActions(action('Осмотреть экран', () => inspect('screen'), true));
        break;
      }
      const installed = Number(game.diskIn) + Number(game.lensIn);
      paragraph(installed === 2 ? 'Обе детали на месте. Сбоку осталась кнопка пуска.' :
        installed ? 'Одна деталь на месте. Второе гнездо ещё пустое.' :
        'Сверху пустое круглое гнездо, спереди пустая оправа.');
      const options = [];
      if (held('disk')) options.push(action('Вставить медный диск', () => put('disk'), Boolean(selected && selected !== 'disk')));
      if (held('lens')) options.push(action('Установить линзу', () => put('lens'), Boolean(selected && selected !== 'lens')));
      if (installed === 2) options.push(action('Включить фонарь', () => { game.lit = true; update(); flash('На южной стене вспыхнул экран.'); }));
      if (options.length) addActions(...options);
      break;
    }
    case 'screen':
      if (!game.lit) {
        paragraph('Пустой экран. На него направлен сигнальный фонарь.');
        break;
      }
      paragraph('На экране проступили три знака.');
      body.insertAdjacentHTML('beforeend', '<div class="signal" aria-label="Волна, круг, ромб">' + signal.map(i => '<span>' + symbols[i] + '</span>').join('') + '</div>');
      break;
    case 'case':
      if (game.chest) {
        paragraph(game.keyFound ? 'Сундук пуст.' : 'На дне сундука лежит ключ.');
        if (!game.keyFound) addActions(action('Взять ключ', () => take('key')));
      } else {
        paragraph('На трёх колёсиках выбиты знаки. Нажимай на колёсики, чтобы повернуть их.');
        drawLock(false);
      }
      break;
    case 'exit':
      paragraph(game.won ? 'Дверь открыта. Снаружи ведёт вниз тропа.' : 'Дверь заперта. Под ручкой узкая замочная скважина.');
      if (held('key')) addActions(action('Открыть дверь ключом', () => put('key')));
      if (game.won) addActions(action('Посмотреть финал', showVictory, true));
      break;
    case 'shelf':
      paragraph('Рация молчит. Рядом книги с записями о штормах и судовых огнях.');
      break;
  }
}
function selectStation(id) {
  inspect(id);
  if ((id === 'exit' && selected === 'key') ||
      (id === 'projector' && ['disk','lens'].includes(selected))) put(selected);
}
function showVictory() {
  if (!game.won) return;
  showModal('Ты выбрался', 'Шторм ушёл. За открытой дверью начинается тропа к берегу, а в мастерской снова горит сигнальный фонарь.', [
    action('Остаться в комнате', () => modal.close(), true),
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
  west:['west','cabinet','cabinetBack','lens'],
  east:['east','exitFrame','exit','shelf'],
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
function updateRoom() {
  paintDigits();
  if (sign) sign.visible = game.lit;
  if (beam) beam.visible = game.lit && wallVisible('south',angle);
  if (glow) glow.intensity = game.lit ? 1.7 : 0;
  if (outside) outside.visible = game.won;
  needsShadow = true;
}
function updateModels(ease) {
  const moved = [
    approach(groups.drawer.position,'z',game.drawer ? .68 : 0,ease),
    approach(doorPivot.rotation,'y',game.won ? 1.48 : 0,ease),
    approach(lidPivot.rotation,'x',game.chest ? 1.12 : 0,ease),
    approach(cabinetPivot.rotation,'y',game.cabinet ? 1.23 : 0,ease),
  ].some(Boolean);
  if (moved) needsShadow = true;
  groups.disk.position.z = groups.drawer.position.z;
  groups.disk.visible &&= game.drawer && !game.diskFound;
  groups.lens.visible &&= game.cabinet && !game.lensFound;
  groups.key.visible &&= game.chest && !game.keyFound;
  groups.projectorLens.visible = game.lensIn;
  groups.projectorDisk.visible = game.diskIn;
  beam.visible = game.lit;
}
function prepareModels() {
  doorPivot = pivotAt(groups.exit,[2.94,.02,-1.44]);
  cabinetPivot = pivotAt(groups.cabinet,[-2.57,1.72,-1.17]);
  lidPivot = pivotAt(groups.caseLid,[-1.79,.79,2.48]);
  makeArt();
  const lamp = new THREE.PointLight(0xffbc6b,1.0,2.3,1.8);
  lamp.position.set(.48,1.57,-1.98);
  scene.add(lamp);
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
