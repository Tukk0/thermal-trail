"""Орбита — 96 BPM, D minor. Six eight-bar scenes."""
from studio import Studio

# Bass, upper voicing and passing tone.
D = (38, (53,57,60,64,69), 36)
B = (34, (53,57,60,62,69), 33)
F = (29, (53,57,60,64,67), 35)
C = (36, (52,55,60,62,67), 37)
A = (33, (52,55,60,64,69), 36)
G = (31, (50,53,57,58,65), 33)
E = (40, (52,55,60,64,67), 38)
S = (33, (52,57,62,64,67), 33)
V = (33, (52,55,61,64,69), 37)
home = [D,B,F,C,D,B,A,C]
rise = [B,C,D,A,B,G,S,V]
drift = [G,B,D,C,G,B,E,A]

# The rising fifth and semitone answer are shared with 'Сияние'.
beacon = [
    [(0,69,1.3),(1.5,76,.45),(2,77,1.2),(3.5,76,.46)],
    [(0,72,1.35),(1.5,69,1.8)],
    [(.5,67,.48),(1,69,1.25),(2.5,72,.72),(3.5,76,.4)],
    [(0,74,1.65),(2,67,1.18)],
    [(0,69,1.26),(1.5,76,.48),(2,77,1.05),(3.25,81,.64)],
    [(0,79,.78),(1,77,1.17),(2.5,72,1.23)],
    [(.5,69,.9),(1.5,72,.93),(2.5,76,1.24)],
    [(0,74,1.45),(2,72,.65),(3,67,.68)]
]
horizon = [
    [(0,77,1.3),(1.5,81,1.22),(3,84,.95)],
    [(0,83,.89),(1,79,1.24),(2.5,76,.84),(3.5,74,.45)],
    [(0,77,2.4),(2.75,76,.66),(3.5,72,.41)],
    [(0,69,1.67),(2.5,67,.95)],
    [(0,65,.72),(1,69,.4),(1.5,72,1.28),(3,74,.8)],
    [(0,70,.68),(1,69,.92),(2,67,1.7)],
    [(.5,64,.77),(1.5,69,.88),(2.5,74,1.38)],
    [(0,73,1.43),(1.5,76,.92),(2.5,69,1.05)]
]
signal = [
    [(0,62,1.45),(1.5,69,.42),(2,70,1.55)], [(0,69,2.7)],
    [(1,65,.92),(2,64,.97),(3,60,.75)], [(0,62,2)],
    [(0,62,.94),(1,65,.83),(2,69,1.65)], [(0,70,.73),(1,72,1.8)],
    [(.5,67,.77),(1.5,72,1.68)], [(0,76,1.7),(2,72,.7),(3,67,.46)]
]


def render():
    mix = Studio(48*4,60/96,872)
    hit = mix.hit
    jitter = lambda: mix.rng.uniform(-.011,.011)
    for bar, (root,ch,passing) in enumerate(home+home+rise+drift+rise+home):
        scene,b = divmod(bar,8)
        t = 4*bar
        groove = 4<=bar<24 or 30<=bar<46
        full = scene in (1,2,4) or bar in (40,41,42,43)
        lift = scene in (2,4)
        for j,n in enumerate(ch):
            hit('silk' if lift else 'cloud',t+j*.013,n,.048 if j<4 else .029,
                3.64,(j-2)*.22,.44,0,.36,1.14)
            if j<4 and (not full or b%2==0):
                hit('velvet',t+.032*j,n,.054,2.72,(j-1.6)*.32,.37,.22)
        if groove:
            for offset, duration, k, v in [(0,1.32,root,.31),(1.53,.39,root+12,.13),
                                           (2.03,.96,root,.25),(3.26,.43,root+7,.14)]:
                if offset>3 and (not full or b%2):continue
                hit('bass',t+offset,k,v,duration,0,0,0,0,.11)
            if b in (3,7):
                hit('bass',t+3.53,passing,.16,.32,0,0,0,0,.08)
        else:
            hit('bass',t,root,.22,3.54,0,.01,0,.085,.45)
        # Broken, lightly swung arpeggio leaves space for the lead.
        if bar<24 or bar>=28:
            pattern = [(0.51,1),(1.26,2),(1.54,3),(2.54,2),(3.04,1),(3.53,3)]
            if b%2:pattern = [(.27,0),(.53,1),(1.53,3),(2.28,1),(2.54,2),(3.51,4)]
            for j,(offset,index) in enumerate(pattern):
                if not groove and j%2==0:continue
                if b==7 and offset>2.5:continue
                n = ch[index]+(12 if scene==4 and j in (1,4) else 0)
                hit('pluck',t+offset+jitter(),n,.093 if j%2 else .069,
                    .54,(-1)**j*.39,.27,.54)
        notes = (horizon if lift else signal if scene==3 else beacon)[b]
        for j,(offset,n,length) in enumerate(notes):
            start=t+offset+jitter()+.012
            if scene in (0,3,5):
                hit('velvet',start,n,.132,length,.08,.54,.42,0,.47)
                hit('ice',start+.008,n,.058,length,.14,.6,.35,0,.6)
            else:
                hit('lead',start,n,.112,length,.09,.43,.39,0,.33)
                hit('velvet',start+.017,n-12,.088,length,-.14,.28,.21)
            if j==0 and (scene==4 or b in (0,4)):
                hit('ice',start+.025,n+12,.037,1.51,-.47,.72,.47)
        if scene in (1,4) and b%2:
            for i,n in enumerate([ch[2],ch[0],ch[1]]):
                hit('velvet',t+1.74+i*.75,n,.082,1.03,-.39,.55,.31)
        # The beacon answers from the other side of the stereo field.
        if b in (0,2,4,6):
            hit('halo',t,ch[4]+12,.047,4.4,-.14,.91,.34,0,1.3)
        if b in (1,3,7) and scene in (0,3,4,5):
            for j,k in enumerate([4,3,2]):
                hit('ice',t+2.52+j*.264,ch[k]+12,.043-j*.006,.92,
                    -.57+.52*j,.75,.49,0,.54)
        if bar in (0,2,3,24,26,28,46):
            hit('kick',t,0,.18,.77,0,0)
            hit('tick',t+2.52,2,.028,.27,-.55,.61)
        if groove:
            kicks = [0,2.53] if b%2==0 else [0,1.52,2.76]
            if lift:kicks=[0,1,2,3]
            if b==7:kicks=[0,1.52]
            for k in kicks:
                hit('kick',t+k,0,.38 if k%1==0 else .30,.86,0,0)
            for k in ([1,3] if full else [3]):
                if b==7 and k==3:continue
                hit('rim',t+k+.024+jitter(),1,.106,.59,.09,.24)
            if full and b in (2,6):
                hit('rim',t+2.78,2,.048,.29,-.27,.28)
            for j in range(8):
                if not j%2 and not full: continue
                if b==7 and j>4:continue
                hit('tick',t+j*.5+.022*(j%2)+jitter(),2 if j==5 else 1,
                    (.048 if j%2 else .020)*mix.rng.uniform(.78,1.16),.32,
                    .31 if j%2 else -.35,.17)
            if b in (1,5):
                for i in [0,1]:
                    hit('tick',t+3.3+i*.5,3,.035,.15,-.44,.15)
    for b in [4,8,16,24,32,40,46]:
        mix.swell(4*b,69 if b!=24 else 74,.13)
    return mix.mix(.75*mix.beat,3.9)
