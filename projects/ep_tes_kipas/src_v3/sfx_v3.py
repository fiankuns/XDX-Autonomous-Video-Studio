import json, numpy as np, soundfile as sf, sys
C=json.load(open(sys.argv[1])); SR=48000; D=C['duration']; N=int(SR*D); out=np.zeros(N); rng=np.random.default_rng(7)
def add(sig,t,g=1.0):
    i=int(max(0,t)*SR); j=min(N,i+len(sig));
    if j>i: out[i:j]+=g*sig[:j-i]
def env(n,a=0.01,r=0.3): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/r)
def lp(x,k):
    y=np.zeros_like(x); acc=0.0
    for i in range(len(x)): acc+=k*(x[i]-acc); y[i]=acc
    return y
def tone(f0,f1,dur,a=0.002,r=None):
    m=int(SR*dur); f=np.linspace(f0,f1,m); return np.sin(2*np.pi*np.cumsum(f)/SR)*env(m,a,r or dur/3)
# fan hum on until yank, then spin-down
yank=C['yank'][0]; tt=np.arange(N)/SR
br=np.cumsum(rng.standard_normal(N)); br-=np.convolve(br,np.ones(4800)/4800,'same'); br/=np.abs(br).max()
hum=(0.6*br+0.2*np.sin(2*np.pi*100*tt))*np.clip(tt/0.3,0,1)*np.where(tt>yank,np.clip(1-(tt-yank)/1.2,0,1),1)
out+=hum*0.07
for t in C['whoosh']:
    m=int(SR*0.45); x=lp(rng.standard_normal(m),0.08)*np.sin(np.linspace(0,np.pi,m))**2; add(x/np.abs(x).max(),t-0.2,0.3)
a,b=C['ticks']; k=0
while a+k*0.07<b: add(tone(2400,2400,0.03,0.001,0.008),a+k*0.07,0.3); k+=1
for t in C['squelch']: add(tone(320,90,1.1,0.05,0.45),t,0.22)
for t in C['stamp']: add(tone(110,55,0.5,0.002,0.15),t,0.8); add(tone(900,700,0.12),t,0.25)
for t in C['pop']: add(tone(500,900,0.14,0.002,0.05),t,0.35)
for t in C['click']: add(tone(1800,1200,0.05,0.001,0.01),t,0.5)
for t in C['door']: add(tone(180,260,0.9,0.05,0.4)*np.sin(np.linspace(0,40,int(SR*0.9)))**2,t,0.3)  # derit pintu
for t in C['thump']:
    for k in range(3): add(tone(90,60,0.25,0.002,0.08),t+k*0.22,0.6)  # langkah Ibu
for t in C['yank']: add(tone(300,1400,0.18,0.001,0.06),t,0.45)
for t in C['catjump']: add(tone(700,1300,0.35,0.01,0.12)*(1+0.3*np.sin(np.linspace(0,60,int(SR*0.35)))),t,0.3)  # "meong"
m0,m1=C['meter']; k=0
while m0+k*0.18<m1: add(tone(1500,1500,0.04,0.001,0.01),m0+k*0.18,0.25); k+=1
# kaching on meter + steam hiss ending
add(tone(1320,1320,0.6,0.002,0.2),m0,0.25); add(tone(1760,1760,0.6,0.002,0.2),m0+0.08,0.2)
m=int(SR*1.6); x=rng.standard_normal(m)*np.sin(np.linspace(0,np.pi,m)); add(x-lp(x,0.3),yank-0.3,0.1)
out/=np.abs(out).max()/0.8; sf.write(sys.argv[2],out.astype(np.float32),SR); print('ok',D)
