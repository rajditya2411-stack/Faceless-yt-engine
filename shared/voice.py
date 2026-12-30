"""Narration for $0 on this computer: Kokoro-82M text-to-speech (Apache-2.0) via kokoro-onnx. No account, no API.

  scripts/py scripts/voice.py <project>          script.json -> data/narration.wav + data/lines.json (exact line times)
  scripts/py scripts/voice.py --list             voices that narrate well
  scripts/py scripts/voice.py --download         only fetch the model files (~340 MB, once)

script.json: { "voice": "am_michael", "speed": 1.05, "lead": 0.45, "outro": 0.9, "gap": 0.32,
               "lines": [ { "text": "What if you swallow gum?", "caps": "...", "gap": 0.3 }, ... ] }
One line = one CUT, not one sentence: a sentence can run across several lines ("It slides down your throat and lands
in your stomach," / "where acid gets to work on it."). Lines are grouped into whole sentences and each sentence is
spoken in ONE pass, so the intonation flows naturally; then every cut inside a sentence is found in the audio (snapped
to the nearest pause, else placed by length). "gap" (on a sentence's last line) = the pause after that sentence.
Write numbers the way they're SAID. Then run words.py for the word timings.
"""
import argparse, json, os, re, subprocess, sys, tempfile, urllib.request
from pathlib import Path
import numpy as np
from scipy.io import wavfile

HOME = Path(os.environ.get('FACELESS_HOME', Path.home() / '.faceless-shorts'))
KDIR = HOME / 'kokoro'
FILES = {
    'kokoro-v1.0.onnx': 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx',
    'voices-v1.0.bin': 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin',
}
GOOD = {
    'am_michael': 'US male, steady explainer (default)', 'am_puck': 'US male, lively, playful', 'am_fenrir': 'US male, deeper',
    'am_onyx': 'US male, low', 'af_heart': 'US female, warm (best overall)', 'af_bella': 'US female, bright',
    'af_nicole': 'US female, soft and close', 'bm_george': 'UK male, documentary', 'bm_fable': 'UK male, storyteller',
    'bf_emma': 'UK female, calm',
}
VOICES_DIR = Path(__file__).resolve().parent / 'voices'
_LOCAL_VS = Path(__file__).resolve().parents[1] / 'VoiceStudio-main'
_SIBLING_VS = Path(__file__).resolve().parents[2] / 'VoiceStudio-main'
VOICESTUDIO_DIR = Path(os.environ['VOICESTUDIO_DIR']) if 'VOICESTUDIO_DIR' in os.environ else (_LOCAL_VS if _LOCAL_VS.is_dir() else _SIBLING_VS)
SR = 24000


def cloned_voices():
    if not VOICES_DIR.is_dir(): return {}
    out = {}
    for p in sorted(VOICES_DIR.glob('*.json')):
        try:
            d = json.loads(p.read_text(encoding='utf-8'))
            if isinstance(d, dict) and d.get('engine') == 'omnivoice':
                out[p.stem] = d
        except Exception:
            pass
    return out


def cached_omnivoice_model(work):
    """Present the two local HF snapshots as one offline checkpoint for the CLI."""
    hub = Path(os.environ.get('HF_HUB_CACHE', Path.home() / '.cache/huggingface/hub'))
    staging = work / 'checkpoint'
    for repo, target, files in [
        ('k2-fsa--OmniVoice', staging,
         ('model.safetensors', 'config.json', 'tokenizer.json', 'tokenizer_config.json', 'chat_template.jinja')),
        ('eustlb--higgs-audio-v2-tokenizer', staging / 'audio_tokenizer',
         ('model.safetensors', 'config.json', 'preprocessor_config.json')),
    ]:
        snapshots = hub / ('models--' + repo) / 'snapshots'
        candidates = [p for p in snapshots.glob('*') if all((p / f).is_file() for f in files)]
        if len(candidates) != 1:
            return None
        target.mkdir()
        for name in files:
            os.link((candidates[0] / name).resolve(), target / name)
    return staging


def make_omnivoice_say(profile, speed):
    py = VOICESTUDIO_DIR / '.venv/Scripts/python.exe'
    if not py.is_file():
        raise FileNotFoundError(f'VoiceStudio python not found at {py}')
    repo_root = Path(__file__).resolve().parents[1]
    ref_audio = Path(profile['ref_audio'])
    if not ref_audio.is_absolute():
        ref_audio = repo_root / ref_audio
    snapshots = VOICESTUDIO_DIR / '.local/models/models--k2-fsa--OmniVoice/snapshots'
    complete = [path for path in snapshots.glob('*') if (path / 'model.safetensors').is_file()
                and (path / 'audio_tokenizer/model.safetensors').is_file()]

    def _say(text):
        with tempfile.TemporaryDirectory() as td:
            out_wav = Path(td) / 'out.wav'
            try:
                model = cached_omnivoice_model(Path(td))
            except OSError:
                model = None
            if model is None and len(complete) == 1:
                model = complete[0]
            model_args = ['--model', str(model)] if model else []
            cmd = [
                str(py), '-B', '-m', 'omnivoice.cli.infer', *model_args,
                '--text', text,
                '--ref_audio', str(ref_audio),
                '--ref_text', profile['ref_text'],
                '--language', profile.get('language', 'English'),
                '--num_step', str(profile.get('num_step', 16)),
                '--guidance_scale', str(profile.get('guidance_scale', 2.0)),
                '--speed', str(speed),
                '--output', str(out_wav),
            ]
            env = {**os.environ, 'PYTHONPATH': str(VOICESTUDIO_DIR)}
            env.setdefault('OMP_NUM_THREADS', '4')
            env.setdefault('MKL_NUM_THREADS', '4')
            subprocess.run(cmd, env=env, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
            sr, data = wavfile.read(out_wav)
            arr = data.astype(np.float64)
            if arr.ndim > 1:
                arr = arr.mean(axis=1)
            if np.issubdtype(data.dtype, np.integer):
                arr = arr / float(np.iinfo(data.dtype).max)
            if sr != SR:
                n_out = max(1, int(round(len(arr) * SR / sr)))
                arr = np.interp(np.linspace(0, len(arr) - 1, n_out), np.arange(len(arr)), arr)
            return trim(arr)

    return _say


def ensure_models():
    KDIR.mkdir(parents=True, exist_ok=True)
    for name, url in FILES.items():
        p = KDIR / name
        if p.exists() and p.stat().st_size > 1_000_000: continue
        print(f'downloading {name} (once)...', flush=True)
        tmp = p.with_suffix('.part'); urllib.request.urlretrieve(url, tmp); tmp.rename(p)


def trim(x, thr=0.008):
    """cut leading/trailing silence so line start/end times are exact"""
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx): return x
    a = max(0, idx[0] - int(0.01 * SR)); b = min(len(x), idx[-1] + int(0.03 * SR)); return x[a:b]


