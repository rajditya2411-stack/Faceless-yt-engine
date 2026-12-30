"""Render real example frames, check reverse seeks and emit a review library."""
from io import BytesIO
from pathlib import Path
import sys
import tempfile
import json
from PIL import Image, ImageDraw
from new_project import BASE, EXAMPLES, SKILL, install
sys.path.insert(0, str(BASE.parents[1]))
from pipeline import roblox as r

CASES = [
    ("lighting", "emotional-reaction", [(42, "light"), (42, "")]),
    ("facial acting", "emotional-reaction", [(42, "face"), (42, "")]),
    ("contact", "object-handoff", [(28, ""), (32, "")]),
    ("composition", "conversation", [(12, ""), (43, "")]),
    ("silhouette", "chase-sequence", [(12, ""), (43, "")]),
    ("environment", "rainy-street", [(0, ""), (29, "")]),
    ("weather", "rainy-street", [(43, "fog"), (43, "")]),
    ("camera motion", "emotional-reaction", [(0, ""), (29, "")]),
]


def verify():
    out = BASE / "three/evidence/skill"
    out.mkdir(parents=True, exist_ok=True)
    board = Image.new("RGB", (4*216, 4*414), "#172332")
    pen = ImageDraw.Draw(board)
    report = {"status": "pending user review", "cases": CASES, "examples": {}}
    for example in sorted(EXAMPLES.iterdir()):
        name = example.name
        if not example.is_dir():
            continue
        with tempfile.TemporaryDirectory(dir=BASE) as tmp:
            project = Path(tmp)
            install(project,name)
            assert (project/"production/brief.md").is_file()
            assert (project/"production/shot-plan.md").is_file()
            spec = r.config(project)
            r.inputs(project,spec)
            with r.browser_scene(project) as page:
                warnings = r.inspect(page, spec, project)
                data = page.evaluate("""n=>Array.from({length:n},(_,f)=>{
                    const {actors,evidence}=qualityFrame(f);
                    return {heads:evidence.heads,errors:actors.flatMap(a=>
                      Object.values(a.arms).map(arm=>arm.contactError))};
                })""", spec["frames"])
                gap = max(x for row in data for x in row["errors"])
                if gap > .012:
                    raise ValueError((name, "unreachable grip",gap))
                if name=="object-handoff":
                    audit = page.evaluate("n=>auditActing(n)",spec["frames"])
                    print("handoff",str(audit)[:400])
                for i,(label,slug,pair) in enumerate(CASES):
                    if name!=slug:
                        continue
                    for j,(f,control) in enumerate(pair):
                        page.evaluate("v=>window.control=v",control)
                        img = Image.open(BytesIO(r.capture(page,f))).convert("RGB")
                        x,y = ((i%2)*2+j)*216,(i//2)*414
                        pen.text((x+6,y+7),f"{label}   f{f} {control and 'control'}",fill="white")
                        board.paste(img.resize((216,384)),(x,y+30))
                        img.save(out/f"{i+1}-{j+1}.jpg",quality=96)
                report["examples"][name] = dict(frames=len(data),samples=spec["samples"],
                    maxContactError=gap,warnings=warnings,source=r.digest(example/"scene.js"),
                    configuration=r.digest(example/"script.json"))
                print(name,gap,len(warnings),flush=True)
                if warnings:
                    raise ValueError(warnings[:3])
    board.save(out/"library.jpg",quality=95)
    report["author"]=r.digest(SKILL/"templates/project/author.js")
    (out/"index.json").write_text(json.dumps(report,indent=2),encoding="utf8")


if __name__=="__main__":
    verify()
