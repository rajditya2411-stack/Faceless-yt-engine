"""Render the original Sculta block avatar against pure white."""

import argparse
from pathlib import Path
import json
import math
import shutil
import struct
import subprocess

import numpy as np
from PIL import Image


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
FPS = 24
DURATION = 12
WIDTH, HEIGHT = 1280, 720
PIVOTS = {
    "torso": (0, 1.07, 0), "head": (0, 1.65, 0),
    "left_arm": (-.438, 1.53, 0), "right_arm": (.438, 1.53, 0),
    "left_leg": (-.153, .93, 0), "right_leg": (.153, .93, 0),
}


def rotation(axis, angle):
    c, s = math.cos(angle), math.sin(angle)
    return np.array({
        "x": [[1, 0, 0], [0, c, -s], [0, s, c]],
        "y": [[c, 0, s], [0, 1, 0], [-s, 0, c]],
        "z": [[c, -s, 0], [s, c, 0], [0, 0, 1]],
    }[axis])


def ease(value):
    value = max(0., min(1., value))
    return value**2*(3-2*value)


def unit(vector):
    return vector / np.linalg.norm(vector, axis=-1, keepdims=True)


def load_mesh(path=HERE / "avatar.glb"):
    data = Path(path).read_bytes()
    magic, version, length, n, _ = struct.unpack_from("<4sIIII", data)
    if (magic, version, length) != (b"glTF", 2, len(data)):
        raise ValueError("Invalid avatar GLB.")
    doc = json.loads(data[20:20+n])

    def accessor(index):
        record = doc["accessors"][index]
        view = doc["bufferViews"][record["bufferView"]]
        dtype = {5123: "<u2", 5125: "<u4", 5126: "<f4"}[record["componentType"]]
        offset = 28+n+view.get("byteOffset", 0)+record.get("byteOffset", 0)
        columns = 3 if record["type"] == "VEC3" else 1
        return np.frombuffer(data, dtype, record["count"]*columns, offset)

    geometry = {}
    for node in doc["nodes"]:
        prefix = next(key for key in PIVOTS if node["name"].startswith(key+"_"))
        for mesh in doc["meshes"][node["mesh"]]["primitives"]:
            positions = accessor(mesh["attributes"]["POSITION"]).reshape(-1, 3)
            positions = positions * node.get("scale", [1,1,1])
            if "rotation" in node:
                q = np.array(node["rotation"])
                term = 2*np.cross(q[:3],positions)
                positions = positions+term*q[3]+np.cross(q[:3],term)
            positions += node.get("translation", [0,0,0])
            triangles = positions[accessor(mesh["indices"])].reshape(-1,3,3)
            base = np.array(doc["materials"][mesh["material"]]["pbrMetallicRoughness"]["baseColorFactor"][:3])
            color = np.where(base <= .0031308, base*12.92, 1.055*base**(1/2.4)-.055)
            geometry.setdefault(prefix, []).append((triangles,color))
    return geometry


def character_at(mesh, time, pivots=PIVOTS):
    # Cuts between actions give both gait demonstrations the full width.
    yaw, shift, lean, jump = 0., 0., 0., 0.
    bend = {key: ("x", 0.) for key in pivots}
    if time < 2.0:
        bend["head"] = ("z", .028*math.sin(time*2.7))
    elif time < 4.65:
        local = time-2.
        reach = ease(local/.46)*(1-ease((local-2.19)/.43))
        bend["right_arm"] = ("z", reach*(2.19+.27*math.sin(local*13)))
        bend["head"] = ("z", -.10*reach)
        bend["left_arm"] = ("z", -.095*reach)
    else:
        running = time >= 8.25
        phase_start, phase_end = (8.25, 12.) if running else (4.65, 8.25)
        local = time-phase_start
        pace = 2.25 if running else 1.39
        stride = (1.02 if running else .54)*math.sin(2*math.pi*pace*local)
        bend["left_leg"], bend["right_leg"] = ("x", stride), ("x", -stride)
        arm = -.82*stride if running else -.65*stride
        bend["left_arm"], bend["right_arm"] = ("x", arm), ("x", -arm)
        bend["head"] = ("x", .17 if running else -.055)
        yaw = -.91 if running else -.76
        shift = (1.24 if running else 1.03)*(2*local/(phase_end-phase_start)-1)
        lean = -.24 if running else .055
        jump = (.103 if running else .015)*max(0., math.cos(4*math.pi*pace*local))**2
    oriented = rotation("y", yaw) @ rotation("x", lean)
    local_mesh, material = [], []
    for group, parts in mesh.items():
        pivot = np.array(pivots[group])
        joint = rotation(*bend[group])
        for triangles, color in parts:
            local_mesh.append(((triangles-pivot) @ joint.T+pivot) @ oriented.T)
            material.append(np.broadcast_to(color, (len(triangles),3)))
    triangles = np.concatenate(local_mesh)
    triangles[:,:,1] += jump-triangles[:,:,1].min()
    triangles[:,:,0] += shift
    return triangles, np.concatenate(material)


