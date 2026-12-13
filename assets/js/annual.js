// Complete calendar years. The original seven stops keep their sources, artwork and links.
(()=>{
 const additions=[
 [2011,'Popcaan','Dancehall','Ravin','Ravin','song/1022007172',
 'Popcaan makes a night out sound like an invitation addressed to you. Listen for the grain in his high notes. Even with the bass low on a phone speaker, that voice carries the party.',
 'Apple Music dates “Ravin” to June 2011.','7qZqXmMh46fRWUPEaPhTGr','Ey5MrjIGfKY'],
 [2013,'Chronixx','Roots reggae','Here Comes Trouble','Here Comes Trouble','song/1337817862',
 'A warning arrives on a tune you could whistle. Chronixx lets the melody float, then bites down hard on the last word of a line. That contrast gets our vote.',
 'The song appears on the Rootsman Riddim EP, released in February 2013.','5Wwr2S7QZTR5PVJn6jhgdk','LfeIfiiBTfY'],
 [2016,'Alkaline','Dancehall','New Level Unlocked','City','album/new-level-unlocked/1513689602',
 'Put on “City” and follow the wobble in Alkaline’s voice. He can sound defiant and wounded in the same breath. That little crack is the sound of this year for us.',
 'New Level Unlocked arrived in March 2016.','5BAP8Dol0t3QO5x6qfwcdh','I8NKj3-4PEU'],
 [2020,'Lila Iké','Reggae','The ExPerience','Where I’m Coming From','album/the-experience/1513974037',
 'On “Where I’m Coming From”, the pauses leave you leaning in, waiting for the next piece of the story. On the EP, that quiet confidence holds seven very different songs together.',
 'The seven-track EP came out in May 2020. Our year marks the EP release.','2jQENRPVxXb8TcTAXW6wpQ','hXRUP4jp5gQ'],
 [2021,'Spice','Dancehall','10','Go Down Deh · with Sean Paul & Shaggy','album/10/1578750390',
 'Two unmistakable voices walk into a Spice record. Listen to how fast she takes the room back each time the hook returns. This is her party.',
 'Spice released 10 through VP Music Group on 6 August 2021.','58dGRQrNmAJeRMFuguUbvD','zQ2gReBlHg0'],
 [2022,'Skeng','Dancehall','Likkle Miss','Likkle Miss','album/likkle-miss-single/1634061579',
 'Two minutes and change. Skeng clips his words so tightly that the silences start doing some of the drumming. Play the original and count how quickly the hook is back.',
 'The original single came out in July 2022.','7vqvgXQ94BBiTtfzf6w7Nh','2fEAr8Zm1R0'],
 [2023,'Teejay','Dancehall','Drift · with DJ Mac','Drift','album/drift-single/1695036766',
 'Try keeping your shoulders still when the vocal drops out. The beat practically teaches the dance. Teejay gives the crowd just enough room to put its own step on it.',
 'Teejay and DJ Mac’s June single includes the original, sped-up and slowed versions.','0ydoqpTVhaDzjDg7WVcg4m','aDbtkjD0zFg'],
 [2024,'Vybz Kartel','Dancehall','Freedom Street · live','The Comet','album/the-comet-single/1768430368',
 'In 2010 we picked him for a song. This time it’s for a night. At Freedom Street, years of listening in cars, shops and kitchens came together in one crowd. Start with “The Comet” for his return to the mic.',
 'Freedom Street took place on 31 December 2024.','1cme0rvW9bwxC3vwQw5w2t','C3kV68H6tyI'],
 [2025,'Shenseea','Dancehall crossover','Shake It to the Max (Fly) · remix','Shake It to the Max (Fly) · remix','album/shake-it-to-the-max-fly-remix-single/1795039318',
 'Our pick is Shenseea for the way she changes the temperature of a shared record. Hear the smooth swing of MOLIY’s hook, then the sharp edges Shenseea puts on her delivery.',
 'The February remix credits MOLIY, Silent Addy, Skillibeng and Shenseea.','0QCIpQV3twfqo9kh0t8Zza','awvG6RiENXg']
 ];
 const sides=window.CULTURE_SIDES;
 sides.forEach((row,i)=>row.motif=i);
 for(const [year,artist,sound,track,title,apple,take,evidence,spotify,video] of additions){
   const show=year===2024;
   sides.push({year,artist,sound,track,apple,take,evidence,sleeve:artist,ink:'#181512',spot:'#ffd85b',paper:'#fff3cc',
     outlet:show?'The Gleaner':'Release credits',url:show?'https://past.jamaica-gleaner.com/article/entertainment/20250104/kartel-promises-best-yet-come':'https://music.apple.com/us/'+apple});
   window.soundEdition.cuts[year]=[spotify,video,title];
 }
 sides.sort((a,b)=>a.year-b.year);
})();
