#!/bin/bash
# bs.sh out w h "k list" times...
o=$1;w=$2;h=$3;ks=$4;shift 4;n=$#;: > /tmp/st.raw
for k in $ks; do BOSS=$k ./film $w $h at "$@" >> /tmp/st.raw 2>/tmp/tm.txt; echo $k $(awk '{print $2}' /tmp/tm.txt|tr '\n' ' '); done
python3 - "$o" $w $h $n <<'P'
import numpy as np,sys,cv2
o,w,h,c=sys.argv[1],*map(int,sys.argv[2:5]);a=np.fromfile('/tmp/st.raw',np.uint8).reshape(-1,h,w,3);n=len(a);r=(n+c-1)//c;m=np.zeros((h*r,w*c,3),np.uint8)
for i,x in enumerate(a):m[i//c*h:i//c*h+h,i%c*w:i%c*w+w]=x
cv2.imwrite(o,m[...,::-1])
P
