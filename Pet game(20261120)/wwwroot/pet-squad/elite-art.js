'use strict';
// All art is drawn on a small integer grid, then scaled like the pilot sprites.
const EliteArt=(()=>{
  const ink='#211b32', dark='#382846', gold='#ffbe50', cream='#fff2b2', scarlet='#ef4b43';
  function sprite(w,h,paint){
    const pic=document.createElement('canvas');pic.width=w;pic.height=h;
    const c=pic.getContext('2d');
    const box=(color,x,y,width,height)=>Art.rect(c,color,x,y,width,height);
    function pair(color,x,y,width,height){
      box(color,x,y,width,height);box(color,w-x-width,y,width,height)
    }
    function disk(color,x,y,rx,ry=rx){
      for(let i=-ry;i<ry;i++){
        const r=Math.round(rx*Math.sqrt(1-((i+.5)/ry)**2));
        box(color,x-r,y+i,r*2,1)
      }
    }
    paint(box,pair,disk);
    return pic
  }
  // A round, iron-clad bomb with a lit fuse and a mechanical timer.
  function bomb(frame){
    return sprite(56,54,(b,p,d)=>{
      p(ink,6,44,13,7);p(ink,4,48,13,5);p('#a93d41',7,47,9,4);p('#fb8050',6,49,5,2);
      p(ink,2,28,8,13);p(ink,0,31,5,7);p('#96404e',3,30,5,9);p(gold,2,32,4,3);
      d(ink,28,31,23,21);d('#7c384e',28,31,21,19);d('#e45745',28,29,20,17);
      d('#ff9860',28,27,18,15);d('#552e4c',28,31,17,16);d('#30213d',28,32,16,15);
      // Layered shoulder plating and swept ivory horns.
      p(ink,3,10,5,12);p(ink,5,15,8,10);p(ink,8,18,8,9);
      p('#e4854c',5,14,2,6);p(gold,6,17,3,5);p(gold,8,20,5,4);
      p(cream,5,12,1,5);p(cream,6,17,2,2);p(cream,8,19,3,2);
      p(ink,6,25,6,14);p('#aa414d',7,25,4,11);p('#ff8250',7,26,2,7);
      p(gold,8,27,2,2);p(gold,8,33,2,2);
      p('#f45143',14,25,5,6);p('#ff7045',17,27,8,5);p(cream,16,26,3,4);
      p(gold,19,28,5,3);p(cream,19,28,2,2);
      p('#bc4353',13,22,5,2);p('#ff8355',18,24,4,2);p('#ff8355',22,26,4,2);
      p('#7a4052',14,34,4,2);p('#7a4052',16,37,4,2);
      p(gold,11,39,3,3);p(ink,11,40,1,2);p(gold,15,42,3,3);
      b(ink,20,33,16,16);b('#be4e40',21,34,14,14);b(gold,22,34,12,2);
      b('#441d32',22,36,12,11);b('#ff9d51',24,48,8,1);
      b(ink,21,8,14,8);b('#835569',23,9,10,5);b('#edaa60',24,10,2,4);b('#ffa549',28,10,2,4);
      b(ink,26,4,5,6);b(ink,29,2,9,5);b('#cc7e52',28,5,2,4);b(cream,30,4,6,1);
      const y=frame?0:1;
      b(scarlet,35,3+y,9,4);b(scarlet,37,y,5,9);b(gold,36,3+y,7,3);
      b(gold,38,1+y,3,7);b(cream,38,3+y,3,3);b(gold,45,frame?1:6,2,2);b(cream,34,frame?8:1,2,2)
    })
  }
  const digits=['1111110','0110000','1101101','1111001','0110011','1011011'];
  function countdown(c,n,x,y,w){
    const m=w/56, bits=digits[Math.max(0,Math.min(5,n))];
    const segments=[[26,36,4,2],[30,37,2,4],[30,42,2,4],[26,45,4,2],[24,42,2,4],[24,37,2,4],[26,40,4,2]];
    segments.forEach(([l,t,r,h],i)=>{
      if(bits[i]==='1')Art.rect(c,n<=2?'#fff9cf':'#ffbe56',x+(l-28)*m,y+(t-27)*m,r*m,h*m)
    })
  }
  // Winged cyclops. The iris changes from blue to hot pink at target lock.
  function eye(locked,frame){
    return sprite(64,40,(b,p,d)=>{
      const y=frame?3:0;
      p(ink,0,3+y,6,13);p(ink,3,7+y,9,15);p(ink,8,10+y,9,17);p(ink,14,14,10,18);
      p('#704eac',2,7+y,2,7);p('#784cb0',4,9+y,6,10);p('#9e65d7',8,12+y,6,11);p('#d78df5',13,15+y,7,11);
      p('#f3c2ff',3,7+y,2,4);p('#f3c2ff',5,10+y,5,2);p('#f3c2ff',10,13+y,4,2);
      p(ink,6,15+y,5,3);p(ink,11,18+y,5,3);p('#4d406f',12,23+y,6,4);
      p(ink,11,27-y,5,7);p(ink,14,25-y,8,6);p('#ab7df0',13,29-y,2,3);p('#7156c0',15,27-y,5,2);
      b(ink,29,0,6,10);b(ink,26,4,12,7);b('#c78cff',30,2,4,5);b(cream,31,2,2,3);
      p(ink,18,2,4,11);p(ink,21,6,5,7);p('#9663d5',19,5,2,5);p('#dc96ed',21,8,3,3);
      d(ink,32,21,17,16);d('#69439a',32,21,15,14);d('#b771ea',32,19,14,12);
      d(ink,32,21,13,11);d(locked?'#e94478':'#3fbfcf',32,21,11,9);
      d(locked?'#ff9f8d':'#9efaf0',32,20,9,7);d(ink,32,21,5,7);
      b(locked?'#ff4765':'#39d2ec',31,17,2,8);b('#fffbee',34,16,3,3);
      p('#f1b2ff',22,10,4,2);p('#ffd276',17,18,2,5);
      b(ink,28,34,8,4);b(ink,30,37,4,3);b(locked?'#ff4978':'#8ff3ef',30,34,4,3)
    })
  }
  function queen(frame){
    return sprite(60,48,(b,p,d)=>{
      const y=frame?4:0;
      p(ink,1,5+y,8,12);p(ink,4,9+y,11,14);p(ink,9,13+y,12,13);
      p('#57b9a0',3,7+y,4,8);p('#92e9b8',5,10+y,6,8);p('#b0ffde',9,13+y,6,8);
      p('#54bb94',14,17+y,6,7);p('#eeffe4',4,8+y,2,4);p('#eeffe4',7,12+y,3,2);
      p(ink,4,26-y,17,8);p(ink,3,30-y,10,8);
      p('#68b791',6,28-y,12,4);p('#a4efb6',5,32-y,6,4);p('#eeffe4',7,32-y,4,2);
      b(ink,28,38,4,10);b(cream,29,42,2,4);
      d(ink,30,30,13,15);d('#6e4238',30,30,11,13);d(gold,30,27,11,12);
      b(ink,19,30,22,4);b(ink,22,38,16,3);b('#fff18c',24,35,12,2);
      p(ink,11,24,8,14);p(ink,13,34,4,8);p('#3f956b',13,26,4,9);
      p('#ceec87',13,27,4,4);p(cream,14,35,2,4);
      d(ink,30,18,16,13);d('#387a61',30,18,14,11);d('#77c171',30,16,13,9);
      p(ink,18,16,9,7);p(ink,21,20,6,5);p('#b8ff76',20,17,3,4);p('#f8ffd6',20,17,2,2);
      p('#428455',18,14,5,2);p('#428455',23,16,5,2);p('#c3f88e',16,18,2,4);
      b(ink,27,21,6,5);b('#ffd366',28,22,4,2);b('#d89243',29,24,2,3);
      // Three-pronged crown, inset emerald.
      p(ink,18,2,4,8);p(ink,21,6,5,7);b(ink,24,8,12,6);b(ink,27,0,6,12);
      p(gold,20,5,2,4);p(gold,22,8,4,3);b(gold,25,9,10,3);
      b(gold,29,2,2,8);b(cream,29,2,2,3);b('#3b9055',28,9,4,3);b('#9effb1',29,9,2,2)
    })
  }
  const bee=sprite(20,16,(b,p,d)=>{
    p(ink,0,1,6,8);p('#9effda',1,2,4,5);b(ink,9,10,2,6);d(ink,10,8,7,6);d(gold,10,8,5,4);
    b(ink,5,9,10,2);p(ink,6,5,3,3);p(cream,6,5,2,2);b('#b1fb87',9,12,2,2)
  });
  const sprites={bomb:[bomb(0),bomb(1)],eye:[eye(false,0),eye(false,1)],locked:[eye(true,0),eye(true,1)],queen:[queen(0),queen(1)]};
  function draw(c,key,x,y,width,frame=0,timer=5){
    Art.draw(c,sprites[key][frame],x,y,width);
    if(key==='bomb')countdown(c,timer,x,y,width)
  }
  return {draw,bee}
})();
