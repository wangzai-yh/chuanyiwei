/* ===================== 基础常量 ===================== */
const W = 320, H = 640;
const MAG_MAX = 6;
const RELOAD_T = 2.2;
const TWIN_CYCLE = 4.0;
const RAW_DMG = 1;          // 普通一口增加的饱腹
const ATTACH_DMG = 2;       // 挂上第一层味增加的饱腹

const PAL = {
  ink:'#143832', ink2:'#31544a',
  cream:'#fff0d1', cream2:'#e8cfa3',
  gold:'#f8bd5a', gold2:'#b57b36',
  wood:'#a46b46', wood2:'#704735', wood3:'#493429',
  night1:'#102d29', night2:'#143832', night3:'#245244',
  red:'#df5139', red2:'#a62f22',
  green:'#7eaa79',
};

/* ===================== 七元素 ===================== */
const ELEM = {
  火:{c:'#ff6b3d', d:'#9e3413', l:'#ffb18c', n:'火'},
  水:{c:'#3fa9f5', d:'#1a5f9e', l:'#9fd6ff', n:'水'},
  冰:{c:'#9fe4f0', d:'#4a93a3', l:'#e0fbff', n:'冰'},
  雷:{c:'#b06ff0', d:'#64279e', l:'#dfb8ff', n:'雷'},
  草:{c:'#6fc93f', d:'#356e18', l:'#b9ef92', n:'草'},
  风:{c:'#3fd6b0', d:'#127a63', l:'#a9f4e2', n:'风'},
  岩:{c:'#e0a83f', d:'#8a5f10', l:'#ffdc95', n:'岩'},
};
const ELEM_LIST = ['火','水','冰','雷','草','风','岩'];

/* 反应产物（单字） */
/* s 只是默认值；蒸发 / 融化 的实际数值按方向在 REACTIONS 里单独写 */
const TOKENS = {
  '蒸':{a:'火', b:'水', n:'蒸发',   s:24},
  '融':{a:'火', b:'冰', n:'融化',   s:32},
  '爆':{a:'火', b:'雷', n:'超载',   s:22},
  '燃':{a:'火', b:'草', n:'燃烧',   s:10},
  '冻':{a:'水', b:'冰', n:'冻结',   s:6},
  '电':{a:'水', b:'雷', n:'感电',   s:14},
  '绽':{a:'水', b:'草', n:'绽放',   s:18},
  '导':{a:'冰', b:'雷', n:'超导',   s:14},
  '激':{a:'雷', b:'草', n:'原激化', s:8},
  '散':{a:'风', b:'火', n:'扩散',   s:10},
  '晶':{a:'岩', b:'火', n:'结晶',   s:6},
  '碎':{a:'水', b:'岩', n:'碎冰',   s:22},
  '烈':{a:'水', b:'火', n:'烈绽放', s:20},
  '超':{a:'水', b:'雷', n:'超绽放', s:20},
  '锐':{a:'雷', b:'激', n:'超激化', s:18},
  '蔓':{a:'草', b:'激', n:'蔓激化', s:22},
};
/* 会留下「第二层附着」的产物：冻结留冻、绽放留核 */
const AURA_TOKEN = {'冻':1, '绽':1};

const TCOL = {
  '蒸':'#9fd8e8', '融':'#ffb27a', '爆':'#ff7a3d', '燃':'#ff9f43',
  '冻':'#a8e8f7', '电':'#c48af0', '绽':'#8fdc6a', '导':'#93aef0',
  '激':'#b8e04a', '散':'#6fe0c8', '晶':'#ffd166', '碎':'#d8eef7',
  '烈':'#ff6b52', '超':'#d07af0', '锐':'#d8f06a', '蔓':'#a8e060'
};

