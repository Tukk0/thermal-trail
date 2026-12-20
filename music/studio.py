"""Small offline instrument rack. All samples, including the room, are synthesized."""
from functools import lru_cache
import numpy as np
from scipy import signal

SR = 44100
TAU = np.pi * 2
sin, exp = np.sin, np.exp


def time(seconds):
    return np.arange(round(seconds * SR)) / SR


def env(t, rise, decay):
    return (1 - exp(-t / rise)) * exp(-t / decay)


def filt(x, freq, kind='lowpass', order=2):
    return signal.sosfilt(signal.butter(order, freq, btype=kind, fs=SR, output='sos'), x, axis=0)


def wind(rng, t, lo, hi):
    x = filt(rng.normal(size=len(t)), [lo, hi], 'bandpass')
    return x / x.std()


def stereo(left, right):
    return np.stack((left, right), axis=-1).astype('f')


@lru_cache(maxsize=160)
def sample(voice, key):
    """Sample a single instrument, independent of tempo or the mix."""
    rng = np.random.default_rng(key * 47 + 90)
    f = 440 * 2 ** ((key - 69) / 12)
    w = TAU * f
    if voice == 'felt':
        # Beating unisons, progressively stretched partials and a soft hammer.
        t = time(6)
        b = .00016 * 2 ** ((key - 60) / 22)
        strike = 1 + .002 * exp(-t * 15)
        x = w * t * strike
        y = 0
        life = 1.65 * 2 ** ((60 - key) / 35)
        for k, a in enumerate([1, .53, .28, .13, .065, .087, .035, .022, .012], 1):
            ph = k * np.sqrt(1 + b * k*k) * x + rng.uniform(-.45, .45)
            osc = .60*sin(ph) + .24*sin(ph*1.00145) + .16*sin(ph*.9983)
            tail = .58*exp(-t * k**.62 / life) + .42*exp(-t * k**.75 / .33)
            y += osc * a / (1 + (k*f/4000)**2) * tail * (1 - exp(-t/.003))
        y += .055*wind(rng, t, 400, 2800)*env(t,.001,.025)
        y += .075*sin(TAU*114*t)*env(t,.002,.047)
        y *= min(1.05, (300 / f)**.27)
    elif voice in ('bow', 'silk', 'cloud'):
        t = time(7.5)
        bow = voice == 'bow'
        cloud = voice == 'cloud'
        # Multiple players enter at different times with independent vibrato.
        pair = []
        for side in (-1, 1):
            y = 0
            for n in range(3):
                cents = (n-1)*(3 if bow else 6) + side*1.3 + rng.normal()
                vib = sin(TAU*rng.uniform(4.3,5.3)*t+rng.uniform(0,6))
                drift = .0011*sin(t*rng.uniform(2,4)+n*2)
                bend = -.009*exp(-t*14) if bow else 0
                ph = w/SR * np.cumsum(2**(cents/1200)+drift+bend+
                                      (.0029 if bow else .0012)*vib) + rng.uniform(0,6)
                wave = 0
                weights = ([1,.63,.48,.34,.23,.22,.13,.09,.07,.07,.05,.035] if bow
                           else [1,.23,.10,.045,.02] if cloud
                           else [1,.54,.31,.26,.15,.13,.10,.075,.05,.035])
                for k, amp in enumerate(weights, 1):
                    wave += amp * sin(k*ph + .1*k)
                y += wave * (1+.12*sin((1.1+n)*t+n)) * (1-exp(-t/rng.uniform(.06,.22)))
            y = filt(y, min(4700, 1150+f*2) if not cloud else 1450)
            if bow:
                y += .045 * wind(rng, t, 800, 4200)
            pair.append(y * .39)
        return stereo(*pair)
    elif voice == 'halo':
        # Shimmering upper partials with a slow, breath-like attack.
        t = time(6)
        pair = []
        for side in (-1, 1):
            ph = w*t*(1+.0017*side) + .21*sin(4*t+side)
            drift = .27*sin(t*3.1+side)
            y = .68*sin(ph) + .25*sin(ph*2.002+drift)
            y += .15*sin(ph*3.003)+.075*sin(ph*5.01)
            y += .13*wind(rng,t,f*.93,f*1.07)
            pair.append(y*env(t,.44,2.1))
        return stereo(*pair)
    elif voice == 'velvet':
        # Mellow electric keys with a struck tine and slow stereo tremolo.
        t = time(4.5)
        ph = w*t
        tone = sin(ph + (.38*exp(-t*3)+.09)*sin(2.003*ph))
        tine = .35*sin(2.002*ph)*exp(-t*3)+.14*sin(4.01*ph)*exp(-t*11)
        y = (tone+tine)*env(t,.005,1.05)
        lfo = .13*sin(23*t)
        return stereo(y*(1+lfo), y*(1-lfo))
    elif voice == 'ice':
        t = time(4.9)
        y = sum(a*sin(w*t*r)*env(t,.008,d) for r,a,d in
                [(1,.73,1.2),(1.003,.32,.88),(2.005,.34,.56),(3.012,.11,.44),
                 (4.21,.06,.23),(6.37,.045,.12)])
    elif voice == 'pluck':
        t = time(1.8)
        ph = w*t
        y = (sin(ph+.94*exp(-t*14)*sin(ph*2.003))+.31*sin(ph*2)*exp(-t*8)
             +.18*sin(ph*3)*exp(-t*17))*env(t,.004,.26)
    elif voice == 'lead':
        t = time(4.7)
        ph = w*t + f*.0007*sin(28*t)*(1-exp(-2*t)) + .29*exp(-t*20)
        y = (sin(ph)+.28*sin(2*ph+.4)+.09*sin(3*ph)+.035*sin(5*ph))
        y = .76*y + .21*sin(ph*1.003)+.17*sin(ph*.997)
        y *= env(t,.031,1.32)
    elif voice == 'bass':
        t = time(3.2)
        ph = w*t - .28*exp(-t*36)
        y = np.tanh(.94*sin(ph)+.38*sin(2*ph)+.16*sin(ph*3)*exp(-t*3)
                    +.14*sin(ph*4)*exp(-t*8))*env(t,.012,1.24)
    elif voice == 'kick':
        t = time(.8)
        y = np.tanh(1.5*sin(TAU*(49*t+2.05*(1-exp(-t*42))+.26*(1-exp(-t*440)))))
        y *= env(t,.0014,.15)
        y += .10*wind(rng,t,800,3300)*env(t,.0006,.009)
    elif voice == 'rim':
        t = time(.45)
        y = (.69*sin(TAU*194*t)+.18*sin(TAU*342*t))*env(t,.001,.057)
        sand = wind(rng,t,950,7400)
        for n in [0,.013,.022]:
            y += sand * .25*env(np.maximum(0,t-n),.0008,.038 if n else .084)
    elif voice == 'tick':
        t = time(.48)
        y = wind(rng,t,5500,11800) * env(t,.0013,.025 if key%2 else .081) * .52
    elif voice == 'wash':
        t = time(5)
        y = .29*wind(rng,t,620,5100)*env(t,.026,1.1)
    else:
        raise ValueError(voice)
    return y.astype('f')


