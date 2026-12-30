"""Compare fixed-time lighting stages and verify visible facial geometry."""
import argparse
import base64
import json
from io import BytesIO

import numpy as np
from PIL import Image, ImageDraw

from pipeline.roblox import ROOT, browser_scene

LAYERS = ['Blockout', 'Model', 'Color', 'Texture', 'Material', 'Light', 'Weather', 'Grade']


def frame(page, time, hidden=None):
    raw = page.evaluate("""([t, hidden]) => {
        if (hidden && !window.hideFeature) throw Error('Missing hideFeature for face checks');
        window.probeStage=true;
        window.hideFeature?.(hidden);
        try {
            window.capture(t);
            return document.querySelector('#stage').toDataURL().split(',')[1];
        } finally {
            window.hideFeature?.(null);
            window.probeStage=false;
        }
    }""", [time, hidden])
    return Image.open(BytesIO(base64.b64decode(raw))).convert('RGB')


def feature_pixels(page,baseline,actor,t):
    counts = {}
    for feature in ['head_eye_0','head_eye_1','mouth']:
        probe = frame(page,t,actor+'.'+feature).resize(baseline.size)
        delta = abs(np.asarray(baseline,dtype=np.int16)-np.asarray(probe))
        counts[feature] = int(np.any(delta>22,axis=2).sum())
    return counts


def verify(project):
    plan = json.loads((project/'production/visual-checks.json').read_text(encoding='utf8'))
    times = plan['times']
    out = project/'stills'
    out.mkdir(exist_ok=True)
    board = Image.new('RGB', (8*180, 320*len(times)+26), '#172333')
    pen = ImageDraw.Draw(board)
    previous = {}
    result = {'stages': {}, 'faces': {}}
    failures = []
    with browser_scene(project) as page:
        for level, name in enumerate(LAYERS, 1):
            page.evaluate('n=>window.setLayer(n)', level)
            pen.text(((level-1)*180+8,6), f'{level}. {name}')
            changes = []
            for row, t in enumerate(times):
                img = frame(page, t)
                board.paste(img.resize((180,320)), ((level-1)*180,26+320*row))
                pixels = np.asarray(img, dtype=np.int16)
                if level>1:
                    changes.append(int(np.any(abs(pixels-previous[t])>3,axis=2).sum()))
                previous[t] = pixels
            if level>1 and not any(changes):
                failures.append(f'{name} made no visible change at any sampled time')
            result['stages'][name] = changes
        board.save(out/'layers.jpg',quality=94)
        for actor, moments in plan.get('faces', {}).items():
            for t in moments:
                baseline = frame(page,t).resize((270,480))
                counts = feature_pixels(page,baseline,actor,t)
                for feature in counts:
                    if counts[feature]<5:
                        failures.append(f'{actor} at {t}s: inspect {feature}')
                result['faces'][f'{actor} {t}s'] = counts
        for t in reversed(times):
            if not np.array_equal(previous[t],np.asarray(frame(page,t))):
                failures.append(f'Unstable seek at {t}s')
    result['failures'] = failures
    (out/'visual-checks.json').write_text(json.dumps(result,indent=2),encoding='utf8')
    print(result)
    if failures:
        raise SystemExit(1)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('project')
    slug=parser.parse_args().project
    root=ROOT/'character-engine/roblox'
    folder=(root/slug).resolve()
    if folder.parent!=root.resolve():
        parser.error('Expected a Roblox project name')
    verify(folder)
