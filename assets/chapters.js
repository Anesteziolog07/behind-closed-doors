const MODEL = "";
const MODEL_URL = "";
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

const chapterCatalog = {
  kitchen:{
    palette:[0xb88a59,0x6a7960,0xefe1ba,0xca7041,0x627c52], weather:'clear',
    source:'Весы для банок', machine:'Печь', lock:'Задвижки кладовой', keepsake:'Керамический кувшин',
    item:'Ручка печи', style:'kitchen',
    first:{type:'flow', initial:[4,3,1,0], target:[1,2,2,3], limit:4, icons:['●','◆','✿','▲']},
    second:{type:'order', size:4, target:[2,0,3,1,2], icons:['○','≋','◇','△']},
    clue:['Отметки под банками','Переливай в следующую банку','● 1    ◆ 2    ✿ 2    ▲ 3'],
    reveal:['ПОРЯДОК ЗАДВИЖЕК','◇  →  ○  →  △  →  ≋  →  ◇'],
    earlyHint:'Посмотри отметки у чайной полки. Банки передают содержимое вправо по кругу.',
    lateHint:'В печи проступил порядок задвижек. Повтори его у кладовой.',
  },
  rail:{
    palette:[0x8e7963,0x52667a,0xd7d5c8,0xc86648,0xb7a070], weather:'clear',
    source:'Ящик диспетчера', machine:'Макет железной дороги', lock:'Схема маршрута', keepsake:'Дорожный чемодан',
    item:'Колесо поезда', style:'rail',
    first:{type:'dial',initial:[0,0,0,0],target:[3,1,4,2],limit:6},
    second:{type:'swap',initial:[0,1,2,3,4],target:[3,0,4,1,2],icons:['◇','□','○','△','✚']},
    clue:['Ведомость отправлений','Порядок — от раннего к позднему','07:10 · 3    08:40 · 1','10:15 · 4    11:35 · 2'],
    reveal:['ПУТЬ К ПЛАТФОРМЕ','△   ◇   ✚   □   ○'],
    earlyHint:'На расписании каждому отправлению соответствует номер. Читай по времени.',
    lateHint:'Поезд отодвинул экран. На макете теперь виден нужный порядок путевых знаков.',
  },
  studio:{
    palette:[0x9a6b55,0x77616f,0xebd4b8,0xc38963,0x385d65], weather:'rain',
    source:'Шкаф с киноплёнкой', machine:'Монтажный стол', lock:'Регуляторы проявки', keepsake:'Мягкая игрушка',
    item:'Катушка плёнки', style:'studio',
    first:{type:'swap',initial:[0,1,2,3,4],target:[2,4,1,3,0],icons:['■','◆','●','▲','○']},
    second:{type:'coupled',initial:[0,0,0,2],target:[1,3,2,2],icons:['○','◔','◑','◕']},
    clue:['Порядок кадров','●   ○   ◆   ▲   ■','Выбери два кадра, чтобы обменять их'],
    reveal:['КОНТРОЛЬНАЯ ПОЛОСА','◔   ◕   ◑   ◑','Каждый регулятор меняет и соседний справа'],
    earlyHint:'Полоса кадров у окна показывает, как переставить кассеты.',
    lateHint:'Сравни проявившуюся плёнку с регуляторами. Соседний справа тоже поворачивается.',
  },
  observatory:{
    palette:[0x7d685f,0x344c6e,0xd4cdd4,0xb89868,0x648597], weather:'clear',
    source:'Созвездие на пульте', machine:'Телескоп', lock:'Звёздная заслонка', keepsake:'Карманный компас',
    item:'Объектив телескопа', style:'observatory',
    first:{type:'order',size:6,target:[4,1,5,0,2,3,4],icons:['○','✦','□','◇','✚','△']},
    second:{type:'lights',size:3,moves:[0,2,3,5,7],target:[1,0,1,0,1,0,1,0,1]},
    clue:['Путь по созвездию','✚ → ✦ → △ → ○','→ □ → ◇ → ✚'],
    reveal:['ПРОЁМ В КУПОЛЕ','●  ○  ●','○  ●  ○','●  ○  ●'],
    earlyHint:'На карте созвездия есть начало маршрута. Вернись к нему и повтори звёзды в порядке стрелок.',
    lateHint:'Телескоп показал рисунок заслонки. Каждый рычаг переключает точку и соседей по кресту.',
  },
  printshop:{
    palette:[0xb19870,0x507170,0xe9d9b8,0xb44f52,0x55695b], weather:'clear',
    source:'Наборная касса', machine:'Печатный пресс', lock:'Счётчик тиража', keepsake:'Переплёт книги',
    item:'Печатная форма', style:'printshop',
    first:{type:'swap',initial:[0,1,2,3,4,5],target:[4,2,5,1,0,3],icons:['●','■','▲','◆','✚','○']},
    second:{type:'dial',initial:[0,0,0,0],target:[2,4,1,3],limit:6},
    clue:['Набор читается в зеркале','◆ ● ■ ○ ▲ ✚','Прочти образец справа налево'],
    reveal:['КОНТРОЛЬНЫЙ ОТТИСК','ВЕРХ  2     НИЗ  4','ЛЕВО  1     ПРАВО  3'],
    earlyHint:'Оттиск зеркальный. В кассе нужно обратное расположение символов.',
    lateHint:'На прессе появился свежий оттиск. Порядок счётчиков подписан над ними.',
  },
  archive:{
    palette:[0x77675b,0x363f5a,0xd8c6a9,0xc7a273,0x654754], weather:'clear',
    source:'Решётка каталога', machine:'Оптическая машина', lock:'Матрица архива', keepsake:'Каменная печать',
    item:'Призма архива', style:'archive',
    first:{type:'nonogram',size:5,target:[0,1,1,1,0, 1,0,1,0,1, 1,1,1,1,1, 0,1,1,1,0, 0,0,1,0,0]},
    second:{type:'lights',size:5,moves:[0,2,4,6,8,11,13,16,19,21,24],
      target:[1,0,0,0,1, 0,1,0,1,0, 0,0,1,0,0, 0,1,0,1,0, 1,0,0,0,1]},
    clue:['Каталог теней','Число — длина группы','Между группами — пробел'],
    reveal:['МАТРИЦА ЛУЧЕЙ','● ○ ○ ○ ●','○ ● ○ ● ○','○ ○ ● ○ ○','○ ● ○ ● ○','● ○ ○ ○ ●'],
    earlyHint:'Решётка — японский кроссворд. Числа задают последовательные группы по строкам и столбцам.',
    lateHint:'Призма показала диагонали. Каждая кнопка меняет соседей по кресту.',
  },
};
const chapter = chapterCatalog[document.body.dataset.room];
const doorway = [2.91,1.39,-.62];
const windowWeather = chapter.weather;
const inventory = {part:[chapter.item,'machine','installed'],key:['Ключ','exit','won']};
const stations = {
  source:[chapter.source,[-2.63,1.45,-.60],'west',['source']],
  clue:['Рабочие записи',[.62,1.78,-2.36],'north',['clue']],
  machine:[chapter.machine,[.78,.92,.16],null,['machine','printout'],['printout']],
  printout:['Образец',[.77,1.015,.60],null,['printout']],
  lock:[chapter.lock,[-.95,1.49,2.52],'south',['lock']],
  keepsake:[chapter.keepsake,[1.78,1.02,-1.80],'north',['keepsake']],
  window:['Окно',[-1.60,1.95,-2.48],'north',['window']],
  exit:['Выход',[2.79,1.39,-.62],'east',['exitFrame','exitDoor']],
  ambience:['Вентилятор',[1.65,1.15,1.93],'south',['ambience']],
};
if (chapter.style==='studio') stations.ambience=['Пульт',[1.67,.88,1.71],'south',['ambience']];
const rotatedSurfaces = {
  north:['north','clue','window','keepsake'],
  west:['west','source'],
  south:['south','lock','ambience'],
  east:['east','exitFrame','exitDoor'],
};
const fixedInspections = ['source','clue','lock','window','exit','printout'];
const equipment = ['machine','printout'];
const inspectionForeground = {
  source:[...equipment,'keepsake'], clue:equipment, lock:[...equipment,'keepsake','ambience'],
  exit:[...equipment,'keepsake','ambience'], window:equipment,
};
const panelRadius = chapter.style==='archive' ? 1.12 : .74;
const inspectionSizes = {source:[.99,panelRadius],clue:[.78,.55],machine:[1.05,.66],lock:[.98,panelRadius],
  exit:[1.08,1.55],window:[1.02,.92],keepsake:[.49,.42],ambience:[.65,.43],printout:[.49,.32]};
const inspectionAngles = {source:Math.PI/2,clue:0,lock:Math.PI,exit:-Math.PI/2,window:0,machine:.55,ambience:Math.PI+.25,printout:0};
const inspectionElevations = {source:0,clue:0,lock:0,exit:0,window:0,machine:7.8,keepsake:6,ambience:7.1,printout:6.8};
const inspectionClues = {};
const decorActions = chapter.style==='studio' ? {} : {ambience:toggleAmbience};
const lighting = {exposure:1.04,ambient:.86,keyPower:1.26,fillPower:.52,
  sky:0xe4f0e9,ground:0x9d8270,sun:0xffe6c6,fill:0xb0cad4};
