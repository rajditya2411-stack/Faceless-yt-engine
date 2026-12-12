"""A local classifier for reviewer-confirmed checks, with a rules-only fallback."""

import math
import re
from collections import Counter, defaultdict

from .feedback import identity, latest
from .history import DB, entries, save
from .schema import VERSION

MODEL = "sie-logistic-v1"
TOP = 3
MIN_CODE_STORIES = 3


def group_reviews(events):
    """Group revisions and copies by shared delivery ID, project, or script hash."""
    eligible = [row for row in latest(events) if not row["payload"]["draft"]
                and row["payload"]["version"] == VERSION]
    groups = {}

    def root(key):
        while groups.get(key, key) != key:
            key = groups[key]
        return key

    def keys(payload):
        delivery = payload["delivery"]
        number = re.match(r"^(\d+)[_-]", delivery)
        destination = f"number:{int(number[1])}" if number else f"filename:{delivery}"
        return destination, f"project:{payload['project']}", f"script:{payload['story_sha256']}"

    for event in eligible:
        connected = {root(key) for key in keys(event["payload"])}
        anchor = min(connected)
        groups.update((key, anchor) for key in connected)
    return [(root(keys(event["payload"])[0]), event) for event in eligible]


def datasets(events):
    stories = defaultdict(dict)
    for group, event in group_reviews(events):
        info = event["payload"]
        story = stories[group]
        scope = f"{info['engine']}/{info['format']}"
        for finding in event["payload"]["findings"]:
            key = scope, finding["code"]
            story.setdefault(key, {**finding, "scope": scope, "event": event["id"],
                                   "label": int(finding["verdict"] == "confirmed")})
    training, holdout = {}, {}
    for story, values in sorted(stories.items()):
        if values:
            partition = holdout if int(identity(story)[:8], 16) % 4 == 0 else training
            partition[story] = list(values.values())
    return training, holdout


def support(stories):
    return dict(Counter(f"{row['scope']}:{row['code']}" for rows in stories.values() for row in rows))


def features(row, counts):
    scope, code = row["scope"], row["code"]
    return {"intercept": 1, f"scope:{scope}": 1, f"code:{code}": 1,
            f"area:{row['area']}": 1, f"scope-code:{scope}:{code}": 1,
            "has_timestamp": int(row.get("at") is not None),
            "support": min(1, counts.get(f"{scope}:{code}", 0) / 10)}


def predict(weights, values):
    logit = sum(weights.get(key, 0) * value for key, value in values.items())
    return 1 / (1 + math.exp(-max(-35, min(35, logit))))


def fit(training, counts):
    weights = defaultdict(float)
    samples = [(features(row, counts), row["label"], 1 / len(rows))
               for rows in training.values() for row in rows if row["level"] != "defect"]
    for _ in range(240):
        gradient = defaultdict(float)
        for values, label, weight in samples:
            error = (predict(weights, values) - label) * weight
            for key, value in values.items():
                gradient[key] += error * value
        for key, value in gradient.items():
            weights[key] -= .6 * (value / len(training) + .015 * weights[key])
    return {key: round(value, 8) for key, value in weights.items()}


def rank(rows, counts, weights=None, scopes=None):
    def priority(row):
        key = f"{row['scope']}:{row['code']}"
        count = counts.get(key, 0)
        # Put defects first. Sparse scopes keep the previous rules order.
        score = count / (count + 3)
        if weights is not None and count >= MIN_CODE_STORIES and (scopes is None or row["scope"] in scopes):
            score = predict(weights, features(row, counts))
        return row["level"] != "defect", -score, row["code"], repr(row.get("at"))
    return sorted(rows, key=priority)


def evaluate(stories, counts, weights=None, scopes=None):
    shown = confirmed = total = 0
    for rows in stories.values():
        by_scope = defaultdict(list)
        for row in rows:
            if row["level"] != "defect":
                by_scope[row["scope"]].append(row)
        for scope_rows in by_scope.values():
            selected = rank(scope_rows, counts, weights, scopes)[:TOP]
            shown += len(selected)
            confirmed += sum(row["label"] for row in selected)
            total += sum(row["label"] for row in scope_rows)
    return {"precision": confirmed / shown if shown else 0, "recall": confirmed / total if total else 0,
            "confirmed_in_top_3": confirmed, "checks_shown": shown, "confirmed_checks": total}


