import numpy as np,json
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
TL=json.load(open('tl.json'));s=TL['s'];S=TL['S'];E=TL['E'];END=TL['END'];CUT=TL['cut']
sr=48000;N=int((END+.2)*sr);fx=np.zeros((N,2));mu=np.zeros((N,2));rg=np.random.default_rng(3)
def add(b,t,x,g=1,pan=0):
    i=int(t*sr)
    if i<0:x=x[-i:];i=0
    x=x[:N-i];b[i:i+len(x),0]+=x*g*(1-max(0,pan));b[i:i+len(x),1]+=x*g*(1+min(0,pan))
tt=lambda d:np.arange(int(d*sr))/sr
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x)
lp=lambda x,a:sosfilt(butter(2,a,fs=sr,output='sos'),x)
def ding(f=1046,d=1.4):
    t=tt(d);return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*k) for m,a,k in((1,.6,3.5),(2.01,.25,5),(3.02,.12,8),(5.4,.05,14)))*np.minimum(1,t/.002)
def thud(f=60,d=.5):
    t=tt(d);return np.sin(2*np.pi*(f*t+f*.12*(1-np.exp(-t*30))))*np.exp(-t*9)+lp(rg.normal(size=len(t)),900)*np.exp(-t*40)*.8
def whoosh(d,lo=300,hi=3000,rev=False):
    t=tt(d);e=np.sin(np.pi*t/d)**2
    if rev:e=(t/d)**2.2*np.exp(-np.maximum(0,t/d-.92)*30)
    return bp(rg.normal(size=len(t)),lo,hi)*e
def pop(f=700):t=tt(.09);return np.sin(2*np.pi*(f*t+900*t*t*3))*np.exp(-t*45)
def click():t=tt(.03);return bp(rg.normal(size=len(t)),1500,8000)*np.exp(-t*200)
def key_(t0,g=.5):add(fx,t0,click(),g,rg.uniform(-.3,.3));add(fx,t0,thud(180,.05),g*.15)
def shimmer(t0,f0,g=.3):
    for i in range(6):add(fx,t0+i*.045,ding(f0*2**(i*2/12),.9),g*(1-i*.1),(-1)**i*.35)
def buzz(t0,g=.5):t=tt(.28);x=np.sign(np.sin(2*np.pi*110*t))*np.exp(-t*7)*.5;add(fx,t0,lp(x,1800),g);add(fx,t0,thud(70,.3),g*.6)
# hook
add(fx,0,thud(65,.5),.9);add(fx,.02,pop(520),.5);add(fx,.2,whoosh(.5,600,5000),.35)
add(fx,CUT-.55,whoosh(.6,200,4000,rev=True),.8);add(fx,CUT,thud(48,.7),1);add(fx,CUT,click(),.8)
for c in(s[1]+.55,s[1]+1.85):add(fx,c,pop(640),.45);add(fx,c,thud(150,.12),.25)
for i in range(20):key_(s[2]-.03+i*.0425,.42)
buzz(s[2]+1.22,.55);add(fx,s[2]+1.42,pop(560),.4)
add(fx,s[3]-.02,thud(60,.45),.8);add(fx,s[3],pop(800),.4);add(fx,s[3]+.05,whoosh(.35,800,6000),.3)
for k,t0 in enumerate(S):
    add(fx,t0-.12,whoosh(.75,250,4500),.6);add(fx,t0+.02,thud(55,.45),.55);shimmer(t0+.42,880*2**(k*2/12),.22)
    add(fx,t0+.95,pop(720),.22)
    if k==1:add(fx,t0+1.3,pop(800),.2)
add(fx,S[5]-1.2,whoosh(1.2,300,6000,rev=True),.45)
add(fx,E,pop(600),.4);add(fx,E,thud(80,.3),.4);add(fx,s[16]+.7,pop(380),.35)
for i,a in enumerate((0,.62,1.3)):add(fx,s[17]+a,pop(700+i*140),.4);add(fx,s[17]+a,ding(1320*2**(i*4/12),.5),.12)
add(fx,s[18]-.05,whoosh(.4,500,5000),.45);add(fx,s[18],thud(60,.4),.7);add(fx,s[18]+.3,whoosh(.35,800,4000),.3)
ck=s[19]+.22;add(fx,ck,click(),1);add(fx,ck,pop(900),.45);add(fx,ck+.05,ding(1568,.6),.2)
for i in range(5):key_(s[19]+.78+i*.1,.5)
sk=s[19]+1.58;add(fx,sk,click(),1);add(fx,sk+.02,whoosh(.3,1500,7000),.4)
add(fx,s[19]+1.8,ding(1046,1.2),.35);add(fx,s[19]+1.92,ding(1568,1.2),.3);add(fx,s[19]+1.8,thud(90,.3),.4)
# music: 100 bpm warm groove
b=60/100;hz=lambda m:440*2**((m-69)/12)
ch=[(45,[57,60,64,67]),(41,[57,60,65,69]),(48,[55,60,64,67]),(43,[55,59,62,67])]
def keys(m,d):t=tt(d);f=hz(m);return np.sin(2*np.pi*f*t+1.1*np.exp(-t*4)*np.sin(4*np.pi*f*t))*np.exp(-t*1.8)*np.minimum(1,t/.008)
n=0
while n*b<END-.2:
    t0=n*b;root,no=ch[(n//4)%4];q=n%4
    if q==0:add(mu,t0,sum(keys(m,2.3) for m in no),.06,.2)
    if q==2:add(mu,t0+b*.5,sum(keys(m+12,1.0) for m in no[1:]),.03,-.2)
    x=tt(.42);f=hz(root-12);add(mu,t0,np.sin(2*np.pi*f*x)*np.exp(-x*3.5)*np.minimum(1,x/.004),.3)
    if q in(0,2):add(mu,t0,thud(50,.3),.3)
    if q in(1,3):add(mu,t0,bp(rg.normal(size=int(.12*sr)),1200,6000)*np.exp(-tt(.12)*30),.09)
    for h in(0,.5):add(mu,t0+h*b,bp(rg.normal(size=int(.05*sr)),6000,14000)*np.exp(-tt(.05)*70),.07 if h else .045,.3)
    n+=1
e=np.ones(N);i0,i1=int((CUT-.08)*sr),int((CUT+.5)*sr);e[i0:i1]=np.linspace(.15,1,i1-i0)**2;i=int((END-1.0)*sr);e[i:]=np.linspace(1,0,N-i)**1.5;mu*=e[:,None]
for nm,m in(('music',mu),('sfx',fx)):
    m=np.tanh(m*1.1);m*=.89/np.abs(m).max();wavfile.write(nm+'.wav',sr,(m*32767).astype('int16'))
print('ok',END)
