"""Verify five cuts, their focal planes and deterministic rendered effects."""
from io import BytesIO
from PIL import Image, ImageChops
from pipeline import roblox as r


def verify():
    project = r.ROOT / "character-engine/roblox/camera-study"
    spec = r.config(project)
    out = project / "stills"
    out.mkdir(exist_ok=True)
    with r.browser_scene(project) as page:
        rows = page.evaluate("""n=>Array.from({length:n},(_,f)=>{
            const {actors,evidence}=qualityFrame(f);
            return {...evidence,gaze:actors[0].gaze};
        })""", spec["frames"])
        for f, row in enumerate(rows):
            assert row["shot"] == sum(c <= f for c in spec["cuts"]) - 1
            x, y, z = row["subject"]
            assert 50 < x < 670 and 55 < y < 1225 and z > .05, (f, row)
            if row["shot"] in (0, 2, 4):
                a, b, d = row["head"]
                assert 90 < a < 630 and 90 < b < 1190 and d > .05, (f, row)
            if row["shot"] == 3:
                assert abs(x - 360) + abs(y - 640) < .001
            if row["shot"] == 4:
                assert a - x > 128 and row["gaze"] > .9, (f, row)
        assert rows[46]["sparks"] > rows[45]["sparks"] + 45
        assert not rows[0]["sparks"] and not rows[-1]["sparks"]
        assert abs(rows[71]["focus"] - rows[71]["subject"][2]) < .001
        assert abs(rows[89]["focus"] - rows[89]["head"][2]) < .15
        samples = (46, 57, 70, 90, 112, 138)
        board = Image.new("RGB", (180 * len(samples), 640))
        for i, f in enumerate(samples):
            raw = r.capture(page, f)
            page.evaluate("enableFX(false)")
            plain = Image.open(BytesIO(r.capture(page, f)))
            page.evaluate("enableFX(true)")
            assert raw == r.capture(page, f), f
            active = Image.open(BytesIO(raw))
            assert ImageChops.difference(plain, active).getbbox(), f
            for j, img in enumerate((plain, active)):
                board.paste(img.resize((180, 320)), (180*i, 320*j))
        board.save(out / "effects.jpg", quality=94)
    with r.browser_scene(project, profile="draft", software=True) as page:
        checks = {f: r.capture(page, f) for f in samples}
        for f in reversed(samples):
            assert checks[f] == r.capture(page, f), f
    r.write_json(out / "camera-checks.json", dict(frames=len(rows), samples=samples,
                 minReactionGaze=min(row["gaze"] for row in rows[126:]),
                 peakParticles=max(row["sparks"] for row in rows),
                 focus=[rows[i]["focus"] for i in (71, 89)]))
    print("Verified camera framing, focus, reaction, effects and SwiftShader seeks")


if __name__ == "__main__":
    verify()
