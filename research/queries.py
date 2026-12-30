import math,random,json
from fractions import Fraction as F
random.seed(7);np=None
# A locking widths, circle map t->t+Om-K/2pi sin(2pi t)
def W(Om,K,n=1500,skip=300):
  t=.1
  for i in range(skip): t=t+Om-K/2/math.pi*math.sin(2*math.pi*t)
  t0=t
  for i in range(n): t=t+Om-K/2/math.pi*math.sin(2*math.pi*t)
  return (t-t0)/n
def edge(p,q,K,side):
  # W monotone in Om: bisect
  w=p/q;lo,hi=(0-.2,1.2)
  for _ in range(26):
    m=(lo+hi)/2;x=W(m,K);e=6e-4
    if side<0: lo,hi=(m,hi) if x<w-e else (lo,m)
    else: lo,hi=(lo,m) if x>w+e else (m,hi)
  return (lo+hi)/2
print('A widths K=.95')
R=[(1,1),(1,2),(2,3),(1,3),(3,4),(3,5),(2,5),(4,5),(5,6),(5,8),(8,9),(5,7)]
for p,q in sorted(R,key=lambda r:-(edge(*r,.95,1)-edge(*r,.95,-1))): print(f'{q}:{p}',round(edge(p,q,.95,1)-edge(p,q,.95,-1),4),end='  ')
gold=(5**.5-1)/2
print('\nB hardest to approximate')
def hard(x):return min(q*q*abs(x-round(x*q)/q) for q in range(1,60))
print('golden',round(hard(gold),3),'sqrt2',round(hard(2**.5-1),3),'pi',round(hard(math.pi-3),4),'e',round(hard(math.e-2),4),'random median',round(sorted(hard(random.random()) for _ in range(20000))[10000],3),'best of 20000 random',round(max(hard(random.random()) for _ in range(20000)),3))
print('C solar system')
P=dict(Mercury=87.969,Venus=224.701,Earth=365.256,Mars=686.98,Jupiter=4332.59,Saturn=10759.22,Uranus=30688.5,Neptune=60182)
v=list(P.values());rat=[b/a for a,b in zip(v,v[1:])]
S=sorted({F(a,b) for a in range(1,10) for b in range(1,a+1) if a<=9 and a-b<=3})
def off(r):return min(abs(1200*math.log2(r/float(s))) for s in S)
D=lambda rr:sum(off(r) for r in rr)/len(rr)
print([(round(r,3),round(off(r))) for r in rat],'mean off cents',round(D(rat),1))
lo,hi=min(rat),max(rat);sim=[D([math.exp(random.uniform(math.log(1.5),math.log(7))) for _ in rat]) for _ in range(20000)]
sim2=[D([r*math.exp(random.uniform(-.15,.15)) for r in rat]) for _ in range(20000)]
print('share of random systems as good or better: uniform',sum(s<=D(rat) for s in sim)/20000,' jittered',sum(s<=D(rat) for s in sim2)/20000)
V=P['Earth']/P['Venus'];print('Venus Earth 13/8',V,1200*math.log2(V/1.625),'slip days in 8y',13*P['Venus']-8*P['Earth'])
print('D divisors')
d=lambda n:sum(n%k==0 for k in range(1,n+1))
L=json.load(open('data/concepts/beyond-twelve.json'))
import re;N=sorted({int(re.match(r'(\d+):',c['text']).group(1)) for c in L['claims'] if re.match(r'(\d+):',c['text'])});print(N)
tot=[]
for n in N:
  nb=[d(m) for m in range(math.ceil(n*.8),math.floor(n*1.2)+1) if m!=n];pc=(sum(x<d(n) for x in nb)+.5*sum(x==d(n) for x in nb))/len(nb);tot.append(pc);print(n,d(n),round(pc,2),end=' | ')
obs=sum(tot)/len(tot);
def rnd():
  o=[]
  for n in N:
    r=range(math.ceil(n*.8),math.floor(n*1.2)+1);m=random.choice(r);nb=[d(k) for k in r if k!=m];o.append((sum(x<d(m) for x in nb)+.5*sum(x==d(m) for x in nb))/len(nb))
  return sum(o)/len(o)
s=[rnd() for _ in range(4000)];print('\nmean percentile',round(obs,3),'chance p',sum(x>=obs for x in s)/4000)
print('E octave trick: chance that a random frequency, folded by octaves, lies within c cents of one of 12 notes')
for c in(5,10,20,50):print(c,min(1,24*c/1200),end=' ; ')
print(' five things all within 20 cents of some note:',.4**5,' at least one of 5 within 5 cents',1-.9**5)
print('F temple',[(n,[round(343/2/(x*.525),1) for x in dim]) for n,dim in dict(house=(60,30,20),holy=(20,20,20),hall=(40,30,20),ark=(300,50,30)).items()])
print('G Kepler: fastest to slowest angular speed of each planet, as seen from the Sun, = ((1+e)/(1-e))^2')
# Written down first: the intervals Kepler himself allows, and their octaves. Nearest one counts.
E=dict(Saturn=.0539,Jupiter=.0484,Mars=.0934,Earth=.0167,Venus=.0068,Mercury=.2056)
KS=[1200*math.log2(a/b) for a,b in((1,1),(25,24),(16,15),(9,8),(6,5),(5,4),(4,3),(3,2),(8,5),(5,3),(2,1))]
def near(c):return min(abs(c-k-1200*o) for k in KS for o in range(-1,4))
cen={k:2400*math.log2((1+e)/(1-e)) for k,e in E.items()};ob=sum(map(near,cen.values()))/6
KP=dict(Saturn=(5,4),Jupiter=(6,5),Mars=(3,2),Earth=(16,15),Venus=(25,24),Mercury=(12,5))
print({k:(round(c),round(near(c)),'off Kepler',round(c-1200*math.log2(KP[k][0]/KP[k][1]))) for k,c in cen.items()},'mean',round(ob,1))
def sy():return sum(near(2400*math.log2((1+x)/(1-x))) for x in (math.exp(random.uniform(math.log(.0068),math.log(.2056))) for _ in range(6)))/6
def sz():return sum(near(c*random.uniform(.8,1.25)) for c in cen.values())/6
print('chance does as well: free',sum(sy()<=ob for _ in range(20000))/20000,'shaken by a fifth',sum(sz()<=ob for _ in range(20000))/20000)