/* 反应表：a=场上附着的味，b=打进的那一味（有方向） */
const REACTIONS = [];
function R(a,b,out,s){ REACTIONS.push({a:a,b:b,out:out,s:s}); }
/* 蒸发：水打火 2.0，火打水 1.5 */
R('火','水','蒸',32); R('水','火','蒸',24);
/* 融化：火打冰 2.0，冰打火 1.5 */
R('冰','火','融',32); R('火','冰','融',24);
R('火','雷','爆',22); R('火','草','燃',10);
R('水','冰','冻',6);  R('冰','水','冻',6);
R('水','雷','电',14); R('雷','水','电',14);
R('水','草','绽',18); R('草','水','绽',18);
R('冰','雷','导',14); R('雷','冰','导',14);
R('雷','草','激',8);  R('草','雷','激',8);
for (const x of ['火','水','冰','雷','草']){ R('风',x,'散',10); R('岩',x,'晶',6); }
R('冻','火','融',24); R('冻','雷','导',14); R('冻','岩','碎',22);
R('绽','火','烈',20); R('绽','雷','超',20);

const RKEY = {};
for (const r of REACTIONS) RKEY[r.a+'·'+r.b] = r;

function tokenInfo(t){
  if (ELEM[t]) return {kind:'elem', label:t, a:t, n:ELEM[t].n, c:ELEM[t].c};
  if (TOKENS[t]) return {kind:'react', label:t, a:TOKENS[t].a, b:TOKENS[t].b, n:TOKENS[t].n, c:TCOL[t]};
  return {kind:'elem', label:t, a:t, n:t, c:'#ffffff'};
}
function isElem(t){ return !!ELEM[t]; }

/* 反应：返回 {out, s, n} 或 null。a 是场上的味，b 是打进去的味 */
function react(a, b){
  const r = RKEY[a+'·'+b] || RKEY[b+'·'+a];
  return r ? {out:r.out, s:r.s, n:TOKENS[r.out].n} : null;
}

/* 消耗比：触发元素吃掉多少附着量（原神：2 / 1 / 0.5） */
function coefOf(aura, trig){
  if (aura === '火' && trig === '水') return 2;    // 水打火 蒸发
  if (aura === '水' && trig === '火') return 0.5;  // 火打水 蒸发
  if (aura === '冰' && trig === '火') return 2;    // 火打冰 融化
  if (aura === '火' && trig === '冰') return 0.5;  // 冰打火 融化
  if (aura === '水' && trig === '草') return 2;    // 草打水 绽放
  if (aura === '草' && trig === '水') return 0.5;  // 水打草 绽放
  if (trig === '风' || trig === '岩') return 0.5;  // 扩散 / 结晶
  return 1;
}

/* ===================== 一次命中的纯逻辑（可离线跑） ===================== */
function newFight(L){
  const mob = L.mob || 'plain';
  return {
    hp: L.hp, hp0: L.hp,
    aura: L.aura ? {e:L.aura, u: L.auraU || 1} : null,
    quick: !!L.quick,
    sh: L.sh || 0, shMax: L.sh || 0,
    mob: mob,
    regenT: 0,
    lock: mob === 'twin',
    twinState: mob === 'twin' ? (L.aura || '冻') : null,
    twinT: 0,
  };
}

function applyHit(f, e, attaches){
  if (!attaches){
    f.hp -= RAW_DMG;
    return {kind:'plain', dmg:RAW_DMG};
  }

  const quick = !!f.quick;

  if (!f.aura){
    if (quick && (e === '雷' || e === '草')){
      const out = (e === '雷') ? '锐' : '蔓';
      const t = TOKENS[out];
      f.aura = {e:e, u:1};
      const dmg = mobDmg(f, out, t.s);
      f.hp -= dmg;
      return {applied:true, kind:'react', out:out, s:t.s, n:t.n, coef:1, dmg:dmg, quick:true};
    }
    f.aura = {e:e, u:1};
    f.hp -= ATTACH_DMG;
    return {applied:true, kind:'attach', dmg:ATTACH_DMG};
  }

  if (f.aura.e === e){
    f.aura.u = 1;
    return {applied:true, kind:'same', dmg:0};
  }

  if (quick && (e === '雷' || e === '草') && (f.aura.e === '雷' || f.aura.e === '草')){
    const out = (e === '雷') ? '锐' : '蔓';
    const t = TOKENS[out];
    f.aura = {e:e, u:1};
    const dmg = mobDmg(f, out, t.s);
    f.hp -= dmg;
    return {applied:true, kind:'react', out:out, s:t.s, n:t.n, coef:1, dmg:dmg, quick:true};
  }

  const r = react(f.aura.e, e);
  if (!r){
    return {applied:true, kind:'none', dmg:0};
  }
  const coef = coefOf(f.aura.e, e);

  if (r.out === '激'){
    f.quick = true;
    f.aura = null;
    const dmg = mobDmg(f, r.out, r.s);
    f.hp -= dmg;
    return {applied:true, kind:'react', out:r.out, s:r.s, n:r.n, coef:1, dmg:dmg, quick:true};
  }

  let dmg = mobDmg(f, r.out, r.s);
  if (f.mob === 'twin' && r.s > 0){
    const good = (f.twinState === '冻') ? (e === '岩') : (e === '火');
    if (!good) dmg = Math.max(1, Math.round(dmg * 0.5));
  }
  f.hp -= dmg;
  if (AURA_TOKEN[r.out]){
    f.aura = {e:r.out, u:1};
  } else {
    f.aura.u -= coef;
    if (f.aura.u <= 0.001){
      f.aura = f.lock ? {e:(f.twinState || '冻'), u:0.6} : null;
    }
  }
  return {applied:true, kind:'react', out:r.out, s:r.s, n:r.n, coef:coef, dmg:dmg};
}

