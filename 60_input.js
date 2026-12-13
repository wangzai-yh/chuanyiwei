/* ===================== 点按、拖动与键盘 ===================== */
let SEL = -1;

function toLocal(ev){
  const bounds = canvas.getBoundingClientRect();
  return {x:(ev.clientX - bounds.left) * W / bounds.width, y:(ev.clientY - bounds.top) * H / bounds.height};
}
function inRect(point, rect){
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}
function magHit(point){
  if (point.y < LAY.magY || point.y > LAY.magY + LAY.magH) return -1;
  const fromLeft = point.x - MAG_X0;
  const pitch = MAG_SW + MAG_GAP;
  const i = Math.floor(fromLeft / pitch);
  return i >= 0 && i < MAG_MAX && fromLeft - i * pitch <= MAG_SW ? i : -1;
}
function canArrange(i){
  if (!canAct() || !S.mag[i]) return false;
  const step = currentTeach();
  return !step || (step.do === 'swap' && step.slots.includes(i));
}
function swapSlots(a, b){
  [S.mag[a], S.mag[b]] = [S.mag[b], S.mag[a]];
  SEL = -1;
  SFX.swap();
  if (currentTeach()?.do === 'swap' && S.mag[3] === '水') advanceTeach();
}
function selectSlot(i){
  if (!canArrange(i)) return;
  if (SEL === i){
    SEL = -1;
    SFX.ui();
  } else if (canArrange(SEL)){
    swapSlots(SEL, i);
  } else {
    SEL = i;
    SFX.ui();
  }
}
function beginDrag(ev, p, i){
  if (!canArrange(i)) return;
  S.drag = {pointerId:ev.pointerId, mi:i, start:p, point:null, to:-1, previous:SEL};
  SEL = i;
  canvas.setPointerCapture(ev.pointerId);
}
function onMove(ev){
  const drag = S.drag;
  if (!drag || drag.pointerId !== ev.pointerId || !canAct()) return;
  const p = toLocal(ev);
  if (!drag.point && Math.hypot(p.x - drag.start.x, p.y - drag.start.y) < 7) return;
  const i = magHit(p);
  drag.point = p;
  drag.to = i !== drag.mi && canArrange(i) ? i : -1;
}
function onUp(ev){
  const drag = S.drag;
  if (!drag || drag.pointerId !== ev.pointerId) return;
  const p = toLocal(ev);
  const moved = drag.point || Math.hypot(p.x - drag.start.x, p.y - drag.start.y) >= 7;
  const dest = magHit(p);
  S.drag = null;
  SEL = drag.previous;
  if (!canArrange(drag.mi)) return;
  if (moved && dest !== drag.mi && canArrange(dest)) swapSlots(drag.mi, dest);
  else if (!moved || dest === drag.mi) selectSlot(drag.mi);
}
function cancelDrag(ev){
  if (!S.drag || (ev && S.drag.pointerId !== ev.pointerId)) return;
  SEL = S.drag.previous;
  S.drag = null;
}
function showLevels(i = S.lv){
  S.scene = 'levels';
  S.tab = LEVELS[i].ch - 1;
  S.paused = false;
  S.showBook = false;
}
function showBook(){
  S.showBook = true;
  S.bookTab = 0;
}
function onDown(ev){
  if (!ev.isPrimary || ev.button !== 0 || S.drag) return;
  ev.preventDefault();
  const p = toLocal(ev);
  const hit = name => inRect(p, BTNS[name]);
  audioInit();

  if (S.showBook){
    if (hit('bookClose')) { S.showBook = false; SFX.ui(); return; }
    for (let i=0; i<3; i++){
      if (inRect(p, bookTabRect(i))){ S.bookTab = i; SFX.ui(); return; }
    }
    return;
  }
  if (S.paused){
    if (hit('pResume')) { S.paused = false; SFX.ui(); }
    else if (hit('pBook')) { showBook(); SFX.ui(); }
    else if (hit('pMusic')) { toggleMusic(); SFX.ui(); }
    else if (hit('pSfx')) { SFX.on = !AU.sfxOn; SFX.ui(); }
    else if (hit('pRetry')) { resetLevel(); SFX.ui(); }
    else if (hit('pLevels')) { showLevels(); SFX.ui(); }
    else if (curLevel().teach && hit('pTeach')) { resetLevel(true); SFX.ui(); }
    return;
  }
  if (S.bagOpen){
    if (hit('bagClose') || hit('bagOk')) { S.bagOpen = false; SFX.ui(); return; }
    for (let i=0; i<ITEMS.length; i++){
      if (inRect(p, bagRowRect(i))) { toggleBag(ITEMS[i].id); return; }
    }
    return;
  }
  if (S.scene === 'intro'){
    if (hit('introSkip')) { finishIntro(); SFX.ui(); return; }
    const story = INTRO[S.introIdx];
    const line = story.lines[S.introLine];
    if (S.introCh < line.t.length){ S.introCh = line.t.length; SFX.pick(); return; }
    if (S.introLine + 1 < story.lines.length){ S.introLine++; S.introCh = 0; }
    else if (S.introIdx + 1 < INTRO.length){ S.introIdx++; S.introLine = 0; S.introCh = 0; S.introFade = 0; }
    else finishIntro();
    SFX.ui();
    return;
  }
  if (S.scene === 'title'){
    if (hit('titleGo')){
      if (S.stars.every(star => star > 0)) showLevels(0);
      else {
        S.lv = nextPlayable();
        if (S.lv === 0) goLevel(0);
        else openChapter();
      }
      SFX.ui();
    } else if (hit('titleIntro')) { startIntro(); SFX.ui(); }
    else if (hit('titleMusic')) { toggleMusic(); SFX.ui(); }
    else if (hit('titleSfx')) { SFX.on = !AU.sfxOn; SFX.ui(); }
    else if (hit('titleBag')) { S.bagOpen = true; SFX.ui(); }
    else if (hit('titleLevels')) { showLevels(nextPlayable()); SFX.ui(); }
    else if (hit('titleStove')) { S.scene = 'stove'; S.stoveFrom = 'title'; SFX.ui(); }
    else if (hit('titleReset')){
      if (S.confirmReset > 0){ clearSave(); S.confirmReset = 0; toast('存档已清空'); }
      else { S.confirmReset = 3; toast('再点一次确认清档'); }
      SFX.nope();
    }
    return;
  }
  if (S.scene === 'levels'){
    if (hit('lvBack')) { S.scene = 'title'; SFX.ui(); return; }
    if (hit('lvStove')) { S.scene = 'stove'; S.stoveFrom = 'levels'; SFX.ui(); return; }
    for (let i=0; i<CHAPTERS.length; i++){
      if (inRect(p, lvTabRect(i))) { S.tab = i; SFX.ui(); return; }
    }
    const levels = LEVELS.filter(level => level.ch === S.tab+1);
    for (let i=0; i<levels.length; i++){
      if (inRect(p, lvRowRect(i))) { goLevel(LEVELS.indexOf(levels[i])); SFX.ui(); return; }
    }
    return;
  }
  if (S.scene === 'stove'){
    if (hit('stBack')) { S.scene = S.stoveFrom; SFX.ui(); return; }
    if (hit('stBag')) { S.bagOpen = true; SFX.ui(); return; }
    for (let i=0; i<UPGRADES.length; i++){
      if (inRect(p, stoveBuyRect(i))) { buyUpgrade(UPGRADES[i].id); return; }
    }
    return;
  }
  if (S.scene === 'chapter'){
    if (hit('chapterBag')) { S.bagOpen = true; SFX.ui(); }
    else if (hit('chapterGo')) { goLevel(S.lv); SFX.ui(); }
    else if (hit('chapterBack')) { showLevels(); SFX.ui(); }
    return;
  }
  if (S.scene === 'ending'){
    if (hit('endingBack')) { S.scene = 'title'; SFX.ui(); }
    return;
  }
  if (S.scene === 'win'){
    if (hit('winNext')) { nextLevel(); SFX.ui(); }
    else if (hit('winLevels')) { showLevels(); SFX.ui(); }
    else if (hit('winRetry')) { goLevel(S.lv); SFX.ui(); }
    return;
  }

  if (hit('sound')) { SFX.on = !AU.sfxOn; SFX.ui(); return; }
  if (S.winT < 0){
    if (hit('loseRetry')) { resetLevel(); SFX.ui(); }
    else if (hit('loseBook')) { showBook(); SFX.ui(); }
    else if (hit('loseLevels')) { showLevels(); SFX.ui(); }
    return;
  }
  if (S.phase === 'over') return;
  if (hit('pause')) { S.paused = true; SEL = -1; SFX.ui(); return; }

  const step = currentTeach();
  if (step){
    if (S.firing) return;
    if (hit('teachSkip')) { finishTeach(); SEL = -1; SFX.ui(); }
    else if (step.do === 'swap') beginDrag(ev, p, magHit(p));
    else if (step.do === 'fire' && hit('fire')) fireAll();
    else if (step.do === 'tap' && inRect(p, TEACH_NOTE)) advanceTeach();
    return;
  }
  if (hit('bell') && bagHas('bell') && !S.bellUsed && canAct()){
    S.mag = rollMag();
    S.fireIdx = S.mag.length - 1;
    S.bellUsed = true;
    S.reloadAnim = 0.28;
    SEL = -1;
    toast('铃一响，换一串新料');
    SFX.pick();
  } else if (hit('fire')) fireAll();
  else if (hit('hint')) { S.hintOn = S.hintOn > 0 ? 0 : 10; SFX.ui(); }
  else if (hit('reset')) { resetLevel(); SFX.ui(); }
  else beginDrag(ev, p, magHit(p));
}