def train(events, db=DB):
    training, holdout = datasets(events)
    report = {"version": MODEL, "training_stories": len(training), "holdout_stories": len(holdout)}
    report["checks"] = sum(len(rows) for rows in (*training.values(), *holdout.values()))
    both_classes = all({row["label"] for rows in part.values() for row in rows
                        if row["level"] != "defect"} == {0, 1} for part in (training, holdout))
    if len(training) < 6 or len(holdout) < 3 or not both_classes:
        return {**report, "status": "collecting_evidence",
                "reason": "Need six training stories, three held-out stories, and both advisory verdicts in each split."}
    counts = support(training)
    weights = fit(training, counts)
    report["scopes"] = {}
    approved_scopes = []
    for scope in sorted({row["scope"] for rows in holdout.values() for row in rows}):
        training_scope = {story for story, rows in training.items() if any(row["scope"] == scope for row in rows)}
        subset = {story: [row for row in rows if row["scope"] == scope] for story, rows in holdout.items()}
        subset = {story: rows for story, rows in subset.items() if rows}
        old, new = evaluate(subset, counts), evaluate(subset, counts, weights)
        eligible = (len(training_scope) >= 3 and len(subset) >= 2
                    and {row["label"] for rows in subset.values() for row in rows
                         if row["level"] != "defect"} == {0, 1})
        report["scopes"][scope] = {"rules": old, "model": new, "eligible": eligible}
        if eligible:
            approved_scopes.append(scope)
    # Restrict model use to validated scopes and measure the actual deployed configuration.
    baseline = evaluate(holdout, counts)
    model = evaluate(holdout, counts, weights, approved_scopes)
    report.update(rules=baseline, model=model)
    passed = (model["confirmed_in_top_3"] > baseline["confirmed_in_top_3"]
              and model["precision"] >= baseline["precision"] and model["recall"] >= baseline["recall"]
              and all(report["scopes"][scope]["model"]["confirmed_in_top_3"] >=
                      report["scopes"][scope]["rules"]["confirmed_in_top_3"] for scope in approved_scopes))
    model_id = identity([MODEL, training, holdout])
    report.update(status="eligible" if passed else "rules_retained", model_id=model_id,
                  approved_scopes=approved_scopes, weights=weights, support=counts)
    save("sie_model", report, event_id=f"sie-model:{model_id}", db=db)
    return report


def active(events):
    state = next((row["payload"] for row in events if row["kind"] == "sie_model_state"), {})
    identifier = state.get("active")
    return next((row["payload"] for row in events if row["kind"] == "sie_model"
                 and row["payload"]["model_id"] == identifier and row["payload"]["version"] == MODEL
                 and row["payload"]["status"] == "eligible"), None)


def control(operation, identifier=None, db=DB):
    events = entries(db, read_only=True)
    if operation == "status":
        model = active(events)
        training, holdout = datasets(events)
        return {"mode": "model" if model else "rules", "active": model and model["model_id"],
                "eligible_scopes": model["approved_scopes"] if model else [],
                "feedback_candidates": len(latest(events)),
                "training_stories": len(training), "holdout_stories": len(holdout)}
    if operation == "train":
        return train(events, db)
    if operation == "activate":
        report = next((row["payload"] for row in events if row["kind"] == "sie_model"
                       and row["payload"]["model_id"] == identifier), {})
        if report.get("version") != MODEL or report.get("status") != "eligible":
            raise ValueError("Choose a model that beat the rules on held-out stories")
        if identity([MODEL, *datasets(events)]) != identifier:
            raise ValueError("Reviewed evidence changed. Revalidate the model before activation.")
    previous = active(events)
    if operation == "rollback":
        previous_id = previous["model_id"] if previous else None
        state = next((row["payload"] for row in events if row["kind"] == "sie_model_state"), {})
        identifier = state.get("previous") if previous_id else None
        previous = None
    if not previous or previous["model_id"] != identifier:
        save("sie_model_state", {"active": identifier, "previous": previous and previous["model_id"]}, db=db)
    return control("status", db=db)
