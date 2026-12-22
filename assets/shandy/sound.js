// Original synthesised yard sounds. Only create the audio graph on explicit play.
import {seeded} from './model.js';
export function soundscape(ctx){
  const output=ctx.createGain(),rng=seeded(233);
  output.gain.value=.64;output.connect(ctx.destination);
  const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=noise.getChannelData(0);
  for(let j=0;j<samples.length;j++)samples[j]=rng()*2-1;
  function note(t,type,f,end,duration,volume,pan=0,q=1.1){
    const gain=ctx.createGain(),stereo=ctx.createStereoPanner();
    stereo.pan.value=pan;stereo.connect(output);gain.connect(stereo);
    let source,freq;
    if(type==='air'){
      source=ctx.createBufferSource();source.buffer=noise;source.loop=true;
      const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=q;
      freq=filter.frequency;source.connect(filter);filter.connect(gain);
    }else{
      source=ctx.createOscillator();source.type=type;freq=source.frequency;source.connect(gain);
    }
    freq.setValueAtTime(f,t);freq.exponentialRampToValueAtTime(end,t+duration);
    const attack=Math.min(.12,duration*(type==='air'?.24:.08));
    gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume,t+attack);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    source.start(t);source.stop(t+duration+.008);
    source.onended=()=>{stereo.disconnect();gain.disconnect();source.disconnect()};
  }
  function ambience(t){
    note(t,'air',900,430,5.3,.056,-.31,.62);note(t,'air',360,970,6.6,.071,.52,.9);
    if(rng()>.22){
      const side=rng()>.5?.68:-.66;
      note(t+.18,'sine',1920,2620,.154,.031,side);
      note(t+.32,'sine',2410,1910,.24,.025,side);
    }
  }
  function cue(k,pan=0,t=ctx.currentTime){
    const n=(type,f,g,d,v,delay=0,side=pan,q)=>note(t+delay,type,f,g,d,v,side,q);
    if(k==='wind')n('triangle',472,433,.142,.19);
    if(k==='start'||k==='resume'){
      n('sine',840,1121,.16,.23);n('sine',1260,1482,.27,.135,.115);
    }else if(k==='step'||k==='land'||k==='jump'){
      n('sine',157,49,.13,k==='land'?.55:.31);
      n('air',1390,520,.21,.37);n('air',3822,1620,.11,.15,.034);
    }else if(k==='duck'||k==='load')n('air',1290,620,.22,.26);
    else if(k==='release'){
      n('air',2640,842,.109,.46);n('triangle',288,105,.11,.25);
      n('air',450,2675,.48,.38,.077,pan,.86);
    }else if(k==='hit'){
      n('sine',167,43,.41,.61);n('air',1312,210,.203,.64);n('triangle',313,111,.34,.18,.128);
    }else if(k==='catch'){
      n('sine',218,70,.105,.27);n('air',2281,430,.129,.27);
    }else if(k==='clear'||k==='close'){
      n('air',2171,349,.213,.37);n('sine',696,704,.175,.146,.032);
      n('sine',1052,1064,.31,.16,.132);
      if(k==='close')n('sine',1392,1388,.36,.15,.215);
      for(let j=0;j<9;j++)n('air',1430+rng()*630,823,.11,.159,.12+j*.04,1.7*rng()-.85);
    }else if(k==='finish'||k==='out'){
      const melody=k==='finish'?[523,659,784,1047]:[392,310,261];
      melody.forEach((f,i)=>n('triangle',f,f*1.016,.44,.18,i*.118));
    }else if(k==='edge')n('triangle',120,98,.09,.13);
  }
  return {cue,ambience};
}
