'use strict';
const {boards}=require('../../assets/legends/boards');
function valid(s){
 if(!s||typeof s.endpoint!=='string'||s.endpoint.length>1500||
 !/^https:\/\/(?:fcm\.googleapis\.com\/(?:fcm\/send|wp)\/|updates\.push\.services\.mozilla\.com\/wpush\/v[12]\/|(?:[a-z0-9-]+\.)?push\.apple\.com\/)[a-zA-Z0-9_:.=-]+$/.test(s.endpoint))return false;
 return typeof s.keys?.p256dh==='string'&&typeof s.keys?.auth==='string'&&
 /^B[A-Za-z0-9_-]{86}$/.test(s.keys.p256dh)&&/^[A-Za-z0-9_-]{22}$/.test(s.keys.auth);
}
function config(){
 const publicKey=process.env.CROWN_PUBLIC_KEY,privateKey=process.env.CROWN_PRIVATE_KEY;
 if(publicKey&&privateKey)return {publicKey,privateKey,subject:'https://learnjamaica.com/alive/player.html'};
}
async function drain(db,sender){
 const vapidDetails=config();
 if(!sender&&!vapidDetails)return;
 const send=sender||require('web-push').sendNotification;
 const jobs=await db({payload:{action:'dispatch'}});
 await Promise.allSettled(jobs.map(async({board,subscription})=>{
  if(!valid(subscription)||!Object.hasOwn(boards,board))return;
  try{
   await send(subscription,JSON.stringify({board}),{vapidDetails,TTL:3600,timeout:3000});
  }catch(e){
   if([410,404].includes(e.statusCode))await db({payload:{action:'gone',subscription}});
  }
 }));
}
module.exports={valid,config,drain};
