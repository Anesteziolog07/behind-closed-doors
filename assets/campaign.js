const CAMPAIGN_ROOMS = [{"id": "lighthouse", "title": "Последний сигнал", "caption": "Мастерская смотрителя после шторма.", "href": "lighthouse.html", "cover": "assets/cover-lighthouse.jpg", "saveKey": "lighthouse-last-signal-v1", "progressFlags": ["drawer", "diskFound", "cabinet", "lensFound", "lit", "chest", "keyFound"]}, {"id": "greenhouse", "title": "Зимняя оранжерея", "caption": "Саженцы для побережья ждут полива.", "href": "greenhouse.html", "cover": "assets/cover-greenhouse.jpg", "saveKey": "winter-greenhouse-v1", "progressFlags": ["drawer", "trayMoved", "elbowFound", "elbowIn", "waterOn", "keyFound"]}];
const Campaign = (() => {
  const key = 'behind-closed-doors-campaign-v1';
  const soundKey = 'behind-closed-doors-sound';
  const rooms = CAMPAIGN_ROOMS;

  function read(name) {
    try {
      return JSON.parse(localStorage.getItem(name));
    } catch { return null; }
  }
  function write(name,value) {
    try { localStorage.setItem(name,JSON.stringify(value)); } catch {}
  }
  function snapshot() {
    const saved = read(key);
    const completed = new Set(Array.isArray(saved?.completed) ? saved.completed : []);
    const levels = Object.fromEntries(rooms.map(room => {
      const current = read(room.saveKey);
      if (current?.won) completed.add(room.id);
      return [room.id,current];
    }));
    return {last:saved?.last,completed,levels};
  }
  function unlocked(room,progress) {
    if (!room) return false;
    const index = rooms.indexOf(room);
    return index === 0 || progress.completed.has(room.id) || progress.completed.has(rooms[index-1]?.id);
  }
  function freshProgress(room,progress) {
    const current = progress.levels[room.id];
    return Boolean(current && !current.won && room.progressFlags.some(flag => current[flag] === true));
  }
  function continueRoom(progress) {
    const last = rooms.find(room => room.id === progress.last);
    const lastUsable = last && unlocked(last,progress);
    if (lastUsable && !progress.levels[last.id]?.won) return last;
    const unfinished = rooms.filter(room => unlocked(room,progress) && freshProgress(room,progress));
    if (unfinished.length) return unfinished.at(-1);
    if (progress.completed.size) {
      return rooms.find(room => unlocked(room,progress) && !progress.completed.has(room.id));
    }
    return null;
  }
  function storeVisit(id,earned = false) {
    const progress = snapshot();
    if (earned) progress.completed.add(id);
    write(key,{last:id,completed:[...progress.completed]});
  }
  function soundEnabled() {
    try { return localStorage.getItem(soundKey) !== 'off'; } catch { return true; }
  }
  function setSound(enabled) {
    try { localStorage.setItem(soundKey,enabled ? 'on' : 'off'); } catch {}
  }
  return {rooms,snapshot,unlocked,freshProgress,continueRoom,storeVisit,soundEnabled,setSound};
})();
