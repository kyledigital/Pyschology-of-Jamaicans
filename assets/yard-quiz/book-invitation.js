import {bookInvitation} from '../finds/book-invitation.js';
const board=document.getElementById('board');
if(board){
 let pickedDaily=false;
 const daily=new URLSearchParams(location.search).get('mode')==='daily';
 if(daily)board.addEventListener('click',e=>{
  if(e.isTrusted&&e.target.closest?.('button.yq-answer:not(:disabled)'))pickedDaily=true;
 },true);
 const allowed=()=>{try{return localStorage.getItem('jp-anansi-quiet')!=='1'}catch{return true}};
 bookInvitation({
  root:board,watchChildren:true,
  target:()=>daily?(pickedDaily?board.querySelector('.yq-reveal'):null):(board.querySelector('.yq-review')?board:null),
  motion:()=>window.islandMotion?.current()!==false,
  ready:()=>allowed()&&!window.yardView?.current?.still,
  returnFocus:()=>daily?board.querySelector('.yq-daily-answer-title'):board.querySelector('.yq-row button')
 });
}
