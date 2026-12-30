"""Save the evaluated character profiles from a local rehearsal."""
import argparse
import re
import sys
from new_project import BASE

sys.path.insert(0, str(BASE.parents[1]))
from pipeline import roblox


def save(slug):
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
        raise ValueError("Expected a project slug")
    project = BASE / slug
    with roblox.browser_scene(project, profile="draft") as page:
        profiles = page.evaluate("window.characterProfiles")
    if not profiles:
        raise ValueError("Expected a project using the current cinematic author template")
    path = project / "production" / "character-profiles.json"
    path.parent.mkdir(exist_ok=True)
    roblox.write_json(path, profiles)
    return path


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("slug")
    print(save(parser.parse_args().slug))
