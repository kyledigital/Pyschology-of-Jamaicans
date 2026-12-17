// Editorial examples. Index of correct option varies with each word.
export const cuts=[
 ['walk-good','Walk good','Bus a come. Mi see yuh tomorrow. Walk good!',['Hurry up','Take care','Watch your step'],1,'It’s a warm send-off. You can say it to somebody driving home, too.'],
 ['criss','Criss','A who press yuh shirt? It look criss!',['It looks sharp','It needs a wash','It looks expensive'],0,'Here it’s a compliment. In another conversation, “everything criss” can mean everything is fine.'],
 ['nuff','Nuff','We need another pot. Nuff people a come.',['Important','Hungry','A lot of'],2,'Nuff tells you how many to cook for. You’ll hear the same idea in “nuff respect”.'],
 ['bashment','Bashment','Save mi a dance at di bashment tonight.',['The party','The rehearsal','The bus stop'],0,'Here it’s an event. You can also hear bashment used to describe something exciting.'],
 ['rhaatid','Rhaatid!','Rhaatid! A you sing so?',['Quiet down','Wow!','Sing again'],1,'The surprise is in the voice. It could be delight or disbelief.'],
 ['blabba','Blabba mout','Don’t tell him yet. Him a blabba mout.',['A late arrival','A storyteller','Someone who talks too much'],2,'The speaker wants to keep a secret. The clue is who they would leave out of the conversation.'],
 ['whappen','Wha’appen?','Wha’appen, bredren? Long time mi nuh see yuh.',['What’s up?','Where is it?','What time is it?'],0,'Among friends this can be a greeting. Nobody has to be in trouble.']
];
// Jamaica uses UTC−5 throughout the year.
export const day=new Date(Date.now()-5*3600000).toISOString().slice(0,10);
export const today=Math.floor(Date.parse(day)/86400000)%cuts.length;
