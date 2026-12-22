// Artist hashes select an existing panel rather than a native anchor. Keep
// the listener's place in this guide when returning from that panel.
(()=>{
  const story=document.querySelector('.sound-story');
  if(!story)return;
  let visit;
  story.addEventListener('click',e=>{
    const link=e.target.closest('a[href^="#"]');
    if(!link||!/^#(icon-|era-|music-icons)/.test(link.hash)||e.button!==0||
       e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    visit={link,from:location.hash,top:link.getBoundingClientRect().top,keyboard:e.detail===0};
  });
  window.addEventListener('hashchange',e=>{
    if(!visit)return;
    const {link,from,top,keyboard}=visit;
    if(location.hash===from&&/^#(icon-|era-|music-icons)/.test(new URL(e.oldURL).hash)){
      visit=null;
      requestAnimationFrame(()=>{
        if(location.hash!==from)return;
        const y=link.getBoundingClientRect().top;
        const target=Math.min(Math.max(0,top),Math.max(0,innerHeight-link.offsetHeight));
        if(Math.abs(y-target)>2)window.scrollBy({top:y-target,behavior:'instant'});
        link.focus({preventScroll:true});
      });
    }else if(keyboard&&location.hash===link.hash){
      const name=document.getElementById(link.hash==='#music-icons'?'era-title':'era-artist');
      if(name){name.tabIndex=-1;name.focus({preventScroll:true})}
    }
  });
})();

// The same original two bars in two arrangements. No track samples or requests.
(()=>{
  const desk=document.querySelector('#dub-mix .sound-console');
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!desk||!Audio)return;
  const meter=desk.querySelector('.sound-meter');
  const status=desk.querySelector('[role="status"]');
  for(let i=0;i<32;i++){
    const bar=document.createElement('span');
    bar.style.setProperty('--level',.25+.68*Math.abs(Math.sin(i*.63)*Math.cos(i*.16)));
    bar.setAttribute('aria-hidden','true');
    meter.append(bar);
  }
  function bars(ctx,dub){
    const rate=ctx.sampleRate, length=6*rate;
    const buffer=ctx.createBuffer(1,length,rate), samples=buffer.getChannelData(0);
    const beat=.75, tau=Math.PI*2;
    const tone=(step,hz,duration,gain,voice)=>{
      let seed=97+Math.round(step*1000),prev=0;
      const start=Math.round(rate*step*beat);
      const len=Math.min(Math.round(duration*rate),length-start);
      for(let i=0;i<len;i++){
        const t=i/rate,phase=t*tau*hz;
        const env=Math.min(1,t/.004,(len-i)/(.016*rate))*Math.exp(-3*t/duration);
        let wave;
        if(voice==='hat'){
          seed=(seed*16807)%2147483647;
          const x=seed/1073741824-1;
          wave=x-prev;
          prev=x;
        }else if(voice==='bass')wave=Math.sin(phase)+.42*Math.sin(2*phase)+.12*Math.sin(3*phase);
        else if(voice==='kick')wave=Math.sin(phase+9*(1-Math.exp(-70*t)));
        else if(voice==='rim')wave=Math.sin(phase)*.7+Math.sin(phase*1.65)*.35;
        else wave=Math.sin(phase)+.36*Math.sin(phase*2)+.23*Math.sin(phase*3);
        samples[start+i]+=gain*wave*env;
      }
    };
    for(let bar=0;bar<8;bar+=4){
      // The bass and the drum pattern stay in place when the keys drop away.
      const root=bar===0?55:73.416;
      for(const [at,ratio,len] of [[0,1,.58],[.76,1.5,.26],[1,2,.44],[2.5,1.5,.42],[3.22,1.19,.32],[3.5,1,.36]])
        tone(bar+at,root*ratio,len,.23,'bass');
      tone(bar+2,63,.28,.32,'kick');
      tone(bar+2,518,.095,.18,'rim');
      for(let i=0;i<8;i++)tone(bar+i*.5,0,i===7?.15:.081,i%2?.056:.028,'hat');
      const chord=bar===0?[330,440,523.25]:[293.66,349.23,440];
      for(let i=0;i<4;i++){
        if(dub && i)continue;
        for(const note of chord)tone(bar+i+.5,note,.158,.068,'keys');
      }
      if(dub){
        for(let j=1;j<=5;j++){
          const delay=j*.75;
          for(const note of chord)tone(bar+.5+delay,note,.22,.065*.65**j,'keys');
          tone(bar+2+delay,518,.14,.17*.59**j,'rim');
        }
      }else{
        for(const [at,n] of [[.24,2],[1.24,1],[1.73,0],[2.78,1],[3.24,0]])
          tone(bar+at,chord[n],.32,.08,'lead');
      }
    }
    return buffer;
  }
  let ctx,current,request=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // Show the actual outgoing spectrum, with the motion setting checked mid-play.
  function meterFrame(){
    if(!current)return;
    const {analyser,levels}=current;
    if(document.body.classList.contains('animated')&&!reduced.matches){
      analyser.getByteFrequencyData(levels);
      for(let i=0;i<meter.children.length;i++){
        const bin=Math.round((Math.pow(1.20,i)-1)*.77);
        const value=Math.min(1,Math.max(levels[bin],levels[bin+1])/202);
        meter.children[i].style.transform='scaleY('+(.1+value*.9)+')';
      }
    }else for(const bar of meter.children)bar.style.removeProperty('transform');
    current.frame=requestAnimationFrame(meterFrame);
  }
  function stop(message){
    request++;
    if(current){
      const {source,level,frame}=current;
      cancelAnimationFrame(frame);
      for(const bar of meter.children)bar.style.removeProperty('transform');
      current=null;
      source.onended=null;
      const t=ctx.currentTime;
      level.gain.setTargetAtTime(0,t,.006);
      source.stop(t+.035);
    }
    meter.classList.remove('is-active');
    desk.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));
    status.textContent=message||'Tap to play a 6-second example.';
  }
  async function play(button){
    const selected=button.getAttribute('aria-pressed')==='true';
    stop();
    if(selected)return;
    const token=request;
    const dub=button.dataset.mix==='dub';
    try{
      ctx ||= new Audio();
      if(ctx.state!=='running')await ctx.resume();
      if(token!==request||document.hidden)return;
      const source=ctx.createBufferSource(),level=ctx.createGain();
      source.buffer=bars(ctx,dub);
      const analyser=ctx.createAnalyser();
      analyser.fftSize=1024;
      analyser.smoothingTimeConstant=.68;
      source.connect(level).connect(analyser).connect(ctx.destination);
      current={source,level,analyser,levels:new Uint8Array(analyser.frequencyBinCount)};
      const detail=dub?'Keys drop out. Hear the echo?':'Hear the short offbeat chords?';
      status.textContent=dub?'Echo on. Tap Dub mix to stop.':'Keys in. Tap Band mix to stop.';
      button.setAttribute('aria-pressed','true');
      meter.classList.add('is-active');
      source.onended=()=>{if(current?.source===source)stop(detail)};
      source.start();
      meterFrame();
    }catch{stop('Audio is unavailable in this browser.')}
  }
  desk.addEventListener('click',event=>{
    const button=event.target.closest('button[data-mix]');
    if(button)play(button);
  });
  window.addEventListener('pagehide',()=>stop());
  window.addEventListener('hashchange',()=>stop());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  document.addEventListener('click',e=>{
    if(current&&!desk.contains(e.target)&&e.target.closest('a,button,summary'))stop();
  });
  desk.hidden=false;
})();