class Studio:
    def __init__(self, total, beat, seed):
        self.beat = beat
        self.n = round(total*beat*SR)
        self.rng = np.random.default_rng(seed)
        self.dry, self.send, self.delay, self.drums = [
            np.zeros((self.n,2),dtype='f') for _ in range(4)]
        self.pump = np.ones(self.n,dtype='f')

    def hit(self, voice, at, key, level, length, pan=0, room=.22, echo=0, attack=0, release=.15):
        src = sample(voice,key)
        hold = self.beat*length
        n = min(len(src),round((hold+release)*SR))
        t = np.arange(n,dtype='f')/SR
        fade = np.clip((hold+release-t)/release,0,1)
        if attack:
            fade *= np.clip(t/attack,0,1)
        fade *= np.minimum(1, (n-1-np.arange(n)) / (.02*SR))
        y = src[:n]
        if y.ndim==1:
            y = y[:,None]
        # A gentler touch closes the imaginary felt hammer's top end.
        if voice == 'felt' and level < .18:
            y = filt(y, 1400+level*9500).astype('f')
        y = y * (level*fade[:,None]) * np.sqrt([1-pan,1+pan]).astype('f')
        start = round(at*self.beat*SR) % self.n
        is_drum = voice in ('kick','rim','tick')
        for bus, vol in [(self.drums if is_drum else self.dry,1),(self.send,room),(self.delay,echo)]:
            if not vol:
                continue
            cut = min(n,self.n-start)
            bus[start:start+cut] += y[:cut]*vol
            if cut<n:
                bus[:n-cut] += y[cut:]*vol
        if voice=='kick':
            duck = 1-.30*exp(-t/.13)*(1-exp(-t/.002))
            self.pump[start:start+cut] *= duck[:cut]

    def swell(self, at, key, level):
        # A reversed glass attack resolves just before the new phrase.
        y = sample('ice',key)
        n = min(len(y),round(2*self.beat*SR))
        end = round(self.beat*SR*at) % self.n or self.n
        self.dry[end-n:end] += (y[:n][::-1]*level*np.hanning(n*2)[n-1::-1])[:,None]
        self.hit('wash',at,key,level*.35,4,0,.5)

    def mix(self, delay, decay):
        # Circular delays and a diffuse stereo impulse keep tails intact across the loop.
        for j,amp in enumerate([.52,.245,.105,.05],1):
            src = self.delay[:,::-1] if j%2 else self.delay
            self.dry += np.roll(src,round(delay*SR*j),axis=0)*amp
        self.dry *= self.pump[:,None]
        t = time(decay)
        for c in range(2):
            ir = self.rng.normal(size=len(t))*env(t,.055,decay/6.7)
            ir[:round(SR*.023)]=0
            ir /= np.linalg.norm(ir)
            for ms,amt in [(32,.31),(47,.27),(79,.23),(118,.16)]:
                ir[round(SR*(ms+5*c)/1000)] += amt
            src = .71*self.send[:,c]+.29*self.send[:,1-c]
            wet = signal.oaconvolve(src,ir.astype('f'))
            wet[:len(ir)-1] += wet[self.n:]
            self.dry[:,c] += filt(wet[:self.n], [185,5700], 'bandpass')*.77
        mix = self.dry+self.drums
        mix = filt(mix,31,'highpass',2)
        # Match average energy while gently rounding rare peaks.
        mix *= .115/np.sqrt(np.mean(mix**2))
        mix = .93*np.tanh(mix)
        print('seconds', self.n/SR,'peak',round(float(np.max(abs(mix))),3),
              'RMS',round(float(np.sqrt(np.mean(mix**2))),3),flush=True)
        return mix