/* 史莱姆自己的脾气：壳、挑食 */
function mobDmg(f, out, base){
  let d = Math.round(base * dmgMul());
  if (f.mob === 'picky' && out !== '蒸' && out !== '融') return 0;
  if (f.sh > 0){
    const heavy = (out === '碎' || out === '爆' || out === '烈' || out === '超');
    if (heavy){
      f.sh -= d * 2;
      if (f.sh <= 0){ f.sh = 0; f.broke = true; }
      return d;
    }
    return Math.ceil(d * 0.5);
  }
  return d;
}

/* ===================== 味灵的种类 ===================== */
const MOBS = {
  plain:  {n:'青团仔', c:'#81c89c', tag:'来者不拒', d:'外婆领回来的第一只味灵。见人先眨两下眼，再张嘴。'},
  shell:  {n:'脆壳仔', c:'#e9a456', tag:'带壳上桌', d:'壳还在时，普通反应的饱腹量减半。超载、碎冰和两种后续绽放能破壳。'},
  glutton:{n:'回锅仔', c:'#e98686', tag:'边吃边消化', d:'每 3 秒消化 2 点。它刚说过上一串是最后一串。'},
  twin:   {n:'冰火团', c:'#85d5db', tag:'冷热轮换', d:'每 4 秒换味。冷面用岩触发碎冰，热面用火触发蒸发。其他反应的饱腹量减半。'},
  picky:  {n:'挑嘴仔', c:'#b1a0cd', tag:'只吃两种反应', d:'反应里只吃蒸发和融化。'},
  boss:   {n:'大胃王', c:'#ce815c', tag:'有壳会回锅', d:'先破厚壳。吃到一半后每 4 秒消化 3 点。'},
};

/* ===================== 料盒（局外养成） ===================== */
const ITEMS = [
  {id:'ember', n:'辣油罐', ic:'火', e:'火', d:'每串至少有 1 颗火珠。', need:1},
  {id:'flask', n:'凉水壶', ic:'水', e:'水', d:'每串至少有 1 颗水珠。', need:2},
  {id:'coil',  n:'花椒筒', ic:'雷', e:'雷', d:'每串至少有 1 颗雷珠。', need:4},
  {id:'seed',  n:'香叶包', ic:'草', e:'草', d:'每串至少有 1 颗草珠。', need:6},
  {id:'frost', n:'碎冰袋', ic:'冰', e:'冰', d:'每串至少有 1 颗冰珠。', need:8},
  {id:'glass', n:'沙漏', ic:'沙', e:null, d:'这桌的上菜时间多 15 秒。', need:11},
  {id:'broth', n:'外婆老汤', ic:'汤', e:null, d:'无底味的客人开桌先挂一味。', need:14},
  {id:'bell',  n:'补料铃', ic:'铃', e:null, d:'每桌可重抽一次当前串。', need:17},
];
const BAG_MAX = 2;
const RENT = 260;   /* 本月要交的摊位费，按累计营收计算 */