const newGame=()=>({
  first:initialPuzzle(chapter.first),second:initialPuzzle(chapter.second),started:false,
  firstSolved:false,partFound:false,installed:false,engineRun:false,secondSolved:false,
  keyFound:false,won:false,ambienceOn:false,view:0,
});

function affected(spec,index) {
  const size=spec.size, row=Math.floor(index/size), col=index%size;
  return [index,...(row>0?[index-size]:[]),...(row<size-1?[index+size]:[]),
    ...(col>0?[index-1]:[]),...(col<size-1?[index+1]:[])];
}
function initialPuzzle(spec) {
  if (spec.type==='order') return 0;
  if (spec.type==='nonogram') return spec.target.map(()=>0);
  if (spec.type==='lights') {
    const cells=[...spec.target];
    for(const move of spec.moves) for(const bit of affected(spec,move)) cells[bit]^=1;
    return cells;
  }
  return [...spec.initial];
}
function samePuzzle(spec,value) {
  return spec.type==='order' ? value===spec.target.length : spec.target.every((valueAt,i)=>value[i]===valueAt);
}
const pendingSwap={first:-1,second:-1};
function playPuzzle(id,spec,index) {
  const value=game[id];
  switch(spec.type) {
    case 'order':
      game[id]=spec.target[value]===index ? value+1 : Number(spec.target[0]===index);
      break;
    case 'dial':
      value[index]=(value[index]+1)%spec.limit;
      break;
    case 'coupled':
      value[index]=(value[index]+1)%spec.icons.length;
      value[(index+1)%value.length]=(value[(index+1)%value.length]+1)%spec.icons.length;
      break;
    case 'flow': {
      const next=(index+1)%value.length;
      if(value[index]===0 || value[next]===spec.limit) return;
      value[index]--; value[next]++;
      break;
    }
    case 'swap': {
      const previous=pendingSwap[id];
      if(previous<0) pendingSwap[id]=index;
      else {
        [value[index],value[previous]]=[value[previous],value[index]];
        pendingSwap[id]=-1;
      }
      break;
    }
    case 'lights':
      for(const bit of affected(spec,index)) value[bit]^=1;
      break;
    case 'nonogram':
      value[index]^=1;
      break;
  }
  game.started=true;
  playEffect('switch');
  update();
}
function resolvePuzzles() {
  if(!game.started) pendingSwap.first=pendingSwap.second=-1;
  if (!game.firstSolved && samePuzzle(chapter.first,game.first)) {
    game.firstSolved=true;
    playEffect('drawer');
    return true;
  }
  if(game.engineRun && !game.secondSolved && samePuzzle(chapter.second,game.second)) {
    game.secondSolved=true;
    playEffect('drawer');
    return true;
  }
  return false;
}
function puzzleLabel(spec,id,index) {
  const value=game[id],type=spec.type;
  if(type==='order') return spec.icons[index];
  if(type==='dial' || type==='flow') return String(value[index]);
  if(type==='swap' || type==='coupled') return spec.icons[value[index]];
  return value[index] ? '●' : '○';
}
function runLengths(line) {
  return (line.join('').match(/1+/g) ?? []).map(group=>group.length).join(' ') || '0';
}
function getHints() {
  return [
    [!game.firstSolved,'Рабочие записи подскажут, как открыть ящик.',chapter.earlyHint,'chapter-lock'],
    [!game.partFound,'В открывшемся отделении есть деталь.','Забери деталь из нижнего отсека первого механизма.','chapter-part'],
    [!game.installed,'Осмотри устройство на рабочем столе.','Поставь найденную деталь в пустое гнездо устройства.','chapter-fit'],
    [!game.engineRun,'Устройство собрано.','Нажми рычаг на самом устройстве.','chapter-run'],
    [!game.secondSolved,'После запуска появился новый образец.',chapter.lateHint,'chapter-second'],
    [!game.keyFound,'Открылось отделение с ключом.','Забери ключ из второго механизма.','chapter-key'],
    [!game.won,'Ключ у тебя. Осталась дверь.','Примени ключ к замку на двери.','chapter-door'],
  ];
}
function showVictory() {
  if (!game.won) return;
  showModal('Дверь открыта','',[
    ...nextRoomAction(),action(stageRoom.bonus ? 'Тайное панно' : 'Выбрать комнату',openRooms),
    action('Остаться в комнате',() => modal.close(),true),action('Сыграть ещё раз',reset,true),
  ]);
}

const chapterControls=[];
const puzzlePanels={};
const equipmentMotion={value:0};
let partModel,keyModel,installedModel,sourceHatch,keyHatch,outputCard,animatedMachine,railStop,railWheel,
  ambientMoving,fanSwitch,ambientPicture,chapterMaterials;
