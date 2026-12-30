"""Compare two exported detail levels using the same three WebGL cameras."""
import json


from PIL import Image, ImageChops

from build import DEFAULT

folder = DEFAULT / (DEFAULT/"current").read_text().strip()
manifest = json.loads((folder/"manifest.json").read_text())
timing = {key:json.loads((folder/f"{key}-timing.json").read_text()) for key in ("full","street")}
report = {}
for camera in manifest["views"]:
    full, street = [Image.open(folder/f"{key}-{camera}.png").convert("RGB") for key in timing]
    diff = ImageChops.difference(full,street)
    changed = sum(any(pixel) for pixel in (diff.get_flattened_data() if hasattr(diff,"get_flattened_data") else diff.getdata()))
    report[camera] = {
        "changed_pixels":changed,
        "pixel_count":full.width*full.height,
        "changed_bounds":diff.getbbox(),
        "full":timing["full"][camera],
        "street":timing["street"][camera]
    }
    if camera == "entrance" and changed:
        raise ValueError("Street detail level changed the hero close-up")
    if camera == "entrance":
        opened = Image.open(folder/"open-entrance.png").convert("RGB")
        if not ImageChops.difference(full,opened).getbbox():
            raise ValueError("Door state was lost")
        pair = Image.new("RGB",(full.width*2,full.height))
        pair.paste(full)
        pair.paste(opened,(full.width,0))
        pair.save(folder/"door.png")
(folder/"comparison.json").write_text(json.dumps(report,indent=2))
print(report)
