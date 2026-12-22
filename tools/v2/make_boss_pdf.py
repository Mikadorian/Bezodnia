import re
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Preformatted, Table, TableStyle, Image, PageBreak, KeepTogether
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
D='/usr/share/fonts/truetype/dejavu/'
pdfmetrics.registerFont(TTFont('Sans', D+'DejaVuSans.ttf')); pdfmetrics.registerFont(TTFont('Sans-B', D+'DejaVuSans-Bold.ttf'))
pdfmetrics.registerFont(TTFont('Serif-B', D+'DejaVuSerif-Bold.ttf')); pdfmetrics.registerFont(TTFont('Mono', D+'DejaVuSansMono.ttf'))
from reportlab.lib.fonts import addMapping
addMapping('Sans',0,0,'Sans'); addMapping('Sans',1,0,'Sans-B')
VIOLET=colors.HexColor('#5a2eb0'); INK=colors.HexColor('#1d1626'); MUTE=colors.HexColor('#6a6078')
st={
 'h1':ParagraphStyle('h1',fontName='Serif-B',fontSize=26,leading=31,textColor=VIOLET,spaceAfter=8),
 'h2':ParagraphStyle('h2',fontName='Serif-B',fontSize=17,leading=22,textColor=VIOLET,spaceBefore=14,spaceAfter=6,keepWithNext=1),
 'h3':ParagraphStyle('h3',fontName='Sans-B',fontSize=12.5,leading=16,textColor=INK,spaceBefore=10,spaceAfter=4,keepWithNext=1),
 'p':ParagraphStyle('p',fontName='Sans',fontSize=10.5,leading=15,textColor=INK,spaceAfter=5),
 'li':ParagraphStyle('li',fontName='Sans',fontSize=10.5,leading=15,textColor=INK,leftIndent=14,bulletIndent=2,spaceAfter=3),
 'code':ParagraphStyle('code',fontName='Mono',fontSize=8.6,leading=11.6,textColor=colors.HexColor('#24183a'),spaceBefore=0,spaceAfter=0),
 'cell':ParagraphStyle('cell',fontName='Sans',fontSize=9,leading=12,textColor=INK),
 'cellh':ParagraphStyle('cellh',fontName='Sans-B',fontSize=9,leading=12,textColor=colors.white),
 'cap':ParagraphStyle('cap',fontName='Sans',fontSize=9,leading=12,textColor=MUTE,spaceAfter=10),
}
def inline(t):
    t=t.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')
    t=re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    t=re.sub(r'`([^`]+)`', r'<font name="Mono" color="#5a2eb0">\1</font>', t)
    return t
md=open('/home/claude/bezodnia/docs/BOSS_ANIMATION_PROMPTS.md').read().split('\n')
HEROES=[('Мандрівник','wanderer'),('Друїдка','witch'),('Слідопит','warden'),('Травниця','shade')]
story=[]; i=0; W=A4[0]-36*mm
def table(rows):
    data=[[Paragraph(inline(c), st['cellh'] if r==0 else st['cell']) for c in row] for r,row in enumerate(rows)]
    n=len(rows[0]); cw=[W*0.28]+[W*0.72/(n-1)]*(n-1) if n>1 else [W]
    if n==2 and 'Рядок' in rows[0][1]: cw=[W*0.2,W*0.8]
    t=Table(data,colWidths=cw,repeatRows=1)
    t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),VIOLET),('VALIGN',(0,0),(-1,-1),'TOP'),
        ('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,colors.HexColor('#f6f2fb')]),('GRID',(0,0),(-1,-1),0.4,colors.HexColor('#d8cfe6')),
        ('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),4)]))
    return t
while i<len(md):
    l=md[i]
    if l.startswith('```'):
        j=i+1; buf=[]
        while not md[j].startswith('```'): buf.append(md[j]); j+=1
        pre=Preformatted('\n'.join(buf), st['code'], maxLineLength=88)
        box=Table([[pre]], colWidths=[W]); box.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),colors.HexColor('#f1ecf8')),('BOX',(0,0),(-1,-1),0.5,colors.HexColor('#d8cfe6')),('LEFTPADDING',(0,0),(-1,-1),7),('TOPPADDING',(0,0),(-1,-1),6),('BOTTOMPADDING',(0,0),(-1,-1),6)]))
        story.append(box); story.append(Spacer(1,8)); i=j+1; continue
    if l.startswith('|'):
        rows=[]
        while i<len(md) and md[i].startswith('|'):
            cells=[c.strip() for c in md[i].strip('|').split('|')]
            if not set(''.join(cells))<=set('-: '): rows.append(cells)
            i+=1
        story.append(table(rows)); story.append(Spacer(1,8)); continue
    if l.startswith('# '): story.append(Paragraph(inline(l[2:]), st['h1']))
    elif l.startswith('## '):
        title=l[3:]
        if title.startswith('Окремі ефекти'): story.append(PageBreak())
        story.append(Paragraph(inline(title), st['h2']))
        if title=='Герої':
            # вставити референси після таблиці героїв
            pass
    elif l.startswith('#### '): story.append(Paragraph(inline(l[5:]), st['h3']))
    elif l.startswith('### '):
        key=re.search(r'`(\w+)`', l).group(1) if '`' in l else None
        if key:
            story.append(PageBreak())
            story.append(Paragraph(inline(l[4:]), ParagraphStyle('bh', parent=st['h2'], spaceBefore=0)))
            from PIL import Image as PI
            im=PI.open(f'/home/claude/pdfbuild/{key}.png'); ih=55*mm; iw=ih*im.width/im.height
            story.append(Image(f'/home/claude/pdfbuild/{key}.png', width=iw, height=ih))
            story.append(Paragraph('Референс: прикріпи цю картинку (або свій оригінал) до кожного промпту цього боса.', st['cap']))
        else: story.append(Paragraph(inline(l[4:]), st['h3']))
    elif re.match(r'^\d+\. ', l): story.append(Paragraph(inline(re.sub(r'^\d+\. ','',l)), st['li'], bulletText=re.match(r'^(\d+)\.',l).group(1)+'.'))
    elif l.startswith('- '): story.append(Paragraph(inline(l[2:]), st['li'], bulletText='•'))
    elif l.startswith('> '): story.append(Paragraph(inline(l[2:]), st['p']))
    elif re.match(r'^\*\*[^*]+\*\*:?$', l.strip()): story.append(Paragraph(inline(l), ParagraphStyle('lead', parent=st['p'], keepWithNext=1, spaceBefore=4)))
    elif l.strip(): story.append(Paragraph(inline(l), st['p']))
    i+=1
def deco(c, d):
    c.saveState(); c.setFont('Sans',8); c.setFillColor(MUTE)
    c.drawString(18*mm, 10*mm, 'Безодня · промпти для анімації босів'); c.drawRightString(A4[0]-18*mm, 10*mm, str(d.page)); c.restoreState()
doc=SimpleDocTemplate('/home/claude/pdfbuild/Bezodnia_boss_animation_prompts.pdf', pagesize=A4, leftMargin=18*mm, rightMargin=18*mm, topMargin=16*mm, bottomMargin=18*mm,
    title='Безодня — промпти для анімації босів', author='Mikadorian')
doc.build(story, onFirstPage=deco, onLaterPages=deco)
print('ok')
