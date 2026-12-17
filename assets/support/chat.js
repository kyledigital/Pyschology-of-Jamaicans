import {areas,help,contact,sources,callNumber} from './routes.js';
const towns={
 'port antonio':'Portland','mandeville':'Manchester','montego bay':'St. James','mo bay':'St. James','mobay':'St. James',
 'port maria':'St. Mary','morant bay':'St. Thomas','st anns bay':'St. Ann','ocho rios':'St. Ann','savanna la mar':'Westmoreland',
 'sav la mar':'Westmoreland','black river':'St. Elizabeth','may pen':'Clarendon','lucea':'Hanover','falmouth':'Trelawny',
 'spanish town':'St. Catherine','half way tree':'St. Andrew','kgn':'Kingston'
};
for(const area of Object.keys(areas))towns[area.toLowerCase().replace('.','')]=area;
const findArea=t=>Object.entries(towns).find(([key])=>(' '+t+' ').includes(' '+key+' '))?.[1];
const topics=['Somewhere to sleep','Food assistance','Help with money','School costs','University funding'];
const answer=(say,links,ideas=topics)=>({say,links,ideas});
const guide=id=>['Open support guide','/support.html'+(id?'#'+id:'')];
const call=n=>['Call '+n,callNumber(n)];
function route(t,previous){
 if(/\b(homeless(ness)?|shelters?|rough sleeping|sleeping (outside|rough|on the street)|somewhere (safe )?to (sleep|stay|live)|place (for me )?to sleep|nowhere|no where|no (place|home|house|weh)|without a home|dont have (a |any)?(home|place to stay|somewhere to stay)|put (me|mi) out|evicted|weh (fi|to) sleep|nuh have nuh weh|nuh have nuh (home|house)|need a place to stay)\b/.test(t))return 'night';
 if(/\b(unsafe (home|housing|house)|housing (support|assistance|help)|house repairs?|need (a )?(house|home|housing)|home is unsafe)\b/.test(t))return 'repair';
 if(/\b(childcare|day care|daycare)\b/.test(t))return null;
 if(/\b(no one to care|care for (my |an? )?(elderly|grandparent)|elder care|elderly care|infirmary)\b/.test(t))return 'care';
 if(/\b(school (lunch|feeding|meals?)|lunch (at|for) school)\b/.test(t))return 'meals';
 if(/\b(starving|hungry|destitute|no food|cant (afford|buy) (any )?(food|groceries)|need (help (with |getting )?)?(some )?(food|groceries|clothes|clothing)|food (aid|assistance|help|relief|support)|help (with|getting) food|nothing (to|fi) eat|nuh have (nuh )?food|nutt?en fi eat|havent eaten|poor relief)\b/.test(t))return 'food';
 if(/\b(fire|disaster|flood(ing)?|hurricane)\b/.test(t)&&/\b(help|lost|loss|damage|relief|affected|money|grant|assistance|after)\b/.test(t))return 'disaster';
 if(/\b(jamvat|jam vat|tuition (for|through) service)\b/.test(t))return 'service';
 if(/\b(slb|s l b|student(s)? loans?|loan bureau|grant in aid|grants? vs loans?)\b/.test(t))return /\b(grants?|repayable|bursary|non repayable)\b/.test(t)?'aid':'slb';
 if(['slb','aid','award','service'].includes(previous)&&/\b(grant|repay|pay (it )?back|repayment|grant or loan)\b/.test(t))return 'aid';
 if(/\b(bursar(y|ies)|tuition|university|college|tertiary|uni|uwi|utech|higher education|scholarships?)\b/.test(t)&&!/\b(bus|transport|route|map|visit|courses?|jobs?|train(ing)?)\b/.test(t))return 'award';
 if(/\b(exam fees?|cxc fees?|csec|cape fees?|exam costs?|registration fees?)\b/.test(t))return 'fees';
 if(/\b(school fees?|school costs?|school books?|school supplies|back to school|go to school|send .{0,30}school|school (aid|help|money|expenses|support|grant)|books and uniforms|uniforms?|help with (my )?school|afford school|book money|textbooks?)\b/.test(t))return 'books';
 if(/\b(one off (grant|help|expense)|urgent (money|help|expense|grant)|emergency (grant|money)|compassionate (grant|assistance)|cant pay (the |my )?(rent|bills))\b/.test(t))return 'urgent';
 if(/\b(path|financial (aid|help|assistance|trouble|difficulties|support|hardship)|low income|broke|struggling financially|money (is )?tight|help with money|no income|need (some )?money|no money|nuh have (nuh )?money|cash assistance|benefits|social assistance)\b/.test(t)&&!/\b(career path|path to|path finder|path through|path from|which path)\b/.test(t))return 'path';
 return null;
}
export function supportDesk(){
 let pending,area='';
 return t=>{
  const danger=/\b(immediate danger|in danger|being attacked|not safe (here|right now)|emergency number|need police|call police|being hurt|domestic (violence|abuse)|someone is hurting)\b/.test(t);
  const child=/\b(child abuse|child (in danger|at risk)|report abuse|abused child|abusing (a |my )?child|child protection|child is being)\b/.test(t);
  if(danger||child){
   pending=null;area='';
   return answer('In Jamaica, call the police on 119 for immediate danger. To report child abuse call 211. I can’t place a call for you.',[call('119'),call('211'),[child?'Child protection':'Jamaica Constabulary Force',sources[child?'kids':'emergency'][1]]],['Somewhere to sleep','Find support']);
  }
  const place=findArea(t);
  let id=route(t,pending);
  if(!id&&pending&&place&&t.length<62&&!/\b(beach(es)?|visit|photos?|events?|hotels?|parks?|games?|politics|jobs?|places|facts?|rivers?|falls)\b/.test(t))id=pending;
  const script=/\b(what (should|do|can) i (say|ask|tell)|what to say|what to ask|call script)\b/.test(t);
  const prep=/\b(documents?|papers|prepare|checklist|what (do i|will i) need|how (do|can) i apply|what (should|do|can) i bring)\b/.test(t);
  if(!id&&pending&&(script||prep||/^(tell me more|who do i call|number|contact|who to call|how|more|what next|where do i go|can you help|what about me|how do i qualify|am i eligible|how does it work|what about a grant)$/.test(t)))id=pending;
  if(!id){
   area='';pending=null;
   if(/\b(find support|welfare|i need help|i need support|need assistance|social services|public assistance|financial difficulties|mi need help|family support|hard times|hardship|help me please)\b/.test(t)||/^(help|help me|help please|benefit|grants?|support|can you help( me)?)$/.test(t))
     return answer('What would help today? Choose a need or type it in your own words. No name, ID or address needed.',[guide()],topics);
   return null;
  }
  pending=id;
  const row=help[id];
  const local=['night','mlss','council'].includes(row.via);
  const chosen=document.querySelector('.find-help #parish')?.value;
  area=local?(place||area||(Object.hasOwn(areas,chosen)?chosen:'')):'';
  const [office,n,info,,url]=contact(id,area);
  const options={slb:['SLB grant','PATH bursary','JAMVAT'],aid:['SLB loan','PATH bursary','JAMVAT'],award:['SLB loan','SLB grant','JAMVAT'],service:['PATH bursary','SLB loan'],books:['School meals','Exam fees','PATH'],night:['Food assistance','Housing support'],food:['Somewhere to sleep','PATH'],path:['Urgent expense','School costs','After a disaster']};
  const links=[n?call(n):[info,url],guide(id),[sources[row.refs[0]][0],sources[row.refs[0]][1]]];
  if(links[0][1]===links[2][1])links.pop();
  const prefix=area&&!office.includes(area)?area+' · ':'';
  const meaning=id==='night'?'I can’t confirm bed availability.':row.text;
  const message=script?'You can say “'+row.ask+'”':prep?row.steps.join(' ')+' Ask the office to confirm what to bring.':prefix+office+'. '+(n?info+' ':'')+meaning+(local&&!area?' You can also type just your parish.':'');
  return {...answer(message,links,[...(script?[]:['What should I say?']),...(prep?[]:['Checklist']),...(options[id]||['Find support'])]),area};
 };
}