function onKey(ev){
  if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat) return;
  if (ev.key === 'Escape'){
    if (S.showBook) S.showBook = false;
    else if (S.bagOpen) S.bagOpen = false;
    else if (S.scene === 'intro') finishIntro();
    else if (S.scene === 'battle' && S.phase !== 'over'){
      cancelDrag();
      SEL = -1;
      S.paused = !S.paused;
    } else return;
    ev.preventDefault();
    return;
  }
  if (!canAct() || S.drag) return;
  if (ev.key === ' ' || ev.key === 'Enter'){
    ev.preventDefault();
    const step = currentTeach();
    if (step?.do === 'tap') advanceTeach();
    else if (!step || step.do === 'fire') fireAll();
  } else if (/^[1-6]$/.test(ev.key)){
    ev.preventDefault();
    selectSlot(MAG_MAX - Number(ev.key));
  } else if (ev.key.toLowerCase() === 'r' && !currentTeach()) resetLevel();
}

/* ===================== 时间推进 ===================== */
let lastT = 0;

function update(dt){
  S.t += dt;
  S.toastT = Math.max(0, S.toastT - dt);
  S.confirmReset = Math.max(0, S.confirmReset - dt);
  if (AU.ctx){
    let music = 'night';
    if (S.scene === 'battle' || S.scene === 'win') music = S.fight.mob === 'boss' ? 'boss' : 'cook';
    else if (S.scene === 'ending') music = 'end';
    setMusic(music);
  }
  if (S.scene === 'intro'){
    const line = INTRO[S.introIdx].lines[S.introLine];
    S.introFade = Math.min(1, S.introFade + dt*3.2);
    S.introCh = Math.min(line.t.length, S.introCh + dt*30);
    return;
  }
  if (S.scene !== 'battle' || S.paused || S.showBook || S.bagOpen) return;

  S.shake = Math.max(0, S.shake - dt);
  S.flash = Math.max(0, S.flash - dt);
  S.hintOn = Math.max(0, S.hintOn - dt);
  S.reloadAnim = Math.max(0, S.reloadAnim - dt);
  S.lockT = Math.max(0, S.lockT - dt);
  for (const p of S.fx){
    p.t += dt;
    if (p.type === 'spark'){
      p.x += p.vx*dt;
      p.y += p.vy*dt;
      p.vy += 180*dt;
    }
  }
  S.fx = S.fx.filter(p => p.t < p.life);
  for (const float of S.floats) float.t += dt;
  S.floats = S.floats.filter(float => float.t < float.life);

  if (S.winT > 0){
    S.winT = Math.max(0, S.winT - dt);
    if (S.winT === 0) finishWin();
    return;
  }
  if (S.phase === 'over') return;

  if (S.firing){
    S.fireT -= dt;
    if (S.fireT <= 0){
      S.fireT += FIRE_GAP;
      shootOne();
      if (S.phase === 'over') return;
      if (S.fireIdx < 0){
        S.firing = false;
        S.phase = 'aim';
        if (currentTeach()?.do === 'fire') advanceTeach();
        S.mag = rollMag();
        S.fireIdx = S.mag.length - 1;
        S.reloadAnim = 0.28;
        S.lockT = RELOAD_T;
        SFX.ui();
      }
    }
  }

  if (currentTeach()) return;
  S.guestT = Math.max(0, S.guestT - dt);
  S.timeLeft = Math.max(0, S.timeLeft - dt);
  if (S.timeLeft === 0){
    S.phase = 'over';
    S.winT = -1;
    S.firing = false;
    S.loseMsg = '这一炉的时间到了，客人还差几口。';
    cancelDrag();
    SEL = -1;
    SFX.lose();
    return;
  }
  const fight = S.fight;
  if (stepTwin(fight, dt)){
    const cold = fight.twinState === '冻';
    addFloat(cold ? '换到冷面' : '换到热面', LAY.targetX, LAY.targetY - 44, ELEM[cold ? '冰' : '水'].l, 0.9);
    SFX.ui();
  }
  const boss = fight.mob === 'boss';
  if (fight.mob === 'glutton' || (boss && fight.hp <= fight.hp0 * 0.5)){
    const period = boss ? 4 : 3;
    fight.regenT += dt;
    if (fight.regenT >= period){
      fight.regenT -= period;
      const amount = Math.min(fight.hp0 - fight.hp, boss ? 3 : 2);
      if (amount > 0){
        fight.hp += amount;
        addFloat('消化 ' + amount + ' 点', LAY.targetX, LAY.targetY - 38, '#e8cfa3', 0.85);
      }
    }
  }
}

function loop(ts){
  if (!lastT) lastT = ts;
  const dt = Math.min(0.075, (ts - lastT) / 1000);
  lastT = ts;
  update(dt);
  render();
  requestAnimationFrame(loop);
}
function boot(){
  canvas = document.getElementById('game');
  fitCanvas();
  loadAudio();
  loadSave();
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', cancelDrag);
  canvas.addEventListener('lostpointercapture', cancelDrag);
  window.addEventListener('keydown', onKey);
  window.addEventListener('blur', () => {
    cancelDrag();
    if (S.scene === 'battle' && S.phase !== 'over') S.paused = true;
  });
  document.getElementById('boot').style.display = 'none';
  requestAnimationFrame(loop);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once:true});
else boot();
