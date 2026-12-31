// Hesiod, Works and Days 383, 564 and 609, against the computed sky at Ascra. Run: node stars.cjs -700
const A=require('../../../src/vendor/astronomy.cjs');
const obs=new A.Observer(38.33,23.1,400);
// J2000 + proper motion mas/yr
const S={Pleiades:[56.8712,24.1051,19.35,-43.11],Arcturus:[213.9153,19.1824,-1093.4,-2000.1],Sirius:[101.2872,-16.7161,-546,-1223],Orion:[84.0534,-1.2019,1.5,-1]};
const Y=+process.argv[2]||-700;
const slots={Pleiades:'Star1',Arcturus:'Star2',Sirius:'Star3',Orion:'Star4'};
for(const k in S){const[r,d,pr,pd]=S[k];const dt=Y-2000;const dec=d+pd*dt/3.6e6,ra=r+pr*dt/3.6e6/Math.cos(d*Math.PI/180);A.DefineStar(slots[k],ra/15,dec,1000)}
const alt=(b,t)=>{const e=A.Equator(b,t,obs,true,true);const h=A.Horizon(t,obs,e.ra,e.dec,null);return h};
const T=d=>A.MakeTime(d);
const sol=A.Seasons(Y);const ws=A.Seasons(Y-1).dec_solstice.ut, ss=sol.jun_solstice.ut;
// find time near day ut0 when sun altitude = -h, evening/morning
function sunAt(day,h,morn){let base=Math.floor(day)+.5-23.1/360; // local midnight approx (ut days from J2000 noon)
 let lo=morn?base:base+.5,hi=morn?base+.5:base+1;for(let i=0;i<30;i++){const m=(lo+hi)/2;const a=alt('Sun',T(m)).altitude;if(morn? a<-h : a>-h)lo=m;else hi=m}return T((lo+hi)/2)}
function scan(star,h,morn,rise){ // events: star crossing altitude 0 at sun alt -h
 const out=[];let p=null;for(let d=0;d<372;d++){const t=sunAt(ws+d,h,morn);const H=alt(slots[star],t);if(p&&Math.sign(p.altitude)!=Math.sign(H.altitude)){const east=H.azimuth<180;out.push({d,east,up:H.altitude>0})}p=H}return out}
console.log('year',Y,'winter solstice',sol&&A.Seasons(Y-1).dec_solstice.date.toISOString(),'summer +',(ss-ws).toFixed(1));
for(const h of [12,14,16,18]){const e=scan('Pleiades',h,false).filter(x=>!x.east),m=scan('Pleiades',h,true);const mr=m.filter(x=>x.east),ms=m.filter(x=>!x.east);
 console.log('Pleiades sun -'+h,'last seen in the west day',e.map(x=>x.d),'first seen at dawn',mr.map(x=>x.d),'hidden',mr[0].d-e[0].d,'morning setting',ms.map(x=>x.d))}
for(const h of [5,7,9,11]){console.log('Arcturus sun -'+h,'evening rising',scan('Arcturus',h,false).filter(x=>x.east).map(x=>x.d),'dawn rising',scan('Arcturus',h,true).filter(x=>x.east).map(x=>x.d))}
const dr=scan('Arcturus',9,true).filter(x=>x.east)[0].d;const t=sunAt(ws+dr,9,true);
for(const s of['Sirius','Orion','Pleiades','Arcturus'])console.log('at dawn rising of Arcturus',s,alt(slots[s],t).altitude.toFixed(1),alt(slots[s],t).azimuth.toFixed(1));
