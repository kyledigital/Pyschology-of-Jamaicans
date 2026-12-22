// The fixed-step game and the server replay must use the same interpolation.
export const clamp=x=>Math.max(0,Math.min(1,x));
export const smooth=x=>(x=clamp(x),x*x*(3-2*x));
export const mix=(a,b,t)=>a+(b-a)*t;
