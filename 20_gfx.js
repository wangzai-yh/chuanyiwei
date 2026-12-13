/* 画布公用基元。场景、文字和热区都使用 320 × 640 逻辑坐标。 */
function hex2rgb(h) {
  const s = h.replace('#', '');
  return [parseInt(s.slice(0,2),16), parseInt(s.slice(2,4),16), parseInt(s.slice(4,6),16)];
}
function rgb2hex(r,g,b) {
  return '#' + [r,g,b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2,'0')).join('');
}
function mix(a,b,t) {
  const A = hex2rgb(a), B = hex2rgb(b);
  return rgb2hex(A[0]+(B[0]-A[0])*t, A[1]+(B[1]-A[1])*t, A[2]+(B[2]-A[2])*t);
}
function lighten(c,t) { return mix(c,'#ffffff',t); }
function darken(c,t) { return mix(c,'#000000',t); }
function rect(g,x,y,w,h,c) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function panel(g,x,y,w,h,fill,border,shade) {
  rect(g,x,y,w,h,border || PAL.ink);
  rect(g,x+1,y+1,w-2,h-2,fill);
  if (shade) rect(g,x+1,y+h-2,w-2,1,shade);
}
const FONT_UI = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC",system-ui,sans-serif';
function txtU(g,s,x,y,size,color,align,weight) {
  g.font = (weight ? weight+' ' : '') + size + 'px ' + FONT_UI;
  g.textAlign = align || 'left';
  g.textBaseline = 'top';
  g.fillStyle = color;
  g.fillText(s, Math.round(x), Math.round(y));
}
function txt(g,s,x,y,size,color,align,weight) { txtU(g,s,x,y,size,color,align,weight); }
function pxArrow(g,x,y,len,col) {
  g.fillStyle = col || PAL.gold2;
  g.fillRect(x,y-1,len-4,2);
  g.fillRect(x+len-4,y-4,2,8);
  g.fillRect(x+len-2,y-3,1,6);
}
function drawStick(g,x1,x2,y) {
  rect(g,x1,y-1,x2-x1,4,'#79533c');
  rect(g,x1,y-1,x2-x1,2,'#f8bd5a');
  rect(g,x2,y,5,2,'#e3a85f');
  rect(g,x2+5,y,2,1,'#fff0d1');
}

/* 糍糍原画在加载时缩印一次，战斗与序章共用同一张透明底。 */
const PRINCESS_W = 36, PRINCESS_H = 46;
const PRINCESS_FRAMES = Object.create(null);
const PRINCESS_IMG = new Image();
let princessPrint = null;
PRINCESS_IMG.onload = function () {
  const cv = document.createElement('canvas');
  cv.width = Math.min(560, PRINCESS_IMG.naturalWidth);
  cv.height = Math.round(cv.width * PRINCESS_IMG.naturalHeight / PRINCESS_IMG.naturalWidth);
  const g = cv.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(PRINCESS_IMG,0,0,cv.width,cv.height);
  princessPrint = cv;
};
PRINCESS_IMG.src = './assets/cici.png';

function buildPrincessFrame(mood) {
  const w = PRINCESS_W, h = PRINCESS_H;
  const pixels = new Array(w*h);
  const ink = '#263737', hair = '#9ed7df', pale = '#d9eeed', blue = '#68a6b7';
  const skin = '#ffdcc2', warm = '#dfa88c', coat = '#343b45', trim = '#536370';
  function block(x,y,width,height,color) {
    for (let row=y; row<y+height; row++) {
      for (let col=x; col<x+width; col++) pixels[row*w+col] = color;
    }
  }
  function bands(list,color) {
    for (const [y,height,left,right] of list) block(left,y,right-left+1,height,color);
  }
  bands([[1,1,13,22],[2,1,10,24],[3,2,8,26],[5,3,6,28],[8,5,5,29],[13,7,4,30],
         [20,6,4,31],[26,5,3,32],[31,2,2,33],[33,2,3,31]],blue);
  bands([[2,1,13,21],[3,2,10,24],[5,2,8,26],[7,3,7,27],[10,8,6,28],[18,9,5,29],
         [27,5,4,30],[32,1,3,25],[33,1,5,10]],hair);
  bands([[3,1,12,18],[4,1,10,15],[5,1,9,11],[6,3,8,9]],pale);
  bands([[10,2,10,25],[12,6,9,26],[18,1,10,25],[19,1,11,25],[20,1,13,23],[21,1,16,21]],skin);
  bands([[9,2,10,23],[11,1,11,14],[11,2,16,20],[11,3,23,24]],hair);
  block(8,12,2,9,blue); block(25,12,2,8,hair); block(6,23,2,8,pale);
  for (const eye of [11,21]) {
    block(eye,14,4,1,ink);
    if (mood !== 'happy') {
      block(eye+1,15,3,3,'#99672e'); block(eye+1,17,3,1,'#f4c85c'); block(eye+1,15,1,1,'#fff1d1');
    }
  }
  block(9,18,3,1,'#eaa79b'); block(24,18,2,1,'#eaa79b');
  block(17,19,2,mood === 'talk' ? 2 : 1,'#aa685e');
  bands([[22,2,13,23],[24,3,11,25],[27,7,9,26],[34,1,11,25]],coat);
  block(12,24,2,5,trim); block(22,24,1,6,'#a3b1ad');
  block(10,35,16,3,'#45515e'); block(18,36,1,2,ink);
  for (const leg of [12,21]) {
    block(leg,38,4,3,skin); block(leg,41,4,2,'#bdd5d5');
    block(leg-1,43,6,2,coat); block(leg,43,3,1,trim);
  }
  bands([[25,1,14,15],[25,1,21,22],[26,1,13,22],[27,1,12,23],[28,4,11,24],[32,1,12,23],[33,1,14,21]],'#66b9c8');
  bands([[26,1,14,21],[27,1,13,22],[28,3,12,23],[31,1,13,22]],'#a5dfdf');
  block(14,28,1,2,ink); block(21,28,1,2,ink); block(17,30,2,1,ink);
  block(10,30,2,3,skin); block(24,30,2,3,skin); block(9,33,3,1,warm);
  const body = pixels.slice();
  const occupied = (x,y) => x>=0 && x<w && y>=0 && y<h && body[y*w+x];
  const cv = document.createElement('canvas'); cv.width=w; cv.height=h;
  const cg = cv.getContext('2d');
  for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
    const edge = occupied(x-1,y) || occupied(x+1,y) || occupied(x,y-1) || occupied(x,y+1);
    const c = body[y*w+x] || (edge && ink);
    if (c) { cg.fillStyle=c; cg.fillRect(x,y,1,1); }
  }
  return cv;
}
function princessSource(mood) {
  if (princessPrint) return princessPrint;
  const key = mood === 'happy' || mood === 'talk' ? mood : 'idle';
  return PRINCESS_FRAMES[key] || (PRINCESS_FRAMES[key] = buildPrincessFrame(key));
}
function drawPrincess(g,ox,oy,t,mood,scale) {
  const source = princessSource(mood), sc = scale || 2;
  const h=46*sc, w=h*source.width/source.height, cx=ox+18*sc;
  const bob = Math.sin((t || 0)*2)*.8;
  g.save();
  g.fillStyle='rgba(14,41,35,.27)';
  g.beginPath(); g.ellipse(cx,oy+h-1,10*sc,1.6*sc,0,0,Math.PI*2); g.fill();
  g.imageSmoothingEnabled=!!princessPrint;
  g.drawImage(source,cx-w/2,oy+bob,w,h);
  g.restore();
}

