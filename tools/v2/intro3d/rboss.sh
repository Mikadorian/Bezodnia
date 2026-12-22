#!/bin/bash
cd /home/claude/film; mkdir -p bseg
for k in ${@:-0 1 2 3 4 5 6 7 8 9}; do t0=$(date +%s); BOSS=$k eng/film 1080 1920 seq 0 360 | ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - -c:v libx264 -profile:v high -preset faster -crf 17 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -g 60 bseg/$k.tmp.mp4 && mv bseg/$k.tmp.mp4 bseg/$k.mp4; echo $k $(($(date +%s)-t0))s; done; echo DONE
