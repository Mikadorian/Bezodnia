#!/bin/bash
cd /home/claude/film; mkdir -p seg
for s in ${@:-0:255 255:585 585:870 870:1110 1110:1335 1335:1575 1575:1980 1980:2250 2250:2430 2430:2640 2640:2745 2745:2970}; do a=${s%:*}; b=${s#*:}; t0=$(date +%s)
eng/film 1080 1920 seq $a $b | ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - -c:v libx264 -profile:v high -preset faster -crf 17 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -g 60 seg/$a.tmp.mp4 && mv seg/$a.tmp.mp4 seg/$(printf %04d $a).mp4; echo $s $(($(date +%s)-t0))s; done; echo DONE
