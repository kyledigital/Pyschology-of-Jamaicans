// Only anonymous browser preferences. No IDs, audience segments or page history.
const week=7*86400000,until='lj-naci-rest-until-v1',owner='lj-book-on-shelf-v1',session='jp-brief-visits-v1';
let allowed=false,owns=false;
try{
 if(!localStorage.getItem('lj-welcome-seen')){
  sessionStorage.setItem('lj-welcome-tab','1');
  localStorage.setItem('lj-welcome-seen','1');
 }
 allowed=!sessionStorage.getItem('lj-welcome-tab');
}catch{/* No persistent preferences means no proactive commercial suggestions. */}
export function hasBook(){
 try{return owns||localStorage.getItem(owner)==='1'}catch{return true}
}
export function alreadyOwn(){
 owns=true;
 try{localStorage.setItem(owner,'1');return true}catch{return false}
}
export function canVisit(kind,host){
 if(!allowed||document.hidden||!host?.isConnected||host.closest('[inert],[hidden],[aria-hidden=true]'))return false;
 if(/\/(support|welfare|book|checkout|thank-you|suggest)(\/|\.|$)/i.test(location.pathname)||location.hash==='#buy')return false;
 if(document.querySelector('.anansi-book-invite,.yard-finale,[data-anancy-step],[data-quick-visit]'))return false;
 for(const overlay of document.querySelectorAll('dialog[open],[aria-modal=true],[role=dialog],nav [aria-expanded=true],header details[open],.fin-nav details[open],.lj-analytics section:not([hidden])')){
  if(!overlay.contains(host)&&overlay.getClientRects().length)return false
 }
 if(document.activeElement?.matches('input,textarea,select,[contenteditable=true]')||getSelection()?.type==='Range')return false;
 try{
  if(kind==='book'&&hasBook())return false;
  const expires=Number(localStorage.getItem(until));
  return Number.isFinite(expires)&&expires<=Date.now()&&!sessionStorage.getItem(session)&&!sessionStorage.getItem('jp-arcade-rest-v1')&&localStorage.getItem('jp-anansi-quiet')!=='1'
 }catch{return false}
}
export function takeBreak(){
 try{localStorage.setItem(until,String(Date.now()+week));sessionStorage.setItem(session,'1');return true}catch{return false}
}
export function onOtherVisit(clear){
 const listen=e=>{if([owner,until].includes(e.key))clear()};
 addEventListener('storage',listen);
 return ()=>removeEventListener('storage',listen)
}
