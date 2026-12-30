"""Assemble flat Sculta cells and retain named, parent-relative moving parts."""
import hashlib
import json
import math
import struct
import sys
from io import BytesIO
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "out/selwick/phase5-assembly"))
from assemble_and_verify import apply_node_xform, pad4, parse_glb


def save(path, doc, data):
    data = pad4(bytes(data))
    doc["buffers"] = [{"byteLength": len(data)}]
    head = pad4(json.dumps(doc, separators=(",", ":")).encode(), b" ")
    path.write_bytes(struct.pack("<4sIII4s", b"glTF", 2, len(head)+len(data)+28, len(head), b"JSON")
                     + head + struct.pack("<I4s", len(data), b"BIN\0") + data)


def values(doc, data, index):
    a = doc["accessors"][index]
    view = doc["bufferViews"][a["bufferView"]]
    start = view.get("byteOffset", 0) + a.get("byteOffset", 0)
    fmt = "<" + {"VEC3":"fff", "VEC2":"ff"}[a["type"]]
    if a["componentType"] != 5126 or "byteStride" in view:
        raise ValueError("Expected packed Sculta float attributes")
    return struct.iter_unpack(fmt, data[start:start+a["count"]*struct.calcsize(fmt)])


def assemble(inputs, pivot, target, colors):
    doc = {"asset":{"version":"2.0","generator":"Selwick B22 / Sculta 0.4.7"},
           "scene":0, "scenes":[{"nodes":[]}], "nodes":[], "meshes":[], "materials":[],
           "accessors":[], "bufferViews":[]}
    data = bytearray()
    for source in inputs:
        cell, blob = parse_glb(source)
        for node in cell["nodes"]:
            node["mesh"] += len(doc["meshes"])
        for mesh in cell["meshes"]:
            for prim in mesh["primitives"]:
                prim["indices"] += len(doc["accessors"])
                prim["material"] += len(doc["materials"])
                for key in prim["attributes"]:
                    prim["attributes"][key] += len(doc["accessors"])
        for accessor in cell["accessors"]:
            accessor["bufferView"] += len(doc["bufferViews"])
        for view in cell["bufferViews"]:
            view["byteOffset"] = view.get("byteOffset", 0) + len(data)
        data.extend(blob)
        for key in ("nodes","meshes","materials","accessors","bufferViews"):
            doc[key].extend(cell[key])

    # Materials can be shared with other parts. Clone only affected mesh/material pairs.
    variants = {}
    for node in doc["nodes"]:
        shop, _, suffix = node["name"].partition("_")
        if shop not in colors or not (suffix.startswith(("return_", "valance_", "step_", "bay_"))
                                     or suffix in ("board", "cornice")):
            continue
        if suffix.startswith("bay_") and not suffix.endswith(("_bar","_transom","_frame")):
            continue
        if suffix.startswith("valance_") and int(suffix.split("_")[-1]) % 2 == 0:
            continue
        key = (node["mesh"], shop)
        if key not in variants:
            from copy import deepcopy
            mesh = deepcopy(doc["meshes"][node["mesh"]])
            for prim in mesh["primitives"]:
                mat = deepcopy(doc["materials"][prim["material"]])
                mat["name"] = shop + "_trim"
                linear = [v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in colors[shop]]
                mat["pbrMetallicRoughness"]["baseColorFactor"] = [*linear,1]
                prim["material"] = len(doc["materials"])
                doc["materials"].append(mat)
            variants[key] = len(doc["meshes"])
            doc["meshes"].append(mesh)
        node["mesh"] = variants[key]
    used = sorted({n["mesh"] for n in doc["nodes"]})
    remap = {old:i for i,old in enumerate(used)}
    doc["meshes"] = [doc["meshes"][i] for i in used]
    for node in doc["nodes"]:
        node["mesh"] = remap[node["mesh"]]

    # Preserve Sculta's shared meshes. Offset child translations into hinge space.
    x, y, z = pivot
    origin = [x, z, -y]
    hinge = {"name":"P_door", "translation":origin, "children":[]}
    roots = doc["scenes"][0]["nodes"]
    for index, node in enumerate(doc["nodes"]):
        if node["name"].startswith("P_door_"):
            node["translation"] = [v-o for v,o in zip(node.get("translation", [0]*3), origin)]
            hinge["children"].append(index)
        else:
            roots.append(index)
    roots.append(len(doc["nodes"]))
    doc["nodes"].append(hinge)

    # Use an embedded, tileable fine-grain print-stock finish on the shop sign.
    image = Image.new("RGB", (32,32))
    image.putdata([(244 + (i*31 + i//32*13)%12,)*3 for i in range(1024)])
    stream = BytesIO()
    image.save(stream, "PNG")
    doc["images"] = [{"bufferView":len(doc["bufferViews"]), "mimeType":"image/png"}]
    doc["bufferViews"].append({"buffer":0,"byteOffset":len(data),"byteLength":stream.tell()})
    data.extend(stream.getvalue())
    doc["textures"] = [{"source":0}]
    board = next(n for n in doc["nodes"] if n["name"] == "P_board")
    prim = doc["meshes"][board["mesh"]]["primitives"][0]
    material = dict(doc["materials"][prim["material"]])
    material["pbrMetallicRoughness"] = dict(material["pbrMetallicRoughness"], baseColorTexture={"index":0})
    prim["material"] = len(doc["materials"])
    doc["materials"].append(material)
    save(target, doc, data)
    loaded, binary = parse_glb(target)
    if loaded != doc or binary != pad4(bytes(data)):
        raise ValueError("GLB serialization drift")


def inspect(path, limit, opened=False, actor=False):
    doc, data = parse_glb(path)
    names, bounds, seen = set(), {}, set()
    triangles = 0
    for node in doc["nodes"]:
        name = node["name"]
        if name in names:
            raise ValueError(f"Duplicate ID {name} at {node.get('translation', 'world origin')}")
        names.add(name)
    if not actor:
        hinge = next(n for n in doc["nodes"] if n["name"] == "P_door")
        children = set(hinge["children"])
        if children != {i for i,n in enumerate(doc["nodes"]) if n["name"].startswith("P_door_")}:
            raise ValueError("P_door hierarchy mismatch")
        if sorted(doc["scenes"][0]["nodes"] + list(children)) != list(range(len(doc["nodes"]))):
            raise ValueError("Missing or multiply parented node")
    for i, node in enumerate(doc["nodes"]):
        if "mesh" not in node:
            continue
        name = node["name"]
        xyz = []
        for prim in doc["meshes"][node["mesh"]]["primitives"]:
            attrs = prim["attributes"]
            count = doc["accessors"][prim["indices"]]["count"]//3
            if count > limit:
                raise ValueError(f"Oversize mesh {name} at {doc['accessors'][attrs['POSITION']]['min']}")
            triangles += count
            points = list(values(doc,data,attrs["POSITION"]))
            normals = list(values(doc,data,attrs["NORMAL"]))
            if len(normals) != len(points) or any(not math.isclose(math.hypot(*v),1,abs_tol=.001) for v in normals):
                raise ValueError(f"Invalid normals on {name}")
            if not actor:
                pbr = doc["materials"][prim["material"]]["pbrMetallicRoughness"]
                if not all(0 <= v <= 1 for v in [*pbr["baseColorFactor"],pbr["roughnessFactor"],pbr["metallicFactor"]]):
                    raise ValueError(f"Invalid material on {name}")
                if name == "P_board":
                    uv = list(values(doc,data,attrs["TEXCOORD_0"]))
                    if len(uv)!=len(points) or len(set(uv)) < 3 or any(not math.isfinite(t) for pair in uv for t in pair):
                        raise ValueError("P_board UV mismatch")
                    texture = doc["textures"][pbr["baseColorTexture"]["index"]]
                    view = doc["bufferViews"][doc["images"][texture["source"]]["bufferView"]]
                    start = view["byteOffset"]
                    Image.open(BytesIO(data[start:start+view["byteLength"]])).verify()
            for point in points:
                x,y,z = apply_node_xform(point,node)
                if not actor and i in children:
                    if opened:
                        x,y = y,-x
                    x,y,z = apply_node_xform((x,z,-y),hinge)
                xyz.append((x,y,z))
        bounds[name] = [[round(f(axis),5) for axis in zip(*xyz)] for f in (min,max)]
        seen.add(node["mesh"])
    return bounds, {"parts":len(bounds), "meshes":len(seen), "triangles":triangles,
                    "bytes":path.stat().st_size, "sha256":hashlib.sha256(path.read_bytes()).hexdigest()}
