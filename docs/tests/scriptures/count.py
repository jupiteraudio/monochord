# Numbers, colours and metals named in scriptures. Counts words in public domain English translations, so the translator's hand is in it.
import re,sys,collections
T={'Torah':'torah','Prophets and Writings':'nach','New Testament':'nt','Quran':'quran','Dhammapada':'dhammapada','Tao Te Ching':'tao','Gita':'gita'}
NUM='two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety'.split()
ORD=dict(zip('second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split(),NUM))
COL='white black red green yellow blue purple scarlet crimson'.split();MET='gold silver brass copper iron tin lead'.split()
for n,f in T.items():
  t=open(sys.argv[1]+f+'.txt').read().lower();t=t.replace('threescore and ten','seventy').replace('threescore','sixty').replace('fourscore','eighty');w=re.findall(r"[a-z]+(?:-[a-z]+)?",t);c=collections.Counter(w);tot=len(w)
  print('\n##',n,tot,'words');print(' alone:',{k:c[k] for k in NUM if c[k]});print(' ordinals:',{k:c[k] for k in ORD if c[k]})
  print(' colours:',{k:c[k] for k in COL if c[k]},' metals:',{k:c[k]+c[k+'en'] for k in MET if c[k]+c[k+'en']})