def frame(mesh, time, pivots=PIVOTS):
    triangles, material = character_at(mesh,time,pivots)
    view = unit(np.array([3.1,1.12,-6.7]))
    right = unit(np.cross(view,[0,1,0]))
    up = np.cross(right,view)
    normal = unit(np.cross(triangles[:,1]-triangles[:,0],triangles[:,2]-triangles[:,0]))
    light = unit(np.array([-1.5,3.8,-4.3]))
    shade = .71+.29*np.maximum(0,normal @ light)
    colors = np.rint(255*np.clip(material*shade[:,None],0,1)).astype(int)
    screen = np.stack([WIDTH/2+(triangles @ right)*235, HEIGHT*.80-(triangles @ up)*235],axis=-1)
    depths = triangles @ view
    canvas = np.full((HEIGHT,WIDTH,3),255,np.uint8)
    buffer = np.full((HEIGHT,WIDTH),-np.inf,np.float32)
    for i in np.flatnonzero(normal @ view > 0):
        start, second, third = screen[i]
        x0,y0 = np.maximum(0,np.floor(screen[i].min(axis=0))).astype(int)
        x1,y1 = np.minimum((WIDTH,HEIGHT),np.ceil(screen[i].max(axis=0))).astype(int)
        if x0>=x1 or y0>=y1:
            continue
        a,b = second-start,third-start
        determinant = a[0]*b[1]-a[1]*b[0]
        if abs(determinant)<1e-8:
            continue
        dx = np.arange(x0,x1)[None,:]+.5-start[0]
        dy = np.arange(y0,y1)[:,None]+.5-start[1]
        u = (dx*b[1]-dy*b[0])/determinant
        v = (dy*a[0]-dx*a[1])/determinant
        z = depths[i,0]+u*(depths[i,1]-depths[i,0])+v*(depths[i,2]-depths[i,0])
        target = buffer[y0:y1,x0:x1]
        select = (u>=-1e-7)&(v>=-1e-7)&(u+v<=1.0000001)&(z>target)
        target[select] = z[select]
        canvas[y0:y1,x0:x1][select] = colors[i]
    return Image.fromarray(canvas)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--character", help="Character ID from the Roblox Characters catalog.")
    args = parser.parse_args()
    if args.character:
        library = HERE.parent / "roblox-characters"
        catalog = json.loads((library/"catalog.json").read_text(encoding="utf-8"))
        avatar = next((entry for entry in catalog["characters"] if entry["id"] == args.character.lower()),None)
        if avatar is None:
            parser.error(f"Unknown character ID: {args.character}")
        geometry = load_mesh(library/ avatar["model"])
        pivots = avatar["pivots"]
        subject = avatar["id"]
    else:
        geometry, pivots, subject = load_mesh(), PIVOTS, "block-avatar"
    destination = ROOT / "trial vids" / f"{subject}--forward-lean.mp4"
    ffmpeg = shutil.which("ffmpeg")
    command = [ffmpeg,"-y","-v","error","-f","rawvideo","-pix_fmt","rgb24",
               "-s",f"{WIDTH}x{HEIGHT}","-r",str(FPS),"-i","pipe:0","-an",
               "-c:v","libx264","-crf","17","-preset","fast","-pix_fmt","yuv420p",
               "-movflags","+faststart",str(destination)]
    with subprocess.Popen(command,stdin=subprocess.PIPE) as process:
        for i in range(FPS*DURATION):
            process.stdin.write(frame(geometry,i/FPS,pivots).tobytes())
        process.stdin.close()
        if process.wait():
            raise RuntimeError("FFmpeg failed.")
    if not args.character:
        frame(geometry,2.9).save(HERE/"avatar-wave.png")


if __name__ == "__main__":
    main()
