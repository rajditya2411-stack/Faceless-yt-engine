"""Build an isolated, versioned B22 cluster. Publish only validated generations."""
import argparse
import hashlib
import json
import math
import os
from pathlib import Path
import subprocess
import tempfile
from uuid import uuid4

from modules import entrance, frontage, lamp, stairs
from scene_glb import ROOT, assemble, inspect
import sys

sys.path.insert(0, str(ROOT / "out/selwick/phase4-film-route"))
from build_film_sets import BLUEPRINT, PINNED_SCULTA, ScultaSet, PAL

HERE = Path(__file__).resolve().parent
DEFAULT = ROOT / "sculta-upgrade/phase-two"
BASE = ROOT / "out/selwick/phase4-film-route/assets/P_printshop.sculta"
PIVOT = [299.06, 287.85, 6]


def sources(config, detail):
    base = BASE.read_text().splitlines()[1:]
    for key, spec in config["shops"].items():
        cell = ScultaSet(key)
        for line in base:
            name = line.split(" = ")[0]
            if not name.startswith(key+"_"):
                continue
            if key != "P" and name != key+"_mass":
                continue
            if name.startswith(("P_door_", "P_up_", "P_stair_", "P_awning", "P_fascia", "P_originals_drawer_open")):
                continue
            cell._reg(name)
            cell.lines.append(line)
        if key == "P":
            stairs(cell, "P_stair", (306.4,272,6), 14,.18,.30,1.4)
            entrance(cell,"P_door",PIVOT,1.88,2.32,"teal")
        # Keep Sculta mesh sharing independent of color edits.
        canonical = {"P":"plum","Bindery":"teal","Cafe":"coral"}
        frontage(cell,key,dict(spec,trim=canonical[key]),config["seed"],True)
        if key != "P":
            trim = [line for line in cell.lines if "_bay_" in line and ("_bar =" in line or "_transom =" in line)]
            cell.lines = [line for line in cell.lines if line not in trim]
            if detail:
                yield key+"_trim", "\n".join(['units("m")', *trim])
        yield key, "\n".join(cell.lines)
    street = ScultaSet("street")
    street.box("B22_grade",96,49,.22,300,280.5,5.64,"clay")
    street.box("B22_walk",96,7,.25,300,291.5,5.875,"slab")
    street.box("B22_road",96,10,.25,300,300,5.875,"tar")
    for i in range(8):
        street.box(f"B22_cross_{i}",3.2,.62,.016,300,295.6+1.25*i,6.008,"chalk")
    for i,x in enumerate((278,292,311,322)):
        lamp(street,f"B22_light_{i}",x,294.45,"square" if i%2 else "round")
    yield "street", "\n".join(street.lines)


def intersects(start, end, box, radius=0):
    low, high = 0., 1.
    for a,b,lo,hi in zip(start,end,*box):
        if abs(b-a)<1e-9:
            if not lo-radius <= a <= hi+radius:
                return False
        else:
            u,v = sorted(((lo-radius-a)/(b-a),(hi+radius-a)/(b-a)))
            low,high = max(low,u),min(high,v)
    return low <= high


def validate(boxes, opened, site, views):
    floor = boxes["P_floor"]
    actual = [*floor[0][:2], *floor[1][:2]]
    if actual != site["bounds"] or site["doors"]["street"] != [300,288,6]:
        raise ValueError(f"P_floor survey mismatch at {actual}")
    walk = boxes["B22_walk"]
    if abs(walk[0][1]-floor[1][1])>.001 or abs(walk[1][2]-floor[1][2])>.001:
        raise ValueError(f"B22_walk seam at {walk}")
    for name, box in boxes.items():
        if name.endswith(("_post", "_bulb", "_cap")) and "_light_" in name:
            stem, part = name.rsplit("_", 1)
            below = boxes[stem + {"post":"_base","bulb":"_post","cap":"_bulb"}[part]]
            if abs(box[0][2] - below[1][2]) > .011:
                raise ValueError(f"Floating fixture {name} at {box}")
        if "_light_" in name and name.endswith("_base") and abs(box[0][2]-walk[1][2])>.001:
            raise ValueError(f"Floating fixture {name} at {box}")
        if name.endswith("_pane") or name.endswith("_sill") and "_bay_" in name:
            frame = boxes[name.rsplit("_",1)[0]+"_frame"]
            if any(a > b+.001 or c < d-.001 for a,c,d,b in zip(*box,*frame)):
                raise ValueError(f"Floating fixture {name} at {box}")
    handle = opened["P_door_handle"]
    if abs(handle[0][1] - 286.0125) > .002 or handle[1][0] > 299.25:
        raise ValueError(f"P_door pivot drift at {handle}")
    for view, (_,_,eye,target,_) in views.items():
        for name,box in boxes.items():
            if intersects(eye, target, box) and not intersects(target,target,box):
                # The endpoint is on the storefront. Test the camera corridor up to its approach.
                near = [b+(a-b)*min(1,2.3/math.dist(eye,target)) for a,b in zip(eye,target)]
                if intersects(eye,near,box,.035):
                    raise ValueError(f"{view} camera blocked by {name} at {box}")
    cast,_ = inspect(ROOT/"character-engine/roblox-characters/models/nell.glb",20000,actor=True)
    sole = min(b[0][2] for b in cast.values())
    shoulder = cast["right_arm_sleeve"][1][2]-sole
    reach = shoulder+sole-cast["right_arm_hand"][0][2]
    grip = [round((a+b)/2,5) for a,b in zip(*boxes["P_door_handle"])]
    stand = [grip[0]-.27156,288.24,6]
    distance = math.dist([stand[0]+.27156, stand[1], stand[2]+shoulder],grip)
    if distance > reach:
        raise ValueError(f"Nell cannot reach P_door_handle at {grip}")
    width = max(max(abs(b[0][0]),abs(b[1][0])) for b in cast.values())
    height = max(b[1][2] for b in cast.values())-sole
    route = [[300,289,6],[300,285,6]]
    for name,box in opened.items():
        if box[1][2] > 6.015 and box[0][2] < 6+height and intersects(
                [300,289], [300,285], [box[0][:2],box[1][:2]],width):
            raise ValueError(f"Nell path blocked by {name} at {box}")
    return {"actor":"nell","stand":stand,"sole_offset":sole,"reach_m":reach,
            "grip_distance_m":distance,"grip":grip,"walk":route,"threshold":site["doors"]["street"]}


