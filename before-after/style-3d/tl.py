import json,subprocess
d=[float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'v/{i:02d}.wav'])) for i in range(20)]
s=[0]*20; s[0]=.1; s[1]=2.4; s[2]=s[1]+d[1]+.22; s[3]=s[2]+d[2]+.18
S=[]; t=s[3]+d[3]+.3
for k in range(6):
    S.append(round(t,3)); a=4+2*k; s[a]=t+.05; s[a+1]=s[a]+d[a]+.22; t=s[a+1]+d[a+1]+.5+(.35 if k==3 else 0)+(.6 if k==5 else 0)
E=t; s[16]=E+.05; s[17]=s[16]+d[16]+.2; s[18]=s[17]+d[17]+.35; s[19]=s[18]+d[18]+.18; END=round(s[19]+d[19]+2.0,2)
C={4:["*Softbox *Lighting"],5:["Narm *roshni aayegi,","neeche *asli shadow banegi"],6:["*Glass *Material"],7:["Bottle sach mein *kaanch ki,","andar *attar chamkega"],
8:["*Marble *Surface"],9:["Neeche *chikna patthar,","usmein bottle ka *reflection"],10:["*Rim *Light"],11:["Kaanch ke kinaaron par","*sunehri lakeer"],
12:["*Depth of *Field"],13:["Peeche sab *blur,","nazar seedhi *bottle par"],14:["*Warm *Color *Grading"],15:["Poori photo mein","*garam, *mehenga mood"],
16:["Yaad rakhna, sab *ek saath","mat daalo"],17:["Ek *shabd jodo, photo dekho,","phir *agla"]}
caps=[]
for i,ch in C.items():
    w=[len(c.replace('*','')) for c in ch]; acc=0
    for j,c in enumerate(ch):
        a=s[i]+d[i]*acc/sum(w); acc+=w[j]; b=s[i]+d[i]*acc/sum(w)
        caps.append([round(a-.05,3),round(b+(.25 if j==len(ch)-1 else 0),3),c])
tl=dict(s=[round(x,3) for x in s],d=[round(x,3) for x in d],S=S,E=round(E,3),END=END,cut=2.25,caps=caps)
open('tl.js','w').write('window.TL='+json.dumps(tl,ensure_ascii=False)+';'); json.dump(tl,open('tl.json','w'))
print('S',S,'E',round(E,2),'END',END)
