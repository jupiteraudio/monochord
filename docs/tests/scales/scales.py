# Intervals in measured scales of the world against random scales with the same number of notes. Data: DaMuSc, CC BY 4.0 (McBride, Passmore, Tlusty 2023).
import csv,random,collections,statistics as st,sys
R=[r for r in csv.DictReader(open(sys.argv[1])) if r['Theory']=='N']
random.seed(7)
S=[[float(x) for x in r['scale'].split(';')] for r in R]
def steps(s):return [b-a for a,b in zip(s,s[1:])]
def ivs(s):
  o=s[-1];p=s[:-1];n=len(p);return [((p[j]-p[i])%o)*1200/o for i in range(n) for j in range(n) if i!=j]
def rnd(n,m=80):
  free=1200-n*m;c=sorted(random.random() for _ in range(n-1));g=[b-a for a,b in zip([0]+c,c+[1])];s=[0]
  for x in g:s.append(s[-1]+m+x*free)
  return s
def near(s,c,t=20):v=ivs(s);return sum(abs(x-c)<=t for x in v)/len(v)
def has(s,c,t=20):return any(abs(x-c)<=t for x in ivs(s))
n=collections.Counter(len(s)-1 for s in S);print(len(S),sorted(n.items()))
N=[rnd(len(s)-1) for s in S for _ in range(20)]
for c in (200,300,386,498,600,702,833,1000):
  print(c,'share of intervals %.3f against %.3f | scales that have one %.2f against %.2f'%(st.mean(near(s,c) for s in S),st.mean(near(s,c) for s in N),st.mean(has(s,c) for s in S),st.mean(has(s,c) for s in N)))
d=lambda s:st.pstdev(steps(s))
print('spread of steps, real and random',round(st.median(map(d,S)),1),round(st.median(map(d,N)),1))
reg=collections.defaultdict(list)
for r,s in zip(R,S):reg[r['Region']].append(s)
for k,v in reg.items():
  print(k,len(v),'five or seven %.2f'%st.mean(len(s)-1 in(5,7) for s in v),'has a fifth %.2f'%st.mean(has(s,702) for s in v),'random %.2f'%st.mean(has(rnd(len(s)-1),702) for s in v for _ in range(20)))
soc=collections.defaultdict(list)
for r,s in zip(R,S):soc[r['SocID']].append(s)
print('peoples',len(soc),'mean over peoples: has a fifth %.2f, five or seven %.2f'%(st.mean(st.mean(has(s,702) for s in v) for v in soc.values()),st.mean(st.mean(len(s)-1 in(5,7) for s in v) for v in soc.values())))
