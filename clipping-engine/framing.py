"""Sample YuNet tracks using SupoClip's detector settings and bundled model."""
from pathlib import Path

MODEL = (Path(__file__).resolve().parents[1] / "supoclip/backend/src/media/models"
         / "face_detection_yunet_2023mar.onnx")


def centers(boxes, aspect):
    if len(boxes) not in (1, 2):
        return []
    span = (1080 / 960 if len(boxes) == 2 else 1080 / 1920) / aspect
    if span >= 1 or any(width * 1.25 > span for _, width in boxes):
        return []
    positions = sorted(x for x, _ in boxes)
    if len(positions) == 2 and positions[1] - positions[0] < span * .65:
        return []
    return positions


def track(source):
    import cv2
    video = cv2.VideoCapture(str(source))
    width = video.get(cv2.CAP_PROP_FRAME_WIDTH)
    height = video.get(cv2.CAP_PROP_FRAME_HEIGHT)
    samples = []
    bottoms = []
    try:
        if not width or not height:
            raise ValueError("Cannot decode the selected range for framing.")
        aspect = width / height
        size = (min(960, int(width)), round(min(960, width) / aspect))
        detector = cv2.FaceDetectorYN.create(str(MODEL), "", size, 0.7, 0.3, 5000)
        frame = 0
        while video.grab():
            if frame % 10 == 0:
                ok, image = video.retrieve()
                if not ok:
                    raise ValueError("Missing sampled video frame.")
                boxes = []
                bottom = 0
                if aspect > .57:
                    _, faces = detector.detect(cv2.resize(image, size))
                    if faces is not None:
                        for x, y, w, h, *_ in faces:
                            if h > size[1] * .09:
                                bottom = max(bottom, float((y + h) / size[1]))
                                boxes.append((float((x + w / 2) / size[0]), float(w / size[0])))
                samples.append(centers(boxes, aspect))
                bottoms.append(round(bottom, 4))
            frame += 1
    finally:
        video.release()
    if not samples:
        raise ValueError("No framing samples.")
    points = []
    for index, current in enumerate(samples):
        neighbors = samples[max(0, index - 1):index + 2]
        matching = [row for row in neighbors if len(row) == len(current)]
        stable = []
        if len(matching) >= 2:
            stable = [round(sum(axis) / len(axis), 5) for axis in zip(*matching)]
        points.append(dict(frame=index * 10, centers=stable, faceBottom=bottoms[index]))
    return aspect, points


def caption_pages(transcript, start, end):
    pages = []
    for item in transcript["items"]:
        if item["startMs"] >= end or item["endMs"] <= start:
            continue
        cue = dict(text=item["text"], startMs=max(0, item["startMs"] - start),
                   endMs=min(end, item["endMs"]) - start)
        if (not pages or transcript["timing"] == "phrase" or len(pages[-1]) >= 5
                or cue["startMs"] - pages[-1][-1]["endMs"] >= 400
                or pages[-1][-1]["text"].endswith((".", "!", "?"))
                or len(" ".join(word["text"] for word in pages[-1] + [cue])) > 30):
            pages.append([])
        pages[-1].append(cue)
    if not pages:
        raise ValueError("No captions in selected range.")
    return pages
