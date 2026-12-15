window.dayStories=({$,scene,control,say,head,hud,proof,quiet,stamp},game)=>{
 const plate=(name,label)=>'<img class="v-plate" src="assets/roots/artwork/'+name+'.webp" alt=""><span class="story-label">'+label+'</span>';
 const button=(id,label,solid=false)=>`<button id="${id}" ${solid?'class="solid"':''}>${label}</button>`;
 const focus=id=>$(id).focus({preventScroll:true});
 const options=(list,cb)=>{control.innerHTML=list.map((t,i)=>button('choice'+i,t)).join('');list.forEach((t,i)=>$('choice'+i).onclick=()=>cb(i))};
 const stages=[
  ['Early light','Rain in the garden','Choose the feature that helps water drain away from your crop.',['pot','mound','hammock'],'mound','Raised planting mounds, or conucos, helped water drain and slowed erosion. A pot can store water, but it cannot drain a field.'],
  ['Midmorning','Bring water home','Which object can hold water for the household?',['pot','griddle','hammock'],'pot','A deep pottery vessel keeps water in. The wide, flat griddle has a different job.'],
  ['High sun','Cassava bread','You have cassava prepared for bread. Pick the broad cooking surface.',['hammock','pot','griddle'],'griddle','A griddle gives cassava bread room to spread. A fragment from White Marl survives in the Smithsonian collection.'],
  ['Evening','Rest above the ground','Find the woven object made with cotton.',['mound','hammock','pot'],'hammock','Taíno weavers worked cotton into hammocks. The English word we use today also has Taíno roots.']
 ];
 function village(i=0,move=false){
  const [time,title,question,objects,right,lesson]=stages[i];
  hud(time,(i+1)+' / 4');
  head('Taíno daily life · Imagined day',title,question);
  say('');control.innerHTML='';
  scene.dataset.plate=['garden','river','cook','rest'][i];
  scene.innerHTML=plate(scene.dataset.plate,'Imagined scene · AI');
  const names={griddle:'Griddle',pot:'Pot',mound:'Mound',hammock:'Hammock'};
  for(const [k,item] of objects.entries()){
   const b=document.createElement('button');b.className='prop';b.id=item;b.style.left=3.5+k*32+'%';b.innerHTML='<img alt="" src="assets/roots/artwork/'+item+'.webp"><span>'+names[item]+'</span>';scene.append(b);
   b.onclick=()=>{
    for(const p of scene.querySelectorAll('button')){p.disabled=true;if(p!==$(right))p.style.opacity='.64';else p.style.border='3px solid #ffca47'}
    if(!quiet())$(right).animate([{transform:'translateY(0)'},{transform:'translateY(-9px)'},{transform:'none'}],{duration:320});
    say((right===item?'That fits. ':'Look at the '+names[right].toLowerCase()+'. ')+lesson);
    if(i===stages.length-1){
     stamp();control.innerHTML='<a class="solid" id="next" href="village-notes.html#time-maima">See what happened at Maima</a>'+button('retry','Play again');$('retry').onclick=()=>village(0,true)
    }else{control.innerHTML=button('next',stages[i+1][0],true);$('next').onclick=()=>village(i+1,true)}
    focus('next');
   }
  }
  proof(['village','cotton','food','fragment','identity'],'Four scenes combine documented practices. The household, scenery and sequence are imagined. Practices varied, and Taíno identity continues today.','village-notes.html#objects','Explore the objects');
  if(move)focus(objects[0]);
 }
 village();
};
