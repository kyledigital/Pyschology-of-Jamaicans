// The animated approach lines are drawn in illustration space. Vehicles are
// staggered for legibility and have no relationship to service frequency.
export function createIsland(canvas,land,labels){
  const c=canvas.getContext('2d'), tau=Math.PI*2;
  const routes=[];
  let width,height,scale;
  const amber='#ffce4a', cream='#fff5d6',ink='#12333c';
  const plane=new Path2D('M19 0Q18 -3 11 -3H5L-5 -17H-9L-4 -3L-13 -2L-18 -7H-20L-18 0L-20 7H-18L-13 2L-4 3L-9 17H-5L5 3H11Q18 3 19 0Z');
  const liner=new Path2D('M-16 -6H4Q13 -6 20 0Q13 6 4 6H-16Q-19 0 -16 -6Z');
  const dot=(x,y,r,fill)=>{
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill();
  };
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    if(!width||!height)return;
    scale=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
    const islandWidth=Math.min(width*.985,(height-124)*2.18);
    const factor=islandWidth/580;
    const left=(width-islandWidth)*.5,top=height*.535-factor*133;
    routes.forEach((route,i)=>{
      const p=route.place;
      const south=i>5;
      // Separate the air and sea symbols sharing a city at small widths.
      const separation=Math.max(0,1.5-factor);
      const offset=({mbj:6,'montego-bay':-6,kin:5,'port-royal':-6})[p.id]||0;
      route.end=[left+p.x*factor+offset*separation,top+p.y*factor];
      route.label=[(south?(i===6?.52:.845):(i+.5)/6)*width,south?height-34:73];
      route.el.style.left=route.label[0]+'px';route.el.style.top=route.label[1]+'px';
      route.start=[route.label[0],route.label[1]+(south?-17:17)];
      route.middle=[(route.end[0]+route.start[0])/2+(i%2?1:-1)*width*.038,route.start[1]*.64+route.end[1]*.36];
    });
    c.setTransform(scale,0,0,scale,0,0);
    // Render an unchanging basemap once for this viewport.
    const map=document.createElement('canvas');
    map.width=canvas.width;map.height=canvas.height;
    const ctx=map.getContext('2d');
    ctx.scale(scale,scale);
    ctx.strokeStyle='#fffbcc1d';
    for(let a=0;a<Math.max(width,height);a+=40){
      ctx.beginPath();ctx.moveTo(a,0);ctx.lineTo(a,height);ctx.moveTo(0,a);ctx.lineTo(width,a);ctx.stroke();
    }
    if(land.naturalWidth){
      ctx.shadowColor='#063338';ctx.shadowBlur=10;ctx.shadowOffsetY=7;
      ctx.drawImage(land,left,top,islandWidth,266*factor);
    }
    basemap=map;
  }
  let basemap;
  function motion(route,progress){
    const air=!!route.place.city;
    const colour=air?amber:cream;
    const [[x0,y0],[x1,y1],[x2,y2]]=[route.start,route.middle,route.end];
    const u=Math.min(1,progress/.82),v=1-u;
    const x=x0*v*v+2*x1*u*v+x2*u*u,y=y0*v*v+2*y1*u*v+y2*u*u;
    c.save();
    c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x1,y1,x2,y2);
    c.lineWidth=2.4;c.strokeStyle='#07394677';c.stroke();
    c.setLineDash([4,4]);c.lineWidth=1.5;c.strokeStyle=colour;c.stroke();c.setLineDash([]);
    dot(x2,y2,5.8,ink);dot(x2,y2,4,colour);
    if(u===1){
      const r=(progress-.82)/.18;
      c.globalAlpha=1-r;c.beginPath();c.arc(x2,y2,5+r*20,0,tau);c.stroke();
    }else{
      const k=Math.min(1,Math.max(.62,width/780));
      c.globalAlpha=Math.min(1,u*7,(1-u)*9);
      c.translate(x,y);
      c.rotate(Math.atan2(v*(y1-y0)+u*(y2-y1),v*(x1-x0)+u*(x2-x1)));
      c.scale(k,k);
      c.lineJoin='round';c.strokeStyle=ink;c.lineWidth=1.8;c.fillStyle=colour;
      c.shadowColor='#082f39';c.shadowBlur=3;c.shadowOffsetY=2;
      c.fill(air?plane:liner);c.stroke(air?plane:liner);
      c.shadowColor='transparent';
      if(!air){
        c.fillStyle='#278796';c.fillRect(-12,-3,20,6);
        c.fillStyle='#ff8042';c.fillRect(-9,-2,5,4);c.fillRect(-1,-2,5,4);
        c.lineWidth=1.5;c.strokeStyle='#edfff1aa';
        c.beginPath();c.moveTo(-32,-11);c.lineTo(-17,-4);c.moveTo(-32,11);c.lineTo(-17,4);c.stroke();
      }
    }
    c.restore();
    const status=progress>=.82?(air?'Landed':'Docked'):progress>.62?(air?'Landing':'Docking'):'Approaching';
    if(route.status.textContent!==status)route.status.textContent=status;
  }
  function draw(t){
    if(!basemap)return;
    c.clearRect(0,0,width,height);
    c.drawImage(basemap,0,0,width,height);
    routes.forEach((r,i)=>motion(r,(t+i*.36+.08)%1));
  }
  function setPlaces(points,select){
    routes.length=0;labels.replaceChildren();
    points.forEach((place,i)=>{
      const el=document.createElement('button');
      el.setAttribute('aria-label','Watch '+place.name+' arrival');
      if(place.city)el.dataset.air='';
      el.innerHTML='<span><b>'+(i+1)+'</b><small>'+(place.city?place.id.toUpperCase():place.name)+'</small></span>';
      el.addEventListener('click',()=>select(place));
      labels.append(el);
      routes.push({place,el,status:document.querySelector('[data-status="'+place.id+'"]')});
    });
    resize();
  }
  return {resize,draw,setPlaces};
}
