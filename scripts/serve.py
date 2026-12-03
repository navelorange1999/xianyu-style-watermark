"""Serve the local build on loopback by default."""

import argparse
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

handler = partial(SimpleHTTPRequestHandler, directory="dist")
parser = argparse.ArgumentParser()
parser.add_argument("--host", default=os.getenv("HOST", "127.0.0.1"))
parser.add_argument("--port", type=int, default=int(os.getenv("PORT", "5173")))
parser.add_argument("--strictPort", action="store_true", help=argparse.SUPPRESS)
args = parser.parse_args()
address = (args.host, args.port)
with ThreadingHTTPServer(address, handler) as server:
    print(f"Xianyu Style Watermark is available at http://{address[0]}:{address[1]}", flush=True)
    server.serve_forever()
