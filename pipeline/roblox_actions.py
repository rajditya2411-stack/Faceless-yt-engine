"""Pre-encode evidence for planned actions in a Three.js reel."""
import math

from pipeline.roblox_preflight import point, positive
from shared.render_inputs import read


def load_plan(project, spec):
    path = project/"production/action-checks.json"
    if not path.is_file():
        raise ValueError("Three.js builds require production/action-checks.json covering every cut")
    plan = read(path)
    if plan.get("limbs") not in ("rigid","articulated"):
        raise ValueError("Specify rigid or articulated limbs in action-checks.json")
    if plan["limbs"]=="articulated" and not str(plan.get("styleApproval","")).strip():
        raise ValueError("Articulated reels require a recorded user style exception")
    cuts = spec["cuts"]
    rows = plan.get("shots", [])
    if [row.get("start") for row in rows] != cuts:
        raise ValueError("Action checks must cover every cut in order")
    for row,end in zip(rows,cuts[1:]+[spec["frames"]]):
        checks = row.get("checks", [])
        hold = row.get("hold")
        if not checks and (not isinstance(hold,str) or not hold.strip()):
            raise ValueError(f"Declare a checked action or explain the static beat at f{row['start']}")
        if checks and hold:
            raise ValueError("A cut with checked action cannot declare a static beat")
        for check in checks:
            start,stop = check["frames"]
            kind = check.get("type")
            if (type(start) is not int or type(stop) is not int or
                    not row["start"] <= start < stop <= end or stop-start<2):
                raise ValueError("Action check needs at least two frames inside its cut")
            if kind not in ("contact","alignment","walk","motion"):
                raise ValueError(f"Unknown action check {kind}")
            if kind=="contact" and (check.get("hand") not in ("left","right") or not check.get("actor")
                                    or not check.get("anchor")):
                raise ValueError("Contact requires actor, hand and anchor")
            if kind=="alignment" and (not check.get("anchor") or not check.get("target")
                                      or check["anchor"]==check["target"]):
                raise ValueError("Alignment requires two distinct measured prop sockets")
            if kind in ("walk","motion") and (not positive(check.get("minMetres"))
                    or check.get("axis") not in (None,"x","y","z")
                    or not check.get("actor" if kind=="walk" else "anchor")):
                raise ValueError("Motion requires a subject, positive minMetres and an optional axis")
    return plan


def measured_points(row):
    return (row.get("evidence") or {}).get("actionPoints",{})


def actor_at(row, ident):
    actors = [a for a in row["actors"] if a["id"]==ident]
    if len(actors)!=1:
        raise ValueError(f"Missing or duplicate action actor {ident} at f{row['frame']}")
    return actors[0]


def measured_anchor(row, name):
    value = measured_points(row).get(name)
    if not point(value):
        raise ValueError(f"Missing measured anchor {name} at f{row['frame']}")
    return value


def verify(trace, plan):
    rows = trace["samples"]
    rig = plan["limbs"]
    if rig=="rigid":
        for row in rows:
            for actor in row["actors"]:
                if actor.get("limbStyle")!="rigid":
                    raise ValueError(f"Expected shared rigid performer {actor['id']} at f{row['frame']}")
                for side, hand in actor.get("arms",{}).items():
                    gap = hand.get("contactError")
                    if type(gap) not in (int,float) or not math.isfinite(gap) or not 0<=gap<=.03:
                        raise ValueError(f"Unreachable rigid grip {actor['id']}/{side} at f{row['frame']}")
    results = []
    for shot in plan["shots"]:
        for check in shot.get("checks", []):
            start,end = check["frames"]
            kind = check["type"]
            label = check.get("label") or check.get("anchor") or check.get("actor")
            if kind in ("contact","alignment"):
                gaps = []
                for row in rows[start:end]:
                    if kind=="contact":
                        a = actor_at(row,check["actor"])
                        other = a.get("arms",{}).get(check["hand"],{}).get("tip")
                        if not point(other):
                            raise ValueError(f"Missing hand evidence for {label} at f{row['frame']}")
                    else:
                        other = measured_anchor(row,check["target"])
                    gap = math.dist(other,measured_anchor(row,check["anchor"]))
                    if gap>.03:
                        raise ValueError(f"Detached contact {label} at f{row['frame']}: {gap:.3f} m")
                    gaps.append(gap)
                results.append(dict(label=label,frames=[start,end],maxGapMetres=max(gaps)))
                continue
            if kind=="walk":
                actors = [actor_at(row,check["actor"]) for row in rows[start:end]]
                positions = [a["position"] for a in actors]
            else:
                positions = [measured_anchor(row,check["anchor"]) for row in rows[start:end]]
            axis = check.get("axis")
            if axis is None:
                distance = math.dist(positions[0],positions[-1])
            else:
                i = "xyz".index(axis)
                distance = abs(positions[-1][i]-positions[0][i])
            if distance < check["minMetres"]:
                raise ValueError(f"Insufficient motion {label} at f{start}–{end-1}: {distance:.3f} m")
            result = dict(label=label,frames=[start,end],travelMetres=distance)
            if kind=="walk":
                previous = {}
                max_slip = 0
                planted = lifted = False
                for f,a in enumerate(actors,start):
                    supporting = False
                    for side in ("left","right"):
                        foot = a.get("feet",{}).get(side,{})
                        sole,floor = foot.get("sole"),foot.get("floor")
                        if (not point(sole) or type(floor) not in (int,float) or not math.isfinite(floor)
                                or type(foot.get("planted")) is not bool):
                            raise ValueError(f"Missing sole evidence {label}/{side} at f{f}")
                        if foot["planted"]:
                            planted = True
                            supporting = True
                            if abs(sole[1]-floor)>.012:
                                raise ValueError(f"Floating planted foot {label}/{side} at f{f}")
                            if side in previous:
                                slip = math.dist(sole,previous[side])
                                max_slip = max(max_slip,slip)
                                if slip>.012:
                                    raise ValueError(f"Planted foot slides {label}/{side} at f{f}: {slip:.3f} m")
                            previous[side] = sole
                        else:
                            lifted |= sole[1]-floor>.015
                            previous.pop(side,None)
                    if not supporting:
                        raise ValueError(f"Walk has no supporting foot for {label} at f{f}")
                if not (planted and lifted):
                    raise ValueError(f"Missing plant or swing phase for {label} at f{start}")
                result["maxPlantedSlipMetres"] = max_slip
            results.append(result)
    return results
