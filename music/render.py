"""Run python3 music/render.py [orbit|aurora] to rebuild one or both seamless loops."""
from pathlib import Path
import importlib
import shutil
import subprocess
import sys
import numpy as np
from studio import SR

ffmpeg = shutil.which('ffmpeg')
if not ffmpeg:
    from imageio_ffmpeg import get_ffmpeg_exe
    ffmpeg = get_ffmpeg_exe()

for name in sys.argv[1:] or ['orbit','aurora']:
    if name not in ('orbit','aurora'):
        raise SystemExit('Choose orbit or aurora')
    print(name, flush=True)
    audio = importlib.import_module(name).render()
    assert np.isfinite(audio).all() and len(audio)==120*SR
    # Surround each loop with real musical context to avoid MP3 edge artifacts.
    pad = SR//2
    padded = np.concatenate([audio[-pad:],audio,audio[:pad]]).astype('<f4')
    target = Path(__file__).with_name(name+'.mp3')
    subprocess.run([ffmpeg,'-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2',
                    '-i','pipe:0','-codec:a','libmp3lame','-b:a','160k','-write_xing','1',
                    str(target)],input=padded.tobytes(),check=True)
    del padded, audio
