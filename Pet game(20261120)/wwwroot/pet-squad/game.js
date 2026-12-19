'use strict';
const $=id=>document.getElementById(id), canvas=$('game'), ctx=canvas.getContext('2d',{alpha:false});
const bounds=(n,min,max)=>Math.min(max,Math.max(min,n));
const WAVE_SECONDS=25, MAX_SHIELD=5;
const gateTimes=stations.flatMap((_,i)=>[.35,12].map(t=>i*WAVE_SECONDS+t));
const waveNames=['橫隊怪潮','雙列突進','重甲合流','警戒空域','引信倒數','魔眼狙擊','蜂群前線'];
const waveHealthMultipliers=[1,1,2,2,1,4,4];
let checkpoint=null;
const modules={
  drone:{name:'僚機', bonus:'僚機 +1 架',color:'#ffe09d'},
  rapid:{name:'射速',bonus:'射速 +20%',color:'#ffab87'},
  scatter:{name:'散射',bonus:'散射 · 命中後多 2 枚碎彈',color:'#8de5dd'},
  size:{name:'彈徑',bonus:'子彈大小 +20%',color:'#e4b6ef'}
};
let backdrop=null;
let mode='home', field, W=1,H=1, lastStamp=0, worldTime=0, idleTime=0, target=null, pointer=null, messageEnd=0;
let best=0, soundOn=false, audio=null, seed=0;
try{best=Math.max(0,Number(localStorage.getItem('pawcade-strike-best'))||0);soundOn=localStorage.getItem('pawcade-strike-sound')==='on'}catch{}
$('record').textContent=best;
const keys=new Set();
function soundLabel(){$('soundText').textContent=soundOn?'音效開':'音效關';$('sound').setAttribute('aria-pressed',String(soundOn))}
function prime(){if(!soundOn)return;try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}}
function tone(freq,sec=.08,shape='square',vol=.022,to=freq){
  if(!soundOn||!audio||audio.state!=='running')return;
  const o=audio.createOscillator(),g=audio.createGain(),n=audio.currentTime;
  o.type=shape;o.frequency.setValueAtTime(freq,n);o.frequency.exponentialRampToValueAtTime(Math.max(24,to),n+sec);
  g.gain.setValueAtTime(vol,n);g.gain.exponentialRampToValueAtTime(.0001,n+sec);o.connect(g);g.connect(audio.destination);o.start(n);o.stop(n+sec+.01)
}
soundLabel();$('sound').onclick=()=>{soundOn=!soundOn;soundLabel();prime();tone(510,.1,'sine');try{localStorage.setItem('pawcade-strike-sound',soundOn?'on':'off')}catch{}};
if(!document.documentElement.requestFullscreen)$('full').hidden=true;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}};
$('logo').getContext('2d').drawImage(Art.paw,0,0);
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
function resize(){
  const b=canvas.getBoundingClientRect();const factor=Math.max(.48,Math.min(1,700/Math.max(1,b.width),540/Math.max(1,b.height)));
  W=canvas.width=Math.max(1,Math.round(b.width*factor));H=canvas.height=Math.max(1,Math.round(b.height*factor));ctx.imageSmoothingEnabled=false;backdrop=document.createElement('canvas');backdrop.width=W;backdrop.height=H;Art.sky(backdrop.getContext('2d'),W,H,0,false)
}
new ResizeObserver(resize).observe(canvas);resize();
function rand(a=0,b=1){return a+Math.random()*(b-a)}
function notify(text,seconds=1.3){$('notice').textContent=text;messageEnd=worldTime+seconds}
function setText(id,value){const el=$(id),str=String(value);if(el.textContent!==str)el.textContent=str}
function stats(){
  const f=field;
  Elites.hud(f);
  setText('clock',Math.ceil(Math.max(0,(f.wave+1)*WAVE_SECONDS-f.t))+' s');
  setText('wave',f.boss?'首領戰':(f.wave+1)+' / '+stations.length);
  $('waveTimer').hidden=!!f.boss;$('bossHud').hidden=!f.boss;
  if(f.boss){
    const percent=Math.ceil(100*Math.max(0,f.boss.hp)/f.boss.maxHp);
    setText('bossState',f.boss.hp===0?'已擊破':f.boss.hp===f.boss.armorFloor?'裝甲閉合 · 閃過整輪紅彈':'核心外露 · 集中射擊');
    setText('bossPercent',percent+'%');$('bossHealth').value=percent
  }
  const capacity=MAX_SHIELD;
  setText('shield','◆ '.repeat(field.hp)+'◇ '.repeat(capacity-field.hp));
  const label='護盾 '+field.hp+' / '+capacity;
  if($('shield').getAttribute('aria-label')!==label)$('shield').setAttribute('aria-label',label);
  setText('attack',field.attack);setText('shots',field.shots);setText('kills',field.kills);
  $('combo').hidden=mode!=='play'||!!field.boss||!!field.elite||field.chain<4||field.chainUntil<=field.t;setText('comboCount',field.chain)
}
function play(petType,practiceWave=0){
  Art.badge($('stationPet'),petType);
  $('studyStatus').textContent='';
  prime();seed++;mode='play';worldTime=0;lastStamp=performance.now();clearInput();
  field={petType,t:0,wave:0,boss:null,x:0,hp:MAX_SHIELD,kills:0,chain:0,chainUntil:0,peakChain:0,hitSoundAt:0,flash:0,mods:{drone:0,rapid:0,scatter:0,size:0},pending:[],droneAt:0,answers:[],deferred:[],practice:!!practiceWave,care:practiceWave?null:ShooterSurvey.initCare(),rings:[],attack:1,shots:1,invulnerable:0,shotAt:0,nextPack:.2,nextGate:0,pack:0,foes:[],bullets:[],sparks:[],gate:null};
  $('eliteMenu').hidden=$('chooseWave').hidden=true;
  Elites.reset(field);
  if(practiceWave){
    const i=practiceWave-1,t=i*WAVE_SECONDS;
    // Match two gates and three upgrade picks per earlier wave.
    Object.assign(field,{wave:i,t,nextPack:t+.05,shotAt:t,droneAt:t,nextGate:i*2,
      invulnerable:.9,attack:i+1,shots:i+1,mods:{drone:i-1,rapid:i,scatter:2,size:i-1}});
    worldTime=t;
    $('surveyResult').hidden=$('careSummary').hidden=$('saveAnswers').hidden=true
  }
  $('station').hidden=true;$('recap').hidden=true;$('recap').open=false;$('home').hidden=true;$('modal').hidden=true;$('hud').hidden=false;$('loadout').hidden=false;$('pause').hidden=false;
  checkpoint=structuredClone(field);showEquipment();$('pause').textContent='Ⅱ 暫停';notify('第 '+(field.wave+1)+' 波 · '+waveNames[field.wave],1.6);stats();canvas.focus({preventScroll:true});tone(350,.18,'triangle',.05,670)
}
function home(){
  ShooterSurvey.leave();field=null;checkpoint=null;
  $('eliteMenu').hidden=$('eliteHud').hidden=$('chooseWave').hidden=true;
  mode='home';clearInput();$('bossHud').hidden=true;$('equipment').hidden=true;$('station').hidden=true;$('combo').hidden=true;$('home').hidden=false;$('modal').hidden=true;$('hud').hidden=true;$('loadout').hidden=true;$('pause').hidden=true;$('notice').textContent='';$('start').focus({preventScroll:true})
}
function showTrials(){
  home();$('home').hidden=true;$('eliteMenu').hidden=false;
  $('eliteMenu').scrollTop=0;$('trialTitle').focus({preventScroll:true})
}
function endTrial(alive){
  mode='end';clearInput();stats();
  $('notice').textContent='';
  $('pause').hidden=$('recap').hidden=$('toStation').hidden=true;
  $('modal').hidden=$('chooseWave').hidden=false;$('modal').scrollTop=0;
  $('cardlabel').lastElementChild.textContent='菁英試玩 · 第 '+(field.wave+1)+' 波';
  $('resultTitle').textContent=alive?'試玩完成！':'護盾耗盡';
  $('resultText').textContent='擊破菁英 '+field.eliteKills+' / '+Elites.lineup(field).length+' 隻　·　剩餘護盾 '+field.hp+' 格';
  $('again').textContent='再戰這一波';$('again').focus({preventScroll:true});
  tone(alive?490:180,.3,'triangle',.06,alive?920:70)
}
function end(alive){
  if(field.practice){endTrial(alive);return}
  $('eliteHud').hidden=true;
  mode='end';clearInput();$('combo').hidden=true;const isRecord=field.kills>best;if(isRecord){best=field.kills;$('record').textContent=best;try{localStorage.setItem('pawcade-strike-best',String(best))}catch{}}
  $('notice').textContent='';$('pause').hidden=true;$('modal').hidden=false;$('modal').scrollTop=0;$('cardlabel').lastElementChild.textContent='任務結算';
  $('resultTitle').textContent=alive?'赤鉗要塞已擊破！':'護盾耗盡';
  $('resultText').textContent='存活 '+Math.floor(field.t)+' 秒　·　擊破 '+field.kills+' 隻'+(isRecord?'\n創下個人新紀錄！':'\n個人最高擊破 '+best+' 隻');
  $('resultText').textContent+='\n最高連擊 '+field.peakChain;
  const list=$('recapList');list.replaceChildren();
  for (const entry of field.answers) {
    const item = ShooterSurvey.question(entry.code);
    const row = document.createElement('li');
    const answer = item.multi ? (entry.picks.join('、') || NO_PREP) : item.opts[entry.index].text;
    const prompt = document.createElement('span');
    prompt.textContent = item.q;
    row.append(prompt, answer);
    list.append(row);
  }
  renderSurveySummary();
  $('toStation').hidden = alive || !!field.boss;
  $('recap').hidden=!field.answers.length;$('recap').open=false;
  $('again').textContent=alive?'再玩一局':field.boss?'再戰首領':'重試這一波';$('again').focus({preventScroll:true});$('modal').scrollTop=0;tone(alive?490:180,.3,'triangle',.06,alive?920:70)
}
function showEquipment(){
  const parts=[];
  for(const [id,level] of Object.entries(field.mods)){
    if(!level)continue;
    const value=id==='scatter'?2*level+' 枚':id==='drone'?level+' 架':'+'+(20*level)+'%';
    parts.push(modules[id].name+' '+value)
  }
  setText('equipment',parts.join('　·　'));$('equipment').hidden=!parts.length
}
function enterStation() {
  const f = field;
  mode = 'station';
  Elites.reset(f);
  clearInput();
  f.foes.length = f.bullets.length = f.sparks.length = f.rings.length = 0;
  f.gate = null;
  f.flash = f.chain = 0;
  f.hp = MAX_SHIELD;
  f.pending = [];
  f.ready = false;
  f.reviewing = false;
  f.queue = ShooterSurvey.queue(f.wave);
  $('notice').textContent = '';
  $('modal').hidden = $('pause').hidden = $('gear').hidden = true;
  $('station').hidden = false;
  setText('stationWave', '第 ' + (f.wave + 1) + ' 波結束　護盾已補滿');
  const last = f.wave === stations.length - 1;
  setText('nextWave', last ? '首領戰　赤鉗要塞' : '下一波　' + waveNames[f.wave + 1]);
  renderQuestion();
  stats();
  tone(480, .18, 'triangle', .03, 690);
}

