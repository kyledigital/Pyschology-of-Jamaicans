// Original Learn Jamaica character scenes, one for each editorial slang example.
const scenes={
 'walk-good':['A woman waves goodbye as a friend boards a minibus.','#c1dfca'],
 'criss':['A friend admires the sharp collar of a freshly pressed shirt.','#ffd39f'],
 'nuff':['Two cooks get another pot ready as more people arrive.','#ffd489'],
 'bashment':['Friends dance in an open-air courtyard at night.','#e7c8db'],
 'rhaatid':['A listener reacts with surprise as someone sings at a microphone.','#f7c0ad'],
 'blabba':['Two people whisper while a neighbour chats animatedly on the veranda.','#eed0a9'],
 'whappen':['Two friends greet each other with a hand clasp on the street.','#d5e0ae']
};
export function sceneFor(slug){
 const scene=scenes[slug];
 return scene?{src:'/assets/images/slang/'+slug+'.webp',alt:scene[0],paper:scene[1]}:null;
}
