// Quiet, indistinct crowd murmur. No recordings, network requests or mic.
export function verandah(ctx,start){
 const pan=ctx.createStereoPanner();
 pan.pan.value=Math.sin(start*.9)*.73;
 pan.connect(ctx.destination);
 for(let i=0;i<3;i++){
  const v=ctx.createOscillator(),amp=ctx.createGain(),mouth=ctx.createBiquadFilter();
  v.type='sawtooth';mouth.type='bandpass';mouth.Q.value=3;
  const t=start+.65*i,tone=116+28*i;
  for(let j=0;j<8;j++){
   const at=t+.205*j,shape=Math.sin(3.8*j+start+i);
   v.frequency.setValueAtTime(tone+shape*13,at);
   v.frequency.linearRampToValueAtTime(tone-shape*15,at+.15);
   mouth.frequency.setValueAtTime(620+shape*225,at);
   amp.gain.setValueAtTime(0,at);
   amp.gain.linearRampToValueAtTime(.009+.004*shape,at+.064);
   amp.gain.linearRampToValueAtTime(0,at+.194);
  }
  v.connect(mouth);mouth.connect(amp);amp.connect(pan);
  v.start(t);v.stop(t+1.66);if(i===2)v.onended=()=>pan.disconnect();
 }
}
// Use only an installed English voice. Never pass game or player data to speech.
let utterance;
export function callout(line){
 try{
  const synth=window.speechSynthesis;
  if(!synth||synth.speaking||synth.pending)return;
  const voices=synth.getVoices().filter(v=>v.localService&&/^en([-_]|$)/i.test(v.lang));
  const voice=voices.find(v=>/^en[-_]JM/i.test(v.lang))||voices[0];
  if(!voice)return;
  const u=new SpeechSynthesisUtterance(line);
  u.voice=voice;u.lang=voice.lang;u.volume=.36;u.rate=1.09;
  u.onend=u.onerror=()=>{if(utterance===u)utterance=null};
  utterance=u;synth.speak(u);
 }catch{/* Feedback is always captioned. */}
}
export function silence(){
 if(utterance){window.speechSynthesis?.cancel();utterance=null}
}
