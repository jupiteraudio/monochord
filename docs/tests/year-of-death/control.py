from test import *
# control: plant the rule in some people
K=[q for q in A if q['age']>=1];C=[chart(q) for q in K];age=np.array([q['age'] for q in K]);f=np.array([c['first'] for c in C]);N=len(K);g=[np.arange(N)]
for sh in(.02,.03,.05,.1):
    ps=[]
    for r in range(20):
        a=age.copy();w=rng.random(N)<sh;w&=f<100;a[w]=f[w]+rng.normal(0,.7,w.sum());M=np.abs(f[:,None]-a[None])<=2;ps.append(perm(M,g,400)[2])
    print('planted in',sh,'found in',sum(p<.05 for p in ps),'of 20')
# how often does at least one of the four methods hit
jb=np.array([q['jb'] for q in K]);S=sat(jb+age*365.2422);h1=np.abs(f-age)<=2;h2=np.array([min(abs(np.array(c['all'])-x))<=1 for c,x in zip(C,age)]);h3=np.array([min(abs(np.array(c['ang'])-x))<=1 for c,x in zip(C,age)]);h4=np.array([any(min((z-p)%90,90-(z-p)%90)<=1.5 for p in c['sat']) for c,z in zip(C,S)])
print('any of four methods hits',(h1|h2|h3|h4).mean())
J=lambda y,m,d,h:s.julday(y,m,d,h)
L=[('Queen Victoria',J(1819,5,24,4.25+.01),51.5,-.14,(1901,1,22)),('Friedrich Nietzsche',J(1844,10,15,10-12.13/15),51.24,12.13,(1900,8,25)),('Carl Jung',J(1875,7,26,19.53-9.32/15),47.6,9.32,(1961,6,6)),('Winston Churchill',J(1874,11,30,1.5),51.85,-1.35,(1965,1,24)),('Albert Einstein',J(1879,3,14,11.5-10/15),48.4,10,(1955,4,18)),('Pablo Picasso',J(1881,10,25,23.25+4.42/15),36.72,-4.42,(1973,4,8)),('John F. Kennedy',J(1917,5,29,20),42.33,-71.12,(1963,11,22)),('Elizabeth II',J(1926,4,21,1.67),51.5,-.14,(2022,9,8)),('Martin Luther King',J(1929,1,15,18),33.75,-84.39,(1968,4,4)),('Grace Kelly',J(1929,11,12,10.52),39.95,-75.16,(1982,9,14)),('Elvis Presley',J(1935,1,8,10.58),34.26,-88.7,(1977,8,16)),('Diana Spencer',J(1961,7,1,18.75),52.83,.51,(1997,8,31))]
tot=0;T=[]
for n,j,la,lo,d in L:
    c=chart(dict(jb=j,lat=la,lon=lo));jd=J(*d,12);a=(jd-j)/365.2422;z=float(sat(jd));x=[abs(c['first']-a)<=2,min(abs(np.array(c['all'])-a))<=1,min(abs(np.array(c['ang'])-a))<=1,any(min((z-p)%90,90-(z-p)%90)<=1.5 for p in c['sat'])]
    print(f"{n:20} giver {c['h']:3} foretold {c['first']:6.1f} true {a:5.1f}",x);T.append((c['first'],a))
