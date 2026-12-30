"""Install a complete rehearsal into an unused Roblox project directory."""
import argparse
import json
import re
import shutil
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1]
BASE = SKILL.parents[2] / "character-engine/roblox"
EXAMPLES = SKILL / "examples"


def install(target, example=None, profiles=None):
    """Populate an empty project directory with the same files used by the CLI."""
    for filename in ("author.js", "index.html", "scene.js", "script.json"):
        source = SKILL / "templates/project" / filename
        if example and filename in ("scene.js", "script.json"):
            source = EXAMPLES / example / filename
        shutil.copyfile(source, target / filename)
    path = target / "script.json"
    spec = json.loads(path.read_text(encoding="utf8"))
    if profiles:
        spec["profiles"] = profiles
        path.write_text(json.dumps(spec,indent=2)+"\n",encoding="utf8")
    production = target / "production"
    production.mkdir()
    (production/"brief.md").write_text(
        f"# {spec['title']}\n\n"
        "Route Roblox original fiction, experimental Three.js\n"
        f"Quality format `{spec['quality']['format']}`\n"
        f"Clock {spec['frames']} frames at 30 fps\n"
        f"Cast {', '.join(spec['cast'])}\n\n"
        "Record the story objective, obstacle, clue, decision, reaction and reason for the next cut.\n"
        "Confirm the source rights and the plan for speech, sound and captions.\n",
        encoding="utf8")
    cuts = spec["cuts"] + [spec["frames"]]
    action_file=production/"action-checks.json"
    action_file.write_text(json.dumps({"limbs":"rigid","shots":[{"start":start,"checks":[]}
        for start in spec["cuts"]]},indent=2)+"\n",encoding="utf8")
    rows = [f"| {start}–{end-1} | | | |" for start,end in zip(cuts,cuts[1:])]
    (production/"shot-plan.md").write_text(
        "# Shot plan\n\nFrame ranges include both endpoints in this table.\n\n"
        "| Frames | Story action and contact | Camera and focus | Sound and cut |\n"
        "|---|---|---|---|\n" + "\n".join(rows) + "\n", encoding="utf8")


def create(name, example=None, continue_from=None):
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
        raise ValueError("Use lowercase words separated by hyphens")
    if example and example not in {p.name for p in EXAMPLES.iterdir() if p.is_dir()}:
        raise ValueError("Unknown example")
    profiles = {}
    if continue_from:
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", continue_from):
            raise ValueError("Expected a prior project slug")
        source = BASE / continue_from / "production" / "character-profiles.json"
        profiles = json.loads(source.read_text(encoding="utf8"))
    target = BASE / name
    target.mkdir(exist_ok=False)
    install(target,example,profiles)
    return target


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("slug")
    parser.add_argument("--example", choices=sorted(p.name for p in EXAMPLES.iterdir() if p.is_dir()))
    parser.add_argument("--continue-from", help="Reuse a saved episode cast by role ID")
    args = parser.parse_args()
    print(create(args.slug, args.example, args.continue_from))
