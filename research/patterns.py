import math,random,json,sqlite3,collections
from fractions import Fraction as F
random.seed(2)
print('A relativity: the speed at which a tone rises by a musical interval, k -> (k2-1)/(k2+1)')
v=lambda k:(k*k-1)/(k*k+1)
for n,k in(('octave',F(2)),('fifth',F(3,2)),('fourth',F(4,3)),('major third',F(5,4)),('minor third',F(6,5)),('major sixth',F(5,3)),('whole tone',F(9,8)),('semitone',F(16,15))):
  s=v(k);g=2*k/(k*k+1);print(n,k,'speed',s,'clock',g,'triangle',g.numerator,s.numerator,s.denominator if s.denominator==g.denominator else '?',g.numerator**2+s.numerator**2==g.denominator**2)
add=lambda a,b:(a+b)/(1+a*b);print('fifth+fourth',add(v(F(3,2)),v(F(4,3))),'octave',v(F(2)),'two octaves',add(v(F(2)),v(F(2))),v(F(4)))
print('B head and feet 1.6 m, 80 years, microseconds',9.81*1.6/299792458**2*80*365.25*86400*1e6,'Sun loses tonnes a second',3.828e26/299792458**2/1000)
print('sound: speed for one octave as share of c',.6)
print('C crystal turns: 2cos(360/n) whole?',{n:round(2*math.cos(2*math.pi/n),4) for n in range(1,13)},'1/phi',2/(1+5**.5))
print('D zeros of zeta')
import mpmath
Z=[float(mpmath.zetazero(n).imag) for n in range(1,401)]
N=lambda t:t/2/math.pi*math.log(t/2/math.pi/math.e)+7/8
u=[N(t) for t in Z];sp=[b-a for a,b in zip(u,u[1:])];m=sum(sp)/len(sp);var=sum((s-m)**2 for s in sp)/len(sp)
print('mean',round(m,3),'spread',round(var,3),'chance 1, random matrix .178; closer than a quarter:',sum(s<.25 for s in sp)/len(sp),'chance',round(1-math.exp(-.25),3),'matrix about .012')
sv=bytearray([1])*2000000
for i in range(2,1415):
  if sv[i]:sv[i*i::i]=bytearray(len(sv[i*i::i]))
P=[i for i in range(2,2000000) if sv[i]];g=[(b-a)/math.log(a) for a,b in zip(P[70000:],P[70001:])];mm=sum(g)/len(g);print('prime gaps spread',round(sum((x-mm)**2 for x in g)/len(g)/mm**2,3),'most common gaps',collections.Counter(b-a for a,b in zip(P,P[1:])).most_common(4))
print('E first digits')
B=[math.log10(1+1/d) for d in range(1,10)]
def ben(x,name):
  c=collections.Counter(int(f'{abs(q):.6e}'[0]) for q in x if q);n=sum(c.values());p=[c[d]/n for d in range(1,10)];print(name,n,[round(q*100) for q in p],'expected',[round(b*100) for b in B],'mean gap',round(sum(abs(a-b) for a,b in zip(p,B))/9*100,1))
L=json.load(open('/tmp/nist/lines.json'));A=json.load(open('/tmp/nist/A.json'))
ben([l[2] for s in L for l in L[s]],'wavelengths');ben([l[0] for s in L for l in L[s]],'intensities, set by people');ben([a['ion'] for a in A.values()],'ionisation')
m=sqlite3.connect('/tmp/el/mendeleev/x/mendeleev/elements.db')
ben([r[0] for r in m.execute('select abundance_crust from elements') if r[0]],'crust');ben([r[0] for r in m.execute('select abundance_sea from elements') if r[0]],'sea')
print(collections.Counter(r[0] for r in m.execute('select half_life_unit from isotopes')).most_common(12))
U=dict(year=31557600,kyear=3.15576e10,Myear=3.15576e13,Gyear=3.15576e16,day=86400,hour=3600,minute=60,sec=1,msec=1e-3,usec=1e-6,nsec=1e-9);
hl=[r[0]*U.get(r[1],0) for r in m.execute('select half_life,half_life_unit from isotopes') if r[0] and r[1] in U];ben(hl,'half-lives in seconds');ben([h/31557600 for h in hl],'half-lives in years');ben([int(str(2**n)[:6]) for n in range(1,1001)],'powers of two')
a,b,fb=1,1,[]
for _ in range(1000):fb.append(a);a,b=b,a+b
ben([int(str(x)[:6]) for x in fb],'Fibonacci')
r=[(x-1)%9+1 for x in fb];print('F digit sums repeat after',next(k for k in range(1,60) if r[:200]==r[k:k+200]),r[:24])
print('Pascal diagonals',[sum(math.comb(n-k,k) for k in range(n//2+1)) for n in range(12)],'odd entries in first 64 rows',sum(math.comb(n,k)%2 for n in range(64) for k in range(n+1)),3**6)
tb=[(.4+.3*2**n if n>=0 else .4) for n in(-1,0,1,2,3,4,5,6,7)];ac=[.387,.723,1,1.524,2.77,5.203,9.58,19.2,30.05];print('Titius',[(round(t,1),a,f'{(t/a-1)*100:+.0f}%') for t,a in zip(tb,ac)])
print('G a chance to find seven: counts in the study of crystals',[7,14,32,230,17])
print('quartz 2^15',2**15)
# ionisation, true order
M={r[0]:r[1] for r in m.execute('select symbol,atomic_number from elements')};k=sorted(A,key=lambda s:M[s]);I=[A[s]['ion'] for s in k]
def cor(a):
  x,y=zip(*a);mx,my=sum(x)/len(x),sum(y)/len(y);return sum((p-mx)*(q-my) for p,q in a)/math.sqrt(sum((p-mx)**2 for p in x)*sum((q-my)**2 for q in y))
c={s:cor([(I[i],I[i+s]) for i in range(99-s) if I[i] and I[i+s]]) for s in range(1,41)};print('H ionisation shift',{a:round(b,2) for a,b in c.items()})
for lo,hi in((3,10),(11,18),(19,36),(37,54)):print(k[lo-1],k[hi-1],sorted(((round(cor([(I[i],I[i+s]) for i in range(lo-1,hi) if i+s<99 and I[i] and I[i+s]]),3),s) for s in range(1,36)),reverse=True)[:3])
