#!/usr/bin/env python3
"""Generates device-2d.svg (product picture) and device-blueprint.svg (labelled drawing)
of the Сэрэмж station, following the owner's hand sketch. Run: python3 gen2d.py <out_dir>"""
import sys
out = sys.argv[1] if len(sys.argv) > 1 else '.'

M = 213  # px per metre: mast 3 m above ground, battery 1 m below

DEFS = '''<defs>
<linearGradient id="metal" x1="0" x2="1"><stop offset="0" stop-color="#7d7b74"/><stop offset=".35" stop-color="#eceae3"/><stop offset="1" stop-color="#6a6862"/></linearGradient>
<linearGradient id="solar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3d5a8a"/><stop offset=".6" stop-color="#14213d"/><stop offset="1" stop-color="#070b16"/></linearGradient>
<radialGradient id="dish" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#d9d7cf"/><stop offset="1" stop-color="#9c9a92"/></radialGradient>
<linearGradient id="soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5a3a"/><stop offset="1" stop-color="#3e2c1c"/></linearGradient>
<linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f9a5e"/><stop offset="1" stop-color="#2f6b3d"/></linearGradient>
<linearGradient id="batt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4a47"/><stop offset="1" stop-color="#1f1f1d"/></linearGradient>
<linearGradient id="shield" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#bdbbb3"/></linearGradient>
<clipPath id="pc"><polygon points="-190,-420 -95,-470 -95,-330 -190,-280"/></clipPath>
</defs>'''


def station():
    """Station in local coords: mast at x=0, ground at y=0, up is negative y."""
    top = -3 * M
    s = []
    # soil cutaway + battery 1 m down + cable
    s.append(f'<rect x="-330" y="0" width="660" height="{M+150}" rx="28" fill="url(#soil)"/>')
    s.append(f'<rect x="-330" y="-10" width="660" height="26" rx="13" fill="url(#grass)"/>')
    s.append(f'<path d="M0,0 L0,{M+40} L-40,{M+40}" fill="none" stroke="#1d1d1b" stroke-width="7"/>')
    s.append(f'<rect x="-150" y="{M}" width="110" height="90" rx="10" fill="url(#batt)"/>')
    s.append(f'<path d="M-90,{M+16} l-16,30 h14 l-10,32 l28,-40 h-14 l12,-22z" fill="#f5b400"/>')
    # mast
    s.append(f'<rect x="-9" y="{top}" width="18" height="{-top+6}" fill="url(#metal)"/>')
    s.append(f'<rect x="-14" y="{top-10}" width="28" height="22" rx="4" fill="#5c5a54"/>')
    # yagi antenna (transmitter) on top
    s.append(f'<rect x="-3" y="{top-170}" width="6" height="170" fill="#2a2a28"/>')
    for i, w in enumerate([46, 40, 34, 28, 22, 16]):
        s.append(f'<rect x="{-w}" y="{top-150+i*24}" width="{2*w}" height="5" rx="2.5" fill="#2a2a28"/>')
    s.append(f'<circle cx="0" cy="{top-6}" r="9" fill="#1d1d1b"/>')
    # solar panel (left), tilted toward the sun
    s.append('<g transform="translate(0,-110)">')
    s.append('<path d="M-9,-360 L-95,-400" stroke="#5c5a54" stroke-width="8"/>')
    s.append('<polygon points="-190,-420 -95,-470 -95,-330 -190,-280" fill="url(#solar)" stroke="#0b0f1a" stroke-width="3"/>')
    grid = ''.join(f'<line x1="{-190+i*19}" y1="-500" x2="{-190+i*19}" y2="-250"/>' for i in range(1, 5))
    grid += ''.join(f'<line x1="-200" y1="{-420+j*28+(-50/95)*0}" x2="-90" y2="{-470+j*28}"/>' for j in range(1, 5))
    s.append(f'<g clip-path="url(#pc)" stroke="#7f9bd0" stroke-opacity=".55" stroke-width="2">{grid}</g>')
    s.append('<polygon points="-190,-420 -95,-470 -95,-455 -190,-405" fill="#fff" opacity=".18"/>')
    s.append('</g>')
    # dish (receiver, right)
    s.append('<path d="M9,-430 L70,-430" stroke="#5c5a54" stroke-width="8"/>')
    s.append('<ellipse cx="120" cy="-440" rx="48" ry="80" transform="rotate(-25 120 -440)" fill="url(#dish)" stroke="#8a887f" stroke-width="2"/>')
    s.append('<ellipse cx="128" cy="-444" rx="30" ry="55" transform="rotate(-25 128 -444)" fill="none" stroke="#b7b5ad" stroke-width="2"/>')
    s.append('<path d="M120,-440 L195,-505" stroke="#2a2a28" stroke-width="5"/><circle cx="198" cy="-508" r="9" fill="#2a2a28"/>')
    # anemometer (wind, left)
    s.append('<path d="M-9,-250 L-130,-250 L-130,-300" fill="none" stroke="#5c5a54" stroke-width="7"/>')
    s.append('<rect x="-176" y="-305" width="92" height="5" fill="#2a2a28"/>')
    for cx in (-176, -84):
        s.append(f'<path d="M{cx-14},-303 a14,14 0 0 0 28,0 z" fill="#2a2a28"/>')
    s.append('<ellipse cx="-130" cy="-303" rx="12" ry="10" fill="#2a2a28"/>')
    s.append('<path d="M-130,-300 L-130,-330 M-160,-330 L-90,-330" stroke="#2a2a28" stroke-width="4"/><polygon points="-160,-342 -180,-330 -160,-318" fill="#2a2a28"/><polygon points="-90,-330 -76,-342 -76,-318" fill="#ff6a2b"/>')
    # insect sensor (right)
    s.append('<path d="M9,-210 L80,-210" stroke="#5c5a54" stroke-width="7"/>')
    s.append('<rect x="80" y="-250" width="70" height="80" rx="8" fill="url(#shield)" stroke="#8a887f" stroke-width="2"/>')
    s.append(''.join(f'<rect x="{92+i*14}" y="-238" width="6" height="56" rx="3" fill="#3b3a36"/>' for i in range(4)))
    # humidity / temperature shield (left): stacked plates
    s.append('<path d="M-9,-130 L-90,-130" stroke="#5c5a54" stroke-width="7"/>')
    for i in range(6):
        s.append(f'<ellipse cx="-125" cy="{-175+i*16}" rx="42" ry="10" fill="url(#shield)" stroke="#8a887f" stroke-width="1.5"/>')
    s.append('<rect x="-131" y="-185" width="12" height="100" fill="#d6d4cc" opacity=".0"/>')
    return ''.join(s)


