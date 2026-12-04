#!/bin/bash
# usage: run.sh file.js [timeout_s]
n=$(date +%s%N); cp "$1" /home/claude/tools/cmd/$n.js; t=${2:-120}
for i in $(seq 1 $((t*5))); do [ -f /home/claude/tools/cmd/$n.out ] && { cat /home/claude/tools/cmd/$n.out; exit 0; }; sleep 0.2; done; echo TIMEOUT
