import numpy as np, soundfile as sf
SR=48000; D=30.0; N=int(SR*D); out=np.zeros(N); rng=np.random.default_rng(7)
def add(sig,t,g=1.0):
    i=int(t*SR); j=min(N,i+len(sig)); out[i:j]+=g*sig[:j-i]
def env(n,a=0.01,r=0.3):
    t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/r)
def lp(x,k):  # simple one-pole lowpass
    y=np.zeros_like(x); a=k; acc=0.0
    for i in range(len(x)): acc+=a*(x[i]-acc); y[i]=acc
    return y
# fan hum: brown-ish noise + 50Hz motor tone
n=int(SR*29.2); br=np.cumsum(rng.standard_normal(n)); br-=np.convolve(br,np.ones(4800)/4800,'same'); br/=np.abs(br).max()
tt=np.arange(n)/SR; hum=0.6*br+0.25*np.sin(2*np.pi*100*tt)+0.1*np.sin(2*np.pi*150*tt)
fade=np.clip((tt-0.7)/0.8,0,1)*np.clip((29.6-tt)/0.9,0,1)*np.where(tt>28.8,np.clip(1-(tt-28.8)/1.0,0,1),1)
add(hum*fade,0.0,0.10)
# whooshes on shot changes
for t in [2.0,3.8,4.85,6.6,9.2,12.6,15.4,21.4,25.0,27.4]:
    m=int(SR*0.45); x=rng.standard_normal(m); s=np.sin(np.linspace(0,np.pi,m))**2
    x=lp(x,0.08)*s; x/=np.abs(x).max(); add(x,max(0,t-0.2),0.35)
# clock ticks
for k in range(14):
    m=int(SR*0.03); add(np.sin(2*np.pi*2400*np.arange(m)/SR)*env(m,0.001,0.008),3.85+k*0.075,0.35)
# melting squelch
m=int(SR*1.2); f=np.linspace(300,90,m); add(np.sin(2*np.pi*np.cumsum(f)/SR)*env(m,0.05,0.5),5.2,0.25)
# stamp + label pops + impact
def thump(f0=110,dur=0.45,g=0.8):
    m=int(SR*dur); f=np.linspace(f0*2,f0,m); return g*np.sin(2*np.pi*np.cumsum(f)/SR)*env(m,0.002,dur/3)
add(thump(),11.25); add(thump(600,0.15,0.4),16.0); add(thump(600,0.15,0.4),18.6); add(thump(800,0.12,0.35),0.3)
add(thump(80,0.6,0.9),27.9)
# boiling-steam hiss for angry Ibu
m=int(SR*1.6); x=rng.standard_normal(m)*np.sin(np.linspace(0,np.pi,m)); add(x-lp(x,0.3),28.0,0.12)
# ding when sweat pops / heat leaves
for t in [17.3,19.0]:
    m=int(SR*0.8); add(np.sin(2*np.pi*1320*np.arange(m)/SR)*env(m,0.003,0.25),t,0.25)
out/=np.abs(out).max()/0.8
sf.write('sfx.wav',out.astype(np.float32),SR); print('ok')
