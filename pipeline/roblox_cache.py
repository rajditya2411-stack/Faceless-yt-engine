"""Derived Three.js resources and verified JPEG shot reuse under the project render directory."""
import hashlib
import json
import re
from collections import deque
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from shared.render_inputs import read, write_json


def fingerprint(values):
    return hashlib.sha256(json.dumps(values, sort_keys=True).encode()).hexdigest()


def install(page, project, files, profile):
    base = project/"renders"/"three-cache"
    # Authored scene code is represented by the actual camera, geometry, lights and
    # pose of each frame. Overlay projects bypass shot reuse altogether.
    version = {k:v for k,v in files.items() if not k.endswith(("/scene.js","/script.json",".wav",".mp3"))}
    # Geometry and textures are content-addressed in the browser. Keep unrelated
    # model changes out of both the conversion namespace and the shot namespace.
    version = {k:v for k,v in version.items() if not k.endswith(".glb")}
    assets = base/"assets"/fingerprint(version)

    def path(key):
        if not re.fullmatch("[0-9a-f]{64}",key):
            raise ValueError("Invalid resource key")
        return assets/(key+".json")

    def load(key):
        resource=path(key)
        try:
            data = read(resource)
            if fingerprint(data["value"]) == data["digest"]:
                return data["value"]
        except (OSError, ValueError, TypeError, KeyError):
            pass
        return None

    def save(key, value):
        assets.mkdir(parents=True,exist_ok=True)
        write_json(path(key),dict(value=value,digest=fingerprint(value)))

    page.expose_function("readPrepared", load)
    page.expose_function("savePrepared", save)
    if hasattr(page, "add_init_script"):
        # Absolute paths never enter the browser. Invalidate authored curves on
        # source/config edits independently of the geometry and shot packs.
        source = fingerprint({k:v for k,v in files.items() if k.endswith((".js",".json"))})
        page.add_init_script(f"window.curveSource='{source}'")
    return base/"shots"/fingerprint([version,profile,page.context.browser.version])


def store_frame(stream, dest, raw, journal, stamp, ready=None):
    stream.write(raw)
    dest.write_bytes(raw)
    if ready is not None:
        ready.set()
    if journal:
        journal.write(f"{dest.name} {stamp}\n")
        journal.flush()


def checkpoints(path):
    if not path.is_file():
        return {}
    entries = {}
    for line in path.read_text(encoding="ascii",errors="ignore").splitlines():
        if re.fullmatch(r"[0-9]{6,}\.jpg [a-f0-9]{64}",line):
            name,stamp = line.split()
            entries[name] = stamp
    return entries


def capture_shots(page, spec, frames, root, capture, rebuild=False, on_frame=None):
    """Commit one packed sequence of original JPEGs per shot, plus a checked index."""
    hits=0
    frames.mkdir(parents=True,exist_ok=True)
    with ThreadPoolExecutor(max_workers=1) as writer:
        for start,end in zip(spec["cuts"],spec["cuts"][1:]+[spec["frames"]]):
            key=page.evaluate("([a,b])=>window.planShot(a,b)",[start,end])
            if not re.fullmatch("[0-9a-f]{64}",key):
                raise ValueError("Invalid shot key")
            folder=root/key
            folder.mkdir(parents=True,exist_ok=True)
            manifest=folder/"frames.json"
            pack=folder/"frames.bin"
            try:
                hashes=read(manifest) if not rebuild and pack.exists() else {}
                if not isinstance(hashes,dict):
                    hashes={}
            except (OSError,ValueError):
                hashes={}
            verified=getattr(page,"verified_frames",{})
            # Journal only incomplete shots. The directory fingerprint and shot key
            # together prevent cross-project and cross-edit reuse.
            log=frames/(key+".resume")
            partial=frames/(key+".part")
            saved=checkpoints(log) if not rebuild else {}
            grouped=hasattr(page,"start_groups") and not hashes and not saved
            if grouped:
                page.start_groups([f for f in range(start,end) if f not in verified])
            batch={}
            pending=deque()
            with partial.open("wb") as output, log.open("a" if saved else "w",encoding="ascii") as journal:
                old=pack.open("rb") if hashes else None
                try:
                    for f in range(start,end):
                        name=f"{f:06}.jpg"
                        entry=hashes.get(name)
                        raw=None
                        if old and isinstance(entry,list) and len(entry)==3:
                            offset,size,stamp=entry
                            if all(type(n)==int and n>=0 for n in (offset,size)) and size<=16*1024*1024:
                                old.seek(offset)
                                data=old.read(size)
                                if data and hashlib.sha256(data).hexdigest()==stamp:
                                    hits+=1
                                    raw=data
                        if raw is None and name in saved:
                            dest=frames/name
                            if dest.is_file() and dest.stat().st_size<=16*1024*1024:
                                data=dest.read_bytes()
                                if data and hashlib.sha256(data).hexdigest()==saved[name]:
                                    hits+=1
                                    raw=data
                        if raw is None:
                            raw=verified.get(f) or batch.pop(f,None)
                            if raw is None:
                                if grouped:
                                    batch.update(page.take_group())
                                    raw=batch.pop(f)
                                else:
                                    raw=capture(page,f)
                        if f==start:
                            position=0
                        hashes[name]=[position,len(raw),hashlib.sha256(raw).hexdigest()]
                        position+=len(raw)
                        pending.append(writer.submit(store_frame,output,frames/name,raw,journal,hashes[name][2],
                                                     on_frame[f] if on_frame else None))
                        if len(pending)>=12:
                            pending.popleft().result()
                finally:
                    if old:
                        old.close()
                    for future in pending:
                        future.result()
            partial.replace(pack)
            write_json(manifest,hashes)
            log.unlink()
    page.evaluate("window.planShot(0,0)")
    return hits