/* ===================== 养成素材 / 升级 ===================== */
const SPICE_OF = [0, 12, 20, 32];   /* 1★ / 2★ / 3★ 的香料 */
const REPLAY_RATE = 0.34;           /* 重刷按比例给，防止无限刷 */

const UPGRADES = [
  {id:'heat', n:'炉火', sub:'旺火出香', d:'每级反应饱腹量 +8%', max:5, cost:[25,40,60,85,110]},
  {id:'sign', n:'双签', sub:'多留两口', d:'一级第 6 口，二级再加第 4 口', max:2, cost:[70,150]},
];

/* ===================== 夜市故事 ===================== */
const INTRO = [
  {sub:'灯亮了', art:'street', lines:[
    {s:'', t:'老街一亮灯，十七号摊就有人敲桌。大家认得外婆写的三个歪字，串一味。'},
  ]},
  {sub:'十七号摊', art:'princess', lines:[
    {s:'糍糍', t:'「摊子归我，穿串归你。底下那几只味灵闻见香就醒，打嗝还会发光。」'},
  ]},
  {sub:'头一桌', art:'duo', lines:[
    {s:'糍糍', t:'「账本上还欠两百六。好在老客又来了。递我一根竹签，咱们先招呼眼前这桌。」'},
  ]},
];

const CHAPTERS = [
  {n:1, name:'初上灯', tag:'傍晚 · 十七号摊',
   out:['第一拨客人散了，灯还亮着。','糍糍把零钱搁进铁盒，又摸出一把竹签。'],
   intro:['六点半，招牌底下刚支起两张桌。',
          '有人认出外婆的字，收了伞，坐下来。']},
  {n:2, name:'隔壁桌', tag:'入夜 · 老周来串门',
   out:['镜头拍完了，老周还坐着。','临走他把茄子推过来，撒的是自家的料。'],
   intro:['老周端着烤茄子来串门，跟着一路举手机的人。',
          '桌上一响，才发现他带了只壳比碗还硬的味灵。']},
  {n:3, name:'宵夜潮', tag:'十点 · 老街满座',
   out:['最后一桌挪走了板凳。','灶上的凉水还没烧开，又有人来问能不能加桌。'],
   intro:['巷口的面摊收了火，客人全拐到这边。',
          '有人添串，有人加冰。糍糍腾出半张桌给你排料。']},
  {n:4, name:'末班灶', tag:'月底 · 金牌评选',
   intro:['评金牌的走完整条街，最后停在十七号。',
          '糍糍擦净台面，掀开了今天最后一盒料。']},
];

