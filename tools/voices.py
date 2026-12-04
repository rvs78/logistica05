"""Munta la veu de cada entrada de tools/narration.json.
Font per defecte: un MP3 per frase generat amb ElevenLabs (eleven-v4-turbo, veu «sarah») a <dir>/<id>-<n>.mp3
(python3 tools/voices.py /tmp/el/seq). Si el primer argument acaba en .onnx, sintetitza amb Piper en local.
Sortida: assets/audio/<id>.mp3, assets/audio/<id>.vtt i tools/timings.json (inici/fi de cada frase, per als subtítols de les càpsules)."""
import json, subprocess, wave, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/el/seq'
PIPER = SRC.endswith('.onnx')
data = json.load(open(f'{ROOT}/tools/narration.json'))
out_dir = f'{ROOT}/assets/audio'; os.makedirs(out_dir, exist_ok=True)
tmp = '/tmp/voices'; os.makedirs(tmp, exist_ok=True)
GAP = 0.45
timings = {}
def ts(t): h=int(t//3600); m=int(t%3600//60); s=t%60; return f'{h:02d}:{m:02d}:{s:06.3f}'
for key, items in data.items():
    parts, cur, cues = [], 0.4, []
    for i, (shown, spoken) in enumerate(items):
        wav = f'{tmp}/{key}-{i}.wav'
        if PIPER: subprocess.run([sys.executable, '-m', 'piper', '-m', SRC, '-f', wav, '--length-scale', '1.06', '--sentence-silence', '0'], input=spoken.encode(), check=True, capture_output=True)
        else:  # retalla el silenci inicial i final de cada frase i la passa a 16 kHz mono
            trim = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse'
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{SRC}/{key}-{i}.mp3', '-af', trim, '-ar', '24000', '-ac', '1', wav], check=True)
        with wave.open(wav) as w: dur = w.getnframes() / w.getframerate()
        cues.append({'start': round(cur, 3), 'end': round(cur + dur, 3), 'text': shown}); parts.append(wav); cur += dur + GAP
    lst = f'{tmp}/{key}.txt'
    sil = f'{tmp}/sil.wav'
    if not os.path.exists(sil): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', str(GAP), sil], check=True)
    lead = f'{tmp}/lead.wav'
    if not os.path.exists(lead): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', '0.4', lead], check=True)
    with open(lst, 'w') as f:
        f.write(f"file '{lead}'\n")
        for p in parts: f.write(f"file '{p}'\nfile '{sil}'\n")
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-af', 'highpass=f=70,loudnorm=I=-16:TP=-1.5,aresample=24000', '-ac', '1', '-b:a', '64k', f'{out_dir}/{key}.mp3'], check=True)
    with open(f'{out_dir}/{key}.vtt', 'w') as f:
        f.write('WEBVTT\n\n' + '\n'.join(f"{i+1}\n{ts(c['start'])} --> {ts(c['end'])}\n{c['text']}\n" for i, c in enumerate(cues)))
    timings[key] = {'total': round(cur + 0.4, 3), 'cues': cues}
    print(key, round(cur, 1), 's')
json.dump(timings, open(f'{ROOT}/tools/timings.json', 'w'), ensure_ascii=False, indent=1)