/* 木版原稿在各自的逻辑尺寸内绘制。纸、套色边与刻线随底图缓存。 */
const MARKET_PRINT = (() => {
  const ink='#143832', deep='#0d2c29', green='#28534b';
  const paper='#fff0d1', straw='#e4d2a3', gold='#f8bd5a', red='#df5139';
  const brick='#a44032', blueInk='#31645e';
  const paths = new Map();
  function cut(g,d,fill,edge,weight=1.4) {
    let p = paths.get(d);
    if (!p) { p=new Path2D(d); paths.set(d,p); }
    if (fill) { g.fillStyle=fill; g.fill(p); }
    if (edge) {
      g.lineCap='round'; g.lineJoin='round'; g.lineWidth=weight; g.strokeStyle=edge; g.stroke(p);
    }
  }
  function oval(g,x,y,rx,ry,color,angle=0) {
    g.fillStyle=color; g.beginPath(); g.ellipse(x,y,rx,ry,angle,0,Math.PI*2); g.fill();
  }
  function stroke(g,pts,color,width=1) {
    g.strokeStyle=color; g.lineWidth=width; g.lineCap='round'; g.lineJoin='round'; g.beginPath();
    g.moveTo(pts[0],pts[1]);
    for (let i=2;i<pts.length;i+=2) g.lineTo(pts[i],pts[i+1]);
    g.stroke();
  }
  function at(g,x,y,scale,angle,paint) {
    g.save(); g.translate(x,y); g.rotate(angle); g.scale(scale,scale); paint(g); g.restore();
  }
  function surface(w,h,paint,res=2) {
    const cv=document.createElement('canvas'); cv.width=w*res; cv.height=h*res;
    const g=cv.getContext('2d'); g.scale(res,res); paint(g); return cv;
  }
  function wear(g,w,h,seed) {
    let state=seed>>>0;
    const next=() => { state=(Math.imul(1664525,state)+1013904223)>>>0; return state/4294967296; };
    for (let i=0; i<w*h/78; i++) {
      const x=next()*w, y=next()*h, fleck=next();
      g.fillStyle=fleck>.50 ? 'rgba(255,240,209,.17)' : 'rgba(23,51,42,.16)';
      g.fillRect(x,y,.32+next()*1.28,.28+next()*.52);
    }
  }
  function seed(g,x,y,s=1,angle=0,color=paper) {
    at(g,x,y,s,angle, c=>cut(c,'M-2 0 Q-.7-1.8 2.8-.6 Q2.1 1.4-.7 1.2 Q-2 .9-2 0Z',color));
  }
  function patchDots(g,x,y,cols,rows,color,step=3.3) {
    for (let j=0;j<rows;j++) for (let i=0;i<cols-j;i++) {
      oval(g,x+(i+(j%2)*.5)*step,y+j*step*.83,.56,.5,color);
    }
  }

  /* 七味小点共用同一份 40×40 原稿。大幅串物能看到糖衣、叶脉和烤痕。 */
  const food = {
    火(g,base) {
      cut(g,'M2.4 28.5C8.5 29.5 12.1 25.9 15.9 16.7C19.4 8.4 24.6 5.3 30.1 8.7C36.7 12.7 34.9 21.1 29.6 27C22.4 35.3 8.4 37.8 2.4 30.1Q1.7 29.2 2.4 28.5Z',base,ink,1.7);
      cut(g,'M3.7 30.4C15.2 33 25 26.7 28.1 19.8Q30.5 15.7 31 12.1C35.8 16.8 32 24.7 25.8 29.7C18.2 35 9.1 35.3 3.7 30.4Z','#ad3f2e');
      cut(g,'M9 29.3C14.7 27.6 17.3 22.2 19.5 17.9Q21.7 14.2 24.7 13.3C21.8 17.7 21.7 20.1 18.5 24Q14.8 29.4 9 29.3Z','#ffb569');
      cut(g,'M21.4 10.9Q24.1 7.3 27.4 7.7Q29.5 4.8 28.6 2.6L31.6 1.8Q33.1 5.1 30 8.4Q34.3 8.8 35.8 13L31.4 12.1L31.9 16.3L27.3 13.3L26.3 16.2L24.1 12.1Z','#698453',ink,1.25);
      cut(g,'M27.4 10.6L29.7 10.4L31.2 11.5',null,'#b9c67d',1.1);
      seed(g,22.8,17,.48,-.85,paper); seed(g,25.1,23,.43,-.95,'#f99c60');
    },
    水(g,base) {
      cut(g,'M20.8 2C22 8.4 26.7 11.7 32 16.9C40.7 25.6 33.5 37.2 21 37.6C9.5 38.1 2.4 32.2 3.9 23.6C4.9 17.8 10.8 13.3 14.7 9.6Q18.7 5.8 20.8 2Z',base,ink,1.8);
      cut(g,'M5 27.1C9.1 34.9 22 35.1 29.3 29.3Q34.1 25.6 34.6 21.5C38.7 30.2 30.8 36.5 20.5 36.6Q8.7 36.5 5 29.8Z','#347586');
      cut(g,'M7.6 25.2C10.3 26.7 13.1 24.7 16.1 23.3C19.1 21.9 21.4 22.1 22.6 23.1C18.7 22.3 19.5 27.2 24.4 27.1Q28.5 26.9 31.5 24.2C28.2 30.5 21.1 31.1 17.8 27.8C14.9 24.3 11.4 29.1 7.6 27.3Z','#e5f1dc');
      cut(g,'M10.2 20.2Q11.6 15.2 17 12.5Q16.2 16.4 13.7 18.9Q12.1 21.3 10.2 20.2Z','#d1ecde');
      seed(g,20.2,10,.46,-.8,'#b5e0d5'); seed(g,28.6,20.1,.36,.2,'#e5f1dc');
    },
    冰(g,base) {
      const flower='M18.8 2L22.5 2.5L25.7 10.9L32.4 8.9L36.3 11.2L36.6 15.5L31.1 20.2L37 24.4L36.2 28.6L32.8 30.1L26.1 27.6L23.3 35.9L19.7 38L16.1 35.7L14.4 28.1L7.2 30.5L3.7 28.2L3.1 24.7L8.9 19.8L3.1 15.2L4.2 11L7.7 9.5L14.5 12L16.7 4.8Z';
      cut(g,flower,base,ink,1.75);
      cut(g,'M4.4 25.7L12.7 21.3L19.6 21.2L19.6 36.1L16.9 34.9L15.5 26L7.7 29.1ZM22 21.4L32.6 28.7L35.1 27.2L35.3 25.4L29.4 21.2ZM21.5 17L24.3 10.8L21.9 4.4Z','#80b5b1');
      cut(g,'M19.8 6.9L20.1 32.3M8.4 13.2L31.5 26.4M8.1 26.4L31.5 13.5M16.2 12.7L20 16.2L23.4 12.8M10.2 21.8L15.3 22.9L14.1 26.6',null,blueInk,1.45);
      cut(g,'M20 16.7L23.7 18.4L24.1 21.5L20.1 24.2L16.3 22L16.5 18.8Z',paper,blueInk,.95);
      oval(g,20.5,20.2,1.1,1,'#de9c56');
    },
    雷(g,base) {
      cut(g,'M14.1 3.2L31.3 3.4Q33 3.5 31.6 5.8L24 15L33.1 14.7Q35.4 14.7 34 17L14.1 36.6Q11.8 38.3 12.8 34.5L16.3 24.1L6.7 25.1Q4.1 25.1 5.2 22.8L11.7 5.2Q12.5 3.3 14.1 3.2Z',base,ink,1.85);
      cut(g,'M15.4 5.7L27.9 5.6L24.9 8.9L15.4 9.2L10.5 20.1L8.4 20.8Z','#d4abd0');
      cut(g,'M29.3 6.8L21.5 17.4L29.7 17.3L15.3 33.1L20.2 21L13.1 21.2L19.4 14.7L19 17.4Z','#614d76');
      cut(g,'M21.7 9.7L15.7 17.1L20.2 16.8L17.5 22.4L25.2 14.1L21.1 14.5L24.2 9.5Z','#ffe4ad');
      seed(g,14.5,12,.53,-1.1,paper); seed(g,11.1,20.8,.36,-.4,'#e6c2d6');
    },
    草(g,base) {
      cut(g,'M3.2 29Q5.8 19.9 15.4 7.2Q19.1 2.4 22.4 5.8Q30.6 13.6 36.3 25.8Q39.1 31.4 31.9 33.3Q21.2 37.5 6.9 34Q1.6 33.2 3.2 29.2Z',base,ink,1.8);
      cut(g,'M5.2 31.6L19.3 7.4Q19.3 17.6 17.4 29.3Q11.9 31.2 5.2 31.6Z','#74935a');
      cut(g,'M20.9 8.2C24.3 16.5 23.3 24.5 20.6 32.6Q27 32.5 34.8 28.6Q30.3 32.8 21.6 34.3L6.9 32.9Q16.1 30.8 18.2 25.2Z','#35664d');
      cut(g,'M9.6 19.3Q18.4 24.1 31.9 20.9M12.3 14.1Q14.2 24.2 23.4 33.4',null,'#dcd293',2.2);
      cut(g,'M6.8 28.8L12.3 21.5M8.9 29.2L13.7 23.8M22.4 18.5L28.6 15.8M22.5 16.1L26.8 14.2M22.2 28.3L31.3 24.2',null,'#a6b276',.85);
      cut(g,'M16.3 22.3Q11.1 18.7 11.4 22.1Q11.5 24.1 16.1 23M16.7 22.6Q20.5 18.8 21.2 21.3Q20.9 23.4 16.7 22.9',null,paper,1.1);
    },
    风(g,base) {
      cut(g,'M2.2 24.1Q6.6 23.2 7.6 16.8C10.3 6.2 20.7 3.3 28.1 6.2C35.8 8.8 38.7 17.6 35.1 25.5C31.4 34.6 21.7 37.1 13.2 33.4Q9.1 31.7 4.1 33.6Q8.6 29 8.6 27Q5.7 27.3 2.2 24.1Z',base,ink,1.75);
      cut(g,'M9.1 27.7Q13.4 30.9 19.9 30.8C27.6 31 32.6 25.4 34.2 20.7C34.4 29.5 25.4 35 18.2 33.4Q12.6 31.4 8.8 31.4Z','#639d88');
      cut(g,'M9.6 24C9.5 17.5 13.9 10.5 21.8 10.4C27.7 10.4 31 14.6 30.4 19.9C29.6 25.5 24.2 29 18.9 27.1C15 25.8 14.1 21.8 15.6 18.2Q17.6 13.3 23 14.1Q27.4 15.4 25.7 19.7Q24.3 23.3 20.4 22.1Q18.8 21.6 18.8 20.1',null,blueInk,2.35);
      cut(g,'M10.6 14.1Q15.6 6.6 24.1 7.6M17.1 24.7Q20.5 27.2 24.5 25.5',null,'#f4eac7',1.25);
      seed(g,29.7,10.8,.5,.8,paper); seed(g,12.3,27.3,.4,.5,blueInk);
    },
    岩(g,base) {
      cut(g,'M4.1 11.6L22.6 4Q24 3.7 25.5 4.7L35.5 11L35.8 27.5L21.1 36.3L5.1 29.6Z','#d1944d',ink,1.85);
      cut(g,'M4.5 11.9L23.3 4.8L35.3 11.5L20 19.5Z',base,ink,1.1);
      cut(g,'M20.3 20L35.1 12.4L35 26.9L20.5 35Z','#c47c3f');
      cut(g,'M5.6 13.2L18.8 19.8L19.3 33.6L6 28.8Z','#edb45f');
      cut(g,'M7.1 12.2L20.3 18.2L32.6 12.4M7 15.6L7.5 23.5',null,'#ffe2a1',1.25);
      cut(g,'M13.2 9.1L22 13.4M18.3 7.2L26.9 11.2',null,'#a7663f',1.65);
      cut(g,'M23.6 23.1L23.6 28.3M25.8 22.3L25.9 26.9',null,'#9d6340',1.05);
      seed(g,13.3,22.4,.5,.3,'#965d39'); seed(g,9.8,25.5,.35,-.8,'#965d39'); seed(g,27.8,8.5,.35,.6,paper);
    }
  };
  const foodColor={火:red,水:'#77baca',冰:'#cbe4d6',雷:'#a879ad',草:'#8aa75e',风:'#9dccac',岩:gold};
  function foodInk(g,key) {
    const paint=food[key];
    if (paint) paint(g,mix(foodColor[key], ELEM[key].c,.13));
  }
  function reactionSeal(g,info) {
    cut(g,'M16.8 1.5L23.3 1.7L37.8 16L38.2 23.1L23.1 38.1L16.6 38.3L1.7 23.3L1.6 16.6Z',info.c,ink,1.75);
    cut(g,'M13.4 6.4L26.5 6.4L33.7 13.6L33.6 26.5L26.5 33.7L13.2 33.5L6.3 26.5L6.2 13.6Z',ink);
    cut(g,'M4.1 17.8L14.8 7.1M25.8 33.8L35.9 23.5',null,gold,1.1);
    g.font='bold 22.4px '+FONT_UI; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=paper;
    g.fillText(info.label,20,20.6);
  }
  function bead(token) {
    const info=tokenInfo(token);
    return surface(40,40,g => {
      if (info.kind==='react') reactionSeal(g,info);
      else if (food[info.a]) foodInk(g,info.a);
      else { oval(g,20,20,12,12,ink); oval(g,20,20,8,8,paper); }
    },BEAD_PX/40);
  }

  /* 场景版画 */
  function lantern(g,x,y,s,vermilion=true) {
    at(g,x,y,s,0,c => {
      const face=vermilion ? red : gold, shade=vermilion ? brick : '#cb8548';
      cut(c,'M-8.7-13Q-.5-15 8.1-12.8C18.2-10.3 20.2 9.1 8.6 13.6Q-.1 16.4-9.2 13.4C-19.4 9.8-19.5-8-8.7-13Z',face,deep,1.7);
      cut(c,'M5.1-12.5C13.1-7.6 14.5 7.3 5.1 13.7Q13.5 13.8 16.1 6.3Q19-4.2 11-11.2Z',shade);
      cut(c,'M-5.6-12C-13.8-6.2-13 6.5-6.9 12.2M-.7-12.1C-4.8-5.4-4.5 5.5-1.2 12.4M3.7-12.4C8.2-4.4 8.1 5.5 3.6 13',null,vermilion?'#f9af61':'#fff0c4',1.1);
      cut(c,'M-14.2-5.3Q.7-2.7 14.2-5.5M-14.2 5.9Q.6 8.4 14.1 5.8',null,shade,.8);
      cut(c,'M-8.7-15.2L7.5-15.8L8.8-12.3L-8.8-11.8ZM-8.1 12.7Q0 15 8 12.6L6.9 16L-7.3 16.2Z',ink,deep,1);
      stroke(c,[-6.5,-14.2,5.2,-14.6],gold,1); stroke(c,[-4.4,15,4.8,14.8],gold,.9);
      stroke(c,[0,16.2,0,21.1],gold,1.25); oval(c,0,21.3,1.7,1.4,red);
      cut(c,'M-.9 22L-2.5 28.2L.4 26.1L1.5 28.4L2.1 22.2Z',vermilion?gold:red);
    });
  }
  function roof(g,x,y,s,wall,tiles,edge,lit) {
    at(g,x,y,s,0,c => {
      cut(c,'M1 11L54 12L53.5 41L1 41Z',wall);
      cut(c,'M-7.1 13.2Q1.4 12.8 4.8 6.8L10.1 1.8Q27 5.4 43.5 0L49.5 7.2Q54.5 12.1 60 10.2Q58.4 14 53.2 15.7L1 17.1Q-4.8 16.2-7.1 13.2Z',tiles);
      cut(c,'M-5 14.2Q12.4 14.1 27 14.6Q46.5 14.1 57 12.4M9.4 2.1Q28.4 5.4 44.3.4',null,edge,1.2);
      for (let i=0;i<7;i++) stroke(c,[8+i*5.8,6,5.2+i*7.2,11.9],edge,.65);
      for (const wx of [6,20,39]) {
        c.fillStyle=lit; c.fillRect(wx,21,wx===20?10:6.5,11);
        stroke(c,[wx+3.2,21,wx+3.2,31.7],wall,1.15);
        stroke(c,[wx,25,wx+6,25],wall,1);
      }
    });
  }
  function flower(g,x,y,s) {
    at(g,x,y,s,-.16,c => {
      for (let i=0;i<5;i++) {
        at(c,0,0,1,i*Math.PI*2/5,k => {
          cut(k,'M-.8.1C-5.5-.5-8.1-5.9-6-8Q-3.8-10-1.6-8.2Q1.6-10.4 4-7.8C6.5-4.7 2.6-1.1-.8.1Z',i%2 ? red : '#cf4b37');
          cut(k,'M-1.1-2Q-3.9-4.6-3.8-6.8',null,'#f49d66',.8);
        });
      }
      oval(c,0,0,3.2,2.8,gold); oval(c,-.5,.1,1.1,.95,ink);
      for (const [sx,sy] of [[-2,-1],[1.2,-1.7],[2,1],[-.8,1.8]]) oval(c,sx,sy,.55,.55,ink);
    });
  }
  function leafSprig(g,x,y,s,angle) {
    at(g,x,y,s,angle,c => {
      cut(c,'M-1 2C6.6-.6 14.1-6 19-11L17.6-11.5Q8.6-3.6-1.6.7Z',blueInk);
      cut(c,'M2-.4Q1.2-6.8 6.3-9.4Q8.7-3.7 2-.4ZM6.5-2.8Q12.7-3.5 16.9-.3Q11.3 2.4 6.5-2.8ZM10-5.1Q8.9-11.8 12.8-16.5Q16.7-10.8 10-5.1ZM14.7-8.4Q18.1-12.5 24.8-11.7Q21.3-6.9 14.7-8.4Z','#678666');
      cut(c,'M3-2L5.5-7.1M11.2-7.2L12.8-13.3M9-2.1L14.5-1',null,'#adc19b',.8);
    });
  }
  function spirit(g,x,y,s) {
    at(g,x,y,s,0,c => {
      oval(c,1.6,15.4,18.9,3.2,'rgba(12,38,33,.35)');
      cut(c,'M-15.4 1.2C-14.9-5.1-11-9.6-7.2-11Q-7.5-15.4-6.2-18.3Q-.7-17.4 1-13Q5.6-14.7 9.1-17C10.2-14.4 10.2-10.6 9.8-9.4C15.6-6 18.9.7 18.5 6.2C21.3 10.9 19.1 15.8 14.6 15Q10.1 17.5 5.9 15.6Q1 17.6-3.6 16.4Q-8.6 18.5-12.2 15.8C-18.4 16.7-21 11.3-17.1 6.5Z','#a8cfb2',ink,1.9);
      cut(c,'M-15.6 9.3Q-8 14.6 1.9 12.5Q13 12.3 16.9 5.1Q19.4 8.8 17.3 12.7Q13.4 16.1 9.1 14.2Q4.4 17.1.6 14.6Q-6.2 17.2-9.7 14.3L-14.1 15.1Z','#79ac95');
      cut(c,'M-11.5-4.4Q-9.8-8.9-6.4-9.2Q-4.9-7.7-7-5.7Q-9-3.5-11.5-4.4Z','#e5edcf');
      cut(c,'M-7.2-14.9L-5.2-16.5L-1.8-13.5M5.8-12.7L8.1-14.4L8.4-11.8',null,'#e7edd1',1.1);
      oval(c,-9.3,1.9,1.8,2.45,ink,-.06); oval(c,1.8,1.1,1.9,2.5,ink,-.12);
      oval(c,-9.9,1.2,.56,.7,paper); oval(c,1.2,.4,.59,.73,paper);
      oval(c,-13.1,5.1,2.7,1.35,'#df9278',-.18); oval(c,5.6,4.2,2.7,1.3,'#df9278',.05);
      cut(c,'M-6.5 5.2Q-4.1 7.4-1.9 4.7Q-1.4 9-3.7 9.2Q-6.3 9.2-6.5 5.2Z',ink);
      cut(c,'M-4.8 8.1Q-3.6 6.7-2.6 7.8Q-3.4 9.2-4.8 8.1Z','#f1997a');
      cut(c,'M10.3 8.7Q13.1 6.1 15 7M-16.3 11.3Q-14 11-13 9.3',null,blueInk,1.1);
    });
  }
  function steamer(g,x,y,s) {
    at(g,x,y,s,-.035,c => {
      oval(c,.5,1.2,27.1,4.3,'rgba(15,41,34,.32)');
      cut(c,'M-26-25Q-.4-31.3 26.4-25.1L24.9-3.3Q21.8 1.3 0 1.6Q-20.2 1.2-24.6-2.8Z','#c79355',ink,1.6);
      for (const by of [-22,-14,-6]) {
        c.save(); c.translate(0,by);
        cut(c,'M-25.3-2.1Q-.9 3.1 25.5-2.4L25.1.4Q.5 6.7-25.1.5Z','#e9be79',ink,.8);
        stroke(c,[-19.2,1.5,-18.9,4.6],brick,1.15); stroke(c,[12.7,2.2,13.1,5.4],brick,1.15);
        c.restore();
      }
      cut(c,'M-27-25Q-23.1-30.9-8.1-33.5Q5.1-36.4 20.6-30.4Q25.5-28.3 27.3-25.6Q5.7-18.9-27-25Z',gold,ink,1.45);
      for (let i=0;i<7;i++) {
        const lx=-20+i*5.8; stroke(c,[lx,-27.5,lx+6.8,-23.9], '#bc8d55',.8);
        stroke(c,[lx,-24.5,lx+8,-29.9], '#b08251',.7);
      }
      cut(c,'M-4.9-33.1Q-6.2-39.6.1-40.4Q7.4-40 5.8-33.3L2.9-33.7Q3.7-36.9.5-37.8Q-2.6-37.5-1.6-33.1Z',ink);
      cut(c,'M-22.7-26.4Q-2-21.4 20-26.1',null,'#ffe2a0',1.25);
    });
  }
  function steam(g,x,y,s,angle,shade) {
    at(g,x,y,s,angle,c => cut(c,'M.1 0C-9.4-4.1-10.1-9.2-3.6-16.6C1.2-22.4.9-26.6-2.8-32.6C3.2-28.3 5.8-22.9-.8-14.8C-5.8-8.9-7.8-5.9.1 0Z',shade));
  }
  function enamelPlate(g,x,y,s,angle) {
    at(g,x,y,s,angle,c => {
      const rim='M-115-.5C-116.6-24.7-68.3-46 1.9-45.1C65.4-46.5 113.9-26.8 115 0C115.5 27.2 63 47.3-2.1 46.7C-69 46.1-114.6 27.2-115-.5Z';
      c.save(); c.translate(3.3,6.3); cut(c,rim,'rgba(13,39,32,.58)',deep,2); c.restore();
      c.save(); c.translate(0,2.8); cut(c,rim,red,ink,2.5); c.restore();
      cut(c,rim,paper,ink,2.2);
      cut(c,'M-110.6-2.6C-109.2-27.9-50-44.2 3.4-42.4C54.1-43.7 108.8-26.7 110.8-1.8C111.5 23.9 63.9 42.8 2.3 42.5C-59.4 44-109.9 24.4-110.6-2.6Z',null,blueInk,2.8);
      cut(c,'M-95.6.2C-95.5-19.5-47.9-34.1 2.2-33C54.1-33 95.4-19.1 96.3-.2C97.3 20 51.4 34.5 1 34.3C-50.1 34.9-95.1 21-95.6.2Z','#e7dfb8','#90a88d',1.2);
      cut(c,'M-89.3-.4C-86.5-17.8-43.7-29.1 2.9-28.4Q66.6-27 86.7-9.8C47-27.9-42.4-30.1-77.3-7.9Q-87-2.2-87.7 3.7Z','#d9cda3');
      cut(c,'M-106.6 9C-101.1 19.8-89 25-75.2 30.2M52.2-34.4Q75.8-31.4 92.1-20.3M-50.8 39.3Q-33.8 43.2-15 42.9',null,paper,1.25);
      cut(c,'M-100.8 2.6C-100.2-11.6-88.2-17.9-76.5-22.6M53.9 28.5Q76.1 24.1 88.1 16.2',null,'#74947d',.9);
      for (let i=0;i<12;i++) {
        const a=.18+i*.225; const px=Math.cos(a)*104, py=Math.sin(a)*38.9;
        at(c,px,py,.65,a+.38,k => cut(k,'M-2.9.9Q-.3-1.4 3.3-.8Q1.4 1.7-2.9.9Z',blueInk));
      }
      leafSprig(c,78,7,.55,.22); leafSprig(c,78,10,.6,2.25); flower(c,77,8,.59);
      leafSprig(c,-78,-9,.49,-2.8); flower(c,-78,-8,.44);
    });
  }
  function bamboo(g,x,y,x2,y2) {
    const len=Math.hypot(x2-x,y2-y);
    at(g,x,y,1,Math.atan2(y2-y,x2-x),c => {
      c.fillStyle='rgba(13,41,32,.28)'; c.fillRect(1,2.6,len-4,3.2);
      c.beginPath(); c.moveTo(0,-2); c.lineTo(len-12,-1.45); c.lineTo(len,0);
      c.lineTo(len-12,1); c.lineTo(1,2.15); c.closePath(); c.fillStyle='#dba364'; c.fill();
      c.strokeStyle=ink; c.lineWidth=.95; c.stroke(); stroke(c,[2,-.7,len-9,-.65],'#ffe4a7',.9);
      stroke(c,[6,.6,17,.35],'#ab7044',.8); stroke(c,[20,-.95,24,-.6],paper,.7);
    });
  }
  // 只在海报的大块食材上刻出糖层、油光与褶纹，好让味谱里十五像素的轮廓仍然利落。
  const garnish={
    火(c) {
      cut(c,'M18.9 24.8Q21.7 23.5 23.5 19.7M10.8 30.7Q14.8 31.2 18.1 29.4',null,'#f59455',.8);
      cut(c,'M25.1 23.2Q27.4 21.6 28.3 19.4M26.8 24.8L29.6 20.9M28.3 25.3L30.2 22.4',null,'#903f31',.72);
      seed(c,23.2,15.7,.43,-.52,'#ffe0a3'); seed(c,16.9,27.9,.31,.18,paper);
    },
    水(c) {
      cut(c,'M8.9 29.1Q10.7 31.4 13.2 31.9M22.9 32.2Q29.8 31.5 32.2 27.5',null,'#a2d4cd',.77);
      oval(c,25.4,17.3,1.2,1.43,'#b6dcca',-.4); oval(c,25.1,16.8,.51,.54,paper);
      oval(c,27.8,19.5,.59,.64,'#d4e7d0'); seed(c,15,14.6,.55,-.96,paper);
    },
    冰(c) {
      cut(c,'M5.2 26.3L7.2 28.5L12.7 26.7M17.6 33.6L19.5 35L21.9 33.5M28.6 25.5L32.5 27.9L34.2 27.3',null,'#d2b889',.9);
      seed(c,8.7,12.2,.45,.4,paper); seed(c,19,5.5,.4,-.85,paper);
      seed(c,29.1,15,.37,-.85,paper); seed(c,15.6,26.1,.36,-.6,'#769e90');
    },
    雷(c) {
      cut(c,'M15.2 4.8L26.2 5M7.3 22.5L13.2 21.7M18.9 29.6L28.6 19.9',null,'#f0c8ad',.87);
      cut(c,'M14.7 7.8L17.7 8L16.1 10L13.7 10.2ZM26.4 17.3L28.9 17.1L27.5 18.8L25.8 19Z','#b67c9a');
      seed(c,21.4,6.1,.41,.15,paper); seed(c,12.3,17.6,.37,-.57,'#f3dab6');
    },
    草(c) {
      cut(c,'M7.2 30.3L12.8 24.9M8.8 31.4L14.4 25.6M10.8 31.7L15.7 27.1M24.7 17.8L29.6 16.6M26.3 19L30.4 18M26.4 27.6L33 25.3',null,'#b1bc77',.72);
      cut(c,'M15.7 22.9Q14.6 27.1 12.8 27.9M17 23.3Q19.5 26.8 22.1 26.9',null,'#f4deb2',.92);
    },
    风(c) {
      cut(c,'M10.4 29.8Q15.8 33.2 22.5 32.1Q29.2 30.9 32.6 26.4',null,'#dec48d',1.25);
      cut(c,'M7.3 22.2L9.6 18.4M9.2 22.7L11.5 18.1M27.2 24.9L28.7 23M23.9 9L25.2 9.2',null,'#719c78',.74);
      seed(c,23.1,8.7,.46,.26,'#87945b'); seed(c,28.7,22,.34,-.8,'#657d4e');
    },
    岩(c) {
      cut(c,'M6.5 13.6Q10.6 15.1 15.1 17.8Q18 18.9 17.1 23.5Q16.1 26.1 15.3 23.3Q15.8 19 13.5 19.4Q12.4 19.6 12.8 21.2Q12.3 22.6 11.3 20.7Q11.5 17.7 9.6 17.2L7.1 17.3Z','#b97648');
      cut(c,'M8.1 15.2Q11.2 15.6 12.4 17.1M16.2 20L16.2 22',null,'#ffe2a2',.79);
      cut(c,'M27.3 24.4L30.4 22.4M27.4 26L31.7 23.3M28.3 27.1L30.5 25.7',null,'#a4673f',.72);
      seed(c,16.2,10.1,.48,-.64,paper); seed(c,23.8,8.4,.43,.42,'#eff1b8');
      oval(c,10,25.3,.65,.77,'#ad7c43'); oval(c,12,27.2,.52,.55,'#ffe0a0'); oval(c,15.9,28.4,.48,.53,'#bb834b');
    }
  };
  function morsel(g,key,x,y,size,angle=0) {
    at(g,x,y,size/40,angle,c=>{
      c.translate(-20,-20); foodInk(c,key);
      if (size>=45) garnish[key](c);
    });
  }
  function coverPlate(g) {
    g.fillStyle=ink; g.fillRect(0,0,284,206);
    cut(g,'M0 3C60 16 103 8 165 0H284V68C226 79 118 65 0 120Z','#224b43');
    cut(g,'M0 101C70 94 130 70 186 51Q142 74 101 94Q57 118 0 133Z','#31584b');
    cut(g,'M0 107Q33 109 56 95L72 95L81 89M226 96L243 88L274 87L283 84',null,'#72917a',.85);
    roof(g,-9,72,.62,'#20463e','#153b33','#476959','#936c49');
    roof(g,264,70,.61,'#20463e','#153b33','#476959','#a37d53');
    patchDots(g,166,10,13,4,'#416052',3.1); patchDots(g,3,116,12,4,'#456450',3.1);
    cut(g,'M0 149Q97 127 177 104L284 73.5V206H0Z','#ad553d');
    cut(g,'M0 148.9L284 74.3M0 155.1L96 131M238 90.7L278 79.8',null,'#d98959',1.15);
    cut(g,'M0 177Q26 169 48 163M7 182L40 172.7M251 93L282 83M195 122L279 95.4M4 197L29 190',null,'#844934',1.05);
    cut(g,'M158 206L284 131V206Z','#27594e');
    cut(g,'M168 206L284 136M176.2 206L284 141.3',null,'#c7ae75',1.3);
    for (let i=0;i<7;i++) {
      const px=197+i*16;
      stroke(g,[px,207,px+2.4,197,px+12,197,px+15.1,187.9],'#57816b',1.5);
    }
    cut(g,'M-8 0Q13 6.8 34.4 5.9L34.8 20.3',null,deep,2.2);
    cut(g,'M5.6 1.7Q20.1 5.9 31.7 5',null,'#b59c69',.8);
    lantern(g,34.5,30,.85);
    cut(g,'M54.2 15.8L58.8 13.3M56.2 21.1L63.2 20.2M21.3 49.2L19.7 54.3',null,'#c89757',1.2);
    cut(g,'M68.6 51Q76.5 46 76.1 39.5Q77.2 45.8 72.9 50.1ZM81.3 28.7Q89.9 24.4 87.5 17.4Q94 27.1 81.3 28.7Z','#81977b');
    enamelPlate(g,140,132.7,1.01,-.23);
    // 油汁的浅色弧线、葱叶与撒落的芝麻，落在碟腹与串物之间。
    cut(g,'M72.5 144.5C80.6 143.8 87.5 147.8 96.9 145.7M165.4 153.4Q178 150.9 185.5 144.9M90.7 129Q98.6 124.6 106.5 125.2',null,'#cc8451',1.8);
    leafSprig(g,77.3,129.1,.52,-2.54); leafSprig(g,176,141,.65,.78);
    for (const [sx,sy,a] of [[77,152,-.8],[80,155,-.3],[96,143,.3],[134,149,-.95],[142,146,-.4],[187,151,-.5],[190,147,.7],[210,129,-.7]]) {
      seed(g,sx,sy,.66,a,'#a96841');
    }
    bamboo(g,69.5,195.1,251.8,68.7); bamboo(g,22.8,188.9,210.7,33.3);
    const back=[['冰',112,165,47,-.17],['水',151.3,137.9,47,.14],['风',192.5,109.3,54,-.18]];
    const front=[['岩',68.1,150.8,53,-.10],['草',108,118.7,51,.10],['雷',145.2,86.8,48,.12],['火',182.8,57.2,63,.09]];
    for (const [key,x,y,size,angle] of back.concat(front)) {
      oval(g,x+2.4,y+8.7,size*.34,size*.22,'rgba(32,50,37,.17)',-.4);
      morsel(g,key,x,y,size,angle);
    }
    seed(g,202.5,32.2,1.04,-.71,'#f6c16b'); seed(g,210.2,28,.73,-.82,paper);
    seed(g,212.1,36.5,.58,-.25,'#d98b53'); seed(g,161.2,56.4,.55,-.45,'#ebc682');
    spirit(g,250,164,1.1);
    cut(g,'M224.4 151.4Q222.9 149 220.1 148.8M225.5 146.2L223.4 142.2M236.8 185.4L229.1 187.8',null,gold,1.2);
    patchDots(g,5,162.2,6,3,'#cf8259'); patchDots(g,241,192,10,3,'#466c57');
    wear(g,284,206,1717);
  }
  let coverSheet;
  function cover(g,x,y,w,h,t) {
    if (!(w>0 && h>0)) return;
    if (!coverSheet) coverSheet=surface(284,206,coverPlate);
    g.save(); g.translate(x,y); g.scale(w/284,h/206); g.imageSmoothingEnabled=true;
    g.drawImage(coverSheet,0,0,284,206);
    const wave=Math.sin((t || 0)*1.22);
    steam(g,70.7+wave*.8,82.6-wave, .82,-.23,'#a5b89a');
    steam(g,86.3-wave*.7,75.8+wave, .56,.21,'#78987e');
    g.restore();
  }

  function awning(g,x,y,s,angle,bright) {
    at(g,x,y,s,angle,c => {
      const reds=bright ? [red,'#f2c17a'] : ['#a4513c','#b69666'];
      const hems=bright ? ['#bb4937','#d7a66b'] : ['#834b3c','#947855'];
      cut(c,'M-2 1L8-16L93-16L105 1L105 9L-2 11Z',ink,deep,1.7);
      for (let i=0;i<7;i++) {
        const top=8+i*12, bottom=-1+i*15, mid=bottom+7.5;
        c.beginPath(); c.moveTo(top,-15); c.lineTo(top+12,-15); c.lineTo(bottom+15,1.1); c.lineTo(bottom,1.1); c.closePath(); c.fillStyle=reds[i%2]; c.fill();
        c.beginPath(); c.moveTo(bottom,.7); c.lineTo(bottom+15,.7); c.lineTo(bottom+14.8,7.1);
        c.quadraticCurveTo(mid+1,14, bottom+.6,8.1); c.closePath(); c.fillStyle=hems[i%2]; c.fill();
        stroke(c,[bottom+.6,2.5,bottom+.8,6.9],ink,.7);
        if (i%2===0) stroke(c,[top+3.4,-13.8,bottom+3.8,-1.4],bright?'#f28a59':'#bb7758',.85);
      }
      cut(c,'M-1 1.2Q43.7 2.7 104 1.2M8-16Q54.4-16.9 93.2-16.2',null,ink,1.15);
      cut(c,'M5.2 7.8Q7.2 9.1 10 7.9M35.7 7.9Q38.6 9.8 40.7 8M66 7.8Q68.6 9.8 71.2 7.9',null,straw,.75);
    });
  }
  function jar(g,x,y,s,face) {
    at(g,x,y,s,0,c => {
      oval(c,.3,.4,12,2.1,'rgba(15,41,34,.3)');
      cut(c,'M-4-30L3.5-30L4.1-23.5Q4.7-20.4 9.8-18.3Q13.4-15.2 12.1-7.8L9.8-1.1Q2.2 1.1-8.4-.6Q-13.1-6-11.3-14.3Q-10.2-19.2-5.2-21Z',face,ink,1.45);
      cut(c,'M-4.9-30.8Q.3-32.2 4.5-30.4L4.7-28.8Q0-27.6-5.1-29.1Z','#c6ab77',ink,.9);
      cut(c,'M-5.1-23Q0-21.4 4.7-23.4M-8.4-16.3Q-10.4-12.4-9-8.4',null,'#bbbea0',1);
      cut(c,'M-5.3-12L.7-18.1L6.7-12.2L.6-6.1Z','#c86949');
      oval(c,.7,-12,2.25,2.2,'#e5bb77'); oval(c,.7,-12,.95,1,brick);
    });
  }
  function cloud(g,x,y,s,col) {
    at(g,x,y,s,0,c=>cut(c,'M-31.7.9Q-29.2-2.1-21.6-1.5Q-20.1-4.4-15.6-3.5C-13.5-8.3-8.1-9.4-5.1-5.9C-1.9-12.5 6.4-12.1 9.2-7.3Q14.1-8.5 18.3-4.4L30.9-3.4Q20.2-2.8 9-3.2L4.6-1Q-15.3-.9-31.7.9Z',col));
  }
  function stagePlate(g) {
    g.fillStyle=green; g.fillRect(0,0,320,264);
    cut(g,'M0 0H320V66Q257 72 210 65C120 51 68 81 0 88Z','#385c4e');
    oval(g,248.5,43.2,24.7,24,'#b6a26e');
    cut(g,'M226.3 36.3Q237.4 29.5 253.9 32.4M246.3 26.5Q250.7 25.6 256.8 27.2',null,'#d1b77e',.9);
    cloud(g,233.2,52.3,.81,'#698268'); cloud(g,185,32,.6,'#5f7761'); cloud(g,81,53,.74,'#5a7360');
    patchDots(g,188,10,12,4,'#486654');
    roof(g,-7,66,.95,'#32564a','#2b4d42','#61735a','#a28c60');
    roof(g,45.5,71,.86,'#3b5b4b','#294b40','#6e7c61','#a49664');
    roof(g,94,81,.97,'#375849','#2c4c40','#69775b','#8c8861');
    roof(g,152,72,1.04,'#355545','#2d4c40','#67775b','#968c60');
    roof(g,208,68,.73,'#375949','#294c41','#67775b','#b19b68');
    roof(g,250,63,1.14,'#345345','#2b493d','#687858','#b49560');
    cut(g,'M0 103.4Q45 96 106 105.6Q161.3 114.6 207.2 103.3L249.9 98.4L320 104V153H0Z','#3d6051');
    cut(g,'M0 130Q70 117 138 122.6T267 114.5Q239 124.9 199 129.9Q83.3 130.2 0 142.4Z','#456851');
    cut(g,'M8 135.2L30.7 132.2M82.1 123.8Q102.4 122.7 110.1 123.6M220.4 132.1L244 127.1M255 120L290 114.5',null,'#59705a',.95);
    // 两侧的檐、吊灯和竹蒸笼构成取景框。客人和摊主所占的中、左区域留作色面。
    cut(g,'M-3 1L4.8 2L6.7 151.4L-.5 153ZM315.4-2L323-2V151.8L312.8 151Z',ink);
    cut(g,'M315.5 42L307 61.5M2.8 42.2L11.6 51',null,'#956b48',1.4);
    cut(g,'M-7 4.2Q80 39.7 157.7 30.1Q251.5 21 326-1.7',null,deep,1.8);
    cut(g,'M44 20.2Q66 25.4 83 27.9M176.3 27.9Q206.2 25.9 221.5 22.8',null,'#a18a59',.7);
    stroke(g,[83.5,26.6,83.7,36.8],ink,1.05); lantern(g,83.7,43,.43,false);
    stroke(g,[174.1,28.4,174.4,33.8],ink,.9); lantern(g,174.4,38.4,.32,true);
    stroke(g,[281.5,8.4,281.5,25.6],ink,1.5); lantern(g,281.4,36.2,.76,true);
    awning(g,-32.2,7.5,.99,-.1,false);
    cut(g,'M283.3-2H321V14.5Q309.4 15.1 304.1 10.1Q294.8 13.8 288.7 8.6Z','#986545',deep,1.1);
    cut(g,'M300.1-.9L303 9.4M311.5-.4L314.4 11.7',null,'#e1a569',2.2);
    cut(g,'M0 150.5L320 146.4V178.2L0 178.8Z','#b58556');
    cut(g,'M0 151Q129.5 151.7 320 147M0 154.8L104.2 153.1M234.2 151.2L307.1 149.4',null,'#e3b475',1.15);
    cut(g,'M20 169.6Q50.8 166 95.6 166.9Q103.1 167.3 111.1 165.8M113.8 159.8Q134.1 158.7 159.3 159.7M208.1 168.8Q247.7 164.1 279.5 165.2M266.1 156.1L315.7 153.6',null,'#976d49',.95);
    cut(g,'M0 174.3Q152 171.7 320 171.1V264H0Z','#83563d');
    cut(g,'M0 175.4Q127 174 320 172.2L320 176.1L0 180Z','#edb475',ink,.9);
    cut(g,'M6.5 180.8L7.1 266M78.3 177.7L78.6 266M159.7 177.2L159.9 266M237 177.1L237.5 266',null,'#634e3a',1.15);
    cut(g,'M16 197Q52.2 193.1 78.4 195.1M115.8 196L140.2 193.9M29.8 216L90.8 213.2M103.1 238.4L188.8 233.9M16.2 248.9L55 245.6',null,'#9f704a',1.1);
    cut(g,'M189.9 171.6L320 169.4V209.5Q309.4 214.5 302.2 209Q294.5 215.5 286.5 210.9Q279 217.9 269.1 213.3Q259.5 219.5 249.3 215.2L237.4 219.2L230.7 214.2L218.3 217.1L212.2 211.1L201.7 215Z','#396955',ink,1.1);
    cut(g,'M193.1 177.8L319.9 174.7M195 182L320 178.6M204.8 205.4Q260.8 207.7 319.9 199.2',null,'#c0ae78',.85);
    for (let i=0;i<9;i++) {
      const px=202+i*14.2, py=195.4-i*.34;
      stroke(g,[px-4,py,px,py-4.3,px+4.4,py,px,py+4.1,px-4,py],'#91a886',1.1);
      oval(g,px,py,.85,.83,'#dabe7f');
    }
    jar(g,1.4,156,.65,'#517166');
    steamer(g,291,157.3,.88);
    cut(g,'M262.5 158.6Q267.4 156.3 272.3 156.7M304.6 162.7L313.7 161.7',null,'#7f6447',1);
    patchDots(g,7,141,6,2,'#6b775a'); patchDots(g,269,180.1,13,3,'#507057');
    wear(g,320,264,1831);
  }
  let stageSheet, legacySheet;
  function stage(g,x,y,w,h,t) {
    if (!(w>0 && h>0)) return;
    if (!stageSheet) stageSheet=surface(320,264,stagePlate);
    // 较高的战斗框可以多看到一截桌裙，灯、案台和演员的相对尺度保持稳定。
    const sourceH=Math.min(264,200*h/Math.min(h,w*.66));
    g.save(); g.translate(x,y); g.scale(w/320,h/sourceH); g.imageSmoothingEnabled=true;
    g.drawImage(stageSheet,0,0,stageSheet.width,sourceH*2,0,0,320,sourceH);
    const wave=Math.sin((t || 0)*1.18);
    steam(g,286+wave*.7,118.4-wave*.8,.58,-.18,'#a9b190');
    steam(g,298.2-wave*.6,115.8+wave*.7,.40,.08,'#879b80');
    g.restore();
  }
  function background() {
    if (!legacySheet) legacySheet=surface(320,180,g=>stage(g,0,0,320,180,0),1);
    return legacySheet;
  }

  /* 三幕从街口推近灶前。画芯落在 y=96..421，纸页的标题和对白由场景层排版。 */
  function portrait(g,cx,bottom,width,fraction,mood) {
    const src=princessSource(mood), crop=Math.round(src.height*fraction);
    const height=width*crop/src.width;
    g.save(); g.imageSmoothingEnabled=!!princessPrint;
    g.drawImage(src,0,0,src.width,crop,cx-width/2,bottom-height,width,height);
    g.restore();
  }
  function streetScene(g) {
    g.fillStyle='#34594d'; g.fillRect(0,0,320,425);
    cut(g,'M0 0H320V117Q217 97 130 132Q56 162 0 167Z','#20453d');
    oval(g,202,145,31.5,30.8,'#d3a76a'); oval(g,200.7,143.5,30,29.7,gold);
    cut(g,'M179.6 133.2Q188.7 130.7 197.2 131.5M205.4 123.1L213.7 124.2M208.5 163.3Q214 163 220.5 159.8',null,'#e3a354',1.1);
    cloud(g,175,152,.84,'#889674'); cloud(g,232,134,.53,'#81906e'); cloud(g,100,149,.55,'#617d65');
    patchDots(g,101,112,14,4,'#506e59',3.5);
    roof(g,67,198,1.33,'#597560','#365b4e','#75876a','#c1a270');
    roof(g,137,205,.92,'#546e58','#345748','#758668','#bd9c68');
    roof(g,184,185,1.4,'#526d57','#345748','#7a896b','#c7a46c');
    roof(g,243,176,1.4,'#4e6a56','#365848','#829174','#c8a76e');
    cut(g,'M0 276L151 252L320 266V426H0Z','#55735d');
    cut(g,'M0 344L134.1 260.8L147 260Q85 310.2 34 365Z','#759077');
    cut(g,'M149.2 257Q102.6 330.1 31.5 426H151Q160.7 359.6 155.7 259Z','#688267');
    cut(g,'M176 259Q197.3 349.9 249.5 426H310Q247.7 353 186 259Z','#a58c61');
    cut(g,'M0 158.5L85 187.2L83.8 289L0 337Z','#725f46',ink,1.8);
    cut(g,'M-6 151.4Q3 151.6 14 139.6L77 164.3L81.4 177.4L91.6 182L89.3 190.7L-4 162.4Z','#284b3e',ink,2);
    cut(g,'M-4 159.2L89.1 187.7M11.2 143.7L76.2 168.3',null,'#bc9666',1.3);
    for (let i=0;i<8;i++) stroke(g,[9.2+i*9,148+i*3.4,4.6+i*10,156.6+i*3.45],'#63806a',.9);
    cut(g,'M5.5 175L73 194.1L72.3 221L4.8 211.5Z','#b79a64',ink,2);
    for (let i=0;i<10;i++) {
      const x=7+i*7; stroke(g,[x,175.5+i*2.01,x-.2,211+i*.97],'#644f38',i%3?1.3:2.6);
    }
    stroke(g,[6,194,71.9,208.5],'#695741',1.8);
    cut(g,'M-5 218.1L77.7 226.5L86.2 237.5L-6 237.8Z','#8d503b',ink,1.7);
    cut(g,'M0 239.5L69.2 239L67.1 295.9L0 325.9Z','#304c3e');
    for (let i=0;i<8;i++) stroke(g,[i*9+2,241,i*8.8+2,324-i*3.8],'#49614a',1.1);
    cut(g,'M-2 249L79 245.9M9.4 313.4L68 288.7M72 239L70.5 292',null,'#988158',1.3);
    cut(g,'M-4 341.3L90.8 293.3L83.2 288.2L-5 328.9Z',ink);
    cut(g,'M260.3 183.4L320 158.4V303.3L257 279.4Z','#826946',ink,1.8);
    cut(g,'M249.2 188.9L254 177.1L318 149L324 154.5L324 165.7Z','#284c40',ink,1.8);
    stroke(g,[251,187.2,321,161],'#ba915e',1.15);
    // 街口灯绳的弧度映在湿石板上，远处的亮色都向十七号摊收拢。
    cut(g,'M-4 95.7C75.7 148.5 190.8 137.6 326 100',null,ink,2.2);
    cut(g,'M69 122.7Q110.3 134.2 148.8 131.8M250.4 116.6L286 108.6',null,'#b29763',.8);
    stroke(g,[39.7,116.6,39.2,133.1],ink,1.6); lantern(g,39.2,149.4,1.03);
    stroke(g,[120.4,131,120.1,143.1],ink,1); lantern(g,120,151,.55,false);
    stroke(g,[248.2,119.8,248,132],ink,1.2); lantern(g,248,140.4,.60);
    cut(g,'M118 346L155.6 321.7L278.7 319.3L306.5 333.8L197 353.2Z','#3a5546');
    // 手推摊的两根榫柱、暖色背板和小碟架。
    cut(g,'M155 239L279.5 226L280.7 321.9L155.6 327.4Z','#b68751',ink,1.8);
    cut(g,'M159.6 242.5L274.7 232L274.1 272.7L159.2 281.1Z','#e4b977');
    cut(g,'M160 266.3L274.6 258.2L274.5 265.6L159.9 274Z','#6e6648',ink,1);
    for (let i=0;i<6;i++) {
      const sx=169+i*14.2;
      cut(g,`M${sx} ${263.6-i*.9}q3 3.5 8 0l-1.6 3.4q-3.4 1.2-5.3.3z`,i%2?'#e6d2a5':'#749283');
    }
    at(g,148.4,239.6,1.24,-.099,c=>awning(c,0,0,1,0,true));
    stroke(g,[156.4,250.3,156.1,325.2],ink,3.8); stroke(g,[278.1,236.1,278.5,319.7],ink,3.8);
    cut(g,'M145.2 294L279.9 283.1L288.3 287.9L152.3 301.6Z','#edbf79',ink,1.8);
    cut(g,'M152.8 301L286.8 287.8L285.7 325.8L154.1 341.3Z','#ab573e',ink,2);
    cut(g,'M160.2 306.2L279.1 295.3L278.7 319.7L161 333.7Z',null,'#d89660',1.25);
    stroke(g,[160.4,340.6,160.5,348],ink,3); stroke(g,[277.8,326.4,277.8,332.6],ink,3);
    at(g,224.9,314.5,1,-.10,c=>{ leafSprig(c,1,1,.58,.52); flower(c,-3,0,.55); });
    jar(g,265.6,284.5,.62,'#527468'); steamer(g,202.6,292.8,.69);
    cut(g,'M114.8 346.6L101.9 359.6M95 365.2L86.8 375M48 390.6L36.3 400.3M250.9 360.1L269.7 364.1M133.4 376.6L162.9 376.3M136.3 393.5L173.6 391.8M204.5 400.1L249.5 400.3',null,'#395b4a',1.45);
    cut(g,'M171.2 344.2Q203 338.1 238.2 338.9L245.3 342.3L190.1 347ZM190.9 355.8L241.4 352.5L251.9 354.8L204.2 359.1Z','#c19a61');
    cut(g,'M206.2 363.7L248.7 359.8M197 369.1L215 367.9',null,'#ddad6f',1.3);
    spirit(g,112.2,337,.60); spirit(g,78.8,361,.83);
    cut(g,'M0 409L84 379.4L101 379.4L33.3 418.8L22 425H0ZM224.1 424L293.9 384.2L320 378.9V425Z','#315642');
  }
  function counterScene(g,duo) {
    g.fillStyle=ink; g.fillRect(0,0,320,425);
    cut(g,'M0 98Q128 123 201.8 98Q271.2 78 320 77V344H0Z','#355d50');
    cut(g,'M0 212.8L89.1 168.5L114.2 329.1L0 359.6Z','#2b5144');
    cut(g,'M238.8 179.2L320 128.1V343L216.5 353.3Z','#486c55');
    const mx=duo?107:159, my=duo?254:250, rr=duo?86:106;
    oval(g,mx+2.3,my+1.4,rr+1,rr*.93,'#bd7950'); oval(g,mx,my,rr,rr*.93,duo?'#ebbb78':'#efc788');
    const ticks=[[-.89,-.34],[-.76,-.61],[-.51,-.78],[-.22,-.91],[.28,-.89],[.6,-.72],[.84,-.42],[.94,-.20]];
    for (const [dx,dy] of ticks) stroke(g,[mx+dx*rr*.91,my+dy*rr*.91,mx+dx*rr*.98,my+dy*rr*.98],'#cc995f',1.45);
    cloud(g,mx+rr*.64,my-rr*.46,.82,'#dfa969');
    cut(g,'M0 84Q135.9 126.1 321 89',null,deep,2.4);
    cut(g,'M74.6 102.7Q109 108.8 135.6 108.7M251 101.1L293.4 94.7',null,'#ad976b',1);
    stroke(g,[38,94.4,38,123.7],ink,1.8); lantern(g,38.1,138.3,.99,duo);
    stroke(g,[276,97.4,276,110.2],ink,1.45); lantern(g,276.2,120,.67,!duo);
    patchDots(g,12,259.8,9,4,'#4c7059',3.5); patchDots(g,269,170,12,4,'#627d60');
    for (let i=0;i<4;i++) {
      const xx=281+i*8;
      stroke(g,[xx,199.2-i*.65,xx,241.5-i*.5],'#264c3f',2);
    }
    cut(g,'M278 203.8L319.8 199.9M278 228.5L319.9 224.2',null,'#294c40',1.65);
    if (duo) {
      portrait(g,86,348.5,151,.78,'happy');
      // 灶口右侧是帮手递来的竹签。翻卷的布袖和半握的手负起第二个人物的动作。
      cut(g,'M320.8 219.5L281.5 234.7L268.9 256.7L285 274.2L321 265Z','#bd503b',ink,2.35);
      cut(g,'M314.5 224.2L283.9 238.2L280.6 244.3L302.2 236.4ZM290.7 257.1L320 243.2L320 250.5L287.1 265.3Z','#e77b51');
      for (let i=0;i<4;i++) stroke(g,[285.3+i*7.4,235.7-i*2.6,298.4+i*7.5,264.9-i*2.7],'#eab677',.85);
      cut(g,'M278.1 234.7L289.7 265.6L279.1 275.4L264.3 244.1Z',paper,ink,1.8);
      cut(g,'M278.6 240.7L286.3 263.6M271.3 247.5L279.3 267.8',null,'#bb9d6d',1.2);
      bamboo(g,277.8,259.8,152.9,285.5);
      cut(g,'M268.4 243.3Q263.5 244.6 257.4 244.3L246.6 240.5Q243.5 239.9 240.4 242.9L229.6 251.6Q227.1 254.2 229.8 256.1Q231.9 257.7 235.7 255.1L242.7 251.1L237.5 256.2Q233.7 259.7 236.1 261.9Q237.8 263.3 240.5 262Q240.4 265.7 244.6 265.3L247.9 263.8Q248.2 267 251.7 266.8L261.4 261.1L274.9 259.2Z','#ecc399',ink,1.8);
      cut(g,'M240.5 262L248 255.4M247.8 263.6L253.3 257.9M250.4 248.4Q244.6 249 241.1 253.5',null,'#bd866b',1.05);
      cut(g,'M252.2 245.7Q258.7 248 265 246.4',null,'#ffe0b2',1.35);
      morsel(g,'岩',188.4,278.2,31,-.05); morsel(g,'火',164.2,283.4,30,.37);
    } else {
      portrait(g,159,354.6,214,.72,'talk');
    }
    cut(g,'M0 350.2Q183 350.4 320 336.7V426H0Z','#ad7651',ink,2);
    cut(g,'M0 351.7Q165.9 351.7 318.7 338.9M14.3 367.7Q52 363.9 80.8 366.2M147.5 360.6Q171.7 358.4 187.6 358.5M259 364.8L306.5 359.5',null,'#e2aa70',1.25);
    cut(g,'M0 386.7Q141.3 389.3 320 372.8V426H0Z','#8b523a',ink,2);
    cut(g,'M0 389Q140 391.1 320 375.2',null,'#e1aa6c',1.35);
    cut(g,'M179.4 384.6L291.4 376.9L286.8 407.7Q282.4 410.8 276.3 407.9Q269.8 413.3 261.5 410.3Q254.2 415 245.4 411.6Q238.7 417.6 229.2 413.3Q223 418.7 214.2 415.5Q206.4 420.1 197.4 417.9L187.2 419.6Z','#416f59',ink,1.55);
    for (let i=0;i<7;i++) {
      const xx=188+i*14, yy=400-i*.95;
      stroke(g,[xx,yy,xx+3.8,yy-4.2,xx+7.9,yy,xx+4,yy+4.1,xx,yy],'#d4bd88',1.2);
    }
    if (duo) {
      enamelPlate(g,183.6,350.1,.50,-.09); spirit(g,189.5,336.3,.96);
      jar(g,304.8,344,.80,'#6f8769');
    } else {
      steamer(g,282.5,350.2,.90); jar(g,23.7,357.8,.91,'#557f72');
      enamelPlate(g,171,368.6,.35,-.10);
      leafSprig(g,171,366,.64,.4); flower(g,165.4,366.1,.4);
    }
  }
  let introSheet, introKey, portraitVersion;
  function intro(g,art,t) {
    const key=art==='princess' ? art : (art==='duo' || art==='gun' ? 'duo' : 'street');
    const version=key==='street' ? null : princessPrint;
    if (!introSheet || introKey!==key || portraitVersion!==version) {
      introKey=key; portraitVersion=version;
      introSheet=surface(320,425,c=>{
        if (key==='street') streetScene(c); else counterScene(c,key==='duo');
        wear(c,320,425,key==='street'?1701:key==='princess'?1702:1703);
      });
    }
    g.save(); g.imageSmoothingEnabled=true;
    g.fillStyle=ink; g.fillRect(0,425,320,215); g.drawImage(introSheet,0,0,320,425);
    const wave=Math.sin((t || 0)*1.15);
    if (key==='street') steam(g,201+wave,264.4,.64,-.1,'#e0cc9d');
    else if (key==='princess') steam(g,282.4+wave,308.2,.72,.12,'#b7c2a1');
    else steam(g,159.3+wave,267.3,.57,-.22,'#e1d7b5');
    g.restore();
  }
  return {bead,cover,stage,background,intro};
})();

/* 标题与战斗传入目标矩形。t 以秒计，仅驱动热气的微动。 */
function drawCoverArt(g,x,y,w,h,t) { MARKET_PRINT.cover(g,x,y,w,h,t); }
function drawMarketStage(g,x,y,w,h,t) { MARKET_PRINT.stage(g,x,y,w,h,t); }
function drawIntroArt(g,art,t) { MARKET_PRINT.intro(g,art,t); }
function buildBackground() { return MARKET_PRINT.background(); }

const BEAD_PX=80;
const beadCache=Object.create(null);
function makeBeadSprite(token) { return MARKET_PRINT.bead(token); }
function beadSprite(token) { return beadCache[token] || (beadCache[token]=makeBeadSprite(token)); }
function drawBead(g,token,x,y,size,glowT) {
  if (!(size>0)) return;
  g.save(); g.imageSmoothingEnabled=true;
  g.drawImage(beadSprite(token),x,y,size,size);
  g.restore();
}
