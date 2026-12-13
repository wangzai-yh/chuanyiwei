/* ===================== 画布与状态 ===================== */
let canvas = null, ctx = null;

function fitCanvas(){
  if (!canvas) return;
  const dpr = Math.min(2.5, window.devicePixelRatio || 1);
  const bounds = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(bounds.width * dpr));
  const height = Math.max(1, Math.round(bounds.height * dpr));
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  ctx = canvas.getContext('2d');
}
window.addEventListener('resize', fitCanvas);
window.visualViewport?.addEventListener('resize', fitCanvas);

const LAY = {
  hudH: 34,
  stageTop: 36, stageBot: 300,
  panelY: 306, panelH: 46,
  magY: 364, magH: 64,
  prevY: 440,
  btnY: 458, btnH: 44,
  subY: 512, subH: 28,
  dotsY: 556,
  targetX: 176, targetY: 176,
};
const FIRE_GAP = 0.16;
const MAG_SW = 46, MAG_GAP = 3;
const MAG_X0 = (W - (MAG_MAX * MAG_SW + (MAG_MAX - 1) * MAG_GAP)) / 2;

const S = {
  scene:'title', lv:0, t:0,
  fight:null, mag:[], pantry:null,
  fireIdx:-1, firing:false, fireT:0,
  timeLeft:0, timeMax:0, bellUsed:false,
  bagOpen:false,
  save:{stars:[], bag:[], spice:0, total:0, up:{heat:0, sign:0}, taught:[]},
  phase:'aim', fx:[], floats:[],
  toastMsg:'', toastT:0, hintOn:0,
  teachIdx:-1, practice:false, tab:0, bookTab:0,
  confirmReset:0, gain:null, stoveFrom:'title',
  paused:false, drag:null, showBook:false,
  introIdx:0, introLine:0, introCh:0, introFade:0,
  stars:[], starTotal:0, shake:0, flash:0,
  winT:0, guestT:0, loseMsg:null,
  reloadAnim:0, lockT:0, volleyR:0,
};

function toast(msg){ S.toastMsg = msg; S.toastT = 2; }
function curLevel(){ return LEVELS[S.lv]; }
function currentTeach(){ return curLevel()?.teach?.[S.teachIdx] || null; }

/* ===================== 存档和料盒 ===================== */
const SAVE_KEY = 'chuanyw_save_v2';
function loadSave(){
  let saved = null;
  for (const key of [SAVE_KEY, 'chuanyw_save_v1']){
    try {
      const candidate = JSON.parse(localStorage.getItem(key) || 'null');
      if (Array.isArray(candidate?.stars)){
        saved = candidate;
        break;
      }
    } catch(e){}
  }
  S.stars = LEVELS.map((_, i) => Math.max(0, Math.min(3, Math.floor(Number(saved?.stars[i]) || 0))));
  S.starTotal = S.stars.reduce((total, stars) => total + stars, 0);
  S.save = {
    stars:S.stars.slice(),
    bag:Array.isArray(saved?.bag)
      ? [...new Set(saved.bag)].filter(id => ITEMS.some(item => item.id === id && itemUnlocked(item))).slice(0, BAG_MAX)
      : [],
    spice:Math.max(0, Math.floor(Number(saved?.spice) || 0)),
    total:Math.max(0, Math.floor(Number(saved?.total) || 0)),
    up:{
      heat:Math.max(0, Math.min(5, Math.floor(Number(saved?.up?.heat) || 0))),
      sign:Math.max(0, Math.min(2, Math.floor(Number(saved?.up?.sign) || 0))),
    },
    taught:Array.isArray(saved?.taught) ? saved.taught.filter(id => LEVELS.some(level => level.id === id)) : [],
  };
}
function persistSave(){
  S.save.stars = S.stars.slice();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S.save)); } catch(e){}
}
function clearSave(){
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem('chuanyw_save_v1');
  } catch(e){}
  S.stars = LEVELS.map(() => 0);
  S.starTotal = 0;
  S.save = {stars:S.stars.slice(), bag:[], spice:0, total:0, up:{heat:0, sign:0}, taught:[]};
  S.lv = 0;
  S.tab = 0;
}

