import {setup} from './course.mjs';
export const drive=new URLSearchParams(location.search).get('race');
export const route=TaxiRoutes.all.find(r=>r.id===drive&&['hills','coast'].includes(r.id))||TaxiRoutes.all[0];
export const racing=route.id!=='kingston';
export function start(signal){
 const r=new TaxiRun('day',()=>{},489,route);
 return setup(r,signal);
}
