"""Export the reviewed source-sheet crops for the Remotion Character Engine."""

import json
from pathlib import Path
from shutil import copyfile

from PIL import Image


ENGINE = Path(__file__).resolve().parent
DESIGN = ENGINE / "design"
REMOTION = ENGINE.parent / "REMOTION"
PUBLIC = REMOTION / "public" / "character-engine"
CATALOG = REMOTION / "src" / "character-engine" / "assets.json"
POSE_PAD = 4
TILE_INSET = 5


def destination(kind, asset_id):
    path = PUBLIC / kind / f"{asset_id}.png"
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


def export_poses(spec):
    poses = {}
    for character_id, character in spec["cast"].items():
        with Image.open(DESIGN / character["sheet"]) as sheet:
            for pose_id, bounds in zip(spec["poses"], character["bounds"], strict=True):
                asset_id = f"{character_id}.{pose_id}"
                left, top, right, bottom = bounds
                crop = sheet.crop(
                    (left - POSE_PAD, top - POSE_PAD, right + POSE_PAD, bottom + POSE_PAD)
                ).convert("RGBA")
                # Remove faint generation noise without flattening antialiased edges.
                crop.putalpha(crop.getchannel("A").point(lambda alpha: 0 if alpha < 16 else alpha))
                path = destination("poses", asset_id)
                crop.save(path)
                poses[asset_id] = {
                    "path": f"character-engine/poses/{path.name}",
                    "height": crop.height,
                }
    return poses


def export_backgrounds(spec):
    backgrounds = {}
    for filename, asset_ids in spec["districtSheets"].items():
        with Image.open(DESIGN / filename) as sheet:
            for index, asset_id in enumerate(asset_ids):
                row, col = divmod(index, 3)
                crop = sheet.crop(
                    (
                        col * sheet.width // 3 + TILE_INSET,
                        row * sheet.height // 2 + TILE_INSET,
                        (col + 1) * sheet.width // 3 - TILE_INSET,
                        (row + 1) * sheet.height // 2 - TILE_INSET,
                    )
                )
                path = destination("backgrounds", asset_id)
                crop.save(path)
                backgrounds[asset_id] = f"character-engine/backgrounds/{path.name}"
    for asset_id, filename in spec["portraitPlates"].items():
        path = destination("backgrounds", asset_id)
        copyfile(DESIGN / filename, path)
        backgrounds[asset_id] = f"character-engine/backgrounds/{path.name}"
    return backgrounds


def main():
    spec = json.loads((DESIGN / "crops.json").read_text(encoding="utf-8"))
    catalog = {"poses": export_poses(spec), "backgrounds": export_backgrounds(spec)}
    CATALOG.parent.mkdir(parents=True, exist_ok=True)
    CATALOG.write_text(json.dumps(catalog, indent=2) + "\n", encoding="utf-8")
    print(f"Exported {len(catalog['poses'])} poses and {len(catalog['backgrounds'])} backgrounds.")


if __name__ == "__main__":
    main()
