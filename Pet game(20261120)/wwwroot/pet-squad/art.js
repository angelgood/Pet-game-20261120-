'use strict';
const Art=(()=>{
  const ink='#202c34', teal='#479c97', bright='#acffe1', cream='#fff0c6', orange='#f2a150', shade='#b86240';
  function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  function shape(c,color,points){
    c.fillStyle=color;c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()
  }
  function sprite(w,h,draw){const s=document.createElement('canvas');s.width=w;s.height=h;const p=s.getContext('2d');draw(p);return s}
  function draw(c,s,x,y,w,h=w*s.height/s.width){c.drawImage(s,Math.round(x-w/2),Math.round(y-h/2),Math.round(w),Math.round(h))}
  const paw=sprite(19,15,c=>{
    ['...11..11..........','..1111.111..11.....','..1111.111..111....','...11...11..111..11','.............11.111','.......1111.....111','.....1111111.....1.','....111111111......','...11111111111.....','..1111111111111....','..1111111111111....','..1111111111111....','...1111...1111.....'].forEach((line,y)=>[...line].forEach((b,x)=>{if(b==='1')rect(c,'#ffcf73',x,y,1,1)}))
  });
  // All portraits and title ships share one pilot, facing slightly right.
  // Coordinates here are half-size pixels relative to the pilot's seat.
  function companion(c,type){
    c.save();
    c.translate(30,-14);
    c.scale(2,2);
    const r=(col,x,y,w,h)=>rect(c,col,x,y,w,h);
    const pink='#f39592',white='#fff5dc',blush='#f9b9ab';
    function panel(col,x,y,w,h,d){
      r(col,x,y+d,w,h-2*d);
      for(let i=0;i<d;i++){
        const edge=Math.ceil(d-Math.sqrt(i*(2*d-i)));
        r(col,x+edge,y+i,w-2*edge,1);
        r(col,x+edge,y+h-i-1,w-2*edge,1);
      }
    }
    function disk(col,x,y,radius){
      for(let i=-radius;i<=radius;i++){
        const d=Math.floor(Math.sqrt((radius+.35)**2-i*i));
        r(col,x-d,y+i,2*d+1,1);
      }
    }
    function goggles(y){
      r(ink,7,y+2,29,4);r('#855445',8,y+3,28,2);
      for(const [x,w] of [[15,11],[27,9]]){
        panel(ink,x,y,w,7,2);r('#397078',x+2,y+1,w-4,5);
        r('#8cddc6',x+2,y+1,w-4,3);r(white,x+3,y+1,2,1);
      }
    }
    function eyes(y){
      for(const x of [20,30]){
        r(ink,x,y,3,4);r(white,x,y,1,1);
        r(pink,x===20?15:32,y+4,4,1);
      }
    }
    if(type==='other'){
      // Sealed, mirrored visor and ear cups. No animal features show through.
      const metal='#92a8ae',light='#d9e6ce',gold='#ffb052';
      panel(ink,5,9,33,29,8);panel(metal,7,11,29,25,6);
      panel(light,8,11,28,21,6);panel(white,11,11,22,15,4);
      r(gold,22,11,4,7);r('#ffda72',23,11,2,5);
      panel(ink,12,16,27,17,5);panel('#21435c',14,18,23,13,4);
      panel('#356981',15,18,21,9,3);r('#46969f',17,18,17,3);
      r('#80dace',18,18,14,1);r('#b4ffe3',18,20,5,2);
      r('#b4ffe3',16,22,3,2);r(white,25,20,2,1);
      r('#48949a',29,28,5,1);r('#48949a',33,26,2,2);
      panel(ink,3,20,11,12,3);panel(metal,5,22,7,8,2);
      r('#376269',6,23,5,5);r(gold,7,24,3,3);r(white,7,24,1,1);
      r(ink,6,14,2,7);r(gold,5,13,3,3);
      r('#475965',20,34,9,1);r('#475965',21,36,7,1);
    }else if(type==='cat'){
      const fur='#91a6c3',dark='#516780',light='#bed2dc';
      for(const [x,side] of [[6,1],[35,-1]]){
        for(let i=0;i<=12;i++){
          const w=3+Math.floor(i*.89),left=side===1?x:x-w;
          r(ink,left,8+i,w,1);
          if(i>1)r(fur,left+1,8+i,w-2,1);
          if(i>4)r(pink,left+2,8+i,w-4,1);
        }
      }
      panel(ink,5,15,32,22,6);panel(fur,7,17,28,18,5);
      r(light,14,17,15,4);
      for(const x of [17,22,27])r(dark,x,22,2,x===22?4:2);
      r(dark,7,24,5,2);r(dark,7,28,4,2);
      panel(white,16,28,18,7,3);r(white,20,34,10,2);
      eyes(24);r('#b95b62',25,28,3,1);r(ink,26,29,1,2);
      r(ink,23,31,3,1);r(ink,27,31,3,1);
      r(ink,2,28,10,1);r(ink,3,32,7,1);r(ink,10,31,4,1);
      r(ink,35,28,6,1);r(ink,34,31,4,1);r(ink,38,32,3,1);
      goggles(16);
    }else if(type==='rabbit'){
      const ivory='#fff8e7',lavender='#c6c7db';
      for(const [x,start,tilt] of [[5,2,3],[24,0,10]]){
        for(let i=0;i<22;i++){
          const inset=i===0?3:i<3?1:0, left=x+Math.floor(i/tilt)+inset;
          const w=10-inset*2;
          r(ink,left,start+i,w,1);
          if(i>1)r(ivory,left+2,start+i,w-4,1);
          if(i>4)r(pink,left+3,start+i,w-6,1);
        }
      }
      panel(ink,7,17,30,21,6);panel(lavender,9,19,26,17,5);
      panel(ivory,10,19,25,15,4);r(ivory,14,32,17,3);
      goggles(17);eyes(25);
      r('#d4747f',25,29,3,1);r('#994956',26,30,1,1);
      r(ink,24,31,2,1);r(ink,27,31,2,1);
    }else if(type==='mouse'){
      const fur='#ae98ba',light='#d6bfd2';
      for(const [x,y] of [[29,15],[10,17]]){
        disk(ink,x,y,9);disk(fur,x,y,7);disk(pink,x,y,5);disk(blush,x,y+1,4);
      }
      panel(ink,8,17,28,20,6);panel(fur,10,19,24,16,5);
      panel(ink,24,25,15,10,3);panel(light,19,26,18,8,3);
      panel(white,16,30,18,5,2);r(white,23,28,10,6);
      goggles(16);
      for(const x of [20,30]){r(ink,x,24,3,4);r(white,x,24,1,1)}
      r(pink,15,29,5,2);panel(ink,34,26,6,5,1);r(pink,35,27,4,2);
      r(ink,28,32,5,1);r(ink,27,31,1,1);
      r(ink,7,31,7,1);r(ink,11,33,6,1);
    }
    c.restore();
  }
  function drawPilot(c,type){
    const p=(col,pts)=>shape(c,col,pts),r=(col,x,y,w,h)=>rect(c,col,x,y,w,h);
    if(type==='dog'){
      // Ears and face of the cream-muzzled Shiba.
      p(ink,[[42,35],[42,15],[45,15],[45,4],[49,4],[49,1],[54,1],[54,5],[59,5],[59,11],[64,11],[64,15],[71,15],[71,10],[77,10],[77,5],[81,5],[81,2],[87,2],[87,7],[90,7],[90,21],[93,21],[93,28],[98,28],[98,35],[103,35],[103,40],[109,40],[109,49],[104,49],[104,55],[97,55],[97,59],[87,59],[87,64],[61,64],[61,59],[52,59],[52,54],[46,54],[46,46],[40,46],[40,35]]);
      p(orange,[[45,35],[45,17],[48,17],[48,6],[53,6],[53,10],[58,10],[58,15],[63,15],[63,19],[72,19],[72,14],[78,14],[78,9],[83,9],[83,6],[85,6],[85,10],[88,10],[88,23],[91,23],[91,30],[95,30],[95,37],[100,37],[100,43],[105,43],[105,48],[99,48],[99,54],[91,54],[91,59],[64,59],[64,55],[53,55],[53,50],[48,50],[48,44],[43,44],[43,35]]);
      p('#d37b4b',[[46,19],[48,19],[48,8],[52,8],[52,13],[56,13],[56,17],[59,17],[59,21],[50,24],[46,24]]);
      r('#ffd69b',49,12,3,8);p('#d37b4b',[[75,18],[80,12],[84,10],[85,21],[80,23]]);
      p(cream,[[52,38],[59,38],[59,43],[65,43],[65,47],[70,47],[70,49],[76,49],[76,45],[83,45],[83,40],[93,40],[93,42],[103,42],[103,48],[98,48],[98,52],[93,52],[93,55],[86,55],[86,59],[65,59],[65,54],[55,54],[55,49],[50,49],[50,43],[47,43],[47,39]]);
      r('#ffe7a9',68,34,7,3);r('#ffe7a9',86,31,6,3);
      r(ink,72,39,5,6);r('#fff0cb',73,39,2,2);r(ink,89,36,5,6);r('#fff0cb',90,36,2,2);
      r(ink,98,41,9,4);r(ink,99,45,4,3);r(ink,89,50,10,2);r(ink,88,48,3,3);
      r('#df8e72',61,46,7,3);r('#df8e72',92,44,4,2);
      // Vintage flight goggles on the forehead, with offset glass reflections.
      p(ink,[[42,25],[51,25],[51,23],[57,23],[57,20],[64,20],[64,17],[77,17],[77,19],[80,19],[80,17],[91,17],[91,20],[94,20],[94,27],[91,27],[91,29],[81,29],[81,26],[77,26],[77,30],[72,30],[72,32],[59,32],[59,29],[51,29],[51,32],[43,32]]);
      r('#88634b',44,26,12,3);r('#648b83',60,22,15,7);r('#79d4c3',63,21,11,5);
      r(cream,63,22,4,2);r('#4d7f7e',82,20,8,6);r('#a3e6cd',83,20,5,3);
    }else companion(c,type);
    // Flight jacket and windblown orange scarf.
    p(ink,[[55,53],[61,55],[66,59],[84,57],[90,54],[93,56],[92,63],[99,68],[101,74],[91,79],[60,77],[50,70]]);
    p(teal,[[57,58],[66,63],[83,60],[88,58],[87,65],[93,69],[92,74],[64,74],[54,69]]);
    r('#accfb0',62,65,4,7);r('#274e58',73,66,4,8);
    p('#e47646',[[52,53],[63,57],[76,60],[85,56],[86,60],[76,65],[63,63],[54,59],[47,61],[36,57],[23,59],[18,56],[27,55],[34,50],[44,51]]);
    r('#ffd471',29,54,12,2);r('#af4b3e',48,56,6,3);
  }
  function makeShip(type){return sprite(143,112,c=>{
    c.translate(0,14);
    const p=(col,pts)=>shape(c,col,pts),r=(col,x,y,w,h)=>rect(c,col,x,y,w,h);
    // Three cooling fins, luggage and the pilot seat.
    p(ink,[[8,59],[13,59],[13,54],[20,54],[20,53],[26,53],[34,64],[55,65],[55,86],[27,89],[17,83]]);
    p('#497d77',[[13,59],[18,58],[21,55],[26,55],[35,69],[25,73]]);
    r('#9ed2ab',15,58,8,3);r('#254447',22,68,8,12);
    p(ink,[[38,52],[44,50],[50,57],[57,65],[55,74],[39,73],[36,57]]);
    p('#849b80',[[40,54],[45,54],[52,65],[48,68],[40,63]]);
    drawPilot(c,type);
    // The far nacelle, the hull, a low windscreen and a striped near engine.
    p(ink,[[23,72],[38,68],[53,69],[61,74],[83,74],[90,69],[97,66],[102,59],[113,59],[113,63],[118,63],[118,66],[131,66],[131,68],[139,68],[139,71],[142,71],[142,76],[135,76],[135,80],[121,80],[121,84],[109,84],[109,88],[92,88],[92,91],[49,91],[49,89],[30,89],[30,84],[19,84],[19,77]]);
    p('#5c9c92',[[23,75],[36,71],[50,72],[63,76],[85,76],[94,71],[112,68],[126,69],[126,72],[136,72],[136,74],[126,74],[126,78],[116,78],[116,82],[105,82],[105,85],[84,87],[49,87],[49,85],[29,85]]);
    p('#aad5bc',[[32,73],[48,73],[60,77],[84,77],[94,73],[118,70],[129,71],[124,74],[102,76],[89,81],[64,81],[52,77],[32,76]]);
    p('#326166',[[24,79],[42,77],[65,83],[88,83],[108,80],[108,83],[93,87],[51,88],[31,84]]);
    p('#9be0cb',[[98,67],[103,61],[110,61],[114,66]]);r('#e4f5d6',104,62,6,2);
    r(ink,25,82,41,9);r(ink,34,89,24,5);r('#bd6a43',25,84,40,5);r('#ffd27d',35,82,25,3);r('#e9a454',35,85,20,3);
    r('#273d43',40,83,3,7);r('#273d43',47,83,3,7);r('#bad9b4',69,84,9,2);
    r('#e4c87e',111,76,11,2);r('#f7dc96',130,71,8,2);
    r('#dba66c',82,82,4,4);r('#f1e5b4',83,81,2,4);r('#c9764a',86,83,3,2);
  });}
  function makeBack(type){
    return sprite(38,34,c=>{
      const r=(color,x,y,w,h)=>rect(c,color,x,y,w,h);
      const p=(col,pts)=>shape(c,col,pts);
      const reflect='#a3e6d2';
      // Common wing span, pilot seat and exhaust for every companion.
      p(ink,[[1,24],[7,21],[7,17],[11,16],[27,16],[31,17],[31,21],[36,24],[37,29],[32,30],[29,28],[26,32],[12,32],[9,28],[6,30],[1,29]]);
      p('#478c87',[[3,24],[12,21],[17,24],[22,24],[27,21],[35,25],[35,28],[27,26],[24,30],[14,30],[10,26],[3,28]]);
      r('#99c5a8',4,24,6,2);r('#99c5a8',28,24,6,2);
      r('#32494d',13,26,12,4);r('#eb8e58',14,28,10,3);r('#ffe299',16,29,6,2);
      if(type==='other'){
        // Rounded shell, central stripe and illuminated visor band.
        r(ink,11,3,16,20);r(ink,8,6,22,15);r(ink,6,11,26,8);
        r('#909ea9',10,7,18,13);r('#dee7dc',12,5,14,15);
        r('#fff5dc',13,5,12,4);r('#ffaf4c',17,5,4,15);
        r(ink,9,10,20,7);r('#24566b',10,11,18,5);
        r('#51a7aa',11,11,16,2);r('#acffe1',12,11,6,1);
        r('#acffe1',11,12,3,1);r('#ffba63',8,13,2,4);r('#ffba63',28,13,2,4);
        r(ink,27,4,2,5);r('#ffba63',27,3,2,2);
      }else{
        const fur={dog:orange,cat:'#91a6c3',rabbit:'#fff7e7',mouse:'#b3a0be'}[type];
        if(type==='rabbit'){
          for(const x of [9,23]){
            for(let i=0;i<14;i++){
              const left=x+(x===9?1:-1)*Math.floor(i/4);
              r(ink,left+(i===0?1:0),i,i===0?4:6,1);
              if(i>0)r(fur,left+1,i,4,1);
              if(i>2)r('#f4aaa6',left+2,i,2,1);
            }
          }
        }else if(type==='mouse'){
          for(const x of [4,22]){
            r(ink,x+2,3,8,12);r(ink,x,5,12,8);
            r(fur,x+3,5,6,8);r(fur,x+2,6,8,6);
            r('#f5a5ac',x+4,6,4,6);r('#f5a5ac',x+3,7,6,4);
          }
        }else{
          for(const side of [-1,1]){
            const ear=type==='cat'?11:9;
            const x=19+side*ear;
            p(ink,[[x,1],[x-side*3,1],[x-side*10,9],[x,14]]);
            p(fur,[[x-side*2,4],[x-side*8,10],[x-side*2,12]]);
            if(type==='cat')r('#eaa2a2',x-(side===1?4:-2),7,2,3);
          }
        }
        const top=type==='rabbit'?10:7;
        r(ink,10,top,18,22-top);r(ink,8,top+4,22,9);
        r(fur,12,top+2,14,19-top);r(fur,10,top+5,18,7);
        if(type==='cat'){
          for(const x of [14,18,22])r('#475d79',x,9,2,x===18?5:3);
          r('#475d79',10,17,4,2);r('#475d79',24,17,4,2);
        }
        const y=type==='rabbit'?15:13;
        r('#664f47',10,y,18,3);r(reflect,10,y,3,3);r(reflect,25,y,3,3);
        r(type==='rabbit'?'#d1cfe1':cream,14,19,10,2);
      }
      r('#a94f38',11,21,16,3);r('#ffa95d',12,21,14,2);
    });
  }
  const roster=['other','rabbit','cat','mouse','dog'];
  // Cache every frame once. Only the species key is stored in a game session.
  const pilots=Object.fromEntries(roster.map(type=>[type,{
    ship:makeShip(type),back:makeBack(type),
    portrait:sprite(88,84,c=>{c.translate(-29,14);drawPilot(c,type)})
  }]));
  function badge(canvas,type){
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.imageSmoothingEnabled=false;
    if(type)ctx.drawImage(pilots[type].portrait,0,0);
    else draw(ctx,paw,canvas.width/2,canvas.height/2,57);
  }
  function foe(type){
    const cols=[['#456c59','#8dbd79','#dae99e'],['#765773','#b48291','#ffccac'],['#3d6e78','#78b8b4','#b4edc9']][type];
    return sprite(27,23,c=>{
      const p=(col,pts)=>shape(c,col,pts),r=(col,x,y,w,h)=>rect(c,col,x,y,w,h);
      p(ink,[[1,9],[4,9],[4,5],[3,5],[3,1],[6,1],[10,5],[16,5],[21,1],[24,1],[24,6],[22,6],[24,10],[26,10],[26,17],[23,17],[23,21],[20,21],[20,23],[17,23],[17,20],[11,20],[11,22],[8,22],[8,20],[4,20],[4,17],[1,17]]);
      p(cols[0],[[3,11],[6,7],[5,3],[10,7],[17,7],[22,3],[21,8],[24,11],[24,16],[21,16],[21,19],[16,19],[14,18],[9,19],[6,18],[6,16],[3,16]]);
      p(cols[1],[[3,11],[7,8],[10,7],[17,7],[20,8],[23,11],[22,14],[18,15],[10,15],[7,14],[3,14]]);
      r(cols[2],9,7,7,2);r(cols[2],6,9,3,2);r(ink,6,11,6,3);r(ink,15,11,6,3);r('#ffda82',9,12,3,2);r('#ffda82',15,12,3,2);r(ink,12,16,3,1);
    })
  }
  function city(c,w,h,base,seed,color,light){
    let x=-8,i=0;while(x<w){const n=Math.abs(Math.sin((i+seed)*127.11)),bw=8+Math.floor(n*24),bh=Math.floor((.018+n*.1)*h);
      rect(c,color,x,base-bh,bw,bh+2);if(i%4===0){rect(c,color,x+2,base-bh-5,bw/2,6);rect(c,color,x+4,base-bh-11,1,8)}
      if(light&&i%3!==0)for(let j=0;j<Math.floor(bw/6);j++)rect(c,light,x+3+j*5,base-bh+5,2,1);
      x+=bw+2;i++
    }rect(c,color,0,base,w,h-base)
  }
  const stars=Array.from({length:100},(_,i)=>[Math.abs(Math.sin(i*23.75)*678)%1,Math.abs(Math.sin(i*57.91)*214)%1,i%3]);
  function sky(c,w,h,t,menu){
    const tall=w/h<1.05;
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#142a31');g.addColorStop(.42,'#285458');g.addColorStop(.72,'#6e9281');g.addColorStop(1,'#938b68');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(const [x,y,k] of stars){if(y>.73)continue;const col=k?'#8ea99b':'#e8d2a0';rect(c,col,x*w,y*h,k?1:2,1);if(k===0&&x>.4){rect(c,col,x*w,y*h-1,1,3)}}
    const px=w*(tall?.74:.76),py=h*(menu?(tall?.51:.35):.095),rad=menu?Math.min(w*.17,h*.26):Math.min(w*.07,h*.09);
    for(let y=-Math.floor(rad);y<=rad;y+=2){
      if(y>0&&Math.floor(y/(rad*.12))%2&&y%(Math.max(3,Math.floor(rad*.06)))<2)continue;
      const half=Math.floor(Math.sqrt(Math.max(0,rad*rad-y*y)));const pct=(y+rad)/(2*rad);
      rect(c,pct<.24?'#f8d992':pct<.47?'#edc780':pct<.68?'#dfad76':pct<.85?'#ca9072':'#b27f70',px-half,py+y,half*2,2)
    }
    const horizon=menu?.80:.245;
    for(let j=0;j<14;j++){const y=h*(horizon-.33+(j%5)*.065);const dx=((j*81.9+t*(.3+j%3*.3))%(w+85))-45;rect(c,j%3?'#66877b':'#587d77',dx,y,16+j%4*12,1);if(j%4===0)rect(c,'#81a08a',dx+10,y-2,16,1)}
    city(c,w,h,h*(horizon-.035),5,'#557970',null);city(c,w,h,h*horizon,1,'#385a56','#92a18a');city(c,w,h,h*(horizon+.055),12,'#244547','#779281')
  }
  function menu(c,w,h,t){
    sky(c,w,h,t,true);
    const tall=w/h<1.05,bottom=h*.89;
    rect(c,'#152e34',0,bottom,w,h-bottom);rect(c,'#799286',0,bottom,w,2);rect(c,'#405d58',0,bottom+3,w,3);
    for(let i=-2;i<22;i++){const x=(i*62+t*2)%(w+80);shape(c,'#a19166',[[x,bottom+7],[x+13,bottom+7],[x+5,bottom+11],[x-8,bottom+11]])}
    // Each pilot flies out to the right and the next swoops in from above.
    // The helmet stays in place when reduced motion keeps menu time at zero.
    const cycle=4.2,phase=t%cycle,hero=pilots[roster[Math.floor(t/cycle)%roster.length]];
    const departing=Math.max(0,(phase-cycle+.4)/.4)**2;
    const arriving=t<.5?0:Math.max(0,1-phase/.5)**2;
    const sw=Math.min(w*(tall?.79:.46),h*(tall?.79:.95));
    const sx=w*(tall?.57:.718)+w*departing-sw*.26*arriving;
    const sy=h*(tall?.68:.54)+Math.sin(t*1.9)*2-h*(.2*departing+1.25*arriving);
    const scale=sw/143,ex=sx-sw*.35,ey=sy+sw*.22;
    for(let j=0;j<13;j++){const d=(t*(25+(j%4)*8)+j*21)%(w*.32);rect(c,j%3===0?'#b1e7c1':'#70a69c',ex-d,ey+((j*13)%33-19)*scale,4+(j%5)*4,1)}
    shape(c,'#559d96',[[ex-38*scale,ey+4*scale],[ex-7*scale,ey-5*scale],[ex+8*scale,ey-5*scale],[ex+8*scale,ey+4*scale],[ex-16*scale,ey+6*scale]]);
    shape(c,'#9ce7c0',[[ex-23*scale,ey+2*scale],[ex-9*scale,ey-3*scale],[ex+7*scale,ey-3*scale],[ex+7*scale,ey+2*scale]]);
    draw(c,hero.ship,sx,sy-7*scale,sw);
    const foes=[foeA,foeB];for(let j=0;j<2;j++){const x=w*(tall?(j?.88:.17):(j?.935:.50)),y=h*(tall?(j?.42:.83):(j?.34:.68))+Math.sin(t*1.3+j)*2;draw(c,foes[j],x,y,Math.max(13,sw*(j?.115:.09)))}
    for(let j=0;j<3;j++){const dx=(t*60+j*39)%(w*.22);rect(c,'#ffcd78',sx+sw*.43+dx,sy+sw*.16,8*scale,1.5*scale)}
  }
  const foeA=foe(0),foeB=foe(1);
  const armored=sprite(35,29,c=>{
    c.drawImage(foe(2),4,4);
    shape(c,ink,[[0,11],[5,8],[10,9],[10,17],[5,21],[0,19]]);
    shape(c,ink,[[25,9],[30,8],[35,11],[35,19],[30,21],[25,17]]);
    rect(c,'#bd764d',1,12,7,5);rect(c,'#e8b56f',2,11,6,2);
    rect(c,'#bd764d',27,12,7,5);rect(c,'#e8b56f',27,11,6,2);
    shape(c,'#e2ac6b',[[9,11],[12,6],[23,6],[26,11],[23,12],[11,12]]);
    rect(c,'#947151',14,7,6,3);rect(c,'#9ce1c6',14,18,7,2)
  });
  const boss=sprite(72,48,c=>{
    const p=(color,points)=>shape(c,color,points),r=(color,x,y,w,h)=>rect(c,color,x,y,w,h);
    for(const side of [0,1]){
      c.save();if(side){c.translate(72,0);c.scale(-1,1)}
      p(ink,[[0,30],[0,18],[5,18],[5,11],[9,11],[9,4],[14,4],[14,0],[18,0],[18,10],[23,13],[28,19],[28,33],[22,33],[22,39],[18,39],[18,44],[9,44],[9,40],[4,40],[4,31]]);
      p('#95505b',[[3,30],[3,20],[8,20],[8,13],[12,13],[12,6],[16,3],[16,12],[22,16],[25,23],[23,31],[19,32],[18,38],[8,38],[8,31]]);
      p('#e27e63',[[5,25],[7,19],[12,18],[14,10],[17,14],[21,16],[23,22],[19,25],[17,22],[11,22],[9,27]]);
      r('#ffd195',9,18,6,2);r('#ffdf9d',13,8,2,5);r('#273c43',7,28,11,7);
      r('#f6a575',9,30,7,3);r('#ffcf93',10,36,6,2);r('#80c1b1',11,41,5,2);c.restore()
    }
    p(ink,[[15,26],[20,17],[25,17],[25,11],[31,11],[33,6],[39,6],[41,11],[47,11],[47,17],[52,17],[57,26],[54,38],[48,38],[44,44],[28,44],[24,38],[18,38]]);
    p('#536573',[[19,26],[24,19],[29,18],[30,12],[34,14],[36,9],[39,14],[43,13],[45,18],[50,19],[53,26],[50,34],[44,36],[41,40],[31,40],[27,36],[21,34]]);
    p('#839393',[[22,24],[27,19],[31,18],[36,20],[41,18],[46,19],[50,24],[45,26],[39,23],[32,23],[27,26]]);
    r('#25343b',24,26,24,6);r('#ffad7f',26,27,7,2);r('#ffad7f',39,27,7,2);
    p(ink,[[29,34],[32,30],[40,30],[43,34],[40,40],[32,40]]);
    r('#e48570',32,33,8,5);r('#ffe1a3',34,33,4,3)
  });
  const combatFoes=[foeA,foeB,foe(2),armored];
  const hitFoes=combatFoes.map(original=>sprite(original.width,original.height,c=>{
    c.drawImage(original,0,0);c.globalCompositeOperation='source-atop';
    c.fillStyle='rgba(255,226,165,.58)';c.fillRect(0,0,original.width,original.height)
  }));
  return {rect,shape,draw,paw,pilots,badge,boss,combatFoes,hitFoes,sky,menu}
})();
