// One set of woodcut fruit marks for the stall, order slip and arcade sign.
window.stallFruit=(()=>{
 const ink='#2a182d',gold='#ffcc35',jade='#11635b',mint='#70cf60',cream='#ffedba';
 const p=(d,col,w=3)=>`<path d="${d}" fill="${col}" stroke="${ink}" stroke-width="${w}"/>`;
 const l=(d,col,w=3)=>`<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none"/>`;
 const leaf=p('M37 18Q43 0 65 9Q53 24 37 18',mint)+l('M38 19L32 9',ink,4);
 const marks=[
  p('M17 33Q25 12 46 17Q64 21 62 40Q60 61 32 63Q2 63 11 56Q16 49 17 33Z',gold)+p('M20 32Q31 13 47 19Q60 24 60 38Q54 23 20 32','#ff6640',0)+leaf+l('M26 36Q24 44 21 48',cream,4),
  p('M45 17L39 8L47 4L54 14Q77 45 45 64L40 59Q43 55 44 52Q24 65 7 45L9 39Q35 48 45 17Z',gold)+p('M48 17Q59 48 17 60L12 55Q37 49 48 17Z','#ffac26')+l('M54 22Q64 41 48 55',cream,3),
  p('M16 30Q15 20 31 21Q36 14 43 20Q60 16 57 34Q69 42 57 51Q57 64 44 60Q31 69 23 59Q10 59 14 48Q3 38 16 30Z','#ef4630')+p('M26 21L32 17Q34 8 23 7Q38 1 41 17L48 22L37 20Z',mint)+l('M32 31Q25 36 27 49M48 31Q56 43 45 50','#ae1836',4)+l('M19 37L19 41M34 28L38 27',cream,3),
  p('M17 33Q30 10 50 19Q70 28 59 45Q50 63 24 64Q7 62 11 46Z',jade)+p('M17 37Q43 8 54 25Q66 42 32 56Q6 64 17 37',mint)+p('M24 39Q44 20 51 29Q59 41 33 51Q15 56 24 39',cream,0)+p('M27 38Q39 31 43 41Q46 51 31 52Q16 50 27 38','#ae562e')+l('M51 18L57 11',ink,4),
  p('M8 41Q6 12 35 14Q62 10 64 37Q68 64 34 64Q10 63 8 41',mint)+l('M36 19Q34 10 43 4',ink,5)+Array.from({length:4},(_,i)=>l([0,1,2].map(j=>'M'+(14+11*j+5*(i%2))+' '+(28+8*i)+'l4 -3 4 3').join(''),jade,2.4)).join('')+l('M17 32Q19 22 29 20',cream,3),
  p('M8 38Q9 14 34 20Q60 10 64 36Q67 62 37 64Q8 62 8 38','#f75133')+p('M13 45Q45 67 61 33Q63 57 38 61Q15 61 13 45','#c72c38',0)+p('M34 25L19 21L30 18L27 7L37 17L48 9L42 18L57 24L39 23L34 34Z',mint)+l('M18 35L21 31',cream,5)
 ];
 return (i,x=0,y=0,size=72)=>`<g transform="translate(${x} ${y}) scale(${size/72})" stroke-linecap="round" stroke-linejoin="round">${marks[i]}</g>`
})();
