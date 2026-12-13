/* 老街十七号摊。坐标按 320 × 640 的纸面计算，按钮和输入共用这些矩形。 */
const BTNS = {
  titleGo:    {x:18,y:402,w:284,h:53},
  titleLevels:{x:18,y:473,w:88,h:39}, titleStove:{x:116,y:473,w:88,h:39}, titleBag:{x:214,y:473,w:88,h:39},
  titleIntro: {x:18,y:586,w:66,h:34}, titleMusic:{x:91,y:586,w:66,h:34},
  titleSfx:   {x:164,y:586,w:66,h:34}, titleReset:{x:237,y:586,w:65,h:34},
  sound:{x:272,y:2,w:44,h:30}, pause:{x:225,y:2,w:43,h:30},
  fire:{x:14,y:457,w:292,h:46}, hint:{x:14,y:511,w:142,h:31}, reset:{x:164,y:511,w:142,h:31},
  bell:{x:245,y:432,w:61,h:22}, teachSkip:{x:252,y:553,w:52,h:27},
  pResume:{x:42,y:214,w:236,h:45}, pBook:{x:42,y:275,w:236,h:37},
  pMusic:{x:42,y:326,w:113,h:35}, pSfx:{x:165,y:326,w:113,h:35},
  pRetry:{x:42,y:374,w:113,h:35}, pLevels:{x:165,y:374,w:113,h:35}, pTeach:{x:42,y:425,w:236,h:39},
  winNext:{x:42,y:450,w:236,h:44}, winLevels:{x:42,y:508,w:113,h:35}, winRetry:{x:165,y:508,w:113,h:35},
  loseRetry:{x:42,y:416,w:236,h:44}, loseBook:{x:42,y:475,w:113,h:36}, loseLevels:{x:165,y:475,w:113,h:36},
  introSkip:{x:246,y:15,w:58,h:32}, endingBack:{x:29,y:561,w:262,h:46},
  chapterGo:{x:18,y:496,w:284,h:46}, chapterBack:{x:18,y:564,w:136,h:39}, chapterBag:{x:166,y:564,w:136,h:39},
  lvBack:{x:18,y:573,w:136,h:42}, lvStove:{x:166,y:573,w:136,h:42},
  stBack:{x:18,y:573,w:136,h:42}, stBag:{x:166,y:573,w:136,h:42},
  bagClose:{x:246,y:15,w:58,h:32}, bagOk:{x:18,y:573,w:284,h:42}, bookClose:{x:18,y:573,w:284,h:42}
};
function lvTabRect(i){ return {x:18+i*72,y:99,w:68,h:34}; }
function lvRowRect(i){ return {x:18,y:283+i*76,w:284,h:71}; }
function stoveCardRect(i){ return {x:18,y:187+i*154,w:284,h:146}; }
function stoveBuyRect(i){ const r=stoveCardRect(i); return {x:166,y:r.y+89,w:136,h:35}; }
function bagRowRect(i){ return {x:18,y:107+i*55,w:284,h:52}; }
function bookTabRect(i){ return {x:18+i*96,y:99,w:92,h:35}; }

const PRESS = {
  ink:'#143832', paper:'#fff0d1', red:'#df5139', gold:'#f8bd5a',
  darkRed:'#943c2a', green:'#34654e', pale:'#f2deb1', rule:'#ada987', muted:'#506653',
  dark:'#102c27', light:'#dce5c8', sage:'#c6d6ac', faded:'#98a48d'
};
const PRESS_HEAD = '"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif';
const PRESS_NUM = '"Barlow Condensed","Archivo Narrow","Bahnschrift","Arial Narrow",Arial,sans-serif';
const PRESS_CHAPTER = ['一','二','三','四'];
const pressLineCache = new Map();
let pressGrain = null;

function inkText(g,text,x,cy,size,color=PRESS.ink,align='left',weight=500,maxWidth=0,family=FONT_UI){
  const s=String(text==null?'':text);
  g.font=weight+' '+size+'px '+family;
  g.fillStyle=color; g.textAlign=align; g.textBaseline='middle';
  if (maxWidth>0) g.fillText(s,x,cy,maxWidth); else g.fillText(s,x,cy);
}
function displayText(g,s,x,cy,size,color=PRESS.ink,align='left',width=280){
  inkText(g,s,x,cy,size,color,align,900,width,PRESS_HEAD);
}
function pressLines(g,text,width){
  const key=g.font+'|'+width+'|'+text;
  if (pressLineCache.has(key)) return pressLineCache.get(key);
  const result=[];
  for (const para of String(text||'').split('\n')){
    let line='';
    for (const c of para){
      if (line && g.measureText(line+c).width>width){
        if (/^[，。！？：；、）》」』…]$/.test(c) && line.length>1){
          result.push(line.slice(0,-1)); line=line.slice(-1)+c;
        } else { result.push(line); line=c.trimStart(); }
      } else line+=c;
    }
    result.push(line);
  }
  pressLineCache.set(key,result);
  return result;
}
// x / y 是排版区域的左上角。先排完整原句，打字机出现时行尾不会来回跳动。
function paragraph(g,text,x,y,width,height,size=14,color=PRESS.ink,weight=500,align='left',shown=Infinity){
  let fs=size, leading, lines;
  do {
    g.font=weight+' '+fs+'px '+FONT_UI;
    lines=pressLines(g,text,width); leading=Math.round(fs*1.42);
    if (lines.length*leading<=height || fs<=10) break;
    fs=Math.max(10,fs-0.5);
  } while (true);
  leading=Math.min(leading,height/Math.max(1,lines.length));
  const tx=align==='center'?x+width/2:(align==='right'?x+width:x);
  for (let i=0;i<lines.length && shown>0;i++){
    const visible=lines[i].slice(0,shown);
    inkText(g,visible,tx,y+leading*(i+0.5),fs,color,align,weight,width);
    shown-=lines[i].length;
  }
  return lines.length*leading;
}
function pressRect(g,x,y,w,h,color){ g.fillStyle=color; g.fillRect(x,y,w,h); }
function inkLine(g,coords,color,width=1){
  g.beginPath(); g.moveTo(coords[0],coords[1]);
  for(let i=2;i<coords.length;i+=2) g.lineTo(coords[i],coords[i+1]);
  g.strokeStyle=color; g.lineWidth=width; g.stroke();
}
function inkShape(g,coords,fill,stroke,width=1.5){
  g.beginPath(); g.moveTo(coords[0],coords[1]);
  for(let i=2;i<coords.length;i+=2) g.lineTo(coords[i],coords[i+1]);
  g.closePath(); if(fill){g.fillStyle=fill; g.fill();} if(stroke){g.strokeStyle=stroke; g.lineWidth=width; g.stroke();}
}
function oval(g,x,y,rx,ry,color,angle=0,outline=null,width=1.5){
  g.beginPath(); g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
  if(color){g.fillStyle=color; g.fill();} if(outline){g.strokeStyle=outline; g.lineWidth=width; g.stroke();}
}
function cutPlate(g,x,y,w,h,fill,edge=null,cut=3){
  inkShape(g,[x+cut,y,x+w-cut,y,x+w,y+cut,x+w,y+h-cut,x+w-cut,y+h,x+cut,y+h,x,y+h-cut,x,y+cut],fill,edge,1.3);
}
function pressTexture(g,x,y,w,h){
  if(!pressGrain){
    const cv=document.createElement('canvas'); cv.width=72; cv.height=72;
    const a=cv.getContext('2d'); let seed=1709;
    const rnd=()=>{seed=(seed*1664525+1013904223)>>>0; return seed/4294967296;};
    for(let i=0;i<145;i++){
      a.fillStyle=i%4?'rgba(39,57,37,0.055)':'rgba(255,246,218,0.16)';
      a.fillRect(Math.floor(rnd()*72),Math.floor(rnd()*72),i%6===0?2:1,1);
    }
    pressGrain=g.createPattern(cv,'repeat');
  }
  if(pressGrain) pressRect(g,x,y,w,h,pressGrain);
}
function paperPage(g,color=PRESS.paper){ pressRect(g,0,0,W,H,color); pressTexture(g,0,0,W,H); }
function perforation(g,x,y,width,color=PRESS.rule){
  g.save(); g.setLineDash([3,4]); inkLine(g,[x,y,x+width,y],color,1); g.restore();
}
function stamp(g,s,x,y,w,h,fill=PRESS.red,fg=PRESS.paper,angle=0){
  g.save(); g.translate(x+w/2,y+h/2); g.rotate(angle);
  cutPlate(g,-w/2,-h/2,w,h,fill,null,2);
  g.strokeStyle=fg; g.lineWidth=.7; g.strokeRect(-w/2+2.5,-h/2+2.5,w-5,h-5);
  inkText(g,s,0,0,Math.min(15,h*.52),fg,'center',800,w-8); g.restore();
}
function tinyMark(g,x,y,color){
  g.save(); g.translate(x,y); inkLine(g,[-6,6,4,-6],color,1.6);
  for(let i=0;i<3;i++) inkShape(g,[-6+i*3,0-i*3,-3+i*3,-3-i*3,1+i*3,0-i*3,-2+i*3,3-i*3],color);
  g.restore();
}
function pageMast(g,right){
  tinyMark(g,22,21,PRESS.darkRed); inkText(g,'老街十七号摊',36,21,12,PRESS.muted,'left',700);
  if(right) inkText(g,right,302,21,12,PRESS.muted,'right',600,140);
  inkLine(g,[18,36,302,36],PRESS.ink,1);
}
function arrowAt(g,x,y,color,left=false){
  g.save(); g.translate(x,y); if(left)g.scale(-1,1);
  inkLine(g,[-7,0,6,0,1,-5],color,1.8); inkLine(g,[6,0,1,5],color,1.8); g.restore();
}
function drawBtn(g,r,label,style='paper',size=15){
  const primary=style==='primary', dark=style==='ink', quiet=style==='quiet', night=style==='night', off=style==='off', active=style==='active';
  const fill=primary?PRESS.red:dark||night?PRESS.ink:active?PRESS.gold:off?PRESS.pale:quiet?null:PRESS.paper;
  const edge=night?PRESS.faded:off?PRESS.rule:quiet?PRESS.rule:PRESS.ink;
  const fg=primary||dark||night?PRESS.paper:off?PRESS.muted:PRESS.ink;
  const cut=r.h>=37?4:2;
  if(primary) cutPlate(g,r.x+1,r.y+3,r.w-1,r.h-3,PRESS.ink,null,cut);
  cutPlate(g,r.x+.7,r.y+.7,r.w-1.4,r.h-(primary?3.3:1.4),fill,edge,cut);
  if(primary && r.w>=180){
    tinyMark(g,r.x+20,r.y+r.h/2,fg); arrowAt(g,r.x+r.w-20,r.y+r.h/2-1,fg);
  }
  inkText(g,label,r.x+r.w/2,r.y+r.h/2-(primary?1:0),size,fg,'center',primary?850:650,r.w-(primary&&r.w>=180?60:8));
}
function drawStar(g,x,y,r,filled,dark=false){
  const pts=[]; for(let i=0;i<10;i++){
    const a=-Math.PI/2+i*Math.PI/5, rr=i%2?r*.46:r; pts.push(x+Math.cos(a)*rr,y+Math.sin(a)*rr);
  }
  inkShape(g,pts,filled?PRESS.gold:null,dark?(filled?PRESS.gold:PRESS.faded):(filled?PRESS.darkRed:PRESS.rule),1.3);
}
function drawWordmark(g,x,y,w,h){
  // 摊招「串一味」。镂空的木刻字轮廓在离线首屏也能按同样字形套印。
  const letter=(fill)=>{
    const ring=(outer,inner)=>{
      g.beginPath();
      for(const points of [outer,inner]){
        g.moveTo(points[0],points[1]); for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]); g.closePath();
      }
      g.fillStyle=fill; g.fill('evenodd');
    };
    ring([7,14,68,11,65,36,7,41],[20,22,54,19,53,28,20,30]);
    ring([2,44,70,38,68,63,1,70],[15,51,56,47,55,55,15,59]);
    inkShape(g,[34,5,48,0,43,74,34,80,30,77],fill);
    inkShape(g,[79,42,90,35,146,24,163,25,158,33,142,37,89,48,77,47],fill);
    ring([170,20,195,17,192,54,168,60],[178,27,186,25,184,45,177,47]);
    inkShape(g,[199,17,240,12,248,14,241,21,198,27],fill);
    inkShape(g,[196,34,246,27,251,30,244,37,194,44],fill);
    inkShape(g,[218,5,231,0,226,69,215,78,214,72],fill);
    inkShape(g,[216,37,225,38,211,62,190,78,185,74,201,55],fill);
    inkShape(g,[225,36,231,35,241,49,255,55,252,67,239,64,229,49],fill);
  };
  g.save(); g.translate(x,y); g.scale(w/256,h/80);
  g.save(); g.translate(2,2.6); letter(PRESS.red); g.restore(); letter(PRESS.ink);
  inkLine(g,[18,17,30,16],PRESS.paper,.9); inkLine(g,[48,42,58,41],PRESS.paper,1);
  inkLine(g,[115,34,134,30],PRESS.paper,.85); inkLine(g,[221,10,220,18],PRESS.paper,1);
  inkLine(g,[237,53,244,57],PRESS.paper,1); g.restore();
}

