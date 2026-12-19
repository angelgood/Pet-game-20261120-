'use strict';

const ShooterSurvey = (() => {
  const get = id => document.getElementById(id);
  const form = get('enroll');
  const fields = form.elements;
  const config = window.PET_SQUAD_CONFIG;
  // 網址參數只能關閉收件，不能啟用收件或更換收件者。
  const productionUrl = PetPortal.squadAllowed() ? config.productionOrigin + config.resultsPath : null;
  let preview = !productionUrl;
  const autosave = !preview && config.saveProgress === true;
  function submissionId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('');
    return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
  }
  const pages = ['petPage','profilePage','carePage'];
  const headings = ['這一局，你想養什麼寵物？','飼主基本資料','你的養寵經驗'];
  let page = 0, session = null, teamProfile = null;

  function pickPet() {
    for (const [type, pet] of Object.entries(PETS)) {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'petType';
      input.value = type;
      input.required = true;
      const icon = document.createElement('canvas');
      icon.width = 88;
      icon.height = 84;
      icon.setAttribute('aria-hidden', 'true');
      Art.badge(icon, type);
      input.addEventListener('change', () => Art.badge(get('briefPet'), type));
      label.append(input, icon, pet.label);
      get('petOptions').append(label);
    }
  }

  function countFor(exp) { return questions.filter(q => applies(q,exp)).length; }
  function updateRoute() {
    const exp = fields.exp.value;
    get('routeNote').textContent = exp
      ? '這一局有 ' + countFor(exp) + ' 題。' + (EXPERIENCE.indexOf(exp) >= 2 ?
          '請想像自己要照顧這位夥伴，依實際生活條件作答。' :
          '遇到飼養經驗題，請以你實際照顧過的寵物為準。')
      : '題目會依飼養經驗調整。每波結束後再作答，選擇不影響飛船戰力。';
  }
  function showPage(index) {
    page = index;
    pages.forEach((id, position) => {
      get(id).disabled = get(id).hidden = position !== index;
    });
    get('briefStep').textContent = teamProfile ? '3 / 3' : (index + 1) + ' / 3';
    get('briefTitle').textContent = headings[index];
    get('briefNav').hidden = index === 0;
    get('briefNext').textContent = index === 2 ? '開始第一波' : '下一步';
    get('briefError').textContent = '';
    if (index === 1) updateBudget();
    if (index === 2) updateRoute();
    get('briefing').scrollTop = 0;
    get('briefTitle').focus({preventScroll:true});
  }

  function manualBudget() {
    return fields.income.value === '無收入' || fields.budgetRatio.value === 'manual';
  }
  function budget() {
    if (manualBudget()) return Number(fields.manualBudget.value);
    const salary = Number(fields.income.selectedOptions[0].dataset.salary);
    return Math.round(salary * Number(fields.budgetRatio.value));
  }
  function updateBudget() {
    if (fields.income.value === '無收入' && fields.budgetRatio.value === '') {
      fields.budgetRatio.value = 'manual';
    }
    const manual = manualBudget();
    get('manualRow').hidden = fields.manualBudget.disabled = !manual;
    get('budgetNote').textContent = manual
      ? '請直接填寫每月預算，可填 0 元。'
      : (!fields.income.value || !fields.budgetRatio.value)
        ? '選好收入和比例後，會顯示每月預算估計值。'
        : '估計每月寵物預算 ' + budget().toLocaleString('zh-TW') + ' 元' +
          (fields.income.value === '不便回答' ? '（沿用問卷的 3 萬元換算基準）' : '');
  }
  function readProfile() {
    const ageNum = Number(fields.ageNum.value);
    const concerns = [...form.querySelectorAll('[name="concerns"]:checked')];
    return {
      gender:fields.gender.value, ageNum, age:ageNum+'歲', education:fields.education.value,
      zodiac:fields.zodiac.value, region:fields.region.value, income:fields.income.value,
      petBudget:budget(), lang:'zh', petBudgetManual:manualBudget(), housing:fields.housing.value,
      concerns:concerns.map(box => box.value).join('、') || '無特別勾選',
      exp:fields.exp.value, petType:fields.petType.value, petCustomName:''
    };
  }
  function launch(withProfile, pilot = null) {
    const type = pilot ? pilot.profile.petType : fields.petType.value;
    const profile = pilot ? pilot.profile : withProfile ? readProfile() : {petType:type,petBudget:1500,exp:''};
    if (!Object.hasOwn(PETS,type) || (withProfile && !EXPERIENCE.includes(profile.exp))) return;
    preview = !productionUrl || PetPortal.submitted() || !!(pilot && !pilot.consent);
    session = {
      id:submissionId(), consent:withProfile && !preview, withProfile, profile,
      pet:{...PETS[type],type}, total:countFor(profile.exp), items:questionsForPet(type),
      payload:null, stats:null, status:'', finished:false, timer:null, inflight:null, pending:null
    };
    get('briefing').hidden = get('saveAnswers').hidden = get('surveyResult').hidden = true;
    get('careSummary').hidden = true;
    get('careDetails').open = false;
    get('studyStatus').textContent = '';
    get('answerProgress').max = session.total;
    form.reset();
    play(type);
  }
  function startFromTeam() {
    const profile = PetPortal.takeProfile();
    if (profile && EXPERIENCE.includes(profile.exp)) {
      teamProfile = profile;
      show();
    }
  }
  function show() {
    home();
    preview = !productionUrl || PetPortal.submitted();
    get('home').hidden = true;
    get('briefing').hidden = false;
    form.reset();
    get('studyMode').textContent = preview ? '整合試玩 · 不上傳' : '養寵研究問卷';
    get('participate').textContent = preview ? '模擬填答' : '同意並填寫資料';
    get('dataNote').textContent = preview ?
      '本機遊玩有 31 題，不用填資料。模擬填答請用虛構資料，完成後可下載測試紀錄。兩種模式都不會上傳。' :
      '本課程用問卷了解飼主需求，協助流浪動物找家。若同意參與，基本資料、夥伴、作答內容與時間及遊戲結果' +
      (autosave ? '會隨作答傳至課程後台，離開時可能保留部分答案。' : '會在答完並按下「送出問卷並挑戰首領」後傳至課程後台。') +
      '選本機遊玩可免填資料，全程不上傳。';
    if (teamProfile) {
      const count = countFor(teamProfile.exp);
      get('studyMode').textContent = preview
        ? (PetPortal.submitted() ? '挑戰模式 · 不重複送件' : '本機遊玩 · 不上傳')
        : '養寵研究問卷';
      get('participate').textContent = preview ? '開始第一波' : '同意並出擊';
      get('localPlay').hidden = preview;
      get('dataNote').textContent = '已帶入基本資料，本局共 ' + count + ' 題。' +
        (preview ? '拖曳或按方向鍵移動，飛船自動射擊。' :
          '若同意參與，' + (autosave ? '作答時會暫存進度。' : '') +
          '完成後按「送出問卷並挑戰首領」，才會將基本資料、寵物、作答內容、時間及遊戲結果送至課程統計後台。選擇本機遊玩則不上傳。');
    }
    Art.badge(get('briefPet'));
    showPage(0);
  }
  function leave() {
    if (session) {
      clearTimeout(session.timer);
      session.pending = null;
    }
    session = null;
    get('recapList').replaceChildren();
    get('studyStatus').textContent = '';
    get('saveAnswers').hidden = true;
  }
  pickPet();
  form.addEventListener('change', () => {
    get('briefError').textContent = '';
    if (page === 1) updateBudget();
    if (page === 2) updateRoute();
  });
  function selectMode(withProfile) {
    if (!fields.petType.value) {
      get('briefError').textContent = '請先選一種寵物。';
      form.querySelector('[name="petType"]').focus();
      return;
    }
    if (teamProfile) {
      const profile = {...teamProfile, petType:fields.petType.value, petCustomName:''};
      const consent = withProfile && !preview && PetPortal.squadAllowed();
      launch(true, {profile, consent});
      return;
    }
    if (withProfile) showPage(1);
    else launch(false);
  }
  get('localPlay').onclick = () => selectMode(false);
  get('participate').onclick = () => selectMode(true);
  get('backPage').onclick = () => showPage(page - 1);
  get('cancelBrief').onclick = () => {
    get('briefing').hidden = true;
    form.reset();
    home();
  };
  form.onsubmit = event => {
    event.preventDefault();
    if (page === 1) showPage(2);
    else if (page === 2) launch(true);
  };

  // 預算與心情只反映遊戲補給。作答不會改變戰力、花費或心情。
  const shops = {
    2: {options: [
      {label: '買 1 包', cost: 300, mood: 3},
      {label: '買 4 包優惠組', cost: 1000, mood: 9},
      {label: '先買一小份應急', cost: 100, mood: -14}
    ]},
    5: {name: '動物醫院', options: [
      {label: '完整健檢', cost: 2000, mood: 12},
      {label: '基本檢查', cost: 600, mood: 2}
    ]}
  };

  function initCare() {
    const initialBudget = session.profile.petBudget;
    return {initialBudget, finalBudget: initialBudget, mood: 70,
      totalSpent: 0, salaryIncome: 0, otherIncome: 0, keptForSelf: 0};
  }

  function adjustCare(care, option) {
    if (option.cost == null) return;
    care.totalSpent += option.cost;
    care.finalBudget -= option.cost;
    care.mood = Math.max(0, Math.min(100, care.mood + option.mood));
  }

  function prepareSupplies(wave, care) {
    const shop = shops[wave];
    get('shopLabel').hidden = !shop;
    const select = get('shopVisit');
    select.replaceChildren();
    if (shop) {
      get('shopTitle').textContent = shop.name ?? petScenes[session.pet.type].food + '補給';
      select.add(new Option('暫不消費', ''));
      shop.options.forEach((opt, index) => select.add(new Option(opt.label + '（' + opt.cost + ' 元）', index)));
    }
    get('setAside').closest('label').hidden = care.initialBudget === 0;
    get('setAside').checked = care.initialBudget > 0;
    get('salaryLabel').textContent = '將本期 ' + care.initialBudget.toLocaleString('zh-TW') + ' 元放入寵物預算';
  }

  function applySupplies(wave, care) {
    const purchase = get('shopVisit').value;
    if (shops[wave] && purchase !== '') adjustCare(care, shops[wave].options[purchase]);
    if (get('setAside').checked) {
      care.salaryIncome += care.initialBudget;
      care.finalBudget += care.initialBudget;
      care.mood = Math.min(100, care.mood + 3);
    } else {
      care.keptForSelf += care.initialBudget;
    }
  }

  function question(code) {
    return session.items.get(code);
  }

  function packet(run, summary, care, partial, wave) {
    return {
      game:'養寵突擊隊', gameVersion:'pet-squad-v14', questionVersion:'maze-v3-pet-scenes',
      session:run.id, times:summary.times, partial,
      petType:run.pet.type, pet:run.pet.label, playedAt:new Date().toISOString(), profile:run.profile,
      // 與組員的遊戲一樣提供頂層 mood，保留原本 extra.mood。
      mood:care.mood, initialBudget:care.initialBudget, finalBudget:care.finalBudget, totalSpent:care.totalSpent,
      keptForSelf:care.keptForSelf, answers:summary.answers,
      extra:{
        qver:3, zone:summary.zone, x10c:summary.x10c, lang:'zh',
        readiness:summary.score?.readiness ?? null, exit:summary.score?.exit ?? null,
        wave, version:'pet-squad-v14', wording:'pet-scenes-v13', questionCount:run.total,
        salaryIncome:care.salaryIncome, mood:care.mood
      },
      submissionId:run.id, isTest:!run.consent
    };
  }

  function setStatus(run, text, downloadable=false) {
    if (run !== session) return;
    run.status = text;
    get('studyStatus').textContent = text;
    get('saveAnswers').hidden = !downloadable;
  }
  async function send(payload) {
    if (!productionUrl || payload.isTest) throw Error('此模式不送件');
    const options = {
      method:'POST', mode:location.origin === config.productionOrigin ? 'same-origin' : 'cors',
      redirect:'error', headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify(payload), keepalive:true
    };
    const control = new AbortController();
    const timer = setTimeout(() => control.abort(), payload.partial ? 7000 : 18000);
    try {
      const response = await fetch(productionUrl,{...options,signal:control.signal});
      if (!response.ok) throw Error('HTTP ' + response.status);
      const receipt = await response.json();
      if (!receipt?.id || receipt.saved === false || receipt.ok === false) throw Error('尚未取得收件編號');
      // 部分舊收件程式回傳 201 與 id，卻只存同名的幾個題號。
      // 若回執有明列題數，至少應包括每一個會計分的作答。N、YI01 的 D 不計分。
      const minimum = Object.values(payload.answers).filter(v => ['A','B','C'].includes(v)).length;
      if (receipt.answered != null && (!Number.isInteger(Number(receipt.answered)) ||
          Number(receipt.answered) < minimum)) {
        const error = Error('後台回報題數不足');
        error.incompleteReceipt = true;
        throw error;
      }
      return receipt.id;
    } finally { clearTimeout(timer); }
  }
  // 舊進度不得排在最終回覆之後。每次只保留最新的待傳快照。
  function flushProgress(run) {
    if (!run.pending || run.inflight || run.finished || run !== session) return;
    const data = run.pending;
    run.pending = null;
    run.inflight = send(data).catch(() => {
      setStatus(run,'暫存尚未確認，請繼續答題。送出時會傳送整份問卷。');
    }).finally(() => {
      run.inflight = null;
      if (run.pending) flushProgress(run);
    });
  }
  function progress(records, care, wave) {
    const run = session;
    if (!autosave || !run?.consent || run.finished) return;
    const summary = summarize(records,run.profile.exp,true);
    if (!summary) return;
    clearTimeout(run.timer);
    run.pending = packet(run,summary,care,true,wave);
    run.timer = setTimeout(() => flushProgress(run),800);
  }
  async function post(run) {
    if (!run.consent || preview || run.payload.isTest) return;
    setStatus(run,'正在傳送作答資料…');
    if (run.inflight) await run.inflight;
    try {
      if (PetPortal.submitted()) {
        setStatus(run,'這個瀏覽器已參加過問卷，本局不重複送出。');
        return;
      }
      const id = await send(run.payload);
      PetPortal.markSubmitted();
      setStatus(run,'問卷已送達統計後台，收件編號 ' + id);
    } catch (error) {
      if (error?.incompleteReceipt) {
        setStatus(run,'尚未確認完整收件。後台回報的題數不足，請下載紀錄交給研究團隊，避免重複送出。',true);
        return;
      }
      setStatus(run,'尚未確認收件。可下載作答紀錄，私下交給研究團隊核對。',true);
    }
  }
  function finish(records, care) {
    if (session.finished) return;
    session.finished = true;
    clearTimeout(session.timer);
    session.pending = null;
    const summary = summarize(records,session.profile.exp);
    if (!summary) {
      setStatus(session, session.consent && autosave ? '尚有缺答。後台可能有暫存，本局未送出完整問卷。' : '尚有缺答，本局僅在本機顯示。');
      return;
    }
    session.stats = summary.score;
    session.payload = packet(session,summary,care,false,stations.length);
    if (session.consent) post(session);
    else if (preview && session.withProfile) setStatus(session,'測試紀錄已備妥，未上傳。', true);
    else setStatus(session,'本機遊玩，未上傳。');
  }

  const tips = {
    '飼養動機與態度':'帶夥伴回家前，先列出牠每天需要的照顧和長期開銷。',
    '照護能力與健康管理':'先找好能照顧這種動物的獸醫院，記下聯絡方式。',
    '居住與外在環境':'先確認住處的飼養規定，想想搬家時能帶牠去哪裡。',
    '時間與陪伴':'試著在每天的行程裡留出一段固定的照顧時間。',
    '經濟與花費':'把日常開銷和突發醫療費分開規劃，從少量預備金開始。',
    '家庭與支持系統':'找一位信任的人，先談好臨時出差或住院時誰能照顧牠。',
    '生活變動與飼養壓力':'把最吃力的照顧工作列出來，想想哪些能請親友分擔。'
  };
  function result() {
    const data = session.stats;
    get('careSummary').hidden = !data;
    if (!data) return '';
    get('readyPercent').textContent = data.readiness + '%';
    get('category').textContent = data.exit;
    get('readyBar').style.width = data.readiness + '%';
    get('careFeedback').textContent = data.areas.length ? tips[data.areas[0][0]] :
      '這一局的照顧安排很周全。記得定期和能幫忙的人確認備案。';
    const areaBox = get('areas');
    areaBox.replaceChildren();
    get('careDetails').hidden = !data.areas.length;
    const total = data.areas.reduce((s,entry) => s+entry[1],0);
    for (const [name,points] of data.areas) {
      const row = document.createElement('div');
      const label = document.createElement('span');
      label.textContent = name;
      const bar = document.createElement('progress');
      bar.max = total;
      bar.value = points;
      bar.setAttribute('aria-label',name);
      row.append(label,bar, points+' 分');
      areaBox.append(row);
    }
    return '作答完成　' + session.total + ' / ' + session.total + ' 題　·　計分 ' + data.n + ' 題';
  }

  get('saveAnswers').onclick = () => {
    if (!session?.payload || get('saveAnswers').hidden) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(session.payload,null,2)],{type:'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = (preview ? 'TEST-pet-squad-' : 'pet-squad-') + session.id + '.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  };
  return {show,startFromTeam,leave,initCare,prepareSupplies,applySupplies,question,progress,finish,result,
    queue(wave) { return stations[wave].filter(q => applies(q,session.profile.exp)).map(q => q.code); },
    get total() { return session.total; },
    get consent() { return session.consent; },
    get partialEnabled() { return session.consent && autosave; },
    get status() { return session.status; }
  };
})();
