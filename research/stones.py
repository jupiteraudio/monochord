import re,random,collections
# Does the colour of a stone decide its chakra? Text: The Crystal Bible (own copy, not in this repository).
random.seed(3)
t=open('/home/claude/library/cr/crystal.txt').read();P=re.split(r'\n(?=\[p\d+\])',t)
C={'base':'red','sacral':'orange','solar plexus':'yellow','heart':'green pink','throat':'blue turquoise','third eye':'purple violet indigo lavender','crown':'white clear violet purple'}
rows=[];cur=None
for x in P:
  m=re.match(r'\[p(\d+)\]',x)
  if not m or not 40<=int(m.group(1))<=320: continue
  l=x.lower();h=re.search(r'(?:co[il1]o?r|colou?r|cotor|covor|cowor|coior|coor|coir)\s*\|?\s*([a-z ,.\-|]{3,90}?)(?:appearance|rarity|opaque|transparent|\|?\s*(?:banded|clear, )|$)',l)
  if h: cur=h.group(1)
  # sentences naming a single colour of a stone with a chakra
  for s in re.split(r'(?<=[.!?])\s',l):
    ch=[c for c in C if re.search(rf'\b{c}(?:,? (?:and|,)?[a-z ,-]*)? ?chakras?',s) or (c in('third eye',) and c in s)]
    co=[k for k in 'red orange yellow golden green pink blue turquoise purple violet indigo lavender white clear'.split() if re.search(rf'\b{k}\b',s)]
    if len(ch)==1 and co: rows.append((m.group(1),co,ch[0],s[:110]))
M=lambda co,ch:any((k if k!='golden' else 'yellow') in C[ch].split() for k in co)
ob=sum(M(a,b) for _,a,b,_ in rows);sm=[]
cs=[b for _,_,b,_ in rows]
for _ in range(20000):
  random.shuffle(cs);sm.append(sum(M(r[1],c) for r,c in zip(rows,cs)))
print('sentences with one chakra and a colour',len(rows),'colour fits',ob,'by lot',round(sum(sm)/len(sm),1),'p',sum(s>=ob for s in sm)/len(sm));print(collections.Counter(b for _,_,b,_ in rows))
for r in rows[:30]:print(r[0],r[1],r[2],M(r[1],r[2]))