/* 食摊版画。四章各有一款印记，也用于灶台器具。坐标范围 128 × 98。 */
function foodPrint(g,kind,x,y,scale=1){
  const P=PRESS;
  g.save(); g.translate(x,y); g.scale(scale,scale); g.lineJoin='round'; g.lineCap='round';
  const shape=(pts,fill,stroke=P.ink,width=2)=>inkShape(g,pts,fill,stroke,width);
  const line=(pts,c=P.ink,width=1.5)=>inkLine(g,pts,c,width);
  const steam=(sx,sy)=>{
    g.beginPath(); g.moveTo(sx,sy); g.bezierCurveTo(sx-9,sy-7,sx+7,sy-12,sx+2,sy-19); g.strokeStyle=P.paper; g.lineWidth=2.8; g.stroke();
  };
  if(kind==='broth' || kind==='basket'){
    const basket=kind==='basket';
    if(!basket){steam(48,26); steam(68,22); steam(83,28);}
    oval(g,65,85,46,5,'rgba(19,55,44,.27)');
    g.beginPath(); g.moveTo(10,50); g.bezierCurveTo(15,70,29,81,53,86); g.quadraticCurveTo(66,92,82,85);
    g.quadraticCurveTo(111,79,119,50); g.closePath(); g.fillStyle=basket?P.gold:P.paper; g.fill(); g.strokeStyle=P.ink; g.lineWidth=3; g.stroke();
    oval(g,65,50,54,16,basket?P.pale:P.red,0,P.ink,2.4);
    if(basket){
      for(const [cx,cy,s] of [[42,39,.94],[76,31,.89],[91,47,.87],[56,51,.93]]){
        g.save(); g.translate(cx,cy); g.scale(s,s); g.beginPath(); g.moveTo(-14,4);
        g.quadraticCurveTo(-16,-4,-6,-10); g.lineTo(0,-14); g.lineTo(5,-12); g.quadraticCurveTo(13,-9,16,1);
        g.quadraticCurveTo(18,10,3,11); g.quadraticCurveTo(-10,12,-14,4); g.fillStyle=P.paper; g.fill(); g.strokeStyle=P.ink; g.lineWidth=1.7; g.stroke();
        for(const xx of [-8,-2,5])line([0,-11,xx,-5,xx-1,-1],P.muted,1); g.restore();
      }
      for(let i=0;i<9;i++){const xx=25+i*10; line([xx,65,xx+5,72],P.darkRed,1.3);}
      line([25,73,43,80,63,83,88,80,105,72],P.ink,2.2);
    } else {
      for(const [cx,cy,r] of [[37,47,10],[58,45,11],[78,50,10]]){
        oval(g,cx,cy,r,r*.77,P.gold,-.25,P.ink,1.4); line([cx-5,cy-2,cx-2,cy-5,cx+2,cy-5],P.paper,1.8);
      }
      for(const [xx,yy] of [[27,52],[46,40],[67,51],[80,41],[92,47],[54,54]])shape([xx,yy,xx+6,yy-3,xx+8,yy-1,xx+1,yy+2],P.green,null);
      for(const dx of [0,6])line([78+dx,43,105+dx,9],P.ink,3.4);
      for(const dx of [0,6])line([79+dx,42,105+dx,9],P.gold,1.4);
      line([21,62,34,69,50,73,71,74,91,71,106,63],P.red,3.4);
      for(const xx of [32,52,76,94]) shape([xx,71,xx+3,72,xx+6,76,xx+3,75],P.ink,null);
    }
  } else if(kind==='grill' || kind==='stove'){
    oval(g,65,88,46,4,'rgba(19,55,44,.27)');
    shape([18,52,102,47,114,53,112,73,103,80,26,83,17,75],P.red);
    shape([17,52,30,43,111,41,104,53,23,58],P.ink);
    shape([25,80,32,80,30,91,24,91],P.ink,null); shape([97,77,104,76,105,86,99,86],P.ink,null);
    for(let i=0;i<6;i++) oval(g,32+i*12,69-i*.25,2.6,3.2,P.ink);
    line([25,60,99,55],P.paper,1.6);
    if(kind==='stove'){
      shape([34,48,32,37,43,25,45,35,55,27,61,5,74,24,76,35,89,19,92,34,86,46],P.red,P.ink);
      shape([48,47,52,37,60,33,65,19,69,37,80,30,74,46],P.gold,null);
    } else {
      for(const [ox,oy,tilt] of [[30,45,-.35],[60,43,-.13],[82,42,.19]]){
        g.save(); g.translate(ox,oy); g.rotate(tilt); line([0,12,0,-38],P.gold,3.1);
        for(const [yy,c] of [[-8,P.gold],[-18,P.red],[-29,P.gold]]){
          shape([-7,yy-3,-2,yy-6,7,yy-3,7,yy+2,1,yy+5,-7,yy+3],c,P.ink,1.3);
          line([-4,yy-1,1,yy-2],P.paper,1.2); line([2,yy+2,5,yy+1],P.darkRed,1);
        } g.restore();
      }
    }
  } else {
    // 一撮整齐削尖的竹签，棉线环在签身中央。
    g.save(); g.translate(61,55); g.rotate(-.30);
    for(let i=0;i<6;i++){
      g.save(); g.translate((i-2.5)*6,0); g.rotate((i-2.5)*.085);
      shape([-2,34,-2,-29,0,-42,2,-29,2,34],i%2?P.gold:P.paper,P.ink,1.25);
      line([-1,-16,1,-18],P.darkRed,1); g.restore();
    }
    shape([-17,2,17,0,17,9,-16,12],P.red,P.ink,1.4);
    line([-12,5,11,2],P.paper,1.1); shape([15,5,27,12,23,17,13,9],P.red,P.ink,1); g.restore();
  }
  g.restore();
}
const CHAPTER_PRINTS = ['broth','grill','basket','skewers'];