const metallic=()=>chapterMaterials.brass;
function box(parent,position,size,material) {
  return detailBox(parent,size,material,position);
}
function cylinder(parent,position,radius,height,material,topRadius=radius) {
  return detailMesh(parent,new THREE.CylinderGeometry(topRadius,radius,height,20),material,position);
}
function torus(parent,position,radius,tube,material) {
  return detailMesh(parent,new THREE.TorusGeometry(radius,tube,8,28),material,position);
}
function lineTube(parent,points,radius,material) {
  const shape=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),18,radius,8);
  return detailMesh(parent,shape,material,[0,0,0]);
}
function placed(id,position,rotation=0) {
  const g=roomGroup(id);
  g.position.set(...position);
  g.rotation.y=rotation;
  return g;
}
function picture(parent,position,w,h,texture) {
  const mesh=detailMesh(parent,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture}),position);
  mesh.castShadow=false;
  return mesh;
}
function noteArtwork(title,lines) {
  return canvasTexture(720,460,(ctx,w,h)=>{
    ctx.fillStyle='#efe1be';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#8c7657';ctx.lineWidth=4;ctx.strokeRect(16,16,w-32,h-32);
    printLine(ctx,title,w/2,75,47,'#41362b',w-78);
    ctx.fillStyle='#af9169';ctx.fillRect(74,114,w-148,3);
    const spacing=Math.min(86,244/Math.max(1,lines.length-1));
    const center = chapter.style==='observatory' && title===chapter.clue[0] ? 235 : 282;
    lines.forEach((value,i)=>printLine(ctx,value,w/2,center+(i-(lines.length-1)/2)*spacing,
      /[\p{L}]/u.test(value)?40:62,'#203a3a',w-72));
  }).texture;
}
function buildShell() {
  const m=chapterMaterials;
  const floor=roomGroup('floor'),north=roomGroup('north'),west=roomGroup('west'),south=roomGroup('south'),east=roomGroup('east');
  box(floor,[0,-.17,0],[6.36,.27,5.55],m.dark);
  box(floor,[0,-.29,0],[6.49,.07,5.68],m.brass);
  const tile=chapter.style==='kitchen'||chapter.style==='archive';
  for(let i=0;i<12;i++) for(let j=0;j<(tile?10:4);j++){
    const count=tile?10:4, width=6.30/12, depth=5.48/count;
    box(floor,[-3.15+(i+.5)*width,-.02,-2.74+(j+.5)*depth],
      [width-.012,.065,depth-.012],m.floor[(i*7+j*(tile?1:13))%m.floor.length]);
  }
  for(const board of floor.children)board.userData.joinery=true;
  function wall(parent,position,width,rotation,door=false) {
    const model=new THREE.Group();
    model.position.set(...position);
    model.rotation.y=rotation;
    parent.add(model);
    const run=(x,width)=>{
      box(model,[x,1.59,0],[width,3.18,.14],m.wall);
      box(model,[x,.42,.085],[width,.82,.057],m.trim);
      for(const y of [.08,.87,3.12])box(model,[x,y,.11],[width,.09,.10],m.wood);
      for(let offset=-width/2+.25;offset<width/2-.08;offset+=.36)
        box(model,[x+offset,.45,.121],[.022,.64,.018],m.brass);
    };
    if(!door) run(0,width);
    else {
      run(-2.10,1.26);run(1.50,2.51);
      box(model,[-.63,2.99,0],[1.92,.38,.14],m.wall);
      box(model,[0,3.12,.1],[width,.09,.10],m.wood);
    }
  }
  wall(north,[0,0,-2.70],6.34,0);
  wall(south,[0,0,2.70],6.34,Math.PI);
  wall(west,[-3.14,0,0],5.54,Math.PI/2);
  wall(east,[3.12,0,0],5.54,-Math.PI/2,true);

}
function buildWindow() {
  const m=chapterMaterials;
  const panel=placed('window',[-1.57,1.98,-2.56]);
  box(panel,[0,0,.026],[2.30,1.66,.12],m.wood);
  const art=picture(panel,[0,0,.097],2.08,1.45,null);
  art.material.color.set(0xbdd1cb);
  new THREE.TextureLoader().load(byId('windowView').querySelector('img').src,image=>{
    image.encoding=THREE.sRGBEncoding;
    image.repeat.y=.54;
    image.offset.y=.30;
    art.material.map=image;
    art.material.color.set(0xffffff);
    art.material.needsUpdate=true;
    needsShadow=true;
  });
  for (const x of [-1.06,0,1.06]) box(panel,[x,0,.124],[.073,1.52,.083],m.trim);
  for (const y of [-.72,.15,.73]) box(panel,[0,y,.126],[2.2,.059,.089],m.trim);
  box(panel,[0,-.78,.24],[2.36,.11,.41],m.wood);
  for(const x of [-.28,.28]) box(panel,[x,-.12,.179],[.04,.13,.06],m.brass);
  if(['kitchen','studio','printshop'].includes(chapter.style)) {
    const cloth=roomMaterial(chapter.palette[3],0,.94);
    lineTube(panel,[[-1.18,.83,.21],[0,.83,.21],[1.18,.83,.21]],.025,m.brass);
    for(const direction of [-1,1]) for(let i=0;i<7;i++)
      lowOval(panel,[direction*(.94+i*.044),.16,.19+(i%2)*.021],[.055,.66,.054],cloth);
  }
  chapterControls.push(()=>bindControl(panel,'window','Посмотреть в окно',openWindowView));
}
function buildDoor() {
  const m=chapterMaterials;
  const frame=placed('exitFrame',[2.94,1.37,-.63],-Math.PI/2);
  for(const x of [-.82,.82]) box(frame,[x,0,0],[.15,2.78,.19],m.wood);
  box(frame,[0,1.36,0],[1.79,.15,.20],m.wood);
  box(frame,[0,-1.34,.04],[1.75,.08,.21],m.brass);
  const hinge=placed('exitDoor',[2.92,1.35,-1.43],-Math.PI/2);
  box(hinge,[.78,0,.01],[1.50,2.58,.15],m.accent);
  for(let i=0;i<7;i++)box(hinge,[.15+i*.21,0,.089],[.021,2.44,.014],m.wood);
  for(const y of [-.91,.90])box(hinge,[.78,y,.113],[1.47,.104,.09],m.dark);
  for(const y of [-.91,.90])for(const x of [.20,1.37]){
    const rivet=cylinder(hinge,[x,y,.172],.027,.023,m.brass);rivet.rotation.x=Math.PI/2;
  }
  box(hinge,[1.34,-.03,.13],[.20,.31,.095],m.brass);
  const keyhole=cylinder(hinge,[1.34,-.065,.194],.042,.035,m.dark);
  keyhole.rotation.x=Math.PI/2;
  chapterControls.push(()=>controlBox('exitDoor','exit',[1.34,-.03,.21],[.29,.40,.12],
    'Применить ключ',()=>useAt('key'),()=>held('key')));
  chapterControls.push(()=>bindControl(hinge,'exit','Посмотреть финал',showVictory,()=>game.won));
}
function chapterItem(part,parent,position) {
  const model=new THREE.Group();
  model.position.set(...position);
  parent.add(model);
  const m=chapterMaterials;
  if(!part) {
    const ring=torus(model,[-.09,0,0],.065,.019,m.brass);ring.rotation.x=Math.PI/2;
    box(model,[.04,0,0],[.19,.034,.046],m.brass);
    box(model,[.11,0,.03],[.033,.035,.071],m.brass);
    return model;
  }
  if(chapter.style==='kitchen') {
    box(model,[0,.02,0],[.31,.062,.071],m.brass);
    for(const x of [-.13,.13])box(model,[x,-.018,0],[.038,.106,.066],m.wood);
  } else if(chapter.style==='archive') {
    const prism=detailMesh(model,new THREE.CylinderGeometry(.098,.098,.25,3),m.brass,[0,0,0]);
    prism.rotation.z=Math.PI/2;
  } else if(chapter.style==='printshop') {
    box(model,[0,0,0],[.26,.051,.23],m.brass);
    for(const x of [-.075,0,.075])box(model,[x,.04,0],[.048,.043,.15],m.dark);
  } else {
    cylinder(model,[0,0,0],.108,.066,m.brass);
    cylinder(model,[0,.041,0],.063,.028,chapter.style==='observatory'?m.accent:m.dark);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      cylinder(model,[Math.sin(a)*.082,.041,Math.cos(a)*.082],.015,.024,m.dark);
    }
  }
  return model;
}
function buildPanel(id,side,position,facing,spec) {
  const model=placed(id,position,facing),m=chapterMaterials;
  box(model,[0,.04,-.035],[1.78,1.20,.27],m.wood);
  box(model,[0,.14,.12],[1.66,.91,.095],m.dark);
  box(model,[0,.639,.126],[1.85,.074,.29],m.brass);
  const canvas=canvasTexture(864,540,()=>{});
  picture(model,[0,.135,.178],1.61,.91,canvas.texture);
  const grid=spec.size && ['lights','nonogram'].includes(spec.type);
  if(grid && spec.size===5) model.scale.y = 1.48;
  const count=grid ? spec.size**2 : spec.initial?.length ?? spec.size;
  const cols=grid ? spec.size : spec.type==='order' && count===6 ? 3 : count;
  const rows=Math.ceil(count/cols);
  const stepX=spec.type==='nonogram' ? .235 : Math.min(.36,1.46/cols);
  const stepY=grid ? .70/rows : rows===1 ? .33 : .27;
  const buttonSize=Math.min(stepX*.86,stepY*.84*model.scale.y);
  const buttonHeight=buttonSize/model.scale.y;
  const cells=[];
  for(let i=0;i<count;i++){
    const x=(i%cols-(cols-1)/2)*stepX+(spec.type==='nonogram'?.118:0);
    const y=.135+((rows-1)/2-Math.floor(i/cols))*stepY-(spec.type==='nonogram'?.055:0);
    const buttonMat=roomMaterial(0x9ca380,.15,.66);
    box(model,[x,y,.213],[buttonSize,buttonHeight,.065],buttonMat);
    const label=canvasTexture(108,108,()=>{});
    picture(model,[x,y,.25],buttonSize*.93,buttonHeight*.93,label.texture);
    cells.push({x,y,buttonMat,label});
    chapterControls.push(()=>controlBox(id,id,[x,y,.262],[stepX*.93,stepY*.91,.066],
      () => t('Позиция {0}',i+1)+' · '+puzzleLabel(spec,side,i),()=>playPuzzle(side,spec,i),
      ()=>side==='first' ? !game.firstSolved : game.engineRun && !game.secondSolved));
  }
  box(model,[0,-.456,.105],[.75,.245,.21],m.dark);
  const hatch=box(model,[0,-.454,.244],[.78,.251,.086],m.trim);
  const collectible=chapterItem(side==='first',model,[0,-.451,.235]);
  if(side==='first'){sourceHatch=hatch;partModel=collectible;}else{keyHatch=hatch;keyModel=collectible;}
  chapterControls.push(()=>controlBox(id,id,[0,-.44,.305],[.36,.19,.15],
    side==='first'?'Взять деталь':'Взять ключ',()=>take(side==='first'?'part':'key'),
    ()=>side==='first' ? game.firstSolved&&!game.partFound : game.secondSolved&&!game.keyFound));
  puzzlePanels[side]={canvas,cells,spec};
}
function paintChapterPanel(id) {
  const {canvas,cells,spec}=puzzlePanels[id];
  const {ctx,w,h,texture}=canvas;
  const complete=game[id+'Solved'], powered=id==='first'||game.engineRun;
  ctx.fillStyle=powered?'#283c3f':'#293239';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#b59563';ctx.lineWidth=3;ctx.strokeRect(11,11,w-22,h-22);
  const toX=x=>w*(x/1.61+.5);
  const toY=y=>h*(.5-(y-.135)/.91);
  if (spec.type==='nonogram') {
    for(let i=0;i<spec.size;i++){
      printLine(ctx,runLengths(spec.target.slice(i*spec.size,(i+1)*spec.size)),82,toY(cells[i*spec.size].y),37,'#f5dbad',116);
      printLine(ctx,runLengths(spec.target.filter((_,index)=>index%spec.size===i)),toX(cells[i].x),48,37,'#f5dbad',110);
    }
  } else {
    const caption=spec.type==='flow'?'↻   1 →':spec.type==='coupled'?'↻   +1 →':spec.type==='lights'?'✚':
      spec.type==='swap'?'⇄':spec.type==='order'?'→':'';
    if(caption) printLine(ctx,caption,w/2,spec.type==='lights'?38:60,spec.type==='lights'?36:55,'#ecd3a4');
    if(spec.type==='order'){
      for(let i=0;i<spec.target.length;i++){
        ctx.fillStyle=i<game[id]?'#8fdfb3':'#567070';
        ctx.beginPath();ctx.arc(w/2+(i-(spec.target.length-1)/2)*35,h-47,8,0,Math.PI*2);ctx.fill();
      }
    }
    if(chapter.style==='printshop'&&id==='second'){
      ['ВЕРХ','НИЗ','ЛЕВО','ПРАВО'].forEach((value,i)=>printLine(ctx,value,toX(cells[i].x),120,42,'#ffe1a9',168));
    }
    if(spec.type==='flow'){
      cells.forEach(({x},i)=>{
        const cx=toX(x);
        printLine(ctx,spec.icons[i],cx,131,74,'#ffe1a9');
        for(let level=0;level<spec.limit;level++){
          ctx.fillStyle=level<game[id][i]?'#ffcd79':'#46595a';
          ctx.fillRect(cx-62+level*32,400,27,42);
        }
      });
    }
  }
  texture.needsUpdate=true;
  for(const [i,{buttonMat,label}] of cells.entries()){
    const grid=spec.type==='nonogram'||spec.type==='lights';
    const on=grid&&game[id][i], selected=pendingSwap[id]===i;
    buttonMat.color.set(complete?0x73987d:selected?0xb58a49:on?0x8dbeb0:0x516f71);
    const face=label.ctx;
    face.fillStyle=selected?'#fac775':on?'#92e2cd':powered?'#163438':'#27383b';
    face.fillRect(0,0,108,108);
    face.lineWidth=4;
    face.strokeStyle=complete?'#57a38a':selected||on?'#385451':'#b99d70';
    face.strokeRect(4,4,100,100);
    const ink=selected||on?'#102e35':'#fff0c8';
    if (powered && grid) {
      face.beginPath();face.arc(54,54,24,0,Math.PI*2);
      face.fillStyle=face.strokeStyle=ink;
      face.lineWidth=6;
      if(on)face.fill();else face.stroke();
    } else {
      printLine(face,powered?puzzleLabel(spec,id,i):'·',54,56,86,ink,84);
    }
    label.texture.needsUpdate=true;
  }
}
function furnishing(parent,x,z,w,d,height,closed=false) {
  const m=chapterMaterials;
  box(parent,[x,height,z],[w,.103,d],m.wood);
  if (closed) {
    box(parent,[x,height*.49,z],[w-.08,height-.10,d-.08],m.trim);
    for(const dx of [-.24,.24]) {
      box(parent,[x+w*dx,height*.51,z+d/2-.022],[w*.456,height*.73,.045],m.wood);
      box(parent,[x+w*dx,height*.65,z+d/2+.011],[.14,.033,.039],m.brass);
    }
  } else {
    for(const sx of [-1,1]) for(const sz of [-1,1])
      box(parent,[x+sx*(w/2-.08),height*.48,z+sz*(d/2-.08)],[.10,height,.10],m.trim);
    box(parent,[x,.28,z],[w-.10,.059,d-.10],m.wood);
  }
}
function plant(parent,x,y,z,size=1) {
  const m=chapterMaterials;
  cylinder(parent,[x,y+.11*size,z],.148*size,.22*size,m.accent,.193*size);
  cylinder(parent,[x,y+.218*size,z],.163*size,.023*size,m.dark);
  for(let i=0;i<8;i++){
    const a=i*2.39;
    const leaf=lowOval(parent,[x+Math.sin(a)*.12*size,y+(.30+.032*i)*size,z+Math.cos(a)*.13*size],
      [.058*size,.125*size,.052*size],m.leaves[i%3]);
    leaf.rotation.set(Math.sin(a)*.94,0,Math.cos(a)*.84);
  }
}
function buildFurnishings() {
  const m=chapterMaterials,n=groups.north,s=groups.south,w=groups.west,e=groups.east;
  furnishing(n,1.30,-2.14,2.46,.83,.71,chapter.style!=='observatory');
  furnishing(s,1.37,2.18,2.26,.79,.64,chapter.style==='studio');
  for(const height of [1.57,2.18]){
    box(n,[2.22,height,-2.38],[1.41,.054,.48],m.wood);
    for(const x of [1.78,2.67])box(n,[x,height-.13,-2.56],[.059,.25,.13],m.brass);
  }
  plant(n,2.25,.78,-1.98,.83);
  plant(s,2.13,.69,2.02,.87);
  plant(e,2.60,.02,1.68,1.07);
  const c=[m.accent,m.trim,m.brass,m.paper];
  const lampShade=roomMaterial(0xe4b67f,.06,.52);
  const bulb=new THREE.MeshBasicMaterial({color:0xffe6ad});
  for(const x of [chapter.style==='rail'?-2.74:-.22]){
    cylinder(n,[x,2.72,-2.36],.021,.39,m.brass);
    cylinder(n,[x,2.49,-2.36],.122,.13,lampShade,.067);
    lowOval(n,[x,2.426,-2.36],[.043,.032,.043],bulb);
  }

  switch(chapter.style){
    case 'kitchen':
      for(let i=0;i<4;i++){
        cylinder(n,[1.70+i*.27,2.33,-2.38],.100,.22,c[i],.105);
        cylinder(n,[1.70+i*.27,2.46,-2.38],.107,.046,m.brass);
      }
      box(s,[2.07,.75,2.37],[.66,.14,.24],m.paper);
      for(let i=0;i<3;i++)lowOval(s,[1.96+i*.117,.87,2.35],[.075,.07,.07],c[i]);
      box(w,[-2.73,.46,1.57],[.67,.88,1.24],m.dark);
      box(w,[-2.71,.94,1.57],[.70,.10,1.26],m.paper);
      for(const x of [-2.90,-2.53])for(const z of [1.32,1.80]){
        cylinder(w,[x,1.011,z],.101,.027,m.dark);
        torus(w,[x,1.035,z],.078,.011,m.brass).rotation.x=Math.PI/2;
      }
      cylinder(w,[-2.72,1.04,1.78],.154,.071,m.trim,.17);
      box(w,[-2.51,1.064,1.78],[.22,.032,.052],m.wood);
      break;
    case 'rail':
      for(let i=0;i<3;i++) {
        const board=noteArtwork(['07:10','08:40','10:15'][i],['◉','────────']);
        picture(w,[-2.96,2.12,1.05+i*.38],.29,.40,board).rotation.y=Math.PI/2;
      }
      for(let i=0;i<2;i++){
        box(s,[2.26,.24+i*.22,1.72],[.53,.20,.43],c[i]);
        torus(s,[2.26,.24+i*.22,1.48],.060,.013,m.brass);
      }
      const clock=cylinder(n,[-.10,2.51,-2.50],.22,.11,m.paper);
      clock.rotation.x=Math.PI/2;
      box(n,[-.10,2.57,-2.428],[.022,.15,.014],m.dark).rotation.z=.62;
      box(n,[-.16,2.50,-2.424],[.118,.019,.016],m.dark);
      break;
    case 'studio':
      for(let i=0;i<4;i++){
        const reel=cylinder(s,[1.95+i*.25,1.81,2.49],.104,.065,c[i]);
        reel.rotation.x=Math.PI/2;
      }
      for(let i=0;i<3;i++)box(n,[1.75+i*.27,2.30,-2.38],[.22,.19,.25],m.dark);
      box(e,[2.63,.32,1.33],[.70,.49,1.46],m.accent);
      box(e,[2.91,.73,1.33],[.23,.62,1.47],m.accent);
      for(const z of [.99,1.67]){
        lowOval(e,[2.61,.62,z],[.23,.102,.31],m.trim);
        lowOval(e,[2.82,.88,z],[.106,.198,.257],m.paper).rotation.x=.20;
      }
      break;
    case 'observatory':
      for(let i=0;i<4;i++){
        torus(n,[1.73+i*.28,2.28,-2.28],.105,.016,m.brass);
        cylinder(n,[1.73+i*.28,2.23,-2.28],.061,.12,m.accent);
      }
      box(s,[1.86,.94,2.37],[.65,.43,.14],m.dark);
      for(let i=0;i<4;i++)cylinder(s,[1.62+i*.15,1.07,2.27],.051,.18,m.paper);
      for(const dx of [-.89,.89]){
        lineTube(n,[[dx,2.62,-2.43],[dx*.69,2.86,-2.44],[0,2.97,-2.47]],.032,m.brass);
      }
      break;
    default:
      for(let i=0;i<5;i++){
        box(n,[1.72+i*.24,2.26,-2.34],[.195,.145,.29],c[i%4]);
        box(n,[1.72+i*.24,2.35,-2.34],[.16,.031,.24],m.paper);
      }
      for(let i=0;i<3;i++)box(s,[2.18,.72+i*.038,2.23],[.55,.028,.36],m.paper).rotation.y=.11*i;
  }
}
function buildClue() {
  const m=chapterMaterials;
  const clue=placed('clue',[.62,1.78,-2.51]);
  box(clue,[0,0,.03],[1.40,.97,.12],m.wood);
  picture(clue,[0,0,.098],1.29,.86,noteArtwork(chapter.clue[0],chapter.clue.slice(1)));
  for(const x of [-.65,.65]){const stud=cylinder(clue,[x,.43,.105],.020,.028,m.brass);stud.rotation.x=Math.PI/2;}
}
function buildMachine() {
  const m=chapterMaterials,device=roomGroup('machine');
  furnishing(device,.78,.16,2.22,1.08,.67,false);
  box(device,[.77,.76,.14],[1.26,.16,.78],m.dark);
  const visual=new THREE.Group();
  visual.position.set(.82,.92,-.03);
  device.add(visual);
  animatedMachine=new THREE.Group();visual.add(animatedMachine);
  if(chapter.style==='rail') {
    for(const z of [-.32,-.06])box(device,[.75,.850,z],[2.13,.04,.034],m.brass);
    for(let i=0;i<11;i++)box(device,[-.28+.204*i,.825,-.19],[.078,.028,.39],m.wood);
    animatedMachine.position.set(-.71,0,-.17);
    box(animatedMachine,[0,0,0],[.47,.14,.26],m.accent);
    box(animatedMachine,[-.08,.16,0],[.19,.25,.28],m.trim);
    const boiler=cylinder(animatedMachine,[.11,.115,0],.088,.30,m.accent);
    boiler.rotation.z=Math.PI/2;
    cylinder(animatedMachine,[.22,.23,0],.034,.14,m.dark);
    for(const x of [-.17,.16])for(const z of [-.15,.15]){
      const wheel=cylinder(animatedMachine,[x,-.047,z],.068,.038,m.brass);
      wheel.rotation.x=Math.PI/2;
      if(x>0 && z>0) railWheel=wheel;
    }
    railStop=box(device,[1.48,.93,-.20],[.15,.174,.26],m.wood);
  } else if(chapter.style==='observatory'||chapter.style==='archive') {
    cylinder(visual,[0,-.04,0],.19,.18,m.brass);
    const tube=cylinder(animatedMachine,[0,.2,0],.115,.72,m.trim,.155);
    tube.rotation.z=Math.PI/2-.26;
    for(const x of [-.24,.22]){
      const cuff=cylinder(animatedMachine,[x,.2+x*.26,0],.159,.062,m.brass);cuff.rotation.z=Math.PI/2-.26;
    }
  } else if(chapter.style==='studio') {
    box(visual,[0,.11,0],[.67,.29,.42],m.trim);
    for(const x of [-.16,.17]){
      const wheel=cylinder(animatedMachine,[x,.43,0],.148,.067,m.brass);wheel.rotation.x=Math.PI/2;
      for(let i=0;i<5;i++){const a=i*1.257,cut=cylinder(animatedMachine,[x+.101*Math.cos(a),.43+.101*Math.sin(a),.047],.022,.023,m.dark);cut.rotation.x=Math.PI/2;}
    }
  } else {
    box(visual,[0,.13,0],[.79,.38,.53],m.trim);
    box(animatedMachine,[0,.37,0],[.68,.084,.44],m.brass);
    for(const x of [-.35,.35])box(visual,[x,.25,-.19],[.058,.48,.06],m.brass);
  }
  if(railWheel) {
    const axle=cylinder(device,[.27,.873,-.043],.033,.079,m.brass);
    axle.rotation.x=Math.PI/2;
  } else {
    cylinder(device,[.42,.854,.31],.090,.061,m.brass);
    cylinder(device,[.42,.887,.31],.048,.020,m.dark);
  }
  installedModel=railWheel ?? chapterItem(true,device,[.42,.916,.31]);
  cylinder(device,[1.22,.845,.33],.124,.043,m.brass);
  cylinder(device,[1.22,.882,.33],.097,.064,roomMaterial(0xba391f));
  const symbol=canvasTexture(128,128,c=>{
    c.strokeStyle='#fff4c9';c.lineWidth=11;c.lineCap='round';
    c.beginPath();c.arc(64,68,39,-.27*Math.PI,1.27*Math.PI);c.stroke();
    c.beginPath();c.moveTo(64,12);c.lineTo(64,60);c.stroke();
  }).texture;
  detailPlane(device,1.22,.916,.33,.15,.15,symbol,0,true).rotation.x=-Math.PI/2;
  const resultPaper=noteArtwork(chapter.reveal[0],chapter.reveal.slice(1));
  outputCard=placed('printout',stations.printout[1]);
  picture(outputCard,[0,0,0],.88,.56,resultPaper).rotation.x=-Math.PI*.17;
  chapterControls.push(()=>controlBox('machine','machine',railWheel?[.27,.901,-.02]:[.42,.933,.31],
    [.29,.19,.23],'Установить деталь',
    ()=>useAt('part'),()=>held('part')));
  chapterControls.push(()=>controlBox('machine','machine',[1.22,.91,.33],[.22,.19,.22],'Запустить устройство',()=>{
    game.engineRun=true;playEffect(chapter.style==='rail'?'drawer':'switch');update();
  },()=>game.installed&&!game.engineRun));
}
function buildKeepsake() {
  const m=chapterMaterials, object=placed('keepsake',[1.75,.763,-1.82]);
  switch(chapter.style) {
    case 'kitchen':
      lowOval(object,[0,.19,0],[.19,.185,.16],m.accent);
      cylinder(object,[0,.37,0],.09,.14,m.brass,.119);
      torus(object,[.16,.23,0],.098,.023,m.brass);
      break;
    case 'rail':
      box(object,[0,.14,0],[.49,.27,.25],m.wood);
      for(const x of [-.17,.17])box(object,[x,.16,.13],[.035,.25,.03],m.brass);
      torus(object,[0,.28,0],.081,.018,m.trim);
      break;
    case 'studio':
      lowOval(object,[0,.15,0],[.16,.16,.135],m.paper);
      lowOval(object,[0,.35,0],[.135,.13,.115],m.accent);
      for(const x of [-.070,.070]) lowOval(object,[x,.485,0],[.036,.12,.038],m.accent).rotation.z=x*3;
      break;
    case 'observatory':
      cylinder(object,[0,.08,0],.165,.135,m.brass);
      cylinder(object,[0,.153,0],.127,.037,m.paper);
      box(object,[0,.181,0],[.022,.021,.206],m.accent).rotation.y=.67;
      break;
    case 'printshop':
      box(object,[0,.08,0],[.41,.13,.32],m.paper);
      for(const y of [.018,.149])box(object,[0,y,0],[.44,.032,.35],m.accent);
      break;
    default:
      cylinder(object,[0,.08,0],.164,.137,m.wood,.128);
      lowOval(object,[0,.19,0],[.08,.12,.073],m.brass);
  }
  if(chapter.style==='rail') hidePaintingFragment('keepsake',object,[.052,.124,-.137],'back');
  else if(chapter.style==='studio') hidePaintingFragment('keepsake',object,[.025,.147,-.142],'back');
  else if(chapter.style!=='archive') hidePaintingFragment('keepsake',object,[0,-.008,0]);
  chapterControls.push(()=>bindControl(object,'keepsake','Потрогать',()=>playEffect(chapter.style==='studio'?'tap-b':'tap-a')));
}
function toggleAmbience() {
  game.ambienceOn=!game.ambienceOn;
  playEffect('switch');
  update();
}
function buildAmbience() {
  const m=chapterMaterials,node=placed('ambience',[1.65,.72,1.94],Math.PI);
  if(chapter.style==='studio') {
    box(node,[.05,.41,-.09],[.75,.53,.20],m.dark);
    const tvArt=canvasTexture(420,265,(ctx,w,h)=>{
      ctx.fillStyle='#252d35';ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#ffc887';ctx.beginPath();ctx.arc(w*.63,h*.32,35,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#7fa0a1';ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(122,110);
      ctx.lineTo(200,191);ctx.lineTo(315,119);ctx.lineTo(w,198);ctx.lineTo(w,h);ctx.fill();
    });
    ambientPicture=picture(node,[.025,.42,.015],.60,.412,tvArt.texture);
    box(node,[.39,.06,.24],[.14,.069,.29],m.trim);
    cylinder(node,[.39,.111,.17],.038,.035,m.accent);
  } else {
    cylinder(node,[0,.045,0],.19,.078,m.dark);
    cylinder(node,[0,.25,0],.041,.41,m.brass);
    const grille=torus(node,[0,.51,0],.236,.020,m.brass);
    ambientMoving=new THREE.Group();ambientMoving.position.set(0,.51,.035);node.add(ambientMoving);
    for(let i=0;i<4;i++){
      const blade=new THREE.Group();blade.rotation.z=i*Math.PI/2;ambientMoving.add(blade);
      lowOval(blade,[.103,0,0],[.103,.043,.014],m.trim);
    }
    fanSwitch=new THREE.MeshBasicMaterial({color:0xb75032});
    cylinder(node,[.09,.10,.03],.031,.057,fanSwitch);
  }
  if (chapter.style==='studio') chapterControls.push(()=>controlBox('ambience','ambience',[.39,.123,.17],
    [.15,.14,.17],'Включить или выключить',toggleAmbience));
}
function prepareModels() {
  const [wood,wall,paper,accent,trim]=chapter.palette;
  chapterMaterials={wood:roomMaterial(wood),wall:roomMaterial(wall),paper:roomMaterial(paper),
    accent:roomMaterial(accent,.08),trim:roomMaterial(trim),brass:roomMaterial(0xac8c58,.45,.43),
    dark:roomMaterial(0x243439,.2),floor:(chapter.style==='kitchen'?[0xe1bb8d,0xc58461,0xe5c493,0xd1936d]:
      chapter.style==='archive'?[0x594944,0x705543,0x845d49,0x67493e]:[wood,0x946043,0xa9744d,0x815239]).map(color=>roomMaterial(color)),
    leaves:[0x58754e,0x658654,0x386f59].map(color=>roomMaterial(color))};
  buildShell();
  buildFurnishings();
  buildClue();
  buildWindow();
  buildDoor();
  buildPanel('source','first',[-2.91,1.42,-.60],Math.PI/2,chapter.first);
  buildPanel('lock','second',[-.95,1.48,2.46],Math.PI,chapter.second);
  buildMachine();
  buildKeepsake();
  buildAmbience();
  const evidenceSpots = {
    kitchen:['machine',[.06,.727,.51],[-Math.PI/2,0,-.18],.29],
    rail:['machine',[1.55,.727,.52],[-Math.PI/2,0,.18],.38],
    studio:['ambience',[-.28,-.022,.028],[-Math.PI/2,0,-.20],.34],
    observatory:['clue',[.46,-.283,.11],[0,0,-.10],.33],
    printshop:['machine',[.06,.727,.48],[-Math.PI/2,0,.12],.40],
  };
  const spot = evidenceSpots[chapter.style];
  if (spot) {
    const [station,position,rotation,width] = spot;
    placeCaseEvidence(station,groups[station],position,rotation,width);
  }
  equipmentMotion.value=Number(game.engineRun);
}
function prepareControls() { for(const setupControl of chapterControls) setupControl(); }
function heldModel(item) { return item==='part'?partModel:keyModel; }
function updateRoom() {
  paintChapterPanel('first');
  paintChapterPanel('second');
  partModel.visible=game.firstSolved&&!game.partFound;
  keyModel.visible=game.secondSolved&&!game.keyFound;
  installedModel.visible=game.installed;
  if(ambientPicture) ambientPicture.visible=game.ambienceOn;
  if(ambientMoving) {
    fanSwitch.color.set(game.ambienceOn ? 0x84f6bc : 0xb75032);
    if(reducedMotion) ambientMoving.rotation.z=game.ambienceOn ? .62 : 0;
  }
  needsShadow=true;
}
function updateModels(ease) {
  const shifted=[
    approach(sourceHatch.position,'y',game.firstSolved?-.705:-.454,ease),
    approach(keyHatch.position,'y',game.secondSolved?-.705:-.454,ease),
    approach(groups.exitDoor.rotation,'y',game.won?-.10:-Math.PI/2,ease),
    approach(equipmentMotion,'value',Number(game.engineRun),ease*.32),
  ].some(Boolean);
  if(shifted)needsShadow=true;
  const progress=THREE.MathUtils.smoothstep(equipmentMotion.value,0,1);
  outputCard.visible=game.engineRun&&progress>.50;
  if(chapter.style==='rail') {
    animatedMachine.position.x=-.71+1.36*progress;
    railStop.position.x=1.48+.38*THREE.MathUtils.smoothstep(progress,.86,1);
    railStop.rotation.z=-.75*THREE.MathUtils.smoothstep(progress,.91,1);
    outputCard.visible=game.engineRun&&progress>.94;
  }
  else if(['observatory','archive','studio'].includes(chapter.style)) animatedMachine.rotation.y=progress*.67;
  else animatedMachine.position.y=-.117*Math.sin(progress*Math.PI);
  if(ambientMoving && game.ambienceOn && !reducedMotion){
    ambientMoving.rotation.z=performance.now()*.008;
    needsShadow=true;
  }
}

