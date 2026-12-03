#!/bin/bash
# Silent cover loop for a project page, from one phone clip:
#   scripts/encode-loop.sh <clip> <slug> <start s> <duration s> <speed> <crop centre 0..1>
# The clip is cut, slowed by <speed> (1 = as filmed), cropped to 4:5 around <crop centre>
# (0 = top, 1 = bottom), then played forward and backward so the loop has no jump.
# Writes AV1 + H.264 for desktop (864×1080) and phones (576×720) and loop-poster.jpg
# into public/home/projects/<slug>/.
set -euo pipefail
clip="$1"; slug="$2"; start="$3"; dur="$4"; speed="$5"; centre="$6"
out="public/home/projects/$slug"
tmp="$(mktemp -d)"
trap 'rm -r "$tmp"' EXIT
ffmpeg -v error -y -ss "$start" -t "$dur" -i "$clip" -filter_complex \
  "[0:v]setpts=PTS/$speed,fps=30,crop=iw:iw*1.25:0:(ih-iw*1.25)*$centre,scale=1080:1350:flags=lanczos,format=yuv420p,split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1[v]" \
  -map "[v]" -an -c:v libx264 -crf 12 -preset fast "$tmp/master.mp4"
encode() { # <size> <av1 crf> <h264 crf> <suffix>
  ffmpeg -v error -y -i "$tmp/master.mp4" -vf "scale=$1:flags=lanczos" -an -c:v libsvtav1 -crf "$2" -preset 4 -g 300 -pix_fmt yuv420p -movflags +faststart "$out/loop$4-av1.mp4"
  ffmpeg -v error -y -i "$tmp/master.mp4" -vf "scale=$1:flags=lanczos" -an -c:v libx264 -crf "$3" -preset slow -profile:v high -pix_fmt yuv420p -movflags +faststart "$out/loop$4.mp4"
}
encode 864:1080 40 26 ""
encode 576:720 42 28 "-m"
ffmpeg -v error -y -i "$tmp/master.mp4" -frames:v 1 -vf scale=864:1080 -q:v 3 "$out/loop-poster.jpg"
ls -l "$out"/loop*