/* ============================ 摊前营业 ============================ */
const TEACH_NOTE = {x:13,y:550,w:294,h:84};
function slotRect(i){
  return {x:MAG_X0 + i*(MAG_SW+MAG_GAP), y:LAY.magY, w:MAG_SW, h:LAY.magH};
}
function clockMark(g,x,y,col){
  oval(g,x,y,6,6,null,0,col,1.5); inkLine(g,[x,y-3.9,x,y,x+2.8,y+1.4],col,1.5);
  inkLine(g,[x-2,y-8.4,x+2,y-8.4],col,1.3);
}
function drawHUD(g,step){
  const P=PRESS,L=curLevel(),sec=Math.max(0,Math.ceil(S.timeLeft));
  pressRect(g,0,0,W,LAY.hudH,P.ink); pressRect(g,0,LAY.hudH-1,W,1,P.gold);
  cutPlate(g,6,6,35,21,P.gold,null,2); inkText(g,L.id,23.5,16.5,13,P.ink,'center',800,31,PRESS_NUM);
  inkText(g,L.name,47,17,15,P.paper,'left',750,102);
  const tc=step?P.gold:sec<=10?'#ffb594':P.paper;
  clockMark(g,165,17,tc); inkText(g,step?'停表':sec+'秒',218,17,14,tc,'right',750,41);
  drawBtn(g,BTNS.pause,'暂停','night',11.5); drawBtn(g,BTNS.sound,AU.sfxOn?'声开':'声关','night',11.5);
}
function blobPath(g){
  g.beginPath(); g.moveTo(-45,11);
  g.bezierCurveTo(-44,-3,-39,-16,-31,-22); g.bezierCurveTo(-23,-31,-12,-34,-1,-32);
  g.quadraticCurveTo(10,-37,23,-29); g.quadraticCurveTo(37,-24,42,-7);
  g.bezierCurveTo(45,0,52,12,44,19); g.quadraticCurveTo(39,26,25,25);
  g.quadraticCurveTo(15,31,2,27); g.quadraticCurveTo(-13,32,-27,26);
  g.bezierCurveTo(-39,28,-49,23,-45,11); g.closePath();
}
function sprout(g,x,y,scale=1){
  const P=PRESS; g.save(); g.translate(x,y); g.scale(scale,scale);
  inkLine(g,[0,1,1,-7,9,-14],P.ink,2.5);
  g.beginPath(); g.moveTo(1,-6); g.quadraticCurveTo(-10,-4,-12,-16); g.quadraticCurveTo(-2,-16,1,-6);
  g.fillStyle=P.green; g.fill(); g.lineWidth=1.6; g.strokeStyle=P.ink; g.stroke();
  g.beginPath(); g.moveTo(2,-8); g.quadraticCurveTo(3,-18,18,-18); g.quadraticCurveTo(16,-8,2,-8);
  g.fillStyle=P.sage; g.fill(); g.stroke(); inkLine(g,[4,-9,13,-15],P.green,1); g.restore();
}
function shellCrest(g,broken){
  const P=PRESS;
  if(broken){
    inkShape(g,[-36,-14,-28,-28,-19,-31,-23,-23,-18,-19,-27,-17],P.gold,P.ink,1.7);
    inkShape(g,[15,-22,18,-29,29,-25,34,-16,24,-18],P.gold,P.ink,1.7); return;
  }
  g.beginPath(); g.moveTo(-38,-12); g.quadraticCurveTo(-42,-28,-25,-31); g.quadraticCurveTo(-23,-42,-11,-41);
  g.quadraticCurveTo(-2,-51,8,-42); g.quadraticCurveTo(23,-46,26,-34); g.quadraticCurveTo(41,-34,40,-19);
  g.quadraticCurveTo(22,-15,5,-14); g.quadraticCurveTo(-13,-12,-38,-12); g.closePath();
  g.fillStyle=P.gold;g.fill();g.strokeStyle=P.ink;g.lineWidth=2.5;g.stroke();
  for(const [x,y] of [[-28,-29],[-17,-38],[-2,-44],[15,-39],[28,-31]]){
    inkLine(g,[x,y,(x+3)*.55,-25,2+x*.13,-15],P.darkRed,1.4);
  }
  inkLine(g,[-31,-15,-11,-18,12,-18,35,-21],P.paper,1.6);
}
function drawTarget(g,t){
  const P=PRESS,f=S.fight, mob=f.mob, full=Math.max(0,1-f.hp/Math.max(1,f.hp0));
  const colors={plain:'#a8d699',shell:'#daba85',glutton:'#f4ac84',twin:'#a9d5d3',picky:'#d0b8d5',boss:'#d7a765'};
  let body=colors[mob]||colors.plain;
  if(f.aura){const info=tokenInfo(f.aura.e);body=mix(body,info.c,.23);}
  const size=(mob==='boss'?1.13:mob==='glutton'?1.04:1)*(1+full*.085);
  const eat=S.flash>0 || S.shake>0, breath=Math.sin(t*2.8)*.023;
  const hit=Math.min(1,Math.max(0,S.shake/.24));
  const x=LAY.targetX+Math.sin(t*86)*hit*2.5, y=LAY.targetY+1;
  oval(g,LAY.targetX,y+31*size,40*size,6,'rgba(17,45,38,.44)');
  g.save(); g.translate(x,y); g.scale(size*(1+breath+hit*.045),size*(1-breath-hit*.05));
  if(f.aura){
    const ac=tokenInfo(f.aura.e).c;
    for(const [xx,yy,dx,dy] of [[-48,-13,-4,-2],[45,-17,4,-3],[-41,19,-4,2],[47,10,5,1]])
      inkLine(g,[xx,yy,xx+dx,yy+dy],ac,2.4);
  }
  blobPath(g);g.fillStyle=body;g.fill();g.strokeStyle=P.ink;g.lineWidth=3.1;g.stroke();
  g.save(); blobPath(g); g.clip();
  if(mob==='twin'){
    inkShape(g,[-2,-40,55,-40,55,35,4,35,-5,19,3,7,-3,-3,4,-14],f.twinState==='冻'?'#7bb4bc':'#78ada3');
    inkLine(g,[-2,-39,4,-14,-3,-3,3,7,-5,19,4,31],P.paper,1.5);
  }
  g.beginPath();g.moveTo(-49,16);g.bezierCurveTo(-25,29,7,27,23,18);g.quadraticCurveTo(39,10,40,-10);
  g.lineTo(52,-5);g.lineTo(54,36);g.lineTo(-51,38);g.closePath();g.fillStyle='rgba(20,56,50,.18)';g.fill();
  for(let i=0;i<6;i++)inkLine(g,[26+i*3,23-i*1.1,32+i*3,16-i*1.1],P.muted,1);
  g.restore();
  g.beginPath();g.moveTo(-33,-11);g.quadraticCurveTo(-29,-21,-18,-24);g.strokeStyle=P.paper;g.lineWidth=4;g.lineCap='round';g.stroke();
  inkLine(g,[-14,-26,-10,-27],P.paper,2.4);g.lineCap='butt';
  if(mob==='plain')sprout(g,1,-30,.9);
  if(mob==='shell'||mob==='boss')shellCrest(g,f.sh<=0);
  if(mob==='glutton'){
    inkShape(g,[-34,14,-15,20,8,22,34,15,36,18,16,26,-9,28,-29,23],P.red,P.ink,1.3);
    inkShape(g,[29,18,45,19,42,26,32,22,36,32,27,26],P.red,P.ink,1.3);
    inkLine(g,[-22,21,1,25,12,24],P.gold,1.2);
  }
  if(mob==='twin'){
    if(f.twinState==='冻'){
      for(const [xx,yy,dx] of [[-14,-30,-5],[0,-33,2],[14,-30,6]])
        inkShape(g,[xx-4,yy+2,xx+dx,yy-13,xx+6,yy+2],P.paper,P.ink,1.5);
    }else{sprout(g,4,-31,.72);}
  }
  if(mob==='picky'){
    for(const xx of [-15,10])oval(g,xx,-3,10,8,null,0,P.ink,2);
    inkLine(g,[-5,-4,0,-6,1,-3],P.ink,1.8); inkLine(g,[-25,-5,-34,-10],P.ink,1.4);
  }
  if(mob==='boss'){
    inkShape(g,[-25,-12,-8,-10,-8,-5,-23,-8],P.ink); inkShape(g,[7,-10,24,-14,23,-9,8,-5],P.ink);
    inkShape(g,[-29,19,-4,24,21,21,32,17,23,27,-4,30,-25,25],P.red,P.ink,1.2);
    oval(g,1,25,4.5,4,P.gold,0,P.ink,1);
  }
  const blink=Math.sin(t*1.63)>.982 || (full>.78&&!eat);
  for(const xx of [-15,11]){
    if(blink){g.beginPath();g.moveTo(xx-4,-2);g.quadraticCurveTo(xx,-7,xx+4,-2);g.strokeStyle=P.ink;g.lineWidth=2.6;g.stroke();}
    else{oval(g,xx,-3,3.2,mob==='boss'?4:4.7,P.ink);oval(g,xx-.7,-4.7,.8,1,P.paper);}
  }
  for(const xx of [-27,23]){
    oval(g,xx,5,6.3,2.6,'rgba(192,65,45,.43)',-.08);inkLine(g,[xx-2,6,xx,3],P.darkRed,.8);
  }
  if(eat){oval(g,-1,10,6,6.5,P.ink);oval(g,-1,13,3.7,2,P.red);}
  else{g.beginPath();g.moveTo(-6,8);g.quadraticCurveTo(-1,full>.38?15:11,5,7);g.strokeStyle=P.ink;g.lineWidth=2.1;g.stroke();}
  g.restore();
  if(f.quick)drawBead(g,'激',x+37*size,y-43*size,19,t);
}
function drawFoodMeter(g){
  const P=PRESS,f=S.fight,M=MOBS[f.mob]||MOBS.plain;
  const n=Math.max(0,Math.min(f.hp0,Math.round(f.hp0-f.hp))), ratio=n/Math.max(1,f.hp0);
  cutPlate(g,10,230,300,68,P.paper,P.ink,4);pressTexture(g,14,232,292,63);
  displayText(g,M.n,21,245,18,P.ink,'left',128);
  inkText(g,'饱腹  '+n+' / '+f.hp0,298,245,13,P.ink,'right',750,145);
  const x=21,y=258,w=278;pressRect(g,x,y,w,9,P.ink);pressRect(g,x+1.5,y+1.5,w-3,6,P.pale);
  if(n>0){const fw=(w-3)*ratio;pressRect(g,x+1.5,y+1.5,fw,6,P.red);if(fw>3)pressRect(g,x+fw-1,y+1.5,2,6,P.gold);}
  for(let i=1;i<6;i++)pressRect(g,x+i*w/6,y+1,1,7,'rgba(20,56,50,.29)');
  let state=n===0?'等着第一口':ratio>.8?'再来几口就饱了':ratio>.42?'吃得正香':'尝出味道了';
  if(f.mob==='picky')state='只认蒸发、融化';
  if(f.mob==='glutton')state='边吃边消化';
  if(f.mob==='boss' && !f.sh)state=ratio>=.5?'开始回胃':'硬壳已开';
  if(f.shMax>0){
    inkText(g,f.sh>0?'壳余 '+Math.ceil(f.sh)+' / '+f.shMax:'硬壳已破',21,282,11.5,P.darkRed,'left',750,130);
    if(f.sh>0){pressRect(g,109,280,35,4,P.pale);pressRect(g,109,280,35*f.sh/f.shMax,4,P.darkRed);}
    inkText(g,f.sh>0?'重手破壳':state,298,282,11.5,P.muted,'right',600,134);
  }else if(f.mob==='twin'){
    const icy=f.twinState==='冻';
    inkText(g,icy?'冻面 · 宜岩':'水面 · 宜火',21,282,12,P.darkRed,'left',750);
    inkText(g,Math.max(0,TWIN_CYCLE-(f.twinT||0)).toFixed(1)+' 秒后翻面 → 宜'+(icy?'火':'岩'),298,282,11.5,P.muted,'right',650,168);
  }else{
    inkText(g,M.tag,21,282,11.5,P.muted,'left',650,129);
    inkText(g,state,298,282,11.5,P.muted,'right',650,140);
  }
}
function drawTasteBar(g){
  const P=PRESS,f=S.fight,y=LAY.panelY,ax=17;
  if(f.aura)drawBead(g,f.aura.e,ax,y+7,28,S.t);
  else{
    oval(g,31,y+27,13,4,null,0,P.light,1.5);inkLine(g,[20,y+26,24,y+31,37,y+31,42,y+26],P.light,1.3);
    inkLine(g,[28,y+16,34,y+16],P.light,1.4);
  }
  inkText(g,'场上挂味',52,y+9,10.5,P.light,'left',600);
  const taste=f.aura?tokenInfo(f.aura.e).n+' · '+Number(f.aura.u.toFixed(2))+' 份':'尚未挂味';
  inkText(g,taste,52,y+28,14,P.paper,'left',750,118);
  inkLine(g,[178,y+6,178,y+35],P.muted,1);
  if(f.quick){drawBead(g,'激',186,y+8,24,S.t);inkText(g,'激底已开',218,y+20,13,P.gold,'left',750,85);}
  else{
    inkText(g,'上串顺序',193,y+9,10.5,P.light,'left',600);
    arrowAt(g,199,y+29,P.gold,true);inkText(g,'右端先吃',214,y+28,13,P.paper,'left',750,90);
  }
}
function drawMag(g,step,slots){
  const P=PRESS, pair=step?.hl==='pair' ? step.slots : null;
  for(let i=0;i<MAG_MAX;i++){
    const r=slotRect(i),e=S.mag[i],selected=e && SEL===i;
    const partner=pair?.includes(i), waiting=partner && !selected;
    const fill=selected || S.drag?.to===i ? P.gold : partner ? '#ffe0a0' : e ? P.paper : '#23483e';
    cutPlate(g,r.x+.65,r.y+.65,r.w-1.3,r.h-1.3,fill,partner?P.gold:e?P.pale:P.muted,3);
    if(partner || selected){
      g.strokeStyle=selected?P.ink:P.darkRed;g.lineWidth=selected?2:1.6;
      g.strokeRect(r.x+3,r.y+3,r.w-6,r.h-6);
      if(waiting && (SEL<0 || pair.includes(SEL))){
        pressRect(g,r.x+4,r.y+3,r.w-8,2,Math.sin(S.t*5)>0?P.red:P.gold);
      }
    }
    const cx=r.x+r.w/2;
    inkText(g,String(MAG_MAX-i),r.x+7,r.y+10,12,e?P.ink:P.faded,'left',800,12,PRESS_NUM);
    if(e && slots.has(i)){
      cutPlate(g,r.x+27,r.y+3,15,13,P.ink,null,1.5);inkText(g,'挂',r.x+34.5,r.y+9.7,10,P.gold,'center',750);
    }
    if(e){
      const bob=S.reloadAnim>0?-2*(S.reloadAnim/.28):0;
      drawBead(g,e,cx-15,r.y+16+bob,30,S.t);
      inkText(g,ELEM[e].n,cx,r.y+54,12,P.ink,'center',750,r.w-7);
    }else{inkText(g,'—',cx,r.y+34,14,P.faded,'center');}
    if(selected){inkShape(g,[cx-5,r.y+1,cx+5,r.y+1,cx,r.y+6],P.ink);}
  }
  if(pair){
    const a=slotRect(Math.min(...pair)), b=slotRect(Math.max(...pair));
    const x1=a.x+a.w/2, x2=b.x+b.w/2, y=a.y-6;
    inkLine(g,[x1,y+3,x1,y,x2,y,x2,y+3],P.gold,1.7);
    inkShape(g,[x1-3,y+1,x1+3,y+1,x1,y+5],P.gold);inkShape(g,[x2-3,y+1,x2+3,y+1,x2,y+5],P.gold);
  }
}
function drawEstimate(g){
  const P=PRESS,visible=S.scene==='battle' && S.phase==='aim' && !S.firing && S.winT===0 && S.fireIdx>=0;
  const est=visible?estVolley():null, cy=LAY.prevY+3;
  if(est){
    inkText(g,'预计饱腹 +'+est.dmg,15,cy,12.5,P.gold,'left',750,128);
    inkText(g,est.react+' 次反应',149,cy,12,P.light,'left',600,86);
  }else{inkText(g,S.firing?'正在上串':S.phase==='over'?'本桌结束':'正在补串',15,cy,12,P.gold,'left',700);}
  if(bagHas('bell'))drawBtn(g,BTNS.bell,S.bellUsed?'铃已用':'摇铃',S.bellUsed||!visible||currentTeach()?'off':'active',11);
}
function drawBattleActions(g,step){
  const P=PRESS, loading=S.lockT>0, act=canAct() && S.fireIdx>=0 && !loading && (!step||step.do==='fire');
  const label=loading?'装填 '+S.lockT.toFixed(1)+' 秒':S.firing?'上串中':'上串';
  drawBtn(g,BTNS.fire,label,act?'primary':'off',21);
  if(loading){const r=BTNS.fire;pressRect(g,r.x+5,r.y+r.h-5,(r.w-10)*Math.max(0,Math.min(1,1-S.lockT/RELOAD_T)),2.5,P.darkRed);}
  drawBtn(g,BTNS.hint,S.hintOn>0?'收起提示':'本桌提示',step?'off':'night',13);
  drawBtn(g,BTNS.reset,'重开本桌',step?'off':'night',13);
}
function focusCorners(g,r){
  const P=PRESS,x=r.x,y=r.y,w=r.w,h=r.h,d=Math.min(10,h/2),c=Math.sin(S.t*4)>.3?P.gold:P.paper;
  g.save();g.lineCap='square';
  for(const coords of [[x,y+d,x,y,x+d,y],[x+w-d,y,x+w,y,x+w,y+d],[x+w,y+h-d,x+w,y+h,x+w-d,y+h],[x+d,y+h,x,y+h,x,y+h-d]]){
    inkLine(g,coords,P.ink,4);inkLine(g,coords,c,2);
  }g.restore();
}
function drawFocus(g,step){
  if(!step || step.hl==='pair')return;
  let r;
  switch(step.hl){
    case 'fire':{const b=BTNS.fire;r={x:b.x-2,y:b.y-2,w:b.w+4,h:b.h+4};break;}
    case 'hp':r={x:12,y:233,w:296,h:38};break;
    case 'shell':r={x:12,y:270,w:296,h:23};break;
    case 'aura':r={x:11,y:LAY.panelY+1,w:161,h:41};break;
    case 'panel':r={x:9,y:LAY.panelY+1,w:302,h:41};break;
    case 'timer':r={x:150,y:3,w:73,h:27};break;
    case 'right':r=slotRect(5);break;
    case 'marks':case 'mag':r={x:12,y:LAY.magY-2,w:296,h:68};break;
    default:return;
  }
  focusCorners(g,r);
}
function drawCounterNote(g,step){
  const P=PRESS,L=curLevel(),hasHint=S.hintOn>0,guest=L.guest && S.guestT>0;
  const {x,y,w,h}=TEACH_NOTE;
  cutPlate(g,x,y,w,h,P.paper,P.ink,4);pressTexture(g,x+4,y+2,w-8,h-5);
  let heading,copy;
  if(step){heading='糍糍带摊  '+(S.teachIdx+1)+' / '+L.teach.length;copy=step.say;}
  else if(hasHint){heading='本桌提示';copy=L.hint||'先把一种味挂上，再用另一味做出反应。';}
  else if(guest){heading='客人点单';copy=Array.isArray(L.guest)?L.guest.join(' '):L.guest;}
  else if(S.lockT>0){heading='补串中';copy='装填时可以先排下一串。点两味或拖动换位，装好就能上串。';}
  else{heading='配串手记';copy='点两味或拖动换位。带「挂」的口位可以挂味，也能做出反应。';}
  pressRect(g,23,558,3,15,step?P.red:P.green);inkText(g,heading,33,566,12.5,P.darkRed,'left',750,153);
  if(step){
    if(step.do==='tap'){
      inkText(g,S.practice?'点此接单':'点此继续',240,566,12,P.ink,'right',750,75);
    }
    drawBtn(g,BTNS.teachSkip,'跳过',S.firing?'off':'quiet',12);
  }else if(guest && !hasHint)inkText(g,L.name,296,566,11,P.muted,'right',650,110);
  perforation(g,23,580,273);paragraph(g,copy,24,584,271,46,13,P.ink,600);
}
function drawMarketEffects(g){
  for(const p of S.fx){
    const k=Math.min(1,p.t/p.life);g.save();
    if(p.type==='shot'){
      const x=p.from.x+(p.to.x-p.from.x)*k, y=p.from.y+(p.to.y-p.from.y)*k-Math.sin(k*Math.PI)*26;
      g.globalAlpha=Math.min(1,(1-k)*3);inkLine(g,[x+3,y+6,x+6,y+16],PRESS.gold,2);drawBead(g,p.e,x-12,y-12,24,S.t);
    }else if(p.type==='spark'){
      g.globalAlpha=1-k;inkShape(g,[p.x-2,p.y,p.x,p.y-3,p.x+2,p.y,p.x,p.y+3],p.col);
    }else if(p.type==='ring'){
      g.globalAlpha=.7*(1-k);const r=23+k*32;
      for(let i=0;i<9;i++){const a=i*2*Math.PI/9;inkLine(g,[p.x+Math.cos(a)*r,p.y+Math.sin(a)*r,p.x+Math.cos(a)*(r+7),p.y+Math.sin(a)*(r+7)],PRESS.gold,2.8);}
    }else if(p.type==='gem'){
      g.globalAlpha=Math.min(1,(1-k)*3);const size=23+Math.sin(k*Math.PI)*5;drawBead(g,p.out,p.x+51,p.y-43-k*12,size,S.t);
    }
    g.restore();
  }
}
function drawGuestFeedback(g){
  const P=PRESS,active=S.floats.filter(f=>f.t<f.life),reaction=active.slice().reverse().find(f=>Object.values(TOKENS).some(token=>f.text.includes(token.n)));
  const note=reaction || active[active.length-1];
  if(!note && !(S.winT>0))return;
  const s=S.winT>0?'吃饱啦！':note.text.replace(/\s-\s*(\d+)$/,' +$1');
  const combo=active.slice().reverse().find(f=>f!==note && f.text.startsWith('连搭'));
  g.save();
  if(!(S.winT>0))g.globalAlpha=Math.min(1,(note.life-note.t)*5);
  g.font='750 16px '+FONT_UI;const w=Math.min(179,Math.max(73,g.measureText(s).width+26));
  const x=LAY.targetX-w/2,y=76-(note?Math.sin(Math.min(1,note.t*5)*Math.PI)*3:0);
  cutPlate(g,x+2,y+3,w,27,P.ink,null,4);cutPlate(g,x,y,w,27,reaction||S.winT>0?P.gold:P.paper,P.ink,4);
  inkText(g,s,LAY.targetX,y+13,15,P.ink,'center',800,w-11);
  if(combo)inkText(g,combo.text,LAY.targetX,y-10,12,P.paper,'center',750,138);
  g.restore();
}
function drawBattle(g){
  const step=currentTeach();paperPage(g,PRESS.ink);
  const top=LAY.stageTop,bot=LAY.stageBot;
  g.save();g.beginPath();g.rect(0,top,W,bot-top);g.clip();
  drawMarketStage(g,0,top,W,bot-top,S.t);
  drawPrincess(g,14,107,S.t,step?'talk':S.winT>0?'happy':'idle',2.43);
  drawTarget(g,S.t);g.restore();
  drawTasteBar(g);drawMag(g,step,attachSlots());drawEstimate(g);drawBattleActions(g,step);
  drawMarketEffects(g);drawFoodMeter(g);drawGuestFeedback(g);drawHUD(g,step);drawFocus(g,step);drawCounterNote(g,step);
  if (S.drag?.point){
    const x=Math.max(16, Math.min(W-16, S.drag.point.x));
    const y=Math.max(16, Math.min(H-16, S.drag.point.y));
    oval(g,x+2,y+3,18,18,'rgba(16,44,39,.45)');
    oval(g,x,y,17,17,PRESS.gold,0,PRESS.ink,1.4);
    drawBead(g,S.mag[S.drag.mi],x-16,y-16,32,S.t);
  }
}
/* ========================== 招贴、章页与摊具 ========================== */
function drawTitle(g){
  const P=PRESS;
  paperPage(g,P.ink);pressRect(g,7,5,306,628,P.paper);pressTexture(g,7,5,306,628);
  tinyMark(g,26,25,P.darkRed);inkText(g,'老街夜市',40,25,14,P.ink,'left',750);
  inkLine(g,[118,25,224,25],P.rule,1);stamp(g,'十七号摊',234,13,69,25,P.ink,P.paper,-.018);
  drawWordmark(g,25,49,268,81);
  pressRect(g,19,147,285,206,P.ink);drawCoverArt(g,18,144,284,206,S.t);
  g.strokeStyle=P.ink;g.lineWidth=1;g.strokeRect(18.5,144.5,283,205);
  const done=S.stars.filter(st=>st>0).length, next=LEVELS[nextPlayable()]||LEVELS[0];
  const all=done===LEVELS.length;
  inkText(g,all?'全桌已开':(done?'下一桌':'首桌'),18,377,12,P.darkRed,'left',750,64);
  displayText(g,all?'夜市返场':next.name,all?77:66,376,19,P.ink,'left',144);
  inkText(g,done+' / '+LEVELS.length+' 桌',302,377,13,P.muted,'right',650,90);
  drawBtn(g,BTNS.titleGo,done?'继续出摊':'开摊接客','primary',24);
  drawBtn(g,BTNS.titleLevels,'选桌','paper',16);drawBtn(g,BTNS.titleStove,'灶台','paper',16);drawBtn(g,BTNS.titleBag,'料盒','paper',16);
  const rent=Math.min(RENT,S.save.total||0);
  inkText(g,'摊位费进度',19,538,12,P.muted,'left',650);
  inkText(g,(rent>=RENT?'已结清  ':'')+rent+' / '+RENT+' 元',301,538,12.5,P.ink,'right',700,180);
  pressRect(g,19,552,282,4,P.pale);if(rent>0)pressRect(g,19,552,282*rent/Math.max(1,RENT),4,P.green);
  perforation(g,18,572,284);
  drawBtn(g,BTNS.titleIntro,'看故事','quiet',12);drawBtn(g,BTNS.titleMusic,AU.musicOn?'乐开':'乐关','quiet',12);
  drawBtn(g,BTNS.titleSfx,AU.sfxOn?'声开':'声关','quiet',12);drawBtn(g,BTNS.titleReset,S.confirmReset>0?'确认清档':'清档','quiet',12);
}
function drawIntro(g){
  const P=PRESS,sc=INTRO[S.introIdx]||INTRO[0],ln=sc.lines[S.introLine]||{t:''};
  drawIntroArt(g,sc.art,S.t);
  cutPlate(g,12,12,225,74,P.paper,P.ink,3);pressTexture(g,16,15,217,68);
  tinyMark(g,24,28,P.darkRed);inkText(g,'十七号摊 · 故事',36,28,12,P.muted,'left',700);
  const title=(sc.sub||'老街').split('·').pop().replace(/\s/g,'');
  displayText(g,title,22,59,28,P.ink,'left',208);drawBtn(g,BTNS.introSkip,'跳过','paper',13);
  pressRect(g,0,425,W,H-425,P.paper);pressTexture(g,0,425,W,H-425);
  inkLine(g,[0,425,320,425],P.ink,2);inkLine(g,[16,431,304,431],P.rule,1);
  inkText(g,ln.s||'老街记事',22,454,13.5,P.darkRed,'left',750,200);
  paragraph(g,ln.t,22,474,276,97,19,P.ink,600,'left',Math.floor(S.introCh));
  perforation(g,20,582,280);
  const last=S.introIdx===INTRO.length-1 && S.introLine===sc.lines.length-1;
  inkText(g,(S.introIdx+1)+' / '+INTRO.length+' 幕',21,606,12,P.muted,'left',650);
  const next=S.introCh<ln.t.length?'轻点读全':(last?'回到摊前':'轻点继续');
  inkText(g,next,277,606,14,P.ink,'right',750);arrowAt(g,293,606,P.darkRed);
  if(S.introFade<1){g.save();g.globalAlpha=1-S.introFade;pressRect(g,0,0,W,H,P.ink);g.restore();}
}
function woodcutField(g,x,y,w,h,chapter,large){
  const P=PRESS, backgrounds=[P.ink,'#803f32','#315946','#4d5141'];
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  pressRect(g,x,y,w,h,backgrounds[chapter%backgrounds.length]);pressTexture(g,x,y,w,h);
  const cx=large?x+w*.52:x+w*.76, cy=y+h*.5, r=large?55:36;
  oval(g,cx,cy,r,r,P.gold);
  for(let k=0;k<16;k++){
    const a=k*Math.PI/8, ca=Math.cos(a),sa=Math.sin(a);
    inkLine(g,[cx+ca*(r+5),cy+sa*(r+5),cx+ca*(r+(k%3===0?16:10)),cy+sa*(r+(k%3===0?16:10))],P.gold,1.1);
  }
  const scale=large?1.48:1.02;
  foodPrint(g,CHAPTER_PRINTS[chapter%CHAPTER_PRINTS.length],cx-64*scale,cy-45*scale,scale);
  if(large){
    for(const k of [0,1,2]){
      inkLine(g,[x+11,y+h-24+k*4,x+43-k*6,y+h-31+k*4],P.sage,.9);
      inkLine(g,[x+w-44+k*6,y+24-k*4,x+w-10,y+17-k*4],P.sage,.9);
    }
  }
  g.restore();
}
function drawChapter(g){
  const P=PRESS,L=curLevel(),ch=CHAPTERS[L.ch-1];
  paperPage(g);pageMast(g,'开桌');
  inkText(g,'第'+(PRESS_CHAPTER[L.ch-1]||ch.n)+'章',18,65,14,P.darkRed,'left',750);
  displayText(g,ch.name,16,112,52,P.ink,'left',153);inkText(g,ch.tag,302,113,12.5,P.muted,'right',650,139);
  woodcutField(g,18,155,284,151,L.ch-1,true);
  paragraph(g,ch.intro.join('\n'),19,326,282,52,14.5,P.ink,550);
  inkText(g,'本章桌次',19,392,11.5,P.muted,'left',650);
  LEVELS.filter(x=>x.ch===L.ch).forEach((x,k)=>{
    const idx=LEVELS.indexOf(x),on=unlocked(idx),st=S.stars[idx]||0,y=412+k*27;
    inkLine(g,[19,y+9,301,y+9],k===0?P.ink:P.rule,1);
    inkText(g,x.id,19,y,12.5,on?P.darkRed:P.muted,'left',750,40,PRESS_NUM);
    displayText(g,x.name,60,y+1,15,on?P.ink:P.muted,'left',108);
    inkText(g,on?(MOBS[x.mob]||MOBS.plain).tag:'上一桌通关后开',172,y,on?P.muted:P.faded,'left',550,86);
    if(on){for(let s=0;s<3;s++)drawStar(g,264+s*15,y+3,6,s<st);}
  });
  drawBtn(g,BTNS.chapterGo,'开桌接客','primary',20);
  drawBtn(g,BTNS.chapterBack,'返回选桌','paper',14);drawBtn(g,BTNS.chapterBag,'料盒 '+S.save.bag.length+' / '+BAG_MAX,'paper',14);
}
function smallLock(g,x,y,color){
  g.save();g.strokeStyle=color;g.lineWidth=1.5;g.beginPath();g.arc(x,y-2,3.4,Math.PI,0);g.stroke();
  cutPlate(g,x-5,y-2,10,8,color,null,1);pressRect(g,x-.6,y+.4,1.2,3,PRESS.paper);g.restore();
}
function drawLevels(g){
  const P=PRESS,ch=CHAPTERS[S.tab],list=LEVELS.filter(L=>L.ch===S.tab+1);
  paperPage(g);pageMast(g,'出摊簿');
  displayText(g,'夜市选桌',17,68,32);inkText(g,S.stars.filter(s=>s>0).length+' / '+LEVELS.length+' 桌已开',302,69,12,P.muted,'right',650,120);
  for(let i=0;i<CHAPTERS.length;i++)drawBtn(g,lvTabRect(i),CHAPTERS[i].name,i===S.tab?'ink':'quiet',14);
  woodcutField(g,18,149,284,117,S.tab,false);
  inkText(g,'第'+(PRESS_CHAPTER[S.tab]||ch.n)+'章',31,168,12,P.gold,'left',700,138);
  displayText(g,ch.name,29,203,37,P.paper,'left',125);inkText(g,ch.tag,31,241,11.5,P.light,'left',600,135);
  let earned=0;
  for(let i=0;i<list.length;i++){
    const L=list[i],idx=LEVELS.indexOf(L),on=unlocked(idx),st=S.stars[idx]||0,r=lvRowRect(i);earned+=st;
    const left=r.x+3,cy=r.y+r.h/2;
    if(on && st===0)pressRect(g,r.x,r.y,r.w,r.h,P.pale);
    inkLine(g,[r.x,r.y,r.x+r.w,r.y],on?P.ink:P.rule,1);
    cutPlate(g,left+6,cy-16,40,31,on?P.ink:P.pale,null,3);
    inkText(g,L.id,left+26,cy,16,on?P.paper:P.muted,'center',750,34,PRESS_NUM);
    displayText(g,L.name,r.x+62,r.y+24,20,on?P.ink:P.muted,'left',125);
    inkText(g,on?(MOBS[L.mob]||MOBS.plain).n:'上一桌通关解锁',r.x+62,r.y+48,12,P.muted,'left',550,132);
    if(on){for(let k=0;k<3;k++)drawStar(g,225+k*17,cy,7,k<st);arrowAt(g,287,cy,P.ink);}
    else{smallLock(g,282,cy,P.muted);}
    if(i===list.length-1)inkLine(g,[r.x,r.y+r.h,r.x+r.w,r.y+r.h],P.rule,1);
  }
  inkText(g,'本章星数',19,541,12,P.muted,'left',650);inkText(g,earned+' / '+(list.length*3),301,541,15,P.ink,'right',750,80);
  drawBtn(g,BTNS.lvBack,'返回摊前','paper',15);drawBtn(g,BTNS.lvStove,'去灶台','ink',15);
}
function drawStove(g){
  const P=PRESS;paperPage(g);pageMast(g,'摊主账');
  displayText(g,'灶台',17,68,34);inkText(g,'可用营业额 '+S.save.spice+' 元',302,69,13,P.darkRed,'right',700,174);
  const rent=Math.min(RENT,S.save.total||0);
  cutPlate(g,18,102,284,67,P.ink,null,3);
  inkText(g,'累计营收 · 摊位费目标',29,120,13,P.paper,'left',700);inkText(g,(rent>=RENT?'已结清  ':'')+rent+' / '+RENT+' 元',291,120,13,P.gold,'right',700,153);
  pressRect(g,29,141,262,7,'#58705a');if(rent>0)pressRect(g,29,141,262*rent/Math.max(1,RENT),7,P.gold);
  for(let i=0;i<UPGRADES.length;i++){
    const u=UPGRADES[i],r=stoveCardRect(i),lv=upLv(u.id),maxed=upMaxed(u.id),cost=upCost(u.id),can=!maxed && S.save.spice>=cost;
    inkLine(g,[r.x,r.y,r.x+r.w,r.y],P.ink,1);
    oval(g,60,r.y+48,34,34,P.pale);foodPrint(g,u.id==='heat'?'stove':'skewers',r.x-1,r.y+12,.70);
    displayText(g,u.n,r.x+91,r.y+28,24,P.ink,'left',116);inkText(g,lv+' / '+u.max+' 级',301,r.y+28,12,P.muted,'right',700,67);
    paragraph(g,u.d,r.x+92,r.y+46,191,36,13,P.muted,600);
    let current='当前 +'+Math.round((dmgMul()-1)*100)+'%';
    if(u.id!=='heat')current=lv>=2?'加挂第 6、4 口':lv===1?'加挂第 6 口':'用基础挂味签';
    for(let k=0;k<u.max;k++)pressRect(g,r.x+3+k*16,r.y+92,12,4,k<lv?P.darkRed:P.rule);
    inkText(g,current,r.x+3,r.y+113,12,P.ink,'left',700,132);
    drawBtn(g,stoveBuyRect(i),maxed?'已满级':cost+' 元升级',can?'active':'off',14);
  }
  perforation(g,18,500,284);
  const amounts=SPICE_OF.slice(1,4).join(' / ');
  paragraph(g,'首通按星级得 '+amounts+' 元，重做得 '+Math.round(REPLAY_RATE*100)+'%。',19,512,282,20,12,P.muted,550);
  drawBtn(g,BTNS.stBack,'返回','paper',15);drawBtn(g,BTNS.stBag,'打开料盒','ink',15);
}
function bagPictogram(g,id,x,y){
  const P=PRESS;g.save();g.translate(x,y);g.lineJoin='round';
  if(id==='glass'){
    cutPlate(g,-10,-13,20,3,P.ink,null,1);cutPlate(g,-10,11,20,3,P.ink,null,1);
    inkShape(g,[-7,-10,7,-10,5,-5,1,0,6,6,7,10,-7,10,-6,6,-1,0,-5,-5],P.paper,P.ink,1.4);
    inkShape(g,[-5,-7,5,-7,0,-1],P.gold);inkShape(g,[-5,9,0,4,5,9],P.red);
  }else if(id==='broth'){
    inkShape(g,[-13,-2,13,-2,10,7,4,11,-6,11,-11,6],P.red,P.ink,1.7);
    oval(g,0,-2,13,4,P.gold,0,P.ink,1.5);inkLine(g,[-5,-7,-6,-10,-3,-13],P.muted,1.4);inkLine(g,[3,-7,2,-10,5,-13],P.muted,1.4);
    inkLine(g,[-7,4,3,7],P.paper,1.4);
  }else{
    oval(g,0,8,3,4,P.red,0,P.ink,1.3);
    g.beginPath();g.moveTo(-11,7);g.quadraticCurveTo(-6,3,-6,-4);g.quadraticCurveTo(-5,-12,0,-11);
    g.quadraticCurveTo(7,-12,7,-4);g.quadraticCurveTo(7,2,12,6);g.closePath();g.fillStyle=P.gold;g.fill();g.strokeStyle=P.ink;g.lineWidth=1.7;g.stroke();
    oval(g,0,-12,2.2,2.2,null,0,P.darkRed,1.3);inkLine(g,[-7,6,8,5],P.darkRed,1.3);
  }
  g.restore();
}
function drawBag(g){
  const P=PRESS;paperPage(g);tinyMark(g,23,24,P.darkRed);inkText(g,'十七号摊 · 备料',36,24,12,P.muted,'left',700);drawBtn(g,BTNS.bagClose,'关闭','quiet',12);
  displayText(g,'随身料盒',17,60,32);inkText(g,'已带 '+S.save.bag.length+' / '+BAG_MAX+' 件',301,62,13,P.darkRed,'right',750,113);
  inkText(g,'点选带上，再点取下',19,88,12,P.muted);inkText(g,'共 '+S.starTotal+' 星',301,88,12,P.muted,'right',600);
  for(let i=0;i<ITEMS.length;i++){
    const it=ITEMS[i],r=bagRowRect(i),owned=bagHas(it.id),open=itemUnlocked(it);
    if(owned)pressRect(g,r.x,r.y,r.w,r.h,P.pale);
    inkLine(g,[r.x,r.y,r.x+r.w,r.y],i===0?P.ink:P.rule,1);
    g.save();if(!open)g.globalAlpha=.69;
    if(it.e)drawBead(g,it.e,r.x+4,r.y+9,33,S.t);else bagPictogram(g,it.id,r.x+21,r.y+26);
    g.restore();
    inkText(g,it.n,r.x+47,r.y+16,15,open?P.ink:P.muted,'left',750,142);
    inkText(g,it.d,r.x+47,r.y+37,11.7,P.muted,'left',500,230);
    if(!open){smallLock(g,240,r.y+14,P.muted);inkText(g,it.need+' 星解锁',298,r.y+15,11,P.muted,'right',650,49);}
    else if(owned){stamp(g,'已带',253,r.y+4,43,21,P.ink,P.gold,-.025);}
    else{inkText(g,'＋ 带上',296,r.y+15,12,P.darkRed,'right',700,69);}
  }
  drawBtn(g,BTNS.bagOk,'收起料盒','ink',16);
}
/* ========================== 收据、食谱与休摊 ========================== */
function receiptPaper(g,x,y,w,h){
  const P=PRESS;
  pressRect(g,0,0,W,H,'rgba(10,31,26,.80)');
  const ticket=(dx,dy,col)=>{
    const sx=x+dx,sy=y+dy;g.beginPath();g.moveTo(sx,sy+3);
    const teeth=28,unit=w/teeth;
    for(let i=0;i<teeth;i++){g.lineTo(sx+(i+.5)*unit,sy);g.lineTo(sx+(i+1)*unit,sy+3);}
    g.lineTo(sx+w,sy+h-3);
    for(let i=teeth;i>0;i--){g.lineTo(sx+(i-.5)*unit,sy+h);g.lineTo(sx+(i-1)*unit,sy+h-3);}
    g.closePath();g.fillStyle=col;g.fill();
  };
  ticket(3,5,P.dark);ticket(0,0,P.paper);pressTexture(g,x+1,y+4,w-2,h-8);
}
function receiptRow(g,label,value,y,emph=false){
  const P=PRESS;
  inkText(g,label,44,y,13,P.muted,'left',650,114);
  inkText(g,value,276,y,emph?23:15,emph?P.darkRed:P.ink,'right',750,150,emph?PRESS_HEAD:FONT_UI);
}
function drawWin(g){
  const P=PRESS,L=curLevel(),gain=S.gain||{st:0,spice:0,first:false},next=LEVELS[S.lv+1];
  receiptPaper(g,24,71,272,491);
  tinyMark(g,48,96,P.darkRed);inkText(g,'串一味 · 通关收据',60,96,13,P.ink,'left',700,156);inkText(g,'桌 '+L.id,277,96,12,P.muted,'right',650,75);
  inkLine(g,[42,111,278,111],P.ink,1.3);displayText(g,'吃饱了',41,149,37,P.ink,'left',167);stamp(g,'已上桌',214,129,61,29,P.red,P.paper,-.07);
  for(let i=0;i<3;i++)drawStar(g,58+i*28,192,11,i<gain.st);
  inkText(g,'本桌 '+gain.st+' 星',276,193,13,P.darkRed,'right',750,115);
  perforation(g,43,213,234);
  receiptRow(g,'桌名',L.name,235);receiptRow(g,'剩余时间',Math.max(0,Math.ceil(S.timeLeft))+' 秒',261);
  receiptRow(g,'饱腹',S.fight.hp0+' / '+S.fight.hp0,287);
  receiptRow(g,gain.first?'首通营业额':'返场营业额','+'+gain.spice+' 元',322,true);
  perforation(g,43,347,234);
  const ch=CHAPTERS[L.ch-1],chapterEnd=next && next.ch!==L.ch && ch.out;
  const words=chapterEnd?ch.out:L.ok;
  if(words)paragraph(g,Array.isArray(words)?words.join('\n'):words,44,362,231,74,13,P.ink,550);
  drawBtn(g,BTNS.winNext,next?'下一桌':'看结局','primary',18);
  drawBtn(g,BTNS.winLevels,'夜市选桌','paper',14);drawBtn(g,BTNS.winRetry,'再做本桌','paper',14);
}
function drawLose(g){
  const P=PRESS,L=curLevel(),f=S.fight,remain=Math.max(0,Math.ceil(f.hp)),pct=Math.max(0,Math.round(100*(1-f.hp/Math.max(1,f.hp0))));
  receiptPaper(g,24,106,272,429);
  tinyMark(g,49,131,P.darkRed);inkText(g,'串一味 · 出摊记录',61,131,13,P.ink,'left',700,161);inkText(g,'桌 '+L.id,277,131,12,P.muted,'right',650);
  inkLine(g,[42,147,278,147],P.ink,1);displayText(g,'还没吃饱',41,181,32,P.ink,'left',224);
  inkText(g,S.loseMsg||'这桌的时间到了。',43,216,13,P.muted,'left',550,234);
  perforation(g,43,235,234);receiptRow(g,'本桌饱腹',pct+'%',257);receiptRow(g,'还差',remain+' 点',284);
  inkText(g,'糍糍的提示',43,323,12,P.darkRed,'left',750);paragraph(g,L.hint||'先把一种味挂上，再排能与它反应的下一口。',43,338,235,64,13.5,P.ink,550);
  drawBtn(g,BTNS.loseRetry,'再做本桌','primary',18);drawBtn(g,BTNS.loseBook,'翻笔记','paper',14);drawBtn(g,BTNS.loseLevels,'选桌','paper',14);
}
function drawPause(g){
  const P=PRESS,L=curLevel(),canTeach=!!(L && L.teach && L.teach.length);
  receiptPaper(g,24,113,272,canTeach?377:321);
  tinyMark(g,47,138,P.darkRed);inkText(g,'十七号摊 · '+L.id+' '+L.name,60,138,12,P.muted,'left',650,211);
  displayText(g,'歇一会儿',41,176,32,P.ink,'left',169);stamp(g,'停表',225,159,52,25,P.ink,P.gold,-.035);
  drawBtn(g,BTNS.pResume,'继续出摊','primary',19);drawBtn(g,BTNS.pBook,'翻摊主笔记','ink',15);
  drawBtn(g,BTNS.pMusic,AU.musicOn?'音乐开':'音乐关','paper',13);drawBtn(g,BTNS.pSfx,AU.sfxOn?'音效开':'音效关','paper',13);
  drawBtn(g,BTNS.pRetry,'重开本桌','paper',13);drawBtn(g,BTNS.pLevels,'夜市选桌','paper',13);
  if(canTeach)drawBtn(g,BTNS.pTeach,'重练教学','active',15);
}
function bookWelcome(g){
  const P=PRESS,example=['冰','草','雷','水','岩','火'];
  cutPlate(g,18,151,284,110,P.ink,null,4);
  inkText(g,'基础挂味口',31,171,14,P.paper,'left',700);inkText(g,'右端先吃',288,171,12,P.gold,'right',650,108);
  inkLine(g,[36,207,285,207],P.gold,2);
  for(let i=0;i<6;i++){
    const cx=46+i*45,order=6-i;
    drawBead(g,example[i],cx-13,193,27,S.t);
    if(order%2===1)cutPlate(g,cx-17,226,34,19,P.gold,null,2);
    inkText(g,order%2===1?order+' 挂':String(order),cx,236,12,order%2===1?P.ink:P.light,'center',750,32);
  }
  const notes=[
    ['先挂味，再碰味','右边第 1、3、5 口能挂味。空味时先挂上，已有底味时，换另一味试食谱。其余口增加 '+RAW_DMG+' 点饱腹。'],
    ['装填也能换位','点两颗或拖动换位。装填时可以看预计饱腹和反应次数，装好后按「上串」。'],
    ['同串连击','一串中第 2 次反应饱腹 ×1.35，第 3 次起 ×1.6。灶台双签一级增加第 6 口挂味，二级再加第 4 口。']
  ];
  for(let i=0;i<notes.length;i++){
    const y=279+i*91;inkText(g,notes[i][0],19,y+10,16,P.darkRed,'left',750,270);
    paragraph(g,notes[i][1],19,y+26,281,59,12.5,P.ink,550);
  }
}
function bookRow(g,base,name,value,y,wash){
  const P=PRESS;if(wash)pressRect(g,18,y-11,284,23,P.pale);
  inkText(g,base,25,y,12.5,P.ink,'left',650,123);inkText(g,name,157,y,13,P.ink,'left',650,88);
  inkText(g,'+'+value,292,y,15,P.darkRed,'right',750,46,PRESS_NUM);
}
function bookRecipes(g,advanced){
  const P=PRESS;
  inkText(g,'挂味 → 入口',24,162,12,P.muted,'left',700);inkText(g,'反应',157,162,12,P.muted,'left',700);
  inkText(g,'基础饱腹',294,162,12,P.muted,'right',700,81);inkLine(g,[18,177,302,177],P.ink,1.1);
  if(!advanced){
    const pairs=[['火','水'],['水','火'],['冰','火'],['火','冰'],['火','雷'],['火','草'],['水','冰'],['水','雷'],['水','草'],['冰','雷'],['雷','草']];
    for(let i=0;i<pairs.length;i++){
      const [a,b]=pairs[i],r=react(a,b),rev=react(b,a);if(!r)continue;
      const both=rev && rev.out===r.out && rev.s===r.s;
      bookRow(g,a+(both?' ↔ ':' → ')+b,r.n,r.s,196+i*26,i%2===1);
    }
    perforation(g,18,477,284);
    paragraph(g,'→ 从左到右配。↔ 两种顺序均可。蒸发、融化的基础点数取决于先挂哪一味。',19,491,282,67,13,P.muted,550);
  }else{
    const pairs=[['风','火','风 ↔ 五味'],['岩','火','岩 ↔ 五味'],['冻','火','冻结 → 火'],['冻','雷','冻结 → 雷'],['冻','岩','冻结 → 岩'],['绽','火','绽核 → 火'],['绽','雷','绽核 → 雷']];
    for(let i=0;i<pairs.length;i++){
      const [a,b,label]=pairs[i],r=react(a,b);if(r)bookRow(g,label,r.n,r.s,196+i*25,i%2===1);
    }
    bookRow(g,'激底 → 雷',TOKENS['锐'].n,TOKENS['锐'].s,371,true);bookRow(g,'激底 → 草',TOKENS['蔓'].n,TOKENS['蔓'].s,396,false);
    perforation(g,18,416,284);
    inkText(g,'五味',19,437,12.5,P.darkRed,'left',750);inkText(g,'火、水、冰、雷、草。',67,437,12.5,P.ink,'left',550,232);
    inkText(g,'留底',19,465,12.5,P.darkRed,'left',750);inkText(g,'冻结留冻，绽放留核，雷草相遇留激底。',67,465,12,P.ink,'left',550,230);
    inkText(g,'激底',19,498,12.5,P.darkRed,'left',750);
    paragraph(g,'底味为空时接雷或草；已有雷、草时换另一味。同味只会补挂味量。',67,488,230,66,12,P.ink,550);
  }
}
function drawBook(g){
  const P=PRESS,tab=Math.max(0,Math.min(2,S.bookTab||0));
  paperPage(g);pageMast(g,'食谱');displayText(g,'摊主笔记',17,68,32);
  for(let i=0;i<3;i++)drawBtn(g,bookTabRect(i),['上串','基础食谱','进阶食谱'][i],i===tab?'ink':'quiet',14);
  if(tab===0)bookWelcome(g);else bookRecipes(g,tab===2);
  drawBtn(g,BTNS.bookClose,'合上笔记','ink',16);
}
function drawEnding(g){
  const P=PRESS,paid=Math.min(RENT,S.save.total||0),left=Math.max(0,RENT-paid);
  paperPage(g);pageMast(g,'老街夜市');displayText(g,'收摊',17,75,44);stamp(g,'末桌已结',219,61,80,27,P.ink,P.gold,-.025);
  g.save();g.beginPath();g.rect(18,117,284,164);g.clip();
  drawMarketStage(g,18,117,284,164,S.t);drawPrincess(g,102,140,S.t,'happy',2.55);
  stamp(g,'打烊',226,142,46,24,P.red,P.paper,.07);g.restore();
  const sentences=ENDING_LINES.slice();
  if(left>0)sentences[0]='月底对账，摊位费还差 '+left+' 元。';
  paragraph(g,sentences.join('\n'),19,303,282,146,15,P.ink,550);
  perforation(g,18,457,284);inkText(g,'摊位费',20,484,13,P.muted,'left',650);
  inkText(g,(left===0?'已结清  ':'')+paid+' / '+RENT+' 元',300,484,14,P.darkRed,'right',750,164);
  inkText(g,'累计星数',20,519,13,P.muted,'left',650);inkText(g,S.starTotal+' / '+LEVELS.length*3+' 星',300,519,14,P.ink,'right',750,128);
  drawBtn(g,BTNS.endingBack,'回到摊前','primary',18);
}
function drawToast(g){
  const P=PRESS;if(S.toastT<=0 || !S.toastMsg)return;
  if(S.scene==='battle' && S.hintOn>0 && S.toastMsg===curLevel().hint)return;
  g.save();g.globalAlpha=Math.min(1,S.toastT*3);
  g.font='650 12px '+FONT_UI;const width=Math.min(280,Math.max(67,g.measureText(S.toastMsg).width+25));
  const lines=pressLines(g,S.toastMsg,width-17),h=lines.length*16+10;
  const y=S.bagOpen?Math.max(543,568-h):S.scene==='title'?Math.max(351,400-h):S.scene==='battle'?42:S.scene==='stove'?568-h:Math.max(382,560-h);
  cutPlate(g,(W-width)/2,y,width,h,P.ink,P.gold,3);
  paragraph(g,S.toastMsg,(W-width)/2+8,y+5,width-16,h-10,12,P.paper,650,'center');g.restore();
}
function render(){
  const g=ctx;
  g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  switch (S.scene){
    case 'title': drawTitle(g); break;
    case 'intro': drawIntro(g); break;
    case 'levels': drawLevels(g); break;
    case 'stove': drawStove(g); break;
    case 'chapter': drawChapter(g); break;
    case 'ending': drawEnding(g); break;
    case 'battle':
    case 'win':
      drawBattle(g);
      if (S.winT<0 || S.scene==='win'){
        pressRect(g,0,0,W,H,'rgba(16,44,39,.65)');
        if (S.scene==='win') drawWin(g);
        else drawLose(g);
      }
      break;
  }
  if (S.bagOpen) drawBag(g);
  if (S.showBook) drawBook(g);
  else if (S.paused){
    pressRect(g,0,0,W,H,'rgba(16,44,39,.65)');
    drawPause(g);
  }
  drawToast(g);
}
