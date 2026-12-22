# Субтитри (.ass) для окремих відео: вступ і збірка появ босів, UA та EN
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=b.new_page(); pg.goto('file:///home/claude/bezodnia/app/src/main/assets/www/index.html'); pg.wait_for_timeout(1500)
    d=pg.evaluate("({intro:INTRO_LINES,boss:BOSS_LINES.map((l,i)=>{const n=(i+1)*10,f=bossFor(n);return {l,q:LORE.bossIntro[i],name:f.name,epi:LORE.bestiary[BOSS_ORDER[i]].r,col:f.col}})})"); b.close()
json.dump(d,open('subs.json','w'),ensure_ascii=False,indent=1)
T=lambda t:f'{int(t//3600)}:{int(t//60)%60:02d}:{t%60:05.2f}'
H="""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Sub,Lora,68,&H00FFF2F4,&H0,&H00100408,&H90000000,0,0,0,0,100,100,0.5,0,1,4,3,2,90,90,190,1
Style: Quote,Lora,68,&H00FFEAF2,&H0,&H00100408,&H90000000,0,1,0,0,100,100,0.5,0,1,4,3,2,90,90,190,1
Style: Name,Lora,104,&H00FFFFFF,&H0,&H00100408,&H90000000,1,0,0,0,100,100,0,0,1,5,4,8,70,70,190,1
Style: Epi,Lora,52,&H00FFFFFF,&H0,&H00100408,&H90000000,1,0,0,0,100,100,1,0,1,4,3,8,70,70,0,1

[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
"""
def ev(a,b,s,t,mv=0,x=''): return f'Dialogue: 0,{T(a)},{T(b)},{s},,0,0,{mv},,{{\\fad(250,250){x}}}{t}\n'
for i,l in enumerate(('uk','en')):
    open(f'intro_{l}.ass','w').write(H+''.join(ev(x['a'],x['b'],'Sub',x['t'][i]) for x in d['intro']))
    o=H
    for k,x in enumerate(d['boss']):
        t=k*12; c=x['col'].lstrip('#'); c=c if len(c)==6 else ''.join(q*2 for q in c); L=x['l']
        o+=ev(t+.4,t+L['b'],'Sub',L['t'][i])+ev(t+6.4,t+L['q'],'Quote',x['q'][i])+ev(t+9.05,t+11.7,'Name',x['name'][i],190)
        lines=2 if len(x['name'][i])>17 else 1
        o+=ev(t+9.2,t+11.7,'Epi',x['epi'][i],190+118*lines+14,f'\\c&H{c[4:6]}{c[2:4]}{c[0:2]}&')
    open(f'boss_{l}.ass','w').write(o)
print([(x['name'],x['epi'],x['col']) for x in d['boss']])
