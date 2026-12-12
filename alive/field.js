// Field guides use the existing atlas camera, story rail and native dialog.
window.attachFieldGuide=function(ctx){
'use strict';
const {$,all,root,short,sheet,links,refs,showLayer,openStory,openSheet,closeStory,frame,xy}=ctx;
const {sites,forest,bird}=window.ALIVE,{beaches,lots}=window.GUIDE;
const transect=window.SECTION,{land}=transect, last=land.length-1;
const ground=['Copernicus DEM · surface model','https://registry.opendata.aws/copernicus-dem/','2021 release · resampled'];
const trees=['ESA WorldCover v200 · class 10','https://doi.org/10.5281/zenodo.7254221','2021 · pixels grouped in 0.005° cells'];
const crowns=['Source: Hansen/UMD/Google/USGS/NASA',''+transect.source,'2000 · Global Forest Change v1.12'];
const distance=i=>(i*transect.step*111.2).toFixed(1);
const button=(name,attributes)=>'<button '+attributes+'>'+name+'</button>';
const sourceLine=(text,url)=>'<a target="_blank" rel="noopener" href="'+url+'">'+text+'</a>';
const stamp=text=>'<div class="stamp">'+text+'</div>';
const rangeEnd=distance(last);
const [x0,y0]=xy([transect.lon,transect.lat]);
const survey=$('survey');
survey.style.left=x0+'px';survey.style.top=y0+'px';survey.style.height=last*transect.step*610+'px';
let step=-1, cursor=0, timer=0, selectedBeach=0, weekday=2;
const steps=[
 ['High ground','land','Near Holywell','Height above sea level · metres'],
 ['Tree cover','living','Where trees grow','Land classed as trees · ESA 2021'],
 ['Canopy','living','Under the canopy','Canopy closure · Hansen 2000'],
 ['Park','protect','Inside the gold line','Blue and John Crow Mountains · OSM 2026'],
 ['Bird','living','The doctor bird','Broad habitat · no sightings mapped'],
 ['Coast','land','A day by the sea','Harmony Beach Park · Montego Bay']
];
const profileDefs=[
 ['Height','m','High ground','Sea level',1350,'#ffcf5d'],
 ['Tree cover','%','More tree cover','Less',100,'#a6dd89'],
 ['Canopy','%','Denser','Sparser',100,'#ffa68e']
];
function readProfile(){
 const value=land[cursor][step],def=profileDefs[step],position=100*cursor/last;
 const label=value==null||value<0?'No data':(step===0?'≈ '+(Math.round(value/10)*10).toLocaleString('en-US')+' m':value+'%');
 const location=cursor===0?'Near Holywell':cursor===last?'Near the coast':distance(cursor)+' km south';
 survey.style.setProperty('--point',position+'%');
 survey.lastElementChild.textContent=label;
 $('plot-value').textContent=label;$('plot-place').textContent=location;
 $('plot-line').setAttribute('x1',300*cursor/last);$('plot-line').setAttribute('x2',300*cursor/last);
 $('plot-dot').setAttribute('cx',300*cursor/last);$('plot-dot').setAttribute('cy',78-72*Math.max(0,value)/def[4]);
 $('sample').setAttribute('aria-valuetext',location+', '+def[0]+' '+label);
}
function profile(j){
 const def=profileDefs[j],path=land.map((v,i)=>(i?'L':'M')+(300*i/last).toFixed(2)+','+(78-72*Math.max(v[j],0)/def[4]).toFixed(2)).join('');
 return '<div class="profile" style="--tint:'+def[5]+'"><div><strong id="plot-value"></strong><span id="plot-place"></span></div>'+
 '<svg viewBox="0 0 300 82" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6H300M0 42H300M0 78H300" stroke="#fff6" stroke-dasharray="3 5"/>'+
 '<path d="'+path+'V78H0Z" fill="var(--tint)" opacity=".3"/><path class="trace" d="'+path+'" pathLength="1" stroke="var(--tint)" stroke-width="2.6" fill="none"/>'+
 '<line id="plot-line" y1="1" y2="80" stroke="#fff6cd" stroke-dasharray="3 2" stroke-width="1.2"/><circle id="plot-dot" r="4" stroke="#fff7d8" stroke-width="2" fill="#c84823"/></svg>'+
 '<input aria-label="Move south along the '+def[0].toLowerCase()+' profile" type="range" min="0" max="'+last+'" value="'+cursor+'" id="sample">'+
 '<div><span>Holywell</span><span>'+rangeEnd+' km · Coast</span></div></div>';
}
const chapters=[
 ()=>'<p class="lead">Slide south from the mist forest to the sea. Watch the land dip, rise and fall again.</p>'+profile(0)+
 '<p class="caption">A straight slice through the hills. It follows no road or river. Heights are approximate surface readings, including trees and buildings.</p>'+refs([ground,sites.holywell.sources[0],sites.holywell.locator]),
 ()=>'<p class="lead">Green shows how much land in each square the satellite classed as tree cover.</p>'+profile(1)+
 '<div class="share"><b>'+forest.value+'%</b><span>of mainland Jamaica was classed as forest in 2023.</span></div>'+
 '<p class="caption">The Forestry Department excludes bamboo and urban trees. The 2021 map can count tree crops. These figures answer different questions.</p>'+refs([trees,forest.source]),
 ()=>'<p class="lead">Picture looking down from above. How much of the ground did branches and leaves hide?</p>'+profile(2)+
 '<p>This 2000 estimate counts plants taller than 5 metres. Darker purple means more cover.</p><p class="caption">A historical view. Comparing it to the 2021 tree map cannot tell us how much forest changed.</p>'+refs([crowns,['Data methods and research','https://doi.org/10.1126/science.1244693','Land pixels averaged per 0.005° square. Open water excluded.']]),
 ()=>'<p class="lead">Holywell sits inside Blue and John Crow Mountains National Park. The protected land reaches across four parishes.</p>'+
 '<div class="park-strip"><img src="assets/blue-hills.svg" alt=""><b>St. Andrew<br>St. Mary<br>Portland<br>St. Thomas</b></div>'+
 '<p>The line follows the national park. Green hills outside it may have other protections.</p>'+button('Explore Holywell','class="action" data-place="holywell"')+refs([sites.holywell.sources[0],sites.holywell.sources[1]]),
 ()=>'<div class="bird-art"><img src="assets/doctor-bird.svg" alt="Illustrated male doctor bird with two long tail feathers"></div><p class="lead">Jamaica’s national bird lives in forests and gardens. Watch for the male’s two trailing feathers.</p>'+
 '<p>Even a garden with nectar-rich flowers can feed this hummingbird. The Blue Mountains are part of its broad habitat.</p><p class="caption">The illustration shows no sighting or nest.</p>'+refs(bird.sources),
 ()=>'<div class="bay-art"><img src="assets/bay-park.svg" alt="Illustration of a coastal park"></div><p class="lead">Now jump west to Montego Bay. At Harmony Beach Park the grounds and the swimming beach keep different hours.</p>'+
 button('Check beach access','class="action" data-open="beach"')+button('Visit Harmony Beach Park','class="crumb" data-place="harmony"')+
 '<p class="caption">This city park is a separate stop on the north coast, far from the end of our south-coast profile.</p>'+refs([sites.harmony.sources[0],sites.harmony.locator])
];
function stop(){
 clearInterval(timer);timer=0;
 if($('play-tour')){$('play-tour').textContent='Play';$('play-tour').setAttribute('aria-pressed','false')}
}
function leave(){
 if(step===-1)return;
 stop();step=-1;delete root.dataset.stage;root.classList.remove('touring');$('field-label').hidden=true;
 $('journey').removeAttribute('aria-current');
 showLayer('land');
}
function control(){
 if(!$('play-tour'))return;
 if(root.classList.contains('still'))stop();
 $('play-tour').disabled=root.classList.contains('still');
 $('play-tour').title=$('play-tour').disabled?'Turn on motion for automatic playback':'Advance every 10 seconds';
}
function tour(n,playing=false){
 if(!playing)stop();
 if(n>=steps.length){closeStory();return}
 const focus=document.activeElement,inside=$('content').contains(focus),refocus=inside?focus.id:'';
 const initial=step<0;
 if(initial)cursor=0;
 step=n;root.dataset.stage=n;root.classList.add('touring');$('journey').setAttribute('aria-current','step');
 const [,layer,title,legend]=steps[n];
 showLayer(layer,n===2?'canopy':null);
 const dots=steps.map(([label],i)=>button('0'+(i+1),'data-tour="'+i+'" id="chapter-'+i+'" aria-label="'+(i+1)+' · '+label+'"'+(n===i?' aria-current="step"':''))).join('');
 const controls='<div class="tour-tools">'+stamp('Mountain to coast · '+(n+1)+' / 6')+
 '<nav aria-label="Jump to a stop">'+dots+'</nav><div>'+
 button('Back','id="prev-stop"'+(n===0?' disabled':''))+button(timer?'Pause':'Play','id="play-tour" aria-pressed="'+!!timer+'"')+
 button(n===5?'Finish':'Next','id="next-stop"')+'</div></div>';
 openStory('tour',controls+'<article class="stop"><h2>'+title+'</h2>'+chapters[n]()+'</article>',initial);
 $('field-label').hidden=false;
 $('field-label').innerHTML='<b>'+legend+'</b>'+(n===1||n===2?'<span>0% <i></i> 100%</span>':'')+(n===2?'<small>Source: Hansen/UMD/Google/USGS/NASA</small>':'');
 $('prev-stop').onclick=()=>tour(n-1);$('next-stop').onclick=()=>tour(n+1);
 $('play-tour').onclick=()=>{
  if(timer){stop();return}
  timer=setInterval(()=>{if(step>=5||sheet.open||document.hidden){stop();return} tour(step+1,true);if(step===5)stop()},10000);
  if(step===5)tour(0,true);
  $('play-tour').textContent='Pause';$('play-tour').setAttribute('aria-pressed','true');
 };
 control();
 if(n<3){
  readProfile();
  $('sample').oninput=e=>{stop();cursor=Number(e.target.value);readProfile()};
 }
 if(n<3)frame([x0,y0+last*transect.step*305],short.matches?Math.min(4.9,1650/$('waters').clientWidth):4.1);
 else if(n===3)frame([1184,319],short.matches?2.35:1.95);
 else if(n===4)frame([768,328],1);
 else frame(xy(sites.harmony.geometry.coordinates),short.matches?2.8:2);
 if(!initial&&inside)($(refocus)?.disabled||!$(refocus)?$('next-stop'):$(refocus)).focus({preventScroll:true});
 if(short.matches&&!playing){
    const top=n<3?$('scene').offsetTop-4:0;
    window.scrollTo({top,behavior:'instant'});
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-tour]');
 if(b){if(sheet.open)sheet.close();tour(Number(b.dataset.tour))}
});
$('content').addEventListener('focusin',e=>{if(e.target.closest('article.stop'))stop()});
$('content').addEventListener('pointerdown',e=>{if(e.target.closest('article.stop'))stop()});


