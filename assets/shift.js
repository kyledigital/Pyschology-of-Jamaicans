(() => {
 const block=document.getElementById('poll-shift');
 if(!block)return;
 const vote=document.getElementById('election-poll');
 const shares=[...vote.querySelectorAll('.nm-values tbody td')].map(c=>c.textContent.trim());
 if(shares.join('/')!=='28%/27%/41%/4%'||vote.querySelector('.nm-meta b')?.textContent!=='5–28 September 2026') return;
 const [j,p]=shares.map(n=>parseFloat(n));
 const slider=block.querySelector('input'), result=block.querySelector('#sh-output');
 function change(){
   const x=slider.valueAsNumber;
   const a=j-x,b=p+x,gap=Math.abs(a-b);
   const direction=x===0?'Original poll':Math.abs(x)+(Math.abs(x)===1?' point':' points')+' from '+(x>0?'JLP to PNP':'PNP to JLP');
   slider.setAttribute('aria-valuetext',direction);
   const reading=x===0?'One point separates the parties':gap===0?'Equal shares':(a>b?'JLP':'PNP')+' ahead by '+gap+(gap===1?' point':' points');
   result.innerHTML=`<div class="sh-tag">Hypothetical · ${direction}</div>
     <h4>${reading}</h4>
     ${[['JLP',j,a],['PNP',p,b]].map(([name,old,value])=>`<div class="sh-line"><strong>${name}</strong><span>Poll ${old}%</span><b>${value}%</b></div><div class="sh-rail"><i style="width:${value}%"></i><em style="left:${old}%"></em></div>`).join('')}
     <small>0–100% · Each white mark shows the published share. This does not forecast a winner.</small>`;
 }
 block.hidden=false;
 slider.addEventListener('input',change);
 block.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{
   slider.value=button.dataset.shift; change();
 }));
 change();
})();
