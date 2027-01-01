// The sky of the start of the Kali Yuga, 18 February 3102 BC (Julian day 588465.5, midnight at Ujjain is JD 588465.29)
const A=require('../../../src/vendor/astronomy.cjs');
const u=588465.29-2451545,t=A.MakeTime(u);
const L=b=>{const v=A.RotateVector(A.Rotation_EQJ_ECT(t),A.GeoVector(b,t,true));return(Math.atan2(v.y,v.x)*180/Math.PI+360)%360};
const a=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn'].map(b=>[b,L(b)]);for(const[b,x]of a)console.log(b,x.toFixed(1));
const s=a.map(x=>x[1]).sort((x,y)=>x-y);let g=0;s.forEach((x,i)=>g=Math.max(g,(s[(i+1)%7]-x+360)%360));console.log('arc of all seven',(360-g).toFixed(1));
