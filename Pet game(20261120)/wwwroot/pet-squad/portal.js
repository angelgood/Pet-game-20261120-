'use strict';

// 入口、共用問卷與兩款遊戲共用這些路由。網址只傳玩法和測試旗標。
const PetPortal = (() => {
  const query = new URLSearchParams(location.search);
  const squad = query.get('game') === 'squad';
  const study = query.has('study_test');
  const test = query.get('test');
  const pilotKey = 'petSquadLaunch_v14';
  const submittedKey = 'petgame_submitted_v1';
  const profileKey = 'petMonopolyProfile';
  const production = 'https://fatfroghuihui.pythonanywhere.com';
  let path = '';
  try { path = decodeURIComponent(location.pathname); } catch {}
  const teamPath = '/Pet-game-20261120-/';
  const www = 'Pet game(20261120)/wwwroot/';
  const onPages = location.origin === 'https://angelgood.github.io';
  const inTeam = onPages && [teamPath, teamPath + www].some(base => path.startsWith(base+'pet-squad/'));
  const inMaze = onPages && [teamPath+'maze.html', teamPath+www+'maze.html'].includes(path);

  function submitted() {
    try { return localStorage.getItem(submittedKey) === '1'; } catch { return false; }
  }
  function markSubmitted() {
    try { localStorage.setItem(submittedKey,'1'); } catch {}
  }
  function testSession() {
    if (test === '0') return false;
    if (test !== null) return true;
    try { return sessionStorage.getItem('petgame_test') === '1'; } catch { return false; }
  }
  function squadAllowed() {
    const config = window.PET_SQUAD_CONFIG;
    return config?.submitEnabled === true && config.productionOrigin === production &&
      config.resultsPath === '/api/results' && location.protocol === 'https:' &&
      !study && !testSession() && !query.has('practice') && !submitted() &&
      (location.origin === production || (config.allowTeamPages === true && inTeam));
  }
  function url(page, options = {}) {
    const p = new URLSearchParams();
    if (study) p.set('study_test','1');
    if (test !== null) p.set('test',test === '0' ? '0' : '1');
    if (options.squad) p.set('game','squad');
    if (options.team) p.set('team','1');
    return page + (p.toString() ? '?' + p.toString() : '');
  }
  function target(mode) {
    return mode === 'maze' ? url('maze.html') : url('pet-squad/index.html',{team:true});
  }
  function go(mode) {
    let hosted = false;
    try { hosted = window.parent !== window && !!window.parent.BGM; } catch {}
    if (hosted) window.parent.postMessage({mode}, location.origin);
    else location.href = target(mode);
  }
  function install(frame) {
    // 只接受本頁內的問卷框架，不允許訊息指定跳轉網址。
    window.addEventListener('message', event => {
      if (event.source !== frame.contentWindow || event.origin !== location.origin) return;
      const mode = event.data?.mode;
      if (!['maze','squad'].includes(mode)) return;
      location.href = target(mode);
    });
  }
  function saveProfile(p) {
    try {
      sessionStorage.removeItem(pilotKey);
      sessionStorage.setItem(profileKey, JSON.stringify(p));
      if (squad) sessionStorage.setItem(pilotKey, String(Date.now()));
      return true;
    } catch { return false; }
  }
  function chooseMaze(type) {
    try {
      const p = JSON.parse(sessionStorage.getItem(profileKey));
      if (!p?.exp) return false;
      p.petType = type;
      p.petCustomName = '';
      if (!saveProfile(p)) return false;
      go('maze');
      return true;
    } catch { return false; }
  }
  function takeProfile() {
    if (query.get('team') !== '1') return null;
    try {
      const savedAt = Number(sessionStorage.getItem(pilotKey));
      sessionStorage.removeItem(pilotKey);
      const clean = new URL(location.href);
      clean.searchParams.delete('team');
      try { history.replaceState(null,'',clean.href); } catch {}
      const age = Date.now() - savedAt;
      if (!savedAt || !Number.isFinite(age) || age < 0 || age > 15 * 60 * 1000) return null;
      const p = JSON.parse(sessionStorage.getItem(profileKey));
      if (!p || !Number.isInteger(p.ageNum) || p.ageNum < 18 || p.ageNum > 65 ||
          !Number.isInteger(p.petBudget) || p.petBudget < 0 || p.petBudget > 200000 ||
          !['gender','education','region','income','zodiac','housing','exp'].every(k =>
            typeof p[k] === 'string' && p[k].length)) return null;
      return p;
    } catch { return null; }
  }
  return {squad, study, submitted, markSubmitted, squadAllowed, saveProfile, chooseMaze,
    url, go, install, takeProfile,
    mazeAllowed:!study && !query.has('practice') && (location.origin === production || inMaze)};
})();
