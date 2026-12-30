import json
import subprocess
import sys
import tempfile
import threading
import unittest
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from unittest.mock import patch

from PIL import Image

from pipeline import unlimited_svg as svg

ART = '<svg viewBox="0 0 32 32"><defs><linearGradient id="a"/></defs><rect width="32" height="32" fill="url(#a)"/></svg>'


@contextmanager
def model_stub():
    requests = []

    class Endpoint(BaseHTTPRequestHandler):
        def do_POST(self):
            payload = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            requests.append((self.path, payload))
            response = json.dumps({"choices": [{"message": {"content": ART}}]}).encode()
            self.send_response(200)
            self.end_headers()
            self.wfile.write(response)

    with HTTPServer(("127.0.0.1", 0), Endpoint) as server:
        thread = threading.Thread(target=server.serve_forever)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/v1", requests
        finally:
            server.shutdown()
            thread.join()


class Artwork(unittest.TestCase):
    def test_server_to_four_project_paths(self):
        with tempfile.TemporaryDirectory() as temp, model_stub() as (server, requests):
            root = Path(temp).resolve()
            source = root/"input.png"
            Image.new("RGBA", (16, 12), (255, 0, 0, 128)).save(source)
            raw = svg.infer_server(source, server, 30000, 5)
            path, body = requests[0]
            self.assertEqual(path, "/v1/chat/completions")
            self.assertEqual(body["model"], "baidu/Unlimited-SVG")
            self.assertIn("data:image/png;base64,", body["messages"][0]["content"][0]["image_url"]["url"])
            for engine in (*svg.ENGINES, "roblox"):
                base = root / ("character-engine/roblox" if engine == "roblox" else engine+"-engine")
                (base/"example").mkdir(parents=True)
                with patch.object(svg, "ROOT", root):
                    project = svg.project_folder(engine, "example")
                target = project/"assets/unlimited-svg/test.svg"
                svg.publish(target, svg.safe_svg(raw), False)
                with self.assertRaises(FileExistsError):
                    svg.publish(target, b"unexpected overwrite", False)
                self.assertIn(b'fill="url(#a)"', target.read_bytes())

    def test_upstream_command_contract(self):
        with tempfile.TemporaryDirectory() as temp:
            runner = Path(temp)/"fake_infer.py"
            runner.write_text("from pathlib import Path\nPath('output.svg').write_text("+repr(ART)+")\n")
            self.assertEqual(svg.infer_upstream(Path(temp)/"input.png",runner,sys.executable,5), ART)

    def test_incomplete_or_external_output(self):
        for raw in ("<svg><path/>", "<svg><script/></svg>", '<svg><use href="https://example.com/a"/></svg>',
                    '<svg><rect fill="url(https://example.com/a)"/></svg>', '<svg onload="go()"></svg>'):
            with self.subTest(raw=raw), self.assertRaises(ValueError):
                svg.safe_svg(raw)


if __name__ == "__main__":
    unittest.main()
