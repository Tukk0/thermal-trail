"""Сияние — E minor. Felt piano and chamber strings, 64 measures in 6/8."""
from studio import Studio

# A pair of measures per chord, from bass to upper strings.
chords = {
    'E': (40,47,52,55,59,66),  # Em(add9)
    'C': (36,43,48,52,59,64),  # Cmaj7
    'A': (33,40,48,52,59,64),  # Am(add9)
    'B': (35,42,50,54,57,62),  # Bm7
    'D': (38,45,50,54,57,64),  # Dadd9
    'G': (38,43,50,55,59,69),  # Gadd9/D
    'S': (35,42,47,52,57,66),  # B7sus4
    'V': (35,42,47,51,57,66),  # B7
}
score = 'EECAECBS' + 'ECGBACSV' + 'CDEBACEV' + 'EECAECBS'

# Positions in eighths, durations in dotted quarters. Phrases leave room
# for a second melody in the cello. The suspension resolves on the loop.
opening = [
    [(0,71,1.58,1), (5,67,.66,.72), (7,66,1.26,.79)],
    [(0,64,2.38,.83)],
    [(3,67,.84,.83), (6,71,1.41,.94), (11,72,.43,.58)],
    [(0,71,1.38,.85), (6,69,1.67,.75)],
    [(0,67,1.31,.88), (5,66,.66,.71), (7,64,1.24,.76)],
    [(0,59,1.96,.79), (8,64,.85,.66)],
    [(0,62,1.37,.78), (6,66,1.29,.73)],
    [(0,64,2.13,.77)]
]
answer = [
    [(0,59,1.61,.91), (6,64,1.14,.86), (10,66,.63,.74)],
    [(0,67,2.34,1), (9,71,.87,.68)],
    [(0,69,1.51,.99), (5,67,.64,.76), (7,62,1.04,.71)],
    [(3,66,1.57,.82)],
    [(0,64,1.18,.79), (4,67,.51,.73), (6,71,1.84,.93)],
    [(0,72,1.96,1.01), (8,71,.86,.72)],
    [(0,69,1.5,.87), (6,64,1.21,.69)],
    [(0,63,1.51,.77), (8,66,.69,.66), (10,69,.65,.73)]
]
crest = [
    [(0,71,1.61,.99), (5,67,.56,.77), (7,76,1.42,.97)],
    [(0,74,1.61,.89), (6,69,1.28,.77), (10,66,.53,.68)],
    [(0,67,1.51,.89), (5,71,.53,.72), (7,76,1.46,.94)],
    [(0,78,1.26,.98), (5,74,.68,.76), (7,71,1.17,.73)],
    [(0,72,1.64,.96), (6,71,1.25,.78), (10,69,.51,.64)],
    [(0,67,1.66,.86), (6,64,1.43,.74)],
    [(0,66,1.39,.77), (5,67,.6,.75), (7,71,1.16,.83)],
    [(0,69,1.3,.83), (5,66,.82,.72), (8,63,1.02,.62)]
]
coda = opening[:3] + [
    [(0,71,1.24,.74), (5,69,.67,.67), (7,64,1.46,.74)],
    [(0,67,2.17,.91)], [(3,64,1.56,.86), (9,59,.86,.71)],
    [(0,62,2.21,.74)], [(0,64,2.44,.68)]
]
# Direction changes within the long bows follow the piano's breathing.
cello = [
    (40,47),(52,54),(55,52),(48,45),(47,52),(48,52),(50,47),(45,42),
    (40,43),(48,47),(43,47),(50,54),(52,48),(43,48),(47,52),(51,47),
    (52,55),(54,50),(47,52),(54,50),(52,57),(55,52),(47,43),(42,39),
    (40,47),(52,55),(52,48),(45,52),(47,40),(43,48),(47,42),(40,47)
]


def render():
    mix = Studio(len(score)*4,60/64,710)
    hit = mix.hit
    for bar,symbol in enumerate(score):
        ch = chords[symbol]
        part, i = divmod(bar,8)
        at = bar*4
        strength = (1,1.05,1.14,.90)[part]
        # Uneven weight and a rolled left hand. Let the pedal clear at cadences.
        figures = [
            [(0,0),(.09,1),(3,3),(8,4)],
            [(0,0),(2,1),(4,2),(6,3),(9,4)],
            [(0,0),(1,1),(3,3),(5,4),(6,2),(8,3),(10,4)],
            [(0,0),(.14,1),(4,3)]
        ]
        for step,k in figures[part]:
            if (i==7 or i%2 and part==0) and step>5:continue
            if bar>=30 and step>1:continue
            when = at+step/3+mix.rng.uniform(.003,.031)
            level = (.14 if not k else .077 if k==1 else .063)*strength
            hit('felt',when,ch[k],level*mix.rng.uniform(.91,1.09),
                min(3.24,3.8-step/3),-.34+.066*k,.48,0,0,.62)
        for step,n,d,touch in (opening,answer,crest,coda)[part][i]:
            when = at+step/3 + mix.rng.uniform(.014,.054)
            hit('felt',when,n,.186*touch*strength,d,.08+(n-66)*.015,.54,.055,0,.81)
            if part==2 and step==0:
                hit('felt',when-.017,n-12,.075*touch,d,-.09,.44,0,0,.58)
        # A low duet opens to a wider section of strings in the middle.
        first,second = cello[bar]
        split = 2.12 if i%2 else 2.62
        level = .099*strength
        if bar<30:
            hit('bow',at,first,level,split-.27,-.23,.46,0,.45,.56)
            hit('bow',at+split-.16,second,level*.93,3.8-split,-.16,.52,0,.32,.49)
        else:
            hit('bow',at,first,.063,3.24,-.17,.66,0,.78,1.25)
        if 3<=bar<28:
            hit('silk',at+.07,ch[0],.084,3.4,.05,.29,0,.7,.98)
        for j,k in enumerate((3,4,5)):
            if part in (0,3) and k!=4:continue
            hit('silk',at+.11*j,ch[k],.048*strength,3.32,
                (.49,-.53,.21)[j],.65,0,1.16,1.22)
        if part==2:
            high = (64,66,67,66,64,60,59,63)[i]
            hit('bow',at+.18,high,.055,2.91,.37,.55,0,.93,1.02)
    return mix.mix(mix.beat*4/3,5.9)
