"""Build a local editor or a release for the shared demo gateway."""

import os
import re
import shutil
from pathlib import Path

root = Path(__file__).resolve().parents[1]
output = root / "dist"
slug = os.getenv("DEMO_SLUG", "xianyu-style-watermark")
release = os.getenv("DEMO_RELEASE")
if slug == "api" or not re.fullmatch(r"(?=.{1,63}$)[a-z0-9]+(?:-[a-z0-9]+)*", slug):
    raise ValueError("Invalid demo slug")
if release is not None and not re.fullmatch(r"[a-f0-9]{40}", release):
    raise ValueError("Invalid release SHA")

asset_base = f"/{slug}/_r/{release}/" if release else "./"
shutil.copytree(root / "site", output, dirs_exist_ok=True)
index = output / "index.html"
index.write_text(index.read_text().replace("{{asset_base}}", asset_base))
vendor = output / "ffmpeg"
vendor.mkdir(exist_ok=True)
packages = root / "node_modules" / "@ffmpeg"
for module in (packages / "ffmpeg/dist/esm").glob("*.js"):
    shutil.copyfile(module, vendor / module.name)
core = packages / "core/dist/esm"
shutil.copyfile(core / "ffmpeg-core.js", vendor / "ffmpeg-core.js")
wasm = vendor / "ffmpeg-core.wasm"
if release:
    # The gateway limits each release asset to 8 MiB. Only the pinned engine
    # binary comes from the CDN. Image data stays in the browser worker.
    wasm.unlink(missing_ok=True)
    wasm_path = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm/ffmpeg-core.wasm"
else:
    shutil.copyfile(core / wasm.name, wasm)
    wasm_path = "./ffmpeg/ffmpeg-core.wasm"
script = output / "export.js"
script.write_text(script.read_text().replace("{{wasm_path}}", wasm_path))