ST = station()

# ---------- product picture (transparent ground) ----------
pic = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-420 -860 840 1250" role="img" aria-label="Сэрэмж станц: шон, орой дээр антен, нарны хавтан, дохио хүлээн авагч таваг, салхи, чийгшил, шавж мэдрэгч, газар доор 1 м-т батарей">
{DEFS}{ST}</svg>'''
open(f'{out}/device-2d.svg', 'w').write(pic)

# ---------- labelled drawing ----------
ink, acc, mut = '#10131a', '#c1121f', '#6b6f78'
def lab(x1, y1, x2, y2, text, right=True):
    tx, anc = (x2 + 12, 'start') if right else (x2 - 12, 'end')
    return (f'<path d="M{x1},{y1} L{x2},{y2}" stroke="{acc}" stroke-width="2" fill="none"/>'
            f'<circle cx="{x1}" cy="{y1}" r="5" fill="{acc}"/>'
            f'<text x="{tx}" y="{y2+7}" text-anchor="{anc}">{text}</text>')
labels = ''.join([
    lab(30, -3*M-110, 300, -3*M-110, 'Дохио илгээгч антен'),
    lab(200, -505, 300, -540, 'Дохио хүлээн авагч таваг'),
    lab(-150, -490, -300, -560, 'Нарны хавтан', False),
    lab(-130, -305, -300, -330, 'Салхи хэмжигч', False),
    lab(150, -210, 300, -210, 'Шавж мэдрэгч'),
    lab(-160, -130, -300, -130, 'Чийгшил, температур хэмжигч', False),
    lab(-150, M+45, -360, M+45, 'Батарей', False),
])
dims = (f'<path d="M260,0 V{-3*M}" stroke="{mut}" stroke-width="1.5" marker-start="url(#a)" marker-end="url(#a)"/>'
        f'<text x="272" y="{-1.5*M}" class="d">≈ 3 м (таамаг)</text>'
        f'<path d="M60,4 V{M}" stroke="{mut}" stroke-width="1.5" marker-start="url(#a)" marker-end="url(#a)"/>'
        f'<text x="72" y="{M/2+6}" class="d" style="fill:#f4efe6">1 м</text>'
        f'<text x="330" y="-14" class="d">газрын гадаргуу</text>')
bp = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-760 -960 1520 1400" role="img" aria-label="Сэрэмж станцын хэсгүүдийн нэртэй, хэмжээтэй зураг">
{DEFS}
<defs><marker id="a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,2 L5,5 L0,8" fill="none" stroke="{mut}" stroke-width="1.5"/></marker></defs>
<style>text{{font:26px 'Inter',system-ui,sans-serif;fill:{ink}}}.d{{font-size:22px;fill:{mut}}}.h{{font-weight:600}}</style>
<rect x="-760" y="-960" width="1520" height="1400" fill="#ffffff"/>
<text x="-720" y="-900" class="h" style="font-size:34px">Сэрэмж станц, хажуугаас харсан зураг</text>
<text x="-720" y="-862" class="d">Эзэмшигчийн гар зураг дээр үндэслэв. Шонгийн өндөр таамаг.</text>
<line x1="-760" y1="0" x2="760" y2="0" stroke="{mut}" stroke-dasharray="10 8"/>
{ST}{labels}{dims}
</svg>'''
open(f'{out}/device-blueprint.svg', 'w').write(bp)
print('ok')
