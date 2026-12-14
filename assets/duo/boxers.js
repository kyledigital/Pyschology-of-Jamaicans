const cream='#fff1d3',gold='#ffbb23';
export const roster=[
 {name:'Dre Stone',tag:'Stone',home:'Kingston',style:'fade',skin:'#834331',short:'#05848b',trim:'#ffca22',glove:'#009eaa',stat:'All-rounder',speed:1.04,punch:1,regen:1},
 {name:'Levi Flash',tag:'Flash',home:'Portmore',style:'braids',skin:'#af5e38',short:'#8728ac',trim:'#ffd547',glove:'#d22c41',stat:'Quick hands',speed:1.18,punch:.9,regen:1},
 {name:'Omar Duke',tag:'Duke',home:'May Pen',style:'fade',skin:'#5b3027',short:'#be212a',trim:cream,glove:'#e72d1d',stat:'Heavy hitter',speed:.93,punch:1.19,regen:.95},
 {name:'Ryan Lion',tag:'Lion',home:'Montego Bay',style:'locks',skin:'#8f492e',short:'#222439',trim:gold,glove:'#e38e15',stat:'Endurance',speed:1,punch:1.02,regen:1.26}
];
export const attacks={
 jab:{time:.328,cost:10,hp:7,range:1.15},
 cross:{time:.48,cost:17,hp:13,range:1.23},
 hook:{time:.648,cost:23,hp:19,range:1.02}
};
export function fresh(id,x){return {id,x,z:0,hp:100,st:100,power:0,guard:0,walk:0,down:0,falls:0,hurt:0,attack:null,rest:0,points:0,stun:0,counter:0,chain:0,lastTime:-1,lastKind:''}}
