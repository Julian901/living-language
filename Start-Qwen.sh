#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
d="${LIVING_LANGUAGE_QWEN_HOME:-$HOME/.local/share/local-code-ai}"
bin="$d/llama/llama-b13146"
export LD_LIBRARY_PATH="$d/llama/cudart-llama-b13146-bin-ubuntu-cuda-12.8-x64:$bin:${LD_LIBRARY_PATH:-}"
umask 077
mkdir -p data/qwen
exec 9>data/qwen/server.lock
flock -n 9 || exit 0
if [[ ! -s data/qwen/key ]]; then openssl rand -hex 32 > data/qwen/key; fi
# After exec this shell's PID belongs to llama-server; the watcher stops it when idle.
setsid "${LIVING_LANGUAGE_NODE:-node}" idle-stop.mjs qwen "$$" http://127.0.0.1:18744 data/qwen/key </dev/null >/dev/null 2>&1 9>&- &
exec "$bin/llama-server" -m "$d/models/qwen4/model-00001-of-00002.gguf" \
 --alias qwen4-local --host 127.0.0.1 --port 18744 --api-key-file data/qwen/key \
 --offline --no-webui --jinja --reasoning off --no-warmup -c 4096 -np 1 -t 8 \
 --device none -ngl 0 --fit off -fa on --cache-ram 0 -b 256 -ub 128