function upLv(id){ return S.save.up[id] || 0; }
function upCost(id){
  const upgrade = UPGRADES.find(item => item.id === id);
  return upgrade?.cost[upLv(id)] || 0;
}
function upMaxed(id){
  const upgrade = UPGRADES.find(item => item.id === id);
  return !!upgrade && upLv(id) >= upgrade.max;
}
function buyUpgrade(id){
  const upgrade = UPGRADES.find(item => item.id === id);
  if (!upgrade || upMaxed(id)) { toast('已经升满了'); SFX.nope(); return; }
  const cost = upCost(id);
  if (S.save.spice < cost){ toast('营业额还差 ' + (cost - S.save.spice) + ' 元'); SFX.nope(); return; }
  S.save.spice -= cost;
  S.save.up[id] = upLv(id) + 1;
  persistSave();
  toast(upgrade.n + ' 升到 ' + upLv(id) + ' 级');
  SFX.win();
}
function dmgMul(){ return 1 + 0.08 * upLv('heat'); }
function attachBonus(){ return upLv('sign'); }

function unlocked(i){ return i === 0 || S.stars[i-1] > 0; }
function nextPlayable(){
  const next = LEVELS.findIndex((_, i) => !S.stars[i] && unlocked(i));
  return next >= 0 ? next : LEVELS.length - 1;
}

function bagHas(id){ return S.save.bag.includes(id); }
function itemUnlocked(item){ return S.starTotal >= item.need; }
function toggleBag(id){
  const index = S.save.bag.indexOf(id);
  if (index >= 0){
    S.save.bag.splice(index, 1);
    persistSave();
    SFX.ui();
    return;
  }
  const item = ITEMS.find(item => item.id === id);
  if (!item || !itemUnlocked(item)) { SFX.nope(); return; }
  if (S.save.bag.length >= BAG_MAX){ toast('料盒只能带 ' + BAG_MAX + ' 件'); SFX.nope(); return; }
  S.save.bag.push(id);
  persistSave();
  SFX.place();
}

/* ===================== 带约束的随机补料 ===================== */
const RECIPE_SETS = {
  shell:[['火','雷'], ['水','冰','岩'], ['水','草','火'], ['水','草','雷']],
  picky:[['火','水'], ['火','冰']],
  twin:[['岩','火']],
};
const FIRST_RECIPES = {'1-1':['火','水'], '2-1':['火','雷'], '4-1':['火','水']};

