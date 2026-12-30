import math,random
random.seed(3)
G,c,hb,mp,me,e,k,eps,mu=6.6743e-11,2.99792458e8,1.054571817e-34,1.67262e-27,9.10938e-31,1.602177e-19,8.98755e9,8.8541878e-12,1.25663706e-6
print('force ratio e-p',k*e*e/(G*mp*me),'p-p',k*e*e/(G*mp*mp),'light from E and M',1/math.sqrt(eps*mu))
a=k*e*e/hb/c;ag=G*mp*mp/hb/c
print('alpha',1/a,'alphaG',ag);print('planet atoms (a/ag)^1.5',(a/ag)**1.5,'Jupiter',1.898e27/mp,'star ag^-1.5',ag**-1.5,'Sun',1.989e30/mp,'Earth',5.97e24/mp)
print('stars go from .08 to ~150 suns:',.08*1.989e30/mp,150*1.989e30/mp)
print('atoms in human',7e27,'geo mean atom & star count',math.sqrt(1.2e57))
# electric imbalance that would cancel gravity between two bodies: q/m
q=math.sqrt(G/k);print('charge per kg to cancel gravity',q,'one electron too many per',e/q/mp,'nucleons')
# Bohr orbits & Kepler
print('Bohr r=n2,T=n3 -> T2/r3',[(n**6)/(n**6) for n in(1,2,3)])
# repelling points on a sphere
def relax(n,tries=14):
  best=None
  for _ in range(tries):
    P=[]
    for _ in range(n):
      v=[random.gauss(0,1) for _ in 'xyz'];l=math.hypot(*v);P.append([x/l for x in v])
    st=.1
    def E(P):return sum(1/math.dist(P[i],P[j]) for i in range(n) for j in range(i))
    en=E(P)
    for _ in range(900):
      Q=[]
      for i in range(n):
        f=[0,0,0]
        for j in range(n):
          if i!=j:
            d=math.dist(P[i],P[j])**3
            for t in range(3):f[t]+=(P[i][t]-P[j][t])/d
        v=[P[i][t]+st*f[t]/n for t in range(3)];l=math.hypot(*v);Q.append([x/l for x in v])
      ne=E(Q)
      if ne<en: P,en,st=Q,ne,st*1.1
      else: st*=.5
      if st<1e-9:break
    if best is None or en<best[0]:best=(en,P)
  return best
phi=(1+5**.5)/2
def nrm(V):return [[x/math.hypot(*v) for x in v] for v in V]
from itertools import product
S={4:nrm([(1,1,1),(1,-1,-1),(-1,1,-1),(-1,-1,1)]),6:nrm([(s if i==j else 0 for i in range(3)) for j in range(3) for s in(1,-1)] and [[s if i==j else 0 for i in range(3)] for j in range(3) for s in(1,-1)]),8:nrm(list(product((1,-1),repeat=3))),
12:nrm([p for a_,b in product((1,-1),(phi,-phi)) for p in((0,a_,b),(a_,b,0),(b,0,a_))]),20:nrm(list(product((1,-1),repeat=3))+[p for a_,b in product((1/phi,-1/phi),(phi,-phi)) for p in((0,a_,b),(a_,b,0),(b,0,a_))])}
for n in(2,3,4,5,6,7,8,12,20):
  b=relax(n,14 if n<20 else 6);ang=sorted({round(math.degrees(math.acos(max(-1,min(1,sum(x*y for x,y in zip(b[1][i],b[1][j])))))),1) for i in range(n) for j in range(i)})
  pl=sum(1/math.dist(S[n][i],S[n][j]) for i in range(n) for j in range(i)) if n in S else None
  print(n,'best',round(b[0],4),'Platonic',pl and round(pl,4),'smallest angles',ang[:4])
print('tetra angle',math.degrees(math.acos(-1/3)))
print('2 x tetrahedral',[n*(n+1)*(n+2)//3 for n in range(1,7)],'shells 2n2',[2*n*n for n in range(1,5)])
# compositions, atoms (percent or relative)
H=dict(H=62,O=24,C=12,N=1.1,Ca=.22,P=.22,S=.038,Na=.037,K=.033,Cl=.024,Mg=.015,Fe=.00067,Si=.0058)
Sun=dict(H=1e6,O=490,C=269,N=68,Ca=2.2,P=.26,S=13,Na=1.7,K=.11,Cl=.32,Mg=40,Fe=32,Si=32)
Sea=dict(H=66.2,O=33.1,C=.0014,N=.0000,Ca=.006,P=1e-6,S=.017,Na=.28,K=.006,Cl=.33,Mg=.033,Fe=1e-8,Si=6e-5);Sea['N']=1.8e-5
Cr=dict(H=2.9,O=60,C=.035,N=.0028,Ca=2.2,P=.07,S=.023,Na=2.1,K=1.1,Cl=.0085,Mg=2.0,Fe=2.1,Si=20.5)
def rk(d):s=sorted(d.values());return {k:s.index(v) for k,v in d.items()}
def sp(a,b):
  A,B=rk(a),rk(b);n=len(A);return 1-6*sum((A[k]-B[k])**2 for k in A)/n/(n*n-1)
def p(a,b):
  r=sp(a,b);ks=list(b);c_=0
  for _ in range(20000):
    v=list(b.values());random.shuffle(v);c_+=sp(a,dict(zip(ks,v)))>=r
  return round(r,2),c_/20000
print('human~sun',p(H,Sun),'human~sea',p(H,Sea),'human~crust',p(H,Cr),'sun~crust',p(Sun,Cr),'sun~sea',p(Sun,Sea))
