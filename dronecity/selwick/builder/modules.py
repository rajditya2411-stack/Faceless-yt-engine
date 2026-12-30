"""Meter-based Selwick B22 modules. Every ID survives detail changes."""
import random
from PIL import Image, ImageDraw, ImageFont


def sign(s, name, label, center, front, z, height):
    font = ImageFont.truetype("arialbd.ttf", 23)
    left, top, right, bottom = font.getbbox(label)
    mask = Image.new("1", (right-left, bottom-top))
    ImageDraw.Draw(mask).text((-left, -top), label, font=font, fill=1)
    pitch = height / mask.height
    for row in range(mask.height):
        start = None
        for column in range(mask.width + 1):
            on = column < mask.width and mask.getpixel((column, row))
            if on and start is None:
                start = column
            elif not on and start is not None:
                x = center - ((start+column)/2 - mask.width/2) * pitch
                s.box(f"{name}_{row}_{start}", (column-start)*pitch, .036, pitch*1.01,
                      x, front, z + height/2 - (row+.5)*pitch, "ivory")
                start = None


def stairs(s, name, origin, count, rise, run, width):
    x, y, z = origin
    for i in range(count):
        h = rise * (i+1)
        s.box(f"{name}_{i}", width, run, h, x, y+i*run, z+h/2, "slab")


def entrance(s, prefix, pivot, width, height, trim):
    x, y, z = pivot
    for side, offset in (("L", .055), ("R", width-.055)):
        s.box(f"{prefix}_{side}", .11, .09, height, x+offset, y, z+height/2, trim)
    for edge, offset in (("base", .11), ("top", height-.11)):
        s.box(f"{prefix}_{edge}", width-.22, .09, .22, x+width/2, y, z+offset, trim)
    s.box(prefix+"_glass", width-.22, .04, height-.44, x+width/2, y, z+height/2, "glass")
    s.box(prefix+"_handle", .075, .11, .32, x+width-.08, y+.09, z+1, "brass")


def lamp(s, name, x, y, style):
    s.cyl(name+"_base", .19, .38, x, y, 6.19, "black")
    s.cyl(name+"_post", .065, 3.33, x, y, 8.04, "black")
    if style == "square":
        s.box(name+"_bulb", .36, .36, .52, x, y, 9.96, "glow")
    else:
        s.cyl(name+"_bulb", .21, .52, x, y, 9.96, "glow", segs=10)
    s.box(name+"_cap", .48, .48, .09, x, y, 10.26, "black")


def bay(s, name, x, z, width, trim, lit, detail):
    s.box(name+"_frame", width, .18, 1.96, x, 288.04, z, trim)
    s.box(name+"_pane", width-.18, .065, 1.75, x, 288.16, z, "glow" if lit else "blue")
    s.box(name+"_sill", width+.15, .38, .105, x, 288.11, z-.96, "cream")
    if detail:
        s.box(name+"_bar", .065, .08, 1.8, x, 288.21, z, trim)
        s.box(name+"_transom", width-.12, .07, .075, x, 288.22, z+.48, trim)


def frontage(s, key, spec, seed, detail):
    center, width, trim = spec["center"], spec["width"], spec["trim"]
    top = 6 + spec["height"]
    rng = random.Random(f"{seed}-{key}")
    for side in (-1, 1):
        x = center + side*(width/2-.15)
        s.box(f"{key}_return_{side+1}", .32, .56, top-6, x, 287.9, (top+6)/2, trim)
    s.box(key+"_cornice", width+.14, .62, .23, center, 287.98, top, trim)
    if spec["roof"] == "stepped":
        for i in range(3):
            s.box(f"{key}_step_{i}", width*(.56-.12*i), .52, .32, center, 287.98, top+.27+i*.32, trim)
    if key == "P":
        for i, x in enumerate((294.5, 298.2, 301.8, 305.5)):
            bay(s, f"P_upper_{i}", x, 12.4, 1.8, "teal", i == 1, True)
        for side in (-1, 1):
            for j in range(5):
                x = center + side*(2.25+j)
                s.box(f"P_poster_{side+1}_{j}", .66, .04, .76, x, 287.77, 7.45,
                      rng.choice(["lilac", "ivory", "peach"]))
    else:
        spacing = (width-1) / spec["bays"]
        for i in range(spec["bays"]):
            x = center - width/2 + .5 + (i+.5)*spacing
            for row, z in enumerate([7.46, 11.62] + ([14.6] if top > 16 else [])):
                bay(s, f"{key}_bay_{i}_{row}", x, z, spacing*.72, trim, rng.random() < .26, detail)
    s.box(key+"_board", 7.5, .35, .88, center, 288.18, 9.72, trim, extra=" | unwrap()" if key == "P" else "")
    sign(s, key+"_type", {"P":"LEON PRINT","Bindery":"BINDERY","Cafe":"CAFE"}[key],
         center, 288.37, 9.72, .53)
    stripes = 25 if key == "P" else 43
    for i in range(stripes):
        step = (width-.5)/stripes
        x = center + (i-(stripes-1)/2)*step
        s.box(f"{key}_valance_{i}", step, 1.83, .14, x, 288.91, 8.94, trim if i%2 else "cream")
