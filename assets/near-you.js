// A saved homepage preference is optional. Only named public options can cross pages.
export const parishes=['Clarendon','Hanover','Kingston','Manchester','Portland','St Andrew','St Ann','St Catherine','St Elizabeth','St James','St Mary','St Thomas','Trelawny','Westmoreland'];
export const themes={table:'What to cook',work:'Work & training',prices:'Food prices',heritage:'Stories & places',play:'Play a challenge'};
const key='lj-my-jamaica-v1';
export const defaults={topic:'table',parish:''};
function validated(raw){
 return {topic:Object.hasOwn(themes,raw?.topic)?raw.topic:defaults.topic,parish:parishes.includes(raw?.parish)?raw.parish:''};
}
let visiting;
export function useForVisit(choice){visiting=validated(choice)}
export function localParish(){return (visiting||saved())?.parish||''}
export function saved(){
 try{const v=localStorage.getItem(key);return v?validated(JSON.parse(v)):null}catch{return null}
}
export function onPreference(fn){window.addEventListener('storage',e=>{if(!e.key||e.key===key)fn()})}
export function store(v){
 try{if(!v)localStorage.removeItem(key);else localStorage.setItem(key,JSON.stringify(validated(v)));return true}catch{return false}
}
const hours=['evening','weekend','part-time','full-time'];
const goals=['all','prior','paid','business','digital','trade'];
export function cleanFilters(v={}){
 return {parish:parishes.includes(v.parish)?v.parish:'',goal:goals.includes(v.goal)?v.goal:'all',hours:hours.includes(v.hours)?v.hours:'',remote:v.remote===true};
}
export function handoff(event,v){
 if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 const preset=cleanFilters(v);
 try{sessionStorage.setItem('lj-openings-once',JSON.stringify({...preset,until:Date.now()+60000}))}catch{}
}
export const openingLink='/opportunity-guide.html#openings';
export async function openData(){
 await Promise.all([window.workBoard||import('./jobs-register.js'),window.opportunityData||import('./opportunity-matches.js')]);
 await Promise.all([window.workBoard.ready,window.opportunityData.ready]);
}
export function matches(options){
 const board=window.opportunityData;
 if(!board||board.pending||!window.workBoard?.loaded)return null;
 const v=cleanFilters(options);
 const {rows,issues}=board.listed(parishes);
 const wanted=rows.filter(r=>board.fits(r,v.goal)&&(!v.hours||[r.title,r.provider,r.place,r.parish,r.format].join(' ').toLowerCase().includes(v.hours)));
 const remote=wanted.filter(r=>r.group==='remote');
 const local=wanted.filter(r=>r.group==='local'&&(!v.parish||r.parish===v.parish));
 const entries=v.remote?remote:local;
 const jobs=entries.filter(r=>r.kind==='job').length;
 const courses=entries.filter(r=>r.kind==='course').length;
 const dates=[...new Set(entries.map(r=>r.checked).filter(Boolean))].sort();
 const date=d=>new Date(d+'T00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
 const when=dates.length?date(dates[0])+(dates.length>1?' – '+date(dates.at(-1)):''):'';
 return {entries,jobs,courses,when,remote:remote.length,partial:!!issues.length};
}
