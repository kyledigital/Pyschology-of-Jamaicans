(()=>{
'use strict';
// No state, network or storage. Money calculations use integer Jamaican cents.
// Daily costs are multiplied by actual days for the month, never by an assumed four weeks.
const JA = (() => {
  const moneyPattern = /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/;
  const text = s => String(s ?? '').trim();
  const normal = s => text(s).replaceAll(',','');
  function cash(raw) {
    const s = text(raw);
    if (!moneyPattern.test(s)) return null;
    const [d,c=''] = normal(s).split('.');
    const n = Number(d)*100 + Number(c.padEnd(2,'0'));
    return Number.isSafeInteger(n) && n <= 9999999999 ? n : null;
  }
  const count = (raw,lo,hi) => /^\d+$/.test(text(raw)) && +raw >= lo && +raw <= hi ? Number(raw) : null;
  // A half-hour for example can be entered as 0.5. Round a fraction of a cent only once.
  const time = (raw,max) => /^\d+(?:\.\d{1,2})?$/.test(text(raw)) && Number(raw) > 0 &&
      Number(raw) <= max ? Math.round(Number(raw)*100) : null;
  const fmt = cents => (cents<0?'−':'')+'J$'+(Math.abs(cents)/100).toLocaleString('en-JM',
      {minimumFractionDigits:cents%100===0?0:2,maximumFractionDigits:2});
  const centsHint = 'Enter J$0 to J$99,999,999.99. Use numbers only, with up to two decimal places.';
  const countHint = (a,b) => 'Enter a whole number from '+a+' to '+b+'.';
  function parse(data, fields) {
    const missing=[], errors={}, values={};
    for (const [k,parse,hint] of fields) {
      if (!text(data[k])) {missing.push(k);continue}
      const n=parse(data[k]);
      if (n===null) errors[k]=hint;
      else values[k]=n;
    }
    return {missing,errors,values,valid:!missing.length && !Object.keys(errors).length};
  }
  function quote(data) {
    const item = parse(data,[
      ['qty',x=>count(x,1,10000),countHint(1,10000)],
      ['supplies',cash,centsHint],['other',cash,centsHint],
      ['time',x=>time(x,744),'Enter the hours for this job or batch, up to 744. For 30 minutes use 0.5.'],
      ['rate',cash,centsHint],['ask',cash,centsHint]
    ]);
    if(!item.valid)return item;
    const {qty,supplies,other,time:hours,rate,ask}=item.values;
    const costs=supplies+other, pay=Math.round(hours*rate/100), target=costs+pay;
    const income=qty*ask, after=income-costs, net=income-target;
    return {...item,costs,pay,target,income,after,net,
      floor:Math.ceil(target/qty),breakeven:Math.ceil(costs/qty),
      hourly:Math.round(after*100/hours), units:target===0?0:ask?Math.ceil(target/ask):null};
  }
  function offer(data) {
    const item = parse(data,[
      ['take',cash,centsHint],
      ['days',x=>count(x,1,31),countHint(1,31)],
      ['hours',x=>time(x,24),'Enter the hours per workday, up to 24. Use 7.5 for 7 hours 30 minutes.'],
      ['mins',x=>count(x,0,1439),countHint(0,1439)],
      ['fare',cash,centsHint], ['extra',cash,centsHint], ['monthly',cash,centsHint]
    ]);
    const {take,days,hours,mins,fare,extra,monthly}=item.values;
    if (hours*60+mins*100 > 144000) {
      item.valid=false;
      item.errors.mins='Work and travel together cannot be more than 24 hours a day.';
    }
    if(!item.valid)return item;
    const commute=days*fare, other=days*extra+monthly, left=take-commute-other, travel=mins*days;
    const totalMinutes=days*(hours*60/100+mins);
    return {...item,commute,other,left,travel,totalMinutes,hourly:Math.round(left*60/totalMinutes)};
  }
  function compare(a,b) {
    if(!a.valid||!b.valid)return null;
    return {cash:b.left-a.left,minutes:b.totalMinutes-a.totalMinutes,commute:b.travel-a.travel};
  }
  // Compare take-home cash only. No assumptions about alternative routes or actual fares.
  function fareLimit(a,b) {
    if(!a.valid||!b.valid)return null;
    const beforeFare=b.values.take-b.other-a.left;
    return beforeFare<0?null:Math.floor(beforeFare/b.values.days);
  }
  // Expected sales help cover the full batch. A particular customer might buy only one.
  function order(q,raw){
    const qty=text(raw)?count(raw,1,10000):1;
    if(qty===null)return {error:countHint(1,10000)};
    if(!q.valid)return {};
    return {qty,unit:q.values.ask,total:qty*q.values.ask};
  }
  return {text,cash,fmt,offer,quote,compare,fareLimit,order};
})();

// Reviewed against the parish library pages on 18 Dec 2026. Use published first telephone numbers.
// This is a phone list for enquiries. It does not describe attendance or operating status.
const networks = [
 ['Clarendon','May Pen','902-6294','clarendon'],
 ['Hanover','Lucea','956-2205','hanover'],
 ['Kingston','Tom Redcam Drive, Kingston 5','926-3310','kingston-st-andrew'],
 ['Manchester','Mandeville','962-2972','manchester'],
 ['Portland','Port Antonio','993-2793','portland'],
 ['St Andrew','Tom Redcam Drive, Kingston 5','926-3310','kingston-st-andrew'],
 ['St Ann','St Ann’s Bay','972-2660','st-ann'],
 ['St Catherine','1 Red Church Street','648-1216','st-catherine'],
 ['St Elizabeth','Black River','965-2270','st-elizabeth'],
 ['St James','Montego Bay','952-4185','st-james'],
 ['St Mary','Port Maria','994-2213','st-mary'],
 ['St Thomas','Morant Bay','982-2326','st-thomas'],
 ['Trelawny','Falmouth','954-3306','trelawny'],
 ['Westmoreland','Savanna-la-Mar','955-2795','westmoreland']
];
const jlsUrl=slug=>'https://www.jls.gov.jm/'+slug+'-parish-library/';
const webLinks={
  heart:'https://www.heart-nsta.org/for-job-seekers-trainees/',
  jbdc:'https://www.jbdc.net/services/business-advisory-services/'
};
const stories=[
 {route:'cv',face:'tash',title:'A first CV',hook:'Tash helped at a school fair.',
  setup:'She took food orders on her phone. She’s applying for her first customer service job. Which line gives a better picture of her work?',
  answers:['I work well with people.','I recorded orders and checked each collection with the kitchen team.'],
  yes:1,why:'The second line shows how she kept orders straight. School, community and family work can all show a skill. Name your real role.',
  action:'See Tash’s CV'},
 {route:'quote',face:'roy',title:'The last four lunches',hook:'Roy cooked 20 lunches but sold 16.',
  setup:'He spent J$8,000 on the full batch and wants J$2,400 for his time. What price per lunch would cover both if he sells only 16?',
  answers:['J$520 each','J$650 each'],yes:1,
  why:'J$10,400 divided by 16 is J$650. J$520 only works if all 20 sell. Unsold lunches still cost money.',
  action:'Try Roy’s numbers'},
 {route:'jobs',face:'fitz',title:'Two job offers',hook:'Fitz gets offered J$6,000 more a month.',
  setup:'The new job adds J$400 a day in travel for 20 days. Everything else costs the same. Which job leaves more cash?',
  answers:['The original job','The new job'],yes:0,
  why:'The extra fare comes to J$8,000 a month. That leaves J$2,000 less, even with the higher pay. Benefits and travel time matter too.',
  action:'Compare the offers'}
];
const tools={
 cv:{face:'tash',title:'Make my CV',hint:'Use real experience from school, the community, a family business or a job.',show:'See my CV',doc:'CV',
    demo:{name:'Tash Bennett',position:'Customer service assistant',where:'School food fair · Volunteer',period:'June 2026',task:'Recorded lunch orders and checked collections with the kitchen team.',impact:'Kept a written list so the next volunteer could see who was still waiting.',skills:'Customer service, order tracking, team handover',training:'School business project · 2026'}},
 quote:{face:'roy',title:'Price my work',hint:'Try one job or a full batch. Test what happens if fewer people buy.',show:'See my price',doc:'Estimate',
    demo:{product:'Lunch boxes',qty:'16',supplies:'7000',other:'1000',time:'4',rate:'600',ask:'550',scope:'Delivery is separate.',handover:'Pickup at the cookshop at noon on Friday.'}},
 jobs:{face:'fitz',title:'Compare jobs',hint:'See how travel, care and other work costs change what you take home.',show:'Compare the offers',doc:'Job comparison',
    demo:{a_take:'105000',a_days:'20',a_hours:'8',a_mins:'50',a_fare:'500',a_extra:'300',a_monthly:'0',
      b_take:'111000',b_days:'20',b_hours:'8',b_mins:'100',b_fare:'900',b_extra:'300',b_monthly:'0'}}
};
const quizExamples=[
 ['Family shop','Recorded orders, packed items and checked payments against receipts.'],
 ['Community team','Organised practice sessions and confirmed attendance with players.'],
 ['School project','Planned the group’s tasks and presented the results to the class.'],
 ['Creative work','Edited short videos and added captions for a community event.']
];

// Four standalone pages for a group, an individual or a shared computer.
function worksheets(){
 const tag=n=>['tag','EACH ONE, TEACH ONE  /  '+n+' OF 4'];
 const ask=(title,n=1)=>[['label',title],...Array.from({length:n},()=>['line',''])];
 return [
  tag(1),['title','My first CV'],['sub','Start with one thing you have actually done.'],
  ['p','Think of a school fair, a family shop, a community team or paid work. A volunteer role counts as experience. Describe it honestly.'],
  ...ask('1    What kind of job am I looking for?'),
  ...ask('2    Where did I help, what was my role and when was it?'),
  ...ask('3    What did I do? Start with an action like organised, prepared or checked.',2),
  ...ask('4    What changed or who benefited? Only use figures I can explain.',2),
  ...ask('5    Which skills does this show? What training have I done?',2),
  ['h','Teach it forward'],
  ['p','Compare “I work well with people” with “I recorded orders and checked collections with the kitchen team.” Which gives you a clearer picture of the work? Why?'],
  ['fine','Use fictional details with a group. On your own copy, add your name and a way for an employer to reach you. Leave out ID and bank numbers. Check spelling before you apply.'],
  ['fine','Career support     www.heart-nsta.org/for-job-seekers-trainees/     ·     learnjamaica.com/next-move.html'],
  ['page'],tag(2),['title','Price my work'],['sub','Use Jamaican dollars. Choose one job or a whole batch.'],
  ['p','Roy spends J$8,000 to make 20 lunches and wants J$2,400 for his time. He expects to sell only 16. How much per lunch would cover both?'],
  ...ask('1    What am I making or doing? How many will I actually sell? Use 1 for one job.'),
  ...ask('2    Total costs for the whole job or batch, even the items that do not sell'),
  ...ask('3    Hours of work multiplied by what I want to earn per hour'),
  ...ask('4    Add lines 2 and 3. Divide by expected sales. Round up to the nearest cent.'),
  ...ask('5    My quoted price multiplied by expected sales, less costs and pay for my time'),
  ...ask('6    What changes if one fewer item sells, or a supply costs more?'),
  ['h','Check the example'],
  ['p','J$8,000 plus J$2,400 is J$10,400. Divide by 16 to get J$650 each. At J$520 each, Roy would have to sell all 20 to cover his target. These are practice amounts.'],
  ['fine','Check packaging, transport, utilities and other costs you may have missed. Actual sales can vary. Confirm the scope and any fees before sending an estimate.'],
  ['fine','Business advice     www.jbdc.net     ·     learnjamaica.com/life-toolkit.html#earn-more'],
  ['page'],tag(3),['title','Compare two jobs'],['sub','Use the same month for both offers.'],
  ['p','Fitz is offered an extra J$6,000 in monthly take-home pay. Travel would cost J$400 more each workday. Would he have more money left after 20 workdays?'],
  ['pair','1   Take-home pay for the month'],
  ['pair','2   Number of days worked'],
  ['pair','3   Return fare and extra daily costs multiplied by workdays'],
  ['pair','4   Other monthly work expenses, such as childcare or data'],
  ['pair','5   Pay minus lines 3 and 4. What stays in my pocket?'],
  ['pair','6   Monthly work hours plus travel hours'],
  ...ask('What else matters to me? Consider safety, training, benefits and time with family.'),
  ['h','Check the example'],
  ['p','J$400 times 20 is J$8,000. The extra pay covers only J$6,000. With everything else the same, the new job would leave Fitz J$2,000 less.'],
  ['fine','Practice figures only. Check the actual shifts and costs. Count each cost once.'],
  ['fine','Job Board     learnjamaica.com/find-opportunities.html     ·     learnjamaica.com/money-life.html'],
  ['page'],tag(4),['title','Need a computer?'],['sub','Start with your parish library.'],
  ['p','Jamaica Library Service lists free computer and internet access. Call before travelling. Ask which branch has a workstation, what ID to bring and what printing costs.'],
  ['h','Parish contacts     /     Jamaica Library Service'],
  ...networks.map(([parish,place,phone])=>['p',parish+'     ·     '+place+'     ·     876-'+phone]),
  ['fine','Published contacts checked 18 December 2026. We have not confirmed access, hours or working phone lines. Kingston and St Andrew share a network. Source     www.jls.gov.jm/programmes-services/'],
  ['h','On a shared device'],
  ['p','Use the example to practise. Clear your private entries, close tabs, remove your downloaded files and check the printer tray before you go.'],
  ['h','Ask a librarian'],
  ['p','“Good day. Is anyone helping people write a first CV or running beginner computer classes? Which branch should I call?” Ask about membership and session dates.'],

 ];
}
function worksheetFor(id){
 const sheets=[[]];
 for(const row of worksheets()){
  if(row[0]==='page')sheets.push([]);
  else sheets.at(-1).push(row);
 }
 return sheets[['cv','quote','jobs','library'].indexOf(id)]||sheets[0];
}
function lessonPlan(){
 return [
  ['tag','GROUP GUIDE  /  15 MINUTES'],['title','Each one, teach one'],
  ['sub','One phone or one sheet of paper. Two people or a whole room.'],
  ['p','Pair up. Keep names and money private. Use the fictional stories here.'],
  ['h','0 to 3 minutes     /     Read one story aloud'],
  ['label','1    First CV     ·     Worksheet 1'],
  ['p','Tash took food orders at a school fair. She checked each pickup with the kitchen. She wants a customer service job. How can she show that she works well with people?'],
  ['label','2    Price the lunch     ·     Worksheet 2'],
  ['p','Roy cooked 20 lunches for J$8,000 and wants J$2,400 for his time. He expects to sell 16. Would charging J$520 per lunch cover everything?'],
  ['label','3    A better offer?     ·     Worksheet 3'],
  ['p','Fitz can take home J$6,000 more a month. The new route costs J$400 more each day for 20 days. Everything else costs the same. Which job leaves more money?'],
  ['h','3 to 7 minutes     /     Pick an answer'],
  ['p','Take turns talking it through. Sketch or write the idea. What could change your answer?'],
  ['h','7 to 12 minutes     /     Swap roles and check'],
  ['p','1    “Recorded orders and checked pickups with the kitchen team” shows a real task. Ask for a second example from sport, school or volunteering.'],
  ['p','2    J$10,400 divided by 16 is J$650. At J$520, Roy needs all 20 sales. Try selling only 15. The unsold lunches still cost money.'],
  ['p','3    J$400 times 20 is J$8,000. The first job leaves J$2,000 more. An extra J$300 per workday in travel would use up the whole J$6,000 raise.'],
  ['h','12 to 15 minutes     /     Pass it on'],
  ['p','Explain one step to a friend. Offer a blank sheet. Page 4 lists parish library contacts.'],
  ['fine','Open the offline workshop in a web browser. Clear shared devices and take your printouts with you.']
 ];
}

// Text PDFs with no dependencies, forms, document scripts, links, images or tracking.
// The browser print path handles names and scripts outside the built-in Latin font.
const paper = (() => {
  const special = { '€':128,'…':133,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'™':153 };
  const clean = val=>String(val).replaceAll('−','-').replaceAll('‑','-').replace(/\s+/g,' ').trim();
  function encode(val) {
    return Array.from(clean(val),c=>{
      const code=special[c]||c.charCodeAt(0);
      if(code>255||code<32) throw new RangeError('Use Print to preserve your characters');
      if(code>126) return '\\'+code.toString(8).padStart(3,'0');
      return /[()\\]/.test(c)?'\\'+c:c;
    }).join('');
  }
  // Widths in 1/1000 em, standard Helvetica family. Wide fallback for special characters.
  const regular=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  const bold=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
  function wrap(val,size,heavy,max=496) {
    const measure=str=>Array.from(str).reduce((s,c)=>s+((heavy?bold:regular)[c.charCodeAt(0)-32]||1016),0)*size/1000;
    const lines=[];
    let line='';
    for (let word of clean(val).split(' ')){
      if(line&&measure(line+' '+word)>max){lines.push(line);line=''}
      while(measure(word)>max){
        let k=1;
        while(k<word.length&&measure(word.slice(0,k+1))<=max)k++;
        lines.push(word.slice(0,k));word=word.slice(k);
      }
      line+=(line?' ':'')+word;
    }
    if(line)lines.push(line);
    return lines;
  }
  const styles={
   tag:[9.7,1,0,4],title:[24,1,5,6],sub:[14,1,0,5],h:[12.5,1,15,4],
   label:[11.5,1,8,2],p:[11.5,0,1,4],big:[19,1,7,6],fine:[10,0,6,3]
  };
  function create(rows,workshop=false){
    const pages=[];let y,ops;
    function start(){ops=['0.06 0.23 0.205 rg 53 742 506 3 re f'];y=725}
    function finish(){
      if(workshop)ops.push('0.065 0.245 0.215 rg 54 45 504 0.9 re f BT /F1 9 Tf 54 31 Td (Learn Jamaica) Tj ET BT /F0 9 Tf 444 31 Td (learnjamaica.com) Tj ET');
      pages.push(ops.join('\n')+'\n');
    }
    start();
    for(const [index,[style,value]] of rows.entries()){
      if(style==='page'){finish();start();continue}
      if(workshop&&style==='tag'){
        ops=[
          '0.04 0.24 0.21 rg 54 714 504 39 re f 1 0.81 0.29 rg 54 714 6 39 re f',
          'q .35 0 0 -.35 43 821 cm 1 .84 .35 RG 1 .84 .35 rg 10.6 w 1 J 91.65 233.25 m 91.65 257.25 l 91.65 264.45 95.25 265.85 102.45 261.45 c 124.65 247.05 l 130.65 243.05 133.65 244.85 133.65 252.45 c 133.65 266.25 l 133.65 283.05 112.65 284.85 108.45 275.25 c S',
          '17.6 w 91.65 233.25 m 91.65 233.25 l S 13.7 w 133.65 232.5 m 133.65 232.5 l S Q',
          '1 1 1 rg BT /F1 17 Tf 105 728 Td (Learn Jamaica) Tj ET BT /F1 10 Tf 371 730 Td ('+encode(value)+') Tj ET'];
        y=682;continue;
      }
      if(workshop&&style==='pair'){
        ops.push('0.05 0.19 0.17 rg BT /F1 11.5 Tf 54 '+y+' Td ('+encode(value)+') Tj ET');
        y-=23;
        for(const [x,label] of [[54,'A'],[316,'B']]){
          ops.push('0.12 0.32 0.29 rg BT /F1 10 Tf '+x+' '+y+' Td (Job '+label+') Tj ET',
                   '0.54 0.58 0.56 rg '+(x+34)+' '+(y-2)+' 207 0.7 re f');
        }
        y-=23;continue;
      }
      if(style==='line'){
        if(y<64){finish();start()}
        ops.push('0.61 0.65 0.64 rg 54 '+(y-8)+' 504 0.6 re f');y-=workshop?28:24;
        continue;
      }
      const [size,weight,above,below]=styles[style];
      const lines=wrap(value,size,weight);
      const h=Math.round(size*1.37);
      const protect=['h','label'].includes(style)?28:0;
      if(y-above-lines.length*h-below-protect<40&&y<723){finish();start()}
      y-=above;
      for(const line of lines){
        if(y<48){finish();start()}
        const colour=['title','h','big','tag'].includes(style)?'0.035 0.255 0.22':'0.09 0.11 0.11';
        ops.push(colour+' rg BT /F'+weight+' '+size+' Tf 54 '+(y-(style==='title'?6:0))+' Td ('+encode(line)+') Tj ET');
        y-=h;
      }
      y-=below;
    }
    finish();
    const objects=[
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(5+2*i)+' 0 R').join(' ')+'] >>',
      ...['Helvetica','Helvetica-Bold'].map(name=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+name+' /Encoding /WinAnsiEncoding >>')
    ];
    for(const [i,ops] of pages.entries()){
      objects.push('<< /Type /Page /Parent 2 0 R /Resources << /Font << /F0 3 0 R /F1 4 0 R >> >> /MediaBox [0 0 612 792] /Contents '+(6+i*2)+' 0 R >>');
      objects.push('<< /Length '+ops.length+' >>\nstream\n'+ops+'endstream');
    }
    let pdf='%PDF-1.4\n';const offsets=[];
    objects.forEach((obj,i)=>{offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'});
    const xref=pdf.length;
    pdf+='xref\n0 '+(objects.length+1)+'\n0000000000 65535 f \n'+offsets.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('');
    return pdf+'trailer\n<< /Size '+(objects.length+1)+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
  }
  return {create};
})();

function editPanel(route,data){
  function field(k,title,options={}){
    const {hint='',type='text',max=95,placeholder='',lines=0,jmd=false,wide=false}=options;
    const id='wk-'+k,attrs='id="'+id+'" data-k="'+k+'" autocomplete="off" spellcheck="false" maxlength="'+max+'" aria-describedby="'+(hint?id+'-hint ':'')+id+'-error"';
    const val=escapeText(data[k]||'');
    const box=lines?'<textarea '+attrs+' rows="'+lines+'" placeholder="'+escapeText(placeholder)+'">'+val+'</textarea>':
      '<input type="text" inputmode="'+type+'" '+attrs+' placeholder="'+escapeText(placeholder)+'" value="'+val+'">';
    return '<div class="ws-field'+(wide?' ws-wide':'')+'"><label for="'+id+'">'+title+'</label>'+
      (hint?'<small id="'+id+'-hint">'+hint+'</small>':'')+
      (jmd?'<div class="ws-jmd"><span aria-hidden="true">J$</span>'+box+'</div>':box)+
      '<small class="ws-error" id="'+id+'-error" hidden></small></div>';
  }
  const money=(k,title,hint='',wide=false)=>field(k,title,{hint,type:'decimal',max:14,jmd:true,wide});
  const num=(k,title,dec=false,hint='',wide=false)=>field(k,title,{hint,type:dec?'decimal':'numeric',max:7,wide});
  const part=(n,title,inside,intro='')=>'<fieldset class="ws-part"><legend><b>'+n+'</b>'+title+'</legend>'+
    (intro?'<p class="ws-aside">'+intro+'</p>':'')+'<div class="ws-fields">'+inside+'</div></fieldset>';
  if(route==='cv'){
    const role=(suffix='')=>
      field('where'+suffix,'Role and place',{wide:true,max:110,placeholder:'Volunteer at a school fair'})+
      field('period'+suffix,'When',{wide:true,max:45,placeholder:'Month and year, or a date range'})+
      field('task'+suffix,'What did you do?',{wide:true,lines:3,max:270,hint:'Start with a verb like organised, checked or built.'})+
      field('impact'+suffix,'What difference did it make?',{wide:true,lines:2,max:180,hint:'Optional. Only include results you can explain.'});
    return part('1','Start with real work',
      '<details class="ws-helper ws-wide"><summary>Never had a formal job?</summary><p>Describe something you genuinely did. Here are four ways to say it.</p>'+
      quizExamples.map(([who,desc])=>'<p><strong>'+who+'</strong> '+desc+'</p>').join('')+'</details>'+
      role()+'<details class="ws-helper ws-wide" '+(Object.keys(data).some(k=>k.endsWith('2')&&data[k])?'open':'')+'><summary>Include another experience</summary><div class="ws-fields">'+role('2')+'</div></details>',
      'A volunteer role or a family project can show an employer how you work.')+
      part('2','Show what you know',
        field('position','Job or field you want',{wide:true,placeholder:'Customer service',max:140})+
        field('skills','Skills you can show',{wide:true,lines:2,max:190,placeholder:'Order tracking, customer service, spreadsheets'})+
        field('training','Education or training',{wide:true,lines:3,max:240,hint:'Course, school and year. Say if it’s still in progress.'}))+
      part('3','Make it yours',
        field('name','Your name',{max:75,wide:true})+
        field('contact','Email or phone',{max:90,wide:true,hint:'Optional. You can add it yourself later.'}),
        'Leave out your ID numbers, date of birth, home address and banking details.');
  }
  if(route==='quote')return part('1','What are you selling?',
    field('product','Item or service',{wide:true,placeholder:'Lunch box, photo shoot or yard work',max:90})+
    num('qty','How many do you expect to sell?',false,'Use 1 for a single job. Count only likely sales.',true))+
    part('2','Count the whole cost',
      money('supplies','Supplies')+money('other','Other costs')+
      num('time','Hours of work',true)+money('rate','Pay per hour')+
      '<span class="ws-caption ws-wide">Include transport, packaging, utilities and items that may go unsold. Enter 0 for a cost you don’t have. Half an hour is 0.5.</span>',
      'Use the whole batch or job, including your preparation time. Choose your own target pay.')+
    part('3','Try a price',
      money('ask','Price per item or job','Optional. Leave it blank to work out a starting point.',true))+
    part('4','For one customer',
      num('orderQty','How many does this customer want?',false,'Leave blank for 1. This changes their estimate only.',true)+
      field('scope','What’s included?',{wide:true,lines:2,max:260,hint:'Optional. Say what you will provide and what costs extra.'})+
      field('handover','When and how?',{wide:true,max:150,hint:'Optional. Agree the date, time and whether it’s pickup, delivery or a file.'})+
      field('from','Prepared by',{wide:true,max:100,hint:'Optional name for your customer’s copy.'}),
      'Optional. Use the price above to write an estimate for just one order.');
  if(route==='jobs'){
    const offer=(id,letter)=>part(letter,'Job '+letter,
      money(id+'take','Monthly take-home pay','Use the amount after payroll deductions.',true)+
      num(id+'days','Days worked')+num(id+'hours','Hours per day',true)+
      num(id+'mins','Return trip in minutes',false,'Add both ways. For two hours enter 120.',true)+
      money(id+'fare','Return fare per day','Or fuel and tolls.')+
      money(id+'extra','Other daily costs','Extra meals, for example.')+
      money(id+'monthly','Other costs per month','Care, data or work supplies counted once.',true),
      'Use the same month for both jobs. For mixed shifts use a daily average. Enter 0 for costs or travel you don’t have.');
    return offer('a_','A')+'<button type="button" class="ws-link ws-clone" id="copy-offer">Copy A into B, then adjust</button>'+offer('b_','B');
  }
}

function cvRows(data){
  const v=k=>JA.text(data[k]);
  const rows=[];
  function row(kind,val){if(val)rows.push([kind,val])}
  row('title',v('name'));row('sub',v('position'));row('p',v('contact'));
  let listed=false;
  for(const suffix of ['','2']){
    const work=['where','period','task','impact'].map(k=>v(k+suffix));
    if(!work.some(Boolean))continue;
    if(!listed)row('h','Experience');
    listed=true;
    row('label',work.slice(0,2).filter(Boolean).join('  ·  '));
    work.slice(2).forEach(line=>row('p',line));
  }
  if(v('skills')){row('h','Skills');row('p',v('skills'))}
  if(v('training')){row('h','Education and training');row('p',v('training'))}
  return rows;
}
function estimateRows(data,order){
  return [['tag','ESTIMATE     /     JAMAICAN DOLLARS'],['title',JA.text(data.product)],
    ...(JA.text(data.from)?[['p','Prepared by '+JA.text(data.from)]]:[]),
    ['h','Quantity and price'],['p',order.qty+' × '+JA.fmt(order.unit)],
    ['big','Total  '+JA.fmt(order.total)],
    ...(JA.text(data.scope)?[['h','Scope'],['p',JA.text(data.scope)]]:[]),
    ...(JA.text(data.handover)?[['h','Timing and handover'],['p',JA.text(data.handover)]]:[]),
    ['fine','Estimate only. Confirm the quantity, timing and any other charges before agreeing.']];
}
function checkIn(data,order){
  const sentence=text=>text+(/[.?!…]$/.test(text)?'':'.');
  const scope=JA.text(data.scope),when=JA.text(data.handover);
  return ['Just checking we’re on the same page.',
    sentence('The total for '+order.qty+' × '+JA.text(data.product)+' is '+JA.fmt(order.total)),
    scope?sentence(scope):'Can we confirm what’s included and what costs extra?',
    when?sentence(when):'When and how should we arrange the handover?',
    'Does that work for you?'].join(' ');
}
function jobRows(a,b){
  const rows=[['tag','PERSONAL WORKSHEET     /     JAMAICAN DOLLARS'],['title','My job comparison']];
  [a,b].forEach((o,i)=>{
    if(!o.valid)return;
    rows.push(['h','Job '+(i?'B':'A')],['p','Take-home pay     '+JA.fmt(o.values.take)+' per month'],
     ['p','Workdays     '+o.values.days+' at '+o.values.hours/100+' hours per day'],
     ['p','Return trip     '+duration(o.values.mins)+' per workday'],
     ['p','Monthly travel cost     '+JA.fmt(o.commute)],
     ['p','Other work costs     '+JA.fmt(o.other)],
     ['label','After work costs     '+JA.fmt(o.left)],
     ['p','Time including travel     '+duration(o.totalMinutes)+' per month'],
     ['p','After costs per hour including travel     '+JA.fmt(o.hourly)]);
  });
  if(a.valid&&b.valid)rows.push(['h','Side by side'],['p',verdict(a,b)]);
  rows.push(['fine','Estimates from your entries. Household bills are separate. Consider safety, working conditions, benefits and growth too.']);
  return rows;
}

const {fmt}=JA;
const $=(sel,root=document)=>root.querySelector(sel);
const $$=(sel,root=document)=>Array.from(root.querySelectorAll(sel));
const escapeText=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const duration=m=>{
  const v=Math.round(Math.abs(m));
  return [v>=60?Math.floor(v/60)+'h':'',v%60||!v?(v%60)+'m':''].filter(Boolean).join(' ');
};
function verdict(a,b){
 const d=JA.compare(a,b);
 const cash=d.cash?'Job '+(d.cash>0?'B':'A')+' leaves '+fmt(Math.abs(d.cash))+' more each month.':'Both leave the same amount each month.';
 const time=Math.round(a.totalMinutes)-Math.round(b.totalMinutes);
 return cash+' '+(time?'Job '+(time>0?'B':'A')+' takes '+duration(time)+' less including travel.':'Both take about the same time including travel.');
}
function paperHTML(rows){
 return '<div class="ws-proof">'+rows.map(([kind,v])=>'<p class="ws-'+kind+'">'+escapeText(v)+'</p>').join('')+'</div>';
}
const entriesHint=(parse,noun)=>{
 const invalid=Object.keys(parse.errors).length;
 const count=invalid+parse.missing.length;
 const message=count===1?'1 entry left':count+' entries left';
 return '<div class="ws-hold"><span class="ws-eyebrow">'+noun+'</span><b>'+message+'</b><p>'+
   (invalid?'Check the highlighted entries.':'Fill in the figures to see the result. Use 0 for costs you don’t have.')+'</p></div>';
};
const metric=(label,val)=>'<div class="ws-metric"><span>'+label+'</span><b>'+val+'</b></div>';
const head=(label,example)=>'<div class="ws-output-head"><b>'+label+'</b>'+(example?'<span>Example only</span>':'')+'</div>';
function costsBar(items){
 const sum=items.reduce((n,o)=>n+o[1],0);
 if(!sum)return '';
 return '<div class="ws-graphic"><div class="ws-strip" aria-hidden="true">'+items.map(([,v],i)=>'<i class="sw-'+i+'" style="flex-grow:'+v+'"></i>').join('')+'</div>'+
  '<div class="ws-key">'+items.map(([k,v],i)=>'<span><i class="sw-'+i+'"></i>'+k+' <b>'+fmt(v)+'</b></span>').join('')+'</div></div>';
}
function cvPanel(data,demo){
 const rows=cvRows(data);
 const present=key=>!!JA.text(data[key]);
 const ready=['task','task2','skills','training'].some(present);
 const written=['name','position','skills','training'].filter(present).length + (present('task')||present('task2')?1:0);
 const content=rows.length?paperHTML(rows):
  '<div class="ws-empty-cv"><div class="ws-paper-demo" aria-hidden="true"><b>CV</b><i></i><i></i><i></i><i></i></div>'+
  '<div><h3>What did you do?</h3><p>Try “Recorded orders and matched each one to a receipt.” Start with something true about you.</p></div></div>';
 const steps=[];
 if(!present('name'))steps.push('Add your name.');
 if(!present('task')&&!present('task2'))steps.push('Describe a task you did.');
 if(!present('contact'))steps.push('Include a contact before applying.');
 const msg=demo?'This is a fictional example. Choose Start mine to write your own.':steps.join(' ')||'Check the details against the job description. Keep only the things you can back up.';
 const html=head('CV preview',demo)+'<div class="ws-dots" aria-hidden="true">'+[1,2,3,4,5].map(n=>'<i class="'+(n<=written?'lit':'')+'"></i>').join('')+'</div>'+content;
 return {html:html+(!ready&&rows.length?'<p class="ws-math">Add a task, skill or course to save your CV.</p>':''),rows,ready,summary:written+' of 5 sections filled',msg,exportTitle:'Save CV',missing:[]};
}
function quotePanel(data,demo){
 const needsPrice=!JA.text(data.ask);
 const q=JA.quote(needsPrice?{...data,ask:'0'}:data);
 const parse=issues(q);
 const order=JA.order(q,data.orderQty);
 if(order.error)parse.errors.orderQty=order.error;
 let html=head('Your breakdown',demo);
 if(!q.valid)return {html:html+entriesHint(q,'Jamaican dollars'),summary:'Complete the figures',...parse};
 const qty=q.values.qty;
 const room=q.net>=0;
 const earned=q.after>=0;
 const floorLabel=qty>1?'each':'for the job';
 const result=room?(q.net===0?'Exactly covers your pay target':'Above your pay target'):earned?'Short of your pay target':'Below your cash costs';
 const howMany=q.units===null?'A price of J$0 cannot cover this target.':q.units===0?'You entered no costs or pay target.':
   'At '+fmt(q.values.ask)+' each, it takes '+q.units.toLocaleString('en-JM')+(q.units===1?' sale':' sales')+' to reach your target.';
 html+='<div class="ws-answer"><p>Price to cover costs and your time</p><b>'+fmt(q.floor)+'</b> <span>'+floorLabel+'</span></div>'+
   metric('Cash costs alone per unit',fmt(q.breakeven))+
   '<p class="ws-math">('+fmt(q.costs)+' costs + '+fmt(q.pay)+' for your time) ÷ '+qty+' expected '+(qty===1?'sale':'sales')+'. Rounded up to the cent.</p>';
 if(needsPrice){
   html+='<h3 class="ws-subhead">Test a price</h3><p class="ws-math">Change the price or the number sold to see what’s left after costs.</p>'+
     (q.floor<=9999999999?'<button class="ws-cta" type="button" id="try-floor">Try '+fmt(q.floor)+'</button>':'');
   return {html,ready:false,summary:fmt(q.floor)+' '+floorLabel+' to cover both',...parse};
 }
 html+='<h3 class="ws-subhead">At your chosen price</h3>'+
   metric(qty+' × '+fmt(q.values.ask),fmt(q.income))+
   costsBar([['To costs',Math.min(q.income,q.costs)],['For time',Math.max(0,Math.min(q.after,q.pay))],...(q.net>0?[['Extra',q.net]]:[])])+
   metric('After cash costs',fmt(q.after))+
   metric('Per hour after cash costs',fmt(q.hourly))+
   '<div class="ws-difference '+(room?'':'ws-gap')+'"><strong>'+result+'</strong> '+(q.net===0?'':fmt(Math.abs(earned?q.net:q.after)))+'</div>'+
   '<p class="ws-math">'+howMany+(q.units>qty?' That’s more than you expect to sell.':'')+'</p>'+
   '<p class="ws-math">This uses only the costs you entered. Taxes or fees you left out can change the result.</p>';

 if(qty>1)html+='<div class="ws-slider"><label for="test-sales">Test fewer sales</label><input type="range" id="test-sales" min="1" max="'+qty+'" value="'+qty+'"><output for="test-sales" id="test-run"></output><small>This test leaves your customer estimate unchanged.</small></div>';
 const ready=!!JA.text(data.product)&&q.values.ask>0&&!order.error;
 const rows=ready?estimateRows(data,order):[];
 if(ready)html+='<details class="ws-helper ws-review"><summary>Preview customer estimate</summary>'+paperHTML(rows)+'</details>'+
   '<p class="ws-order-total">This order <b>'+order.qty+' × '+fmt(order.unit)+' = '+fmt(order.total)+'</b></p>';
 else html+='<p class="ws-math">'+(order.error?'Check the quantity for this customer.':'Add an item name and a price above zero to make a customer estimate.')+'</p>';
 return {html,rows,ready,trial:q,order,summary:fmt(q.floor)+' '+floorLabel+' to cover both',...parse,
  msg:(room?'':'Your chosen price misses your target. ')+ 'The customer sees only the estimate above. Your costs and hourly target are private.',exportTitle:'Save estimate'};
}
function issues(parsed,prefix=''){
 const out={missing:parsed.missing.map(k=>prefix+k),errors:{}};
 Object.entries(parsed.errors).forEach(([k,v])=>out.errors[prefix+k]=v);
 return out;
}
function readOffer(data,key){return JA.offer(Object.fromEntries(Object.entries(data).filter(([k])=>k.startsWith(key)).map(([k,v])=>[k.slice(2),v])))}
function jobPanel(data,demo){
 const a=readOffer(data,'a_'), b=readOffer(data,'b_'),both=a.valid&&b.valid;
 const aa=issues(a,'a_'),bb=issues(b,'b_');
 const parse={errors:{...aa.errors,...bb.errors},missing:[...aa.missing,...bb.missing]};
 let html=head('One month in J$',demo);
 const ready=a.valid||b.valid;
 const single=a.valid?a:b;
 const headline=both?verdict(a,b):ready?'Job '+(a.valid?'A':'B')+(single.left<0?' falls short by ':' leaves ')+fmt(Math.abs(single.left))+' after work costs.':'Fill in one job to see the result.';
 if(ready)html+='<p class="ws-verdict">'+headline+'</p>';
 const scale=Math.max(...[a,b].filter(item=>item.valid).map(item=>Math.abs(item.left)),1);
 for(const [label,w] of [['A',a],['B',b]]){
   if(!w.valid){html+=entriesHint(w,'Job '+label);continue}
   html+='<div class="ws-offer">'+metric('Job '+label+' · '+(w.left>=0?'Left after work costs':'Shortfall'),fmt(Math.abs(w.left)))+
    '<div class="ws-offer-line" aria-hidden="true"><i class="'+(w.left<0?'ws-negative':'')+'" style="width:'+(100*Math.abs(w.left)/scale)+'%"></i></div>'+
    '<p class="ws-math">'+fmt(w.values.take)+' pay − '+fmt(w.commute)+' travel − '+fmt(w.other)+' other costs</p>'+
    metric('Travel per month',duration(w.travel))+
    metric('Work and travel',duration(w.totalMinutes))+
    metric('Per hour including travel',fmt(w.hourly))+'</div>';
 }
 if(both){
   const limit=JA.fareLimit(a,b);
   const fare=b.values.fare;
   const wording=limit===null?'Even free travel would leave less money with job B.':
    'For job B to leave at least as much cash as A, the daily return trip must cost '+fmt(limit)+' or less.';
   html+='<div class="ws-slider ws-fares"><label for="test-fare">What if the fare changes?</label>'+
    '<p class="ws-math">'+wording+'</p>'+
    '<div class="ws-fare-value">Job B · Both ways <b id="fare-cost"></b></div>'+
    '<input type="range" id="test-fare" min="0" max="'+Math.max(10000,fare*2,(limit??0)*2)+'" value="'+fare+'" step="1">'+
    '<output for="test-fare" id="fare-test"></output>'+
    '<div class="ws-fare-buttons">'+(limit!==null?'<button type="button" id="fare-match" class="ws-link">Try '+fmt(limit)+'</button>':'')+
    '<button type="button" class="ws-link" id="fare-reset">Reset fare</button></div>'+
    '<small>Test only. Your entries and saved worksheet stay the same.</small></div>';
 }
 if(ready){
   html+='<p class="ws-math">Your regular household bills still come out of what’s left. Think about benefits, safety, time with family and what you can learn, too.</p>'+
    '<details class="ws-helper"><summary>How did you work that out?</summary><p>Start with take-home pay. Subtract your daily travel and other daily costs for each workday, then subtract monthly work costs once. Divide that result by all work and travel hours for the month.</p></details>';
 }
 return {html,ready,rows:ready?jobRows(a,b):[],fares:both?[a,b]:null,summary:both?headline.split('. ')[0]:headline,...parse,
   msg:both?'A private worksheet for your own comparison.':'Only the complete job is included.',exportTitle:'Save worksheet'};
}
const views={cv:cvPanel,quote:quotePanel,jobs:jobPanel};

// Public listing IDs are the only vacancy context. Never put a visitor's entries in a URL.
const focusQuestions={
 support:'Have you solved a problem for somebody? What did you check and how did you follow up?',
 content:'Name a piece of writing or a post you made. Who was it for and what did they do afterwards?',
 paid:'What campaign or test did you help with? Describe the result and how you measured it.',
 creative:'Which brief did you work from? Say what you made and how it was used.',
 web:'Describe one feature you built, who used it and how you tested it.',
 infrastructure:'Describe a repair or project you helped to organise and how you checked the result.',
 growth:'How did you identify a need and follow up with a customer or partner?'
};
function linkedJob(){
 const box=$('#ws-job-context');
 box.hidden=true;box.replaceChildren();
 const match=location.hash.match(/^#cv\/([a-z]{2,5}-[0-9]{1,20})$/);
 if(current!=='cv'||modes.cv!=='mine'||!match)return;
 box.hidden=false;
 if(!window.workBoard?.loaded){box.textContent='Checking the selected role…';return}
 const item=window.workBoard.active().find(job=>job.id===match[1]);
 if(!item){
  box.innerHTML='This role is no longer in our checked list. You can still make a CV. '+visit('/find-opportunities.html','See the Job Board');
  return;
 }
 const post=document.createElement('div'), button=document.createElement('button');
 post.innerHTML='<b>'+escapeText(item.title)+'</b> · '+escapeText(item.employer)+
  '<p>'+escapeText(focusQuestions[item.role]||'What can you show that matches the role?')+'</p>'+
  visit('/find-opportunities.html#'+item.id,'Review the role')+' <small>Checked '+escapeText(item.checked)+'</small>';
 button.type='button';button.textContent='Use this job title';button.className='ws-cta';
 box.append(post,button);
 button.onclick=()=>{
  const set=()=>{
   const field=$('#wk-position');
   field.value=item.title;
   field.dispatchEvent(new Event('input',{bubbles:true}));
   focusAt(field);
  };
  if(JA.text(entries.cv.position)&&entries.cv.position!==item.title)ask('Replace your current job title?',set,'Use this title');
  else set();
 };
}

// A device accessibility aid, following the site's Slang and Political Atlas controls.
// Only the four scripted stories can be read. There is no access to form fields,
// the clipboard, visitor responses or online speech providers.
const reader=(()=>{
 const synth=window.speechSynthesis;
 let active=null,voice=null;
 const symbol='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg>';
 function check(){
   try{
     const en=synth.getVoices().filter(v=>v.localService===true&&/^en(-|$)/i.test(v.lang));
     voice=en.find(v=>/^en-JM$/i.test(v.lang))||en[0]||null;
   }catch{voice=null}
   for(const button of $$('.ws-read'))button.hidden=!voice;
 }
 function reset(){
   if(!active)return;
   active.button.lastChild.textContent='Listen';
   active.button.setAttribute('aria-pressed','false');
   active.button.setAttribute('aria-label','Listen with a device voice');
   active=null;
 }
 function stop(){
   if(!active)return;
   reset();synth.cancel();
 }
 function fixedText(key){
   if(key==='friday')return 'Roy needs flyers for his cookshop. He and Tash settle on a price. Tash says, three thousand Jamaican dollars for the flyers. Friday good? Roy says, Yes man. Respect! Would you start the job? Yes, the price is set. Or, I would ask one more thing.';
   if(key==='plans')return 'Roy expects fifty printed flyers delivered to the shop before the lunch rush. Tash plans one digital flyer sent to Roy’s phone by six P M. Printing costs extra. One text could clear it up. Roy, just checking. Three thousand Jamaican dollars covers one digital flyer sent to your phone by six P M Friday. Printing and delivery are extra. Does that work for you?';
   const parts=key.split('-');
   const story=stories.find(s=>s.route===parts[0]);
   if(!story)return '';
   return parts[1]==='answer'?story.why:story.hook+' '+story.setup+' First answer. '+story.answers[0]+' Second answer. '+story.answers[1];
 }
 function listen(button){
   const same=active?.button===button;
   stop();
   if(same)return;
   const status=button.nextElementSibling,raw=fixedText(button.dataset.listen);
   check();if(!voice||!raw)return;
   const text=raw.replace(/J\$([\d,]*\d)/g,'$1 Jamaican dollars');
   let speech;
   try{
     speech=new SpeechSynthesisUtterance(text);
     speech.voice=voice;speech.lang=voice.lang;speech.rate=.92;
   }catch{status.textContent='Device voice unavailable. You can still read along.';return}
   active={speech,button};
   button.lastChild.textContent='Stop';button.setAttribute('aria-pressed','true');
   button.setAttribute('aria-label','Stop reading');status.textContent='';
   speech.onend=()=>{if(active?.speech===speech)reset()};
   const failed=()=>{if(active?.speech===speech){reset();status.textContent='Device voice unavailable. You can still read along.'}};
   speech.onerror=failed;
   try{synth.speak(speech)}catch{failed()}
 }
 function attach(slot,key){
   if(!synth||!window.SpeechSynthesisUtterance||!slot)return;
   const b=document.createElement('button'),msg=document.createElement('span');
   b.type='button';b.className='ws-read';b.dataset.listen=key;b.hidden=!voice;
   b.setAttribute('aria-label','Listen with a device voice');b.setAttribute('aria-pressed','false');
   b.innerHTML=symbol+'<span>Listen</span>';
   b.onclick=()=>listen(b);msg.setAttribute('role','status');msg.className='ws-read-status';
   slot.append(b,msg);
 }
 if(synth&&window.SpeechSynthesisUtterance){
   synth.addEventListener?.('voiceschanged',check);
   check();
   window.addEventListener('pagehide',stop);
   document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
   window.addEventListener('keydown',e=>{if(e.key==='Escape')stop()});
 }
 return {attach,stop};
})();

const offline=document.body.hasAttribute('data-offline');
const sitePath=path=>offline&&path.startsWith('/')?'https://learnjamaica.com'+path:path;
const visit=(path,title)=>'<a href="'+sitePath(path)+'" target="_blank" rel="noopener noreferrer">'+title+'</a>';
const focusAt=(el,scroll=true)=>{
  el.focus({preventScroll:true});
  if(scroll)el.scrollIntoView({block:'start',behavior:'instant'});
};
function putFile(name,blob){
  const a=document.createElement('a');
  const u=URL.createObjectURL(blob);
  a.href=u;a.download=name;
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),45000);
}
const entries={},examples={},modes={};
function resetTool(id){
 entries[id]={};
 examples[id]={...tools[id].demo};
 modes[id]='mine';
}
for(const id of Object.keys(tools))resetTool(id);
const panel=$('#builder'), inputs=$('#ws-fields'), output=$('.ws-output');
let current='',latest=null,speechTimer,requested=false;
const isTool=key=>Object.hasOwn(tools,key);
const dataFor=()=>modes[current]==='demo'?examples[current]:entries[current];
function more(){
 const links={
 cv:[['/find-opportunities.html','Find a job'],[webLinks.heart,'HEART career services']],
 quote:[['#friday','Try “Friday good?”'],['/life-toolkit.html#earn-more','Test demand first'],[webLinks.jbdc,'JBDC business advice']],
 jobs:[['/money-life.html#budget','Make a monthly budget'],['/family.html','Compare areas']]
 };
 $('#ws-after').innerHTML='<h3>Take the next step</h3>'+links[current].map(a=>a[0][0]==='#'?'<a href="'+a[0]+'">'+a[1]+'</a>':visit(...a)).join('')+'<a href="#library">Find a library</a>';
}
function render(showMissing=false) {
 const demo=modes[current]==='demo';
 const record=dataFor();
 latest=views[current](record,demo);
 const opened=$$('details[open]',output).map(e=>e.querySelector('summary').textContent);
 output.innerHTML=latest.html;
 const tryButton=$('#try-floor');
 if(tryButton)tryButton.onclick=()=>{
   const q=JA.quote({...dataFor(),ask:'0'});
   const price=$('#wk-ask');
   price.value=(q.floor/100).toFixed(2);
   price.dispatchEvent(new Event('input',{bubbles:true}));
   focusAt($('#ws-result'));
 };
 const slider=$('#test-sales');
 if(slider){
   const whatIf=()=>{
     const paid=Number(slider.value), q=latest.trial;
     const left=q.values.ask*paid-q.costs;
     $('#test-run').textContent=paid+(paid===1?' sale':' sales')+(left<0?' would fall short of costs by '+fmt(-left)+'.':' would leave '+fmt(left)+' before your pay.')+' To cover your time too, you’d need '+fmt(Math.ceil(q.target/paid))+' each.';
   };
   slider.oninput=whatIf;whatIf();
 }
 const fare=$('#test-fare');
 if(fare){
   const [a,b]=latest.fares,limit=JA.fareLimit(a,b);
   const tryFare=value=>{
     const proposed=Math.min(Number(fare.max),Math.max(0,value));
     fare.value=String(proposed);
     fare.setAttribute('aria-valuetext',fmt(proposed)+' return fare per day');
     const v=b.values.take-b.other-proposed*b.values.days;
     const d=v-a.left;
     $('#fare-cost').textContent=fmt(proposed);
     $('#fare-test').textContent=(v<0?'B falls short by '+fmt(-v):'B leaves '+fmt(v))+' per month. '+
       (d===0?'Both leave the same amount.':'That’s '+fmt(Math.abs(d))+(d>0?' more':' less')+' than A.');
   };
   fare.oninput=()=>tryFare(Number(fare.value));
   fare.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)||e.ctrlKey||e.altKey||e.metaKey)return;
    e.preventDefault();
    tryFare(Number(fare.value)+(['ArrowLeft','ArrowDown'].includes(e.key)?-1:1)*(e.shiftKey?1:100));
   };
   $('#fare-reset').onclick=()=>tryFare(b.values.fare);
   if(limit!==null)$('#fare-match').onclick=()=>tryFare(limit);
   tryFare(b.values.fare);
 }
 for(const details of $$('details',output))if(opened.includes(details.querySelector('summary').textContent))details.open=true;
 $('#ws-export').hidden=demo||!latest.ready;
 const note=$('#ws-note');
 note.hidden=demo||current!=='quote'||!latest.ready;
 if(note.hidden)note.open=false;
 $('#ws-note-text').textContent=note.hidden?'':checkIn(record,latest.order);
 $('#ws-note-status').replaceChildren();
 $('#export-note').textContent=latest.msg||'';
 $('#ws-pdf').textContent=latest.exportTitle?latest.exportTitle+' PDF':'Save PDF';
 $('#export-status').textContent='';
 $('#entry-alert').textContent='';
 for(const el of $$('[data-k]',inputs)){
  const k=el.dataset.k;
  const err=latest.errors?.[k]||(showMissing&&latest.missing.includes(k)?'Add this figure.':'');
  if(err)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');
  const target=$('#'+el.id+'-error');
  target.hidden=!err;target.textContent=err;
 }
 $('#ws-live-value').textContent=latest.summary;
 clearTimeout(speechTimer);
 speechTimer=setTimeout(()=>{$('#ws-say').textContent=latest?.summary||''},500);
}
function drawTool(){
 const t=tools[current],demo=modes[current]==='demo';
 panel.dataset.kind=current;
 panel.dataset.mode=modes[current];
 document.title=t.title+' | Learn Jamaica';
 const face=$('#ws-face');
 face.src=$('.ws-home-tools a[href="#'+current+'"] img').src;
 $('#ws-step').textContent='Each one, teach one';
 $('#tool-heading').textContent=t.title;
 $('#tool-summary').textContent=t.hint;
 $('#ws-privacy').textContent=demo?'Fictional example. Change it to practise. Your own entries stay separate.':'Your entries stay in this tab. Save your work before reloading or leaving.';
 $('#ws-show').textContent=t.show;
 $('#ws-own').hidden=!demo;
 $('#ws-clear').textContent=demo?'Reset example':'Clear this tool';
 for(const b of $$('[data-mode]',$('.ws-modes'))){
  b.setAttribute('aria-pressed',String(b.dataset.mode===modes[current]));
  if(b.dataset.mode==='mine')b.textContent=Object.values(entries[current]).some(Boolean)?'My entries':'Start mine';
 }
 inputs.innerHTML=editPanel(current,dataFor());
 output.textContent='';
 if(current==='jobs'){
  $('#copy-offer').onclick=()=>{
    const copy=()=>{
      const o=dataFor();
      for(const el of $$('[data-k^="b_"]',inputs)){
        const k=el.dataset.k;
        el.value=o[k]=o['a_'+k.slice(2)]||'';
      }
      render();
      focusAt($('#wk-b_take'));$('#ws-say').textContent='Job A copied. Change the figures for job B.';
    };
    if(!$$('[data-k^="a_"]',inputs).some(i=>i.value.trim())){
      $('#entry-alert').textContent='Fill in job A before copying.';focusAt($('#wk-a_take'));return;
    }
    if($$('[data-k^="b_"]',inputs).some(i=>i.value.trim()))ask('Replace job B with a copy of A?',copy,'Replace B');
    else copy();
  };
 }
 more();render();linkedJob();
}
function changeMode(mode) {
 if(!isTool(current))return;
 const changed=modes[current]!==mode;
 modes[current]=mode;
 if(changed)drawTool();
 const target=mode==='demo'?$('#ws-result'):$('#tool-heading');
 if(matchMedia('(max-width:800px)').matches||document.activeElement===$('#ws-own')||document.activeElement===document.body)focusAt(target);
}
for(const btn of $$('.ws-modes button'))btn.onclick=()=>changeMode(btn.dataset.mode);
$('#ws-own').onclick=()=>changeMode('mine');
// Keyboard navigation and returning from a result can put the focused input just
// underneath the mobile total. Move only if that control would be obstructed.
function revealInput(){
 const field=document.activeElement;
 if(!field||!inputs.contains(field)||!field.matches('input,textarea,summary'))return;
 const visible=window.visualViewport;
 const top=visible?.offsetTop||0;
 const bottom=top+(visible?.height||innerHeight);
 const bar=$('#ws-live').getBoundingClientRect(),box=field.getBoundingClientRect();
 const start=Math.max(top,bar.height&&bar.top<top+5?bar.bottom:0);
 if(box.top<start+5||box.bottom>bottom-3){
   const freeSpace=bottom-start;
   const room=Math.max(9,Math.min(128,(freeSpace-box.height)/2));
   scrollBy({top:box.top-start-room,behavior:'instant'});
 }
}
const checkInput=()=>requestAnimationFrame(revealInput);
inputs.addEventListener('focusin',checkInput);
window.visualViewport?.addEventListener('resize',checkInput);
inputs.addEventListener('input',e=>{
 const control=e.target.closest('[data-k]');
 if(!control||!current)return;
 dataFor()[control.dataset.k]=control.value;
 render();checkInput();
});
function showResult(){
 render(true);
 if(current!=='cv'&&!latest.ready){
   const missing=$('[aria-invalid="true"]',inputs);
   if(missing){$('#entry-alert').textContent='Check the highlighted fields.';focusAt(missing);return}
 }
 if(current==='cv'&&!latest.ready){$('#entry-alert').textContent='Start with one task, skill or course, or try the example.';focusAt($('#wk-task'));return}
 focusAt($('#ws-result'));
}
$('#ws-show').onclick=showResult;
$('#ws-live').onclick=showResult;
$('#ws-edit').onclick=()=>focusAt($('#tool-heading'));
const confirmBox=$('#ws-confirm');
let approvedAction=null;
function ask(label,action,confirm='Clear entries'){
 $('#ws-confirm-title').textContent=label;
 $('#ws-remove').textContent=confirm;
 approvedAction=action;
 confirmBox.showModal();
}
$('#ws-cancel').onclick=()=>confirmBox.close();
$('#ws-remove').onclick=()=>{const task=approvedAction;approvedAction=null;confirmBox.close();task?.()};
confirmBox.addEventListener('close',()=>{approvedAction=null});
$('#ws-clear').onclick=()=>{
 if(modes[current]==='demo'){examples[current]={...tools[current].demo};drawTool();focusAt($('#tool-heading'));return}
 ask('Clear this tool?',()=>{resetTool(current);drawTool();focusAt($('#tool-heading'));$('#ws-say').textContent='Entries cleared.'});
};
function resetBar(){
 const changed=Object.keys(tools).some(id=>Object.values(entries[id]).some(Boolean)||JSON.stringify(examples[id])!==JSON.stringify(tools[id].demo));
 $('#ws-resetbar').hidden=!!current||!changed;
}
$('#ws-erase').onclick=$('#ws-clear-fast').onclick=()=>ask('Clear all three tools?',()=>{
 for(const id of Object.keys(tools))resetTool(id);
 resetPrinted();
 if(current){drawTool();focusAt($('#tool-heading'))}
 else{
   resetBar();$('#ws-office-detail').replaceChildren();
   if(!$('#start').hidden)focusAt($('#start'));else focusAt($('.ws-quick a'));
 }
 parish.value='';$('#ws-need').value='desk';$('.ws-call-script').open=false;office();scriptForCall();
 $('#ws-cleared').textContent='All three tools cleared.';
});
const lines=()=>latest.rows.map(([kind,text])=>kind==='h'?'\n'+text.toUpperCase():text).join('\n');
function withDocument(action){
 if(modes[current]!=='mine'||!latest.ready)return;
 action(tools[current].doc.replaceAll(' ','-'));
}
$('#ws-txt').onclick=()=>withDocument(name=>putFile(name+'.txt',new Blob([lines()],{type:'text/plain;charset=utf-8'})));
$('#ws-pdf').onclick=()=>withDocument(name=>{
 const status=$('#export-status');
 try{
   putFile(name+'.pdf',new Blob([paper.create(latest.rows)],{type:'application/pdf'}));
   status.textContent='Check your saved copy. You can also choose Print.';
 }catch(e){
   status.textContent='Use Print and choose Save as PDF to keep all characters in your document.';
 }
});
async function copyText(content,status){
 const tool=current,instance=latest;
 try{
   await navigator.clipboard.writeText(content);if(tool===current&&instance===latest)status.textContent='Text copied to this device.';
 }catch{
   if(tool!==current||instance!==latest)return;
   const area=document.createElement('textarea');area.readOnly=true;area.setAttribute('aria-label','Copy your document text');area.value=content;
   status.replaceChildren('Select and copy your text below.',area);area.focus();area.select();
 }
}
$('#ws-copy').onclick=()=>withDocument(()=>copyText(lines(),$('#export-status')));
$('#ws-copy-note').onclick=()=>withDocument(()=>current==='quote'&&copyText($('#ws-note-text').textContent,$('#ws-note-status')));
// The browser's own Print action must use the same clean copy as the on-page
// button. Never send private cost fields to the customer, even when incomplete.
function preparePrint(){
 if(!isTool(current))return;
 const ready=modes[current]==='mine'&&latest?.ready;
 const rows=ready?latest.rows:worksheetFor(current);
 $('#paper-only').innerHTML=paperHTML(rows);
 document.body.classList.add('printing-document');
}
$('#ws-print').onclick=()=>withDocument(()=>{preparePrint();window.print()});
window.addEventListener('beforeprint',preparePrint);
window.addEventListener('afterprint',resetPrinted);
function resetPrinted(){
 $('#paper-only').replaceChildren();document.body.classList.remove('printing-document');
}
inputs.addEventListener('input',resetPrinted);
$('#ws-clear').addEventListener('click',resetPrinted);
function go(){
 reader.stop();
 const dest=location.hash.slice(1).split('/')[0];
 const tool=isTool(dest),storyMode=dest==='friday',start=!tool&&!storyMode&&!['teach','library'].includes(dest);
 current=tool?dest:'';
 resetBar();
 $('#ws-cleared').textContent='';
 latest=null;
 resetPrinted();
 clearTimeout(speechTimer);
 $('#ws-note').open=false;
 for(const name of ['ws-note-text','ws-note-status','ws-say','ws-live-value'])$('#'+name).replaceChildren();
 $('#start').hidden=!start;
 $('#ws-scene-link').hidden=!start;
 $('#friday').hidden=!storyMode;
 $('.ws-home-tools').hidden=!start;
 $('.ws-first-links').hidden=!start;
 $('.ws-quick').hidden=start;
 panel.hidden=!tool;
 $('#teach').hidden=tool||storyMode||dest==='library';
 $('#library').hidden=tool||storyMode||dest==='teach';
 $('#teach-title').setAttribute('aria-level',dest==='teach'?'1':'2');
 $('#jls-title').setAttribute('aria-level',dest==='library'?'1':'2');
 for(const a of $$('.ws-quick a'))if(a.hash==='#'+dest)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 if(tool){
   drawTool();
   focusAt($('#tool-heading'),false);
   $('.ws-quick').scrollIntoView({block:'start',behavior:'instant'});
 }else{
   inputs.replaceChildren();output.replaceChildren();$('#export-status').replaceChildren();
   document.title='Each one, teach one | Learn Jamaica';
   const story=dest==='teach'?stories.findIndex(item=>item.route===location.hash.split('/')[1]):-1;
   if(storyMode){
     resetScene();
     document.title='Friday good? | Learn Jamaica';
     focusAt($('#friday-title'),false);$('.ws-quick').scrollIntoView({block:'start',behavior:'instant'});
   }else if(story!==-1){
     guide(story,true);
     document.title=stories[story].title+' | Each one, teach one';
   }else if(!start){
     if(dest==='teach')guide(0);
     document.title=dest==='library'?'Find a parish library | Learn Jamaica':'Teach a friend | Learn Jamaica';
     focusAt($(dest==='library'?'#jls-title':'#teach-title'),false);
     $('.ws-quick').scrollIntoView({block:'start',behavior:'instant'});
   }else if(dest==='start'||requested){
     focusAt($('#start'),false);scrollTo({top:0,behavior:'instant'});
   }
 }
 requested=true;
}
function resetScene(){
 reader.stop();
 $('#ws-both').hidden=true;
 for(const b of $$('[data-start]'))b.setAttribute('aria-pressed','false');
}
reader.attach($('.ws-friday-top>div'),'friday');
reader.attach($('.ws-in-writing>div'),'plans');
for(const btn of $$('[data-start]'))btn.onclick=()=>{
 reader.stop();
 for(const b of $$('[data-start]'))b.setAttribute('aria-pressed',String(btn===b));
 $('#ws-choice-line').textContent=(btn.dataset.start==='yes'?'They did agree on J$3,000. But what did that cover?':'Good instinct. Friday could mean breakfast time or closing time.')+' Check what’s included, what costs extra and how and when it will reach the customer.';
 $('#ws-both').hidden=false;
 focusAt($('#ws-both-title'));
};
$('#ws-scene-again').onclick=()=>{resetScene();focusAt($('#friday-title'))};
addEventListener('hashchange',go);
$('.ws-quick').addEventListener('click',event=>{
 const a=event.target.closest('a');
 if(a&&a.hash===location.hash){event.preventDefault();go()}
});
function storyPicture(route){
 if(route==='cv')return '';
 const lunches=route==='quote';
 const icon=lunches?
  '<path fill="currentColor" stroke="#173a36" stroke-width="1.3" d="M3 9h22l-2 10H5Z"/><path d="M5 8q1-5 6-5h6q5 0 6 5z" fill="#ffcb4a" stroke="#173a36"/><path d="M1 9h26M12 13h4" stroke="#173a36" stroke-width="1.5"/>':
  '<rect x="1" y="3" width="26" height="15" rx="4" stroke="#143b34" fill="#ffbd55"/><path d="M4 6h20v5H4Z" fill="#d5f1ef" stroke="#143b34"/><path stroke="#143b34" d="M10 6v5m7-5v5M2 14h24"/><g fill="#183830"><circle cx="7" cy="18" r="3"/><circle cx="21" cy="18" r="3"/></g>';
 const label=lunches?'16 sold · 4 left over':'20 return trips · J$400 extra each';
 return '<figure class="ws-pictogram"><div aria-hidden="true">'+
  Array.from({length:20},(_,i)=>'<svg class="'+(lunches&&i>15?'ws-leftover':'')+'" focusable="false" viewBox="0 0 28 22">'+icon+'</svg>').join('')+
  '</div><figcaption>'+label+'</figcaption></figure>';
}
const sheetBlob=rows=>new Blob([paper.create(rows,true)],{type:'application/pdf'});
function guide(index=0,focus=false){
 reader.stop();
 const story=stories[index], el=$('#ws-challenge');
 for(const a of $$('#ws-stories a'))if(a.hash==='#teach/'+story.route)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');
 el.innerHTML='<div class="ws-ch-head"><p class="ws-eyebrow">Practice · '+(index+1)+' of '+stories.length+'</p><img alt="" width="62" height="62" src="'+$('.ws-home-tools a[href="#'+story.route+'"] img').src+'"></div>'+
  '<h3 tabindex="-1">'+story.hook+'</h3>'+storyPicture(story.route)+'<p>'+story.setup+'</p><div class="ws-read-slot"></div>'+
  '<div class="ws-answers">'+story.answers.map((a,i)=>'<button type="button" data-choice="'+i+'">'+a+'</button>').join('')+'</div>'+
  '<div id="ws-feedback" role="status"></div><div class="ws-read-explanation" hidden></div><div class="ws-group-post" hidden><a href="#'+story.route+'">'+story.action+'</a><button type="button" class="ws-link">'+(index===2?'Start again':'Next story')+'</button></div>'+
  '<button id="ws-one-page" class="ws-link" type="button">Get this worksheet</button>';
 reader.attach($('.ws-read-slot',el),story.route);
 reader.attach($('.ws-read-explanation',el),story.route+'-answer');
 $('#ws-one-page').onclick=()=>putFile('Learn-Jamaica-'+story.route+'.pdf',sheetBlob(worksheetFor(story.route)));
 if(focus)focusAt($('h3',el));
 for(const btn of $$('[data-choice]',el))btn.onclick=()=>{
   reader.stop();
   const solved=Number(btn.dataset.choice)===story.yes;
   for(const b of $$('[data-choice]',el)){
     b.dataset.state=Number(b.dataset.choice)===story.yes?'right':b===btn?'retry':'';
     b.setAttribute('aria-pressed',String(b===btn));
   }
   $('#ws-feedback').innerHTML='<b>'+(solved?'Right on. ':'Here’s the catch. ')+'</b>'+story.why;
   $('.ws-read-explanation',el).hidden=false;
   $('.ws-group-post').hidden=false;
 };
 $('.ws-group-post .ws-link').onclick=()=>{location.hash='teach/'+stories[(index+1)%stories.length].route};
 $('.ws-group-post a').onclick=()=>{modes[story.route]='demo';examples[story.route]={...tools[story.route].demo}};
}
$('#ws-stories').addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(a&&a.hash===location.hash){e.preventDefault();go()}
});
$('#ws-phones').onclick=()=>putFile('Learn-Jamaica-Library-Contacts.pdf',sheetBlob(worksheetFor('library')));
const parish=$('#ws-parish');
networks.forEach(([name],index)=>parish.add(new Option(name,String(index))));
function office(){
 const result=$('#ws-office-detail');
 if(!parish.value){result.innerHTML='<p>See a parish library number and a link to its branches.</p>';return}
 const [name,place,tel,slug]=networks[Number(parish.value)];
 result.innerHTML='<p><b>'+(slug==='kingston-st-andrew'?'Kingston &amp; St Andrew':name)+' Parish Library</b><br>'+place+'</p>'+
 '<a class="ws-call" href="tel:+1876'+tel.replace('-','')+'">Call 876-'+tel+'</a>'+visit(jlsUrl(slug),'See branches');
}
parish.onchange=office;
function scriptForCall(){
 const asks={
  desk:['Which branch has a free computer I can use? Do I need ID? What would it cost to print one page?',
    'JLS describes a 30-minute first session. Ask about extra time before travelling.','https://www.jls.gov.jm/programmes-services/','Computer access'],
  cv:['Are you running any job readiness sessions? Could somebody check a first CV? How do I take part?',
    'JLS described CV help in its 2021 programme information. Ask about current sessions.','https://www.jls.gov.jm/job-readiness-sessions/','Job readiness'],
  class:['Do you offer beginner classes on email or word processing? How do I join the library? Is there a waiting list?',
    'JLS listed free computer training for members in 2021. Confirm availability with the branch.','https://www.jls.gov.jm/computer-training/','Computer training']
 };
 const [line,caveat,url,label]=asks[$('#ws-need').value];
 $('#ws-script').innerHTML='<p>“Good day. '+line+'”</p><p>'+caveat+' '+visit(url,label)+'</p>';
}
$('#ws-need').onchange=scriptForCall;
function jobs(){
 linkedJob();
 const board=window.workBoard;
 if(!board?.loaded)return;
 const current=board.active();
 const checks=current.map(i=>i.checked).sort();
 const label=checks.length?current.length+' checked '+(current.length===1?'listing':'listings')+' · See dates on the board':'Visit the Job Board';
 $('#ws-work-note').textContent=label;
}
window.addEventListener('jobs-ready',jobs);
window.addEventListener('pageshow',jobs);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)jobs()});
if(offline){
 $('#ws-paper-kit').addEventListener('click',e=>{
  e.preventDefault();putFile('Learn-Jamaica-Worksheets.pdf',sheetBlob(worksheets()));
 });
 $('#ws-group-guide').addEventListener('click',e=>{
  e.preventDefault();putFile('Learn-Jamaica-Group-Guide.pdf',sheetBlob(lessonPlan()));
 });
}
// Only static blank sheets are ever offered to a device's own share sheet.
if(navigator.share&&navigator.canShare&&window.File){
 try{
  const file=new File([sheetBlob(worksheets())],'Learn-Jamaica-Worksheets.pdf',{type:'application/pdf'});
  const payload={files:[file]};
  if(navigator.canShare(payload)){
    const action=$('#ws-pass');
    action.hidden=false;
    action.onclick=async()=>{
     $('#ws-share-status').textContent='';
     try{await navigator.share(payload)}
     catch(e){if(e.name!=='AbortError')$('#ws-share-status').textContent='Download the blank worksheets and share the PDF from your files.'}
    };
  }
 }catch{/* The download link works without device sharing. */}
}
guide();office();scriptForCall();go();jobs();

})();