"""Compare two staged Phase 11 packets, WebGL first. No release or approval."""
import hashlib
import statistics
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageStat, ImageChops

from pipeline import roblox as r
from shared.media_paths import resolve_candidate_media

BASE = r.ROOT / 'character-engine/roblox'
OUT = BASE / 'three/evidence/phase-11'
PICKS = [12, 44, 80, 117, 145, 174]


def decode(file, *args):
    return subprocess.check_output(['ffmpeg','-v','error','-xerror','-i',file,*args,'-'])


def verify(webgl, three):
    OUT.mkdir(parents=True, exist_ok=True)
    report, tracks, sources, frames = {}, [], [], []
    board = Image.new('RGB',(6*270, 2*514),'#141c29')
    pen = ImageDraw.Draw(board)
    for row, (mode, folder) in enumerate([('webgl',webgl), ('threejs',three)]):
        packet = Path(folder).resolve()
        project = packet.parents[2]
        receipt = r.read(packet/'refining-pass.json')
        checks = r.read(packet/'roblox-preflight.json')
        media = resolve_candidate_media(packet)
        assert media.sha256 == checks['movie'] == receipt['sha256']
        assert checks['renderer'] == mode and checks['passed'] and not checks['warnings']
        assert all(value=='pass' for value in receipt['checks'].values())
        assert checks['frames'] == 186
        spec = r.config(project)
        inputs = r.read(packet/'production-inputs.json')
        assert all(r.digest(r.ROOT/name)==value for name,value in inputs.items())
        sources.append(([r.digest(project/name) for name in ('scene.js','index.html','rain.wav')],
                        [spec[k] for k in ('frames','cast','sculta','cuts','sounds')]))
        trace = r.read(packet/'quality-trace.json')['trace']['samples']
        contacts = {s['frame']:s['evidence']['contacts']['handle'] for s in trace
                    if 'handle' in s['evidence'].get('contacts',{})}
        assert sorted(contacts)==list(range(78,86)) and max(contacts.values())<.012
        audio = decode(media.path,'-map','0:a:0','-f','s16le')
        tracks.append(hashlib.sha256(audio).hexdigest())
        raw = decode(media.path,'-map','0:v:0','-vf','scale=270:480','-pix_fmt','rgb24','-f','rawvideo')
        stride = 270*480*3
        assert len(raw)==186*stride
        images = [Image.frombytes('RGB',(270,480),raw[i:i+stride]) for i in range(0,len(raw),stride)]
        frames.append(images)
        for col, f in enumerate(PICKS):
            x,y = col*270,row*514
            pen.text((x+9,y+9),f'{mode.upper()}   /   {f:03}   /   {f/30:.2f}s',fill='#f8dfac')
            board.paste(images[f],(x,y+34))
        report[mode] = dict(packet=packet.name, path=media.path.relative_to(r.ROOT).as_posix(),
            video=media.sha256, feedback=r.digest(packet/'sie-feedback.json'), pcm=tracks[-1],
            contactMaxMetres=max(contacts.values()), frames=len(images), checks=receipt['checks'],
            totalSeconds=checks['totalSeconds'],preflightSeconds=checks['preflightSeconds'],
            cacheHits=checks['cacheHits'],faces=checks.get('faces',{}))
    assert sources[0]==sources[1] and tracks[0]==tracks[1]
    errors = [statistics.mean(ImageStat.Stat(ImageChops.difference(a,b)).mean) for a,b in zip(*frames)]
    report['phoneRGB'] = dict(mean=statistics.mean(errors),peak= max(errors),worstFrame=errors.index(max(errors)))
    board.save(OUT/'matched.jpg',quality=96)
    for mode,row in [('webgl',0),('threejs',1)]:
        board.crop((0,row*514,board.width,(row+1)*514)).save(OUT/(mode+'.jpg'),quality=96)
    r.write_json(OUT/'comparison.json',report)
    print(report)
    assert max(errors)<2


if __name__=='__main__':
    verify(*sys.argv[1:])