function renderQuestion() {
  const f = field;
  const item = ShooterSurvey.question(f.queue[0]);
  const options = $('answers');
  options.replaceChildren();
  $('answerNav').hidden = options.hidden = false;
  $('confirmChoice').disabled = true;
  const count = f.answers.length;
  $('answerProgress').value = count;
  setText('step', '已答 ' + count + ' / ' + ShooterSurvey.total);
  setText('stationCount', (f.reviewing ? '待補 ' : '本站剩 ') + f.queue.length + ' 題');
  setText('question', item.q);
  const reviewText = f.reviewing ? '補答先前略過的題目。再次略過就無法完成問卷。' : '';
  setText('stationHelp', reviewText + (item.multi ?
    '可複選。選「都不用特別準備」會清除其他選項。' : '選出最接近你的做法，再按確認。作答不限時。'));
  setText('skip', f.reviewing ? '略過此題' : '稍後補答');
  f.questionStartedAt = performance.now();
  let selected = null;
  const picked = new Set();
  const order = item.show || item.opts.map((_,index) => index);
  const choices = item.multi ? [...PREPARATIONS,NO_PREP] : order.map(i => item.opts[i].text);
  options.classList.toggle('multi',!!item.multi);
  choices.forEach((text, pos) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'answer';
    button.setAttribute('aria-pressed','false');
    const mark = document.createElement('b');
    mark.textContent = item.multi ? '' : 'ABCD'[pos];
    mark.setAttribute('aria-hidden','true');
    button.append(mark,text);
    button.onclick = () => {
      if (item.multi) {
        if (picked.has(text)) picked.delete(text);
        else {
          if (text === NO_PREP) picked.clear();
          else picked.delete(NO_PREP);
          picked.add(text);
        }
      } else {
        // 兩題有不同的顯示順序，儲存時仍以原始選項位置為準。
        selected = order[pos];
      }
      Array.from(options.children).forEach((el,i) => {
        const on = item.multi ? picked.has(choices[i]) : el === button;
        el.setAttribute('aria-pressed',String(on));
        if (item.multi) el.firstElementChild.textContent = on ? '✓' : '';
      });
      $('confirmChoice').disabled = item.multi ? !picked.size : selected === null;
    };
    options.append(button);
  });
  $('confirmChoice').onclick = () => {
    const ms = Math.max(0,Math.round(performance.now()-f.questionStartedAt));
    if (item.multi) {
      if (!picked.size) return;
      const picks = [...picked].filter(x => x !== NO_PREP);
      recordAnswer(item,prepIndex(picks),ms,picks);
    } else if (selected !== null) recordAnswer(item,selected,ms);
  };
  $('skip').onclick = () => recordAnswer(item, null);
  $('question').focus({preventScroll: true});
  $('station').scrollTop = 0;
}

