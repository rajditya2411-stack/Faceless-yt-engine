"""Measure enhanced Three.js studies separately from matched WebGL trials."""
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from time import perf_counter

from pipeline import roblox_benchmark as bench
from pipeline.roblox_cache import capture_shots

r = bench.r


def measure(name):
    project = bench.BASE / name
    spec = r.config(project)
    result = bench.run(name, "threejs", 0)
    folder = bench.OUT / name / "threejs"
    if r.read(folder / "qa-warnings.json")["warnings"]:
        raise ValueError(f"Inspect {name} warnings")
    subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-i", str(folder / "benchmark.mp4"),
                    "-f", "null", "-"], check=True)
    with (r.browser_scene(project, software=bench.SOFTWARE, cache_inputs=result["inputs"]) as page,
          TemporaryDirectory(dir=folder) as temp):
        start = perf_counter()
        reused = capture_shots(page, spec, Path(temp), page.shot_cache, r.capture)
        elapsed = perf_counter() - start
        if reused != spec["frames"]:
            raise ValueError(f"{name} only reused {reused} frames")
        for i in range(reused):
            frame = f"{i:06}.jpg"
            if r.digest(Path(temp) / frame) != r.digest(folder / "frames" / frame):
                raise ValueError(f"Frame mismatch in {name} at {i}")
    return dict(backend=result["environment"]["backend"], cacheSeconds=elapsed, identical=reused,
                **{key:result[key] for key in ("frames","render","encode","total","movie","inputs")})


if __name__ == "__main__":
    summary = {name: measure(name) for name in ("acting-study","world-study","camera-study")}
    out = bench.BASE / "three/evidence" / bench.OUT.name
    out.mkdir(parents=True, exist_ok=True)
    r.write_json(out / "studies.json", summary)
    for name, row in summary.items():
        print(name, row["identical"], row["cacheSeconds"])

