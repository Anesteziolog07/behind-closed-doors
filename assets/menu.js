const get = id => document.getElementById(id);
const rooms = Campaign.mainRooms;
const archive = Campaign.rooms.find(room=>room.bonus);
const screens = ['splash','home','rooms','options','exit','mosaic','casefile'];
let roomIndex = 0;
let starting = !location.hash;
const arrows = {previous:get('prevRoom'),next:get('nextRoom')};

function routeToRoom(room) {
  const progress = Campaign.snapshot();
  if (!Campaign.unlocked(room,progress)) return;
  const url = new URL(room.href,location.href);
  if (Campaign.canReplay(room,progress)) url.searchParams.set('replay','1');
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
  const fragment = get('roomFragment');
  fragment.hidden = !complete || !Campaign.mosaicRooms.includes(room.id);
  if (!fragment.hidden) {
    const found = Campaign.hasFragment(room.id);
    fragment.classList.toggle('found',found);
    fragment.textContent = t(found ? 'Фрагмент найден' : 'Фрагмент не найден');
  }
  get('pickerTitle').textContent = t(room.title);
  get('roomCaption').textContent = open ? t(room.caption) : t('Откроется после комнаты {0}.',String(roomIndex).padStart(2,'0'));
  const play = get('playRoom');
  play.disabled = !open;
  play.textContent = t(!open ? 'Закрыта' : playing ? 'Продолжить' : complete ? 'Сыграть заново' : 'Войти');
  play.onclick = () => routeToRoom(room);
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
let mosaicOrder;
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
  const progress = Campaign.snapshot();
  get('openArchive').textContent = t(Campaign.freshProgress(archive,progress) ? 'Продолжить' :
    Campaign.canReplay(archive,progress) ? 'Сыграть заново' : 'Открыть архив');
  get('openArchive').onclick=()=>routeToRoom(archive);
}
function caseElement(tag, value) {
  const element = document.createElement(tag);
  element.textContent = value;
  return element;
}
function caseSelect(id,label,placeholder,items) {
  const field = caseElement('label',label);
  const select = document.createElement('select');
  select.name = id;
  select.required = true;
  select.add(new Option(placeholder,''));
  for (const [value,name] of items) select.add(new Option(name,value));
  field.append(select);
  return field;
}
function caseDocument(room,evidence,open) {
  const entry = document.createElement('details');
  entry.className = 'case-evidence-entry';
  entry.dataset.evidence = room.id;
  entry.dataset.art = evidence.art;
  entry.open = open;
  const head = caseElement('summary',evidence.title);
  head.append(caseElement('small',t('Комната {0} · {1}',rooms.indexOf(room)+1,t(room.title))));
  const sheet = document.createElement('article');
  sheet.className = 'case-document';
  sheet.append(caseElement('p',evidence.date));
  if (evidence.art === 'film') {
    const print = document.createElement('canvas');
    print.width = 480;
    print.height = 232;
    print.className = 'case-print';
    print.setAttribute('aria-hidden','true');
    Investigation.artwork(room.id,print.getContext('2d'),print.width,print.height);
    sheet.append(print);
  }
  sheet.append(caseElement('p',evidence.body));
  entry.append(head,sheet);
  return entry;
}
function renderCaseDocuments(found,openId) {
  const documents = get('caseEvidence');
  const open = new Set([...documents.querySelectorAll('details[data-evidence][open]')].map(entry=>entry.dataset.evidence));
  const openChapters = new Set([...documents.querySelectorAll('details[data-chapter][open]')].map(entry=>entry.dataset.chapter));
  if (openId) open.add(openId);
  const chapters = new Map();
  for (const room of found) {
    const chapter = Math.floor(rooms.indexOf(room)/10)+1;
    if (!chapters.has(chapter)) chapters.set(chapter,[]);
    chapters.get(chapter).push(room);
  }
  const firstRender = !documents.childElementCount;
  documents.replaceChildren(...[...chapters].map(([chapter,entries],index)=>{
    const group = document.createElement('details');
    group.className = 'case-chapter';
    group.dataset.chapter = chapter;
    group.open = (firstRender && index===0) || openChapters.has(String(chapter)) ||
      entries.some(room=>room.id===openId);
    group.append(caseElement('summary',t('Глава {0} · Комнаты {1}–{2}',chapter,chapter*10-9,chapter*10)),
      ...entries.map(room=>caseDocument(room,Investigation.document(room.id),open.has(room.id))));
    return group;
  }));
}
function renderCaseFile(openId) {
  const available = new Set(Investigation.entries);
  const progress = Campaign.snapshot();
  const found = rooms.filter(room=>available.has(room.id) && Investigation.has(room.id));
  const ready = Investigation.ready(progress);
  const solved = Investigation.solved();
  const missing = rooms.filter(room=>available.has(room.id) && !Investigation.has(room.id) && progress.completed.has(room.id));

  get('caseBrief').textContent = Investigation.brief();
  get('caseCount').textContent = t('Улики {0} / {1}',found.length,Investigation.goal);
  get('caseRelease').hidden = available.size===Investigation.goal;
  get('caseRelease').textContent = t('В этой версии доступны материалы из {0} комнат.',available.size);
  get('caseEmpty').hidden = found.length > 0;
  renderCaseDocuments(found,openId);

  get('caseMissing').hidden = !missing.length;
  get('caseMissingRooms').replaceChildren(...missing.map(room=>{
    const row = document.createElement('li');
    const link = caseElement('a',t('Комната {0} · {1}',rooms.indexOf(room)+1,t(room.title)));
    link.href = '#rooms/'+room.id;
    row.append(link);
    return row;
  }));

  get('caseTheory').hidden = solved;
  get('caseEnding').hidden = !solved;
  get('caseEpilogue').textContent = solved ? Investigation.ending() : '';
  get('casePending').hidden = ready;
  get('casePending').textContent = t('Пройди комнату {0} и собери все материалы дела.',Investigation.goal);
  const form = get('caseForm');
  form.hidden = !ready || solved;
  if (form.hidden) return;
  const previous = new FormData(form);
  const sources = found.map(room=>[room.id,Investigation.document(room.id).title]);
  const questions = Investigation.questions();
  get('caseQuestions').replaceChildren(...questions.map(({label,choices},index)=>{
    const question = document.createElement('fieldset');
    question.append(caseElement('legend',label),
      caseSelect('answer'+index,t('Версия'),t('Выбери ответ'),choices.map((choice,value)=>[value,choice])),
      caseSelect('source'+index,t('Подтверждение'),t('Выбери улику'),sources));
    return question;
  }));
  for (const [name,value] of previous) if (form.elements.namedItem(name)) form.elements.namedItem(name).value = value;
  get('caseFeedback').textContent = '';
  form.onsubmit = event => {
    event.preventDefault();
    const data = new FormData(form);
    const answers = questions.map((_,index)=>({
      choice:Number(data.get('answer'+index)),source:data.get('source'+index),
    }));
    if (!Investigation.complete(answers)) {
      get('caseFeedback').textContent = t('Часть версии расходится с уликами. Проверь ответы и подтверждения.');
      return;
    }
    renderCaseFile();
    get('caseEnding').querySelector('h3').focus();
  };
}
function route(focus = true) {
  if (starting) return;
  const [name,id] = location.hash.slice(1).split('/');
  const screen = name==='mosaic' && (Campaign.mosaicReady() || Campaign.mosaicComplete()) ? 'mosaic' :
    ['rooms','options','exit','casefile'].includes(name) ? name : 'home';
  for (const id of screens) get(id).hidden = id !== screen;
  if (screen === 'rooms') {
    roomIndex = Math.max(0,rooms.findIndex(room => room.id === id));
    picker();
  } else if (screen === 'home') {
    refreshHome();
  } else if (screen === 'options') {
    get('soundSetting').checked = Campaign.soundEnabled();
  } else if (screen === 'casefile') {
    renderCaseFile(id);
  } else if (screen === 'mosaic') {
    mosaicOrder = Campaign.mosaicDraft();
    mosaicPick = -1;
    mosaic();
  }
  if (!focus) return;
  if (screen === 'casefile' && Investigation.entries.includes(id)) {
    const summary = get('caseEvidence').querySelector('[data-evidence="'+id+'"] summary');
    if (summary) {
      summary.scrollIntoView({block:'start'});
      summary.focus({preventScroll:true});
      return;
    }
  }
  get(screen).querySelector('h1,h2')?.focus({preventScroll:true});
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