/* ===================== 桌次 ===================== */
/* 签盘从左到右，味灵从右往左吃。 */
const PRACTICE_MAG = ['冰', '草', '雷', '岩', '水', '火'];
const LEVELS = [
{
  id:'1-1', ch:1, name:'第一炉', hp:180, time:60, mob:'plain',
  guest:['刚下班，闻着香就过来了。','给我来一串热的。'],
  ok:['这小家伙吃完会亮灯？','外婆养的，听见打嗝就知道吃饱啦。'],
  teach:[
    {say:'把水珠换到第 3 口。点亮着的两格，或把水珠拖过去。', do:'swap', hl:'pair', slots:[4,3]},
    {say:'从右往左吃。第 1 口挂火，第 3 口用水接出蒸发。现在上串！', do:'fire', hl:'fire'},
    {say:'蒸发啦！看，饱腹条涨了一截。正式接单时，金标那几口能挂味。', do:'tap', hl:'hp'},
  ],
  hint:'火放最右格，水放第 3 口。等补料时也能排下一串。'
},
{
  id:'1-2', ch:1, name:'老座位', hp:220, time:64, mob:'plain',
  guest:['你外婆以前都给我留这张板凳。','还是老样子，给我来一份。'],
  ok:['头一口我就认出来了。','那您明天还坐这儿。'],
  hint:'金标口才挂味。先看客人身上的底味，再选下一口接什么。'
},
{
  id:'1-3', ch:1, name:'赶末班', hp:270, time:72, mob:'plain',
  guest:['我得赶十一点那班车。','上串快的话，我就坐这儿吃。'],
  ok:['正好赶得上，竹签帮我留着。','明天早点来，还给你穿。'],
  hint:'一串里接出两次有饱腹收益的反应，第二次会更顶饱。'
},
{
  id:'2-1', ch:2, name:'茄子换串', hp:220, sh:24, time:60, mob:'shell',
  guest:['茄子给你尝。','我这只带壳的，也想讨根串。'],
  ok:['壳都给你喂开了。','下次带它来，茄子也带上。'],
  teach:[
    {say:'壳会挡住一半普通反应。火后接雷，超载能破壳。', do:'tap', hl:'shell'},
  ],
  hint:'先找火和雷排超载。碎冰、烈绽放和超绽放也能破壳。'
},
{
  id:'2-2', ch:2, name:'镜头先吃', hp:270, sh:32, time:70, mob:'shell',
  guest:['等一下，让镜头先拍一口。','壳裂的时候我拍个近的。'],
  ok:['这段我得留原声，那个脆响太好听了。','拍完记得吃，凉了我可不热。'],
  hint:'破壳后反应恢复全量。先喂出一口重反应，再排高饱腹的串。'
},
{
  id:'2-3', ch:2, name:'巷口长队', hp:320, sh:40, time:80, mob:'shell',
  guest:['队都排到路灯下面了。','我等的是那声咔嚓。'],
  ok:['听见了。再给后面留一串。','还有料，一位一位来。'],
  hint:'厚壳可能要两次重反应。水接冰留冻，再接岩能做碎冰。'
},
{
  id:'3-1', ch:3, name:'再来一串', hp:360, time:66, mob:'glutton',
  guest:['我刚说的是最后一串？','那串算试味，这串算正餐。'],
  ok:['这回真吃饱了。','给你装个纸袋，路上真饿了再开。'],
  teach:[
    {say:'回锅仔每 3 秒消化 2 点。趁补料时排好下一串，接着喂。', do:'tap', hl:'hp'},
  ],
  hint:'补料时就能换位。连续上串，别让它趁空消化太多。'
},
{
  id:'3-2', ch:3, name:'半冷半热', hp:340, time:72, s3:0.40, s2:0.15, mob:'twin', aura:'冻',
  guest:['她要冰口，我要热口。','能坐同一张桌吗？'],
  ok:['一签两头，你居然真串出来了。','慢吃，中间那颗也有味。'],
  teach:[
    {say:'冰火团每 4 秒换面。冷面用岩做碎冰，热面用火做蒸发。', do:'tap', hl:'aura'},
  ],
  hint:'观察换面进度，把对应的岩或火排到下一口金标上。'
},
{
  id:'3-3', ch:3, name:'给小孩留口', hp:440, time:78, s3:0.40, s2:0.15, mob:'twin', aura:'冻',
  guest:['他刚学会说「还要」，什么都想尝。','你看，板凳都自己搬来了。'],
  ok:['这口他舍不得咽。','手上黏吧？我给你张纸。'],
  hint:'快换面时先把另一味排好。上串前也可以看一眼预计饱腹。'
},
{
  id:'4-1', ch:4, name:'安静的评委', hp:280, time:62, s3:0.40, s2:0.15, mob:'picky',
  guest:['我写夜宵专栏，今天就尝两种。','一口蒸发，一口融化。'],
  ok:['汤太香，笔记忘写了。','明儿再来，我给你留原位。'],
  teach:[
    {say:'挑嘴仔只吃蒸发和融化。挂火后接水，或挂冰后接火。', do:'tap', hl:'aura'},
  ],
  hint:'盯紧火、水、冰。水接在火后或火接在冰后，最顶饱。'
},
{
  id:'4-2', ch:4, name:'最后一炉', hp:520, sh:40, time:90, s3:0.35, s2:0.12, mob:'boss',
  guest:['走过四十一摊，还惦记着你家这口。','把最后一串留给我。'],
  ok:['金牌给你。下次我自己带板凳。','挂歪一点吧，外婆的招牌也是歪的。'],
  teach:[
    {say:'先用重反应破壳。喂到一半后，大胃王每 4 秒消化 3 点。', do:'tap', hl:'shell'},
  ],
  hint:'先用超载或碎冰开壳，之后优先排能连续反应的串。'
},
];
