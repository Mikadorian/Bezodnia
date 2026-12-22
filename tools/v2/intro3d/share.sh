cd /home/claude/film; F=/usr/share/fonts/truetype/google-fonts
for l in uk en; do [ $l = uk ] && s=m.mp4 n=UA || { s=m_en.mp4; n=EN; }
ffmpeg -y -loglevel error -i $s -i mix_en.wav -map 0:v -map 1:a -vf "hqdn3d=1:1:2:2,ass=intro_$l.ass:fontsdir=$F" -c:v libx264 -profile:v high -preset medium -crf 23.5 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 224k -shortest -movflags +faststart /tmp/i_$l.mp4 && mv /tmp/i_$l.mp4 Bezodnia_intro_$n.mp4; done; echo SHAREDONE