def silences(x, thr=0.012, min_len=0.06):
    """pauses inside speech: [(start_s, end_s)] where the 10 ms RMS stays under thr for >= min_len"""
    hop = int(0.01 * SR); n = len(x) // hop
    rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1)); quiet = rms < thr * np.abs(x).max()
    out, st = [], None
    for f, q in enumerate(quiet):
        if q and st is None: st = f
        if (not q or f == n - 1) and st is not None:
            if (f - st) * 0.01 >= min_len: out.append((st * 0.01, f * 0.01))
            st = None
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('project', nargs='?'); ap.add_argument('--list', action='store_true'); ap.add_argument('--download', action='store_true')
    ap.add_argument('--voice'); ap.add_argument('--speed', type=float)
    a = ap.parse_args()
    if a.list:
        for k, v in GOOD.items(): print(f'{k:12s} {v}')
        for k, d in cloned_voices().items(): print(f'{k:12s} {d.get("description", "Cloned OmniVoice")}')
        return
    if not a.project:
        ensure_models()
        if a.download: return
        ap.error('project folder missing')
    P = Path(a.project); S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
    voice = a.voice or S.get('voice', 'am_michael'); speed = a.speed or S.get('speed', 1.0)
    cloned = cloned_voices()
    if voice in cloned:
        say = make_omnivoice_say(cloned[voice], speed)
    else:
        ensure_models()
        from kokoro_onnx import Kokoro
        k = Kokoro(str(KDIR / 'kokoro-v1.0.onnx'), str(KDIR / 'voices-v1.0.bin'))
        lang = 'en-gb' if voice.startswith('b') else 'en-us'
        say = lambda text: trim(np.asarray(k.create(text, voice=voice, speed=speed, lang=lang)[0], dtype=np.float64))
    # group the lines into whole sentences (a line ending in . ? ! closes one; "break": true forces a close)
    groups, cur = [], []
    for i, ln in enumerate(S['lines']):
        cur.append(i)
        if re.search(r'[.?!]["\')]*$', ln['text'].strip()) or ln.get('break') or i == len(S['lines']) - 1: groups.append(cur); cur = []
    out = [np.zeros(int(S.get('lead', 0.4) * SR))]; t = len(out[0]) / SR; lines = [None] * len(S['lines'])
    for g in groups:
        x = say(' '.join(S['lines'][i]['text'] for i in g))
        cuts = [0.0]
        if len(g) > 1:                                    # find each cut inside the sentence
            lens = np.array([len(say(S['lines'][i]['text'])) for i in g], dtype=float)
            pauses = silences(x)
            for c in np.cumsum(lens)[:-1] / lens.sum() * len(x) / SR:
                near = [p for p in pauses if abs((p[0] + p[1]) / 2 - c) < 0.4]
                if near: p = min(near, key=lambda p: abs((p[0] + p[1]) / 2 - c)); cuts.append((p[0], p[1]))
                else: cuts.append((c, c))
        n = len(x) / SR
        for j, i in enumerate(g):
            a = 0.0 if j == 0 else cuts[j][1]; b = n if j == len(g) - 1 else cuts[j + 1][0]
            lines[i] = {'i': i, 'text': S['lines'][i]['text'], 'start': round(t + a, 3), 'end': round(t + b, 3)}
            print(f'{i:2d} {lines[i]["start"]:6.2f}-{lines[i]["end"]:6.2f}  {S["lines"][i]["text"]}', flush=True)
        gap = np.zeros(int(float(S['lines'][g[-1]].get('gap', S.get('gap', 0.3))) * SR))
        out += [x, gap]; t += (len(x) + len(gap)) / SR
    outro = np.zeros(int(float(S.get('outro', 0.9)) * SR)); out.append(outro)
    y = np.concatenate(out); y = y / (np.abs(y).max() + 1e-9) * 0.9
    (P / 'data').mkdir(exist_ok=True)
    wavfile.write(P / 'data/narration.wav', SR, (y * 32767).astype(np.int16))
    dur = len(y) / SR
    (P / 'data/lines.json').write_text(json.dumps({'duration': round(dur, 3), 'voice': voice, 'speed': speed, 'lines': lines}, indent=1), encoding='utf-8')
    print(f'data/narration.wav ({dur:.2f} s, {voice} x{speed}) + data/lines.json. Next: words.py')


if __name__ == '__main__':
    main()