def build(config, output):
    output.mkdir(parents=True,exist_ok=True)
    cache = output/"cells"
    cache.mkdir(exist_ok=True)
    cli = str(PINNED_SCULTA)
    if subprocess.check_output([cli,"--version"],text=True).strip() != "sculta 0.4.7":
        raise ValueError("Expected Sculta 0.4.7")
    survey = json.loads(BLUEPRINT.read_text(encoding="utf-8-sig"))["sites"]["P"]
    report = {"survey":"B22","units":"m","up":"Z","seed":config["seed"],"views":config["views"],
              "cells":{}, "variants":{}}
    with tempfile.TemporaryDirectory(dir=output) as temp:
        stage = Path(temp)
        for variant in ("full","street"):
            inputs = []
            for key, source in sources(config, variant=="full"):
                digest = hashlib.sha256(source.encode()).hexdigest()
                folder = cache/digest
                if not folder.exists():
                    work = stage/digest
                    work.mkdir()
                    sc = work/"cell.sculta"
                    sc.write_text(source+"\n")
                    result = subprocess.run([cli,"eval","--strict","--scene","--out",str(work/"cell.glb"),str(sc)],
                                            capture_output=True,text=True)
                    if result.returncode or result.stdout.count("WT=ok NM=0 B=0") != len(source.splitlines())-1:
                        raise ValueError(f"{key}: {result.stderr} {result.stdout[:300]}")
                    try:
                        work.rename(folder)
                    except FileExistsError:
                        if not folder.is_dir():
                            raise
                inputs.append(folder/"cell.glb")
                report["cells"][variant+"/"+key] = digest
            path = stage/(variant+".glb")
            colors = {key:PAL[spec["trim"]] for key,spec in config["shops"].items()}
            assemble(inputs,PIVOT,path,colors)
            boxes,stats = inspect(path,config["triangle_limit"])
            opened,_ = inspect(path,config["triangle_limit"],True)
            sockets = validate(boxes,opened,survey,config["views"])
            report["variants"][variant] = stats
            if variant == "full":
                full = boxes
                report["sockets"] = sockets
                report["collision"] = {k:v for k,v in boxes.items() if k.startswith(("P_wall","P_front","P_counter","P_door","P_shop"))}
                report["moving"] = {"P_door":{"pivot":PIVOT,"axis":"Z","degrees":[0,-90],
                    "open_bounds":{k:v for k,v in opened.items() if k.startswith("P_door_")}},
                    "P_originals_drawer_closed":{"translation":[0,-.45,0]},
                    "P_photo_half_L":{"pivot":survey["props"]["frame"]}}
            elif any(math.dist(a,b) > .001 for k,v in boxes.items() for a,b in zip(full[k],v)) or sockets!=report["sockets"]:
                raise ValueError("Detail variants moved shared parts or changed sockets")
        generation = uuid4().hex
        report["generation"] = generation
        report["source"] = {"version":"0.4.7","base_sha256":hashlib.sha256(BASE.read_bytes()).hexdigest(),
                            "survey_sha256":hashlib.sha256(BLUEPRINT.read_bytes()).hexdigest()}
        report["camera_route"] = [camera[2] for camera in config["views"].values()]
        report["props"] = survey["props"]
        report["trim"] = colors
        report["moving"]["P_photo_half_R"] = {"pivot":survey["props"]["frame"]}
        report["moving"]["P_till_drawer"] = {"translation":[0,-.3,0]}
        (stage/"manifest.json").write_text(json.dumps(report,indent=2))
        published = output/generation
        stage.rename(published)
        pointer = output/(generation+".tmp")
        pointer.write_text(generation)
        os.replace(pointer,output/"current")
        return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--config",type=Path,default=HERE/"shops.json")
    parser.add_argument("--out",type=Path,default=DEFAULT)
    args = parser.parse_args()
    result = build(json.loads(args.config.read_text()),args.out)
    print(args.out/result["generation"],result["variants"])



