// How dark was the torch walk to Eleusis? Years 500 to 300 BC. Boedromion = third month after the summer solstice,
// a month begins with the first evening at least 24 hours after new Moon. Greek days begin at sunset.
const A=require('../../../src/vendor/astronomy.cjs');
const O=new A.Observer(38.04,23.54,10),H=24;
const ut=y=>(y-2000)*365.2425;
const rise=(b,d,t)=>A.SearchRiseSet(b,O,d,t,2).ut;
const out={};const days=[1,6,15,19,20,21,22];
for(let y=-499;y<=-299;y++){
  // summer solstice: Sun at 90 degrees, search from May
  let t=A.SearchSunLongitude(90,A.MakeTime(ut(y)+100),200);
  let nm=A.SearchMoonPhase(0,t,40);for(let i=0;i<2;i++)nm=A.SearchMoonPhase(0,A.MakeTime(nm.ut+5),40);
  let s=rise('Sun',-1,A.MakeTime(nm.ut));while(s-nm.ut<1)s=rise('Sun',-1,A.MakeTime(s+.2)); // evening of day 1
  for(const d of days){const ss=rise('Sun',-1,A.MakeTime(s+d-1-.2));const mr=rise('Moon',1,A.MakeTime(ss-.35));
    const sr=rise('Sun',1,A.MakeTime(ss));const ill=A.Illumination('Moon',A.MakeTime(ss+.2)).phase_fraction;
    (out[d]??=[]).push([(mr-ss)*H,(sr-ss)*H,ill])}
}
const q=(a,p)=>{a=[...a].sort((x,y)=>x-y);return a[Math.floor(p*(a.length-1))].toFixed(1)};
for(const d of days.slice(2)){const o=out[d];console.log('evening that opens day',d,'| moonrise after sunset, hours: median',q(o.map(x=>x[0]),.5),'from',q(o.map(x=>x[0]),.05),'to',q(o.map(x=>x[0]),.95),'| night',q(o.map(x=>x[1]),.5),'h | lit part',q(o.map(x=>x[2]),.5))}
