// Berosus: fire when all planets meet in Cancer, flood when they meet in Capricorn. How often do the seven really meet?
// Sun, Moon and the five old planets, geocentric, ecliptic of date. Run: node gather.cjs [-1000] [2200]
const A=require('../../../src/vendor/astronomy.cjs');
const Y0=+process.argv[2]||-1000,Y1=+process.argv[3]||2200,ut=y=>(y-2000)*365.2425;
const B=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn'];
const lon=(b,u)=>{const t=A.MakeTime(u);return A.Ecliptic(A.RotateVector(A.Rotation_EQJ_ECT?A.Rotation_EQJ_ECT(t):A.Rotation_EQJ_ECL(),A.GeoVector(b,t,true))).elon};
const L=(b,u)=>{const t=A.MakeTime(u);const v=A.RotateVector(A.Rotation_EQJ_ECT(t),A.GeoVector(b,t,true));return(Math.atan2(v.y,v.x)*180/Math.PI+360)%360};
const span=a=>{const s=[...a].sort((x,y)=>x-y);let g=0,i0=0;for(let i=0;i<s.length;i++){const d=(s[(i+1)%s.length]-s[i]+360)%360||(s.length==1?360:0);if(d>g){g=d;i0=(i+1)%s.length}}return{w:360-g,from:s[i0]}};
const sid=u=>24.74+(u/365.2425)*50.29/3600; // star zodiac of Babylon, slip against the seasons
const S=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const ev=[];let cur=null;
for(let u=ut(Y0);u<ut(Y1);u+=10){ if(span([L('Jupiter',u),L('Saturn',u)]).w>33)continue;
 if(span(['Jupiter','Saturn','Mars','Sun'].map(b=>L(b,u))).w>45)continue;
 for(let v=u;v<u+10;v+=.25){const a=B.map(b=>L(b,v)),r=span(a);if(r.w<=30){ if(cur&&v-cur.v<40){if(r.w<cur.w)Object.assign(cur,{w:r.w,at:v,a});cur.v=v}else{cur={w:r.w,at:v,v,a};ev.push(cur)}
   const t=new Set(a.map(x=>Math.floor(x/30))),q=new Set(a.map(x=>Math.floor(((x-sid(v)+360)%360)/30)));if(t.size==1)cur.trop=S[[...t][0]];if(q.size==1)cur.star=S[[...q][0]]}}}
for(const e of ev){const d=A.MakeTime(e.at).date;console.log(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),'arc',e.w.toFixed(1),'from',span(e.a).from.toFixed(0),'| seasons:',e.trop||'-','| stars:',e.star||'-')}
console.log(ev.length,'meetings within 30 degrees;',ev.filter(e=>e.trop).length,'in one sign of the seasons;',ev.filter(e=>e.star).length,'in one sign of the stars');