const weekdays=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function beachPanel(id){
 const start=beaches.findIndex(v=>v.id===id);if(start!==-1)selectedBeach=start;
 $('sheet-content').innerHTML='<div class="overline">Four coastal stops · Selected visiting terms</div>'+
 '<div class="choose" role="group" aria-label="Choose a beach">'+beaches.map((s,i)=>button(s.place,'data-bay="'+i+'"')).join('')+
 '</div><section id="bay"></section>';
 all('[data-bay]').forEach((b,i)=>b.onclick=()=>{selectedBeach=i;renderBay()});
 renderBay();
}
function renderBay(){
 const beach=beaches[selectedBeach];
 all('[data-bay]').forEach((b,i)=>b.setAttribute('aria-pressed',i===selectedBeach));
 $('bay').innerHTML='<div><div class="bay-art"><img alt="" src="assets/'+beach.art+'.svg"></div>'+
 stamp(beach.place+' · '+beach.town+' · '+beach.asOf)+stamp('01 · Entrance')+'<h3>'+beach.road+'</h3><p>'+beach.entrance+'</p>'+
 '<p class="caption">Illustrated view. Exact gate position and access today are unverified.</p></div>'+
 '<div>'+stamp('02 · Usual admission')+'<h3>'+beach.fee+'</h3><p>'+beach.terms+'</p>'+
 (beach.days?'<div class="week" role="group" aria-label="Check the normal schedule">'+weekdays.map((d,i)=>button(d.slice(0,3),'data-day="'+i+'" aria-label="'+d+'"')).join('')+'</div>'+
 '<div class="times" id="hours" role="status"></div>':'')+
 stamp('03 · Ownership')+'<p>'+beach.owner+'</p>'+stamp('04 · Documented access')+'<p>'+beach.right+'</p></div>'+
 '<div class="bay-end"><p class="caption">Check with the operator before setting out. Weather, swimming conditions and temporary closures are outside this guide.</p>'+
 (beach.id!=='cave'?button('See this place on the map','class="action" data-place="'+(beach.id==='park'?'harmony':beach.id)+'"'):'')+refs(beach.sources)+'</div>';
 all('[data-day]').forEach((b,i)=>b.onclick=()=>{weekday=i;hours()});if(beach.days)hours();
}
function hours(){
 const beach=beaches[selectedBeach];
 all('[data-day]').forEach((b,i)=>b.setAttribute('aria-pressed',i===weekday));
 $('hours').innerHTML='<span>'+weekdays[weekday]+' · usual hours</span>'+(beach.grounds?'<div>Park <b>'+beach.grounds+'</b></div>':'')+'<div>Beach <b>'+(beach.days[weekday]?beach.beach:'Closed')+'</b></div>';
}
// Cylindrical equal-area, standard parallel 16 degrees. All three viewBoxes are 270 km across.
const rad=Math.PI/180,k=Math.cos(16*rad),R=6371.0088;
function coast(country){
 const rings=country.rings.map(r=>r.map(([lon,lat])=>[R*lon*rad*k,-R*Math.sin(lat*rad)/k]));
 const mid=axis=>{const a=rings.flat().map(p=>p[axis]);return (Math.min(...a)+Math.max(...a))/2};
 const x0=mid(0),y0=mid(1);
 const path=rings.map(r=>'M'+r.map(([x,y])=>(135+x-x0).toFixed(2)+','+(64+y-y0).toFixed(2)).join('L')+'Z').join('');
 return '<div class="isle"><strong>'+country.name+'</strong><svg viewBox="0 0 270 135" aria-hidden="true">'+
 '<path fill="none" stroke="#84d9bf45" stroke-width="15" d="'+path+'"/><path fill="#ffc968" stroke="#ffefb3" stroke-width="1.6" d="'+path+'"/>'+
 '<path d="M110 121v6h50v-6" stroke="#fff5d9" stroke-width="2.2" fill="none"/></svg><span>50 km</span></div>';
}
const format=(indicator,code)=>Number.isFinite(indicator.values[code])?indicator.values[code].toLocaleString('en-US',{minimumFractionDigits:indicator.decimals,maximumFractionDigits:indicator.decimals}):'Not verified';
function lensPanel(){
 const {countries,indicators,year}=window.LENS;
 const label=['Land area','Forest share','People per km²'];
 const dataSources=indicators.map(t=>'<p>'+sourceLine(t.name,t.source)+' · '+sourceLine('Definition',t.meta)+'<br>'+t.credit+' · '+t.year+' · '+sourceLine(t.license,t.licenseUrl)+'</p>').join('');
 const mapSources=countries.map(c=>'<p>'+sourceLine(c.name,c.source)+' · '+c.year+' · '+c.credit+' · '+sourceLine('Original',c.origin)+' · '+sourceLine(c.license,c.licenseUrl)+'</p>').join('');
 $('sheet-content').innerHTML='<div class="overline">Three islands · One scale · '+year+' figures</div>'+
 '<div class="triptych">'+countries.map(coast).join('')+'</div>'+
 '<p class="caption">All three maps use the same scale. Islands are centred separately. The gaps between them are for display.</p>'+
 '<div class="choose" role="group" aria-label="Compare a measure">'+indicators.map((t,i)=>button(label[i],'data-series="'+i+'"')).join('')+'</div>'+
 '<div role="status" aria-atomic="true" id="comparison"></div>'+
 '<p class="caption">Beach access records differ, so we don’t rank them. These figures cover land only. No protected land and sea totals are combined.</p>'+
 '<details class="sources"><summary>Definitions and map credits</summary>'+
 '<h3>World Development Indicators</h3>'+dataSources+'<h3>Country outlines</h3><p>Equal-area projection with a standard parallel at 16° N. Each scale bar marks 50 km at that parallel. Coastlines simplified for display.</p>'+mapSources+'</details>';
 function compare(j){
  const measure=indicators[j],maximum=[12000,100,700][j];
  all('#sheet [data-series]').forEach((b,i)=>b.setAttribute('aria-pressed',i===j));
  $('comparison').innerHTML='<div class="values">'+countries.map(c=>{
    const v=measure.values[c.code];
    return '<div><span>'+c.name+'</span><strong>'+format(measure,c.code)+(j===1?'%':'')+'</strong><div class="bar"><i style="--value:'+(Number.isFinite(v)?100*v/maximum:0)+'%"></i></div></div>';
  }).join('')+'</div><p><b>'+measure.year+' · '+measure.unit+'</b> &nbsp;'+measure.definition+'</p>'+
  (j===1?'<p class="caption">The 47.9% in the island guide is Jamaica’s separate 2023 mainland assessment. Its definition and year differ. The two estimates cannot show a trend.</p>':'')+
  '<div class="citation">'+sourceLine('World Bank · '+measure.name,measure.source)+'<span>Bars from 0 to '+maximum.toLocaleString('en-US')+' '+measure.unit+'</span></div>';
 }
 all('#sheet [data-series]').forEach((b,i)=>b.onclick=()=>compare(i));compare(1);
}
function housing(){
 return '<div class="housing">'+stamp('Spanish Town · Housing')+'<h3>Cherry Gardens</h3><b class="tag">'+lots.status+'</b><p><strong>'+lots.value+' people</strong> received serviced lots on 15 April 2026.</p><p class="caption">This records prepared land. '+lots.limits+'</p>'+sourceLine(lots.source[0]+' · '+lots.source[2],lots.source[1])+'</div>';
}
if(location.pathname.startsWith('/alive/')){
 document.querySelector('.brand').href='../pulse.html';
 document.querySelector('footer').insertAdjacentHTML('afterbegin','<div class="atlas-links"><a href="../">The book</a><a href="../life-costs.html">What Life Costs</a></div>');
 $('routes').insertAdjacentHTML('beforeend','<div class="return"><a href="../">The book</a><a href="../life-costs.html">What Life Costs</a></div>');
}
return {stop,leave,control,beachPanel,lensPanel,housing,tour};
};