function recordAnswer(item, index, ms, picks) {
  const f = field;
  if (mode !== 'station' || f.ready || f.queue[0] !== item.code) return;
  f.queue.shift();
  if (index === null) {
    if (!f.reviewing) f.deferred.push(item.code);
  } else {
    const row = {code:item.code,index,ms};
    if (item.multi) row.picks = picks;
    f.answers.push(row);
    ShooterSurvey.progress(f.answers,f.care,f.wave + 1);
  }
  if (!f.queue.length && f.wave === stations.length - 1 && !f.reviewing && f.deferred.length) {
    f.queue = f.deferred.splice(0);
    f.reviewing = true;
  }
  if (f.queue.length) renderQuestion();
  else showUpgrades();
}

const upgradesPerWave = 3;

function showUpgrades() {
  const f = field;
  f.ready = true;
  $('answerNav').hidden = $('answers').hidden = true;
  $('gear').hidden = false;
  $('answerProgress').value = f.answers.length;
  setText('step', '已答 ' + f.answers.length + ' / ' + ShooterSurvey.total);
  setText('question', '強化你的配備');
  const last = f.wave === stations.length - 1;
  let hint = '選擇 3 次強化，可以重複選擇同一項。';
  let action = '開始下一波';
  if (last) {
    const complete = f.answers.length === ShooterSurvey.total;
    action = complete && ShooterSurvey.consent ? '送出問卷並挑戰首領' : '挑戰首領';
    if (!complete) hint = ShooterSurvey.partialEnabled ?
      '本局有缺答，後台僅保留已暫存的進度。請選擇 3 次強化。' :
      '本局有缺答，作答僅留在本機。請選擇 3 次強化。';
  }
  setText('stationHelp', hint);
  setText('depart', action);
  ShooterSurvey.prepareSupplies(f.wave, f.care);
  const container = $('upgrades');
  container.replaceChildren();
  for (const [id, mod] of Object.entries(modules)) {
    const button = document.createElement('button');
    button.className = 'answer';
    button.textContent = mod.bonus;
    button.style.setProperty('--accent', mod.color);
    button.onclick = () => {
      if (f.pending.length >= upgradesPerWave) return;
      f.pending.push(id);
      updateUpgrades();
    };
    container.append(button);
  }
  $('resetGear').onclick = () => {
    f.pending.length = 0;
    updateUpgrades();
  };
  updateUpgrades();
  $('station').scrollTop = 0;
  $('question').focus({preventScroll:true});
}

