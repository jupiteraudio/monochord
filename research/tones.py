# Needs data-in/ with xraydb.sqlite (pip xraydb), elements.db (pip mendeleev) and all_nist.csv (pip rascal).
import sqlite3,math,random,json,csv,collections
random.seed(5)
x=sqlite3.connect('data-in/xraydb.sqlite');m=sqlite3.connect('data-in/elements.db')
EL=m.execute('select atomic_number,symbol,name,abundance_crust,abundance_sea from elements where atomic_number<=98 order by 1').fetchall()
ion=dict(m.execute('select atomic_number,ionization_energy from ionizationenergies where ion_charge=1').fetchall()) if 0 else None
print([d[0] for d in m.execute('select * from ionizationenergies limit 1').description])
T=collections.defaultdict(dict)
for e,s,v in x.execute('select element,siegbahn_symbol,emission_energy from xray_transitions'):T[e][s]=v
K={};miss=[]
for z,s,n,*_ in EL:
  v=T[s].get('Ka1') or T[s].get('Ka2')
  if v:K[z]=v
  else:miss.append(s)
print('missing',miss,'n',len(K),{EL[z-1][1]:K[z] for z in(3,4,5,6,7,8,11,20,26,29,47,79,92) if z in K})
zz=[z for z in K if z>=11];X=zz;Y=[math.sqrt(K[z]) for z in zz];mx=sum(X)/len(X);my=sum(Y)/len(Y);b=sum((a-mx)*(c-my) for a,c in zip(X,Y))/sum((a-mx)**2 for a in X)
r=sum((a-mx)*(c-my) for a,c in zip(X,Y))/math.sqrt(sum((a-mx)**2 for a in X)*sum((c-my)**2 for c in Y));print('Moseley r',r,'zero at Z',mx-my/b)
f=lambda z:13.6057*.75*(z-1)**2
print('formula error %',{EL[z-1][1]:round(100*(K[z]/f(z)-1),1) for z in(4,6,8,13,20,26,30,40,50,60,79,92)})
print('Kb/Ka',{s:round(T[s]['Kb1']/T[s]['Ka1'],4) for s in('Al','Fe','Mo','Ag','W','U') if 'Kb1' in T[s]},'32/27',32/27)
print('hydrogen limit over line',[(n,n*n,n*n-1,round(1200*math.log2(n*n/(n*n-1)))) for n in(2,3,4,5,6)])
ALLOW=[1200*math.log2(a/b) for a,b in((1,1),(6,5),(5,4),(4,3),(3,2),(8,5),(5,3),(2,1))]
near=lambda c:min(abs(c%1200-k) for k in ALLOW)
sym={s:z for z,s,*_ in EL}
P='Na-Cl K-Cl C-O Si-O Al-O Fe-O Mg-O Ca-O Ti-O Zn-O Cu-O Fe-S Zn-S Pb-S Hg-S Ca-F N-O S-O P-O Ag-Cl Na-F K-Br Ga-As Cu-Zn Cu-Sn'.split()
iv=lambda a,b:1200*abs(math.log2(K[a]/K[b]))
ob=sum(near(iv(*[sym[q] for q in p.split('-')])) for p in P)/len(P);zs=list(range(6,84))
sm=[sum(near(iv(*random.sample(zs,2))) for _ in P)/len(P) for _ in range(10000)];print('compounds mean off',round(ob,1),'chance',round(sum(sm)/len(sm),1),'p',sum(s<=ob for s in sm)/len(sm))
M=dict(H2O=[3657,1595,3756],D2O=[2671,1178,2788],H2S=[2615,1183,2626],SO2=[1151,518,1362],N2O=[2224,589,1285],CO2=[1333,667,2349],HCN=[3311,712,2097],NH3=[3337,950,3444,1627],PH3=[2323,992,2328,1118],CH4=[2917,1534,3019,1306],CF4=[909,435,1281,632],CCl4=[459,217,776,314],SiH4=[2187,975,2191,914])
def md(L):
  v=[near(1200*math.log2(max(a,b)/min(a,b))) for i,a in enumerate(L) for b in L[:i]];return sum(v)/len(v)
ob=sum(md(v) for k,v in M.items() if k!='D2O')/12
sm=[sum(md([a*math.exp(random.uniform(-.1,.1)) for a in v]) for k,v in M.items() if k!='D2O')/12 for _ in range(6000)]
print('molecule chords',round(ob,1),'chance',round(sum(sm)/len(sm),1),'p',sum(s<=ob for s in sm)/len(sm),{k:round(md(v)) for k,v in M.items()})
for a,b in(([3657,1595,3756],[2671,1178,2788]),([3337,950,3444,1627],[2420,748,2564,1191]),([2917,1534,3019,1306],[2109,1092,2259,996])):print('light/heavy',[(round(p/q,3),round(1200*math.log2(p/q))) for p,q in zip(a,b)])
print('sqrt2 cents 600; OD/OH reduced mass',1200*math.log2(math.sqrt((2*16/18)/(16/17))))
R=list(csv.DictReader(open('data-in/all_nist.csv')))
for e in('He','Ne','Ar','Kr','Xe','Cu','Cd','Hg'):
  L=[]
  for q in R:
    try:w=float(q['obs_wl_vac(A)']);i=float(''.join(c for c in q['intens'] if c.isdigit() or c=='.'))
    except: continue
    if q['element']==e and q['sp_num']=='1' and 3800<w<7800:L.append((i,round(w/10,1)))
  print(e,len(L),sorted(L)[::-1][:9])

c=dict(m.execute('select atomic_number,abundance_crust from elements').fetchall());
ev=od=0
for z in range(6,82):
  if c.get(z) and c.get(z-1) and c.get(z+1) and z%2==0: ev+=1;od+=c[z]>math.sqrt(c[z-1]*c[z+1])
print('even richer than odd neighbours in crust',od,'of',ev,[EL[z-1][1] for z in range(6,82) if z%2==0 and c.get(z) and c.get(z-1) and c.get(z+1) and c[z]<=math.sqrt(c[z-1]*c[z+1])])
print('binomial p',sum(math.comb(ev,i) for i in range(od,ev+1))/2**ev)