function pantrySeed(){
  if (globalThis.crypto?.getRandomValues) return crypto.getRandomValues(new Uint32Array(1))[0];
  return (Date.now() ^ Math.floor(Math.random() * 0x100000000)) >>> 0;
}
function makePantry(seed, reserved){
  // Mulberry32 有自己的状态，画面、音频和预估都不消耗备料随机数。
  let state = seed >>> 0;
  return {
    random(){
      state = (state + 0x6d2b79f5) >>> 0;
      let word = Math.imul(state ^ (state >>> 15), state | 1);
      word ^= word + Math.imul(word ^ (word >>> 7), word | 61);
      return ((word ^ (word >>> 14)) >>> 0) / 0x100000000;
    },
    reserved:[...new Set(reserved)],
    misses:Object.fromEntries(ELEM_LIST.map(e => [e, 0])),
    deals:0, shortOnRecipe:false,
  };
}
function shuffle(values, random){
  for (let i=values.length-1; i>0; i--){
    const j = Math.floor(random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}
function dealMag(pantry, fight, opening){
  const {random, misses} = pantry;
  const recipes = fight.sh > 0 ? RECIPE_SETS.shell : (RECIPE_SETS[fight.mob] || []);
  const recipe = opening || (recipes.length && (pantry.deals === 0 || pantry.shortOnRecipe)
    ? recipes[Math.floor(random() * recipes.length)] : []);
  const mag = [...new Set([...pantry.reserved, ...recipe])];
  const candidates = shuffle(ELEM_LIST.slice(), random);
  const due = candidates.filter(e => misses[e] >= 2).sort((a, b) => misses[b] - misses[a]);
  for (const e of due){
    if (mag.length === MAG_MAX) break;
    if (!mag.includes(e)) mag.push(e);
  }
  for (const e of candidates){
    if (mag.length >= 4) break;
    if (!mag.includes(e)) mag.push(e);
  }
  while (mag.length < MAG_MAX){
    const available = ELEM_LIST.filter(e => mag.indexOf(e) === mag.lastIndexOf(e));
    mag.push(available[Math.floor(random() * available.length)]);
  }
  for (const e of ELEM_LIST) misses[e] = mag.includes(e) ? 0 : misses[e] + 1;
  pantry.shortOnRecipe = recipes.length !== 0 && !recipes.some(pair => pair.every(e => mag.includes(e)));
  pantry.deals++;
  return shuffle(mag, random);
}
function rollMag(){
  const opening = S.pantry.deals === 0 ? FIRST_RECIPES[curLevel().id] : undefined;
  return dealMag(S.pantry, S.fight, opening);
}

/* ===================== 教学与切桌 ===================== */
function finishTeach(){
  const id = curLevel().id;
  if (!S.save.taught.includes(id)){
    S.save.taught.push(id);
    persistSave();
  }
  if (S.practice && currentTeach()?.do === 'tap'){
    S.fight.aura = null;
    S.lockT = 0;
  }
  S.practice = false;
  S.teachIdx = -1;
}
function advanceTeach(){
  if (!currentTeach()) return;
  const next = S.teachIdx + 1;
  if (next >= curLevel().teach.length) finishTeach();
  else S.teachIdx = next;
  SFX.ui();
}
function resetLevel(rehearse = false){
  const level = curLevel();
  const offerTeach = !!level.teach?.length && (rehearse || (!S.stars[S.lv] && !S.save.taught.includes(level.id)));
  S.teachIdx = offerTeach ? 0 : -1;
  S.practice = offerTeach && level.id === '1-1';
  S.fight = newFight(level);
  const reserved = ITEMS.filter(item => item.e && bagHas(item.id)).map(item => item.e);
  S.pantry = makePantry(pantrySeed(), reserved);
  if (bagHas('broth') && !S.fight.aura && !S.practice){
    const e = ELEM_LIST[Math.floor(S.pantry.random() * ELEM_LIST.length)];
    S.fight.aura = {e, u:1};
  }
  S.timeMax = level.time + (bagHas('glass') ? 15 : 0);
  S.timeLeft = S.timeMax;
  S.bellUsed = false;
  S.mag = S.practice ? PRACTICE_MAG.slice() : rollMag();
  S.fireIdx = S.mag.length - 1;
  S.firing = false;
  S.fireT = 0;
  S.phase = 'aim';
  S.fx.length = 0;
  S.floats.length = 0;
  S.shake = 0;
  S.flash = 0;
  S.winT = 0;
  S.reloadAnim = 0;
  S.lockT = 0;
  S.volleyR = 0;
  S.loseMsg = null;
  S.gain = null;
  S.guestT = 5.2;
  S.hintOn = 0;
  S.toastT = 0;
  S.paused = false;
  S.bagOpen = false;
  S.showBook = false;
  S.drag = null;
  SEL = -1;
}

function startIntro(){
  S.scene = 'intro';
  S.introIdx = 0;
  S.introLine = 0;
  S.introCh = 0;
  S.introFade = 0;
}
function finishIntro(){ S.scene = 'title'; }

function goLevel(i){
  if (!LEVELS[i] || !unlocked(i)){ toast('先完成前一桌'); SFX.nope(); return; }
  S.lv = i;
  S.scene = 'battle';
  resetLevel();
}
function openChapter(){ S.scene = 'chapter'; }
function nextLevel(){
  const next = LEVELS[S.lv+1];
  if (!next){ startEnding(); return; }
  const changedChapter = curLevel().ch !== next.ch;
  S.lv++;
  if (changedChapter) openChapter();
  else goLevel(S.lv);
}
function startEnding(){ S.scene = 'ending'; }

/* ===================== 排串与结算 ===================== */
function shouldAttach(i){
  const extra = S.practice ? 0 : attachBonus();
  return i % 2 === 1 || i / 2 < extra;
}
function attachSlots(){
  const slots = new Set();
  for (let i=S.fireIdx; i>=0; i--){
    if (S.mag[i] && shouldAttach(i)) slots.add(i);
  }
  return slots;
}
function resolveBite(fight, i, e, combo){
  const result = applyHit(fight, e, shouldAttach(i));
  result.mult = 1;
  result.combo = combo;
  if (result.kind === 'react' && result.dmg > 0){
    result.combo++;
    result.mult = result.combo === 1 ? 1 : (result.combo === 2 ? 1.35 : 1.6);
    const boosted = Math.round(result.dmg * result.mult);
    fight.hp -= boosted - result.dmg;
    result.dmg = boosted;
  }
  return result;
}
function stepTwin(fight, dt){
  if (fight.mob !== 'twin') return false;
  fight.twinT += dt;
  if (fight.twinT < TWIN_CYCLE) return false;
  fight.twinT -= TWIN_CYCLE;
  fight.twinState = fight.twinState === '冻' ? '水' : '冻';
  fight.aura = {e:fight.twinState, u:0.6};
  return true;
}
function estVolley(){
  if (!S.fight || S.fireIdx < 0 || S.phase !== 'aim') return null;
  const original = S.fight;
  const copy = {...original, aura:original.aura ? {...original.aura} : null};
  let combo = 0;
  stepTwin(copy, Math.max(0, S.lockT));
  for (let i=S.fireIdx; i>=0 && copy.hp>0; i--){
    const e = S.mag[i];
    if (!e) continue;
    combo = resolveBite(copy, i, e, combo).combo;
    stepTwin(copy, FIRE_GAP);
  }
  return {dmg:original.hp - Math.max(0, copy.hp), react:combo};
}
function canAct(){
  return S.scene === 'battle' && S.phase === 'aim' && !S.firing && S.winT === 0 && !S.paused && !S.showBook && !S.bagOpen;
}
function fireAll(){
  if (!canAct() || S.fireIdx < 0 || S.lockT > 0) return;
  const step = currentTeach();
  if (step && step.do !== 'fire') return;
  SEL = -1;
  S.drag = null;
  S.volleyR = 0;
  S.firing = true;
  S.fireT = 0;
  S.phase = 'fire';
  SFX.pick();
}
function shootOne(){
  const i = S.fireIdx;
  const e = S.mag[i];
  S.mag[i] = null;
  S.fireIdx--;
  if (!e) return;

  const fight = S.fight;
  const hadShell = fight.sh > 0;
  const result = resolveBite(fight, i, e, S.volleyR);
  S.volleyR = result.combo;
  S.flash = 0.10;

  const tx = LAY.targetX, ty = LAY.targetY;
  const from = {x:MAG_X0 + i * (MAG_SW + MAG_GAP) + MAG_SW / 2, y:LAY.magY + 32};
  S.fx.push({type:'shot', e, t:0, life:0.26, from, to:{x:tx, y:ty}, col:ELEM[e].c});

  if (result.kind === 'react' && result.dmg === 0){
    addFloat('这味不合口', tx, ty - 48, PAL.cream2, 0.85);
  } else if (result.kind === 'react'){
    if (result.mult > 1){
      addFloat('连搭 ×' + result.mult, tx, ty - 74, PAL.gold, 0.9);
      SFX.chain(result.combo);
    } else SFX.combine();
    S.shake = 0.24;
    spawnReactFx(tx, ty, result.out);
    addFloat(result.n + ' +' + result.dmg, tx, ty - 48, TCOL[result.out] || PAL.cream, 1.1);
  } else if (result.kind === 'attach'){
    SFX.place();
    addFloat('挂上' + e, tx, ty - 42, ELEM[e].l, 0.7);
  } else if (result.kind === 'same'){
    addFloat('同味续挂', tx, ty - 42, PAL.cream2, 0.7);
  } else if (result.kind === 'none'){
    addFloat('没合味', tx, ty - 42, PAL.cream2, 0.7);
  }
  if (hadShell && fight.sh === 0){
    SFX.crack();
    addFloat('壳开了！', tx, ty - 72, PAL.gold, 0.95);
  }

  if (fight.hp <= 0){
    fight.hp = 0;
    S.phase = 'over';
    S.firing = false;
    S.winT = 1;
  }
}

function addFloat(text, x, y, col, life){
  let yy = y;
  for (const item of S.floats){
    if (item.t < 0.45 && Math.abs(item.x - x) < 34 && Math.abs(item.y - yy) < 24) yy -= 17;
  }
  S.floats.push({text, x, y:yy, col, t:0, life:life || 0.9});
}
function spawnReactFx(x, y, out){
  const col = TCOL[out] || PAL.cream;
  for (let i=0; i<12; i++){
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 110;
    S.fx.push({type:'spark', x, y, vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed-40, t:0, life:0.45+Math.random()*0.35, col});
  }
  S.fx.push({type:'ring', x, y, t:0, life:0.36, col});
  S.fx = S.fx.filter(effect => effect.type !== 'gem');
  S.fx.push({type:'gem', x, y, t:0, life:0.95, out});
}

function finishWin(){
  const level = curLevel();
  const ratio = S.timeLeft / S.timeMax;
  const st = ratio >= (level.s3 ?? 0.45) ? 3 : (ratio >= (level.s2 ?? 0.16) ? 2 : 1);
  const first = !S.stars[S.lv];
  const spice = Math.round(SPICE_OF[st] * (first ? 1 : REPLAY_RATE));
  S.save.spice += spice;
  S.save.total += spice;
  S.gain = {spice, st, first};
  S.stars[S.lv] = Math.max(S.stars[S.lv] || 0, st);
  S.starTotal = S.stars.reduce((total, stars) => total + stars, 0);
  persistSave();
  S.scene = 'win';
  S.teachIdx = -1;
  SFX.win();
}

const ENDING_LINES = [
  '账本最后一行，摊租已经结清。',
  '糍糍把金牌挂在外婆的歪招牌旁边。',
  '老周帮忙叠完了凳子，给明晚留了一张。',
  '桶里安静了，味灵们挤在一起打小呼噜。'
];