function updateUpgrades() {
  const remaining = upgradesPerWave - field.pending.length;
  setText('stationCount', '還可選 ' + remaining + ' 次');
  setText('pending', field.pending.map(id => modules[id].name).join('、') || '請選擇 3 次');
  $('depart').disabled = remaining > 0;
  $('resetGear').disabled = remaining === upgradesPerWave;
  for (const button of $('upgrades').children) button.disabled = !remaining;
}

function depart() {
  const f = field;
  if (mode !== 'station' || !f.ready || f.pending.length !== upgradesPerWave) return;
  for (const id of f.pending) f.mods[id]++;
  showEquipment();
  ShooterSurvey.applySupplies(f.wave, f.care);
  f.pending = [];
  f.ready = false;
  f.hp = MAX_SHIELD;
  f.wave++;
  Elites.reset(f);
  f.pack = 0;
  f.x = 0;
  f.invulnerable = .9;
  f.nextPack = f.t + .05;
  f.shotAt = f.droneAt = f.t;
  clearInput();
  lastStamp = performance.now();
  mode = 'play';
  $('station').hidden = true;
  $('pause').hidden = false;
  if (f.wave === stations.length) {
    ShooterSurvey.finish(f.answers, f.care);
    startBoss();
  } else {
    notify('第 ' + (f.wave + 1) + ' 波 · ' + waveNames[f.wave], 1.5);
  }
  checkpoint = structuredClone(f);
  stats();
  canvas.focus({preventScroll:true});
  tone(420, .20, 'triangle', .045, 830);
}

function renderSurveySummary() {
  const summary = ShooterSurvey.result();
  setText('surveyResult', summary || '問卷已答 ' + field.answers.length + ' / ' + ShooterSurvey.total + ' 題');
  $('surveyResult').hidden = false;
  setText('studyStatus', ShooterSurvey.status);
}

$('toStation').onclick = () => {
  if (mode !== 'end' || field.practice || field.boss || field.hp !== 0) return;
  field.t = worldTime = (field.wave + 1) * WAVE_SECONDS;
  field.nextGate = (field.wave + 1) * 2;
  enterStation();
};

