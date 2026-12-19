'use strict';
const BOSS_NAME='赤鉗要塞', PLAYER_DEPTH=.978;

function startBoss(){
  const f=field,hp=2100;
  f.boss={x:0,z:.45,k:2,heavy:true,hp,maxHp:hp,armorFloor:hp,hit:0,age:0,motion:0,pattern:0,warning:null,nextAttack:.85,projectiles:[]};
  f.foes=[f.boss];notify('首領來襲 · '+BOSS_NAME,1.35);
  tone(130,.35,'sawtooth',.035,72)
}

function bossDestinations(b){
  if(b.pattern%2===0)return [-.26,0,.26].map(offset=>field.x+offset);
  const lanes=[],gap=(Math.floor(b.pattern/2)*3+2)%8+1;
  for(let i=0;i<=10;i++)if(i!==gap&&i!==gap+1)lanes.push(-1+i*.2);
  return lanes
}

function updateBoss(dt){
  const b=field.boss;
  b.age+=dt;b.hit=Math.max(0,b.hit-dt);
  if(!b.warning){b.motion+=dt;b.x=.62*Math.sin(b.motion*1.12)}
  if(!b.warning&&b.age>=b.nextAttack){
    b.warning={until:b.age+.76,origin:b.x,lanes:bossDestinations(b)};
    tone(280,.13,'triangle',.025,480)
  }
  if(b.warning&&b.age>=b.warning.until){
    const duration=b.hp<=b.maxHp/2?.96:1.18;
    const origin=b.warning.origin,z=b.z+.055;
    const volley={remaining:b.warning.lanes.length,hit:false};
    for(const lane of b.warning.lanes){
      b.projectiles.push({volley,x:origin,z,vx:(lane-origin)/duration,vz:(PLAYER_DEPTH-z)/duration})
    }
    b.warning=null;b.pattern++;b.nextAttack=b.age+(b.hp<=b.maxHp/2?1.05:1.4);
    tone(155,.14,'sawtooth',.02,76)
  }
}

function advanceBossShots(dt){
  const f=field,b=f.boss;
  for(const shot of b.projectiles){
    const oldZ=shot.z;shot.x+=shot.vx*dt;shot.z+=shot.vz*dt;
    if(oldZ<PLAYER_DEPTH&&shot.z>=PLAYER_DEPTH){
      const atPlayer=shot.x-shot.vx*(shot.z-PLAYER_DEPTH)/shot.vz;
      if(Math.abs(atPlayer-f.x)<.09){
        shot.spent=true;shot.volley.hit=true;
        if(f.invulnerable<=0){hurtPlayer(1.15);if(mode==='end')return}
      }
      shot.volley.remaining--;
      if(!shot.volley.remaining&&!shot.volley.hit&&b.hp===b.armorFloor){
        b.armorFloor=Math.max(0,b.armorFloor-b.maxHp/3);
        notify('閃避成功 · 核心外露',.95);tone(460,.12,'triangle',.03,830)
      }
    }
  }
  b.projectiles=b.projectiles.filter(shot=>!shot.spent&&shot.z<1.16)
}

function drawBoss(b){
  const pos=project(b.x,b.z),width=(project(1,b.z).x-W*.5)*.73;
  if(b.warning){
    ctx.save();ctx.setLineDash([4,5]);
    for(const lane of b.warning.lanes){
      let previous=project(b.warning.origin,b.z+.055);
      for(let i=1;i<=6;i++){
        const u=i/6,point=project(b.warning.origin+(lane-b.warning.origin)*u,b.z+.055+(PLAYER_DEPTH-b.z-.055)*u);
        line('#ffa38d',previous.x,previous.y,point.x,point.y,1);previous=point
      }
      Art.rect(ctx,'#ffb499',previous.x-3,previous.y,6,2)
    }
    ctx.restore()
  }
  const cy=pos.y-width*.10;
  Art.rect(ctx,'#263c3d',pos.x-width*.36,pos.y+width*.15,width*.72,3);
  Art.draw(ctx,Art.boss,pos.x,cy,width);
  if(b.hp===b.armorFloor){
    const r=width*.25;
    ctx.save();ctx.strokeStyle='#8de1ed';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(pos.x,cy+r*.22,r*1.55,r*.94,0,0,Math.PI*2);ctx.stroke();ctx.restore()
  }
  if(b.warning||b.hit>.07||b.hp>b.armorFloor){
    const r=Math.max(2,width*.041);
    Art.rect(ctx,b.warning?'#fff2b0':'#ffcf95',pos.x-r,cy+width*.13,r*2,r)
  }
}

function drawBossShots(b){
  for(const shot of b.projectiles){
    const p=project(shot.x,shot.z),back=project(shot.x-shot.vx*.07,shot.z-shot.vz*.07);
    const r=Math.max(3,(project(1,shot.z).x-W*.5)*.025);
    line('#c95d65',back.x,back.y,p.x,p.y,r);
    Art.shape(ctx,'#632f49',[[p.x,p.y-r-2],[p.x+r+2,p.y],[p.x,p.y+r+2],[p.x-r-2,p.y]]);
    Art.shape(ctx,'#ff857d',[[p.x,p.y-r],[p.x+r,p.y],[p.x,p.y+r],[p.x-r,p.y]]);
    Art.rect(ctx,'#fff3cc',p.x-r*.35,p.y-r*.35,Math.max(2,r*.7),Math.max(2,r*.7))
  }
}
