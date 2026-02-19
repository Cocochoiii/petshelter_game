// Pet Paradise — Cute Sound Effects (Web Audio API)
let ctx=null,muted=false,bgmNode=null;
function C(){if(!ctx)ctx=new(window.AudioContext||window.webkitAudioContext)();return ctx;}

function beep(freq,dur,type='sine',vol=0.12){
  if(muted)return;try{const c=C(),o=c.createOscillator(),g=c.createGain();
  o.connect(g);g.connect(c.destination);o.type=type;o.frequency.value=freq;
  g.gain.setValueAtTime(vol,c.currentTime);g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+dur);
  o.start(c.currentTime);o.stop(c.currentTime+dur);}catch(e){}}

function notes(ns,gap=0.08){
  if(muted)return;try{const c=C();ns.forEach(([f,d,t,v],i)=>{
    const o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);
    o.type=t||'sine';o.frequency.value=f;
    g.gain.setValueAtTime(v||0.1,c.currentTime+i*gap);
    g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+i*gap+(d||0.1));
    o.start(c.currentTime+i*gap);o.stop(c.currentTime+i*gap+(d||0.1));
  });}catch(e){}}

// Cute chirpy click
export function sfxClick(){beep(800,0.05,'square',0.06);beep(1200,0.03,'sine',0.04);}
// Select tab
export function sfxSelect(){notes([[600,0.06],[800,0.08]]);}
// Action sounds
export function sfxAction(type){
  if(type==='clean')notes([[400,0.1,'sine'],[500,0.1],[600,0.1],[800,0.08]],0.06); // splash
  else if(type==='feed')notes([[300,0.08,'triangle'],[400,0.08],[350,0.1]],0.07); // munch
  else if(type==='walk')notes([[500,0.06],[600,0.06],[500,0.06],[600,0.06]],0.1); // steps
  else if(type==='heal')notes([[440,0.15,'sine'],[554,0.15],[659,0.2]],0.12); // gentle rise
  else if(type==='train')notes([[700,0.08,'square'],[800,0.06],[900,0.06],[1000,0.1]],0.06); // whistle
  else if(type==='pet')notes([[500,0.12,'sine'],[600,0.15],[550,0.2]],0.1); // purr
  else if(type==='play')notes([[600,0.06],[800,0.06],[1000,0.08],[1200,0.06]],0.05);
  else beep(600,0.08);
}
// Adoption fanfare
export function sfxAdopt(){notes([[523,0.12],[659,0.12],[784,0.15],[1047,0.25]],0.1);}
// Achievement
export function sfxAchievement(){notes([[523,0.1],[659,0.1],[784,0.1],[1047,0.15],[1319,0.25]],0.08);}
// Next day chime
export function sfxNextDay(){notes([[440,0.15,'triangle'],[554,0.15],[659,0.2],[880,0.25]],0.12);}
// Error buzz
export function sfxError(){notes([[200,0.12,'sawtooth',0.08],[150,0.15,'sawtooth',0.06]],0.1);}
// Coin
export function sfxCoin(){notes([[1200,0.06,'square',0.05],[1600,0.08,'square',0.04]],0.05);}

// BGM - gentle loop
let bgmInterval=null;
export function startBGM(){
  if(bgmInterval)return;
  const melody=[[523,0.3],[587,0.3],[659,0.4],[587,0.3],[523,0.4],[440,0.3],[494,0.3],[523,0.6]];
  bgmInterval=setInterval(()=>{if(!muted)notes(melody.map(([f,d])=>[f,d,'sine',0.03]),0.35);},12000);
  // Play once immediately
  if(!muted)notes(melody.map(([f,d])=>[f,d,'sine',0.03]),0.35);
}
export function toggleMute(){muted=!muted;if(muted&&bgmInterval){clearInterval(bgmInterval);bgmInterval=null;}else if(!muted)startBGM();return muted;}
export function sfxPet(){playNotes([[600,0.2,'sine'],[700,0.2,'sine']],0.15);}
