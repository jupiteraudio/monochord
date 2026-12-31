import json,numpy as np,swisseph as s,math,sys
rng=np.random.default_rng(1);R=math.pi/180
A,B=json.load(open('d.json'));F=4 # Moshier
ap=lambda a,b:abs((a-b+180)%360-180)
T="Ju6 Ve12 Me20 Ma25 Sa30|Ve8 Me14 Ju22 Sa27 Ma30|Me6 Ju12 Ve17 Ma24 Sa30|Ma7 Ve13 Me19 Ju26 Sa30|Ju6 Ve11 Sa18 Me24 Ma30|Me7 Ve17 Ju21 Ma28 Sa30|Sa6 Me14 Ju21 Ve28 Ma30|Ma7 Ve11 Me19 Ju24 Sa30|Ju12 Ve17 Me21 Sa26 Ma30|Me7 Ju14 Ve22 Sa26 Ma30|Me7 Ve13 Ju20 Ma25 Sa30|Ve12 Ju16 Me19 Ma28 Sa30".split('|')
T=[[(x[:2],int(x[2:])) for x in r.split()] for r in T];term=lambda l:next(p for p,e in T[int(l%360//30)] if l%30<e)
HOME={'Su':[4],'Mo':[3],'Me':[2,5],'Ve':[1,6],'Ma':[0,7],'Ju':[8,11],'Sa':[9,10]};HIGH={'Su':0,'Mo':1,'Me':5,'Ve':11,'Ma':9,'Ju':3,'Sa':6};TR=[['Su','Ju'],['Ve','Mo'],['Sa','Me'],['Ve','Mo','Ma']]
FA=['Ma','Su','Ve','Me','Mo','Sa','Ju']
def claims(p,l,day):
    z=int(l%360//30);t=TR[z%4];return (z in HOME[p])+(HIGH[p]==z)+(t[0 if day else 1]==p or (len(t)>2 and t[2]==p))+(term(l)==p)+(FA[int(l%360//10)%7]==p)
def eq(l,b,e):
    x,y,z=math.cos(b*R)*math.cos(l*R),math.cos(b*R)*math.sin(l*R),math.sin(b*R);y,z=y*math.cos(e*R)-z*math.sin(e*R),y*math.sin(e*R)+z*math.cos(e*R);return math.degrees(math.atan2(y,x))%360,math.degrees(math.asin(z))
def dsa(d,la):return math.degrees(math.acos(max(-1,min(1,-math.tan(d*R)*math.tan(la*R)))))
def u(ra,d,mc,la):
    H=(ra-mc+180)%360-180;D=dsa(d,la);a=abs(H);v=90*a/D if a<D else 90+90*(a-D)/(180-D);return math.copysign(v,H)
def inv(v,d,la):
    D=dsa(d,la);a=abs(v);h=a/90*D if a<=90 else D+(a-90)/90*(180-D);return math.copysign(h,v)
def lun(jd): # last new or full moon
    f=lambda t:(s.calc_ut(t,1,F)[0][0]-s.calc_ut(t,0,F)[0][0])%180
    t=jd-f(jd)/12.19
    for _ in range(8):
        g=(f(t)+90)%180-90;t-=g/12.19
    if t>jd+.01:
        t-=14.76
        for _ in range(8):g=(f(t)+90)%180-90;t-=g/12.19
    return s.calc_ut(t,1,F)[0][0],round(((s.calc_ut(t,1,F)[0][0]-s.calc_ut(t,0,F)[0][0])%360)/180)%2==1
def chart(q):
    jb,la,lo=q['jb'],q['lat'],q['lon'];e=s.calc_ut(jb,s.ECL_NUT,F)[0][0];c,am=s.houses(jb,la,lo,b'P');asc,mc,ramc=am[0],am[1],am[2]
    P={n:s.calc_ut(jb,i,F)[0][:2] for n,i in zip(['Su','Mo','Me','Ve','Ma','Ju','Sa','Ur','Ne'],[0,1,2,3,4,5,6,7,8])};L={k:v[0] for k,v in P.items()}
    ra,d=eq(*P['Su'],e);day=abs(u(ra,d,ramc,la))<90
    pl=lambda l:int((l-asc+5)%360//30) in(0,6,8,9,10);h=None
    for n in(['Su','Mo'] if day else ['Mo','Su']):
        if pl(L[n]):h=n;break
    fo=(asc+L['Mo']-L['Su'])%360
    if h is None:
        z,full=lun(jb);pt=[L['Su'],z,asc] if day else [L['Mo'],z,fo];b=[(max(claims(n,l,day) for l in pt),n) for n in('Me','Ve','Ma','Ju','Sa') if pl(L[n])];b=[x for x in b if x[0]>=3]
        h=max(b)[1] if b else('Asc' if day or not full else 'Fo')
    if h=='Asc':us=90
    else:
        l,b=(fo,0) if h=='Fo' else P[h];us=u(*eq(l,b,e),ramc,la)
    dirs=[]
    for k in('Ma','Sa'):
        for a in(0,90,180,270):
            if a==0 and k==h:continue
            l=(L[k]+a)%360;r_,d_=eq(l,P[k][1] if a==0 else 0,e);H=(r_-ramc+180)%360-180;arc=(H-inv(us,d_,la))%360
            help_=term(l) in('Ju','Ve') or any(((L['Ju']+x-l)%360)<=12 for x in(90,120,180,240,270)) or any(((L['Ve']+x-l)%360)<=8 for x in(90,120,180,240,270));dirs.append((arc,help_))
    hard=[a for a,g in dirs if not g and a>=1]
    if -90<us<0 and h not in('Asc',): # west of the meridian: also its own setting
        r_,d_=eq(fo,0,e) if h=='Fo' else eq(*P[h],e);x=dsa(d_,la)-abs((r_-ramc+180)%360-180)
        if x>=1:hard.append(x)
    ang=[]
    for k in('Ma','Sa'):
        r_,d_=eq(*P[k],e);H=(r_-ramc+180)%360-180
        for v in(90,-90,0,180):ang.append((H-inv(v,d_,la))%360)
    h8=lambda l:(l-c[7])%360<(c[8]-c[7])%360
    lights=[x for x in('Su','Mo') if min(ap(L[x],asc),ap(L[x],mc),ap(L[x],asc+180),ap(L[x],mc+180))<=10]
    return dict(first=min(hard) if hard else 999,all=[a for a,_ in dirs]+[x for x in hard],ang=ang,sat=[L['Su'],L['Mo'],asc,mc],h8=any(h8(L[k]) for k in('Ma','Sa','Ur','Ne')),kid=any(ap(L[k],L[x])<=5 for k in('Ma','Sa') for x in lights),h=h)
t0=2300000;SAT=np.array([s.calc_ut(t0+10*i,6,F)[0][0] for i in range(17200)]);SX=np.unwrap(SAT*R)/R
sat=lambda j:np.interp(j,t0+10*np.arange(len(SX)),SX)
def perm(M,groups,n=5000):
    N=len(M);o=M[np.arange(N),np.arange(N)].mean();c=[]
    for _ in range(n):
        p=np.arange(N)
        for g in groups:p[g]=rng.permutation(g)
        c.append(M[np.arange(N),p].mean())
    c=np.array(c);return o,c.mean(),(1+(c>=o-1e-12).sum())/(n+1)
def run(name,D,infants):
    C=[chart(q) for q in D];age=np.array([q['age'] for q in D])
    if infants:
        k=np.array([c['kid'] for c in C]);y=age<1;o=y[k].mean();r=[y[rng.permutation(len(y))][k].mean() for _ in range(5000)];print(name,'T6 deaths before 1: with sign',f'{o:.3f} (n={k.sum()}) without {y[~k].mean():.3f} p={(1+sum(x>=o for x in r))/5001:.3f}')
        keep=age>=1;C=[c for c,z in zip(C,keep) if z];D=[c for c,z in zip(D,keep) if z];age=age[keep]
    N=len(D);jb=np.array([q['jb'] for q in D])
    if infants:g=[np.arange(N)]
    else:
        o=np.argsort(jb);g=[];cur=[o[0]]
        for i in o[1:]:
            if jb[i]-jb[cur[0]]<3*365.25:cur.append(i)
            else:g.append(np.array(cur));cur=[i]
        g.append(np.array(cur))
    f=np.array([c['first'] for c in C]);print(name,'N',N,'givers',{h:sum(c['h']==h for c in C) for h in set(c['h'] for c in C)},'foretold median',np.median(f),'true median',np.median(age))
    M=np.abs(f[:,None]-age[None])<=2;print('T1 first direction within 2 years: %.3f chance %.3f p=%.3f'%perm(M,g))
    ok=f<150;print('   rank correlation foretold/true',round(float(np.corrcoef(np.argsort(np.argsort(f)),np.argsort(np.argsort(age)))[0,1]),3),' mean miss',round(float(np.abs(f[ok]-age[ok]).mean()),1),'years; guessing the median for all misses by',round(float(np.abs(age-np.median(age)).mean()),1))
    for nm,k in(('T2 any direction within 1 year','all'),('T3 to the angles within 1 year','ang')):
        M=np.array([np.min(np.abs(np.array(c[k])[:,None]-age[None]),0)<=1 for c in C]);print(nm+': %.3f chance %.3f p=%.3f'%perm(M,g))
    S=sat(jb[:,None]+age[None]*365.2422);M=np.zeros((N,N),bool);sp=np.array([c['sat'] for c in C])
    for k in range(4):
        d=(S-sp[:,k][:,None])%90;M|=np.minimum(d,90-d)<=1.5
    print('T4 Saturn on the day: %.3f chance %.3f p=%.3f'%perm(M,g))
    h=np.array([c['h8'] for c in C]);d=age[~h].mean()-age[h].mean();r=[]
    for _ in range(5000):
        a=age.copy()
        for q in g:a[q]=age[rng.permutation(q)]
        r.append(a[~h].mean()-a[h].mean())
    print('T5 hard planet in 8: %d people, live %.2f years less, p=%.3f'%(h.sum(),d,(1+sum(x>=d for x in r))/5001))
if __name__=='__main__':
    run('A',A,True);run('B',B,False)