function pause(){
  if (mode !== 'play') return;
  $('toStation').hidden = true;
  if(!field.practice)renderSurveySummary();
  $('chooseWave').hidden=!field.practice;$('eliteHud').hidden=true;
  mode='pause';$('modal').scrollTop=0;$('combo').hidden=true;$('recap').hidden=true;clearInput();$('notice').textContent='';$('modal').hidden=false;$('pause').hidden=true;
  $('cardlabel').lastElementChild.textContent='暫停中';$('resultTitle').textContent='稍作休息';$('resultText').textContent=field.boss?'首領戰 · '+BOSS_NAME:'第 '+(field.wave+1)+' 波　·　剩餘 '+Math.ceil((field.wave+1)*WAVE_SECONDS-field.t)+' 秒';$('again').textContent='繼續遊戲';$('again').focus({preventScroll:true});$('modal').scrollTop=0
}
function resume(){if(mode!=='pause')return;mode='play';Elites.hud(field);$('modal').hidden=true;$('pause').hidden=false;lastStamp=performance.now();canvas.focus({preventScroll:true})}
function retry(){
  field=structuredClone(checkpoint);mode='play';$('chooseWave').hidden=true;clearInput();worldTime=field.t;lastStamp=performance.now();
  $('modal').hidden=true;$('recap').hidden=true;$('pause').hidden=false;
  notify(field.boss?'再戰 · '+BOSS_NAME:'第 '+(field.wave+1)+' 波 · '+waveNames[field.wave],1.2);
  showEquipment();stats();canvas.focus({preventScroll:true})
}
$('depart').onclick=depart;$('start').onclick=ShooterSurvey.show;$('pause').onclick=pause;$('again').onclick=()=>mode==='pause'?resume():(field.practice||field.hp===0)?retry():ShooterSurvey.show();$('homeButton').onclick=home;
$('chooseWave').onclick=$('tryElites').onclick=showTrials;
$('leaveTrials').onclick=()=>{home();$('tryElites').focus({preventScroll:true})};
for(const [wave,key] of [[5,'bomb'],[6,'eye'],[7,'queen']]){
  const pic=$('badge'+wave),c=pic.getContext('2d');
  c.imageSmoothingEnabled=false;
  EliteArt.draw(c,key,72,64,key==='bomb'?126:144);
  $('try'+wave).onclick=()=>play('other',wave)
}
$('portalHome').onclick = () => {
  // 已有尚未送出的答案時，避免誤觸使整局紀錄消失。
  if (field?.answers.length && !field.boss && !field.practice) {
    const openedAt = performance.now();
    const leave = window.confirm('返回大廳會結束本局，未送出的作答將不會保留。確定返回嗎？');
    if (!leave) {
      lastStamp = performance.now();
      // 不把離開確認視窗停留的時間計入當題作答時間。
      if (mode === 'station' && field.queue?.length) {
        field.questionStartedAt += lastStamp - openedAt;
      }
      return;
    }
  }
  ShooterSurvey.leave();
  location.href = PetPortal.url('../index.html');
};
function clearInput(){keys.clear();target=null;pointer=null}
window.addEventListener('blur',()=>{clearInput();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('keydown',e=>{
  if(['Escape','KeyP'].includes(e.code)&&!e.repeat&&(mode==='play'||mode==='pause')){e.preventDefault();if(mode==='play')pause();else resume();return}
  if(mode==='play'&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){e.preventDefault();keys.add(e.code);target=null}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
canvas.addEventListener('pointerdown',e=>{if(mode!=='play'||pointer!==null)return;canvas.focus({preventScroll:true});pointer=e.pointerId;canvas.setPointerCapture(e.pointerId);
  const b=canvas.getBoundingClientRect();target=bounds(((e.clientX-b.left)/b.width-.5)/.45,-.94,.94)
});
canvas.addEventListener('pointermove',e=>{if(mode!=='play'||pointer!==e.pointerId)return;const b=canvas.getBoundingClientRect();target=bounds(((e.clientX-b.left)/b.width-.5)/.45,-.94,.94)});
function release(e){if(pointer===e.pointerId){target=null;pointer=null}}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
function project(x,z){return {x:W*(.5+x*(.1+.35*(.45*z+.55*z*z))),y:H*(.218+.633*(.45*z+.55*z*z))}}
function foe(x,z,k,heavy=false){
  const baseHp=heavy?10+field.wave*3:(2+field.wave+(k===1?1:0));
  const hp=baseHp*waveHealthMultipliers[field.wave];
  const enemy={x:bounds(x,-.96,.96),z,k,heavy,hp,maxHp:hp,phase:rand(0,6),hit:0};
  field.foes.push(enemy);return enemy
}
function pack(){
  const f=field,n=f.pack++,wave=f.wave===0?0:f.wave%2===1?1:2;
  const count=wave===0?Math.min(10,2+n):wave===1?Math.min(14,10+Math.floor(n/3)):Math.min(18,14+Math.floor(n/3));
  const armored=(wave>0||f.t>=12)&&(n%3===1||wave===2&&n%2===0);
  const normal=count-Number(armored);
  if(wave===1||(wave===2&&n%3===1)){
    const base=rand(-.72,.72), other=base<0?base+.65:base-.65;
    for(let i=0;i<normal;i++){
      const row=Math.floor(i/2),left=i%2===0;
      foe(left?base:other,-.058*row-(left?0:.05),left||row%3?1:0)
    }
  }else if(count<=5){
    const center=n===0?0:rand(-.3,.3);
    for(let i=0;i<normal;i++)foe(center+(i-(normal-1)/2)*.31,-.025*(i%2),0)
  }else{
    const gap=(n*3+seed)%8,offset=rand(-.04,.04);
    const lanes=[0,2,4,6,8,1,3,5,7].filter(lane=>lane!==gap&&lane!==gap+1);
    for(let i=0;i<normal;i++){
      const lane=lanes[i%lanes.length],row=Math.floor(i/lanes.length);
      foe(-.9+lane*.225+offset,-.095*row-(lane%2)*.025,(lane+n)%5===0?1:0)
    }
  }
  if(armored){
    const side=n%2===0?-1:1,guard=foe(side*rand(.46,.84),.012,2,true);
    if(wave>0&&n%3===1)guard.dash={phase:'approach',time:0,from:guard.x,to:0}
  }
}
function dronePosition(f,index){
  const side=index%2===0?-1:1,rank=Math.floor(index/2);
  return {x:bounds(f.x+side*(.145+.055*rank),-1.09,1.09),z:.957-.056*rank}
}
const bulletRadius={main:.021,drone:.016,shard:.014};

// World-space radii drive both the on-screen projectile and its collision area.
function projectile(kind,x,z,vx,vz,range,damage){
  return {kind,x,z,vx,vz,life:range,damage,radius:bulletRadius[kind]*(1+.2*field.mods.size)}
}
function fireDrones(){
  const f=field;
  for(let i=0;i<f.mods.drone;i++){
    const pos=dronePosition(f,i);
    f.bullets.push(projectile('drone',pos.x,pos.z-.024,0,-2.05,.55,f.attack))
  }
}
function barrelAngle(f,i,focus){
  if(f.shots===1)return 0;
  const side=i-(f.shots-1)/2;
  const angle=2*side/(f.shots-1)*Math.min(65,f.mods.scatter*5);
  // Wide spread can leave the centre empty on even salvos.
  const degrees=focus&&Math.abs(side)===.5?bounds(angle,-12,12):angle;
  return degrees*Math.PI/180
}
function fire(){
  const f=field;
  for(let i=0;i<f.shots;i++){
    const barrel=(i-(f.shots-1)/2)*.068;
    const angle=barrelAngle(f,i,!!f.elite);
    const vx=2.05*Math.sin(angle),vz=-2.05*Math.cos(angle);
    f.bullets.push(projectile('main',f.x+barrel,.946,vx,vz,.64,f.attack))
  }
  f.flash=.054;tone(490,.055,'triangle',.016,220)
}
function scatterFrom(enemy,shards){
  const tiers=field.mods.scatter;
  // Each tier keeps the previous pair and adds a wider pair. Fragments never split again.
  for(let tier=0;tier<tiers;tier++){
    const angle=(tier<6?21+tier*10:72+12*(1-Math.exp(-(tier-5)*.25)))*Math.PI/180;
    for(const side of [-1,1]){
      const shard=projectile('shard',enemy.x,enemy.z,side*1.85*Math.sin(angle),-1.55*Math.cos(angle),.34,1);
      shard.source=enemy;shards.push(shard)
    }
  }
}
function advanceBullets(dt){
  const f=field,remaining=[],shards=[];
  for(const bullet of f.bullets){
    const x0=bullet.x,z0=bullet.z;
    bullet.x+=bullet.vx*dt;bullet.z+=bullet.vz*dt;bullet.life-=dt;
    let target=null,bestTime=Infinity;
    for(const enemy of f.foes){
      if(enemy.hp<=0||enemy.z<0||enemy===bullet.source)continue;
      const halfX=(enemy.rx ?? (enemy===f.boss ? .32 : enemy.heavy ? .102 : .068))+bullet.radius;
      const halfZ=(enemy.rz ?? (enemy===f.boss ? .085 : enemy.heavy ? .034 : .023))+bullet.radius*.55;
      // Intersect this frame's segment with the enemy box, expanded by the bullet radius.
      let enter=0,exit=1;
      const dz=bullet.z-z0,dx=bullet.x-x0;
      const nearZ=(enemy.z+halfZ-z0)/dz,farZ=(enemy.z-halfZ-z0)/dz;
      enter=Math.max(enter,nearZ);exit=Math.min(exit,farZ);
      if(enter>exit)continue;
      if(dx===0){
        if(Math.abs(enemy.x-x0)>halfX)continue
      }else{
        const left=(enemy.x-halfX-x0)/dx,right=(enemy.x+halfX-x0)/dx;
        enter=Math.max(enter,Math.min(left,right));exit=Math.min(exit,Math.max(left,right))
      }
      if(enter<=exit&&enter<bestTime){bestTime=enter;target=enemy}
    }
    if(target){
      if(target===f.boss&&target.hp===target.armorFloor)continue;
      target.hp=Math.max(target===f.boss?target.armorFloor:0,target.hp-bullet.damage);
      target.hit=.11;registerHit(target);
      if(bullet.kind==='main'&&target!==f.boss)scatterFrom(target,shards)
    }else if(bullet.life>0&&bullet.z>-.018&&Math.abs(bullet.x)<1.42){
      remaining.push(bullet)
    }
  }
  f.bullets=remaining.concat(shards)
}
function burst(x,z,color,num){
  for(let i=0;i<num;i++)field.sparks.push({x,z,dx:rand(-.5,.5),dz:rand(-.17,.13),life:rand(.16,.38),col:color})
}
function registerHit(enemy){
  const f=field;
  f.chain=f.t<=f.chainUntil?f.chain+1:1;f.chainUntil=f.t+.58;f.peakChain=Math.max(f.peakChain,f.chain);
  if(enemy.hp>0){
    burst(enemy.x,enemy.z,enemy.heavy?'#ffc578':'#ffe5b2',2);
    if(f.t>=f.hitSoundAt){tone(enemy.heavy?165:245,.045,'triangle',.035,105);f.hitSoundAt=f.t+.066}
    return
  }
  f.kills++;
  const color=['#baf592','#ffbdaf','#ffd47e'][enemy.k];
  burst(enemy.x,enemy.z,color,enemy.heavy?18:7);
  f.rings.push({x:enemy.x,z:enemy.z,age:0,heavy:enemy.heavy,color});
  if(enemy.heavy||f.t>=f.hitSoundAt){tone(enemy.heavy?185:140,enemy.heavy?.16:.08,'sawtooth',.024,55);f.hitSoundAt=f.t+.045}
}
function takeGate(g){
  const f=field,ammo=(f.x<0)===g.ammoLeft,stat=ammo?'shots':'attack';
  const oldValue=f[stat];f[stat]++;
  notify((ammo?'每發彈數':'攻擊力')+'　'+oldValue+' → '+f[stat],1.3);
  burst(f.x,.93,ammo?'#aaffcd':'#ffe395',18);
  tone(ammo?450:340,.19,'triangle',.06,ammo?900:790);f.gate=null;stats()
}
function hurtPlayer(grace){
  const f=field;f.hp--;f.invulnerable=grace;burst(f.x,.96,'#ffa47f',16);tone(160,.23,'sawtooth',.045,48);
  if(f.hp===0){stats();end(false)}else if(!f.elite)notify('護盾受擊',.8)
}
function update(dt){
  const f=field;f.t+=dt;worldTime=f.t;
  const boundary=(f.wave+1)*WAVE_SECONDS;
  if(!f.boss&&f.t>=boundary){f.t=worldTime=boundary;if(f.practice)endTrial(true);else enterStation();return}
  const dir=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
  const travel=dt;
  if(target!==null){const gap=target-f.x;f.x+=Math.sign(gap)*Math.min(Math.abs(gap),travel*4.1)}else f.x=bounds(f.x+dir*travel*2.5,-.94,.94);
  f.invulnerable=Math.max(0,f.invulnerable-dt);
  if(!f.boss&&f.t>=f.nextPack&&f.t<boundary-2.1){
    if(!Elites.escort(f))pack();
    const interval=f.wave===0?Math.max(1.03,2.1-.07*f.t):f.wave===1?.98:.86;
    f.nextPack=f.t+interval
  }
  if(!f.boss&&f.nextGate<gateTimes.length&&f.t>=gateTimes[f.nextGate]){
    f.gate={z:.03,ammoLeft:(f.nextGate+seed)%2===1};f.nextGate++
  }
  if(f.gate){f.gate.z+=dt*.31;if(f.gate.z>=.965)takeGate(f.gate)}
  f.flash=Math.max(0,f.flash-dt);
  const rate=1+.2*f.mods.rapid;
  if(f.t>=f.shotAt){fire();f.shotAt=Math.max(f.t, f.shotAt+.145/rate)}
  if(f.mods.drone&&f.t>=f.droneAt){fireDrones();f.droneAt=Math.max(f.t, f.droneAt+.34/rate)}
  if(f.boss)updateBoss(dt);
  else if(f.wave>=4)Elites.move(f,dt);
  for(const e of f.foes){
    if(e===f.boss||e.elite)continue;
    if(e.bee){Elites.fly(e,dt);continue}
    if(e.dash&&e.z>=.53){
      const d=e.dash;d.time+=dt;
      if(d.phase==='approach'){d.phase='warn';d.to=f.x;d.from=e.x;d.time=0}
      if(d.phase==='warn'&&d.time>=.78){d.phase='dash';d.time=0}
      if(d.phase==='dash'){const progress=Math.min(1,d.time/.55);e.x=d.from+(d.to-d.from)*progress;e.z=.53+.49*progress;if(progress===1){e.z=1.03;e.dash=null}}
      e.hit=Math.max(0,e.hit-dt);continue
    }
    e.z+=dt*(.218+.018*f.wave+(e.heavy?.012:0));e.hit=Math.max(0,e.hit-dt);
    if(e.z>.26&&e.z<.88)e.x+=Math.sign(f.x-e.x)*Math.min(Math.abs(f.x-e.x),(e.heavy?.055:.018)*dt);
  }
  advanceBullets(dt);
  if(f.elite){Elites.resolve(f);if(mode==='end')return}
  if(f.boss){
    if(f.boss.hp<=0){stats();end(true);return}
    advanceBossShots(dt);if(mode==='end')return
  }
  for(const e of f.foes){
    if(!e.elite&&e.hp>0&&e.z>.943&&e.z<1.018&&Math.abs(f.x-e.x)<(e.heavy?.12:.072)&&f.invulnerable<=0){
      e.hp=0;hurtPlayer(2.85);if(mode==='end')return
    }
  }
  f.foes=f.foes.filter(e=>e.hp>0&&e.z<1.16);
  for(const s of f.sparks){s.x+=s.dx*dt;s.z+=s.dz*dt;s.life-=dt}f.sparks=f.sparks.filter(s=>s.life>0);
  for(const ring of f.rings)ring.age+=dt;f.rings=f.rings.filter(r=>r.age<.24);
  if(worldTime>messageEnd&&$('notice').textContent)$('notice').textContent=''
}
function line(color,x,y,ex,ey,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke()}
function road(){
  ctx.drawImage(backdrop,0,0);
  const start=project(-1,0),right=project(1,0),far=project(1,1.4),left=project(-1,1.4);
  Art.shape(ctx,'#354c49',[[start.x,start.y],[right.x,right.y],[far.x,far.y],[left.x,left.y]]);
  for(let i=0;i<16;i++){
    const z=(i/12+(worldTime*.25)%(.0833333));if(z>1.32)continue;
    const a=project(-1,z),b=project(1,z);line('#48635b',a.x,a.y,b.x,b.y,1);
    const near=project(1,z+.034);
    for(const side of [-1,1]){
      const x=project(side,z).x,xx=project(side,z+.034).x;Art.shape(ctx,i%3?'#76a698':'#dfbd72',[[x,a.y],[x+side*(1+z*4),a.y],[xx+side*(1+z*5),near.y],[xx,near.y]])
    }
  }
  for(const i of [-1,-.5,0,.5,1]){const a=project(i,0),b=project(i,1.4);line(Math.abs(i)===1?'#b9ba8f':'#597065',a.x,a.y,b.x,b.y,Math.abs(i)===1?2:1)}
}
function gate(g,front){
  const z=g.z,p=project(0,z),edge=project(1,z).x-p.x,height=Math.min(H*.20,12+z*H*.17);
  for(const side of [-1,1]){
    const ammo=(side===-1)===g.ammoLeft, c=ammo?'#8af1c2':'#ffd187';
    const l=p.x+(side<0?-edge:1),r=p.x+(side<0?-1:edge);const top=p.y-height;
    if(!front){ctx.fillStyle=ammo?'rgba(86,233,162,.14)':'rgba(238,178,99,.14)';ctx.fillRect(l,top,r-l,height);continue}
    Art.rect(ctx,c,l,top,r-l,2);Art.rect(ctx,c,side===-1?l:r-2,top,2,height);Art.rect(ctx,c,l,p.y-1,r-l,1);
    const font=Math.min(20,Math.max(9,Math.min((r-l)/3.3,9+z*14)));
    ctx.font='900 '+font+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    const label=ammo?'彈數 +1':'攻擊力 +1',tw=Math.min(r-l,ctx.measureText(label).width+9);
    Art.rect(ctx,'#203333',(l+r-tw)/2,top-font*.62,tw,font*1.23);ctx.fillStyle=c;ctx.fillText(label,(l+r)/2,top+1,tw-4)
  }
}
function frameGame(){
  road();const f=field;
  if(f.gate)gate(f.gate,false);
  if(f.wave>=4&&!f.boss)Elites.trails(f);
  for(const b of f.bullets){
    if(b.z<0)continue;
    const p=project(b.x,b.z);
    const trailTime=b.kind==='shard'?.022:.029;
    const q=project(b.x-b.vx*trailTime,b.z-b.vz*trailTime);
    const color=b.kind==='shard'?'#80e3cf':b.kind==='drone'?'#e9ac64':f.attack>1?'#ffac73':'#75cfad';
    const width=2*b.radius*(project(1,b.z).x-W*.5);
    line(color,q.x,q.y,p.x,p.y,width);
    line(b.kind==='shard'?'#ccfff2':'#fff3c0',q.x,q.y,p.x,p.y,Math.max(1,width*.42))
  }
  const scale=Math.min(W*.114,H*.155);
  for(const e of f.foes){
    if(e.dash&&e.dash.phase==='warn'){
      const a=project(e.x,e.z),b=project(e.dash.to,.99);
      ctx.save();ctx.setLineDash([4,5]);line('#ffaf78',a.x,a.y,b.x,b.y,2);ctx.restore();
      Art.rect(ctx,'#ffbb82',b.x-6,b.y,12,2)
    }
  }
  for(const e of [...f.foes].sort((a,b)=>a.z-b.z)){if(e===f.boss){drawBoss(e);continue}
    if(e.elite||e.z<0)continue;const p=project(e.x,e.z),size=scale*(.24+e.z*1.12)*(e.heavy?1.36:.88);
    const cy=p.y-size*.25+Math.sin(f.t*5+e.phase)*1.4;
    Art.rect(ctx,'#243b39',p.x-size*.4,p.y+size*.08,size*.8,1+e.z*3);
    const sprites=e.hit>.065?Art.hitFoes:Art.combatFoes;
    Art.draw(ctx,e.bee?EliteArt.bee:sprites[e.heavy?3:e.k],p.x,cy,size);
    if(e.heavy||e.hit>0){
      const bw=Math.max(9,size*.72),top=cy-size*.46-4;
      Art.rect(ctx,'#17292d',p.x-bw/2-1,top-1,bw+2,4);
      Art.rect(ctx,e.heavy?'#ffc775':'#ade2aa',p.x-bw/2,top,bw*e.hp/e.maxHp,2)
    }
  }
  for(const r of f.rings){
    const p=project(r.x,r.z),progress=r.age/.24,radius=scale*(.20+r.z)*(.14+progress*(r.heavy?.78:.46));
    ctx.strokeStyle=r.color;ctx.globalAlpha=1-progress;ctx.lineWidth=r.heavy?2:1;ctx.beginPath();ctx.arc(p.x,p.y-radius*.22,radius,0,Math.PI*2);ctx.stroke()
  }
  ctx.globalAlpha=1;
  if(f.gate)gate(f.gate,true);
  if(f.effect)Elites.effect(f);
  const pos=project(f.x,.99),size=scale*1.08;
  for(let i=0;i<f.mods.drone;i++){
    const offset=dronePosition(f,i),drone=project(offset.x,offset.z),dw=Math.max(4,size*.115);
    const y=drone.y-size*.07+Math.sin(f.t*5+i)*1.2;
    Art.shape(ctx,'#eed394',[[drone.x,y-dw],[drone.x+dw,y+dw*.3],[drone.x,y+dw*.65],[drone.x-dw,y+dw*.3]]);
    Art.rect(ctx,'#31524d',drone.x-dw*.42,y-dw*.25,dw*.84,dw*.7);
    Art.rect(ctx,'#94f4d6',drone.x-dw*.25,y+dw*.62,dw*.5,dw*.65)
  }
  if(!(f.invulnerable>0&&Math.floor(f.invulnerable*6)%2)){
    Art.shape(ctx,'#72cdb4',[[pos.x-size*.12,pos.y+size*.13],[pos.x+size*.12,pos.y+size*.13],[pos.x+size*.055,pos.y+size*(.54+.07*Math.sin(f.t*22))],[pos.x-size*.055,pos.y+size*.49]]);
    if(f.shots>1){
      const rackWidth=(f.shots-1)*.068*(project(1,.946).x-W*.5);
      Art.rect(ctx,'#4c7d77',pos.x-rackWidth/2-2,pos.y-size*.48,rackWidth+4,3);
      for(let i=0;i<f.shots;i++)Art.rect(ctx,'#e4d9b2',pos.x-rackWidth/2+i*rackWidth/(f.shots-1)-1,pos.y-size*.51,3,4)
    }
    if(f.mods.rapid)Art.rect(ctx,'#ffab87',pos.x-size*.06,pos.y-size*.53,size*.12,size*.10);
    Art.draw(ctx,Art.pilots[f.petType].back,pos.x,pos.y-size*.15,size);
    if(f.flash>0&&!motion.matches){
      const y=pos.y-size*.57;
      Art.shape(ctx,'#ffdc95',[[pos.x-3,y],[pos.x,y-size*.13],[pos.x+3,y],[pos.x,y+3]])
    }
  }
  if(f.boss)drawBossShots(f.boss);
  for(const s of f.sparks){const p=project(s.x,s.z);Art.rect(ctx,s.col,p.x,p.y,1+Math.max(0,s.z)*2,2)}
  // Draw the fuse/timer above impact particles.
  if(f.elite)Elites.draw(f.elite);
}
function loop(now){
  const dt=Math.min(60.05,Math.max(0,(now-(lastStamp||now))/1000));lastStamp=now;
  if(mode==='home'){if(!motion.matches)idleTime+=dt;Art.menu(ctx,W,H,idleTime)}
  else if(mode!=='station'){if(mode==='play'){let remain=field.wave>=4&&!field.boss?Math.min(dt,.15):dt;while(remain>.000001&&mode==='play'){const step=Math.min(1/60,remain);update(step);remain-=step}stats()}frameGame()}
  requestAnimationFrame(loop)
}
if (new URLSearchParams(location.search).get('practice') === '1') showTrials();
else ShooterSurvey.startFromTeam();
requestAnimationFrame(loop);
