import {T,group,V,mix,smooth,clamp,box,mesh,shadow,pi,texture,seeded} from './model.js';
import {makePlayer} from './players.js';
import {lane} from './round.js';
import {yard} from './yard.js';

function carton(scene){
  const obj=group(scene),skin=texture(240,320,c=>{
    c.fillStyle='#fb4c11';c.fillRect(0,0,240,320);
    c.fillStyle='#fff238';c.beginPath();c.arc(120,195,120,0,pi*2);c.fill();
    c.fillStyle='#ff9617';c.beginPath();c.arc(114,216,67,0,pi*2);c.fill();
    c.fillStyle='#126147';c.beginPath();c.ellipse(166,151,42,15,-.65,0,pi*2);c.fill();
    c.fillStyle='#fff5be';c.fillRect(0,0,240,16);c.fillRect(0,304,240,16);
    c.save();c.translate(116,128);c.rotate(-.135);c.textAlign='center';
    c.font='900 italic 103px ANHead, sans-serif';c.strokeStyle='#071c37';c.lineWidth=18;
    c.strokeText('JUICE',0,0);c.fillStyle='#fff';c.fillText('JUICE',0,0);c.restore();
  });
  const mat=new T.MeshBasicMaterial({map:skin});
  const m=mesh(obj,new T.BoxGeometry(.174,.214,.157),mat);
  m.castShadow=true;
  box(obj,0xffebc5,0,.105,0,.17,.02,.156);
  box(obj,0xffb826,0,.12,0,.165,.018,.019);
  const halo=texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,12,64,64,64);
    g.addColorStop(0,'#fff6b4');g.addColorStop(.3,'#ffcc24af');g.addColorStop(1,'#ffc03600');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const glow=new T.Sprite(new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,depthWrite:false}));
  scene.add(glow);glow.scale.set(.63,.63,1);
  const under=shadow(scene,0,0,.39,.34,.59);
  const ribbon=group(scene),main=new T.MeshBasicMaterial({color:0xfff8b8}),edge=new T.MeshBasicMaterial({color:0xff8617});
  const streak=mesh(ribbon,new T.ConeGeometry(.042,1,8),main,0,.5,0);
  const orange=mesh(ribbon,new T.ConeGeometry(.023,.76,8),edge,.076,.38,0);
  return {obj,update(pos,spin,flight,prev,still){
    obj.position.copy(pos);
    obj.rotation.set(.29+spin*16,.08+spin*13,spin*7-.19);
    obj.scale.setScalar(flight?1.18:1);
    under.position.set(pos.x,.017,pos.z);glow.position.copy(pos);
    glow.material.opacity=flight?.59:.32;
    ribbon.visible=flight&&prev.distanceToSquared(pos)>.004;
    if(ribbon.visible){
      const dir=prev.clone().sub(pos);
      ribbon.position.copy(pos);
      ribbon.scale.y=dir.length()*(still?.41:1);
      ribbon.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());
    }
  }};
}
function dust(scene){
  const rng=seeded(32),puffs=[];
  const map=texture(64,64,c=>{
    const g=c.createRadialGradient(32,32,3,32,32,31);g.addColorStop(0,'#ffe7b0d9');g.addColorStop(1,'#ffcf7f00');
    c.fillStyle=g;c.fillRect(0,0,64,64);
  });
  for(let j=0;j<14;j++){
    const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));
    sprite.visible=false;scene.add(sprite);
    puffs.push({sprite,v:V(),age:2});
  }
  return {
    kick(x,z){
      for(const p of puffs){
        p.sprite.position.set(x+(rng()-.5)*.74,.035,z+rng()*.13);
        p.v.set((rng()-.5)*1.43,.07+rng()*.49,(rng()-.5)*.77);p.age=rng()*.12;
      }
    },
    update(dt,still){
      for(const p of puffs){
        p.age+=dt;p.sprite.visible=!still&&p.age<.58;
        if(!p.sprite.visible)continue;
        p.sprite.position.addScaledVector(p.v,dt);
        p.sprite.scale.setScalar(.14+.81*p.age);
        p.sprite.material.opacity=.66*(1-p.age/.58);
      }
    }
  };
}

