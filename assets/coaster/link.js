import {yardLink} from '../shandy/yard-link.js';

// C or H selects a course, then the number of carts and ten random characters.
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function roomCode(input){
  if(typeof input!=='string')return '';
  const code=input.toUpperCase().replace(/[\s-]/g,'');
  return /^[CH][23][A-HJ-NP-Z2-9]{10}$/.test(code)?code:'';
}
export function roomInfo(input){
  const code=roomCode(input);
  return code?{course:code[0]==='C'?'coast':'hills',size:Number(code[1])}:null;
}
export function cartLink(code,callbacks,size=2,course='coast'){
  const id=roomCode(code);
  if(id)({size,course}=roomInfo(id));
  if((code&&!id)||![2,3].includes(size)||!['coast','hills'].includes(course)){
    let cancelled=false;
    queueMicrotask(()=>{if(!cancelled)callbacks.error('Check the handcart room code and try again.')});
    return {send(){},close(){cancelled=true}};
  }
  return yardLink(id,{
    ...callbacks,
    open:seat=>callbacks.open(seat??1)
  },size,{
    namespace:'handcart',
    label:'handcart-v2-'+course+'-'+size,
    guestID:/^handcart-guest-[A-HJ-NP-Z2-9]{18}$/,
    bytes:1024,
    createId:()=>(course==='coast'?'C':'H')+size+
      Array.from(crypto.getRandomValues(new Uint8Array(10)),v=>alphabet[v%32]).join('')
  });
}