// The working areas follow the trade of the previous occupant. Optional
// mechanisms respond directly in the room and have no campaign save flags.
function chapterDrawers(){
  const m=chapterMaterials;
  const unit=furnishingStation('files','Картотека','west',[-2.685,.422,-.60],Math.PI/2,[1.108,.663],6);
  const count=roomId==='archive'||roomId==='printshop'?4:3;
  const columns=roomId==='archive'?5:3;
  const dy=.681/count,dx=1.622/columns;
  const drawers=[];
  interiorGestures.add('files');
  inspectionForeground.files=['machine','printout','cushion'];
  for(const height of [-.362,.376])block(unit,0,height,0,1.803,.066,.671,timber.oak,.01);
  for(const x of [-.843,.843])block(unit,x,0,0,.056,.686,.628,timber.dark);
  block(unit,0,0,-.303,1.688,.668,.047,timber.dark);
  for(let i=1;i<count;i++)block(unit,0,dy*(count*.5-i),0,1.644,.011,.635,timber.dark);
  for(let i=1;i<columns;i++)block(unit,dx*(columns*.5-i),0,0,.014,.683,.635,timber.dark);
  for(let i=0;i<columns*count;i++){
    const drawer=partGroup(unit,dx*(i%columns-(columns-1)*.5),((count-1)*.5-Math.floor(i/columns))*dy);
    block(drawer,0,0,.302,dx-.017,dy-.012,.066,i%2?m.trim:m.wood,.012);
    block(drawer,0,-dy*.386,.036,dx-.029,.022,.517,timber.oak);
    for(const s of [-1,1])block(drawer,s*(dx*.5-.025),-.008,.043,.027,dy*.777,.515,timber.dark);
    block(drawer,0,-.031,.126,dx*.745,.06,.287,i%3?m.paper:m.accent);
    block(drawer,0,0,.347,dx*.493,.076,.027,timber.brass,.008);
    block(drawer,0,.014,.366,dx*.382,.035,.01,0xe5ca89);
    block(drawer,0,-.033,.387,dx*.31,.018,.062,timber.dark,.008);
    drawers.push(drawer);
  }
  slidingDrawers('files',drawers,.338);
}
function harbourPrint(parent,x,y,z,width,height,index=0) {
  const frame=partGroup(parent,x,y,z);
  block(frame,0,0,0,width+.087,height+.089,.053,timber.dark,.014);
  block(frame,0,0,.031,width+.037,height+.04,.017,timber.ivory);
  const picture=canvasTexture(360,414,(c,w,h)=>{
    const sunset=index%2===0;
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,sunset?'#345875':'#1c2943');
    g.addColorStop(.59,sunset?'#f8b969':'#749092');g.addColorStop(1,'#314450');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#ffe0a6';c.beginPath();c.arc(sunset?113:244,118,54,0,tau);c.fill();
    for(let i=0;i<3;i++){
      c.fillStyle=['#7b7971','#45606b','#223946'][i];
      c.beginPath();c.moveTo(0,h);for(let n=0;n<11;n++)
        c.lineTo(n*36,187+i*47+56*Math.sin(index+n*.84+i*4)+19*Math.cos(i+n*1.713));
      c.lineTo(w,h);c.fill();
    }
    c.fillStyle='#3b6773';c.fillRect(0,302,w,112);
    for(let i=0;i<27;i++){
      c.fillStyle=i%2?'#aac2a5':'#eec180';c.fillRect((i*177)%w,307+(i*37)%95,15+i%3*13,3);
    }
    c.fillStyle='#ead2ab';c.beginPath();c.moveTo(212,242);c.lineTo(232,242);
    c.lineTo(240,304);c.lineTo(203,304);c.fill();
    c.fillStyle='#c56432';c.fillRect(200,231,42,16);
  }).texture;
  detailPlane(frame,0,0,.043,width,height,picture);
  return frame;
}
function featureStation(label,y,z,offset=.13){
  let active=false,turns=0;
  const group=furnishingStation('feature',label,'west',[-2.931+offset,y,z],Math.PI/2,[.94,.96],3,()=>{
    active=!active;turns++;
    playEffect(({kitchen:'switch',rail:'bell',studio:'switch',observatory:'tap-b',printshop:'drawer',archive:'drawer'})[roomId]);
    needsShadow=true;
  });
  furnitureReset.push(()=>{active=false;turns=0});
  return {group,animate(step){furnishings.push((ease,now)=>step(active,turns,ease,now))}};
}
function dressKitchen(){
  const {dark,brass,patina}=timber;
  const {group:g,animate}=featureStation('Приподнять крышку',1.125,1.56,.189);
  spool(g,0,.053,0,.251,.274,0xb64228,.272);
  for(const s of [-1,1])block(g,s*.299,.103,0,.135,.056,.085,dark,.018);
  spool(g,0,.193,0,.276,.041,brass);
  spool(g,0,.218,0,.236,.009,0xcf5c22);
  const lid=partGroup(g,0,.227,0);
  spool(lid,0,0,0,.27,.078,patina,.138);
  spool(lid,0,.074,0,.056,.077,brass);
  const steam=[];
  for(let i=0;i<3;i++){
    const curl=piping(g,[[-.092+i*.087,.222,0],[-.039+i*.087,.37,0],[-.114+i*.087,.523,0],[-.061+i*.087,.663,0]],
      .012,new THREE.MeshBasicMaterial({color:0xffe6c6,transparent:true,opacity:.72,depthWrite:false}));
    steam.push(curl);
  }
  animate((active,_,ease)=>{
    for(const curl of steam)curl.visible=active;
    return [approach(lid.position,'x',active?.32:0,ease),approach(lid.position,'y',active?.696:.227,ease),
      approach(lid.rotation,'z',active?-.72:0,ease)].some(Boolean);
  });
  const stove=partGroup(groups.west,-2.974,0,1.56,Math.PI/2);
  block(stove,0,.47,.621,1.032,.659,.055,0x263e42,.025);
  block(stove,0,.472,.654,.882,.458,.026,0x151f2a);
  block(stove,0,.806,.684,.915,.067,.071,brass,.022);
  block(stove,0,2.44,0,1.318,.067,.145,dark);
  for(let i=-1;i<=1;i++){
    const x=i*.397;
    spool(stove,x,2.231,.12,.021,.473,brass);
    spool(stove,x,1.946,.135,.174,.062,[0xb56130,0x36454c,0xcc8742][i+1]).rotation.x=Math.PI/2;
    spool(stove,x,1.946,.168,.139,.032,0x614133).rotation.x=Math.PI/2;
  }
  const kitchen=partGroup(groups.south,1.513,1.965,2.511,Math.PI);
  for(const y of [0,.541]){
    block(kitchen,0,y,0,1.863,.074,.393,timber.oak,.015);
    for(let i=0;i<6;i++){
      const x=-.729+i*.29;
      spool(kitchen,x,y+.183,.063,.112,.29,[0xbb5933,0xe0c489,0x6a8c63,0xac6a39][(i+(y?2:0))%4]);
      spool(kitchen,x,y+.347,.063,.094,.069,dark);
      block(kitchen,x,y+.186,.175,.132,.093,.017,0xefd4a4);
    }
  }
  const oven=groups.machine;
  block(oven,.82,.992,.241,.624,.247,.067,dark,.017);
  block(oven,.82,.991,.281,.524,.179,.032,0x20232b);
  block(oven,.82,1.135,.3,.519,.03,.044,brass);
  const light=aura(oven,[.82,.972,.306],.456,.158,0xff6821,.95);
  furnishings.push(()=>{light.visible=game.engineRun;return false});
}
function dressRail(){
  const {dark,brass,oak}=timber;
  const {group:g,animate}=featureStation('Перевести семафор',1.519,1.981,.106);
  spool(g,0,-.102,0,.052,2.138,dark);
  spool(g,0,-1.152,0,.189,.12,brass);
  block(g,0,.53,0,.248,.649,.214,dark,.077);
  const lights=[];
  for(const y of [.663,.392]){
    const bulb=new THREE.MeshBasicMaterial();
    spool(g,0,y,.126,.091,.045,bulb).rotation.x=Math.PI/2;lights.push(bulb);
  }
  const arm=partGroup(g,0,.912,.034);
  block(arm,.484,0,0,1.014,.139,.071,0xbc3c20,.035);
  for(const x of [.754,.868])block(arm,x,0,.04,.055,.134,.015,0xffdda3);
  animate((active,_,ease)=>{
    lights[0].color.set(active?0x311e13:0xff270d);lights[1].color.set(active?0x17ff73:0x192d26);
    return approach(arm.rotation,'z',active?-.71:0,ease*.71);
  });
  const rack=partGroup(groups.south,1.414,2.204,2.412,Math.PI);
  block(rack,0,0,0,2.34,.067,.412,oak);
  for(let i=0;i<3;i++){
    const x=i*.701-.712;
    block(rack,x,.277,0,.631,.47,.413,[0x905738,0x255050,0xb57435][i],.049);
    for(const s of [-.184,.184])block(rack,x+s,.275,0,.048,.482,.429,dark,.008);
    piping(rack,[[x-.103,.491,0],[x-.069,.584,0],[x+.069,.584,0],[x+.103,.491,0]],.019,brass);
  }
  const track=groups.machine;
  for(const z of [-.31,-.063])
    block(track,1.176,.851,z,.028,.058,.035,0x36332f);
  for(const x of [-.024,.082])block(animatedMachine,x,.172,.143,.091,.077,.022,0x213447);
  block(animatedMachine,-.072,.314,0,.316,.063,.366,0x362b26,.012);
}
function dressStudio(){
  const {dark,brass,patina}=timber;
  const {group:g,animate}=featureStation('Прожектор',1.411,1.622,.248);
  for(const x of [-.354,.354])block(g,x*.51,-.709,0,.065,1.421,.068,dark).rotation.z=x*.74;
  spool(g,0,-.588,-.088,.032,1.428,brass).rotation.x=.29;
  const head=partGroup(g,0,.159,0,.32);
  spool(head,0,0,0,.268,.588,patina,.237).rotation.x=Math.PI/2;
  spool(head,0,0,.273,.295,.168,dark,.358).rotation.x=Math.PI/2;
  const bulb=new THREE.MeshBasicMaterial({color:0xffdd85});
  spool(head,0,0,.372,.289,.035,bulb).rotation.x=Math.PI/2;
  const beam=aura(head,[0,0,.447],1.791,1.791,0xffb875,.838);
  const pool=aura(groups.west,[-1.535,.039,1.044],2.96,1.436,0xffda73,.34,0,true);
  pool.material.blending=THREE.AdditiveBlending;
  animate((active,_,ease)=>{
    bulb.color.set(active?0xffe29c:0x51402c);
    pool.visible=active;return approach(beam.material,'opacity',active?.83:0,ease);
  });
  for (let i=0;i<3;i++)harbourPrint(groups.south,.462+i*.576,2.34+(i%2?.13:0),2.579,.412,.616,i).rotation.y=Math.PI;
  const shelf=partGroup(groups.north,.441,.814,-2.112);
  for(let i=0;i<4;i++)spool(shelf,0,.05+i*.07,0,.267,.066,i%2?patina:brass);
}
function dressObservatory(){
  const {dark,brass}=timber;
  const {group:g,animate}=featureStation('Повернуть глобус',1.482,1.524,.417);
  spool(g,0,-1.381,0,.391,.162,dark,.33);
  spool(g,0,-.971,0,.056,.756,brass);
  const arc=detailMesh(g,new THREE.TorusGeometry(.637,.035,9,46),brass,[0,0,0]);
  arc.rotation.y=.27;
  const axis=partGroup(g);
  axis.rotation.z=-.42;
  const art=canvasTexture(768,384,(c,w,h)=>{
    c.fillStyle='#1b3e63';c.fillRect(0,0,w,h);
    c.strokeStyle='#5e92a1';c.lineWidth=1;
    for(let x=0;x<w;x+=48)for(let y=0;y<h;y+=48)c.strokeRect(x,y,48,48);
    for(let i=0;i<170;i++){
      c.fillStyle=i%4?'#fff5cd':'#edb968';c.beginPath();
      c.arc((i*167+29*i*i)%w,(i*45.67+4.41*i*i)%h,1+i%4,0,tau);c.fill();
    }
    c.strokeStyle='#e7b750';c.lineWidth=5;c.beginPath();for(let x=0;x<w;x++)c.lineTo(x,192+58*Math.cos(x*tau/w));c.stroke();
  }).texture;
  const globe=detailMesh(axis,new THREE.SphereGeometry(.539,36,24),new THREE.MeshStandardMaterial({map:art,roughness:.43}),[0,0,0]);
  animate((_,turns,ease)=>approach(globe.rotation,'y',turns*2.51,ease*.49));
  const map=partGroup(groups.south,1.24,2.125,2.55,Math.PI);
  block(map,0,0,0,1.98,1.09,.055,brass,.012);
  detailPlane(map,0,0,.032,1.89,.991,art);
}
function dressPrintRoom(){
  const {dark,brass}=timber;
  const index=roomId==='archive';
  const {group:g,animate}=featureStation(index?'Картотека':'Пробные оттиски',1.514,1.563,.108);
  if(index){
    block(g,0,-.085,-.028,1.531,2.792,.411,dark);
    for(let i=0;i<6;i++){
      const y=-1.342+i*.491;
      block(g,0,y,.051,1.48,.045,.528,timber.oak);
      for(let j=0;j<7&&i<5;j++){
        const folder=partGroup(g,-.595+j*.197,y+.235,.087);
        block(folder,0,0,0,.162,.371,.342,[0x8c4334,0x2a5450,0x946631,0x40344a][(j+4*i+i)%4]);
        block(folder,0,.021,.178,.105,.193,.018,0xf6d199);
        block(folder,0,-.117,.18,.063,.019,.017,brass);
        if(j===3)animate((active,_,ease)=>approach(folder.position,'z',active?.364:.087,ease));
      }
    }
  }else{
    block(g,0,-.641,-.011,1.473,.097,.695,dark);
    for(const s of [-1,1])block(g,s*.58,-1.056,0,.125,.872,.38,timber.oak);
    for(let i=0;i<6;i++)block(g,0,-.549+i*.053,.081,.876,.041,.488,i%2?0xf9d99b:0xc58742).rotation.y=i*.065;
    for(const [y,n] of [[.432,1],[1.154,2]]){
      block(g,0,y,0,1.613,.023,.024,dark);
      for(let k=0;k<3;k++){
        const clip=partGroup(g,(k-1)*.494,y,.024);
        const paper=harbourPrint(clip,0,-.272,0,.328,.405,k+n);
        paper.rotation.z=(k-1)*.134;
        block(clip,0,0,.038,.06,.168,.065,brass);
        animate((active,_,ease)=>approach(clip.rotation,'x',active?-.74+.13*k:0,ease));
      }
    }
  }
  for(let i=0;i<3;i++){
    const x=.535+i*.674;
    harbourPrint(groups.south,x,2.015+i*.109,2.553,.472,.733,i).rotation.y=Math.PI;
  }
}
function dressChapter(){
  const m=chapterMaterials;
  const [trim,rug,highlight]={
    kitchen:[0x455b3b,'#933424','#e4bc73'],rail:[0x713421,'#314d59','#dc9854'],
    studio:[0x8b3836,'#7c3940','#d4945e'],observatory:[0x22465a,'#243154','#dfab54'],
    printshop:[0x25544c,'#1b4e53','#c4593c'],archive:[0x77352d,'#642e2d','#ae7d43']
  }[roomId];
  const seatPosition={kitchen:[-1.159,.022,-1.327],rail:[-1.239,.022,-1.673],studio:[-1.424,.022,-1.621],
    observatory:[-1.363,.022,-1.726],printshop:[-1.546,.022,-1.325],archive:[-1.337,.022,-1.735]}[roomId];
  const seatAngle={kitchen:.482,rail:0,studio:.58,observatory:.182,printshop:.84,archive:.174}[roomId];
  benchSeat(seatPosition,seatAngle,roomId==='rail'?2.063:roomId==='studio'?1.548:1.021,trim,timber.dark);
  const palette=[rug,'#1a333d','#efd7a1',highlight];
  if(['kitchen','observatory','studio'].includes(roomId))roundRug(palette);
  else if(roomId==='rail') wovenCarpet(groups.floor,-.24,.026,-.528,3.811,1.189,palette);
  else wovenCarpet(groups.floor,-.392,.026,.356,3.126,2.203,palette);
  swingBasket([-2.544,2.459,-2.199],'north',.917);
  chapterDrawers();
  inspectionForeground.source.push('cushion','feature','files');
  inspectionForeground.books=['cushion','machine','printout','keepsake'];
  inspectionForeground.lock.push('feature','cushion');
  inspectionForeground.window.push('cushion','ivy');
  inspectionForeground.machine=['cushion'];
  const {oak,dark,brass}=timber;
  for(const [name,x,z,r,w] of [['west',-3.039,0,Math.PI/2,5.43],['north',0,-2.589,0,6.389],
    ['south',0,2.589,Math.PI,6.389],['east',3.014,0,-Math.PI/2,5.43]]){
    const wall=partGroup(groups[name],x,0,z,r);
    block(wall,0,3.127,0,w,.123,.216,dark,.019);
    block(wall,0,3.038,.046,w,.051,.097,brass);
    for(const dir of [-1,1])block(wall,dir*(w/2-.117),1.566,.044,.127,3.091,.161,dark,.02);
    if(name!=='east')block(wall,0,.873,.039,w,.068,.128,oak);
  }
  // Use the photograph as the main cool light source, with a warmer pool
  // on the other side. The two zones remain distinguishable in dim mode.
  aura(groups.north,[-1.569,1.987,-2.591],3.311,2.633,0xffbe5b,.29);
  for(const [parent,x,z,w,d] of [[groups.west,-2.474,-.581,1.47,2.361],[groups.north,1.317,-2.067,3.52,1.62],
    [groups.south,1.419,2.023,3.172,1.7],[groups.machine,.767,.176,3.281,1.824]]){
    shadowAt(parent,x,.033,z,w,d,.65);
  }
  const east=partGroup(groups.east,2.975,0,1.388,-Math.PI/2);
  harbourPrint(east,0,2.056,0,1.22,1.22,roomId==='kitchen'?0:1);
  block(east,0,1.317,.08,1.532,.078,.304,oak);
  for(let i=0;i<3;i++){
    const x=(i-1)*.346;
    spool(east,x,1.451,.145,.082,.211,i===1?m.accent:brass);
    spool(east,x,1.578,.145,.088,.058,dark);
  }
  for(let i=0;i<3;i++){
    const y=.339+i*.056;
    block(groups.machine,1.32,y,.041,.534,.043,.362,i%2?m.paper:m.accent,.008).rotation.y=i*.087;
  }
  const support=partGroup(groups.south,-.957,0,2.337,Math.PI);
  block(support,0,.487,0,1.943,.087,.552,oak,.016);
  for(const x of [-.804,.804])block(support,x,.244,0,.089,.492,.451,dark);
  for(let i=0;i<4;i++)block(support,.18,.091+i*.089,.014,.726,.082,.359,i%2?m.accent:m.wood).rotation.y=-.065*i;
  const set={kitchen:dressKitchen,rail:dressRail,studio:dressStudio,observatory:dressObservatory,printshop:dressPrintRoom,archive:dressPrintRoom};
  set[roomId]();
  chapterLight();
}

