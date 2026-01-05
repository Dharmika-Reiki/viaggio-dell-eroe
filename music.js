/* =========================
   music.js — EROE
   Musica: MP3
   SFX: WebAudio
   ========================= */

var musicOn = false;
var audioCtx = null;

// ===== MP3 MUSIC =====
var musicEl = null;
var musicStarted = false;

function ensureMusicEl(){
  if(!musicEl){
    musicEl = new Audio("assets/musica.mp3");
    musicEl.loop = true;
    musicEl.preload = "auto";
    musicEl.volume = 0.7; // regola qui il volume musica (0..1)
  }
  return musicEl;
}

function startMusic(){
  if(!musicOn) return;
  const a = ensureMusicEl();
  a.play().then(()=>{
    musicStarted = true;
  }).catch(()=>{
    // autoplay bloccato: riprova al primo input
  });
}

function stopMusic(){
  if(musicEl){
    musicEl.pause();
    musicEl.currentTime = 0;
  }
  musicStarted = false;
}

function toggleMusic(){
  musicOn = !musicOn;
  if(musicOn) startMusic();
  else stopMusic();
}

// Avvio musica SOLO quando il gioco parte (chiamato da index.html)
function startMusicFromGameStart(){
  if(musicStarted) return;
  musicOn = true;
  startMusic();
}


// ===== SFX (WebAudio) =====
function ensureAudio(){
  if(!audioCtx){
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function hz(root, semi){
  return root * Math.pow(2, semi / 12);
}

// tone: oscillatore semplice o noise breve
function tone(freq, dur=0.09, type='square', gain=0.05){
  try{
    const ctx = ensureAudio();
    const t0 = ctx.currentTime;

    if(type === 'noise'){
      const src = ctx.createBufferSource();
      const buffer = ctx.createBuffer(
        1,
        Math.floor(ctx.sampleRate * Math.max(0.01, dur)),
        ctx.sampleRate
      );
      const data = buffer.getChannelData(0);
      for(let i=0;i<data.length;i++){
        data[i] = (Math.random()*2-1) * Math.exp(-i/(data.length*0.35));
      }
      src.buffer = buffer;

      const g = ctx.createGain();
      g.gain.setValueAtTime(gain, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      src.connect(g).connect(ctx.destination);
      src.start(t0);
      src.stop(t0 + dur);
      return;
    }

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);

    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.01);
  }catch(e){
    // mute
  }
}

// ---- SFX dispatcher ----
function sfx(kind){
  try{
    const r = 1 + ((Math.random()*0.08) - 0.04);

    if(kind==="jump"){
      tone(520*r, 0.05, "square", 0.030);
      tone(780*r, 0.06, "square", 0.020);
      return;
    }
    if(kind==="shoot" || kind==="cast"){
      tone(660*r, 0.06, "triangle", 0.028);
      tone(990*r, 0.08, "sine",     0.016);
      return;
    }
    if(kind==="pickup"){
      tone(880*r,  0.05, "square", 0.030);
      tone(1320*r, 0.06, "square", 0.020);
      return;
    }
    if(kind==="hit"){
      tone(180*r, 0.06, "noise",    0.045);
      tone(120*r, 0.07, "triangle", 0.020);
      return;
    }
    if(kind==="boss"){
      tone(140*r, 0.10, "noise",  0.055);
      tone(220*r, 0.12, "square", 0.028);
      return;
    }
    if(kind==="gate"){
      tone(440*r, 0.10, "sine", 0.020);
      tone(660*r, 0.10, "sine", 0.018);
      return;
    }
  }catch(e){
    // mute
  }
}