#!/bin/bash
# still.sh out.png W H cols t...
o=$1;w=$2;h=$3;c=$4;shift 4;/home/claude/film/eng/film $w $h at "$@" > /tmp/st.raw || exit 1
python3 - "$o" $w $h $c <<'P'
import numpy as np,sys,cv2
o,w,h,c=sys.argv[1],*map(int,sys.argv[2:5]);a=np.fromfile('/tmp/st.raw',np.uint8).reshape(-1,h,w,3);n=len(a);r=(n+c-1)//c;m=np.zeros((h*r,w*c,3),np.uint8)
for i,x in enumerate(a):m[i//c*h:i//c*h+h,i%c*w:i%c*w+w]=x
cv2.imwrite(o,m[...,::-1])
P
