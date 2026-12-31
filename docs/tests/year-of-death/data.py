import re,csv,io,bz2,unicodedata,datetime,html,json
G='/tmp/gq/g5/data/'
import swisseph as s
def dyn():
    L=open('/tmp/gq/x/muller-1145-utf8.txt',encoding='utf8').read().split('\n');out=[]
    for i,l in enumerate(L):
        if l[5:7]!='1 ':continue
        m=re.search(r'\s(\d{8})\s+(\d\d)\.(\d\d)\s+.*?(\d{8})\s+(\d\d) N (\d\d) (\d{3}) ([EW]) (\d\d)',l)
        if not m:continue
        b,h,mi,d,la,lm,lo,ew,om=m.groups();lat=int(la)+int(lm)/60;lon=(int(lo)+int(om)/60)*(1 if ew=='E' else -1)
        n=l[13:52].strip();q=L[i+1].split();sun=int(q[5]);moon=int(q[6]);r=re.findall(r'\d{8} (\d{3}) (\d{3})',L[i+1])
        best=None
        for cal in(1,0):
            try:jb=s.julday(int(b[:4]),int(b[4:6]),int(b[6:]),int(h)+int(mi)/60,cal)-lon/360
            except:continue
            ds=abs((s.calc_ut(jb,0,4)[0][0]-sun+180)%360-180);dm=abs((s.calc_ut(jb,1,4)[0][0]-moon+180)%360-180)
            if best is None or ds+dm<best[0]:best=(ds+dm,jb,cal)
        if best is None or best[0]>3:continue
        if d[4:]=='0000' or int(d[4:6])==0 or int(d[6:])==0:continue
        jd=s.julday(int(d[:4]),int(d[4:6]),int(d[6:]),12,best[2]);age=(jd-best[1])/365.2422
        if -0.01<=age<110:out.append(dict(n=n,jb=best[1],jd=jd,lat=lat,lon=lon,age=max(age,0)))
    return out
def slug(x):x=unicodedata.normalize('NFD',html.unescape(x)).encode('ascii','ignore').decode().lower();return re.sub(r'[^a-z0-9]+','-',x).strip('-')
def fr():
    D={};R=[r.split(';') for r in bz2.open(G+'db/enrich/death-fr/death-fr-ok.csv.bz2','rt',encoding='utf8')]
    for a,b in zip(R,R[1:]):
        if a[5]==b[5] and not a[6] and len(b)>6 and re.match(r'\d{4}-\d\d-\d\d$',b[6]) and a[5]:
            D[(slug(a[2]+' '+a[3]),a[5])]=b[6]
    out=[];seen=set()
    for f in('A1','A2'):
        for r in csv.DictReader(open(G+f'db/init/lerrcp-marked/{f}.csv',encoding='utf8')):
            m=re.match(r'(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)([+-]\d\d)',r['DATE'] or '')
            if not m or not r['LAT']:continue
            y,mo,d,h,mi,sc=map(int,m.groups()[:6]);k=None
            for dd in(0,-1,1):
                t=(datetime.date(y,mo,d)+datetime.timedelta(dd)).isoformat()
                if (slug(r['NAME']),t) in D and dd==0:k=D[(slug(r['NAME']),t)]
            if not k or (r['NAME'],r['DATE']) in seen:continue
            seen.add((r['NAME'],r['DATE']));jb=s.julday(y,mo,d,h+mi/60+sc/3600+int(m.group(7)));Y,M,DD=map(int,k.split('-'))
            jd=s.julday(Y,M,DD,12);out.append(dict(n=r['NAME'],jb=jb,jd=jd,lat=float(r['LAT']),lon=float(r['LON']),age=(jd-jb)/365.2422))
    return D,out
if __name__=='__main__':
    A=dyn();print(len(A),A[0]);print('under1',sum(a['age']<1 for a in A),'under 15',sum(a['age']<15 for a in A),'mean',sum(a['age'] for a in A)/len(A))
    D,B=fr();print(len(D),len(B),B[:2],sum(b['age'] for b in B)/len(B));json.dump([A,B],open('d.json','w'))
