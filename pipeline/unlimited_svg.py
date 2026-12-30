"""Generate project assets with Baidu Unlimited-SVG before rendering."""
import argparse
import base64
import json
import os
import re
import subprocess
import tempfile
from io import BytesIO
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET

from PIL import Image, ImageOps

from pipeline.retention import ENGINES, ROOT

MODEL = "baidu/Unlimited-SVG"
SVG_NS = "http://www.w3.org/2000/svg"
XLINK_NS = "http://www.w3.org/1999/xlink"
ELEMENTS = frozenset("""
svg g defs symbol use path rect circle ellipse line polyline polygon
linearGradient radialGradient stop pattern clipPath mask marker
text tspan title desc
""".split())
LIMIT = 12_000_000


def project_folder(engine, slug):
    base = ROOT / ("character-engine/roblox" if engine == "roblox" else engine + "-engine")
    folder = (base / slug).resolve()
    if folder.parent != base.resolve() or folder.name != slug or not folder.is_dir():
        raise ValueError("Choose an existing project directly inside the selected engine.")
    return folder


def safe_svg(raw):
    """Accept self-contained vector markup and reject unsupported output."""
    if not isinstance(raw, str):
        raise ValueError("Unlimited-SVG returned no text.")
    if len(raw) > LIMIT or re.search(r"<!\s*(?:DOCTYPE|ENTITY)", raw, re.I):
        raise ValueError("SVG response is oversized or contains XML declarations for entities.")
    match = re.search(r"<svg(?=\s|>).*?</svg\s*>", raw, re.S)
    if not match:
        raise ValueError("Unlimited-SVG returned no complete SVG. Check the token limit.")
    root = ET.fromstring(match[0])
    for element in root.iter():
        if element.tag.removeprefix("{"+SVG_NS+"}") not in ELEMENTS:
            raise ValueError(f"Unsupported SVG element: {element.tag}")
        for key, value in element.attrib.items():
            name = key.removeprefix("{"+XLINK_NS+"}")
            if name.casefold().startswith("on") or name in {"style", "base"} or "{" in name:
                raise ValueError(f"Unsupported SVG attribute: {key}")
            if name == "href" and not re.fullmatch(r"#[\w.:-]+", value):
                raise ValueError("SVG references must point to local fragment IDs.")
            if "url(" in value.casefold() and not re.fullmatch(r"url\(\s*#[\w.:-]+\s*\)", value, re.I):
                raise ValueError("SVG paint URLs must point to local fragment IDs.")
        if not element.tag.startswith("{"):
            element.tag = "{"+SVG_NS+"}"+element.tag
    ET.register_namespace("", SVG_NS)
    ET.register_namespace("xlink", XLINK_NS)
    return ET.tostring(root, encoding="utf-8", xml_declaration=True)


def infer_server(image, base_url, max_tokens, timeout):
    parsed = urlsplit(base_url)
    if (parsed.scheme, parsed.hostname) not in {
        ("http", "localhost"), ("http", "127.0.0.1"), ("http", "::1"),
    } or parsed.username or parsed.password or parsed.query or parsed.fragment:
        raise ValueError("Use the local vLLM base URL, for example http://127.0.0.1:8000/v1.")
    with Image.open(image) as source:
        rgba = ImageOps.exif_transpose(source).convert("RGBA")
        white = Image.new("RGB", rgba.size, "white")
        white.paste(rgba, mask=rgba.getchannel("A"))
        buffer = BytesIO()
        ImageOps.pad(white, (2048, 2048), color=(127,127,127),
                     method=Image.Resampling.BICUBIC).save(buffer, "PNG")
    url = "data:image/png;base64," + base64.b64encode(buffer.getvalue()).decode("ascii")
    body = dict(model=MODEL, max_tokens=max_tokens, temperature=0, repetition_penalty=1,
                messages=[{"role": "user", "content": [
                    {"type": "image_url", "image_url": {"url": url}},
                    {"type": "text", "text": " SVG:"},
                ]}])
    request = Request(base_url.rstrip("/")+"/chat/completions", json.dumps(body).encode(),
                      headers={"Content-Type": "application/json"})
    with urlopen(request, timeout=timeout) as response:
        output = response.read(LIMIT+1)
    if len(output) > LIMIT:
        raise ValueError("Unlimited-SVG response exceeds the size limit.")
    data = json.loads(output)
    return data["choices"][0]["message"]["content"]


def infer_upstream(image, runner, python, timeout):
    # The official script writes output.svg in its working directory.
    with tempfile.TemporaryDirectory(prefix="faceless-svg-") as folder:
        subprocess.run([python, str(runner), str(image)], cwd=folder, check=True, timeout=timeout)
        output = Path(folder)/"output.svg"
        if not output.is_file() or output.stat().st_size > LIMIT:
            raise ValueError("Upstream inference did not write a usable output.svg.")
        return output.read_text(encoding="utf-8")


def publish(destination, data, replace):
    destination.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=destination.parent, delete=False) as file:
        path = Path(file.name)
        file.write(data)
    try:
        if replace:
            os.replace(path, destination)
        else:
            os.link(path, destination)
    finally:
        path.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("engine", choices=(*ENGINES, "roblox"))
    parser.add_argument("project")
    parser.add_argument("image", nargs="?", type=Path, help="Source raster for inference")
    parser.add_argument("--name", required=True, help="Lowercase asset name without extension")
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--server", help="Local Unlimited-SVG vLLM base URL ending in /v1")
    mode.add_argument("--infer-hf", type=Path,
                      help="Path to the official repo's infer_hf.py")
    mode.add_argument("--import-svg", type=Path,
                      help="Import the model's SVG from a separate machine or demo")
    parser.add_argument("--python", default="python", help="Python executable for --infer-hf")
    parser.add_argument("--max-tokens", type=int, default=30000, help="Token limit for --server")
    parser.add_argument("--timeout", type=int, default=600)
    parser.add_argument("--replace", action="store_true")
    args = parser.parse_args()
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,63}", args.name):
        parser.error("--name must use lowercase letters, digits and hyphens")
    if not 1 <= args.max_tokens <= 30000 or args.timeout < 1:
        parser.error("Use 1–30000 tokens and a positive timeout")
    if (args.image is None) != (args.import_svg is not None):
        parser.error("Supply a source raster for inference or use --import-svg on its own")
    try:
        project = project_folder(args.engine, args.project)
        destination = project/"assets/unlimited-svg"/(args.name+".svg")
        if destination.resolve() != destination:
            raise ValueError("Linked asset paths are unsupported.")
        if destination.exists() and not args.replace:
            raise FileExistsError(f"{destination.name} already exists. Choose another name or use --replace.")
        if args.server:
            raw = infer_server(args.image.resolve(strict=True), args.server, args.max_tokens, args.timeout)
        elif args.infer_hf:
            raw = infer_upstream(args.image.resolve(strict=True), args.infer_hf.resolve(strict=True),
                                 args.python, args.timeout)
        else:
            if args.import_svg.stat().st_size > LIMIT:
                raise ValueError("SVG exceeds the import size limit.")
            raw = args.import_svg.read_text(encoding="utf-8-sig")
        publish(destination, safe_svg(raw), args.replace)
    except HTTPError as error:
        parser.exit(1, f"Unlimited-SVG server returned HTTP {error.code}. Check the server log.\n")
    except (OSError, URLError, ValueError, ET.ParseError, KeyError, IndexError, subprocess.SubprocessError) as error:
        parser.exit(1, f"Unlimited-SVG: {error}\n")
    print(destination.relative_to(ROOT).as_posix())


if __name__ == "__main__":
    main()
