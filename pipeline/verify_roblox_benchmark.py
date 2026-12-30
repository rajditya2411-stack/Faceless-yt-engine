"""Verify the latest paired renders and retain reproducible benchmark evidence."""
import hashlib
import shutil
import statistics
import subprocess

from PIL import Image, ImageDraw

from pipeline.roblox_benchmark import BASE, OUT, SCENES, MODES, r


def verify():
    summary = {}
    evidence = BASE/"three"/"evidence"/OUT.name
    evidence.mkdir(parents=True,exist_ok=True)
    trial = r.ROOT/"trial vids"
    trial.mkdir(exist_ok=True)
    for name in SCENES:
        spec = r.config(BASE/name)
        report = r.read(OUT/name/"report.json")
        assert report["fidelityPass"], name
        picks=sorted(set([*spec["samples"][::4],report["worstFrame"]]))
        board=Image.new("RGB",(len(picks)*216,816),"#111822")
        pen=ImageDraw.Draw(board)
        tracks=[]
        result={}
        for row,mode in enumerate(MODES):
            folder = OUT/name/mode
            video=folder/"benchmark.mp4"
            runs=report["passes"][row]
            assert len(runs)==3
            assert r.inputs(BASE/name,dict(spec,renderer=mode))==runs[-1]["inputs"]
            assert r.digest(video)==runs[-1]["movie"]
            assert all(item["frames"]==spec["frames"] for item in runs)
            metadata=r.read(folder/"qa-warnings.json")
            assert not metadata["warnings"], metadata
            # Decode the complete output. Check the exact frame count independently of MP4 metadata.
            raw=subprocess.check_output(["ffmpeg","-v","error","-xerror","-i",str(video),
                "-map","0:v","-vf","scale=216:384","-pix_fmt","rgb24","-f","rawvideo","-"])
            stride=216*384*3
            assert len(raw)==stride*spec["frames"]
            for col,f in enumerate(picks):
                frame=Image.frombytes("RGB",(216,384),raw[f*stride:(f+1)*stride])
                assert max(b-a for a,b in frame.getextrema())>80
                board.paste(frame,(216*col,408*row+24))
                pen.text((216*col+8,408*row+5),f"{mode}    frame {f}",fill="white")
            audio=subprocess.check_output(["ffmpeg","-v","error","-xerror","-i",str(video),
                                         "-map","0:a","-f","s16le","-"])
            tracks.append(hashlib.sha256(audio).hexdigest())
            dest=trial/f"roblox--{name}--{mode}--benchmark-{r.digest(video)[:12]}.mp4"
            if not dest.exists():
                shutil.copyfile(video,dest)
            assert r.digest(dest)==r.digest(video)
            result[mode]=dict(file=dest.name,sha256=r.digest(video),audio=tracks[-1],
                median={k:statistics.median(x[k] for x in runs) for k in
                    ("startup","load","render","encode","total","meanMs","p95Ms","cpuPercent")},
                peakBytes=max(x["peakRSS"] for x in runs),
                minFreeBytes=min(x["minAvailable"] for x in runs),
                backend=runs[-1]["environment"]["backend"],
                passes=[{k:x[k] for k in ("render","total","frames","swapInOut")} for x in runs])
        assert tracks[0]==tracks[1]
        summary[name]=dict(result=result,**{k:report[k] for k in
            ("speedPass","fidelityPass","meanError","maxError","worstFrame","frame20")})
        board.save(evidence/(name+".jpg"),quality=95)
        print(name,report["medians"],report["speedPass"],flush=True)
    r.write_json(evidence/"summary.json",summary)


if __name__=="__main__":
    verify()
