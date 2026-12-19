'use strict';
const Elites=(()=>{
  // Times are wave-local. The next gate reaches the pilot at 3.37 and 15.02 s.
  const plan={
    5:[[4,'bomb',-.63],[16.2,'bomb',.65]],
    6:[[3.9,'eye',.48],[9.1,'bomb',-.67],[16.3,'eye',-.52]],
    7:[[3.8,'queen',-.50],[9.45,'eye',.49],[16.6,'bomb',.69]]
  };
  const species={
    bomb:{name:'巨爆獸',color:'#ff926f',rx:.38,rz:.098,z:.59,duration:5,base:810,window:2.8},
    eye:{name:'狙擊魔眼',color:'#e7abff',rx:.25,rz:.061,z:.50,duration:3.35,base:1120,window:2.35},
    queen:{name:'蜂巢女王',color:'#baf48e',rx:.28,rz:.072,z:.55,duration:5.25,base:2100,window:3.05}
  };
  const lockTime=1.95,beamWidth=.18;
  const lineup=f=>plan[f.wave+1]||[];
  function reset(f){
    f.encounter=0;f.elite=null;f.eliteKills=0;f.effect=null;
    $('eliteHud').hidden=true
  }
  // Limit HP by the shots that actually intersect a centred target. Extreme
  // spread, or a run with only one barrel, must still allow a timely kill.
  function health(f,s){
    const radius=.021*(1+.2*f.mods.size);
    let barrels=0,wingmen=0;
    for(let i=0;i<f.shots;i++){
      const side=i-(f.shots-1)/2;
      const angle=barrelAngle(f,i,true);
      if(Math.abs(side*.068+(.946-s.z-s.rz)*Math.tan(angle))<=s.rx+radius)barrels++
    }
    for(let i=0;i<f.mods.drone;i++){
      if(.145+.055*Math.floor(i/2)<=s.rx+.016*(1+.2*f.mods.size))wingmen++
    }
    const dps=f.attack*(1+.2*f.mods.rapid)*(Math.max(1,barrels)/.145+wingmen/.34);
    const aimed=dps*s.window;
    const base=s.base*(s===species.bomb?1+.55*(f.wave-4):s===species.eye&&f.wave===6?1.35:1);
    return Math.max(1,Math.round(Math.min(base*1.3,base*.43+aimed*.57,aimed*1.08)))
  }
  // Send small escorts down the opposite side during an encounter.
  function escort(f){
    const local=f.t-f.wave*WAVE_SECONDS;
    const event=lineup(f).find(([at,key])=>local>=at-2.25&&local<at+species[key].duration-.5);
    if(!event)return false;
    const n=f.pack++;
    if(n%2===0){
      const side=-Math.sign(event[2]);
      for(let i=0;i<3;i++)foe(side*(.90-.17*i),-.09*i,(i+n)%2)
    }
    return true
  }
  function arrive(f,at,key,x){
    const s=species[key],hp=health(f,s);
    const e={elite:key,k:2,x,baseX:x,z:.12,spawn:f.wave*WAVE_SECONDS+at,age:0,hp,maxHp:hp,
      heavy:true,hit:0,rx:s.rx,rz:s.rz,aim:f.x,locked:false,broods:0,tick:5};
    f.elite=e;f.foes.push(e);f.encounter++;
    $('notice').textContent='';
    $('eliteHud').style.setProperty('--accent',s.color);
    setText('eliteName',s.name);
    tone(190,.28,'triangle',.046,500)
  }
  function swarm(f,e){
    const mid=bounds(f.x,-.41,.41);
    for(const offset of [-.48,0,.48]){
      const x=e.x+offset*.25;
      const bee=foe(x,e.z+.025,0);
      bee.hp=bee.maxHp=Math.max(2,Math.ceil(e.maxHp*.046));
      bee.bee={from:x,lane:mid+offset,age:0,z:bee.z}
    }
    e.broods++;tone(675,.15,'triangle',.04,265)
  }
  function fly(bee,dt){
    const b=bee.bee;b.age+=dt;
    const a=Math.min(1,b.age/.86);
    bee.x=b.from+(b.lane-b.from)*(1-(1-a)**2);
    bee.z=b.z+.085*a+Math.max(0,b.age-.56)*.313;
    bee.hit=Math.max(0,bee.hit-dt)
  }
  function move(f,dt){
    if(f.effect&&(f.effect.age+=dt)>=f.effect.life)f.effect=null;
    const next=lineup(f)[f.encounter];
    if(next&&f.t>=f.wave*WAVE_SECONDS+next[0]&&!f.elite)arrive(f,...next);
    const e=f.elite;if(!e)return;
    const s=species[e.elite];
    e.age=f.t-e.spawn;e.hit=Math.max(0,e.hit-dt);
    e.z=.12+(s.z-.12)*(1-Math.max(0,1-e.age/1.25)**2);
    if(e.elite==='eye'&&!e.locked){
      e.aim=f.x;
      if(e.age>=lockTime){e.locked=true;tone(620,.13,'square',.018,390)}
    }
    if(e.elite==='queen')e.x=e.baseX+.22*Math.sin(e.age*1.41);
    if(e.elite==='bomb'){
      const n=Math.ceil(s.duration-e.age);
      if(n>0&&n<e.tick){e.tick=n;tone(850-n*95,.095,'sine',.052)}
    }
  }
  // Resolve after player bullets, so a last-frame kill disarms the attack.
  function resolve(f){
    const e=f.elite;if(!e)return;
    const s=species[e.elite],key=e.elite;
    if(e.hp>0&&e.age+1e-8<s.duration){
      if(key==='queen'&&e.broods<2&&e.age>=[1.36,3.62][e.broods])swarm(f,e);
      return
    }
    const destroyed=e.hp===0;
    e.hp=0;f.elite=null;$('eliteHud').hidden=true;
    if(destroyed){
      f.eliteKills++;
      notify(key==='bomb'?'巨爆獸擊破 · 引信解除':key==='eye'?'魔眼擊破 · 射線中斷':'蜂后擊破 · 停止召喚',1.15);
      tone(460,.21,'triangle',.065,1010);
      return
    }
    if(key==='bomb'){
      f.effect={type:'blast',x:e.x,z:e.z,life:.69,age:0};
      burst(e.x,e.z,'#ff6d45',36);burst(e.x,e.z,'#ffe9a9',27);
      tone(134,.45,'sawtooth',.075,36);
      // The full-field blast always costs one shield. It is not a collision.
      hurtPlayer(Math.max(2.85,f.invulnerable));
      if(f.hp)notify('巨爆獸自爆 · 護盾 −1',1.48)
    }else if(key==='eye'){
      f.effect={type:'beam',x:e.x,z:e.z,aim:e.aim,life:.37,age:0};
      tone(790,.28,'sawtooth',.032,62);
      if(Math.abs(f.x-e.aim)<=beamWidth){
        if(f.invulnerable<=0)hurtPlayer(2.85);
        else notify('護盾擋下射線',.92)
      }else notify('閃避成功！',.92)
    }else notify('蜂后撤退',.88)
  }
  function hud(f){
    const e=f.elite;
    $('eliteHud').hidden=!e||mode!=='play';
    if(!e)return;
    const key=e.elite,s=species[key];
    const left=Math.max(0,s.duration-e.age);
    let hint,clock;
    if(key==='bomb'){
      hint='倒數結束前擊破，否則全場爆炸';
      clock='自爆 '+(Math.ceil(left*10)/10).toFixed(1)+' 秒'
    }else if(key==='eye'){
      hint=e.locked?'已鎖定！移出紅色射線':'正在瞄準，鎖定後再閃避';
      clock=e.locked?'發射 '+(Math.ceil(left*10)/10).toFixed(1)+' 秒':'追蹤中'
    }else{
      hint=e.broods<2?'擊破蜂后可阻止下一批小蜂':'閃開綠色虛線，或直接擊落小蜂';
      clock=e.broods<2?'還有 '+(2-e.broods)+' 批':'蜂群突襲'
    }
    setText('eliteHint',hint);setText('eliteClock',clock);
    $('eliteClock').classList.toggle('urgent',!!e.locked||key==='bomb'&&left<=2);
    $('eliteLife').value=100*e.hp/e.maxHp
  }
  function ray(e,firing=false){
    const origin=project(e.x,e.z),mid=project(e.aim,.99);
    const left=project(e.aim-beamWidth,.99),right=project(e.aim+beamWidth,.99);
    const strong=firing||e.locked,accent=strong?'#ff6575':'#ffdd82';
    ctx.save();
    Art.shape(ctx,firing?'#ff416dba':strong?'#ff3f6066':'#ffd96029',
      [[origin.x,origin.y],[right.x,right.y],[left.x,left.y]]);
    if(!strong)ctx.setLineDash([5,4]);
    for(const edge of [left,right])line(accent,origin.x,origin.y,edge.x,edge.y,strong?2:1.5);
    line(firing?'#fff6d9':accent,origin.x,origin.y,mid.x,mid.y,firing?Math.max(6,W*.027):1.5);
    ctx.setLineDash([]);line(accent,left.x,mid.y,right.x,mid.y,4);
    for(const sign of [-1,1]){
      const x=sign===1?right.x:left.x,y=mid.y-11;
      line(accent,x,y-5,x+sign*6,y,3);line(accent,x,y+5,x+sign*6,y,3)
    }
    ctx.restore()
  }
  function trails(f){
    if(f.elite?.elite==='eye')ray(f.elite);
    for(const e of f.foes)if(e.bee&&e.z<.95){
      const a=project(e.x,e.z),b=project(e.bee.lane,.99);
      ctx.save();ctx.setLineDash([4,5]);line('#d8fc89',a.x,a.y,b.x,b.y,1.5);ctx.restore();
      line('#eaffaa',b.x-5,b.y,b.x+5,b.y,3)
    }
  }
  function draw(e){
    const p=project(e.x,e.z),key=e.elite;
    const size=Math.min(W*(key==='bomb'?.385:.325),H*(key==='bomb'?.315:.262))*(.54+e.z*.8);
    const y=p.y-size*(key==='bomb'?.15:.07)+(motion.matches?0:Math.sin(e.age*4.8)*2);
    const beat=motion.matches?0:Math.floor(e.age*(key==='queen'?8:4))%2;
    Art.rect(ctx,'#12282bbf',p.x-size*.32,p.y+size*.24,size*.64,4);
    EliteArt.draw(ctx,e.locked?'locked':key,p.x,y,size,beat,Math.ceil(species[key].duration-e.age));
    if(e.hit>.066){
      for(const side of [-1,1]){
        const x=p.x+side*size*.44;
        Art.rect(ctx,'#ffebaa',x-1,y-4,3,9);Art.rect(ctx,'#fffce8',x-4,y-1,9,3)
      }
    }
  }
  function effect(f){
    const v=f.effect;if(!v)return;
    const a=v.age/v.life;
    ctx.save();ctx.globalAlpha=1-a;
    if(v.type==='beam')ray(v,true);
    else{
      const p=project(v.x,v.z);
      if(!motion.matches)Art.rect(ctx,'#f4664029',0,0,W,H);
      for(let i=0;i<3;i++){
        const r=Math.max(0,(motion.matches?.3:a*.92)-.11*i)*Math.max(W,H)+9;
        ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);
        ctx.strokeStyle=['#ff6641','#ffb742','#fff8ce'][i];ctx.lineWidth=5+4*i;ctx.stroke()
      }
    }
    ctx.restore()
  }
  return {reset,lineup,escort,move,fly,resolve,hud,trails,draw,effect}
})();