function roundRug([color,edge,ivory,gold]){
  const art=canvasTexture(768,768,(c,w,h)=>{
    c.translate(w/2,h/2);
    function circle(x,y,r,width,stroke){
      c.strokeStyle=stroke;c.lineWidth=width;c.beginPath();c.arc(x,y,r,0,tau);c.stroke();
    }
    c.fillStyle=color;c.beginPath();c.arc(0,0,381,0,tau);c.fill();
    c.clip();
    if(roomId==='kitchen'){
      for(let i=0;i<60;i++)circle(0,0,7+i*6,3,i%4?gold:ivory);
      for(let i=0;i<21;i++){
        c.rotate(tau/21);circle(0,309,41,12,color);circle(0,309,23,10,ivory);
      }
    } else if(roomId==='observatory'){
      for(let i=0;i<6;i++)circle(0,0,64+i*52,3,i%2?ivory:gold);
      for(let i=0;i<145;i++){
        c.rotate(2.399);circle(0,44+(i*137)%258,i%3+1,3,ivory);
      }
      for(let i=0;i<6;i++){
        c.rotate(2.35);circle(0,64+i*52,12+i,10,gold);
      }
    } else {
      for(let i=0;i<49;i++){
        c.rotate(tau/49);
        c.strokeStyle=i%2?gold:edge;c.lineWidth=10;
        c.strokeRect(-11,155,22,171);
      }
      circle(0,0,108,33,ivory);
    }
    circle(0,0,361,22,edge);circle(0,0,361,7,gold);circle(0,0,338,4,ivory);
    for(let i=-384;i<384;i+=3){c.fillStyle=i%2?'#ffcd9317':'#361c2228';c.fillRect(-384,i,768,1)}
  }).texture;
  const rug=detailPlane(groups.floor,-.636,.03,.203,2.834,roomId==='kitchen'?2.08:2.834,art);
  rug.rotation.x=-Math.PI/2;
  rug.material.alphaTest=.4; rug.material.transparent=false; rug.material.depthWrite=true;
}
function chapterLight(){
  const settings={
    kitchen:[0xffe6bf,0xadc7b8,1.08],rail:[0xffd5a5,0xa0bdd7,.93],
    studio:[0xf8c1a0,0x85a4ea,.8],observatory:[0x91b3fe,0x6a8ce1,.74],
    printshop:[0xf5c49b,0x92c9cc,.91],archive:[0xf4af7e,0x899ac4,.76],
  }[roomId];
  const [sun,fill,exposure]=settings;
  roomLights.key.color.set(sun).convertSRGBToLinear();
  roomLights.fill.color.set(fill).convertSRGBToLinear();
  renderer.toneMappingExposure=exposure;
  const night=roomId==='observatory';
  const pool=new THREE.PointLight(night?0x759dff:0xffbd63,1.24,3.8,1.78);
  pool.position.set(-1.372,1.891,-1.89);
  scene.add(pool);
  const lamp=new THREE.PointLight(0xff9d42,1.51,3.55,1.82);
  lamp.position.set(-2.39,2.471,-.432);
  scene.add(lamp);
  const arm=partGroup(groups.west,-2.945,roomId==='archive'?2.798:2.516,-.575,Math.PI/2);
  piping(arm,[[0,.165,0],[0,.164,.361],[0,0,.391]],.025,timber.brass);
  spool(arm,0,-.013,.39,.188,.161,timber.patina,.086);
  const glow=aura(arm,[0,-.157,.455],.901,.701,0xffac5c,.48);
  const glass=spool(arm,0,-.093,.39,.157,.028,new THREE.MeshBasicMaterial({color:0xffcd72}));
  // Both fixtures operate the same lighting circuit.
  arm.userData.station='sconce';
  furnishings.push(ease=>{
    pool.intensity=groups.north.visible?1.24:0;
    glass.material.color.set(workshopDim?0x33231b:0xffd37d);
    const changed=approach(glow.material,'opacity',workshopDim?0:.45,ease);
    lamp.intensity=groups.west.visible?glow.material.opacity*3.35:0;
    return changed;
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
