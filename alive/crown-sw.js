importScripts('/assets/legends/boards.js');
self.addEventListener('push',event=>{
 let key,test;
 try{({board:key,test}=event.data.json())}catch{}
 const b=Object.hasOwn(LegendsDirectory.boards,key)&&LegendsDirectory.boards[key];
 event.waitUntil(self.registration.showNotification('Defend Yuh Crown!',{
  body:test?'Test alert received. Your crown is on watch.':b?'Someone beat your '+b.name+' · '+b.label+' record. Ready for another round?':'Check your Arcade Pass for a new challenge.',
  icon:'/assets/lj180.png',tag:'crown-'+(b?key:'arcade')
 }));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil(clients.openWindow('/alive/player.html#crown'));
});
