/* ===================== 音频：合成 BGM + 音效（无外部资源） ===================== */
const AU = {
  ctx:null, master:null, mg:null, sg:null,
  musicOn:true, sfxOn:true,
  track:'', step:0, next:0, tmr:null
};

const TRACKS = {
  night:{bpm:78,  root:146.83, mel:'5.3.7.5.3.8.7.5.', bass:'0.......5.......', hat:'..1...1...1...1.', kick:'1.......1.......', swing:0},
  cook: {bpm:104, root:196.00, mel:'0.2.4.7.4.2.5.4.', bass:'0.0.5.5.3.3.5.5.', hat:'.1.1.1.1.1.1.1.1.', kick:'1..1..1.1..1...', swing:0.02},
  boss: {bpm:120, root:110.00, mel:'0.0.3.0.5.3.2.0.', bass:'0...0...6...6...', hat:'.1.1.1.1.1.1.1.1.', kick:'1.1.1..1.1.1..1.', swing:0.02},
  end:  {bpm:70,  root:174.61, mel:'7.5.3.5.7.8.5.3.', bass:'0.......3.......', hat:'', kick:'1...............', swing:0}
};
const SCALE = [0,2,3,5,7,8,10,12,14,15,17,19];

function audioInit(){
  if (AU.ctx){ if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  try { AU.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){ AU.ctx = null; }
  if (!AU.ctx) return;
  AU.master = AU.ctx.createGain(); AU.master.gain.value = 0.9; AU.master.connect(AU.ctx.destination);
  AU.mg = AU.ctx.createGain(); AU.mg.gain.value = AU.musicOn ? 0.85 : 0; AU.mg.connect(AU.master);
  AU.sg = AU.ctx.createGain(); AU.sg.gain.value = AU.sfxOn ? 1 : 0; AU.sg.connect(AU.master);
  AU.next = AU.ctx.currentTime + 0.05;
  if (AU.tmr) clearInterval(AU.tmr);
  AU.tmr = setInterval(audioTick, 28);
  const t = AU.track; AU.track = '';
  setMusic(t || 'night');
}

function setMusic(name){
  if (AU.track === name) return;
  AU.track = name;
  AU.step = 0;
  if (AU.ctx) AU.next = AU.ctx.currentTime + 0.06;
}

function voicePluck(freq, t, dur, vol, type){
  const o = AU.ctx.createOscillator(), g = AU.ctx.createGain(), f = AU.ctx.createBiquadFilter();
  o.type = type || 'triangle';
  o.frequency.setValueAtTime(freq, t);
  f.type = 'lowpass'; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(900, t+dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t+0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
  o.connect(f); f.connect(g); g.connect(AU.mg);
  o.start(t); o.stop(t+dur+0.03);
}
function voiceBass(freq, t, dur, vol){
  const o = AU.ctx.createOscillator(), g = AU.ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t+0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
  o.connect(g); g.connect(AU.mg);
  o.start(t); o.stop(t+dur+0.03);
}
function voiceHat(t, vol){
  const len = Math.max(1, Math.floor(AU.ctx.sampleRate * 0.035));
  const buf = AU.ctx.createBuffer(1, len, AU.ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i=0;i<len;i++) d[i] = (Math.random()*2-1) * (1 - i/len);
  const src = AU.ctx.createBufferSource(); src.buffer = buf;
  const f = AU.ctx.createBiquadFilter(); f.type='highpass'; f.frequency.value=6500;
  const g = AU.ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(AU.mg); src.start(t);
}
function voiceKick(t, vol){
  const o = AU.ctx.createOscillator(), g = AU.ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(130, t);
  o.frequency.exponentialRampToValueAtTime(46, t+0.14);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t+0.18);
  o.connect(g); g.connect(AU.mg);
  o.start(t); o.stop(t+0.2);
}

function audioTick(){
  if (!AU.ctx || !AU.track || !AU.musicOn) return;
  const T = TRACKS[AU.track];
  if (!T) return;
  const stepDur = 60 / T.bpm / 4;
  while (AU.next < AU.ctx.currentTime + 0.18){
    const i = AU.step % 16;
    const sw = (i % 2 === 1) ? (T.swing || 0) : 0;
    const at = AU.next + sw;
    const mel = T.mel[i], bass = T.bass[i], hat = T.hat[i], kick = T.kick[i];
    if (mel && mel !== '.'){
      const deg = SCALE[parseInt(mel, 10) % SCALE.length];
      voicePluck(T.root * Math.pow(2, deg/12), at, stepDur*1.9, 0.052, 'triangle');
    }
    if (bass && bass !== '.'){
      const deg = SCALE[parseInt(bass, 10) % SCALE.length];
      voiceBass(T.root/2 * Math.pow(2, deg/12), at, stepDur*3.2, 0.075);
    }
    if (hat === '1') voiceHat(at, 0.010);
    if (kick === '1') voiceKick(at, 0.075);
    AU.step++;
    AU.next += stepDur;
  }
}

/* ---- 音效 ---- */
const SFX = {
  ensure(){ audioInit(); },
  tone(freq, dur, type, vol, slideTo, delay){
    if (!AU.sfxOn) return;
    if (!AU.ctx) audioInit();
    if (!AU.ctx) return;
    const t0 = AU.ctx.currentTime + (delay||0);
    const o = AU.ctx.createOscillator(), g = AU.ctx.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0+dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol||0.06, t0+0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0+dur);
    o.connect(g); g.connect(AU.sg);
    o.start(t0); o.stop(t0+dur+0.02);
  },
  noise(dur, vol, delay, hz){
    if (!AU.sfxOn) return;
    if (!AU.ctx) audioInit();
    if (!AU.ctx) return;
    const t0 = AU.ctx.currentTime + (delay||0);
    const len = Math.max(1, Math.floor(AU.ctx.sampleRate * dur));
    const buf = AU.ctx.createBuffer(1, len, AU.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i=0;i<len;i++) d[i] = (Math.random()*2-1) * (1 - i/len);
    const src = AU.ctx.createBufferSource(); src.buffer = buf;
    const f = AU.ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value = hz || 1500; f.Q.value = 1.2;
    const g = AU.ctx.createGain(); g.gain.value = vol||0.05;
    src.connect(f); f.connect(g); g.connect(AU.sg); src.start(t0);
  },
  pick(){ this.tone(660, 0.05, 'triangle', 0.03); },
  swap(){ this.tone(520, 0.045, 'triangle', 0.028); this.tone(780, 0.05, 'triangle', 0.022, null, 0.035); },
  place(){ this.tone(430, 0.07, 'triangle', 0.04, 620); },
  merge(){ this.tone(520, 0.09, 'triangle', 0.06, 780); this.tone(780, 0.12, 'triangle', 0.045, 1040, 0.06); },
  combine(){ this.tone(720, 0.09, 'triangle', 0.05); this.tone(1080, 0.13, 'triangle', 0.04, 1440, 0.06); },
  chain(n){ const f = 880 * Math.pow(1.18, Math.max(0,(n||1)-1)); this.tone(f, 0.10, 'triangle', 0.045); this.tone(f*1.5, 0.12, 'sine', 0.03, null, 0.05); },
  crack(){ this.noise(0.18, 0.09, 0, 2400); this.tone(180, 0.16, 'sawtooth', 0.05, 90); },
  amp(){ this.tone(880, 0.10, 'sine', 0.06, 1320); this.tone(1320, 0.16, 'sine', 0.035, 1760, 0.06); },
  cancel(){ this.noise(0.16, 0.045); this.tone(300, 0.15, 'sawtooth', 0.025, 120); },
  coin(){ this.tone(1180, 0.06, 'square', 0.03); this.tone(1560, 0.10, 'square', 0.025, null, 0.05); },
  star(){ this.tone(1320, 0.10, 'sine', 0.04); this.tone(1760, 0.14, 'sine', 0.03, null, 0.07); this.tone(2093, 0.20, 'sine', 0.02, null, 0.14); },
  win(){
    [523, 659, 784, 1046].forEach((n,i)=> this.tone(n, 0.24, 'triangle', 0.05, null, i*0.10));
    this.tone(1318, 0.44, 'sine', 0.028, null, 0.42);
  },
  lose(){
    [392, 330, 262].forEach((n,i)=> this.tone(n, 0.3, 'triangle', 0.045, null, i*0.14));
  },
  ui(){ this.tone(760, 0.035, 'square', 0.02); },
  nope(){ this.tone(220, 0.10, 'square', 0.035, 160); }
};

Object.defineProperty(SFX, 'on', {
  get(){ return AU.sfxOn; },
  set(v){ AU.sfxOn = !!v; if (AU.sg) AU.sg.gain.value = v ? 1 : 0; saveAudio(); }
});
function toggleMusic(){
  AU.musicOn = !AU.musicOn;
  if (AU.mg) AU.mg.gain.value = AU.musicOn ? 0.85 : 0;
  saveAudio();
}
function saveAudio(){
  try { localStorage.setItem('chuanyw_audio', JSON.stringify({m:AU.musicOn, s:AU.sfxOn})); } catch(e){}
}
function loadAudio(){
  try {
    const o = JSON.parse(localStorage.getItem('chuanyw_audio') || 'null');
    if (o){ AU.musicOn = o.m !== false; AU.sfxOn = o.s !== false; }
  } catch(e){}
}
