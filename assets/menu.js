const get = id => document.getElementById(id);
const rooms = Campaign.rooms.filter(room=>!room.bonus);
const archive = Campaign.rooms.find(room=>room.bonus);
const screens = ['splash','home','rooms','options','exit','mosaic'];
let roomIndex = 0;
let starting = !location.hash;
const arrows = {previous:get('prevRoom'),next:get('nextRoom')};

function routeToRoom(room,replay = false) {
  const url = new URL(room.href,location.href);
  if (replay) url.searchParams.set('replay','1');
  location.assign(url.href);
}
function picker() {
  const room = rooms[roomIndex];
  const progress = Campaign.snapshot();
  const complete = progress.completed.has(room.id);
  const open = Campaign.unlocked(room,progress);
  const playing = Campaign.freshProgress(room,progress);
  const num = String(roomIndex+1).padStart(2,'0');
  get('roomNumber').textContent = t('Комната {0} / {1}',num,String(rooms.length).padStart(2,'0'));
  const preview = get('roomPreview');
  if (preview.getAttribute('src') !== room.cover) preview.src = room.cover;
  get('roomCard').classList.toggle('locked',!open);
  get('roomCard').classList.toggle('complete',complete);
  const status = complete ? 'Пройдена' : !open ? 'Закрыта' : playing ? 'В процессе' : 'Доступна';
  get('roomStatus').textContent = t(status);
  get('pickerTitle').textContent = t(room.title);
  get('roomCaption').textContent = open ? t(room.caption) : t('Откроется после комнаты {0}.',String(roomIndex).padStart(2,'0'));
  const play = get('playRoom');
  play.disabled = !open;
  play.textContent = t(!open ? 'Закрыта' : playing ? 'Продолжить' : complete ? 'Сыграть заново' : 'Войти');
  play.onclick = () => {
    const current = Campaign.snapshot();
    if (Campaign.unlocked(room,current)) routeToRoom(room,complete && !playing);
  };
  arrows.previous.disabled = roomIndex === 0;
  arrows.next.disabled = roomIndex === rooms.length-1;
}
function refreshHome() {
  get('mosaicLink').hidden = !Campaign.mosaicReady() && !Campaign.mosaicComplete();
  const resume = Campaign.continueRoom(Campaign.snapshot());
  get('continueGame').disabled = !resume;
  get('continueGame').onclick = () => {
    const current = Campaign.continueRoom(Campaign.snapshot());
    if (current) routeToRoom(current);
  };
}
let mosaicOrder = Campaign.mosaicDraft();
let mosaicPick = -1;
function mosaic() {
  const complete = Campaign.mosaicComplete();
  if(complete) mosaicOrder = Array.from({length:9},(_,i)=>i);
  get('mosaicPieces').replaceChildren(...mosaicOrder.map((tile,position)=>{
    const piece = document.createElement('button');
    piece.type='button';
    piece.disabled=complete || position===0 || position===8;
    piece.setAttribute('aria-label',t('Фрагмент {0}',position+1));
    piece.setAttribute('aria-pressed',String(mosaicPick===position));
    piece.style.backgroundImage='url("'+archive.cover+'")';
    piece.style.backgroundPosition=tile%3*50+'% '+Math.floor(tile/3)*50+'%';
    piece.onclick=()=>{
      if(mosaicPick===-1) mosaicPick=position;
      else {
        [mosaicOrder[mosaicPick],mosaicOrder[position]]=[mosaicOrder[position],mosaicOrder[mosaicPick]];
        mosaicPick=-1;
        Campaign.completeMosaic(mosaicOrder);
      }
      mosaic();
    };
    return piece;
  }));
  get('mosaicHelp').hidden=complete;
  get('openArchive').hidden=!complete;
  get('openArchive').onclick=()=>routeToRoom(archive,Campaign.snapshot().completed.has(archive.id));
}
function route(focus = true) {
  if (starting) return;
  const [name,id] = location.hash.slice(1).split('/');
  const screen = name==='mosaic' && (Campaign.mosaicReady() || Campaign.mosaicComplete()) ? 'mosaic' :
    ['rooms','options','exit'].includes(name) ? name : 'home';
  for (const id of screens) get(id).hidden = id !== screen;
  if (screen === 'rooms') {
    roomIndex = Math.max(0,rooms.findIndex(room => room.id === id));
    picker();
  } else if (screen === 'home') {
    refreshHome();
  } else if (screen === 'options') {
    get('soundSetting').checked = Campaign.soundEnabled();
  } else if (screen === 'mosaic') {
    mosaic();
  }
  if (focus) get(screen).querySelector('h1,h2')?.focus({preventScroll:true});
}
function turnRoom(step) {
  const index = roomIndex+step;
  if (index < 0 || index >= rooms.length) return;
  roomIndex = index;
  history.replaceState(null,'','#rooms/'+rooms[index].id);
  picker();
}
arrows.previous.onclick = () => turnRoom(-1);
arrows.next.onclick = () => turnRoom(1);
get('soundSetting').onchange = e => Campaign.setSound(e.target.checked);
for (const [code,name,flag] of Locale.languages) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'language-option';
  button.lang = code;
  button.dataset.lang = code;
  const icon = document.createElement('span');
  icon.className = 'flag';
  icon.setAttribute('aria-hidden','true');
  icon.textContent = flag;
  button.append(icon,name);
  button.onclick = () => {
    Locale.choose(code);
    refreshLanguage();
    route(false);
  };
  get('languages').append(button);
}
function refreshLanguage() {
  Locale.apply(document.body);
  document.title = t('За закрытой дверью');
  for (const button of get('languages').children) {
    button.setAttribute('aria-pressed',String(button.dataset.lang === Locale.current()));
  }
}
refreshLanguage();
window.addEventListener('hashchange',() => route());
window.addEventListener('pageshow',() => route(false));
window.addEventListener('storage',() => route(false));
document.addEventListener('keydown',e => {
  if (get('rooms').hidden) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    turnRoom(e.key === 'ArrowLeft' ? -1 : 1);
  }
});

let swipe;
get('roomCard').addEventListener('touchstart',event => {
  const p = event.changedTouches[0];
  swipe = {x:p.clientX,y:p.clientY};
},{passive:true});
get('roomCard').addEventListener('touchend',event => {
  if (!swipe) return;
  const p = event.changedTouches[0];
  const dx = p.clientX-swipe.x;
  if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(p.clientY-swipe.y)*1.45) {
    turnRoom(dx<0 ? 1 : -1);
  }
  swipe = null;
},{passive:true});

if (starting) {
  const landscape = document.querySelector('.landscape img');
  const firstPreview = new Image();
  firstPreview.src = rooms[0].cover;
  const waitImage = image => image.decode ? image.decode().catch(() => {}) : Promise.resolve();
  const delay = time => new Promise(resolve => setTimeout(resolve,time));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  Promise.all([
    delay(reduced ? 270 : 1850),
    Promise.race([Promise.all([waitImage(landscape),waitImage(firstPreview)]),delay(3000)]),
  ]).then(() => { starting = false; route(); });
} else {
  route();
}
