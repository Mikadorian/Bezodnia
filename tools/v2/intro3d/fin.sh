cd /home/claude/film; V=/home/claude/bezodnia/app/src/main/assets/www/video; F=/usr/share/fonts/truetype/google-fonts
K=(weaver rooteater prism siren lich ashsmith eye crimson archon lord)
C="-pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709"
for i in 0 1 2 3 4 5 6 7 8 9; do ffmpeg -y -loglevel error -i bseg/$i.mp4 -i bseg/$i.wav -map 0:v -map 1:a -vf hqdn3d=2:2:3:3 -c:v libx264 -profile:v high -preset medium -crf 25.5 -maxrate 2.9M -bufsize 6M $C -c:a aac -b:a 160k -t 12 -movflags +faststart /tmp/b.mp4 && mv /tmp/b.mp4 $V/boss_${K[$i]}.mp4; done; echo APPDONE
for i in 0 1 2 3 4 5 6 7 8 9; do echo "file '$PWD/bseg/$i.mp4'"; done > lb.txt; for i in 0 1 2 3 4 5 6 7 8 9; do echo "file '$PWD/bseg/$i.wav'"; done > lw.txt
for l in uk en; do [ $l = uk ] && n=UA || n=EN; ffmpeg -y -loglevel error -f concat -safe 0 -i lb.txt -f concat -safe 0 -i lw.txt -map 0:v -map 1:a -vf "hqdn3d=1:1:2:2,ass=boss_$l.ass:fontsdir=$F" -c:v libx264 -profile:v high -preset medium -crf 23.5 -maxrate 5M -bufsize 10M $C -c:a aac -b:a 224k -movflags +faststart /tmp/bb.mp4 && mv /tmp/bb.mp4 Bezodnia_bosses_$n.mp4; done; echo FINDONE
