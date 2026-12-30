"""Shared story components. Delivery names and episode numbers never establish identity."""

SPLIT = "family-v2"


def clean(value):
    return value.strip().casefold() if isinstance(value, str) else ""


def fixture(info):
    project = clean(info.get("project"))
    return (info.get("fixture") or project == "library-showcase"
            or project.endswith("-fixture") or project.startswith("fixture-"))


def components(rows):
    parents, members = {}, []

    def root(key):
        while key in parents:
            key = parents[key]
        return key

    for row in rows:
        p = row["payload"]
        project, story, family = map(clean, (p.get("project"), p.get("story_sha256"), p.get("story_family_id")))
        media = row.get("media")
        if (fixture(p) or not project or not story or p.get("draft") or p.get("render_profile") == "draft"
                or (p.get("sha256") and p["sha256"] != media)
                or ("story_family_id" in p and not family)):
            continue
        keys = ["script:" + story]
        if family:
            keys.append("family:" + family)
        if media:
            keys.append("video:" + media)
        if project not in {"final", "candidate", "output", "untitled"} and not project.isdecimal():
            keys.append(f"project:{p['engine']}:{project}")
        roots = {root(key) for key in keys}
        anchor = min(roots)
        for key in roots - {anchor}:
            parents[key] = anchor
        members.append((anchor, family, row))
    claims = {}
    for key, family, _ in members:
        if family:
            claims.setdefault(root(key), set()).add(family)
    for key, _, row in members:
        group = root(key)
        if len(claims.get(group, ())) <= 1:
            yield group, row

