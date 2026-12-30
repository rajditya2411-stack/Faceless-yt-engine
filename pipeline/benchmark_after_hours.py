"""Run the matched Phase 11 renderer benchmark after the Normal builds."""
from pipeline import roblox_benchmark as bench
from pipeline.roblox_benchmark import BASE, OUT, MODES, r

NAME = 'after-hours-webgl'


def main():
    # Both paths execute the exact same script. Only the browser renderer changes.
    project = BASE/NAME
    assert r.digest(project/'scene.js') == r.digest(BASE/'after-hours/scene.js')
    for mode in MODES:
        with r.browser_scene(project, renderer=mode, software=bench.SOFTWARE) as page:
            for frame in (12,80,117,145,174):
                r.capture(page,frame)
    for index in range(3):
        for mode in MODES:
            row = bench.run(NAME,mode,index)
            assert not r.read(OUT/NAME/mode/'qa-warnings.json')['warnings']
            assert row['frames']==186
            video = OUT/NAME/mode/'benchmark.mp4'
            dest = r.ROOT/'trial vids'/f"after-hours--{mode}--benchmark-{row['movie'][:16]}.mp4"
            if dest.exists():
                assert r.digest(dest)==row['movie']
                video.unlink()
            else:
                video.rename(dest)
    report = bench.compare(NAME)
    evidence = BASE/'three/evidence/phase-11'
    evidence.mkdir(exist_ok=True,parents=True)
    r.write_json(evidence/('software.json' if bench.SOFTWARE else 'benchmark.json'),report)
    print(report['medians'],report['speedPass'],report['maxError'])
    assert report['fidelityPass']


if __name__=='__main__':
    main()
