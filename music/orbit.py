"""Орбита — C minor, 96 BPM. Six scenes of eight bars each."""
from studio import Studio

# Bass and four-note synth voicings. The ninth is often left hanging.
chords = {
    'c': (36, (51, 55, 58, 62)),   # Cm9
    'a': (32, (51, 55, 60, 63)),   # Abmaj7
    'f': (29, (51, 56, 60, 67)),   # Fm9
    'g': (31, (50, 53, 58, 62)),   # Gm7
    'b': (34, (53, 58, 60, 65)),   # Bbsus2
    'v': (31, (50, 53, 59, 62)),   # G7
    's': (31, (50, 53, 60, 62)),   # G7sus4
}
pulse = 'ccagcfav'
chase = 'facgbasv'
shadow = 'afcgbfsv'
score = pulse + pulse + chase + shadow + chase + pulse

# A short radio call, then a different contour above the syncopated bass.
call = [
    [(.51,67,.44), (1.27,70,.60), (2.03,63,1.33)],
    [(1.52,62,.45), (2.26,60,1.29)],
    [(.51,67,.45), (1.27,72,.61), (2.03,63,1.12)],
    [(.03,62,1.47), (2.51,58,.68)],
    [(.51,67,.48), (1.27,70,.58), (2.03,75,.94), (3.3,74,.48)],
    [(.01,72,1.31), (1.78,67,.51), (2.52,68,1.18)],
    [(.51,63,.48), (1.26,67,1.41), (3.04,65,.66)],
    [(.01,62,1.54), (2.51,59,.85)]
]
reply = [
    [(.03,65,1.12), (1.53,68,.7), (2.51,72,1.24)],
    [(.28,75,.69), (1.28,72,.4), (2.03,67,1.55)],
    [(.5,70,.45), (1.26,67,.52), (2.01,63,1.55)],
    [(.04,65,1.67), (2.53,62,.63), (3.28,65,.49)],
    [(.02,72,.68), (.76,70,1.38), (2.78,65,.78)],
    [(.02,63,.67), (1.04,67,1.21), (2.54,72,1.03)],
    [(.51,74,.58), (1.26,72,.51), (2.04,67,1.01)],
    [(.04,65,.71), (1.04,62,1.18), (2.54,59,.74)]
]


def render():
    mix = Studio(len(score)*4, 60/96, 872)
    hit = mix.hit
    for bar, symbol in enumerate(score):
        scene, i = divmod(bar, 8)
        t = 4*bar
        root, ch = chords[symbol]
        full = scene in (1, 2, 4)
        sparse = scene == 3 or bar >= 46
        # The lowest voices stay in the centre. Upper notes fade in from the sides.
        for j, n in enumerate(ch):
            hit('cloud',t+.013*j,n,.052 if j<3 else .039,3.54,
                (j-1.5)*.39,.53,0,.49,1.19)
        if sparse:
            hit('bass',t,root,.235,3.32,0,.03,0,.14,.53)
            hit('halo',t+.21,ch[2]+12,.087,3.69,-.21,.85,.39,0,1.26)
            if i%2==0:
                for j, n in enumerate(ch[1:]):
                    hit('ice',t+.5+j*.75,n+12,.061-j*.011,1.4,.48-j*.45,.67,.55)
        else:
            bassline = [(0,.87,0,.34),(1.28,.34,12,.17),(1.78,.53,0,.23),
                        (2.54,.73,0,.31),(3.54,.29,7,.16)]
            if i%2:
                bassline = [(0,1.28,0,.33),(1.54,.38,0,.26),
                            (2.29,.35,12,.14),(2.81,.82,0,.28)]
            for offset, length, interval, amp in bassline:
                if i==7 and offset>2:continue
                hit('bass',t+offset,root+interval,amp,length,0,0,0,0,.084)
            # Uneven subdivisions, filtered stabs and dotted eighth echoes.
            pattern = [(.02,1),(.77,2),(1.54,1),(2.28,3),(2.79,2),(3.54,0)]
            if i%2:pattern = [(.28,0),(.78,1),(1.28,2),(2.28,1),(3.02,3),(3.54,2)]
            for j,(offset,k) in enumerate(pattern):
                if (i==7 and offset>2) or (not full and j in (2,4)):continue
                hit('pulse',t+offset,ch[k]+(12 if scene==4 and j==3 else 0),
                    .116 if j%3==0 else .079,.39,(-1)**j*.41,.24,.46)
            for j,(offset,n,length) in enumerate((reply if scene in (2,4) else call)[i]):
                if scene==5 and i%2:continue
                hit('lead',t+offset,n,.116 if full else .099,length,.08,.51,.44,0,.34)
                if scene in (1,4):
                    hit('pulse',t+offset,n-12,.075,.65,-.23,.32,.28)
                if scene in (0,2,5) and j==0:
                    hit('ice',t+offset+.014,n,.066,1.46,-.25,.63,.39,0,.68)
        # Half-time backbeat, displaced kicks and soft ghost notes.
        if sparse and bar not in (28,29,30,31):continue
        kicks = [0,1.78,2.54] if i%2==0 else [0,1.53,2.8]
        if i in (3,7):kicks = [0,.78,1.54] if full else [0,1.54]
        if sparse:kicks = [0]
        for offset in kicks:
            hit('kick',t+offset,0,.39 if not offset else .29,.85,0,0)
        if i!=7 or full:
            hit('rim',t+2.033,1,.108,.59,.08,.33,.13)
            if full and i%2:hit('rim',t+3.81,2,.044,.27,-.32,.19)
        for j in range(16):
            if j%4!=2 and not (full and j in (3,4,7,12,15)):continue
            if i==7 and j>8:continue
            velocity = (.052 if j%4==2 else .025)*mix.rng.uniform(.78,1.17)
            hit('tick',t+j*.25+.031*(j%2)+mix.rng.uniform(-.009,.009),
                2 if j==10 and i%2==0 else 1,velocity,.35,.4 if j%2 else -.35,.17)
    for bar, note in [(8,67),(16,65),(24,63),(32,60),(40,67),(46,63)]:
        mix.swell(4*bar,note,.105)
    # Bass-heavy mix needs a little more energy for equal perceived loudness.
    return mix.mix(.75*mix.beat,3.85,rms=.133)