export async function buildCourt(canvas,game){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.09,100);
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setClearColor(0x9bddda);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  const world=await yard(scene),roster=[2,0,1].map(i=>makePlayer(scene,i));
  let hero=roster[1],ai=[roster[2],roster[0]];
  const juice=carton(scene),smoke=dust(scene),start=V(),end=V(),pos=V(),prev=V();
  const reserve=juice.obj.clone();scene.add(reserve);reserve.visible=false;
  const target=group(scene),sight=V(),guide=group(scene);
  const beads=new T.InstancedMesh(new T.SphereGeometry(.032,8,6),
    new T.MeshBasicMaterial({color:0xffed80}),6);
  const bead=new T.Matrix4(),view=new T.Matrix4();
  guide.add(beads);beads.frustumCulled=false;
  const paint=mesh(target,new T.RingGeometry(.40,.451,48),new T.MeshBasicMaterial({color:0xfff277,side:T.DoubleSide}));
  paint.rotation.x=-pi/2;paint.position.y=.018;
  const danger=mesh(target,new T.CircleGeometry(.4,48),new T.MeshBasicMaterial({color:0xff530b,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide}));
  danger.rotation.x=-pi/2;danger.position.y=.013;
  // Only build the extra schoolmates if Survival is selected.
  let partners,starters;
  const marker=group(scene);
  const pointer=mesh(marker,new T.ConeGeometry(.146,.218,4),new T.MeshBasicMaterial({color:0xffdf39}));
  pointer.rotation.z=pi;
  const rim=mesh(marker,new T.RingGeometry(.36,.415,32),new T.MeshBasicMaterial({color:0xffed80,side:T.DoubleSide}));
  rim.rotation.x=-pi/2;rim.position.y=.02;
  function setWings(){
    if(!partners)return;
    const wing=game.wing;
    for(let k=0;k<2;k++){
      const sign=k?-1:1;
      const a=starters[k],b=partners[k];
      b.root.visible=!!wing;
      if(wing){
        a.root.position.x=-sign*1.25;
        b.root.position.x=sign*1.25;
        a.root.rotation.y=(k?pi:0)+.19;
        b.root.rotation.y=(k?pi:0)-.19;
      }else a.root.rotation.y=k?pi:0;
      ai[k]=wing===1?b:a;
    }
  }
  const players=ai.map((a,k)=>{
    a.root.rotation.y=k?pi:0;a.root.position.z=(k?1:-1)*5.36;
    return {x:0,pace:0};
  });
  let aspect=1,portrait=0,quality=1,t=0,zoom=0,shake=0,still=false;
  let shoulder=1.24,eyeHeight=2.17;
  function resize(){
    const w=Math.max(canvas.clientWidth,1),h=Math.max(canvas.clientHeight,1);
    aspect=w/h;portrait=clamp((1.27-aspect)*1.65);
    // Leave the bottom corners free for the thumb pads, even on short phones.
    shoulder=mix(h<500?1.04:1.24,.69,portrait);
    eyeHeight=2.17-portrait*clamp((765-h)/215)*.16;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,Math.sqrt(1760000/(w*h)),1.7)*quality);
    renderer.setSize(w,h,false);camera.aspect=aspect;
    camera.fov=game.throwing?Math.max(34,2*Math.atan(1.67/(7.42*aspect))*180/pi):
      mix(49,62,portrait)+Math.max(0,.48-aspect)*58;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);resize();
  const throwPose=(k,wind,fire,follow,catching,dt)=>{
    const actor=ai[k],p=players[k];
    const run=dt&&!game.wing?Math.max(-1,Math.min(1,(game.throwers[k]-p.x)/dt*.27))*(k?-1:1):0;
    p.pace+=Math.abs(game.throwers[k]-p.x)*6.28;p.x=game.throwers[k];
    if(!game.wing)actor.root.position.x=p.x;
    const low=game.kind==='low',mid=game.kind==='body';
    actor.pose({time:t,endPlayer:true,run,step:p.pace,charge:wind,release:fire,follow,
      duck:(low?.92:mid?.38:0)*(fire+follow*.55),catching});
  };
  function effect(kind){
    switch(kind){
      case 'wind':if(game.survival)setWings();break;
      case 'step': case 'jump': case 'land':smoke.kick(game.x,0);break;
      case 'hit':shake=.095;break;
      case 'tag':shake=.042;smoke.kick(game.x,0);break;
      case 'release':{
        const k=game.shooter;
        throwPose(k,0,1,0,0,0);
        ai[k].hand.getWorldPosition(start);
        end.set(2*game.target-start.x,1.18,-start.z);
        // Centre the receiving palm at the projected end of the throw.
        const other=ai[1-k];other.pose({time:t,endPlayer:true,catching:1});
        other.hand.getWorldPosition(pos);
        game.receiveTo=end.x-(pos.x-other.root.position.x);
        end.y=pos.y;end.z=pos.z;
        break;
      }
    }
  }
  // Two parabolic segments meet at the actual crossing height. Low throws
  // bounce off the yard on their way to the receiver.
  function path(u,out){
    out.lerpVectors(start,end,u);
    // Use the same crossing point as the scoring test even when the receiving
    // player's palm is slightly closer to the middle chalk line.
    if(game.wing||game.throwing||game.duel)out.z=u<.5?start.z*(1-2*u):end.z*(2*u-1);
    const y=game.kind==='high'?1.45:game.kind==='low'?.225:.856;
    if(u<=.5){
      const f=u*2;
      out.y=mix(start.y,y,f)+.51*f*(1-f);
    }else{
      const f=2*u-1;
      if(game.kind==='high'&&game.gained)out.y=mix(y,end.y,f)+.31*f*(1-f);
      else{
        const bounce=game.kind==='low'?.095:game.kind==='high'?.62:.452;
        if(f<bounce)out.y=mix(y,.128,f/bounce)+.23*f*(1-f/bounce);
        else{
          const up=(f-bounce)/(1-bounce);
          out.y=mix(.128,end.y,up)+.71*up*(1-up);
        }
      }
    }
    // The receiver picks up the deflection after the box bounces behind the player.
    if(game.wing&&u>.5){
      const bounce=game.kind==='low'?.095:game.kind==='high'?.62:.452;
      out.x=mix(out.x,ai[1-game.shooter].hand.getWorldPosition(sight).x,smooth((2*u-1-bounce)/(1-bounce)));
    }
    return out;
  }
  function render(dt,intro){
    still=document.documentElement.classList.contains('quiet');
    const g=game;
    if(g.survival&&g.stage==='idle'&&partners[0].root.visible)setWings();
    const moving=!still||!intro;
    if(moving)t+=dt;
    const h=g.clock,c=g.shooter,side=g.side;
    const flying=g.stage==='flight'||g.stage==='past';
    const u=flying?clamp((h-g.wind)/(2*g.flight)):0;
    const atRest=g.stage==='idle'||g.stage==='finished',caught=g.stage==='settle'||g.stage==='finished'||g.stage==='waiting';
    const wind=g.stage==='wind'?(g.pumping?.92*Math.sin(h/g.wind*pi*.85):h/g.wind):0;
    const liningUp=(g.throwing||g.duel)&&(g.stage==='aim'||g.stage==='idle'||g.stage==='wind');
    const charge=liningUp?mix(.55+.45*g.power,1,smooth(wind*2)):smooth((wind-.12)/.6);
    const fire=g.throwing||g.duel?smooth((wind-.32)/.68):smooth((wind-.76)/.24);
    const follow=flying?smooth(u*6):0;
    const take=flying?smooth((u-.69)/.31):caught?1-smooth((h-g.impact-g.flight)/.36):0;
    throwPose(c,charge*(1-fire),fire+(flying?1-follow:0),follow*(1-smooth((u-.25)*2.1)),0,dt);
    throwPose(1-c,0,0,0,take,dt);
    if(!flying)ai[caught?1-c:c].hand.getWorldPosition(pos);
    else {path(u,pos);path(clamp(u-.104),prev)}
    marker.visible=!!g.wing&&g.stage==='wind';
    if(marker.visible){
      marker.position.copy(ai[c].root.position);
      pointer.position.y=1.98+(still?0:.055*Math.sin(t*10));
    }
    if(g.wing){
      for(let k=0;k<2;k++){
        const mate=ai[k]===starters[k]?partners[k]:starters[k];
        mate.pose({time:t+.5*k,endPlayer:true,duck:.2,charge:(g.part===1||g.trick)&&k===c?.36:0});
      }
    }
    reserve.visible=(g.part===1||g.trick)&&!atRest;
    if(reserve.visible){
      const partner=ai[c]===starters[c]?partners[c]:starters[c];
      partner.hand.getWorldPosition(reserve.position);
      reserve.rotation.set(.18,-.15,-.32);
    }
    juice.update(pos,flying?(h-g.wind):0,flying,prev,still);
    guide.visible=g.throwing&&g.stage==='aim'&&!g.locked;
    if(guide.visible){
      for(let i=0;i<beads.count;i++){
        const a=(i+1)/9;
        bead.makeTranslation(mix(.14*side,g.target,a),mix(1.29,aimHeight(),a)+.51*a*(1-a),-side*4.7*(1-a));
        beads.setMatrixAt(i,bead);
      }
      beads.instanceMatrix.needsUpdate=true;
    }
    target.visible=!atRest&&!caught&&(guide.visible||g.stage==='wind'||g.stage==='flight');
    target.position.x=g.target;danger.material.opacity=still?.4:.44+.14*Math.sin(h*11);
    // A character facing local +Z has its own right side on -X.
    const run=Math.min(1,Math.max(-1,-side*(g.velocity*.158+(g.lean||0)*.61)));
    hero.root.position.x=g.x;
    hero.root.rotation.y=side>0?pi:0;
    hero.pose({time:t,endPlayer:false,stepT:g.stepT,stepD:-side*(g.spot*lane-g.stepFrom),run,jump:g.jump,duck:g.duck,hit:g.hit,celebrate:g.stage==='finished'&&(g.throwing?g.tags<6:g.lives)?1:0});
    // In a trio each end stays behind its own player, including on a catch.
    const back=g.throwing&&!g.catching?-side:side;
    world.update(t,g.reaction,still,aspect,back);smoke.update(dt,still);
    // A cut on the catch keeps the new throwing end visible without a spinning horizon.
    // Lateral tracking follows the player only part of the way so a sidestep reads.
    const viewX=g.x*side,dist=3.37+portrait*.37;
    const lateral=mix(1.73,.984,portrait);
    const pan=intro&&!still?.17*Math.sin(t*.57):0;
    zoom=mix(zoom,still||intro||g.throwing||!g.impact?0:Math.sin(clamp(h/g.impact)*pi)*.148,1-Math.exp(-dt*7.2));
    shake*=Math.exp(-8*dt);
    const shiver=still?0:shake*Math.sin(81*t);
    if(g.throwing){
      // Only push in once the box leaves the hand. While aiming a finger maps
      // to the same spot on the chalk line regardless of charge or motion.
      const push=still||!flying?0:.28*Math.sin(pi*u)**2;
      camera.position.set(back*(-shoulder+shiver),eyeHeight+shiver,back*(7.42-push));
      const sightHeight=intro?.64-.33*portrait*clamp((700-canvas.clientHeight)/180):.89;
      camera.lookAt(intro?-back*.91*aspect*(1-portrait):0,sightHeight,0);
      renderer.render(scene,camera);
      return;
    }
    const paired=!!g.wing;
    // Hang the marker below the HUD and leave room for the runner's feet.
    const compact=paired?clamp((685-canvas.clientHeight)/160):0;
    const cameraX=(paired?viewX*1.28-.12:viewX*.78-lateral)+pan+shiver;
    camera.position.set(cameraX*side,1.985+portrait*.26+shiver+(paired?.75:0)-compact*.17,side*(dist-zoom+(paired?.32:0)+compact*.55));
    const shift=intro?mix(-.78*aspect,.038,portrait):0;
    const forward=portrait>.5?.98:1.38;
    camera.lookAt(side*(paired?cameraX*.46:viewX*.62+shift),intro?mix(.82,.345,portrait):.85+portrait*.13+compact*(.13+.16*portrait),-side*forward);
    renderer.render(scene,camera);
  }
  // Screen X on the waist-high line through the three chalk circles.
  // Invert the perspective divide instead of treating screen pixels as metres.
  function aimAt(clientX){
    const bounds=canvas.getBoundingClientRect();
    const ndc=2*(clientX-bounds.left)/bounds.width-1;
    const m=view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements;
    return ((m[7]*.856+m[15])*ndc-m[4]*.856-m[12])/(m[0]-ndc*m[3]);
  }
  function aimHeight(){return game.kind==='low'?.225:game.kind==='high'?1.45:.856}
  function aimMark(){return sight.set(game.target,aimHeight(),0).project(camera)}
  function setRound(round){
    game=round;shake=zoom=0;
    // Rotate the three actual schoolmates. Kit and camera belong to the
    // player, while the pose and position belong to their current role.
    const first=round.first??0;
    hero=roster[(first+1)%3];hero.root.position.z=0;
    ai=[roster[(first+2)%3],roster[first]];
    ai.forEach((actor,i)=>{
      actor.root.rotation.y=i?pi:0;actor.root.position.z=(i?1:-1)*5.36;
    });
    starters=ai.slice();
    if(round.survival&&!partners){
      partners=[3,4].map((id,k)=>{
        const p=makePlayer(scene,id);
        p.root.position.z=(k?1:-1)*5.36;p.root.visible=false;
        return p;
      });
    }
    setWings();
    players.forEach((p,i)=>p.x=round.throwers[i]);
    resize();
  }
  return {effect,render,aimAt,aimMark,setRound,reduceQuality(){if(quality>.71){quality-=.15;resize()}}};
}
