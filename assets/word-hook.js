import {cuts,today} from './daily-words.js';
for(const cue of document.querySelectorAll('[data-word]'))cue.textContent='“'+cuts[today][1]+'”';
