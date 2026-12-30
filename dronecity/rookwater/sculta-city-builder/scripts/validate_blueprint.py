"""Check coverage, connectivity, slopes, and story anchors in a city blueprint."""
import argparse
from collections import defaultdict
import json
import math
from pathlib import Path


def require(condition, message):
    if not condition:
        raise ValueError(message)


def contains(bounds, point):
    x0,y0,x1,y1=bounds
    return x0<=point[0]<=x1 and y0<=point[1]<=y1


def area(bounds):
    x0,y0,x1,y1=bounds
    require(x1>x0 and y1>y0,f"Invalid bounds {bounds}")
    return (x1-x0)*(y1-y0)


def overlap(a,b):
    return min(a[2],b[2])>max(a[0],b[0]) and min(a[3],b[3])>max(a[1],b[1])


def inside(outer,inner):
    return contains(outer,inner[:2]) and contains(outer,inner[2:])


def validate(plan):
    require(plan["units"]=="m","Expected metre coordinates")
    bounds,canal=plan["bounds"],plan["canal"]["bounds"]
    ds={d["id"]:d for d in plan["districts"]}
    require(len(ds)==len(plan["districts"]),"Duplicate district ID")
    for d in ds.values():
        require(inside(bounds,d["bounds"]) and not overlap(canal,d["bounds"]),f"Bad bounds for {d['id']}")
        require(not any(overlap(d["bounds"],other["bounds"]) for other in ds.values() if other is not d),
                f"Overlapping districts near {d['id']}")
    require(math.isclose(sum(area(d["bounds"]) for d in ds.values())+area(canal),area(bounds)),
            "Districts and canal must cover the city")
    for b in plan["blocks"]:
        require(inside(ds[b["district"]]["bounds"],b["envelope"]),f"Block leaves district: {b['id']}")
    graph=defaultdict(set)
    for road in plan["roads"]:
        points=[tuple(p) for p in road["points"]]
        require(len(points)>=2 and road["width"]>0,f"Invalid road {road['id']}")
        require(all(contains(bounds,p) for p in points),f"Road leaves city: {road['id']}")
        for a,b in zip(points,points[1:]):
            run=math.dist(a[:2],b[:2])
            require(run>0 and abs(a[2]-b[2])/run<=.09,f"Oversteep or zero road leg: {road['id']}")
            graph[a].add(b)
            graph[b].add(a)
    pending=[next(iter(graph))]
    visited=set()
    while pending:
        node=pending.pop()
        if node not in visited:
            visited.add(node)
            pending.extend(graph[node]-visited)
    require(visited==set(graph),"Road graph has a disconnected component")
    roads={r["id"]:r for r in plan["roads"]}
    for bridge in plan["bridges"]:
        points=roads[bridge["id"]]["points"]
        require(all([x,bridge["y"],z] in points for x,z in bridge["profile"]),f"Bridge profile missing: {bridge['id']}")
    parts=set()
    for site in plan["story_sites"]:
        x,y,z=site["anchor"]
        require(contains(ds[site["district"]]["bounds"],(x,y)),f"Anchor outside district: {site['id']}")
        require(z==ds[site["district"]]["z"],f"Anchor height differs from district: {site['id']}")
        require(contains(bounds,site["camera"]) and contains(bounds,site["entry"]),f"Off-city camera or entry: {site['id']}")
        parts.update(site["parts"])
    require(parts==set(range(1,7)),"Every part needs a story location")
    for a,b in zip(plan["tram_route"],plan["tram_route"][1:]):
        require(contains(bounds,a) and contains(bounds,b),"Tram route leaves the city")
        run=math.dist(a[:2],b[:2])
        require(run>0 and abs(a[2]-b[2])/run<=.09,"Tram grade exceeds nine percent")
    print(f"{plan['city']}: {len(ds)} districts, {len(plan['blocks'])} blocks, "
          f"{len(plan['bridges'])} bridges, {len(plan['story_sites'])} story sets, connected roads.")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("blueprint",type=Path)
    validate(json.loads(parser.parse_args().blueprint.read_text(encoding="utf-8")))
